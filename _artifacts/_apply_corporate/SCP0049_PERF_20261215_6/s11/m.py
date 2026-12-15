import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for v in ('gv$con_sysmetric_history','gv$sysmetric_history','gv$con_sysmetric','v$sysmetric_summary'):
    try: print(v, c.execute(f"select metric_name, count(*) from {v} where metric_name in ('Host CPU Utilization (%)','Current OS Load','CPU Usage Per Sec','Average Active Sessions') group by metric_name").fetchall())
    except Exception as e: print(v,'ERR',str(e)[:80])
print(c.execute("select sys_context('userenv','con_name'), (select version_full from v$instance) from dual").fetchone())
