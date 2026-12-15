"""python -u 05_measure.py LABEL "COND,..|ALL" [REPEAT]   환경변수 PKG = 시험 패키지 이름. 회차 끝 rollback. 사내 ZIOUI1"""
import sys,time,hashlib,os,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent/'out'; PK=os.environ.get('PKG','PKG_SSP0022')
U='minyonglee1'
def psi(div,co,ps,fr,to,pl='ALL',ct='ALL',model='',item='',nick='',sh='Shipment Request(Electrode)',nc=2): return ('P_SSP0022_GET_SHIPMENT_PSI',[div,co,pl,ct,ps,fr,to,model,item,nick,U,'SSP0022',sh,'Y','Y','N','N','N','N'])
def det(div,co,ps,fr,to): return ('P_SSP0022_GET_REQUEST_DETAIL',[div,co,ps,fr,to,'ALL','ALL','','','','',U,'','SSP0022','Shipment Request Detail','Y','Y','N','N','N','N'])
def stk(div,co,ps,pl='ALL'): return ('P_SSP0022_GET_STOCK_DETAIL',[div,co,ps,'','',pl,'ALL','','','','',U,'SSP0022','','','','','','',''])
A=('20261121','20261109','20270115'); B=('20261010','20260928','20261204'); N=('20261214','20261130','20270207')
C={}
for t,x in(('A',A),('B',B),('N',N)):
    for d in('40','81','82'): C[f'P{d}{t}']=psi(d,'HQ00',*x)
C.update({'P81WA':psi('81','WA00',*A),'P82MI':psi('82','MI00',*A),'P81NB':psi('81','NB00',*A),'P81OLD':psi('81','HQ00',*A,sh='Shipment Request(Electrode) Old'),'P40L':psi('40','HQ00','20261121','20261109','20270601'),'D40':det('40','HQ00','20261121','20261121','20270115'),'D81':det('81','HQ00','20261121','20261121','20270115'),'S40':stk('40','HQ00','20261010'),'S81':stk('81','HQ00','20261121')})
if __name__=='__main__':
    label,conds=sys.argv[1:3]; rep=int(sys.argv[3]) if len(sys.argv)>3 else 2; L=list(C) if conds=='ALL' else conds.split(',')
    u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    if os.environ.get('CLOUD'): [k.execute('ALTER SESSION SET '+z) for z in ('optimizer_dynamic_sampling=0','optimizer_adaptive_plans=FALSE')]
    k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); db=k.fetchone(); assert db[0]=='ZIOUI1'; print(label,db,flush=True)
    k.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'",n=PK); oid=k.fetchone()[0]
    def snap(): k.execute("SELECT PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE,SUM(ELAPSED_TIME),SUM(EXECUTIONS),SUM(ROWS_PROCESSED),SUM(BUFFER_GETS),SUM(DISK_READS) FROM V$SQL WHERE PROGRAM_ID=:o GROUP BY PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE",o=oid); return {r[:3]:r[3:] for r in k.fetchall()}
    for x in L:
        pr,args=C[x]
        for i in range(1,rep+1):
            s0=snap(); rc=[k.var(oracledb.CURSOR) for _ in range(2)]; t0=time.time()
            try: k.callproc(PK+'.'+pr,[a or None for a in args]+rc)
            except Exception as e: print(label,x,i,'오류',f'{time.time()-t0:.1f}s',str(e)[:150],flush=True); c.rollback(); break
            t1=time.time(); hs=[]
            for n,r in enumerate(rc,1):
                r=r.getvalue(); r.arraysize=1000; cols=[y[0] for y in r.description]; rows=r.fetchall(); t='\n'.join(['\t'.join(cols)]+['\t'.join('' if v is None else str(v) for v in w) for w in rows]); (H/f'{label}_{x}_RC{n}.tsv').write_text(t,encoding='utf-8'); hs.append(f'{len(rows)}/{hashlib.md5(t.encode()).hexdigest()[:8]}')
                if n==2: hs.append(str(rows)[:120])
            t2=time.time(); c.rollback(); print(f'{label} {x} #{i} CALL {t1-t0:.2f} FETCH {t2-t1:.2f} TOTAL {t2-t0:.2f} '+' '.join(hs),flush=True); D=[]
            for q,v in snap().items():
                b=s0.get(q,(0,)*5); e=((v[0] or 0)-(b[0] or 0))/1e6
                if e>=0.04: D.append((e,q,[(v[j] or 0)-(b[j] or 0) for j in range(1,5)]))
            for e,q,w in sorted(D,reverse=True)[:6]: print(f'   {e:7.2f}s L{q[0]} {q[1]} phv={q[2]} ex={w[0]} rows={w[1]} gets={w[2]} disk={w[3]}',flush=True)
