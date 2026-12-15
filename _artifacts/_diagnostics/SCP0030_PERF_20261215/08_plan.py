"""python 08_plan.py COND [PKG]  STATISTICS_LEVEL=ALL 로 1회 실행 뒤 ALLSTATS LAST"""
import sys,oracledb,importlib.util
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
spec=importlib.util.spec_from_file_location('m','05_measure.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
cond=sys.argv[1]; PK=sys.argv[2] if len(sys.argv)>2 else 'PKG_SCP0030'
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=280000; k=c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("ALTER SESSION SET STATISTICS_LEVEL=ALL")
import os
if os.environ.get("CLOUD"): [k.execute("ALTER SESSION SET "+z) for z in ("optimizer_dynamic_sampling=0","optimizer_adaptive_plans=FALSE")]
pr,args=m.C[cond]; rc=[k.var(oracledb.CURSOR) for _ in range(2)]
k.callproc(PK+'.'+pr,[a or None for a in args]+rc); r=rc[0].getvalue(); r.arraysize=5000; n=len(r.fetchall()); print('rows',n)
k.execute("SELECT PREV_SQL_ID,PREV_CHILD_NUMBER FROM V$SESSION WHERE SID=SYS_CONTEXT('USERENV','SID')"); print(k.fetchone())
k.execute("""SELECT SQL_ID,CHILD_NUMBER FROM V$SQL WHERE PROGRAM_ID=(SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY')
 AND PROGRAM_LINE#=:l ORDER BY LAST_ACTIVE_TIME DESC FETCH FIRST 1 ROWS ONLY""",n=PK,l=int(sys.argv[3]) if len(sys.argv)>3 else 210); sid,ch=k.fetchone(); print(sid,ch)
k.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:s,:c,'ALLSTATS LAST'))",s=sid,c=ch)
for (l,) in k.fetchall(): print(l)
