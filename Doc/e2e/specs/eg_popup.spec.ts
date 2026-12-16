// E02 팝업 검사(@eg-popup · 2026-10-31) — AS-IS 팝업 호출(Doc/verify/_parallel/E02/facts/<ID>.json)마다 TO-BE 팝업을 열어 측정한다.
//   화면 = VERIFY_ID · 기대값 = AS-IS 사실(파일:라인) 또는 문서 확정 규칙(문서 번호). 근거 없는 FAIL 은 ERROR 로 강등한다(FAIL 발행 계약).
//   실저장 없음(VERIFY_NO_SAVE=1 전제 — 저장 계열 call-proc 는 픽스처가 가짜 응답).
//   결과 = $E2E_RESULTS/popup_results.json · popup_rowsets.json (계정 간 비교용)
import * as fs from 'node:fs';
import * as path from 'node:path';

import type { Locator } from '@playwright/test';

import { test } from '../../../tools/E2E/fixtures/test';
import type { Nscm } from '../../../tools/E2E/lib/nscm';
import { CFG } from '../../../tools/E2E/lib/nscm';
import { parseCsv, probe } from '../../../tools/E2E/lib/probe';
import { labelVariants } from '../../../tools/E2E/lib/labeltrans';  // 2026-11-19 라벨 코드 다른 언어 글자
import { ensureRows, findRowAcrossDivisions } from '../../../tools/E2E/lib/smoke-extra';
import { fillPopRows, takePopAlert } from '../../../tools/E2E/lib/popk3run';  // 2026-11-20 T510 0행 팝업 필수 칸 채우기
import { applyPopDomMutations, cellPoint, clickPopHeader, closePopup, dialogCount, dragPopup, hasMut, installPopMutations, mainColumn, mainPopRoot, mainPopTrigger, mainPopupConds, measure, orderCheck, pickRows, PopNet, popDisplay, popRowCount, popRows, popSearch, POPMUT, resizePopup, selectedRows, setText, filterByF4, sortByF3, settle, tagTop, waitPopRows, waitPopup, type PopCond, type PopMeasure } from '../../../tools/E2E/lib/popupprobe';

const ID = (process.env.VERIFY_ID || '').toUpperCase();
const ROOT = path.resolve(__dirname, '..', '..', '..');
const OUTDIR = process.env.E2E_RESULTS || path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'runs', '_adhoc');
const FACTS = path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'facts', `${ID}.json`);
type Sp = { sp: string; ref: string; save: boolean; order_known: boolean; order_keys: string; order_line: string; like: boolean | null; upper: boolean | null; comma: boolean | null; src: string; method: string };
type Cond = { name: string; type: string; label: string; visible_designer: boolean; disabled_designer: boolean; disabled_code: { ref: string } | null; disabled_guarded: { ref: string; guard: string }[]; hidden_code: unknown; ref: string };
type Klass = { cls: string; in_pack: boolean; file?: string; title?: string; conds?: Cond[]; buttons?: { name: string; text: string; visible: boolean }[]; sps?: Sp[]; merge?: { ref: string; raw: string }[]; lock?: { ref: string; raw: string; guard: string }[]; color?: { ref: string; raw: string }[]; dyn_cols?: { ref: string; raw: string }[]; close_after?: { ref: string; method: string; raw: string }[]; messages?: string[]; multi_check?: { ref: string }[]; sort?: { ref: string; raw: string }[] };
type Call = { cls: string; method: string; asis_ref: string; trigger: { kind: string; control: string; input?: string; column: string; guard: string; button_text?: string; cond_label?: string }; multi: string; div_arg: string; period_args: string[]; args: { param: string; kind: string; arg: string }[]; results: string[]; after: { ref: string; raw: string }[]; back: { ref: string; target: string; value: string }[] };
const facts: { screen: string; calls: Call[]; classes: Record<string, Klass> } = ID && fs.existsSync(FACTS) ? JSON.parse(fs.readFileSync(FACTS, 'utf8')) : { screen: ID, calls: [], classes: {} };
// TO-BE 메타 FPModal/FPTextModal 컬럼 중 AS-IS 호출 facts 에 없는 셀(공용 Team 모달 등)도 시험(EG_META=1) — 호출 번호 100+
try {
  const mp = path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'facts', `${ID}.meta.json`);
  if (process.env.EG_META && fs.existsSync(mp)) {
    const mj = JSON.parse(fs.readFileSync(mp, 'utf8')) as { columns: { COLUMN_NAME: string; CELL_CONTROL_OBJECT_TYPE_CODE: string }[] };
    const seen = new Set(facts.calls.filter(c => c.trigger.kind === 'CELL').map(c => c.trigger.column));
    for (const col of [...new Set(mj.columns.filter(c => /FP(Text)?Modal/i.test(c.CELL_CONTROL_OBJECT_TYPE_CODE)).map(c => c.COLUMN_NAME))]) {
      if (seen.has(col)) continue;
      while (facts.calls.length < 100) facts.calls.push(null as unknown as Call);
      facts.calls.push({ cls: '(TO-BE 메타 팝업)', method: 'cell', asis_ref: '', trigger: { kind: 'CELL', control: 'spdMain', column: col, guard: '' }, multi: '', div_arg: '', period_args: [], args: [], results: [], after: [], back: [] });
    }
  }
} catch { /* 메타 없음 */ }
test.beforeEach(({ nscm }) => { CUR.nscm = nscm; });
const PLAN = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return null; } })() as { fields?: { label?: string; labels?: string[]; asis?: string; excluded?: boolean; excludedWhy?: string }[]; buttons?: { label?: string; asis?: string }[] } | null;

type Row = { screen: string; call: number; cls: string; trig: string; check: string; egs: string[]; result: 'PASS' | 'FAIL' | 'ERROR' | 'NA' | '판정필요'; expected: string; actual: string; basis: string; mctx?: { calls: number; rows: number; req: number }; at: string; mut: string };
const results: Row[] = [];
type PopDisp = { headers: string[]; rows: string[][] };
const rowsets: { call: number; cls: string; trig: string; account: string; rows: number; body: string; url: string; title: string; buttons: string[]; columns: string[]; sample: string[]; run?: number; at?: string; label?: string; display?: PopDisp | null }[] = [];
function flush() {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const p = path.join(OUTDIR, 'popup_results.json');
  const prev: Row[] = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
  fs.writeFileSync(p, JSON.stringify([...prev, ...results.splice(0)], null, 1), 'utf8');
  const q = path.join(OUTDIR, 'popup_rowsets.json');
  const pv = fs.existsSync(q) ? JSON.parse(fs.readFileSync(q, 'utf8')) : [];
  fs.writeFileSync(q, JSON.stringify([...pv, ...rowsets.splice(0)], null, 1), 'utf8');
}
// D4 같은 팝업은 한 번만(2026-11-29 개선안 20261129154320_VISION) — TEXT 시험의 첫 열기는 입력할 값을 고르려고 목록을 읽기만 한다. 같은 실행의 MAIN 시험이 연 같은 팝업 관측(popup_rowsets.json display)을 읽고, 값 전달 확인(조작)만 팝업을 연다.
//   조건: 같은 Playwright 실행(POP_RUN = 실행기 프로세스), 같은 호출 번호와 팝업과 트리거와 계정, 60분 이내, 필수 칸을 채우지 않고 나온 목록. 어긋나거나 판정이 PASS 가 아니면 종전대로 팝업을 열어 잰다. 끄기 = EG_POP_REUSE=0
const POP_RUN = process.ppid;
function popObs(i: number, c: Call): { label: string; display: PopDisp } | null {
  if (process.env.EG_POP_REUSE === '0' || POPMUT.length || process.env.CL_MUTATE) return null;
  try {
    const trig = `${c.trigger.kind}:${c.trigger.column || c.trigger.control}`;
    const hit = (JSON.parse(fs.readFileSync(path.join(OUTDIR, 'popup_rowsets.json'), 'utf8')) as typeof rowsets).filter(r => r.call === i && r.run === POP_RUN).pop();
    if (!hit || hit.cls !== c.cls || hit.trig !== trig || hit.account !== ACCOUNT || !(Date.now() - Date.parse(hit.at || '') < 3_600_000)) return null;
    return hit.label && hit.display && hit.display.rows.length ? { label: hit.label, display: hit.display } : null;
  } catch { return null; }
}
const nrm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
const ACCOUNT = (process.env.E2E_ACCOUNT || CFG.defaultAccount || '').toLowerCase();
const LOAD_RX = /Timeout \d+ms exceeded|net::ERR_|ERR_CONNECTION|ECONN/i;

// P1(2026-11-06 근본 보완): 측정 맥락 — 이 테스트에서 지금까지 나간 call-proc 수·조회 응답 최대 행·필수 조건 자동 채움 횟수. judge 가 '측정 전제 미충족' FAIL 을 ERROR 로 돌리는 근거
const CUR: { nscm: Nscm | null } = { nscm: null };
const mctxOf = () => { const n = CUR.nscm; if (!n) return undefined; const rows = n.calls.reduce((m, c) => Math.max(m, c.rows == null ? -1 : Number(c.rows)), -1); return { calls: n.calls.length, rows, req: (n as unknown as { requiredNotes?: string[] }).requiredNotes?.length || 0 }; };
function makePut(i: number, c: Call) {
  const trig = `${c.trigger.kind}:${c.trigger.column || c.trigger.cond_label || c.trigger.button_text || c.trigger.control}`;
  return (check: string, egs: string[], result: Row['result'], expected: string, actual: string, basis: string) => {
    let res = result; let act = actual;
    if (res === 'FAIL' && !basis) { res = 'ERROR'; act = `[근거 불충분] ${act}`; }
    results.push({ screen: ID, call: i, cls: c.cls, trig, check, egs, result: res, expected, actual: act.slice(0, 900), basis, at: new Date().toISOString(), mut: POPMUT.join(','), mctx: mctxOf()});
  };
}

// ─── 메인 조회영역 값 ───
// 메인 Division 칸의 표시 글자 — 팝업은 이름만('Automotive Battery'), 메인 값은 코드('81')라 코드만 비교하면 허위 FAIL(2026-11-01 SCP0028)
let mainDivText = '';
async function readMainDivText(nscm: Nscm): Promise<string> {
  return nscm.page.evaluate(() => { for (const it of Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[]) { if (it.offsetParent === null || it.closest('[role="dialog"], .MuiDialog-root, .wj-flexgrid') || it.children.length < 2) continue; const lb = ((it.firstElementChild as HTMLElement).innerText || '').trim().toLowerCase().replace(/[*. ]/g, ''); if (lb !== 'div' && lb !== 'division') continue; const i = it.children[1].querySelector('input') as HTMLInputElement | null; return `${(i && i.value) || ''} ${(it.children[1] as HTMLElement).innerText || ''}`; } return ''; }).catch(() => '');
}
async function mainDivision(nscm: Nscm): Promise<string> {
  const ui = await nscm.page.evaluate(() => {
    for (const it of Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[]) {
      if (it.offsetParent === null || it.closest('[role="dialog"], .MuiDialog-root, .wj-flexgrid') || it.children.length < 2) continue;
      if (!/^(div\.?|division)\s*\*?$/i.test(((it.firstElementChild as HTMLElement).innerText || '').trim())) continue;
      const i = it.children[1].querySelector('input') as HTMLInputElement | null; const chips = Array.from(it.querySelectorAll('.MuiChip-label')).map(e => (e as HTMLElement).innerText);
      return (i && i.value) || chips.join(',') || (it.children[1] as HTMLElement).innerText || '';
    }
    return '';
  }).catch(() => '');
  if (ui) return (ui.trim().split(/\s+/)[0] || '');
  const b = [...nscm.calls].reverse().find(c => /SEARCH/i.test(c.btn) && /division/i.test(c.body || ''))?.body || '';
  return (/"division[A-Za-z_]*"\s*:\s*"([^"]+)"/i.exec(b) || [])[1] || '';
}
async function mainPeriod(nscm: Nscm): Promise<string[]> {
  return nscm.page.evaluate(() => {
    for (const it of Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[]) {
      if (it.offsetParent === null || it.closest('[role="dialog"], .MuiDialog-root, .wj-flexgrid')) continue;
      const ins = Array.from(it.querySelectorAll('input:not([type="hidden"])')) as HTMLInputElement[];
      if (ins.length >= 2 && /^\d{4}[.\-/]?\d{2}/.test(ins[0].value || '')) return ins.slice(0, 2).map(i => i.value);
    }
    return [];
  }).catch(() => []);
}

// ─── 팝업 열기(트리거별) ───
type Opened = { dlg: Locator | null; how: string; why: string; condIdx?: number; label?: string; row?: number };
const TAG = 'egp';
function condLabels(c: Call): string[] {
  const ctl = c.trigger.input || c.trigger.control;
  const planF = (PLAN?.fields || []).find(f => (f.asis || '').toLowerCase() === (ctl || '').toLowerCase());
  const suf = (ctl || '').replace(/^(btn|txt|clb|cbo)/i, '');
  // 팝업 클래스 이름 토큰(접두 화면 ID·Popup 접미 제거) — AS-IS 버튼 문구가 비어 있는 버튼(btnSPVer)을 TO-BE 조회조건 칸에 대응시키는 보조 후보
  const clsToks = c.cls.replace(/^[A-Z]+\d+_/, '').replace(/Popup(Ex)?$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s_]+/).filter(t => t.length >= 4 && !/^(United|Form|Input|Select|Multi|Division|Divis|Set)$/i.test(t));
  // T569(2026-11-25 SCP0005 M3 EG-f670f773·EG-75f112d6): AS-IS 버튼(btnFromSrch)이 팝업 값으로 채우는 조회조건 컨트롤(c.back 'txtFromCity.Text = popCity.City' cs:350~351)의
  //   TO-BE 라벨도 후보로 둔다. TO-BE 는 버튼 대신 그 칸의 돋보기 단추(From City)로 같은 팝업을 연다. 종전 후보(FromSrch·Cityby·Country)는 TO-BE 칸 라벨과 맞지 않아 '비노출' ERROR
  const filled = (c.back || []).map(b => (/^(?:this\.)?(\w+)\.(?:Text|Value|EditValue|SelectedValue)$/.exec(b.target || '') || [])[1]).filter((x): x is string => !!x);
  const filledLabels = filled.flatMap(ctl2 => { const f = (PLAN?.fields || []).find(q => (q.asis || '').toLowerCase() === ctl2.toLowerCase() && !q.excluded); return f ? [...(f.labels || []), f.label || ''] : []; });
  return [...(planF?.labels || []), planF?.label || '', c.trigger.cond_label || '', suf, ...clsToks, ...filledLabels].filter(Boolean);
}
/** AS-IS 버튼 트리거의 TO-BE 이름 후보(버튼 문구 · 화면 계획 라벨 · 컨트롤 이름 · 측정 언어 글자) */
function btnNames(c: Call): string[] {
  const names = c.trigger.kind === 'INSERT' ? ['Insert'] : [c.trigger.button_text || '', (PLAN?.buttons || []).find(b => (b.asis || '').toLowerCase() === c.trigger.control.toLowerCase())?.label || '', c.trigger.control.replace(/^btn/i, '')].filter(Boolean);
  // 2026-11-19 SCP0028 EG-5ca14a48: 측정 계정 언어(KO)로 보이는 같은 라벨 코드 글자('Input' ↔ '입력')도 찾는다(메시지 원장 · labeltrans.ts)
  for (const n of [...names]) for (const v of labelVariants(n)) if (!names.includes(v)) names.push(v);
  return names;
}
/** AS-IS 버튼(BTN·INSERT)에 대응하는 TO-BE 화면 버튼 — 누르지 않고 찾기만 함(openPopup · runCorners 공용 · 2026-11-25 T644) */
async function btnLocator(nscm: Nscm, c: Call): Promise<{ b: import('@playwright/test').Locator; how: string } | null> {
  const p = nscm.page; const k = c.trigger.kind; const names = btnNames(c);
  for (const n of names) {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
    const b = await nscm.visibleFirst(p.getByRole('button', { name: new RegExp(`^${esc}(\\(F\\d+\\))?$`, 'i') })).catch(() => null);
    if (b) return { b, how: `버튼 '${n}'` };
  }
  // 2026-11-16 SCP0104 EG-dcf17ea8: AS-IS 글자 버튼(btnColumn 'Column')이 TO-BE 에서 아이콘 버튼이 되면 접근 이름은 툴팁('Column Setting' · CapaLineAssign.tsx:582~583)이다 → 이름이 그 단어로 시작하는 버튼도 찾는다
  for (const n of names) {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
    const b = await nscm.visibleFirst(p.getByRole('button', { name: new RegExp(`^${esc}\\s+\\S.*$`, 'i') })).catch(() => null);
    if (b) { const nm = ((await b.getAttribute('aria-label').catch(() => '')) || (await b.getAttribute('title').catch(() => '')) || '').trim(); return { b, how: `버튼 '${n}' → TO-BE '${nm || n}'` }; }
  }
  // T569(2026-11-25 SCP0005 M3 EG-6a0f18bc): AS-IS 버튼 문구 'Upload'(btnEaxel_Upload · cs:376 ExcelUploadForm2) ↔ TO-BE 'Excel Upload'. TO-BE 이름이 AS-IS 문구 단어를 그대로 품고
  //   TO-BE 이름 단어가 모두 여는 팝업 클래스 이름 단어(Excel·Upload, Form·Popup 제외)면 같은 버튼으로 본다. 클래스 단어 밖이면 대응 안 함(Save ↔ Batch Save, Form ↔ Excel Form 방지)
  if (k === 'BTN') {
    const clsW = new Set(c.cls.replace(/^[A-Z]+\d+_/, '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s_\d]+/).map(w => w.toLowerCase()).filter(w => w.length >= 3 && !['form', 'popup'].includes(w)));
    const texts = [...new Set((await p.getByRole('button').allInnerTexts().catch(() => [] as string[])).map(t => t.trim().replace(/\s*\(F\d+\)$/i, '').trim()).filter(t => !!t && t.length <= 40))];
    for (const n of names) {
      const nw = n.toLowerCase().split(/[\s_]+/).filter(Boolean); if (!nw.length) continue;
      const t = texts.find(tx => { const tw = tx.toLowerCase().split(/\s+/); if (tw.length <= nw.length) return false; for (let s0 = 0; s0 + nw.length <= tw.length; s0++) { if (nw.every((w, j) => tw[s0 + j] === w)) { const rest = tw.filter((_, j) => j < s0 || j >= s0 + nw.length); return rest.length > 0 && tw.every(w => clsW.has(w)); } } return false; });
      if (!t) continue;
      const b = await nscm.visibleFirst(p.getByRole('button', { name: new RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*')}(\\(F\\d+\\))?$`, 'i') })).catch(() => null);
      if (b) return { b, how: `버튼 '${n}' → TO-BE '${t}'(팝업 ${c.cls} 이름 단어)` };
    }
  }
  return null;
}
async function openPopup(nscm: Nscm, c: Call, state: { popup: boolean }): Promise<Opened> {
  const p = nscm.page; const k = c.trigger.kind;
  const before = await dialogCount(p);
  state.popup = true;
  const viaCond = async (): Promise<Opened | null> => {
    const pc = await mainPopupConds(nscm); const want = condLabels(c).map(nrm);
    let hit = pc.find(x => want.includes(nrm(x.label)));
    if (!hit) hit = pc.find(x => want.some(w => w.length >= 4 && (nrm(x.label).includes(w) || w.includes(nrm(x.label)))));
    if (!hit) return null;
    const t = await mainPopTrigger(p, hit.idx);
    await t.click({ timeout: 5_000, force: true }).catch(() => undefined);
    return { dlg: await waitPopup(p, TAG, before), how: `조건 '${hit.label}' 아이콘`, why: '', condIdx: hit.idx, label: hit.label };
  };
  if (k === 'COND') {
    const r = await viaCond(); if (r) return r;
    const pc = await mainPopupConds(nscm);
    return { dlg: null, how: 'COND', why: `조회영역 팝업형 칸 [${pc.map(x => x.label).join(', ')}] 중 라벨 [${condLabels(c).join(', ')}] 없음` };
  }
  if (k === 'BTN' || k === 'INSERT') {
    // 2026-11-25 T644: 버튼 찾기를 btnLocator 로 뺌(테두리 실측 runCorners 와 같은 대응 규칙)
    const bl = await btnLocator(nscm, c);
    if (bl) { await bl.b.click({ timeout: 5_000 }).catch(() => undefined); return { dlg: await waitPopup(p, TAG, before), how: bl.how, why: '' }; }
    const names = btnNames(c);
    // AS-IS 버튼이 TO-BE 에서 조회조건 칸 아이콘으로 옮겨진 경우
    if (k === 'BTN') { const r = await viaCond(); if (r) return { ...r, how: `(AS-IS 버튼 → TO-BE 칸) ${r.how}` }; }
    const all = await nscm.page.getByRole('button').allInnerTexts().catch(() => [] as string[]);
    return { dlg: null, how: 'BTN', why: `버튼 [${names.join('/')}] 비노출 — 화면 버튼 [${all.map(t => t.trim()).filter(Boolean).slice(0, 30).join(', ')}]` };
  }
  if (k === 'CELL') {
    const col = c.trigger.column; if (!col) return { dlg: null, how: 'CELL', why: `AS-IS 팝업 셀 컬럼 해석 불가(guard: ${c.trigger.guard.slice(0, 120)})` };
    if (/sub/i.test(c.trigger.control)) return { dlg: null, how: 'CELL', why: `AS-IS 보조 그리드(${c.trigger.control}) 팝업 — 보조 그리드 프로브 경로 미구현` };
    const all = (await probe.allBindings(p)) || [];
    let ex: { row: number } | null = null; let divVia = '';
    if (!all.includes(col)) {
      // 2026-11-26 사용자 '팝업 셀도 Division 순회로 보완': 이 Division 그리드에 없는 팝업 셀 = Division 후보를 차례로 골라 그 컬럼·기존 행이 있는 Division 에서 연다
      const fd = await findRowAcrossDivisions(nscm, async () => { const a = (await probe.allBindings(p)) || []; if (!a.includes(col)) return -1; const e2 = await probe.findRow(p, 'existing'); return e2 ? e2.row : -1; }, `${ID}#row:${col}`)  // 2026-12-03 VMO 20261202081936_SELF: 칸별 기록
        .catch(e => ({ row: -1, via: `순회 오류 ${String((e as Error)?.message || e).slice(0, 80)}` }));
      if (fd.row < 0) return { dlg: null, how: 'CELL', why: `컬럼 ${col} 이 그리드에 없음(바인딩 ${all.length}개) · ${fd.via.slice(0, 200)}` };
      ex = { row: fd.row }; divVia = fd.via.slice(0, 120); console.log(`[${TAG}] 팝업 셀 ${col}: ${divVia}`);
    }
    ex = ex || await probe.findRow(p, 'existing');
    if (!ex) return { dlg: null, how: 'CELL', why: '조회 0행 — 셀 더블클릭 불가' };
    const pt = await probe.cellCenter(p, ex.row, col);
    if (!pt) return { dlg: null, how: 'CELL', why: `${col} 셀 위치 확인 불가` };
    await p.mouse.dblclick(pt.x, pt.y);
    let d = await waitPopup(p, TAG, before, 6_000);
    // 기존행에서 안 열리면 신규행으로(AS-IS 가드가 신규행 전용인 경우)
    if (!d && await nscm.subButtonVisible('Insert').catch(() => false)) {
      await nscm.subButton('Insert').click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs().catch(() => undefined);
      const nr = await probe.findRow(p, 'new');
      if (nr) { const q = await probe.cellCenter(p, nr.row, col); if (q) { await p.mouse.dblclick(q.x, q.y); d = await waitPopup(p, TAG, await dialogCount(p) - 0 > before ? before : before, 6_000); return { dlg: d, how: `신규행 ${col} 더블클릭`, why: '', row: nr.row }; } }
    }
    return { dlg: d, how: `기존행 ${col} 더블클릭`, why: '', row: ex.row };
  }
  // 2026-11-16(SSP0020 UserPopup · M3·H6·G5·M4 미검증): 이름 관례 밖의 보조 메서드가 여는 팝업 — AS-IS 진입점 사실(actions_entries.csv)에서 그 메서드에 닿는 버튼 Click 을 찾아
  //   그 버튼 이름으로 TO-BE 버튼 → 조회영역 팝업형 칸 아이콘 순서로 연다(AS-IS 버튼이 TO-BE 에서 칸 아이콘으로 옮겨진 경우 포함). 진입점이 없으면 종전대로 분류 불가
  {
    const names: string[] = [];
    try {
      for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', (process.env.VERIFY_ASIS || ID).toUpperCase(), 'actions_entries.csv'), 'utf8').replace(/^﻿/, ''))) {
        if (String(z.method || '') !== c.method || String(z.depth || '') !== '1') continue;  // 처리기가 그 메서드를 바로 부르는 버튼만(다른 버튼 경로의 조건부 호출은 그 버튼을 눌러도 팝업이 바로 열리지 않는다 — btnSave → UserName_Search → 확인창 → UserPopup)
        const m = /^(?:this\.)?btn(\w+)\.Click$/i.exec(String(z.entry || '')); if (m && !names.includes(m[1])) names.push(m[1]);
      }
    } catch { /* 사실 없음 */ }
    for (const n of names) {
      const b = await nscm.visibleFirst(p.getByRole('button', { name: new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\(F\\d+\\))?$`, 'i') })).catch(() => null);
      if (b) { await b.click({ timeout: 5_000 }).catch(() => undefined); return { dlg: await waitPopup(p, TAG, before), how: `(AS-IS ${c.method} ← btn${n}.Click) 버튼 '${n}'`, why: '' }; }
    }
    if (names.length) {
      const pc = await mainPopupConds(nscm); const hit = pc.find(x => names.some(n => nrm(x.label) === nrm(n))) || pc.find(x => names.some(n => nrm(n).length >= 4 && (nrm(x.label).includes(nrm(n)) || nrm(n).includes(nrm(x.label)))));
      if (hit) { const t = await mainPopTrigger(p, hit.idx); await t.click({ timeout: 5_000, force: true }).catch(() => undefined); return { dlg: await waitPopup(p, TAG, before), how: `(AS-IS ${c.method} ← btn${names.join('/')}.Click → TO-BE 칸) 조건 '${hit.label}' 아이콘`, why: '', condIdx: hit.idx, label: hit.label }; }
      return { dlg: null, how: k, why: `AS-IS 메서드 ${c.method} 는 버튼 btn${names.join('/')} 에서 열린다 — TO-BE 에 같은 이름의 버튼·조회영역 팝업형 칸 [${pc.map(x => x.label).join(', ')}] 없음` };
    }
  }
  return { dlg: null, how: k, why: `AS-IS 메서드 ${c.method} — 트리거 분류 불가(이름 관례 밖)` };
}

const DIVCOL: { col: string; via: string; has: boolean; rows: number }[] = [];
async function withLimit<T>(pr: Promise<T>, ms: number, dflt: T): Promise<T> { return Promise.race([pr, new Promise<T>(res => setTimeout(() => res(dflt), ms))]); }

/** 빈 필수 칸 — 조회가 안 되는 화면(필수 팝업 조건 미입력)은 팝업형 칸을 첫 행으로 채운다(실제 화면 후보만) */
async function fillPopupConds(nscm: Nscm): Promise<string> {
  const p = nscm.page; const pc = await mainPopupConds(nscm); const done: string[] = [];
  for (const x of pc.filter(q => !q.value)) {
    const before = await dialogCount(p); const t = await mainPopTrigger(p, x.idx);
    await t.click({ timeout: 5_000, force: true }).catch(() => undefined);
    const d = await waitPopup(p, TAG, before, 6_000); if (!d) continue;
    await p.waitForTimeout(1_500); if ((await popRowCount(p, TAG)) <= 0) { const b = d.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/i }).first(); if (await b.isVisible().catch(() => false)) { await b.click().catch(() => undefined); await p.waitForTimeout(4_000); } }
    if ((await popRowCount(p, TAG)) > 0) { await pickRows(p, d, TAG, [0], 'ok').catch(() => undefined); done.push(x.label); }
    if (await d.isVisible().catch(() => false)) await closePopup(p, d).catch(() => false);
    await nscm.clearDialogs().catch(() => undefined);
  }
  return done.join(',');
}

async function prepare(nscm: Nscm, c: Call): Promise<{ ok: boolean; why: string; rows: number; via: string }> {
  const r = await nscm.openScreen(ID);
  if (!r.authorized) return { ok: false, why: '화면 권한 없음', rows: -1, via: '' };
  if (r.notFound) return { ok: false, why: '화면 없음(Not Found)', rows: -1, via: '' };
  await nscm.page.waitForTimeout(1_200);
  await nscm.clearDialogs().catch(() => undefined);
  let rows = -1; let via = '';
  // 셀 팝업 컬럼이 Division 한정(메타 DIVISION_ID)이면 그 Division 으로 전환 후 조회 — 실제 화면 후보만
  if (c.trigger.kind === 'CELL' && c.trigger.column) {
    const divs = [...new Set((META?.columns || []).filter(x => x.COLUMN_NAME === c.trigger.column).flatMap(x => String(x.DIVISION_ID || '').split(/[,|;\s]+/)).filter(x => x && !/^all$/i.test(x)))];
    const cur = await mainDivision(nscm);
    if (divs.length && cur && !divs.some(d => d === cur || cur.startsWith(d))) { const hit: string[] = []; for (const d of divs.slice(0, 4)) { if (await nscm.setDivision(d).catch(() => false)) { hit.push(d); via = `Division ${cur}→${d}(컬럼 ${c.trigger.column} 메타 DIVISION_ID [${divs.join(',')}])`; break; } } if (!hit.length) via = `컬럼 ${c.trigger.column} 메타 Division [${divs.join(',')}] 전환 실패(현재 ${cur})`; await nscm.page.waitForTimeout(600); }
  }
  if (c.trigger.kind === 'CELL' || c.trigger.kind === 'INSERT') {
    await nscm.search({ timeout: 60_000 }).catch(() => undefined); await probe.waitRows(nscm.page, 30_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
    rows = await probe.rowCount(nscm.page);
    if (rows <= 0) { const f = await withLimit(fillPopupConds(nscm), 90_000, ''); if (f) { via = `빈 팝업 칸 채움 ${f}`; await nscm.search({ timeout: 60_000 }).catch(() => undefined); await probe.waitRows(nscm.page, 30_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined); rows = await probe.rowCount(nscm.page); } }
    if (rows <= 0) { const e = await withLimit(ensureRows(nscm, 3, `eg_${ID}`), 150_000, { rows: 0, via: '대안 조회 시간 초과' }).catch(() => ({ rows: 0, via: '실패' })); rows = e.rows; via = (via ? via + ' · ' : '') + e.via; }
    // Division 전환 뒤 컬럼 표시(문서 GAP-104 EG101)
    if (c.trigger.kind === 'CELL' && via.includes('Division ') && via.includes('→')) { const has = ((await probe.allBindings(nscm.page)) || []).includes(c.trigger.column); DIVCOL.push({ col: c.trigger.column, via, has, rows }); }
  }
  return { ok: true, why: '', rows, via };
}

const OK_RX = /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i; const CL_RX = /^(Close|닫기|Cancel|취소)$/i;

// ─── 측정 묶음: 표준(제목·버튼·No.·건수) ───
// AS-IS 트리거 버튼 → TO-BE 공용 모달 컴포넌트(tools/Harness/rules/tobe_catalog.csv asis_types 'button:^btnX$') — 2026-11-06
const CATALOG: { name: string; rx: RegExp }[] = (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'rules', 'tobe_catalog.csv'), 'utf8').replace(/^\uFEFF/, '')).flatMap(r => String(r.asis_types || '').split(/[|;]/).map(t => t.trim()).filter(t => /^button:/.test(t)).map(t => { try { return { name: r.name, rx: new RegExp(t.replace(/^button:/, ''), 'i') }; } catch { return null; } }).filter((x): x is { name: string; rx: RegExp } => !!x)); } catch { return []; } })();
function catalogModalFor(c: Call): string | null { const ctl = c.trigger.control || ''; if (c.trigger.kind !== 'BTN' && !/^btn/i.test(ctl)) return null; const hit = CATALOG.find(e => e.rx.test(ctl)); return hit ? hit.name : null; }
// T569(2026-11-25 SCP0005 D5 EG-b7b794bd): 셀 더블클릭 팝업(트리거 CELL)은 위 버튼 대응표에 걸리지 않아 AS-IS 제목 'City by Country' ↔ TO-BE 'Region Popup' 토큰 비교만 하고 FAIL 이었다.
//   TO-BE 룰 공용 모달 대응표(Doc/_rules_v2/_tobe/10_popup_modal.md §1 '| # | Modal | AS-IS 원본 |' · 6행 RegionModal ← SCM0002_CitybyCountry)를 AS-IS 팝업 클래스로 찾는다(트리거 무관)
const RULE_MODAL: Map<string, { modal: string; ref: string }> = (() => {
  const m = new Map<string, { modal: string; ref: string }>(); const rel = 'Doc/_rules_v2/_tobe/10_popup_modal.md';
  try { fs.readFileSync(path.join(ROOT, ...rel.split('/')), 'utf8').split(/\r?\n/).forEach((ln, i) => { const r = /^\|\s*\d+\s*\|\s*`(\w+)`\s*\|([^|]*)\|/.exec(ln); if (!r) return; for (const q of r[2].matchAll(/`(\w+)`/g)) if (!m.has(q[1])) m.set(q[1], { modal: r[1], ref: `${rel}:${i + 1}` }); }); } catch { /* 룰 문서 없음 */ }
  return m;
})();
function checkStatic(put: ReturnType<typeof makePut>, m: PopMeasure, c: Call, k: Klass) {
  // 제목 — 문서 SCPSSP-16 · 공통 I2
  const ttlBad = !m.title ? '제목 없음' : m.underscore.length ? `'_' 표시 [${m.underscore.join(', ')}]` : m.codes.length ? `코드 노출 [${m.codes.join(', ')}]` : /^_/.test(m.title) ? `제목 '_' 접두 '${m.title}'` : '';
  put('TITLE', ['EG330', 'EG339', 'EG362'], ttlBad ? 'FAIL' : 'PASS', "제목 등록 문구 · '_' 표시·코드 노출 0", `제목 '${m.title}'${ttlBad ? ' — ' + ttlBad : ''}`, '문서 SCPSSP-16·GAP-33');
  // 팝업 정체 — AS-IS 제목 ↔ TO-BE 제목(토큰)
  const asisT = (k.title || '').replace(/popup/ig, ' ');
  if (!k.in_pack || !asisT.trim()) put('IDENTITY', ['EG135'], 'NA', 'AS-IS 팝업 제목과 같은 팝업', `AS-IS 제목 facts 없음(${k.in_pack ? '디자이너 제목 빈값' : 'AS-IS 원문 없음'}) · TO-BE '${m.title}'`, '');
  else if (catalogModalFor(c)) {
    // 2026-11-06(SCP0016 22번 허위 FAIL): AS-IS 공용 팝업(TitleSetForm 등)은 TO-BE 룰로 공용 모달(tobe_catalog.csv asis_types button:^btnMeasure$ → MeasureSelectModal)로 대체된다 — 제목 토큰 비교 대신 대응표
    const comp = catalogModalFor(c)!; const compToks = comp.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/\s+/).filter(t => t.length >= 3 && t !== 'modal');
    const b = m.title.toLowerCase(); const hit = compToks.filter(t => b.includes(t));
    put('IDENTITY', ['EG135'], m.title ? 'PASS' : 'ERROR', `AS-IS 팝업 '${k.title}'(${c.cls}) → TO-BE 룰 공용 모달 ${comp}(tobe_catalog.csv 대응표)`, m.title ? `TO-BE 제목 '${m.title}' · 대응 컴포넌트 ${comp} · 제목 토큰 일치 [${hit.join(',')}] — AS-IS 와 달라도 TO-BE 룰 대체라 오류 아님` : '[측정 경로 없음] 모달 제목 없음', `${c.asis_ref} · tools/Harness/rules/tobe_catalog.csv`);
  }
  else if (RULE_MODAL.has(c.cls)) {
    // T569: 대응 모달 이름 단어(RegionModal → region)가 TO-BE 제목에 있으면 같은 팝업, 없으면 다른 모달이 열린 것(FAIL · 근거 = 룰 문서 줄)
    const rm = RULE_MODAL.get(c.cls)!; const compToks = rm.modal.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/\s+/).filter(t => t.length >= 3 && !['modal', 'by'].includes(t));
    const b = m.title.toLowerCase(); const hit = compToks.filter(t => b.includes(t));
    put('IDENTITY', ['EG135'], !m.title ? 'ERROR' : hit.length ? 'PASS' : 'FAIL', `AS-IS 팝업 '${k.title}'(${c.cls}) → TO-BE 룰 공용 모달 ${rm.modal}(제목 단어 [${compToks.join(',')}])`, m.title ? `TO-BE 제목 '${m.title}' · 제목 단어 일치 [${hit.join(',')}]${hit.length ? ' — AS-IS 제목과 달라도 TO-BE 룰 공용 모달 대체' : ' — 대응 모달 단어 없음'}` : '[측정 경로 없음] 모달 제목 없음', `${c.asis_ref} · ${rm.ref}`);
  }
  else {
    const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9가-힣]+/).filter(t => t.length >= 3 && !['popup', 'the', 'and', 'for', 'list', 'select'].includes(t));
    const a = toks(asisT); const b = toks(m.title); const hit = a.filter(t => b.some(u => u.includes(t) || t.includes(u)));
    // 디자이너 제목이 복사·미정리(Sales Reports Popup)일 수 있어 클래스 이름 토큰 일치는 판정필요 — 제목·클래스 둘 다 다르면 FAIL
    const clsT = toks(c.cls.replace(/^[A-Z]+\d+_/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ')); const hit2 = clsT.filter(t => b.some(u => u.includes(t) || t.includes(u)));
    put('IDENTITY', ['EG135'], hit.length ? 'PASS' : hit2.length ? '판정필요' : 'FAIL', `AS-IS 팝업 '${k.title}'(${c.cls}) 과 같은 팝업`, `TO-BE 제목 '${m.title}' · 제목 공통 토큰 [${hit.join(',')}] · 클래스 공통 토큰 [${hit2.join(',')}] · 호출 ${''}`, `${c.asis_ref} · ${k.file || ''}`);
  }
  // 버튼 순서 — 문서 DM-C6
  const okI = m.buttons.findIndex(b => OK_RX.test(b.text)); const clI = m.buttons.findIndex(b => CL_RX.test(b.text));
  // 2026-11-20 T523(SCP0028 EG-2644dff3): 증거에 팝업 안 전 버튼(조회영역 Open·Search 포함)을 적어 비교 대상이 섞인 것처럼 보였다 — 판정은 OK·CLOSE 두 버튼 위치만 쓴다.
  //   증거를 확인·닫기 버튼 순서와 나머지 버튼으로 나눠 적는다(판정 바뀜 없음 · CR-100 은 공통 팝업도 버튼 순서는 종전대로 검사)
  const pairTxt = m.buttons.filter(b => OK_RX.test(b.text) || CL_RX.test(b.text)).map(b => b.text); const restTxt = m.buttons.filter(b => !OK_RX.test(b.text) && !CL_RX.test(b.text)).map(b => b.text);
  if (okI >= 0 && clI >= 0) put('BTN_ORDER', ['EG342'], okI < clI ? 'PASS' : 'FAIL', '버튼 순서 OK → CLOSE', `확인·닫기 버튼 순서 [${pairTxt.join(', ')}]${restTxt.length ? ` · 비교 제외(조회영역 등) [${restTxt.join(', ')}]` : ''}`, '문서 DM-C6 · CR-005');
  else put('BTN_ORDER', ['EG342'], 'NA', '버튼 순서 OK → CLOSE', `OK/CLOSE 한 쌍 아님 — 버튼 [${m.buttons.map(b => b.text).join(', ')}]`, '');
  // No.·건수·공통 그리드 — 문서 DM-C8·DM-179
  if (!m.grids.length) { put('NO_COL', ['EG342'], 'NA', 'No. 컬럼 1개·건수 표시', '팝업에 그리드 없음', ''); return; }
  const g = m.grids[0];
  const vc = g.cols.filter(x => x.visible);
  const noCols = vc.filter(x => /^no\.?$/i.test(x.header.trim())).length + (g.corner.some(t => /^no\.?$/i.test(t)) ? 1 : 0);
  const firstHdr = vc[0]?.header || '';
  put('NO_COL', ['EG342'], noCols === 1 ? 'PASS' : 'FAIL', '왼쪽 No. 컬럼 1개', `코너 [${g.corner.join(',')}] · 첫 컬럼 '${firstHdr}' · No. ${noCols}개 · 행머리 폭 ${g.rowHeaderW}px`, '문서 DM-C8·DM-179');
  const digits = String(g.rows).length; const need = digits * 7 + 6;
  const noColW = vc.find(x => /^no\.?$/i.test(x.header.trim()))?.width ?? 0; const noW = Math.max(g.rowHeaderW, noColW);
  put('NO_WIDTH', ['EG342'], noCols === 0 ? 'NA' : g.rows <= 0 ? 'NA' : noW >= need ? 'PASS' : 'FAIL', `No. 폭 ≥ 행수 자릿수 표시 폭(${need}px, ${g.rows}행)`, `행머리 폭 ${g.rowHeaderW}px · No 컬럼 폭 ${noColW}px`, '문서 DM-179');
  put('COUNT', ['EG342', 'EG384'], m.countText ? 'PASS' : g.rows <= 0 ? '판정필요' : 'FAIL', '조회 건수 표시', m.countText ? `'${m.countText}'` : `건수 문구 없음 · 팝업 글자 '${m.rawText.slice(0, 120).replace(/\s+/g, ' ')}'`, '문서 DM-C8');
  // 병합 — AS-IS 병합 사실
  // 2026-11-18 SCP0111 EG-0a9a69b8: Wijmo AllowMerging 은 비트값(Cells=1 · ColumnHeaders=2 · RowHeaders=4) — 머리글만 병합(2)을 셀 병합으로 보아 'AS-IS 병합 없음 ↔ TO-BE 병합' 판정필요로 남겼다 → 셀 병합 비트만 본다
  //   셀 병합은 그리드 allowMerging 에 Cells 비트가 있고 컬럼 allowMerging 이 켜진 칸에서만 일어난다(컬럼 표시만으로는 병합 안 됨)
  const merged = (Number(g.allowMerging) & 1) !== 0 && (g.cols.some(x => x.allowMerging) || !g.cols.length);
  if ((k.merge || []).length) put('MERGE', ['EG316'], merged ? 'PASS' : 'FAIL', 'AS-IS 병합 있음 → 팝업 그리드 병합', `allowMerging=${g.allowMerging} · 컬럼 병합 ${g.cols.filter(x => x.allowMerging).map(x => x.binding).join(',') || '없음'}`, (k.merge || [])[0].ref);
  else put('MERGE', ['EG316'], merged ? '판정필요' : k.in_pack ? 'PASS' : 'NA', 'AS-IS 병합 호출 facts', `AS-IS 병합 호출 없음(${k.in_pack ? '원문 확인' : '원문 없음'}) · TO-BE allowMerging=${g.allowMerging}(셀 병합 ${merged ? '있음' : '없음'})${!merged && k.in_pack ? ' — 양쪽 셀 병합 없음(같음)' : ''}`, '');
}

const condMultiWant = new Map<string, { want: boolean; type: string; ref: string }>();
// ─── 조건 칸: 존재·입력 가능·라벨·Div 고정 ───
function checkConds(put: ReturnType<typeof makePut>, m: PopMeasure, c: Call, k: Klass, mainDiv: string) {
  const asis = (k.conds || []).filter(x => x.visible_designer && !x.hidden_code && x.label && !/layoutControl|^\s*$/i.test(x.label));
  // 2026-11-25 T572(SCP0005 G4 EG-addb9943): 원문을 못 찾은 까닭이 남지 않았다. 사실 파일(E02 facts)이 공용 프레임워크 팝업(GSCM/01.Framework, 예 ExcelUploadForm2)을 찾지 않아 in_pack=false.
  //   판정은 ERROR 그대로(측정 불가) · 클래스·사실 출처를 적어 사실 파일 보완 대상(facts_popup.py src_index)으로 분류되게 한다
  if (!k.in_pack) { put('COND_LIST', ['EG278', 'EG330'], 'ERROR', 'AS-IS 조건 칸 ↔ TO-BE', `AS-IS 원문을 찾지 못함 · 팝업 클래스 ${c.cls} · 사실 출처 ${(k as { from?: string }).from || '없음'}(Fact Pack·원문 색인 둘 다 없음) · 호출 ${c.asis_ref}`, ''); return; }
  const findTo = (lab: string) => { const a = nrm(lab); const al = a === 'division' ? ['div', 'division'] : a === 'div' ? ['div', 'division'] : [a]; return m.conds.find(x => al.includes(nrm(x.label))) || m.conds.find(x => x.label && (nrm(x.label).includes(a) || a.includes(nrm(x.label)))); };
  const missing: string[] = []; const mismatch: string[] = [];
  for (const a of asis) {
    const t = findTo(a.label);
    if (!t) { missing.push(a.label); continue; }
    if (nrm(t.label) !== nrm(a.label) && !['div', 'division'].includes(nrm(a.label))) mismatch.push(`${a.label}→${t.label}`);
    const fixed = a.disabled_designer || !!a.disabled_code;
    // 입력 가능(AS-IS 고정 아님)
    if (!fixed && !a.disabled_guarded.length) put('COND_ENABLED', ['EG278'], t.disabled ? 'FAIL' : 'PASS', `팝업 조건 '${a.label}' 입력 가능(AS-IS 비활성 문장 없음)`, `TO-BE '${t.label}' disabled=${t.disabled} · 값 [${t.values.join(' | ').slice(0, 80)}]`, `${k.file}:${a.ref}`);
    // Division 고정
    if (/^(div|division)/i.test(nrm(a.label))) {
      if (fixed) put('DIV_FIXED', ['EG284'], t.disabled ? (mainDiv && (t.values.join(' ').includes(mainDiv) || t.values.some(v => !!v.trim() && mainDivText.includes(v.trim()))) ? 'PASS' : mainDiv ? 'FAIL' : '판정필요') : 'FAIL', `AS-IS Division 비활성(${a.disabled_code?.ref || a.ref}) → 팝업 Div 메인값 고정·수정 불가`, `disabled=${t.disabled} · 값 [${t.values.join(' | ').slice(0, 60)}] · 메인 Div '${mainDiv}'`, `${k.file}:${a.disabled_code?.ref || a.ref}`);
      else if (a.disabled_guarded.length) put('DIV_FIXED', ['EG284'], '판정필요', `AS-IS 조건부 비활성(${a.disabled_guarded[0].ref} — 분기 미평가)`, `disabled=${t.disabled} · 값 [${t.values.join(' | ').slice(0, 60)}] · 메인 Div '${mainDiv}'`, a.disabled_guarded[0].ref);
      else put('DIV_FIXED', ['EG284'], 'NA', '팝업 Div 고정', `AS-IS 비활성 문장 없음 · TO-BE disabled=${t.disabled}`, '');
    }
  }
  put('COND_LIST', ['EG278', 'EG330'], missing.length || mismatch.length ? '판정필요' : 'PASS', `AS-IS 조건 라벨 [${asis.map(a => a.label).join(', ')}]`, `TO-BE [${m.conds.map(x => `${x.label}:${x.kind}${x.disabled ? ':비활성' : ''}`).join(', ')}] · 누락 [${missing.join(', ')}] · 라벨 차이 [${mismatch.join(', ')}]`, `${k.file}`);
  // 다중/단일(AS-IS 컨트롤 형식) — 문서 DM-202·B6 팝업 조건
  for (const a of asis) {
    const t = findTo(a.label); if (!t || t.kind !== 'combo') continue;
    const wantMulti = /CheckedList/i.test(a.type) ? true : /Combo/i.test(a.type) ? false : null;
    if (wantMulti == null) continue;
    condMultiWant.set(t.label, { want: wantMulti, type: a.type, ref: `${k.file}:${a.ref}` });
  }
}

// ─── 기간 — 메인 Period ↔ 팝업 Period ───
// 2026-11-25 T571: AS-IS 메인 클래스(호출 줄 파일 이름)의 날짜·기간 컨트롤 — null = 사실 파일 없음
function asisMainDateCtls(c: Call): { cls: string; ctls: string[] } | null {
  const cls = (c.asis_ref || '').split(':')[0].replace(/\.cs$/i, '').split(/[\\/]/).pop() || '';
  if (!cls) return null;
  try {
    const rows = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', (process.env.VERIFY_ASIS || ID).toUpperCase(), 'controls.csv'), 'utf8').replace(/^﻿/, ''));
    const mine = rows.filter(r => r.class === cls);
    if (!mine.length) return null;
    return { cls, ctls: mine.filter(r => /Date|Month|Period|Calendar|Week/i.test(r.type || '')).map(r => r.name) };
  } catch { return null; }
}
function checkPeriod(put: ReturnType<typeof makePut>, m: PopMeasure, c: Call, main: string[]) {
  const pc = m.conds.find(x => x.kind === 'period');
  if (!pc) { put('PERIOD', ['EG287', 'EG431'], 'NA', '팝업 Period = 메인 Period', `팝업에 기간 칸 없음 — 조건 [${m.conds.map(x => x.label).join(', ')}]`, ''); return; }
  // 2026-11-25 T571(SCP0005 G5 EG-6fba2eee): 메인 화면에 기간 조회조건이 없는데도 '팝업 Period = 메인 Period' 를 걸어 판정필요로 남았다.
  //   AS-IS 메인 클래스 컨트롤(controls.csv)에 날짜·기간 컨트롤 0건 + AS-IS 호출 인자에 기간 값 없음 + TO-BE 메인 기간 칸 0 일 때만 NA(근거 = 호출 줄). 사실 파일이 없으면 종전 판정필요
  if (main.length < 2) {
    const perArg = c.period_args.length > 0 || c.args.some(a => /date|period|month|week|dtp|drp|yyyymm/i.test(a.arg));
    const mc = asisMainDateCtls(c);
    if (!perArg && mc && !mc.ctls.length) { put('PERIOD', ['EG287', 'EG431'], 'NA', '팝업 Period = 메인 Period', `메인 기간 조회조건 없음(TO-BE 메인 기간 칸 0 · AS-IS ${mc.cls} 날짜·기간 컨트롤 0건 · controls.csv) · AS-IS 호출 인자 [${c.args.map(a => a.arg).join(', ')}] 기간 값 없음 · 팝업 [${pc.values.join(' ~ ')}]`, `${c.asis_ref}`); return; }
    put('PERIOD', ['EG287', 'EG431'], '판정필요', '팝업 Period = 메인 Period', `메인 기간 칸 못 읽음 · 팝업 [${pc.values.join(' ~ ')}]${mc ? ` · AS-IS ${mc.cls} 날짜 컨트롤 [${mc.ctls.slice(0, 4).join(', ')}] · 기간 인자 ${perArg}` : ' · AS-IS controls.csv 없음'}`, ''); return;
  }
  const mon = (v: string) => (v.replace(/\D/g, '').slice(0, 6));
  const same = mon(pc.values[0] || '') === mon(main[0]) && mon(pc.values[1] || '') === mon(main[1]);
  const passed = c.period_args.length > 0 || c.args.some(a => a.kind === 'CONTROL' && /date|period|from|to|month/i.test(a.arg));
  const day = (v: string) => v.replace(/\D/g, '').slice(6, 8);
  const lastDay = (v: string) => { const d = v.replace(/\D/g, ''); const y = +d.slice(0, 4), mm = +d.slice(4, 6); return new Date(y, mm, 0).getDate(); };
  const dayNote = day(pc.values[0] || '') ? `팝업 시작일 ${day(pc.values[0])} · 종료일 ${day(pc.values[1] || '')}(말일 ${lastDay(pc.values[1] || '')})` : '일 없음';
  put('PERIOD', ['EG287', 'EG431'], same ? 'PASS' : passed ? 'FAIL' : '판정필요', `팝업 Period 월 = 메인 Period 월(${main.join(' ~ ')})`, `팝업 [${pc.values.join(' ~ ')}] · ${dayNote} · AS-IS 기간 인자 [${c.period_args.join(',')}]`, passed ? `${c.asis_ref}` : '문서 DM-88·DM-223');
}

// ─── 정렬 — AS-IS 팝업 SP ORDER BY ↔ 팝업 그리드 행 순서 ───
function checkOrder(put: ReturnType<typeof makePut>, rows: Record<string, string>[] | null, k: Klass) {
  const sps = (k.sps || []).filter(s => !s.save && s.order_known && !/SPREAD_TITLE|SCM0001_GET|LOOKUP/i.test(s.sp));
  if (!rows || rows.length < 2) { put('ORDER', ['EG051', 'EG442'], 'NA', '팝업 목록 순서 = AS-IS ORDER BY', `행 ${rows ? rows.length : '읽기 실패'} — 순서 대조 불가`, ''); return; }
  if (!sps.length) { put('ORDER', ['EG051', 'EG442'], 'ERROR', '팝업 목록 순서 = AS-IS ORDER BY', `AS-IS 조회 SP 원문 없음(${(k.sps || []).map(s => s.sp).slice(0, 4).join(',')})`, ''); return; }
  const sp = sps[0];
  if (!sp.order_keys) { put('ORDER', ['EG051', 'EG442'], 'NA', `AS-IS ${sp.sp} ORDER BY 없음`, `행 ${rows.length}`, `${sp.src}`); return; }
  const r = orderCheck(rows, sp.order_keys);
  if (!r.checked.length) { put('ORDER', ['EG051', 'EG442'], '판정필요', `AS-IS ORDER BY ${sp.order_keys}`, `그리드에 키 없음 [${r.unresolved.join(',')}] — 바인딩 [${Object.keys(rows[0]).slice(0, 20).join(',')}]`, `${sp.src}:${sp.order_line}`); return; }
  put('ORDER', ['EG051', 'EG442'], r.violAt < 0 ? 'PASS' : 'FAIL', `AS-IS ORDER BY ${sp.order_keys}`, `대조 키 [${r.checked.join(',')}]${r.unresolved.length ? ` · 미대조 [${r.unresolved.join(',')}]` : ''} · 행 ${rows.length} · ${r.violAt < 0 ? '위반 없음' : '위반 ' + r.viol}`, `${sp.src}:${sp.order_line}`);
}

// ─── 팝업 내부 조회: 값 입력 → 요청 본문·행 필터(Like·대소문자·콤마·ALL) ───
const bodyHas = (recs: { body: string }[], v: string) => recs.some(r => r.body.toLowerCase().includes(v.toLowerCase()));
async function checkFilter(nscm: Nscm, net: PopNet, dlg: Locator, put: ReturnType<typeof makePut>, m: PopMeasure, k: Klass) {
  const p = nscm.page;
  const textConds = m.conds.filter(x => x.kind === 'text' && !x.disabled && !x.readOnly);
  const hasSearch = await dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/i }).first().isVisible().catch(() => false);
  const egsAll = ['EG248', 'EG281', 'EG432', 'EG261', 'EG297', 'EG299', 'EG338'];
  if (!textConds.length) { put('FILTER', egsAll, 'NA', '팝업 텍스트 조건 입력 → 필터', `입력 가능한 텍스트 조건 없음 — 조건 [${m.conds.map(x => `${x.label}:${x.kind}${x.disabled ? ':비활성' : ''}`).join(', ')}]`, ''); return; }
  if (!hasSearch) { put('FILTER', egsAll, 'ERROR', '팝업 텍스트 조건 입력 → 필터', `팝업에 조회 버튼 없음 — Enter 경로 미구현 · 버튼 [${m.buttons.map(b => b.text).join(', ')}]`, ''); return; }
  const sp = (k.sps || []).find(s => !s.save && s.order_known && !/SPREAD_TITLE|SCM0001_GET|LOOKUP/i.test(s.sp));
  const base = await popSearch(p, dlg, net); await p.waitForTimeout(400);
  const R0 = (await popDisplay(p, TAG, 500)) || { headers: [], rows: [] };
  const n0 = await popRowCount(p, TAG);
  if (base.timedOut) { put('FILTER', egsAll, 'ERROR', '팝업 조회', '기준 조회 응답 시간 초과 — 부하 가능', ''); return; }
  if (n0 <= 0) { put('FILTER', egsAll, '판정필요', '기준 조회 행 > 0', `빈 조건 조회 ${n0}행 — 필터 대조 값 없음`, ''); return; }
  for (const tc of textConds) {
    const lab = nrm(tc.label);
    let colI = R0.headers.findIndex(h => nrm(h) === lab); if (colI < 0) colI = R0.headers.findIndex(h => lab && (nrm(h).includes(lab) || lab.includes(nrm(h))));
    const mapped = colI >= 0;
    if (colI < 0) colI = 0;
    const vals = [...new Set(R0.rows.map(r => r[colI]).filter(v => v && v.length >= 2 && !/^\d+(\.\d+)?$/.test(v)))];
    if (!vals.length) { put('FILTER', egsAll, '판정필요', `'${tc.label}' 입력값 후보`, `컬럼 '${R0.headers[colI]}' 에 문자 값 없음`, ''); continue; }
    // 희소 값 우선(전체가 같은 값이면 필터 입증 불가)
    const cnt = (v: string) => R0.rows.filter(r => r[colI] === v).length;
    const v = vals.sort((a, b) => cnt(a) - cnt(b))[0];
    const input = dlg.locator(`[data-e2e-pc="${tc.pc}"]`).first().locator('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea').first();
    const orig = await input.inputValue().catch(() => '');
    const run = async (txt: string) => {
      if (!(await setText(p, input, txt))) return null;
      const s = await popSearch(p, dlg, net);
      await p.waitForTimeout(400);
      const d = (await popDisplay(p, TAG, 500)) || { headers: [], rows: [] }; const n = await popRowCount(p, TAG);
      return { recs: s.recs, n, d, timedOut: s.timedOut };
    };
    const ex = await run(v);
    if (!ex) { put('FILTER', egsAll, 'ERROR', `'${tc.label}' 값 입력`, `입력 실패(값 '${v}')`, ''); continue; }
    if (ex.timedOut) { put('FILTER', egsAll, 'ERROR', `'${tc.label}' 조회`, '시간 초과 — 부하 가능', ''); continue; }
    const carried = bodyHas(ex.recs, v);
    const rowHas = (d: { rows: string[][] }, t: string) => d.rows.every(r => r.some(c => c.toLowerCase().includes(t.toLowerCase())));
    const basis = sp ? `${sp.src}${sp.like ? ' (AS-IS LIKE)' : ''}` : '문서 DM-220·GAPPI-23';
    put('FILTER_ARG', ['EG281', 'EG288', 'EG432'], !ex.recs.length ? 'FAIL' : carried ? 'PASS' : 'FAIL', `'${tc.label}'='${v}' 조회 요청 본문에 값 포함(고정 '%' 금지)`, ex.recs.length ? `요청 ${ex.recs.length}건 · 본문 ${ex.recs.map(r => r.body).join(' ').slice(0, 260)}` : '조회 요청 없음', '문서 GAPPI-23·DM-220');
    if (mapped) put('FILTER_ROWS', ['EG248', 'EG432', 'EG338'], ex.n > 0 && ex.n <= n0 && rowHas(ex.d, v) ? 'PASS' : 'FAIL', `'${tc.label}'='${v}' → 값 포함 행만(기준 ${n0}행 중)`, `${ex.n}행 · 전행 포함 ${rowHas(ex.d, v)} · 컬럼 '${R0.headers[colI]}'`, basis);
    else put('FILTER_ROWS', ['EG248', 'EG432', 'EG338'], '판정필요', `'${tc.label}'='${v}' 필터`, `라벨↔컬럼 대응 없음(첫 컬럼 값 사용) · ${ex.n}행 · 전행 포함 ${rowHas(ex.d, v)}`, basis);
    // Like — 값 중간 부분
    if (v.length >= 4) {
      const sub = v.slice(1, Math.max(3, v.length - 1));
      const lk = await run(sub);
      if (lk && !lk.timedOut) {
        const ok = lk.n >= ex.n && lk.n > 0 && rowHas(lk.d, sub);
        // R33: AS-IS 팝업 SP LIKE 여부와 TO-BE 부분 일치 결과를 맞춰 봄 — 다르면 FAIL(조치필요) · AS-IS 미판독(null)이면 판정필요
        const likeVerdict = !sp ? (ok ? 'PASS' : 'FAIL') : sp.like === true ? (ok ? 'PASS' : 'FAIL') : sp.like === false ? (ok ? 'FAIL' : 'PASS') : '판정필요';
        const likeExpect = !sp ? `부분 문자열 '${sub}' → 포함 행(≥ ${ex.n})` : sp.like === true ? `AS-IS LIKE 부분 일치 — '${sub}' → 포함 행(≥ ${ex.n})` : sp.like === false ? `AS-IS LIKE 없음(일치 조회) — '${sub}' 부분 문자열로 조회되지 않아야 함` : `AS-IS LIKE 여부 미확인 — '${sub}' 부분 문자열`;
        const likeBasis = !sp ? '문서 DM-181·DM-212' : sp.like === false ? `${sp.src}${sp.ref ? ` · ${sp.ref}` : ''} (AS-IS ${sp.sp} LIKE 없음)` : sp.like === true ? basis : `${sp.src} (AS-IS ${sp.sp} LIKE 판독 실패)`;
        put('FILTER_LIKE', ['EG261', 'EG432', 'EG338'], likeVerdict, likeExpect, `${lk.n}행 · 전행 포함 ${rowHas(lk.d, sub)} · TO-BE 부분 일치=${ok} · AS-IS LIKE=${sp ? sp.like : '원문 없음'}`, likeBasis);
      }
      else put('FILTER_LIKE', ['EG261', 'EG432', 'EG338'], 'ERROR', `부분 문자열 '${sub}'`, lk ? '시간 초과' : '입력 실패', '');
    } else put('FILTER_LIKE', ['EG261', 'EG432', 'EG338'], 'NA', '부분 문자열', `값 '${v}' 길이 부족`, '');
    // 대소문자
    const flip = v === v.toLowerCase() ? v.toUpperCase() : v.toLowerCase();
    if (flip !== v) {
      const cs = await run(flip);
      if (cs && !cs.timedOut) put('FILTER_CASE', ['EG297', 'EG432'], ex.n >= n0 ? '판정필요' : cs.n === ex.n ? 'PASS' : 'FAIL', `대소문자 무시 — '${flip}' 행수 = '${v}' 행수`, `${cs.n} vs ${ex.n} · AS-IS UPPER=${sp?.upper}`, '문서 GAP-506·SSP45REQ-13');
      else put('FILTER_CASE', ['EG297', 'EG432'], 'ERROR', `대소문자 '${flip}'`, cs ? '시간 초과' : '입력 실패', '');
    } else put('FILTER_CASE', ['EG297', 'EG432'], 'NA', '대소문자 무시', `값 '${v}' 대소문자 구별 없음`, '');
    // 콤마 다중
    const v2 = vals.find(x => x !== v && !x.toLowerCase().includes(v.toLowerCase()) && !v.toLowerCase().includes(x.toLowerCase()));
    if (v2) {
      const cm = await run(`${v},${v2}`);
      if (cm && !cm.timedOut) { const a = cm.d.rows.some(r => r.some(c => c.includes(v))); const b = cm.d.rows.some(r => r.some(c => c.includes(v2))); put('FILTER_COMMA', ['EG299', 'EG432', 'EG071'], ex.n >= n0 ? '판정필요' : a && b ? 'PASS' : sp?.comma === false ? '판정필요' : 'FAIL', `콤마 '${v},${v2}' 입력 시 두 값 조회`, `${cm.n}행 · '${v}' ${a} · '${v2}' ${b} · AS-IS 콤마 분해=${sp?.comma}`, sp?.comma ? basis : '문서 SSP45REQ-14'); }
      else put('FILTER_COMMA', ['EG299', 'EG432', 'EG071'], 'ERROR', '콤마 다중', cm ? '시간 초과' : '입력 실패', '');
    } else put('FILTER_COMMA', ['EG299', 'EG432', 'EG071'], 'NA', '콤마 다중', `컬럼 '${R0.headers[colI]}' 서로 겹치지 않는 값 2개 없음`, '');
    // 지우고 재조회 = 전체 복원(ALL)
    const al = await run(orig || '');
    if (al && !al.timedOut) put('FILTER_ALL', ['EG261'], al.n === n0 ? 'PASS' : orig ? '판정필요' : 'FAIL', `조건 비우고 재조회 → 기준 ${n0}행`, `${al.n}행`, '문서 DM-P29');
    else put('FILTER_ALL', ['EG261'], 'ERROR', '조건 복원 재조회', al ? '시간 초과' : '입력 실패', '');
  }
}

// ─── 팝업 콤보 조건: 다중/단일 · 하나 선택 재조회 · ALL 복귀 ───
async function checkCombos(nscm: Nscm, net: PopNet, dlg: Locator, put: ReturnType<typeof makePut>, m: PopMeasure) {
  const p = nscm.page; const combos = m.conds.filter(x => x.kind === 'combo' && !x.disabled);
  if (!combos.length) { put('COMBO', ['EG261', 'EG069'], 'NA', '팝업 콤보 조건', `활성 콤보 없음 — 조건 [${m.conds.map(x => `${x.label}:${x.kind}${x.disabled ? ':비활성' : ''}`).join(', ')}]`, ''); return; }
  for (const cb of combos) {
    const it = dlg.locator(`[data-e2e-pc="${cb.pc}"]`).first(); const box = it.locator('[role="combobox"]').first();
    await box.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(500);
    const opt = p.locator('.MuiAutocomplete-popper li[role="option"], [role="listbox"] [role="option"]');
    const texts = (await opt.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(Boolean);
    const isMulti = await p.locator('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]').count().catch(() => 0) > 0;
    const w = condMultiWant.get(cb.label);
    if (w) put('COND_MULTI', ['EG069'], isMulti === w.want ? 'PASS' : '판정필요', `AS-IS ${w.type}(다중=${w.want})`, `TO-BE '${cb.label}' 다중=${isMulti} · 후보 ${texts.length} · ALL ${texts.some(t => /^(select all|all|전체)$/i.test(t))} — 다르면 개선 확정 CR 여부 확인(문서 DM-2·DM-83)`, w.ref);
    const pick = texts.find(t => !/^(select all|all|전체)$/i.test(t));
    if (!pick) { await p.keyboard.press('Escape').catch(() => undefined); put('COMBO', ['EG261'], 'NA', `'${cb.label}' 값 선택 재조회`, `후보 [${texts.slice(0, 6).join(', ')}]`, ''); continue; }
    const before = await popRowCount(p, TAG);
    // 전체 상태에서 하나만: 다중이면 Select ALL 해제 후 하나, 단일이면 하나
    if (isMulti) { const all = opt.filter({ hasText: /^(select all|all|전체)$/i }).first(); if (await all.isVisible().catch(() => false)) { const chk = await all.locator('input[type="checkbox"]').isChecked().catch(() => false); if (chk) await all.click({ timeout: 2_000 }).catch(() => undefined); await p.waitForTimeout(200); } }
    await opt.filter({ hasText: pick }).first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(250); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(250);
    const s1 = await popSearch(p, dlg, net); await p.waitForTimeout(300); const n1 = await popRowCount(p, TAG);
    const carried = s1.recs.some(r => r.body.includes(pick.split(/\s+/)[0]));
    // ALL 복귀
    await box.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400);
    const allOpt = opt.filter({ hasText: /^(select all|all|전체)$/i }).first(); let n2 = -1; let hadAll = false;
    if (await allOpt.isVisible().catch(() => false)) { hadAll = true; const chk = isMulti ? await allOpt.locator('input[type="checkbox"]').isChecked().catch(() => false) : false; if (!chk) await allOpt.click({ timeout: 2_000 }).catch(() => undefined); await p.waitForTimeout(250); await p.keyboard.press('Escape').catch(() => undefined); await popSearch(p, dlg, net); await p.waitForTimeout(300); n2 = await popRowCount(p, TAG); }
    else await p.keyboard.press('Escape').catch(() => undefined);
    put('COMBO_ARG', ['EG261', 'EG069'], s1.clicked ? (carried ? 'PASS' : '판정필요') : 'ERROR', `'${cb.label}'='${pick}' 재조회 요청에 값`, `Search ${s1.clicked} · 요청 ${s1.recs.length} · 값 포함 ${carried} · 행 ${before}→${n1} · ${s1.recs.map(r => r.body).join(' ').slice(0, 160)}`, '');
    put('COMBO_ALL', ['EG261'], !hadAll ? 'NA' : n2 >= n1 && n2 >= 0 ? 'PASS' : 'FAIL', `ALL 재선택 재조회 → 전체(≥ ${n1})`, `단일 ${n1}행 → ALL ${n2}행`, '문서 DM-P29');
  }
}

// ─── 그리드 조작: Sort·단축키·잠금 ───
async function checkGridOps(nscm: Nscm, put: ReturnType<typeof makePut>, m: PopMeasure, k: Klass) {
  const p = nscm.page; if (!m.grids.length) { put('GRID_OPS', ['EG384', 'EG403', 'EG437', 'EG119'], 'NA', '팝업 그리드 조작', '팝업에 그리드 없음', ''); return; }
  const g = m.grids[0]; const cols = g.cols.filter(x => x.visible && x.binding);
  if (g.rows < 2 || !cols.length) { put('GRID_SORT', ['EG384'], 'NA', '팝업 그리드 Sort', `행 ${g.rows} · 정렬 효과 대조 불가`, ''); }
  else {
    const before = await popRows(p, TAG, 200);
    const b = cols.find(x => !/^(row_?no|no)$/i.test(x.binding) && x.width > 20 && before && new Set(before.map(r => r[x.binding])).size >= 2)?.binding;
    if (!b) put('GRID_SORT', ['EG384'], 'NA', '팝업 그리드 Sort', '값이 2종 이상인 보이는 컬럼 없음', '');
    else {
      const r = await sortByF3(p, TAG, b);
      const toggled = !!r && !!r.s1 && r.s1 !== r.s2;
      put('GRID_SORT', ['EG384', 'EG403'], !r ? 'ERROR' : r.on && toggled ? 'PASS' : 'FAIL', `F3(정렬 스위치) + 머리글 클릭 → ${b} 오름/내림 토글(공통 그리드 규칙 CR-034)`, `스위치 ${r?.on} · 1회 ${r?.s1 || '정렬 없음'} · 2회 ${r?.s2 || '정렬 없음'} · 첫 행 '${r?.first1}'→'${r?.first2}'`, '문서 DM-C8');
    }
  }
  // F4 필터 — 값 적용·건수·해제
  if (g.rows >= 2 && !hasMut('nofilter4')) {
    // F4 = 선택 컬럼 필터 토글(gridAction.toggleColumnFilter) — 값 2종 이상 컬럼의 셀을 먼저 선택
    // 2026-11-16(SSP0020 EG-153fcc99 · 사용자 찾기 팝업 8,612행): 값이 전부 다른 첫 컬럼(USER_ID · 필터 값 목록 8,060개)을 고르면 목록 갱신이 5초를 넘겨 Apply 를 못 누른다 → 값 종류가 2개 이상이면서 가장 적은 컬럼을 고른다
    const r0 = await popRows(p, TAG, 200); const fb = cols.filter(x => !/^(row_?no|no)$/i.test(x.binding) && x.width > 20 && r0 && new Set(r0.map(r => r[x.binding])).size >= 2).sort((a, b2) => new Set((r0 || []).map(r => r[a.binding])).size - new Set((r0 || []).map(r => r[b2.binding])).size)[0]?.binding;
    if (fb) await p.evaluate(`(() => { const r = document.querySelector('[data-e2e-pop=${JSON.stringify(TAG)}]'); const el = r && r.querySelector('.wj-flexgrid'); let c = el && el['$WJ-CTRL']; if (el && (!c || !c.columns)) for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.columns) { c = v; break; } } if (c) { const col = c.columns.getColumn(${JSON.stringify(fb)}); c.select(0, col.index); c.focus(); } })()`).catch(() => undefined);
    const dlg = p.locator(`[data-e2e-pop="${TAG}"]`).first(); const f = await filterByF4(p, dlg, TAG);
    const ok = f.icons1 > f.icons0 && f.n1 > 0 && f.n1 < f.n0 && f.n2 === f.n0;
    put('GRID_FILTER', ['EG384', 'EG437'], f.why && f.icons1 === f.icons0 ? 'FAIL' : f.why ? 'ERROR' : ok ? 'PASS' : 'FAIL', 'F4 필터 UI → 값 적용 시 행 감소 · 해제 시 복원', `아이콘 ${f.icons0}→${f.icons1} · 행 ${f.n0}→${f.n1}→${f.n2} · 건수 문구 '${f.count1}' ${f.why ? '· ' + f.why : ''}`, '문서 DM-C8·DM-P64');
    put('GRID_FILTER_COUNT', ['EG384'], f.n1 < 0 ? 'NA' : f.count1 ? 'PASS' : 'FAIL', '필터 후 건수 표시', `'${f.count1}'`, '문서 DM-C8');
  } else put('GRID_FILTER', ['EG384', 'EG437'], 'NA', '팝업 Filter', `행 ${g.rows} · 필터 대조 불가`, '');
  // 단축키 — 공통 그리드(Arrow 이동·Ctrl+End)
  const pt = await cellPoint(p, TAG, 0);
  if (pt && g.rows >= 2) {
    await p.mouse.click(pt.x, pt.y); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150);
    const sel = await p.evaluate(`(() => { const r = document.querySelector('[data-e2e-pop=${JSON.stringify(TAG)}]'); const el = r && r.querySelector('.wj-flexgrid'); let c = el && el['$WJ-CTRL']; if (el && (!c || !c.columns)) for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.columns) { c = v; break; } } return c ? c.selection.row : -1; })()`).catch(() => -1) as number;
    put('GRID_KEYS', ['EG403'], sel === 1 ? 'PASS' : 'FAIL', '↓ 키 → 다음 행 선택(공통 그리드 단축키)', `선택 행 ${sel}`, '문서 DM-C8');
  } else put('GRID_KEYS', ['EG403'], 'NA', '단축키', `행 ${g.rows}`, '');
  // 행 조건·잠금 — 팝업 그리드는 조회 전용이 표준 · AS-IS 잠금 사실이 있으면 근거
  const edits = await p.evaluate(`(() => { const r = document.querySelector('[data-e2e-pop=${JSON.stringify(TAG)}]'); const el = r && r.querySelector('.wj-flexgrid'); let c = el && el['$WJ-CTRL']; if (el && (!c || !c.columns)) for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.columns) { c = v; break; } } if (!c || !c.rows.length) return null; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding) continue; if (x.isReadOnly || c.isReadOnly) continue; let ok = false; try { ok = c.startEditing(true, 0, i); if (ok) c.finishEditing(true); } catch { ok = false; } if (ok) o.push(x.binding); } return { editable: o, cls: (c.cells.getCellElement(0, 0) || {}).className || '' }; })()`).catch(() => null) as { editable: string[]; cls: string } | null;
  if (!edits) put('GRID_LOCK', ['EG119'], 'NA', '팝업 행 잠금', '행 0 또는 컨트롤 못 읽음', '');
  else if ((k.lock || []).length) put('GRID_LOCK', ['EG119'], edits.editable.length ? ((k.lock || []).some(l => /LockColumn\(\s*0\s*,.*GetMaxColumnIndex/.test(l.raw) && !l.guard) ? 'FAIL' : '판정필요') : 'PASS', `AS-IS 잠금 호출 있음(${(k.lock || [])[0].ref} ${(k.lock || [])[0].raw.slice(0, 60)})`, `편집 가능 컬럼 [${edits.editable.join(',')}] · 첫 셀 클래스 '${String(edits.cls).slice(0, 60)}'`, (k.lock || [])[0].ref);
  else put('GRID_LOCK', ['EG119'], 'NA', 'AS-IS 잠금 호출 facts', `AS-IS 잠금 호출 없음 · 편집 가능 [${edits.editable.join(',')}]`, '');
}

// 2026-12-03 개선안 20261203190021_SELF: 리사이즈 핸들을 못 찾으면 핸들 자리의 겹친 요소를 읽음.
// 맨 위가 Wijmo 평가판 안내면 숨기고 다시 조절함. 그 밖의 요소가 핸들을 덮으면 err 에 요소 정보를 남김(호출부가 ERROR 기록).
type ResizeOut = { r: { x: number; y: number; w: number; h: number } | null; err: string; note: string };
async function resizeChecked(p: Nscm['page'], dlg: Locator, dx: number, dy: number): Promise<ResizeOut> {
  const r0 = await resizePopup(p, dlg, dx, dy);
  if (r0) return { r: r0, err: '', note: '' };
  const box = await dlg.boundingBox().catch(() => null);
  if (!box) return { r: null, err: '', note: '' };
  const pt = { x: box.x + box.width - 4, y: box.y + box.height - 4 };
  const hit = await p.evaluate((q) => {
    const cls = (e: Element) => String(e.getAttribute('class') || '');
    const desc = (e: Element | null) => e ? `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${cls(e).trim() ? '.' + cls(e).trim().split(/\s+/).slice(0, 3).join('.') : ''}` : '';
    const els = document.elementsFromPoint(q.x, q.y);
    const hi = els.findIndex(e => /resize/i.test(cls(e)));
    if (hi <= 0) return { handle: hi, top: els[0] ? desc(els[0]) : '', parent: els[0] ? desc(els[0].parentElement) : '', wj: false };
    const top = els[0] as HTMLElement;
    const stop = (e: HTMLElement) => e === document.body || e.getAttribute('role') === 'dialog' || /MuiDialog|MuiPaper|wj-flexgrid|wj-control/.test(cls(e));
    let wjEl: HTMLElement | null = null;
    let cur: HTMLElement | null = top;
    for (let k = 0; cur && k < 4 && !stop(cur); k++, cur = cur.parentElement) {
      const a = cur.querySelector('a') as HTMLAnchorElement | null;
      const t = `${(cur.innerText || '').slice(0, 300)} ${cur.getAttribute('href') || ''} ${a ? a.href : ''}`;
      if ((cur.innerText || '').length < 300 && /wijmo|grapecity|mescius/i.test(t)) wjEl = cur;
    }
    if (wjEl) { wjEl.setAttribute('data-e2e-wjeval-hidden', '1'); wjEl.style.setProperty('display', 'none', 'important'); }
    return { handle: hi, top: desc(top), parent: desc(top.parentElement), wj: !!wjEl };
  }, pt).catch(() => null);
  if (!hit || hit.handle < 0) return { r: null, err: '', note: '' };
  const who = `맨 위 ${hit.top} · 부모 ${hit.parent} · 핸들 ${hit.handle + 1}번째 아래`;
  if (hit.handle === 0) return { r: null, err: `[측정 실패] 핸들은 맨 위인데 조절 뒤 팝업 위치를 못 읽음 · ${who}`, note: '' };
  if (!hit.wj) return { r: null, err: `[측정 실패] 핸들이 다른 요소 아래에 있음 · ${who}`, note: '' };
  const r1 = await resizePopup(p, dlg, dx, dy);
  const note = 'Wijmo 평가판 안내(시험 환경 표시)가 핸들을 덮어 숨기고 잼';
  if (r1) return { r: r1, err: '', note };
  return { r: null, err: `[측정 실패] ${note}. 숨긴 뒤에도 조절 실패 · ${who}`, note };
}

// ─── 레이아웃: 뷰포트·드래그·리사이즈·스크롤·상단선 ───
async function checkLayout(nscm: Nscm, dlg: Locator, put: ReturnType<typeof makePut>, m: PopMeasure) {
  const p = nscm.page; const inV = (r: { x: number; y: number; w: number; h: number }) => r.x >= -1 && r.y >= -1 && r.x + r.w <= m.vw + 1 && r.y + r.h <= m.vh + 1;
  const closeVis = m.closeIcon ? inV(m.closeIcon) : false; const allBtn = m.buttons.filter(b => !inV(b.rect)).map(b => b.text);
  put('LAYOUT_VIEW', ['EG322', 'EG337'], inV(m.rect) && closeVis && !allBtn.length ? 'PASS' : 'FAIL', '팝업·닫기·버튼 모두 뷰포트 안', `rect ${JSON.stringify(m.rect)} · 뷰포트 ${m.vw}x${m.vh} · 닫기 아이콘 ${closeVis} · 밖 버튼 [${allBtn.join(', ')}]`, '문서 GAPPI-24');
  const sc = m.scroll.bodyV.filter(x => !/wj-|MuiAutocomplete/i.test(x.sel));
  put('LAYOUT_SCROLL', ['EG322', 'EG337'], !m.scroll.paperV && !m.scroll.paperH && !sc.length ? 'PASS' : 'FAIL', '스크롤바 없이 버튼까지 한 화면(그리드 내부 제외)', `paperV=${m.scroll.paperV} paperH=${m.scroll.paperH} · 내용 초과 ${m.scroll.dH}px · 본문 스크롤 ${JSON.stringify(sc).slice(0, 200)}`, '문서 DM-175');
  // 머리 아래 불필요 선 — 머리 자신의 경계를 빼고 머리~첫 내용 사이 가로줄
  const extra = m.lines.filter(l => !l.box);
  put('TOPLINE', ['EG336'], extra.length ? 'FAIL' : 'PASS', '머리 아래~첫 내용 사이 가로줄 없음', `머리 높이 ${m.headH} · 가로줄 ${JSON.stringify(m.lines).slice(0, 300)}`, '문서 GAPPI-30·GAPPI-34');
  const inside = m.sectionTitles.filter(s => s.insideBorder);
  put('SECTION_TITLE', ['EG336'], m.sectionTitles.length === 0 ? 'NA' : inside.length ? 'FAIL' : 'PASS', '섹션 타이틀 = 테두리 밖', `타이틀 ${JSON.stringify(m.sectionTitles).slice(0, 240)}`, '문서 DM-202');
  const dr = await dragPopup(p, dlg, 4000, 4000);
  put('DRAG', ['EG322', 'EG337'], !dr ? 'ERROR' : inV(dr) ? 'PASS' : 'FAIL', '화면 밖으로 드래그 시도 → 뷰포트 안 유지', `드래그 후 rect ${JSON.stringify(dr)} · 뷰포트 ${m.vw}x${m.vh}`, '문서 GAPPI-24');
  const dr2 = await dragPopup(p, dlg, -4000, -4000);
  put('DRAG_BACK', ['EG322'], !dr2 ? 'ERROR' : inV(dr2) ? 'PASS' : 'FAIL', '반대 방향 드래그 → 뷰포트 안', `rect ${JSON.stringify(dr2)}`, '문서 GAPPI-24');
  const b0 = await dlg.boundingBox().catch(() => null);
  const wo = await resizeChecked(p, dlg, 150, 0); const wr = wo.r; const wn = wo.note ? ` · ${wo.note}` : '';
  if (wo.err) put('RESIZE_W', ['EG322', 'EG337'], 'ERROR', '가로만 조절 → 세로 불변', wo.err, '');
  else if (!wr || !b0) put('RESIZE_W', ['EG322', 'EG337'], 'NA', '가로만 조절 → 세로 불변', '리사이즈 핸들 없음(draggable 아님)', '');
  else put('RESIZE_W', ['EG322', 'EG337'], Math.abs(wr.h - b0.height) <= 2 ? 'PASS' : 'FAIL', `가로만 조절 → 세로 불변(${Math.round(b0.height)})`, `조절 후 ${JSON.stringify(wr)}${wn}`, '문서 GAPPI-24');
  const ho = await resizeChecked(p, dlg, 4000, 4000); const hr = ho.r; const hn = ho.note ? ` · ${ho.note}` : '';
  if (ho.err) put('RESIZE_MAX', ['EG322', 'EG337'], 'ERROR', '최대 조절 → 뷰포트 제한', ho.err, '');
  else if (!hr) put('RESIZE_MAX', ['EG322', 'EG337'], 'NA', '최대 조절 → 뷰포트 제한', '리사이즈 핸들 없음', '');
  else {
    const m2 = await measure(p, TAG); const cv = m2?.closeIcon ? inV(m2.closeIcon) : false;
    put('RESIZE_MAX', ['EG322', 'EG337'], inV(hr) && cv ? 'PASS' : 'FAIL', '크게 조절 → 뷰포트 안 · 닫기 보임', `rect ${JSON.stringify(hr)} · 닫기 ${cv}${hn}`, '문서 GAPPI-24');
  }
  const so = await resizeChecked(p, dlg, -4000, -4000); const sr = so.r; const sn = so.note ? ` · ${so.note}` : '';
  if (so.err) put('RESIZE_MIN', ['EG337'], 'ERROR', '축소 → 조건·버튼 간섭 없음', so.err, '');
  else if (!sr && hr) put('RESIZE_MIN', ['EG337'], 'ERROR', '축소 → 조건·버튼 간섭 없음', `[측정 실패] 같은 핸들로 크게 조절은 됐는데 축소 때 핸들을 못 찾음 · 크게 조절 뒤 rect ${JSON.stringify(hr)}`, '');
  else if (!sr) put('RESIZE_MIN', ['EG337'], 'NA', '축소 → 조건·버튼 간섭 없음', '리사이즈 핸들 없음', '');
  else {
    const m3 = await measure(p, TAG);
    const over: string[] = [];
    if (m3) for (const c of m3.conds) for (const b of m3.buttons) { if (c.rect.x < b.rect.x + b.rect.w && b.rect.x < c.rect.x + c.rect.w && c.rect.y < b.rect.y + b.rect.h && b.rect.y < c.rect.y + c.rect.h && !(b.rect.x >= c.rect.x && b.rect.x + b.rect.w <= c.rect.x + c.rect.w)) over.push(`${c.label}×${b.text}`); }
    put('RESIZE_MIN', ['EG337'], over.length ? 'FAIL' : 'PASS', '축소 → 조건·버튼 겹침 없음', `rect ${JSON.stringify(sr)} · 겹침 [${over.join(', ')}]${sn}`, '문서 DM-166');
  }
}

// ─── 선택: OK·더블클릭 동일 · 단일/다중 · 칸 표시·조회키 ───
async function readTarget(nscm: Nscm, c: Call, o: Opened): Promise<string> {
  const p = nscm.page;
  if (c.trigger.kind === 'COND' && o.condIdx != null) return (await mainPopRoot(p, o.condIdx).locator('input:not([type="hidden"]), textarea').first().inputValue().catch(() => '')) || '';
  if (c.trigger.kind === 'CELL' && o.row != null && c.trigger.column) return (await probe.value(p, o.row, c.trigger.column)) ?? '';
  return '';
}

async function runCall(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const k = facts.classes[c.cls] || { cls: c.cls, in_pack: false }; const p = nscm.page;
  const pr = await prepare(nscm, c);
  if (!pr.ok) { put('OPEN', ['EG441'], 'ERROR', '팝업 열림', pr.why, ''); return; }
  const mainDiv = await mainDivision(nscm); mainDivText = await readMainDivText(nscm); const mainPer = await mainPeriod(nscm);
  for (const d of DIVCOL.splice(0)) put('DIV_COL', ['EG101'], d.rows <= 0 ? 'ERROR' : d.has ? 'PASS' : 'FAIL', `메타 DIVISION_ID 허용 Division 전환 → 컬럼 ${d.col} 표시`, `${d.via} · 조회 ${d.rows}행 · 컬럼 존재 ${d.has}`, '문서 GAP-104 · SCM_MST_SHEET_COLUMNS.DIVISION_ID');
  const m0 = net.mark();
  const o = await openPopup(nscm, c, state);
  if (!o.dlg) {
    const actual = `${o.how}: ${o.why || '클릭 후 대화상자 없음'}`;
    // 칸·버튼을 찾았는데 안 열리면 FAIL · 칸 자체를 못 찾으면 측정 불가(ERROR)
    put('OPEN', ['EG441', 'EG093'], o.why ? 'ERROR' : 'FAIL', `AS-IS ${c.method} 팝업(${c.cls}) 열림`, actual, c.asis_ref);
    return;
  }
  // 자동 조회 응답 대기(시간 상한) → 행이 없으면 Search — 측정은 행이 찬 뒤(건수·폭·조건 렌더)
  const au = await settle(p, net, m0, 30_000);
  let n = await waitPopRows(p, TAG, 4_000);
  let sNote = `자동 조회 ${au.recs.length}건${au.timedOut ? '(시간 초과)' : ''}`;
  const bad = au.recs.filter(r => r.status >= 400);
  if (n <= 0) { const s = await popSearch(p, o.dlg, net, 60_000); n = await waitPopRows(p, TAG, 5_000); sNote += ` · Search ${s.clicked ? s.recs.length + '건' : '버튼 없음'}${s.timedOut ? '(시간 초과)' : ''}`; bad.push(...s.recs.filter(r => r.status >= 400)); if (s.timedOut) put('LOAD', [], 'ERROR', '팝업 Search 응답', `60초 안에 응답 없음 — 부하 가능(측정 불가)`, ''); }
  // 2026-11-20 T510(SCP0028 H6 EG-6cc339e1 · M3 EG-273588ca '자동 조회 6건 · Search 0건 · 행 0 · 알림 From Site value is required'): 0행 + 필수 알림이면
  //   알림을 닫고 popk3run.fillPopRows(다시 Search → 알림이 가리킨 팝업 콤보 후보를 차례로 골라 Search, 최대 6개)로 행을 만든 뒤 잰다. AS-IS 도 'I' 진입 자동 조회 없음 · From Site 필수(사용자 입력 전제)
  let filled = false;  // D4: 필수 칸을 채워 나온 목록은 TEXT 시험이 쓰지 않음
  if (n <= 0) { const al0 = await takePopAlert(p, TAG); if (al0) { filled = true; const m1 = net.mark(); const f = await withLimit(fillPopRows(p, o.dlg, TAG, net, nscm.curUser), 240_000, { rows: 0, fill: '필수 칸 채우기 시간 초과(240초)' }); n = f.rows > 0 ? f.rows : await waitPopRows(p, TAG, 3_000); bad.push(...net.since(m1).filter(r => r.status >= 400)); sNote += ` · 필수 알림 '${al0.slice(0, 60)}' → ${f.fill || '채움 없음'}`; } }
  await applyPopDomMutations(p, TAG);
  const al = await dlg_alert(nscm);
  const noPerm = /no permission|권한이 없|권한없/i.test(al) || au.recs.some(r => /no permission/i.test(JSON.stringify(r.rows || '')));
  const m = await measure(p, TAG);
  if (!m) { put('MEASURE', ['EG441'], 'ERROR', '팝업 측정', 'DOM 측정 실패', ''); return; }
  if (process.env.EG_DUMP) fs.writeFileSync(path.join(OUTDIR, `dom_${i}.html`), await o.dlg.evaluate(e => (e as HTMLElement).outerHTML).catch(() => ''), 'utf8');
  checkStatic(put, m, c, k);
  checkConds(put, m, c, k, mainDiv);
  checkPeriod(put, m, c, mainPer);
  const rows = n > 0 ? await popRows(p, TAG) : [];
  const display = c.trigger.kind === 'COND' && o.label && n > 0 && !filled ? await popDisplay(p, TAG, 200).catch(() => null) : null;  // D4
  rowsets.push({ run: POP_RUN, at: new Date().toISOString(), label: o.label, display, call: i, cls: c.cls, trig: `${c.trigger.kind}:${c.trigger.column || c.trigger.control}`, account: ACCOUNT, rows: n, body: au.recs.filter(r => r.rows && r.rows.length === n).map(r => r.body).pop() || au.recs.map(r => r.body).pop() || '', url: au.recs.filter(r => r.rows && r.rows.length === n).map(r => r.url).pop() || '', title: m.title, buttons: m.buttons.map(b => b.text).filter(t => !/^(Open|calendar)$/i.test(t)), columns: rows && rows[0] ? Object.keys(rows[0]).slice(0, 60) : [], sample: (rows || []).slice(0, 3000).map(r => JSON.stringify(Object.fromEntries(Object.entries(r).slice(0, 12)))) });
  const dataRes: Row['result'] = bad.length || noPerm ? 'FAIL' : !m.grids.length ? 'NA' : n > 0 ? 'PASS' : '판정필요';
  put('DATA', ['EG441', 'EG440', 'EG370'], dataRes, '팝업 조회 오류 없음 · 데이터 있음(No Permission 0)', `${sNote} · 행 ${n} · 오류 ${bad.map(r => `${r.url} ${r.status}`).join(',') || '없음'} · 알림 '${al.slice(0, 100)}'`, bad.length || noPerm ? `${c.asis_ref} · 문서 SSP45-5·DM-156` : '');
  checkOrder(put, rows, k);
  // 동적 기간 컬럼 — AS-IS 루프 생성 사실
  if ((k.dyn_cols || []).length) {
    const dyn = (m.grids[0]?.cols || []).filter(x => /(^|_)(\d{6}|\d{8})$/.test(x.binding) || /^\d{4}[.\-/]?\d{2}$/.test(x.header));
    const pc = m.conds.find(x => x.kind === 'period');
    const months = pc && pc.values.length >= 2 ? (() => { const a = pc.values[0].replace(/\D/g, ''), b = pc.values[1].replace(/\D/g, ''); return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(4, 6) - +a.slice(4, 6)) + 1; })() : -1;
    const bad6 = dyn.filter(x => { const d = x.binding.replace(/\D/g, ''); const mm = +d.slice(4, 6); return d.length >= 6 && (mm < 1 || mm > 12); }).map(x => x.binding);
    put('DYN_COLS', ['EG280', 'EG044'], months < 0 ? '판정필요' : dyn.length === months && !bad6.length ? 'PASS' : 'FAIL', `AS-IS 기간 루프 컬럼(${(k.dyn_cols || [])[0].ref}) → 동적 컬럼 수 = 기간 월수 ${months} · 이상 YYYYMM 0`, `동적 ${dyn.length}개 [${dyn.slice(0, 6).map(x => x.binding).join(',')}…] · 이상 [${bad6.join(',')}]`, (k.dyn_cols || [])[0].ref);
  } else put('DYN_COLS', ['EG280', 'EG044'], 'NA', '팝업 기간 동적 컬럼', 'AS-IS 팝업에 루프 컬럼 생성 facts 없음', '');
  // EG_GROUPS — 변이 입증 실행에서 대상 묶음만 돌린다(기본 전체)
  const G = (process.env.EG_GROUPS || 'GRID,FILTER,COMBO,LAYOUT').split(',');
  if (G.includes('GRID')) await checkGridOps(nscm, put, m, k);
  if (G.includes('FILTER')) await checkFilter(nscm, net, o.dlg, put, m, k);
  if (G.includes('COMBO')) await checkCombos(nscm, net, o.dlg, put, m);
  if (G.includes('LAYOUT')) await checkLayout(nscm, o.dlg, put, m);
  state.popup = false;
  await closePopup(p, o.dlg).catch(() => false);
  await nscm.clearDialogs().catch(() => undefined);
}

async function dlg_alert(nscm: Nscm): Promise<string> {
  // 팝업 위 알림(짧은 대화상자)만 — 팝업 본문을 알림으로 오인하지 않게 그리드·입력 없는 최상위 대화상자의 글자
  return nscm.page.evaluate(() => { const ds = Array.from(document.querySelectorAll('.MuiDialog-paper, [role="dialog"], [role="alertdialog"]')).filter(e => (e as HTMLElement).getBoundingClientRect().height > 0); const d = ds[ds.length - 1] as HTMLElement | undefined; if (!d || d.querySelector('.wj-flexgrid, input')) return ''; return (d.innerText || '').trim(); }).catch(() => '');
}

// ─── 선택 시험(열기→고르기→칸) — 팝업마다 별도 테스트(앞 테스트의 상태 영향 차단) ───
async function runPick(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const pr = await prepare(nscm, c);
  if (!pr.ok) { put('PICK', ['EG093'], 'ERROR', '선택 시험', pr.why, ''); return; }
  if (!['COND', 'CELL'].includes(c.trigger.kind)) { put('PICK', ['EG093', 'EG273', 'EG295', 'EG341', 'EG446'], 'NA', '값 채움 시험', `트리거 ${c.trigger.kind} — 칸 채움 경로 아님`, ''); return; }
  const open = async () => { const m0 = net.mark(); const o = await openPopup(nscm, c, state); if (o.dlg) { await settle(p, net, m0, 30_000); await applyPopDomMutations(p, TAG); if ((await waitPopRows(p, TAG, 4_000)) <= 0) { await popSearch(p, o.dlg, net, 60_000); await waitPopRows(p, TAG, 5_000); } } return o; };
  let o1 = await open();
  if (!o1.dlg) { put('PICK', ['EG093'], 'ERROR', '선택 시험', `${o1.how}: ${o1.why || '안 열림'}`, ''); return; }
  const n = await popRowCount(p, TAG);
  if (n <= 0) { put('PICK', ['EG093'], '판정필요', '선택 시험', `팝업 ${n}행 — 고를 행 없음`, ''); await closePopup(p, o1.dlg); return; }
  // 선택 없이 OK → 안내(EG439 · 문서 GAP-493) · Close → 칸 값 유지(EG443) — 기본 선택 행이 있으면 '선택 없음' 상태를 못 만든다
  const sel0 = await selectedRows(p, TAG); const okBtn = o1.dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first();
  if (sel0 > 0) put('NOSEL', ['EG439'], 'NA', '선택 없이 OK → 안내', `팝업 열 때 기본 선택 ${sel0}행 — 선택 없음 상태 없음`, '');
  else if (!(await okBtn.isVisible().catch(() => false))) put('NOSEL', ['EG439'], 'NA', '선택 없이 OK → 안내', 'OK 버튼 없음', '');
  else { const t0 = await readTarget(nscm, c, o1); await okBtn.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); const al = await dlg_alert(nscm); const open1 = await o1.dlg.isVisible().catch(() => false); await nscm.clearDialogs().catch(() => undefined); await p.waitForTimeout(300); const t1 = open1 ? t0 : await readTarget(nscm, c, o1); put('NOSEL', ['EG439'], al ? 'PASS' : t1 !== t0 ? 'FAIL' : 'ERROR', '선택 없이 OK → 안내 · 칸 값 불변', `안내 '${al.slice(0, 60)}' · 팝업 ${open1 ? '유지' : '닫힘'} · 칸 '${t0}' → '${t1}'${!al && t1 === t0 ? ' — [확인 대상] 안내 없음' : ''}`, '문서 GAP-493'); if (!open1) { o1 = await open(); if (!o1.dlg) return; } }
  { const t0 = await readTarget(nscm, c, o1); const closed = await closePopup(p, o1.dlg).catch(() => false); await nscm.clearDialogs().catch(() => undefined); await p.waitForTimeout(300); const t1 = await readTarget(nscm, c, o1); put('CLOSE_KEEP', ['EG443'], !closed ? 'ERROR' : t0 === t1 ? 'PASS' : 'FAIL', 'Close → 칸 값 유지', `Close ${closed ? '닫힘' : '안 닫힘'} · 칸 '${t0}' → '${t1}'`, '문서 EG443'); o1 = await open(); if (!o1.dlg) return; }
  const rows1 = (await popRows(p, TAG, 5)) || []; const m1 = await measure(p, TAG);
  // 단일 선택(AS-IS _bMultiSelect=false) — Ctrl 2행 시도
  const hasCheck = !!m1?.grids[0]?.hasCheck;
  if (n >= 2 && c.multi) {
    const wantSingle = c.multi === 'false';
    const pa = await cellPoint(p, TAG, 0), pb = await cellPoint(p, TAG, 1);
    if (pa && pb && !pa.check && !pb.check) {
      await p.mouse.click(pa.x, pa.y); await p.keyboard.down('Control'); await p.mouse.click(pb.x, pb.y); await p.keyboard.up('Control'); await p.waitForTimeout(250);
      const sel = await selectedRows(p, TAG); const mode = m1?.grids[0]?.selectionMode;
      // T569(2026-11-25 SCP0005 M4 EG-50fe3754): AS-IS _bMultiSelect=false 는 그리드 여러 행 선택을 막지 않고 OK 때 활성 행 1건 값만 돌려준다(SCM0002_CitybyCountry.cs:315~322,
      //   true 면 선택 행 값을 ',' 로 이어 붙임 cs:279~305). 선택 표시 행 수만 재서 FAIL 이었다 → 단일 기대인데 2행 이상 선택되면 행 2·3 을 Ctrl 선택해 OK 하고
      //   대상 칸 값이 1건(',' 없음 · 그 행 값)이면 PASS, ',' 로 여러 값이면 FAIL. 행 2·3 을 쓰는 까닭 = 뒤 PICK_OK(행 1 선택)의 전후 값 비교를 흐리지 않기 위해. 3행 미만이면 종전 판정
      if (wantSingle && sel >= 2 && n >= 3 && o1.dlg) {
        await closePopup(p, o1.dlg).catch(() => false); await nscm.clearDialogs().catch(() => undefined); await p.waitForTimeout(300);
        o1 = await open(); if (!o1.dlg) { put('SELECT_MODE', ['EG341', 'EG446', 'EG166'], 'ERROR', `AS-IS _bMultiSelect=${c.multi} → OK 값 1건`, '[측정 실패] 팝업 다시 열기 실패', `${c.asis_ref}`); return; }
        const qb = await cellPoint(p, TAG, 1), qc = await cellPoint(p, TAG, 2); const okB = o1.dlg.getByRole('button', { name: OK_RX }).first();
        let got = ''; let how = '행 2·3 위치 또는 OK 버튼 못 찾음';
        if (qb && qc && !qb.check && !qc.check && await okB.isVisible().catch(() => false)) {
          await p.mouse.click(qb.x, qb.y); await p.keyboard.down('Control'); await p.mouse.click(qc.x, qc.y); await p.keyboard.up('Control'); await p.waitForTimeout(250);
          const sel2 = await selectedRows(p, TAG);
          await okB.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs().catch(() => undefined);
          const still = await o1.dlg.isVisible().catch(() => false);
          if (still) await closePopup(p, o1.dlg).catch(() => false); else got = await readTarget(nscm, c, o1);
          how = `Ctrl+클릭 행 2·3(선택 ${sel2}행) → OK · 팝업 ${still ? '안 닫힘' : '닫힘'}`;
        }
        const vals = (r?: Record<string, string>) => Object.values(r || {}).map(v => String(v ?? '').trim()).filter(Boolean);
        const inRow = vals(rows1[1]).includes(got) || vals(rows1[2]).includes(got);
        put('SELECT_MODE', ['EG341', 'EG446', 'EG166'], !got ? 'ERROR' : got.includes(',') ? 'FAIL' : inRow ? 'PASS' : 'ERROR', `AS-IS _bMultiSelect=${c.multi} → OK 때 1건 값만 칸에`, `선택 표시 Ctrl+클릭 2행 → ${sel}행 · selectionMode=${mode} · ${how} · 칸 '${got}'${got && !got.includes(',') && !inRow ? ' — [측정 실패] 행 2·3 값과 맞지 않음' : ''}`, `${c.asis_ref} · 문서 GAPPI-27`);
        o1 = await open(); if (!o1.dlg) return;
      } else
      put('SELECT_MODE', ['EG341', 'EG446', 'EG166'], wantSingle ? (sel <= 1 ? 'PASS' : 'FAIL') : (sel >= 2 ? 'PASS' : 'FAIL'), `AS-IS _bMultiSelect=${c.multi} → ${wantSingle ? '단일(Ctrl 2행 불가)' : '다중'}`, `Ctrl+클릭 2행 → 선택 ${sel}행 · selectionMode=${mode}`, `${c.asis_ref} · 문서 GAPPI-27`);
    } else put('SELECT_MODE', ['EG341', 'EG446', 'EG166'], wantSingle ? 'FAIL' : 'PASS', `AS-IS _bMultiSelect=${c.multi}`, `행 체크박스 ${pa?.check ? '있음' : '없음'} — 체크 다중 선택 팝업`, `${c.asis_ref} · 문서 GAPPI-27`);
  } else put('SELECT_MODE', ['EG341', 'EG446', 'EG166'], 'NA', '단일/다중 선택 구분', `AS-IS 인자 없음(multi='${c.multi}') 또는 행 ${n}`, '');
  // 팝업 기간 → 메인 Period 반영(AS-IS 호출 뒤 대입 사실 c.back) — 문서 GAP-226
  const backPer = c.back.filter(b => /date|period|from|to\b|drp|dtp|mon/i.test(b.target + ' ' + b.value));
  const popPer = (m1?.conds || []).find(x => x.kind === 'period')?.values || [];
  const mainBefore = await mainPeriod(nscm);
  // OK 경로
  const before = await readTarget(nscm, c, o1);
  // 2026-11-25 T570(SCP0005 M4 EG-36b4c687·EG-ea747acf): 전후 값이 달라졌는지만 봐서, 고른 행의 값이 현재 값과 같으면(국가 'AD' → 'AD') 반영돼도 FAIL 이었다.
  //   ① 현재 칸 값이 없는 행(없으면 메인 행 값과 다른 칸이 있는 행)을 고른다 ② CELL 은 메인 같은 행 전체를 전후로 읽어, 바뀐 칸이 고른 행의 값이면 반영으로 본다(AS-IS 가 여러 칸을 같이 채움, 예 SCP0005 cs:1150~1159)
  //   ③ 칸 값 = 고른 행 값인데 어느 칸도 안 바뀌면 반영 여부를 가릴 수 없다 → ERROR(측정 불가). 화면 독립(컬럼 이름 고정 없음)
  const rowBefore = c.trigger.kind === 'CELL' && o1.row != null ? await probe.rowItem(p, o1.row).catch(() => null) : null;
  const rvals = (r?: Record<string, string> | null) => Object.values(r || {}).map(v => String(v ?? '').trim()).filter(Boolean);
  const curVals = new Set(rvals(rowBefore));
  let pickIdx = before ? rows1.findIndex(r => !rvals(r).includes(before.trim())) : 0;
  if (pickIdx < 0) pickIdx = rows1.findIndex(r => rvals(r).some(v => !curVals.has(v)));
  if (pickIdx < 0) pickIdx = 0;
  await nscm.page.waitForTimeout(100);
  const pk = await pickRows(p, o1.dlg, TAG, [pickIdx], 'ok');
  if (!pk.closed && await o1.dlg.isVisible().catch(() => false)) await closePopup(p, o1.dlg).catch(() => false);
  await nscm.clearDialogs().catch(() => undefined); await p.waitForTimeout(400);
  let afterOk = await readTarget(nscm, c, o1);
  const pickRow = rows1[pickIdx]; const pickVals = rvals(pickRow);
  // 2026-11-25 T645(SCP0005 EG-f36911c9 TO_CITY 'ADCAN'→'ADCAN' · 고른 1행 = ADALV(popup_rowsets call 6)): 칸 값이 그대로면 3초까지 다시 읽는다(셀 편집 종료·코드 조회 같은 비동기 반영)
  let waited = 0;
  while (afterOk === before && !pickVals.includes((afterOk || '').trim()) && waited < 3_000) { await p.waitForTimeout(500); waited += 500; afterOk = await readTarget(nscm, c, o1); }
  // 대응 컬럼 = 칸 값과 같은 값을 가진 고른 행 칸(완전 일치 먼저 · 없을 때만 부분 일치) — 'ADCAN' 이 국가 'AD' 를 품어 COUNTRY 로 잡히던 것 방지
  const exactKeys = pickRow ? Object.entries(pickRow).filter(([, v]) => v && afterOk && afterOk === v).map(([kk]) => kk) : [];
  const keyFromRow = exactKeys.length ? exactKeys : pickRow ? Object.entries(pickRow).filter(([, v]) => v && afterOk && afterOk.includes(v)).map(([kk]) => kk) : [];
  const rowAfter = rowBefore && o1.row != null ? await probe.rowItem(p, o1.row).catch(() => null) : null;
  const refl = rowBefore && rowAfter ? Object.keys(rowAfter).filter(kk => String(rowAfter[kk] ?? '').trim() !== String(rowBefore[kk] ?? '').trim() && pickVals.includes(String(rowAfter[kk] ?? '').trim())) : [];
  const sameAsPick = c.trigger.kind === 'CELL' && !!afterOk && afterOk === before && pickVals.includes(afterOk.trim());
  const okRes: Row['result'] = afterOk && afterOk !== before ? 'PASS' : sameAsPick ? (refl.length ? 'PASS' : 'ERROR') : c.trigger.kind === 'COND' || c.trigger.kind === 'CELL' ? (pk.okText ? (keyFromRow.length ? 'FAIL' : 'ERROR') : '판정필요') : 'NA';
  const okNote = sameAsPick ? (refl.length ? ` · 칸 값 = 고른 행(${pickIdx + 1}행) 값 · 같은 행 반영 칸 [${refl.slice(0, 6).map(kk => `${kk} '${rowBefore?.[kk] ?? ''}'→'${rowAfter?.[kk] ?? ''}'`).join(', ')}]` : ` — [측정 불가] 고른 행(${pickIdx + 1}행) 값이 현재 값과 같고 같은 행에 바뀐 칸 없음(후보 ${rows1.length}행)`) : '';
  // T645: 반영 안 됨(FAIL·ERROR)이면 재현 근거 — 고른 행 값 · 같은 메인 행 바뀐 칸 · 다시 읽은 시간
  const failNote = okRes === 'FAIL' || okRes === 'ERROR' ? ` · 고른 행 값 ${JSON.stringify(Object.fromEntries(Object.entries(pickRow || {}).slice(0, 6)))} · 메인 행 바뀐 칸 [${rowBefore && rowAfter ? Object.keys(rowAfter).filter(kk => String(rowAfter[kk] ?? '') !== String(rowBefore[kk] ?? '')).slice(0, 8).map(kk => `${kk} '${rowBefore[kk] ?? ''}'→'${rowAfter[kk] ?? ''}'`).join(', ') || '없음' : '미측정'}] · 다시 읽음 ${waited}ms` : '';
  put('PICK_OK', ['EG093'], okRes, 'OK → 대상 칸에 선택 값', `대상 '${before}' → '${afterOk}' · 고른 행 ${pickIdx + 1} · OK 버튼 '${pk.okText}' · 닫힘 ${pk.closed} · 대응 컬럼 [${keyFromRow.slice(0, 5).join(',')}]${okNote}${failNote}`, c.asis_ref);
  const mainAfter = await mainPeriod(nscm);
  if (backPer.length && popPer.length >= 2 && mainAfter.length >= 2) {
    const mon = (v: string) => v.replace(/\D/g, '');
    const same = mon(mainAfter[0]) === mon(popPer[0]) && mon(mainAfter[1]) === mon(popPer[1]);
    put('PERIOD_BACK', ['EG447'], same ? 'PASS' : 'FAIL', `OK → 메인 Period = 팝업 기간(AS-IS ${backPer[0].ref} ${backPer[0].target} = ${backPer[0].value})`, `팝업 [${popPer.join(' ~ ')}] · 메인 전 [${mainBefore.join(' ~ ')}] · 후 [${mainAfter.join(' ~ ')}]`, backPer[0].ref);
  } else put('PERIOD_BACK', ['EG447'], 'NA', '팝업 기간 → 메인 Period 반영', `AS-IS 기간 대입 ${backPer.length}건 · 팝업 기간 ${popPer.length} · 메인 기간 ${mainAfter.length}`, '');
  // 표시 형식(설명 미부착) — 칸 값 ↔ 행의 값
  if (c.trigger.kind === 'COND' && afterOk) {
    const paren = /[()（）]/.test(afterOk); const exact = pickRow ? Object.values(pickRow).includes(afterOk) : false;  /* 2026-11-25 T570: 고른 행 기준 */
    put('PICK_FORMAT', ['EG273', 'EG295', 'EG251'], exact ? 'PASS' : paren ? 'FAIL' : '판정필요', '칸 표시 = 선택 행의 키 값만(설명 미부착)', `칸 '${afterOk}' · 행 값 일치 ${exact} · 괄호 ${paren}`, '문서 DM-95·GAP-332');
  }
  // 조회 — 선택값이 메인 조회 요청에 깨끗한 키로
  if (c.trigger.kind === 'COND' && afterOk) {
    const b0 = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
    // 2026-11-06(SCP0016 EG-1b7c9ab9 허위 FAIL): 조회 1회에 call-proc 가 여러 개(spreadTitle 캘린더 + main) — 첫 호출만 보면 선택값이 안 실린 것으로 오판 → 이번 조회의 모든 SEARCH 호출 중 값이 실린 것을 본다
    const calls = nscm.calls.slice(b0).filter(x => /SEARCH/i.test(x.btn)); const n2 = await probe.rowCount(p); const key0 = afterOk.split(',')[0]; const call = calls.find(x => (x.body || '').includes(key0)) || calls[0]; const body = call?.body || '';
    const carried = calls.some(x => (x.body || '').includes(key0)); const paren = /"[^"]*\([^"]*\)[^"]*"/.test(body.replace(/"[^"]*(date|name)[^"]*"\s*:\s*"[^"]*"/ig, ''));
    // 2026-11-18 SCP0111 EG-b4bcb088·7eb717ef: 팝업 첫 행 품목은 메인 데이터에 없을 수 있다(행 0 = 판정필요로 남음) → 대조군: 기본 조회 결과에 있는 같은 칸 값으로 다시 조회
    //   대조군이 행 > 0 이면 칸 연동·조회 정상(선택 품목 데이터 없음) = PASS · 대조군도 0행이면 이 칸 조건이 조회를 깨뜨림 = FAIL · 대조군 값을 못 구하면 판정필요 유지
    let ctl = ''; let ctlRes: '' | 'PASS' | 'FAIL' = '';
    if (call && carried && !paren && n2 <= 0 && o1.condIdx != null) {
      const root = mainPopRoot(p, o1.condIdx); const inp = root.locator('input:not([type="hidden"]), textarea').first();
      const lab = ((await root.locator(':scope > *').first().innerText().catch(() => '')) || '').replace(/[*\r\n]/g, ' ').trim();
      await inp.fill('').catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
      let b = ''; for (const h of [lab, ...lab.split(/\s*\/\s*/)].filter(Boolean)) { b = (await probe.bindingByHeader(p, h)) || ''; if (b) break; }
      const v = b ? (((await probe.columnValues(p, b)) || []).map(x => String(x).trim()).find(x => x && !/^[-\/]+$/.test(x) && !x.includes(',')) || '') : '';
      if (v) {
        await inp.fill(v).catch(() => undefined); const b1 = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
        const nC = await probe.rowCount(p); const sentC = nscm.calls.slice(b1).some(x => /SEARCH/i.test(x.btn) && (x.body || '').includes(v));
        ctlRes = sentC ? (nC > 0 ? 'PASS' : 'FAIL') : ''; ctl = ` · 대조군 '${lab}'='${v}'(기본 조회 ${b} 값) 조회 → 요청 값 포함 ${sentC} · ${nC}행${ctlRes === 'PASS' ? ' — 칸 연동·조회 정상(선택 품목은 이 조건 데이터 없음)' : ctlRes === 'FAIL' ? ' — 결과에 있던 값으로도 0행(조건 처리 오류)' : ''}`;
        await inp.fill('').catch(() => undefined);
      } else ctl = ` · 대조군 값 없음(칸 '${lab}' 결과 컬럼 ${b || '못 찾음'})`;
    }
    put('PICK_SEARCH', ['EG251', 'EG004'], !call ? 'ERROR' : carried && !paren ? (n2 > 0 ? 'PASS' : ctlRes || '판정필요') : 'FAIL', '선택값으로 메인 조회 — 본문 키에 표시용 괄호 없음 · 행 > 0', `요청 값 포함 ${carried} · 괄호 ${paren} · 행 ${n2}${ctl} · 본문 ${body.slice(0, 240)}`, '문서 GAP-439');
    // AS-IS 재조회·정렬 후처리
    if (c.after.length) put('AFTER_SORT', ['EG033'], '판정필요', `AS-IS 팝업 후 ${c.after[0].raw.slice(0, 80)}(${c.after[0].ref})`, `조회 ${n2}행 — 후처리 재현 대조 미구현`, c.after[0].ref);
    else put('AFTER_SORT', ['EG033'], 'NA', 'AS-IS 팝업 후 재조회·재정렬', 'AS-IS 후처리 facts 없음', '');
  }
  // 더블클릭 경로(같은 행) — 칸 비운 뒤 다시
  if (c.trigger.kind === 'COND' && o1.condIdx != null) {
    const inp = mainPopRoot(p, o1.condIdx).locator('input:not([type="hidden"]), textarea').first();
    await inp.fill('').catch(() => undefined);
    const o2 = await open();
    if (!o2.dlg) { put('PICK_DBL', ['EG093'], 'ERROR', '더블클릭 경로', '재오픈 실패', ''); return; }
    const hc2 = hasCheck;
    if (hc2) { put('PICK_DBL', ['EG093'], 'NA', '더블클릭 = OK 동일', '행 체크박스 다중 선택 팝업 — 더블클릭 확정 경로 아님', ''); await closePopup(p, o2.dlg); }
    else {
      const pd = await pickRows(p, o2.dlg, TAG, [pickIdx], 'dbl');  /* 2026-11-25 T570: OK 경로와 같은 행 */
      if (!pd.closed && await o2.dlg.isVisible().catch(() => false)) { put('PICK_DBL', ['EG093'], '판정필요', '더블클릭 → OK 와 같은 결과', `더블클릭 후 닫히지 않음 — AS-IS 더블클릭 확정 여부 ${(k_close(c).length ? k_close(c)[0].ref : 'facts 없음')}`, ''); await closePopup(p, o2.dlg); }
      // 2026-11-07 T133(SCP0131 PICK_DBL 허위 FAIL): OK 경로가 ERROR(대상 '' — PICK_OK 측정 실패)면 비교 기준이 없다 → FAIL 이 아니라 ERROR
      else { await p.waitForTimeout(300); const afterDbl = await readTarget(nscm, c, o2); put('PICK_DBL', ['EG093'], !afterOk ? 'ERROR' : afterDbl === afterOk ? 'PASS' : 'FAIL', !afterOk ? '[측정 실패] OK 경로 결과 없음(PICK_OK 측정 실패) — 더블클릭 결과 대조 불가' : `더블클릭 결과 = OK 결과('${afterOk}')`, `더블클릭 '${afterDbl}'`, '문서 GAP-19'); }
    }
  }
  state.popup = false;
}
const k_close = (c: Call) => (facts.classes[c.cls]?.close_after || []).filter(x => /DoubleClick/i.test(x.method));

// ─── 트리거 영역 네 모서리(조건 팝업 버튼 · 문서 SCPSSP-4) ───
async function runCorners(nscm: Nscm, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const pr = await prepare(nscm, c);
  if (!pr.ok) { put('CORNERS', ['EG286', 'EG340'], 'ERROR', '버튼 전 영역', pr.why, ''); return; }
  if (c.trigger.kind !== 'COND' && c.trigger.kind !== 'BTN') { put('CORNERS', ['EG286', 'EG340'], 'NA', '조회조건 팝업 버튼 전 영역', `트리거 ${c.trigger.kind}`, ''); return; }
  const pc = await mainPopupConds(nscm); const want = condLabels(c).map(nrm); const hit = pc.find(x => want.includes(nrm(x.label))) || pc.find(x => want.some(w => w.length >= 4 && (nrm(x.label).includes(w) || w.includes(nrm(x.label)))));
  // 2026-11-25 T644(SCP0005 V-fe802ac0 'From City 검색 버튼 · 버튼 끝(테두리) 클릭'): AS-IS 버튼(btnFromSrch) 팝업은 트리거가 BTN 이라 전 영역 실측을 건너뛰었다.
  //   BTN 은 openPopup 과 같은 순서로 TO-BE 대응을 찾는다 — 조회조건 칸 아이콘(AS-IS 버튼 → TO-BE 칸) → 같은 이름 버튼. 둘 다 없으면 NA(팝업 열림 자체는 MAIN 이 판정)
  let t: import('@playwright/test').Locator | null = null; let tobe = '';
  if (hit) { t = await mainPopTrigger(p, hit.idx); tobe = `칸 '${hit.label}'`; }
  else if (c.trigger.kind === 'BTN') {
    const bl = await btnLocator(nscm, c);  // openPopup 과 같은 대응(완전 일치 · 툴팁 앞 낱말 · 팝업 클래스 이름 단어)
    if (bl) { t = bl.b; tobe = `버튼 '${((await bl.b.innerText().catch(() => '')) || '').trim().replace(/\s*\(F\d+\)$/i, '') || bl.how}'`; }
    else { put('CORNERS', ['EG286', 'EG340'], 'NA', '버튼 전 영역', `AS-IS 버튼 ${c.trigger.control} 의 TO-BE 조회조건 칸·대응 버튼 없음(후보 [${btnNames(c).join('/')}]) — 팝업 열림은 MAIN 판정`, ''); return; }
  }
  if (!t) { put('CORNERS', ['EG286', 'EG340'], 'ERROR', '버튼 전 영역', '칸 못 찾음', ''); return; }
  const bb = await t.boundingBox().catch(() => null);
  if (!bb) { put('CORNERS', ['EG286', 'EG340'], 'ERROR', '버튼 전 영역', '버튼 위치 불명', ''); return; }
  const pts = [['좌상', bb.x + 1, bb.y + 1], ['우상', bb.x + bb.width - 1, bb.y + 1], ['좌하', bb.x + 1, bb.y + bb.height - 1], ['우하', bb.x + bb.width - 1, bb.y + bb.height - 1], ['중앙', bb.x + bb.width / 2, bb.y + bb.height / 2]] as const;
  const res: string[] = []; let miss = 0;
  for (const [nm, x, y] of pts) {
    const before = await dialogCount(p);
    await p.mouse.click(x, y);
    const d = await waitPopup(p, TAG, before, 5_000);
    res.push(`${nm}:${d ? '열림' : '안 열림'}`); if (!d) miss++;
    if (d) { await closePopup(p, d).catch(() => false); await p.waitForTimeout(300); }
  }
  put('CORNERS', ['EG286', 'EG340'], miss ? 'FAIL' : 'PASS', '버튼 테두리 포함 전 영역 클릭 → 팝업 열림', `TO-BE ${tobe} · ${res.join(' · ')} · 버튼 ${Math.round(bb.width)}x${Math.round(bb.height)}`, '문서 SCPSSP-4');
}

// ─── 메인 텍스트 → 팝업 조건 전달 ───
async function runTextPass(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const ob = c.trigger.kind === 'COND' ? popObs(i, c) : null;
  if (ob) {  // D4: 두 판정(입력 칸, 값 전달)이 다 PASS 일 때만 채택
    const held: Parameters<typeof put>[] = [];
    await textPass(nscm, net, state, c, (...a) => { held.push(a); }, ob).catch(() => { held.length = 0; });
    if (held.length === 2 && held.every(a => a[2] === 'PASS')) { for (const a of held) put(...a); return; }
    test.setTimeout(test.info().timeout + 240_000); state.popup = false;
    await nscm.clearDialogs().catch(() => undefined);
    console.log(`[${TAG}] TEXT #${i}: MAIN 팝업 관측으로 PASS 아님 → 팝업을 열어 다시 잼`);
  }
  await textPass(nscm, net, state, c, put, null);
}
async function textPass(nscm: Nscm, net: PopNet, state: { popup: boolean }, c: Call, put: ReturnType<typeof makePut>, ob: { label: string; display: PopDisp } | null) {
  const p = nscm.page; const pr = await prepare(nscm, c);
  if (!pr.ok) { put('TEXT_PASS', ['EG288', 'EG137'], 'ERROR', '메인 텍스트 전달', pr.why, ''); return; }
  if (c.trigger.kind !== 'COND') { put('TEXT_PASS', ['EG288'], 'NA', '메인 텍스트 → 팝업 조건', `트리거 ${c.trigger.kind}`, ''); return; }
  let o: { condIdx?: number; label?: string }; let d: PopDisp | null;
  if (ob) {
    const hits = (await mainPopupConds(nscm)).filter(x => x.label === ob.label); if (hits.length !== 1) return;
    o = { condIdx: hits[0].idx, label: ob.label }; d = ob.display;
  } else {
    const m0 = net.mark(); const op = await openPopup(nscm, c, state); o = op;
    if (!op.dlg || op.condIdx == null) { put('TEXT_PASS', ['EG288', 'EG137'], 'ERROR', '메인 텍스트 전달', `${op.how}: ${op.why || '안 열림'}`, ''); return; }
    await settle(p, net, m0, 30_000); if ((await waitPopRows(p, TAG, 4_000)) <= 0) { await popSearch(p, op.dlg, net, 60_000); await waitPopRows(p, TAG, 5_000); }
    d = await popDisplay(p, TAG, 200); await closePopup(p, op.dlg).catch(() => false); await nscm.clearDialogs().catch(() => undefined);
  }
  if (o.condIdx == null) return;
  const inp = mainPopRoot(p, o.condIdx).locator('input:not([type="hidden"]), textarea').first();
  const editable = await inp.isEditable().catch(() => false);
  put('TEXT_INPUT', ['EG137'], editable ? 'PASS' : 'FAIL', '텍스트 입력 + 아이콘 팝업 공통 입력 칸', `입력 가능 ${editable} · 칸 '${o.label}'`, '문서 GAPPI-1·GAPPI-16');
  if (!d || !d.rows.length) { put('TEXT_PASS', ['EG288'], '판정필요', '메인 텍스트 전달', '팝업 행 없음 — 입력값 후보 없음', ''); return; }
  const lab = nrm(o.label || ''); let ci = d.headers.findIndex(h => nrm(h) === lab); if (ci < 0) ci = d.headers.findIndex(h => lab && (nrm(h).includes(lab) || lab.includes(nrm(h)))); if (ci < 0) ci = 0;
  const v = d.rows.map(r => r[ci]).find(x => x && x.length >= 2) || '';
  if (!v) { put('TEXT_PASS', ['EG288'], '판정필요', '메인 텍스트 전달', `컬럼 '${d.headers[ci]}' 값 없음`, ''); return; }
  await inp.fill(v).catch(() => undefined);
  const m1 = net.mark(); const t = await mainPopTrigger(p, o.condIdx); const before = await dialogCount(p);
  state.popup = true; await t.click({ timeout: 5_000, force: true }).catch(() => undefined);
  const d2 = await waitPopup(p, TAG, before);
  if (!d2) { put('TEXT_PASS', ['EG288'], 'ERROR', '메인 텍스트 전달', '재오픈 실패', ''); return; }
  await settle(p, net, m1, 30_000); await p.waitForTimeout(300);
  const m2 = await measure(p, TAG); const inPop = (m2?.conds || []).filter(x => x.values.some(y => y.includes(v))).map(x => x.label);
  const recs = net.since(m1); const carried = recs.some(r => r.body.includes(v)); const n = await popRowCount(p, TAG);
  const d3 = n > 0 ? await popDisplay(p, TAG, 200) : null; const allHas = d3 ? d3.rows.every(r => r.some(x => x.includes(v))) : false;
  const asisPass = c.args.some(a => a.kind === 'CONTROL' && new RegExp((c.trigger.input || '').replace(/^txt/i, ''), 'i').test(a.arg + a.param));
  const ok = (inPop.length || carried) && (n === 0 || allHas || carried);
  put('TEXT_PASS', ['EG288'], ok ? 'PASS' : asisPass ? 'FAIL' : '판정필요', `메인 입력 '${v}' → 팝업 조건·요청 전달 · 그 기준 조회`, `${ob ? '입력값 = 같은 실행 MAIN 팝업 관측(popup_rowsets.json) · ' : ''}팝업 조건 표시 [${inPop.join(',')}] · 요청 포함 ${carried} · 행 ${n} · 전행 포함 ${allHas} · 본문 ${recs.map(r => r.body).join(' ').slice(0, 200)} · AS-IS 인자 [${c.args.map(a => `${a.param}=${a.kind}`).join(',')}]`, asisPass ? c.asis_ref : '문서 DM-C5·SSP45REQ-6');
  state.popup = false; await closePopup(p, d2).catch(() => false);
}

// ─── 팝업 Close = 미저장 폐기·재오픈 재조회 · Save 후 상태(가짜 응답) ───
async function runSaveState(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const k = facts.classes[c.cls] || { cls: c.cls, in_pack: false }; const pr = await prepare(nscm, c);
  const saves = (k.sps || []).filter(s => s.save);
  if (!pr.ok) { put('POP_SAVE', ['EG197', 'EG304', 'EG445', 'EG178', 'EG434'], 'ERROR', '팝업 저장', pr.why, ''); return; }
  const m0 = net.mark(); const o = await openPopup(nscm, c, state);
  if (!o.dlg) { put('POP_SAVE', ['EG197', 'EG304', 'EG445', 'EG178', 'EG434'], saves.length ? 'ERROR' : 'NA', '팝업 저장', `${o.how}: ${o.why || '안 열림'} · AS-IS 저장 SP ${saves.length}`, ''); return; }
  await settle(p, net, m0, 30_000);
  const saveBtn = o.dlg.getByRole('button', { name: /^(Save|저장)(\(F\d+\))?$/i }).first();
  const hasSave = await saveBtn.isVisible().catch(() => false);
  if (!hasSave) { put('POP_SAVE', ['EG197', 'EG304', 'EG445', 'EG178', 'EG434'], saves.length ? '판정필요' : 'NA', 'Save 버튼 팝업', `Save 버튼 없음 · AS-IS 저장 SP [${saves.map(s => s.sp).join(',')}]`, saves[0]?.ref || ''); await closePopup(p, o.dlg).catch(() => false); return; }
  if ((await waitPopRows(p, TAG, 4_000)) <= 0) { await popSearch(p, o.dlg, net, 60_000); await waitPopRows(p, TAG, 5_000); }
  const n = await popRowCount(p, TAG);
  if (n <= 0) { put('POP_SAVE', ['EG197', 'EG304', 'EG445', 'EG178', 'EG434'], '판정필요', '팝업 편집', '행 0 — 편집 대상 없음', ''); await closePopup(p, o.dlg).catch(() => false); return; }
  // 편집 가능한 첫 숫자·문자 셀에 값 입력(저장 안 함 — 가짜 응답)
  const edit = await p.evaluate(`(async () => { const r = document.querySelector('[data-e2e-pop=${JSON.stringify(TAG)}]'); const el = r && r.querySelector('.wj-flexgrid'); let c = el && el['$WJ-CTRL']; if (el && (!c || !c.columns)) for (const q of Object.getOwnPropertyNames(el)) { const v = el[q]; if (v && typeof v === 'object' && v.columns) { c = v; break; } } if (!c) return null;
    for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding || x.isReadOnly || x.dataMap) continue; let ok = false; try { ok = c.startEditing(true, 0, i); } catch { ok = false; } if (!ok) continue; const ed = c.activeEditor; if (!ed) { c.finishEditing(true); continue; } const old = String(c.rows[0].dataItem[x.binding] ?? ''); const nv = (x.dataType === 2 || /^-?\\d+(\\.\\d+)?$/.test(old)) ? String((Number(old) || 0) + 1) : old + 'X'; ed.value = nv; c.finishEditing(false); return { binding: x.binding, old, nv, now: String(c.rows[0].dataItem[x.binding] ?? '') }; } return { binding: '', old: '', nv: '', now: '' }; })()`).catch(() => null) as { binding: string; old: string; nv: string; now: string } | null;
  if (!edit || !edit.binding) { put('POP_SAVE', ['EG197', 'EG178', 'EG434'], '판정필요', '팝업 셀 편집', `편집 가능한 셀 없음 — 기능 ${saves.map(s => s.sp).join(',') || '미상'}`, ''); await closePopup(p, o.dlg).catch(() => false); return; }
  // Save → 요청·상태(가짜 응답)
  const ms = net.mark(); await saveBtn.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800);
  const yes = p.getByRole('button', { name: /^(확인|OK|Yes|예|Confirm)$/i }).last(); if (await yes.isVisible().catch(() => false)) await yes.click({ timeout: 2_000 }).catch(() => undefined);
  await settle(p, net, ms, 15_000);
  const sv = net.since(ms).filter(r => /SAVE|INS|UPD|DEL/i.test(r.btn) || /SAVE|INS|UPD|DEL/i.test(r.url));
  const al = await nscm.alertText().catch(() => '');
  const closedAfter = !(await o.dlg.isVisible().catch(() => false));
  put('SAVE_REQ', ['EG178', 'EG434'], sv.length ? (sv[0].body.includes(edit.nv) ? 'PASS' : 'FAIL') : '판정필요', `편집 ${edit.binding} '${edit.old}'→'${edit.nv}' Save → 저장 요청에 값(실제 DB 반영은 메인 세션 실저장)`, `요청 ${sv.length}건 ${sv.map(r => r.url).join(',').slice(0, 120)} · 본문 ${sv.map(r => r.body).join(' ').slice(0, 200)} · 알림 '${al.slice(0, 80)}'`, saves[0]?.ref || '문서 DM-55·GAP-329');
  const asisClose = (k.close_after || []).filter(x => /Save/i.test(x.method));
  put('SAVE_CLOSE', ['EG445'], asisClose.length ? (closedAfter ? 'PASS' : 'FAIL') : closedAfter ? '판정필요' : 'NA', `AS-IS 저장 메서드 뒤 this.Close(${asisClose[0]?.ref || '없음'}) → 팝업 닫힘`, `저장 후 닫힘 ${closedAfter}`, asisClose[0]?.ref || '');
  await nscm.clearDialogs().catch(() => undefined);
  state.popup = false;
  if (!closedAfter) await closePopup(p, o.dlg).catch(() => false);
}


// ─── TO-BE 메타(읽기 전용 산출물 facts/<ID>.meta.json) ───
type MetaCol = { SHEET_NAME: string; COLUMN_NAME: string; COLUMN_LABEL_NAME: string; CELL_CONTROL_OBJECT_TYPE_CODE: string; DIVISION_ID: string; DEFAULT_FLAG: string; VISIBLE_FLAG: string; USER_SELECTABLE_FLAG: string };
type MetaMea = { SHEET_NAME: string; COLUMN_NAME: string; COLUMN_LABEL_NAME: string; DIVISION_ID: string; DEFAULT_FLAG: string; USER_SELECTABLE_FLAG: string; VALID_YN: string };
const META: { columns: MetaCol[]; measures: MetaMea[]; titleset: { USER_ID: string; SHEET_NAME: string; N: number }[]; no_personal_accounts: string[] } | null = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'facts', `${ID}.meta.json`), 'utf8')); } catch { return null; } })();
const divIn = (list: string, d: string) => { const v = String(list || '').trim(); if (!v || /^all$/i.test(v)) return true; return v.split(/[,|;\s]+/).filter(Boolean).some(x => x === d || d.startsWith(x)); };

// ─── 셀 팝업 컬럼: 직접 편집·Delete·붙여넣기·Key-in 잘못된 값 ───
async function runCell(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const col = c.trigger.column;
  if (c.trigger.kind !== 'CELL' || !col) { put('CELL', ['EG104', 'EG176', 'EG137'], 'NA', '셀 팝업 컬럼', `트리거 ${c.trigger.kind}`, ''); return; }
  if (/sub/i.test(c.trigger.control)) { put('CELL', ['EG104', 'EG176', 'EG137'], 'ERROR', '셀 팝업 컬럼', `보조 그리드(${c.trigger.control}) 경로 미구현`, ''); return; }
  const pr = await prepare(nscm, c);
  if (!pr.ok || pr.rows <= 0) { put('CELL', ['EG104', 'EG176', 'EG137'], 'ERROR', '셀 팝업 컬럼', pr.ok ? `조회 0행 · ${pr.via}` : pr.why, ''); return; }
  const all = (await probe.allBindings(p)) || [];
  if (!all.includes(col)) { put('CELL', ['EG104', 'EG176', 'EG137'], 'NA', '셀 팝업 컬럼', `${col} 그리드에 없음(Division·개인화)`, ''); return; }
  const meta = (META?.columns || []).filter(x => x.COLUMN_NAME === col); const ctlTypes = [...new Set(meta.map(x => x.CELL_CONTROL_OBJECT_TYPE_CODE))];
  const isText = ctlTypes.some(t => /FPTextModal/i.test(t)); const isModal = ctlTypes.some(t => /FPModal/i.test(t));
  const ex = await probe.findRow(p, 'existing'); if (!ex) { put('CELL', ['EG104'], 'ERROR', '셀 팝업 컬럼', '기존행 없음', ''); return; }
  // 편집 가능한 행(행 조건 잠금 제외) — 없으면 기존행 그대로
  const er = await probe.firstEditableRow(p, col, 60, [], 3_000).catch(() => -1); const row = er >= 0 ? er : ex.row;
  const edit = await probe.editable(p, row, col);
  // 메타 대조
  put('CELL_TYPE', ['EG137'], !ctlTypes.length ? 'ERROR' : isText || isModal ? 'PASS' : '판정필요', `AS-IS 더블클릭 팝업 컬럼(${c.asis_ref}) → 메타 FPModal/FPTextModal`, `${col} 메타 입력 방식 [${ctlTypes.join(',') || '메타 행 없음'}] · 직접 편집 ${edit} (행 ${row})`, '문서 GAPPI-1·GAPPI-16 · ' + c.asis_ref);
  if (isModal && !isText) put('CELL_NOEDIT', ['EG104'], edit ? 'FAIL' : 'PASS', '팝업 전용 컬럼 — 직접 편집 불가', `editor 열림 ${edit}`, '문서 DM-18 · ' + c.asis_ref);
  if (isText) put('CELL_KEYIN', ['EG137'], edit ? 'PASS' : '판정필요', 'FPTextModal = 키인 가능 + 팝업', `editor 열림 ${edit}(행 ${row}) — 행 조건 잠금이면 다른 행 필요`, '문서 GAPPI-16');
  // 팝업 아이콘
  const cls = await probe.cellClasses(p, row, col).catch(() => '');
  // 2026-11-19 SSP0014 미검증 해소(T351): 공용 그리드는 팝업 아이콘을 셀 자식 요소가 아니라 CSS 가상 요소로 그린다(_grid.scss .wj-cell-popup::after · .is-popup::after) —
  //   자식 svg·button 만 보던 탓에 아이콘이 보이는 칸도 '아이콘 false' 판정필요(8행). 셀 클래스 + ::after 계산 스타일(content·mask·배경 이미지)도 본다
  const icon = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const col = c && c.columns.getColumn(${JSON.stringify(col)}); const el = col && c.cells.getCellElement(${row}, col.index); if (!el) return null; if (el.querySelector('svg, button, [class*="icon"], [class*="Icon"]')) return true; const a = getComputedStyle(el, '::after'); const has = a && a.content && a.content !== 'none' && a.content !== 'normal' && (a.content !== '""' || (a.maskImage && a.maskImage !== 'none') || (a.webkitMaskImage && a.webkitMaskImage !== 'none') || (a.backgroundImage && a.backgroundImage !== 'none')); return !!has && /wj-cell-popup|is-popup/.test(el.className); })()`).catch(() => null) as boolean | null;
  // T565(2026-11-25 SCP0005 D5 EG-4041a815): AS-IS 팝업 아이콘 셀 = 코드가 배경 이미지 TextCellType 을 대입한 칸(cell_rules.csv cell_image=Y · facts_cellrules T565 · SetImageCell cs:590~595)만.
  //   ROUTE_ID 는 더블클릭 팝업은 있으나 노란 배경(cs:569)만 칠하고 아이콘 없음 → 아이콘 false 는 AS-IS 와 같다(PASS). 이미지 칸인데 아이콘 false 면 FAIL.
  //   화면에 이미지 칸 사실이 하나도 없거나 cell_image 열이 없는 옛 사실 파일이면 종전대로(판정필요)
  const crImg = (() => { try { const rows = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', (process.env.VERIFY_ASIS || ID).toUpperCase(), 'cell_rules.csv'), 'utf8').replace(/^﻿/, '')); return rows.length && 'cell_image' in rows[0] ? rows : null; } catch { return null; } })();
  const imgRows = (crImg || []).filter(x => x.cell_image === 'Y'); const imgHit = imgRows.find(x => (x.column || '').toUpperCase() === col.toUpperCase());
  if (icon !== null && !icon && imgRows.length) put('CELL_ICON', ['EG137'], imgHit ? 'FAIL' : 'PASS', imgHit ? 'AS-IS 아이콘 셀(배경 이미지 TextCellType) → 팝업 셀 아이콘 표시' : `AS-IS 아이콘 셀 [${imgRows.map(x => x.column).join(',')}] 에 ${col} 없음 → 아이콘 없음`, `아이콘 ${icon} · 셀 클래스 '${String(cls).slice(0, 160)}' · 메타 [${ctlTypes.join(',')}]`, `cell_rules.csv ${(imgHit || imgRows[0]).ref.split(' · ').filter(s => /CellType=/.test(s)).join(' · ').slice(0, 160)}`);
  else
  put('CELL_ICON', ['EG137'], icon === null ? 'ERROR' : icon ? 'PASS' : '판정필요', '팝업 셀 아이콘 표시', `아이콘 ${icon} · 셀 클래스 '${String(cls).slice(0, 160)}' · 메타 [${ctlTypes.join(',')}]`, '');
  // Delete — 값 삭제 허용(문서 DM-18)
  const v0 = (await probe.value(p, row, col)) ?? '';
  const pt = await probe.cellCenter(p, row, col);
  if (pt && v0) {
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(120); await p.keyboard.press('Delete'); await p.waitForTimeout(350); await nscm.clearDialogs().catch(() => undefined);
    const v1 = (await probe.value(p, row, col)) ?? '';
    put('CELL_DELETE', ['EG104'], isModal ? (v1 === '' ? 'PASS' : '판정필요') : 'NA', 'Delete 키 값 삭제 허용', `'${v0}'→'${v1}'`, '문서 DM-18');
  } else put('CELL_DELETE', ['EG104'], 'NA', 'Delete 값 삭제', v0 ? '셀 위치 불명' : `행 ${row} 값 없음`, '');
  // 붙여넣기 — 다른 행 값 복사 → 코드 컬럼 동반
  const allVals = (await probe.columnValues(p, col)) || []; const srcIdx = allVals.findIndex((v, n) => v && n !== row && v !== v0);
  if (pt && srcIdx >= 0) {
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    const src = await probe.cellCenter(p, srcIdx, col);
    if (src) {
      await p.mouse.click(src.x, src.y); await p.waitForTimeout(100); await p.keyboard.press('Control+c'); await p.waitForTimeout(250);
      const srcItem = (await probe.rowItem(p, srcIdx)) || {};
      const pt2 = await probe.cellCenter(p, row, col);
      if (pt2) { await p.mouse.click(pt2.x, pt2.y); await p.waitForTimeout(100); }
      const b4 = (await probe.rowItem(p, row)) || {};
      await p.keyboard.press('Control+v'); await p.waitForTimeout(700); await nscm.clearDialogs().catch(() => undefined);
      const af = (await probe.rowItem(p, row)) || {};
      const changed = Object.keys(af).filter(k => af[k] !== b4[k] && !/CRUD|_SEL|STATUS/i.test(k));
      const matched = changed.filter(k => af[k] === srcItem[k]);
      put('CELL_PASTE', ['EG104', 'EG159'], !isModal && !isText ? 'NA' : (af[col] ?? '') === srcItem[col] ? (changed.length >= 1 ? 'PASS' : '판정필요') : '판정필요', `붙여넣기 → ${col} = 원천값 · 코드 컬럼 동반(문서 DM-18)`, `값 '${b4[col]}'→'${af[col]}' (원천 '${srcItem[col]}') · 바뀐 컬럼 [${changed.slice(0, 8).join(',')}] · 원천과 같은 [${matched.slice(0, 8).join(',')}]`, '문서 DM-18');
    }
  } else put('CELL_PASTE', ['EG104', 'EG159'], 'NA', '붙여넣기', '다른 값 행 없음', '');
  // Key-in 잘못된 값(FPTextModal) — 되돌림/메시지/저장 본문
  if (isText && edit) {
    const bad = 'ZZ_E2E_BAD_KEY';
    const ok = await probe.setByEditor(p, row, col, bad); await p.waitForTimeout(800); await p.keyboard.press('Tab').catch(() => undefined); await p.waitForTimeout(500);
    const msg = await nscm.alertText().catch(() => ''); await nscm.clearDialogs().catch(() => undefined);
    const after = (await probe.value(p, row, col)) ?? '';
    let bodyHasBad = false; let saveNote = ''; let serverRejected = false;
    if (after === bad && await nscm.subButtonVisible('Save').catch(() => false)) {
      const m1 = net.mark(); await nscm.subButton('Save').click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200);
      // 2026-11-20 T375(SSP0014 E7 8행 'Save 요청 0건 · 알림 ''): 확인 버튼을 먼저 눌러 저장 전 검증 알림(USER_CHECK → MSG01261)을 읽기 전에 닫았다 → 누르기 전에 보이는 알림을 읽는다
      const alertBefore = (await nscm.alertText().catch(() => '')) || '';
      const yes = p.getByRole('button', { name: /^(확인|OK|Yes|예|Confirm)$/i }).last(); if (await yes.isVisible().catch(() => false)) await yes.click({ timeout: 2_000 }).catch(() => undefined);
      await settle(p, net, m1, 15_000); const sv = net.since(m1).filter(r => /SAVE|INS|UPD/i.test(r.btn + r.url)); bodyHasBad = sv.some(r => r.body.includes(bad));
      // T375: Save 뒤 저장 요청 없이 검증 호출(SAVE·조회 류가 아닌 call-proc)만 나가고 알림이 뜨면 = 저장 전 서버 검증 거부(잘못된 값이 저장되지 않음)
      const preCalls = net.since(m1).filter(r => /call-proc/.test(r.url) && !/SAVE|INS|UPD|DEL/i.test(r.btn + r.url) && !/SEARCH|COMBO|INIT|LIST/i.test(r.btn));
      const alertAfter = (await nscm.alertText().catch(() => '')) || alertBefore;
      const preRejected = !sv.length && preCalls.length > 0 && !!alertAfter && !/(저장(이|되|을)|success|완료|saved)/i.test(alertAfter);
      // 서버(SP) 검증으로 거부된 저장 — 요청은 갔지만 오류 응답/오류 알림이 있고 성공 알림이 아니면 '잘못된 값이 저장되지 않음'(AS-IS 는 FE 사전검증 MSG00458 · 2026-11-06 SCP0127 E7 보완 = PKG SAVE 품목 검증)
      serverRejected = preRejected || (bodyHasBad && (sv.some(r => r.status >= 400) || (!!alertAfter && !/(저장(이|되|을)|success|완료|saved)/i.test(alertAfter))));
      // 2026-11-07 T147: 어떤 요청을 저장 요청으로 셌는지(btn/url) 증거에 남긴다 — SCP0131 'Save 요청 1건(응답 200)' 인데 BE·SCM_COM_SQL_LOG 에 SAVE 호출 0건(11:21~11:28 실측)이라 포착 대상 확인 불가였다
      saveNote = ` · Save 요청 ${sv.length}건(응답 ${sv.map(r => r.status).join(',') || '-'} · ${sv.map(r => (r.btn ? `${r.sheet}/${r.btn}` : r.url).slice(0, 60)).join(' | ') || '-'}) · 잘못된 값 포함 ${bodyHasBad} · 알림 '${alertAfter.slice(0, 80)}'${preRejected ? ` · 저장 전 검증 호출 ${preCalls.map(r => r.btn || r.url.slice(-40)).join(',')} 뒤 저장 요청 없음` : ''}${serverRejected ? ' · 서버 검증 거부(저장 안 됨)' : ''}`; await nscm.clearDialogs().catch(() => undefined);
    }
    // 2026-11-07 T147: eg 실행은 VERIFY_NO_SAVE=1(fixtures/test.ts:77 — 저장 call-proc 를 픽스처가 가로채 200) → 서버(PKG) 검증 거부는 이 경로에서 관측 불가.
    //   가짜 저장을 '잘못된 값이 저장됨' FAIL 로 보던 결함(SCP0131 v7 EG-8044996f · BE·SCM_COM_SQL_LOG 에 SAVE 0건 실측) → FE 사전검증 없음은 사실로 남기되 판정필요(사용자 결정) · 서버 검증은 실저장 경로에서
    const fakeSave = !!(process.env.VERIFY_NO_SAVE || process.env.CL_FAKE_SAVE);
    put('CELL_BADKEY', ['EG176'], !ok ? 'ERROR' : bodyHasBad && !serverRejected ? (fakeSave ? '판정필요' : 'FAIL') : after === bad && !msg && !serverRejected ? '판정필요' : 'PASS', '팝업 셀 Key-in 잘못된 값 → 되돌림/메시지 · 저장 본문에 안 실림(서버 검증 거부 포함)', `입력 '${bad}' → 값 '${after}' · 메시지 '${msg.slice(0, 80)}'${saveNote}${fakeSave && bodyHasBad ? ' · [서버 검증 미측정] VERIFY_NO_SAVE — 저장 요청은 픽스처가 가로채 200 반환(실 BE 미도달) · FE 사전검증(AS-IS MSG00458) 없음은 사실 · PKG 검증 결과는 실저장 경로(@verify F1·DB 보완 검증 호출)로 확인' : ''}`, '문서 SSP45REQ-23');
  } else put('CELL_BADKEY', ['EG176'], 'NA', 'Key-in 잘못된 값', `FPTextModal 아님/편집 불가 (메타 ${ctlTypes.join(',')} · 편집 ${edit})`, '');
  void state;
}

// ─── Insert: 팝업 선행 N행 / 읽기 전용 무동작 — 문서 GAP-468·GAP-477 ───
async function runInsert(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { put('INSERT', ['EG125', 'EG444'], 'ERROR', 'Insert', '화면 권한 없음', ''); return; }
  await nscm.search({ timeout: 60_000 }).catch(() => undefined); await probe.waitRows(p, 30_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
  const btns = p.getByRole('button', { name: /^Insert(\(F\d+\))?$/i }); const nb = await btns.count().catch(() => 0);
  const gridRows = () => p.evaluate(() => { const o: number[] = []; for (const el of Array.from(document.querySelectorAll('.wj-flexgrid')) as HTMLElement[]) { if (el.offsetParent === null || el.closest('.MuiDialog-root, [role="dialog"]')) continue; const e = el as unknown as Record<string, { rows?: { length: number } }>; let k = e['$WJ-CTRL']; if (!k || !k.rows) for (const q of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, { rows?: { length: number }; columns?: unknown }>)[q]; if (v && typeof v === 'object' && v.columns) { k = v; break; } } o.push(k && k.rows ? k.rows.length : -1); } return o; }).catch(() => [] as number[]);
  if (!nb) { put('INSERT', ['EG125', 'EG444'], 'NA', 'Insert 버튼', '화면에 Insert 버튼 없음', ''); return; }
  const firstHits: string[] = [];
  for (let j = 0; j < nb; j++) {
    const b = btns.nth(j); if (!(await b.isVisible().catch(() => false))) continue;
    const before = await gridRows(); const dc = await dialogCount(p); const m0 = net.mark();
    await b.click({ timeout: 5_000 }).catch(() => undefined); state.popup = true;
    const d = await waitPopup(p, TAG, dc, 4_000); await p.waitForTimeout(300);
    if (!d) {
      const after = await gridRows(); const changed = after.some((v, n) => v !== before[n]);
      const al = await nscm.alertText().catch(() => ''); await nscm.clearDialogs().catch(() => undefined);
      firstHits.push(`Insert#${j}: 팝업 없음 · 행 [${before.join(',')}]→[${after.join(',')}] · 알림 '${al.slice(0, 50)}'`);
      put('INSERT_DIRECT', ['EG125'], changed ? 'PASS' : '판정필요', 'Insert → 신규행 또는(읽기 전용 그리드) 무동작', firstHits[firstHits.length - 1], '문서 GAP-468');
      continue;
    }
    await settle(p, net, m0, 30_000); if ((await waitPopRows(p, TAG, 4_000)) <= 0) { await popSearch(p, d, net, 60_000); await waitPopRows(p, TAG, 5_000); }
    const n = await popRowCount(p, TAG); const m = await measure(p, TAG);
    if (n < 2) { put('INSERT_POPUP', ['EG444', 'EG125'], '판정필요', '팝업 N선택 → N행', `팝업 ${n}행 — 2명 선택 불가 · 제목 '${m?.title}'`, ''); await closePopup(p, d); continue; }
    const pk = await pickRows(p, d, TAG, [0, 1], 'ok', { ctrl: true });
    await p.waitForTimeout(600); await nscm.clearDialogs().catch(() => undefined);
    const after = await gridRows(); const grew = after.map((v, n2) => v - (before[n2] ?? 0)).filter(x => x > 0);
    put('INSERT_POPUP', ['EG444', 'EG125'], grew.includes(2) ? 'PASS' : 'FAIL', 'Insert → 사용자 찾기 팝업(다중) → 고른 수(2)만큼 행 추가', `Insert#${j} 팝업 '${m?.title}' · 선택 ${pk.picked} · OK '${pk.okText}' · 행 [${before.join(',')}]→[${after.join(',')}]`, '문서 GAP-477');
    // 채움 — 신규행 값
    const fill = await p.evaluate(() => { const out: Record<string, string>[] = []; for (const el of Array.from(document.querySelectorAll('.wj-flexgrid')) as HTMLElement[]) { if (el.offsetParent === null || el.closest('.MuiDialog-root')) continue; let c = (el as unknown as Record<string, { rows: { length: number; [i: number]: { dataItem: Record<string, unknown> } }; columns?: unknown }>)['$WJ-CTRL']; if (!c || !c.rows) for (const q of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, typeof c>)[q]; if (v && typeof v === 'object' && v.columns) { c = v; break; } } if (!c) continue; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE === 'I') out.push(Object.fromEntries(Object.entries(d).slice(0, 14).map(([k, v]) => [k, String(v ?? '')]))); } } return out.slice(0, 2); }).catch(() => []);
    const empty = fill.length ? Object.entries(fill[0]).filter(([k, v]) => !v && /ID|NM|NAME/i.test(k)).map(([k]) => k) : [];
    put('INSERT_FILL', ['EG444', 'EG093'], !fill.length ? '판정필요' : empty.length ? '판정필요' : 'PASS', '신규 행에 선택 사용자 값 채움', `신규행 ${JSON.stringify(fill[0] || {}).slice(0, 300)} · 빈 칸 [${empty.join(',')}]`, '문서 GAP-470');
  }
  state.popup = false;
}

// ─── 개인화 팝업(Measure·Column): 후보 집합 = Division 메타 · 진입 직후 Div · Div 변경 재조회 · Default ───
async function runTitleSet(nscm: Nscm, net: PopNet, state: { popup: boolean }, i: number, c: Call) {
  const put = makePut(i, c); const p = nscm.page; const egs = ['EG030', 'EG064', 'EG401'];
  if (!/TitleSet/i.test(c.cls)) { put('TITLESET', egs, 'NA', '개인화 팝업', `${c.cls} — TitleSet 아님`, ''); return; }
  const isColumn = c.args.some(a => /iscolumn/i.test(a.param) && a.arg === 'true');
  const r = await nscm.openScreen(ID); if (!r.authorized) { put('TITLESET', egs, 'ERROR', '개인화 팝업', '화면 권한 없음', ''); return; }
  await p.waitForTimeout(1_200); await nscm.clearDialogs().catch(() => undefined);
  const div = await mainDivision(nscm); const m0 = net.mark();
  const o = await openPopup(nscm, c, state);
  if (!o.dlg) { put('TITLESET', egs, 'ERROR', '개인화 팝업 열림', `${o.how}: ${o.why || '안 열림'}`, ''); return; }
  await settle(p, net, m0, 30_000); await waitPopRows(p, TAG, 5_000);
  const recs = net.since(m0); const body = recs.map(q => `${q.url} ${q.body}`).join(' ');
  const m = await measure(p, TAG);
  // 후보 = 팝업 안 모든 그리드의 행(왼쪽 후보+오른쪽 선택)
  const candAll: string[] = [];
  for (let gi = 0; gi < (m?.grids.length || 0); gi++) { const rr = await popRows(p, TAG, 1000, gi); for (const x of rr || []) candAll.push(x.COLUMN_NAME || x.columnName || x.MEASURE || x.COLUMN_LABEL_NAME || Object.values(x)[0] || ''); }
  const uniq = [...new Set(candAll)].filter(Boolean);
  const urlSheet = decodeURIComponent((/[?&]sheetName=([^&]+)/i.exec(recs.map(q => q.url).join('&')) || [])[1] || '');
  const metaAll = isColumn ? (META?.columns || []) as { SHEET_NAME: string; COLUMN_NAME: string; DIVISION_ID: string; DEFAULT_FLAG: string; USER_SELECTABLE_FLAG: string }[] : (META?.measures || []) as { SHEET_NAME: string; COLUMN_NAME: string; DIVISION_ID: string; DEFAULT_FLAG: string; USER_SELECTABLE_FLAG: string; VALID_YN?: string }[];
  const sheets = [...new Set(metaAll.map(x => x.SHEET_NAME))]; const sheet = urlSheet || sheets.find(s => body.includes(s)) || (sheets.length === 1 ? sheets[0] : '');
  put('TS_REQ_DIV', ['EG064'], !div ? 'ERROR' : recs.length && (body.includes(`"${div}"`) || body.includes(`=${div}`) || body.includes(`:${div}`)) ? 'PASS' : recs.length ? 'FAIL' : 'ERROR', `진입 직후 팝업 메타 조회가 화면 Division '${div}' 기준`, `요청 ${recs.length}건 · ${body.slice(0, 280)}`, '문서 GAP-203');
  if (!sheet) { put('TS_SET', ['EG064', 'EG030'], 'ERROR', '후보 집합 = 메타', `시트 식별 실패 — 메타 시트 [${sheets.join(',').slice(0, 120)}] · 요청 ${body.slice(0, 160)}`, ''); }
  else {
    const want = metaAll.filter(x => x.SHEET_NAME === sheet && divIn(x.DIVISION_ID, div) && x.USER_SELECTABLE_FLAG !== 'N' && ('VALID_YN' in x ? x.VALID_YN !== 'N' : true)).map(x => x.COLUMN_NAME);
    const extra = uniq.filter(x => !want.includes(x)); const missing = want.filter(x => !uniq.includes(x));
    put('TS_SET', ['EG064'], !uniq.length ? 'ERROR' : extra.length || missing.length ? 'FAIL' : 'PASS', `시트 ${sheet} · Division ${div} 메타 후보 ${want.length}개(DIVISION_ID·USER_SELECTABLE_FLAG·VALID_YN)`, `팝업 ${uniq.length}개 · 추가 [${extra.slice(0, 8).join(',')}] · 누락 [${missing.slice(0, 8).join(',')}]`, isColumn ? '문서 DM-26·DM-132 · SCM_MST_SHEET_COLUMNS' : '문서 GAP-16·GAP-203·DM-P38 · SCM_MST_SHEET_MEASURE');
    // 개인화 유무 · Default 구성
    const mine = (META?.titleset || []).filter(t => t.USER_ID.toLowerCase() === ACCOUNT && t.SHEET_NAME === sheet);
    const defs = metaAll.filter(x => x.SHEET_NAME === sheet && divIn(x.DIVISION_ID, div) && x.DEFAULT_FLAG === 'Y').map(x => x.COLUMN_NAME);
    put('TS_PERSONAL', ['EG030', 'EG401'], mine.length ? 'NA' : 'PASS', '실행 계정 개인화 유무 기록', `계정 ${ACCOUNT} · 시트 ${sheet} 개인화 ${mine.reduce((n, t) => n + Number(t.N || 0), 0)}행 · Default 메타 ${defs.length}개 ${mine.length ? '— 개인화 있음: Default 대조 불가' : ''}`, 'SCM_MST_TITLESET_USER');
    if (!mine.length) {
      const g1 = (await popRows(p, TAG, 1000, 1)) || []; const sel = g1.map(x => x.COLUMN_NAME || x.columnName || Object.values(x)[0] || '').filter(Boolean);
      const miss = defs.filter(x => !sel.includes(x)); const ex2 = sel.filter(x => !defs.includes(x));
      put('TS_DEFAULT', ['EG030', 'EG401'], m && m.grids.length >= 2 ? (!miss.length && !ex2.length ? 'PASS' : 'FAIL') : '판정필요', `개인화 없음 → 팝업 선택 목록 = Default 메타(${defs.length})`, `선택 그리드 ${sel.length} · 누락 [${miss.slice(0, 6).join(',')}] · 추가 [${ex2.slice(0, 6).join(',')}] · 그리드 ${m?.grids.length}`, '문서 DM-C1·DM-26');
    }
  }
  state.popup = false; await closePopup(p, o.dlg).catch(() => false); await nscm.clearDialogs().catch(() => undefined);
  // Division 변경 → 재오픈 → 후보 변화(자동 재조회)
  const divOpts = [...new Set(metaAll.flatMap(x => String(x.DIVISION_ID || '').split(/[,|;\s]+/)).filter(x => x && x !== div && !/^all$/i.test(x)))];
  if (divOpts.length) {
    const d2 = divOpts[0]; const done = await nscm.setDivision(d2).catch(() => false);
    if (!done) { put('TS_DIV_RELOAD', ['EG064', 'EG401'], '판정필요', 'Division 변경 → 후보 재조회', `Division '${d2}' 선택 불가(계정 권한·후보 없음)`, ''); return; }
    await p.waitForTimeout(800); const m1 = net.mark(); const o2 = await openPopup(nscm, c, state);
    if (!o2.dlg) { put('TS_DIV_RELOAD', ['EG064', 'EG401'], 'ERROR', 'Division 변경 후 재오픈', o2.why, ''); return; }
    await settle(p, net, m1, 30_000); await waitPopRows(p, TAG, 5_000);
    const body2 = net.since(m1).map(q => `${q.url} ${q.body}`).join(' '); const has2 = body2.includes(d2);
    put('TS_DIV_RELOAD', ['EG064', 'EG401'], has2 ? 'PASS' : 'FAIL', `Division ${div}→${d2} 후 팝업 조회 인자 = ${d2}`, `요청 ${body2.slice(0, 240)}`, '문서 GAP-203·DM-P38');
    state.popup = false; await closePopup(p, o2.dlg).catch(() => false);
  } else put('TS_DIV_RELOAD', ['EG064', 'EG401'], 'NA', 'Division 변경 재조회', '메타 DIVISION_ID 값 종류 없음', '');
}

// 실행 호출 목록 — EG_CALLS="0,3" 지정 시 그 번호만
const SEL = (process.env.EG_CALLS || '').split(',').map(s => s.trim()).filter(Boolean).map(Number);
const MODES = (process.env.EG_MODES || 'MAIN,PICK,CORNERS,TEXT,SAVE,CELL,TITLESET').split(',');
test.describe.configure({ mode: 'default' });
test.use({ trace: 'off', screenshot: 'off' });  // 14,000행 팝업 응답으로 trace zip 저장이 깨지고(2026-10-31 'end of central directory') 수 분 걸림 — 판정은 popup_results.json 이 근거

if (ID) for (const [i, c] of facts.calls.entries()) {
  if (!c) continue;
  if (SEL.length && !SEL.includes(i)) continue;
  const title = `${ID} #${i} ${c.cls} ${c.trigger.kind}:${c.trigger.column || c.trigger.control}`;
  const wrap = (mode: string, tmo: number, fn: (nscm: Nscm, net: PopNet, state: { popup: boolean }) => Promise<void>) => {
    if (!MODES.includes(mode)) return;
    // 해당 없는 모드는 로그인 비용을 쓰지 않는다(판정 행은 해당 모드 안 NA 와 같음)
    const kd = c.trigger.kind; const isTs = /TitleSet/i.test(c.cls);
    if (mode === 'TITLESET' && !isTs) return;
    if (isTs && mode !== 'TITLESET' && mode !== 'MAIN') return;
    if (mode === 'CELL' && kd !== 'CELL') return;
    if (mode === 'TEXT' && kd !== 'COND') return;
    if (mode === 'CORNERS' && kd !== 'COND' && kd !== 'BTN') return;  // T644: AS-IS 버튼 팝업(TO-BE 조회조건 칸 아이콘·같은 이름 버튼)도 전 영역 실측
    if (mode === 'PICK' && kd !== 'COND' && kd !== 'CELL') return;
    if (mode === 'SAVE' && !(facts.classes[c.cls]?.sps || []).some(q => q.save) && !(facts.classes[c.cls]?.buttons || []).some(q => /save|저장/i.test(q.text + q.name))) return;
    test(`@eg-popup ${mode} ${title}`, async ({ nscm }) => {
      test.setTimeout(tmo);
      const net = new PopNet(nscm.page); const state = { popup: false };
      await installPopMutations(nscm.page, state);
      const put = makePut(i, c);
      try { await fn(nscm, net, state); }
      catch (e) {
        const msg = String(e).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\s+/g, ' ').slice(0, 300); // eslint-disable-line no-control-regex
        put(`${mode}_EXC`, [], 'ERROR', '측정 완료', `${LOAD_RX.test(msg) ? '[부하 또는 시간 초과 가능] ' : '[검사기 예외] '}${msg}`, '');
      } finally { flush(); }
    });
  };
  wrap('MAIN', 420_000, (n, net, st) => runCall(n, net, st, i, c));
  wrap('PICK', 300_000, (n, net, st) => runPick(n, net, st, i, c));
  wrap('CORNERS', 180_000, (n, _net, st) => runCorners(n, st, i, c));
  wrap('TEXT', 240_000, (n, net, st) => runTextPass(n, net, st, i, c));
  wrap('SAVE', 240_000, (n, net, st) => runSaveState(n, net, st, i, c));
  wrap('CELL', 240_000, (n, net, st) => runCell(n, net, st, i, c));
  wrap('TITLESET', 300_000, (n, net, st) => runTitleSet(n, net, st, i, c));
}
// Fact Pack 없는 화면 포함 — Insert 경로 시험(EG_MODES 에 INSERT 지정 시)
if (ID && MODES.includes('INSERT')) {
  const c0: Call = { cls: '(Insert 버튼)', method: 'InsertButton', asis_ref: '', trigger: { kind: 'INSERT', control: 'Insert', column: '', guard: '' }, multi: '', div_arg: '', period_args: [], args: [], results: [], after: [], back: [] };
  test(`@eg-popup INSERT ${ID}`, async ({ nscm }) => { test.setTimeout(300_000); const net = new PopNet(nscm.page); const state = { popup: false }; await installPopMutations(nscm.page, state); const put = makePut(900, c0); try { await runInsert(nscm, net, state, 900, c0); } catch (e) { put('INSERT_EXC', [], 'ERROR', '측정 완료', String(e).replace(/\s+/g, ' ').slice(0, 300), ''); } finally { flush(); } });
}
void tagTop; void mainColumn; void (0 as unknown as PopCond); void clickPopHeader;
