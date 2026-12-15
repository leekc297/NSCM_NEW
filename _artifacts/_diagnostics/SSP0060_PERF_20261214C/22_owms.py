import sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def q(t,s,**b):
    a=time.time()
    try: k.execute(s,b); r=k.fetchall(); print('##',t,'%.1fs'%(time.time()-a)); [print('  ',x) for x in r[:20]]
    except Exception as e: print('##',t,str(e)[:120])
q('통계',"SELECT NUM_ROWS,BLOCKS,(SELECT CLUSTERING_FACTOR FROM ALL_INDEXES WHERE OWNER='SCM_MGR' AND INDEX_NAME='IX01_SSP_ANL_OWMS_STOCK_C2') CF,(SELECT LEAF_BLOCKS FROM ALL_INDEXES WHERE OWNER='SCM_MGR' AND INDEX_NAME='IX01_SSP_ANL_OWMS_STOCK_C2') LB FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='SSP_ANL_OWMS_STOCK_C2'")
for x in ('20261201','20260909'): q('일자 '+x,"SELECT COUNT(*),COUNT(DISTINCT SUBSTR(ROWID,1,15)) FROM SSP_ANL_OWMS_STOCK_C2 WHERE CUTOFF_DATE=:d AND DIVISION_ID='81' AND COMPANY_ID='WA00'",d=x)
q('누가 채우나',"SELECT DISTINCT NAME,TYPE FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND REFERENCED_NAME='SSP_ANL_OWMS_STOCK_C2'")
q('로그 표',"SELECT COLUMN_NAME,DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCM_COM_SQL_LOG'")
