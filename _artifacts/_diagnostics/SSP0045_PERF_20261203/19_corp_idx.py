import sys, importlib.util, json, time
sys.argv=[sys.argv[0],'none']
spec=importlib.util.spec_from_file_location('m11','11_apply_tuning.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
c,cur=m.conn(); c.call_timeout=60000
f=json.load(open('17_corp_facts.json',encoding='utf-8'))
tabs=[(t[0],t[1]) for t in f['tabs'] if t[6]=='N']
out=[]
t0=time.time()
for o,t in tabs:
    cur.execute("""select i.index_name, i.uniqueness, i.status, listagg(c.column_name, ',') within group (order by c.column_position)
      from all_indexes i join all_ind_columns c on c.index_owner=i.owner and c.index_name=i.index_name
     where i.table_owner=:o and i.table_name=:t group by i.index_name, i.uniqueness, i.status order by 1""", o=o, t=t)
    for r in cur: out.append((o,t)+tuple(r))
print(f'{time.time()-t0:.2f}s', len(tabs), 'tables', len(out), 'indexes')
json.dump(out, open('19_corp_idx.json','w',encoding='utf-8'), ensure_ascii=False)
print(max(len(x[5]) for x in out))
for x in out:
    if 'SYS_NC' in x[5]: print(x)
