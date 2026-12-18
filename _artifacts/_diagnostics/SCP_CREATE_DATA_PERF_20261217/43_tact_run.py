# -*- coding: utf-8 -*-
"""TACT_TIME 계열 프로시저를 사내에서 실행, 문장별 소요(V$SQL 차이), 결과 점검값 계산 뒤 ROLLBACK
사용: 43_tact_run.py <프로시저명> <라벨> [division=40] [plan_id=1463] [반복=1, 한 트랜잭션]
점검값 = 사업부 행 수, 시각 열(CREATION_DATE, LAST_UPDATE_DATE) 뺀 전 컬럼 해시 합, TACT_TIME 합"""
import sys, time, datetime
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check'); import perf_check as P
name, label = sys.argv[1], sys.argv[2]
div = sys.argv[3] if len(sys.argv) > 3 else '40'; plan = sys.argv[4] if len(sys.argv) > 4 else '1463'
t, c = P.connect(); c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
import os
if os.environ.get("CLOUDLIKE"): c.execute("ALTER SESSION SET optimizer_adaptive_plans = FALSE"); c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0"); print("session adaptive_plans FALSE, dynamic_sampling 0")
c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name); pid = c.fetchone()[0]
SQLQ = "SELECT SQL_ID, PROGRAM_LINE#, EXECUTIONS, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED, SUBSTR(SQL_TEXT,1,60) FROM V$SQL WHERE PROGRAM_ID=:p"
def snap():
    c.execute(SQLQ, p=pid); return {(r[0], r[1]): r for r in c.fetchall()}
CHK = f"""SELECT COUNT(*), SUM(ORA_HASH(SCM_SITE_ID||'|'||OPERATION_ID||'|'||LINE_ID||'|'||ITEM_ID||'|'||YYYYMMDD||'|'||TO_CHAR(TACT_TIME)||'|'||CREATED_BY||'|'||LAST_UPDATED_BY||'|'||ATTRIBUTE1||'|'||ATTRIBUTE2||'|'||ATTRIBUTE3||'|'||ATTRIBUTE4||'|'||ATTRIBUTE5||'|'||ATTRIBUTE6||'|'||ATTRIBUTE7||'|'||ATTRIBUTE8||'|'||ATTRIBUTE9||'|'||ATTRIBUTE10)), SUM(TACT_TIME),
 SUM(CASE WHEN LAST_UPDATED_BY='EXCEPT' THEN 1 ELSE 0 END) FROM SCP_ANL_TACT_TIME WHERE DIVISION_ID=:d"""
def stat(n):
    c.execute("SELECT S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC#=S.STATISTIC# WHERE N.NAME=:n", n=n); return c.fetchone()[0]
rep = int(sys.argv[5]) if len(sys.argv) > 5 else 1
c.execute(CHK, d=div); before = c.fetchone(); print(f"{label} {name} before {before}")
for it in range(1, rep + 1):
    s0 = snap(); g0 = stat('session logical reads'); r0 = stat('redo size')
    ts = time.time(); st = datetime.datetime.now()
    o = c.var(int)
    c.callproc(name, ['X', '20261214', plan, 'X', '1', 'FN', 'M', div, 'E', 'scp_batch', o])
    el = time.time() - ts
    g1 = stat('session logical reads'); r1 = stat('redo size'); s1 = snap()
    c.execute(CHK, d=div); after = c.fetchone()
    print(f"{label}#{it} {name} start {st:%H:%M:%S} sec {el:.1f} O_RETURN {o.getvalue()} gets {g1-g0} redo {r1-r0}")
    print(f"  after  {after}")
    rows = []
    for k, r in s1.items():
        b = s0.get(k)
        de = r[3] - (b[3] if b else 0); dx = r[2] - (b[2] if b else 0)
        if dx > 0: rows.append((de, k[1], r[0], dx, r[4] - (b[4] if b else 0), r[5] - (b[5] if b else 0), r[6]))
    for de, ln, sid, dx, bg, rp, tx in sorted(rows, key=lambda x: x[1]):
        print(f"  line {ln:5} {sid} exec {dx} sec {de/1e6:8.1f} gets {bg:>12} rows {rp:>10} {tx}", flush=True)
t.rollback(); print('  rollback', datetime.datetime.now().strftime('%H:%M:%S'))
