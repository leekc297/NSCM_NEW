// UAT 화면 변경 안내 문서용 TO-BE 캡처 (SSP0046 SSP Request(Auto&ESS))
const path = require('path');
const { chromium } = require(path.join('C:/Projects/NSCM/tools/E2E/node_modules/playwright'));
const OUT = process.argv[2];
const FE = 'http://127.0.0.1:5173';
const USER = process.argv[3] || 'minyonglee1';
const MODEL_Q = process.argv[4] || 'AMFMCC727-A1,E782-0K0';
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const shot = async (n, clip) => { await page.waitForTimeout(800); await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (el.childElementCount < 3 && /Wijmo Evaluation Version/.test(el.textContent || '') && el.getBoundingClientRect().height < 80) el.style.visibility = 'hidden'; } }); await page.screenshot({ path: path.join(OUT, n + '.png'), clip }); console.log('shot', n); };
  const closePopups = async () => {
    for (let i = 0; i < 8; i++) {
      const reg = page.getByText(/등록 일시/).first();
      if (!(await reg.isVisible({ timeout: 1000 }).catch(() => false))) return;
      const b = await reg.boundingBox();
      // 공지 팝업 오른쪽 위 × (등록 일시 줄 기준: 같은 팝업 위쪽)
      const x = page.locator('button:visible').filter({ has: page.locator('svg') });
      let closed = false;
      for (const h of await x.all()) { const bb = await h.boundingBox(); if (bb && b && bb.y < b.y - 500 && bb.x > b.x + 500 && bb.y > 150) { await h.click().catch(() => {}); closed = true; break; } }
      if (!closed) await page.mouse.click(1307, 192);
      await page.waitForTimeout(700);
    }
  };
  await page.goto(FE, { waitUntil: 'domcontentloaded' });
  const r = await page.evaluate(async (id) => { const res = await fetch('/api/user/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: id }) }); return res.status; }, USER);
  console.log('login', r);
  await page.goto(FE, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2500);
  await closePopups();
  await shot('00_home');
  // 전체 메뉴(햄버거)
  await page.mouse.click(26, 25); await page.waitForTimeout(1500); await shot('01_allmenu');
  await page.mouse.click(26, 25); await page.waitForTimeout(800); await closePopups();
  // 상단 Shipping → 좌측 메뉴
  await page.locator('a', { hasText: /^Shipping$/ }).first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  await closePopups();
  await page.getByText('Shipping Schedule', { exact: true }).first().click({ timeout: 10000 }); await page.waitForTimeout(1200);
  await shot('02_shipping_menu');
  await page.getByText('SSP Request(Auto&ESS)', { exact: true }).first().click({ timeout: 10000 });
  await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(5000);
  await shot('03_ssp0046_init');
  // 펼치기(chevron) — Search 버튼 오른쪽
  const searchBtn = page.getByRole('button', { name: /Search\(F5\)|^조회$/ }).first();
  const sb = await searchBtn.boundingBox(); console.log('searchBtn', JSON.stringify(sb));
  if (sb) { await page.mouse.click(sb.x + sb.width + 22, sb.y + sb.height / 2); await page.waitForTimeout(1000); }
  await shot('04_ssp0046_expanded');
  // Model/Nickname 쉼표 다중 입력 후 조회
  const label = page.getByText(/^Model ?\/ ?Nickname$/).first();
  const lb = await label.boundingBox(); console.log('modelLabel', JSON.stringify(lb));
  if (lb) { await page.mouse.click(lb.x + lb.width + 70, lb.y + lb.height / 2); await page.keyboard.type(MODEL_Q); await page.keyboard.press('Tab'); }
  await page.waitForTimeout(500);
  if (sb) await page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await page.waitForLoadState('networkidle').catch(() => {});
  const t0 = Date.now();
  await page.locator('.wj-cells .wj-cell', { hasText: /Ship/ }).first().waitFor({ state: 'visible', timeout: 300000 }).catch(e => console.log('wait rows fail', String(e.message).slice(0,120)));
  console.log('search sec', ((Date.now() - t0) / 1000).toFixed(1));
  await page.waitForTimeout(2000);
  await shot('05_ssp0046_comma_search');
  const models = await page.evaluate(() => [...document.querySelectorAll('.wj-cells .wj-cell')].map(e => e.textContent.trim()).filter(t => /^(AM|E7|FMC)/.test(t)));
  console.log('cells', JSON.stringify([...new Set(models)]));
  // 헤더 우클릭
  const hdr = page.locator('.wj-colheaders .wj-cell', { hasText: /^Model$/ }).first();
  const hb = await hdr.boundingBox(); console.log('hdr', JSON.stringify(hb));
  if (hb) { await page.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2, { button: 'right' }); await page.waitForTimeout(800); await shot('06_ctx_header'); await page.keyboard.press('Escape'); }
  // 바디 우클릭
  const cell = page.locator('.wj-cells .wj-cell', { hasText: /SCP Ship Plan/ }).first();
  const cb = await cell.boundingBox(); console.log('cell', JSON.stringify(cb));
  if (cb) { await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2, { button: 'right' }); await page.waitForTimeout(800); await shot('07_ctx_body'); await page.keyboard.press('Escape'); }
  await browser.close();
})().catch(e => { console.error('ERR', e.message.split('\n')[0]); process.exit(1); });
