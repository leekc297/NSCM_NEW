import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn()
cur.execute("select child_number,plan_hash_value,executions,buffer_gets,round(elapsed_time/1e6,2) from v$sql where sql_id='fhtjwgccacxsz' order by 1")
for r in cur: print(r)
cur.execute("""select child_number, reason from v$sql_shared_cursor where sql_id='fhtjwgccacxsz'""")
for r in cur: print(r[0], str(r[1])[:300] if r[1] else None)
for ch in (0,1):
    cur.execute("select plan_table_output from table(dbms_xplan.display_cursor('fhtjwgccacxsz',:c,'BASIC'))",c=ch)
    print('--- child',ch); print('\n'.join(r[0] for r in cur)[:2500])
