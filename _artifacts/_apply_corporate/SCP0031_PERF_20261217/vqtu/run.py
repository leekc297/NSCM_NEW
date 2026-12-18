import os, subprocess, io, sys
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
W=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/vqtu/'
P=r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_TEMPUNDO_CLOUD_20261217/A_DB/'
for f in sys.argv[1:]:
    open(W+'r.sql','w',encoding='utf-8').write("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n@\""+P+f+".sql\"\nEXIT\n")
    r=subprocess.run(['sqlplus','-S','-L',conn,'@'+W+'r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=580,cwd=W,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
    print('==',f,'rc',r.returncode); print('\n'.join(l for l in r.stdout.splitlines() if l.strip()))
