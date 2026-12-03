# -*- coding: utf-8 -*-
"""측정 세션 ASH 를 SQL_ID 별로 집계 (03_measure.py 의 SQL_ID 집계 대체)
  python 04_ash_sqlid.py SID SERIAL 'YYYY-MM-DD HH24:MI:SS' 'YYYY-MM-DD HH24:MI:SS'
"""
import sys
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

sid, serial, a, b = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
W = "h.SESSION_ID=:s AND h.SESSION_SERIAL#=:r AND h.SAMPLE_TIME BETWEEN TO_TIMESTAMP(:a,'YYYY-MM-DD HH24:MI:SS') AND TO_TIMESTAMP(:b,'YYYY-MM-DD HH24:MI:SS')"
B = dict(s=sid, r=serial, a=a, b=b)
cur.execute(f"SELECT COUNT(*) FROM V$ACTIVE_SESSION_HISTORY h WHERE {W}", **B)
print('ASH 총 샘플(초)', cur.fetchone()[0])
cur.execute(f"""
SELECT x.SQL_ID, x.SEC, x.PHV, x.TOP_SQL_ID, o.OBJECT_NAME UNIT, x.LINE,
       (SELECT SUBSTR(REPLACE(REPLACE(s.SQL_TEXT,CHR(10),' '),CHR(13),' '),1,200) FROM V$SQL s WHERE s.SQL_ID=x.SQL_ID AND ROWNUM=1) TXT
  FROM (SELECT h.SQL_ID, COUNT(*) SEC, MAX(h.SQL_PLAN_HASH_VALUE) PHV, MAX(h.TOP_LEVEL_SQL_ID) TOP_SQL_ID,
               STATS_MODE(h.PLSQL_OBJECT_ID) PLSQL_OBJECT_ID, NULL LINE
          FROM V$ACTIVE_SESSION_HISTORY h WHERE {W}
         GROUP BY h.SQL_ID) x
  LEFT JOIN DBA_OBJECTS o ON o.OBJECT_ID = x.PLSQL_OBJECT_ID
 ORDER BY x.SEC DESC FETCH FIRST 40 ROWS ONLY""", **B)
for r in cur.fetchall():
    print(r)
print('\n== 이벤트별')
cur.execute(f"SELECT NVL(h.EVENT,'ON CPU'), COUNT(*) FROM V$ACTIVE_SESSION_HISTORY h WHERE {W} GROUP BY NVL(h.EVENT,'ON CPU') ORDER BY 2 DESC", **B)
for r in cur.fetchall():
    print(r)
