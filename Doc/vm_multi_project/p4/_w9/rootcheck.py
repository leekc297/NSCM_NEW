# 바뀐 모듈을 import 해서 ROOT, _ROOT_, PATH, _harness_path() 값을 종전 계산과 대조(현재 폴더 2곳)
import os, re, subprocess, sys
REPO = r'C:\Projects\NSCM'
fs = open(os.path.join(REPO, 'Doc/vm_multi_project/p4/B1/_w9_list.txt'), encoding='utf-8').read().split()
BK = os.path.join(REPO, 'Doc/vm_multi_project/p4/B1/backup')
# 1) 줄 끝, 제어 문자
bad = 0; changed = 0
for f in fs:
    a = open(os.path.join(BK, f), 'rb').read(); b = open(os.path.join(REPO, f), 'rb').read()
    if a != b:
        changed += 1
    ca = (a.count(b'\r\n'), a.count(b'\n') - a.count(b'\r\n')); cb = (b.count(b'\r\n'), b.count(b'\n') - b.count(b'\r\n'))
    crlf_mix = (ca[0] > 0 and ca[1] == 0) != (cb[0] > 0 and cb[1] == 0)
    ctl = lambda x: len(re.findall(rb'[\x00-\x08\x0b\x0c\x0e-\x1f]', x))
    if crlf_mix or ctl(a) != ctl(b) or a.startswith(b'\xef\xbb\xbf') != b.startswith(b'\xef\xbb\xbf'):
        bad += 1; print('EOL/CTL diff', f)
print('바뀐 파일 %d / %d 줄 끝·제어 문자·BOM 다름 %d' % (changed, len(fs), bad))
# 2) import 값 대조
EXP_ROOT = REPO
EXP_H = os.path.join(REPO, 'tools', 'Harness', 'harness.json')
probe = r'''
import importlib, os, sys, json
sys.path.insert(0, r'%s')
sys.argv = ['x']
m = importlib.import_module(sys.argv_mod) if False else None
'''
cwd2 = os.path.join(REPO, 'Doc/vm_multi_project/p4/_w9/cwd2'); os.makedirs(cwd2, exist_ok=True)
same = diff = err = 0
for f in fs:
    mod = f.split('/')[-1][:-3]
    if mod in ('test_unverified_gate',):
        continue  # 시험 스크립트(import 하면 시험이 돎). 줄 비교로 확인
    code = ("import importlib, os, sys, json; sys.path.insert(0, r'%s'); sys.argv=['x']; m = importlib.import_module('%s'); "
            "o = {k: getattr(m, k) for k in ('ROOT', '_ROOT_', 'PATH') if hasattr(m, k)}; "
            "o['hp'] = m._harness_path() if hasattr(m, '_harness_path') else None; print('@@' + json.dumps(o))") % (os.path.join(REPO, 'tools/Harness/verify'), mod)
    for cwd in (REPO, cwd2):
        try:
            p = subprocess.run([sys.executable, '-c', code], cwd=cwd, capture_output=True, timeout=60, encoding='utf-8', errors='replace', env=dict(os.environ, VIBE_PROJECT=''))
        except subprocess.TimeoutExpired:
            err += 1; print('TIMEOUT', mod, cwd); continue
        line = [l for l in p.stdout.splitlines() if l.startswith('@@')]
        if not line:
            err += 1; print('ERR', mod, cwd, (p.stderr or '')[-300:]); continue
        import json
        o = json.loads(line[-1][2:])
        ok = all(os.path.normcase(os.path.abspath(o[k])) == os.path.normcase(EXP_ROOT) for k in ('ROOT', '_ROOT_') if k in o and o[k])
        ok = ok and all(os.path.normcase(o[k]) == os.path.normcase(EXP_H) for k in ('PATH', 'hp') if o.get(k))
        if ok: same += 1
        else: diff += 1; print('DIFF', mod, cwd, o)
print('import 대조 %d 건 같음 %d 다름 %d 오류 %d' % (same + diff + err, same, diff, err))
