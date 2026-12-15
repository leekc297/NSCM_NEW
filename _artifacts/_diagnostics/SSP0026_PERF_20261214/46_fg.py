# 출하계획 자료가 있는 경우 + 화면 조건별 대조. 시험 행은 같은 트랜잭션에서 넣고 ROLLBACK. python 46_fg.py 옛본 새본
import sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
OLD,NEW=sys.argv[1:3]
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def q(s,**b): k.execute(s,**b); return k.fetchall()
cols=[r[0] for r in q("SELECT COLUMN_NAME FROM ALL_TAB_COLS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCP_EGN_OTPT_SIPM_M' AND VIRTUAL_COLUMN='NO' AND HIDDEN_COLUMN='NO' ORDER BY COLUMN_ID")]; bad=0
def run(pk,sh,div,**f):
    rc=[k.var(oracledb.CURSOR) for _ in range(2)]; t=time.time()
    k.callproc(f'{pk}.P_SSP0026_GET_SHIPMENT_REQUEST_{sh.upper()}',[sh,div,f.get('team','ALL'),f.get('cust','ALL'),f.get('site','ALL'),f.get('plant','ALL'),None,f.get('item'),f.get('fr','20261214'),f.get('to','20270211'),'minyonglee1',None]+rc)
    cu=rc[0].getvalue(); cu.arraysize=1000; h=[x[0] for x in cu.description]; o=cu.fetchall(); m=rc[1].getvalue().fetchall()
    e=time.time()-t; rd=sorted(map(str,q("SELECT * FROM GT_0026_ROWDATA"))); return h,o,m,rd,e
def cmp(tag,sh,div,**f):
    global bad
    a,b=run(OLD,sh,div,**f),run(NEW,sh,div,**f); n=sum("'SCP_SHIP_PLAN'" in x for x in a[3]); r=a[3]==b[3]; s=a[:3]==b[:3] or (a[0]==b[0] and a[2]==b[2] and sorted(map(str,a[1]))==sorted(map(str,b[1]))); bad+=not(r and s)
    print(tag,sh,div,{x:str(y)[:30] for x,y in f.items()},'화면',len(a[1]),len(b[1]),'적재',len(a[3]),'출하계획',n,'같음' if r and s else '다름',f'{a[4]:.2f}->{b[4]:.2f}초',a[2][0][:2] if a[2][0][0]!='0' else '',flush=True)
    if a[:3]!=b[:3]:
        A,B=sorted(map(str,a[1])),sorted(map(str,b[1])); h=a[0]; key=lambda x:[str(v) for n,v in zip(h,x) if n!='LAST_UPDATED_BY']; aa,bb=sorted(a[1],key=key),sorted(b[1],key=key); dc={h[i] for x,y in zip(aa,bb) for i in range(len(h)) if x[i]!=y[i]}; print('    다른 칸',dc or '순서만')
    if not r: print([x for x in a[3] if x not in b[3]][:2],[x for x in b[3] if x not in a[3]][:2])
    return a
for div in sys.argv[3].split(','):
    if div=='X': break
    ps,ty,sq=q("SELECT PLAN_START_YYYYMMDD,PLAN_TYPE,PLAN_SEQ FROM (SELECT * FROM SCP_PLAN_VERSION_V WHERE DIVISION_ID=:d AND PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN' ORDER BY PLAN_START_YYYYMMDD DESC,PLAN_TYPE_ORDER DESC,PLAN_SEQ DESC) WHERE ROWNUM=1",d=div)[0]; pid=f'{div}-{ps}-{ty}-{int(sq):02d}'
    osp=q("SELECT B.BOD_ID,B.FROM_SITE,B.TO_SITE FROM SCP_MST_BOD_N_V B,SCM_MST_SITE F,SCM_MST_SITE T WHERE B.DIVISION_ID=:d AND F.DIVISION_ID=B.DIVISION_ID AND F.SCM_SITE_ID=B.FROM_SITE AND F.SITE_TYPE='PLANT' AND F.OSP_YN='Y' AND F.OPERATION_GROUP='P' AND F.VALID_YN='Y' AND T.DIVISION_ID=B.DIVISION_ID AND T.SCM_SITE_ID=B.TO_SITE AND T.SITE_TYPE='SALES' AND T.VALID_YN='Y' AND ROWNUM<=12",d=div)
    cell=q("SELECT B.BOD_ID,B.FROM_SITE,B.TO_SITE FROM SCP_MST_BOD_N_V B,SCM_MST_SITE T WHERE B.DIVISION_ID=:d AND T.DIVISION_ID=B.DIVISION_ID AND T.SCM_SITE_ID=B.TO_SITE AND T.OPERATION_GROUP IS NULL AND T.VALID_YN='Y' AND ROWNUM<=12",d=div); bods=osp+cell
    its=[r[0] for r in q("SELECT ITEM_ID FROM (SELECT DISTINCT ITEM_ID FROM SCM_MST_ITEM_SN WHERE DIVISION_ID=:d AND ACTIVE_FLAG='Y' AND SCP_OPERATION_GROUP='P' ORDER BY 1) WHERE ROWNUM<=15",d=div)]+[r[0] for r in q("SELECT ITEM_ID FROM (SELECT DISTINCT ITEM_ID FROM SCM_MST_ITEM_SN WHERE DIVISION_ID=:d AND ACTIVE_FLAG='Y' AND SCP_OPERATION_GROUP='A' ORDER BY 1) WHERE ROWNUM<=15",d=div)]
    m={'PLAN_ID':f"'{pid}'",'PLAN_START_YYYYMMDD':f"'{ps}'",'DIVISION_ID':f"'{div}'",'DEPARTURE_DATE':"TO_CHAR(TO_DATE(DEPARTURE_DATE,'YYYYMMDD')+100,'YYYYMMDD')"}
    k.execute(f"INSERT INTO SCP_EGN_OTPT_SIPM_M ({','.join(cols)}) SELECT {','.join(m.get(x,x) for x in cols)} FROM SCP_EGN_OTPT_SIPM_M WHERE PLAN_ID='81-20260817-PR-01'"); n=k.rowcount
    for i,(b,f,t) in enumerate(bods): k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET BOD_ID=:b,FROM_SITE_ID=:f,TO_SITE_ID=:t,ITEM_ID=:i,LAST_UPDATED_BY=:u WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),:n)=:r",b=b,f=f,t=t,i=its[i%len(its)],u=['scp_batch','minyonglee1','attackgo'][i%3],p=pid,n=len(bods)+2,r=i)
    for a in("ATTRIBUTE1='X_SHIP_REQ' WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID,999,5),7)=0","DEMAND_ID=NULL WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID,999,6),9)=2","FCST_TYPE=NULL WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID,999,7),8)=3"): k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET "+a,p=pid)
    print(pid,'시험 행(되돌림)',n,'BOD',len(osp),len(cell))
    for sh in('pack','cell'):
        a=cmp('자료 있음',sh,div); h=a[0]; L=a[1]
        if not L: continue
        g=lambda nm:[v for v in dict.fromkeys(str(r[h.index(nm)]) for r in L) if v not in('-','None','/')] if nm in h else []
        S,F,U,T,I=g('TO_SITE'),g('FROM_SITE'),g('END_CUSTOMER'),g('DEPT_ID'),g('MODEL_ID')
        if S: cmp('To Site',sh,div,site=','.join(S[:2]).lower())
        if F: cmp('공장',sh,div,plant=F[-1])
        if U: cmp('고객',sh,div,cust=U[0])
        if T: cmp('팀',sh,div,team=T[0])
        if I: cmp('모델 2개',sh,div,item=','.join(I[-2:])); cmp('모델 일부',sh,div,item=I[0][:6],fr='20261201',to='20270331')
    c.rollback()
if 'X' in sys.argv[3]: cmp('자료 없음, 실적 있는 기간','pack','40',fr='20261001',to='20261130'); cmp('1일','pack','40',fr='20261214',to='20261214'); cmp('거꾸로 기간','pack','40',fr='20270101',to='20261214'); cmp('소문자 사업부, 없는 모델','pack','40',item='ZZZ_NONE'); c.rollback()
print('다름',bad)
