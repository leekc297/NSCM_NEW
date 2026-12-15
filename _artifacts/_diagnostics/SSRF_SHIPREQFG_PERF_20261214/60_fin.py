import sys,pathlib
sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
t=dbconn.connect('tobe');c=t.cursor();c.callTimeout=60000
for n in('ZZ_SSRF_O','ZZ_SSRF_N'): c.execute('DROP PROCEDURE SCM_MGR.'+n)
c.execute("select count(*) from dba_objects where object_name like 'ZZ_SSRF%'");print('남은 시험 객체',c.fetchone()[0])
c.execute("select text from dba_source where owner='SCM_MGR' and name='PR_SSP_ANL_SHIP_REQ_FG' order by line");print('DB==TOBE',''.join(r[0] for r in c)==open('PR_SSP_ANL_SHIP_REQ_FG.TOBE.sql',encoding='utf-8',newline='').read())
c.execute("select name,status from (select object_name name,status from dba_objects where owner='SCM_MGR' and object_name in(select name from dba_dependencies where referenced_name='PR_SSP_ANL_SHIP_REQ_FG' and referenced_owner='SCM_MGR'))");print('부르는 객체',c.fetchall())
c.execute("select count(*) from scm_mgr.dm_pln_shipment_req");a=c.fetchone();c.execute("select count(*) from scm_mgr.scp_egn_otpt_sipm_m");print(a,c.fetchone())
