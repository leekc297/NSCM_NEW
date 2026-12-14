# -*- coding: utf-8 -*-
"""PKG_SSP0060(현재) ↔ PKG_SSP0060_PT(수정본) 메인 조회 결과 전 행 비교 + 소요 · 사내 ZIOUI1, 회차마다 rollback
  python -u 09_compare.py [ORIG_PKG]"""
import sys, time, hashlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
U = 'minyonglee1'; ORIG = sys.argv[1] if len(sys.argv) > 1 else 'PKG_SSP0060'
def a(dv, co, ps, fr, to, site='', item='', pl='', rf='Y'): return [dv, co, site, ps, fr, to, item, pl, U, 'SSP0060', 'Shipment Plan', rf]
CASES = {
 'WA_1203': a('81', 'WA00', '20261203', '20261203', '20261217'),
 'WA_1209M': a('81', 'WA00', '20261209', '20261201', '20261231'),
 'WA_1209N': a('81', 'WA00', '20261209', '20261201', '20261231', rf='N'),
 'MI82': a('82', 'MI00', '20261209', '20261201', '20261231'),
 'NJ40': a('40', 'NJ00', '20261209', '20261201', '20261231'),
 'HQ40': a('40', 'HQ00', '20261209', '20261201', '20261231'),
 'GM_1009': a('81_UC', 'GM00', '20261009', '20261009', '20261023'),
 'GM_1209': a('81_UC', 'GM00', '20261209', '20261201', '20261231'),
 'MI81': a('81', 'MI00', '20261125', '20261125', '20261225'),
 'HQ82': a('82', 'HQ00', '20261209', '20261201', '20261231'),
}
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert cur.fetchone()[0] == 'ZIOUI1'
def run(pkg, args):
    r1 = cur.var(oracledb.CURSOR); r2 = cur.var(oracledb.CURSOR); t = time.time()
    cur.callproc(f'{pkg}.P_SSP0060_GET_SHIPMENT_PLAN', [None if x == '' else x for x in args] + [r1, r2])
    out = []
    for r in (r1, r2):
        rc = r.getvalue(); rows = rc.fetchall()
        out.append(('\t'.join(x[0] for x in rc.description), [tuple(rw) for rw in rows]))
    el = time.time() - t; c.rollback(); return out, el
bad = 0
for name, args in CASES.items():
    o, eo = run(ORIG, args); n, en = run('PKG_SSP0060_PT', args)
    same = o == n
    ss = all(sorted(map(repr, x[1])) == sorted(map(repr, y[1])) and x[0] == y[0] for x, y in zip(o, n))
    bad += 0 if same else 1
    h = lambda z: hashlib.md5(repr(z).encode()).hexdigest()[:10]
    print(f'{name:9} RC1 {len(o[0][1]):5}/{len(n[0][1]):5} RC2 {len(o[1][1]):4}/{len(n[1][1]):4} 순서포함일치={same} 정렬일치={ss} 현재 {eo:.2f}s 수정 {en:.2f}s hash {h(o)} {h(n)}', flush=True)
print('불일치', bad, '/', len(CASES))
