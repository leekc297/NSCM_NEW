import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); cur = c.cursor()
cur.execute("SELECT OBJECT_DEFINITION(OBJECT_ID('dbo.PR_SCM_MST_PLAN'))")
open('PR_SCM_MST_PLAN_mssql_20261211.sql','w',encoding='utf-8').write(cur.fetchone()[0] or '')
for q in ["SELECT CONVERT(char(8),GETDATE(),112), DATENAME(dw,GETDATE()), @@DATEFIRST, DB_NAME()",
 "SELECT PLAN_CYCLE, MAX(PLAN_NAME), COUNT(DISTINCT DIVISION_ID) FROM SCM_MST_PLAN WHERE PLAN_CYCLE IN ('DAILY','WEEKLY') GROUP BY PLAN_CYCLE",
 "SELECT PLAN_CYCLE, PLAN_NAME, COUNT(*), MIN(PLAN_ID), MAX(PLAN_ID) FROM SCM_MST_PLAN WHERE PLAN_CYCLE IN ('DAILY','WEEKLY') AND PLAN_NAME >= '20261115' GROUP BY PLAN_CYCLE, PLAN_NAME ORDER BY 1,2",
 "SELECT name, type_desc FROM sys.objects WHERE name IN ('FN_NEXT_DAY','PR_SCM_MST_PLAN','SCM_MST_DIVISION','SCM_SYS_LOG_BATCH')",
 "SELECT c.name, t.name, c.max_length, c.is_nullable FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID('dbo.SCM_MST_PLAN') ORDER BY c.column_id"]:
    cur.execute(q); print('---', q[:60]); [print(r) for r in cur.fetchall()]
