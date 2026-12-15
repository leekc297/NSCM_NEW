import re,json,pathlib
class Bld:
    def __init__(s,scr):
        s.H=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_diagnostics')/f'{scr}_PERF_20261214'; s.n='PKG_'+scr; s.R=[]
        r=open(s.H/f'{s.n}.BODY.ASIS.sql',encoding='utf-8',newline='').read(); assert r.count('\r\n')==r.count('\n')==r.count('\r'); s.a=r.replace('\r\n','\n')
    def rg(s,b,e): i=s.a.index(b); return i,s.a.index(e,i)
    def rep(s,nm,o,n,rg,cnt=1):
        p=rg[0]; k=0
        while (i:=s.a.find(o,p,rg[1]))>=0: s.R.append((i,o,n,nm)); p=i+len(o); k+=1
        assert k==cnt,(nm,k,cnt)
    def done(s):
        s.R.sort(); t=[];p=0
        for i,o,n,nm in s.R: assert i>=p,nm; t+=[s.a[p:i],n]; p=i+len(o)
        b=''.join(t)+s.a[p:]; w=lambda f,x:open(s.H/f,'w',encoding='utf-8',newline='').write(x)
        crlf=b.replace('\n','\r\n'); w(f'{s.n}.BODY.TOBE.sql',crlf)
        for f,x in(('SPEC',open(s.H/f'{s.n}.SPEC.ASIS.sql',encoding='utf-8',newline='').read()),('BODY',crlf)):
            y=re.sub(r'\b'+s.n+r'\b',s.n+'_PT',x); w(f'PT.{f}.sql',y if y.lstrip().upper().startswith('CREATE') else 'CREATE OR REPLACE '+y)
        json.dump([(i,o,n,nm) for i,o,n,nm in s.R],open(s.H/'pairs.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
        print(s.n,'치환',len(s.R),[r[3] for r in s.R])
