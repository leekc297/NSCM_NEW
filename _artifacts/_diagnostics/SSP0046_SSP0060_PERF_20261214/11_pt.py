# 시험 사본 패키지 컴파일(create) / 삭제(drop). FRESH-GATE: ALL_SOURCE 원문 == ASIS 일 때만 만듦
import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'; k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
rd=lambda f:open(H/f,encoding='utf-8',newline='').read()
for n in ('PKG_SSP0046','PKG_SSP0060'):
    if sys.argv[1]=='drop': k.execute('DROP PACKAGE SCM_MGR.'+n+'_PT'); print('drop',n+'_PT'); continue
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' ORDER BY LINE",n=n); assert ''.join(r[0] for r in k.fetchall())==rd(n+'.BODY.ASIS.sql'),'FRESH-GATE 실패 '+n
    for f in ('SPEC','BODY'): k.execute(rd(f'{n}_PT.{f}.sql'))
    k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n",n=n+'_PT'); print(n,k.fetchall())
    k.execute("SELECT TYPE,LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n",n=n+'_PT'); print('ERR',k.fetchall())
