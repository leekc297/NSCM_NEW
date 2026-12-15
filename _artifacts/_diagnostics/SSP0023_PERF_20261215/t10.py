# 새 10_PATCH 치환 블록을 클라우드 원문(덤프 1~5000줄 + 사내 4807줄 뒤)으로 실행, 결과를 시험 사본 PKG_SSP0023_PT 로 컴파일 뒤 삭제
import re,time,pathlib,oracledb,sys
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
D=pathlib.Path(__file__).resolve().parent; H=D.parent/'SSP0023_PERF_20261214'; rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=170000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.callproc('DBMS_OUTPUT.ENABLE',[None])
s=rd(D/'new10.sql'); b=s[s.index('DECLARE\n  SRC   CLOB;'):]; b=re.sub(r"  FOR R IN \(SELECT TEXT FROM ALL_SOURCE.*?END LOOP;","  ORG := :SRC_IN;",b,count=1,flags=re.S); b=b[:b.index("  IF CHG = 0 THEN")]+"  :SRC_OUT := SRC; :N_CHG := CHG;\nEND;"
asis,tobe=rd(H/'PKG_SSP0023.BODY.ASIS.sql'),rd(H/'PKG_SSP0023.BODY.TOBE.sql')
cl=rd(D/'cloud_1_5000.sql').rstrip('\n')+'\n'+'\n'.join(asis.split('\n')[4998:])
def run(nm,src):
    o=k.var(oracledb.DB_TYPE_CLOB); v=k.var(int); t=time.time(); err=None
    try: k.execute(b,SRC_IN=src,SRC_OUT=o,N_CHG=v)
    except oracledb.DatabaseError as e: err=str(e).split('\n')[0]
    lv=k.var(str); st=k.var(int); m=[]
    while True:
        k.callproc('DBMS_OUTPUT.GET_LINE',(lv,st))
        if st.getvalue(): break
        m.append(lv.getvalue())
    print(nm,f'{time.time()-t:.1f}s',err or f'바꾼 곳 {v.getvalue()}'); [print('   ',x[:160]) for x in m if '[중지]' in x or '[건너뜀]' in x]
    return None if err else o.getvalue().read()
out=run('클라우드 원문 CR 없음',cl)
run('클라우드 원문 CRLF',cl.replace('\n','\r\n'))
run('사내 ASIS',asis); run('사내 적용본',tobe)
out2=run('클라우드 적용본 다시',out)
strip=lambda t:''.join(re.sub(r'--[^\n]*','',re.sub(r'/\*(?!\+).*?\*/','',t,flags=re.S)).split())
print('주석, 띄어쓰기 빼고 사내 적용본과 같음',strip(out)==strip(tobe))
print('클라우드 줄 수 증가',out.count('\n')-cl.count('\n'),'글자 증가',len(out)-len(cl))
open(D/'cloud_tobe_approx.sql','w',encoding='utf-8',newline='\n').write(out)
spec=rd(H/'PT.SPEC.sql'); body='CREATE OR REPLACE '+re.sub(r'\bPKG_SSP0023\b','PKG_SSP0023_PT',out,count=0)
k.execute(spec); 
try: k.execute(body)
except oracledb.DatabaseError as e: print('컴파일',str(e)[:80])
k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0023_PT'"); print(k.fetchall())
k.execute("SELECT LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0023_PT'"); print('ERR',k.fetchall()[:5])
k.execute('DROP PACKAGE SCM_MGR.PKG_SSP0023_PT'); k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0023_PT'"); print('시험 사본 남은 것',k.fetchone()[0])
