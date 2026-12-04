# -*- coding: utf-8 -*-
"""BOD 팝업(P_SSP0045_GET_BOD_ITEM_PRJ_ROUTE) 소요·읽기량 · BOD 품목 실재 품목으로 (읽기 전용)
  python -u 09_popup_probe.py LABEL
"""
import sys, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
label = sys.argv[1]
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 120000
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
G = "SELECT m.VALUE FROM V$MYSTAT m JOIN V$STATNAME n ON n.STATISTIC# = m.STATISTIC# WHERE n.NAME = 'session logical reads'"
cases = []
for div in ('40', '81', '82'):
    cur.execute("""SELECT MIN(A.ITEM_ID) FROM SCP_MST_BOD_ITEM A, SCP_MST_BOD B, SCM_MST_SITE SF
                    WHERE A.BOD_ID = B.BOD_ID AND SF.SCM_SITE_ID = B.FROM_SITE AND SF.OPERATION_GROUP = 'P'
                      AND B.INCOTERMS = 'DAP' AND A.DIVISION_ID = :d""", d=div)
    it = cur.fetchone()[0]
    cases.append((div, it))
for div, it in cases:
    for item in (it, it.lower() if it else it):
        rc1, rc2 = cur.var(oracledb.CURSOR), cur.var(oracledb.CURSOR)
        cur.execute(G); g0 = cur.fetchone()[0]
        t = time.time()
        cur.callproc('PKG_SSP0045.P_SSP0045_GET_BOD_ITEM_PRJ_ROUTE', [div, 'P', item, '20261203', 'SSP0045', rc1, rc2])
        rows = rc1.getvalue().fetchall()
        res = rc2.getvalue().fetchall()
        el = time.time() - t
        cur.execute(G); g1 = cur.fetchone()[0]
        print(f'[{label}] {div} {item} {el:.2f}s gets={g1-g0} rows={len(rows)} hash={hash(tuple(rows))} {res}', flush=True)
