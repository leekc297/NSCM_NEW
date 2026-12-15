import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
for sid in sys.argv[1:]:
    cur.execute("select child_number, executions, round(elapsed_time/1e6/greatest(executions,1),3), buffer_gets/greatest(executions,1) from v$sql where sql_id=:s order by last_active_time desc", s=sid); r=cur.fetchall(); print(sid, r[:3])
    cur.execute("select plan_table_output from table(dbms_xplan.display_cursor(:s,:c,'TYPICAL'))", s=sid, c=r[0][0])
    print('\n'.join(x[0] for x in cur))
