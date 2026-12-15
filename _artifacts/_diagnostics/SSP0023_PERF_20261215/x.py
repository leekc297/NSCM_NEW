import json,re
p=r'C:/Users/LG/.claude/projects/C--Projects-NSCM/e729c46e-ce47-405a-919c-dded9881415d.jsonl'
K='LAST_DDL=2026-11-30 19:51:02'; best=None
for line in open(p,encoding='utf-8'):
    try:d=json.loads(line)
    except:continue
    if d.get('type')!='user':continue
    c=d.get('message',{}).get('content')
    for t in ([c] if isinstance(c,str) else [x.get('text','') for x in (c or []) if isinstance(x,dict)]):
        if K in t and (best is None or len(t)>len(best)): best=t
t=best[best.index('-- PACKAGE BODY VALID '+K):]
out={};cur=0
for l in t.split('\n')[1:]:
    m=re.match(r'^(\d+)\|(.*)$',l)
    if m and int(m.group(1))==cur+1: cur+=1; out[cur]=m.group(2)
print(len(out))
open('SSP0023_PERF_20261215/cloud_1_5000.sql','w',encoding='utf-8').write('\n'.join(out[k] for k in sorted(out))+'\n')
