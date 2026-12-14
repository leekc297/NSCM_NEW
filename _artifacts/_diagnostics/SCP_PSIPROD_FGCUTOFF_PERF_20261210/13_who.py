import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 120000
c.execute("SELECT NAME, TYPE, LINE FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND TEXT LIKE '%B.PSI_TYPE, B.PSI_VALUE, B.TO_SITE, B.PROD_LINE%'")
print(c.fetchall())
c.execute("SELECT NAME, TYPE, LINE FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND TEXT LIKE '%전체 measure 일별 bucket%'")
print(c.fetchall())
c.execute("""SELECT TO_CHAR(SAMPLE_TIME,'MM-DD HH24:MI'), SQL_ID, PLSQL_OBJECT_ID, PLSQL_SUBPROGRAM_ID, PLSQL_ENTRY_OBJECT_ID, TOP_LEVEL_SQL_ID FROM DBA_HIST_ACTIVE_SESS_HISTORY WHERE SQL_ID='fcykrwtqsvwdq' AND ROWNUM<=3""")
print(c.fetchall())
c.execute("SELECT OBJECT_ID, OBJECT_NAME, TO_CHAR(LAST_DDL_TIME,'MM-DD HH24:MI') FROM ALL_OBJECTS WHERE OBJECT_NAME LIKE 'PR_SCP_ANL_PSI_PRODUCTION%' OR OBJECT_ID IN (175469)")
print(c.fetchall())
