#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
combo_sql_lint — 콤보 메타 SQL(SCM_MGR.SCM_ADM_CMBO_SQL_M.SQL_DTL_CTN) 전체 문법 검사.

  기준 : BE 는 nscm-be/src/main/resources/sql/admin/Lookup.xml getQuery 에서 DBMS_LOB.SUBSTR(SQL_DTL_CTN, 4000, 1) 로
         앞 4000자만 읽고, BaseService.makeComboQuery(BaseService.java:755-770)가 @(\\w+) 를 params 값으로 바꾼다.
         params 에 없는 키는 '' 로 바뀐다. 이 도구는 params 없이 @키 전부를 '' 로 바꾼 BE 실행 문장을 만든다.
  검사 : 원문 길이, 4000자 초과, 제어 문자(CHR 0~31 중 9, 10, 13 제외), 끝 세미콜론, 전각 문자,
         MyBatis 표기 #{키}, ${키}(makeComboQuery 가 바꾸지 않음) 위치(원문 기준 1부터).
         BE 실행 문장을 DBMS_SQL.PARSE 로 파싱만 함. EXECUTE 없음, DB 쓰기 없음.
         DBMS_SQL.PARSE 는 DDL 을 바로 실행하므로 첫 단어가 SELECT, WITH 가 아닌 SQL 은 파싱하지 않고 '파싱 안 함' 으로 적음.
  사용 : python tools/Role/dba/combo_sql_lint.py --conn tobe [--like "Site%"] [--out Doc/VMO_ROLES/dba/combo_sql_lint.csv]
  종료 : 0 = 검사 끝(문제 행이 있어도 0), 2 = 접속, 조회 실패
"""
import argparse, csv, os, re, sys, time

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
BE_MAX = 4000
KEY_RE = re.compile(r'@(\w+)', re.ASCII)  # Java Pattern \w 기본 = [a-zA-Z_0-9]
ALLOWED_CTRL = {9, 10, 13}
MYBATIS_RE = re.compile(r'[#$]\{\s*\w+[^}]*\}')


def be_text(sql):
    """BE 가 읽는 원문(앞 4000자)."""
    return sql[:BE_MAX]


def subst_combo(sql):
    """makeComboQuery 와 같은 치환(@키 → ''). 반환 = (치환 문장, 치환 문장 위치 → 원문 위치 목록, 바꾼 키 목록)."""
    out, pos_map, keys = [], [], []
    last = 0
    for m in KEY_RE.finditer(sql):
        for i in range(last, m.start()):
            out.append(sql[i]); pos_map.append(i)
        out.append("''"); pos_map.extend([m.start(), m.start()])
        keys.append(m.group(1))
        last = m.end()
    for i in range(last, len(sql)):
        out.append(sql[i]); pos_map.append(i)
    return ''.join(out), pos_map, keys


def line_col(sql, idx):
    """0부터 위치 → (줄, 칸) 1부터."""
    line = sql.count('\n', 0, idx) + 1
    col = idx - (sql.rfind('\n', 0, idx) + 1) + 1
    return line, col


def is_fullwidth(ch):
    o = ord(ch)
    return o == 0x3000 or 0xFF01 <= o <= 0xFF60 or 0xFFE0 <= o <= 0xFFE6


def char_issues(sql):
    """문제 문자 목록. 각 항목 = {kind, pos(1부터), line, col, code}."""
    res = []
    for i, ch in enumerate(sql):
        o = ord(ch)
        kind = None
        if o < 32 and o not in ALLOWED_CTRL:
            kind = 'CTRL'
        elif is_fullwidth(ch):
            kind = 'FULLWIDTH'
        if kind:
            ln, cl = line_col(sql, i)
            res.append({'kind': kind, 'pos': i + 1, 'line': ln, 'col': cl, 'code': f'U+{o:04X}'})
    # makeComboQuery 는 @키만 바꾸므로 MyBatis 표기 #{키}, ${키} 는 그대로 남아 ORA-00911(#) 이 남(SiteByEndCustomer 230자 확인)
    for m in MYBATIS_RE.finditer(sql):
        ln, cl = line_col(sql, m.start())
        res.append({'kind': 'MYBATIS', 'pos': m.start() + 1, 'line': ln, 'col': cl, 'code': m.group(0)})
    stripped = sql.rstrip()
    if stripped.endswith(';'):
        i = len(stripped) - 1
        ln, cl = line_col(sql, i)
        res.append({'kind': 'SEMICOLON', 'pos': i + 1, 'line': ln, 'col': cl, 'code': 'U+003B'})
    return res


def lint_text(sql):
    """DB 없이 문자열만 판정."""
    issues = char_issues(sql)
    return {
        'length': len(sql),
        'over4000': len(sql) > BE_MAX,
        'semicolon': any(x['kind'] == 'SEMICOLON' for x in issues),
        'ctrl': [x for x in issues if x['kind'] == 'CTRL'],
        'fullwidth': [x for x in issues if x['kind'] == 'FULLWIDTH'],
        'mybatis': [x for x in issues if x['kind'] == 'MYBATIS'],
        'issues': issues,
        'ok': len(sql) <= BE_MAX and not issues,
    }


def first_word(sql):
    s = sql
    while True:
        s = s.lstrip().lstrip('(').lstrip()
        if s.startswith('--'):
            nl = s.find('\n'); s = '' if nl < 0 else s[nl + 1:]; continue
        if s.startswith('/*'):
            e = s.find('*/'); s = '' if e < 0 else s[e + 2:]; continue
        break
    m = re.match(r'[A-Za-z]+', s)
    return m.group(0).upper() if m else ''


def fmt_issues(issues):
    names = {'CTRL': '제어문자', 'FULLWIDTH': '전각', 'SEMICOLON': '끝세미콜론', 'MYBATIS': 'MyBatis표기'}
    return '; '.join(f"{names[x['kind']]} {x['code']} {x['pos']}자({x['line']}줄 {x['col']}칸)" for x in issues)


PARSE_BLOCK = """
DECLARE
  c INTEGER;
BEGIN
  :code := 0; :msg := NULL; :pos := NULL;
  c := DBMS_SQL.OPEN_CURSOR;
  BEGIN
    DBMS_SQL.PARSE(c, :s, DBMS_SQL.NATIVE);
  EXCEPTION WHEN OTHERS THEN
    :code := SQLCODE; :msg := SUBSTR(SQLERRM, 1, 400); :pos := DBMS_SQL.LAST_ERROR_POSITION;
  END;
  DBMS_SQL.CLOSE_CURSOR(c);
END;"""


def parse_sql(cur, sql):
    """반환 = (ORA 코드 문자열 또는 '', 메시지, 치환 문장 0부터 오류 위치 또는 None)."""
    code = cur.var(int); msg = cur.var(str); pos = cur.var(int)
    cur.execute(PARSE_BLOCK, s=sql, code=code, msg=msg, pos=pos)
    c = code.getvalue() or 0
    if c == 0:
        return '', '', None
    return f'ORA-{abs(int(c)):05d}', (msg.getvalue() or '').replace('\n', ' '), pos.getvalue()


def lint_row(cur, sql_id, full, total_len):
    lt = lint_text(full)
    run = be_text(full)
    run_sql, pos_map, keys = subst_combo(run)
    row = {
        'SQL_ID': sql_id, '길이': total_len, '4000자 초과': 'Y' if lt['over4000'] else 'N',
        '문법 오류 코드': '', '오류 위치(원문)': '', '오류 위치 문자': '', '문제 문자와 위치': fmt_issues(lt['issues']),
        '치환 키 수': len(keys), '판정': '', '비고': '',
    }
    fw = first_word(run_sql)
    if fw not in ('SELECT', 'WITH'):
        row['판정'] = '파싱 안 함'
        row['비고'] = f"첫 단어 {fw or '(없음)'}: SELECT, WITH 만 파싱함"
    else:
        try:
            code, msg, epos = parse_sql(cur, run_sql)
        except Exception as e:
            code, msg, epos = 'TOOL', str(e)[:200].replace('\n', ' '), None
        row['문법 오류 코드'] = code
        if code:
            row['비고'] = msg
            if epos is not None and 0 <= epos < len(pos_map):
                oi = pos_map[epos]
                ln, cl = line_col(full, oi)
                row['오류 위치(원문)'] = f'{oi + 1}자({ln}줄 {cl}칸)'
                ch = full[oi]
                row['오류 위치 문자'] = f"'{ch}' U+{ord(ch):04X}" if ord(ch) >= 32 else f'U+{ord(ch):04X}'
            elif epos is not None and epos >= len(pos_map) and pos_map:
                row['오류 위치(원문)'] = f'끝({len(run)}자 뒤)'
    if lt['over4000']:
        row['비고'] = (row['비고'] + ' · ' if row['비고'] else '') + f'BE 는 앞 {BE_MAX}자만 실행함'
    if not row['판정']:
        row['판정'] = '오류' if row['문법 오류 코드'] else ('주의' if (lt['issues'] or lt['over4000']) else '정상')
    return row


COLS = ['SQL_ID', '길이', '4000자 초과', '문법 오류 코드', '오류 위치(원문)', '오류 위치 문자', '문제 문자와 위치', '치환 키 수', '판정', '비고']


def fetch_all(cx, like):
    import oracledb
    cur = cx.cursor()
    sql = "SELECT SQL_ID, DBMS_LOB.GETLENGTH(SQL_DTL_CTN), SQL_DTL_CTN FROM SCM_MGR.SCM_ADM_CMBO_SQL_M"
    binds = {}
    if like:
        sql += " WHERE SQL_ID LIKE :p"; binds['p'] = like
    sql += " ORDER BY SQL_ID"
    cur.execute(sql, binds)
    rows = []
    for sid, ln, lob in cur:
        txt = lob.read() if isinstance(lob, oracledb.LOB) else (lob or '')
        rows.append((sid, int(ln or 0), txt))
    return rows


def main():
    ap = argparse.ArgumentParser(description='콤보 메타 SQL 문법 검사(파싱만)')
    ap.add_argument('--conn', default='tobe')
    ap.add_argument('--like', default=None, help='SQL_ID LIKE 조건')
    ap.add_argument('--out', default=os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'dba', 'combo_sql_lint.csv'))
    a = ap.parse_args()
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
    from dbconn import connect
    t0 = time.time()
    try:
        cx = connect(a.conn)
    except Exception as e:
        print(f'[combo_sql_lint] 접속 실패 {str(e)[:200]}'); return 2
    with cx:
        cx.call_timeout = 30000
        try:
            src = fetch_all(cx, a.like)
        except Exception as e:
            print(f'[combo_sql_lint] 조회 실패 {str(e)[:200]}'); return 2
        cur = cx.cursor()
        out = [lint_row(cur, sid, txt, ln) for sid, ln, txt in src]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=COLS); w.writeheader(); w.writerows(out)
    cnt = {}
    for r in out:
        cnt[r['판정']] = cnt.get(r['판정'], 0) + 1
    print(f"[combo_sql_lint] 대상 {len(out)}건 · " + ' · '.join(f'{k} {v}' for k, v in sorted(cnt.items()))
          + f" · 4000자 초과 {sum(r['4000자 초과'] == 'Y' for r in out)} · {time.time() - t0:.1f}초 · {a.out}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
