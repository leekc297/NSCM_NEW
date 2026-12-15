import sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=30000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for x in ('20261201','20261202','20261203','20261209','20261211','20261214'):
    for t,dc in (('SSP_ANL_OWMS_STOCK_C2','CUTOFF_DATE'),('SSP_DNM_GMES_STOCK_81_82','YYYYMMDD')):
        k.execute(f"SELECT COUNT(*),COUNT(DISTINCT SUBSTR(ROWID,1,15)) FROM {t} WHERE {dc}=:d AND DIVISION_ID='81' AND COMPANY_ID='WA00'",d=x); print(x,t,k.fetchone())
