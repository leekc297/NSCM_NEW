import re,pathlib,sys
rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
S='SSP0023'
s=rd(sys.argv[1]) if len(sys.argv)>1 else rd(f'../_deploy_packages/{S}_PERF_CLOUD_20261214/A_DB/10_PATCH.sql')
cl=rd(f'{S}_PERF_20261215/cloud_1_5000.sql'); asis=rd(f'{S}_PERF_20261214/PKG_{S}.BODY.ASIS.sql')
print('asis 줄',asis.count('\n'))
cut=lambda o:'\n'.join(re.sub(r'(^|\s)--.*$','',l) for l in o.split('\n'))
norm=lambda s:' '+' '.join(cut(s).split())+' '
NC=norm(cl); NA=norm(asis)
for m in re.finditer(r"A\(q'`(.*?)`', q'`(.*?)`'\);\s*/\* (.*?) \*/",s,re.S):
    o,w,n=m.groups()
    print(n[:40],'| 클라우드1~5000',NC.count(norm(o)),'사내ASIS',NA.count(norm(o)),'w있음',NC.count(norm(w)))
