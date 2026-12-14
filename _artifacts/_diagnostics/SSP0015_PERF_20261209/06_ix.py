import sys; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
for t in ['SCM_ADM_USER_M','SCM_MST_SSO_DEPT_INFO','SCM_MST_SITE_ITEM']:
    k.execute("SELECT I.INDEX_NAME, I.UNIQUENESS, LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION) FROM ALL_INDEXES I JOIN ALL_IND_COLUMNS C ON C.INDEX_OWNER=I.OWNER AND C.INDEX_NAME=I.INDEX_NAME WHERE I.TABLE_OWNER='SCM_MGR' AND I.TABLE_NAME=:t GROUP BY I.INDEX_NAME, I.UNIQUENESS", t=t)
    print(t, k.fetchall())
    k.execute("SELECT NUM_ROWS, TO_CHAR(LAST_ANALYZED,'YYYY-MM-DD') FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t", t=t); print('  ', k.fetchone())
k.execute("SELECT COUNT(*), COUNT(DISTINCT USER_ID) FROM SCM_MGR.SCM_ADM_USER_M"); print('USER_M rows/distinct', k.fetchone())
k.execute("SELECT COUNT(*), COUNT(DISTINCT DEPT_ID) FROM SCM_MGR.SCM_MST_SSO_DEPT_INFO"); print('DEPT rows/distinct', k.fetchone())
k.execute("SELECT OBJECT_TYPE FROM ALL_OBJECTS WHERE OBJECT_NAME='T_STR_TAB' AND OWNER='SCM_MGR'"); print(k.fetchall())
