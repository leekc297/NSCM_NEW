import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw)
o1.getvalue().close()
for q in ["select measure, count(*), count(distinct yyyymmdd), count(distinct basis_yyyymmdd) from GT_SCP0098_DAILYCAPA_DAY group by measure",
          "select count(*) from (select distinct division_id,plant_id,factory_id,operation_id,line_id from GT_SCP0098_MEAS_CAPA)",
          "select count(*), count(distinct yyyymm) from GT_SCP0098_MEAS_CAPA",
          "select (select count(*) from GT_SCP0098_MEAS_WORK),(select count(*) from GT_SCP0098_MEAS_CAPA_NOWORK),(select count(*) from GT_SCP0098_PROD_READY_RATE) from dual",
          "select column_name from all_tab_columns where owner='SCM_MGR' and table_name='GT_SCP0098_DAILYCAPA_DAY' order by column_id"]:
    cur.execute(q); print(q[:60], cur.fetchall())
