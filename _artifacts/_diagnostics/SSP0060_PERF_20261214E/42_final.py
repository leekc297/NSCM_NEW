import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE='PACKAGE BODY' ORDER BY LINE"); print('DB==TOBE',''.join(r[0] for r in k.fetchall())==open(H/'PKG_SSP0060.BODY.TOBE.sql',encoding='utf-8',newline='').read())
k.execute("SELECT OBJ_NAME,SAVED_AT FROM SCM_MGR.ZB_SSP0060_PERF_20261214_V3"); print(k.fetchall()); k.execute("DROP TABLE SCM_MGR.ZB_SSP0060_PERF_20261214_V3")
k.execute("SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND (OBJECT_NAME='PKG_SSP0060_PT' OR OBJECT_NAME LIKE 'ZB_SSP0060%20261214%')"); print('남은 시험 객체',k.fetchall())
k.execute("SELECT STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'),(SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060'),(SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060' AND OBJECT_TYPE='PACKAGE BODY'"); print(k.fetchone())
