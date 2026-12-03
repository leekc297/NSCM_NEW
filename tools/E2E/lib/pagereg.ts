// 2026-11-20 CheckList 속도 개선 B1: page → 그 page 의 조회 응답 기록. probe.waitRows 가 '서버가 0행을 돌려준 뒤'인지 알기 위해 쓴다(nscm.ts 와 순환 import 를 피하려고 따로 둠)
import type { Page } from '@playwright/test';

export type ProcLite = { menu?: string; sheet?: string; btn: string; at?: string; dur?: number; rows: number | null; rowsSure?: boolean; title?: boolean; done?: boolean; doneAt?: number };
/** 2026-11-20 20261120162234_SELF: waitRows 대기 1회 기록. why = 마지막 사유(waitReason 값 또는 emptyThenRows), sec = 대기 초, rows = 결과 행 수, capSec = 상한 초, capHit = 상한 도달 */
//   2026-12-02 20261202070654_SELF: why 가 noResp, blockedDialog 면 화면 상태를 같이 남김. dlg = 떠 있는 대화상자 문구(없으면 ''), reqs = 대기 시작 뒤 /api/ 요청 수(셀 수 없으면 -1)
export type WaitWhy = { why: string; sec: number; rows: number; capSec: number; capHit: boolean; dlg?: string; reqs?: number; sheet?: string };  // sheet = 2026-12-02 S3 대상 그리드 시트
export type PageProc = { allCalls: ProcLite[]; pendingProc: number; lastProcReqAt: number; reqs?: { api: number }; waitWhy?: WaitWhy[]; waitWhyDrop?: number };
export const pageReg = new WeakMap<Page, PageProc>();
/** 시험 1건(page 1개)에 남기는 대기 기록 상한. 넘으면 waitWhyDrop 에 건수만 더함 */
export const WAIT_WHY_MAX = 40;

// 2026-12-02 T791(SSP0005 시간 초과 12건, 조회 0행마다 25~120초 대기). 조회 응답 판별 두 가지. 자기 시험 tools/E2E/lib/pagereg.selftest.js
/** 처리 상태 커서인가: 1행이고 칸이 전부 MSG, CODE 류(O_RESULT_CURSOR [{MSG:'SUCCESS',CODE:'0'}]) */
export function isStatusSet(v: unknown): boolean {
  if (!Array.isArray(v) || v.length !== 1 || !v[0] || typeof v[0] !== 'object') return false;
  const ks = Object.keys(v[0] as object); return ks.length > 0 && ks.some(k => /MSG|MESSAGE/i.test(k)) && ks.every(k => /^(O_|P_|RTN_?|RESULT_?|RET_?)?(MSG|MESSAGE|CODE|CD|MSG_?ID|MSG_?CODE|STATUS|EVENT)$/i.test(k));
}
/** 동적 칸 제목 조회 응답인가: 처음 찬 결과의 첫 행에 COLUMN_NAME 과 라벨 칸이 있음(SSP0005 calendar 436행). 그리드 행이 되지 않는다 */
export function isTitleSet(res: unknown): boolean {
  const sets = Array.isArray(res) ? [res] : (res && typeof res === 'object' ? Object.values(res as object) : []);
  const full = sets.filter(v => Array.isArray(v) && v.length && !isStatusSet(v)) as unknown[][]; if (!full.length) return false;
  return full.every(v => { const r = v[0]; if (!r || typeof r !== 'object') return false; const ks = Object.keys(r as object).map(k => k.toUpperCase()); return ks.includes('COLUMN_NAME') && ks.some(k => /LABEL/.test(k)); });
}
const atMs = (c: ProcLite): number => Date.parse(c.at as string);
/** 요청 시작 시각. at(응답 머리 시각)에서 소요 dur 를 뺌. dur 가 없으면 at */
const startMs = (c: ProcLite): number => atMs(c) - (c.dur || 0);
/** c 가 n 의 요청 시작 전에 끝났는가. 겹친 요청은 어느 응답이 그리드에 남는지 모르므로 앞 응답으로 보지 않음 */
const endedBefore = (c: ProcLite, n: ProcLite): boolean => c.done === true && c.doneAt !== undefined && c.doneAt < startMs(n);
const callKey = (c: ProcLite): string => [c.menu, c.sheet, c.btn, c.title ? 'T' : ''].join('|');
/** 0행 판정에 쓰는 조회 응답(2026-12-02 20261202070653_SELF: 앞 조회의 행 때문에 상한까지 기다리던 결함).
 *  - 같은 화면, 시트, 버튼은 마지막 응답만. 마지막 요청과 겹친 응답은 남김
 *  - SEARCH 응답(제목 조회 제외)이 있으면 요청 시작이 가장 늦은 SEARCH 와 그 요청과 겹친 SEARCH, 그 뒤에 온 다른 조회만. 없으면 전부 */
/** 2026-12-02 S3(Doc/CHECKLIST_SPEED_ROOT_20261202.md, 'rows' 대기 863회 8.67시간 전부 상한 도달): 대상 그리드 시트 이름(sheet)을 알면 그 시트 조회 응답만 봄.
 *  호출 기록 sheet(서버 경로)와 화면 그리드 layoutKey.sheetName 은 같은 이름(DMF0042 'Biz Plan', SSP0005 'Shipment Working Day', SCP0028 'main').
 *  비교는 영문, 숫자, 한글만 소문자로. 그 시트 응답이 없으면 종전대로 전부 봄 */
export const nrmSheet = (s: unknown): string => String(s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
export function ownSheet<T extends ProcLite>(recent: T[], sheet?: string): T[] {
  const w = nrmSheet(sheet); if (!w) return recent;
  const own = recent.filter(c => nrmSheet(c.sheet) === w);
  return own.length ? own : recent;
}
export function gridCalls<T extends ProcLite>(recent0: T[], sheet?: string): T[] {
  const recent = ownSheet(recent0, sheet);
  const last = recent.filter(c => !recent.some(n => n !== c && callKey(n) === callKey(c) && endedBefore(c, n)));
  const s = last.filter(c => /SEARCH/i.test(c.btn) && !c.title); if (!s.length) return last;
  const late = s.reduce((a, b) => (startMs(b) >= startMs(a) ? b : a));
  const t = Math.min(...s.filter(c => !endedBefore(c, late)).map(atMs)); return last.filter(c => !c.title && atMs(c) >= t);
}

/** emptyAnswered 가 false 인 이유(true 면 'empty'). 판정 순서와 조건은 emptyAnswered 와 같다.
 *  noReg 기록 없음 · early 시작 2.5초 안 · pending 진행 중 요청 · reqGap 마지막 요청 2.5초 안 · noResp 최근 조회 응답 없음 ·
 *  notDone 응답 처리 중 · notSure 행 수 확실히 못 셈 · rows 행 있는 응답 · settle 마지막 응답 1초 안 · empty 0행 확정 */
export function waitReason(p: Page, t0: number, sheet?: string): string {
  const r = pageReg.get(p); const now = Date.now();
  if (!r) return 'noReg';
  if (now - t0 < 2500) return 'early';
  if (r.pendingProc > 0) return 'pending';
  if (now - r.lastProcReqAt < 2500) return 'reqGap';
  const recent = r.allCalls.filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn) && c.at && Date.parse(c.at) >= t0 - 60_000);
  if (!recent.length) return 'noResp';
  if (recent.some(c => c.done !== true)) return 'notDone';
  const grid = gridCalls(recent, sheet);
  if (grid.some(c => c.rowsSure !== true)) return 'notSure';
  if (grid.some(c => c.rows !== 0)) return 'rows';
  if (recent.some(c => now - (c.doneAt || now) < 1000)) return 'settle';
  return 'empty';
}

// 2026-12-02 20261202070654_SELF(SCP0028 버튼 시험 noResp 120초): 앞 단계에서 열린 팝업이 남아 화면 조회가 나가지 않은 채 상한까지 기다림
/** 대화상자가 떠 있어야 하는 시간 */
export const BLOCK_MS = 10_000;
/** 대화상자 감시 상태. t0 대기 시작, since 대화상자가 보이기 시작한 시각(0 = 없음), api 마지막으로 본 /api/ 요청 수, api0 시작 때 값, dlg 마지막 문구 */
export type DlgWatch = { since: number; api: number; api0: number; dlg: string };
const apiOf = (p: Page): number => pageReg.get(p)?.reqs?.api ?? -1;
export const newDlgWatch = (p: Page): DlgWatch => ({ since: 0, api: apiOf(p), api0: apiOf(p), dlg: '' });
/** 대기 시작 뒤 /api/ 요청 수. 셀 수 없으면 -1 */
export const apiSince = (p: Page, w: DlgWatch): number => (w.api0 < 0 || apiOf(p) < 0 ? -1 : apiOf(p) - w.api0);
/** 대화상자에 막혀 조회가 나가지 않았는가. dlg = 지금 떠 있는 대화상자 문구(없으면 ''). 조건(모두 만족):
 *  - 사유가 noResp 이고 대기 시작 60초 전부터 call-proc 요청 0건(응답 없이 끊긴 요청도 1건으로 봄)
 *  - 대화상자가 BLOCK_MS 이상 이어서 떠 있고 그동안 /api/ 요청 0건. 사라지거나 요청이 나가면 시간을 다시 셈 */
export function blockedDialog(p: Page, t0: number, w: DlgWatch, dlg: string): boolean {
  const r = pageReg.get(p); const now = Date.now(); const api = apiOf(p); w.dlg = dlg;
  if (!r || !dlg || api !== w.api || waitReason(p, t0) !== 'noResp' || r.lastProcReqAt >= t0 - 60_000) { w.since = 0; w.api = api; return false; }
  if (!w.since) w.since = now;
  return now - w.since >= BLOCK_MS;
}

/** 대기 기록 1건을 page 기록에 쌓는다. 기록 없는 page 는 남기지 않음 */
export function noteWait(p: Page, w: WaitWhy): void {
  const r = pageReg.get(p); if (!r) return;
  const a = r.waitWhy || (r.waitWhy = []);
  if (a.length < WAIT_WHY_MAX) a.push(w); else r.waitWhyDrop = (r.waitWhyDrop || 0) + 1;
}

/** 조회 응답이 끝났고 전부 0행인가. 조건(모두 만족해야 true):
 *  - waitRows 시작 뒤 2.5초 지남(버튼을 누른 직후 요청이 아직 안 나간 경우 대비)
 *  - 진행 중인 call-proc 요청 0개, 마지막 요청 뒤 2.5초 동안 새 요청 없음
 *  - waitRows 시작 60초 전부터 받은 조회 응답(SAVE·INS·UPD·DEL 제외)이 1건 이상이고 전부 끝났으며, 그중 gridCalls(마지막 조회)가 전부 행 수를 확실히 셌고(rowsSure) 0행이며, 마지막 응답 뒤 1초 지남
 *  하나라도 모르면 false = 종전처럼 상한까지 기다린다 */
export function emptyAnswered(p: Page, t0: number, sheet?: string): boolean {
  const r = pageReg.get(p); const now = Date.now();
  if (!r || now - t0 < 2500 || r.pendingProc > 0 || now - r.lastProcReqAt < 2500) return false;
  const recent = r.allCalls.filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn) && c.at && Date.parse(c.at) >= t0 - 60_000);
  if (!recent.length) return false;
  if (!recent.every(c => c.done === true && now - (c.doneAt || now) >= 1000)) return false;
  return gridCalls(recent, sheet).every(c => c.rowsSure === true && c.rows === 0);
}
