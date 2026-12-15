import re,pathlib,sys
rd=lambda p:pathlib.Path(p).read_bytes().decode('utf-8').replace('\r\n','\n')
s=rd(sys.argv[1]) if len(sys.argv)>1 else rd('../_deploy_packages/SSP0026_PERF_CLOUD_20261214/A_DB/10_PATCH.sql')
cl=rd('SSP0026_PERF_20261215/cloud_1_5000.sql'); asis=rd('SSP0026_PERF_20261214/PKG_SSP0026.BODY.ASIS.sql')
tail='\n'.join(asis.split('\n')[4806:]); full=cl+tail
cut=lambda o:'\n'.join(re.sub(r'(^|\s)--.*$','',l) for l in o.split('\n'))
norm=lambda s:' '+' '.join(cut(s).split())+' '
NF=norm(full); NC=norm(cl)
for m in re.finditer(r"A\(q'`(.*?)`', q'`(.*?)`'\);\s*/\* (.*?) \*/",s,re.S):
    o,w,n=m.groups()
    print(n, 'o 클라우드',NF.count(norm(o)),' w 있음',NF.count(norm(w)))
