import sys,re,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=50000; k=c.cursor()
k.execute("SELECT MAX(LOG_SEQ) FROM SCM_MGR.SCM_COM_SQL_LOG"); mx=k.fetchone()[0]; print(mx)
hi=mx
while hi>7480000:
    lo=max(hi-200000,7480000)
    try: k.execute("SELECT LOG_SEQ,TO_CHAR(EXECUTE_TIME,'MM-DD HH24:MI:SS'),ELAPSED_MS,DBMS_LOB.SUBSTR(SQL_TEXT,1500,1) FROM SCM_MGR.SCM_COM_SQL_LOG WHERE LOG_SEQ>:a AND LOG_SEQ<=:b AND SQL_ID='com.lgcns.nscm.callProc' AND DBMS_LOB.SUBSTR(SQL_TEXT,200,1) LIKE '%PKG_SSP0026%' ORDER BY LOG_SEQ DESC",a=lo,b=hi); [print(r[0],r[1],r[2],re.sub(r'\s+',' ',r[3])[:260]) for r in k.fetchall()]
    except Exception as e: print(lo,hi,str(e)[:80])
    hi=lo
