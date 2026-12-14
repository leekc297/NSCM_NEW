from lib200 import *
c=conn(); k=c.cursor()
for f in ('SCM_SSP_ANL_SHIP_ERP_ERROR_CONFIRM','SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM'):
    k.execute("select text from all_source where owner='SCM_MGR' and name=:1 and regexp_like(text,'(INSERT +INTO|UPDATE +[A-Z]|DELETE +[A-Z]|COMMIT|PR_|MERGE)','i') order by line",[f]); print(f,[r[0].strip()[:110] for r in k.fetchall()])
    k.execute("select distinct referenced_name,referenced_type from all_dependencies where owner='SCM_MGR' and name=:1 and referenced_owner='SCM_MGR'",[f]); print(k.fetchall())
k.execute("select distinct column_name,table_name from all_tab_columns where owner='SCM_MGR' and table_name='XIF_ERP_SHIP_PLAN_CONFIRM_S_SN' and column_name in ('IFSEQNO','TRANSFER_FLAG','ATTRIBUTE1','CREATION_DATE','LAST_UPDATE_DATE','INTERFACE_DATE','SHIPMENT_STATUS','E_TYPE','E_MESSAGE')"); print(k.fetchall())
