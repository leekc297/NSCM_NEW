import sys,subprocess,shutil,os,re,glob; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
r=dbconn.resolve('tobe'); tmp='C:/Projects/NSCM/tools/DbConn/_scratch/ssp_usage_tmp.sql'
B='C:/oracle/sqldeveloper/'
cp=';'.join(B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*'])
java=(glob.glob(B+'jdk/**/bin/java.exe',recursive=True) or ['java'])[0]
shutil.copy('C:/Projects/NSCM/Doc/PERF_점검/SSP_화면별_사용자별_사용현황_ORACLE_20261214.sql',tmp)
try:
  for a,b in [('',''),('20261110','20261210')]:
    s=f'connect {r["user"]}/"{r["password"]}"@//{r["host"]}:{r["port"]}/{r["service"]}\nset pagesize 5000\n@{tmp}\n{a}\n{b}\nexit\n'
    p=subprocess.run([java,'-Dfile.encoding=UTF-8','-cp',cp,'oracle.dbtools.raptor.scriptrunner.cmdline.SqlCli','-S','/nolog'],input=s.encode(),capture_output=True,timeout=50)
    o=(p.stdout+p.stderr).decode('utf-8','replace').replace(r['password'],'***')
    print('== input',repr(a),repr(b),p.returncode,len(o)); print(re.findall(r'(?:ORA|SP2)-\d+[^\n]*',o)[:5], [l for l in o.splitlines() if '선택' in l or 'selected' in l], set(re.findall(r'\d{8} ~ \d{8}',o))); 
    if len(o)<1500: print(o)
finally: os.remove(tmp)
