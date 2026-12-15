import sys,time; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
kw=dict(BASE); kw.update(P_DIVISION_ID='81',P_GROUP='ALL',O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); rc[0].getvalue().fetchall()
for t in ('GT_SCP0049_LTY_NX','GT_SCP0049_ALL_NX'):
    r=c.execute(f"select count(*), count(distinct yyyymmdd), count(distinct yyyymm) from {t}").fetchone()+c.execute(f"select count(*) from (select distinct DIVISION_ID,SITE_ID,PLANT_ID,FACTORY_ID,LINE_ID,ELECTRODE_TYPE,OPERATION_ID,LOSS_CODE,ITEM_ID,LANE_QTY,YYYYMM from {t})").fetchone()
    print(t,'rows',r[0],'days',r[1],'months',r[2],'month-level keys',r[3])
print(c.execute("select loss_code,count(*) from GT_SCP0049_LTY_NX group by loss_code order by 2 desc").fetchall()[:12])
cx.rollback()
