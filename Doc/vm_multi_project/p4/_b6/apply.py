# -*- coding: utf-8 -*-
"""묶음6 tools/Harness 최상위 JS 반영(개선안 20261202234729_SELF, 2026-12-03).
harness.json 기본 경로 path.join(__dirname|HERE, 'harness.json') → HARNESS_JSON(vibe-ctx.harnessFile(), 실패 = 종전 경로).
require('path') 가 있는 첫 줄 뒤에 정의 2줄을 넣음. 줄 끝(CRLF/LF) 유지. 이미 HARNESS_JSON 정의가 있으면 건너뜀.
사용: python -u apply.py [--dry]
"""
import os, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
H = os.path.join(REPO, 'tools', 'Harness')
DRY = '--dry' in sys.argv
TAG = "// 2026-12-03 VMO 20261202234729_SELF: harness.json 기본 경로 = vibe-ctx.harnessFile()(NSCM = 종전 tools/Harness/harness.json). 해석 실패 = 종전 경로"
# 파일: (기준 폴더 식, 종전 문자열)
FILES = {
    'actions-checklist.js': '__dirname', 'check-pkg.js': '__dirname', 'check.js': '__dirname', 'gap.js': '__dirname',
    'gen-pkg.js': '__dirname', 'gen-register-sql.js': '__dirname', 'gen.js': '__dirname', 'mine-examples.js': '__dirname',
    'pipeline.js': '__dirname', 'repair-loop.js': '__dirname', 'snapshot.js': '__dirname', 'suggest-rules.js': '__dirname',
    'test/t_gen_check_smoke.js': 'HERE',
}


def define(base):
    vc = "path.join(__dirname, '..', 'VibeManager', 'vibe-ctx')" if base == '__dirname' else "path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx')"
    old = "path.join(%s, 'harness.json')" % ('__dirname' if base == '__dirname' else "path.resolve(__dirname, '..')")
    return [TAG, "const HARNESS_JSON = (() => { try { return require(%s).harnessFile(); } catch (_) { return %s; } })();" % (vc, old)]


bad = 0
for rel, base in FILES.items():
    p = os.path.join(H, rel)
    raw = open(p, 'rb').read()
    txt = raw.decode('utf-8')
    nl = '\r\n' if '\r\n' in txt else '\n'
    if 'const HARNESS_JSON' in txt:
        print('건너뜀(이미 있음)', rel)
        continue
    old = "path.join(%s, 'harness.json')" % base
    n = txt.count(old)
    lines = txt.split(nl)
    idx = next((i for i, l in enumerate(lines) if "require('path')" in l), None)
    if idx is None or n == 0:
        print('실패', rel, 'require 줄', idx, '종전 문자열', n)
        bad += 1
        continue
    lines = lines[:idx + 1] + define(base) + lines[idx + 1:]
    new = nl.join(lines).replace(old, 'HARNESS_JSON')
    # 정의 줄 안의 종전 경로는 되돌림(replace 가 바꾼 것)
    for d in define(base):
        pass
    new = new.replace("catch (_) { return HARNESS_JSON; }", "catch (_) { return %s; }" % ("path.join(__dirname, 'harness.json')" if base == '__dirname' else "path.join(path.resolve(__dirname, '..'), 'harness.json')"))
    left = new.count(old)
    print(rel, '바꿈', n, '정의 줄', idx + 2, '남은 종전', left, nl == '\r\n' and 'CRLF' or 'LF')
    if not DRY:
        open(p, 'wb').write(new.encode('utf-8'))
sys.exit(1 if bad else 0)
