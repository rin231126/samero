"""Independent SHA-256 reference tests against hashlib."""
from pathlib import Path
import hashlib
import subprocess
import sys
import tempfile
app=Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as td:
    root=Path(td)
    c=root/'sha-test.c'
    c.write_text(r'''#include "archive.h"
int main(void) {
    Sha256 s={0}; unsigned char buf[137]; size_t n; char hex[65];
    while ((n=fread(buf,1,sizeof(buf),stdin))) sha_update(&s,buf,n);
    if (ferror(stdin)) return 1;
    sha_finish(&s,hex); puts(hex); return 0;
}
''')
    exe=root/'sha-test'
    subprocess.run(['gcc','-std=c11','-D_GNU_SOURCE','-O2','-Wall','-Wextra','-Werror','-ffunction-sections','-fdata-sections','-I'+str(app/'src'),str(c),str(app/'src/archive.c'),str(app/'src/base.c'),'-Wl,--gc-sections','-o',str(exe)],check=True)
    for size in [0,1,55,56,63,64,65,127,128,129,136,137,138,65536,1048576,1048577]:
        data=bytes((i*31+7)&255 for i in range(size))
        actual=subprocess.check_output([str(exe)],input=data).decode().strip()
        assert actual==hashlib.sha256(data).hexdigest(),size
print('PASS SHA-256: 16 independent reference cases')
