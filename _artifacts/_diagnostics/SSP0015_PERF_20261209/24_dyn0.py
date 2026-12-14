# -*- coding: utf-8 -*-
"""SSP0015 조회 버튼 프로시저 측정 · 사내 ZIOUI1 (GT 만 씀). 커서 여러 개 → 커서별 행 수, 전체 해시
  python -u 03b_measure.py LABEL PKG COND [REPEAT]"""
import sys, time, hashlib, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent; U = 'minyonglee1'
CONDS = {  # 12-09 15:58~15:59 사용자 로컬 조회(LOG_SEQ 7503845, 7503847), 12-04 16:05 PACKER(7480494)
 'PSI': ('P_SSP0015_GET_SHIPMENT_PSI', ['40', '', '', '20261121', 'SP', '20261121', '20261222', U, 'N', 'SSP0015', 'Shipment PSI(Mobility & IT)', 'F', '1', 'N', 'N', 'Y', 'N'], 3),
 'PSI4': ('P_SSP0015_GET_SHIPMENT_PSI', ['40', '', '', '20261204', 'SP', '20261204', '20270104', U, 'N', 'SSP0015', 'Shipment PSI(Mobility & IT)', 'F', '1', 'N', 'N', 'Y', 'N'], 3),
 'CMT': ('P_SSP0015_GET_SHIPMENT_PSI_COMMENTS', ['40', '20261121', '', '', '20261121', '20261222'], 2),
 'PK':  ('P_SSP0015_GET_SHIPMENT_PSI_PACKER', ['40', '', '', '20261120', 'SP', '20261119', '20261220', U, 'N', 'SSP0015', 'Shipment PSI(Packer)', 'F', '1', 'N', 'N', 'Y', 'N'], 1),
}
label, pkg, cond = sys.argv[1:4]; rep = int(sys.argv[4]) if len(sys.argv) > 4 else 2
proc, args, nc = CONDS[cond]
c = oracledb.connect(*[], **dict(zip(('user', 'password', 'dsn'), ora.conn_info()))); c.call_timeout = 1500000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
import os; cur.execute(f"ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING={os.environ.get('DS','2')}"); print('DS', os.environ.get('DS','2'))
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SID') FROM DUAL"); db, sid = cur.fetchone(); assert db == 'ZIOUI1'
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", n=pkg); oid = cur.fetchone()[0]
SNAP = "SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"
def snap():
    cur.execute(SNAP, o=oid); return {(r[0], r[1]): r[2:] for r in cur.fetchall()}
print(f'[{label}] {pkg}.{proc} {cond} SID={sid} ARGS={args}', flush=True)
for i in range(1, rep + 1):
    s0 = snap(); rcs = [cur.var(oracledb.CURSOR) for _ in range(nc)]
    t0 = time.time(); cur.callproc(f'{pkg}.{proc}', [None if a == '' else a for a in args] + rcs); t1 = time.time()
    parts, info = [], []
    for j, rc in enumerate(rcs, 1):
        r = rc.getvalue(); cols = [x[0] for x in r.description]; rows = r.fetchall()
        txt = '\n'.join(['\t'.join(cols)] + ['\t'.join('' if v is None else str(v) for v in row) for row in rows]); parts.append(txt)
        info.append(f'RC{j}={len(rows)}'); (H / f'out_{label}_{cond}_RC{j}.tsv').write_text(txt, encoding='utf-8')
    t2 = time.time(); allt = '\n#RC#\n'.join(parts)
    print(f'#{i} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s TOTAL {t2-t0:.2f}s {" ".join(info)} HASH {hashlib.md5(allt.encode()).hexdigest()}', flush=True)
    s1 = snap(); diff = []
    for k, v in s1.items():
        b = s0.get(k, (0, 0, 0, 0)); de = (v[0] or 0) - (b[0] or 0)
        if de > 0: diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
    diff.sort(reverse=True)
    for x in diff[:10]: print(f'   {x[0]:8.2f}s L{x[1]:<5} {x[2]} exec={x[3]} rows={x[4]} gets={x[5]}')
