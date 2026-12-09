#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
test_combo_sql_lint — combo_sql_lint 자기 시험.
  1) 문자열 판정 4종(끝 세미콜론, CHR(1), 4000자 초과, 정상 SQL) + 치환 규칙(makeComboQuery 와 같음)
  2) --db: 사내 ZIOUI1(접속 tobe) SiteByEndCustomer 검사 → ORA-00911, 오류 위치가 원문 '#{endCustomer}' 첫 '#' 위치와 같은지 비교
  실행 : python tools/Role/dba/test_combo_sql_lint.py [--db]
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import combo_sql_lint as L

NORMAL = "SELECT CODE, NAME\r\n  FROM SCM_MGR.TB_X\r\n WHERE USE_YN = 'Y'\r\n   AND DIV = @divisionId\r\n ORDER BY 1"
fails = []


def check(name, cond, detail=''):
    print(f"{'PASS' if cond else 'FAIL'} {name} {detail}")
    if not cond:
        fails.append(name)


def test_strings():
    r = L.lint_text(NORMAL + ';\r\n')
    check('끝 세미콜론', r['semicolon'] and not r['ok'] and r['issues'][-1]['pos'] == len(NORMAL) + 1,
          L.fmt_issues(r['issues']))
    s = "SELECT 1 FROM DUAL WHERE 'A' = 'A" + chr(1) + "'"
    r = L.lint_text(s)
    check('CHR(1)', len(r['ctrl']) == 1 and r['ctrl'][0]['pos'] == s.index(chr(1)) + 1 and r['ctrl'][0]['code'] == 'U+0001',
          L.fmt_issues(r['issues']))
    s = "SELECT 1 AS C FROM DUAL WHERE 1 = 1" + "\n  AND 1 = 1" * 400
    r = L.lint_text(s)
    check('4000자 초과', r['over4000'] and r['length'] == len(s) and len(L.be_text(s)) == 4000, f"길이 {r['length']}")
    r = L.lint_text(NORMAL)
    check('정상 SQL', r['ok'] and not r['issues'] and not r['over4000'], f"길이 {r['length']}")
    # 탭, 줄바꿈은 허용 · 전각 · MyBatis 표기
    r = L.lint_text("SELECT\t1\nFROM DUAL WHERE X = （ 1 ） AND Y = #{endCustomer}")
    check('전각, MyBatis 표기', len(r['fullwidth']) == 2 and len(r['mybatis']) == 1 and not r['ctrl'], L.fmt_issues(r['issues']))
    org = "WHERE A = @divisionId AND B = @한글 AND C = NVL(@x1,'~')"
    sq, pm, keys = L.subst_combo(org)
    check('치환 규칙', sq == "WHERE A = '' AND B = @한글 AND C = NVL('','~')" and keys == ['divisionId', 'x1']
          and pm[sq.index('AND C')] == org.index('AND C'), sq)


def test_db():
    sys.path.insert(0, os.path.join(L.ROOT, 'tools', 'DbConn'))
    from dbconn import connect
    with connect('tobe') as cx:
        cx.call_timeout = 30000
        src = L.fetch_all(cx, 'SiteByEndCustomer')
        check('SiteByEndCustomer 1건', len(src) == 1, f'{len(src)}건')
        if not src:
            return
        sid, ln, txt = src[0]
        row = L.lint_row(cx.cursor(), sid, txt, ln)
    first = txt.index('#{endCustomer}') + 1
    ln_, cl_ = L.line_col(txt, first - 1)
    want = f'{first}자({ln_}줄 {cl_}칸)'
    print('  ', row)
    check('ORA-00911', row['문법 오류 코드'] == 'ORA-00911', row['문법 오류 코드'])
    check('오류 위치 = 첫 #{endCustomer}', row['오류 위치(원문)'] == want, f"{row['오류 위치(원문)']} / 기대 {want}")
    check('문제 문자 목록에 같은 위치', f'MyBatis표기 #{{endCustomer}} {want}' in row['문제 문자와 위치'], row['문제 문자와 위치'][:120])


if __name__ == '__main__':
    test_strings()
    if '--db' in sys.argv:
        test_db()
    print(f"[test_combo_sql_lint] FAIL {len(fails)}건 {fails}")
    sys.exit(1 if fails else 0)
