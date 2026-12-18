import sys, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics')
import ora
u,p,d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); cur = c.cursor()
for sid in sys.argv[1:]:
    cur.execute("select sql_fulltext from v$sqlarea where sql_id=:1", [sid])
    t = cur.fetchone()[0].read()
    open(r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/rc_%s.sql' % sid, 'w', encoding='utf-8').write(t)
    print(sid, len(t))
