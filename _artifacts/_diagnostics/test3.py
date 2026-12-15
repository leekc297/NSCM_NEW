# 10_PATCH 바꾸기 블록만 실행(원문은 바인드, 컴파일 없음)
import re,time,pathlib,oracledb,sys
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
S=sys.argv[1]; D=pathlib.Path(__file__).resolve().parent; H=D/f'{S}_PERF_20261214'; ROOT=D.parents[1]; rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=170000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.callproc('DBMS_OUTPUT.ENABLE',[None])
s=rd(ROOT/f'_artifacts/_deploy_packages/{S}_PERF_CLOUD_20261214/A_DB/10_PATCH.sql'); b=s[s.index('DECLARE\n  SRC   CLOB;'):]; b=re.sub(r"  FOR R IN \(SELECT TEXT FROM ALL_SOURCE.*?END LOOP;","  ORG := :SRC_IN;",b,count=1,flags=re.S); b=b[:b.index("  IF CHG = 0 THEN")]+"  :SRC_OUT := SRC; :N_CHG := CHG;\nEND;"
asis,tobe=rd(H/f'PKG_{S}.BODY.ASIS.sql'),rd(H/f'PKG_{S}.BODY.TOBE.sql'); nows=lambda t:''.join(t.split())
def run(nm,src,exp):
    o=k.var(oracledb.DB_TYPE_CLOB); v=k.var(int); t=time.time(); err=None
    try: k.execute(b,SRC_IN=src,SRC_OUT=o,N_CHG=v)
    except oracledb.DatabaseError as e: err=str(e).split('\n')[0]
    el=time.time()-t; lv=k.var(str); st=k.var(int); m=[]
    while True:
        k.callproc('DBMS_OUTPUT.GET_LINE',(lv,st))
        if st.getvalue(): break
        m.append(lv.getvalue())
    out=o.getvalue().read() if not err else None
    print(f"{S} {nm} {el:.1f}s",err or f"바꾼 곳 {v.getvalue()} 사내본과 같음={out==tobe} 띄어쓰기 빼면 같음={nows(out)==nows(tobe)}",'| 기대',exp,flush=True); [print('   ',x[:170]) for x in m if '[중지]' in x]
run('현재 원문 CRLF',asis.replace('\n','\r\n'),'전체'); run('이번 적용본',tobe,'0곳')
if S=='SSP0026': run('12-09 전 원문',rd(ROOT/'Doc/PERF_점검/UI/SSP0026/_work/body_before.sql'),'전체+1')
run('들여쓰기 바꾼 원문',re.sub(r'(?m)^(    +)(AND|FROM|, )',lambda m:'\t'+m[1]+m[2],asis),'띄어쓰기만 다름')
w={'SSP0022':"SSP_MST_SITE_ITEM_EE_V",'SSP0023':"SSP_MST_SITE_ITEM_EE_V",'SSP0026':'SCP_OPT_SHIPMENT_PLAN_PEGGING_V'}[S]; run('낱말 다른 원문',asis.replace(w,w+'X'),'ORA-20999')
