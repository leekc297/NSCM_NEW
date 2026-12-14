# -*- coding: utf-8 -*-
"""python -u 05_measure.py LABEL "COND,COND|ALL46|ALL60|ALLD" [REPEAT]   환경변수 PKG46/PKG60 = 시험 패키지 이름. 회차 끝 rollback. 사내 ZIOUI1"""
import sys,time,hashlib,os,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent/'out'; H.mkdir(exist_ok=True)
P46=os.environ.get('PKG46','PKG_SSP0046'); P60=os.environ.get('PKG60','PKG_SSP0060')
def s46(sheet,div,fr,to,site='ALL',team='ALL',usr='minyonglee1'): return (P46,'P_SSP0046_GET_SHIPMENT_REQUEST',[sheet,div,team,'ALL',site,'ALL','','',fr,to,usr],2)
def s60(div,co,fr,to,usr='minyonglee1'): return (P60,'P_SSP0060_GET_SHIPMENT_PLAN',[div,co,'',fr,fr,to,'','',usr,'SSP0060','Shipment Plan','Y'],2)
def s60d(div,co,fsite,ps,fr,to,item='',lvl='',tsite='',tm='',inc='',ft='',dbl='N',usr='minyonglee1'):
    v=dict(P_DIVISION_ID=div,P_COMPANY_ID=co,P_FROM_SITE=fsite,P_PLAN_START_YYYYMMDD=ps,P_FROM_YYYYMMDD=fr,P_TO_YYYYMMDD=to,P_ITEM_ID=item,P_PRODUCT_LEVEL1=lvl,P_TO_SITE=tsite,P_TRANSPORT_MODE=tm,P_INCOTERMS=inc,P_FCST_TYPE=ft,P_REQUESTOR='',P_PROGRAM_ID='SSP0060',P_SHEET_NAME='Shipment Plan Detail',P_REAL_FLAG='Y',P_DBL_FLAG=dbl,P_LANGUAGE='KO',DEBUG_MODE='F'); return (P60,'P_SSP0060_GET_SHIPMENT_PLAN_DETAIL',v,1)
C={ 'DTWA1009':s60d('81','WA00','','20261009','20261009','20261023'),'DTWA1203':s60d('81','WA00','','20261203','20261203','20261217'),'DTDBL':s60d('81','WA00','WA00-A','20261203','20261204','20261204','ACEH1085I-A1-100','E85A','HKMC_WA_CZ_NVS','TRK','DAP','MPS','Y'),'DTGM82':s60d('82','GM00','','20261009','20261009','20261024','ECE1592F1-01-H01'),'DTMI82':s60d('82','MI00','','20261201','20261201','20261231'),
 'PK81SITE':s46('Pack Biz','81','20261202','20270126','ICPT(OTS)_PL_WAW',usr='bindy122678'),
 'CE81TEAM':s46('Cell Biz','81','20261202','20270126',team='70021414',usr='brightboy'),
 'PK81':s46('Pack Biz','81','20261214','20270207'),'PK82':s46('Pack Biz','82','20261214','20270207'),
 'CE81':s46('Cell Biz','81','20261214','20270207'),'CE82':s46('Cell Biz','82','20261214','20270207'),'CE40':s46('Cell Biz','40','20261214','20270207'),
 'PKHM':s46('Pack Biz','81_HM','20261214','20270207'),'PK81_1203':s46('Pack Biz','81','20261203','20270127'),'PK82_1203':s46('Pack Biz','82','20261203','20270127'),
 'PK81W':s46('Pack Biz','81','20261209','20271208'),'PK82W':s46('Pack Biz','82','20261209','20271208'),
 'WA1203':s60('81','WA00','20261203','20261217'),'WA1120':s60('81','WA00','20261120','20261204'),'WA1009':s60('81','WA00','20261009','20261023'),'MI82':s60('82','MI00','20261201','20261231'),
 'GM82':s60('82','GM00','20261009','20261023'),'HQ40':s60('40','','20261201','20261231'),'WA1214':s60('81','WA00','20261214','20261228')}
G={'ALLD':[k for k in C if k.startswith('DT')],'ALL46':[k for k,v in C.items() if v[0]==P46 and not k.endswith('W')],'ALL60':[k for k,v in C.items() if v[0]==P60 and not k.startswith('DT')]}
if __name__=='__main__':
    label,conds=sys.argv[1:3]; rep=int(sys.argv[3]) if len(sys.argv)>3 else 2
    L=[]; [L.extend(G.get(x,[x])) for x in conds.split(',')]
    u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=600000; cur=c.cursor()
    cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
    [cur.execute('ALTER SESSION SET '+x) for x in os.environ.get('SESS','').split(';') if x]
    cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); db=cur.fetchone(); assert db[0]=='ZIOUI1'; print(label,db,flush=True)
    for k in L:
        pk,pr,args,nrc=C[k]
        cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'",n=pk); oid=cur.fetchone()[0]
        def snap():
            cur.execute("SELECT PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE,SUM(ELAPSED_TIME),SUM(EXECUTIONS),SUM(ROWS_PROCESSED),SUM(BUFFER_GETS),SUM(DISK_READS) FROM V$SQL WHERE PROGRAM_ID=:o GROUP BY PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE",o=oid); return {r[:3]:r[3:] for r in cur.fetchall()}
        for i in range(1,rep+1):
            s0=snap(); rc=[cur.var(oracledb.CURSOR) for _ in range(nrc)]; t0=time.time()
            try: cur.callproc(pk+'.'+pr,keyword_parameters=dict({a:(b or None) for a,b in args.items()},O_RC1=rc[0])) if isinstance(args,dict) else cur.callproc(pk+'.'+pr,[None if a=='' else a for a in args]+rc)
            except Exception as e: print(f'{label} {k} #{i} 오류 {time.time()-t0:.1f}s {e}',flush=True); break
            t1=time.time(); hs=[]
            for n,r in enumerate(rc,1):
                r=r.getvalue(); r.arraysize=1000; cols=[x[0] for x in r.description]; rows=r.fetchall()
                x='\n'.join(['\t'.join(cols)]+['\t'.join('' if v is None else str(v) for v in w) for w in rows]); (H/f'{label}_{k}_RC{n}.tsv').write_text(x,encoding='utf-8'); hs.append(f'RC{n}={len(rows)}/{hashlib.md5(x.encode()).hexdigest()[:10]}')
            t2=time.time(); c.rollback()
            print(f'{label} {k} #{i} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s TOTAL {t2-t0:.2f}s '+' '.join(hs),flush=True)
            s1=snap(); D=[]
            for q,v in s1.items():
                b=s0.get(q,(0,)*5); e=((v[0] or 0)-(b[0] or 0))/1e6
                if e>=0.05: D.append((e,q,[(v[j] or 0)-(b[j] or 0) for j in range(1,5)]))
            for e,q,w in sorted(D,reverse=True)[:6]: print(f'   {e:7.2f}s L{q[0]} {q[1]} phv={q[2]} ex={w[0]} rows={w[1]} gets={w[2]} disk={w[3]}',flush=True)
