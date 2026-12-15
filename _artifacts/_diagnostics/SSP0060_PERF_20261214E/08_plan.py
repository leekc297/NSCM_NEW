# 시험 사본을 STATISTICS_LEVEL ALL 로 실행하고 지정 줄 근처 문장 계획 출력: python 08_plan.py COND 줄,줄 [ALL]
import sys,importlib,oracledb,os
os.environ.setdefault('PKG60','PKG_SSP0060_PT')
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=100000; k=c.cursor()
for s in ("CURRENT_SCHEMA=SCM_MGR","STATISTICS_LEVEL=ALL","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE","NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'"): k.execute("ALTER SESSION SET "+s)
pk,pr,a,n=m.C[sys.argv[1]]; rc=[k.var(oracledb.CURSOR) for _ in range(n)]
IL={'@ITEM':'ACEF1090I-A1-700','@LVL':'E90B'}
if isinstance(a,dict): k.callproc(pk+'.'+pr,keyword_parameters=dict({x:(IL.get(y,y) or None) for x,y in a.items()},O_RC1=rc[0]))
else: k.callproc(pk+'.'+pr,[None if x=='' else x for x in a]+rc)
for r in rc: r.getvalue().fetchall()
for L in sys.argv[2].split(','):
    k.execute("SELECT SQL_ID,CHILD_NUMBER,PLAN_HASH_VALUE FROM V$SQL WHERE PROGRAM_LINE#=:l AND PROGRAM_ID=(SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY') ORDER BY LAST_ACTIVE_TIME DESC",l=int(L),n=pk)
    r=k.fetchall(); print('##',L,r); q=r[0]
    k.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:q,:c,'ALLSTATS LAST +PREDICATE'))",q=q[0],c=q[1]); t=[x[0] for x in k.fetchall()]
    f=f'plan_{sys.argv[1]}_{L}.txt'; open(f,'w',encoding='utf-8').write('\n'.join(t))
    K=('GMES','OWMS','PRODUCTION','COLLECTION','VW_NSO','NESTED','HASH JOIN','STOPKEY','VIEW','COLLECT'); print('\n'.join(x[:165] for x in t if x.startswith('|') and any(z in x for z in K) ))
