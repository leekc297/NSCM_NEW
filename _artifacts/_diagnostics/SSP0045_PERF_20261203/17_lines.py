import sys, importlib.util
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn()
cur.execute("""select program_line#, sql_id, max(substr(sql_text,1,110)) from v$sql
 where program_id=(select object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0045' and object_type='PACKAGE BODY')
   and last_active_time >= sysdate - 20/1440
 group by program_line#, sql_id order by 1""")
for r in cur: print(r[0], r[1], ' '.join(r[2].split())[:100])
