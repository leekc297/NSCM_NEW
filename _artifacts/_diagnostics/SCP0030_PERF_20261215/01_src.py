"""사내 ZIOUI1 에서 PKG_SCP0030 원문, 인자, 최근 화면 호출 로그를 받음"""
import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'),TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); print(k.fetchone())
k.execute("SELECT OBJECT_TYPE,STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0030'"); print(k.fetchall())
for t,f in(('PACKAGE','SPEC'),('PACKAGE BODY','BODY')):
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030' AND TYPE=:t ORDER BY LINE",t=t)
    s=''.join(r[0] for r in k.fetchall()); (H/f'PKG_SCP0030.{f}.ASIS.sql').write_text(s,encoding='utf-8',newline=''); print(f,s.count('\n'))
k.execute("SELECT OBJECT_NAME,POSITION,ARGUMENT_NAME,DATA_TYPE,IN_OUT FROM ALL_ARGUMENTS WHERE OWNER='SCM_MGR' AND PACKAGE_NAME='PKG_SCP0030' ORDER BY OBJECT_NAME,SUBPROGRAM_ID,POSITION")
for r in k.fetchall(): print(r)
