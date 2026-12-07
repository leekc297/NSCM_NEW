"""S0 원문 새로 읽기: PR_SCP_XLS_PSI_GLOBAL_SMALL 과 원문 안에서 부르는 SCM_MGR 프로시저"""
import sys, os, re
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
t, c = P.connect(); t.call_timeout = 60000
def fetch(name):
    c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS, OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE IN ('PROCEDURE','FUNCTION')", n=name)
    meta = c.fetchone()
    if not meta: return None
    c.execute("SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE=:t ORDER BY LINE", n=name, t=meta[2])
    rows = c.fetchall(); txt = ''.join(r[1] or '' for r in rows)
    c.execute("SELECT SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE=:t", n=name, t=meta[2])
    h = c.fetchone()[0]
    open(os.path.join(D, name + '.ASIS.sql'), 'w', encoding='utf-8', newline='').write(txt)
    print(name, 'lines', len(rows), 'ddl', meta[0], meta[1], 'orahash', h, flush=True)
    return txt
txt = fetch('PR_SCP_XLS_PSI_GLOBAL_SMALL')
calls = sorted(set(re.findall(r'\b(PR_[A-Z0-9_]+)\s*\(', txt.upper())))
print('calls', calls)
for n in calls:
    if n not in ('PR_SCP_XLS_PSI_GLOBAL_SMALL',) and 'LOG' not in n:
        fetch(n)
for i, l in enumerate(txt.split('\n'), 1):
    u = l.upper()
    if re.search(r'\bCOMMIT\b|AUTONOMOUS|PKG_SEND_MAIL|EXECUTE IMMEDIATE|#LINELOAD|GT_XGLS_LINELOAD', u):
        print('mark %d: %s' % (i, l.strip()[:150]))
c.execute("""SELECT * FROM (SELECT TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI:SS'), LOG_TYPE, SUBSTR(DESCRIPTION,1,100) FROM SCM_MGR.SCM_SYS_LOG_BATCH
             WHERE PROGRAM_NAME='PR_SCP_XLS_PSI_GLOBAL_SMALL' AND CREATION_DATE > SYSDATE - 60 ORDER BY CREATION_DATE DESC) WHERE ROWNUM <= 20""")
print('--- corp log'); [print(r) for r in c.fetchall()]
