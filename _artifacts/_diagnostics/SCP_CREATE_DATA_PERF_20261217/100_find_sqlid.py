# -*- coding: utf-8 -*-
"""사내에서 SQL_ID 찾기(V$SQL, DBA_HIST_SQLTEXT), 조회만"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 60000
for s in sys.argv[1:]:
    c.execute("SELECT PROGRAM_LINE#, CHILD_NUMBER, PLAN_HASH_VALUE, EXECUTIONS, ROUND(ELAPSED_TIME/1e6,1), BUFFER_GETS, (SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OBJECT_ID=PROGRAM_ID) FROM V$SQL WHERE SQL_ID=:s", s=s)
    print(s, 'V$SQL', c.fetchall())
    c.execute("SELECT DBMS_LOB.SUBSTR(SQL_TEXT, 3000, 1) FROM DBA_HIST_SQLTEXT WHERE SQL_ID=:s", s=s)
    r = c.fetchone(); print(s, 'HIST', (r[0] if r else None))
