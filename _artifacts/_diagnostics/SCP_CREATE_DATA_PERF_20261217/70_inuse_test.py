# -*- coding: utf-8 -*-
"""10_PATCH 사용 중 확인 리허설(사내 ZIOUI1)
세션 B : SCP_ANL_TACT_TIME 사업부 40, 20261201 이후 1행 잠금(FOR UPDATE)
세션 A : PR_SCP_ANL_TACT_TIME 실행 → 1절 삭제가 B 의 잠금에서 기다림(프로시저 실행 중 상태). 호출 제한 90초 뒤 끊김, 서버가 되돌림
그동안 10_PATCH 실행 → [사용 중] 줄, ORA-20996 이 바로 나와야 함. 끝에 B ROLLBACK
FRESH-GATE : 시작 전 TACT_TIME DB 원문 = 사내 원문(ASIS) 확인"""
import sys, threading, time, subprocess, datetime, pathlib
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
now = lambda: datetime.datetime.now().strftime('%H:%M:%S')
N = 'PR_SCP_ANL_TACT_TIME'

tb, b = P.connect()
b.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=N)
db = ''.join(r[0] or '' for r in b.fetchall()).replace('\r', '').rstrip()
asis = (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
assert db == asis, 'FRESH-GATE 불일치 : TACT_TIME 이 사내 원문이 아님'
print(now(), 'FRESH-GATE ok TACT_TIME = ASIS', flush=True)
q = "SELECT COUNT(*) FROM V$ACCESS WHERE OWNER='SCM_MGR' AND OBJECT=:n AND TYPE='PROCEDURE'"
b.execute(q, n=N); print(now(), 'V$ACCESS 시작 전', b.fetchone()[0], flush=True)

b.execute("SELECT ROWID FROM SCM_MGR.SCP_ANL_TACT_TIME WHERE DIVISION_ID='40' AND YYYYMMDD >= '20261201' AND ROWNUM = 1 FOR UPDATE")
print(now(), 'B 잠금', b.fetchone(), flush=True)

res = {}
def run_a():
    ta, a = P.connect()
    ta.call_timeout = 90000
    a.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
    o = a.var(int)
    t0 = time.time()
    try:
        a.callproc(N, ['X', '20261214', '1463', 'X', '1', 'FN', 'M', '40', 'E', 'scp_batch', o])
        res['a'] = f'끝남 O_RETURN {o.getvalue()}'
        ta.rollback()
    except Exception as e:
        res['a'] = f'{str(e)[:80]}'
    res['sec'] = round(time.time() - t0, 1)
    try:
        ta.close()
    except Exception:
        pass
th = threading.Thread(target=run_a); th.start()
time.sleep(12)
b.execute(q, n=N); print(now(), 'V$ACCESS A 실행 중', b.fetchone()[0], flush=True)
t0 = time.time()
r = subprocess.run([sys.executable, str(H / '31_sqlplus_test.py'), 'I1', '10_PATCH.sql'], capture_output=True, timeout=600)
out = r.stdout.decode('utf-8', 'replace')
print(now(), f'10_PATCH 소요 {time.time() - t0:.1f}초', flush=True)
for ln in out.splitlines():
    if any(k in ln for k in ('[사용 중]', '[건너뜀] PR', '[적용]', '[바꿀 곳]', 'ORA-', '원문 =', '=== 10')):
        print('  ', ln[:160], flush=True)
th.join(120)
print(now(), 'A', res, flush=True)
tb.rollback(); print(now(), 'B ROLLBACK', flush=True)
b.execute(q, n=N); print(now(), 'V$ACCESS 끝', b.fetchone()[0], flush=True)
