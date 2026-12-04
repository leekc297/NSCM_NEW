# -*- coding: utf-8 -*-
"""Inspection plan(FP 특성계획) 행이 있는 사업부·운영 그룹·사이트 확인 (읽기 전용) — 개선 전후 비교 시나리오 선정용"""
import sys, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 300000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
t = time.time()
cur.execute("""SELECT FP.DIVISION_ID, FS.OPERATION_GROUP, FP.SCM_SITE_ID, COUNT(*), COUNT(DISTINCT FP.ITEM_ID)
  FROM SCM_DNM_PLAN_FROZEN_V FP, SCM_MST_SITE FS
 WHERE FP.DIVISION_ID = FS.DIVISION_ID AND FP.SCM_SITE_ID = FS.SCM_SITE_ID
   AND FS.SITE_TYPE = 'PLANT' AND FS.VALID_YN = 'Y'
   AND FP.PLAN_DATE >= TRUNC(SYSDATE) AND FP.PLAN_DATE <= TRUNC(SYSDATE) + 55
   AND FP.PLAN_QTY > 0 AND FP.PLAN_IN_QTY > 0 AND FP.DIVISION_ID <> '40'
   AND FP.OPERATION_ID IN (SELECT SEGMENT1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y')
 GROUP BY FP.DIVISION_ID, FS.OPERATION_GROUP, FP.SCM_SITE_ID ORDER BY 1, 2, 3""")
for r in cur.fetchall():
    print(r)
print(f'{time.time()-t:.1f}s')
