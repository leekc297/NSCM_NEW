# -*- coding: utf-8 -*-
"""PR_SCP_ANL_PSI_GLOBAL_SMALL 원문과 개선본(사본 ZT_PR_SCP_ANL_PSI_GLOBAL_SMALL) 결과 비교, 소요 측정
  python 92_small_ab.py <시작일,계획ID,회차,유형> [CLOUDLIKE]
  1. FRESH-GATE : 사내 원문 = src/…ASIS.sql 확인(다르면 중단)
  2. 사본 ZT_ 컴파일(개선본 TOBE), 오류 0 확인
  3. 원문 실행 → GT 3개, 최종 표 해시 → ROLLBACK, 사본 실행 → 같은 해시 → ROLLBACK
  4. 사본 삭제
"""
import sys, time, datetime, pathlib
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
N = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'; Z = 'ZT_PR_SCP_ANL_PSI_GLOBAL_SMALL'
PL = sys.argv[1].split(',')
ARGS = ['WEEKLY', PL[0], PL[1], '1', PL[2], PL[3], '40::WEEKLY', '40', f'{PL[1]}::{PL[3]}::{PL[2]}', 'scp_batch']
now = lambda: datetime.datetime.now().strftime('%H:%M:%S')
t, c = P.connect(); t.call_timeout = 1800000; c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if len(sys.argv) > 2 and sys.argv[2] == 'CLOUDLIKE':
    c.execute("ALTER SESSION SET optimizer_adaptive_plans = FALSE"); c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0"); print('CLOUDLIKE')

# 1. FRESH-GATE
c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=N)
cur = ''.join(r[0] or '' for r in c.fetchall()).replace('\r', '').rstrip()
asis = (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
v1 = (H / 'src' / f'{N}.TOBE_V1.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
assert cur in (asis, v1), 'FRESH-GATE 불일치 : 사내 원문이 src ASIS, TOBE_V1 어느 쪽과도 다름, 중단'
print(now(), 'FRESH-GATE 일치', 'ASIS' if cur == asis else 'TOBE_V1', len(cur), flush=True)

# 2. 사본 컴파일
tobe = (H / 'src' / f'{N}.TOBE.sql').read_text(encoding='utf-8')
head = tobe.split('\n', 1)
assert head[0].split()[0] == 'PROCEDURE' and head[0].split()[1] == N
zsrc = 'CREATE OR REPLACE PROCEDURE ' + Z + '\n' + head[1]
c.execute(zsrc)
c.execute("SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n ORDER BY SEQUENCE", n=Z)
err = c.fetchall()
if err:
    for e in err: print('ERR', e)
    c.execute('DROP PROCEDURE ' + Z); sys.exit(1)
print(now(), 'ZT 컴파일 오류 0', flush=True)

def hcols(tb, skip_date=True):
    c.execute("SELECT COLUMN_NAME, DATA_TYPE FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t ORDER BY COLUMN_ID", t=tb)
    cs = [r[0] for r in c.fetchall() if not (skip_date and (r[1] == 'DATE' or r[1].startswith('TIMESTAMP')))]
    return "SELECT COUNT(*), SUM(ORA_HASH(" + "||'|'||".join(f"TO_CHAR({x})" for x in cs) + ")) FROM " + tb
CHK = {tb: hcols(tb) for tb in ['GT_APGS_CELL_BOM_40', 'GT_APGS_TBL_SMALL_DIO', 'GT_APGS_PSI_GLOBAL_SMALL2']}
CHK['FINAL'] = hcols('SCP_ANL_PSI_GLOBAL_SMALL') + f" WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{PL[0]}' AND PLAN_TYPE='{PL[3]}' AND SEQ={PL[2]}"
SQLQ = "SELECT PROGRAM_LINE#, SUM(ELAPSED_TIME), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID=(SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:p AND OBJECT_TYPE='PROCEDURE') GROUP BY PROGRAM_LINE#"

def run(proc):
    c.execute(SQLQ, p=proc); s0 = {r[0]: r for r in c.fetchall()}
    ts = time.time(); o = c.var(int); c.callproc(proc, ARGS + [o]); sec = time.time() - ts
    c.execute(SQLQ, p=proc); s1 = {r[0]: r for r in c.fetchall()}
    res = {}
    for k, q in CHK.items():
        c.execute(q); res[k] = c.fetchone()
    top = sorted(((v[1] - (s0.get(k, (0, 0, 0))[1])) / 1e6, k, v[2] - s0.get(k, (0, 0, 0))[2]) for k, v in s1.items())[::-1][:8]
    t.rollback()
    print(now(), proc, f'sec {sec:.1f} O_RETURN {o.getvalue()}', flush=True)
    for k, v in res.items(): print('   ', k, v, flush=True)
    for d, ln, g in top: print(f'    line {ln:>5} sec {d:7.1f} gets {g}', flush=True)
    return res

try:
    a = run(N)
    b = run(Z)
    ok = all(a[k] == b[k] for k in CHK)
    for k in CHK: print('CMP', k, 'same' if a[k] == b[k] else 'DIFF', a[k], b[k])
    print('RESULT', 'SAME' if ok else 'DIFF', flush=True)
finally:
    c.execute('DROP PROCEDURE ' + Z); print(now(), 'ZT 삭제', flush=True)
