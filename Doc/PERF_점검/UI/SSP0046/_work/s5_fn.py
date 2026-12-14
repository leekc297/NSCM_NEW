import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
def run(sql,**k):
    t0=time.time(); c.execute(sql,**k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r
print(''.join(x[0] for x in run("select text from all_source where owner='SCM_MGR' and name='FN_GET_SSP_ETD_DATE' order by line")))
print(run("select index_name,column_name,column_position from all_ind_columns where table_owner='SCM_MGR' and table_name='DM_PLN_MKT_FCST' order by index_name,column_position"))
print(run("select num_rows,blocks,last_analyzed from all_tables where owner='SCM_MGR' and table_name='DM_PLN_MKT_FCST'"))
print(run("select substr(yyyymmdd,1,4),count(*) from dm_pln_mkt_fcst where division_id in ('81','82') and measure='MKT_FCST' group by substr(yyyymmdd,1,4) order by 1"))
print(run("select column_name,data_type,nullable from all_tab_columns where owner='SCM_MGR' and table_name='DM_PLN_MKT_FCST' order by column_id"))
