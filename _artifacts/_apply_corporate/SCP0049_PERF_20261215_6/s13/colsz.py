import json,requests,datetime,collections
exec(open('api.py',encoding='utf-8').read().split("for k in range(n)")[0].replace("sys.argv","['x','81','A','1']"))
r=s.post(B+'/SCP0049/capa/SEARCH/call-proc',json=body); j=r.json(); rows=j['result']['o_rc']
tot=collections.Counter(); nul=collections.Counter(); keys=collections.Counter()
for row in rows:
    for k,v in row.items():
        tot[k]+=len(json.dumps(v,ensure_ascii=False)); keys[k]+=len(k)+3
        if v is None: nul[k]+=1
print('rows',len(rows),'cols',len(rows[0]),'json',len(r.content))
print('key-name chars total',sum(keys.values()),'value chars total',sum(tot.values()))
for k,v in tot.most_common(25): print(k,v,'null',nul[k],'sample',repr(rows[0][k])[:40])
