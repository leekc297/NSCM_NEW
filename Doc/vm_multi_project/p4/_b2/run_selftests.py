"""tools/E2E/lib/*.selftest.js 전부 실행, 파일별 종료 코드와 PASS/FAIL 줄 수 기록 (개선안 20261202234727_SELF)
사용: python -u run_selftests.py <출력 json>"""
import glob, json, os, subprocess, sys, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
LIB = os.path.join(ROOT, 'tools', 'E2E', 'lib')
out = sys.argv[1]
res = {}
t0 = time.time()
for f in sorted(glob.glob(os.path.join(LIB, '*.selftest.js'))):
    n = os.path.basename(f)
    s = time.time()
    try:
        p = subprocess.run(['node', f], cwd=ROOT, capture_output=True, timeout=180)
        txt = (p.stdout + p.stderr).decode('utf-8', 'replace')
        rc = p.returncode
    except subprocess.TimeoutExpired:
        txt, rc = 'TIMEOUT', -9
    lines = txt.splitlines()
    res[n] = {'rc': rc, 'pass': sum(1 for x in lines if x.startswith('PASS')),
              'fail': sum(1 for x in lines if x.startswith('FAIL')), 'sec': round(time.time() - s, 1),
              'tail': lines[-3:] if rc != 0 else []}
    print(n, rc, res[n]['pass'], res[n]['fail'], res[n]['sec'], flush=True)
ok = sum(1 for v in res.values() if v['rc'] == 0)
json.dump({'files': len(res), 'rc0': ok, 'sec': round(time.time() - t0, 1), 'res': res},
          open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'files {len(res)} rc0 {ok} sec {round(time.time() - t0, 1)}')
