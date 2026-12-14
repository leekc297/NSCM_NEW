import sys, re; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d).cursor(); c.call_timeout=200000; c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
c.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); mx = c.fetchone()[0]
c.execute("SELECT L.LOG_SEQ, TO_CHAR(L.CREATE_DATE,'MM-DD HH24:MI:SS'), L.ELAPSED_MS, L.CREATED_BY, DBMS_LOB.SUBSTR(L.SQL_TEXT, 3000, 1), DBMS_LOB.SUBSTR(L.EXCEPTION, 200, 1) FROM SCM_COM_SQL_LOG L WHERE L.LOG_SEQ > :f AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1) LIKE '%SSP0015%' ORDER BY L.LOG_SEQ", f=mx - int(sys.argv[1]))
for r in c.fetchall(): print(r[0], r[1], r[2], 'ms', r[3], '|', re.sub(r'\s+', ' ', r[4])[:600], '|', r[5] or '')
print('MAX', mx)
