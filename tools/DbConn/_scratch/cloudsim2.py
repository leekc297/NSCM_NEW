import sys,os,re,json,glob,shutil,subprocess,zipfile,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
R='C:/Projects/NSCM/'; T=R+'tools/DbConn/_scratch/cloudsim'; shutil.rmtree(T,ignore_errors=True); r=dbconn.resolve('tobe'); SC=R+'tools/DbConn/_scratch/'; B='C:/oracle/sqldeveloper/'; J=B+'jdk/jre/bin/'
cp=';'.join([SC+'sqd']+[B+x for x in ['sqldeveloper/lib/*','sqldeveloper/extensions/*','modules/*','jdbc/lib/*','jlib/*','ide/lib/*','external/*','rdbms/jlib/*']]+[x.replace('\\','/') for x in glob.glob(B+'**/xmlparser*.jar',recursive=True)])
def f5(d,a,b,host=True):
    s=open(d+'/SSP_사용현황_결과저장_ORACLE_V4.sql',encoding='utf8').read(); s=re.sub(r'(?m)^ACCEPT P_FROM.*$',f"DEFINE P_FROM = '{a}'",s); s=re.sub(r'(?m)^ACCEPT P_TO.*$',f"DEFINE P_TO = '{b}'",s); s=s if host else re.sub(r'(?m)^HOST .*$','HOST cmd /c mkdir \\\\"C:/TRANFILE/RECEIVE/SSP_USAGE\\\\"',s); t=T+'/tmp.sql'; open(t,'w',encoding='utf8',newline='\n').write(s); t0=time.time()
    o=subprocess.run([J+'java.exe','-Djava.awt.headless=true','-cp',cp,'RunF5',t],input=f'{r["host"]}:{r["port"]}/{r["service"]}\n{r["user"]}\n{r["password"]}\n'.encode(),capture_output=True,timeout=90); x=(o.stdout+o.stderr).decode('utf8','replace').replace(r['password'],'***'); open(T+'/out.txt','w',encoding='utf8').write(x); print(f'F5 {a}~{b} {time.time()-t0:.1f}s 출력 {len(x)}',re.findall(r'(?:SP2|ORA)-\d+[^\n]*',x)[:3], re.findall(r'조회 끝[^\n]*',x))

from playwright.sync_api import sync_playwright
N=0
def bat(d):
    global N; N+=1
    w=T+'/r.ps1'; open(w,'w',encoding='utf-8-sig').write('$env:PATH="C:\\Windows\\System32"; Set-Location "'+d+'"; $b=(Get-ChildItem -Filter *.bat)[0].Name; cmd /c ".\\$b" /q')
    o=subprocess.run(['pwsh','-NoProfile','-File',w],capture_output=True); print(o.stdout.decode('utf8','replace').rstrip(),o.stderr.decode('utf8','replace')[:300])
def see(d,shot=None):
    pg=BR.new_page(viewport={'width':1500,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('file:///'+d+'/SSP_사용현황_DASHBOARD.html'); pg.wait_for_function("document.body.dataset.ready=='1'",timeout=20000)
    print('  화면:',pg.inner_text('#src'),'| 안내:',pg.inner_text('#warn') if pg.is_visible('#warn') else '없음','| 목록',pg.locator('#fSet option').all_inner_texts(),'| 대조',pg.inner_text('#chk')[:60],'| 사용자',pg.locator('#fUser option').all_inner_texts()[1:3],'| 오류',er)
    if shot: pg.fill('#fFrom','2026-12-14'); pg.dispatch_event('#fFrom','change'); print('  당일:',pg.inner_text('#tiles').replace(chr(10),' ')); pg.screenshot(path=SC+shot)
    pg.close()
assert not glob.glob('C:/TRANFILE/RECEIVE/SSP_USAGE*') and not os.path.exists('C:/SSP_USAGE')
with sync_playwright() as P:
    BR=P.chromium.launch(channel='msedge',headless=True)
    d=T+'/pc/SSP_USAGE'; os.makedirs(T+'/pc'); zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall(T+'/pc')
    print('--- 1 SQL 전 bat'); bat(d); see(d)
    print('--- 2 12/01~당일'); f5(d,'20261201','TODAY'); print('  만든 폴더',os.listdir('C:/TRANFILE/RECEIVE/SSP_USAGE')); bat(d); see(d,'cs_today.png')
    print('--- 3 SQL 없이 bat'); bat(d); see(d)
    print('--- 4 당일만 다시 저장'); f5(d,'TODAY','TODAY'); bat(d); see(d)
    print('--- 5 예전 폴더에 덮어씀, EUC-KR, DB 시각 9시간 늦음'); e=T+'/old/SSP_USAGE'; shutil.copytree(SC+'ssp_sample/data',e+'/data'); shutil.copytree(SC+'ssp_sample/history',e+'/history'); zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall(T+'/old')
    shutil.move('C:/TRANFILE/RECEIVE/SSP_USAGE','C:/TRANFILE/RECEIVE/SSP_USAGE_t'); bat(e); see(e); print('  bat 이 만든 폴더',os.path.isdir('C:/TRANFILE/RECEIVE/SSP_USAGE')); shutil.rmtree('C:/TRANFILE/RECEIVE/SSP_USAGE'); shutil.move('C:/TRANFILE/RECEIVE/SSP_USAGE_t','C:/TRANFILE/RECEIVE/SSP_USAGE')
    for u in range(6):
        q=f'C:/TRANFILE/RECEIVE/SSP_USAGE/SSP_USAGE_U{u}.csv'; x=open(q,encoding='utf8').read(); x=re.sub(r'2026-12-14 \d\d(:\d\d:\d\d"\s*)$',r'2026-12-14 04\1',x) if u==0 else x; open(q,'w',encoding='cp949',newline='').write(x)
    bat(e); see(e)
    print('--- 6 파일 잘림'); q='C:/TRANFILE/RECEIVE/SSP_USAGE/SSP_USAGE_U5.csv'; x=open(q,encoding='cp949').read().rstrip().splitlines(); open(q,'w',encoding='cp949').write('\n'.join(x[:-1])+'\n'); bat(e); see(e)
    print('--- 7 C:/SSP_USAGE 에 바로 풂'); shutil.rmtree('C:/TRANFILE/RECEIVE/SSP_USAGE'); zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall('C:/TRANFILE/RECEIVE'); f5('C:/TRANFILE/RECEIVE/SSP_USAGE','20261211','TODAY'); bat('C:/TRANFILE/RECEIVE/SSP_USAGE'); see('C:/TRANFILE/RECEIVE/SSP_USAGE')
    print('--- 8 폴더 만들기 실패를 재현하고 F5, bat, F5, bat'); shutil.rmtree('C:/TRANFILE/RECEIVE/SSP_USAGE'); d=T+'/pc8'; zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall(d); d+='/SSP_USAGE'
    f5(d,'20261211','TODAY',False); print('  폴더',os.path.exists('C:/TRANFILE/RECEIVE/SSP_USAGE')); lost=open(T+'/out.txt',encoding='utf8').read(); bat(d); see(d); f5(d,'20261211','TODAY',False); bat(d); see(d)
    print('--- 8-1 예전 SQL 2개가 같은 폴더에 남음'); v=open(d+'/SSP_사용현황_결과저장_ORACLE_V4.sql',encoding='utf8').read()
    for nm,p in [('','C:/SSP_USAGE/data'),('_V3','C:\\SSP_USAGE\\data')]: open(d+f'/SSP_사용현황_결과저장_ORACLE{nm}.sql','w',encoding='utf8').write(v.replace('C:\\TRANFILE\\RECEIVE\\SSP_USAGE',p))
    f5(d,'TODAY','TODAY'); bat(d); see(d)
    print('--- 9 붙여넣기'); d=T+'/pc9'; zipfile.ZipFile(R+'Doc/SSP_USAGE.zip').extractall(d); d+='/SSP_USAGE'; CX=BR.new_context(viewport={'width':1500,'height':900}); pg=CX.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    def say(n): print('  '+n,'|',pg.inner_text('#src'),'| 안내:',pg.inner_text('#warn') if pg.is_visible('#warn') else '없음','| 목록',pg.locator('#fSet option').all_inner_texts(),'|',pg.inner_text('#chk')[:90],'|',pg.inner_text('#tiles').replace('\n',' '),'| 삭제 단추',pg.is_visible('#unpaste'),er)
    def go(): pg.goto('file:///'+d+'/SSP_사용현황_DASHBOARD.html'); pg.wait_for_function("document.body.dataset.ready=='1'")
    PASTE="t=>{const d=new DataTransfer();d.setData('text/plain',t);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}"
    c=open(SC+'_cloud_reply.txt',encoding='utf8').read(); go(); say('처음')
    pg.evaluate(PASTE,c); say('클라우드 회신 Ctrl+V'); pg.screenshot(path=SC+'cs_cloud.png',full_page=True); go(); say('새로고침')
    pg.evaluate(PASTE,c); say('같은 자료 다시'); pg.click('#paste'); pg.fill('#ptxt','엉뚱한 글'); pg.click('#pok'); print('  잘못된 글:',pg.inner_text('#perr')); pg.screenshot(path=SC+'cs_dlg.png'); pg.fill('#ptxt',lost); pg.click('#pok'); say('칸에 사내 저장 실패 출력')
    pg.evaluate(PASTE,c[:c.rindex('"U5","20261214","11","SSP0200","hyun')]); say('끝이 잘린 출력'); pg.evaluate(PASTE,c); pg.click('#unpaste'); say('삭제'); 
    bat(d); go(); say('bat 실행 뒤')
    CX.close(); BR.close()
shutil.rmtree('C:/TRANFILE/RECEIVE/SSP_USAGE'); shutil.rmtree(T)
