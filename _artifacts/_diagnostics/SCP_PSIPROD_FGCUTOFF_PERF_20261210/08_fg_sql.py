import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 120000
for s in ['564k0k2hppzwv','b2rrdhk0ynwg6','5pwbprtky9zxh','6a6ztc29g7htz','bz8pt212p68zw','c96g85gvh24vm','2j77hms4qzuc5','d89xzk4195mnp','4gmgsk1hdr4rg','533u219yw0fjh','b37wa7qy9r7nn']:
    c.execute("SELECT DBMS_LOB.SUBSTR(SQL_TEXT, 160, 1) FROM DBA_HIST_SQLTEXT WHERE SQL_ID=:s AND ROWNUM=1", s=s)
    x = c.fetchone(); print(s, '|', (x[0] if x else '').replace('\n', ' '))
c.execute("""SELECT S.SQL_ID, TO_CHAR(N.BEGIN_INTERVAL_TIME,'MM-DD HH24:MI'), S.EXECUTIONS_DELTA, ROUND(S.ELAPSED_TIME_DELTA/1e6,1), S.ROWS_PROCESSED_DELTA, S.PLAN_HASH_VALUE
  FROM DBA_HIST_SQLSTAT S JOIN DBA_HIST_SNAPSHOT N ON N.SNAP_ID=S.SNAP_ID AND N.INSTANCE_NUMBER=S.INSTANCE_NUMBER
 WHERE S.SQL_ID IN (SELECT SQL_ID FROM DBA_HIST_SQLTEXT WHERE DBMS_LOB.INSTR(SQL_TEXT,'INTO SCP_ANL_SHIPMENT_PLAN_FG_C')>0 OR DBMS_LOB.INSTR(SQL_TEXT,'FROM SCP_ANL_SHIPMENT_PLAN_FG_C')>0) ORDER BY 2""")
for r in c.fetchall(): print('hist', r)
