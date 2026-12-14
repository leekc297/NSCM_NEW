import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for n in ('PR_SCM_SYS_LOG_BATCH','PR_SCM_SYS_LOG_BATCH_CALL_TRAN'):
    c.execute("select line,text from all_source where owner='SCM_MGR' and name=:n order by line",n=n)
    print('##',n)
    for l,t in c.fetchall():
        if any(k in t.upper() for k in('AUTONOMOUS','COMMIT','ROLLBACK','INSERT','EXCEPTION','WHEN','PROCEDURE')): print(l,t.rstrip()[:150])
c.execute("select name,line,text from all_source where owner='SCM_MGR' and name in (select referenced_name from all_dependencies where owner='SCM_MGR' and name='PKG_SSP0200' and referenced_type in('PROCEDURE','PACKAGE')) and regexp_like(upper(text),'^\\s*(COMMIT|ROLLBACK)|AUTONOMOUS')")
print(*[(a,b,t.strip()[:80]) for a,b,t in c.fetchall()],sep='\n')
c.execute("select mnu_btn_cd,sht_nm,call_sql_id,use_yn from scm_mgr.scm_adm_mnu_btn_mpg_m where mnu_id='SSP0200'") if False else None
