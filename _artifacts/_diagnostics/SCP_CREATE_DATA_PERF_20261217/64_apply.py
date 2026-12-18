# -*- coding: utf-8 -*-
"""사내 ZIOUI1 프로시저 원문 적용 도구
  python 64_apply.py <NAME> <src 파일 이름>     예) PR_SCP_ANL_TACT_TIME PR_SCP_ANL_TACT_TIME.TOBE.sql
  python 64_apply.py mkcloud                     src/PR_SCP_ANL_TACT_TIME.CLOUDLIKE.sql 생성(사내 원문에서 3절 조건 2줄 뺌,
                                                 클라우드 실행 문장 b4rmhypwckb2p 와 같은 문장) + 그 판에 교체 11곳 적용본 CLOUDLIKE_TOBE 생성
  python 64_apply.py drop <TABLE>                SCM_MGR 표 삭제(GT, ZB 정리용)
"""
import sys, pathlib, datetime, runpy
sys.path.insert(0, r'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
now = lambda: datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

def state(c, n):
    c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=n)
    m = c.fetchone()
    c.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n", n=n)
    c2 = c.fetchone()[0]
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=n)
    return m, c2, ''.join(r[0] or '' for r in c.fetchall()).replace('\r', '').rstrip()

if sys.argv[1] == 'mkcloud':
    a = (H / 'src' / 'PR_SCP_ANL_TACT_TIME.ASIS.sql').read_text(encoding='utf-8')
    COND = "                  AND (   A.YYYYMMDD        < V_BUCKET_YYYYMM0 || '01'\n                       OR A.LAST_UPDATED_BY <> 'EXCEPT')\n"
    assert a.count(COND) == 1
    cl = a.replace(COND, '')
    (H / 'src' / 'PR_SCP_ANL_TACT_TIME.CLOUDLIKE.sql').write_text(cl, encoding='utf-8', newline='')
    g = runpy.run_path(str(H / '52_build_tact.py'), run_name='__x__')
    t = cl
    for o, x in g['R']:
        assert t.count(o) == 1, o[:60]
        t = t.replace(o, x)
    (H / 'src' / 'PR_SCP_ANL_TACT_TIME.CLOUDLIKE_TOBE.sql').write_text(t, encoding='utf-8', newline='')
    print('CLOUDLIKE', cl.count('\n') + 1, 'CLOUDLIKE_TOBE', t.count('\n') + 1)
    sys.exit()

tt, c = P.connect()
if sys.argv[1] == 'drop':
    tb = sys.argv[2]
    c.execute("SELECT COUNT(*) FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t", t=tb)
    if c.fetchone()[0]:
        c.execute(f'DROP TABLE SCM_MGR.{tb} PURGE'); print(now(), 'drop', tb)
    else:
        print(now(), 'none', tb)
    sys.exit()

n, f = sys.argv[1], sys.argv[2]
src = (H / 'src' / f).read_text(encoding='utf-8').replace('\r', '')
import re
assert re.match(r'PROCEDURE\s+"?' + n + r'\b', src), '첫 줄 이름 다름'
b = state(c, n)
print(now(), 'before', b[0], 'err', b[1], 'cur==target', b[2] == src.rstrip())
# FRESH-GATE : 적용 직전 DB 원문을 다시 읽어 알고 있는 판(사내 원문, 적용본, 리허설 판) 가운데 하나인지 확인. 모르는 판이면 덮어쓰지 않고 멈춤
known = {p.name: p.read_text(encoding='utf-8').replace('\r', '').rstrip() for p in (H / 'src').glob(f'{n}.*.sql')}
hit = [k for k, v in known.items() if v == b[2]]
assert hit, f'FRESH-GATE 불일치 {n} : DB 원문이 src 의 어느 판과도 다름'
print(now(), 'FRESH-GATE ok', hit)
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.execute('CREATE OR REPLACE ' + src)
a = state(c, n)
print(now(), 'after', a[0], 'err', a[1], 'cur==target', a[2] == src.rstrip())
assert a[1] == 0 and a[0][0] == 'VALID' and a[2] == src.rstrip()
