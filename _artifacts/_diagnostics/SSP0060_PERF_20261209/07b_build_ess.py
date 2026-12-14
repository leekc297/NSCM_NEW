# -*- coding: utf-8 -*-
"""[E20261209-SSP0060ESS] TOBE1 + 1.BOH 문장의 ESS Packer 분기 2곳: 뷰 → 같은 원문 인라인 뷰 + A.CUTOFF_DATE = V_BOH_DATE + 1
뷰 원문 = 실행 때 사내 ZIOUI1 ALL_VIEWS 에서 새로 읽음 → ESS_VIEW.sql 저장, md5 출력"""
import sys, pathlib, hashlib, re, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); k = c.cursor()
k.execute("SELECT TEXT FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME='SSP_DNM_ESS_PACKER_STOCK_V'"); vt = k.fetchone()[0]
(H / 'ESS_VIEW.sql').write_text(vt, encoding='utf-8', newline='')
print('VIEW md5', hashlib.md5(vt.encode('utf-8')).hexdigest(), 'len', len(vt))
vt = vt.rstrip().rstrip(';')
TAIL = "   AND A.CUTOFF_DATE <= TRUNC(SYSDATE)"
assert vt.endswith(TAIL), vt[-80:]
ind = ' ' * 22
body = '\n'.join(ind + ln if ln.strip() else ln for ln in vt.split('\n'))
inl = ("                  FROM (/* [E20261209-SSP0060ESS] SSP_DNM_ESS_PACKER_STOCK_V 원문 + 기준일 조건(뷰 CUTOFF_DATE = A.CUTOFF_DATE - 1) */\n"
       + body + "\n" + ind + "   AND A.CUTOFF_DATE = V_BOH_DATE + 1   /* XA.CUTOFF_DATE = V_BOH_DATE 와 같은 조건, 인덱스로 읽음 */\n"
       + "                       ) XA")
src = (H / 'PKG_SSP0060.BODY.TOBE1.sql').read_text(encoding='utf-8')
O = "                  FROM SSP_DNM_ESS_PACKER_STOCK_V XA"
L = src.split('\n'); idx = [i for i, ln in enumerate(L) if ln == O]
print('occurrences', [i + 1 for i in idx]); assert len(idx) == 2 and all(2290 < i < 2360 for i in idx)
for i in idx: L[i] = inl
tobe = '\n'.join(L)
(H / 'PKG_SSP0060.BODY.TOBE.sql').write_text(tobe, encoding='utf-8', newline='')
spec = (H / 'PKG_SSP0060.SPEC.ASIS.sql').read_text(encoding='utf-8')
(H / 'PT_BODY.sql').write_text('CREATE OR REPLACE ' + tobe.replace('PKG_SSP0060', 'PKG_SSP0060_PT'), encoding='utf-8')
print('TOBE lines', tobe.count('\n'))
