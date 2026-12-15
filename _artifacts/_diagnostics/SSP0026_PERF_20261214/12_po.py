# 대조용 옛 본 사본 PKG_SSP0026_PO : 출하계획 적재문에 조인 방식 지정만 더함(옛 문장이 통계에 없는 계획에서 오래 걸리므로)
import sys,re,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if sys.argv[1]=='drop': k.execute('DROP PACKAGE SCM_MGR.PKG_SSP0026_PO'); print('대조 사본 삭제'); sys.exit()
for f in('SPEC','BODY'):
    t=open(f'PKG_SSP0026.{f}.ASIS.sql',encoding='utf-8',newline='').read()
    if f=='BODY': t,n=re.subn(r"(/\*SCP_SHIP_PLAN Meausre 생성\*/\s+INSERT INTO GT_0026_ROWDATA.*?SELECT /\*\+ NO_MERGE\(IA\) NO_PUSH_PRED\(IA\))( \*/)",r"\1 OPT_PARAM('optimizer_index_cost_adj' 10000)\2",t,flags=re.S); assert n==2,n
    k.execute('CREATE OR REPLACE '+re.sub(r'PKG_SSP0026\b','PKG_SSP0026_PO',t))
k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0026_PO'"); print(k.fetchall())
