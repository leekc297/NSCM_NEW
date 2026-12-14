import sys, difflib, pathlib; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
k.execute("SELECT OBJECT_TYPE, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015'"); print(k.fetchall())
k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015' AND TYPE='PACKAGE BODY' ORDER BY LINE"); cur=''.join(r[0] for r in k.fetchall())
a = open(H/'PKG_SSP0015.BODY.ASIS.sql', encoding='utf-8', newline='').read()
print(len(cur), len(a), cur.count('\r'), a.count('\r'))
for l in list(difflib.unified_diff(a.split('\n'), cur.split('\n'), lineterm='', n=0))[:20]: print(repr(l)[:160])
