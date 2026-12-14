import sys,re; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
O='C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/'
c=dbconn.connect('tobe').cursor()
for n in ('PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW','PR_DM_SSP_CONFIRM_SYNC','SCM_SSP_MAIL_SEND','SCM_SSP_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM'):
    c.execute("select text from all_source where owner='SCM_MGR' and name=:n order by line",n=n); t=''.join(r[0] for r in c.fetchall()); open(O+n+'.sql','w',encoding='utf-8').write(t)
    print('##',n,t.count('\n'), [(i+1,l.strip()[:90]) for i,l in enumerate(t.splitlines()) if re.match(r'\s*(COMMIT|ROLLBACK|SAVEPOINT|EXCEPTION|INSERT INTO|UPDATE |DELETE |MERGE )',l,re.I)][:40])
m=dbconn.connect('asis').cursor()
for n in ('PR_SSP_ANL_SHIP_CONFIRM_CHG_BATCH_NEW','SSP0200_SAVE_SHIPMENT_REQUEST_DRAFTING','PR_DM_SSP_CONFIRM_SYNC'):
    m.execute("select o.name, m.definition from sys.objects o join sys.sql_modules m on m.object_id=o.object_id where o.name like ?", ('%'+n+'%',))
    for nm,t in m.fetchall():
        open(O+'ASIS_'+nm+'.sql','w',encoding='utf-8').write(t); print('## ASIS',nm,t.count('\n'),[(i+1,l.strip()[:100]) for i,l in enumerate(t.splitlines()) if re.search(r'\b(COMMIT|ROLLBACK|BEGIN TRAN|SAVE TRAN|BEGIN TRY|BEGIN CATCH|XACT_ABORT|RETURN|@@TRANCOUNT)\b',l,re.I)][:40])
