import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); 
try: c.timeout = 60
except Exception: pass
cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
print('db', q("select db_name(), @@version")[0][0], q("select @@servername"))
names = ['PR_SSP_ANL_SHIP_PLAN_40_BALANCE','PR_SSP_ANL_SHIP_CONFIRM_BATCH_40','PR_SSP_ANL_SHIP_PLAN_40','PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40','PR_SSP_ANL_INVENTORY_RAW','PR_SSP_PLN_SHIP_PLAN_CUTOFF','PR_SSP_ANL_SHIP_PLAN_EE','PR_SSP_ANL_SHIP_PLAN_P','PR_SSP_ANL_SHIP_CONFIRM_P','PR_SCM_MST_PLAN','PR_SSP_PLN_SHIP_PLAN_81_82','PR_SSP_STOCK_CREATE_FORCED',
 'SCM_SYS_LOG_BATCH','SCM_MST_PLAN','SSP_DNM_GMES_STOCK_40','SCM_ADM_LOOKUP_MASTER_DETAIL','SSP_DNM_OWMS_STOCK','SCM_STOCK_H','SSP_ANL_OWMS_STOCK_C2','SSP_DNM_GMES_STOCK_EE','SSP_DNM_OWMS_STOCK_EE','SSP_DNM_IWMS_STOCK_EE','SCM_SYS_LOOKUP_VALUE','SCM_DNM_SCS_STOCK','SSP_ANL_SHIP_PLAN_40','SSP_ANL_SHIP_PLAN_C','SSP_MST_SHIP_PLAN_SCHEDULE','SSP_ANL_SHIP_PLAN_EE','SSP_ANL_SHIP_PLAN_P','SCP_ANL_PRODUCTION_PLAN','SCP_ANL_SHIPMENT_PLAN_SEMI']
for n in names:
    r = q("select s.name, o.type_desc, convert(varchar(19), o.modify_date, 120) from sys.objects o join sys.schemas s on s.schema_id=o.schema_id where o.name=?", n)
    syn = q("select base_object_name from sys.synonyms where name=?", n)
    p = q("select p.name, type_name(p.user_type_id), p.is_output from sys.parameters p join sys.objects o on o.object_id=p.object_id where o.name=? order by p.parameter_id", n)
    print(n, r, syn, p)
