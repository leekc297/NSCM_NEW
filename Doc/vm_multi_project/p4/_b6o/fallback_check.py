# -*- coding: utf-8 -*-
"""묶음6 그 밖: vibe_ctx import 실패 때 종전 계산 값 확인. 사용: python -u fallback_check.py (저장소 cwd)"""
import os, sys, subprocess
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
sys.path.insert(0, HERE)
import scan  # noqa: E402
sys.modules['vibe_ctx'] = None  # import 실패 흉내
bad = n = 0
for f in scan.files():
    if not f.endswith('.py'):
        continue
    p = os.path.join(REPO, f)
    src = open(p, encoding='utf-8').read().replace('\r\n', '\n').split('\n')
    i = next((k for k, l in enumerate(src) if l.startswith('# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트')), None)
    if i is None:
        continue
    j = i + 1
    while j < len(src) and src[j].startswith(('import os as _vc_os', '_HARNESS_DIR', 'try:', 'except Exception:', '    ')):
        j += 1
    g = {'__file__': p, 'os': os, 'HERE': os.path.dirname(p)}
    exec('\n'.join(src[i:j]), g)
    n += 1
    nc = os.path.normcase
    ok = nc(os.path.abspath(g['TOOLS'])) == nc(os.path.join(REPO, 'tools'))
    ok = ok and ('ROOT' not in g or nc(os.path.abspath(g['ROOT'])) == nc(REPO))
    ok = ok and ('HARNESS_FILE' not in g or nc(os.path.abspath(g['HARNESS_FILE'])) == nc(os.path.join(REPO, 'tools', 'Harness', 'harness.json')))
    if not ok:
        bad += 1
        print('어긋남', f, g.get('ROOT'), g['TOOLS'])
print('import 실패 경로 블록 %d파일 · 어긋남 %d' % (n, bad))
js = "const p=require('path');const v=require(p.join(process.argv[1],'tools','VibeManager','vibe-ctx'));console.log('recon 기본 harness 같음', v.harnessFile()===p.join(process.argv[1],'tools','Harness','harness.json'), v.harnessFile())"
r = subprocess.run(['node', '-e', js, REPO], capture_output=True, cwd=REPO, timeout=60)
print(r.stdout.decode('utf-8', 'replace').strip(), r.stderr.decode('utf-8', 'replace').strip()[-300:])
