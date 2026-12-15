import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=20000; k=c.cursor()
k.execute("SELECT SID,STATUS,PROGRAM,SQL_ID,TO_CHAR(LOGON_TIME,'HH24:MI:SS') FROM V$SESSION WHERE USERNAME=USER AND STATUS='ACTIVE' AND SID<>SYS_CONTEXT('USERENV','SID') AND (PROGRAM LIKE 'python%' OR PROGRAM LIKE 'sqlplus%')"); print('남은 세션',k.fetchall())
k.execute("SELECT TO_CHAR(LAST_DDL_TIME,'HH24:MI:SS'),STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060' AND OBJECT_TYPE='PACKAGE BODY'"); print(k.fetchall()); k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME LIKE 'PKG_SSP0060_PT%'"); print('시험 사본',k.fetchone())
