import sys, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
t=time.time(); cur = dbconn.connect('tobe').cursor(); print('conn', round(time.time()-t,1), flush=True)
cur.execute("select table_owner, table_name from all_synonyms where owner='SCM_MGR' and synonym_name in ('SCM_MST_ITEM_SN','SCM_MST_FACTORY_SN')"); print(cur.fetchall(), flush=True)
cur.execute("select count(*), count(distinct item_id) from scm_mgr.scm_mst_item_sn"); print('rows, items', cur.fetchone(), flush=True)
cur.execute("select count(*) from (select item_id from scm_mgr.scm_mst_item_sn where nick_name is not null group by item_id having count(distinct nick_name) > 1)"); print('items with >1 nick', cur.fetchone(), flush=True)
cur.execute("select count(*), count(distinct factory_id) from scm_mgr.scm_mst_factory_sn"); print('factory rows, ids', cur.fetchone(), flush=True)
cur.execute("select count(*) from (select factory_id from scm_mgr.scm_mst_factory_sn group by factory_id having count(distinct site_id) > 1)"); print('factory with >1 site', cur.fetchone(), flush=True)
