# 개선안 20261202234725_SELF 작업용: py_compile + --selftest 있는 파일 실행 결과 기록
import json, os, py_compile, subprocess, sys, time
ROOT = r'C:\Projects\NSCM'
tag = sys.argv[1]
fs = open(os.path.join(ROOT, 'Doc/vm_multi_project/p4/B1/_w9_list.txt'), encoding='utf-8').read().split()
out = {'tag': tag, 'start': time.strftime('%Y-%m-%d %H:%M:%S'), 'compile': {}, 'selftest': {}}
for f in fs:
    try:
        compile(open(os.path.join(ROOT, f), 'rb').read(), f, 'exec')
        out['compile'][f] = 'ok'
    except Exception as e:
        out['compile'][f] = 'ERR ' + str(e)[:300]
st = [f for f in fs if '--selftest' in open(os.path.join(ROOT, f), encoding='utf-8').read()]
for f in st:
    t = time.time()
    args = [sys.executable, '-u', os.path.join(ROOT, f), '--selftest']
    try:
        p = subprocess.run(args, cwd=ROOT, capture_output=True, timeout=300, encoding='utf-8', errors='replace')
        lines = (p.stdout + p.stderr).strip().splitlines()
        fails = [l for l in lines if 'FAIL' in l and 'FAIL 0' not in l and 'fail 0' not in l.lower()]
        out['selftest'][f] = {'rc': p.returncode, 'sec': round(time.time() - t, 1), 'last': lines[-3:], 'fail_lines': fails[:5]}
    except subprocess.TimeoutExpired:
        out['selftest'][f] = {'rc': 'TIMEOUT', 'sec': 300}
# checklist_selftest.py --compare-only SCP0007(E2E 실행 없음). 결과 파일 2개는 실행 뒤 원래 바이트로 되돌림
import hashlib
od = os.path.join(ROOT, 'Doc', 'verify', 'SCP0007', 'selftest')
keep = {}
for n in os.listdir(od):
    p = os.path.join(od, n)
    if os.path.isfile(p):
        keep[n] = open(p, 'rb').read()
p = subprocess.run([sys.executable, '-u', os.path.join(ROOT, 'tools/Harness/verify/checklist_selftest.py'), 'SCP0007', '--compare-only'], cwd=ROOT, capture_output=True, timeout=300, encoding='utf-8', errors='replace')
lines = (p.stdout + p.stderr).strip().splitlines()
out['checklist_selftest'] = {'rc': p.returncode, 'last': lines[-6:]}
for n in os.listdir(od):
    q = os.path.join(od, n)
    if os.path.isfile(q) and n not in keep:
        os.remove(q)
for n, b in keep.items():
    open(os.path.join(od, n), 'wb').write(b)
out['checklist_selftest']['restored'] = all(open(os.path.join(od, n), 'rb').read() == b for n, b in keep.items())
out['end'] = time.strftime('%Y-%m-%d %H:%M:%S')
json.dump(out, open(os.path.join(ROOT, 'Doc/vm_multi_project/p4/_w9/m_%s.json' % tag), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ce = sum(1 for v in out['compile'].values() if v != 'ok')
rc0 = sum(1 for v in out['selftest'].values() if v.get('rc') == 0)
print('[%s] %s~%s py_compile %d/%d 오류 %d, selftest rc0 %d/%d' % (tag, out['start'], out['end'], len(fs) - ce, len(fs), ce, rc0, len(out['selftest'])))
print('  checklist_selftest SCP0007 --compare-only', out['checklist_selftest'])
for k, v in out['selftest'].items():
    if v.get('rc') != 0:
        print('  ', k, v.get('rc'), v.get('fail_lines'), v.get('last'))
