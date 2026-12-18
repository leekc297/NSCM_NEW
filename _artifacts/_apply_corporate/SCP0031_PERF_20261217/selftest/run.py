import os, re, io, subprocess, sys
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
D=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
P=r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217/A_DB/'
def ren(s): return re.sub(r'\bPKG_SCP0031\b','PKG_SCP0031_T',s).replace('ZB_SCP0031_PERF_20261217','ZB_SCP0031_PERFT_20261217')
for f in ['00_PRECHECK','10_PATCH','90_VERIFY','99_ROLLBACK']:
    s=io.open(P+f+'.sql',encoding='utf-8').read(); io.open(D+'selftest/T_'+f+'.sql','w',encoding='utf-8',newline='\r\n').write(ren(s).replace('SPOOL SCP0031','SPOOL T_SCP0031'))
def mk(fn):
    s=io.open(fn,encoding='utf-8').read().strip().rstrip('/').strip(); s=ren(s)
    if not s.upper().startswith('CREATE'): s='CREATE OR REPLACE '+s
    return s+'\n/\n'
def sq(tag, body):
    open(D+'selftest/r.sql','w',encoding='utf-8').write("SET DEFINE OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"+body+"\nEXIT\n")
    r=subprocess.run(['sqlplus','-S','-L',conn,'@'+D+'selftest/r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=550,cwd=D+'selftest',env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
    print('==',tag,'rc',r.returncode); print('\n'.join(l for l in r.stdout.splitlines() if l.strip())[:3000],flush=True)
if 'nomk' not in sys.argv: sq('mkT', mk(D+'spec_before.sql')+mk(D+'body_before.sql')+"SELECT OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0031_T';\n")
for f in [x for x in sys.argv[1:] if x != 'nomk']:
    if f=='diff': sq('diff', "SET PAGESIZE 0\nSELECT COUNT(*) FROM (SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY' MINUS SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031' AND TYPE='PACKAGE BODY');\n")
    elif f=='mark': sq('mark', "SET PAGESIZE 0\nSELECT COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY' AND INSTR(TEXT,'[E20261217-SCP0031PIVOT]')>0;\n")
    elif f=='clean': sq('clean', "DROP TABLE SCM_MGR.ZB_SCP0031_PERFT_20261217 PURGE;\nDROP PACKAGE SCM_MGR.PKG_SCP0031_T;\n")
    else: sq('T_'+f, '@'+D+'selftest/T_'+f+'.sql')
