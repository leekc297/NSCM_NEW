# -*- coding: utf-8 -*-
"""[E20261209-SSP0060ESS] PKG_SSP0060 BODY 사내 ZIOUI1 적용. FRESH-GATE(DB 원문 == ASIS) 통과 때만 컴파일"""
import sys, time, hashlib, pathlib; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
def body():
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE='PACKAGE BODY' ORDER BY LINE"); return ''.join(r[0] for r in k.fetchall())
md5 = lambda s: hashlib.md5(s.encode('utf-8')).hexdigest()
rd = lambda f: open(H/f, encoding='utf-8', newline='').read(); asis = rd('PKG_SSP0060.BODY.TOBE1.sql'); tobe = rd('PKG_SSP0060.BODY.TOBE.sql')
cur = body(); print('FRESH-GATE DB', md5(cur), 'ASIS', md5(asis), 'TOBE', md5(tobe))
if cur == tobe: print('이미 TOBE 적용됨'); sys.exit(0)
if cur != asis: print('FRESH-GATE 실패: DB 원문이 ASIS 와 다름. 중단'); sys.exit(2)
k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"); inv0 = k.fetchone()[0]
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); t=time.time(); k.execute('CREATE OR REPLACE ' + tobe); print('compile %.1fs' % (time.time()-t))
k.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060'"); print(k.fetchall())
k.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060'"); print('ALL_ERRORS', k.fetchone()[0])
print('DB == TOBE', body() == tobe)
k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"); print('SCM_MGR INVALID 전/후', inv0, k.fetchone()[0])
