import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select division_id, count(*), min(yyyymm), max(yyyymm) from scm_mgr.scp_mst_capa group by division_id order by 2 desc")
print(cur.fetchall())
cur.execute("select division_id, measure, count(*), min(yyyymmdd), max(yyyymmdd) from scm_mgr.scp_mst_capa_work where yyyymmdd>='20261201' group by division_id, measure order by 1,2")
print(cur.fetchall())
cur.execute("select plant_id, line_id, count(*) from scm_mgr.scp_mst_capa where division_id='40' and yyyymm>='202612' group by plant_id, line_id order by 3 desc fetch first 5 rows only")
print(cur.fetchall())
