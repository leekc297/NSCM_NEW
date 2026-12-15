# -*- coding: utf-8 -*-
"""SCP0049 클라우드 재현: 임시 표 되돌림 기록 위치(temp_undo_enabled)와 GT_SCP0049_ALL 인덱스 유무 비용 (사내 ZIOUI1)
세션마다 optimizer_dynamic_sampling 0. 사업부 40 묶음 ALL 2회 실행(1회 데움, 2회 측정).
시험 표 ZZ_GT49_NOIX, ZZ_GT49_IX 는 끝에 삭제한다."""
import sys, time, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
ST = ['session logical reads','db block changes','redo size','undo change vector size','CPU used by this session','temp space allocated (bytes)']
IXCOLS = 'DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID'
def stats(c):
    q = "select n.name, s.value from v$mystat s join v$statname n on n.statistic# = s.statistic# where n.name in (%s)" % ','.join("'%s'" % x for x in ST)
    return dict(c.execute(q).fetchall())
def diff(a, b): return {k: b[k] - a[k] for k in ST}
def run(c, kw):
    rc = [c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    p = dict(kw); p.update(O_RC=rc[0], O_RC2=rc[1], O_RC3=rc[2], O_RESULT_CURSOR=rc[3])
    t0 = time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=p); t1 = time.time()
    x = rc[0].getvalue(); x.arraysize = 2000; n = len(x.fetchall()); t2 = time.time()
    return n, round(t1 - t0, 2), round(t2 - t1, 2)
adm = dbconn.connect('tobe', write=True); a = adm.cursor()
for t in ('ZZ_GT49_NOIX', 'ZZ_GT49_IX'):
    try: a.execute('DROP TABLE SCM_MGR.%s PURGE' % t)
    except Exception: pass
    a.execute('CREATE GLOBAL TEMPORARY TABLE SCM_MGR.%s ON COMMIT PRESERVE ROWS AS SELECT * FROM SCM_MGR.GT_SCP0049_ALL WHERE 1 = 0' % t)
a.execute('CREATE INDEX SCM_MGR.ZZ_GT49_IX_I1 ON SCM_MGR.ZZ_GT49_IX (%s)' % IXCOLS)
out = {}
for mode in ('TRUE', 'FALSE'):
    cx = dbconn.connect('tobe', write=True); c = cx.cursor()
    c.execute('ALTER SESSION SET TEMP_UNDO_ENABLED = %s' % mode)
    c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
    c.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
    kw = dict(BASE); kw.update(P_DIVISION_ID='40', P_GROUP='ALL')
    run(c, kw); cx.rollback()
    s0 = stats(c); n, ps, fs = run(c, kw); s1 = stats(c)
    r = dict(rows=n, proc_s=ps, fetch_s=fs, stat=diff(s0, s1))
    for t in ('ZZ_GT49_NOIX', 'ZZ_GT49_IX'):
        s0 = stats(c); t0 = time.time()
        c.execute('INSERT INTO %s SELECT * FROM GT_SCP0049_ALL' % t); k = c.rowcount
        r[t] = dict(rows=k, sec=round(time.time() - t0, 2), stat=diff(s0, stats(c)))
    cx.rollback(); cx.close()
    out['temp_undo_' + mode] = r
    print(mode, json.dumps(r, ensure_ascii=False), flush=True)
for t in ('ZZ_GT49_NOIX', 'ZZ_GT49_IX'): a.execute('DROP TABLE SCM_MGR.%s PURGE' % t)
print('DROP OK')
open(r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_5/tu_test.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
