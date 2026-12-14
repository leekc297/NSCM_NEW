import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('tobe'); cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
procs = ['PR_SSP_STOCK_CREATE_FORCED','PR_SSP_ANL_SHIP_PLAN_40_BALANCE','PR_SSP_ANL_SHIP_CONFIRM_BATCH_40','PR_SSP_ANL_SHIP_PLAN_40','PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40','PR_SSP_ANL_INVENTORY_RAW','PR_SSP_PLN_SHIP_PLAN_CUTOFF','PR_SSP_ANL_SHIP_PLAN_CUTOFF','PR_SSP_ANL_SHIP_PLAN_EE','PR_SSP_ANL_SHIP_PLAN_P','PR_SSP_ANL_SHIP_CONFIRM_P','PR_SSP_ANL_SHIP_REQ_SEMI','PR_SSP_MAIL_SEND_BATCH_N']
for p in procs:
    r = q("select object_type, status, to_char(last_ddl_time,'YYYYMMDD HH24MISS') from all_objects where owner='SCM_MGR' and object_name=:1", p)
    a = q("select argument_name, in_out, data_type from all_arguments where owner='SCM_MGR' and object_name=:1 and package_name is null order by position", p)
    print(p, r, a)
print('-- usages')
for p in ['PR_SSP_PLN_SHIP_PLAN_CUTOFF','PR_SSP_ANL_SHIP_PLAN_CUTOFF','PR_SSP_ANL_SHIP_PLAN_40','PR_SSP_ANL_SHIP_PLAN_EE','PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40','PR_SSP_ANL_SHIP_REQ_SEMI','PR_SSP_STOCK_CREATE_FORCED']:
    rows = q("select line, text from all_source where owner='SCM_MGR' and name=:1 and (upper(text) like '%SCP_ANL_PRODUCTION_PLAN%' or upper(text) like '%SCP_ANL_SHIPMENT_PLAN_SEMI%' or regexp_like(upper(text),'(^|[^_A-Z])PR_SSP_[A-Z0-9_]+')) order by line", p)
    print('##', p, len(rows))
    for l,t in rows: print('  ', l, t.rstrip()[:170])
