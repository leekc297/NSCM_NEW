from lib200 import *
k=conn().cursor()
k.execute("""select case when r.valid_yn='N' then 'CANCEL' else 'ERP_FAIL' end kd,e.attribute2,count(*),count(distinct e.change_req_no) from ssp_anl_ship_confirm_chg_req_de e,ssp_anl_ship_confirm_chg_req r where r.change_req_no=e.change_req_no and e.valid_yn='N' and e.creation_date>=date'2026-09-01' group by case when r.valid_yn='N' then 'CANCEL' else 'ERP_FAIL' end,e.attribute2"""); print(*k.fetchall(),sep='\n')
