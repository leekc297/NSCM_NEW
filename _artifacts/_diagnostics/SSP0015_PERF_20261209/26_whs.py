# -*- coding: utf-8 -*-
"""PSI [I]WH_STOCK 적재문(사내 5166줄) 안 B, IA 뷰에 ROWNUM > 0 추가 -> 행마다 다시 계산하지 않게 함.
   python -u 26_whs.py VARIANT(B|BIA|NONE) : 현재 사내 본문을 기준으로 PKG_SSP0015_PT 생성"""
import sys, re, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent; var = sys.argv[1]
c = oracledb.connect(**dict(zip(('user','password','dsn'), ora.conn_info()))); k = c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def src(t):
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015' AND TYPE=:t ORDER BY LINE", t=t)
    return ''.join(r[0] for r in k).replace('\r', '')
spec, body = src('PACKAGE'), src('PACKAGE BODY')
M = '/* [E20261209-SSP0015WHS] 계획 행 수 추정과 무관하게 한 번만 계산 */'
RB_OLD = "                       AND V_REAL_FLAG = 'Y'\n                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.ITEM_ID, A.FROM_SITE, C.SEGMENT3) B\n"
RB_NEW = "                       AND V_REAL_FLAG = 'Y'\n                       AND ROWNUM > 0  " + M + "\n                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD, A.PLAN_TYPE, A.SEQ, A.ITEM_ID, A.FROM_SITE, C.SEGMENT3) B\n"
RI_OLD = "                       AND C.BASIS_YYYYMMDD  < V_DATA_END_YYYYMMDD\n                     GROUP BY H.DIVISION_ID, H.FROM_SITE, H.ITEM_ID, C.BASIS_YYYYMMDD) IA\n"
RI_NEW = "                       AND C.BASIS_YYYYMMDD  < V_DATA_END_YYYYMMDD\n                       AND ROWNUM > 0  " + M + "\n                     GROUP BY H.DIVISION_ID, H.FROM_SITE, H.ITEM_ID, C.BASIS_YYYYMMDD) IA\n"
pairs = {'B': [(RB_OLD, RB_NEW)], 'BIA': [(RB_OLD, RB_NEW), (RI_OLD, RI_NEW)], 'NONE': []}[var]
for o, n in pairs:
    cnt = body.count(o); print('match', cnt, o.strip()[:60]); assert cnt >= 1
    body = body.replace(o, n)
if var != 'NONE': (H / f'26_body_{var}.sql').write_text(body, encoding='utf-8')
ren = lambda s: re.sub(r'\bPKG_SSP0015\b', 'PKG_SSP0015_PT', s)
for ddl in (ren(spec), ren(body)):
    k.execute('CREATE OR REPLACE ' + ddl)
k.execute("SELECT TYPE, LINE, TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015_PT'"); e = k.fetchall(); print('errors', len(e), e[:3])
k.execute("SELECT OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015_PT'"); print(k.fetchall())
