# -*- coding: utf-8 -*-
"""묶음5 Docs 검증(개선안 20261202234728_SELF_2). 사용: python -u verify.py <before|after>
1 py_compile tools/Docs/*.py 오류 수
2 test_ops_struct.py, test_vm_intro.py 종료 코드
3 doc_style.py 같은 입력(고정 md 2개) → 출력(stdout, 보고 파일 sha256) 저장
4 모듈 ROOT 값(저장소 cwd, C:\\ cwd)
결과 _b5/<tag>.json
"""
import glob, hashlib, json, os, py_compile, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DOCS = os.path.join(REPO, 'tools', 'Docs')
tag = sys.argv[1]
res = {'tag': tag}

errs = []
for f in sorted(glob.glob(os.path.join(DOCS, '*.py'))):
    try:
        py_compile.compile(f, cfile=os.path.join(tempfile.gettempdir(), 'b5_pyc', os.path.basename(f) + 'c'), doraise=True)
    except Exception as e:
        errs.append('%s: %s' % (os.path.basename(f), e))
res['py_compile'] = {'files': len(glob.glob(os.path.join(DOCS, '*.py'))), 'errors': errs}

env = dict(os.environ, PYTHONIOENCODING='utf-8')
for t in ('test_ops_struct.py', 'test_vm_intro.py'):
    r = subprocess.run([sys.executable, '-u', os.path.join(DOCS, t)], cwd=REPO, capture_output=True, timeout=300, env=env)
    out = (r.stdout + r.stderr).decode('utf-8', 'replace').strip().splitlines()
    res[t] = {'rc': r.returncode, 'tail': out[-3:]}

for name, args in (('test_ui_design', ['test_ui_design.py']), ('ui_design_selftest', ['ui_design.py', 'selftest']), ('ui_design_lookup_selftest', ['ui_design_lookup.py', '--selftest'])):
    r = subprocess.run([sys.executable, '-u', os.path.join(DOCS, args[0])] + args[1:], cwd=REPO, capture_output=True, timeout=900, env=env)
    out = (r.stdout + r.stderr).decode('utf-8', 'replace').strip().splitlines()
    res[name] = {'rc': r.returncode, 'pass': sum(1 for l in out if 'PASS' in l), 'fail': sum(1 for l in out if 'FAIL' in l), 'tail': out[-3:]}

INPUTS = [os.path.join(REPO, 'Doc', 'vm_multi_project', 'p4', 'targets_summary.md'),
          os.path.join(REPO, 'tools', 'VibeManager', 'rules', '50_DOC_STYLE.md')]
od = os.path.join(tempfile.gettempdir(), 'b5_docstyle_' + tag)
os.makedirs(od, exist_ok=True)
for f in glob.glob(os.path.join(od, '*')):
    os.remove(f)
ds = []
for cwd in (REPO, 'C:\\'):
    r = subprocess.run([sys.executable, '-u', os.path.join(DOCS, 'doc_style.py')] + INPUTS + ['--out', od], cwd=cwd, capture_output=True, timeout=300, env=env)
    outs = {os.path.basename(f): hashlib.sha256(open(f, 'rb').read()).hexdigest() for f in sorted(glob.glob(os.path.join(od, '*')))}
    ds.append({'cwd': cwd, 'rc': r.returncode, 'stdout': r.stdout.decode('utf-8', 'replace').replace(od, '<OUT>'), 'stderr': r.stderr.decode('utf-8', 'replace')[-500:], 'files': outs})
res['doc_style'] = ds

MODS = ['doc_style', 'make_docs', 'make_testcases', 'md2xlsx', 'ops_struct', 'ops_tobe', 'screen_status', 'ui_design', 'user_manual', 'vm_intro', 'ops_manual', 'ui_design_lookup']
code = ('import sys, os, json; sys.argv=[sys.argv[0]]; sys.path.insert(0, %r); out={}\n'
        'for m in %r:\n'
        '    try:\n'
        '        mod = __import__(m); out[m] = {k: os.path.normcase(str(getattr(mod, k))) for k in ("ROOT", "TOOLS", "VM", "TOBE_RULES", "RECON_DIR", "OUT_DIR") if hasattr(mod, k)}\n'
        '    except BaseException as e:\n'
        '        out[m] = "ERR " + type(e).__name__ + ": " + str(e)[:150]\n'
        'print("@@" + json.dumps(out, ensure_ascii=False))') % (DOCS, MODS)
vals = {}
for cwd in (REPO, 'C:\\'):
    r = subprocess.run([sys.executable, '-c', code], cwd=cwd, capture_output=True, timeout=300, env=env)
    s = r.stdout.decode('utf-8', 'replace')
    line = [l for l in s.splitlines() if l.startswith('@@')]
    vals[cwd] = json.loads(line[-1][2:]) if line else {'ERR': s[-300:] + r.stderr.decode('utf-8', 'replace')[-500:]}
res['module_values'] = vals
json.dump(res, open(os.path.join(HERE, tag + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({'py_compile_err': len(errs), 'ops': res['test_ops_struct.py']['rc'], 'vm': res['test_vm_intro.py']['rc'],
                  'doc_style_rc': [d['rc'] for d in ds],
                  'extra': {k: [res[k]['rc'], res[k]['pass'], res[k]['fail']] for k in ('test_ui_design', 'ui_design_selftest', 'ui_design_lookup_selftest')}}, ensure_ascii=False))
