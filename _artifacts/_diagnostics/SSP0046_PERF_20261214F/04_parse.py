# 새 세션 설정으로 문장 해석을 새로 일으켜 첫 호출 시간을 나눔. 인수: 조건,.. 설정값 (예: OPTIMIZER_INDEX_CACHING 대신 QUERY_REWRITE_INTEGRITY)
import sys,importlib,oracledb,os,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info(); PK=os.environ.get('PKG46','PKG_SSP0046')
def con():
    c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); return c,k
c,k=con(); c2,k2=con()
for s in ("CURRENT_SCHEMA=SCM_MGR","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE","NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'",sys.argv[2]): k.execute("ALTER SESSION SET "+s)
k.execute("SELECT SYS_CONTEXT('USERENV','SID') FROM DUAL"); sid=int(k.fetchone()[0])
def st():
    k2.execute("SELECT STAT_NAME,VALUE/1e6 FROM V$SESS_TIME_MODEL WHERE SID=:s AND STAT_NAME IN ('DB time','DB CPU','hard parse elapsed time')",s=sid); r=dict(k2.fetchall())
    k2.execute("SELECT N.NAME,S.VALUE FROM V$SESSTAT S,V$STATNAME N WHERE S.STATISTIC#=N.STATISTIC# AND S.SID=:s AND N.NAME IN ('parse count (hard)','physical reads','session logical reads')",s=sid); r.update(k2.fetchall()); return r
for cond in sys.argv[1].split(','):
  for i in (1,2):
    a=st(); t=time.time(); pk,pr,ar,n=m.C[cond]; rc=[k.var(oracledb.CURSOR) for _ in range(n)]
    k.callproc(PK+'.'+pr,[None if x=='' else x for x in ar]+rc); tc=time.time()-t; [x.getvalue().fetchall() for x in rc]; e=time.time()-t; b=st(); c.rollback()
    print(cond,i,f'호출 {tc:.2f} 전체 {e:.2f}',{x:round(float(b[x]-a.get(x,0)),2) for x in b},flush=True)
k2.execute("SELECT S.PROGRAM_LINE#,S.SQL_ID,MAX(T.AVG_HARD_PARSE_TIME)/1E6,MAX(LENGTH(S.SQL_FULLTEXT)),COUNT(*),MAX(SUBSTR(S.SQL_TEXT,1,60)) FROM V$SQL S,V$SQLSTATS T WHERE T.SQL_ID=S.SQL_ID AND S.PROGRAM_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND (OBJECT_NAME=:n OR OBJECT_NAME LIKE 'PKG_SSP0046%') AND OBJECT_TYPE='PACKAGE BODY') AND S.LAST_ACTIVE_TIME>SYSDATE-2/1440 GROUP BY S.PROGRAM_LINE#,S.SQL_ID ORDER BY 3 DESC FETCH FIRST 12 ROWS ONLY",n=PK); [print(f'  L{x[0]} {x[1]} 해석 {x[2]:.2f}s 길이 {x[3]} 커서 {x[4]} {x[5]}') for x in k2.fetchall()]
