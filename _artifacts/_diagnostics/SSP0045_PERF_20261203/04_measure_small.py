# -*- coding: utf-8 -*-
"""PKG_SSP0045 달력·BOD 팝업 조회 속도 측정 · 사내 ZIOUI1 (읽기 전용)
  python -u 04_measure_small.py
"""
import sys, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 120000
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")


def run(name, args):
    rc1, rc2 = cur.var(oracledb.CURSOR), cur.var(oracledb.CURSOR)
    t0 = time.time()
    cur.callproc('PKG_SSP0045.' + name, args + [rc1, rc2])
    rows = rc1.getvalue().fetchall()
    res = rc2.getvalue().fetchall()
    print(f'{name} {args} {time.time()-t0:.2f}s rows={len(rows)} {res}', flush=True)


run('P_SSP0045_GET_SHEET_CALENDAR_3SPAN', ['20261203', '20270127'])
# BOD 팝업: 사업부별 SHIP_REQ 품목 1건씩
for div in ('40', '81', '82'):
    cur.execute("""SELECT ITEM_ID FROM DM_PLN_SHIPMENT_REQ WHERE DIVISION_ID=:d AND MEASURE='SHIP_REQ'
                    AND YYYYMMDD >= TO_CHAR(SYSDATE,'YYYYMMDD') AND QTY > 0 AND ROWNUM = 1""", d=div)
    r = cur.fetchone()
    if r:
        run('P_SSP0045_GET_BOD_ITEM_PRJ_ROUTE', [div, 'P', r[0], '20261203', 'SSP0045'])
    else:
        print(div, 'SHIP_REQ 품목 없음')
