"""vibemanager.diff 를 대상 파일 사본에 git apply --check 한다. 사용: python check_vmd.py <diff> <workdir>"""
import os, re, shutil, subprocess, sys

diff, work = sys.argv[1], sys.argv[2]
root = os.getcwd()
if os.path.isdir(work):
    shutil.rmtree(work)
os.makedirs(work)
subprocess.run(['git', 'init', '-q', work], check=True)
files = re.findall(r'^diff --git a/(\S+) b/', open(diff, encoding='utf-8', errors='replace').read(), re.M)
for f in files:
    src = os.path.join(root, f)
    dst = os.path.join(work, f)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(src):
        shutil.copyfile(src, dst)
    else:
        print('MISSING', f)
r = subprocess.run(['git', '-c', 'core.autocrlf=false', 'apply', '--check', '--include=tools/VibeManager/*',
                    os.path.abspath(diff)], cwd=work, capture_output=True, text=True, encoding='utf-8', errors='replace')
print(r.stderr.strip())
print('files', len(files), 'rc', r.returncode)
