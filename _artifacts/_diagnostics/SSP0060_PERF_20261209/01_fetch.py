# -*- coding: utf-8 -*-
"""PKG_SSP0060 원문 새로 조회, 프로시저 인자, 최근 화면 호출 로그 · 사내 ZIOUI1 읽기"""
import sys, pathlib, time, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
HERE = pathlib.Path(__file__).resolve().parent
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 280000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); print('DB', cur.fetchone()[0])
cur.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060'")
for r in cur.fetchall(): print(r)
for typ, fn in (('PACKAGE', 'SPEC'), ('PACKAGE BODY', 'BODY')):
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE=:t ORDER BY LINE", t=typ)
    txt = ''.join(r[0] for r in cur.fetchall())
    (HERE / f'PKG_SSP0060.{fn}.ASIS.sql').write_text(txt, encoding='utf-8', newline='')
    print(fn, 'lines', txt.count('\n'))
cur.execute("""SELECT OBJECT_NAME, POSITION, ARGUMENT_NAME, IN_OUT, DATA_TYPE FROM ALL_ARGUMENTS
 WHERE OWNER='SCM_MGR' AND PACKAGE_NAME='PKG_SSP0060' AND OBJECT_NAME='P_SSP0060_GET_SHIPMENT_PLAN' ORDER BY POSITION""")
for r in cur.fetchall(): print('ARG', r)
t = time.time()
pr = 'P_SSP0060_GET_SHIPMENT_PLAN('
cur.execute("""SELECT COUNT(*), ROUND(AVG(ELAPSED_MS)), MAX(ELAPSED_MS), MIN(CREATE_DTTM), MAX(CREATE_DTTM)
  FROM SCM_COM_SQL_LOG WHERE CREATE_DTTM >= SYSDATE - 30 AND SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.INSTR(SQL_TEXT, :p) > 0""", p=pr)
print('LOG', cur.fetchone(), f'{time.time()-t:.1f}s')
cur.execute("""SELECT * FROM (SELECT TO_CHAR(CREATE_DTTM,'YYYY-MM-DD HH24:MI:SS'), ELAPSED_MS, DBMS_LOB.SUBSTR(PARAMS, 1500, 1)
  FROM SCM_COM_SQL_LOG WHERE CREATE_DTTM >= SYSDATE - 30 AND SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.INSTR(SQL_TEXT, :p) > 0 ORDER BY ELAPSED_MS DESC) WHERE ROWNUM <= 8""", p=pr)
for r in cur.fetchall(): print('  ', r[0], r[1], (r[2] or '')[:900])
