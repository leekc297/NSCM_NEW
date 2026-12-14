from lib200 import *
c=conn(); k=c.cursor()
k.execute("select distinct route_id,transport_mode,ssp_incoterms,bod_id,bod_valid_yn,priority,from_yyyymmdd,to_yyyymmdd from scp_mst_bod_n_v where division_id='40' and from_site='HQ06-E' and to_site='IM_US_TXT'"); print(*k.fetchall(),sep='\n')
k.execute("select confirm_id,requestor from ssp_anl_ship_confirm where confirm_id in (:1,:2)",CF); rq=k.fetchall(); print(rq)
s=state(c); print({t:(len(v[1]) if t!='REQ_CNT' else v) for t,v in s.items()}); assert not os.path.exists(SNAP); pickle.dump(s,open(SNAP,'wb'))
print('시작 하단',bottom(c))
