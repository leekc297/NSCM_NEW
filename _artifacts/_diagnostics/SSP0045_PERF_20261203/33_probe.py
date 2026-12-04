# -*- coding: utf-8 -*-
"""82/P 조회 뒤 같은 세션에서 GT_SSP0045_FILTER 품목으로 FP 계획, 실적 원천 표에 행이 있는지 측정 (조회만)"""
import sys, time, importlib.util, datetime
ARG = sys.argv[1:]
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', '11_apply_tuning.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
import oracledb
c, cur = m.conn(); c.call_timeout = 120000
div, opg = ARG[0], ARG[1]
frm = datetime.date.today().strftime('%Y%m%d'); to = (datetime.date.today() + datetime.timedelta(days=55)).strftime('%Y%m%d')
rc1 = cur.var(oracledb.DB_TYPE_CURSOR); rc2 = cur.var(oracledb.DB_TYPE_CURSOR)
t = time.time()
cur.callproc('PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST', [div, opg, None, None, frm, to, 'SSP0045', 'Shipment Request', 'probe', 'F', rc1, rc2])
print('proc', round(time.time() - t, 2), 's', rc2.getvalue().fetchall())
def q(label, sql, binds=None):
    t = time.time(); cur.execute(sql, binds or {}); r = cur.fetchall(); print(label, round(time.time() - t, 2), 's', r[:5]); return r
q('filter', "SELECT COUNT(*), COUNT(DISTINCT ITEM_ID), COUNT(DISTINCT FROM_SITE) FROM GT_SSP0045_FILTER")
q('cand', """SELECT COUNT(DISTINCT X) FROM (SELECT ITEM_ID X FROM GT_SSP0045_FILTER UNION SELECT B.ITEM_ID FROM SCP_MST_FINAL_ITEM B, GT_SSP0045_FILTER F WHERE B.DIVISION_ID = F.DIVISION_ID AND B.PACKER_PLAN_ITEM_ID = F.ITEM_ID)""")
cand = """(SELECT ITEM_ID X FROM GT_SSP0045_FILTER UNION SELECT B.ITEM_ID FROM SCP_MST_FINAL_ITEM B, GT_SSP0045_FILTER F WHERE B.DIVISION_ID = F.DIVISION_ID AND B.PACKER_PLAN_ITEM_ID = F.ITEM_ID)"""
q('dpp any date', f"SELECT /*+ CARDINALITY(C 30) */ COUNT(*), MIN(PLAN_DATE), MAX(PLAN_DATE) FROM FP_MGR.FP_DAILY_PRODUCTIOIN_PLAN_H D, {cand} C WHERE D.ITEM_ID = C.X")
q('dpp range', f"SELECT COUNT(*) FROM FP_MGR.FP_DAILY_PRODUCTIOIN_PLAN_H D, {cand} C WHERE D.ITEM_ID = C.X AND D.PLAN_DATE BETWEEN TO_DATE(:f,'YYYYMMDD') - 60 AND TO_DATE(:t,'YYYYMMDD') + 60", {'f': frm, 't': to})
q('dpr any date', f"SELECT COUNT(*), MIN(PLAN_DATE), MAX(PLAN_DATE) FROM FP_MGR.SCM_DAILY_PRODUCT_RESULT_H D, {cand} C WHERE D.ITEM_ID = C.X")
cur.execute("SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'BASIC +ROWS'))")
for r in cur: print(r[0])
c.rollback()
