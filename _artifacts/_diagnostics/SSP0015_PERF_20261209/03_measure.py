# -*- coding: utf-8 -*-
"""PKG_SSP0015 조회 2종 속도 측정 · 사내 ZIOUI1 (읽기 전용)
  python -u 03_measure.py LABEL PKG COND [REPEAT]
  COND = SR_LOG / SR_ALL / SR_M1 / SD_LOG / SD_DBL ...  (아래 CONDS)
같은 세션에서 REPEAT 회 호출. 회차별 CALL/FETCH 소요, 행 수, 전 행 md5, PROGRAM_LINE# 문장별 소요 상위
"""
import sys, time, hashlib, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
HERE = pathlib.Path(__file__).resolve().parent
SR = 'P_SSP0015_GET_SHIPMENT_RESULT'; SD = 'P_SSP0015_GET_STOCK_LOCATION_DETAIL'
U = 'minyonglee1'
CONDS = {
 # 로그 6848651 (11-20 09:39) 그대로
 'SR_LOG': (SR, ['40', '', '', '20261111', '20261119', 'E,O', U, '', 'N', 'N', 'N', 'N', 'Y', 'Y', '20261010']),
 # 로그 6848874 그대로
 'SR_LOGP': (SR, ['40', '', '', '20261111', '20261119', 'P,S', U, '', 'N', 'N', 'N', 'N', 'Y', 'Y', '20261009']),
 # 유형 전체(P_TYPE 빈 값) 1개월
 'SR_M1': (SR, ['40', '', '', '20261101', '20261130', '', U, '', 'N', 'N', 'N', 'N', 'Y', 'Y', '20261101']),
 # 구 버전(P_REAL_FLAG N) 1개월
 'SR_M1N': (SR, ['40', '', '', '20261101', '20261130', '', U, '', 'N', 'N', 'N', 'N', 'Y', 'N', '20261101']),
 # 로그 6848863 그대로
 'SD_LOG': (SD, ['40', '', '', '', '20261009', 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'N', 'N', 'N', 'N', 'Y']),
 'SD_HQ': (SD, ['40', 'HQ00', '', '', '20261203', 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'N', 'N', 'N', 'N', 'Y']),
 'SD_HQI': (SD, ['40', 'HQ00', '', 'MPP,RET', '20261203', 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'N', 'N', 'N', 'N', 'Y']),
 'SD_HQM': (SD, ['40', 'HQ00', '', '', '20261203', 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'Y', 'N', 'N', 'N', 'N']),
 'SD_DBL': (SD, ['40', 'HQ00', 'A010', 'MPPACE23A81N', '20261203', 'Y', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'N', 'N', 'N', 'N', 'Y']),
 'SD_NOW': (SD, ['40', '', '', '', '20261205', 'N', 'KO', 'SSP0015', 'Stock Location Detail', 'F', U, 'N', 'N', 'N', 'N', 'Y']),
}
label, pkg, cond = sys.argv[1:4]; rep = int(sys.argv[4]) if len(sys.argv) > 4 else 2
if len(sys.argv) > 5: CONDS[cond] = (CONDS[cond][0], sys.argv[5].split('|'))
proc, args = CONDS[cond]
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SID') FROM DUAL"); db, sid = cur.fetchone(); assert db == 'ZIOUI1', db
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", n=pkg); oid = cur.fetchone()[0]
SNAP = "SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"
def snap():
    cur.execute(SNAP, o=oid); return {(r[0], r[1]): r[2:] for r in cur.fetchall()}
print(f'[{label}] {pkg}.{proc} {cond} SID={sid} ARGS={args}', flush=True)
for i in range(1, rep + 1):
    s0 = snap(); rc = cur.var(oracledb.CURSOR)
    t0 = time.time(); cur.callproc(f'{pkg}.{proc}', [None if a == '' else a for a in args] + [rc]); t1 = time.time()
    r = rc.getvalue(); cols = [x[0] for x in r.description]; rows = r.fetchall(); t2 = time.time()
    txt = '\n'.join(['\t'.join(cols)] + ['\t'.join('' if v is None else str(v) for v in row) for row in rows])
    (HERE / f'out_{label}_{cond}.tsv').write_text(txt, encoding='utf-8')
    print(f'#{i} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s TOTAL {t2-t0:.2f}s rows={len(rows)} HASH {hashlib.md5(txt.encode()).hexdigest()} SORTED {hashlib.md5(chr(10).join(sorted(txt.split(chr(10))[1:])).encode()).hexdigest()}', flush=True)
    s1 = snap(); diff = []
    for k, v in s1.items():
        b = s0.get(k, (0, 0, 0, 0)); de = (v[0] or 0) - (b[0] or 0)
        if de > 0: diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
    diff.sort(reverse=True)
    for x in diff[:8]: print(f'   {x[0]:8.2f}s L{x[1]:<5} {x[2]} exec={x[3]} rows={x[4]} gets={x[5]}')
