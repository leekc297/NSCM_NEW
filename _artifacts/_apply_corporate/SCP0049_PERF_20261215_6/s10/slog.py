import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
print([ (r[0],r[1]) for r in c.execute("select column_name,data_type from all_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SQL_LOG' order by column_id")])
print([r for r in c.execute("select i.index_name, listagg(column_name,',') within group(order by column_position) from all_ind_columns i where table_owner='SCM_MGR' and table_name='SCM_COM_SQL_LOG' group by i.index_name")])
