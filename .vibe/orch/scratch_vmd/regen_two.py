"""vibemanager.diff 의 orch-dict.js, t_orbit_ask.js 절을 현재 소스 기준으로 다시 만든다(개선안 20261216090245_SELF).
변경 내용 = 종전 수동 절과 같은 줄 교체 4곳."""
import os, re, shutil, subprocess, sys, tempfile

DIFF = 'Doc/vm_multi_project/p9/patches/vibemanager.diff'
VR = "require(path.join(__dirname, '..', 'vibe-ctx.js')).projectRoot()"
EDITS = {
    'tools/VibeManager/orch-dict.js': [
        ("const REPO_ROOT = path.resolve(__dirname, '..', '..');",
         "const REPO_ROOT = require(path.join(__dirname, 'vibe-ctx.js')).projectRoot();"),
        ("for (const base of [path.join(r, 'tools', 'packs'), path.join(__dirname, '..', 'packs')]) {",
         "for (const base of [path.join(r, 'tools', 'packs'), path.join(__dirname, '..', '..', 'packs')]) {"),
    ],
    'tools/VibeManager/test/t_orbit_ask.js': [
        ("file: 'f.jsonl', cwd: 'C:\\\\Projects\\\\NSCM' }];", "file: 'f.jsonl', cwd: " + VR + " }];"),
        ("e.posts[0].cwd === 'C:\\\\Projects\\\\NSCM', JSON.stringify(e.posts));",
         "e.posts[0].cwd === " + VR + ", JSON.stringify(e.posts));"),
    ],
}


def section(rel):
    tmp = tempfile.mkdtemp()
    a, b = os.path.join(tmp, 'a'), os.path.join(tmp, 'b')
    os.makedirs(a); os.makedirs(b)
    src = open(rel, 'rb').read().decode('utf-8')
    new = src
    for old, rep in EDITS[rel]:
        n = new.count(old)
        if n != 1:
            sys.exit('교체 대상 %d건: %s %s' % (n, rel, old[:60]))
        new = new.replace(old, rep)
    open(os.path.join(a, 'f'), 'wb').write(src.encode('utf-8'))
    open(os.path.join(b, 'f'), 'wb').write(new.encode('utf-8'))
    r = subprocess.run(['git', '-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-color', 'a/f', 'b/f'],
                       cwd=tmp, capture_output=True)
    out = r.stdout.decode('utf-8')
    shutil.rmtree(tmp)
    body = out[out.index('\n@@') + 1:]
    return 'diff --git a/%s b/%s\n--- a/%s\n+++ b/%s\n' % (rel, rel, rel, rel) + body


text = open(DIFF, 'rb').read().decode('utf-8')
parts = re.split(r'(?m)^(?=diff --git )', text)
done = set()
for i, p in enumerate(parts):
    m = re.match(r'diff --git a/(\S+) b/', p)
    if m and m.group(1) in EDITS:
        parts[i] = section(m.group(1)); done.add(m.group(1))
if done != set(EDITS):
    sys.exit('절 없음: %s' % (set(EDITS) - done))
for rel in sorted(done):
    print(section(rel), end='')
    print('=====END=====')
