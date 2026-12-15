import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
sid=sys.argv[1]; out=open(sys.argv[2],'w',encoding='utf-8'); c=dbconn.connect('tobe').cursor()
for ch,ex,last in c.execute("select child_number,executions,last_active_time from v$sql where sql_id=:1 order by last_active_time desc",[sid]).fetchall()[:1]:
    out.write('CHILD %s exec %s last %s\n'%(ch,ex,last))
    for (l,) in c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'ALLSTATS LAST -PREDICATE -NOTE'))",[sid,ch]): out.write(l+'\n')
out.close()
