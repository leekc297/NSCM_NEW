# -*- coding: utf-8 -*-
"""쉬는 세션이 있을 때 10_PATCH 리허설(클라우드 06 회신 3번 상태 재현: DBeaver 세션 INACTIVE 가 TACT_TIME 참조)
세션 X : TACT_TIME 을 사업부 'ZZ'(행 없음)로 실행 뒤 ROLLBACK, 연결 유지 → 10_PATCH 실행 → [적용] 이 나와야 함
FRESH-GATE : 시작 전 TACT_TIME DB 원문 = 사내 원문(ASIS)"""
import sys, subprocess, datetime, pathlib
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
now = lambda: datetime.datetime.now().strftime('%H:%M:%S')
N = 'PR_SCP_ANL_TACT_TIME'
ty, y = P.connect()
y.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=N)
db = ''.join(r[0] or '' for r in y.fetchall()).replace('\r', '').rstrip()
assert db == (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '').rstrip(), 'FRESH-GATE 불일치'
print(now(), 'FRESH-GATE ok TACT_TIME = ASIS', flush=True)
tx, x = P.connect(); tx.call_timeout = 120000
x.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
o = x.var(int)
x.callproc(N, ['X', '20261214', '1463', 'X', '1', 'FN', 'M', 'ZZ', 'E', 'scp_batch', o]); tx.rollback()
y.execute("""SELECT A.SID, S.STATUS FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
              WHERE A.OWNER='SCM_MGR' AND A.OBJECT=:n AND A.TYPE='PROCEDURE'""", n=N)
print(now(), 'V$ACCESS', y.fetchall(), flush=True)
r = subprocess.run([sys.executable, str(H / '31_sqlplus_test.py'), 'I5', '10_PATCH.sql'], capture_output=True, timeout=900)
out = r.stdout.decode('utf-8', 'replace')
for ln in out.splitlines():
    if any(k in ln for k in ('[사용 중]', '[건너뜀] PR', '[적용]', '[바꿀 곳]', 'ORA-', '원문 =', '=== 10', '확인 못함')):
        print('  ', ln[:160], flush=True)
tx.close(); print(now(), 'X 연결 닫음', flush=True)
