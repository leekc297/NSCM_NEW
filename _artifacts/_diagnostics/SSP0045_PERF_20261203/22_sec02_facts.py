import sys, importlib.util, json, time
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
out={}
def q(name, sql, **kw):
    t0=time.time()
    cur.execute(sql, **kw)
    cols=[d[0] for d in cur.description]
    rows=[[str(v) if v is not None else None for v in r] for r in cur]
    out[name]={'cols':cols,'rows':rows}
    print(f'{name}: {time.time()-t0:.2f}s {len(rows)} rows', flush=True)
for v in ['SCP_OPT_SHIPMENT_PLAN_V','SCP_OPT_SHIPMENT_PLAN_PEGGING_V','SCP_MST_BOD_N_V']:
    cur.execute("select owner, text from all_views where view_name=:v", v=v)
    for o,t in cur:
        open(f'22_{o}.{v}.sql','w',encoding='utf-8').write(t)
        print('view', o, v, len(t), flush=True)
q('tabpart', """select table_name, partitioned from all_tables where owner='SCM_MGR' and table_name in ('SCP_EGN_OTPT_SIPM_M','SCP_EGN_OTPT_SIPM_PEGGING_M')""")
q('parttype', """select name, object_type, column_name, column_position from all_part_key_columns where owner='SCM_MGR' and name in ('SCP_EGN_OTPT_SIPM_M','IX01_SCP_EGN_OTPT_SIPM_M','IX02_SCP_EGN_OTPT_SIPM_M')""")
q('partidx', """select index_name, partitioning_type, locality, partition_count from all_part_indexes where owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M'""")
q('ptab', """select partitioning_type, subpartitioning_type, partition_count, interval from all_part_tables where owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M'""")
q('parts', """select partition_name, high_value_length, num_rows, last_analyzed from all_tab_partitions where table_owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M' order by partition_position""")
q('idxdetail', """select index_name, index_type, partitioned, degree, tablespace_name, compression from all_indexes where owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M'""")
q('cols', """select column_name, data_type, data_length, nullable from all_tab_columns where owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M' order by column_id""")
q('stats', """select num_rows, blocks, last_analyzed, stale_stats from all_tab_statistics where owner='SCM_MGR' and table_name='SCP_EGN_OTPT_SIPM_M' and object_type='TABLE'""")
json.dump(out, open('22_sec02_facts.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
