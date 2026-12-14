import os
from playwright.sync_api import sync_playwright
B = 'C:/Projects/NSCM/Doc/SSP_USAGE/'
S = 'C:/Projects/NSCM/tools/DbConn/_scratch/'
url = 'file:///' + B + 'SSP_사용현황_DASHBOARD.html'
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(url)
    tiles = lambda: pg.locator('#tiles .tile b').all_inner_texts()
    info = lambda k: print(k, tiles(), pg.locator('#tinfo').inner_text(), '|', pg.locator('#chk').inner_text())
    n = pg.locator('#fSet option').count()
    for i in range(n):
        pg.select_option('#fSet', str(i))
        info(pg.locator('#fSet option').nth(i).inner_text())
        if pg.locator('#tiles .tile b').first.inner_text() != '0명':
            main = i
    pg.select_option('#fSet', str(main))
    pg.screenshot(path=S + 'dash_light.png', full_page=True)
    pg.locator('#c3 .row').nth(0).click(); info('화면 선택')
    pg.locator('#c3 .row').nth(0).click()
    pg.locator('#presets button').nth(1).click(); info('마지막 날'); print(pg.locator('#t1').inner_text())
    pg.click('#reset')
    for t in range(4):
        pg.locator('#tabs button').nth(t).click(); info('표 %d' % (t + 1))
    pg.locator('#tbl th button').nth(0).click()
    pg.select_option('#fUser', index=3); info('사용자 선택')
    pg.click('#reset'); pg.select_option('#fDept', index=1); info('부서 선택'); pg.click('#reset')
    pg.fill('#fFrom', '2026-11-20'); info('시작일 20261120'); pg.click('#reset')
    pg.locator('#c1 .hit').nth(3).hover(); print('tip', pg.locator('#tip').inner_text().replace('\n', ' / '))
    pg.set_input_files('#dir', B + 'history'); pg.wait_for_timeout(800); info('폴더 읽기 %d개' % pg.locator('#fSet option').count())
    print('overflow', pg.evaluate('document.documentElement.scrollWidth-innerWidth'))
    pg.set_viewport_size({'width': 420, 'height': 900}); pg.wait_for_timeout(400)
    print('overflow 420', pg.evaluate('document.documentElement.scrollWidth-innerWidth'))
    d = b.new_page(viewport={'width': 1440, 'height': 900}, color_scheme='dark'); d.goto(url)
    d.select_option('#fSet', str(main)); d.screenshot(path=S + 'dash_dark.png', full_page=True)
    print('errors', errs)
    b.close()
