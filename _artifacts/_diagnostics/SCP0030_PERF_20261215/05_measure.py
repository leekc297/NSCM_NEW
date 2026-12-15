"""python -u 05_measure.py LABEL "COND,..|ALL" [REPEAT]  환경변수 PKG = 시험 패키지. 사내 ZIOUI1. 결과 out/LABEL_COND_RCn.tsv"""
import sys,time,hashlib,os,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent/'out'; PK=os.environ.get('PKG','PKG_SCP0030'); U='minyonglee1'
DV='81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG'
def it(div=DV,fr='ALL',to='ALL',inco='ALL',tm='ALL',item='',nick='',valid='ALL'): return ('P_SCP0030_GET_BOD_ITEM',[div,fr,to,inco,tm,item,nick,valid,U,'SCP0030'])
def ex(div=DV,item='',nick='',valid='ALL',pg='ALL'): return ('P_SCP0030_GET_BOD_EXCLUDED_ITEM',[div,'ALL','ALL','ALL','ALL',item,nick,valid,pg,U,'SCP0030'])
C={'I1':it(),'I2':it(item='AMCOME'),'I3':it(nick='E78'),'I4':it(div='81'),'I5':it(valid='Y'),'I6':it(div='40',item='ACEN'),
   'E1':ex(),'E2':ex(item='AMCOME'),'P1':('P_SCP0030_GET_BOD_POPUP',['81','AMCOME782-A1-0K0'])}
if __name__=='__main__':
    label,conds=sys.argv[1:3]; rep=int(sys.argv[3]) if len(sys.argv)>3 else 2; L=list(C) if conds=='ALL' else conds.split(',')
    u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=280000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    if os.environ.get("CLOUD"): [k.execute("ALTER SESSION SET "+z) for z in ("optimizer_dynamic_sampling=0","optimizer_adaptive_plans=FALSE")]
    k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); db=k.fetchone(); assert db[0]=='ZIOUI1'; print(label,db,flush=True)
    k.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME IN (:n,'PKG_SCM0002') AND OBJECT_TYPE='PACKAGE BODY'",n=PK); oids=[r[0] for r in k.fetchall()]
    def snap(): k.execute(f"SELECT PROGRAM_ID,PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE,SUM(ELAPSED_TIME),SUM(EXECUTIONS),SUM(ROWS_PROCESSED),SUM(BUFFER_GETS),SUM(DISK_READS) FROM V$SQL WHERE PROGRAM_ID IN ({','.join(map(str,oids))}) GROUP BY PROGRAM_ID,PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE"); return {r[:4]:r[4:] for r in k.fetchall()}
    for x in L:
        pr,args=C[x]
        for i in range(1,rep+1):
            s0=snap(); rc=[k.var(oracledb.CURSOR) for _ in range(2)]; t0=time.time()
            try: k.callproc(PK+'.'+pr,[a or None for a in args]+rc)
            except Exception as e: print(label,x,i,'오류',f'{time.time()-t0:.1f}s',str(e)[:200],flush=True); c.rollback(); break
            t1=time.time(); hs=[]
            r=rc[0].getvalue(); r.arraysize=1000; cols=[y[0] for y in r.description]; rows=r.fetchall(); t='\n'.join(['\t'.join(cols)]+['\t'.join('' if v is None else str(v) for v in w) for w in rows]); (H/f'{label}_{x}_RC1.tsv').write_text(t,encoding='utf-8'); hs.append(f'{len(rows)}/{hashlib.md5(t.encode()).hexdigest()[:8]}')
            t2=time.time(); c.rollback(); print(f'{label} {x} #{i} CALL {t1-t0:.2f} FETCH {t2-t1:.2f} TOTAL {t2-t0:.2f} '+' '.join(hs),flush=True); D=[]
            for q,v in snap().items():
                b=s0.get(q,(0,)*5); e=((v[0] or 0)-(b[0] or 0))/1e6
                if e>=0.04: D.append((e,q,[(v[j] or 0)-(b[j] or 0) for j in range(1,5)]))
            for e,q,w in sorted(D,reverse=True)[:6]: print(f'   {e:7.2f}s P{q[0]} L{q[1]} {q[2]} phv={q[3]} ex={w[0]} rows={w[1]} gets={w[2]} disk={w[3]}',flush=True)
