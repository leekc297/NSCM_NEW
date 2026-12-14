import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
Q=["select change_req_no,confirm_id,valid_yn,created_by,creation_date,attribute1,attribute2 from ssp_anl_ship_confirm_chg_req_de where change_req_no='R20261106553042'",
"select confirm_id,shipment_status,change_req_no,last_updated_by,last_update_date from ssp_anl_ship_confirm where confirm_id in ('C20261105218221','C20261105218222','C20261105218373')",
"select confirm_id,e_message,created_by,creation_date from ssp_anl_ship_erp_error_confirm where confirm_id='C20261105218221'"]
for db in('tobe','asis'):
    try:
        c=dbconn.connect(db).cursor()
        for q in Q:
            c.execute(q.replace(' from ',' from SCM_MGR.') if db=='tobe' else q.replace(' from ',' from dbo.').replace(" where"," with(nolock) where")); print(db,*c.fetchall(),sep='\n  ')
    except Exception as e: print(db,'오류',str(e)[:300])
