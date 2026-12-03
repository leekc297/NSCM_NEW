# -*- coding: utf-8 -*-
"""묶음6 tools/Harness 최상위 검증(개선안 20261202234729_SELF). node --check 14건, py_compile 3건, t_gen_check_smoke.js
사용: python -u verify.py <before|after>  결과 = 같은 폴더 <단계>.json
"""
import datetime, json, os, py_compile, subprocess, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
H = os.path.join(REPO, 'tools', 'Harness')
JS = ['actions-checklist', 'check-pkg', 'check', 'gap', 'gen-pkg', 'gen-register-sql', 'gen', 'mine-examples',
      'pipeline', 'plan_release', 'repair-loop', 'snapshot', 'suggest-rules', 'test/t_gen_check_smoke']
PY = ['plan_state.py', 'vibe_merge.py', 'refs/build_search_cond.py']
stage = sys.argv[1]
out = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'node_check_fail': [], 'py_compile_fail': []}
for f in JS:
    r = subprocess.run(['node', '--check', os.path.join(H, f + '.js')], capture_output=True, text=True, encoding='utf-8', timeout=60)
    if r.returncode:
        out['node_check_fail'].append([f, (r.stderr or '')[-300:]])
for f in PY:
    try:
        py_compile.compile(os.path.join(H, f), doraise=True, cfile=os.path.join(os.environ.get('TEMP', HERE), 'b6_pyc.pyc'))
    except py_compile.PyCompileError as e:
        out['py_compile_fail'].append([f, str(e)[-300:]])
r = subprocess.run(['node', os.path.join(H, 'test', 't_gen_check_smoke.js')], cwd=REPO, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=600)
out['smoke_rc'] = r.returncode
out['smoke_tail'] = ((r.stdout or '') + (r.stderr or ''))[-1500:]
out['done'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
with open(os.path.join(HERE, stage + '.json'), 'w', encoding='utf-8') as fp:
    json.dump(out, fp, ensure_ascii=False, indent=1)
print(json.dumps({k: out[k] for k in ('at', 'node_check_fail', 'py_compile_fail', 'smoke_rc', 'done')}, ensure_ascii=False))
print(out['smoke_tail'][-600:])
