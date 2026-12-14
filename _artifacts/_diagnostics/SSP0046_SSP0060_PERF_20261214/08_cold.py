# 08_cold.py sqlid[,sqlid] 'kind|args' : STATISTICS_LEVEL=ALL 1회, 실행계획 줄별 실측 중 시간 0.1초 이상 또는 디스크 30 이상
import sys,oracledb,importlib,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); a=sys.argv[2].split('|'); pk,pr,args,n=(m.C[a[0]] if len(a)==1 else getattr(m,a[0])(*a[1:]))
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=600000; cur=c.cursor()
for s in ("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR","ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'","ALTER SESSION SET STATISTICS_LEVEL=ALL"): cur.execute(s)
rc=[cur.var(oracledb.CURSOR) for _ in range(n)]; t=time.time(); (cur.callproc(pk+'.'+pr,keyword_parameters=dict({a1:(b1 or None) for a1,b1 in args.items()},O_RC1=rc[0])) if isinstance(args,dict) else cur.callproc(pk+'.'+pr,[None if x=='' else x for x in args]+rc)); print('CALL %.2f'%(time.time()-t),args); print([len(r.getvalue().fetchall()) for r in rc]); c.rollback()
for q in sys.argv[1].split(','):
    cur.execute("SELECT S.CHILD_NUMBER,S.PLAN_HASH_VALUE,S.EXECUTIONS FROM V$SQL S WHERE S.SQL_ID=:q AND EXISTS(SELECT 1 FROM V$SQL_PLAN_STATISTICS_ALL P WHERE P.SQL_ID=S.SQL_ID AND P.CHILD_NUMBER=S.CHILD_NUMBER AND P.LAST_STARTS>0) ORDER BY S.LAST_ACTIVE_TIME DESC FETCH FIRST 1 ROWS ONLY",q=q); k=cur.fetchone(); print('=====',q,k)
    if not k: continue
    cur.execute("SELECT ID,DEPTH,OPERATION||' '||OPTIONS,OBJECT_NAME,LAST_STARTS,CARDINALITY,LAST_OUTPUT_ROWS,LAST_ELAPSED_TIME/1E6,LAST_CR_BUFFER_GETS,LAST_DISK_READS,SUBSTR(ACCESS_PREDICATES,1,170),SUBSTR(FILTER_PREDICATES,1,170) FROM V$SQL_PLAN_STATISTICS_ALL WHERE SQL_ID=:q AND CHILD_NUMBER=:k ORDER BY ID",q=q,k=k[0])
    for r in cur.fetchall():
        leaf=r[3] is not None
        if (r[7] or 0)>=float(sys.argv[3] if len(sys.argv)>3 else 0.1) or (r[9] or 0)>=30 or (r[8] or 0)>=3000: print(f"{r[0]:>4} {'.'*min(r[1],30)}{r[2]} {r[3] or ''} st={r[4]} e={r[5]} a={r[6]} t={r[7]:.2f} gets={r[8]} disk={r[9]}"+(f"\n        A:{r[10]} F:{r[11]}" if leaf else ''))
