import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); c = cx.cursor()
c.execute("""select sql_id, child_number, round(elapsed_time/1e6,1), executions from v$sql
 where sql_text like 'SELECT /*+ OPT_PARAM(''optimizer_dynamic_sampling'' 2) */ DIVISION_ID%' and sql_fulltext like '%SCP0098DAYJOIN%' order by last_active_time desc""")
rows=c.fetchall(); print(rows)
if rows:
  c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'BASIC +ROWS'))",[rows[0][0],rows[0][1]])
  for r in c: print(r[0])
c.execute("select sid, sql_id, event, last_call_et from v$session where module like 'python%' or program like 'python%'"); print(c.fetchall())
