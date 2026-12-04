# -*- coding: utf-8 -*-
"""PKG_SSP0045 DB 원문(ALL_SOURCE) 새로 조회 · 사내 ZIOUI1
  python -u 01_fetch.py  → PKG_SSP0045.SPEC.ASIS.sql / PKG_SSP0045.BODY.ASIS.sql + LAST_DDL_TIME
"""
import sys, pathlib, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

HERE = pathlib.Path(__file__).resolve().parent
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 60000
cur = c.cursor()
t = time.time()
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL")
print('DB', cur.fetchone()[0])
cur.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0045'")
for r in cur.fetchall():
    print(r)
for typ, fn in (('PACKAGE', 'SPEC'), ('PACKAGE BODY', 'BODY')):
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0045' AND TYPE=:t ORDER BY LINE", t=typ)
    txt = ''.join(r[0] for r in cur.fetchall())
    (HERE / f'PKG_SSP0045.{fn}.ASIS.sql').write_text(txt, encoding='utf-8', newline='')
    print(fn, 'lines', txt.count('\n'))
print(f'{time.time()-t:.1f}s')
