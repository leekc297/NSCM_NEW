# -*- coding: utf-8 -*-
"""쉬는 세션(INACTIVE)이 V$ACCESS 에 남을 때 컴파일이 막히는지 사내 재현
세션 X : PR_SCP_ANL_TACT_TIME 을 사업부 'ZZ'(행 없음)로 실행 뒤 ROLLBACK, 연결은 열어 둠(클라우드 DBeaver 세션 3137 과 같은 상태)
세션 Y : V$ACCESS, V$SESSION 상태 조회
세션 Z : 같은 원문으로 CREATE OR REPLACE(호출 제한 60초). 60초 안에 끝나면 쉬는 세션은 컴파일을 막지 않음
FRESH-GATE : 시작 전 TACT_TIME DB 원문 = 사내 원문(ASIS)"""
import sys, time, datetime, pathlib
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
now = lambda: datetime.datetime.now().strftime('%H:%M:%S')
N = 'PR_SCP_ANL_TACT_TIME'
ty, y = P.connect()
y.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=N)
db = ''.join(r[0] or '' for r in y.fetchall()).replace('\r', '').rstrip()
asis = (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
assert db == asis, 'FRESH-GATE 불일치'
print(now(), 'FRESH-GATE ok TACT_TIME = ASIS', flush=True)

tx, x = P.connect(); tx.call_timeout = 120000
x.execute("SELECT SYS_CONTEXT('USERENV','SID') FROM DUAL"); xsid = int(x.fetchone()[0])
x.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
o = x.var(int); t0 = time.time()
x.callproc(N, ['X', '20261214', '1463', 'X', '1', 'FN', 'M', 'ZZ', 'E', 'scp_batch', o])
tx.rollback()
print(now(), f'X(SID {xsid}) 실행 끝 {time.time()-t0:.1f}초 O_RETURN {o.getvalue()}, 연결 유지', flush=True)
time.sleep(3)
Q = """SELECT A.SID, S.STATUS, A.OBJECT FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
        WHERE A.OWNER='SCM_MGR' AND A.OBJECT=:n AND A.TYPE='PROCEDURE'"""
y.execute(Q, n=N); print(now(), 'V$ACCESS', y.fetchall(), flush=True)

tz, z = P.connect(); tz.call_timeout = 60000
z.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
t0 = time.time()
try:
    tobe = (H / 'src' / f'{N}.TOBE.sql').read_text(encoding='utf-8').replace('\r', '')
    z.execute('CREATE OR REPLACE ' + tobe)  # 원문과 다른 글(적용본). 같은 글은 Oracle 이 컴파일을 생략함
    print(now(), f'Z 컴파일 끝 {time.time()-t0:.1f}초 (쉬는 세션 X 가 막지 않음)', flush=True)
except Exception as e:
    print(now(), f'Z 컴파일 실패 {time.time()-t0:.1f}초 {str(e)[:100]}', flush=True)
y.execute(Q, n=N); print(now(), 'V$ACCESS 컴파일 뒤', y.fetchall(), flush=True)
y.execute("SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=N); print(now(), 'TACT 상태', y.fetchone(), flush=True)
for c in (tx, tz):
    try:
        c.close()
    except Exception:
        pass
print(now(), 'X, Z 연결 닫음', flush=True)
