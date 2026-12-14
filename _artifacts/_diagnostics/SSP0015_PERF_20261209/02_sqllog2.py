# SCM_COM_SQL_LOG 인덱스는 LOG_SEQ 뿐 -> LOG_SEQ 범위로 뒤에서부터 끊어 읽음
import sys, time, re
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
u,p,d = ora.conn_info(); cn = oracledb.connect(user=u, password=p, dsn=d); c = cn.cursor(); c.call_timeout = 280000; c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
ROWS = int(sys.argv[1]) if len(sys.argv) > 1 else 1500000; STEP = 50000
c.execute("SELECT MAX(LOG_SEQ) FROM SCM_COM_SQL_LOG"); mx = c.fetchone()[0]
hi, low, t0, hits = mx, mx - ROWS, time.time(), []
while hi > low:
    lo = max(hi - STEP, low)
    c.execute("SELECT L.LOG_SEQ, TO_CHAR(L.CREATE_DATE,'YYYY-MM-DD HH24:MI:SS'), L.ELAPSED_MS, L.RESULT_COUNT, L.CREATED_BY, DBMS_LOB.SUBSTR(L.SQL_TEXT, 4000, 1) FROM SCM_COM_SQL_LOG L "
              "WHERE L.LOG_SEQ > :f AND L.LOG_SEQ <= :t AND L.SQL_ID = 'com.lgcns.nscm.callProc' AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG_SSP0015.%'", f=lo, t=hi)
    for r in c.fetchall():
        if 'GET_SHIPMENT_RESULT(' in r[5].upper() or 'GET_STOCK_LOCATION_DETAIL' in r[5].upper(): hits.append(r)
    hi = lo
    if (mx - hi) % 250000 == 0: print('[진행] %d/%d 행 · 후보 %d · %.0f초' % (mx - hi, ROWS, len(hits), time.time() - t0), flush=True)
print('MAX_SEQ', mx, '범위', low + 1, '~', mx, '후보', len(hits), '%.1f초' % (time.time() - t0))
for r in sorted(hits, key=lambda x: -(x[2] or 0))[:25]:
    print(r[0], r[1], r[2], 'ms rows=', r[3], r[4]); print('   ', re.sub(r'\s+', ' ', r[5])[:700])
