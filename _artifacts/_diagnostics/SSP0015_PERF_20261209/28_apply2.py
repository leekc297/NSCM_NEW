# -*- coding: utf-8 -*-
"""[E20261209-SSP0015WHS] PSI WH_STOCK 적재문 B, IA 뷰 ROWNUM > 0. 기준 = TOBE(16:09 적용본), 결과 = TOBE2. FRESH-GATE 통과 때만 컴파일. 끝나면 PKG_SSP0015_PT 삭제"""
import sys, time, hashlib, pathlib; sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
c = oracledb.connect(**dict(zip(('user','password','dsn'), ora.conn_info()))); c.call_timeout = 120000; k = c.cursor()
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0] == 'ZIOUI1'
def body():
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015' AND TYPE='PACKAGE BODY' ORDER BY LINE"); return ''.join(r[0] for r in k.fetchall())
md5 = lambda s: hashlib.md5(s.encode('utf-8')).hexdigest()
base = open(H/'PKG_SSP0015.BODY.TOBE.sql', encoding='utf-8', newline='').read()
lf = base.replace('\r\n', '\n')
M = '/* [E20261209-SSP0015WHS] 계획 행 수 추정과 무관하게 한 번만 계산 */'
P = [("                       AND V_REAL_FLAG = 'Y'\n                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.ITEM_ID, A.FROM_SITE, C.SEGMENT3) B\n", 'B'),
     ("                       AND C.BASIS_YYYYMMDD  < V_DATA_END_YYYYMMDD\n                     GROUP BY H.DIVISION_ID, H.FROM_SITE, H.ITEM_ID, C.BASIS_YYYYMMDD) IA\n", 'IA')]
for o, nm in P:
    assert lf.count(o) == 1, nm
    first, rest = o.split('\n', 1); lf = lf.replace(o, first + '\n                       AND ROWNUM > 0  ' + M + '\n' + rest)
tobe2 = lf.replace('\n', '\r\n'); open(H/'PKG_SSP0015.BODY.TOBE2.sql', 'w', encoding='utf-8', newline='').write(tobe2)
cur = body(); print('FRESH-GATE DB', md5(cur), 'TOBE', md5(base), 'TOBE2', md5(tobe2))
n=lambda x: x.replace(chr(13),'')
print('정규화 비교 DB==TOBE', n(cur)==n(base))
if n(cur) == n(tobe2): print('이미 TOBE2'); sys.exit(0)
if n(cur) != n(base): print('FRESH-GATE 실패. 중단'); sys.exit(2)
k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"); inv0 = k.fetchone()[0]
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); t = time.time(); k.execute('CREATE OR REPLACE ' + tobe2); print('compile %.1fs' % (time.time() - t))
k.execute("SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015'"); print(k.fetchall())
k.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015'"); print('ALL_ERRORS', k.fetchone()[0])
print('DB == TOBE2(정규화)', n(body()) == n(tobe2))
k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"); print('SCM_MGR INVALID 전/후', inv0, k.fetchone()[0])
k.execute("DROP PACKAGE SCM_MGR.PKG_SSP0015_PT"); k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015_PT'"); print('PT 남은 객체', k.fetchone()[0])
