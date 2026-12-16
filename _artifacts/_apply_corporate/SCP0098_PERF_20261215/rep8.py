import sys, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
pkg=sys.argv[1]; n=int(sys.argv[2])
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if 'ds0' in sys.argv: cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
for i in range(n):
    o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
    kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
    t0=time.time(); cur.callproc(pkg+'.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); t1=time.time()
    c=o1.getvalue(); c.arraysize=2000; r=c.fetchall(); t2=time.time(); cx.commit()
    print(i, pkg, 'proc', round(t1-t0,2), 'fetch', round(t2-t1,2), 'sum', round(t2-t0,2), len(r), flush=True)
