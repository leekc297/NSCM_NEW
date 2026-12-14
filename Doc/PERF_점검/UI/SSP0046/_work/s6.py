import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
def run(sql,**k):
    t0=time.time(); c.execute(sql,**k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r
print(run("select division_id,count(*),min(lt_total),max(lt_total),min(lt_total_origin),max(lt_total_origin),min(ship_lt_total),max(ship_lt_total),sum(case when lt_total is null or lt_total_origin is null then 1 end) from scp_mst_bod_n_v group by division_id order by 1"))
