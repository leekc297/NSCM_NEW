import json,re,collections
g=collections.defaultdict(list); seen=[]
for l in open('02_uilog.jsonl',encoding='utf-8'):
    x=json.loads(l); m=re.search(r'PKG_SSP00\d\d\.(\w+)',x[5]); g[m.group(1)].append(x); seen.append(x)
for k,v in sorted(g.items(),key=lambda t:-sum(float(a[2] or 0) for a in t[1])/len(t[1])):
    e=[float(a[2] or 0) for a in v]; print(f'{k:55} n={len(v):4} avg={sum(e)/len(e)/1000:7.2f}s max={max(e)/1000:7.2f}s  {min(a[1] for a in v)} ~ {max(a[1] for a in v)}')
for p in ('P_SSP0046_GET_SHIPMENT_REQUEST','P_SSP0060_GET_SHIPMENT_PLAN'):
    print('==',p); c=0
    for x in sorted(g.get(p,[]),key=lambda a:-float(a[2] or 0))[:25]: print(x[1],x[2],x[3],re.sub(r'\s+',' ',x[6] or '')[:420])
