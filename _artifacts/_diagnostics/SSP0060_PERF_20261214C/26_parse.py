import sys,time,importlib,os,oracledb
os.environ['PKG60']='PKG_SSP0060'
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info()
def con():
    c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor()
    for s in ("CURRENT_SCHEMA=SCM_MGR","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE","QUERY_REWRITE_INTEGRITY=STALE_TOLERATED","NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'"): k.execute("ALTER SESSION SET "+s)
    return c,k
c,k=con(); c2,k2=con()
k.execute("SELECT SYS_CONTEXT('USERENV','SID') FROM DUAL"); sid=int(k.fetchone()[0])
def st():
    k2.execute("SELECT N.NAME,S.VALUE FROM V$SESSTAT S,V$STATNAME N WHERE S.STATISTIC#=N.STATISTIC# AND S.SID=:s AND N.NAME IN ('parse count (hard)','physical reads','session logical reads')",s=sid); r=dict(k2.fetchall())
    k2.execute("SELECT STAT_NAME,VALUE/1e6 FROM V$SESS_TIME_MODEL WHERE SID=:s AND STAT_NAME IN ('DB time','DB CPU','hard parse elapsed time','parse time elapsed','PL/SQL compilation elapsed time')",s=sid); r.update(k2.fetchall())
    k2.execute("SELECT NVL(SUM(TIME_WAITED_MICRO),0)/1e6 FROM V$SESSION_EVENT WHERE SID=:s AND WAIT_CLASS='User I/O'",s=sid); r['디스크 대기']=k2.fetchone()[0]; return r
for cond in ('WA1214','XWA1202'):
  for i in (1,2):
    a=st(); t=time.time(); pk,pr,ar,n=m.C[cond]; rc=[k.var(oracledb.CURSOR) for _ in range(n)]
    k.callproc(pk+'.'+pr,[None if x=='' else x for x in ar]+rc); [x.getvalue().fetchall() for x in rc]
    e=time.time()-t; b=st(); c.rollback(); print(cond,i,'%.2f초'%e,{x:round(float(b[x]-a.get(x,0)),2) for x in b},flush=True)
