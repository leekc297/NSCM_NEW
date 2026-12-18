import os, shutil, subprocess, io, re, sys
from playwright.sync_api import sync_playwright
B='C:/Projects/NSCM/tools/DbConn/_scratch/'; PK='C:/Projects/NSCM/Doc/SSP_USAGE/'
def prep(T, saved, block=False):
    T=B+T+'/'; shutil.rmtree(T, ignore_errors=True); os.makedirs(T+'src')
    for f in ['SSP_사용현황_DASHBOARD.html','대시보드_만들기.bat']: shutil.copy(PK+f, T)
    shutil.copy(T+'대시보드_만들기.bat', T+'run.bat')
    s=io.open(PK+'SSP_사용현황_결과저장_ORACLE_V4.sql',encoding='utf-8').read()
    d=(T+'src').replace('/','\\'); s=re.sub(r"(?m)^DEFINE OUT_DIR = .*$", lambda m: "DEFINE OUT_DIR = '"+d+"'", s)
    io.open(T+'t.sql','w',encoding='utf-8').write(s)
    if block: io.open(T+'certutil.bat','w').write('@exit /b 1\r\n')
    setsrc(T, saved); return T
def setsrc(T, saved):
    for f in os.listdir(B+'ssp_sample/data'):
        t=io.open(B+'ssp_sample/data/'+f,encoding='utf-8',newline='').read().replace('2026-12-14 10:20:02',saved)
        io.open(T+'src/'+f,'w',encoding='utf-8',newline='').write(t)
def run(T):
    r=subprocess.run(['cmd.exe','/c',T.replace('/','\\')+'run.bat','/q'],capture_output=True,text=True,cwd=T,timeout=60)
    print(r.stdout.strip()); print(r.stderr.strip()) if r.stderr.strip() else None
def blocks(f):
    t=io.open(f,encoding='utf-8',errors='replace').read(); return t.count('\n<!--SSP_DATA-->'), len(t)
def view(b, f, k):
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///'+f); pg.wait_for_selector('body[data-ready]')
    w=pg.locator('#warn'); print(' ',k,'| sets',pg.locator('#fSet option').all_inner_texts(),'| tiles',pg.locator('#tiles .tile b').all_inner_texts()[:3],'|',pg.locator('#src').inner_text()[-40:],'| warn:',w.inner_text()[:80] if w.is_visible() else '','| err',errs)
    pg.close()
def alone(T, name):
    os.makedirs(T+'alone',exist_ok=True); shutil.copy(T+name, T+'alone/'+name); return T+'alone/'+name
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    print('== A 배포본 첫 실행'); T=prep('ssp_t_a','2026-12-18 09:30:00'); run(T)
    print('  DASHBOARD blocks,size',blocks(T+'SSP_사용현황_DASHBOARD.html'),'template',os.path.exists(T+'history/_dashboard_template.html'), blocks(T+'history/_dashboard_template.html'))
    view(b,T+'SSP_사용현황_DASHBOARD.html','같은 폴더 DASHBOARD'); view(b,alone(T,'SSP_사용현황_DASHBOARD.html'),'DASHBOARD 만 복사')
    print('== B 새 자료로 두 번째 실행'); setsrc(T,'2026-12-18 11:00:00'); run(T)
    print('  DASHBOARD blocks',blocks(T+'SSP_사용현황_DASHBOARD.html'))
    view(b,T+'SSP_사용현황_DASHBOARD.html','같은 폴더 DASHBOARD'); view(b,alone(T,'SSP_사용현황_DASHBOARD.html'),'DASHBOARD 만 복사')
    f=[x for x in os.listdir(T) if x.startswith('SSP_USAGE_')]; print('  SSP_USAGE files',f)
    view(b,alone(T,f[0]),'첫 실행 파일만 복사')
    print('== C certutil 막힌 PC'); T=prep('ssp_t_c','2026-12-18 09:30:00',block=True); run(T)
    print('  DASHBOARD blocks',blocks(T+'SSP_사용현황_DASHBOARD.html'))
    view(b,alone(T,'SSP_사용현황_DASHBOARD.html'),'DASHBOARD 만 복사(CSV 그대로)')
    b.close()
