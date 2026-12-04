import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
cur.execute("""select q.program_line#, q.sql_id, sum(q.executions), round(sum(q.elapsed_time)/1e6,2), sum(q.buffer_gets), max(substr(regexp_replace(q.sql_text,'\s+',' '),1,110))
 from v$sql q join all_objects o on o.object_id=q.program_id and o.owner='SCM_MGR' and o.object_name='PKG_SSP0045' and o.object_type='PACKAGE BODY'
 where q.last_active_time >= to_date('2026-12-03 14:41','YYYY-MM-DD HH24:MI') group by q.program_line#, q.sql_id order by 1""")
for r in cur: print(*r, sep=' | ')
