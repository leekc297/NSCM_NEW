import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for syn in ('SCM_MST_TACT_TIME_SN','SCM_MST_ITEM_LINE_ASSIGN_SN','SCM_SYS_LOOKUP_VALUE_SN'):
    r=c.execute("select table_owner,table_name from all_synonyms where synonym_name=:1 and owner in ('SCM_MGR','PUBLIC')",[syn]).fetchall(); print(syn,r)
    if not r: continue
    o,t=r[0]
    for x in c.execute("select i.index_name,i.uniqueness,listagg(ic.column_name,',') within group(order by ic.column_position) from all_indexes i join all_ind_columns ic on ic.index_owner=i.owner and ic.index_name=i.index_name where i.table_owner=:1 and i.table_name=:2 group by i.index_name,i.uniqueness",[o,t]): print('  IX',x)
    print('  ROWS',c.execute("select num_rows,blocks,last_analyzed from all_tables where owner=:1 and table_name=:2",[o,t]).fetchone())
print(c.execute("select division_id,count(*),sum(case when month between '202612' and '202712' then 1 end),min(month),max(month) from SCM_MST_TACT_TIME_SN group by division_id order by 2 desc").fetchall())
print(c.execute("select division_id,count(*),sum(case when month between '202612' and '202712' then 1 end) from SCM_MST_ITEM_LINE_ASSIGN_SN group by division_id order by 2 desc").fetchall())
