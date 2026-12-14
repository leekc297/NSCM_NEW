import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 120000
c.execute("SELECT SQL_TEXT FROM DBA_HIST_SQLTEXT WHERE SQL_ID='fcykrwtqsvwdq' AND ROWNUM=1"); a = c.fetchone()[0].read()
c.execute("SELECT SQL_FULLTEXT FROM V$SQL WHERE SQL_ID='gxf70w7ta0xd2' AND ROWNUM=1"); b = c.fetchone()[0].read()
print(len(a), len(b))
i = next((k for k in range(min(len(a), len(b))) if a[k] != b[k]), None)
print('first diff', i); 
if i is not None: print('A:', a[max(0,i-150):i+150]); print('B:', b[max(0,i-150):i+150])
c.execute("SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR('gxf70w7ta0xd2', NULL, 'BASIC ROWS'))")
for (x,) in c.fetchall(): print(x)
