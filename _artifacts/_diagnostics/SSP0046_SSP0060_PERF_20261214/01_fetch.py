import sys,pathlib,oracledb,hashlib,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; cur=c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); print(cur.fetchone())
for n in ('PKG_SSP0046','PKG_SSP0060'):
    cur.execute("SELECT OBJECT_TYPE,STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n",n=n); print(n,cur.fetchall())
    for t,s in (('PACKAGE','SPEC'),('PACKAGE BODY','BODY')):
        cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE=:t ORDER BY LINE",n=n,t=t); r=[x[0] for x in cur.fetchall()]; b=''.join(r)
        (H/f'{n}.{s}.ASIS.sql').write_text(b,encoding='utf-8',newline=''); print(n,s,len(r),len(b),hashlib.md5(b.encode()).hexdigest()[:12],'E20261209' in b)
cur.execute("SELECT INDEX_NAME,VISIBILITY,STATUS,TO_CHAR(LAST_ANALYZED,'YYYY-MM-DD HH24:MI') FROM ALL_INDEXES WHERE OWNER='SCM_MGR' AND TABLE_NAME='DM_PLN_MKT_FCST'"); print(*cur.fetchall(),sep='\n')
cur.execute("SELECT MIN(LOG_SEQ),MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); print(cur.fetchone())
cur.execute("SELECT OBJECT_NAME,SUBPROGRAM_ID FROM ALL_PROCEDURES WHERE OWNER='SCM_MGR' AND OBJECT_NAME IN('PKG_SSP0046','PKG_SSP0060') AND PROCEDURE_NAME IS NOT NULL") 
cur.execute("SELECT OBJECT_NAME,PROCEDURE_NAME FROM ALL_PROCEDURES WHERE OWNER='SCM_MGR' AND OBJECT_NAME IN('PKG_SSP0046','PKG_SSP0060') AND PROCEDURE_NAME IS NOT NULL ORDER BY 1,SUBPROGRAM_ID"); print(*cur.fetchall(),sep='\n')
cur.execute("SELECT COLUMN_NAME,DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCM_COM_SQL_LOG'"); print(cur.fetchall())
cur.execute("SELECT INDEX_NAME,COLUMN_NAME FROM ALL_IND_COLUMNS WHERE TABLE_OWNER='SCM_MGR' AND TABLE_NAME='SCM_COM_SQL_LOG' ORDER BY 1,COLUMN_POSITION"); print(cur.fetchall())
