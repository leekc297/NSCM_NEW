import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
def run(sql,**k):
    t0=time.time(); c.execute(sql,**k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r
print(run("select dbms_metadata.get_ddl('INDEX','IDX_DM_PLN_MKT_FCST_N2','SCM_MGR') from dual")[0][0].read())
print(run("select index_name,visibility,status from all_indexes where owner='SCM_MGR' and table_name='DM_PLN_MKT_FCST'"))
print(run("select bytes/1024/1024 from dba_segments where owner='SCM_MGR' and segment_name in ('IDX_DM_PLN_MKT_FCST_N2','DM_PLN_MKT_FCST')"))
print(run("select name, type, referenced_name from all_dependencies where referenced_owner='SCM_MGR' and referenced_name='DM_PLN_MKT_FCST' and owner='SCM_MGR' order by 1"))
