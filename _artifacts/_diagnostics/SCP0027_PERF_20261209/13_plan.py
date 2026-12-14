import sys; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
sid = sys.argv[1]
k.execute("""SELECT CHILD_NUMBER, PLAN_HASH_VALUE, EXECUTIONS, ROUND(ELAPSED_TIME/1e6,2), BUFFER_GETS, ROWS_PROCESSED, TO_CHAR(LAST_ACTIVE_TIME,'HH24:MI:SS'), IS_BIND_SENSITIVE, IS_BIND_AWARE, OPTIMIZER_ENV_HASH_VALUE
  FROM V$SQL WHERE SQL_ID=:s ORDER BY CHILD_NUMBER""", s=sid)
for r in k.fetchall(): print('CHILD', r)
k.execute("SELECT CHILD_NUMBER, REASON FROM V$SQL_SHARED_CURSOR WHERE SQL_ID=:s", s=sid)
for r in k.fetchall():
    t = r[1].read() if r[1] else ''
    import re; print('WHY', r[0], re.findall(r'<reason>(.*?)</reason>', t)[:3])
for ch in sys.argv[2:]:
    k.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:s, :c, 'ALLSTATS LAST +PEEKED_BINDS'))", s=sid, c=int(ch))
    print('\n'.join(r[0] for r in k.fetchall()))
