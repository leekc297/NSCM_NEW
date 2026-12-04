# -*- coding: utf-8 -*-
"""사내 ZIOUI1 비교 기준값: PKG_SSP0045 문장 계획의 테이블 통계, 옵티마이저 파라미터"""
import sys, importlib.util, time, json
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
def q(sql, **b):
    t=time.time(); cur.execute(sql, b); r=cur.fetchall(); print(f'  {time.time()-t:.2f}s {len(r)}행', flush=True); return r
pid=q("select object_id from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0045' and object_type='PACKAGE BODY'")[0][0]
tabs=q("""select distinct nvl(i.table_owner,p.object_owner) own, nvl(i.table_name,p.object_name) tab
  from v$sql s join v$sql_plan p on p.sql_id=s.sql_id and p.child_number=s.child_number
  left join all_indexes i on i.owner=p.object_owner and i.index_name=p.object_name
 where s.program_id=:pid and p.object_owner is not null and p.object_type in ('TABLE','INDEX','INDEX (UNIQUE)','TABLE (TEMP)')""", pid=pid)
tabs=[t for t in tabs if t[0] not in ('SYS',)]
res=[]
for o,t in sorted(set(tabs)):
    r=q("select s.num_rows, s.blocks, to_char(s.last_analyzed,'YYYY-MM-DD'), s.stale_stats, x.temporary from all_tab_statistics s join all_tables x on x.owner=s.owner and x.table_name=s.table_name where s.owner=:o and s.table_name=:t and s.object_type='TABLE'", o=o, t=t)
    res.append((o,t)+(r[0] if r else (None,)*5))
for x in res: print(x)
prm=q("""select name, value from v$parameter where name in ('optimizer_features_enable','optimizer_mode','optimizer_adaptive_plans','optimizer_adaptive_statistics','cursor_sharing','db_file_multiblock_read_count','statistics_level','sga_target','pga_aggregate_target','db_cache_size','memory_target','optimizer_index_cost_adj','optimizer_dynamic_sampling','parallel_degree_policy','cpu_count','sga_max_size') order by name""")
for x in prm: print(x)
json.dump({'tabs':res,'prm':prm}, open('17_corp_facts.json','w',encoding='utf-8'), ensure_ascii=False, default=str)
