import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("""SELECT LOG_SEQ,TO_CHAR(EXECUTE_TIME,'MM-DD HH24:MI:SS'),ELAPSED_MS,DBMS_LOB.SUBSTR(SQL_TEXT,330,1),SQL_ID FROM SCM_COM_SQL_LOG WHERE LOG_SEQ>(SELECT MAX(LOG_SEQ)-60000 FROM SCM_COM_SQL_LOG) AND (INSTR(SQL_TEXT,'SSP0060')>0) ORDER BY LOG_SEQ DESC FETCH FIRST 60 ROWS ONLY""")
for r in k: print(r[0],r[1],r[2],r[4][-30:],' '.join(str(r[3]).split())[:260])
k.execute("SELECT COLUMN_NAME,DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCM_COM_SYS_LOG' ORDER BY COLUMN_ID"); print(k.fetchall())
k.execute("SELECT MAX(EXECUTE_TIME),MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG WHERE LOG_SEQ>(SELECT MAX(LOG_SEQ)-100 FROM SCM_COM_SQL_LOG)"); print(k.fetchall())
k.execute("SELECT STATUS,TO_CHAR(LAST_DDL_TIME,'MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060'"); print(k.fetchall())
