import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098_T' and object_type='PACKAGE BODY'"); oid = cur.fetchone()[0]
cur.execute("select sql_id, child_number, program_line#, executions, round(elapsed_time/1e6,2), buffer_gets, optimizer_env_hash_value from v$sql where program_id=:o and sql_text like 'SELECT DIVISION_ID%' order by last_active_time", o=oid)
rows = cur.fetchall(); print(rows)
for sid, ch, *_ in rows[-2:]:
    cur.execute("select plan_table_output from table(dbms_xplan.display_cursor(:s,:c,'BASIC +ROWS +PREDICATE'))", s=sid, c=ch)
    txt = [r[0] for r in cur]
    print('\n'.join(l for l in txt if '|' in l or 'access' in l or 'filter' in l)[:6000])
