# BE(JDBC) 기본 fetch 10행과 큰 값 비교: 같은 세션 PKG 호출 뒤 O_RC 읽기 시간
import sys, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
for a in (10, 10, 100, 500, 2000):
    o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
    kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
    t0 = time.time(); cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); t1 = time.time()
    c = o1.getvalue(); c.arraysize = a; c.prefetchrows = a; n = len(c.fetchall()); t2 = time.time()
    cx.commit(); print('fetch', a, 'proc', round(t1-t0,2), 'read', round(t2-t1,2), n, flush=True)
cur.execute('delete from gt_scp0098_capa_ymd_calc'); cx.commit()
