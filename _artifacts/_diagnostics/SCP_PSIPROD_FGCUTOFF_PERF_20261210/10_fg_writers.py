import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 120000
c.execute("""SELECT S.NAME, S.TYPE, S.LINE, TRIM(S.TEXT) FROM ALL_SOURCE S WHERE S.OWNER='SCM_MGR'
  AND S.NAME IN (SELECT NAME FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND REFERENCED_NAME='SCP_ANL_SHIPMENT_PLAN_FG_C')
  AND REGEXP_LIKE(UPPER(S.TEXT), '(INTO|DELETE|UPDATE|MERGE).*SCP_ANL_SHIPMENT_PLAN_FG_C|^\\s*(FROM\\s+)?SCP_ANL_SHIPMENT_PLAN_FG_C\\s*$')
  ORDER BY 1,3""")
for r in c.fetchall(): print(' | '.join(str(x) for x in r))
c.execute("SELECT NAME, TYPE FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND REFERENCED_NAME='SCP_ANL_SHIPMENT_PLAN_FG_C' ORDER BY 1")
print('deps', c.fetchall())
