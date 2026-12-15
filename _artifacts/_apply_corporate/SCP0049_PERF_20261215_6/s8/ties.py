import sys, oracledb, collections
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
K=['DIVISION_ID','COMPANY_ID','SITE_ID','PLANT_ID','FACTORY_ID','LINE_ID','OPERATION_ID','ELECTRODE_ORDER','ELECTRODE_TYPE','CATEGORY_ORDER','SORT_ORDER','CATEGORY_ID','ITEM_ID']
for div in ('81','40'):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div,P_GROUP='ALL',O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); cur=rc[0].getvalue(); names=[d[0] for d in cur.description]; rows=cur.fetchall()
    ix=[names.index(k) for k in K]
    g=collections.defaultdict(set)
    for r in rows: g[tuple(r[i] for i in ix)].add(r)
    tie=[v for v in g.values() if len(v)>1]
    print(div,'rows',len(rows),'keys',len(g),'tie groups(different rows, same sort key)',len(tie),'rows in ties',sum(len(v) for v in tie))
cx.rollback()
