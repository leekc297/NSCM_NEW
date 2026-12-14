import sys, pathlib; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for f in sys.argv[1:] or ['PT_SPEC.sql','PT_BODY.sql']: k.execute((H/f).read_text(encoding='utf-8'))
k.execute("SELECT OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0027_PT'"); print(k.fetchall())
k.execute("SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0027_PT'"); print('ERR', k.fetchall())
