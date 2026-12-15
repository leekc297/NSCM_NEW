import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select program_id, program_line#, sql_id, executions, fetches, round(elapsed_time/1e6,2), substr(sql_text,1,80) from v$sql where sql_text like 'SELECT /*+ OPT_PARAM(''optimizer_dynamic_sampling'' 2) */ DIVISION_ID%'")
for r in cur: print(r)
cur.execute("select object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098' and object_type='PACKAGE BODY'"); print(cur.fetchall())
