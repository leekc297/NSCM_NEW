import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
def run(sql,**k):
    t0=time.time(); c.execute(sql,**k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r
for d in ('81','82'):
    print(d, run("""select count(*), count(distinct dbms_rowid.rowid_block_number(rowid)||'.'||dbms_rowid.rowid_relative_fno(rowid)),
       sum(case when yyyymmdd between '20261209' and '20270317' then 1 end),
       count(distinct case when yyyymmdd between '20261209' and '20270317' then dbms_rowid.rowid_block_number(rowid)||'.'||dbms_rowid.rowid_relative_fno(rowid) end)
       from dm_pln_mkt_fcst where division_id=:d and measure='MKT_FCST'""", d=d))
print(run("select index_name,clustering_factor,leaf_blocks,distinct_keys,num_rows from all_indexes where owner='SCM_MGR' and table_name='DM_PLN_MKT_FCST'"))
