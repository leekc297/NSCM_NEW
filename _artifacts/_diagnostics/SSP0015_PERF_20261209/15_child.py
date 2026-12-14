import sys; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); k = oracledb.connect(user=u,password=p,dsn=d).cursor()
ids = sys.argv[1:]
k.execute("SELECT SQL_ID, CHILD_NUMBER, PLAN_HASH_VALUE, EXECUTIONS, ROUND(ELAPSED_TIME/1e6/GREATEST(EXECUTIONS,1),2) SEC_PER_EXEC, ROUND(BUFFER_GETS/GREATEST(EXECUTIONS,1)) GETS_PER_EXEC, PARSING_SCHEMA_NAME, MODULE, TO_CHAR(LAST_ACTIVE_TIME,'MM-DD HH24:MI:SS'), IS_BIND_SENSITIVE, IS_BIND_AWARE, IS_SHAREABLE FROM V$SQL WHERE SQL_ID IN (%s) ORDER BY SQL_ID, CHILD_NUMBER" % ','.join("'%s'" % i for i in ids))
for r in k.fetchall(): print(r)
