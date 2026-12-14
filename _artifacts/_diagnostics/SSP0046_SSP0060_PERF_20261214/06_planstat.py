# 06_planstat.py COND SQLID,SQLID ... : STATISTICS_LEVEL=ALL 로 1회 실행 뒤 실행계획 실측(ALLSTATS LAST)
import sys,oracledb,importlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); pk,pr,args,n=m.C[sys.argv[1]]; ids=sys.argv[2].split(',')
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=600000; cur=c.cursor()
for s in ("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR","ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'","ALTER SESSION SET STATISTICS_LEVEL=ALL"): cur.execute(s)
rc=[cur.var(oracledb.CURSOR) for _ in range(n)]; cur.callproc(pk+'.'+pr,[None if a=='' else a for a in args]+rc); [r.getvalue().fetchall() for r in rc]; c.rollback()
for q in ids:
    cur.execute("SELECT CHILD_NUMBER FROM V$SQL WHERE SQL_ID=:q ORDER BY LAST_ACTIVE_TIME DESC, CHILD_NUMBER DESC FETCH FIRST 1 ROWS ONLY",q=q); k=cur.fetchone()
    cur.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:q,:k,'ALLSTATS LAST +PREDICATE'))",q=q,k=k[0]); t=[r[0] for r in cur.fetchall()]
    i=[j for j,x in enumerate(t) if x.startswith('Plan hash')]; print('=====',q,k); print('\n'.join(x for x in t[(i or [0])[0]:] if x.strip()))
