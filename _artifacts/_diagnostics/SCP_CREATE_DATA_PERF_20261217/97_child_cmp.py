# -*- coding: utf-8 -*-
"""SMALL 문장별 자식 커서(최적화 환경)별 실행당 소요(조회만)"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect()
c.execute("""SELECT Q.PROGRAM_LINE#, Q.CHILD_NUMBER, Q.PLAN_HASH_VALUE, Q.EXECUTIONS, ROUND(Q.ELAPSED_TIME/1e6/NULLIF(Q.EXECUTIONS,0),1),
  ROUND(Q.BUFFER_GETS/NULLIF(Q.EXECUTIONS,0)), (SELECT MAX(VALUE) FROM V$SQL_OPTIMIZER_ENV E WHERE E.SQL_ID=Q.SQL_ID AND E.CHILD_NUMBER=Q.CHILD_NUMBER AND E.NAME='optimizer_dynamic_sampling')
  FROM V$SQL Q JOIN ALL_OBJECTS O ON O.OBJECT_ID=Q.PROGRAM_ID WHERE O.OWNER='SCM_MGR' AND O.OBJECT_NAME='PR_SCP_ANL_PSI_GLOBAL_SMALL'
  ORDER BY Q.PROGRAM_LINE#, Q.CHILD_NUMBER""")
rows = c.fetchall(); d = {}
for r in rows: d.setdefault(r[0], []).append(r)
print('line | ds=2 sec/exec gets | ds=0 sec/exec gets')
for ln, rs in d.items():
    a = [r for r in rs if r[6] == '2']; b = [r for r in rs if r[6] == '0']
    if a and b and (b[0][4] or 0) > (a[0][4] or 0) + 0.5:
        print(ln, '|', a[0][4], a[0][5], a[0][2], '|', b[0][4], b[0][5], b[0][2])
