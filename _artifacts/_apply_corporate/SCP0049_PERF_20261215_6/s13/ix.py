import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for t in ('SCM_MST_SSO_USER_INFO','SCM_MST_SSO_DEPT_INFO','SCM_MASTER_MANAGER_M'):
    print(t, c.execute("select owner, num_rows from all_tables where table_name=:1",[t]).fetchall())
    for r in c.execute("select i.index_name, i.uniqueness, listagg(c.column_name,',') within group(order by c.column_position) from all_indexes i join all_ind_columns c on c.index_owner=i.owner and c.index_name=i.index_name where i.table_name=:1 group by i.index_name,i.uniqueness",[t]): print('  ',r)
print(c.execute("select synonym_name, table_owner, table_name from all_synonyms where synonym_name in ('SCM_MASTER_MANAGER_M_SN','SCM_MST_SSO_USER_INFO','SCM_MST_SSO_DEPT_INFO')").fetchall())
print(c.execute("select count(*), count(user_id_1), count(distinct user_id_1) from scm_mgr.scm_master_manager_m where division_id='81'").fetchone())
print(c.execute("select count(*), count(distinct user_id) from scm_mgr.scm_mst_sso_user_info").fetchone())
