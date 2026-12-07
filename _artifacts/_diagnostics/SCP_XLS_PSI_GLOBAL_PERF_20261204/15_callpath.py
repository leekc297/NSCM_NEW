import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); c.callTimeout = 60000
c.execute("""SELECT NAME, TYPE, LINE, SUBSTR(TRIM(TEXT),1,160) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME IN ('PKG_SCP0134','PR_SCP_ENG_CONTROL')
             AND (UPPER(TEXT) LIKE '%XLS_PSI%' OR UPPER(TEXT) LIKE '%EXECUTE IMMEDIATE%' OR UPPER(TEXT) LIKE '%PR_SCP_ENG_CONTROL%') ORDER BY 1,2,3""")
for r in c.fetchall(): print(' | '.join(str(x) for x in r))
c.execute("SELECT * FROM (SELECT TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI:SS'), LOG_TYPE, SUBSTR(DESCRIPTION,1,100) FROM SCM_MGR.SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='PR_SCP_XLS_PSI_GLOBAL' AND DESCRIPTION LIKE '%MA::%' AND CREATION_DATE > SYSDATE-30 ORDER BY CREATION_DATE DESC) WHERE ROWNUM<=10")
print('--- corp MA log'); [print(r) for r in c.fetchall()]
