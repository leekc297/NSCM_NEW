import json, requests, collections
B='http://localhost:8080'; s=requests.Session(); s.post(B+'/user/login', json={'userId':'minyonglee1'}, timeout=30)
body={'todayYyyymmdd':'20261213','fromYyyymmdd':'20261201','toYyyymmdd':'20271231','divisionId':'40','plantId':'','operationId':'','lineId':'','modelId':'','itemId':'','nickName':'','bucket':'M','debugMode':'F','userId':'minyonglee1'}
r=s.post(B+'/SCP0098/main/SEARCH/call-proc', json=body, timeout=300); j=r.json(); rows=j['result']['o_rc']
print('keys in result', list(j['result'].keys()))
print('row0 keys', len(rows[0]), list(rows[0].items())[:16])
print('row0 D sample', [(k,v) for k,v in rows[0].items() if k.startswith('D_')][:5])
tot=len(r.content); keyb=sum(len(json.dumps(k))+1 for row in rows for k in row); valb=sum(len(json.dumps(v,ensure_ascii=False)) for row in rows for v in row.values())
print('bytes', tot, 'keybytes', keyb, 'valbytes', valb)
kc=collections.Counter(len(row) for row in rows); print('cols per row', kc.most_common(5))
vals=collections.Counter(v for row in rows for k,v in row.items() if k.startswith('D_')); print('top D values', vals.most_common(8), 'distinct', len(vals))
meas=collections.Counter(row.get('MEASURE_UI') for row in rows); print('measures', meas)
nd=collections.Counter(type(v).__name__ for row in rows for k,v in row.items() if k.startswith('D_')); print('D types', nd)
