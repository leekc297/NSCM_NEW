import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
cur.execute("""select sql_id, count(*), sum(executions), round(sum(elapsed_time)/1e6,2), max(to_char(last_active_time,'HH24:MI'))
 from v$sql where sql_text like 'SELECT P.DIVISION_ID%' group by sql_id""")
for r in cur: print(r)
cur.execute("""select child_number, executions, round(elapsed_time/1e6,2), is_reoptimizable, is_resolved_adaptive_plan from v$sql where sql_id='1tkkw2ugw4t4u' order by 1""")
for r in cur: print(r)
