import json,sys
d=json.load(open(sys.argv[1],encoding='utf-8'))
print('keys',list(d.keys()))
print('totals',d.get('totals'))
for k in ('groups','bundles'):
  for g in d.get(k) or []:
    s=json.dumps(g,ensure_ascii=False)
    if 'DMF0044' in s and ('L3' in s or 'L5' in s): print(s[:1200])
for k,v in d.items():
  if isinstance(v,(int,str)): print(k,v)
