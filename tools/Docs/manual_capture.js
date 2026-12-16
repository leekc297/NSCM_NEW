// 매뉴얼 캡처: TO-BE 로컬 화면(http://127.0.0.1:5173/view/<화면ID>)을 열어 첫 화면을 <화면ID>.png 로 저장(2026-12-15, SSP 사용자 매뉴얼 원천)
// 사용: node tools/Docs/manual_capture.js <출력 폴더> <화면ID::상위 메뉴::메뉴 이름|...> [사용자ID] [--search]
// 2026-12-16 사용자 지시: --search 면 화면을 띄운 뒤 첫 Search 버튼을 눌러 조회하고, 조회 뒤 메시지 창은 글을 기록하고 닫은 다음 찍음. 기록 열 grid_rows, message 추가
// 새 세션에서 /view/<화면ID> 는 /view/home 으로 돌아감(2026-12-15 22:2x 확인). 그래서 상위 메뉴(Shipping, Supply)를 누른 뒤 nav 안 메뉴 이름을 DOM click 으로 눌러 화면을 띄움
// (Playwright 클릭은 접힌 묶음 제목이 가려 시간 초과). 이름이 같은 메뉴는 목록 순서로 n 번째를 고름. 찍은 뒤 Close All 로 탭을 닫음. 주소에 화면ID 가 없으면 CHECK
// 결과: <출력 폴더>/<화면ID>.png, _capture_log.csv(화면ID, 결과, 걸린 초, API 오류 수, 화면 제목 글)
// 로그인 방식, 공지 팝업 닫기, Wijmo 평가판 띠 숨김은 tools/Docs/uat_guide/capture.js 와 같음
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join('C:/Projects/NSCM/tools/E2E/node_modules/playwright'));
const OUT = process.argv[2];
const IDS = (process.argv[3] || '').split('|').filter(Boolean).map(x => { const [id, top, name] = x.split('::'); return { id, top, name }; });
const SEARCH = process.argv.includes('--search');
const USER = (process.argv[4] && !process.argv[4].startsWith('--')) ? process.argv[4] : 'minyonglee1';
// 2026-12-16: --preset <json> = 화면별 조회 조건 고정값. { "<화면ID>": [ {label, value(옵션 글 앞부분)} | {label, from, to(기간)} | {label, try(옵션 n개 차례로 조회)} ] }
//   기본 조건으로 0행인 화면(SCP0041, SSP0005)에 DB 에 데이터가 있는 조건을 넣어 조회함. 적용 내용은 ui.json preset 에 남김
const PI = process.argv.indexOf('--preset');
const PRESET = PI > 0 ? JSON.parse(fs.readFileSync(process.argv[PI + 1], 'utf8')) : {};
const FE = 'http://127.0.0.1:5173';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const log = [['screen_id', 'result', 'sec', 'api_errors', 'grid_rows', 'message', 'title_text']];
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  let apiErr = 0;
  page.on('response', r => { if (r.url().includes('/api/') && r.status() >= 400) apiErr++; });
  const closePopups = async () => {
    for (let i = 0; i < 8; i++) {
      const reg = page.getByText(/등록 일시/).first();
      if (!(await reg.isVisible({ timeout: 1000 }).catch(() => false))) return;
      const b = await reg.boundingBox();
      const x = page.locator('button:visible').filter({ has: page.locator('svg') });
      let closed = false;
      for (const h of await x.all()) { const bb = await h.boundingBox(); if (bb && b && bb.y < b.y - 500 && bb.x > b.x + 500 && bb.y > 150) { await h.click().catch(() => {}); closed = true; break; } }
      if (!closed) await page.mouse.click(1307, 192);
      await page.waitForTimeout(700);
    }
  };
  const closeDialogs = async () => {  // 조회 뒤 메시지 창: 글을 모아 두고 OK, 확인, Close 버튼으로 닫음
    const got = [];
    for (let i = 0; i < 4; i++) {
      const d = page.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last();
      if (!(await d.isVisible({ timeout: 800 }).catch(() => false))) break;
      got.push(((await d.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 160));
      // 확인 질문 창('~하시겠습니까?', Cancel 버튼 있음)은 Cancel 로 닫음. 알림 창만 OK, Confirm 으로 닫음(2026-12-16 SCP0134 조회 때 실행 확인 창에 Confirm 이 눌린 일)
      const ask = /하시겠습니까|\?\s*$|Are you sure|Do you want/i.test(got[got.length - 1] || '') && await d.locator('button', { hasText: /^\s*(Cancel|취소|No|아니오)\s*$/ }).first().isVisible().catch(() => false);
      const b = ask ? d.locator('button', { hasText: /^\s*(Cancel|취소|No|아니오)\s*$/ }).first() : d.locator('button', { hasText: /^\s*(OK|확인|Confirm|Close|닫기|Yes|예)\s*$/ }).first();
      if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); else await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
    }
    return got.join(' / ');
  };
  const waitIdle = async () => {  // 조회 로딩 표시(role=progressbar)가 사라질 때까지 최대 300초
    await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
    const t = Date.now();
    while (Date.now() - t < 300000) {
      const busy = await page.evaluate(() => [...document.querySelectorAll('[role="progressbar"], .MuiCircularProgress-root, .wj-state-loading')].some(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0'; }));
      if (!busy) break;
      if (process.env.CAP_DEBUG && Date.now() - t > 5000) console.log('BUSY 5초 넘음');
      await page.waitForTimeout(1000);
    }
    await page.waitForTimeout(2000);
  };
  // 2026-12-16 사용자 지시(화면설계서를 TO-BE UI 기준으로): 찍는 순간의 화면 구성을 <화면ID>.ui.json 으로 저장
  //   조회조건(이름, 필수, 종류, 값, 잠김), 버튼(글, 속한 그리드), 그리드(제목, 총 건수, 머리글, 표시 행 수), 화면 안 탭
  const uiFacts = () => page.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const txt = e => ((e && e.textContent) || '').replace(/\s+/g, ' ').trim();
    const box = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
    const root = document.querySelector('[class*=layoutContent]') || document.body;
    const conds = [...root.querySelectorAll('[class*=_formItem_]')].filter(vis).map(fi => {
      const lab = fi.querySelector('label'); const label = txt(lab);
      const req = !!(lab && lab.previousElementSibling && lab.previousElementSibling.querySelector('svg'));
      const ins = [...fi.querySelectorAll('input')].filter(i => i.type !== 'hidden');
      const chips = [...fi.querySelectorAll('.MuiChip-label')].map(txt);
      const btns = [...fi.querySelectorAll('button')].filter(b => !/^(Clear|Open|Close)$/.test(b.getAttribute('aria-label') || b.title || ''));
      let kind = '입력칸', value = '';
      const cb = ins.find(i => i.type === 'checkbox');
      if (cb) { kind = '체크박스'; value = (cb.checked ? '선택' : '선택 안 함') + (txt(cb.closest('label')) ? ' ' + txt(cb.closest('label')) : ''); }
      else if (fi.querySelector('[aria-label=calendar]') || ins.some(i => /YYYY/.test(i.placeholder || ''))) { const v = ins.map(i => i.value).filter(Boolean); kind = v.length > 1 || ins.length > 1 ? '기간' : '날짜'; value = v.join(' ~ '); }
      else if (ins.some(i => i.getAttribute('role') === 'combobox')) { kind = chips.length || fi.querySelector('.MuiChip-root') ? '다중 선택 콤보' : '콤보'; value = chips.length ? chips.join(', ') : ins.map(i => i.value).join(', '); }
      else if (btns.length) { kind = '입력 + 찾기 팝업'; value = ins.map(i => i.value).join(', '); }
      else value = ins.map(i => i.value).join(', ');
      if (fi.querySelector('textarea')) { kind = '여러 줄 입력'; value = [...fi.querySelectorAll('textarea')].map(t => t.value).join(', '); }
      const disabled = ins.length > 0 && ins.every(i => i.disabled);
      return { label, required: req, kind, value, disabled, ...box(fi) };
    });
    const grids = [...root.querySelectorAll('.wj-flexgrid')].filter(vis).map(g => {
      const gb = g.getBoundingClientRect();
      const heads = [...new Set([...g.querySelectorAll('.wj-colheaders .wj-cell')].map(txt).filter(Boolean))];
      const rows = g.querySelectorAll('.wj-cells .wj-row').length;
      // 제목, 총 건수 = 그리드 위 90px 안, 가로가 겹치는 글
      const near = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6,span,p,div,strong')].filter(e => e.childElementCount <= 1 && vis(e) && !g.contains(e)).map(e => ({ e, r: e.getBoundingClientRect(), t: txt(e) }))
        .filter(o => o.t && o.t.length <= 60 && o.r.bottom <= gb.top + 2 && o.r.bottom >= gb.top - 90 && o.r.right > gb.left && o.r.left < gb.right);
      const total = (near.find(o => /총\s*[\d,]+\s*건/.test(o.t)) || {}).t || '';
      const tcand = near.filter(o => !/총\s*[\d,]+|\(F\d+\)|^(Sum|No)$/.test(o.t) && !o.e.closest('button') && !o.e.closest('[class*=_formItem_]') && parseFloat(getComputedStyle(o.e).fontWeight) >= 600).sort((a, b) => b.r.bottom - a.r.bottom);
      return { title: tcand.length ? tcand[0].t : '', total, headers: heads, visibleRows: rows, ...box(g) };
    });
    const buttons = [...root.querySelectorAll('button')].filter(b => vis(b) && txt(b) && !b.closest('[class*=_formItem_]') && !b.closest('[role=tablist]')).map(b => {
      const r = b.getBoundingClientRect();
      const under = grids.filter(g => g.y >= r.bottom - 4 && g.y - r.bottom < 120 && g.x < r.right && g.x + g.w > r.left).sort((a, c) => a.y - c.y)[0];
      const area = /^Search/.test(txt(b)) ? '조회 영역' : under ? (under.title || `그리드 ${grids.indexOf(under) + 1}`) : '';
      return { text: txt(b), disabled: b.disabled, grid: area, y: Math.round(r.y) };
    }).filter(b => b.y >= 90 && !/^(Home|Close others|Close All)$/.test(b.text));
    const tabs = [...root.querySelectorAll('[role=tab]')].filter(vis).map(t => ({ text: txt(t), selected: t.getAttribute('aria-selected') === 'true' }));
    const title = txt([...root.querySelectorAll('*')].filter(e => vis(e) && e.childElementCount === 0 && txt(e) && e.getBoundingClientRect().y < 140 && e.getBoundingClientRect().y > 95).sort((a, c) => parseFloat(getComputedStyle(c).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0]);
    return { title, conditions: conds, buttons, grids, tabs };
  });
  // 2026-12-16: 기본 조건으로 0행이면 조건을 넓혀 다시 조회. 바꾼 조건은 ui.json zero_retry 에 남김
  //   1) ALL 이 아닌 콤보를 ALL 로 2) Div 를 다른 값으로(최대 4개) 3) 기간 시작일을 1년 앞으로
  const gridRows = () => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.wj-flexgrid')].filter(g => g.getBoundingClientRect().height > 0).map(g => g.querySelectorAll('.wj-cells .wj-row').length)));
  const formItems = () => page.locator('[class*=layoutContent] [class*=_formItem_]:visible');
  const comboPick = async (fi, want) => {  // want = 옵션 글(정확히 같음) 또는 숫자(몇 번째)
    const inp = fi.locator('input[role=combobox]').first();
    if (!(await inp.isVisible().catch(() => false)) || await inp.isDisabled().catch(() => true)) return '';
    await inp.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(600);
    const opts = page.locator('[role="option"]:visible'); const n = await opts.count(); let got = '';
    for (let i = 0; i < n; i++) {
      const tx = ((await opts.nth(i).innerText().catch(() => '')) || '').trim();
      if ((typeof want === 'string' && tx === want) || (typeof want === 'number' && i === want)) { await opts.nth(i).click().catch(() => {}); got = tx; break; }
    }
    if (!got) await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(500); return got;
  };
  const fiByLabel = async (lab) => { for (const fi of await formItems().all()) { const t = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim(); if (t === lab) return fi; } return null; };
  const comboStart = async (fi, want) => {  // 옵션 글이 want 로 시작하는 값을 고름
    const inp = fi.locator('input[role=combobox]').first();
    await inp.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(600);
    const opts = page.locator('[role="option"]:visible'); const n = await opts.count();
    for (let i = 0; i < n; i++) { const tx = ((await opts.nth(i).innerText().catch(() => '')) || '').trim(); if (tx.startsWith(want)) { await opts.nth(i).click().catch(() => {}); await page.waitForTimeout(500); return tx; } }
    await page.keyboard.press('Escape').catch(() => {}); return '';
  };
  const applyPreset = async (id) => {
    const out = [];
    for (const p of (PRESET[id] || []).filter(x => !x.try)) {
      const fi = await fiByLabel(p.label); if (!fi) { out.push(`${p.label}: 항목 없음`); continue; }
      if (p.value !== undefined) { const g = await comboStart(fi, p.value); out.push(`${p.label}: ${g || p.value + ' 못 고름'}`); }
      if (p.from) {
        const ins = fi.locator('input[placeholder*=YYYY]'); const vals = [p.from, p.to];
        for (let q = 0; q < Math.min(2, await ins.count()); q++) { const el = ins.nth(q); await el.fill(vals[q]).catch(() => {}); await el.press('Enter').catch(() => {}); await page.keyboard.press('Tab').catch(() => {}); await page.waitForTimeout(500); }
        out.push(`${p.label}: ${(await ins.evaluateAll(es => es.map(e => e.value))).join(' ~ ')}`);
      }
    }
    return out;
  };
  const presetTry = async (id, sb) => {  // 0행이면 try 항목의 옵션을 차례로 골라 조회
    const out = [];
    for (const p of (PRESET[id] || []).filter(x => x.try)) {
      const fi = await fiByLabel(p.label); if (!fi) continue;
      for (let k = 0; k < p.try; k++) {
        const g = await comboPick(fi, k); if (!g) continue;
        await sb.click({ timeout: 10000 }); await page.waitForTimeout(1500); await waitIdle(); const m = await closeDialogs();
        out.push(`${p.label}: ${g}` + (m ? ' 메시지 ' + m.slice(0, 60) : ''));
        if (await gridRows()) return out;
      }
    }
    return out;
  };
  const zeroRetry = async (sb) => {
    const log = []; const search = async () => { await sb.click({ timeout: 10000 }); await page.waitForTimeout(1500); await waitIdle(); const m = await closeDialogs(); return m; };
    const fis = await formItems().all();
    for (const fi of fis) {
      const lab = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim();
      const req = await fi.locator('label').first().evaluate(l => !!(l.previousElementSibling && l.previousElementSibling.querySelector('svg'))).catch(() => false);
      const inp = fi.locator('input[role=combobox]').first();
      if (req || /^Div/.test(lab) || !(await inp.isVisible().catch(() => false)) || await fi.locator('.MuiChip-root').count()) continue;
      const v = await inp.inputValue().catch(() => '');
      if (v && v !== 'ALL') { const g = await comboPick(fi, 'ALL'); if (g) log.push(`${lab}: ${v} → ALL`); }
    }
    if (log.length) { const m = await search(); if (m) log.push('메시지 ' + m.slice(0, 80)); if (await gridRows()) return log; }
    for (const fi of fis) {
      const lab = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim();
      if (!/^Div/.test(lab) || await fi.locator('.MuiChip-root').count()) continue;
      const inp = fi.locator('input[role=combobox]').first(); const v0 = await inp.inputValue().catch(() => '');
      for (let k = 0; k < 5; k++) {
        const g = await comboPick(fi, k); if (!g || g === v0) continue;
        log.push(`${lab}: ${v0} → ${g}`); const m = await search(); if (m) log.push('메시지 ' + m.slice(0, 80));
        if (await gridRows()) return log;
      }
      break;
    }
    for (const fi of fis) {  // Div 밖 필수 콤보(Plan Date 같은)도 다른 값 3개까지
      const lab = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim();
      const req = await fi.locator('label').first().evaluate(l => !!(l.previousElementSibling && l.previousElementSibling.querySelector('svg'))).catch(() => false);
      const inp = fi.locator('input[role=combobox]').first();
      if (!req || /^Div/.test(lab) || !(await inp.isVisible().catch(() => false)) || await inp.isDisabled().catch(() => true) || await fi.locator('.MuiChip-root').count()) continue;
      const v0 = await inp.inputValue().catch(() => '');
      for (let k = 0; k < 4; k++) {
        const g = await comboPick(fi, k); if (!g || g === v0) continue;
        log.push(`${lab}: ${v0} → ${g}`); const m = await search(); if (m) log.push('메시지 ' + m.slice(0, 80));
        if (await gridRows()) return log;
      }
    }
    for (const fi of fis) {  // 기간: 시작일과 종료일을 함께 1년 앞으로. 값이 안 바뀌면 기록만
      const ins = fi.locator('input[placeholder*=YYYY]'); const cnt = await ins.count(); if (!cnt) continue;
      const lab = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim();
      const ch = [];
      for (let q = 0; q < cnt; q++) {
        const el = ins.nth(q); const v = await el.inputValue().catch(() => ''); const m = v.match(/^(\d{4})(.*)$/); if (!m) continue;
        const nv = (parseInt(m[1], 10) - 1) + m[2];
        await el.fill(nv).catch(() => {}); await el.press('Enter').catch(() => {}); await page.keyboard.press('Tab').catch(() => {}); await page.waitForTimeout(500);
        const after = await el.inputValue().catch(() => '');
        ch.push(after === nv ? `${v} → ${nv}` : `${v} 바꾸지 못함`);
      }
      if (!ch.length) continue;
      log.push(`${lab}: ${ch.join(', ')}`);
      const mm = await search(); if (mm) log.push('메시지 ' + mm.slice(0, 80));
      if (await gridRows()) return log;
      break;
    }
    return log;
  };
  const pickFirst = async (label) => {  // 조회 조건 라벨 옆 콤보를 열고 첫 값(빈 값 제외)을 고름
    const ok = await page.evaluate((lb) => {
      const norm = x => (x || '').replace(/\s+/g, ' ').trim().replace(/^\*/, '').trim();
      const ls = [...document.querySelectorAll('label, span, div, p')].filter(e => e.childElementCount <= 2 && norm(e.textContent) === lb && e.getBoundingClientRect().height > 0);
      for (const l of ls) {
        let n = l;
        for (let i = 0; i < 5 && n; i++) {
          n = n.parentElement;
          const c = n && n.querySelector('[role="combobox"], [aria-haspopup="listbox"], .wj-combobox .wj-btn, select');
          if (c) { c.setAttribute('data-cap-pick', '1'); return true; }
        }
      }
      return false;
    }, label);
    if (!ok) return false;
    const c = page.locator('[data-cap-pick="1"]').first();
    await c.click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(800);
    const opts = page.locator('[role="option"]:visible, .wj-listbox-item:visible');
    const n = await opts.count();
    let done = false;
    for (let i = 0; i < n && !done; i++) {
      const o = opts.nth(i); const tx = ((await o.innerText().catch(() => '')) || '').trim();
      if (tx && !/^(ALL|전체|선택|Select)$/i.test(tx)) { await o.click().catch(() => {}); done = true; }
    }
    if (!done && n) { await opts.first().click().catch(() => {}); done = true; }
    await page.keyboard.press('Escape').catch(() => {});
    await page.evaluate(() => document.querySelectorAll('[data-cap-pick]').forEach(e => e.removeAttribute('data-cap-pick')));
    await page.waitForTimeout(800);
    return done;
  };
  await page.goto(FE, { waitUntil: 'domcontentloaded' });
  const st = await page.evaluate(async (id) => { const res = await fetch('/api/user/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: id }) }); return res.status; }, USER);
  console.log('login', st);
  if (st !== 200) { console.log('로그인 실패'); await browser.close(); process.exit(2); }
  await page.goto(FE, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const seen = {};
  for (const { id, top, name } of IDS) {
    const nth = seen[name] = (seen[name] === undefined ? 0 : seen[name] + 1);
    const t0 = Date.now(); apiErr = 0; let result = 'OK'; let title = ''; let rows = ''; let msg = ''; const picked = []; let detail = false; let zero = []; let preset = [];
    try {
      await closePopups(); await closeDialogs();
      await page.locator('a', { hasText: new RegExp('^' + top.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click({ timeout: 10000 });
      await page.waitForTimeout(1200);
      const its = await page.locator('nav').getByText(name, { exact: true }).all();
      if (its.length <= nth) throw new Error(`메뉴 이름 못 찾음 ${name} (${its.length}건)`);
      // 같은 이름 메뉴가 여럿이면 주소에 화면ID 가 나올 때까지 n 번째부터 차례로 누름(2026-12-16 DMF0045 를 빼서 SSP0046 순서가 바뀜)
      for (const k of [nth, ...its.map((_, j) => j).filter(j => j !== nth)]) {
        await its[k].evaluate(n => (n.closest('a') || n).click());
        await page.waitForTimeout(1500);
        if (page.url().includes('/view/' + id) || its.length === 1) break;
      }
      await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(3000);
      await closePopups();
      if (SEARCH) {
        const sb = page.locator('button:visible', { hasText: /^\s*Search\s*\(F5\)\s*$/ }).first();
        if (await sb.isVisible({ timeout: 3000 }).catch(() => false)) {
          preset = await applyPreset(id);
          await sb.click({ timeout: 10000 });
          await page.waitForTimeout(1500);
          await waitIdle();
          msg = await closeDialogs();
          // 필수 조건 메시지('<항목> 값은 필수 입력 항목입니다')면 그 항목 콤보의 첫 값을 골라 1번 더 조회(최대 3항목)
          for (let t = 0; t < 3 && /필수/.test(msg); t++) {
            const m = msg.match(/([^\/]+?)\s*값은 필수/); if (!m) break;
            const label = m[1].trim();
            const ok = await pickFirst(label); if (ok) picked.push(label);
            if (!ok) { msg = `${msg} (${label} 콤보 값 고르기 못함)`; break; }
            await sb.click({ timeout: 10000 });
            await page.waitForTimeout(1500);
            await waitIdle();
            msg = await closeDialogs();
            if (!msg) msg = '';
          }
        } else msg = 'Search 버튼 없음';
        if (PRESET[id] && !(await gridRows())) { preset = preset.concat(await presetTry(id, sb)); msg = ''; }
        if (!msg && !(await gridRows())) { zero = await zeroRetry(sb); msg = (zero.find(x => x.startsWith('메시지 ')) || '').replace('메시지 ', ''); }
        // 아래 그리드가 비어 있으면 행이 있는 위 그리드의 맨 위 행을 클릭, 그대로면 더블클릭(위 행 선택으로 상세를 채우는 화면, 2026-12-16). 최대 3번
        const counts = () => page.evaluate(() => [...document.querySelectorAll('.wj-flexgrid')].filter(g => g.getBoundingClientRect().height > 0).map(g => g.querySelectorAll('.wj-cells .wj-row').length));
        const firstCell = (gi) => page.evaluate((gi) => {
          const g = [...document.querySelectorAll('.wj-flexgrid')].filter(x => x.getBoundingClientRect().height > 0)[gi];
          const body = g && g.querySelector('.wj-cells'); if (!body) return null;
          // 버튼, 링크, 입력칸, 체크박스가 든 칸과 Run, Create 같은 동작 글 칸은 누르지 않음(2026-12-16 SCP0134 Engine Run 칸이 눌려 실행 확인 창이 뜬 일)
          const safe = c => !c.querySelector('button, a, input, select, textarea, [role=button]') && !/^(Run|Create|Cancel|Delete|Save|Execute|Confirm|실행|삭제|저장|확정)$/i.test((c.textContent || '').trim()) && (c.textContent || '').trim() !== '';
          const all = [...body.querySelectorAll('.wj-cell')].filter(c => { const r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top >= body.getBoundingClientRect().top - 1; });
          if (!all.length) return null;
          const top = Math.min(...all.map(c => c.getBoundingClientRect().top));
          const row = all.filter(c => Math.abs(c.getBoundingClientRect().top - top) < 2).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
          const ok = row.slice(1).filter(safe);
          if (!ok.length) return null;
          const r = ok[Math.min(1, ok.length - 1)].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, gi);
        for (let t = 0; t < 3 && !msg; t++) {
          const gr = await counts();
          const e = gr.findIndex((x, k) => k > 0 && x === 0); const gi = e > 0 && gr[e - 1] > 0 ? e - 1 : -1;  // 빈 그리드 바로 앞 그리드
          if (gi < 0) break;
          const pt = await firstCell(gi); if (!pt) break;
          await page.mouse.click(pt.x, pt.y); await waitIdle(); msg = await closeDialogs(); detail = true;
          const after = await counts();
          if (JSON.stringify(after) !== JSON.stringify(gr)) continue;
          await page.mouse.dblclick(pt.x, pt.y); await waitIdle(); msg = await closeDialogs();
          if (JSON.stringify(await counts()) === JSON.stringify(gr)) break;
        }
        rows = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.wj-flexgrid')].filter(g => g.getBoundingClientRect().height > 0).map(g => g.querySelectorAll('.wj-cells .wj-row').length)));
        if (msg) result = 'CHECK 조회 메시지';
        else if (!rows) result = 'CHECK 조회 0행';
      }
      await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (el.childElementCount < 3 && /Wijmo Evaluation Version/.test(el.textContent || '') && el.getBoundingClientRect().height < 80) el.style.visibility = 'hidden'; } });
      title = (await page.evaluate(() => (document.body.innerText || '').split('\n').slice(0, 40).join(' ').slice(0, 300))).replace(/[",\r\n]/g, ' ');
      if (!page.url().includes('/view/' + id)) result = 'CHECK 주소 ' + page.url().replace(FE, '');
      else if (/404|Not Found|권한이 없|페이지를 찾을 수 없/.test(title)) result = 'CHECK 오류 글';
      await page.screenshot({ path: path.join(OUT, id + '.png') });
      try { const f = await uiFacts(); f.screen_id = id; f.menu = name; f.url = page.url().replace(FE, ''); f.searched = SEARCH; f.search_message = msg; f.auto_picked = picked; f.detail_clicked = detail; f.zero_retry = zero; f.preset = preset; f.at = new Date().toISOString(); fs.writeFileSync(path.join(OUT, id + '.ui.json'), JSON.stringify(f, null, 1), 'utf8'); }
      catch (e) { console.log(id, '화면 구성 저장 실패', String(e.message).slice(0, 120)); }
      const ca = page.getByText('Close All', { exact: true }).first();
      if (await ca.isVisible().catch(() => false)) { await ca.click().catch(() => {}); await page.waitForTimeout(800); }
    } catch (e) { result = 'FAIL ' + String(e.message).slice(0, 100).replace(/[",\r\n]/g, ' '); }
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    log.push([id, result, sec, apiErr, rows, String(msg).replace(/[",\r\n]/g, ' '), title]);
    console.log(id, result, sec + 's', 'apiErr=' + apiErr, 'rows=' + rows, msg ? 'msg=' + String(msg).slice(0, 80) : '');
  }
  fs.writeFileSync(path.join(OUT, '_capture_log.csv'), '\ufeff' + log.map(r => r.map(v => `"${v}"`).join(',')).join('\r\n'), 'utf8');
  await browser.close();
  // 2026-12-16 사용자 지시 '화면 캡처는 조회 전 상태로 캡처'(10_RULES_KEEP.md H25): 기록을 doc_basis_check.py capture 로 검사. 조회 전 캡처, 조회 0건 사유 없음이 있으면 종료코드 3
  { const r = require('child_process').spawnSync('python', [path.join(__dirname, 'doc_basis_check.py'), 'capture', path.join(OUT, '_capture_log.csv')], { encoding: 'utf8', timeout: 60000 });
    process.stdout.write(String(r.stdout || '')); if (r.stderr) process.stderr.write(String(r.stderr));
    if (r.status !== 0) { console.log(`[FAIL] 캡처 검사 종료코드 ${r.status}${SEARCH ? '' : ' (--search 없이 찍음)'}`); process.exitCode = 3; } }
})();
