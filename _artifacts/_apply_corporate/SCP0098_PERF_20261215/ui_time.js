// SCP0098 화면 Search 클릭 → 그리드 데이터 표시까지 시간(로컬 FE 5173 + BE 8080 + 사내 ZIOUI1)
const { chromium } = require('C:/Projects/NSCM/tools/E2E/node_modules/playwright');
const FE = 'http://127.0.0.1:5173', BE = 'http://localhost:8080', N = Number(process.argv[2] || 3);
(async () => {
  const br = await chromium.launch({ headless: true, channel: 'chrome' });
  const ctx = await br.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await page.goto(FE, { waitUntil: 'domcontentloaded' });
  const st = await page.evaluate(async (be) => (await fetch(be + '/user/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: 'minyonglee1' }) })).status, BE);
  console.log('login', st);
  await page.goto(FE, { waitUntil: 'domcontentloaded' }); await page.waitForLoadState('networkidle').catch(() => {});
  const lb = page.getByRole('button', { name: /^(Login|로그인)$/i }).first();
  if (await lb.isVisible({ timeout: 3000 }).catch(() => false)) { await page.getByRole('textbox').first().fill('minyonglee1'); await lb.click(); await lb.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {}); await page.waitForLoadState('networkidle').catch(() => {}); }
  const dismiss = async (w) => { for (let i = 0; i < 5; i++) { const dlg = page.locator('[role="dialog"], [role="alertdialog"], .MuiDialog-root, [class*="Modal"], [class*="modal"]').filter({ hasText: /등록된 내용|등록 일시|오늘 하루|공지|Notice/i }).last();
    if (!(await dlg.isVisible({ timeout: i === 0 ? w : 1500 }).catch(() => false))) return;
    const tb = dlg.locator('label:has-text("오늘 하루"), label:has-text("Do not show")').locator('input[type="checkbox"]').first(); if (await tb.isVisible().catch(() => false)) await tb.check({ force: true }).catch(() => {});
    const c = dlg.locator('button').filter({ hasText: /^\s*[×✕Xx]\s*$|닫기|^Close$/ }).first(); if (await c.isVisible().catch(() => false)) await c.click({ timeout: 5000 }).catch(() => {}); else await page.keyboard.press('Escape');
    await dlg.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); } };
  await dismiss(4000);
  await page.goto(FE + '/view/SCP0098', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000); console.log('url', page.url());
  if (!/SCP0098/i.test(page.url())) { const t = page.locator('button[class*="_tab_"]').filter({ hasText: /SCP0098|Mobility/i }).first(); await dismiss(2000); if (await t.isVisible({ timeout: 2000 }).catch(() => false)) await t.click({ timeout: 10000 }); console.log('url2', page.url()); await page.screenshot({ path: 'ui_probe2.png' }); }
  await page.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first().waitFor({ state: 'visible', timeout: 60000 }).catch(async e => { await page.screenshot({ path: 'ui_fail.png' }); throw e; });
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  for (const k of ['오늘 하루', 'Close', '닫기']) { const b = page.getByRole('button', { name: new RegExp(k) }).first(); if (await b.isVisible({ timeout: 500 }).catch(() => false)) await b.click().catch(() => {}); }
  const btn = page.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first();
  for (let i = 1; i <= N; i++) {
    const reqs = [];
    const onReq = r => { if (/call-proc/.test(r.url())) reqs.push({ url: r.url().replace(/^.*\/api\//, '').replace(BE, ''), t0: Date.now(), body: (r.postData() || '').slice(0, 300) }); };
    const onFin = async r => { const x = reqs.find(q => r.url().includes(q.url) && !q.t1); if (x) { x.t1 = Date.now(); try { const s = await r.sizes(); x.bytes = s.responseBodySize; } catch (e) {} } };
    page.on('request', onReq); page.on('requestfinished', onFin);
    const before = await page.locator('.wj-flexgrid:visible .wj-cells .wj-row').count().catch(() => 0);
    await page.evaluate(() => { window.__lt = []; if (!window.__ltObs) { window.__ltObs = new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime + performance.timeOrigin, e.duration]); }); window.__ltObs.observe({ type: 'longtask', buffered: false }); } });
    const tc = Date.now();
    await btn.click();
    // 응답 끝 대기
    for (let k = 0; k < 600; k++) { await page.waitForTimeout(50); if (reqs.length && reqs.every(q => q.t1)) break; }
    const tResp = Date.now();
    // 응답 뒤 화면 작업(그리드 그리기)이 끝날 때까지: 메인 스레드가 비어 evaluate 가 돌아올 때 + 그리드 행 보임
    await page.evaluate(() => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0))));
    let rows = 0; for (let k = 0; k < 200; k++) { rows = await page.locator('.wj-flexgrid:visible .wj-cells .wj-row').count().catch(() => 0); if (rows > 0) break; await page.waitForTimeout(50); }
    await page.evaluate(() => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0))));
    // 화면 바쁜 구간(50ms 넘는 작업)이 응답 뒤 500ms 동안 새로 생기지 않을 때까지 기다린 뒤, 마지막 바쁜 작업 끝 = 그리기 끝
    let lastEnd = 0; for (let k = 0; k < 100; k++) { const lt = await page.evaluate(() => window.__lt); lastEnd = Math.max(0, ...lt.map(x => x[0] + x[1])); if (Date.now() - Math.max(lastEnd, tResp) > 500) break; await page.waitForTimeout(100); }
    const lts = await page.evaluate(() => window.__lt);
    const tDraw = Math.max(lastEnd, tResp);
    const total = await page.locator('text=/Total|총/').first().innerText({ timeout: 500 }).catch(() => '');
    page.off('request', onReq); page.off('requestfinished', onFin);
    console.log(JSON.stringify({ run: i, click_to_resp: (tResp - tc) / 1000, click_to_drawn: (tDraw - tc) / 1000, after_resp_draw: (tDraw - tResp) / 1000, longtasks: lts.filter(x => x[0] >= tc).map(x => [Math.round(x[0] - tc), Math.round(x[1])]), visibleRows: rows, rowsBefore: before, totalText: total.slice(0, 60),
      reqs: reqs.map(q => ({ url: q.url, start: (q.t0 - tc) / 1000, sec: q.t1 ? (q.t1 - q.t0) / 1000 : null, bytes: q.bytes, same: reqs.length > 1 ? reqs.every(z => z.body === reqs[0].body && z.url === reqs[0].url) : undefined })) }));
    await page.waitForTimeout(1500);
  }
  await page.screenshot({ path: 'ui_time_last.png' });
  await br.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
