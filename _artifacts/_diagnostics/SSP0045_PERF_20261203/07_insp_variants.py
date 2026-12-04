# -*- coding: utf-8 -*-
"""L915 '7. Inspection plan' 구간(SCM_DNM_PLAN_FROZEN_V) 단독 소요 · 변형 비교 · 사내 ZIOUI1 (읽기 전용)
  python -u 07_insp_variants.py DIV OPG FROM TO
  V0 = 현행 조건 그대로(GT_SSP0045_FILTER 대신 사업부 전체) 건수·합계
  V1 = 특성 공정 목록을 PL/SQL 변수(IN 목록 리터럴 대신 바인드 4개)로 넘김
각 변형 전 EXPLAIN PLAN 의 상위 줄 출력 (5초 초과 쿼리 규칙)
"""
import sys, time, pathlib
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

div, opg, fr, to = sys.argv[1:5]
HERE = pathlib.Path(__file__).resolve().parent
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 600000
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")

BASE = """SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*), SUM(FP.PLAN_QTY), COUNT(DISTINCT FP.ITEM_ID||'|'||FP.SCM_SITE_ID)
  FROM SCM_DNM_PLAN_FROZEN_V FP, SCM_MST_SITE FS
 WHERE FP.DIVISION_ID = FS.DIVISION_ID AND FP.SCM_SITE_ID = FS.SCM_SITE_ID
   AND FS.SITE_TYPE = 'PLANT' AND FS.OPERATION_GROUP = :opg AND FS.VALID_YN = 'Y'
   AND FP.DIVISION_ID = :div
   AND FP.PLAN_DATE >= TO_DATE(:fdt, 'YYYYMMDD') AND FP.PLAN_DATE <= TO_DATE(:tdt, 'YYYYMMDD')
   AND FP.PLAN_QTY > 0 AND FP.PLAN_IN_QTY > 0
   AND FP.DIVISION_ID <> '40'
   AND {OP}"""
V = {
    'V0': "FP.OPERATION_ID IN (SELECT SEGMENT1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y')",
    'V1': "FP.OPERATION_ID IN (:o1, :o2, :o3, :o4)",
    'V5': "( ( :cnt <= 4 AND FP.OPERATION_ID IN (:o1, :o2, :o3, :o4) ) OR ( :cnt2 > 4 AND FP.OPERATION_ID IN (SELECT SEGMENT1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y') ) )",
    'V3': "FP.OPERATION_ID IN (SELECT COLUMN_VALUE FROM TABLE(T_STR_TAB(:o1, :o2, :o3, :o4)))",
}
cur.execute("SELECT SEGMENT1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y' ORDER BY 1")
ops = [r[0] for r in cur.fetchall()]
print('OPERATION_CHAR', ops)
for k in sys.argv[5:] or V.keys():
    sql = BASE.replace('{OP}', V[k])
    b = dict(opg=opg, div=div, fdt=fr, tdt=to)
    if k in ('V1', 'V3', 'V5'):
        b.update({f'o{i+1}': (ops + [None] * 4)[i] for i in range(4)})
    if k == 'V5':
        b.update(cnt=len(ops), cnt2=len(ops))
    G = "SELECT m.VALUE FROM V$MYSTAT m JOIN V$STATNAME n ON n.STATISTIC# = m.STATISTIC# WHERE n.NAME = 'session logical reads'"
    cur.execute(G); g0 = cur.fetchone()[0]
    t = time.time()
    cur.execute(sql, **b)
    r = cur.fetchone()
    el = time.time() - t
    cur.execute(G); g1 = cur.fetchone()[0]
    print(f'{k} {el:.1f}s gets={g1-g0}', r, flush=True)
    cur.execute("SELECT PREV_SQL_ID FROM V$SESSION WHERE SID = SYS_CONTEXT('USERENV','SID')")
    cur.execute("SELECT SQL_ID FROM V$SQL WHERE SQL_FULLTEXT LIKE 'SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*), SUM(FP.PLAN_QTY)%' AND SQL_FULLTEXT LIKE :m AND ROWNUM = 1", m='%' + V[k][:40] + '%')
    q = cur.fetchone()
    if q:
        cur.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:q, NULL, 'ALLSTATS LAST'))", q=q[0])
        (HERE / f'07_plan_{div}{opg}_{k}.txt').write_text('\n'.join(x[0] for x in cur.fetchall()), encoding='utf-8')
