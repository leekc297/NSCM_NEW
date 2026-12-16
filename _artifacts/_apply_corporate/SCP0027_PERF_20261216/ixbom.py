import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
c.execute("""select i.index_name, i.uniqueness, listagg(c.column_name,',') within group (order by c.column_position), i.num_rows, i.distinct_keys, i.leaf_blocks, to_char(i.last_analyzed,'YYYY-MM-DD')
 from all_indexes i join all_ind_columns c on c.index_owner=i.owner and c.index_name=i.index_name
 where i.table_owner='SCM_MGR' and i.table_name='SCM_MST_MODEL_BOM' group by i.index_name,i.uniqueness,i.num_rows,i.distinct_keys,i.leaf_blocks,i.last_analyzed order by 1""")
for r in c: print(r)
c.execute("select num_rows, blocks, to_char(last_analyzed,'YYYY-MM-DD') from all_tables where owner='SCM_MGR' and table_name='SCM_MST_MODEL_BOM'"); print('TAB',c.fetchone())
c.execute("select division_id, count(*), count(distinct model_id), sum(case when alt_priority='Y' then 1 end) from scm_mgr.scm_mst_model_bom group by division_id order by 2 desc"); 
for r in c: print('DIV',r)
