# 선적계획 적재 대조 : 사내 원장 행(81, 20260817, PR, 1)을 화면이 고르는 최신 주간 계획 번호로 같은 트랜잭션에 복사한 뒤 두 본을 호출, ROLLBACK
import sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def q(s,**b): k.execute(s,**b); return k.fetchall()
cols=[r[0] for r in q("SELECT COLUMN_NAME FROM ALL_TAB_COLS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCP_EGN_OTPT_SIPM_M' AND VIRTUAL_COLUMN='NO' AND HIDDEN_COLUMN='NO' ORDER BY COLUMN_ID")]; bad=0
def g(): return q("SELECT VALUE FROM V$MYSTAT M,V$STATNAME N WHERE N.STATISTIC#=M.STATISTIC# AND N.NAME='session logical reads'")[0][0]
for div in('81','82','40'):
    v=q("SELECT PLAN_START_YYYYMMDD,PLAN_TYPE,PLAN_SEQ FROM (SELECT * FROM SCP_PLAN_VERSION_V WHERE DIVISION_ID=:d AND PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN' ORDER BY PLAN_START_YYYYMMDD DESC,PLAN_TYPE_ORDER DESC,PLAN_SEQ DESC) WHERE ROWNUM=1",d=div)
    print(div,'최신 계획',v)
    if not v: continue
    ps,ty,sq=v[0]
    m={'PLAN_ID':f"'{div}-{ps}-{ty}-{int(sq):02d}'",'PLAN_START_YYYYMMDD':f"'{ps}'",'DIVISION_ID':f"'{div}'",'DEPARTURE_DATE':"TO_CHAR(TO_DATE(DEPARTURE_DATE,'YYYYMMDD')+119,'YYYYMMDD')"}
    try:
        k.execute(f"INSERT INTO SCP_EGN_OTPT_SIPM_M ({','.join(cols)}) SELECT {','.join(m.get(x,x) for x in cols)} FROM SCP_EGN_OTPT_SIPM_M WHERE PLAN_ID='81-20260817-PR-01'"); print('  시험 행(되돌림)',k.rowcount)
        k.execute(f"INSERT INTO SCP_EGN_OTPT_SIPM_M ({','.join(cols)}) SELECT {','.join({**m,'PLAN_ID':chr(39)+div+'-'+ps+'-'+ty+'-S1'+chr(39)}.get(x,x) for x in cols)} FROM SCP_EGN_OTPT_SIPM_M WHERE PLAN_ID='81-20260817-PR-01' AND ROWNUM<=50")
        k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET ATTRIBUTE1='SHIP_REQ' WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),7)=0",p=f'{div}-{ps}-{ty}-{int(sq):02d}')
        pid=f'{div}-{ps}-{ty}-{int(sq):02d}'
        pl=q("SELECT SCM_SITE_ID FROM SCM_MST_SITE WHERE SITE_TYPE='PLANT' AND ROWNUM=1")[0][0]
        for a in("TO_SITE_ID='"+pl+"' WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),11)=1","DEMAND_ID=NULL WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),13)=2","FCST_TYPE=NULL,PROJECT_CODE=NULL WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),17)=3","TO_SITE_ID='NOSITE_X' WHERE PLAN_ID=:p AND MOD(ORA_HASH(ORDER_ID),19)=4"):
            try: k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET "+a,p=pid); print('   경계',a[:34],k.rowcount)
            except oracledb.DatabaseError as e: print('   경계 건너뜀',a[:30],str(e)[:90])
    except oracledb.DatabaseError as e: print('  시험 행 넣기 오류',str(e)[:200]); c.rollback(); continue
    for sh in('Pack Biz','Cell Biz'):
        R=[]
        for pk in('PKG_SSP0046_PT','PKG_SSP0046_PO','PKG_SSP0046_PO','PKG_SSP0046_PT'):
            rc=[k.var(oracledb.CURSOR) for _ in range(2)]; b=g(); t=time.time(); k.callproc(pk+'.P_SSP0046_GET_SHIPMENT_REQUEST',[sh,div,'ALL','ALL','ALL',None,None,'ALL','20261214','20270207','minyonglee1']+rc); e=time.time()-t; o=[x.getvalue().fetchall() for x in rc]; b=g()-b
            fg=sorted(map(str,q("SELECT DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,BIZ_TYPE,PROJECT_CODE,FCST_TYPE,ITEM_ID,TO_SITE,INCOTERMS,FROM_SITE,BOD_ID,TRANSPORT_MODE,MEASURE,YYYYMMDD,QTY FROM GT_SSP0046_PLAN_FG"))); R.append((o,fg,e,b))
        ok=R[2][1]==R[3][1]; o2=sorted(map(str,R[2][0][0]))==sorted(map(str,R[3][0][0])); bad+=not(ok and o2)
        print(' ',div,sh,'적재',len(R[2][1]),len(R[3][1]),'같음' if ok else '다름','화면',len(R[2][0][0]),'같음' if R[2][0][0]==R[3][0][0] else '정렬 뒤 같음' if o2 else '다름',f'시간 {R[2][2]:.2f}->{R[3][2]:.2f}초 읽기 {R[2][3]}->{R[3][3]}',flush=True)
        if not ok: print([x for x in R[2][1] if x not in R[3][1]][:3],[x for x in R[3][1] if x not in R[2][1]][:3])
    c.rollback()
print('다름',bad)
