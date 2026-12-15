import sys,importlib,oracledb,os,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info()
PK=os.environ.get('PKG46','PKG_SSP0046')
for cond in sys.argv[1].split(','):
    c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=100000; k=c.cursor()
    for s in ("CURRENT_SCHEMA=SCM_MGR","STATISTICS_LEVEL=ALL","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE","NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'"): k.execute("ALTER SESSION SET "+s)
    k.execute("SELECT TO_CHAR(SYSDATE,'YYYYMMDDHH24MISS') FROM DUAL"); t0=k.fetchone()[0]
    pk,pr,a,n=m.C[cond]; rc=[k.var(oracledb.CURSOR) for _ in range(n)]; t=time.time()
    k.callproc(PK+'.'+pr,[None if x=='' else x for x in a]+rc); tc=time.time()-t; [r.getvalue().fetchall() for r in rc]; c.rollback(); print(f'#### {cond} 호출 {tc:.2f} 전체 {time.time()-t:.2f}')
    k.execute("""SELECT S.PROGRAM_LINE#,S.SQL_ID,S.CHILD_NUMBER,S.PLAN_HASH_VALUE,P.LAST_ELAPSED_TIME/1E6,P.LAST_CR_BUFFER_GETS+P.LAST_CU_BUFFER_GETS,P.LAST_DISK_READS FROM V$SQL S,V$SQL_PLAN_STATISTICS_ALL P
      WHERE S.PROGRAM_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND (OBJECT_NAME=:n OR OBJECT_NAME LIKE 'PKG_SSP0046%') AND OBJECT_TYPE='PACKAGE BODY') AND S.LAST_ACTIVE_TIME>=TO_DATE(:t,'YYYYMMDDHH24MISS') AND P.SQL_ID=S.SQL_ID AND P.CHILD_NUMBER=S.CHILD_NUMBER AND P.ID=(SELECT MIN(Q.ID) FROM V$SQL_PLAN_STATISTICS_ALL Q WHERE Q.SQL_ID=S.SQL_ID AND Q.CHILD_NUMBER=S.CHILD_NUMBER AND Q.ID>0) AND P.LAST_STARTS>0 ORDER BY 6 DESC""",n=PK,t=t0)
    R=k.fetchall(); print('읽기 합계',sum(x[5] or 0 for x in R))
    for r in R[:9]:
        print(f'L{r[0]} {r[1]}:{r[2]} phv={r[3]} {r[4]:.2f}s gets={r[5]} disk={r[6]}')
        k.execute("SELECT ID,OPERATION||' '||OPTIONS,OBJECT_NAME,LAST_STARTS,CARDINALITY,LAST_OUTPUT_ROWS,LAST_CR_BUFFER_GETS,LAST_ELAPSED_TIME/1E6,SUBSTR(ACCESS_PREDICATES,1,150),SUBSTR(FILTER_PREDICATES,1,170) FROM V$SQL_PLAN_STATISTICS_ALL WHERE SQL_ID=:s AND CHILD_NUMBER=:c AND OBJECT_NAME IS NOT NULL AND LAST_CR_BUFFER_GETS>=400 AND OPERATION IN ('TABLE ACCESS','INDEX') ORDER BY LAST_CR_BUFFER_GETS DESC FETCH FIRST 7 ROWS ONLY",s=r[1],c=r[2])
        for x in k.fetchall(): print('    ',f'#{x[0]} {x[1]} {x[2]} st={x[3]} e={x[4]} a={x[5]} gets={x[6]} {x[7]:.2f}s A:{x[8]} F:{x[9]}')
    c.close()
