import sys,subprocess,os,re,glob,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
r=dbconn.resolve('tobe'); SC='C:/Projects/NSCM/tools/DbConn/_scratch/'; src=open('C:/Projects/NSCM/Doc/SSP_USAGE/SSP_사용현황_결과저장_ORACLE.sql',encoding='utf-8').read()
B='C:/oracle/sqldeveloper/'; J=B+'jdk/jre/bin/'; cp=';'.join([SC+'sqd']+[B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*','rdbms/jlib/*']]+[x.replace('\\','/') for x in glob.glob(B+'**/xmlparser*.jar',recursive=True)])
def show(d,o):
    print('ERR',re.findall(r'(?:ORA|SP2)-\d+[^\n]*',o)[:5],'len',len(o))
    for f in sorted(glob.glob(d+'/*.csv')):
        b=open(f,'rb').read()
        try: t=b.decode('utf-8'); e='utf8'
        except Exception: t=b.decode('cp949','replace'); e='cp949'
        ls=t.splitlines(); n=[l for l in ls if re.match(r'"U\d",',l)]; print(os.path.basename(f),e,'lines',len(ls),'data',len(n),'other',[l[:60] for l in ls if not re.match(r'"U\d",',l)][:3]); 
        if f.endswith(('U0.csv','U3.csv')): print('   ',n[:1])
for eng,a,b in [('sqd','20261110','20261210'),('sqd','TODAY','TODAY'),('sqd-accept','','')]:
    d=SC+'ssp_'+eng+a; os.makedirs(d,exist_ok=True)
    for f in glob.glob(d+'/*'): os.remove(f)
    s=src.replace('C:/Projects/NSCM/Doc/SSP_USAGE/data',d); t0=time.time()
    if eng=='sqd': s=re.sub(r'(?m)^ACCEPT P_FROM.*$',f"DEFINE P_FROM = '{a}'",s); s=re.sub(r'(?m)^ACCEPT P_TO.*$',f"DEFINE P_TO = '{b}'",s)
    tmp=SC+'ssp_save_tmp.sql'; open(tmp,'w',encoding='utf-8',newline='\n').write(s)
    print('=====',eng,a,b)
    try:
        if eng=='plus':
            i=f'connect {r["user"]}/"{r["password"]}"@//{r["host"]}:{r["port"]}/{r["service"]}\n@{tmp}\n{a}\n{b}\nexit\n'
            o=subprocess.run(['sqlplus','-S','/nolog'],input=i.encode(),capture_output=True,env=dict(os.environ,NLS_LANG='KOREAN_KOREA.AL32UTF8'),timeout=50)
        else:
            if not os.path.exists(SC+'sqd/RunF5.class'):
                c=subprocess.run([J+'javac.exe','-encoding','UTF-8','-cp',cp,'-d',SC+'sqd',SC+'sqd/RunF5.java'],capture_output=True,timeout=60); print('javac',c.returncode,c.stderr.decode('utf-8','replace')[:600])
            o=subprocess.run([J+'java.exe','-Djava.awt.headless=true','-cp',cp,'RunF5',tmp],input=f'{r["host"]}:{r["port"]}/{r["service"]}\n{r["user"]}\n{r["password"]}\n{a}\n{b}\n'.encode(),capture_output=True,timeout=50)
        o=(o.stdout+o.stderr).decode('utf-8','replace').replace(r['password'],'***')
    except subprocess.TimeoutExpired: o='TIMEOUT'
    print(f'{time.time()-t0:.1f}s'); show(d,o)
    if eng!='plus': print(o[:300])
    os.remove(tmp)
