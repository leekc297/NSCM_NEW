# -*- coding: utf-8 -*-
"""SSP0015 대상 프로시저 화면 호출 로그(SCM_COM_SQL_LOG) · 사내 ZIOUI1 읽기
  python -u 02_sqllog.py → 프로시저별 건수, 평균, 최대 소요, 최근 느린 호출 파라미터
"""
import sys, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 280000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCM_COM_SQL_LOG' ORDER BY COLUMN_ID")
cols = cur.fetchall(); print('COLS', [x[0] for x in cols])
names = [x[0] for x in cols]
tcol = next((n for n in ('CREATE_DTTM', 'REG_DTTM', 'LOG_DTTM', 'CREATE_DATE', 'INS_DTTM') if n in names), None)
print('time col', tcol)
for pr in ('P_SSP0015_GET_SHIPMENT_RESULT(', 'P_SSP0015_GET_STOCK_LOCATION_DETAIL('):
    t = time.time()
    cur.execute(f"""SELECT COUNT(*), ROUND(AVG(ELAPSED_MS)), MAX(ELAPSED_MS), MIN({tcol}), MAX({tcol})
                    FROM SCM_COM_SQL_LOG WHERE {tcol} >= SYSDATE - 14 AND SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.INSTR(SQL_TEXT, :p) > 0""", p=pr)
    print(pr, cur.fetchone(), f'{time.time()-t:.1f}s', flush=True)
    cur.execute(f"""SELECT * FROM (SELECT TO_CHAR({tcol},'YYYY-MM-DD HH24:MI:SS'), ELAPSED_MS, DBMS_LOB.SUBSTR(PARAMS, 1500, 1)
                    FROM SCM_COM_SQL_LOG WHERE {tcol} >= SYSDATE - 14 AND SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.INSTR(SQL_TEXT, :p) > 0 ORDER BY ELAPSED_MS DESC) WHERE ROWNUM <= 8""", p=pr)
    for r in cur.fetchall(): print('  ', r[0], r[1], (r[2] or '')[:700])
