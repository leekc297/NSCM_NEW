import sys, hashlib, oracledb; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
A = ['40', None, None, '20261121', 'SP', '20261121', '20261222', 'minyonglee1', 'N', 'SSP0015', 'Shipment PSI(Mobility & IT)', 'F', '1', 'N', 'N', 'Y', 'N']
for real in ('Y', 'N'):
  for pkg in ('PKG_SSP0015', 'PKG_SSP0015_PT'):
    c = oracledb.connect(**dict(zip(('user','password','dsn'), ora.conn_info()))); k = c.cursor()
    k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING=0")
    a = list(A); a[15] = real
    rc = [k.var(oracledb.CURSOR) for _ in range(3)]; k.callproc(pkg + '.P_SSP0015_GET_SHIPMENT_PSI', a + rc)
    for r in rc: r.getvalue().fetchall()
    k.execute("SELECT MEASURE, ITEM_ID, FROM_SITE, YYYYMMDD, QTY FROM GT_SSP0015_ROWDATA ORDER BY 1,2,3,4,5")
    rows = k.fetchall(); h = hashlib.md5(repr(rows).encode()).hexdigest()
    ws = sum(1 for r in rows if r[0] == 'WH_STOCK')
    print(f'arg16={real} {pkg:15} GT rows={len(rows)} WH_STOCK={ws} HASH {h}', flush=True)
    c.rollback(); c.close()
