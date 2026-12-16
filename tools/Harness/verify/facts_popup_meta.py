# -*- coding: utf-8 -*-
"""TO-BE 메타 조회(읽기 전용) — 팝업 검사 기대값 원천 (2026-10-31 E02)

  python -I tools/Harness/verify/facts_popup_meta.py <MENU_ID> [--account <ID>]  -> Doc/verify/_parallel/E02/facts/<ID>.meta.json

산출
  columns : SCM_MST_SHEET_COLUMNS 전 행(PROGRAM_ID=메뉴) — 셀 입력 방식 CELL_CONTROL_OBJECT_TYPE_CODE · DIVISION_ID · DEFAULT_FLAG · VISIBLE_FLAG
  measures: SCM_MST_SHEET_MEASURE 전 행(PROGRAM_ID=메뉴) — DIVISION_ID · DEFAULT_FLAG · USER_SELECTABLE_FLAG · VALID_YN
  titleset: 계정별 개인화 행수(PROGRAM_ID=메뉴 · SHEET_NAME 별)
  no_personal_accounts: 명부(tools/E2E/users.json 의 사용자)와 사내 사용자(SCM_ADM_USER_M) 중 이 메뉴 개인화 행이 없는 계정(앞 20명)

읽기 전용. 쓰기·COMMIT 없음. 화면 고유값 없음.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
from dbconn import connect  # noqa: E402

OUT = os.path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'facts')


def rows(c, sql, **b):
    c.execute(sql, b)
    n = [d[0] for d in c.description]
    return [dict(zip(n, ['' if v is None else (v if isinstance(v, (int, float)) else str(v)) for v in r])) for r in c.fetchall()]


def run(mid, account=''):
    cx = connect('tobe')
    c = cx.cursor()
    cols = rows(c, """select SHEET_NAME, COLUMN_NAME, COLUMN_LABEL_NAME, CELL_CONTROL_OBJECT_TYPE_CODE, DIVISION_ID, DEFAULT_FLAG, VISIBLE_FLAG, USER_SELECTABLE_FLAG, SORT_ORDER_NO
                       from SCM_MST_SHEET_COLUMNS where PROGRAM_ID = :m order by SHEET_NAME, SORT_ORDER_NO""", m=mid)
    meas = rows(c, """select SHEET_NAME, COLUMN_NAME, COLUMN_LABEL_NAME, DIVISION_ID, DEFAULT_FLAG, USER_SELECTABLE_FLAG, VALID_YN, SORT_ORDER_NO
                       from SCM_MST_SHEET_MEASURE where PROGRAM_ID = :m order by SHEET_NAME, SORT_ORDER_NO""", m=mid)
    ts = rows(c, """select USER_ID, SHEET_NAME, USER_INQUIRY_COLUMN_TYPE_CODE, count(*) N from SCM_MST_TITLESET_USER where PROGRAM_ID = :m
                     group by USER_ID, SHEET_NAME, USER_INQUIRY_COLUMN_TYPE_CODE""", m=mid)
    have = {t['USER_ID'].lower() for t in ts}
    pool = []
    try:
        uj = json.load(open(os.path.join(ROOT, 'tools', 'E2E', 'users.json'), encoding='utf-8-sig'))
        for v in (uj.get('areas') or {}).values():
            for u in (v if isinstance(v, list) else []):
                uid = (u.get('id') if isinstance(u, dict) else u) or ''
                if uid:
                    pool.append(uid.lower())
    except (OSError, ValueError):
        pass
    nop = [u for u in dict.fromkeys(pool) if u not in have][:20]
    j = {'menu': mid, 'columns': cols, 'measures': meas, 'titleset': ts, 'no_personal_accounts': nop,
         'account': account, 'account_personal': [t for t in ts if t['USER_ID'].lower() == account.lower()] if account else []}
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f'{mid}.meta.json'), 'w', encoding='utf-8') as f:
        json.dump(j, f, ensure_ascii=False, indent=0)
    cx.close()
    return j


def selftest():
    """DB 없이 rows() 와 run() 의 개인화 없는 계정 계산 시험(2026-12-16). 전역 connect, OUT, ROOT 를 가짜로 바꾸고 끝에 되돌림."""
    import tempfile, shutil
    fails = []

    def ok(name, cond):
        print(('PASS ' if cond else 'FAIL ') + name)
        if not cond:
            fails.append(name)

    class Cur:
        def __init__(self):
            self.description, self._r = [], []

        def execute(self, sql, b=None):
            if 'SCM_MST_TITLESET_USER' in sql:
                self.description = [('USER_ID',), ('SHEET_NAME',), ('USER_INQUIRY_COLUMN_TYPE_CODE',), ('N',)]
                self._r = [('U1', 'S1', None, 2)]
            elif 'SCM_MST_SHEET_MEASURE' in sql:
                self.description = [('SHEET_NAME',), ('COLUMN_NAME',)]
                self._r = [('S1', 'M1')]
            elif 'SCM_MST_SHEET_COLUMNS' in sql:
                self.description = [('SHEET_NAME',), ('COLUMN_NAME',)]
                self._r = [('S1', 'C1'), ('S1', 'C2')]
            else:
                self.description, self._r = [('A',), ('B',)], [(None, 3)]

        def fetchall(self):
            return list(self._r)

    class Cx:
        def cursor(self):
            return Cur()

        def close(self):
            pass

    g = globals()
    saved = {k: g[k] for k in ('connect', 'OUT', 'ROOT')}
    tmp = tempfile.mkdtemp(prefix='fpm_selftest_')
    try:
        c = Cur()
        ok('(1) rows None -> 빈 문자열', rows(c, 'select A, B from DUAL') == [{'A': '', 'B': 3}])
        g['connect'] = lambda *a, **k: Cx()
        g['OUT'] = os.path.join(tmp, 'out')
        g['ROOT'] = tmp
        os.makedirs(os.path.join(tmp, 'tools', 'E2E'))
        with open(os.path.join(tmp, 'tools', 'E2E', 'users.json'), 'w', encoding='utf-8') as f:
            json.dump({'areas': {'a': [{'id': 'U1'}, 'u2', {'id': 'U2'}]}}, f)
        j = run('ZZST001', 'u1')
        ok('(2) no_personal_accounts == [u2]', j['no_personal_accounts'] == ['u2'])
        ok('(2) account_personal 1행', len(j['account_personal']) == 1)
        ok('(2) columns 2행, measures 1행', len(j['columns']) == 2 and len(j['measures']) == 1)
        ok('(2) 출력 파일 생김', os.path.isfile(os.path.join(g['OUT'], 'ZZST001.meta.json')))
        os.remove(os.path.join(tmp, 'tools', 'E2E', 'users.json'))
        j = run('ZZST002')
        ok('(3) users.json 없음 -> []', j['no_personal_accounts'] == [] and j['account_personal'] == [])
    finally:
        g.update(saved)
        shutil.rmtree(tmp, ignore_errors=True)
    print('ALL PASS' if not fails else f'SOME FAIL {len(fails)}')
    return 0 if not fails else 1


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if '--selftest' in sys.argv:
        sys.exit(selftest())
    a = sys.argv[1:]
    if '-h' in a or '--help' in a:
        print(__doc__)
        sys.exit(0)
    acc = ''
    if '--account' in a:
        i = a.index('--account')
        acc = a[i + 1] if i + 1 < len(a) else '-'   # 값 없음 = 아래에서 거절
        del a[i:i + 2]
    if any(x.startswith('-') for x in a + [acc]):   # 옵션은 '--account <값>' 1개. '-' 인자가 메뉴 ID 로 들어가 <인자>.meta.json 을 만들던 것 막음
        print(__doc__)
        sys.exit(2)
    for m in a:
        j = run(m, acc)
        print(m, 'columns', len(j['columns']), 'measures', len(j['measures']), 'titleset', len(j['titleset']), 'no_personal', j['no_personal_accounts'][:5])
