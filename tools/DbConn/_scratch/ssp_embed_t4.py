import io, os, sys, shutil, stat, glob
exec(io.open('ssp_embed_t2.py',encoding='utf-8').read().split('with sync_playwright()')[0])
def clear_csv(T):
    for f in glob.glob(T+'src/*.csv')+glob.glob(T+'data/*.csv'): os.remove(f)
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    D='SSP_사용현황_DASHBOARD.html'
    print('== A 첫 실행'); T=prep('ssp_t4a','2026-12-18 09:30:00'); run(T); print('  blocks',blocks(T+D)); view(b,alone(T,D),'DASHBOARD 만 복사')
    print('== B CSV 없음, history 있음 (DASHBOARD 를 배포본으로 되돌림)'); clear_csv(T); shutil.copy(PK+D,T+D); os.remove(T+'SSP_USAGE_ZIOUI1_20261110_20261210_20261218093000.html'); run(T); print('  blocks',blocks(T+D)); view(b,alone(T,D),'DASHBOARD 만 복사')
    print('== C DASHBOARD 읽기 전용'); T=prep('ssp_t4c','2026-12-18 09:30:00'); os.chmod(T+D,stat.S_IREAD); run(T); print('  blocks DASH',blocks(T+D),'ONE',blocks(T+'SSP_USAGE_ZIOUI1_20261110_20261210_20261218093000.html'))
    view(b,alone(T,'SSP_USAGE_ZIOUI1_20261110_20261210_20261218093000.html'),'SSP_USAGE 파일만 복사'); os.chmod(T+D,stat.S_IWRITE|stat.S_IREAD)
    print('== D CSV, history 모두 없음'); T=prep('ssp_t4d','x'); clear_csv(T); run(T); print('  blocks',blocks(T+D)); view(b,alone(T,D),'DASHBOARD 만 복사')
    print('== E certutil 없음'); T=prep('ssp_t4e','2026-12-18 09:30:00'); s=io.open(T+'run.bat',encoding='ascii',newline='').read(); io.open(T+'run.bat','w',encoding='ascii',newline='').write(s.replace('certutil -f','certutil_blocked_test -f')); run(T); print('  blocks',blocks(T+D)); view(b,alone(T,D),'DASHBOARD 만 복사')
    print('== F 붙여넣기만 한 HTML(history, 내장 없음)')
    pg=b.new_page(); pg.goto('file:///'+PK+D); pg.wait_for_selector('body[data-ready]')
    txt=''.join(io.open(B+'ssp_sample/data/'+f,encoding='utf-8').read() for f in sorted(os.listdir(B+'ssp_sample/data')))
    pg.evaluate('t=>takeText(t)',txt); print('  warn:',pg.locator('#warn').inner_text()[:120]); pg.evaluate('localStorage.clear()'); pg.close()
    b.close()
