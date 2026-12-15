import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select column_name, data_type, nullable, data_default from all_tab_columns where owner='SCM_MGR' and table_name='SCP_MST_CAPA_WORK' order by column_id")
for r in cur: print(r)
cur.execute("select distinct division_id, plant_id, factory_id, operation_id, line_id from scm_mgr.scp_mst_capa where division_id='40' and yyyymm between '202612' and '202712' and line_id in ('M6L28','M2C06','M6L32','M6L26')")
print(cur.fetchall())
cur.execute("select f.factory_id, max(f.site_id) from scm_mgr.scm_mst_factory_sn f group by f.factory_id having max(site_id)='A001'")
print(cur.fetchall())
