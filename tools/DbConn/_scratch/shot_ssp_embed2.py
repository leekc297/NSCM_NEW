from playwright.sync_api import sync_playwright
import os,re
T='C:/Projects/NSCM/tools/DbConn/_scratch/ssp_embed_test/'
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for f in ['euckr.html','saved/'+os.listdir(T+'saved')[0]]:
        pg=b.new_page(); pg.goto('file:///'+T+f); pg.wait_for_selector('body[data-ready]')
        o=pg.locator('#fUser option').all_inner_texts()
        print(f,'sets',pg.locator('#fSet option').count(),'users',len(o),'hangul',sum(bool(re.search('[가-힣]',x)) for x in o),'broken',sum('\ufffd' in x for x in o))
    b.close()
