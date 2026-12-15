import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
for s in ('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR','ALTER SESSION DISABLE COMMIT IN PROCEDURE'): c.execute(s)
for div,grp in (('81','A'),('40','A'),('82','A'),('81','ALL'),('40','ALL'),('82','ALL')):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div,P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); rc[0].getvalue().fetchall()
    r=c.execute("select (select count(*) from GT_SCP0049_STD),(select count(*) from (select distinct DIVISION_ID,SITE_ID,PLANT_ID,FACTORY_ID,LINE_ID,OPERATION_ID,UPPER(ELECTRODE_TYPE) from GT_SCP0049_STD)),(select count(*) from GT_SCP0049_STD_ITEM) from dual").fetchone()
    print(div,grp,'STD',r[0],'STD_KEYS',r[1],'STD_ITEM',r[2],flush=True)
    cx.rollback()
