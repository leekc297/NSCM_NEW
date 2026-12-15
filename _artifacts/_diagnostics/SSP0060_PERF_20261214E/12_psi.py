import sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def run(pk,pr,a,n):
    rc=[k.var(oracledb.CURSOR) for _ in range(n)]; t=time.time(); k.callproc(pk+'.'+pr,a+rc); r=[x.getvalue().fetchall() for x in rc]; e=time.time()-t; c.rollback(); return r,e
def ex(): k.execute("SELECT NVL(SUM(EXECUTIONS),0) FROM V$SQL WHERE SQL_ID='8zawunaf2a0wh'"); return k.fetchone()[0]
for it in (None,'ALL','ACEN4077I-A1-200','e90b,ACEF'):
    for pr,a,n in (('P_SSP0060_GET_SHIPMENT_PSI_COMMENTS',['81','WA00','20261202',None,it,'20261202','20261216'],1),('P_SSP0060_GET_SHIPMENT_PLAN',['81','WA00',None,'20261202','20261202','20261216',it,None,'minyonglee1','SSP0060','Shipment Plan','Y'],2)):
        o=[]
        for pk in ('PKG_SSP0060','PKG_SSP0060_PT'): run(pk,pr,a,n); x=ex(); r,e=run(pk,pr,a,n); o.append((r,round(e,2),ex()-x))
        print(it,pr[10:],'행',[len(x) for x in o[0][0]],'같음',o[0][0]==o[1][0],'초',o[0][1],'→',o[1][1],'품목 목록 실행',o[0][2],'→',o[1][2],flush=True)
