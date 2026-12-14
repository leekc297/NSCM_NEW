# -*- coding: utf-8 -*-
"""PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN 속도 측정 · 사내 ZIOUI1 (읽기, 회차 끝 rollback)
  python -u 03_measure.py LABEL COND [REPEAT]
회차별 CALL/FETCH 소요, RC1·RC2 행 수, 정렬 해시, PROGRAM_LINE# 문장별 소요 상위"""
import sys, time, hashlib, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
HERE = pathlib.Path(__file__).resolve().parent
import os
U = 'minyonglee1'; PKGN = os.environ.get('PKGN', 'PKG_SSP0060'); PR = PKGN + '.P_SSP0060_GET_SHIPMENT_PLAN'
CONDS = {
 'GM2W': ['81_UC', 'GM00', '', '20261009', '20261009', '20261023', '', '', U, 'SSP0060', 'Shipment Plan', 'Y'],
 'GMNOW': ['81_UC', 'GM00', '', '20261209', '20261209', '20261231', '', '', U, 'SSP0060', 'Shipment Plan', 'Y'],
 'ALLNOW': ['81_UC', '', '', '20261209', '20261209', '20261231', '', '', U, 'SSP0060', 'Shipment Plan', 'Y'],
}
label, cond = sys.argv[1:3]; rep = int(sys.argv[3]) if len(sys.argv) > 3 else 2
if len(sys.argv) > 4: CONDS[cond] = sys.argv[4].split('|')
args = CONDS[cond]
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SID') FROM DUAL"); db, sid = cur.fetchone(); assert db == 'ZIOUI1', db
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", n=PKGN); oid = cur.fetchone()[0]
SNAP = "SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"
def snap():
    cur.execute(SNAP, o=oid); return {(r[0], r[1]): r[2:] for r in cur.fetchall()}
def dump(rc):
    r = rc.getvalue(); cols = [x[0] for x in r.description]; rows = r.fetchall()
    return '\n'.join(['\t'.join(cols)] + ['\t'.join('' if v is None else str(v) for v in row) for row in rows]), len(rows)
print(f'[{label}] {PR} {cond} SID={sid} ARGS={args}', flush=True)
for i in range(1, rep + 1):
    s0 = snap(); r1 = cur.var(oracledb.CURSOR); r2 = cur.var(oracledb.CURSOR)
    t0 = time.time(); cur.callproc(PR, [None if a == '' else a for a in args] + [r1, r2]); t1 = time.time()
    x1, n1 = dump(r1); x2, n2 = dump(r2); t2 = time.time(); c.rollback()
    for k, x in (('RC1', x1), ('RC2', x2)): (HERE / f'out_{label}_{cond}_{k}.tsv').write_text(x, encoding='utf-8')
    h = lambda x: hashlib.md5(x.encode()).hexdigest()[:12]
    hs = lambda x: hashlib.md5('\n'.join(sorted(x.split('\n')[1:])).encode()).hexdigest()[:12]
    print(f'#{i} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s TOTAL {t2-t0:.2f}s RC1={n1} {h(x1)}/{hs(x1)} RC2={n2} {h(x2)}/{hs(x2)}', flush=True)
    s1 = snap(); diff = []
    for k, v in s1.items():
        b = s0.get(k, (0, 0, 0, 0)); de = (v[0] or 0) - (b[0] or 0)
        if de > 0: diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
    diff.sort(reverse=True)
    for x in diff[:10]: print(f'   {x[0]:8.2f}s L{x[1]:<5} {x[2]} exec={x[3]} rows={x[4]} gets={x[5]}')
