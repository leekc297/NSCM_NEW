import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
cur.execute("""select sql_id, count(*) children, sum(executions) ex, sum(loads) loads, round(sum(elapsed_time)/1e6,2) ela, round(sum(cpu_time)/1e6,2) cpu,
  max(length(sql_fulltext)) len, max(to_char(last_active_time,'HH24:MI:SS')) la
  from v$sql where sql_text like 'SELECT /*+ OPT_PARAM(''optimizer_adaptive_plans''%P.DIVISION_ID%' group by sql_id order by la""")
for r in cur: print(r)
cur.execute("""select s.sql_id, s.child_number, s.executions, round(s.elapsed_time/1e6,2), s.buffer_gets, s.plan_hash_value
  from v$sql s where sql_text like 'SELECT /*+ OPT_PARAM(''optimizer_adaptive_plans''%P.DIVISION_ID%' and last_active_time > sysdate - 1/48 order by last_active_time""")
for r in cur: print(r)
cur.execute("""select reason from v$sql_shared_cursor where sql_id in (select sql_id from v$sql where sql_text like 'SELECT /*+ OPT_PARAM(''optimizer_adaptive_plans''%P.DIVISION_ID%') and rownum<=3""")
for r in cur: print(str(r[0])[:400] if r[0] else None)
