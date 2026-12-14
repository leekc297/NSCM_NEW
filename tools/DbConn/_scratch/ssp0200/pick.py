import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
def q(s,**b):
    try: c.execute(s,b); r=c.fetchall(); return [d[0] for d in c.description],r
    except Exception as e: return str(e)[:200],[]
print(q("select trigger_name,table_name,status from all_triggers where table_owner='SCM_MGR' and table_name in ('SSP_ANL_SHIP_CONFIRM','SSP_ANL_SHIP_CONFIRM_CHG_REQ','SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE','XIF_ERP_SHIP_PLAN_CONFIRM_S_SN')"))
print(q("select job_name,enabled,state,substr(job_action,1,150) from all_scheduler_jobs where owner='SCM_MGR' and enabled='TRUE'"))
print(q("select c.table_name,c.constraint_type,listagg(cc.column_name,',') within group(order by cc.position) from all_constraints c join all_cons_columns cc on cc.owner=c.owner and cc.constraint_name=c.constraint_name where c.owner='SCM_MGR' and c.constraint_type='P' and c.table_name in ('SSP_ANL_SHIP_CONFIRM','SSP_ANL_SHIP_CONFIRM_CHG_REQ','SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE','XIF_ERP_SHIP_PLAN_CONFIRM_S_SN') group by c.table_name,c.constraint_type"))
print('drafts by user',q("""select d.last_updated_by,count(*),max(d.change_req_no) from scm_mgr.ssp_anl_ship_confirm_chg_req_de d join scm_mgr.ssp_anl_ship_confirm c on c.confirm_id=d.confirm_id and c.change_req_no=d.change_req_no and c.shipment_status='D' where d.valid_yn='Y' and d.attribute1='Y' group by d.last_updated_by"""))
print('multi SO',*q("""select * from (select c.division_id,c.from_site,c.erp_so_no,count(*) n,count(distinct c.to_site) ts,min(c.yyyymmdd),max(c.yyyymmdd),listagg(c.shipment_status,',') within group(order by c.confirm_id) st
 from scm_mgr.ssp_anl_ship_confirm c where c.erp_so_no is not null and c.yyyymmdd>='20261101' and c.shipment_status='C' group by c.division_id,c.from_site,c.erp_so_no having count(*) between 2 and 5 order by max(c.yyyymmdd) desc) where rownum<=10"""),sep='\n')
