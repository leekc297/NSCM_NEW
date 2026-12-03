# -*- coding: utf-8 -*-
"""묶음6 그 밖 검증(개선안 20261202234731_SELF_2). 사용: python -u verify.py <before|after>
1 py_compile 대상 .py 오류 수
2 node --check 대상 .js 오류 수
3 tools/CommonSync/test_fetch_lock.py 종료 코드, PASS/FAIL 줄
4 (after) 해석기 블록만 떼어 실행한 ROOT, TOOLS, HARNESS_FILE 값 = 종전 계산 값(저장소 cwd, C:\\ cwd)
결과 _b6o/<tag>.json
"""
import json, os, py_compile, re, subprocess, sys, tempfile
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, HERE)
import scan  # noqa: E402

tag = sys.argv[1]
res = {'tag': tag}
fl = scan.files()
py = [f for f in fl if f.endswith('.py')]
js = [f for f in fl if f.endswith('.js')]
errs = []
for f in py:
    try:
        py_compile.compile(os.path.join(REPO, f), cfile=os.path.join(tempfile.gettempdir(), 'b6o_pyc', f.replace('/', '_') + 'c'), doraise=True)
    except Exception as e:
        errs.append('%s: %s' % (f, e))
res['py_compile'] = {'files': len(py), 'errors': errs}
jerr = []
for f in js:
    r = subprocess.run(['node', '--check', os.path.join(REPO, f)], capture_output=True, timeout=60)
    if r.returncode:
        jerr.append('%s: %s' % (f, r.stderr.decode('utf-8', 'replace')[-300:]))
res['node_check'] = {'files': len(js), 'errors': jerr}

env = dict(os.environ, PYTHONIOENCODING='utf-8')
r = subprocess.run([sys.executable, '-u', os.path.join(REPO, 'tools', 'CommonSync', 'test_fetch_lock.py')], cwd=REPO, capture_output=True, timeout=300, env=env)
out = (r.stdout + r.stderr).decode('utf-8', 'replace').strip().splitlines()
res['test_fetch_lock'] = {'rc': r.returncode, 'pass': sum(1 for l in out if 'PASS' in l), 'fail': sum(1 for l in out if 'FAIL' in l), 'tail': out[-4:]}

if tag == 'after':
    # 해석기 블록(TAG 줄 ~ except 블록 끝) 만 떼어 두 cwd 에서 실행
    TAGK = '20261202234731_SELF_2'
    probe = r'''
import os, sys, json
f = sys.argv[1]; src = open(f, encoding='utf-8').read().replace('\r\n', '\n').split('\n')
i = next(k for k, l in enumerate(src) if l.startswith('# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트'))
j = i + 1
while j < len(src) and (src[j].startswith(('import os as _vc_os', '_HARNESS_DIR', 'try:', 'except Exception:', '    ')) ): j += 1
g = {'__file__': f, '__name__': 'probe'}
exec('\n'.join(src[i:j]), g)
o = {k: g.get(k) for k in ('ROOT', 'TOOLS', 'HARNESS_FILE')}
os.environ['_VC_FAIL'] = '1'
print(json.dumps(o, ensure_ascii=False))
'''
    vals = {}
    for f in py:
        p = os.path.join(REPO, f)
        if TAGK not in open(p, encoding='utf-8').read():
            continue
        vals[f] = {}
        for cwd in (REPO, 'C:\\'):
            rr = subprocess.run([sys.executable, '-c', probe, p], cwd=cwd, capture_output=True, timeout=60, env=env)
            vals[f][cwd] = json.loads(rr.stdout.decode('utf-8')) if rr.returncode == 0 else {'error': rr.stderr.decode('utf-8', 'replace')[-300:]}
    bad = []
    for f, d in vals.items():
        for cwd, o in d.items():
            if 'error' in o:
                bad.append('%s %s: %s' % (f, cwd, o['error'])); continue
            if o['ROOT'] is not None and os.path.normcase(o['ROOT']) != os.path.normcase(REPO):
                bad.append('%s %s ROOT %s' % (f, cwd, o['ROOT']))
            if os.path.normcase(o['TOOLS']) != os.path.normcase(os.path.join(REPO, 'tools')):
                bad.append('%s %s TOOLS %s' % (f, cwd, o['TOOLS']))
            if o['HARNESS_FILE'] is not None and os.path.normcase(o['HARNESS_FILE']) != os.path.normcase(os.path.join(REPO, 'tools', 'Harness', 'harness.json')):
                bad.append('%s %s HARNESS_FILE %s' % (f, cwd, o['HARNESS_FILE']))
    res['block_values'] = {'files': len(vals), 'bad': bad, 'sample': dict(list(vals.items())[:2])}

json.dump(res, open(os.path.join(HERE, tag + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('py_compile %d파일 오류 %d · node --check %d파일 오류 %d · test_fetch_lock rc %d PASS %d FAIL %d%s' % (
    len(py), len(errs), len(js), len(jerr), res['test_fetch_lock']['rc'], res['test_fetch_lock']['pass'], res['test_fetch_lock']['fail'],
    (' · 블록 값 %d파일 어긋남 %d' % (res['block_values']['files'], len(res['block_values']['bad']))) if 'block_values' in res else ''))
for e in errs + jerr + res.get('block_values', {}).get('bad', []):
    print('  ' + e)
print('  test_fetch_lock 끝 줄: ' + ' | '.join(res['test_fetch_lock']['tail']))
