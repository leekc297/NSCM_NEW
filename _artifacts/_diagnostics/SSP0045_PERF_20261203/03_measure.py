# -*- coding: utf-8 -*-
"""PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST 조회 속도 측정 · 사내 ZIOUI1 (읽기 전용 · GT 만 씀)
  python -u 03_measure.py LABEL DIV OPGRP FROM TO [SITE] [ITEM]
출력: 전체 소요(호출 / 결과 FETCH), 결과 행 수·해시, PKG 문장별(V$SQL PROGRAM_LINE#) 소요 차이 상위,
      결과 전체 행을 out_<LABEL>.tsv 로 저장(개선 전후 비교용)
"""
import sys, time, hashlib, pathlib
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
label, div, opg, fr, to = sys.argv[1:6]
site = sys.argv[6] if len(sys.argv) > 6 else ''
item = sys.argv[7] if len(sys.argv) > 7 else ''
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 900000
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','SID') FROM DUAL")
db, sid = cur.fetchone()
assert db == 'ZIOUI1', db
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0045' AND OBJECT_TYPE='PACKAGE BODY'")
oid = cur.fetchone()[0]
SNAP = """SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS)
            FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"""


def snap():
    cur.execute(SNAP, o=oid)
    return {(r[0], r[1]): r[2:] for r in cur.fetchall()}


s0 = snap()
print(f'[{label}] SID={sid} DIV={div} OPG={opg} {fr}~{to} SITE={site!r} ITEM={item!r}', flush=True)
rc1 = cur.var(oracledb.CURSOR)
rc2 = cur.var(oracledb.CURSOR)
t0 = time.time()
cur.callproc('PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST',
             [div, opg, site or None, item or None, fr, to, 'SSP0045', 'Shipment Request', 'perf', 'F', rc1, rc2])
t1 = time.time()
r = rc1.getvalue()
cols = [x[0] for x in r.description]
rows = r.fetchall()
t2 = time.time()
res = rc2.getvalue().fetchall()
print(f'CALL {t1-t0:.1f}s  FETCH {t2-t1:.1f}s  TOTAL {t2-t0:.1f}s  rows={len(rows)} cols={len(cols)} result={res}', flush=True)
lines = ['\t'.join(cols)] + ['\t'.join('' if v is None else str(v) for v in row) for row in rows]
txt = '\n'.join(lines)
(HERE / f'out_{label}.tsv').write_text(txt, encoding='utf-8')
print('HASH', hashlib.md5(txt.encode()).hexdigest(), flush=True)
s1 = snap()
diff = []
for k, v in s1.items():
    b = s0.get(k, (0, 0, 0, 0))
    de = (v[0] or 0) - (b[0] or 0)
    if de > 0:
        diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
diff.sort(reverse=True)
print('== PKG 문장별 (초, 행, SQL_ID, 실행수, 처리행, buffer gets)')
for x in diff[:25]:
    print(f'{x[0]:8.2f}s  L{x[1]:<5} {x[2]}  exec={x[3]} rows={x[4]} gets={x[5]}')
print(f'합 {sum(x[0] for x in diff):.1f}s')
