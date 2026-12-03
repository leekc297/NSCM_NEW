# -*- coding: utf-8 -*-
"""묶음6 VM 시험 분류표(개선안 20261202234730_SELF_2, 2026-12-03).
tools/VibeManager/test/t_*.js 중 harness.json 을 적은 파일을 임시 폴더 fixture / 저장소 읽기로 나눠
Doc/vm_multi_project/p4/vm_tests_class.csv 로 씀(UTF-8 BOM, CRLF).
판정
  저장소 읽기 = harness.json 경로를 저장소 폴더 변수(REPO, VM/.., __dirname/../..)로 만들거나, 저장소 폴더를 인자로 받는 함수가 읽는 줄이 있음
  fixture     = 임시 폴더(mkdtemp, os.tmpdir) 아래에 harness.json 을 만들어 시험 대상에 넘김. 저장소 읽기 줄 없음
사용: python -u classify_tests.py [--check]   (--check = 파일을 쓰지 않고 기존 csv 와 비교, 다르면 종료 코드 1)
"""
import csv, io, os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
D = os.path.join(REPO, 'tools', 'VibeManager', 'test')
OUT = os.path.join(HERE, '..', 'vm_tests_class.csv')
TMP_RE = re.compile(r'mkdtemp|os\.tmpdir\(\)')
REPO_RE = re.compile(r"\b(REPO|repo)\b[^;]*'harness\.json'|__dirname\s*,\s*'\.\.'\s*,\s*'\.\.'[^;]*'harness\.json'")
# 저장소 폴더를 인자로 받아 읽는 함수(자동 판정 밖). 파일: {줄: 사유}
MANUAL = {
    't_vibe_ctx.js': {
        46: "docPaths(root) = 종전 계산 복사본. legacyPaths(c, [REPO]) 가 저장소 루트로 부름",
    },
}
# 저장소 읽기 파일 조치. 파일: (조치, 사유)
ACTION = {
    't_vibe_ctx.js': ('유지(해석기 대조 기준값)',
                      '46줄 종전 계산 복사본과 177줄 종전 경로 기대값이 해석기 결과(resolve, harnessFile, loadHarness)를 재는 기준임. '
                      '해석기를 거치게 바꾸면 해석기 결과를 해석기 결과와 비교하게 됨. 186줄은 해석기 harnessFile 호출임. 결정 목록 E4-1'),
}
HEAD = ['file', 'class', 'harness_lines', 'tmp_line', 'repo_read_lines', 'action', 'note']
rows = []
for f in sorted(os.listdir(D)):
    if not re.match(r't_.*\.js$', f):
        continue
    t = open(os.path.join(D, f), encoding='utf-8', errors='replace').read()
    if 'harness.json' not in t:
        continue
    lines = t.split('\n')
    hl = [i for i, l in enumerate(lines, 1) if 'harness.json' in l]
    tmp = [i for i, l in enumerate(lines, 1) if TMP_RE.search(l)]
    rr = {i: '저장소 폴더 변수로 harness.json 경로 만듦' for i, l in enumerate(lines, 1) if REPO_RE.search(l)}
    rr.update(MANUAL.get(f, {}))
    if rr:
        cls = '저장소 읽기'
        act, note = ACTION.get(f, ('확인 필요', '조치 미정'))
    else:
        cls = 'fixture'
        act = '유지'
        note = '임시 폴더 harness.json 을 시험 대상에 넘김' if tmp else '임시 폴더 생성 줄 없음 확인 필요'
    rows.append([f'tools/VibeManager/test/{f}', cls, str(len(hl)), str(tmp[0]) if tmp else '',
                 ';'.join(f'{k}' for k in sorted(rr)), act, note])
buf = io.StringIO(newline='')
w = csv.writer(buf, lineterminator='\r\n')
w.writerow(HEAD)
w.writerows(rows)
text = '﻿' + buf.getvalue()
n_fix = sum(1 for r in rows if r[1] == 'fixture'); n_repo = len(rows) - n_fix
print(f'파일 {len(rows)} fixture {n_fix} 저장소 읽기 {n_repo}')
for r in rows:
    if r[1] != 'fixture' or not r[3]:
        print('  ' + ' | '.join(r))
if '--check' in sys.argv:
    old = open(OUT, encoding='utf-8', newline='').read() if os.path.exists(OUT) else ''
    same = old == text
    print('csv 비교', '같음' if same else '다름')
    sys.exit(0 if same else 1)
with open(OUT, 'w', encoding='utf-8', newline='') as fh:
    fh.write(text)
print('씀', os.path.normpath(OUT))
