import sys,oracledb,time,pathlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=280000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def q(s,**b): k.execute(s,**b); return k.fetchall()
for n in('ZZ_SSRF_O','ZZ_SSRF_N'):
    k.execute('CREATE OR REPLACE '+open(H/(n+'.sql'),encoding='utf-8',newline='').read()); print(n,q("SELECT LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n",n=n))
cols=[r[0] for r in q("SELECT COLUMN_NAME FROM ALL_TAB_COLS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCP_EGN_OTPT_SIPM_M' AND VIRTUAL_COLUMN='NO' AND HIDDEN_COLUMN='NO' ORDER BY COLUMN_ID")]
def cnt(): return [q("SELECT COUNT(*),NVL(SUM(ORA_HASH(DIVISION_ID||PROJECT_CODE||ITEM_ID||YYYYMMDD||QTY)),0) FROM DM_PLN_SHIPMENT_REQ")[0],q("SELECT COUNT(*) FROM SCP_EGN_OTPT_SIPM_M")[0][0]]
b0=cnt(); bad=0
R=q("SELECT COLUMN_NAME FROM ALL_TAB_COLS WHERE OWNER='SCM_MGR' AND TABLE_NAME='DM_PLN_SHIPMENT_REQ' AND VIRTUAL_COLUMN='NO' AND HIDDEN_COLUMN='NO' AND COLUMN_NAME NOT IN('CREATION_DATE','LAST_UPDATE_DATE') ORDER BY COLUMN_ID"); RC=','.join(r[0] for r in R)
GC="DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,BIZ_TYPE,PROJECT_CODE,FCST_TYPE,ITEM_ID,TO_SITE,INCOTERMS,FROM_SITE,BOD_ID,TRANSPORT_MODE,MEASURE,YYYYMMDD,QTY"
try:
  for div in sys.argv[1].split(','):
    v=q("SELECT PLAN_START_YYYYMMDD,PLAN_TYPE,PLAN_SEQ,PLAN_ID FROM (SELECT * FROM SCP_PLAN_VERSION_V WHERE DIVISION_ID=:d AND PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN' ORDER BY PLAN_START_YYYYMMDD DESC,PLAN_SEQ DESC) WHERE ROWNUM=1",d=div)
    ps,ty,sq,pid=v[0]; sp=f'{div}-{ps}-{ty}-{int(sq):02d}'
    out=[]
    for n in('ZZ_SSRF_N','ZZ_SSRF_O'):
        src='81-20260817-PR-01'
        m={'PLAN_ID':f"'{sp}'",'PLAN_START_YYYYMMDD':f"'{ps}'",'DIVISION_ID':f"'{div}'",'DEPARTURE_DATE':"TO_CHAR(TO_DATE(DEPARTURE_DATE,'YYYYMMDD')+119,'YYYYMMDD')"}
        if div.startswith('82') or div=='82': m['BOD_ID']="BOD_ID"
        def ins(mm,w=''): k.execute(f"INSERT INTO SCP_EGN_OTPT_SIPM_M ({','.join(cols)}) SELECT {','.join(mm.get(x,x) for x in cols)} FROM SCP_EGN_OTPT_SIPM_M WHERE PLAN_ID='{src}' {w}"); return k.rowcount
        a=ins(m); ins({**m,'PLAN_ID':f"'{div}-{ps}-{ty}-S1'"},'AND ROWNUM<=50'); ins({**m,'PLAN_ID':f"'{div}-{ps}-{ty}-{int(sq)+7:02d}'"},'AND ROWNUM<=50'); ins({**m,'PLAN_ID':f"'{div}-{ps}-{ty}-{int(sq)}'"},'AND MOD(ORA_HASH(ORDER_ID),50)=0')
        W=" WHERE PLAN_ID='"+sp+"' AND MOD(ORA_HASH(ORDER_ID),{})={}"
        # 품목, BOD 를 해당 사업부 값으로 바꿔 뒤 단계(요청 등록)까지 행이 가게 함
        bod=q("SELECT BOD_ID,FROM_SITE,TO_SITE,INCOTERMS,TRANSPORT_MODE FROM (SELECT B.* FROM SCP_MST_BOD_N_V B,SCM_MST_SITE T WHERE B.DIVISION_ID=:d AND T.DIVISION_ID=B.DIVISION_ID AND T.SCM_SITE_ID=B.TO_SITE AND T.SITE_TYPE='SALES' AND T.ATTRIBUTE2='Y' ORDER BY B.BOD_ID) WHERE ROWNUM<=10",d=div)
        for i,bo in enumerate(bod): k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET BOD_ID=:a,FROM_SITE_ID=:b,TO_SITE_ID=:c,INCOTERMS=:d,TRANSPORT_MODE=:e"+W.format(23,i),a=bo[0],b=bo[1],c=bo[2],d=bo[3],e=bo[4])
        pl=q("SELECT MIN(SCM_SITE_ID) FROM SCM_MST_SITE WHERE SITE_TYPE='PLANT'")[0][0]
        for s in("ATTRIBUTE1='SHIP_REQ'"+W.format(7,0),"TO_SITE_ID='"+pl+"'"+W.format(11,1),"DEMAND_ID=NULL"+W.format(13,2),"FCST_TYPE=NULL,PROJECT_CODE=NULL"+W.format(17,3),"TO_SITE_ID='NOSITE_X'"+W.format(19,4),"OPERATION_GROUP=NULL"+W.format(29,5),"TO_SITE_ID=NULL,BOD_ID=NULL"+W.format(31,6),"OPERATION_GROUP='A'"+W.format(5,2),"QTY=NULL"+W.format(37,7)):
            try: k.execute("UPDATE SCP_EGN_OTPT_SIPM_M SET "+s)
            except oracledb.DatabaseError as e: print('   경계 건너뜀',s[:40],str(e)[:70])
        k.execute("UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT2='-' WHERE LOOKUP_TYPE='DM_ETC_SETTING' AND SEGMENT1='PLAN_START_YYYYMMDD_'||:d",d=div)
        k.execute('ALTER SESSION SET "_push_join_predicate"='+('FALSE' if n=='ZZ_SSRF_O' else 'TRUE')); t=time.time(); o=k.var(int)
        try: k.callproc(n,[div,pid,o]); er=''
        except oracledb.DatabaseError as e: er=str(e)[:300]
        t=time.time()-t
        if er: print(div,n,'오류',f'{t:.1f}초',er)
        g=[] if er else sorted(map(str,q("SELECT "+GC+" FROM GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG"))); r=[] if er else sorted(map(str,q("SELECT "+RC+" FROM DM_PLN_SHIPMENT_REQ WHERE DIVISION_ID=:d",d=div)))
        ni=0 if er else q("SELECT COUNT(*) FROM DM_PLN_SHIPMENT_REQ WHERE DIVISION_ID=:d AND CREATION_DATE>SYSDATE-1/24",d=div)[0][0]
        out.append((g,r,t,er)); print(div,sp,n,f'원장 {a}행, 적재 {len(g)}행, 출하요청 {len(r)}행(새 {ni}), {t:.2f}초',flush=True)
        if k.connection.is_healthy(): c.rollback()
    if len(out)==2 and not any(x[3] for x in out):
        ok=out[0][0]==out[1][0] and out[0][1]==out[1][1]; bad+=not ok; print('  ',div,'적재','같음' if out[0][0]==out[1][0] else '다름','출하요청','같음' if out[0][1]==out[1][1] else '다름')
        if not ok: print([x for x in out[0][0] if x not in out[1][0]][:3],[x for x in out[1][0] if x not in out[0][0]][:3])
    else: bad+=1
  for r in q("SELECT O.OBJECT_NAME,S.PROGRAM_LINE#,S.SQL_ID,S.PLAN_HASH_VALUE,S.EXECUTIONS,ROUND(S.ELAPSED_TIME/1E6,2),S.BUFFER_GETS,S.ROWS_PROCESSED FROM V$SQL S,DBA_OBJECTS O WHERE O.OBJECT_ID=S.PROGRAM_ID AND O.OBJECT_NAME LIKE 'ZZ_SSRF%' AND S.ELAPSED_TIME>50000 ORDER BY 1,6 DESC"): print('  ',r)
  print('SQL_ID fcwu6xza8mtxu',q("SELECT DISTINCT O.OBJECT_NAME,S.PROGRAM_LINE#,SUBSTR(S.SQL_TEXT,1,60) FROM V$SQL S,DBA_OBJECTS O WHERE O.OBJECT_ID=S.PROGRAM_ID AND S.SQL_ID='fcwu6xza8mtxu'"))
finally:
  try: c.rollback()
  except Exception as e: print(e)
print('결과 다름',bad,'원본 유지',b0==cnt(),b0)
