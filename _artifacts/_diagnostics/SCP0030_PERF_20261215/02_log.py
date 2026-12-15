import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); mx=k.fetchone()[0]; print('max',mx)
k.execute("""SELECT LOG_SEQ,TO_CHAR(CREATE_DATE,'YYYY-MM-DD HH24:MI:SS'),ELAPSED_MS,RESULT_COUNT,CREATED_BY,DBMS_LOB.SUBSTR(SQL_TEXT,700,1)
 FROM SCM_COM_SQL_LOG WHERE LOG_SEQ > :m-600000 AND SQL_ID='com.lgcns.nscm.callProc' AND DBMS_LOB.INSTR(SQL_TEXT,'P_SCP0030_GET')>0 ORDER BY LOG_SEQ DESC FETCH FIRST 40 ROWS ONLY""",m=mx)
for r in k.fetchall(): print(r[:5]); print('   ',(r[5] or '').replace('\n',' ')[:700])
