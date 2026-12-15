# 옛 본 대조용 사본 PKG_SSP0046_PO : 적재 문장에 해시 조인 지정만 더함(사내에서 옛 문장이 90초를 넘어 끝나지 않으므로)
import sys,re,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if sys.argv[1]=='drop': k.execute('DROP PACKAGE SCM_MGR.PKG_SSP0046_PO'); print('대조 사본 삭제'); sys.exit()
for f in('SPEC','BODY'):
    t=open(f'PKG_SSP0046.{f}.ASIS.sql',encoding='utf-8',newline='').read().replace('\r\n','\n')
    if f=='BODY': assert t.count('FROM (SELECT B.DIVISION_ID\n                 , B.PLAN_START')==1; t=t.replace('FROM (SELECT B.DIVISION_ID\n                 , B.PLAN_START','FROM (SELECT /*+ NO_MERGE(A) NO_MERGE(B) USE_HASH(A B) */ B.DIVISION_ID\n                 , B.PLAN_START')
    if f=='BODY':
        i=t.index('INSERT INTO GT_SSP0046_PLAN_FG'); j=t.index('SELECT DIVISION_ID',i); t=t[:j]+"SELECT /*+ OPT_PARAM('optimizer_index_cost_adj' 10000) */ DIVISION_ID"+t[j+len('SELECT DIVISION_ID'):]
    k.execute('CREATE OR REPLACE '+re.sub(r'PKG_SSP0046\b','PKG_SSP0046_PO',t))
k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0046_PO'"); print(k.fetchall())
