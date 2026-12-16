import os, subprocess
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
F=r'C:/Projects/NSCM/Doc/PERF_점검/UI/SCP0027/UI_속도점검_SCP0027_20261216_1740.sql'
open('r1740.sql','w',encoding='utf-8').write('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n@"'+F+'"\nEXIT\n')
r=subprocess.run(['sqlplus','-S','-L',conn,'@r1740.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=500,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
print('rc',r.returncode); print(r.stdout)
