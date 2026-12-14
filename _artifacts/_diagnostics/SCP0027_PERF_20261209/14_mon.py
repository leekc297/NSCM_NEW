import sys; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
s = sys.argv[1]
k.execute("SELECT SQL_EXEC_ID, TO_CHAR(SQL_EXEC_START,'HH24:MI:SS'), SQL_PLAN_HASH_VALUE, ROUND(ELAPSED_TIME/1e6,2), BUFFER_GETS FROM V$SQL_MONITOR WHERE SQL_ID=:s ORDER BY SQL_EXEC_START DESC FETCH FIRST 5 ROWS ONLY", s=s)
ex = k.fetchall(); print(ex)
if ex:
    k.execute("""SELECT PLAN_LINE_ID, PLAN_OPERATION||' '||PLAN_OPTIONS, PLAN_OBJECT_NAME, STARTS, OUTPUT_ROWS, PLAN_CARDINALITY
      FROM V$SQL_PLAN_MONITOR WHERE SQL_ID=:s AND SQL_EXEC_ID=:e AND SQL_EXEC_START=(SELECT MAX(SQL_EXEC_START) FROM V$SQL_MONITOR WHERE SQL_ID=:s AND SQL_EXEC_ID=:e)
      ORDER BY PLAN_LINE_ID""", s=s, e=ex[0][0])
    for r in k.fetchall():
        if (r[3] or 0) > 50 or (r[4] or 0) > 1000: print(r)
    k.execute("""SELECT SQL_PLAN_LINE_ID, COUNT(*) FROM V$ACTIVE_SESSION_HISTORY WHERE SQL_ID=:s AND SAMPLE_TIME > SYSDATE - 1/24 GROUP BY SQL_PLAN_LINE_ID ORDER BY 2 DESC""", s=s)
    print('ASH', k.fetchall()[:10])
