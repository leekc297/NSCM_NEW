import json,sys
p=r'C:/Users/LG/.claude/projects/C--Projects-NSCM/e729c46e-ce47-405a-919c-dded9881415d.jsonl'
best=None
for line in open(p,encoding='utf-8'):
    try:d=json.loads(line)
    except:continue
    if d.get('type')!='user':continue
    c=d.get('message',{}).get('content')
    texts=[c] if isinstance(c,str) else [x.get('text','') for x in (c or []) if isinstance(x,dict)]
    for t in texts:
        if "LAST_DDL=2026-11-25" in t and (best is None or len(t)>len(best)): best=t
t=best
i=t.index('-- PACKAGE BODY VALID LAST_DDL')
body=t[i:]
open('SSP0026_PERF_20261215/CLOUD_BODY_1_5000.txt','w',encoding='utf-8').write(body)
print(len(t),i,len(body.splitlines()))
print(body[:300]);print('...');print(body[-600:])
