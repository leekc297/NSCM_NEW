import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor()
out=open(r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/plan_5013.txt','w',encoding='utf-8')
c.execute("select child_number, executions, round(elapsed_time/1e6/greatest(executions,1),2), buffer_gets/greatest(executions,1), sql_fulltext from v$sql where sql_id='3g70554unu7qw' order by last_active_time desc")
r=c.fetchall()
for x in r: out.write('CHILD %s exec %s sec/exec %s gets/exec %s\n'%x[:4])
if r: out.write(r[0][4].read()+'\n')
for x in r[:1]:
  for (l,) in c.execute("select plan_table_output from table(dbms_xplan.display_cursor('3g70554unu7qw',:1,'ALLSTATS LAST +PREDICATE -NOTE'))",[x[0]]): out.write(l+'\n')
out.close(); print(len(r))
