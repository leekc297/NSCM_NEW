import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
for t in ('GT_SCP0098_PROD_READY_RATE','GT_SCP0098_MEAS_CAPA_NOWORK'):
    cur.execute("select column_name||' '||data_type||nvl2(data_precision,'('||data_precision||','||data_scale||')','') from all_tab_columns where owner='SCM_MGR' and table_name=:t order by column_id", t=t)
    print(t, [r[0] for r in cur])
cur.execute("select name, type, count(*) from all_source where owner='SCM_MGR' and (upper(text) like '%GT_SCP0098_CAPA_YMD%') group by name, type")
print('USERS', cur.fetchall())
cur.execute("select count(*), count(distinct basis_yyyymmdd) from scm_mgr.scm_sys_calendar_m")
print('CAL rows/distinct', cur.fetchone())
cur.execute("select count(*), count(distinct factory_id) from scm_mgr.scm_mst_factory_sn")
print('FAC', cur.fetchone())
cur.execute("select table_owner, table_name from all_synonyms where synonym_name in ('SCM_MST_FACTORY_SN') and owner in ('SCM_MGR','PUBLIC')")
print(cur.fetchall())
cur.execute("select object_type from all_objects where owner='SCM_MGR' and object_name='SCM_MST_FACTORY_SN'")
print(cur.fetchall())
