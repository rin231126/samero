"""Windows HANDOVER fixture. ACL changes apply to one disposable directory."""
import argparse
import ctypes
from concurrent.futures import ThreadPoolExecutor
from ctypes import wintypes
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

kernel = ctypes.WinDLL("kernel32", use_last_error=True)
kernel.CreateFileW.argtypes = (wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, wintypes.LPVOID,
                              wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE)
kernel.CreateFileW.restype = wintypes.HANDLE
kernel.CloseHandle.argtypes = (wintypes.HANDLE,)
kernel.GetFinalPathNameByHandleW.argtypes = (wintypes.HANDLE, wintypes.LPWSTR, wintypes.DWORD, wintypes.DWORD)
kernel.GetFinalPathNameByHandleW.restype = wintypes.DWORD
kernel.SetFileInformationByHandle.argtypes = (wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD)
INVALID = ctypes.c_void_p(-1).value
BACKUP_SEMANTICS = 0x02000000

def until(fn, timeout=15):
    start = time.monotonic()
    while time.monotonic() - start < timeout:
        if (value := fn()):
            return value
        time.sleep(.05)
    raise RuntimeError("Timed out waiting for identified fixture state")

def open_handle(path, access, share=7):
    handle = kernel.CreateFileW(str(path), access, share, None, 3, BACKUP_SEMANTICS, None)
    return (None, ctypes.get_last_error()) if handle == INVALID else (handle, 0)

def probe(path):
    results = {}
    for name, access in (("zeroAccess", 0), ("listDirectory", 1), ("readAttributes", 0x80)):
        h, code = open_handle(path, access)
        record = {"CreateFileW": code}
        if h is not None:
            try:
                for lookup, flags in (("normalized", 0), ("opened", 8)):
                    out = ctypes.create_unicode_buffer(32768)
                    size = kernel.GetFinalPathNameByHandleW(h, out, len(out), flags)
                    record[lookup] = 0 if size and size < len(out) else ctypes.get_last_error()
            finally:
                kernel.CloseHandle(h)
        results[name] = record
    try:
        with os.scandir(path) as listing:
            next(listing, None)
        results["enumeration"] = 0
    except OSError as error:
        results["enumeration"] = error.winerror
    return results

def set_pending(h, value):
    flag = ctypes.c_ubyte(value)
    if not kernel.SetFileInformationByHandle(h, 4, ctypes.byref(flag), ctypes.sizeof(flag)):
        raise ctypes.WinError(ctypes.get_last_error())

def records(api):
    return {entry["id"] for entry in api("state")["checkpoints"]}

def window_labels(process):
    user = ctypes.WinDLL("user32", use_last_error=True)
    callback = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    user.EnumWindows.argtypes = (callback, wintypes.LPARAM)
    user.EnumChildWindows.argtypes = (wintypes.HWND, callback, wintypes.LPARAM)
    user.GetWindowThreadProcessId.argtypes = (wintypes.HWND, ctypes.POINTER(wintypes.DWORD))
    user.GetWindowTextW.argtypes = (wintypes.HWND, wintypes.LPWSTR, ctypes.c_int)
    strings = []
    @callback
    def collect(hwnd, _):
        buffer = ctypes.create_unicode_buffer(2048)
        if user.GetWindowTextW(hwnd, buffer, len(buffer)):
            strings.append(buffer.value)
        return True
    @callback
    def visit(hwnd, _):
        pid = wintypes.DWORD()
        user.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
        if pid.value == process.pid:
            collect(hwnd, 0)
            user.EnumChildWindows(hwnd, collect, 0)
        return True
    user.EnumWindows(visit, 0)
    return strings

def main(exe, expected, recovery):
    selftest = subprocess.run([exe, "--self-test"], timeout=10)
    print("Windows self-test exit", hex(selftest.returncode & 0xffffffff), flush=True)
    selftest.check_returncode()

    with tempfile.TemporaryDirectory(prefix="samero-native-handover-") as temp:
        root = Path(temp).resolve()
        data, workspace = root / "data", root / "workspace"
        target = workspace / "obj" / "manager-final" / "fixture-protected"
        target.mkdir(parents=True)
        payload = target / "keep.txt"
        payload.write_bytes(b"native Windows HANDOVER regression fixture\n")
        relative = payload.relative_to(workspace)
        original = payload.read_bytes()
        data.mkdir()
        print("Startup probes", json.dumps({"actualUserProfile": probe(Path(os.environ["USERPROFILE"])), "data": probe(data)}), flush=True)
        child = subprocess.Popen([exe, "--headless", "--data-dir", str(data)])

        opener = None
        try:
            endpoint = data / "ui.url"
            def ready():
                code = child.poll()
                if code is not None:
                    raise RuntimeError(f"Manager exited 0x{code & 0xffffffff:08x}")
                return endpoint.is_file()
            try:
                until(ready)
            except RuntimeError:
                print("Manager windows", json.dumps(window_labels(child)), "startup files",
                      [p.name for p in data.iterdir()], flush=True)
                raise
            origin, token = endpoint.read_text().split("/#", 1)
            def api(action, body=None, status=200):
                request = Request(origin + "/api/" + action, data=json.dumps(body or {}).encode(),
                                  headers={"Origin": origin, "X-Samero-Key": token, "Content-Type": "application/json"})
                try:
                    response = urlopen(request, timeout=90)
                except HTTPError as error:
                    response = error
                with response:
                    answer = json.load(response)
                    assert response.code == status, (action, response.code, answer.get("error"))
                    return answer
            opener = api
            settings = api("state")["settings"]
            assert settings["version"] == "1.0.0-rc1"
            if expected:
                assert settings["buildId"] == expected, settings["buildId"]
            print("Native Windows build", settings["buildId"], flush=True)
            project = api("project-save", {"name": "QA HANDOVER", "path": str(workspace)})["id"]
            profile = api("profile-save", {"name": "QA destination", "home": str(root / "codex-dest")})["id"]
            request = {"project": project, "destination": profile, "quiet": True}

            def roundtrip(required_dir=None):
                ckpt = api("checkpoint-prepare", request)
                assert api("checkpoint-verify", {"id": ckpt["id"]})["verified"]
                dest = root / ("restored-" + ckpt["id"])
                dest.mkdir()
                restored = api("checkpoint-restore", {"id": ckpt["id"], "directory": str(dest), "confirmed": True})
                restored_path = Path(restored["path"])
                assert (restored_path / relative).read_bytes() == original
                if required_dir:
                    assert (restored_path / required_dir).is_dir()
                return ckpt["id"]

            first = roundtrip()
            print("PASS baseline allowed: HANDOVER, verify, byte-exact restore", flush=True)
            before = records(api)
            sid = subprocess.check_output(["whoami", "/user", "/fo", "csv", "/nh"], text=True).strip().rsplit('"', 2)[1]
            save_file = root / "fixture.acl"
            subprocess.run(["icacls", str(target), "/save", str(save_file), "/q"], check=True, stdout=subprocess.DEVNULL)
            try:
                subprocess.run(["icacls", str(target), "/deny", f"*{sid}:(RD)", "/q"], check=True, stdout=subprocess.DEVNULL)
                diagnosis = probe(target)
                print("ACL fixture:", json.dumps(diagnosis), flush=True)
                assert diagnosis["enumeration"] == 5, diagnosis
                denied = api("checkpoint-prepare", request, status=409)
                print("HANDOVER denied:", denied["error"], flush=True)
                assert "fixture-protected" in denied["error"]
                assert before == records(api) and first in before
            finally:
                subprocess.run(["icacls", str(target.parent), "/restore", str(save_file), "/q"], check=True,
                               stdout=subprocess.DEVNULL)
            assert payload.read_bytes() == original
            roundtrip()
            print("PASS after ACL restoration: complete HANDOVER and verified restore", flush=True)
            pending = target.parent / "fixture-pending"
            pending.mkdir()
            handle, code = open_handle(pending, 0x10000)
            assert handle is not None, code
            try:
                set_pending(handle, True)
                print("Delete-pending fixture:", json.dumps(probe(pending)), flush=True)
                before = records(api)
                blocked = api("checkpoint-prepare", request, status=409)
                print("HANDOVER blocked on pending entry:", blocked["error"], flush=True)
                assert before == records(api)
            finally:
                set_pending(handle, False)
                kernel.CloseHandle(handle)
            assert pending.is_dir()
            roundtrip()
            print("PASS after handle release: complete HANDOVER and verified restore", flush=True)
            before = records(api)
            relative_pending = pending.relative_to(workspace)
            handle, code = open_handle(pending, 0x10000)
            assert handle is not None, code
            with ThreadPoolExecutor(max_workers=1) as executor:
                try:
                    set_pending(handle, True)
                    assert probe(pending)["zeroAccess"]["CreateFileW"] == 5
                    work = (lambda: roundtrip(relative_pending)) if recovery else (
                        lambda: api("checkpoint-prepare", request, status=409))
                    future = executor.submit(work)
                    until(lambda: future.running() or future.done())
                    # Allow the worker to observe the live fault before clearing it.
                    time.sleep(.21)
                    assert probe(pending)["zeroAccess"]["CreateFileW"] == 5
                    if recovery:
                        assert not future.done(), "Retrying HANDOVER finished while the fixture was still delete-pending"
                    else:
                        assert future.done(), "Baseline should refuse this access error before the handle clears"
                finally:
                    try:
                        set_pending(handle, False)
                    finally:
                        kernel.CloseHandle(handle)
                result = future.result(timeout=90)
            if recovery:
                assert records(api) == before | {result}
                print("PASS: same in-flight HANDOVER recovered after transient OS 5 and restored the directory", flush=True)
            else:
                assert "OS 5" in result["error"] and records(api) == before
                print("REPRODUCED: baseline aborted in-flight HANDOVER on transient OS 5", flush=True)

        finally:
            if child.poll() is None:
                if opener:
                    try:
                        opener("exit")
                    except (OSError, ValueError, AssertionError):
                        pass
                try:
                    child.wait(timeout=8)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait(timeout=5)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("exe", type=Path)
    parser.add_argument("--expect-id")
    parser.add_argument("--expect-recovery", action="store_true")
    args = parser.parse_args()
    main(args.exe.resolve(strict=True), args.expect_id, args.expect_recovery)
