import sys,subprocess,os,re,time,glob; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
r=dbconn.resolve('tobe'); f=sys.argv[1]; tmp='C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/tmp_f5.sql'; open(tmp,'wb').write(open(f,'rb').read())
for a in('','20261106'):
    t=time.time(); i=f'connect {r["user"]}/"{r["password"]}"@//{r["host"]}:{r["port"]}/{r["service"]}\n@{tmp}\n{a}\nexit\n'
    o=subprocess.run(['sqlplus','-S','/nolog'],input=i.encode(),capture_output=True,env=dict(os.environ,NLS_LANG='KOREAN_KOREA.AL32UTF8'),timeout=60).stdout.decode('utf-8','replace')
    print(repr(a),f'{time.time()-t:.1f}s','오류',re.findall(r'(?:ORA|SP2)-\d+[^\n]*',o)[:4],re.findall(r'[^\n]*(?:rows selected|no rows|행|선택)[^\n]*',o)[-4:])
os.remove(tmp)
g='C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/'; print('시작',time.ctime(os.path.getctime(g+'lib200.py')),'끝',time.ctime())
c=dbconn.connect('tobe').cursor()
import lib200
print('최종 상태',lib200.brief(lib200.conn())); s=lib200.pickle.load(open(lib200.SNAP,'rb')); n=lib200.state(lib200.conn()); print({k:n[k]==s[k] for k in s})
