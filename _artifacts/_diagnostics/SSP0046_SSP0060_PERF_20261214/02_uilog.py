# 화면 호출 로그(사내) SSP0046, SSP0060 최근 호출. LOG_SEQ PK 범위로 나눠 읽음
import sys,pathlib,oracledb,time,json
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; cur=c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); cur.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); hi=cur.fetchone()[0]
Q="""SELECT LOG_SEQ,TO_CHAR(EXECUTE_TIME,'YYYY-MM-DD HH24:MI:SS'),ELAPSED_MS,RESULT_COUNT,CREATED_BY,DBMS_LOB.SUBSTR(SQL_TEXT,300,1),DBMS_LOB.SUBSTR(PARAMS,1500,1),DBMS_LOB.SUBSTR(EXCEPTION,200,1)
 FROM SCM_COM_SQL_LOG WHERE LOG_SEQ>:a AND LOG_SEQ<=:b AND REGEXP_LIKE(DBMS_LOB.SUBSTR(SQL_TEXT,300,1),'PKG_SSP00(46|60)\\.')"""
t0=time.time(); f=open('02_uilog.jsonl','w',encoding='utf-8'); n=0
while hi>1000000 and time.time()-t0<500:
    t=time.time(); cur.execute(Q,a=hi-100000,b=hi); r=cur.fetchall()
    for x in r: f.write(json.dumps(x,ensure_ascii=False,default=str)+'\n')
    f.flush(); n+=len(r); hi-=100000
    if int(hi/100000)%5==0 or time.time()-t>8: print(hi,len(r),n,round(time.time()-t,1),r[0][1] if r else '',flush=True)
print('END',hi,n,round(time.time()-t0))
