import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
c.execute("select count(*) from all_indexes where owner='SCM_MGR' and index_name='IDX_DM_PLN_MKT_FCST_N4'")
if c.fetchone()[0]==0:
    t0=time.time(); c.execute("CREATE INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 ON SCM_MGR.DM_PLN_MKT_FCST (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD) TABLESPACE TS_SCM_X01 INVISIBLE ONLINE"); print('created %.2fs'%(time.time()-t0))
c.execute("select index_name,visibility,status,num_rows,leaf_blocks,clustering_factor from all_indexes where owner='SCM_MGR' and index_name='IDX_DM_PLN_MKT_FCST_N4'"); print(c.fetchall())
