import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
for r in c.execute("select name,value,isdefault,isses_modifiable from v$parameter where name in ('temp_undo_enabled','optimizer_dynamic_sampling','compatible','cluster_database')"): print(r)
for r in c.execute("select table_name,duration,temporary from all_tables where owner='SCM_MGR' and table_name like 'GT_SCP0049%' order by 1"): print(r)
for r in c.execute("select index_name,table_name from all_indexes where owner='SCM_MGR' and table_name like 'GT_SCP0049%'"): print('IDX',r)
