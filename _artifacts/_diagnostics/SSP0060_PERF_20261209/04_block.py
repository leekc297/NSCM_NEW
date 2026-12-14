# -*- coding: utf-8 -*-
"""점검 쿼리 [U4-1] 블록을 그대로 실행(새 세션, NLS 변경 없음) + 문장별 소요 · 사내 ZIOUI1, 회차 끝 rollback
  python -u 04_block.py REPEAT [NLS]"""
import sys, time, re, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
F = pathlib.Path(r"C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0060/UI_속도점검_SSP0060_20261209_1743.sql").read_text(encoding='utf-8').split('\n')
blk = '\n'.join(F[154:219]).rstrip().rstrip('/')
assert blk.startswith('DECLARE') and blk.rstrip().endswith('END;'), blk[-30:]
rep = int(sys.argv[1]); nls = len(sys.argv) > 2
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if nls: cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
if len(sys.argv) > 3: cur.execute("ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING=0"); print("DS=0")
cur.execute("SELECT VALUE FROM NLS_SESSION_PARAMETERS WHERE PARAMETER IN ('NLS_LANGUAGE','NLS_SORT','NLS_COMP','NLS_DATE_FORMAT')"); print('NLS', cur.fetchall())
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060' AND OBJECT_TYPE='PACKAGE BODY'"); oid = cur.fetchone()[0]
SNAP = "SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"
def snap():
    cur.execute(SNAP, o=oid); return {(r[0], r[1]): r[2:] for r in cur.fetchall()}
cur.callproc('DBMS_OUTPUT.ENABLE', [None])
for i in range(1, rep + 1):
    s0 = snap(); t0 = time.time(); cur.execute(blk); t1 = time.time(); c.rollback()
    lv = cur.var(str); st = cur.var(int); out = []
    while True:
        cur.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
        if st.getvalue() != 0: break
        out.append(lv.getvalue())
    print(f'#{i} {t1-t0:.2f}s', ' | '.join(out), flush=True)
    s1 = snap(); diff = []
    for k, v in s1.items():
        b = s0.get(k, (0, 0, 0, 0)); de = (v[0] or 0) - (b[0] or 0)
        if de > 0: diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
    diff.sort(reverse=True)
    for x in diff[:10]: print(f'   {x[0]:8.2f}s L{x[1]:<5} {x[2]} exec={x[3]} rows={x[4]} gets={x[5]}')
