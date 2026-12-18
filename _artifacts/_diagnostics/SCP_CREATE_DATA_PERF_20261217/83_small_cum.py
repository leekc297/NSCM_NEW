# -*- coding: utf-8 -*-
"""PR_SCP_ANL_PSI_GLOBAL_SMALL 커서 누적 소요(조회만)"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect()
c.execute("""SELECT Q.PROGRAM_LINE#, Q.SQL_ID, SUM(Q.EXECUTIONS), ROUND(SUM(Q.ELAPSED_TIME)/1e6,1), ROUND(SUM(Q.CPU_TIME)/1e6,1),
 ROUND(SUM(Q.USER_IO_WAIT_TIME)/1e6,1), SUM(Q.DISK_READS), SUM(Q.BUFFER_GETS), TO_CHAR(MIN(Q.FIRST_LOAD_TIME)), TO_CHAR(MAX(Q.LAST_ACTIVE_TIME),'HH24:MI:SS')
 FROM V$SQL Q JOIN ALL_OBJECTS O ON O.OBJECT_ID=Q.PROGRAM_ID WHERE O.OWNER='SCM_MGR' AND O.OBJECT_NAME='PR_SCP_ANL_PSI_GLOBAL_SMALL'
 GROUP BY Q.PROGRAM_LINE#, Q.SQL_ID ORDER BY 4 DESC FETCH FIRST 25 ROWS ONLY""")
print('line sql_id exec ela cpu io disk gets first_load last_active')
for r in c.fetchall(): print(r)
