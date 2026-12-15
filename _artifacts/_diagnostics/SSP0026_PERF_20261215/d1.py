import difflib,pathlib
rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
H=pathlib.Path('SSP0026_PERF_20261214')
a=rd(H/'PKG_SSP0026.BODY.ASIS.sql').split('\n'); c=rd('SSP0026_PERF_20261215/cloud_1_5000.sql').split('\n')
n=lambda l:' '.join(l.split())
A=[n(x) for x in a];C=[n(x) for x in c]
sm=difflib.SequenceMatcher(None,A,C,autojunk=False)
for t,i1,i2,j1,j2 in sm.get_opcodes():
    if t!='equal': print(t,f'asis {i1+1}-{i2}',f'cloud {j1+1}-{j2}')
print('#####')
for t,i1,i2,j1,j2 in sm.get_opcodes():
    if t!='equal' and 790<=i1<=1880:
        print('---',t,i1+1,i2,'| cloud',j1+1,j2)
        for x in a[i1:i2]: print('  A:',x.strip()[:200])
        for x in c[j1:j2]: print('  C:',x.strip()[:200])
