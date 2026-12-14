# -*- coding: utf-8 -*-
"""한 번에 받는 행 수(arraysize)별 결과 읽기 시간 · 사내 ZIOUI1"""
import sys, time, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','SID') FROM DUAL"); sid = cur.fetchone()[0]
A = ['81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG', None, None, None, None, None, None]
st = c.cursor()
def stat():
    st.execute("SELECT N.NAME, S.VALUE FROM V$SESSTAT S, V$STATNAME N WHERE S.STATISTIC#=N.STATISTIC# AND S.SID=:s AND N.NAME IN ('SQL*Net roundtrips to/from client','bytes sent via SQL*Net to client','DB time')", s=sid)
    return dict(st.fetchall())
for fs in (10, 100, 1000, 5000, 10, 1000):
    rcs = [cur.var(oracledb.CURSOR) for _ in range(3)]; a = cur.var(str); b = cur.var(str)
    s0 = stat(); t0 = time.time(); cur.callproc('PKG_SCP0027.P_SCP0027_GET_PROJECTROUTE_ELECTRODE', A + rcs + [a, b]); t1 = time.time(); n = []; tt = []
    for r in rcs:
        rv = r.getvalue(); rv.arraysize = fs; rv.prefetchrows = fs; x = time.time(); n.append(len(rv.fetchall())); tt.append(time.time() - x)
    t2 = time.time(); s1 = stat()
    print(f'arraysize {fs:5} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s ({", ".join(f"{x:.2f}" for x in tt)}) rows {n} roundtrips {s1["SQL*Net roundtrips to/from client"]-s0["SQL*Net roundtrips to/from client"]} MB {(s1["bytes sent via SQL*Net to client"]-s0["bytes sent via SQL*Net to client"])/1e6:.1f} DBtime {(s1["DB time"]-s0["DB time"])/100:.2f}s', flush=True)
    c.rollback()
