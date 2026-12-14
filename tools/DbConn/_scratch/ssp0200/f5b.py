import sys,re,glob,subprocess,os,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
r=dbconn.resolve('tobe'); SC='C:/Projects/NSCM/tools/DbConn/_scratch/'; B='C:/oracle/sqldeveloper/'
cp=';'.join([SC+'sqd']+[B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*','rdbms/jlib/*']]+[x.replace('\\','/') for x in glob.glob(B+'**/xmlparser*.jar',recursive=True)])
s=open('C:/Projects/NSCM/Doc/PERF_점검/SSP0200_신규저장_거절사유_확인_ORACLE_20261214.sql',encoding='utf8').read(); s=re.sub(r'(?m)^ACCEPT P_DATE.*$',"DEFINE P_DATE = '20261109'",s); t=SC+'_f5.sql'; open(t,'w',encoding='utf8',newline='\n').write(s); t0=time.time()
o=subprocess.run([B+'jdk/jre/bin/java.exe','-Djava.awt.headless=true','-cp',cp,'RunF5',t],input=f'{r["host"]}:{r["port"]}/{r["service"]}\n{r["user"]}\n{r["password"]}\n'.encode(),capture_output=True,timeout=90); os.remove(t)
x=(o.stdout+o.stderr).decode('utf8','replace').replace(r['password'],'***'); print(round(time.time()-t0,1),'초 오류',re.findall(r'(?:ORA|SP2|PLS)-\d+[^\n]*',x)); print(len(x),re.findall(r'.*행이 선택.*|.T [시끝].*',x))
