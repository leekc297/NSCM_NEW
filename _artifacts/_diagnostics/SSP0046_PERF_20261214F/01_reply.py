import json,glob,os,time,re
n=0
for p in glob.glob(r'C:/Users/LG/.claude/projects/C--Projects-NSCM/*.jsonl'):
    if os.path.getmtime(p)<time.time()-6*86400: continue
    for l in open(p,encoding='utf-8',errors='replace'):
        if 'SSP0046' not in l or '"type":"user"' not in l: continue
        try:o=json.loads(l)
        except: continue
        c=o['message']['content']; t=c if isinstance(c,str) else '\n'.join(x.get('text','') for x in c if isinstance(x,dict) and x.get('type')=='text')
        if 'SSP0046' in t and ('START' in t or 'APPLIED_YN' in t or '경과 시간' in t or 'SSP0046 ' in t[-400:]):
            n+=1; i=t.rfind('SSP0046'); print('##',os.path.basename(p)[:8],o.get('timestamp'),len(t),repr(t[-250:])[:260])
print(n)
