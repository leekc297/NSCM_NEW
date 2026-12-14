# -*- coding: utf-8 -*-
"""PKG_SCP0027 원문 새로 조회 + 최근 화면 호출 로그(LOG_SEQ 최근 20만 행) · 사내 ZIOUI1 읽기"""
import sys, pathlib, time, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 280000
k = c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for typ, fn in (('PACKAGE', 'SPEC'), ('PACKAGE BODY', 'BODY')):
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0027' AND TYPE=:t ORDER BY LINE", t=typ)
    txt = ''.join(r[0] for r in k.fetchall()); (H / f'PKG_SCP0027.{fn}.ASIS.sql').write_text(txt, encoding='utf-8', newline='')
    print(fn, 'lines', txt.count('\n'))
k.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); mx = k.fetchone()[0]; t = time.time()
k.execute("""SELECT LOG_SEQ, TO_CHAR(CREATE_DATE,'YYYY-MM-DD HH24:MI:SS'), ELAPSED_MS, CREATED_BY, DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1)
  FROM SCM_COM_SQL_LOG WHERE LOG_SEQ > :m - 300000 AND SQL_ID = 'com.lgcns.nscm.callProc'
   AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0027_GET') > 0 ORDER BY LOG_SEQ DESC""", m=mx)
rows = k.fetchall(); print('log rows', len(rows), f'{time.time()-t:.1f}s')
for r in rows[:15]: print(r[0], r[1], r[2], r[3], (r[4] or '')[:400].replace('\n', ' '))
