import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for r in c.execute("select table_name,count(*),sum(case when data_default is not null then 1 else 0 end),sum(case when nullable='N' then 1 else 0 end) from all_tab_columns where owner='SCM_MGR' and table_name in ('GT_SCP0049_ALL','GT_SCP0049_LTY') group by table_name"): print(r)
for r in c.execute("select table_name,duration,temporary from all_tables where owner='SCM_MGR' and table_name like 'GT_SCP0049_%_NX'"): print('EXIST',r)
for r in c.execute("select grantee,table_name,privilege from all_tab_privs where table_schema='SCM_MGR' and table_name in ('GT_SCP0049_ALL','GT_SCP0049_LTY')"): print('GRANT',r)
for r in c.execute("select owner,synonym_name from all_synonyms where table_owner='SCM_MGR' and table_name in ('GT_SCP0049_ALL','GT_SCP0049_LTY')"): print('SYN',r)
