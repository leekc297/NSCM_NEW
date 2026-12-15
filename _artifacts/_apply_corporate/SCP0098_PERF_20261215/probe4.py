import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
for t in ('GT_SCP0098_CAPA_YMD','GT_SCP0098_CAPA_YMD_CALC','GT_SCP0098_MEAS_CAPA','GT_SCP0098_MEAS_WORK','GT_SCP0098_DAILYCAPA_DAY'):
    cur.execute("select column_name||' '||data_type||nvl2(data_precision,'('||data_precision||','||data_scale||')','') from all_tab_columns where owner='SCM_MGR' and table_name=:t order by column_id", t=t)
    print(t, [r[0] for r in cur])
    cur.execute("select index_name, listagg(column_name,',') within group(order by column_position) from all_ind_columns where table_owner='SCM_MGR' and table_name=:t group by index_name", t=t)
    print('  IDX', cur.fetchall())
cur.execute("select c.constraint_type, listagg(cc.column_name,',') within group (order by cc.position) from all_constraints c join all_cons_columns cc on cc.owner=c.owner and cc.constraint_name=c.constraint_name where c.owner='SCM_MGR' and c.table_name='SCM_SYS_CALENDAR_M' and c.constraint_type in ('P','U') group by c.constraint_type, c.constraint_name")
print('CAL', cur.fetchall())
cur.execute("select name, type, line from all_dependencies d join all_source s on 1=0 where 1=0")
cur.execute("select distinct name from all_source where owner='SCM_MGR' and upper(text) like '%GT_SCP0098_CAPA_YMD%'")
print('USERS', cur.fetchall())
