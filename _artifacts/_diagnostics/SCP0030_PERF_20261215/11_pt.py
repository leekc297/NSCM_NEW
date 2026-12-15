"""시험 패키지 PKG_SCP0030_PT 컴파일(create) / 삭제(drop)"""
import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
if sys.argv[1]=='drop': k.execute('DROP PACKAGE SCM_MGR.PKG_SCP0030_PT'); print('dropped'); sys.exit()
for f in ('PT.SPEC.sql','PT.BODY.sql'): k.execute('CREATE OR REPLACE '+open(H/f,encoding='utf-8').read())
k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0030_PT'"); print(k.fetchall())
k.execute("SELECT LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030_PT'"); print(k.fetchall())
