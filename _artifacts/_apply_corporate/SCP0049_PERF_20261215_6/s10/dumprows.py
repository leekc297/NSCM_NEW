import sys,decimal; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
for grp in ('A','ALL'):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID='81',P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); cur=rc[0].getvalue(); cur.arraysize=2000
    cols=[d[0] for d in cur.description]
    with open(f'js/r81_{grp}.tsv','w',encoding='utf-8') as f:
        f.write('\t'.join(cols)+'\n')
        for r in cur:
            f.write('\t'.join('\x01' if v is None else ('#'+str(v) if isinstance(v,(int,float,decimal.Decimal)) else str(v).replace('\t',' ').replace('\n',' ')) for v in r)+'\n')
    cx.commit(); print(grp,'done')
