import json,sys
d=json.load(open(sys.argv[1],encoding='utf-8'))
print(d['totals'])
for c in d['clusters']:
  s=json.dumps(c,ensure_ascii=False)
  if 'DMF0044' in s: print(s[:1500])
