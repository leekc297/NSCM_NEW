// 팝업 캡처(2026-12-17 사용자 지시 'SSP, SCP 전체에 사용하는 팝업에 대해서 화면별이 아닌 팝업에 대한 캡쳐 및 설명 추가')
// 사용: node tools/Docs/popup_capture.js [화면ID ...] [--user minyonglee1] [--max-sec 2400]
//   대상 팝업 = Doc/화면설계서/_popup/popups.json(popup_doc.py scan). 화면을 차례로 열어 아래 순서로 팝업을 엶. 팝업마다 처음 1번만 찍음
//   1) 조회조건의 찾기 버튼(입력 + 찾기 팝업) 2) Search 로 조회한 뒤 그리드 위 버튼(저장, 삭제, 실행 같은 동작 버튼은 누르지 않음)
//   3) 위 그리드 첫 행 더블클릭(상세 팝업)
//   열린 창의 부품 이름 = React 부품 이름(개발 서버라 함수 이름이 남음)에서 Modal, Popup, Dialog 로 끝나는 첫 이름
//   묻는 창('하시겠습니까')이 뜨면 취소, 아니오, Close 로 닫고 OK 는 누르지 않음
// 결과: Doc/화면설계서/_popup/capture/<팝업>.png, <팝업>.json(화면, 여는 방법, 제목, 입력 항목, 버튼, 그리드 머리글), _popup_capture_log.csv
// 로그인, 메뉴 이동 방식은 manual_capture.js 와 같음
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join('C:/Projects/NSCM/tools/E2E/node_modules/playwright'));
const ROOT = path.resolve(__dirname, '..', '..');
const POPDIR = path.join(ROOT, 'Doc', '화면설계서', '_popup');
const OUT = path.join(POPDIR, 'capture');
const FE = 'http://127.0.0.1:5173';
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const USER = opt('--user', 'minyonglee1');
const MAXSEC = Number(opt('--max-sec', '2400'));
const ONLY = argv.filter((a, i) => /^[A-Z]{3}\d{4}$/.test(a) && !['--user', '--max-sec'].includes(argv[i - 1]));
const DATA = JSON.parse(fs.readFileSync(path.join(POPDIR, 'popups.json'), 'utf8'));
const WANT = new Set(DATA.popups.map(p => p.name));
// Condition = 조회 조건 저장 동작(2026-12-17 SCP0009 에서 '조회 조건이 저장되었습니다' 확인). 누르지 않음
// 글 안 어디에든 있으면 누르지 않는 동작 말(저장, 실행, 확정, 배정 같은 DB 변경 가능 동작)
const RISK_BTN = /\b(Logout|Log out|Login|Home|Save|Delete|Confirm|Execute|Execution|Run|Approve|Approval|Reject|Send|Fix|Unfix|Release|Apply|Copy|Submit|Generate|Auto|Sync|Import|Update|Modify|Register|Regist|Complete|Finish|Assign|Allocate|Cutoff|Close|Create|Calc|Condition|Mail|Interface|Transfer|Reset|Init|Rollback|Restore|Publish|Batch|Simulation|Engine)\b|저장|삭제|실행|확정|승인|반려|전송|배정|생성/i;
const SKIP_BTN = /^(Search|Save|Delete|Insert|Add|Excel|Sort|Filter|Condition|Reset Condition|Run|Execute|Confirm|Approve|Approval|Reject|Send|Unfix|Release|Apply|Copy|Submit|Cancel|Close|Mail|Interface|Engine|Create|Calc|Calculate|Recalc|Batch|Simulation|Transfer|Publish|Restore|Rollback|Init|Reset|Refresh|Clear|Download|Template|Up|Down|Expand|Collapse|Lock|Unlock|저장|삭제|실행|확정|승인|반려|전송|취소|닫기)/i;
// 메뉴 위치: 사내 메뉴 원장(Doc/tobefacts/db/menu.csv)의 화면ID → 상위 메뉴, 메뉴 이름
const menuCsv = fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv'), 'utf8').replace(/^\ufeff/, '').split(/\r?\n/);
const head = menuCsv[0].split(',');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const t00 = Date.now();
  const ui = id => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', '화면설계서', '_ui', id + '.ui.json'), 'utf8')); } catch { return null; } };
  const rows = menuCsv.slice(1).filter(Boolean).map(l => { const c = []; l.replace(/("([^"]|"")*"|[^,]*)(,|$)/g, (m, v) => { c.push(v.replace(/^"|"$/g, '').replace(/""/g, '"')); return ''; }); return c; });
  const byId = {}; const iId = head.indexOf('mnu_id'), iUp = head.indexOf('uppr_mnu_id'), iDesc = head.indexOf('mnu_desc'), iLv = head.indexOf('mnu_lv_no');
  for (const c of rows) byId[c[iId]] = c;
  const menuOf = id => {  // { top: 1단계 메뉴 이름, name: ui.json menu }
    const u = ui(id); let r = byId[id];
    for (let k = 0; r && k < 6 && String(r[iLv]) !== '1' && byId[r[iUp]]; k++) r = byId[r[iUp]];
    return { top: r && String(r[iLv]) === '1' ? r[iDesc] : '', name: u && u.menu };
  };
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  let page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  // 2026-12-17: 화면이 다시 그려져 사라진 버튼을 찾을 때 기본 대기 30초가 반복되어 SCP0009 에서 10분 넘게 멈춤. 대기 상한 5초
  const limit = pg => { pg.setDefaultTimeout(5000); pg.setDefaultNavigationTimeout(30000); };
  limit(page);
  const log = [['popup', 'screen', 'trigger', 'result', 'title']];
  let ts = Date.now(); const tooLong = () => Date.now() - ts > 180000;  // 화면 1개 한도 180초
  const got = new Set(fs.readdirSync(OUT).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')));
  const waitIdle = async () => { await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(800); };
  const dialogs = () => page.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiDialog-paper:visible, .wj-popup:visible');
  // 열린 창의 React 부품 이름. 창 DOM 에서 위로 fiber 를 따라가며 Modal, Popup, Dialog 로 끝나는 이름(공통 껍데기 CustomModal, Dialog 제외)
  const compName = (loc) => loc.evaluate(el => {
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber$')); let f = key ? el[key] : null; const names = [];
    for (let i = 0; f && i < 400; i++, f = f.return) { const t = f.type; const n = t && (t.displayName || t.name); if (n && /(Modal|Popup|Dialog)$/.test(n)) names.push(n); }
    return names;
  }).catch(() => []);
  const facts = (loc) => loc.evaluate(d => {
    const txt = e => ((e && e.textContent) || '').replace(/\s+/g, ' ').trim();
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const title = txt(d.querySelector('h2, h3, [class*=headerTitle], [class*=title]'));
    const labels = [...new Set([...d.querySelectorAll('label')].filter(vis).map(txt).filter(Boolean))];
    const buttons = [...new Set([...d.querySelectorAll('button')].filter(vis).map(txt).filter(Boolean))];
    const grids = [...d.querySelectorAll('.wj-flexgrid')].filter(vis).map(g => [...new Set([...g.querySelectorAll('.wj-colheaders .wj-cell')].map(txt).filter(Boolean))]);
    const text = txt(d).slice(0, 300);
    return { title, labels, buttons, grids, text };
  }).catch(() => ({}));
  const closeDialog = async () => {
    for (let k = 0; k < 4; k++) {
      const d = dialogs().last(); if (!(await d.isVisible({ timeout: 500 }).catch(() => false))) return;
      const b = d.locator('button', { hasText: /^\s*(Cancel|Close|No|취소|닫기|아니오|아니요)\s*$/i }).first();
      // 버튼이 Confirm(확인, OK) 1개뿐인 알림 창은 그 버튼으로 닫음(2026-12-17 SCP0009 '수정할 수 없는 플랜입니다.' 창이 남아 다음 화면 28개 메뉴 클릭 실패)
      const only = await d.locator('button:visible').evaluateAll(bs => bs.map(x => (x.textContent || '').trim()).filter(Boolean)).catch(() => []);
      const ack = d.locator('button:visible', { hasText: /^\s*(Confirm|OK|확인)\s*$/i }).first();
      if (await b.isVisible({ timeout: 300 }).catch(() => false)) await b.click().catch(() => {});
      else if (only.length === 1 && /^(Confirm|OK|확인)$/i.test(only[0])) await ack.click().catch(() => {});
      else {
        const x = d.locator('button[aria-label*=close i], button[class*=close i], [class*=closeButton] button, [class*=close] svg').first();
        if (await x.isVisible({ timeout: 300 }).catch(() => false)) await x.click().catch(() => {}); else await page.keyboard.press('Escape').catch(() => {});
      }
      await page.waitForTimeout(600);
    }
  };
  const closeNotice = async () => {  // 공지 팝업(등록 일시 글) 닫기. manual_capture.js closePopups 와 같음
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
  const shoot = async (screen, trigger) => {  // 열린 창 1개 기록. 묻는 창이면 이름 CustomDialog
    if (tooLong()) { await closeDialog(); return ''; }
    const d = dialogs().last(); if (!(await d.isVisible({ timeout: 2500 }).catch(() => false))) { log.push(['', screen, trigger, '창 없음', '']); return ''; }
    await page.waitForTimeout(1500); await waitIdle();
    const names = await compName(d); const f = await facts(d);
    // 부품 이름을 못 읽은 메시지 창(확인 버튼 1~2개, 그리드 없음) = 공통 메시지 창 CustomDialog
    const msgBox = !names.length && !(f.grids || []).length && (f.buttons || []).length <= 2 && (f.buttons || []).some(x => /^(Confirm|OK|확인|Cancel|취소)$/i.test(x));
    const name = names.find(n => WANT.has(n)) || (names.includes('CustomDialog') || msgBox ? 'CustomDialog' : '') || names[0] || '';
    const ask = /하시겠습니까|\?$/.test(f.text || '');
    if (!(name && WANT.has(name) && !got.has(name))) log.push([name, screen, trigger, names.length ? '이미 찍음 또는 대상 아님 ' + names.join(' ') : '부품 이름 못 읽음', String(f.title || f.text || '').slice(0, 80).replace(/[",\r\n]/g, ' ')]);
    if (name && WANT.has(name) && !got.has(name)) {
      await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (el.childElementCount < 3 && /Wijmo Evaluation Version/.test(el.textContent || '') && el.getBoundingClientRect().height < 80) el.style.visibility = 'hidden'; } });
      const bb = await d.boundingBox();
      const clip = bb ? { x: Math.max(0, bb.x - 8), y: Math.max(0, bb.y - 8), width: Math.min(1920 - Math.max(0, bb.x - 8), bb.width + 16), height: Math.min(1080 - Math.max(0, bb.y - 8), bb.height + 16) } : undefined;
      await page.screenshot({ path: path.join(OUT, name + '.png'), clip });
      fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ name, screen, trigger, components: names, ...f, at: new Date().toISOString() }, null, 1), 'utf8');
      got.add(name); log.push([name, screen, trigger, 'OK', String(f.title || '').replace(/[",\r\n]/g, ' ')]);
      console.log('OK', name, screen, trigger, f.title || '');
    }
    await closeDialog();
    return ask ? 'ask' : (name || 'unknown');
  };
  const login = async () => {
    await page.goto(FE, { waitUntil: 'domcontentloaded' });
    const st = await page.evaluate(async (id) => (await fetch('/api/user/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId: id }) })).status, USER);
    if (st !== 200) { console.log('로그인 실패', st); await browser.close(); process.exit(2); }
    await page.goto(FE, { waitUntil: 'domcontentloaded' }); await waitIdle(); await page.waitForTimeout(2500); await closeNotice();
  };
  await login();
  // 화면 1개 한도 180초. 브라우저 탭이 죽으면(Target crashed) 새 탭으로 다시 로그인하고 다음 화면으로 감
  // 화면 순서 = 아직 못 찍은 팝업을 많이 쓰는 화면부터
  const screens = (ONLY.length ? ONLY : DATA.screens).slice();
  const need = id => DATA.popups.filter(p => p.screens.includes(id) && !got.has(p.name)).length;
  screens.sort((a, b) => need(b) - need(a));
  for (const id of screens) {
    if ((Date.now() - t00) / 1000 > MAXSEC) { console.log('시간 한도', MAXSEC, '초. 멈춤'); break; }
    if (!need(id)) continue;
    const { top, name } = menuOf(id); ts = Date.now();
    if (!top || !name) { log.push(['', id, '', 'FAIL 메뉴 위치 없음', '']); continue; }
    try {
      // 화면마다 첫 화면에서 시작(앞 화면에 남은 창, 겹친 층 때문에 상위 메뉴 클릭이 10초 넘게 막힌 일 2026-12-17 SCP0010 등 4화면)
      await page.goto(FE, { waitUntil: 'domcontentloaded' }); await waitIdle(); await page.waitForTimeout(1500);
      await closeNotice(); await closeDialog();
      const topLink = () => page.locator('a', { hasText: new RegExp('^' + top.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first();
      if (!(await topLink().isVisible({ timeout: 5000 }).catch(() => false))) await login();  // 로그아웃 상태면 다시 로그인
      await topLink().click({ timeout: 10000 });
      await page.waitForTimeout(1200);
      const its = await page.locator('nav').getByText(name, { exact: true }).all();
      for (const k of its.map((_, j) => j)) { await its[k].evaluate(n => (n.closest('a') || n).click()); await page.waitForTimeout(1500); if (page.url().includes('/view/' + id) || its.length === 1) break; }
      await waitIdle(); await page.waitForTimeout(2500); await closeNotice(); await closeDialog();
      if (!page.url().includes('/view/' + id)) { log.push(['', id, '', 'FAIL 화면 못 엶 ' + page.url().replace(FE, ''), '']); continue; }
      // 1) 조회조건 찾기 버튼
      const fis = await page.locator('[class*=layoutContent] [class*=_formItem_]:visible').all();
      for (const fi of fis) {
        if (!need(id) || tooLong()) break;
        const bs = await fi.locator('button:visible').all();
        for (const b of bs) {
          const al = ((await b.getAttribute('aria-label').catch(() => '')) || '') + ((await b.getAttribute('title').catch(() => '')) || '');
          if (/Clear|Open|Close|calendar|choose date/i.test(al)) continue;
          const lab = ((await fi.locator('label').first().innerText().catch(() => '')) || '').trim();
          await b.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800);
          await shoot(id, `조회조건 ${lab} 찾기 버튼`); break;
        }
      }
      // 2) Search 뒤 그리드 위 버튼
      const sb = page.locator('button:visible', { hasText: /^\s*Search\s*\(F5\)\s*$/ }).first();
      if (need(id) && await sb.isVisible({ timeout: 2000 }).catch(() => false)) { await sb.click().catch(() => {}); await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(1500); await shoot(id, 'Search 뒤 메시지'); }
      const tb = await page.locator('[class*=layoutContent] button:visible').all();
      for (const b of tb) {
        if (!need(id) || tooLong()) break;
        const t = ((await b.innerText().catch(() => '')) || '').replace(/\s*\(F\d+\)\s*$/, '').trim();
        if (!t || SKIP_BTN.test(t) || RISK_BTN.test(t) || / X$/.test(t)) continue;  // 2026-12-17 SSP0060 에서 머리 영역 Logout 을 눌러 로그아웃된 일, 탭 닫기(Plan X)
        if (await b.evaluate(e => !!e.closest('header, [class*=header i], [class*=tab i]')).catch(() => true)) continue;
        if (await b.isDisabled().catch(() => true)) { log.push(['', id, `${t} 버튼`, '비활성 버튼', '']); continue; }
        if (await b.evaluate(e => !!e.closest('[class*=_formItem_], nav, [role=tablist]')).catch(() => true)) continue;
        await b.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800);
        await shoot(id, `${t} 버튼`);
      }
      // 3) 위 그리드 첫 행 더블클릭
      if (need(id) && !tooLong()) {
        const pt = await page.evaluate(() => {
          const g = [...document.querySelectorAll('.wj-flexgrid')].find(x => x.getBoundingClientRect().height > 0); const body = g && g.querySelector('.wj-cells'); if (!body) return null;
          const safe = c => !c.querySelector('button, a, input, select, textarea, [role=button]') && (c.textContent || '').trim() !== '' && !/^(Run|Create|Cancel|Delete|Save|Execute|Confirm|실행|삭제|저장|확정)$/i.test((c.textContent || '').trim());
          const cs = [...body.querySelectorAll('.wj-cell')].filter(c => c.getBoundingClientRect().width > 0 && safe(c)); if (!cs.length) return null;
          const r = cs[Math.min(2, cs.length - 1)].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        if (pt) { await page.mouse.dblclick(pt.x, pt.y); await page.waitForTimeout(1000); await shoot(id, '그리드 첫 행 더블클릭'); }
      }
      const ca = page.getByText('Close All', { exact: true }).first();
      if (await ca.isVisible().catch(() => false)) { await ca.click().catch(() => {}); await page.waitForTimeout(800); }
    } catch (e) {
      await page.screenshot({ path: path.join(POPDIR, '_fail_' + id + '.png') }).catch(() => {});
      log.push(['', id, '', 'FAIL ' + String(e.message).slice(0, 100).replace(/[",\r\n]/g, ' '), '']); console.log('FAIL', id, String(e.message).slice(0, 100));
      // 실패하면 새 탭으로 다시 로그인(남은 창, 겹친 층이 다음 화면을 막지 않게)
      await closeDialog().catch(() => {});
      await page.close().catch(() => {}); page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); limit(page); await login().catch(() => {});
    }
    if (tooLong()) log.push(['', id, '', 'CHECK 화면 한도 180초 넘음', '']);
  }
  for (const p of DATA.popups) if (!got.has(p.name)) log.push([p.name, p.screens.join(' '), '', '미확보', '']);
  fs.writeFileSync(path.join(POPDIR, '_popup_capture_log.csv'), '\ufeff' + log.map(r => r.map(v => `"${v}"`).join(',')).join('\r\n'), 'utf8');
  console.log(`[팝업 캡처] ${got.size}/${DATA.popups.length}종, ${((Date.now() - t00) / 1000).toFixed(0)}초`);
  await browser.close();
})();
