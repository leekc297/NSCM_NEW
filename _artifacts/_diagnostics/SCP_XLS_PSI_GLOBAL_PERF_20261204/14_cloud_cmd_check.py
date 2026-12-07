"""클라우드 77.1분 회차(81::WEEKLY 1472::MA::1, 진입 PKG_SCP0134) 사내 재현 가능 여부 조회"""
import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect()
c.callTimeout = 60000
def q(title, sql, **b):
    c.execute(sql, b); rows = c.fetchall()
    print('=====', title, len(rows), flush=True)
    for r in rows: print(' | '.join('' if v is None else str(v) for v in r), flush=True)
q('PLAN 1472/1471/1470 WEEKLY', "SELECT DIVISION_ID, PLAN_ID, PLAN_NAME, PLAN_CYCLE, HORIZON_END_DATE FROM SCM_MGR.SCM_MST_PLAN WHERE PLAN_ID IN ('1470','1471','1472','1473') ORDER BY 2,1")
q('PKG_SCP0134 call', "SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0134' AND TYPE='PACKAGE BODY' AND UPPER(TEXT) LIKE '%PR_SCP_XLS_PSI_GLOBAL%'")
q('ENG_CONTROL call', "SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PR_SCP_ENG_CONTROL' AND UPPER(TEXT) LIKE '%PR_SCP_XLS_PSI_GLOBAL%'")
q('PROD PLAN 81 MA >= 20261123', "SELECT PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, COUNT(*) FROM SCM_MGR.SCP_ANL_PRODUCTION_PLAN WHERE DIVISION_ID='81' AND PLAN_START_YYYYMMDD >= '20261123' GROUP BY PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ ORDER BY 1,2,3")
