import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=120000; c=t.cursor()
t0=time.time()
c.execute("""select to_char(s.begin_interval_time,'MM-DD HH24:MI'), h.sql_id, h.plan_hash_value, h.executions_delta, round(h.elapsed_time_delta/1e6,1), h.buffer_gets_delta, h.disk_reads_delta
 from dba_hist_sqlstat h join dba_hist_snapshot s on s.snap_id=h.snap_id and s.instance_number=h.instance_number and s.dbid=h.dbid
 where s.begin_interval_time > sysdate-25 and h.elapsed_time_delta > 3e6 and exists (select 1 from dba_hist_sqltext x where x.sql_id=h.sql_id and x.dbid=h.dbid and dbms_lob.instr(x.sql_text,'GT_0026_')>0)
 order by 1, 5 desc""")
for r in c.fetchall(): print(r)
print('%.1fs'%(time.time()-t0))
