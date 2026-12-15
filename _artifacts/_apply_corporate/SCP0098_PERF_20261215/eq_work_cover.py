# 시험 행이 DAILY_CAPA 계산 경로(NO_WORK=0, 부하율·램프업·생산준비율 곱)에 닿았는지 적용 뒤 패키지로 셈
import sys, collections
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
import eq_work_rows
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
def daily(pkg):
    o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
    kw = dict(BASE); kw.update(P_LINE_ID='M6L28,M2C06', O_RC=o1, O_RESULT_CURSOR=o2)
    cur.callproc(pkg + '.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw)
    c = o1.getvalue(); n = [d[0] for d in c.description]
    return {(r[n.index('LINE_ID')], r[n.index('ITEM_ID')], r[n.index('MEASURE_UI')]): dict(zip(n, r)) for r in c}
base = daily('PKG_SCP0098_T')
eq_work_rows.insert(cur)
test = daily('PKG_SCP0098_T')
cx.rollback()
cnt = collections.Counter()
for k, r in test.items():
    if k[2] != 'DAILY_CAPA' or k not in base: continue
    for col, v in r.items():
        if col.startswith('D_') and v != base[k][col]:
            cnt[(k[0], 'zero' if v in ('0.000', '0') else 'changed')] += 1
print(dict(cnt))
