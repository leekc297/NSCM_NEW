# -*- coding: utf-8 -*-
"""2026-12-03 14:32:03 11_apply_tuning.py 가 스키마 지정 없이 만든 SYSTEM.PKG_SSP0045 본문(INVALID) 삭제 · SYSTEM 에 같은 이름 다른 객체가 없을 때만"""
import sys
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 60000
cur = c.cursor()
cur.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(CREATED,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SYSTEM' AND OBJECT_NAME='PKG_SSP0045'")
rows = cur.fetchall()
print('before', rows)
assert rows == [('PACKAGE BODY', 'INVALID', '2026-12-03 14:32:03')], rows
cur.execute("DROP PACKAGE BODY SYSTEM.PKG_SSP0045")
cur.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SYSTEM' AND OBJECT_NAME='PKG_SSP0045'")
print('after', cur.fetchone()[0])
