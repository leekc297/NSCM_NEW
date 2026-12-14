"""S0 원문 새로 읽기 + S1 사내 실행 이력. 사용: python 00_fetch.py"""
import sys, os
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
t, c = P.connect()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
for name in ['PR_SCP_ANL_PSI_PRODUCTION', 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF']:
    c.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name)
    meta = c.fetchone()
    c.execute("SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=name)
    rows = c.fetchall()
    c.execute("SELECT SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=name)
    h = c.fetchone()[0]
    open(os.path.join(D, name + '.ASIS.sql'), 'w', encoding='utf-8', newline='').write(''.join(r[1] or '' for r in rows))
    print(name, 'lines', len(rows), 'ddl', meta, 'orahash', h)
    c.execute("SELECT ARGUMENT_NAME, IN_OUT, DATA_TYPE, POSITION FROM ALL_ARGUMENTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND PACKAGE_NAME IS NULL ORDER BY POSITION", n=name)
    print('  args', c.fetchall())
    c.execute("""SELECT * FROM (SELECT TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI:SS'), LOG_TYPE, SUBSTR(DESCRIPTION,1,150), CREATED_BY
                 FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME=:n ORDER BY CREATION_DATE DESC) WHERE ROWNUM<=60""", n=name)
    for r in c.fetchall(): print('  log', ' | '.join('' if v is None else str(v) for v in r))
    c.execute("SELECT NAME, TYPE FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND REFERENCED_NAME=:n", n=name)
    print('  callers', c.fetchall())
