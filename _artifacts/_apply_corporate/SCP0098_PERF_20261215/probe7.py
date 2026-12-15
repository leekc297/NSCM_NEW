import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select division_id, measure, count(*), min(yyyymmdd), max(yyyymmdd), sum(case when value=1 then 1 end), count(prod_ready_rate) from scm_mgr.scp_mst_capa_work group by division_id, measure order by 1,2")
for r in cur: print(r)
cur.execute("select substr(yyyymmdd,1,6), count(*) from scm_mgr.scp_mst_capa_work group by substr(yyyymmdd,1,6) order by 2 desc fetch first 8 rows only")
print(cur.fetchall())
