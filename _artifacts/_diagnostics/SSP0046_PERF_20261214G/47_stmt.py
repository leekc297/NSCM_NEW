# 적재 문장 단독 대조 : 패키지 원문에서 SELECT 를 그대로 떼어 변수만 바인드로 바꿈
import sys,re,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def q(s,**b): k.execute(s,**b); return k.fetchall()
print('남은 세션',q("SELECT SID,STATUS,LAST_CALL_ET,SQL_ID,PROGRAM FROM V$SESSION WHERE PROGRAM LIKE 'python%' AND SID<>SYS_CONTEXT('USERENV','SID')"))
print('남은 시험 행',q("SELECT PLAN_ID,COUNT(*) FROM SCP_EGN_OTPT_SIPM_M GROUP BY PLAN_ID"))
def sel(f):
    t=open(f,encoding='utf-8',newline='').read().replace('\r\n','\n'); i=t.index('INSERT INTO GT_SSP0046_PLAN_FG'); i=t.index('SELECT',i); j=t.index(';',i); s=t[i:j]
    return re.sub(r'\bV_(DIVISION_ID|SCP_PLAN_START_YYYYMMDD|SCP_PLAN_TYPE|SCP_SEQ|BIZ_TYPE|FROM_YYYYMMDD|TO_YYYYMMDD)\b',r':V_\1',s)
TB=lambda x:x.replace('TABLE(V_SCP_PLAN_TAB)',"TABLE(SYS.ODCIVARCHAR2LIST(:P))")
S={'옛':sel('PKG_SSP0046.BODY.ASIS.sql'),'새':TB(sel('PKG_SSP0046.BODY.TOBE.sql'))}
# 옛 문장은 결과만 쓰므로 시험 쪽에서 해시 조인으로 고정(대조용)
S['옛']=re.sub(r'FROM \(SELECT B\.DIVISION_ID','FROM (SELECT /*+ NO_MERGE(A) NO_MERGE(B) USE_HASH(A B) */ B.DIVISION_ID',S['옛']); assert 'USE_HASH' in S['옛']
def g(): return q("SELECT VALUE FROM V$MYSTAT M,V$STATNAME N WHERE N.STATISTIC#=M.STATISTIC# AND N.NAME='session logical reads'")[0][0]
bad=0
def cmp(div,ps,ty,sq,tag):
    global bad
    for bz in('A','P'):
        for fr,to in(('20260101','20271231'),('20261214','20270207'),('20260817','20260831')):
            b=dict(V_DIVISION_ID=div,V_SCP_PLAN_START_YYYYMMDD=ps,V_SCP_PLAN_TYPE=ty,V_SCP_SEQ=sq,V_BIZ_TYPE=bz,V_FROM_YYYYMMDD=fr,V_TO_YYYYMMDD=to); r={}
            for n in('새','옛'):
                l=g(); t=time.time()
                try: r[n]=(sorted(map(str,q(S[n],**(dict(b,P=f'{div}-{ps}-{ty}-{sq:02d}') if n=='새' else b)))),time.time()-t,g()-l)
                except oracledb.Error as e: print(tag,bz,fr,n,'오류',str(e)[:80],f'{time.time()-t:.1f}초',flush=True); raise
            ok=r['옛'][0]==r['새'][0]; bad+=not ok
            print(tag,div,bz,fr,to,'행',len(r['옛'][0]),len(r['새'][0]),'같음' if ok else '다름',f"{r['옛'][1]:.2f}->{r['새'][1]:.2f}초 읽기 {r['옛'][2]}->{r['새'][2]}",flush=True)
            if not ok: print([x for x in r['옛'][0] if x not in r['새'][0]][:2],[x for x in r['새'][0] if x not in r['옛'][0]][:2])
print(q("SELECT OPERATION_GROUP,MIN(DEPARTURE_DATE),MAX(DEPARTURE_DATE),COUNT(*),COUNT(DISTINCT ORDER_ID) FROM SCP_EGN_OTPT_SIPM_M WHERE PLAN_ID='81-20260817-PR-01' GROUP BY OPERATION_GROUP"))
cmp('81','20260817','PR',1,'원장 그대로'); print('다름',bad)
