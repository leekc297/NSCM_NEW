import io, sys
sys.argv=['x']; exec(io.open('ssp_embed_t2.py',encoding='utf-8').read().split('with sync_playwright()')[0])
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for k,enc in [('UTF-8 CSV','utf-8'),('EUC-KR CSV','cp949')]:
        print('== C certutil 없음,',k); T=prep('ssp_t_c','2026-12-18 09:30:00')
        s=io.open(T+'run.bat',encoding='ascii',newline='').read(); assert s.count('certutil -f')==1
        io.open(T+'run.bat','w',encoding='ascii',newline='').write(s.replace('certutil -f','certutil_blocked_test -f'))
        if enc!='utf-8':
            import os
            for f in os.listdir(T+'src'):
                t=io.open(T+'src/'+f,encoding='utf-8',newline='').read(); io.open(T+'src/'+f,'w',encoding=enc,newline='').write(t)
        run(T); print('  DASHBOARD blocks,size',blocks(T+'SSP_사용현황_DASHBOARD.html'))
        view(b,alone(T,'SSP_사용현황_DASHBOARD.html'),'DASHBOARD 만 복사')
    b.close()
