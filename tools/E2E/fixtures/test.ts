import * as fs from 'node:fs';
import * as path from 'node:path';
import { test as base } from '@playwright/test';
import { noteLogin, waitLangHolder } from '../lib/langacct';
import { Nscm, CFG, FE, beLogMark, beLogErrors } from '../lib/nscm';
import { installRequestMutations, flushMutationLog } from '../lib/mutate';
import { installWriteGuard, recordKind, type Guard } from '../lib/writeguard';
import { pageReg } from '../lib/pagereg';
import { shareDirtyReason } from '../lib/share5xx';
import { guardEvaluate } from '../lib/evalguard';
export type Opts = { account: string; division: string };
// 2026-12-03 VMO 20261202234726_SELF: 프로젝트 루트 = vibe-ctx.js projectRoot(NSCM = 종전 __dirname/../../.. 과 같은 값) · 모듈 읽기 실패면 종전 계산
const PROJECT_ROOT: string = (() => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')) as { projectRoot: () => string }).projectRoot();
  } catch { return path.join(__dirname, '..', '..', '..'); }
})();

// 2026-11-06(속도 개선 ① 계측): 테스트 1건의 시간을 구간별로 잰다 — 로그인 · 화면 열기 · 조회 · 고정 대기(page.waitForTimeout) · 나머지(본문).
//   판정·동작은 바꾸지 않는다(원 함수를 그대로 부르고 걸린 시간만 더함). 결과 = 한 줄 JSON 을 _test_timing.jsonl 에 덧붙인다
//   (VERIFY_ID 있으면 Doc/verify/<ID>/ · 없으면 E2E_RESULTS 또는 Doc/e2e/results/). 팝업으로 새로 뜬 page 의 대기는 세지 않는다(한계).
const TIMING_RUN = new Date().toISOString();
// 2026-11-20 작업 재개(플랜 vm-ui-snug-mountain R3): 시험 기록에 실행 ID(vrun = VERIFY_RUN_ID), 묶음 제목(tp), 전체 제목(full), 최종 상태, 재시도 상한(rmax), 오류 문구 첫 500자(err) , 
//   동시 실행 단계(phase)와 쓰기 요청 차단 여부(wblocked)를 남긴다. 끊긴 E2E 를 다시 돌릴 때 끝난 시험을 건너뛰고 보고서 항목을 이 기록으로 다시 만든다(e2e_shard.py done_tests, carry_report).
//   상태는 픽스처 정리(BE DB 오류 판정)까지 끝난 값으로 쓴다, 정리에서 실패로 바뀌면 failed
const VRUN = process.env.VERIFY_RUN_ID || '';
// eslint-disable-next-line no-control-regex
const plainErr = (m: unknown): string => String(m || '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').slice(0, 500);
// 시간초과로 끝난 locator.waitFor(= '나타나면 쓰고 아니면 넘어가는' 탐침이 시간을 다 쓴 경우)를 위치별로 센다 — 'miss@파일:줄'.
//   Locator 프로토타입을 워커당 1회 감싼다(원 함수 그대로 호출 · 예외도 그대로 던짐). 현재 테스트의 기록 함수는 CUR_SITE 로 연결.
//   ⚠ 한계: Promise.race 에서 진 쪽(다른 쪽이 먼저 성공)의 시간초과도 miss 로 잡힌다 — 이 대기는 뒤에서 혼자 끝나 실제 시간을 쓰지 않는다
//     (실측 13:54 SCP0127 smoke: miss@nscm.ts:174 = activateScreenTab body() 의 SearchArea 쪽 8.0s, 그 테스트의 open 은 1.9s). miss 는 '후보 위치' 로만 읽는다.
let CUR_SITE: ((k: string, ms: number, stack?: string) => void) | null = null;
let LOCATOR_WRAPPED = false;
function wrapLocatorWaitFor(page: import('@playwright/test').Page) {
  if (LOCATOR_WRAPPED) return; LOCATOR_WRAPPED = true;
  const proto = Object.getPrototypeOf(page.locator('body')) as { waitFor: (...a: unknown[]) => Promise<void> };
  const orig = proto.waitFor;
  proto.waitFor = async function (this: unknown, ...a: unknown[]) {
    const s = Date.now(); const st = CUR_SITE ? new Error().stack : '';  // 호출 위치는 await 전에 잡는다(Promise.race 안 호출은 await 뒤 스택에 호출자가 없다)
    try { return await orig.apply(this, a); } catch (e) { if (CUR_SITE) CUR_SITE('miss', Date.now() - s, st); throw e; }
  };
}
function timingProbe(n: Nscm, page: import('@playwright/test').Page) {
  const t0 = Date.now();
  // 2026-12-02 VMO 20261202085921_SELF: 시험 시작 때 Doc/verify/<ID>/cond_plan.json 유무(VERIFY_ID 없으면 기록 안 함). chkspeed_scan.py P8 이 탐지 시각 대신 이 값을 씀
  const vid0 = (process.env.VERIFY_ID || '').toUpperCase();
  let condPlan: boolean | undefined;
  try { condPlan = vid0 ? fs.existsSync(path.join(PROJECT_ROOT, 'Doc', 'verify', vid0, 'cond_plan.json')) : undefined; } catch { condPlan = undefined; }
  const acc: Record<string, number> = { login: 0, open: 0, search: 0, wait: 0 };
  const cnt: Record<string, number> = { login: 0, open: 0, search: 0, wait: 0 };
  const add = (k: string, ms: number) => { acc[k] = (acc[k] || 0) + ms; cnt[k] = (cnt[k] || 0) + 1; };
  // 호출 위치(스펙·lib 파일:줄)별 누적 — 긴 테스트(W4c 등) 안에서 어느 줄의 대기·조회가 시간을 쓰는지(상위 15곳만 기록)
  const sites: Record<string, number> = {};
  const site = (k: string, ms: number, stack?: string) => {
    const ln = (stack || new Error().stack || '').split(/\r?\n/).slice(2).find(l => /\.spec\.ts:|[\\/]lib[\\/][a-z0-9-]+\.ts:/i.test(l) && !/fixtures[\\/]test\.ts/.test(l)) || '';
    const m = /([A-Za-z0-9_.-]+\.ts):(\d+)/.exec(ln); const key = k + '@' + (m ? m[1] + ':' + m[2] : '?');
    sites[key] = (sites[key] || 0) + ms;
  };
  const wrap = <K extends 'loginAs' | 'openScreen' | 'search'>(name: K, key: string) => {
    const orig = (n[name] as unknown as (...a: unknown[]) => Promise<unknown>).bind(n);
    (n as unknown as Record<string, unknown>)[name] = async (...a: unknown[]) => { const s = Date.now(); try { return await orig(...a); } finally { add(key, Date.now() - s); site(key, Date.now() - s); } };
  };
  wrap('openScreen', 'open'); wrap('search', 'search');
  wrapLocatorWaitFor(page); CUR_SITE = (k, ms, st) => { add(k, ms); site(k, ms, st); };
  const origWait = page.waitForTimeout.bind(page);
  page.waitForTimeout = async (ms: number) => { const s = Date.now(); try { return await origWait(ms); } finally { add('wait', Date.now() - s); site('wait', Date.now() - s); } };
  let wrappedLogin = false;
  let tEnd = 0;  // 본문, 픽스처 사용이 끝난 시각(소요는 종전처럼 여기까지, 기록은 정리 뒤에 씀)
  return {
    mark: () => { tEnd = Date.now(); },
    add: (k: string, ms: number) => { add(k, ms); if (!wrappedLogin) { wrappedLogin = true; wrap('loginAs', 'login'); } },  // 픽스처 첫 로그인 뒤부터 본문 안 재로그인(계정 순회)도 센다
    flush(testInfo: import('@playwright/test').TestInfo, fin?: { guard?: Guard; thrown?: unknown }) {
      CUR_SITE = null;
      try {
        const total = (tEnd || Date.now()) - t0;
        // open 안의 대기·search 안의 대기는 wait 에도 잡힌다(겹침) — 나머지(body)는 겹침을 빼지 않은 보수 값이므로 0 미만이면 0
        const body = Math.max(0, total - acc.login - acc.open - acc.search);
        const id = (process.env.VERIFY_ID || '').toUpperCase();
        const dir = id ? path.join(PROJECT_ROOT, 'Doc', 'verify', id) : (process.env.E2E_RESULTS || path.join(PROJECT_ROOT, 'Doc', 'e2e', 'results'));
        fs.mkdirSync(dir, { recursive: true });
        const thrown = fin && fin.thrown;
        const status = thrown && (testInfo.status === 'passed' || testInfo.status === 'skipped') ? 'failed' : testInfo.status;
        const err = plainErr(thrown ? (thrown as { message?: string }).message || thrown : (testInfo.errors[0] && testInfo.errors[0].message) || (testInfo.error && testInfo.error.message) || '');
        const tp = testInfo.titlePath.slice(1, -1);
        const row = { run: TIMING_RUN, vrun: VRUN, at: new Date().toISOString(), file: path.basename(testInfo.file), title: testInfo.title, full: [...tp, testInfo.title].join(' '), tp, status, retry: testInfo.retry, rmax: testInfo.project.retries,
          err, phase: process.env.E2E_PHASE || 'serial', wblocked: !!(fin && fin.guard && fin.guard.blocked.length), ann: testInfo.annotations.map(a => ({ type: a.type, description: a.description })),
          ms: { total, login: acc.login, open: acc.open, search: acc.search, wait: acc.wait, miss: acc.miss || 0, body }, n: cnt,
          share: SHARE_NOTE.page === n.page ? SHARE_NOTE.row : undefined,
          parts: n.tparts, reqs: n.reqs, waitWhy: pageReg.get(n.page)?.waitWhy || [], waitWhyDrop: pageReg.get(n.page)?.waitWhyDrop || 0, condPlan,
          sites: Object.fromEntries(Object.entries(sites).sort((x, y) => y[1] - x[1]).slice(0, 15)) };
        fs.appendFileSync(path.join(dir, '_test_timing.jsonl'), JSON.stringify(row) + '\n', 'utf8');
      } catch { /* 계측 실패는 판정에 영향 없음 */ }
    },
  };
}
// 2026-11-29 개선안 20261129154318_VISION(D2): 읽기 시험 세션 공유. e2e_shard.py 가 일(Playwright 실행 1회)마다 대상 시험 목록(E2E_SHARE_LIST)을 준 때만 켜진다.
//   한 작업자 안의 대상 시험은 브라우저 화면 1개를 이어 쓴다. 로그인 1회, 화면 주소 열기 1회, 같은 요청의 첫 조회 1회.
//   시험 사이 초기화 = 시험이 붙인 감시, 가로채기를 떼고 화면 탭을 닫는다. 다음 시험의 첫 openScreen 은 앱 안에서 탭을 새로 연다(조회조건, 정렬, 필터, 팝업이 새로 만들어짐).
//   다시 연 화면의 지문(조회조건 값, 버튼, 그리드 열, 행 수, 정렬, 대화상자)과 화면 열기 조회 요청이 처음 연 때와 다르면 저장소를 로그인 직후 값으로 되돌리고 주소로 다시 연다.
//   버림(다음 시험은 새 로그인): 시험 실패, 쓰기 요청, 5xx, 페이지 예외, 다른 로그인, 언어·시간대 변경, 로그아웃, 새 창, 권한·화면 크기·초기 스크립트 변경, 세션 확인 실패.
//   첫 조회 재사용: 같은 주소와 같은 본문의 SEARCH 응답(행 1건 이상, 5분 안)만 앞 시험 것을 돌려준다. 응답시간(dur)은 앞 시험의 실측값을 그대로 둔다. 응답·로딩·건수를 재는 시험은 재사용하지 않는다.
type Pg = import('@playwright/test').Page;
type Ctx = import('@playwright/test').BrowserContext;
// 2026-12-02 S2 page.evaluate 상한 = lib/evalguard.ts
type Store = { ls: [string, string][]; ss: [string, string][] };
type OpenBase = { fp: string; procs: string; combos: Nscm['combos'] };
type Replay = { status: number; contentType: string; body: Buffer; dur: number; at: number };
type Shared = { ctx: Ctx; page: Pg; account: string; snap: Store | null; opens: Map<string, OpenBase>; softFail: number; dirty: string; uses: number; inflight: number; lastApi: number; replay: Map<string, Replay>; base: Map<string, Set<unknown>> };
let SHARED: Shared | null = null;
const SHARE_NOTE: { page: Pg | null; row: { uses: number; open: string; replay: number; why: string } | undefined } = { page: null, row: undefined };
const SOFT_FAIL_MAX = 2;
const REPLAY_MS = 5 * 60_000;
const NO_REPLAY = /W4c|L1|L2|H11|G6|A1\b|응답|로딩|연속|재조회|건수|Excel/;
const SEARCH_PROC = /\/SEARCH[^/]*\/call-proc(?:\?|$)/i;
const SHARE_EVENTS = ['request', 'response', 'requestfinished', 'requestfailed', 'console', 'pageerror', 'dialog', 'download', 'popup', 'websocket', 'framenavigated', 'load', 'domcontentloaded', 'filechooser', 'crash', 'close'];
type Emitter = { listeners(e: string): unknown[]; removeListener(e: string, f: unknown): void };
const em = (x: unknown) => x as Emitter;
const SHARE_SET: Set<string> = (() => { try { const j = JSON.parse(fs.readFileSync(process.env.E2E_SHARE_LIST || '', 'utf8')) as { share: [string, string][] }; return new Set(j.share.map(([f, t]) => `${f}\n${t}`)); } catch { return new Set<string>(); } })();
function shareOn(ti: import('@playwright/test').TestInfo): boolean {
  if (!SHARE_SET.size || process.env.E2E_PHASE !== 'read' || process.env.CL_MUTATE || ti.retry > 0) return false;
  return SHARE_SET.has(`${path.basename(ti.file)}\n${ti.titlePath.slice(1).join(' ')}`);
}
async function dropShared(why: string) {
  const s = SHARED; SHARED = null; if (!s) return;
  console.log(`[세션 공유] 버림(${why}), 시험 ${s.uses}개가 이어 씀`);
  await s.ctx.close().catch(() => undefined);
}
/** 화면 상태를 되돌릴 수 없는 동작을 부르면 표시(시험이 끝나면 버림) */
function markDirtyOn(s: Shared, o: unknown, names: string[]) {
  const t = o as Record<string, (...a: unknown[]) => unknown>;
  for (const k of names) { const f = t[k]; if (typeof f !== 'function') continue; t[k] = (...a: unknown[]) => { s.dirty = s.dirty || k; return f.apply(o, a); }; }
}
async function newShared(browser: import('@playwright/test').Browser, opts: import('@playwright/test').BrowserContextOptions, account: string): Promise<Shared> {
  const ctx = await browser.newContext(opts); const page = await ctx.newPage();
  const s: Shared = { ctx, page, account, snap: null, opens: new Map(), softFail: 0, dirty: '', uses: 0, inflight: 0, lastApi: 0, replay: new Map(), base: new Map() };
  markDirtyOn(s, ctx, ['addInitScript', 'grantPermissions', 'newCDPSession', 'exposeBinding', 'exposeFunction', 'setOffline', 'setGeolocation', 'setExtraHTTPHeaders', 'clearCookies', 'addCookies', 'route']);
  markDirtyOn(s, page, ['addInitScript', 'setViewportSize', 'emulateMedia', 'exposeBinding', 'exposeFunction', 'setContent', 'setExtraHTTPHeaders']);
  ctx.on('page', () => { s.dirty = s.dirty || '새 창'; });
  page.on('crash', () => { s.dirty = '화면 중단'; });
  page.on('request', rq => { const u = rq.url(); if (!/\/api\//.test(u)) return; s.inflight++; s.lastApi = Date.now(); if (/\/user\/(session\/(lang-cd|tmz-cd)|logout)\b/i.test(u)) s.dirty = '언어·시간대·로그아웃 요청'; });
  const end = (rq: { url(): string }) => { if (/\/api\//.test(rq.url())) { s.inflight = Math.max(0, s.inflight - 1); s.lastApi = Date.now(); } };
  page.on('requestfinished', end); page.on('requestfailed', end);
  for (const e of SHARE_EVENTS) s.base.set(e, new Set(em(page).listeners(e)));
  return s;
}
async function settle(s: Shared, maxMs = 8_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) { if (s.inflight === 0 && Date.now() - s.lastApi >= 600) return; await new Promise(r => setTimeout(r, 100)); }
}
const readStore = (p: Pg): Promise<Store> => p.evaluate(() => ({ ls: Object.entries(localStorage) as [string, string][], ss: Object.entries(sessionStorage) as [string, string][] }));
const writeStore = (p: Pg, st: Store): Promise<void> => p.evaluate(o => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of o.ls) localStorage.setItem(k, v); for (const [k, v] of o.ss) sessionStorage.setItem(k, v); }, st);
const restoreLocal = (p: Pg, st: Store): Promise<void> => p.evaluate(o => { const keep = new Map(o); for (const k of Object.keys(localStorage)) if (!keep.has(k)) localStorage.removeItem(k); for (const [k, v] of keep) if (localStorage.getItem(k) !== v) localStorage.setItem(k, v); }, st.ls);
/** 화면 지문: 조회조건 값, 버튼, 그리드(행 수·열·정렬·필터·고정), 보이는 대화상자 수 */
const FP_SRC = `(() => {
  const vis = e => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
  const inputs = [...document.querySelectorAll('input,textarea,select')].filter(vis).map(e => [e.type, e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value, e.disabled, e.readOnly, e.placeholder || '']);
  const buttons = [...document.querySelectorAll('button')].filter(vis).map(e => [(e.innerText || e.getAttribute('aria-label') || '').trim(), e.disabled]);
  const chips = [...document.querySelectorAll('.MuiChip-label')].filter(vis).map(e => e.textContent);
  const grids = [...document.querySelectorAll('.wj-flexgrid')].filter(vis).map(el => {
    let c = el['$WJ-CTRL']; if (!c || !c.columns) for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.columns && typeof v.columns.length === 'number') { c = v; break; } }
    if (!c || !c.columns) return 'nocontrol';
    const cols = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; cols.push([x.binding, x.header, x.visible !== false, !!x.isReadOnly, Math.round(x.renderWidth || 0)]); }
    const cv = c.collectionView; return { rows: c.rows.length, frozen: c.frozenColumns, frozenRows: c.frozenRows, sort: cv && cv.sortDescriptions ? cv.sortDescriptions.length : 0, filter: !!(cv && cv.filter), ro: !!c.isReadOnly, scroll: [Math.round(c.scrollPosition.x), Math.round(c.scrollPosition.y)], cols };
  });
  const dlg = [...document.querySelectorAll('[role="dialog"],[role="alertdialog"],.MuiDialog-root,.MuiPopover-root,.MuiAutocomplete-popper')].filter(vis).length;
  return JSON.stringify({ path: location.pathname, inputs, buttons, chips, grids, dlg });
})()`;
const fingerprint = async (p: Pg): Promise<string> => String(await p.evaluate(FP_SRC).catch(e => 'ERR ' + String(e).slice(0, 80) + Math.random()));
const procsOf = (n: Nscm, from: number) => n.allCalls.slice(from).map(c => `${c.menu}/${c.sheet}/${c.btn}`).sort().join('|');
const userListeners = (s: Shared, mark: Map<string, number>) => ['request', 'response', 'requestfinished', 'requestfailed'].some(e => em(s.page).listeners(e).length > (mark.get(e) || 0));
/** 시험이 끝난 화면을 Home 만 남은 상태로. 되돌리지 못하면 사유 */
async function closeScreenTabs(s: Shared): Promise<string> {
  const p = s.page; const dlg = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiDialog-root:visible');
  for (let k = 0; k < 4 && await dlg.count(); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
  if (await dlg.count()) return '대화상자 남음';
  const tabs = p.locator('button[class*="_tab_"]').filter({ has: p.locator('[class*="closeBtn"], [class*="_close"]') });
  for (let k = 0; k < 4 && await tabs.count(); k++) {
    const n0 = await tabs.count();
    await tabs.last().locator('[class*="closeBtn"] svg, [class*="_close"] svg').first().click({ timeout: 3_000 });
    for (let j = 0; j < 15 && (await tabs.count()) >= n0 && !(await dlg.count()); j++) await p.waitForTimeout(100);
    if (await dlg.count()) {   // 저장 안 한 변경 확인창: 버리고 닫는다(서버 요청 없음, 읽기 단계는 쓰기 요청이 차단됨)
      const b = dlg.last().getByRole('button', { name: /^(확인|OK|Yes|예|Confirm)$/i }).first();
      if (!(await b.isVisible().catch(() => false))) return '탭 닫기 확인창 단추 없음';
      await b.click({ timeout: 3_000 }); await p.waitForTimeout(400);
    }
  }
  if (await tabs.count()) return '화면 탭 남음';
  for (let k = 0; k < 20 && !/\/view\/home\b/i.test(p.url()); k++) await p.waitForTimeout(100);
  return /\/view\/home\b/i.test(p.url()) ? '' : `Home 아님(${new URL(p.url()).pathname})`;
}
/** 앞 시험의 세션을 이어 쓸 수 있나(계정, 세션 확인) */
async function sharedAlive(s: Shared, account: string): Promise<string> {
  if (s.account !== account) return '계정 다름';
  if (s.page.isClosed()) return '화면 닫힘';
  try {
    const r = await s.page.request.get(`${FE}${CFG.feApiPrefix ?? '/api'}/user/session`, { timeout: 10_000 });
    const j = r.ok() ? await r.json() as { result?: { userId?: string }; data?: { userId?: string } } : null;
    const id = j?.result?.userId || j?.data?.userId || '';
    return id.toUpperCase() === account.toUpperCase() ? '' : '세션 확인 실패';
  } catch { return '세션 확인 실패'; }
}
/** 시험 본문의 재로그인(계정 순회) = 버림 */
function markLoginDirty(n: Nscm, s: Shared) {
  const f = n.loginAs.bind(n); n.loginAs = async (id: string) => { s.dirty = s.dirty || '재로그인'; return f(id); };
}
/** openScreen·search 를 공유용으로 감싼다(시험의 첫 호출 1회에만 작용) */
async function wrapShared(n: Nscm, s: Shared, title: string) {
  const row = SHARE_NOTE.row!; const mark = new Map(SHARE_EVENTS.map(e => [e, em(s.page).listeners(e).length] as const));
  const openOrig = n.openScreen.bind(n); let firstOpen = true;
  const hardOpen = async (menuId: string, c0: number, k0: number) => {
    if (s.snap && s.uses > 1) await writeStore(s.page, s.snap).catch(() => { s.dirty = s.dirty || '저장소 되돌리기 실패'; });
    n.allCalls.splice(c0); n.combos.splice(k0);
    return openOrig(menuId);
  };
  n.openScreen = async (menuId: string) => {
    if (!firstOpen) return openOrig(menuId);
    firstOpen = false;
    const c0 = n.allCalls.length, k0 = n.combos.length, b = s.opens.get(menuId);
    if (b && s.softFail < SOFT_FAIL_MAX && !userListeners(s, mark)) {
      const own = s.page as unknown as { goto?: unknown };
      own.goto = async () => {   // openOrig 안의 주소 이동 1회만 앱 안 이동으로 바꾼다
        delete own.goto;
        await s.page.evaluate(u => { history.pushState({ usr: null, key: 'd2share', idx: ((history.state && history.state.idx) || 0) + 1 }, '', u); window.dispatchEvent(new PopStateEvent('popstate', { state: history.state })); }, `/view/${menuId}`);
        return null;
      };
      let why = ''; let r: Awaited<ReturnType<typeof openOrig>> | null = null;
      try { r = await openOrig(menuId); await settle(s); } catch (e) { why = '다시 열기 예외 ' + String(e).slice(0, 80); } finally { delete own.goto; }
      if (r && !r.authorized) why = '다시 열기 진입 실패';
      if (!why && procsOf(n, c0) !== b.procs) why = '화면 열기 조회 요청 다름';
      if (!why && (await fingerprint(s.page)) !== b.fp) why = '화면 지문 다름';
      if (!why && r) {
        const key = (c: Nscm['combos'][number]) => c.url + '\n' + c.body; const got = new Set(n.combos.slice(k0).map(key));
        for (const c of b.combos) if (!got.has(key(c))) n.combos.push({ ...c });   // 앱 메모리에 남아 다시 부르지 않은 콤보 응답 = 같은 세션의 처음 기록
        row.open = '탭 다시 열기'; s.softFail = 0;
        return r;
      }
      s.softFail++; row.why = why; row.open = '주소로 다시 열기';
      console.log(`[세션 공유] ${menuId} ${title.slice(0, 40)}: ${why}, 주소로 다시 엶`);
      return hardOpen(menuId, c0, k0);
    }
    row.open = '주소로 열기';
    const r = await hardOpen(menuId, c0, k0);
    if (!b && r.authorized) { await settle(s); s.opens.set(menuId, { fp: await fingerprint(s.page), procs: procsOf(n, c0), combos: n.combos.slice(k0).map(c => ({ ...c })) }); }
    return r;
  };
  // 첫 조회 재사용
  if (NO_REPLAY.test(title)) return;
  let armed = false; let firstSearch = true; const used = new Map<string, number>();
  const keyOf = (rq: import('@playwright/test').Request) => `${rq.method()} ${rq.url()}\n${rq.postData() || ''}`;
  await s.page.route(SEARCH_PROC, async route => {
    const hit = armed ? s.replay.get(keyOf(route.request())) : undefined;
    if (!hit || Date.now() - hit.at > REPLAY_MS) return route.fallback();
    used.set(route.request().url(), hit.dur); row.replay++;
    return route.fulfill({ status: hit.status, contentType: hit.contentType, body: hit.body });
  });
  const keep = async (res: import('@playwright/test').Response) => {
    if (!armed || res.status() !== 200 || !SEARCH_PROC.test(res.url()) || used.has(res.url())) return;
    try {
      const rq = res.request(); const body = await res.body(); await res.finished(); const dur = Math.round(rq.timing().responseEnd);
      const j = JSON.parse(body.toString('utf8')) as Record<string, unknown>; const a = j.result ?? j.data ?? j;
      const rows = Array.isArray(a) ? a.length : a && typeof a === 'object' ? Object.values(a).reduce((x: number, v) => x + (Array.isArray(v) ? v.length : 0), 0) : 0;
      if (rows > 0 && dur > 0 && body.length < 20_000_000) s.replay.set(keyOf(rq), { status: 200, contentType: res.headers()['content-type'] || 'application/json', body, dur, at: Date.now() });
    } catch { /* 보관 실패 = 다음 시험은 서버로 조회 */ }
  };
  const searchOrig = n.search.bind(n);
  n.search = async (opts?: { timeout?: number }) => {
    const before = n.allCalls.filter(c => /SEARCH/i.test(c.btn) && !/dayRange/i.test(c.sheet)).length;
    if (!firstSearch || before > 0 || userListeners(s, mark)) { firstSearch = false; return searchOrig(opts); }
    firstSearch = false; armed = true; s.page.on('response', keep);
    try {
      const mine = await searchOrig(opts);
      for (const c of mine) { const d = used.get(c.url); if (d !== undefined) Object.defineProperty(c, 'dur', { get: () => d, set: () => undefined, enumerable: true, configurable: true }); }
      return mine;
    } finally { armed = false; s.page.off('response', keep); }
  };
}
export const test = base.extend<{ nscm: Nscm } & Opts>({
  account: [process.env.E2E_ACCOUNT || CFG.defaultAccount, { option: true }],
  division: [process.env.E2E_DIVISION || CFG.defaultDivision, { option: true }],
  // D2 세션 공유 대상이 아니면 종전 page 를 그대로 쓴다
  page: async ({ page, browser, contextOptions, viewport, locale, baseURL, actionTimeout, navigationTimeout, account }, use, testInfo) => {
    SHARE_NOTE.page = null; SHARE_NOTE.row = undefined;
    if (!shareOn(testInfo)) { await use(page); return; }
    let why = '';
    if (SHARED) { why = await sharedAlive(SHARED, account); if (why) await dropShared(why); }
    if (!SHARED) {   // 직접 만든 컨텍스트에는 설정 파일 값이 저절로 붙지 않아 기본 page 와 같은 값을 준다
      SHARED = await newShared(browser, { ...contextOptions, viewport, locale, baseURL }, account);
      SHARED.ctx.setDefaultTimeout(actionTimeout || 0); SHARED.ctx.setDefaultNavigationTimeout(navigationTimeout || 0);
    }
    const s = SHARED; s.uses++;
    SHARE_NOTE.page = s.page; SHARE_NOTE.row = { uses: s.uses, open: '', replay: 0, why };
    await use(s.page);
    // 정리: 시험이 붙인 것을 떼고 처음 상태로. 하나라도 어긋나면 버린다
    let bad = s.dirty || (testInfo.status !== 'passed' && testInfo.status !== 'skipped' ?`시험 결과 ${testInfo.status}` : '') || (s.snap ? '' : '로그인 전');
    if (!bad) {
      try {
        for (const e of SHARE_EVENTS) { const keepSet = s.base.get(e)!; for (const f of em(s.page).listeners(e)) if (!keepSet.has(f)) em(s.page).removeListener(e, f); }
        await s.page.unrouteAll({ behavior: 'ignoreErrors' });
        const own = s.page as unknown as Record<string, unknown>; delete own.waitForTimeout; delete own.goto; delete own.evaluate;   // timingProbe·S2 감싸기가 시험마다 쌓이지 않게
        await settle(s, 5_000);
        if (s.inflight > 0) bad = '끝나지 않은 요청';
        if (!bad) bad = await closeScreenTabs(s);
        if (!bad) await restoreLocal(s.page, s.snap!);
        if (!bad) bad = s.dirty;
      } catch (e) { bad = '정리 예외 ' + String(e).slice(0, 80); }
    }
    if (bad) await dropShared(bad);
  },
  // 2026-10-29: 픽스처 자체 timeout — 로그인 재시도(풀 고갈 60초 대기 × 최대 4회)가 테스트 timeout(180s)을 깎아 본문 전에 끝나지 않게 분리한다(Playwright fixture timeout 옵션)
  nscm: [async ({ page, account }, use, testInfo) => {
    // 2026-10-26: 테스트 구간의 BE 로그 DB 오류(시노님·권한·SQL) 검출 — 모든 스펙(smoke·crud·auth·authcrud·verify) 공통
    const mark = beLogMark();
    await installRequestMutations(page);  // CheckList 자기검증 요청 변이(CL_MUTATE 지정 시만, 2026-10-28)
    // VERIFY_NO_SAVE=1 — 저장 계열 call-proc 를 서버로 보내지 않고 가짜 응답으로 돌려준다(요청 자체는 nscm.calls 에 남아 '저장 요청이 나갔다' 는 사실은 측정된다) · 정리 정의 없는 화면 일괄 실행용
    if (process.env.VERIFY_NO_SAVE || process.env.CL_FAKE_SAVE) await page.route(/\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[VERIFY_NO_SAVE] 서버 미전송' }) }));
    // 2026-11-20 D1: 쓰기 요청 감시(시험 종류 기록) · 동시 실행 단계(E2E_PHASE=read)면 쓰기 요청을 서버로 보내지 않음(lib/writeguard.ts)
    const wg = await installWriteGuard(page);
    const eg = guardEvaluate(page);   // S2 page.evaluate 상한
    const n = new Nscm(page);
    const sh = SHARED && SHARED.page === page ? SHARED : null;   // D2 세션 공유 화면인가
    if (sh) await wrapShared(n, sh, testInfo.title);
    const tm = timingProbe(n, page);
    const tl = Date.now();
    if (sh && sh.snap) { await waitLangHolder(account); n.curUser = account; noteLogin(account); } else await n.loginAs(account);   // 이어 쓰는 화면 = 로그인 생략(세션 확인은 page 픽스처가 함)
    tm.add('login', Date.now() - tl);
    if (sh) {
      if (!sh.snap) { sh.snap = await readStore(page); sh.dirty = ''; }   // 로그인 과정의 쿠키 설정은 되돌릴 대상이 아님
      markLoginDirty(n, sh);
    }
    await use(n);
    tm.mark();
    if (sh && (wg.writes.length || wg.blocked.length)) sh.dirty = '쓰기 요청';
    // 2026-12-01: 화면 밖 공지 첨부 조회(GET /api/notice/<숫자>/attachments) 5xx 만으로는 버리지 않음. 사유에 상태와 주소를 남김(lib/share5xx.ts)
    const dirty5xx = sh ? shareDirtyReason(n.serverErrors) : '';
    if (sh && dirty5xx) sh.dirty = dirty5xx;
    if (sh && n.consoleErrors.some(x => x.startsWith('pageerror'))) sh.dirty = '페이지 예외';
    let thrown: unknown = null;
    try {
    if (eg.hung) {   // S2: 본문이 .catch 로 삼켰어도 응답 없는 페이지에서 잰 결과는 쓰지 않음(측정 실패로 끝냄)
      if (sh) sh.dirty = '페이지 응답 없음';
      testInfo.annotations.push({ type: 'pagehang', description: eg.hung });
      const e = new Error(eg.hung); e.name = 'TimeoutError'; throw e;
    }
    recordKind(testInfo.file, testInfo.title, wg);
    // 2026-11-06 플랜 2-1: 이 테스트가 보낸 모든 non-SAVE call-proc 본문 → Doc/verify/<ID>/calls/<spec>_<test>_<retry>.json (a1_live.json 은 마지막 1건만) · diff_verify.py 입력
    try {
      const vid = (process.env.VERIFY_ID || '').toUpperCase();
      // 2026-11-20 T443(SCP0028 F4 T-fad117f6·T-a9985ef6 · judge f4_calllog T405): 팝업·권한 검사(eg_chain · CL_SELFTEST_BASE)도 화면 호출을 남겨 '다른 시나리오 호출 기록' 판정에 쓴다(EG_CHAIN=1). 자기검증 기준선(checklist_selftest)·변이 실행은 종전대로 남기지 않음
      if (vid && !(process.env.CL_MUTATE || (process.env.CL_SELFTEST_BASE && process.env.EG_CHAIN !== '1'))) {
        const recs = n.allCalls.filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn) && !!c.body).map(c => ({ menu: c.menu, sheet: c.sheet, btn: c.btn, url: c.url.slice(0, 200), postData: c.body, status: c.status, rows: c.rows, dur: c.dur ?? null, at: c.at || '', user: n.curUser, test: testInfo.title }));
        if (recs.length) {
          const d = path.join(PROJECT_ROOT, 'Doc', 'verify', vid, 'calls'); fs.mkdirSync(d, { recursive: true });
          const slug = (testInfo.title || 'test').replace(/[^A-Za-z0-9가-힣._-]+/g, '_').slice(0, 60);
          fs.writeFileSync(path.join(d, `${path.basename(testInfo.file, '.spec.ts')}_${slug}_${testInfo.retry}.json`), JSON.stringify(recs, null, 1), 'utf8');
        }
      }
    } catch { /* 포착 실패는 판정에 영향 없음 */ }
    await flushMutationLog(page, testInfo.title);
    const errs = beLogErrors(mark);
    if (errs.length || n.serverErrors.length) {
      testInfo.annotations.push({ type: 'dberr', description: `BE 5xx ${n.serverErrors.length}건${n.serverErrors.length ? ' (' + n.serverErrors.slice(0, 3).map(e => `${e.status} ${e.url.replace(/^.*\/api\//, '')}`).join(' | ') + ')' : ''} · 같은 시간 BE 로그 DB 오류 ${errs.length}건: ${errs.slice(0, 6).map(e => `[${e.cls}] ${e.code} ${e.object || e.msg.slice(0, 60)}`).join(' | ')}` });
      // 이 화면 요청이 5xx 를 받았을 때만 실패로 귀속한다(같은 BE 를 쓰는 다른 사용자 요청의 오류는 기록만)
      // 2026-10-29: 같은 BE 를 쓰는 다른 세션의 ORA-00942 가 이 화면 5xx 와 같은 시간대에 찍혀 이 화면의 차단으로 오인(SCP0007 W4c 중단·허위 DB-SYN FAIL)
      //   → 이 화면이 받은 5xx 응답 본문에 시노님·권한 오류 코드가 있을 때만 중단(fail-fast). 그 밖의 5xx(ORA-06502 등 업무 SQL 오류)는 각 검사가 FAIL 로 기록하므로 중단하지 않는다
      // CR-076(2026-10-29): 시노님·권한(SYN) 뿐 아니라 DB 객체 없음·컴파일·인자 불일치(OBJ)·메타 누락(META)도 이 화면 응답 본문에 있으면 '환경 차단' 으로 중단한다 — 비정상 테스트 결과를 결함으로 적지 않기 위해
      const ownAll = n.serverErrors.filter(e => /ORA-00942|ORA-04043|PLS-00201|PLS-00306|PLS-00302|ORA-00904|ORA-01031|ORA-00980|ORA-04063|ORA-06508|ORA-04068|ORA-04061|ORA-06575|NullPointerException|프로시저 정보 없음/.test(e.body || ''));
      // 2026-10-29(사용자 승인): 콤보·룩업 API(/admin/combo·lookup·lookup-muti — SCMP_APP 세션에서 직접 실행되는 동적 SQL)의 오류는 메인 조회(call-proc, DEFINER 패키지)와 무관하다
      //   → 메인 조회가 정상이면 중단하지 않고 '부분 차단' 으로 기록(dberr_partial.json) · 그 콤보에 의존하는 검사만 judge 가 ERROR(차단 영향)로. call-proc·메뉴/권한 API 의 오류만 중단(fail-fast)
      const isSoft = (u: string) => /\/admin\/(combo|lookup|lookup-muti)\b/.test(u);
      const ownSyn = ownAll.filter(e => !isSoft(e.url));
      const ownSoft = ownAll.filter(e => isSoft(e.url));
      if (ownSoft.length) {
        try {
          const dir = process.env.E2E_RESULTS || path.join(PROJECT_ROOT, 'Doc', 'e2e', 'results'); fs.mkdirSync(dir, { recursive: true });
          const fp = path.join(dir, 'dberr_partial.json'); const prev = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, 'utf8')) : [];
          const objs = [...new Set(ownSoft.flatMap(e => [...(e.body || '').matchAll(/"SCMP_APP"\."([A-Z0-9_$#]+)"/g)].map(m => m[1])))];
          prev.push({ test: testInfo.title, at: new Date().toISOString(), urls: [...new Set(ownSoft.map(e => e.url.replace(/^.*\/api\//, '')))], objects: objs, codes: [...new Set(ownSoft.map(e => ((e.body || '').match(/(ORA|PLS)-\d{5}/) || [''])[0]).filter(Boolean))] });
          fs.writeFileSync(fp, JSON.stringify(prev, null, 1), 'utf8');
        } catch { /* 기록 실패는 무시 */ }
        testInfo.annotations.push({ type: 'dberr-soft', description: `콤보/룩업 API 시노님·객체 오류 ${ownSoft.length}건(부분 차단 — 메인 조회와 무관, 콤보 의존 검사만 차단 영향)` });
      }
      if (ownSyn.length && errs.length) {
        const syn = errs.filter(e => (e.cls === 'SYN' || e.cls === 'OBJ' || e.cls === 'META') && ownSyn.some(o => (o.body || '').includes(e.object.replace(/"/g, '')) || !e.object || e.cls === 'META'));
        const kinds: Record<string, string> = { SYN: '시노님·권한 누락', OBJ: 'DB 객체 오류(없음·컴파일·인자 불일치)', META: '메타(PROC_M/API_M) 오류' };
        const grp = (['SYN', 'OBJ', 'META'] as const).map(k => [k, syn.filter(e => e.cls === k)] as const).filter(([, l]) => l.length).map(([k, l]) => `${kinds[k]} ${l.length}건(${l.slice(0, 4).map(e => `${e.code} ${e.object}`).join(', ')})`).join(' / ');
        throw new Error(`BE DB 오류 — ${syn.length ? `${grp} — tools/Harness/verify/syn_check.py 로 정적 확인` : ''}${syn.length && errs.length > syn.length ? ' · ' : ''}${errs.length > syn.length ? `SQL 오류 ${errs.length - syn.length}건(${errs.filter(e => e.cls === 'DB').slice(0, 3).map(e => e.code + ' ' + e.msg.slice(0, 50)).join(', ')})` : ''}`);
      }
    }
    } catch (e) { thrown = e; throw e; } finally { tm.flush(testInfo, { guard: wg, thrown }); }
  }, { timeout: 360_000 }],
});
export { expect } from '@playwright/test';
