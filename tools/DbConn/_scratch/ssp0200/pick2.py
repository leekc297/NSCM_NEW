import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
c.execute("""select confirm_id,division_id,item_id,from_site,to_site,yyyymmdd,qty,bod_id,route_id,incoterms,transport_mode,etd_date,eta_date,shipment_status,change_req_no,erp_so_no,attribute1,attribute10,last_updated_by from scm_mgr.ssp_anl_ship_confirm where erp_so_no in ('1200024306','1200024307','1400002087','1200024268') order by erp_so_no,confirm_id""")
print([d[0] for d in c.description]); [print(r) for r in c.fetchall()]
