import sys; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor()
for t in sys.argv[1:]:
    k.execute("select object_type,status from all_objects where owner='SCM_MGR' and object_name=:1",[t]); print('#####',t,k.fetchall())
    k.execute("select num_rows,blocks,to_char(last_analyzed,'YYYY-MM-DD') from all_tables where owner='SCM_MGR' and table_name=:1",[t]); print(k.fetchall())
    k.execute("select index_name,listagg(column_name,',') within group(order by column_position) from all_ind_columns where table_owner='SCM_MGR' and table_name=:1 group by index_name",[t])
    for r in k: print('  ',r)
    k.execute("select text from all_views where owner='SCM_MGR' and view_name=:1",[t]); r=k.fetchone()
    if r: print(r[0])
