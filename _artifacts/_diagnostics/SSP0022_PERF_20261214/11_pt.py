import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'; k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if sys.argv[1]=='drop': k.execute('DROP PACKAGE SCM_MGR.PKG_SSP0022_PT'); print('시험 사본 삭제'); sys.exit()
for f in ('SPEC','BODY'): k.execute(open(H/f'PT.{f}.sql',encoding='utf-8',newline='').read())
k.execute("SELECT OBJECT_TYPE,STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0022_PT'"); print(k.fetchall())
k.execute("SELECT LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0022_PT'"); print('ERR',k.fetchall())
