import sys,subprocess,shutil,os,re; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
r=dbconn.resolve('tobe'); tmp='C:/Projects/NSCM/tools/DbConn/_scratch/ssp_usage_tmp.sql'
shutil.copy('C:/Projects/NSCM/Doc/PERF_점검/SSP_화면별_사용자별_사용현황_ORACLE_20261214.sql',tmp)
env=dict(os.environ,NLS_LANG='KOREAN_KOREA.AL32UTF8')
for a,b in [('',''),('20261110','20261210')]:
    s=f'connect {r["user"]}/"{r["password"]}"@//{r["host"]}:{r["port"]}/{r["service"]}\nset pagesize 5000 linesize 400 feedback on\n@{tmp}\n{a}\n{b}\nexit\n'
    o=subprocess.run(['sqlplus','-S','/nolog'],input=s.encode(),capture_output=True,env=env,timeout=100).stdout.decode('utf-8','replace').replace(r['password'],'***')
    print('== input',repr(a),repr(b)); print('ORA/SP2:',re.findall(r'(?:ORA|SP2)-\d+[^\n]*',o))
    print([l for l in o.splitlines() if '선택' in l or 'YYYYMMDD' in l]); print(set(re.findall(r'\d{8} ~ \d{8}',o)))
os.remove(tmp)
