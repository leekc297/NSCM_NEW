import re
L=open('CLOUD_BODY_1_5000.txt',encoding='utf-8').read().split('\n')
out={};bad=[]
cur=None
for i,l in enumerate(L[1:]):
    m=re.match(r'^(\d+)\|(.*)$',l)
    if m and (cur is None or int(m.group(1))==cur+1):
        cur=int(m.group(1)); out[cur]=m.group(2)
    else:
        bad.append((i,l[:80]))
print(len(out),min(out),max(out)); print(len(bad)); print(bad[:10])
open('cloud_1_5000.sql','w',encoding='utf-8').write('\n'.join(out[k] for k in sorted(out))+'\n')
