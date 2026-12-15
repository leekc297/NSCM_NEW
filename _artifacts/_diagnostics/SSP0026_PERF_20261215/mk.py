import re,pathlib,shutil
rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
D=pathlib.Path('..'); P=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages')
asis=rd(D/'SSP0026_PERF_20261214/PKG_SSP0026.BODY.ASIS.sql'); tobe=rd(D/'SSP0026_PERF_20261214/PKG_SSP0026.BODY.TOBE.sql')
cl=rd('cloud_1_5000.sql'); full=cl+'\n'.join(asis.split('\n')[4806:])
cut=lambda o:'\n'.join(re.sub(r'(^|\s)--.*$','',l) for l in o.split('\n'))
norm=lambda s:' '+' '.join(cut(s).split())+' '
A=asis.split('\n'); e=1710   # asis 1710줄 ');' (0-base 1710)
assert A[e-1].strip()==');' and 'V_ITEM_TAB' in A[e-2]
END='\n\n        END IF;   /* [E20261214-SSP0026OPEN] */'
for s in range(e-2,e-60,-1):
    if not A[s-1].strip() or A[s-1].lstrip().startswith('--'): continue
    o='\n'.join(A[s-1:e]).strip(); w=o+END
    if norm(full).count(norm(o))==1 and norm(asis).count(norm(o))==1 and tobe.count(w)==1: break
print('시작줄',s,'줄 수',e-s+1)
src=rd(P/'SSP0026_PERF_CLOUD_20261214/A_DB/10_PATCH.sql')
m=re.search(r"  A\(q'`OR ITEM_ID IN \(SELECT COLUMN_VALUE FROM TABLE\(V_ITEM_TAB\)\) \)\n.*?/\* 1709줄 \*/\n",src,re.S); assert m
src=src[:m.start()]+f"  A(q'`{cut(o)}`', q'`{w}`');   /* {s}줄 */\n"+src[m.end():]
open('new10.sql','w',encoding='utf-8',newline='\n').write(src)
