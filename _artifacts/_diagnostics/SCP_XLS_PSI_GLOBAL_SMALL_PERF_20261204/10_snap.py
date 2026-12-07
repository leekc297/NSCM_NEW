"""사내 원문 줄 수, 글자 수, 해시 조회(리허설 전후 대조). 사용: python 17_snap.py <라벨>"""
import sys, os, hashlib
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
t, c = P.connect(); t.call_timeout = 60000
D = os.path.dirname(os.path.abspath(__file__))
for n in ('PR_SCP_XLS_PSI_GLOBAL_SMALL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S'):
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=n)
    rows = [r[0] or '' for r in c.fetchall()]
    txt = ''.join(rows)
    c.execute("SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=n)
    asis = open(os.path.join(D, n + '.ASIS.sql'), encoding='utf-8', newline='').read()
    print(sys.argv[1], n, c.fetchone()[0], 'lines', len(rows), 'chars', len(txt), 'md5', hashlib.md5(txt.encode()).hexdigest(), 'eqASIS', txt == asis, 'LINELOAD', '[E20261204-LINELOAD]' in txt, 'DS2', '[E20261204-DS2]' in txt)
