# -*- coding: utf-8 -*-
"""근무 자료 경로 동등성: 같은 세션에서 SCP_MST_CAPA_WORK 시험 행 INSERT(커밋 안 함) -> 적용 전/후 패키지 결과 비교 -> ROLLBACK
  python eq_work.py [ds0]"""
import sys, json, datetime
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
from eq_check import BASE, run
LINES = [('40','HQ06','M2','A3000','M2C06'), ('40','NJ01','M6','A9000','M6L26'), ('40','NJ01','M6','A9000','M6L28'), ('40','NJ01','M6','A9000','M6L32')]
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
if len(sys.argv) > 1 and sys.argv[1] == 'ds0':
    cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
rows = []
d0 = datetime.date(2026, 12, 1)
NOWORK_VALS = [1, 0, 0.5555, 0.996, 1, None, 2]
for li, k in enumerate(LINES):
    for i in range(0, 62):
        d = (d0 + datetime.timedelta(days=i)).strftime('%Y%m%d')
        if (i + li) % 3 == 0:
            rows.append(k + ('NO_WORK', d, NOWORK_VALS[(i + li) % len(NOWORK_VALS)], 80 + li if d == '20261201' else None))
        if (i + li) % 4 == 1:
            rows.append(k + ('LOAD_RATE', d, 85.5 + li, None))
        if (i + li) % 5 == 2:
            rows.append(k + ('RAMP_UP', d, 0.9 - li / 10, None))
    if li != 3:
        rows.append(k + ('NO_WORK', '20261201', None, 70.25 + li)) if not any(r[:5] == k and r[5] == 'NO_WORK' and r[6] == '20261201' for r in rows) else None
cur.executemany("""insert into scp_mst_capa_work (division_id, plant_id, factory_id, operation_id, line_id, measure, yyyymmdd, value, prod_ready_rate,
                   created_by, creation_date, last_updated_by, last_update_date) values (:1,:2,:3,:4,:5,:6,:7,:8,:9,'EQTEST',sysdate,'EQTEST',sysdate)""", rows)
print('test rows', len(rows))
cases = [('W1_log', {}), ('W2_line', dict(P_LINE_ID='M6L28,M2C06'))]
out = {}
for name, ov in cases:
    kw = dict(BASE); kw.update(ov)
    r = {pkg: run(cur, pkg, kw) for pkg in ('PKG_SCP0098', 'PKG_SCP0098_T')}
    a, b = r['PKG_SCP0098'], r['PKG_SCP0098_T']
    same = all(a[f] == b[f] for f in ('rows','cols','nonnull','names','hash_order','hash_sorted','result'))
    out[name] = dict(same=same, before=a, after=b)
    print(name, 'same', same, 'rows', a['rows'], 'nonnull', a['nonnull'], b['nonnull'], 'proc', a['proc_s'], b['proc_s'], 'fetch', a['fetch_s'], b['fetch_s'], flush=True)
# 시험 행이 실제 결과에 반영됐는지(값 칸에 0, Y 가 있는지) 확인
o1 = cur.var(dbconn.oracledb.DB_TYPE_CURSOR) if hasattr(dbconn, 'oracledb') else None
cx.rollback()
cur.execute("select count(*) from scp_mst_capa_work where created_by='EQTEST'"); print('after rollback EQTEST rows', cur.fetchone()[0])
json.dump(out, open('eq_work%s.json' % ('_ds0' if len(sys.argv) > 1 else ''), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
