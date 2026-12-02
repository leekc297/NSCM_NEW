import sys,time
sys.path.insert(0,'tools/DbConn')
from dbconn import connect
cx=connect('tobe')
cx.call_timeout=60000
cu=cx.cursor()
def q(n,s,b=None,lim=80):
    t=time.time()
    try:
        cu.execute(s,b or {})
        rs=cu.fetchall()
        print(f"== {n}: {time.time()-t:.1f}s rows={len(rs)}")
        print([c[0] for c in cu.description])
        for r in rs[:lim]:
            print([ (str(x.read())[:1500] if hasattr(x,'read') else x) for x in r])
    except Exception as e: print(f"== {n}: {time.time()-t:.1f}s ERR {e}")
q('who',"select sys_context('userenv','service_name'),sys_context('userenv','server_host'),sysdate from dual")
q('objs',"select owner,object_name,object_type,status,last_ddl_time from dba_objects where object_name in('PKG_SSP0046','PKG_DMF0045') order by 1,2,3")
q('errors',"select owner,name,type,line,position,text from dba_errors where name='PKG_SSP0046'")
q('menu',"select * from scm_mgr.scm_adm_mnu_m where mnu_id like '%SSP0046%' or mnu_url like '%SSP0046%' or upper(mnu_nm) like '%SHIPMENT REQUEST%'")
for t in ('SCM_ADM_MNU_BTN_MPG_M','SCM_ADM_PROC_M','SCM_ADM_API_M'):
    q('cols '+t,"select column_name,data_type from dba_tab_columns where owner='SCM_MGR' and table_name=:t order by column_id",{'t':t})
q('btn',"select b.mnu_id,b.btn_id,b.api_id from scm_mgr.scm_adm_mnu_btn_mpg_m b where b.mnu_id='SSP0046'")
q('syslog',"select * from scm_mgr.scm_com_sys_log where mnu_id='SSP0046' order by log_seq desc fetch first 15 rows only",lim=15)
q('syslog cols',"select column_name from dba_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SYS_LOG'")
q('sqllog cols',"select column_name,data_type from dba_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SQL_LOG'")
q('grants',"select grantee,privilege from dba_tab_privs where table_name='PKG_SSP0046'")
q('syn',"select owner,synonym_name,table_owner from dba_synonyms where synonym_name='PKG_SSP0046'")
q('args',"select object_name,count(*),min(position),max(position) from dba_arguments where owner='SCM_MGR' and package_name='PKG_SSP0046' group by object_name order by 1")
