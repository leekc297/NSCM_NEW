import json,re
p=r'C:/Users/LG/.claude/projects/C--Projects-NSCM/e729c46e-ce47-405a-919c-dded9881415d.jsonl'
best=''
for l in open(p,encoding='utf-8',errors='replace'):
    if '|~|' not in l or 'SSP0060' not in l: continue
    try:o=json.loads(l)
    except:continue
    if o.get('type')!='user':continue
    c=o['message']['content']; t=c if isinstance(c,str) else '\n'.join(x.get('text','') for x in c if isinstance(x,dict) and x.get('type')=='text')
    if len(t)>len(best): best=t
open('reply_1557.txt','w',encoding='utf-8').write(best)
print(len(best))
for i,x in enumerate(best.split('\n')):
    if re.search('parse|파싱|DB time|DB CPU|===== \[',x,re.I): print(i,x[:240])
