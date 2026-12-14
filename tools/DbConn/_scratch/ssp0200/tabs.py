import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for f in ('PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW','PR_DM_SSP_CONFIRM_SYNC'):
    c.execute("select referenced_name,referenced_type from all_dependencies where owner='SCM_MGR' and name=:1 and referenced_type in ('TABLE','VIEW','PROCEDURE','PACKAGE','FUNCTION','SEQUENCE') and referenced_owner='SCM_MGR'",[f]); print(f,c.fetchall())
c.execute("select name,line,text from all_source where owner='SCM_MGR' and name='PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW' and regexp_like(text,'(INSERT +INTO|UPDATE |MERGE |DELETE |COMMIT|ROLLBACK|SAVEPOINT)','i') order by line")
for r in c.fetchall(): print(r[1],r[2].rstrip()[:130])
c.execute("select SCM_MGR.FN_GET_SSP_SITE_INFO('40','IM_US_TXT','SOLDTO_CODE'),SCM_MGR.FN_GET_SSP_SITE_INFO('40','IM_US_TXT','SHIPTO_CODE') from dual");print(c.fetchall())
