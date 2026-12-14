# -*- coding: utf-8 -*-
import re, pathlib, datetime, sys
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
V1 = pathlib.Path(r"C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0015_PERF_CLOUD_20261209/A_DB/10_PATCH.sql")
s = V1.read_text(encoding='utf-8')
a = (H/'a_proc.sql').read_text(encoding='utf-8')
i = s.index('  PROCEDURE A(P_OLD'); j = s.index('\nBEGIN\n  DBMS_LOB.CREATETEMPORARY')
s = s[:i] + a.rstrip('\n') + s[j:]
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k = c.cursor()
k.execute("SELECT TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0015' AND OBJECT_TYPE='PACKAGE BODY'")
ddl = k.fetchone()[0]
k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0015' AND TYPE='PACKAGE BODY' ORDER BY LINE")
body = ''.join(r[0] for r in k.fetchall())
tobe2 = (H.parent/'PKG_SSP0015.BODY.TOBE2.sql').read_text(encoding='utf-8')
print('corp body == TOBE2', body.replace('\r','') == tobe2.replace('\r',''))
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
lines = s.split('\n')
lines[0] = f'-- SOURCE-FRESH: SCM_MGR.PKG_SSP0015 PACKAGE BODY LAST_DDL={ddl} FETCHED={now} DB=ZIOUI1'
lines[1] = '-- PKG_SSP0015 조회 속도 개선(PACKAGE BODY 1개) v2. 바꿀 곳 5곳을 먼저 전부 확인함. 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 아무것도 바꾸지 않고 멈춤'
s = '\n'.join(lines)
s = s.replace("'원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄을 회신'", "'원문이 기준과 달라 멈춤. 바꾼 객체 0개. 위 [중지] 줄과 05_SOURCE_DUMP 결과 파일을 회신'")
(H/'10_PATCH.sql').write_text(s, encoding='utf-8', newline='\n')
print('written', len(s.split('\n')), 'lines')
