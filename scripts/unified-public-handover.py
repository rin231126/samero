"""Public-only port of shared checkpoint recovery and SHA-256 improvement."""
from pathlib import Path
import sys
app = Path(sys.argv[1])
def edit(name, before, after):
    p = app / name
    s = p.read_text(encoding='utf-8')
    assert s.count(before) == 1, ('Public source context mismatch', name, before[:100])
    p.write_text(s.replace(before, after), encoding='utf-8')

edit('src/base.h', 'int canonical(const char *path, Path *out);', '''int canonical(const char *path, Path *out);
int canonical_snapshot_entry(const char *path, Path *out, unsigned *code, int *retryable);''')
edit('src/platform.c', '''int canonical(const char *path, Path *out) {
    W *name = file_wide(path);
    if (!name) return 0;
    H h = CreateFileW(name, 0, 7, NULL, 3, 0x02000000, NULL);
    free(name);
    if (h == INVALID) return 0;
    W *result = allocate(PATH_CAP * sizeof(W));
    DW len = GetFinalPathNameByHandleW(h, result, PATH_CAP, 0);
    CloseHandle(h);''', '''static int canonical_path(const char *path, Path *out, unsigned *code, int *open_denied) {
    *code=0; out->p[0]=0;
    W *name = file_wide(path);
    if (!name) { *code=123; return 0; }
    H h = CreateFileW(name, 0, 7, NULL, 3, 0x02000000, NULL);
    if (h == INVALID) {
        *code=GetLastError();
        if (open_denied) *open_denied=*code==5;
    }
    free(name);
    if (h == INVALID) return 0;
    W *result = allocate(PATH_CAP * sizeof(W));
    DW len = GetFinalPathNameByHandleW(h, result, PATH_CAP, 0);
    if (!len) *code=GetLastError();
    else if (len>=PATH_CAP) *code=206;
    CloseHandle(h);''')
edit('src/platform.c', '''    free(result);
    return ok;
}
int user_root(Path *out, int local)''', '''    free(result);
    if (!ok && !*code) *code=123;
    return ok;
}
int canonical(const char *path, Path *out) { unsigned code; return canonical_path(path,out,&code,NULL); }
int canonical_snapshot_entry(const char *path, Path *out, unsigned *code, int *retryable) {
    int open_denied=0;
    int ok=canonical_path(path,out,code,&open_denied);
    /* A delete-pending enumerated entry can return access denied at open.
       Retry a complete scan only. Never substitute the lexical path. */
    *retryable=!ok && (open_denied || *code==2 || *code==3 || *code==32 || *code==33 || *code==303);
    return ok;
}
int user_root(Path *out, int local)''')
edit('src/platform.c', 'int canonical(const char *path, Path *out) { return realpath(path, out->p) != NULL; }', '''int canonical(const char *path, Path *out) { return realpath(path, out->p) != NULL; }
int canonical_snapshot_entry(const char *path, Path *out, unsigned *code, int *retryable) {
    out->p[0]=0;
    int ok=canonical(path,out);
    *code=ok?0:(unsigned)errno;
    *retryable=!ok && (*code==ENOENT || *code==ENOTDIR || *code==ESTALE || *code==EBUSY);
    return ok;
}''')
edit('src/archive.h', '    const char *cache_names;\n} Snapshot;', '    const char *cache_names;\n    int retryable;\n} Snapshot;')
edit('src/archive.c', '''    if (!canonical(absolute->p, resolved) || !within(absolute->p, resolved->p) || !within(resolved->p, absolute->p)) {
        ok = errorf(e, "Đường dẫn thay đổi trong lúc duyệt dự án: %s", relative->p); goto done;
    }''', '''    unsigned os_code=0;
    int retryable=0;
    if (!canonical_snapshot_entry(absolute->p,resolved,&os_code,&retryable)) {
        s->retryable=retryable;
        ok=errorf(e,"Không xác minh được đường dẫn checkpoint (OS %u): %s. Không bỏ qua dữ liệu.",os_code,relative->p); goto done;
    }
    if (!within(absolute->p,resolved->p) || !within(resolved->p,absolute->p)) {
        ok=errorf(e,"Đường dẫn thực không khớp trong lúc duyệt dự án: %s",relative->p); goto done;
    }''')
edit('src/archive.c', '''        ok = list_dir(absolute->p, visit_project, &nested, e);
    } else {''', '''        ok = list_dir(absolute->p, visit_project, &nested, e);
        Info after;
        if (ok && (!file_info(absolute->p,&after) || !same_file(&item.info,&after))) {
            s->retryable=1;
            ok=errorf(e,"Thư mục thay đổi trong lúc duyệt: %s",relative->p);
        }
    } else {''')
edit('src/archive.c', '''    Walk walk = {s, workspace, "", 0};
    return list_dir(workspace, visit_project, &walk, e);''', '''    Walk walk = {s, workspace, "", 0};
    Info before,after;
    if (!file_info(workspace,&before) || before.kind!=2) return errorf(e,"Không xác minh được thư mục gốc checkpoint.");
    if (!list_dir(workspace,visit_project,&walk,e)) return 0;
    if (!file_info(workspace,&after) || !same_file(&before,&after)) {
        s->retryable=1;
        return errorf(e,"Thư mục gốc thay đổi trong lúc duyệt checkpoint.");
    }
    return 1;''')
edit('src/projects.c', 'static int scan_project(Manager *m, const char *workspace, Git *git, Snapshot *s, char digest[65], Error *e) {', 'static int scan_project_once(Manager *m, const char *workspace, Git *git, Snapshot *s, char digest[65], Error *e) {')
edit('src/projects.c', 'static int snapshot_unchanged(Manager *m, const char *workspace, const char *fingerprint, Error *e) {', '''static int scan_project(Manager *m,const char *workspace,Git *git,Snapshot *s,char digest[65],Error *e) {
    for (unsigned attempt=0; ; ++attempt) {
        if (scan_project_once(m,workspace,git,s,digest,e)) return 1;
        if (!s->retryable || attempt>=2) return 0;
        /* Discard every partial entry and re-read Git and the entire tree. */
        snapshot_free(s); git_free(git); memset(git,0,sizeof(*git)); e->msg[0]=0;
        sleep_ms(150*(attempt+1));
    }
}
static int snapshot_unchanged(Manager *m, const char *workspace, const char *fingerprint, Error *e) {''')
edit('src/archive.c', '''    while (len) {
        size_t n = 64 - used < len ? 64 - used : len;
        memcpy(s->pending + used, begin, n);
        begin += n; used += n; len -= n;
        if (used == 64) { sha_block(s, s->pending); used = 0; }
    }''', '''    if (used && len) {
        size_t n=64-used<len?64-used:len;
        memcpy(s->pending+used,begin,n);
        begin+=n; used+=n; len-=n;
        if (used!=64) return;
        sha_block(s,s->pending);
    }
    while (len>=64) { sha_block(s,begin); begin+=64; len-=64; }
    if (len) memcpy(s->pending,begin,len);''')
print('PASS Public checkpoint source port; no private engine or data imported')
