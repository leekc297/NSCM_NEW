# -*- coding: utf-8 -*-
"""PR_SCP_ANL_PSI_GLOBAL_SMALL 계열 사내 실행, 문장별 소요(V$SQL 차이), 결과 점검값 뒤 ROLLBACK
사용: 80_small_run.py <프로시저명> <라벨> [반복=1]
인자 = 사내 계획 1470 (WEEKLY, 20261116, FN, 2회차, 모델링 1). 환경변수 CLOUDLIKE=1 이면 adaptive plans FALSE, 동적 표본 0
점검값 = SCP_ANL_PSI_GLOBAL_SMALL 해당 계획 행 수, DATE 형 뺀 전 컬럼 해시 합"""
import sys, os, time, datetime
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
name, label = sys.argv[1], sys.argv[2]
rep = int(sys.argv[3]) if len(sys.argv) > 3 else 1
PL = os.environ.get('SMALLPLAN', '20261116,1470,2,FN').split(',')   # 시작일, 계획 ID, 회차, 계획 유형
ARGS = ['WEEKLY', PL[0], PL[1], '1', PL[2], PL[3], '40::WEEKLY', '40', f'{PL[1]}::{PL[3]}::{PL[2]}', 'scp_batch']
t, c = P.connect(); t.call_timeout = 1800000; c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if os.environ.get('CLOUDLIKE'):
    c.execute("ALTER SESSION SET optimizer_adaptive_plans = FALSE"); c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")
    print('session adaptive_plans FALSE, dynamic_sampling 0')
c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name); pid = c.fetchone()[0]
c.execute("SELECT COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SCP_ANL_PSI_GLOBAL_SMALL' ORDER BY COLUMN_ID")
cols = [r[0] for r in c.fetchall() if r[1] not in ('DATE',) and not r[1].startswith('TIMESTAMP')]
CHK = ("SELECT COUNT(*), SUM(ORA_HASH(" + "||'|'||".join(f"TO_CHAR({x})" for x in cols) + ")) FROM SCP_ANL_PSI_GLOBAL_SMALL "
       "WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='" + PL[0] + "' AND PLAN_TYPE='" + PL[3] + "' AND SEQ=" + PL[2])
SQLQ = "SELECT SQL_ID, PROGRAM_LINE#, SUM(EXECUTIONS), SUM(ELAPSED_TIME), SUM(BUFFER_GETS), SUM(ROWS_PROCESSED), MAX(SUBSTR(SQL_TEXT,1,70)) FROM V$SQL WHERE PROGRAM_ID=:p GROUP BY SQL_ID, PROGRAM_LINE#"
def snap():
    c.execute(SQLQ, p=pid); return {(r[0], r[1]): r for r in c.fetchall()}
def stat(n):
    c.execute("SELECT S.VALUE FROM V$MYSTAT S JOIN V$STATNAME N ON N.STATISTIC#=S.STATISTIC# WHERE N.NAME=:n", n=n); return c.fetchone()[0]
c.execute(CHK); print(f"{label} {name} before {c.fetchone()}", flush=True)
for it in range(1, rep + 1):
    s0 = snap(); g0 = stat('session logical reads'); r0 = stat('redo size')
    ts = time.time(); st = datetime.datetime.now()
    o = c.var(int)
    c.callproc(name, ARGS + [o])
    sec = time.time() - ts
    g1 = stat('session logical reads'); r1 = stat('redo size'); s1 = snap()
    print(f"{label} #{it} start {st:%H:%M:%S} sec {sec:.1f} O_RETURN {o.getvalue()} gets {g1-g0} redo {r1-r0}", flush=True)
    c.execute(CHK); print(f"  after  {c.fetchone()}", flush=True)
    rows = []
    for k, v in s1.items():
        b = s0.get(k)
        de = v[2] - (b[2] if b else 0); dt = (v[3] - (b[3] if b else 0)) / 1e6; dg = v[4] - (b[4] if b else 0); dr = v[5] - (b[5] if b else 0)
        if de > 0: rows.append((dt, k[1], v[0], de, dg, dr, v[6]))
    for dt, ln, sid, de, dg, dr, tx in sorted(rows, reverse=True)[:15]:
        print(f"  line {ln:>5} {sid} exec {de} sec {dt:8.1f} gets {dg:>12} rows {dr:>10} {tx}", flush=True)
t.rollback(); print('  rollback', datetime.datetime.now().strftime('%H:%M:%S'), flush=True)
c.execute(CHK); print(f"  after rollback {c.fetchone()}", flush=True)
