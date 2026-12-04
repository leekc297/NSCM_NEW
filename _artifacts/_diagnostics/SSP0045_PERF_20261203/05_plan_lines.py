# -*- coding: utf-8 -*-
"""SQL_ID 의 실행 계획 + 측정 세션 ASH 플랜 라인별 샘플
  python 05_plan_lines.py SQL_ID SID SERIAL 'from' 'to'
"""
import sys
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

sql_id, sid, serial, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
cur.execute("""SELECT h.SQL_PLAN_LINE_ID, h.SQL_PLAN_OPERATION||' '||h.SQL_PLAN_OPTIONS, NVL(h.EVENT,'ON CPU'), COUNT(*)
                 FROM V$ACTIVE_SESSION_HISTORY h
                WHERE h.SQL_ID=:q AND h.SESSION_ID=:s AND h.SESSION_SERIAL#=:r
                  AND h.SAMPLE_TIME BETWEEN TO_TIMESTAMP(:a,'YYYY-MM-DD HH24:MI:SS') AND TO_TIMESTAMP(:b,'YYYY-MM-DD HH24:MI:SS')
                GROUP BY h.SQL_PLAN_LINE_ID, h.SQL_PLAN_OPERATION||' '||h.SQL_PLAN_OPTIONS, NVL(h.EVENT,'ON CPU') ORDER BY 4 DESC""",
            q=sql_id, s=sid, r=serial, a=a, b=b)
print('== ASH 플랜 라인별(초)')
for r in cur.fetchall():
    print(r)
cur.execute("SELECT CHILD_NUMBER, EXECUTIONS, ROUND(ELAPSED_TIME/1e6,1), BUFFER_GETS, DISK_READS, ROWS_PROCESSED, PLAN_HASH_VALUE FROM V$SQL WHERE SQL_ID=:q", q=sql_id)
print('\n== V$SQL child, exec, elapsed s, buffer, disk, rows, phv')
for r in cur.fetchall():
    print(r)
cur.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:q, NULL, 'TYPICAL'))", q=sql_id)
print('\n== PLAN')
for r in cur.fetchall():
    print(r[0])
