import os, re, io, subprocess, sys
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    l=l.strip()
    if '=' in l and not l.startswith('#'): k,v=l.split('=',1); env[k]=v.strip().strip('"')
conn=f'{env["TOBE_DB_USER"]}/"{env["TOBE_DB_PASS"]}"@//{env["TOBE_DB_HOST"]}:{env["TOBE_DB_PORT"]}/{env["TOBE_DB_PDB"]}'
D=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
S=D+'selftest_v3/'
def ren(s): return re.sub(r'\bPKG_SCP0031\b','PKG_SCP0031_T',s)
def mk(fn, mode=''):
    s=io.open(fn,encoding='utf-8').read().replace('\r','').strip().rstrip('/').strip(); s=ren(s)
    if mode=='ws':   # 문장 끝 줄 뒤 공백, 빈 줄 추가(공백 차이만)
        out=[]; k=0
        for ln in s.split('\n'):
            if ln.rstrip().endswith(';') and ln.count("'")%2==0:
                k+=1; ln=ln+'   '
                out.append(ln)
                if k%40==0: out.append('')
            else: out.append(ln)
        s='\n'.join(out)
    if mode=='alt':  # 주석 글자 1곳 바꿈(내용 차이)
        s=s.replace('IS\n/*','IS\n/* CLOUD_DIFF_TEST',1)
    s=s.replace('PACKAGE BODY PKG_SCP0031_T\n','PACKAGE BODY SCM_MGR.PKG_SCP0031_T\n',1)
    if not s.upper().startswith('CREATE'): s='CREATE OR REPLACE '+s
    return s+'\n/\n'
def sq(tag, body):
    open(S+'r.sql','w',encoding='utf-8').write("SET DEFINE OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"+body+"\nEXIT\n")
    r=subprocess.run(['sqlplus','-S','-L',conn,'@'+S+'r.sql'],capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=580,cwd=S,env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
    print('==',tag,'rc',r.returncode); print('\n'.join(l for l in r.stdout.splitlines() if l.strip())[:4000],flush=True)
Q="SET PAGESIZE 0\n"
for f in sys.argv[1:]:
    if f=='mkws': sq('mkT 공백 차이', mk(D+'spec_before.sql')+mk(D+'body_after.sql','ws')+Q+"SELECT OBJECT_TYPE||' '||STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0031_T';\nSELECT COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY';\n")
    elif f=='mkalt': sq('mkT 내용 차이', mk(D+'body_after.sql','alt')+Q+"SELECT OBJECT_TYPE||' '||STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0031_T';\n")
    elif f=='diff': sq('diff', Q+"SELECT LINE||' '||SUBSTR(TEXT,1,120) FROM (SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY' MINUS SELECT LINE, REGEXP_REPLACE(TEXT,'PKG_SCP0031','PKG_SCP0031_T') FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031' AND TYPE='PACKAGE BODY');\n")
    elif f=='mark': sq('mark', Q+"SELECT 'mark '||COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY' AND INSTR(TEXT,'[E20261217-SCP0031RANK]')>0;\nSELECT 'lines '||COUNT(*) FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0031_T' AND TYPE='PACKAGE BODY';\n")
    elif f=='clean': sq('clean', "DROP TABLE SCM_MGR.ZB_SCP0031_PERFT3_20261217 PURGE;\nDROP PACKAGE SCM_MGR.PKG_SCP0031_T;\n")
    else: sq(f, '@'+S+f+'.sql')
