import sys; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
from collections import Counter,defaultdict
from datetime import datetime,timedelta
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=90000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
src=open('SSP0023_PERF_20261214/05_measure.py',encoding='utf-8').read(); ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
add=lambda s,n:(datetime.strptime(s,'%Y%m%d')+timedelta(n)).strftime('%Y%m%d')
def run(pk,x):
    v=k.var(oracledb.CURSOR); k.callproc(f'PKG_{pk}.{x[0]}',[a or None for a in x[1]]+[v]); v=v.getvalue(); h=[q[0] for q in v.description]; r=v.fetchall(); c.rollback(); return h,r
for z in('20200702','20200804','20200731'):
    for dbl in 'NY':
        x=ns['det']('40','HQ00',z,z if dbl=='Y' else add(z,-20),'' if dbl=='Y' else add(z,20)); y=list(x[1]); y[10]=dbl; x=(x[0],y)
        h,a=run('SSP0023',x); _,b=run('SSP0023_PT',x); m=h.index('MERGE_NUM'); P=[h.index(q) for q in('DIVISION_ID','ERP_SO_NO','SHIPMENT_STATUS','CELL_TYPE','SHIPMENT_DATE','ITEM_ID','MODEL_ID','FROM_SITE','TO_SITE')]
        cut=lambda R:Counter(str(r[:m]+r[m+1:]) for r in R)
        def g(R):
            q=defaultdict(list); [q[tuple(r[i] for i in P)].append(r[m]) for r in R]; return {k1:sorted(v) for k1,v in q.items()}
        print(z,dbl,len(a),'MERGE_NUM 빼고 같음',cut(a)==cut(b),'묶음별 순번 같음',g(a)==g(b),'묶음 순서 같음',[tuple(r[i] for i in P) for r in a]==[tuple(r[i] for i in P) for r in b])
