import sys,time; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
t=time.time()
for i in range(20): c.execute("select 1 from dual").fetchone()
print('RTT %.1fms'%((time.time()-t)/20*1000))
for asz in (100,1000,100,1000):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID='81',P_GROUP='A',O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    t=time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); tp=time.time()-t
    cur=rc[0].getvalue(); cur.arraysize=asz; cur.prefetchrows=asz; t=time.time(); n=len(cur.fetchall()); tf=time.time()-t
    cx.commit(); print('arraysize',asz,'proc %.2f fetch %.2f rows %d'%(tp,tf,n),flush=True)
