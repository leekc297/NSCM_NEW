import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
mx=c.execute("select max(log_seq) from scm_mgr.scm_com_sql_log").fetchone()[0]
for r in c.execute("""select log_seq, to_char(execute_time,'HH24:MI:SS.FF2'), sql_id, elapsed_ms, dbms_lob.getlength(params) from scm_mgr.scm_com_sql_log where log_seq > :1 - int(:2) order by log_seq""".replace("int(:2)",sys.argv[1] if len(sys.argv)>1 else '40'),[mx]):
    print(r)
