import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
for st in ('CAPA','EXCEL'):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]; kw=dict(BASE); kw.update(P_SEARCH_TYPE=st,P_USER_AUTH='SCM PI ADMIN' if st=='EXCEL' else 'ADMIN',P_USER_ID='minyonglee1' if st=='EXCEL' else None,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=kw); x=rc[0].getvalue()
    print(st,len(x.description),','.join(d[0] for d in x.description)); x.fetchall()
cx.rollback()
