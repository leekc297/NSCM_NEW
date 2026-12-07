"""사용: python 04_compile.py <파일> <객체명>  CREATE OR REPLACE 로 컴파일 뒤 STATUS, ALL_ERRORS 출력"""
import sys
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
f, name = sys.argv[1], sys.argv[2]
t, c = P.connect()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
txt = open(f, encoding='utf-8', newline='').read()
c.execute('CREATE OR REPLACE ' + txt)
c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=name)
print(name, c.fetchone())
c.execute("SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n", n=name)
e = c.fetchall(); print('errors', len(e))
for r in e: print(r)
c.execute("SELECT COUNT(*), SUM(ORA_HASH(TEXT)) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE'", n=name)
print('source', c.fetchone())
