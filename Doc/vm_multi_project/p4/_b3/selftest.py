# -*- coding: utf-8 -*-
"""묶음3 AsisLive 자기 시험(런처 실행 없음, 개선안 20261202234727_SELF_2)
1) tools/AsisLive/*.py py_compile 오류 수
2) 모듈마다 새 프로세스에서 import(__main__ 아님) 뒤 ROOT 값, 종전 계산 값(tools/AsisLive/../..)과 같은지
3) asis_live_run.live_user(), asis_view.mode(), asis_view.keep_runs() 값
4) asis_view.py --selftest 종료 코드
사용: python -u selftest.py <결과 json>
"""
import glob, json, os, py_compile, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
AL = os.path.join(REPO, 'tools', 'AsisLive')
OLD_ROOT = os.path.abspath(os.path.join(AL, '..', '..'))
out = {'compile_err': [], 'root': {}, 'root_diff': [], 'import_err': {}}
files = sorted(glob.glob(os.path.join(AL, '*.py')))
for f in files:
    try:
        py_compile.compile(f, doraise=True, cfile=os.path.join(os.environ.get('TEMP', '.'), 'b3_pyc', os.path.basename(f) + 'c'))
    except py_compile.PyCompileError as e:
        out['compile_err'].append('%s: %s' % (os.path.basename(f), e))
out['compile_total'] = len(files)
PROBE = r'''
import sys, os, importlib, json
sys.path.insert(0, %r)
m = importlib.import_module(%r)
r = getattr(m, "ROOT", None)
print("@@" + json.dumps({"ROOT": os.path.abspath(r) if isinstance(r, str) else None}))
'''
for f in files:
    mod = os.path.basename(f)[:-3]
    if mod in ('asis_live_winwatch',):
        continue
    p = subprocess.run([sys.executable, '-c', PROBE % (AL, mod)], cwd=REPO, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
    line = [x for x in p.stdout.splitlines() if x.startswith('@@')]
    if p.returncode != 0 or not line:
        out['import_err'][mod] = (p.stderr or p.stdout)[-300:]
        continue
    r = json.loads(line[-1][2:])['ROOT']
    out['root'][mod] = r
    if r is not None and os.path.normcase(r) != os.path.normcase(OLD_ROOT):
        out['root_diff'].append('%s=%s' % (mod, r))
VAL = r'''
import sys, json
sys.path.insert(0, %r)
import asis_live_run as R, asis_view as V
print("@@" + json.dumps({"live_user": R.live_user(), "view_mode": V.mode(), "keep_runs": V.keep_runs()}))
'''
p = subprocess.run([sys.executable, '-c', VAL % AL], cwd=REPO, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
line = [x for x in p.stdout.splitlines() if x.startswith('@@')]
out['values'] = json.loads(line[-1][2:]) if line else {'error': (p.stderr or p.stdout)[-300:]}
p = subprocess.run([sys.executable, '-u', os.path.join(AL, 'asis_view.py'), '--selftest'], cwd=REPO, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=60)
out['view_selftest_rc'] = p.returncode
out['view_selftest_tail'] = p.stdout.strip().splitlines()[-3:]
out['old_root'] = OLD_ROOT
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('compile %d/%d 오류 %d | import 오류 %d | ROOT 있는 모듈 %d, 종전 값과 다름 %d | 값 %s | asis_view --selftest rc=%s %s' % (
    len(files) - len(out['compile_err']), len(files), len(out['compile_err']), len(out['import_err']),
    sum(1 for v in out['root'].values() if v), len(out['root_diff']), json.dumps(out['values'], ensure_ascii=False),
    out['view_selftest_rc'], ' / '.join(out['view_selftest_tail'])))
