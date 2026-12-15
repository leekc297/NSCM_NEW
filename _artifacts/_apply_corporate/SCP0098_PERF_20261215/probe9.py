import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098_T.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw)
for q in ["select count(*) from gt_scp0098_capa_ymd_calc",
          "select count(*) from gt_scp0098_capa_ymd_calc a where exists (select 1 from gt_scp0098_item_measure sa where sa.division_id=a.division_id and sa.plant_id=a.plant_id and sa.factory_id=a.factory_id and sa.operation_id=a.operation_id and sa.line_id=a.line_id and sa.item_id=a.item_id and sa.measure_ui=a.measure)",
          "select count(*), count(distinct division_id||plant_id||factory_id||operation_id||line_id||item_id) from gt_scp0098_meas_capa",
          "select count(*) from gt_scp0098_item_measure", "select count(*) from gt_scp0098_oee_term", "select count(*) from gt_scp0098_meas_work",
          "select duration from all_tables where owner='SCM_MGR' and table_name='GT_SCP0098_CAPA_YMD_CALC'"]:
    cur.execute(q); print(q[:60], cur.fetchall())
cx.rollback()
