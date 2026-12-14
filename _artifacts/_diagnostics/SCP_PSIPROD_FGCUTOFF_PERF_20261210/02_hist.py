import sys, os
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 180000
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
def q(title, sql, **b):
    try:
        c.execute(sql, b); rows = c.fetchall()
    except Exception as e:
        print('=====', title, 'ERR', e); return []
    print('=====', title, len(rows))
    for r in rows: print(' | '.join('' if v is None else str(v) for v in r))
    return rows
q('obj', "SELECT OBJECT_ID, OBJECT_NAME FROM ALL_OBJECTS WHERE OBJECT_ID IN (175469,175484,175478)")
for sid in ['fcykrwtqsvwdq','2axstpdj5ap8x','5xy536vz6726r','7q6g548ftaa6a','g2nxmbg82xdfv','41wfmzr7twrr3','a40c2r0ccm42p','418f8ry0fwza1']:
    q('text '+sid, "SELECT DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) FROM DBA_HIST_SQLTEXT WHERE SQL_ID=:s", s=sid)
q('ash per run PSI_PRODUCTION module', """SELECT TO_CHAR(TRUNC(SAMPLE_TIME,'HH24'),'MM-DD HH24'), SESSION_ID, SQL_ID, COUNT(*)*10
   FROM DBA_HIST_ACTIVE_SESS_HISTORY WHERE MODULE='MX_PSI_PRODUCTION' AND SAMPLE_TIME > SYSDATE-14
   GROUP BY TO_CHAR(TRUNC(SAMPLE_TIME,'HH24'),'MM-DD HH24'), SESSION_ID, SQL_ID ORDER BY 1, 4 DESC""")
q('ash plan lines fcykrwtqsvwdq', """SELECT SQL_PLAN_HASH_VALUE, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION||' '||SQL_PLAN_OPTIONS, NVL(EVENT,'ON CPU'), COUNT(*)*10
   FROM DBA_HIST_ACTIVE_SESS_HISTORY WHERE SQL_ID='fcykrwtqsvwdq' AND SAMPLE_TIME > SYSDATE-14
   GROUP BY SQL_PLAN_HASH_VALUE, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION||' '||SQL_PLAN_OPTIONS, NVL(EVENT,'ON CPU') ORDER BY 5 DESC FETCH FIRST 15 ROWS ONLY""")
q('ash plan lines 2axstpdj5ap8x', """SELECT SQL_PLAN_HASH_VALUE, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION||' '||SQL_PLAN_OPTIONS, NVL(EVENT,'ON CPU'), COUNT(*)*10
   FROM DBA_HIST_ACTIVE_SESS_HISTORY WHERE SQL_ID='2axstpdj5ap8x' AND SAMPLE_TIME > SYSDATE-14
   GROUP BY SQL_PLAN_HASH_VALUE, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION||' '||SQL_PLAN_OPTIONS, NVL(EVENT,'ON CPU') ORDER BY 5 DESC FETCH FIRST 10 ROWS ONLY""")
