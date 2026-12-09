#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""asis_build.py 시험(2026-12-08).

python tools/Role/4gl/test_asis_build.py          # 로그 파싱 + 없는 화면ID + 실제 빌드 2건
python tools/Role/4gl/test_asis_build.py --no-build   # 빌드 없이 파싱, 입력 오류만
기준: build12_scp0041.log:228 오류 0개, build10_scp0112.log:280 오류 0개
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TOOL = os.path.join(HERE, 'asis_build.py')
LOGS = os.path.join(ROOT, 'GSCM', '_build_logs')
BASE = {'SCP0041': ('build12_scp0041.log', 228), 'SCP0112': ('build10_scp0112.log', 280)}

fails = []


def run(args, timeout=400):
    p = subprocess.run([sys.executable, TOOL] + args, capture_output=True, timeout=timeout)
    out = p.stdout.decode('utf-8', 'replace')
    try:
        return p.returncode, json.loads(out)
    except ValueError:
        return p.returncode, {'raw': out, 'stderr': p.stderr.decode('utf-8', 'replace')}


def check(name, cond, detail=''):
    print(('PASS ' if cond else 'FAIL ') + name + (('  ' + detail) if detail else ''))
    if not cond:
        fails.append(name)


def main():
    no_build = '--no-build' in sys.argv
    base_err = {}
    # 1) 기준 로그 파싱: 요약 줄 번호와 오류 0개
    for sid, (log, line) in BASE.items():
        rc, j = run(['--parse', os.path.join(LOGS, log)])
        base_err[sid] = j.get('errors')
        check('기준 로그 %s 오류 0개, %d행' % (log, line),
              rc == 0 and j.get('errors') == 0 and j.get('errors_line') == line,
              'errors=%s line=%s' % (j.get('errors'), j.get('errors_line')))
        wc = j.get('warning_codes') or {}
        check('기준 로그 %s 경고 코드 합계 = 경고 %s개' % (log, j.get('warnings')),
              sum(wc.values()) == j.get('warnings') and 'MSB3245' in wc,
              json.dumps(wc, ensure_ascii=False))
    # 2) 없는 화면ID, 형식 오류, 후보 여러 개
    rc, j = run(['SCP9999'])
    check('없는 화면ID SCP9999 오류 종료', rc == 2 and j.get('ok') is False and 'csproj 없음' in j.get('error', ''),
          j.get('error', ''))
    rc, j = run(['abc'])
    check('형식 오류 abc 오류 종료', rc == 2 and '형식' in j.get('error', ''), j.get('error', ''))
    rc, j = run(['SCP0049'])
    check('csproj 여러 개 SCP0049 오류 종료', rc == 2 and len(j.get('candidates', [])) >= 2,
          '후보 %d개' % len(j.get('candidates', [])))
    rc, j = run(['SCP0041', '--list'])
    check('SCP0041 후보 1개', rc == 0 and len(j.get('candidates', [])) == 1, str(j.get('candidates')))
    if no_build:
        print('빌드 시험 건너뜀(--no-build)')
    else:
        # 3) 실제 빌드: 오류 개수가 기준 로그와 같음
        for sid in BASE:
            rc, j = run([sid])
            b = (j.get('builds') or [{}])[0]
            check('%s 빌드 오류 %s개 = 기준 %s개' % (sid, b.get('errors'), base_err[sid]),
                  rc == 0 and b.get('errors') == base_err[sid] == 0 and not b.get('timed_out')
                  and sum((b.get('warning_codes') or {}).values()) == b.get('warnings'),
                  'log=%s 경고=%s 코드=%s MSB3245=%s %ss' % (b.get('log'), b.get('warnings'),
                                                         json.dumps(b.get('warning_codes'), ensure_ascii=False),
                                                         b.get('missing_assemblies_MSB3245'), b.get('elapsed_sec')))
    print('결과: FAIL %d건' % len(fails) if fails else '결과: 전부 PASS')
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
