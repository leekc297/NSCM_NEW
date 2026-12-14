import sys,os,re,json,glob,shutil,subprocess,zipfile,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
R='C:/Projects/NSCM/'; T=R+'tools/DbConn/_scratch/cloudsim';  r=dbconn.resolve('tobe'); SC=R+'tools/DbConn/_scratch/'; B='C:/oracle/sqldeveloper/'; J=B+'jdk/jre/bin/'
cp=';'.join([SC+'sqd']+[B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*','rdbms/jlib/*']]+[x.replace('\\','/') for x in glob.glob(B+'**/xmlparser*.jar',recursive=True)])
def bat(d):
    o=subprocess.run(['cmd','/c','python',d+'/build_dashboard.py'],capture_output=True,env=dict(os.environ,PYTHONUTF8='1')); print(o.stdout.decode('utf8','replace'),o.stderr.decode('utf8','replace')[-400:])
def f5(d,a,b):
    s=open(d+'/SSP_사용현황_결과저장_ORACLE.sql',encoding='utf8').read(); s=re.sub(r'(?m)^ACCEPT P_FROM.*$',f"DEFINE P_FROM = '{a}'",s); s=re.sub(r'(?m)^ACCEPT P_TO.*$',f"DEFINE P_TO = '{b}'",s); t=T+'/tmp.sql'; open(t,'w',encoding='utf8',newline='\n').write(s); t0=time.time()
    o=subprocess.run([J+'java.exe','-Djava.awt.headless=true','-cp',cp,'RunF5',t],input=f'{r["host"]}:{r["port"]}/{r["service"]}\n{r["user"]}\n{r["password"]}\n'.encode(),capture_output=True,timeout=80); x=(o.stdout+o.stderr).decode('utf8','replace').replace(r['password'],'***'); print('\n'.join(l for l in x.splitlines() if 'force_print' not in l and l.strip())[:900]); print(f'F5 {a}~{b} {time.time()-t0:.1f}s 출력 {len(x)}')
def first(d):
    h=open(d+'/SSP_사용현황_DASHBOARD.html',encoding='utf8').read(); m=json.loads(re.search(r'id="sets"[^>]*>(.*?)</script>',h,re.S).group(1)); print('대시보드 순서',[s['U0'][0] for s in m])
d=T+'/pc/SSP_USAGE'
f5(d,'TODAY','TODAY')
