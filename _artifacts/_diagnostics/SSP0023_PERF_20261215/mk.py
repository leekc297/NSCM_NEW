import re,pathlib,difflib
rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
S='SSP0023'; P=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages'); D=pathlib.Path('..')
cl=rd('cloud_1_5000.sql'); asis=rd(D/f'{S}_PERF_20261214/PKG_{S}.BODY.ASIS.sql')
cut=lambda o:'\n'.join(re.sub(r'(^|\s)--.*$','',l) for l in o.split('\n'))
norm=lambda s:' '+' '.join(cut(s).split())+' '
def toks(t):   # 낱말 목록(위치 포함). /* */ 주석(힌트 제외), -- 주석은 건너뜀
    out=[];i=0;n=len(t)
    while i<n:
        if t[i].isspace(): i+=1; continue
        if t.startswith('/*',i):
            j=t.find('*/',i+2); j=n if j<0 else j+2
            if t.startswith('/*+',i): out.append((t[i:j],i,j))
            i=j; continue
        if t.startswith('--',i): j=t.find('\n',i); i=n if j<0 else j; continue
        j=i+1
        while j<n and not t[j].isspace() and not t.startswith('/*',j) and not t.startswith('--',j): j+=1
        out.append((t[i:j],i,j)); i=j
    return out
CT=toks(cl); CW=[x[0] for x in CT]
def find(o):
    ow=[x[0] for x in toks(o)]; hit=[k for k in range(len(CW)-len(ow)+1) if CW[k]==ow[0] and CW[k:k+len(ow)]==ow]
    return hit,len(ow)
s=rd(P/f'{S}_PERF_CLOUD_20261214/A_DB/10_PATCH.sql'); NC=norm(cl); fixed=0; out=s; ptr=0
for m in re.finditer(r"  A\(q'`(.*?)`', q'`(.*?)`'\);\s*/\* (.*?) \*/\n",s,re.S):
    o,w,nm=m.groups()
    hit,L=find(o); hit=[h for h in hit if h>=ptr]
    if not hit and NC.count(norm(o))==1: print(nm,'낱말 위치 못 찾음, 원문 그대로 1곳'); continue
    assert hit,(nm,'위치 없음')
    h0=hit[0]; ptr=h0+L
    if NC.count(norm(o))==1: continue
    hit=[h0]
    a=CT[hit[0]][1]; CL=cl.split('\n'); st=[0]
    for l in CL: st.append(st[-1]+len(l)+1)
    import bisect
    la=bisect.bisect_right(st,a)-1; lb=la+len(o.split('\n'))-1
    first=CL[la][CL[la].index(o.split()[0]):]
    cs='\n'.join([first]+CL[la+1:lb+1]).strip()
    ol,wl,cl_=o.split('\n'),w.split('\n'),cs.split('\n')
    key=lambda l:' '.join(re.sub(r'/\*(?!\+).*?\*/','',re.sub(r'(^|\s)--.*$','',l)).split())
    assert [key(x) for x in ol if key(x)]==[key(x) for x in cl_ if key(x)],nm
    # o 줄 -> 클라우드 줄(빈 줄, -- 줄 제외 순서 대응)
    cq=[x for x in cl_ if key(x)]; mp={}; k=0
    for i,x in enumerate(ol):
        if key(x): mp[i]=cq[k]; k+=1
    sm=difflib.SequenceMatcher(None,[key(x) for x in ol],[key(x) for x in wl],autojunk=False); nw=[]
    for t,i1,i2,j1,j2 in sm.get_opcodes():
        if t=='equal':
            for i,j in zip(range(i1,i2),range(j1,j2)): nw.append(mp.get(i,wl[j]) if key(ol[i]) else wl[j])
        else: nw+=wl[j1:j2]
    nw='\n'.join(nw)
    r=0
    while NC.count(norm(cs))!=1:
        r+=1; assert r<40,nm
        pre='\n'.join(CL[la-r:la]+[CL[la][:CL[la].index(o.split()[0])]]); post='\n'.join(CL[lb+1:lb+1+r])
        cs2=(pre+cs+'\n'+post).strip(); nw2=(pre+nw+'\n'+post).strip()
        if NC.count(norm(cs2))==1: cs,nw=cs2,nw2; break
    assert NC.count(norm(cs))==1 and NC.count(norm(nw))==0,nm
    print(nm,'앞뒤',r)
    out=out.replace(m.group(0),f"  A(q'`{cut(cs)}`', q'`{nw}`');   /* {nm} */\n",1); fixed+=1
print('다시 만든 쌍',fixed)
open('new10.sql','w',encoding='utf-8',newline='\n').write(out)
