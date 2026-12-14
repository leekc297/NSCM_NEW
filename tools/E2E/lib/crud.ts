// 공용 CRUD 사이클 — <ID>.crud.spec.ts 와 <ID>.authcrud.spec.ts 가 같은 절차를 쓴다(계정만 다름).
//   2026-10-20 사용자 지시: 접속된 Oracle(사내 ZIOUI1)에 **실제 저장**한다.
//   · Insert/Delete 가 있는 화면: 마커 행(E2E_xxx) Insert → Save → 재조회 → 수정 Save → Delete → Save → 재조회(부재). 끝에 반드시 정리
//   · Insert 가 없는 셀 편집 저장형 화면: 편집 가능 셀 값을 바꿔 Save → 재조회로 반영 확인 → **원래 값으로 복원 Save** → 재조회로 복원 확인
import type { TestInfo } from '@playwright/test';
import type { Nscm } from './nscm';
import * as fs from 'fs';
import * as path from 'path';
import { probe, parseCsv } from './probe';
import { typeCell, recordTouched, classifyNoCall, notePrecheck, precheckHints, restoreCell } from './saveprobe';
import { identExclude, emptyLike, sameRestore, sheetCols, sheetOfGrid, cellRuleOf, pickFreeInt, msgLabelOf, groupMembers, groupFillValue, groupCandidates } from './rowlink';  // T534 · 2026-11-25 T555·T557·T558 · T599 묶음 필수
import { fillPrereq } from './prereq';
import { factsCtx, screenFact } from './condeval';  // VMO 20261205185345_SELF: 사실 폴더 = 맥락 해석기 expectDir
import { asisInsertNoop } from './newrow';
import type { Snap } from './savecheck';

export type CrudPlan = { keyColumns?: string[]; sample?: { div?: string } };
export type CrudOutcome = {
  mode: 'insert' | 'edit-save' | 'no-save';
  saveVisible: boolean; insertVisible: boolean; deleteVisible: boolean;
  editable: boolean | null;          // 셀 편집기 열림/값 변경 가능 여부(판정 불가 null)
  inserted: boolean; saved: boolean; found: boolean; updated: boolean; cleaned: boolean; restored: boolean;
  saveCalls: number; saveErrors: string[]; notes: string[];
  lost?: boolean;                    // 저장 성공 뒤 재조회에서 그 행을 못 찾음 — 반영 여부 측정 실패(2026-11-10 T179)
};

const ERR = /ORA-|PLS-|Exception|실패|fail|error|오류/i;

// T640(2026-11-25): 화면에서 지울 수 없는 저장된 마커 행 → cleanup_spec keyset 키 값(그리드 원값)·저장 계정을 ledger_guard.py record 로 crud_keys.json 에 넘긴다.
//   키 값은 마커 칸 값에 마커 문자열이 든 행 1개에서만 읽는다(0개·2개 이상이면 넘기지 않음). saved_before = DB 시각 - (저장 시작 뒤 지난 초 + 60초)
export async function deferDbCleanup(nscm: Nscm, menu: string, markCol: string, mark: string, tSave0: number): Promise<{ ok: boolean; why: string }> {
  const root = path.join(__dirname, '..', '..', '..');
  let spec: { mode?: string; keys?: string[] } | undefined;
  try { spec = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[menu]; } catch { spec = undefined; }
  if (!menu || !spec || spec.mode !== 'keyset' || !(spec.keys || []).length) return { ok: false, why: `cleanup_spec.json ${menu || '(화면 ID 없음)'} keyset 정의 없음` };
  if (!markCol) return { ok: false, why: '마커 칸 이름 없음' };
  let mv = (await probe.columnValues(nscm.page, markCol).catch(() => null)) || [];
  if (!mv.some(v => v.includes(mark))) { await nscm.search().catch(() => undefined); mv = (await probe.columnValues(nscm.page, markCol).catch(() => null)) || []; }  // T647 삭제 시도 예외 뒤 그리드 재조회
  const hit = mv.map((v, i) => (v.includes(mark) ? i : -1)).filter(i => i >= 0);
  if (hit.length !== 1) return { ok: false, why: `마커 칸 ${markCol} 에 '${mark}' 든 행 ${hit.length}개` };
  const keys: Record<string, string> = {};
  for (const k of spec.keys || []) {
    const cv = (await probe.columnValues(nscm.page, k).catch(() => null)) || [];
    const v = (cv[hit[0]] || '').trim();
    if (!v || /^[-/]$/.test(v)) return { ok: false, why: `키 칸 ${k} 값 없음` };
    keys[k] = v;
  }
  const acc = nscm.curUser || '';
  const ago = Math.ceil((Date.now() - (tSave0 || Date.now())) / 1000) + 60;
  try {
    const { execFileSync } = await import('child_process');
    const r = JSON.parse(execFileSync('python', [path.join(root, 'tools', 'Harness', 'verify', 'ledger_guard.py'), 'record', menu, JSON.stringify({ ...keys, _account: acc, _ago_sec: ago, _marker_col: markCol, _marker: mark })], { encoding: 'utf8', timeout: 60_000 }));
    return r && r.ok && r.recorded ? { ok: true, why: `키 ${JSON.stringify(keys)} · 계정 ${acc || '(미상)'} · crud_keys.json ${r.recorded}건` } : { ok: false, why: `ledger_guard record 실패 ${String(r && r.why || '')}` };
  } catch (e) { return { ok: false, why: `ledger_guard record 예외 ${String(e).split('\n')[0].slice(0, 120)}` }; }
}

// D4 같은 저장 왕복은 한 번만(2026-11-29 개선안 20261129154320_VISION) — crud 시험의 기존 행 수정 저장 왕복(저장 → 재조회 반영 → 원복 저장 → 복원 확인)이 끝까지 통과하면 Doc/verify/<ID>/_save_obs.json 에 남긴다.
//   읽는 쪽 = _verify.spec.ts 수정 저장 경로(editSaveProbe). 같은 실행, 같은 계정, 같은 조회 본문, 저장 키를 바꾸지 않은 왕복만 씀(조건은 readSaveObs). 저장 전후 DB 스냅샷을 같이 남겨 DB 대조 행도 같은 기록으로 판정한다.
//   남기지 않음 = crud 시험이 아닌 호출, 저장 실패, 미반영, 미복원, 스냅샷 실패. 끄기 = E2E_SAVE_OBS=0(남기기), VERIFY_SAVE_REUSE=0(읽기)
export type SaveObsCall = { sheet: string; btn: string; status: number; req?: string; res?: string; body?: string };
export type SaveObs = { menu: string; user: string; at: string; search: string; binding: string; changed: string[]; out: CrudOutcome; calls: SaveObsCall[]; snapA: Snap; snapB: Snap };
const saveObsFile = (menu: string) => path.join(__dirname, '..', '..', '..', 'Doc', 'verify', menu, '_save_obs.json');
/** 시트, 버튼마다 마지막 조회 요청 본문(같은 조회인지 비교) */
export function searchSig(nscm: Nscm): string {
  const m = new Map<string, string>(); for (const c of nscm.allCalls) if (/SEARCH/i.test(c.btn)) m.set(`${c.sheet}/${c.btn}`, c.body || '');
  return m.size ? JSON.stringify([...m].sort((a, b) => (a[0] < b[0] ? -1 : 1))) : '';
}
/** 같은 실행의 crud 저장 왕복 기록. runId = VERIFY_RUN_ID(실행 시작 시각 yyyymmddHHMMSS) · 실행 시작 뒤 2시간 안의 기록만. 어긋나면 null(호출부가 종전대로 저장 왕복) */
export function readSaveObs(menu: string, user: string, search: string, runId: string, saveKeys: string[]): SaveObs | null {
  const t = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(runId); if (!t || !user || !search) return null;
  try {
    const o = JSON.parse(fs.readFileSync(saveObsFile(menu), 'utf8')) as SaveObs; const at = Date.parse(o.at || '');
    const start = new Date(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +t[6]).getTime(); const keys = new Set(saveKeys.map(k => k.toUpperCase()));
    if (o.menu !== menu || o.user !== user || o.search !== search || !(at >= start) || !(Date.now() - at < 7_200_000)) return null;
    if (!o.changed.length || [o.binding, ...o.changed].some(b => keys.has(b.toUpperCase()))) return null;
    const u = o.out; return u.mode === 'edit-save' && u.editable === true && u.saved && u.found && u.restored && !u.lost && !u.saveErrors.length && o.calls.length && o.snapA && o.snapB ? o : null;
  } catch { return null; }
}

// 셀 표시값 → 바꿔 볼 값(숫자 +1 · Y/N 토글 · 그 외 뒤에 X) 과 복원 입력값
function nextValue(orig: string): { next: string; restore: string } {
  const t = orig.trim();
  if (/^-?[\d,]+(\.\d+)?$/.test(t) && t !== '') { const n = Number(t.replace(/,/g, '')); const next = String(Number.isInteger(n) ? n + 1 : Math.round((n + 1) * 1000) / 1000); return { next, restore: String(n) }; }
  if (t === '') return { next: '1', restore: '' };
  if (/^[YN]$/i.test(t)) return { next: t.toUpperCase() === 'Y' ? 'N' : 'Y', restore: t };
  return { next: t + 'X', restore: t };
}

// opt.mode='edit-save'(2026-10-30 WP3): Insert 가 보여도 기존행 수정 저장 경로를 강제한다(정합검증 @verify 가 신규행 경로 실패 시 폴백)
export async function crudCycle(nscm: Nscm, info: TestInfo, plan: CrudPlan, mark: string, opt: { mode?: 'edit-save'; onBeforeSave?: (dataRow: number) => Promise<void>; onAfterSave?: (saved: boolean) => Promise<void>; excludeBindings?: string[] } = {}): Promise<CrudOutcome> {
  const out: CrudOutcome = { mode: 'no-save', saveVisible: false, insertVisible: false, deleteVisible: false, editable: null, inserted: false, saved: false, found: false, updated: false, cleaned: true, restored: true, saveCalls: 0, saveErrors: [], notes: [] };
  out.saveVisible = await nscm.subButtonVisible('Save');
  out.insertVisible = opt.mode === 'edit-save' ? false : await nscm.subButtonVisible('Insert');
  if (opt.mode === 'edit-save') out.notes.push('수정 저장 경로 강제(edit-save)');
  // 2026-11-20 T431(SCP0028 ES-5b4cd8e1 'Insert 후 행 증가 없음' 저장 왕복 FAIL): AS-IS Insert 진입점에 실행 문장이 없는 화면(InsertRow 빈 본문)은
  //   Insert 로 신규 행을 만드는 동작 자체가 AS-IS 에 없다. Insert 가 보여도 마커 행 경로를 고르지 않고 기존 행 수정 저장 경로로 잰다(근거 = asisInsertNoop · _trace D4 와 같은 규칙)
  let insertNoop = false;  // insertVisible 은 권한 대조(authcrud)에 그대로 쓴다
  if (out.insertVisible) {
    const mid1 = ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || nscm.curMenu || '').toUpperCase();
    const fd = screenFact(mid1); const na = factsCtx().na; if (na) out.notes.push(`AS-IS Insert 무동작 대조 ${na}`);
    const ep = path.join(fd, 'actions_entries.csv'), ap = path.join(fd, 'actions.csv');
    if (!na && mid1 && fs.existsSync(ep) && fs.existsSync(ap)) {
      const ents = parseCsv(fs.readFileSync(ep, 'utf8').replace(/^﻿/, ''));
      const nz = ents.some(z => /insert/i.test(z.entry || '')) ? asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8').replace(/^﻿/, '')), ents) : { noop: false, ref: '' };
      if (nz.noop) { insertNoop = true; out.notes.push(`AS-IS Insert 무동작(${nz.ref}) — Insert 마커 행 경로 대신 기존 행 수정 저장 경로`); }
    }
  }
  out.deleteVisible = await nscm.subButtonVisible('Delete');
  const callsBefore = nscm.calls.length;
  const countSave = () => { const c = nscm.calls.slice(callsBefore).filter(x => /SAVE|INS|UPD|DEL/i.test(x.btn)); out.saveCalls = c.length; return c; };
  // 2026-11-07 T154(SCP0122 authcrud): nscm.save() 의 calls 는 저장 구간의 모든 call-proc(SEARCH 포함) — 길이>0 으로 '저장 성공' 을 판정하면 SAVE 없이 SEARCH 만 있어도 saved=Y
  //   (사내 SCM_COM_SQL_LOG 18:56~19:10 SAVE 0건인데 saved=Y found=N → 'J2 재조회 후 신규 행 존재' 허위). SAVE 계열만 센다
  const saveOf = <T extends { btn: string; status: number }>(cs: T[]): T[] => cs.filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn));
  // D4 저장 왕복 기록(crud 시험만): 조회 본문은 편집 전 값, 스냅샷은 30초 안에 못 뜨면 기록하지 않음. DB 스냅샷 대상 표가 없는 화면(cleanup_spec.json)은 읽는 쪽도 쓰지 않으므로 남기지 않음
  const obs: { on: boolean; menu: string; search: string; item: unknown; a: Snap | null; b: Snap | null } = { on: false, menu: ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || nscm.curMenu || '').toUpperCase(), search: searchSig(nscm), item: null, a: null, b: null };
  obs.on = !!obs.menu && !opt.mode && !opt.onBeforeSave && /\.crud\.spec\.ts$/.test(info.file) && process.env.E2E_SAVE_OBS !== '0' && !process.env.CL_MUTATE && !process.env.CL_SELFTEST_BASE && !process.env.VERIFY_NO_SAVE && !process.env.CL_FAKE_SAVE;
  if (obs.on) try { fs.rmSync(saveObsFile(obs.menu), { force: true }); const sp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[obs.menu] || {}; obs.on = [...(sp.tables || []), ...(sp.unresolved_tables || [])].length > 0; } catch { obs.on = false; }
  const obsSnap = async (item: unknown): Promise<Snap | null> => { if (!item) return null; try { const { execFileSync } = await import('child_process'); return JSON.parse(execFileSync('python', [path.join(__dirname, '..', '..', 'Harness', 'verify', 'db_snapshot.py'), obs.menu, JSON.stringify(item)], { encoding: 'utf8', timeout: 30_000, maxBuffer: 64 * 1024 * 1024 })) as Snap; } catch { return null; } };
  // 2026-11-06: DOM 행 수만 보면 가상화 그리드가 아직 안 그려졌을 때 0(SCP0084 '조회 행 0' — 같은 실행의 다른 테스트는 10,274행) → 컨트롤 행 수와 큰 값
  const rows = Math.max(await nscm.gridRowCount(0), await probe.rowCount(nscm.page).catch(() => 0));

  if (!out.saveVisible) {
    out.mode = 'no-save';
    if (rows > 0) out.editable = await nscm.cellEditable(0);
    out.notes.push(`Save 비노출 · 편집기 ${out.editable == null ? '판정불가' : out.editable ? '열림' : '안 열림'}`);
    countSave(); annotate(info, out); return out;
  }

  if (!out.insertVisible || insertNoop) {
    // 셀 편집 저장형 — 값 변경 → Save → 재조회 확인 → 원복 Save → 재조회 확인(2026-10-20 사용자 승인: 접속 DB 에 수정 저장 후 원복)
    out.mode = 'edit-save';
    if (rows === 0) { out.notes.push('조회 행 0 — 편집/저장 검증 불가'); countSave(); annotate(info, out); return out; }
    // 편집 후보 = 화면이 편집 가능으로 표시한 셀(.wj-cell-editable). SCP0096 처럼 컬럼 정의 isReadOnly 가 전부 false 인 화면에서는 이것만이 신호다.
    //   값이 있는 셀 우선(빈 행은 입력이 막힌 화면이 많다), 같은 컬럼이면 위 행 우선. 없으면 컬럼 정의(readOnly 아님)로 보조
    // 2026-11-17 SCP0111(고정 18칸 1415/1543px = 92%): 고정 칸은 Wijmo 복제층(wj-frozen-clone)이 덮어 DOM nth 클릭이 시간 초과(시험 271s · 후보 24 × 약 10s)
    //   → 고정 폭이 가시 폭의 85% 를 넘으면 측정 동안 고정 해제(probe.unfreezeIfNeeded · 저장 세부 _verify.spec:1559 와 같은 처리). 기준 칸 = 마지막 칸(고정 영역 밖)
    { const metaU = await nscm.gridColumnsMeta(0).catch(() => null); const lastB = metaU && metaU.length ? metaU[metaU.length - 1].binding : '';
      if (lastB) { const uf = await probe.unfreezeIfNeeded(nscm.page, lastB).catch(() => null); if (uf?.did) { out.notes.push(`고정 ${uf.n}칸(${uf.fw}px) ≥ 가시 폭 ${uf.cw}px 의 85% → 측정 동안 고정 해제`); await nscm.page.waitForTimeout(300); } } }
    const headers = await nscm.gridHeaders(0);
    let ecs = await nscm.editableCells(0, 40);
    // 2026-11-06(SCP0084 조치 필요 1·2·3·16번 허위 FAIL 원인 실측): 편집 칸(MEMO)이 그리드 오른쪽 끝이라 가로 가상화로 DOM 에 안 그려져 후보 0개 →
    //   '컬럼 정의 기준 후보' 앞 8칸(편집 불가 LONG_TERM_TYPE 포함)을 저장 시험했다(실측 14:58 editable MEMO=true · LONG_TERM_TYPE=false).
    //   → 컬럼 정의 순서대로 실제 편집 개시(beginningEdit 통과)되는 첫 칸을 찾아 그 칸이 보이게 스크롤한 뒤 화면 편집 표시 셀을 다시 모은다
    if (!ecs.length) {
      const metaS = await nscm.gridColumnsMeta(0);
      for (const m of metaS || []) {
        if (m.readOnly || !m.binding) continue;
        if ((await probe.editable(nscm.page, 0, m.binding).catch(() => null)) !== true) continue;
        await probe.cellClasses(nscm.page, 0, m.binding).catch(() => null);  // scrollIntoView
        await nscm.page.waitForTimeout(300);
        ecs = await nscm.editableCells(0, 40);
        if (ecs.length) out.notes.push(`편집 표시 셀이 화면 밖 → 편집 개시되는 첫 칸 ${m.binding} 로 스크롤 후 후보 ${ecs.length}셀`);
        break;
      }
    }
    const byMeta = !ecs.length;  // 2026-11-06: 편집 표시 없이 컬럼 정의로 고른 후보 — 아래에서 실제 편집 개시(beginningEdit)로 한 번 더 거른다
    if (!ecs.length) { const meta = await nscm.gridColumnsMeta(0); const cols = meta ? meta.map((m, i) => (m.readOnly ? -1 : i)).filter(i => i >= 0).slice(0, 8) : [1, 2, 3]; const rl = nscm.grid(0).locator('.wj-cells .wj-row'); const n = Math.min(await rl.count(), 20); for (let r = 0; r < n; r++) { const t = (await rl.nth(r).locator('.wj-cell').allInnerTexts().catch(() => [] as string[])).map(s => s.trim()); for (const c of cols) ecs.push({ row: r, col: c, text: t[c] ?? '' }); } out.notes.push('wj-cell-editable 없음 → 컬럼 정의 기준 후보'); }
    // 2026-11-06 T64: 저장 키 컬럼(cleanup_spec keys)은 편집 대상에서 뺀다 — 키를 바꾸면 업무 중복 검증에 막히거나 복원기가 못 따라가 사내 DB 에 남는다
    const exK = new Set((opt.excludeBindings || []).map(s => s.toUpperCase()));
    // 2026-11-07 T131: 컬럼 메타 조회는 DOM 순번(c.col)이 아니라 실제 컬럼 인덱스(c.colIdx · 가로 가상화)로 — SCP0084 MEMO 를 LEVEL_2_NAME 으로 오인한 허위 FAIL·원복 실패
    const mi = (c: { col: number; colIdx?: number }) => (typeof c.colIdx === 'number' && c.colIdx >= 0 ? c.colIdx : c.col);
    if (exK.size) { const metaK = await nscm.gridColumnsMeta(0); const before = ecs.length; ecs = ecs.filter(c => !exK.has(String((metaK && metaK[mi(c)] ? metaK[mi(c)].binding : '') || '').toUpperCase())); if (ecs.length < before) out.notes.push(`저장 키 컬럼 제외 ${before - ecs.length}셀`); }
    // 값 있는 칸 우선 · 없으면 빈 칸도(2026-11-06 사용자 지시 — 입력·저장 후 지워서 저장까지 왕복. 종전 2026-10-31 SCP0028 빈칸 제외 규칙 대체)
    const valued = ecs.filter(c => c.text !== ''); let ordered = (valued.length ? valued : ecs).slice(0, 24); if (!valued.length && ecs.length) out.notes.push('값 있는 편집 칸 없음 — 빈 칸 왕복');
    // 2026-11-19 SSP0014 미검증 해소(T349): 필수 칸(공용 그리드 설정)이 빈 행을 고치면 저장이 '[필수] 입력' 안내에 막혀 저장 시험이 안 된다(첫 행 USER_ID 빈 값 실측) →
    //   필수 칸이 채워진 행의 후보를 앞으로. 그런 행이 화면 앞쪽에 없으면 필수 칸이 채워진 첫 기존행으로 스크롤해 그 행 후보를 다시 모은다
    { const vrQ = async () => (await nscm.page.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const g = el && el['$WJ-CTRL']; const vr = g && g.viewRange; return vr && vr.row > 0 ? vr.row : 0; })()`).catch(() => 0)) as number;
      const rq = await probe.requiredColumns(nscm.page);
      if (rq.length) {
        let vr = await vrQ(); const okRow = new Map<number, boolean>(); const isOk = async (r: number) => { if (!okRow.has(r)) okRow.set(r, await probe.requiredFilled(nscm.page, vr + r)); return okRow.get(r)!; };
        let good: typeof ordered = []; for (const c of ordered) if (await isOk(c.row)) good.push(c);
        if (!good.length) { const fr = await probe.findRow(nscm.page, 'existing'); if (fr && fr.row > 0) { await probe.cellClasses(nscm.page, fr.row, rq[0]).catch(() => null); await nscm.page.waitForTimeout(400); vr = await vrQ(); okRow.clear(); const ecs2 = await nscm.editableCells(0, 40); const v2 = ecs2.filter(c => c.text !== ''); const all2 = (v2.length ? v2 : ecs2); for (const c of all2) if (await isOk(c.row)) good.push(c); if (good.length) out.notes.push(`필수 칸(${rq.join(',')}) 채워진 기존행 r${fr.row} 로 스크롤 후 후보 ${good.length}셀`); } }
        if (good.length) { const rest = ordered.filter(c => !good.includes(c)); ordered = [...good, ...rest].slice(0, 24); if (good.length < ordered.length) out.notes.push(`필수 칸(${rq.join(',')}) 채워진 행 후보 ${good.length}셀 우선`); }
        else out.notes.push(`필수 칸(${rq.join(',')}) 채워진 행 없음 — 종전 후보`);
      } }
    if (!ordered.length) { out.editable = false; out.notes.push('편집 가능 셀 없음'); countSave(); annotate(info, out); return out; }
    const S: { col: number; colIdx: number; row: number; orig: string; nv: { next: string; restore: string } | null; key: string; binding: string; item0: Record<string, unknown> | null; changed: string[] } = { col: -1, colIdx: -1, row: -1, orig: '', nv: null, key: '', binding: '', item0: null, changed: [] };
    const metaB = byMeta ? await nscm.gridColumnsMeta(0) : null;
    for (const c of ordered) {
      // 2026-11-06(SCP0084 조치 필요 1·2·3·16번 허위 FAIL): 컬럼 정의 후보는 화면 beginningEdit 가 막는 칸(공용 DataGrid INPUT_TP_CD='S' 잠금)일 수 있다 —
      //   그 칸에 글자를 넣어도 저장 대상(CRUD_TYPE)이 되지 않아 '수정한 내용이 없습니다' 로 끝나 저장 FAIL 로 오판했다 → 실제 편집 개시가 안 되는 칸은 건너뛴다
      if (byMeta && metaB && metaB[mi(c)]?.binding) {
        const vr0 = await nscm.page.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const g = el && el['$WJ-CTRL']; const vr = g && g.viewRange; return vr && vr.row > 0 ? vr.row : 0; })()`).catch(() => 0) as number;
        const ed = await probe.editable(nscm.page, vr0 + c.row, metaB[mi(c)].binding).catch(() => null);
        if (ed === false) { out.notes.push(`편집 개시 안 됨 제외 ${metaB[mi(c)].binding}`); continue; }
      }
      let cand = nextValue(c.text);
      // T349: 팝업 입력 칸(FPModal·FPTextModal)은 등록 값만 저장된다 — 같은 칸 다른 행의 실제 값으로 바꾸고 원값으로 복원
      { const metaP = await nscm.gridColumnsMeta(0).catch(() => null); const bP = metaP && metaP[mi(c)] ? metaP[mi(c)].binding : ''; if (bP && await probe.popupColumn(nscm.page, bP)) { const ov = await probe.otherColumnValue(nscm.page, bP, c.text, 5000, [...precheckHints.bad], [...precheckHints.ok]); if (ov) { cand = { next: ov, restore: c.text }; out.notes.push(`팝업 입력 칸 ${bP}: 다른 행 실제 값 '${ov}' 로 시험`); } } }
      // T74 · 2026-11-07 T143: 행 데이터(dataItem)를 입력 전후로 항상 읽어, 실제로 바뀐 binding 으로 편집 컬럼을 확정한다 — chain6b SCP0084 F1 은 MEMO 에 입력·저장(요청 memo:"1")했는데
      //   메타 순번으로 고른 이름이 PIC 이어서 '재조회 미반영' 허위 FAIL + 원복 입력 실패(PIC) → MEMO '1' 이 사내 DB 에 남았다(14:11 실측 UPDATE 093139)
      const kb = (await probe.rowItem(nscm.page, c.row).catch(() => null)) as Record<string, unknown> | null;
      try { await nscm.setCell(c.row, c.col, cand.next, 0); } catch { await nscm.page.keyboard.press('Escape').catch(() => undefined); continue; }
      // 2026-11-06 T74: 이 칸 입력이 같은 행의 저장 키를 바꾸면(연동 칸) 실저장하지 않는다 — 재조회로 입력을 버리고 다음 후보
      let bindHit = ''; let chNow: string[] = [];
      if (kb) { const ka = (await probe.rowItem(nscm.page, c.row).catch(() => null)) as Record<string, unknown> | null; const chAll = ka ? Object.keys(ka).filter(k => !/^(CRUD_TYPE|_SEL|ROW_STATUS|STATUS|_ROW_INDEX)$/i.test(k) && String(kb[k] ?? '') !== String(ka[k] ?? '')) : []; const ch = chAll.filter(k => exK.size && exK.has(k.toUpperCase())); if (ch.length) { out.notes.push(`저장 키 연동 칸 제외(${ch.join(',')})`); await nscm.search().catch(() => undefined); await nscm.clearDialogs().catch(() => undefined); continue; } chNow = chAll; if (chAll.length === 1) bindHit = chAll[0]; }
      let after = (await (await nscm.gridCell(c.row, c.col, 0)).innerText().catch(() => '')).trim();
      // 2026-11-20 T432(SCP0028 V-4121e73d '저장 후 재조회에 수정값이 없음 — 허위 성공 의심'): 숫자 칸에 '12801' 을 쳤는데 글자가 빠져 '1'·'12'·'1280' 이 들어갔다(저장 요청 lotSize 실측).
      //   종전엔 표시값이 원값과 다르기만 하면 입력 성공으로 보고 기대값 '12801' 로 재조회를 대조해 FAIL 로 적었다 → 숫자 칸은 표시값이 입력값과 같아야 채택.
      //   다르면 typeCell(키보드 확인 + 편집기 주입)로 한 번 더 넣고, 그래도 다르면 재조회로 입력을 버리고 다음 후보(저장하지 않음)
      const nrmN = (x: string) => x.replace(/,/g, '').trim();
      if (after !== c.text && after !== '' && /^-?[\d,]+(\.\d+)?$/.test(cand.next) && nrmN(after) !== nrmN(cand.next)) {
        const metaT = await nscm.gridColumnsMeta(0).catch(() => null); const bT = metaT && metaT[mi(c)] ? metaT[mi(c)].binding : '';
        const vrT = await nscm.page.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const g = el && el['$WJ-CTRL']; const vr = g && g.viewRange; return vr && vr.row > 0 ? vr.row : 0; })()`).catch(() => 0) as number;
        const tc = bT ? await typeCell(nscm, vrT + c.row, bT, cand.next).catch(e => ({ ok: false, how: `예외 ${String(e).slice(0, 60)}` })) : { ok: false, how: '칸 이름 없음' };
        const after2 = (await (await nscm.gridCell(c.row, c.col, 0)).innerText().catch(() => '')).trim();
        if (!tc.ok || nrmN(after2) !== nrmN(cand.next)) { out.notes.push(`[입력 경로 실패] ${bT || 'col' + c.col} '${cand.next}' 입력 → 표시 '${after}'(글자 누락) · 재입력(${tc.how}) → '${after2}' — 입력 버리고 다음 후보(T432)`); await nscm.search().catch(() => undefined); await nscm.clearDialogs().catch(() => undefined); continue; }
        out.notes.push(`입력 글자 누락 '${after}' → 재입력(${tc.how}) '${after2}'(T432)`); after = after2;
      }
      if (after !== c.text && after !== '') { S.col = c.col; S.colIdx = mi(c); S.row = c.row; S.orig = c.text; S.nv = cand; S.key = await nscm.rowKey(c.row); S.binding = bindHit; S.item0 = kb; S.changed = chNow; break; }
      await nscm.page.keyboard.press('Escape').catch(() => undefined);
    }
    const col = S.col, row = S.row, orig = S.orig, key = S.key; let nv = S.nv;
    out.editable = col >= 0;
    if (col < 0 || !nv) { out.notes.push(`편집 가능 셀 ${ordered.length}개 시도 — 값이 바뀌는 셀 없음`); countSave(); annotate(info, out); return out; }
    const colIdx = S.colIdx >= 0 ? S.colIdx : col;  // T131: 메타 조회는 실제 컬럼 인덱스로
    const metaN = await nscm.gridColumnsMeta(0); const metaName = (metaN && metaN[colIdx] ? (metaN[colIdx].binding || metaN[colIdx].header) : '') || headers[colIdx] || String(col);
    const colName = S.binding || metaName;  // T143: 입력으로 실제 바뀐 binding 이 정본 — 메타 순번 이름과 다르면 기록
    if (S.binding && S.binding !== metaName) out.notes.push(`편집 컬럼 = 행 데이터 변화로 확정 ${S.binding}(메타 순번 이름 ${metaName} 아님 · T143)`);
    const t0 = Date.now(); const T = (m: string) => out.notes.push(`[${Math.round((Date.now() - t0) / 1000)}s] ${m}`);
    const cellOf = async (r: number) => ((await nscm.grid(0).locator('.wj-cells .wj-row').nth(r).locator('.wj-cell').allInnerTexts().catch(() => [] as string[]))[col] ?? '').trim();
    const same = (a: string, b: string) => a === b || a.replace(/,/g, '') === b.replace(/,/g, '');
    // 재조회 직후 그리드가 아직 다시 그려지기 전이면 셀이 '' 로 읽힌다(2026-10-20 실측) → 키 행이 나타나고 값이 채워질 때까지 최대 15s 폴링
    const readAfterSearch = async (fallbackRow: number) => { for (let k = 0; k < 30; k++) { const r = await nscm.findRowByKey(key); if (r >= 0) { const v = await cellOf(r); if (v !== '') return { r, v }; } await nscm.page.waitForTimeout(500); } const r = Math.max(await nscm.findRowByKey(key), fallbackRow); return { r, v: await cellOf(r) }; };
    try {
      // 2) 저장 → 재조회 → 같은 행(키 셀 3개)에서 반영 확인
      // 저장 전에 행 전체 값으로 식별 문자열을 잡는다(수정 컬럼 제외)
      const identEx = identExclude(colName, Object.keys((S.item0 as Record<string, unknown> | null) || {}));  // T534: 시험 칸 + 연동 칸(USER_ID → USER_NAME)
      const dataRow = await nscm.page.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c) return ${row}; const vr = c.viewRange; return (vr && vr.row > 0 ? vr.row : 0) + ${row}; })()`) as number;
      const identity = await probe.rowIdentity(nscm.page, dataRow, identEx);
      if (opt.onBeforeSave) await opt.onBeforeSave(dataRow);  // 저장 전 DB 스냅샷(원복 전 비교용 · 2026-10-31)
      if (obs.on) { info.setTimeout(info.timeout + 60_000); obs.item = await probe.rowItem(nscm.page, dataRow).catch(() => null); obs.a = await obsSnap(obs.item); }  // D4
      // 2026-11-09 T175(SSP0024 15:11 실저장 미기록): edit-save 실저장도 편집 전 행을 touched_rows 에 남긴다 — 종전엔 cellRoundTrip·realsave 만 기록해
      //   restore_touched 기준 시각이 첫 저장보다 늦어(15:12:10) 15:11 저장의 이력(_H) 2행을 못 찾았다
      if (S.item0) recordTouched(S.item0, new Date(Date.now() - 3_000 - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 19));
      T('수정 입력 완료'); let s1 = await nscm.save(); T('저장 응답 ' + (s1.calls.length ? s1.calls.map(c => c.btn + ':' + c.status + (c.req ? ' 요청=' + c.req.replace(/\s+/g, ' ').slice(0, 180) : '') + (c.res ? ' 응답=' + c.res.slice(0, 120) : '')).join(' | ') : 'call-proc 없음') + (s1.message ? ' 알림=' + s1.message.slice(0, 80) : ''));
      // 2026-11-20 T372(SSP0014 ES-de56f621 'USER_ID → njlilian · 저장 응답 USER_CHECK:200 · SAVE call-proc 없음'): 팝업 입력 칸 시험 값이 저장 전 검증(SAVE 류 아닌 호출 + 업무 검증 알림)에 막히면
      //   저장 경로를 잰 것이 아니다 → 검증 응답이 통과시킨 값으로 같은 행 값을 바꿔 최대 2번 다시 저장한다(행은 아직 편집 상태 · 재조회 없음)
      for (let k = 0; k < 2 && nv && s1.preCheckOnly && classifyNoCall(s1.message || '') === 'VALIDATION' && await probe.popupColumn(nscm.page, colName); k++) {
        notePrecheck(s1.calls, nv.next, s1.message || '', S.item0); const ov2 = await probe.otherColumnValue(nscm.page, colName, orig, 5000, [...precheckHints.bad, nv.next], [...precheckHints.ok]); if (!ov2) break;
        T(`저장 전 검증 차단 '${nv.next}'(${(s1.message || '').slice(0, 60)}) → '${ov2}' 재시도`);
        if (!(await typeCell(nscm, dataRow, colName, ov2)).ok) { T(`재시도 입력 실패 ${colName}`); break; }
        nv = { next: ov2, restore: nv.restore }; s1 = await nscm.save(); T('저장 응답 ' + (s1.calls.length ? s1.calls.map(c => c.btn + ':' + c.status).join(' | ') : 'call-proc 없음') + (s1.message ? ' 알림=' + s1.message.slice(0, 80) : ''));
      }
      // T782(2026-12-01 SCP0028 F1·F2·F4·F6 '표본 값이 저장 전 검증에 막힘 — Increment은 Lot Size 보다 클 수 없습니다' · ES-9df30e6a): 숫자 칸 시험 값(원값 + 1)이 다른 칸과의 크기 검증에 막히고
      //   저장 요청이 없으면 저장 경로를 잰 것이 아니다 → 같은 행에서 원값 - 1, 원값 - 2(1 이상) 로 바꿔 다시 저장(saveprobe cellRoundTrip 의 '+1 차단 → -1' 과 같은 방법)
      if (nv && /^-?\d+$/.test(nv.restore)) for (const d of [1, 2]) {
        const n0: number = Number(nv.restore); if (s1.calls.length || classifyNoCall(s1.message || '') !== 'VALIDATION' || n0 - d < 1) break;
        const alt: string = String(n0 - d); T(`업무 검증 차단 '${nv.next}'(${(s1.message || '').replace(/\s+/g, ' ').slice(0, 60)}) → '${alt}' 재시도`); await nscm.clearDialogs().catch(() => undefined);
        const ta = await typeCell(nscm, dataRow, colName, alt); if (!ta.ok) { T(`재시도 입력 실패 ${colName}(${ta.how})`); break; }
        { const kz = (await probe.rowItem(nscm.page, dataRow).catch(() => null)) as Record<string, unknown> | null; const i0 = (S.item0 || {}) as Record<string, unknown>; const side = kz ? Object.keys(kz).filter(k => !/^(CRUD_TYPE|_SEL|ROW_STATUS|STATUS|_ROW_INDEX)$/i.test(k) && k !== colName && k in i0 && String(i0[k] ?? '') !== String(kz[k] ?? '')) : ['행 읽기 실패']; if (side.length) { T(`재시도 중단 — 다른 칸도 바뀜(${side.slice(0, 4).join(',')}) · 원복 대상이 아니라 저장하지 않음`); break; } }
        nv = { next: alt, restore: nv.restore }; s1 = await nscm.save(); T('저장 응답 ' + (s1.calls.length ? s1.calls.map(c => c.btn + ':' + c.status + (c.req ? ' 요청=' + c.req.replace(/\s+/g, ' ').slice(0, 180) : '') + (c.res ? ' 응답=' + c.res.slice(0, 120) : '')).join(' | ') : 'call-proc 없음') + (s1.message ? ' 알림=' + s1.message.slice(0, 80) : ''));
      }
      if (nv && s1.preCheckOnly && classifyNoCall(s1.message || '') === 'VALIDATION') { notePrecheck(s1.calls, nv.next, s1.message || '', S.item0); out.notes.push(`[업무 검증 차단] 저장 전 검증 호출(${s1.calls.map(c => c.btn).join(',')})에서 멈춤 — 저장 요청 없음 · 알림 '${(s1.message || '').slice(0, 80)}'`); }
      { const sc = saveOf(s1.calls); out.saved = !ERR.test(s1.message || '') && sc.every(c => c.status < 400) && sc.length > 0;
      if (!out.saved) out.saveErrors.push(`SAVE: ${s1.message || (sc.length ? sc.map(c => `${c.btn} HTTP ${c.status}`).join(',') : 'SAVE call-proc 없음')}`); }
      if (opt.onAfterSave) await opt.onAfterSave(out.saved);
      if (obs.on && out.saved && obs.a) obs.b = await obsSnap(obs.item);  // D4 원복 저장 전
      await nscm.search(); T('재조회');
      // 행 전체 값으로 같은 행을 찾는다 — 유일하지 않으면 원복하지 않는다(다른 행 덮어쓰기 방지, 2026-10-31)
      await nscm.page.waitForTimeout(800); await probe.waitRows(nscm.page, 30_000).catch(() => undefined);
      let hits1 = identity ? await probe.findRowsByIdentity(nscm.page, identity, identEx) : [];
      // 2026-11-10 T179(SCP0033 F1 허위 FAIL): 수정 칸의 사본 칸(AS-IS SP 'VALID_YN AS S_VALUE_YN' · TO-BE S_VALID_YN)이 저장과 함께 바뀌어
      //   저장 전 식별 값과 정확히 같은 행이 0건 → '재조회 미반영' 으로 오판. 정확 일치 0건이면 식별 값이 2칸 이내만 다른 유일한 행을 그 행으로 본다(차이 칸 기록)
      if (identity && hits1.length === 0) { const near = await probe.findRowNear(nscm.page, identity, identEx, 2).catch(() => null); if (near) { hits1 = [near.row]; out.notes.push(`행 식별 정확 일치 0 → 근접 일치 r${near.row}(저장으로 함께 바뀐 칸: ${near.diff.join(', ') || '없음'})`); } }
      if (hits1.length !== 1) { out.notes.push(`행 식별 ${hits1.length}건(1건이어야 함) — 재조회 대조·원복 중단${out.saved ? ' · ⚠ 저장은 됨: 수동 원복 필요 [' + colName + ' 원값 ' + orig + ']' : ''}`); out.found = false; out.lost = out.saved; out.restored = !out.saved; countSave(); annotate(info, out); return out; }
      const r1 = hits1[0]; T('행 찾기 ' + r1);
      const v1 = (await probe.displayText(nscm.page, r1, colName)) ?? ''; out.found = same(v1, nv.next); out.updated = out.found;
      out.notes.push(`행 [${key}] ${colName}: '${orig}' → '${nv.next}' 저장 ${out.saved ? '성공' : '실패'} · 재조회 값 '${v1}' ${out.found ? '반영 확인' : '미반영'}`);
      // 3) 원복 저장 → 재조회 → 복원 확인
      if (!out.saved) { out.restored = same(v1, orig) || !saveOf(nscm.calls.slice(callsBefore)).length; /* T782: 저장 요청이 0건이면 DB 는 그대로(화면에 남은 편집 값만 다름) */ out.notes.push(`저장 요청 없음/실패 — 원복 저장 생략 · 재조회 값 '${v1}' ${out.restored ? '원값 그대로' : '⚠ 원값과 다름'}`); countSave(); annotate(info, out); return out; }
      // 2026-11-07 T157(SCP0127 F6 'RESTORE: _수정한 내용이 없습니다.'): 수정은 키보드(setCell)로 넣고 원복만 편집기 주입(setByEditor)으로 넣어 화면이 변경으로 인식하지 못했다(저장 수집 0건) →
      //   원복도 사용자와 같은 키보드 입력(typeCell · 콤보만 편집기)을 먼저, 편집기 주입은 대체 경로. T156: 날짜 칸 InputDate 'Date expected' 도 같은 대체로 흡수
      // 2026-11-25 T555: 원값이 '/'·'-'·'' 이고 콤보 후보에 없으면 칸 비우기로 원복(restoreCell)
      if (!(await restoreCell(nscm, r1, colName, nv.restore)).ok && !(await probe.setByEditor(nscm.page, r1, colName, nv.restore))) throw new Error(`원복 입력 실패 r${r1} ${colName}`); T('원복 입력');
      const s2 = await nscm.save(); T('원복 저장 응답'); const sc2 = saveOf(s2.calls); const ok2 = !ERR.test(s2.message || '') && sc2.every(c => c.status < 400) && sc2.length > 0;
      if (!ok2) out.saveErrors.push(`RESTORE: ${s2.message || 'SAVE call-proc 없음'}`);
      await nscm.search();
      await nscm.page.waitForTimeout(800); await probe.waitRows(nscm.page, 30_000).catch(() => undefined);
      let hits2 = await probe.findRowsByIdentity(nscm.page, identity, identEx);
      // T534(SSP0014 V-244ceb9e '원복 저장 성공 · 재조회 값 (행 식별 0건)'): 원복 뒤에도 정확 일치 0건이면 수정 뒤 찾기와 같은 근접 일치(2칸 이내 · 유일)로 찾고 달라진 칸을 남긴다
      if (identity && hits2.length === 0) { const near = await probe.findRowNear(nscm.page, identity, identEx, 2).catch(() => null); if (near) { hits2 = [near.row]; out.notes.push(`원복 뒤 행 식별 정확 일치 0 → 근접 일치 r${near.row}(달라진 칸: ${near.diff.join(', ') || '없음'})`); } }
      const v2 = hits2.length === 1 ? (await probe.displayText(nscm.page, hits2[0], colName)) ?? '' : `(행 식별 ${hits2.length}건)`; out.restored = hits2.length === 1 && (same(v2, orig) || (emptyLike(orig) && sameRestore(v2, orig)));  // T555 '/' ↔ ''
      out.notes.push(`원복 '${orig}' 저장 ${ok2 ? '성공' : '실패'} · 재조회 값 '${v2}' ${out.restored ? '복원 확인' : '미복원 — 수동 확인 필요'}`);
    } catch (e) {
      out.notes.push(`예외: ${String(e).split('\n')[0].slice(0, 160)}`); out.restored = false;
      // 저장은 됐는데 복원 전에 끊긴 경우 — 앞 칸 키로 찾아 넣으면 다른 행을 덮어쓸 수 있어 자동 재시도하지 않는다(2026-10-31). 원값을 보고해 수동 원복
      if (out.saved && !out.restored) out.notes.push(`⚠ 수동 원복 필요 — 행 [${key}] ${colName} 원값 '${orig}'`);
    }
    countSave(); annotate(info, out);
    if (obs.on && obs.a && obs.b && obs.search && out.saved && out.found && out.restored && !out.lost && !out.saveErrors.length && S.changed.length) {  // D4 저장 왕복 기록
      const rec: SaveObs = { menu: obs.menu, user: nscm.curUser, at: new Date().toISOString(), search: obs.search, binding: colName, changed: S.changed, out, snapA: obs.a, snapB: obs.b,
        calls: saveOf(nscm.calls.slice(callsBefore)).map(c => ({ sheet: c.sheet, btn: c.btn, status: c.status, req: c.req, res: c.res, body: c.body })) };
      try { fs.mkdirSync(path.dirname(saveObsFile(obs.menu)), { recursive: true }); fs.writeFileSync(saveObsFile(obs.menu), JSON.stringify(rec), 'utf8'); } catch { /* 기록 실패 = 읽는 쪽이 종전대로 저장 왕복 */ }
    }
    return out;
  }

  // Insert 가 있는 화면: 마커 행 C → R → U → D, 어떤 경우에도 마커 행 정리
  out.mode = 'insert';
  const grid = nscm.grid(0);
  const rowsLoc = () => grid.locator('.wj-cells .wj-row');
  // 2026-11-08 T168(SCP0122 4차 실측): 마커 텍스트가 비영속 칸에 들어가면 저장 뒤 재조회에서 행을 못 찾아(found=N) 정리(Delete)도 못 해 사내 DB 잔존(PG0014/A001/8) →
  //   채운 필수 칸 값들(이름·순번 …)을 시그니처로 보조 식별한다: 마커 텍스트 → 없으면 시그니처 값이 전부 들어 있는 행(2개 이상 값일 때만 · 숫자 하나로는 식별하지 않는다)
  const sig: string[] = [];
  let tSave0 = 0, delCalls = 0;  // T640 정리 위임: 마커 저장 시작 시각 · 화면 삭제가 보낸 저장 요청 수
  const findMark = async (m: string) => {
    const n = await rowsLoc().count(); const texts: string[] = [];
    for (let i = 0; i < n; i++) { const t = await rowsLoc().nth(i).innerText().catch(() => ''); texts.push(t); if (t.includes(m)) return i; }
    const sg = sig.filter(s => s && s.trim());
    if (sg.length >= 2) for (let i = 0; i < texts.length; i++) if (sg.every(s => texts[i].includes(s))) return i;
    return -1;
  };
  const headers = await nscm.gridHeaders(0);
  const keyCols: string[] = plan.keyColumns || [];
  // 마커 컬럼: plan.keyColumns → 없으면 Remark/Comment/Desc 류 텍스트 컬럼 → 없으면 메타상 편집 가능한 첫 컬럼 → 0
  //   (2026-10-26 SCP0007: 0번 컬럼 DIVISION_ID 가 Division 단일 조회 시 신규행에서 자동세팅+잠금이라 더블클릭이 5초 타임아웃 — 허위 FAIL)
  const metaCols = await nscm.gridColumnsMeta(0);
  const remarkCol = headers.findIndex(h => /remark|comment|desc|memo|비고/i.test(h));
  // T545(2026-11-25 SCP0005 F1 2행): 첫 편집 가능 칸을 컬럼 정의 readOnly 로만 골라 ROUTE_ID(DB 메타 input_tp_cd 'S' · 화면이 beginningEdit 로 잠그는 서버 채번 키 · 고정 열)에 마커를 넣으려다 실패했다.
  //   메타 'S'(조회 전용) 칸을 빼고, 마커 문자열이 그대로 남는 일반 문자 칸(콤보·팝업·숫자·날짜·셀 템플릿 아님)을 먼저 고른다. 없으면 종전 기준
  const menuS = ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || nscm.curMenu || '').toUpperCase();
  // 2026-11-25 T557(SCP0005 ES-836708a8·ES-88905017 '[Trans Mode] 값은 필수 입력 항목입니다' · 필수 칸 채움에 TRANSPORT_MODE 없음): 'S' 칸을 프로그램 전체 시트에서 모아
  //   팝업 시트 'route'(전 칸 'S' · LT_TYPE·FROM_COUNTRY·PRIORITY·D_PORT_NAME…)가 본 그리드 'Distribution Route' 의 편집 칸을 'S' 로 덮었다 → 일반 문자 칸 0개 →
  //   마커 칸이 'S' 가 아닌 첫 칸 TRANSPORT_MODE(콤보)로 잡혀 필수 채움에서 빠지고 마커 문자열은 콤보가 거부했다. 그리드 칸과 가장 많이 겹치는 시트 1개만 본다(sheetOfGrid)
  const sheetRows = (() => { try { const f = path.join(__dirname, '..', '..', '..', 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'); return menuS && fs.existsSync(f) ? parseCsv(fs.readFileSync(f, 'utf8')).filter(r => (r.program_id || '').toUpperCase() === menuS) : []; } catch { return [] as Record<string, string>[]; } })();
  const gridBinds = (metaCols || []).map(m => m.binding).filter(Boolean);
  const sOnly = sheetCols(sheetRows, gridBinds, 'S');
  const popCol = new Set<string>(); for (const m of metaCols || []) if (m.binding && await probe.popupColumn(nscm.page, m.binding).catch(() => null)) popCol.add(m.binding);
  const plainText = metaCols ? metaCols.findIndex(m => !m.readOnly && !sOnly.has(m.binding) && !popCol.has(m.binding) && !m.hasMap && !m.cellTemplate && ![2, 3, 4].includes(m.dataType)) : -1;
  const firstEditable = plainText >= 0 ? plainText : metaCols ? metaCols.findIndex(m => !m.readOnly && !sOnly.has(m.binding)) : -1;
  const targetCol = Math.max(keyCols.length ? headers.findIndex(h => h.toLowerCase() === keyCols[0].toLowerCase()) : remarkCol >= 0 ? remarkCol : firstEditable, 0);
  try {
    const before = await rowsLoc().count();
    const ctl0 = await probe.rowCount(nscm.page).catch(() => -1);
    await nscm.clickInsert();
    await nscm.page.waitForFunction((n: number) => document.querySelectorAll('.wj-flexgrid .wj-cells .wj-row').length > n, before, { timeout: 10_000 }).catch(() => undefined);
    // 2026-11-18 SCP0111 ES-0af2f16b(실측 DOM 행 37 → 37 · 그리드 행 1259 → 1260): 행이 많으면 그리드는 보이는 행만 그린다(가상화) → 화면에 그려진 행 수로는 Insert 성공을 못 본다.
    //   그리드 행 수(control rows)가 늘었는지도 본다
    const domUp = (await rowsLoc().count()) > before; const ctl1 = await probe.rowCount(nscm.page).catch(() => -1);
    out.inserted = domUp || (ctl0 >= 0 && ctl1 > ctl0);
    // 2026-11-18: 정리 경로가 없는 화면(cleanup_spec mode=editonly — 기존 행 수정·원복만 정의 · 저장된 신규 행을 지울 키·SP 없음)은 마커 행을 저장하면 사내 DB 에 남는다
    //   (restore_touched 는 수정 기록 시각 뒤 기본 계정이 만든 행만 지움 · 다른 계정·기록 전 저장은 못 지움) → 행 추가까지만 재고 저장 시험은 보류(미검증 사유를 남긴다)
    const mid0 = ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || '').toUpperCase();
    const editOnly = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[mid0]?.mode === 'editonly'; } catch { return false; } })();
    if (!out.inserted) { out.notes.push('Insert 후 행 증가 없음'); }
    else if (editOnly) { out.notes.push(`Insert 행 추가 확인(그리드 행 ${ctl0} → ${ctl1}${domUp ? '' : ' · 화면에 그려진 행 수는 같음(가상화)'}) · [측정 보류: 신규 행 저장 정리 경로 없음] cleanup_spec ${mid0} mode=editonly — 마커 행 저장 시험 안 함`); }
    else {
      // 신규 행 = 맨 위 또는 맨 아래 — 비어 있는 행을 찾는다
      const n = await rowsLoc().count(); let ri = -1;
      for (const cand of [0, n - 1]) { const t = (await rowsLoc().nth(cand).innerText().catch(() => '')).replace(/\s+/g, ''); if (!t) { ri = cand; break; } }
      // 2026-11-18: 빈 행을 못 찾으면(신규 행에 기본값이 들어가는 화면 · 가상화로 화면 밖) 그리드에서 CRUD_TYPE='I' 행을 찾아 보이게 한 뒤 그려진 행 순번을 구한다.
      //   종전엔 0번(기존 행)에 마커를 넣을 수 있었다 — 못 찾으면 기존 행을 건드리지 않고 멈춘다
      if (ri < 0) {
        const nr = await probe.findRow(nscm.page, 'new').catch(() => null);
        if (nr) {
          await nscm.page.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.scrollIntoView(${nr.row}, -1); })()`).catch(() => undefined); await nscm.page.waitForTimeout(400);
          // 2026-11-26 R240(VMO 20261126153055_SELF_3): 400ms 뒤 셀이 아직 안 그려졌으면 -1 → 실저장 시험 중단. 최대 10회 다시 그린 뒤 읽음. 끝까지 없으면 -1(아래 중단 유지)
          ri = await nscm.page.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c) return -1; const ci0 = c.columns.findIndex(x => x.visible !== false); const ci = ci0 < 0 ? 0 : ci0; let el = c.cells.getCellElement(${nr.row}, ci); for (let k = 0; k < 10 && !el; k++) { try { c.scrollIntoView(${nr.row}, ci); c.refresh(false); } catch { /* 다시 그리기 실패는 다음 회차에서 */ } await new Promise(r => requestAnimationFrame(r)); await new Promise(r => setTimeout(r, 120)); el = c.cells.getCellElement(${nr.row}, ci); } if (!el) return -1; const row = el.closest('.wj-row'); return row ? [...c.hostElement.querySelectorAll('.wj-cells .wj-row')].indexOf(row) : -1; })()`).catch(() => -1) as number;
        }
      }
      if (ri < 0) throw new Error('신규 행 위치를 찾지 못함(빈 행 없음 · 그리드 CRUD_TYPE=I 행의 화면 위치 미확인) — 기존 행을 건드리지 않고 중단');
      // 2026-11-09 T176: AS-IS 선행 칸(cell_prereq.csv · 예 Division)을 먼저 채운다 — 비우면 다른 칸 입력이 '먼저 선택' 안내로 막혀 마커 저장이 실패한다
      { const mid = ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || '').toUpperCase(); const nq = await probe.findRow(nscm.page, 'new'); if (mid && nq) { const pl = await fillPrereq(nscm.page, mid, nq.row, { isNew: true }); if (pl.length) out.notes.push(`선행 칸 채움(T176) ${pl.join(' · ')}`); } }
      // 2026-11-08 T166(SCP0122 J2 실측 '[Act. Seq] 값은 필수 입력 항목입니다.' → 17:4x 2차 실측 '신규 입력 데이터 중 중복된 데이터' — 연동 콤보(OPMZ_ACTV_NAME→CD)가 키를 기존 값으로 바꿈 → 필수 칸을 먼저 채우고 마커(키)는 마지막에 넣어 덮는다): 마커 행이 keyColumns 만 채워 필수(M) 컬럼 화면 검증에 막혀 허용 계정 CRUD 를 재지 못했다 →
      //   TO-BE 메타(sheet_columns.csv input_tp_cd=M)와 그리드 바인딩을 대조해 비어 있는 필수 칸을 채운다: 콤보 = 첫 후보 · 숫자 = '1' · 날짜 = 오늘 YYYYMMDD · 문자 = 마커. 채운 칸은 노트에 남긴다
      try {
        const menuId = ((plan as { menuId?: string }).menuId || process.env.VERIFY_ID || '').toUpperCase();
        const metaFile = path.join(__dirname, '..', '..', '..', 'Doc', 'tobefacts', 'db', 'sheet_columns.csv');
        // 2026-11-25 T557: 'M' 도 그리드와 겹치는 시트 1개에서만(다른 시트의 'M' 이 본 그리드 칸을 필수로 만들지 않게)
        const req = menuId && fs.existsSync(metaFile) ? sheetCols(parseCsv(fs.readFileSync(metaFile, 'utf8')).filter(r => (r.program_id || '').toUpperCase() === menuId), gridBinds, 'M') : new Set<string>();
        // 2026-11-25 T558: AS-IS 셀 규칙(cell_rules.csv min·max·max_length) — 같은 시트 이름 행 우선
        const ruleRows = (() => { try { const f = screenFact(menuId, 'cell_rules.csv'); if (!menuId || !fs.existsSync(f)) return [] as Record<string, string>[]; const all = parseCsv(fs.readFileSync(f, 'utf8')); const sh = sheetOfGrid(sheetRows, gridBinds); const mine = all.filter(r => (r.sheet || '') === sh); return mine.length ? mine : all; } catch { return [] as Record<string, string>[]; } })();
        const copiedVals: Record<string, string> = {};  // T558: 기존 행에서 가져온 칸 값(팝업 짝) — 숫자 필수 칸 중복 회피 범위
        const targetPlain = keyCols.length > 0 || remarkCol >= 0 || plainText >= 0;  // T557: 마커 칸이 일반 문자 칸이 아니면(콤보 등) 필수 채움에서 빼지 않는다
        // T545(2026-11-25 SCP0005 F1 2행): 필수 표시를 DB 메타 'M' 이 아니라 공용 그리드 설정(_requiredMark · 머리글 '*')으로 하는 화면(SCP0005 Country*·City*·Trans Mode*·Port* 등 · 메타 'M' 0건)은
        //   필수 칸을 못 채워 화면 필수 검증에 막힌다 → 그리드 설정 필수 칸(probe.requiredColumns)도 채운다. 입력 행 = 그리드 행 번호(findRow 'new') ·
        //   팝업 칸(등록 값만 받는 칸)은 필수 칸이 다 찬 기존 행 하나의 값을 그대로 쓴다(Country·City 짝이 어긋나지 않게)
        for (const b of await probe.requiredColumns(nscm.page).catch(() => [] as string[])) req.add(b);
        const nqRow = (await probe.findRow(nscm.page, 'new').catch(() => null))?.row ?? ri;
        const exRow = (await probe.findRow(nscm.page, 'existing').catch(() => null))?.row ?? -1;
        const targetBinding = metaCols && metaCols[targetCol] ? metaCols[targetCol].binding : '';
        const filled: string[] = [];
        for (const m of metaCols || []) {
          if (!m.binding || m.readOnly || !req.has(m.binding) || (m.binding === targetBinding && targetPlain)) continue;
          const cur = (await probe.displayText(nscm.page, nqRow, m.binding).catch(() => '')) || '';
          if (cur.trim()) continue;
          let v = mark; let copied = false;
          const rule = cellRuleOf(ruleRows, m.binding);
          // T558: 글자 수 상한(AS-IS max_length)이 마커보다 짧은 문자 칸(SCP0005 D_COUNTRY·A_COUNTRY 2자 · *_PORT_CODE 5자)은 마커가 잘려 입력 실패로 끝난다 → 기존 행 값을 그대로 쓴다
          const shortText = !m.hasMap && m.dataType !== 2 && m.dataType !== 4 && rule.maxLength != null && rule.maxLength < mark.length;
          if ((popCol.has(m.binding) || m.cellTemplate || shortText) && !m.hasMap && exRow >= 0) { const ev = ((await probe.displayText(nscm.page, exRow, m.binding).catch(() => '')) || '').trim(); if (ev) { v = ev; copied = true; copiedVals[m.binding] = ev; } }  // T545 · T558
          else if (m.hasMap) {
            // 17:5x 2차 실측 '신규 입력 데이터 중 중복된 데이터' — 연동 콤보(OPMZ_ACTV_NAME→OPMZ_ACTV_CD)가 고른 후보가 이미 있는 행과 키 중복 → 현재 그리드 같은 열에 없는 후보를 먼저 고른다
            const c = ((await probe.candidates(nscm.page, nqRow, m.binding).catch(() => null)) || []).filter(x => x && x.trim());
            const used = new Set((((await probe.columnValues(nscm.page, m.binding).catch(() => null)) || []) as string[]).map(x => String(x ?? '').trim()));
            v = c.find(x => !used.has(x.trim())) || c[0] || '';
            if (!v) { filled.push(`${m.binding}(콤보 후보 없음)`); continue; }
            if (used.has(v.trim())) filled.push(`${m.binding}(미사용 후보 없음 → 첫 후보)`);
          }
          else if (m.dataType === 2) {
            // 18:1x 3차 실측: SCP0122 FE 가 (PRS_CD+PLAN_GR_ID+ACTV_SEQ) 중복을 선차단 → 그리드 같은 열의 최대 숫자 + 1(없으면 1)
            const nums = (((await probe.columnValues(nscm.page, m.binding).catch(() => null)) || []) as unknown[]).map(x => Number(String(x ?? '').replace(/,/g, ''))).filter(n => Number.isFinite(n));
            v = String((nums.length ? Math.max(...nums) : 0) + 1);
            // 2026-11-25 T558(SCP0005 'PRIORITY=100(입력 실패: 입력 안 됨(''→'99'' · 최대 99 + 1 = 100 → 화면이 99 로 자름 · AS-IS SetReNumerCellType 0~99 SCP0005_DistributionRoute.cs:249):
            //   AS-IS 범위(cell_rules min·max)가 있으면 그 안에서, 기존 행에서 가져온 칸(팝업 짝) 값이 같은 행들이 쓰지 않은 가장 작은 양의 정수를 쓴다(중복 Priority 99020 회피). 다 쓰였으면 종전 값
            if (rule.max != null) {
              const used = await nscm.page.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const m = ${JSON.stringify(copiedVals)}; const ks = Object.keys(m); const out = []; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; if (!ks.every(k => String(d[k] ?? '').trim() === m[k])) continue; const n = Number(String(d[${JSON.stringify(m.binding)}] ?? '').replace(/,/g, '')); if (Number.isFinite(n)) out.push(n); } return out; })()`).catch(() => []) as number[];
              const free = pickFreeInt(used, rule.min, rule.max); if (free != null) v = String(free);
            }
          }
          else if (m.dataType === 4) { const d = new Date(); v = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; }
          const r = await typeCell(nscm, nqRow, m.binding, v);
          filled.push(`${m.binding}=${v}${r.ok ? '' : '(입력 실패: ' + r.how.slice(0, 40) + ')'}`);
          if (r.ok && !copied) sig.push(v);  // T545: 기존 행에서 가져온 값은 시그니처에서 뺀다(그 기존 행을 마커 행으로 오인해 정리 단계가 지우지 않게) · T168: 재조회·정리 때 행을 찾는 보조 시그니처
        }
        if (filled.length) out.notes.push(`필수 칸 채움(T166): ${filled.join(', ')}`);
        // 2026-11-25 T558: 필수 칸 입력 실패가 있으면 저장 차단이 시험 입력 탓임을 앞에 남긴다(화면 결함 단정 금지 · 판정 근거)
        const fillBad = filled.filter(x => /입력 실패|콤보 후보 없음/.test(x)).map(x => x.split(/[=(]/)[0]);
        if (fillBad.length) out.notes.unshift(`[시험 입력 미충족] 필수 칸 입력 실패 ${fillBad.join(',')} — 저장 차단 시 화면 결함 아님(T558)`);
      } catch (e) { out.notes.push(`필수 칸 채움 예외: ${String(e).split('\n')[0].slice(0, 120)}`); }
      // T545: 마커 칸 = 바인딩·그리드 행 번호로 입력(typeCell). 종전 setCell(화면 행 순번·화면 칸 순번)은 가로 가상화·고정 열에서 다른 칸을 집거나 클릭이 가려졌다. 바인딩이 없을 때만 종전 경로
      { const tb = metaCols && metaCols[targetCol] ? metaCols[targetCol].binding : ''; const nr2 = tb ? (await probe.findRow(nscm.page, 'new').catch(() => null)) : null;
        if (tb && nr2) { const tr = await typeCell(nscm, nr2.row, tb, mark); out.notes.push(`마커 칸 ${tb}${tr.ok ? '' : ` 입력 실패(${tr.how.slice(0, 60)})`}`); }
        else await nscm.setCell(ri, targetCol, mark); }
      for (const kc of keyCols.slice(1)) { const ci = headers.findIndex(h => h.toLowerCase() === kc.toLowerCase()); if (ci >= 0) await nscm.setCell(ri, ci, mark); }
      tSave0 = Date.now(); let s1 = await nscm.save();
      // 2026-11-25 T599(SCP0005 ES-836708a8·ES-88905017 'SAVE: [Working Days] 값은 필수 입력 항목입니다.'): 필수 표시가 칸이 아니라 머리글 묶음(Working Days = DAYS_MON~DAYS_SUN)에 걸린 '하나 이상 필수' 규칙 —
      //   TO-BE useDistributionRouteValidation.ts:38 요일 Y 1개 이상 · AS-IS SCP0005_DistributionRoute.cs:728~736 요일 7칸 모두 빈값이면 MSG00223 로 저장 중단(양쪽 같은 규칙).
      //   저장 요청 없이 '[<이름>] ... 필수' 문구로 막히고 <이름> 이 그리드 묶음 머리글이면 묶음 첫 칸에 'Y'(없으면 N 아닌 첫 후보)를 넣고 1번만 다시 저장한다. 그래도 막히면 [시험 입력 미충족]
      { const lab = msgLabelOf(s1.message || '');
        if (!saveOf(s1.calls).length && lab && /필수|required|mandatory/i.test(s1.message || '')) {
          const hcols = await nscm.page.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ch = c.columnHeaders; const out = []; for (let i = 0; i < c.columns.length; i++) { const col = c.columns[i]; if (!col || !col.binding) continue; const anc = []; let g = col.parentGroup; while (g) { if (g.header) anc.unshift(String(g.header)); g = g.parentGroup; } const rowsT = []; for (let r = 0; r < ch.rows.length; r++) { let t = ''; try { t = String(ch.getCellData(r, i, true) ?? ''); } catch (e) { t = ''; } rowsT.push(t); } const last = String(col.header ?? rowsT[rowsT.length - 1] ?? ''); out.push({ binding: col.binding, heads: [...anc, ...rowsT.slice(0, -1), last] }); } return out; })()`).catch(() => []) as { binding: string; heads: string[] }[];
          let mem = groupMembers(hcols, lab); const nrG = await probe.findRow(nscm.page, 'new').catch(() => null);
          // 2026-11-25 T636(SCP0005 ES-836708a8): 문구 '[Working Days]' 가 그리드 머리글이 아닌 고정 글자라 mem 0 → 아무 기록 없이 넘어갔다.
          //   머리글 묶음 후보(groupCandidates) 중 새 행에서 칸이 모두 비고 첫 칸에 'Y' 후보가 있는 묶음을 쓴다(낱말 겹침 순 · 겹침 없으면 그런 묶음이 1개일 때만). 못 찾으면 찾은 머리글을 증거에 남긴다
          let gHow = '';
          if (!mem.length && nrG) {
            const cands = groupCandidates(hcols, lab); const ok: { head: string; members: string[]; score: number }[] = [];
            for (const g of cands.slice(0, 12)) { const vals = await Promise.all(g.members.map(b => probe.displayText(nscm.page, nrG.row, b).catch(() => null))); if (!vals.every(v => !String(v ?? '').trim() || /^[-/]$/.test(String(v).trim()))) continue; const cv = ((await probe.candidates(nscm.page, nrG.row, g.members[0]).catch(() => null)) || []) as string[]; if (!cv.some(x => String(x).trim().toUpperCase() === 'Y')) continue; ok.push(g); }
            const pick = ok.find(g => g.score > 0) || (ok.length === 1 ? ok[0] : undefined);
            if (pick) { mem = pick.members; gHow = ` · 묶음 = 머리글 '${pick.head}'(${pick.score ? `문구 이름과 낱말 ${pick.score}개 겹침` : '새 행에서 모두 빈 Y/N 묶음 1개'} · T636)`; }
            else out.notes.unshift(`[시험 입력 미충족] 묶음 필수 [${lab}] 칸 못 찾음 · 머리글 묶음 ${cands.length}개(${cands.slice(0, 6).map(g => `${g.head}:${g.members.length}칸`).join(', ') || '없음'}) · 빈 Y/N 묶음 ${ok.length}개 — 저장 차단 시 화면 결함 아님(T636)`);
          }
          if (mem.length && !nrG) out.notes.unshift(`[시험 입력 미충족] 묶음 필수 [${lab}] 새 행 못 찾음(T636)`);
          if (mem.length && nrG) {
            const v = groupFillValue(((await probe.candidates(nscm.page, nrG.row, mem[0]).catch(() => null)) || []) as string[]);
            if (!v) out.notes.unshift(`[시험 입력 미충족] 묶음 필수 [${lab}](${mem.join(',')}) 첫 칸 ${mem[0]} 넣을 후보 없음 — 저장 차단 시 화면 결함 아님(T599)`);
            else {
              const rG = await typeCell(nscm, nrG.row, mem[0], v);
              out.notes.push(`묶음 필수 [${lab}] ${mem.length}칸(${mem[0]}~${mem[mem.length - 1]}) 중 ${mem[0]}=${v}${rG.ok ? '' : `(입력 실패: ${rG.how.slice(0, 40)})`} 채운 뒤 재저장(T599)${gHow} · 1차 문구 '${(s1.message || '').slice(0, 60)}'`);
              if (rG.ok) { s1 = await nscm.save(); if (!saveOf(s1.calls).length) out.notes.unshift(`[시험 입력 미충족] 묶음 필수 [${lab}] ${mem[0]}=${v} 채운 뒤에도 저장 요청 없음('${(s1.message || '').slice(0, 60)}') — 저장 차단 시 화면 결함 아님(T599)`); }
              else out.notes.unshift(`[시험 입력 미충족] 묶음 필수 [${lab}] ${mem[0]} 입력 실패 — 저장 차단 시 화면 결함 아님(T599)`);
            }
          }
        } }
      // 2026-10-22: 저장 call-proc 0건(화면이 '변경 없음' 으로 저장을 건너뜀)은 저장 성공이 아니다 — edit-save 모드와 같은 기준(SCP0122 saved=Y 오판)
      { const sc = saveOf(s1.calls); out.saved = !ERR.test(s1.message || '') && sc.every(c => c.status < 400) && sc.length > 0;  // T154: SAVE 계열만
      // 2026-11-08 계측: 마커 저장의 실제 호출 목록·알림을 남긴다 — 'saved=Y 인데 사내 SQL 로그에 SAVE 0건'(SCP0122 J2) 원인 확정용(edit-save 경로의 T('저장 응답') 와 같은 정보)
      out.notes.push(`마커 저장 응답: ${s1.calls.length ? s1.calls.map(c => `${c.sheet}/${c.btn}:${c.status}${c.req ? ' 요청=' + c.req.replace(/\s+/g, ' ').slice(0, 120) : ''}${c.res ? ' 응답=' + c.res.slice(0, 100) : ''}`).join(' | ') : 'call-proc 없음'}${s1.message ? ' 알림=' + s1.message.slice(0, 80) : ''}`);
      if (!out.saved) out.saveErrors.push(`SAVE: ${s1.message || (sc.length ? sc.map(c => `${c.btn} HTTP ${c.status}`).join(',') : 'SAVE call-proc 없음')}`); }
      await nscm.search();
      out.found = (await findMark(mark)) >= 0;
      // U
      if (out.found && headers.length > targetCol + 1) {
        const ri2 = await findMark(mark);
        await nscm.setCell(ri2, targetCol + 1, mark + '_U');
        const s2 = await nscm.save(); const ok2 = !ERR.test(s2.message || '') && s2.calls.every(c => c.status < 400);
        if (!ok2) out.saveErrors.push(`UPDATE: ${s2.message}`);
        await nscm.search(); out.updated = (await findMark(mark + '_U')) >= 0;
      }
    }
  } catch (e) { out.notes.push(`예외: ${String(e).split('\n')[0].slice(0, 160)}`); }
  finally {
    // D — 마커 행 정리(저장 성공 여부와 무관하게 시도). 재조회 후 마커가 남아 있으면 cleaned=false
    // 2026-11-25 T647(SCP0005 ES-88905017 23:23 row_run '정리 예외: locator.click 20초'): 화면 삭제 시도의 예외가 정리 위임(T640)까지 건너뛰게 해 시험 행 2건이 남았다 → 삭제 시도 예외를 따로 받는다
    let delErr = '';
    try {
      if (out.deleteVisible) {
        let ri = await findMark(mark);
        if (ri < 0) { await nscm.search(); ri = await findMark(mark); }
        if (ri >= 0) {
          await rowsLoc().nth(ri).locator('.wj-cell').first().click({ timeout: 10_000 });
          await (await nscm.toolbarButton('Delete')).click(); await nscm.closeAlert('ok');  // T430 화면 단추 'Delete' 아닌 툴바 Delete(F9)
          const d = await nscm.save(); delCalls = saveOf(d.calls).length; if (ERR.test(d.message || '')) out.saveErrors.push(`DELETE: ${d.message}`);
          await nscm.search();
        }
      } else if (out.saved) out.notes.push('Delete(F9) 버튼 없음 — 마커 행 수동 정리 필요');
    } catch (e) { delErr = String(e).split('\n')[0].slice(0, 120); out.notes.push(`화면 삭제 시도 예외: ${delErr}`); }
    try {
      out.cleaned = (await findMark(mark)) < 0;
      // 2026-11-25 T640(SCP0005 ES-88905017 cleaned=N): 화면 삭제가 신규 행만 지우는 화면(AS-IS DeleteButton 'I' 행만 · TO-BE 신규 행만 제거)은
      //   저장된 마커 행을 화면에서 지울 수 없다. 삭제 요청이 서버로 나가지 않고 행이 남았으면 cleanup_spec keyset 키 값과 저장 계정을
      //   crud_keys.json 에 넘겨 cleanup_marker.py 가 DB 에서 백업·건수 단언 뒤 지운다(정리 위임). 삭제 요청이 나갔는데 남으면 종전대로 정리 실패
      if (!out.cleaned && out.saved && delCalls === 0) {
        const dz = await deferDbCleanup(nscm, menuS, metaCols && metaCols[targetCol] ? metaCols[targetCol].binding : '', mark, tSave0);
        if (dz.ok) { out.cleaned = true; out.notes.push(`[DB 정리 위임] ${delErr ? `화면 삭제 시도 예외(${delErr.slice(0, 60)}) · ` : '저장된 마커 행은 화면 삭제 대상 아님(신규 행만 삭제) · '}삭제 요청 0건 · ${dz.why} → cleanup_marker.py(T640·T647)`); }
        else out.notes.push(`DB 정리 위임 실패: ${dz.why}(T640)`);
      }
    } catch (e) { out.cleaned = false; out.notes.push(`정리 예외: ${String(e).split('\n')[0].slice(0, 120)}`); }
  }
  countSave(); annotate(info, out); return out;
}

function annotate(info: TestInfo, o: CrudOutcome) {
  info.annotations.push({ type: 'crud', description: `mode=${o.mode} save=${o.saveVisible ? 'Y' : 'N'} insert=${o.insertVisible ? 'Y' : 'N'} delete=${o.deleteVisible ? 'Y' : 'N'} editable=${o.editable == null ? '-' : o.editable ? 'Y' : 'N'} inserted=${o.inserted ? 'Y' : 'N'} saved=${o.saved ? 'Y' : 'N'} found=${o.found ? 'Y' : 'N'} updated=${o.updated ? 'Y' : 'N'} cleaned=${o.cleaned ? 'Y' : 'N'} restored=${o.restored ? 'Y' : 'N'} saveCalls=${o.saveCalls}${o.saveErrors.length ? ' errors=' + o.saveErrors.join(' / ') : ''}${o.notes.length ? ' · ' + o.notes.join(' · ') : ''}` });
}
