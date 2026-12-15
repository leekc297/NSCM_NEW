import sys; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
from collections import Counter
from datetime import datetime,timedelta
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=90000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
src=open('SSP0023_PERF_20261214/05_measure.py',encoding='utf-8').read(); ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
add=lambda s,n:(datetime.strptime(s,'%Y%m%d')+timedelta(n)).strftime('%Y%m%d')
for z in('20200702','20200804'):
    x=ns['det']('40','HQ00',z,add(z,-20),add(z,20)); O={}
    for pk in('SSP0023','SSP0023_PT'):
        v=k.var(oracledb.CURSOR); k.callproc(f'PKG_{pk}.{x[0]}',[a or None for a in x[1]]+[v]); v=v.getvalue(); h=[q[0] for q in v.description]; O[pk]=v.fetchall(); c.rollback()
    a,b=O['SSP0023'],O['SSP0023_PT']; print(z,len(a),len(b),'왼쪽만',sum((Counter(map(str,a))-Counter(map(str,b))).values()))
    cc=Counter(); ex={}
    for r,s in zip(a,b):
        for n,q,w in zip(h,r,s):
            if q!=w: cc[n]+=1; ex.setdefault(n,(q,w,r[:12]))
    print(cc); [print(n,e) for n,e in ex.items()]
    print('--- 같은 확정번호 비교'); ci=h.index('CONFIRM_ID'); A={}; B={}
    for r in a: A.setdefault(r[ci],[]).append(r)
    for r in b: B.setdefault(r[ci],[]).append(r)
    cc=Counter(); n=0
    for q in A:
        if len(A[q])==1 and len(B.get(q,[]))==1:
            for nn,x1,y1 in zip(h,A[q][0],B[q][0]):
                if x1!=y1: cc[nn]+=1; n+=1; n<6 and print(q,nn,x1,y1)
    print('확정번호',len(A),len(B),'여러 행',sum(len(v)>1 for v in A.values()),cc)
