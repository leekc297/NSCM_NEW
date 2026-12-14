import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
T=['SSP_ANL_SHIP_PLAN_EE','SSP_ANL_SHIP_PLAN_SIMU_EE','SSP_ANL_SHIP_CONFIRM','SSP_ANL_SHIP_REQ_EE']
c=dbconn.connect('tobe');cur=c.cursor()
for t in T:
    cur.execute("select column_name from all_tab_columns where owner='SCM_MGR' and table_name=:1 order by column_id",[t]); print('ORA',t,[r[0] for r in cur.fetchall()])
cur.execute("select object_type,status from all_objects where owner='SCM_MGR' and object_name='FN_GET_ANL_SHIP_FROZEN_DAY_CNT'");print(cur.fetchall())
cur.execute("select company_id,plan_start_yyyymmdd,count(*),sum(qty) from ssp_anl_ship_plan_ee where measure='P_SHIP_PLAN_SIMU_ETD' and company_id in ('HQ00','NJ00') group by company_id,plan_start_yyyymmdd order by 2 desc,1 fetch first 6 rows only");print(cur.fetchall())
m=dbconn.connect('asis');mc=m.cursor()
for t in T:
    mc.execute("select column_name from information_schema.columns where table_name=? order by ordinal_position",t); print('MS',t,[r[0] for r in mc.fetchall()])
mc.execute("select top 6 company_id,plan_start_yyyymmdd,count(*),sum(qty) from ssp_anl_ship_plan_ee where measure='P_SHIP_PLAN_SIMU_ETD' and company_id in ('HQ00','NJ00') group by company_id,plan_start_yyyymmdd order by 2 desc,1");print(mc.fetchall())
