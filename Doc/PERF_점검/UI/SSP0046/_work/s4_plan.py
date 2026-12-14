import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
sid=sys.argv[1]
c.execute("select child_number,plan_hash_value,executions,elapsed_time/1e6,buffer_gets,disk_reads,user_io_wait_time/1e6,concurrency_wait_time/1e6,cpu_time/1e6 from v$sql where sql_id=:s",s=sid); print(c.fetchall())
c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:s,null,'ALLSTATS LAST +PREDICATE'))",s=sid)
for r in c.fetchall(): print(r[0])
c.execute("select event,count(*) from v$active_session_history where sql_id=:s and sample_time>sysdate-1/24 group by event order by 2 desc",s=sid); print(c.fetchall())
c.execute("select sql_plan_line_id,sql_plan_operation||' '||sql_plan_options,count(*) from v$active_session_history where sql_id=:s and sample_time>sysdate-1/24 group by sql_plan_line_id,sql_plan_operation||' '||sql_plan_options order by 3 desc",s=sid); print(c.fetchall())
