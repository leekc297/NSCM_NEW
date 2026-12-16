import os, re, io, subprocess, sys
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
D=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0027_PERF_20261216/'
def mk(fn):
    s=io.open(fn,encoding='utf-8').read().strip().rstrip('/').strip()
    s=re.sub(r'\bPKG_SCP0027\b','PKG_SCP0027_T',s)
    if not s.upper().startswith('CREATE'): s='CREATE OR REPLACE '+s
    return s+'\n/\n'
spec=mk(D+'spec_before.sql')
def sq(tag, body):
    open(D+'dstest/r.sql','w',encoding='utf-8').write("SET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"+body+"\nEXIT\n")
    r=subprocess.run(['sqlplus','-S','-L',conn,'@'+D+'dstest/r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=500,cwd=D,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
    print('==',tag,'rc',r.returncode); print('\n'.join(l for l in r.stdout.splitlines() if l.strip())[:3000],flush=True)
sq('mkT_cur', spec+mk(D+'body_before.sql')+"SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0027_T';\n")
for f in ['00_PRECHECK','10_PATCH','10_PATCH','90_VERIFY']: sq('T_'+f, '@'+D+'dstest/T_'+f+'.sql')
sq('diff', "SET PAGESIZE 0\nSELECT COUNT(*) FROM (SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0027_T' AND TYPE='PACKAGE BODY' MINUS SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0027' AND TYPE='PACKAGE BODY');\n")
sq('T_99', '@'+D+'dstest/T_99_ROLLBACK.sql')
sq('after99', "SET PAGESIZE 0\nSELECT COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0027_T' AND TYPE='PACKAGE BODY' AND INSTR(TEXT,'[E20261216-SCP0027DS]')>0;\n")
# 12-09 이전 원문 → -20014
sq('mkT_old', mk(r'C:/Projects/NSCM/_artifacts/_diagnostics/SCP0027_PERF_20261209/PKG_SCP0027.BODY.ASIS.sql')+"DELETE FROM SCM_MGR.ZB_SCP0027_DST_20261216;\nCOMMIT;\n")
sq('T_10_old', '@'+D+'dstest/T_10_PATCH.sql')
sq('clean', "DROP TABLE SCM_MGR.ZB_SCP0027_DST_20261216 PURGE;\nDROP PACKAGE SCM_MGR.PKG_SCP0027_T;\n")
