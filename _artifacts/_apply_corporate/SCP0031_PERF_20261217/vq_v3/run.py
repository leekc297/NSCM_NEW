import os, subprocess, io
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
W=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/vq_v3/'
open(W+'r.sql','w',encoding='utf-8').write("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n@C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217_V3/A_DB/00_PRECHECK.sql\n@C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217_V3/A_DB/10_PATCH.sql\nEXIT\n")
r=subprocess.run(['sqlplus','-S','-L',conn,'@'+W+'r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=580,cwd=W,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
io.open(W+'run.out','w',encoding='utf-8').write(r.stdout+r.stderr)
print('rc',r.returncode)
