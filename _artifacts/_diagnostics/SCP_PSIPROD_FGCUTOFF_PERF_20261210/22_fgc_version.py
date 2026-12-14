"""FG_C 전체에서 VERSION_NO <> 'SP_W_' || PLAN_START_YYYYMMDD 행 수(01_CHECK_FGC_VERSION.sql 과 같은 문장)"""
import sys, time
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 1800000
t0 = time.time()
c.execute("""SELECT COUNT(*), SUM(CASE WHEN VERSION_NO = 'SP_W_' || PLAN_START_YYYYMMDD THEN 0 ELSE 1 END),
  MIN(CASE WHEN VERSION_NO = 'SP_W_' || PLAN_START_YYYYMMDD THEN NULL ELSE DIVISION_ID || '|' || VERSION_NO || '|' || PLAN_START_YYYYMMDD END)
  FROM SCM_MGR.SCP_ANL_SHIPMENT_PLAN_FG_C""")
print('total, mismatch, sample =', c.fetchone(), 'sec=%.1f' % (time.time()-t0))
