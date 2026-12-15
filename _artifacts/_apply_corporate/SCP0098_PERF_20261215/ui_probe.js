const { chromium } = require('C:/Projects/NSCM/tools/E2E/node_modules/playwright');
(async () => {
  const br = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await (await br.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'domcontentloaded' });
  console.log(await page.evaluate(async () => (await fetch('http://localhost:8080/user/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: 'minyonglee1' }) })).status));
  await page.goto('http://127.0.0.1:5173/view/SCP0098', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  console.log(page.url());
  await page.screenshot({ path: 'ui_probe.png' });
  console.log((await page.locator('body').innerText()).slice(0, 800));
  await br.close();
})();
