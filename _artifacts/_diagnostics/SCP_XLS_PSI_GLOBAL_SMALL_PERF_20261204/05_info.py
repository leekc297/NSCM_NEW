import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 120000
def q(title, sql, **b):
    c.execute(sql, b); rows = c.fetchall(); print('=====', title, len(rows), flush=True)
    for r in rows: print(' | '.join('' if v is None else str(v) for v in r), flush=True)
q('LOG END 60d', "SELECT * FROM (SELECT TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI:SS'), LOG_TYPE, SUBSTR(DESCRIPTION,1,80) FROM SCM_MGR.SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='PR_SCP_XLS_PSI_GLOBAL_SMALL' AND LOG_TYPE IN ('END','ERROR') AND CREATION_DATE > SYSDATE-60 ORDER BY CREATION_DATE DESC) WHERE ROWNUM<=15")
q('PLAN 40', "SELECT DIVISION_ID, PLAN_ID, PLAN_NAME, PLAN_CYCLE, HORIZON_END_DATE FROM SCM_MGR.SCM_MST_PLAN WHERE DIVISION_ID LIKE '40%' AND PLAN_ID = '1470'")
q('PROD PLAN 40 keys', "SELECT PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, COUNT(*) FROM SCM_MGR.SCP_ANL_PRODUCTION_PLAN WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD >= '20261109' GROUP BY PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ ORDER BY 1 DESC, 2, 3")
