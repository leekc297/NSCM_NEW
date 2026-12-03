# -*- coding: utf-8 -*-
"""메인 SP 166행 앞 ERP 재고 점검 문장 후보 비교 (조회만) · 사내 ZIOUI1
법인 11개 × 후보 A~D, 소요·buffer gets·결과(>0 판정) 비교. 순서 효과를 보려고 A 를 처음과 끝에 두 번 잰다.
"""
import sys, time
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

CUT = '20261202'
COS = ['GM00', 'HD00', 'HG00', 'HM00', 'HQ00', 'MI00', 'NA00', 'NB00', 'NJ00', 'ST00', 'WA00']
BASE = "FROM SCM_DNM_STOCK_V WHERE CUTOFF_DATE = TO_DATE(:c, 'YYYYMMDD') AND COMPANY_ID = :co AND STOCK_TYPE = 'INVENTORY'"
ORG = " AND ORG_CUTOFF_DATE = TO_DATE(:c, 'YYYYMMDD') + 1"
V = {
    'A': f"SELECT COUNT(*) {BASE}",
    'B': f"SELECT COUNT(*) {BASE}{ORG}",
    'C': f"SELECT COUNT(*) FROM (SELECT 1 {BASE} AND ROWNUM = 1)",
    'D': f"SELECT COUNT(*) FROM (SELECT 1 {BASE}{ORG} AND ROWNUM = 1)",
}
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("SELECT SID FROM V$MYSTAT WHERE ROWNUM=1")
sid = cur.fetchone()[0]


def gets():
    cur.execute("SELECT s.VALUE FROM V$MYSTAT s JOIN V$STATNAME n ON n.STATISTIC#=s.STATISTIC# WHERE n.NAME='session logical reads'")
    return cur.fetchone()[0]


res = {}
for tag in ['A', 'B', 'C', 'D', 'A2']:
    sql = V[tag[0]]
    tot = 0
    for co in COS:
        g0 = gets(); t0 = time.time()
        cur.execute(sql, c=CUT, co=co)
        n = cur.fetchone()[0]
        el = time.time() - t0; g = gets() - g0
        tot += el
        res[(tag, co)] = n
        print(f"{tag} {co} cnt={n} gate={'Y' if n > 0 else 'N'} {el:.2f}s gets={g}", flush=True)
    print(f"== {tag} 합계 {tot:.1f}s", flush=True)
diff = [co for co in COS if any((res[('A', co)] > 0) != (res[(t, co)] > 0) for t in ['B', 'C', 'D'])]
cntdiff = [co for co in COS if res[('A', co)] != res[('B', co)]]
print('판정(>0) 차이 법인:', diff or '없음')
print('A·B 건수 차이 법인:', cntdiff or '없음')
