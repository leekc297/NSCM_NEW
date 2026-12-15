import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def q(s,**b): k.execute(s,**b); return k.fetchall()
todo=['SCP_OPT_SHIPMENT_PLAN_PEGGING_V','SCP_OPT_SHIPMENT_PLAN_V']; seen=set(); T=set()
while todo:
    v=todo.pop(0)
    if v in seen: continue
    seen.add(v); r=q("SELECT TEXT FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME=:v",v=v); print('=====',v,'\n',r[0][0] if r else None)
    for t,n in q("SELECT REFERENCED_TYPE,REFERENCED_NAME FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND NAME=:v AND TYPE='VIEW'",v=v):
        if t=='VIEW': todo.append(n)
        elif t in('TABLE','SYNONYM'): T.add(n)
for n in sorted(T):
    print('##',n,q("SELECT OWNER,NUM_ROWS,BLOCKS,PARTITIONED FROM ALL_TABLES WHERE TABLE_NAME=:n",n=n)); [print('   ',r) for r in q("SELECT INDEX_OWNER,INDEX_NAME,LISTAGG(COLUMN_NAME,',') WITHIN GROUP(ORDER BY COLUMN_POSITION) FROM ALL_IND_COLUMNS WHERE TABLE_NAME=:n GROUP BY INDEX_OWNER,INDEX_NAME",n=n)]
