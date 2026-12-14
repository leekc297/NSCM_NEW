from playwright.sync_api import sync_playwright
import os
R='C:/Projects/NSCM/'; C=R+'tools/DbConn/_scratch/cloudsim/pc/SSP_USAGE/'
H='SSP_사용현황_DASHBOARD.html'
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True); pg=b.new_page(viewport={'width':1500,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    V=lambda:(pg.inner_text('#src'),pg.input_value('#fFrom'),pg.input_value('#fTo'),pg.inner_text('#chk')[:80])
    pg.goto('file:///'+C+H); print('최신',V()); print(pg.locator('#fTo').get_attribute('max'))
    pg.fill('#fFrom','2026-12-14'); pg.dispatch_event('#fFrom','change'); print('당일',V(),pg.inner_text('#tiles').replace('\n',' '),pg.inner_text('#t1')); pg.screenshot(path=R+'tools/DbConn/_scratch/cs_today.png')
    pg.select_option('#fSet','2'); print('예전 자료',V())
    pg.goto('file:///'+R+'Doc/SSP_USAGE/'+H); print('빈 상태',pg.inner_text('#src')); pg.set_viewport_size({'width':1200,'height':800}); pg.wait_for_timeout(300)
    pg.set_input_files('#dir',C+'data'); pg.wait_for_timeout(800); print('폴더 읽기',V()); print('오류',er); b.close()
