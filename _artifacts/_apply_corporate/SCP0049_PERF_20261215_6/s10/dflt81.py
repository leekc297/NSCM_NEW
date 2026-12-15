import sys,time; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
for grp,fr,to in (('ALL','202612','202612'),('ALL','202612','202612'),('A','202612','202612'),('ALL','202612','202712')):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID='81',P_GROUP=grp,P_FROM_YYYYMM=fr,P_TO_YYYYMM=to,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    t=time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); tp=time.time()-t
    cur=rc[0].getvalue(); cur.arraysize=1000; n=len(cur.fetchall()); tf=time.time()-t-tp
    cx.commit(); print(grp,fr,to,'cols',len(cur.description),'proc %.2fs fetch %.2fs rows %d'%(tp,tf,n),flush=True)
sid=c.execute("select sys_context('userenv','sid') from dual").fetchone()[0]
