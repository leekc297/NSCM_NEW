# [E20261214] PKG_SSP0046, PKG_SSP0060 BODY 사내 ZIOUI1 적용(apply) / 원복(rollback). FRESH-GATE(DB 원문 == 직전 판) 통과 때만 컴파일
import sys,time,hashlib,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); r=k.fetchone(); assert r[0]=='ZIOUI1'; print(r,sys.argv[1])
md5=lambda s:hashlib.md5(s.encode()).hexdigest(); rd=lambda f:open(H/f,encoding='utf-8',newline='').read()
def body(n): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' ORDER BY LINE",n=n); return ''.join(r[0] for r in k.fetchall())
def one(s,**b): k.execute(s,**b); return k.fetchone()[0]
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); inv=one("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'")
for n in ('PKG_SSP0046','PKG_SSP0060'):
    f,t=rd(n+'.BODY.ASIS.sql'),rd(n+'.BODY.TOBE.sql')
    if sys.argv[1]=='rollback': f,t=t,f
    cur=body(n); print(n,'DB',md5(cur),'FROM',md5(f),'TO',md5(t))
    if cur==t: print('이미 적용됨'); continue
    if cur!=f: print('FRESH-GATE 실패, 중단'); sys.exit(2)
    s=time.time(); k.execute('CREATE OR REPLACE '+t); print('compile %.1fs'%(time.time()-s),one("SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'",n=n),'ERR',one("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n",n=n),'DB==TO',body(n)==t)
print('INVALID 전/후',inv,one("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"))
