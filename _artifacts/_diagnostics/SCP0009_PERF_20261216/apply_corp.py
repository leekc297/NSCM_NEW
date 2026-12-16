import sys, io, hashlib
sys.path.insert(0, '_artifacts/_diagnostics'); sys.stdout.reconfigure(encoding='utf-8')
import ora, oracledb
D = '_artifacts/_diagnostics/SCP0009_PERF_20261216/'
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); cur = c.cursor()
cur.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'), STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0009' AND OBJECT_TYPE='PACKAGE BODY'")
ddl = cur.fetchone(); print('FRESH-GATE LAST_DDL', ddl)
cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009' AND TYPE='PACKAGE BODY' ORDER BY LINE")
live = ''.join(r[0] for r in cur.fetchall())
base = io.open(D + 'body_before.sql', encoding='utf-8').read()
norm = lambda s: '\n'.join(x.rstrip() for x in s.replace('\r', '').split('\n')).strip()
same = norm(live) == norm(base)
print('원문 같음', same, len(live.split('\n')))
if not same or ddl[0] != '2026-12-15 22:16:22':
    print('중단: 받은 뒤 원문 바뀜'); sys.exit(1)
after = io.open(D + 'body_after.sql', encoding='utf-8').read()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
cur.execute('CREATE OR REPLACE ' + after.strip())
cur.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0009'")
print('상태', cur.fetchall())
cur.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009'"); print('오류', cur.fetchone()[0])
cur.execute("SELECT COUNT(*), MAX(LINE) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009' AND TYPE='PACKAGE BODY' AND TEXT LIKE '%E20261216-SCP0009WKUPD%'"); print('표시 줄', cur.fetchone())
cur.execute("SELECT COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009' AND TYPE='PACKAGE BODY'"); print('본문 줄', cur.fetchone()[0])
cur.execute("SELECT OWNER, OBJECT_NAME FROM ALL_OBJECTS WHERE OBJECT_NAME LIKE 'PKG_SCP0009_Z%'"); print('사본 남음', cur.fetchall())
