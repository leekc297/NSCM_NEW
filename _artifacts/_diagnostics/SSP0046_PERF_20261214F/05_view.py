import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=30000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for v in ('SCP_MST_BOD_N_V','SCP_MST_BOD_V'):
    k.execute("SELECT OWNER,TEXT FROM ALL_VIEWS WHERE VIEW_NAME=:v",v=v); 
    for o,t in k.fetchall(): print('=====',o,v,len(t)); print(t[:5500])
k.execute("SELECT DIVISION_ID,SUBSTR(YYYYMMDD,1,4),COUNT(*) FROM DM_PLN_MKT_FCST WHERE ATTRIBUTE10 IS NOT NULL AND MEASURE='MKT_FCST' GROUP BY DIVISION_ID,SUBSTR(YYYYMMDD,1,4) ORDER BY 1,2"); print(k.fetchall())
