# -*- coding: utf-8 -*-
"""사내 V$SQL 커서 실행계획, 시간 구성(조회만)  사용: 82_small_plans.py sql_id [sql_id ...]"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect(); c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for sid in sys.argv[1:]:
    c.execute("""SELECT CHILD_NUMBER, PLAN_HASH_VALUE, EXECUTIONS, ROUND(ELAPSED_TIME/1e6,1), ROUND(CPU_TIME/1e6,1), ROUND(USER_IO_WAIT_TIME/1e6,1),
                 ROUND(CONCURRENCY_WAIT_TIME/1e6,1), ROUND(APPLICATION_WAIT_TIME/1e6,1), ROUND(PLSQL_EXEC_TIME/1e6,1), DISK_READS, BUFFER_GETS, DIRECT_WRITES
                 FROM V$SQL WHERE SQL_ID=:s ORDER BY CHILD_NUMBER""", s=sid)
    print('=' * 20, sid)
    print('child phv exec ela cpu io conc app plsql disk gets dwrite')
    for r in c.fetchall(): print(' ', r)
    c.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:s, NULL, 'TYPICAL'))", s=sid)
    for r in c.fetchall(): print(r[0])
