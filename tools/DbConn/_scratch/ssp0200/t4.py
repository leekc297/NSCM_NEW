from lib200 import *
c=conn(); k=c.cursor()
k.execute("select owner,table_owner,table_name,db_link from all_synonyms where synonym_name='XIF_ERP_SHIP_PLAN_CONFIRM_S_SN'"); print(k.fetchall())
k.execute("select count(*),count(case when confirm_id in "+str(tuple(CF+['C20261118221161','C20261118221166']))+" then 1 end) from XIF_ERP_SHIP_PLAN_CONFIRM_S_SN"); print('XIF 전체/시험 ID',k.fetchall())
k.execute("select * from SSP_ANL_SHIP_ERP_ERROR_CONFIRM where change_request_no like 'R20261214%'" ) if False else None
k.execute("select column_name,data_type from all_tab_columns where owner='SCM_MGR' and table_name='SSP_ANL_SHIP_ERP_ERROR_CONFIRM' order by column_id"); cols=k.fetchall(); print(cols)
W="creation_date>=trunc(sysdate) and created_by='minyonglee1' and e_message='TEST ERROR' and confirm_id='C20261109218938'"
k.execute("select * from SSP_ANL_SHIP_ERP_ERROR_CONFIRM where "+W); print(k.fetchall())
k.execute("delete SSP_ANL_SHIP_ERP_ERROR_CONFIRM where "+W); print('삭제',k.rowcount); assert k.rowcount==1; c.commit()
for t in('SSP_ANL_SHIP_CONFIRM','SSP_ANL_SHIP_CONFIRM_CHG_REQ','SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'):
    k.execute(f"select count(*) from {t} where change_req_no like 'R20261214%'"); print(t,k.fetchone())
k.execute("select column_name from all_tab_columns where table_name=(select table_name from all_synonyms where owner='SCM_MGR' and synonym_name='XIF_ERP_SHIP_PLAN_CONFIRM_S_SN' and rownum=1) order by column_id"); print([x[0] for x in k.fetchall()])
k.execute("select shipment_status,count(*) from ssp_anl_ship_confirm where shipment_status='D' group by shipment_status"); print(k.fetchall())
k.execute("select * from ssp_anl_ship_confirm_chg_req_de where rownum=1"); print([d[0] for d in k.description])
k.execute("select * from ssp_anl_ship_confirm_chg_req where rownum=1"); print([d[0] for d in k.description])
