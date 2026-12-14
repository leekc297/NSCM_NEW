import sys,os,re,json,glob,shutil,subprocess,zipfile,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
R='C:/Projects/NSCM/'; T=R+'tools/DbConn/_scratch/cloudsim'; shutil.rmtree(T,ignore_errors=True); r=dbconn.resolve('tobe'); SC=R+'tools/DbConn/_scratch/'; B='C:/oracle/sqldeveloper/'; J=B+'jdk/jre/bin/'
cp=';'.join([SC+'sqd']+[B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*','rdbms/jlib/*']]+[x.replace('\\','/') for x in glob.glob(B+'**/xmlparser*.jar',recursive=True)])
def bat(d):
    o=subprocess.run(['cmd','/c','python',d+'/build_dashboard.py'],capture_output=True,env=dict(os.environ,PYTHONUTF8='1')); print(o.stdout.decode('utf8','replace'),o.stderr.decode('utf8','replace')[-400:])
def f5(d,a,b):
    s=open(d+'/SSP_사용현황_결과저장_ORACLE.sql',encoding='utf8').read(); s=re.sub(r'(?m)^ACCEPT P_FROM.*$',f"DEFINE P_FROM = '{a}'",s); s=re.sub(r'(?m)^ACCEPT P_TO.*$',f"DEFINE P_TO = '{b}'",s); t=T+'/tmp.sql'; open(t,'w',encoding='utf8',newline='\n').write(s); t0=time.time()
    o=subprocess.run([J+'java.exe','-Djava.awt.headless=true','-cp',cp,'RunF5',t],input=f'{r["host"]}:{r["port"]}/{r["service"]}\n{r["user"]}\n{r["password"]}\n'.encode(),capture_output=True,timeout=80); x=(o.stdout+o.stderr).decode('utf8','replace').replace(r['password'],'***'); print(f'F5 {a}~{b} {time.time()-t0:.1f}s 출력 {len(x)}',x[:250])
def first(d):
    h=open(d+'/SSP_사용현황_DASHBOARD.html',encoding='utf8').read(); m=json.loads(re.search(r'id="sets"[^>]*>(.*?)</script>',h,re.S).group(1)); print('대시보드 순서',[s['U0'][0] for s in m])
zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall(T+'/pc'); d=T+'/pc/SSP_USAGE'
print('--- 1) 처음 bat'); bat(d); print([l for l in open(d+'/SSP_사용현황_결과저장_ORACLE.sql',encoding='utf8') if l.startswith('DEFINE')])
print('--- 2) 당일 F5, bat'); f5(d,'20261201','TODAY'); bat(d); first(d)
print('--- 3) SQL 안 돌리고 bat'); bat(d)
print('--- 4) 예전 시험 자료가 있는 폴더 + 시차 9시간'); shutil.copytree(SC+'ssp_sample/history',d+'/history',dirs_exist_ok=True)
p=d+'/data/SSP_USAGE_U0.csv'; s=open(p,encoding='utf8').read(); s=re.sub(r'2026-12-14 \d\d','2026-12-14 04',s); open(p,'w',encoding='utf8').write(s); bat(d); first(d)
print('--- 5) 없는 폴더로 저장'); q=d+'/SSP_사용현황_결과저장_ORACLE.sql'; s=open(q,encoding='utf8').read(); open(q,'w',encoding='utf8').write(re.sub(r"(?m)^DEFINE OUT_DIR.*$","DEFINE OUT_DIR = 'C:/no_such_dir/data'",s)); f5(d,'TODAY','TODAY'); print('폴더 생김',os.path.exists('C:/no_such_dir'))
