# -*- coding: utf-8 -*-
"""20261202064323_SELF_2 검증 실행기: python run.py <tag> 로 스캔·selftest·묶음 수를 파일로 남김"""
import datetime, json, subprocess, sys, os
ROOT = r'C:/Projects/NSCM'
D = os.path.join(ROOT, '.vibe/orch/selfcheck/_t2_49')
tag = sys.argv[1]
mode = sys.argv[2] if len(sys.argv) > 2 else 'scan'
def run(args, log, to):
    t0 = datetime.datetime.now()
    with open(os.path.join(D, log), 'w', encoding='utf-8') as f:
        r = subprocess.run([sys.executable, '-u'] + args, cwd=ROOT, stdout=f, stderr=subprocess.STDOUT, timeout=to)
    print(log, 'rc=', r.returncode, 'sec=', round((datetime.datetime.now() - t0).total_seconds(), 1))
print('start', datetime.datetime.now().strftime('%F %T'))
if mode == 'scan':
    run(['tools/Harness/verify/facts_lockrules.py', '--selftest'], f'st_{tag}.log', 300)
    run(['tools/Harness/verify/lockfacts_scan.py', '--out', os.path.join(D, f'{tag}.json')], f'{tag}.log', 600)
elif mode == 'regen':
    run(['tools/Harness/verify/lockfacts_scan.py', '--regen-compare', '--ids', 'DMF0049', '--out', os.path.join(D, f'regen_{tag}.json')], f'regen_{tag}.log', 600)
elif mode == 'regenall':
    run(['tools/Harness/verify/lockfacts_scan.py', '--regen-compare', '--out', os.path.join(D, f'regenall_{tag}.json')], f'regenall_{tag}.log', 1800)
elif mode == 'eng':
    run(['tools/Harness/verify/engine_selfcheck.py'], f'eng_{tag}.log', 900)
print('end', datetime.datetime.now().strftime('%F %T'))
