# MKT_FCST 대상이 있는 경우, 품목/공장/사이트/프로젝트 조건 대조. 시험 행은 같은 트랜잭션에서 UPDATE 뒤 ROLLBACK
import sys,oracledb,hashlib,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
B=sys.argv[1]; A2=sys.argv[2] if len(sys.argv)>2 else 'PKG_SSP0046'
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def run(pk,a):
    rc=[k.var(oracledb.CURSOR) for _ in range(2)]; t=time.time(); k.callproc(pk+'.P_SSP0046_GET_SHIPMENT_REQUEST',[x or None for x in a]+rc); out=[]
    for r in rc: r=r.getvalue(); out.append([tuple(z[0] for z in r.description)]+r.fetchall())
    k.execute("SELECT COUNT(*) FROM GT_SSP0046_MKT"); m=k.fetchone()[0]; k.execute("SELECT COUNT(*),NVL(SUM(QTY),0) FROM GT_SSP0046_PLAN WHERE MEASURE='SCP_SHIP_PLAN'"); s=k.fetchone(); k.execute("SELECT COUNT(*) FROM GT_SSP0046_BOH"); return out,m,s,k.fetchone()[0],time.time()-t
bad=0
def cmp(n,a):
    global bad
    x=run(A2,a); y=run(B,a); ok=x[0]==y[0] and x[2]==y[2]; bad+=not ok; print(n,'같음' if ok else ('정렬 뒤 같음' if sorted(map(str,x[0][0]))==sorted(map(str,y[0][0])) else '다름'),'행',len(x[0][0])-1,'MKT',x[1],y[1],'SCP_SHIP_PLAN',x[2],y[2],'BOH',x[3],f'{x[4]:.2f}->{y[4]:.2f}초',flush=True); return x[0][0]
def args(sheet,div,site='ALL',item='ALL',cust='ALL',plant='',proj='',fr='20261214',to='20270207',team='ALL'): return [sheet,div,team,cust,site,plant,proj,item,fr,to,'minyonglee1']
k.execute("SELECT ARGUMENT_NAME FROM ALL_ARGUMENTS WHERE OWNER='SCM_MGR' AND PACKAGE_NAME='PKG_SSP0046' AND OBJECT_NAME='P_SSP0046_GET_SHIPMENT_REQUEST' ORDER BY POSITION"); print([r[0] for r in k.fetchall()])
for div in('81','82'):
    R=cmp(f'{div} 전체',args('Pack Biz',div)); h=R[0]; i=h.index('ITEM_ID'); f=h.index('FROM_SITE'); t=h.index('TO_SITE'); pr=h.index('PROJECT_CODE'); cu=h.index('END_CUSTOMER'); L=[r for r in R[1:] if r[t] and r[t]!='/']
    if L:
        its=sorted({r[i] for r in L}); r0=L[len(L)//2]
        cmp(f'{div} 품목 2개',args('Pack Biz',div,item=its[0]+','+its[-1])); cmp(f'{div} To Site',args('Pack Biz',div,site=r0[t])); cmp(f'{div} 공장',args('Pack Biz',div,plant=r0[f])); cmp(f'{div} 프로젝트',args('Pack Biz',div,proj=r0[pr])); cmp(f'{div} 고객',args('Pack Biz',div,cust=r0[cu]))
for div in('81','82'):
    k.execute("SELECT DEPT_ID FROM SCM_MST_SITE_ITEM_DEPT_V D,(SELECT DISTINCT DIVISION_ID,TO_SITE,ITEM_ID FROM GT_SSP0046_SHIP_ROW) G WHERE D.DIVISION_ID=G.DIVISION_ID AND D.SCM_SITE_ID=G.TO_SITE AND D.ITEM_ID=G.ITEM_ID AND ROWNUM=1") if 0 else None
    k.callproc('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',[x or None for x in args('Pack Biz',div)]+[k.var(oracledb.CURSOR) for _ in range(2)])
    k.execute("SELECT D.DEPT_ID,COUNT(*) FROM SCM_MST_SITE_ITEM_DEPT_V D,(SELECT DISTINCT DIVISION_ID,TO_SITE,ITEM_ID FROM GT_SSP0046_SHIP_ROW) G WHERE D.DIVISION_ID=G.DIVISION_ID AND D.SCM_SITE_ID=G.TO_SITE AND D.ITEM_ID=G.ITEM_ID GROUP BY D.DEPT_ID ORDER BY 2 DESC"); T=[r[0] for r in k.fetchall()]; print(div,'팀',T[:4])
    for t in T[:2]: cmp(f'{div} 팀 {t}',args('Pack Biz',div,team=t))
    if len(T)>1: cmp(f'{div} 팀 2개',args('Pack Biz',div,team=','.join(T[:2])))
c.rollback()
for div in('81','82'):
    k.execute("SELECT B.FROM_SITE,B.TO_SITE,B.INCOTERMS FROM SCP_MST_BOD_V B,SCM_MST_SITE F,SCM_MST_SITE T WHERE B.DIVISION_ID=:d AND B.BOD_VALID_YN='Y' AND F.DIVISION_ID=B.DIVISION_ID AND F.SCM_SITE_ID=B.FROM_SITE AND F.SITE_TYPE='PLANT' AND F.OPERATION_GROUP='W' AND F.VALID_YN='Y' AND T.DIVISION_ID=B.DIVISION_ID AND T.SCM_SITE_ID=B.TO_SITE AND T.SITE_TYPE='SALES' AND T.VALID_YN='Y' AND T.ATTRIBUTE2='Y'",d=div); P=k.fetchall(); n=0; print(div,'W 공장 BOD',len(P))
    for fs,ts,inc in P:
        k.execute("UPDATE DM_PLN_MKT_FCST SET ATTRIBUTE10=:f WHERE DIVISION_ID=:d AND SCM_SITE_ID=:t AND MEASURE='MKT_FCST' AND YYYYMMDD BETWEEN '20261210' AND '20270320' AND INCOTERMS=:i AND QTY>0 AND ATTRIBUTE10 IS NULL AND ROWNUM<=40",f=fs,d=div,t=ts,i=inc); n+=k.rowcount
        if n>=120: break
    if not n and P==[]:
        # BOD 이 없으면 공장만 지정(BOD_ID NULL 경로)
        k.execute("SELECT MIN(SCM_SITE_ID) FROM SCM_MST_SITE WHERE DIVISION_ID=:d AND SITE_TYPE='PLANT' AND OPERATION_GROUP='W' AND VALID_YN='Y'",d=div); fs=k.fetchone()[0]
        k.execute("UPDATE DM_PLN_MKT_FCST A SET ATTRIBUTE10=:f WHERE DIVISION_ID=:d AND MEASURE='MKT_FCST' AND YYYYMMDD BETWEEN '20270101' AND '20270110' AND QTY>0 AND ROWNUM<=60",f=fs,d=div); n=k.rowcount
    print(div,'시험 행(되돌림)',n); cmp(f'{div} MKT 있음',args('Pack Biz',div))
    if P and n: cmp(f'{div} MKT 있음, 공장 조건',args('Pack Biz',div,plant=P[0][0]))
    c.rollback()
print('다름',bad)
