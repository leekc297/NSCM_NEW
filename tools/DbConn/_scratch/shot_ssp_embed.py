import os, sys, csv, io
from playwright.sync_api import sync_playwright
T = 'C:/Projects/NSCM/tools/DbConn/_scratch/ssp_embed_test/'
EX = {'minyonglee1', 'attackgo'}
# 기대값: U5 원본에서 직접 합산
rows = [r for r in csv.reader(io.open(T + 'src/SSP_USAGE_U5.csv', encoding='utf-8')) if r and r[0] == 'U5']
def exp(ex):
    r = [x for x in rows if not (ex and x[4].lower() in EX)]
    return len({x[4] for x in r}), sum(int(x[5]) for x in r)
print('expect users,open  all', exp(False), ' excluded', exp(True))
def check(pg, k):
    t = pg.locator('#tiles .tile b').all_inner_texts()
    print(k, t, '|', pg.locator('#src').inner_text(), '|', pg.locator('#chk').inner_text(), '| warn:', pg.locator('#warn').inner_text() if pg.locator('#warn').is_visible() else '')
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    ctx = b.new_context(accept_downloads=True, viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    f = [x for x in os.listdir(T + 'alone') if x.endswith('.html')][0]
    pg.goto('file:///' + T + 'alone/' + f); pg.wait_for_selector('body[data-ready]')
    print('checkbox default', pg.is_checked('#fEx'), 'sets', pg.locator('#fSet option').count())
    check(pg, '단독 열기(제외)')
    print('U3 tab has excluded user:', any(u in pg.locator('#tbl').inner_text().lower() for u in EX))
    pg.uncheck('#fEx'); check(pg, '체크 해제')
    pg.locator('#tabs button').nth(2).click()
    print('U3 tab has excluded user after uncheck:', [u for u in EX if u in pg.locator('#tbl').inner_text().lower()])
    pg.click('#reset'); print('reset -> checked', pg.is_checked('#fEx'))
    pg.screenshot(path=T + 'alone_light.png', full_page=True)
    with pg.expect_download() as d: pg.click('#savehtml')
    dl = d.value; out = T + 'saved/' + dl.suggested_filename; os.makedirs(T + 'saved', exist_ok=True); dl.save_as(out)
    print('download', dl.suggested_filename, os.path.getsize(out))
    p2 = ctx.new_page(); p2.on('pageerror', lambda e: errs.append('saved:' + str(e)))
    p2.goto('file:///' + out); p2.wait_for_selector('body[data-ready]'); check(p2, '저장 버튼 파일')
    p2.uncheck('#fEx'); check(p2, '저장 버튼 파일 체크 해제')
    print('saved blocks', io.open(out, encoding='utf-8').read().count('class="ssp-data"'))
    p3 = ctx.new_page(); p3.goto('file:///' + T + 'SSP_사용현황_DASHBOARD.html'); p3.wait_for_selector('body[data-ready]'); check(p3, '대시보드(history 읽기)')
    if len(sys.argv) > 1:
        p4 = ctx.new_page(); p4.on('pageerror', lambda e: errs.append('euckr:' + str(e))); p4.goto('file:///' + sys.argv[1]); p4.wait_for_selector('body[data-ready]'); check(p4, 'EUC-KR 표본')
        print('euckr screen name sample', p4.locator('#fScr option').nth(1).inner_text())
    print('errors', errs)
    b.close()
