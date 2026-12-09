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
  await page.locator('a', { hasText: /^Shipping$/ }).first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  await closePopups();
  await page.getByText('Shipping Schedule', { exact: true }).first().click({ timeout: 10000 }); await page.waitForTimeout(1200);
  await page.getByText('SSP Request(Auto&ESS)', { exact: true }).first().click({ timeout: 10000 });
  await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(5000);
  for (const [i, x] of [[1, 992], [2, 1024]]) { await page.mouse.move(x, 261); await page.waitForTimeout(1200); await shot('08_icon' + i, { x: 850, y: 230, width: 400, height: 120 }); }
  await page.getByText('SSP Plan(Auto & ESS)', { exact: true }).first().click({ timeout: 10000 });
  await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(6000);
  await page.mouse.move(960, 1000);
  await shot('09_ssp0021_init');
  await browser.close();
})().catch(e => { console.error('ERR', String(e.message).slice(0, 300)); process.exit(1); });
