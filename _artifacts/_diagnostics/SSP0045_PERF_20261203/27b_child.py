import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
cur.execute("""select sql_id, substr(sql_text,1,40)||'..'||substr(sql_text,100,40), count(*) ch, sum(executions) ex, round(sum(elapsed_time)/1e6,2) ela
  from v$sql where sql_text like '%OPT_PARAM(''optimizer_adaptive_plans'' ''true'')%' and sql_text not like '%v$sql%'
  group by sql_id, substr(sql_text,1,40)||'..'||substr(sql_text,100,40) order by ch desc""")
for r in cur: print(r)
