import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=120000; c=t.cursor()
for a,b in (('2026-11-26 09:23:10','2026-11-26 09:24:55'),('2026-11-24 16:24:30','2026-11-24 16:26:05'),('2026-11-20 14:10:40','2026-11-20 14:12:05'),('2026-12-04 16:04:44','2026-12-04 16:05:05')):
    t0=time.time()
    c.execute("""select sql_id, sql_plan_hash_value, plsql_entry_object_id, nvl(event,'CPU'), count(*) from dba_hist_active_sess_history
      where sample_time between to_timestamp(:a,'YYYY-MM-DD HH24:MI:SS') and to_timestamp(:b,'YYYY-MM-DD HH24:MI:SS') and user_id=(select user_id from dba_users where username='SCM_MGR')
      group by sql_id, sql_plan_hash_value, plsql_entry_object_id, nvl(event,'CPU') order by 5 desc""", a=a, b=b)
    print(a, '%.1fs'%(time.time()-t0))
    for r in c.fetchall()[:8]: print('   ',r)
    c.execute("""select sql_id, nvl(event,'CPU'), count(*) from v$active_session_history where sample_time between to_timestamp(:a,'YYYY-MM-DD HH24:MI:SS') and to_timestamp(:b,'YYYY-MM-DD HH24:MI:SS') and user_id=(select user_id from dba_users where username='SCM_MGR') group by sql_id, nvl(event,'CPU') order by 3 desc""", a=a,b=b)
    for r in c.fetchall()[:8]: print('  mem',r)
