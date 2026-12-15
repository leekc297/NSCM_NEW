import re
cur=None;S={}
for l in open('reply_1557.txt',encoding='utf-8'):
    m=re.match(r'SQL_ID\s+(\w+), child',l)
    if m: cur=m[1]; S.setdefault(cur,[])
    p=[x.strip() for x in l.split('|')]
    if cur and len(p)>10 and re.match(r'\*?\s*\d+$',p[1]) :
        def n(x):
            x=x.strip(); f={'K':1e3,'M':1e6}.get(x[-1:],1); 
            try:return float(x.rstrip('KM'))*f
            except:return 0
        S[cur].append((n(p[8]),p[1],p[2],p[3],p[4],p[6],p[7],p[9]))
for q,r in S.items():
    print('##',q,len(r),r[0] if r else '')
    for x in sorted([y for y in r if y[3] and ('TABLE' in y[2] or 'INDEX' in y[2])],reverse=True)[:14]: print('  ',x)
