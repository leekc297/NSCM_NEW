import re, sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/CloudPkg')
import cloud_pkg as cp
import run_sql


def conn():
    c = cp.owner_conn()
    return c, c.cur


def mk(n, dt, cl=None, cu=None, dl=None, p=None, s=None, nul='Y', df=None):
    return dict(COLUMN_NAME=n, DATA_TYPE=dt, CHAR_LENGTH=cl or 0, CHAR_USED=cu, DATA_LENGTH=dl, DATA_PRECISION=p, DATA_SCALE=s,
                NULLABLE=nul, DATA_DEFAULT=df, IDENTITY_COLUMN='NO', VIRTUAL=False)


def drop(cur, t):
    cur.execute("SELECT COUNT(*) FROM USER_TABLES WHERE TABLE_NAME = :t", t=t)
    if cur.fetchone()[0]:
        cur.execute(f'DROP TABLE {t} PURGE')


def cols(cur, t):
    cur.execute("SELECT COLUMN_NAME, DATA_TYPE, CHAR_LENGTH, NULLABLE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = :t ORDER BY COLUMN_ID", t=t)
    return cur.fetchall()


def run_text(c, cur, text):
    cur.callproc('DBMS_OUTPUT.ENABLE', [None])
    lines, fails = [], []
    for kind, s in run_sql.split_script(text, {}):
        s = s.strip()
        if not s:
            continue
        try:
            cur.execute(s)
            if re.match(r'^\s*SELECT', s, re.I):
                lines.append(f'SELECT {len(cur.fetchall())}행')
        except Exception as e:
            fails.append(str(e).splitlines()[0])
        lv, st = cur.var(str), cur.var(int)
        while True:
            cur.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
            if st.getvalue() != 0:
                break
            lines.append(lv.getvalue() or '')
    c.cx.commit()
    return lines, fails
