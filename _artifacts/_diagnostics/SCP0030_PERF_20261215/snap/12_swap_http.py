"""PKG_SCP0030 BOD ITEM 조회만 결과 표 읽기로 잠깐 바꿔 화면 경로(HTTP) 측정 후 원래 원문으로 되돌림. 사내 ZIOUI1"""
import sys,re,time,hashlib,subprocess,pathlib,oracledb,os
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; R=H.parent
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def src():
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030' AND TYPE='PACKAGE BODY' ORDER BY LINE"); return ''.join(r[0] for r in k)
def st():
    k.execute("SELECT STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0030' AND OBJECT_TYPE='PACKAGE BODY'"); return k.fetchone()
cur=src(); md=hashlib.md5(cur.encode()).hexdigest(); print('현재 원문',len(cur),md,st())
tobe=(R/'PKG_SCP0030.BODY.TOBE.sql').read_text(encoding='utf-8')
assert md==hashlib.md5(tobe.encode()).hexdigest() or md==hashlib.md5(tobe.rstrip('\n').encode()).hexdigest() or cur.strip()==tobe.strip(), 'FRESH 불일치'
sn=(H/'PKG_SCP0030_SN.BODY.sql').read_text(encoding='utf-8')
newq=sn[sn.index('        OPEN O_RC1 FOR'):sn.index('    END P_SCP0030_GET_BOD_ITEM;')]
s=cur.index('PROCEDURE P_SCP0030_GET_BOD_ITEM'); a=cur.index('        OPEN O_RC1 FOR',s); b=cur.index('    END P_SCP0030_GET_BOD_ITEM;',a)
sw=cur[:a]+newq+cur[b:]
def ddl(t): k.execute('CREATE OR REPLACE '+re.sub(r'^\s*PACKAGE BODY\s+PKG_SCP0030','PACKAGE BODY SCM_MGR.PKG_SCP0030',t,count=1))
try:
    ddl(sw); print('바꿈',st()); k.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030'"); print('ERR',k.fetchone()[0])
    for ep in ('call-proc','call-proc','call-proc-stream'):
        r=subprocess.run([sys.executable,'-u',str(R/'07_http.py'),'3'],env=dict(os.environ,EP=ep),capture_output=True,text=True,timeout=200); print(ep,r.stdout.strip().replace('\n',' | '),r.stderr[-300:],flush=True)
finally:
    ddl(cur); back=src(); print('되돌림',st(),'원문 같음',back==cur)
    k.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030'"); print('ERR',k.fetchone()[0])
