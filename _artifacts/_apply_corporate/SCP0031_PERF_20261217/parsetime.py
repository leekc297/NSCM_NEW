import sys, json, time, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics'); import ora
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
a = json.load(open(D + 'cases.json', encoding='utf-8'))[int(sys.argv[1])]['args']
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); cur = c.cursor(); cur.execute('alter session set current_schema=SCM_MGR')
def st():
    cur.execute("select n.name, m.value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name in ('parse time elapsed','parse count (hard)','DB time','CPU used by this session')")
    return dict(cur.fetchall())
for i in range(int(sys.argv[2])):
    s0 = st(); rc1 = cur.var(oracledb.CURSOR); rc2 = cur.var(oracledb.CURSOR); t0 = time.time()
    cur.callproc('PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI', a + [rc1, rc2]); t1 = time.time(); s1 = st()
    print('proc %.2fs parse_elapsed %.2fs hard %d' % (t1 - t0, (s1['parse time elapsed'] - s0['parse time elapsed']) / 100, s1['parse count (hard)'] - s0['parse count (hard)']), flush=True)
    rc1.getvalue().close(); rc2.getvalue().close()
