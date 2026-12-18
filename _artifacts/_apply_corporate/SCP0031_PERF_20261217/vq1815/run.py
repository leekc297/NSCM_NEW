import os, subprocess, io
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
W=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/vq1815/'
open(W+'r.sql','w',encoding='utf-8').write("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n@\"C:/Projects/NSCM/Doc/PERF_점검/UI/SCP0031/UI_속도점검_SCP0031_20261217_1815.sql\"\nEXIT\n")
r=subprocess.run(['sqlplus','-S','-L',conn,'@'+W+'r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=580,cwd=W,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
io.open(W+'run.out','w',encoding='utf-8').write(r.stdout+r.stderr)
print('rc',r.returncode)
