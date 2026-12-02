# -*- coding: utf-8 -*-
"""judge.py lock_rule_file_ok(VMO 20261128162910_SELF · R275 · T688 소비처 일치) 입증

  python tools/Harness/verify/judge_lockfile_selftest.py --selftest
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def selftest():
    import judge
    ok = judge.lock_rule_file_ok
    main = {'line': '120', 'columns': 'A', 'file': 'DMF0042_3_BizPlan', 'variant': ''}
    var = {'line': '120', 'columns': 'B', 'file': 'DMF0042_BizPlan', 'variant': 'Y'}
    old = {'line': '120', 'columns': 'C'}
    rules = [var, main]
    pick = lambda ref: next((l for l in rules if l['line'] == '120' and ok(l, ref)), None)
    cases = [('같은 파일 = 씀', ok(main, 'DMF0042_3_BizPlan.cs:120 DMF0042_3_BizPlan.EditButton')),
             ('다른 파일 같은 줄 = 안 씀', not ok(main, 'DMF0042_BizPlan.cs:120 DMF0042_BizPlan.EditButton')),
             ('variant 행도 자기 파일이면 씀', ok(var, 'DMF0042_BizPlan.cs:120 DMF0042_BizPlan.EditButton')),
             ('파일 이름 없는 참조 = variant 뺌', not ok(var, 'EditButton:120') and ok(main, 'EditButton:120')),
             ('file 칸 없는 옛 원장 = 줄만', ok(old, 'DMF0042_BizPlan.cs:120')),
             ('목록 앞 variant 행이 있어도 메인 파일 참조는 메인 행', pick('DMF0042_3_BizPlan.cs:120') is main),
             ('목록 앞 variant 행 = 그 파일 참조만', pick('DMF0042_BizPlan.cs:120') is var)]
    bad = 0
    for n, c in cases:
        print(('PASS ' if c else 'FAIL ') + n)
        bad += not c
    print('ALL PASS' if not bad else f'FAIL {bad}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(selftest() if '--selftest' in sys.argv[1:] else (print(__doc__) or 0))
