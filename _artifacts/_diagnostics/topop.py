import sys,re
def num(x):
    x=x.strip()
    if not x: return 0
    m={'K':1e3,'M':1e6,'G':1e9}
    return float(x[:-1])*m[x[-1]] if x[-1] in m else float(x)
t=open(sys.argv[1],encoding='utf-8').read().split('#### ')[1:]
N=int(sys.argv[2]) if len(sys.argv)>2 else 12
for s in t:
    L=s.split('\n'); print('=====',L[0][:200]); hd=None; R=[]
    for l in L:
        if l.startswith('| Id'): hd=[x.strip() for x in l.split('|')[1:-1]]; continue
        if hd and re.match(r'^\|[* ] *\d+ \|',l):
            v=l.split('|')[1:-1]; d=dict(zip(hd,v)); op=d['Operation']; dep=len(op)-len(op.lstrip())
            h,m,ss=d['A-Time'].strip().split(':'); R.append([int(d['Id'].replace('*','')),dep,op.strip(),d['Name'].strip(),num(d['Starts']),num(d.get('E-Rows','')),num(d['A-Rows']),int(h)*3600+int(m)*60+float(ss),num(d['Buffers'])])
    for i,r in enumerate(R):
        ct=cb=0
        for q in R[i+1:]:
            if q[1]<=r[1]: break
            if q[1]==r[1]+1: ct+=q[7]; cb+=q[8]
        r+= [r[7]-ct,r[8]-cb]
    top=sorted(R,key=lambda r:-r[10])[:N]+sorted(R,key=lambda r:-r[9])[:N]
    ids=sorted({r[0] for r in top if r[10]>=200 or r[9]>=0.02})
    for r in R:
        if r[0] in ids or r[1]<=2: print(f'{r[0]:4d} {" "*min(r[1],14)}{r[2][:38]:38s} {r[3][:30]:30s} st={r[4]:.0f} E={r[5]:.0f} A={r[6]:.0f} t={r[7]:.2f} buf={r[8]:.0f} self t={r[9]:.2f} b={r[10]:.0f}')
