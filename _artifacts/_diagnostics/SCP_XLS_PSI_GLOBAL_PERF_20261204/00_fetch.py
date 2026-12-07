import sys, os, hashlib
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
t, c = P.connect()
for name in ['PR_SCP_XLS_PSI_GLOBAL', 'PR_SCP_XLS_PSI_GLOBAL_S']:
    c.execute("SELECT LAST_DDL_TIME, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name)
    meta = c.fetchone()
    c.execute("SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=name)
    rows = c.fetchall()
    txt = ''.join(r[1] or '' for r in rows)
    c.execute("SELECT SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=name)
    h = c.fetchone()[0]
    open(os.path.join(D, name + '.ASIS.sql'), 'w', encoding='utf-8', newline='').write(txt)
    print(name, 'lines', len(rows), 'ddl', meta, 'orahash', h)
