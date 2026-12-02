// 2026-12-02 개선안 20261202070652_SELF: E2E 가 조회조건 계획(Doc/verify/<ID>/cond_plan.json, tools/Harness/verify/cond_plan.py 가 조회 PROC 재실행으로 잰 결과)부터 쓴다.
//   SSP0005 시험 260건 조회 1117회, 대기 23522초(행 수 사유). ensureRows 가 Division, 단일 콤보 20개, 기간 2년과 5년, 필수 후보를 차례로 조회했다.
//   1) 계획에서 행이 minRows 이상인 조건을 먼저 화면에 적용(호출부의 setDivision, fillRequired, 기간 칸 설정 함수)하고 다시 조회해 minRows 이상일 때만 채택한다.
//      condmemo 에 남길 수 있는 조건(Division 1개, 콤보 1칸, 기간 확대)만 쓴다. 최대 3개 시도.
//   2) 계획이 같은 계정으로 0행을 잰 후보는 순회에서 뺀다(계획 시각이 24시간 안일 때). 다른 계정, 미측정 후보, 계획 파일 없음은 종전 순회.
//   VERIFY_ID 만 쓴다(eg_chain, row_run 도 같음). 변이 시험(CL_MUTATE)은 쓰지 않는다.
import fs from 'fs';
import path from 'path';

type Ui = { label: string; arg: string; code: string; text: string };
type Tried = { id: string; kind: string; changed?: string[]; ui?: Ui[]; ui_ok?: boolean; rows: number | null; capped?: boolean; user?: string };
type CondItem = { code: string; text?: string; rows: number | null };
type PlanSheet = { user?: string; tried?: Tried[]; by_div?: Record<string, { text?: string; rows: number | null }>; by_cond?: Record<string, { arg?: string; items?: CondItem[] }> };
export type Plan = { menu_id?: string; at?: string; sheets?: Record<string, PlanSheet> };
export type PlanStep = { kind: 'div'; code: string } | { kind: 'req'; label: string; code: string; text: string } | { kind: 'years'; years: number };
export type PlanCand = { id: string; rows: number; steps: PlanStep[] };

const FRESH_MS = 24 * 3600_000; const MAX_TRY = 3;
const DIV_LB = /^\s*\*?\s*(Div\.?|Division)\s*\*?\s*$/i;
const ALL_TX = /^\s*\(?(all|전체|select all|전체\s*선택|모두\s*선택)\)?\s*$/i;
const nz = (t: string) => String(t || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');

const _PLAN: Record<string, Plan | null> = {};
export const planFile = (id: string) => process.env.COND_PLAN_FILE || path.join(__dirname, '..', '..', '..', 'Doc', 'verify', id, 'cond_plan.json');
/** 계획 읽기. 파일 없음, 읽기 실패, VERIFY_ID 없음, 변이 시험 = null(종전 순회) */
export function loadPlan(): Plan | null {
  const id = (process.env.VERIFY_ID || '').toUpperCase(); if (!id || process.env.CL_MUTATE) return null;
  const f = planFile(id);
  if (!(f in _PLAN)) { try { _PLAN[f] = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')) as Plan; } catch { _PLAN[f] = null; } }
  const p = _PLAN[f]; return p && p.sheets && (!p.menu_id || p.menu_id.toUpperCase() === id) ? p : null;
}
/** 시트 이름 후보(마지막 조회 시트, 같이 나간 시트) 중 계획에 있는 첫 시트 */
export function planSheet(plan: Plan | null, sheets: string[]): PlanSheet | null {
  if (!plan?.sheets) return null; const keys = Object.keys(plan.sheets);
  for (const s of sheets) { const k = keys.find(x => nz(x) === nz(s)); if (k) return plan.sheets[k]; }
  return null;
}
const yr = (v: string) => (/^(\d{4})\d{4}$/.test(v || '') ? +v.slice(0, 4) : NaN);
/** 기준 조건(kind base)과 다른 칸을 화면 동작으로 바꾼다. 적용할 수 없는 칸이 있거나 condmemo 로 남길 수 없으면 null */
export function stepsOf(base: Tried, t: Tried): PlanStep[] | null {
  const bu = new Map((base.ui || []).map(u => [u.arg, u])); const steps: PlanStep[] = []; let years = 0;
  for (const u of t.ui || []) {
    const b = bu.get(u.arg); if (b && b.code === u.code) continue;
    if (u.label && DIV_LB.test(u.label)) {
      if (ALL_TX.test(u.text || '')) return null;  // 기준이 전체가 아닌데 전체로 바꾼 조건(되돌리는 함수 없음)
      if (/,/.test(u.code)) return null;  // 여러 Division 묶음 = setDivision 으로 못 고름
      steps.push({ kind: 'div', code: u.code });
    } else if (u.label) steps.push({ kind: 'req', label: u.label.replace(/\*/g, '').trim(), code: u.code, text: u.text });
    else if (/from|start/i.test(u.arg) && b && yr(b.code) - yr(u.code) > 0 && b.code.slice(4) === u.code.slice(4)) { if (years) return null; years = yr(b.code) - yr(u.code); }
    else return null;  // 끝 일자 변경, 기간 축소, 라벨 없는 칸
  }
  if (steps.filter(s => s.kind === 'div').length > 1 || steps.filter(s => s.kind === 'req').length > 1) return null;
  if (years) steps.unshift({ kind: 'years', years });  // 기간을 먼저 넓히고 Division 을 고른 뒤 다시 넓힌다(호출부가 처리)
  return steps;
}
const baseOf = (sh: PlanSheet) => (sh.tried || []).find(t => t.kind === 'base') || null;
/** 행이 minRows 이상인 계획 조건. 바꾸는 칸이 적은 것, 행이 적은 것(그리드가 빨리 참) 순. 기준 조건 자체는 기본 조회와 같아 뺀다 */
export function planCands(sh: PlanSheet | null, minRows: number): PlanCand[] {
  const base = sh ? baseOf(sh) : null; if (!sh || !base) return [];
  const out: PlanCand[] = []; const seen = new Set<string>();
  for (const t of sh.tried || []) {
    if (t === base || t.ui_ok === false || typeof t.rows !== 'number' || t.rows < minRows) continue;
    const steps = stepsOf(base, t); if (!steps || !steps.length) continue;
    const sig = JSON.stringify(steps); if (seen.has(sig)) continue; seen.add(sig);
    out.push({ id: t.id, rows: t.rows, steps });
  }
  return out.sort((a, b) => a.steps.length - b.steps.length || a.rows - b.rows).slice(0, MAX_TRY);
}
/** 계획이 같은 계정으로 0행을 잰 후보. 'div:<코드>:0'(Division 순회 키와 같음), 'req:<라벨>:<코드>'. 기준에서 한 칸만 바꾼 측정만 쓴다.
 *  기간 확대는 앞 순회가 콤보를 바꾼 채 하므로 계획의 기준과 달라 넣지 않는다. 계정이 다르거나 24시간이 지났으면 빈 집합 */
export function planZero(plan: Plan | null, sh: PlanSheet | null, user: string, now = Date.now()): Set<string> {
  const out = new Set<string>(); const base = sh ? baseOf(sh) : null; if (!plan || !sh || !base || !user) return out;
  const at = Date.parse(String(plan.at || '').replace(' ', 'T')); if (!(at > 0) || now - at > FRESH_MS || now < at - 600_000) return out;
  for (const t of sh.tried || []) {
    if (t === base || t.rows !== 0 || t.ui_ok === false || (t.user || sh.user || '') !== user) continue;
    const st = stepsOf(base, t); if (!st || st.length !== 1) continue; const s = st[0];
    if (s.kind === 'div') out.add(`div:${s.code}:0`); else if (s.kind === 'req') out.add(`req:${nz(s.label)}:${s.code}`);
  }
  return out;
}
/** 이 칸에 계획 0행 후보가 있는가(호출부가 화면 후보 글자를 읽을지 정함) */
export const hasZeroReq = (zero: Set<string>, label: string) => [...zero].some(z => z.startsWith(`req:${nz(label)}:`));
/** 화면 콤보 후보 글자가 계획에서 0행인 코드인가(fillRequired 와 같은 후보 기준으로 호출부가 넘김) */
export function zeroReq(zero: Set<string>, label: string, optText: string, plan: PlanSheet | null): boolean {
  if (!zero.size || !plan) return false; const lb = nz(label);
  for (const t of plan.tried || []) for (const u of t.ui || []) {
    if (nz(u.label) !== lb || !zero.has(`req:${lb}:${u.code}`)) continue;
    if (optMatch(optText, u.code, u.text)) return true;
  }
  return false;
}
/** 화면 후보 글자가 계획 값(코드, 글자)과 같은 후보인가 */
export function optMatch(opt: string, code: string, text: string): boolean {
  const o = nz(opt); if (!o) return false;
  return (!!text && o === nz(text)) || (!!code && (o === nz(code) || new RegExp(`^\\s*${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`, 'i').test(opt)));
}
/** fillRequired 가 세는 후보 순서(전체 선택 항목 제외)에서 계획 값의 번호. 없으면 -1 */
export const reqCands = (texts: string[]) => texts.map(s => s.replace(/\s+/g, ' ').trim()).filter(t => t && !/^\(?(all|전체|select|선택|select all|전체\s*선택|모두\s*선택)\)?$/i.test(t));
export function reqIndex(texts: string[], code: string, text: string): number { return reqCands(texts).findIndex(t => optMatch(t, code, text)); }

export type PlanOps = {
  /** 바꿀 칸의 지금 값을 읽어 되돌리는 함수를 준다(계획 조건이 minRows 미만일 때 다음 순회가 기본 조건에서 시작하도록). 되돌렸으면 true */
  snapshot: (steps: PlanStep[]) => Promise<() => Promise<boolean>>;
  widen: (years: number) => Promise<boolean>;
  setDiv: (code: string) => Promise<boolean>;
  /** 성공 = fillRequired 의 후보 번호, 실패 = -1 */
  setReq: (label: string, code: string, text: string) => Promise<number>;
  search: () => Promise<number>;
};
export type PlanHit = { rows: number; via: string; memo: { years?: number; div?: string; req?: { label: string; idx: number } } };
/** 계획 조건을 차례로 적용해 다시 조회한다. minRows 이상이면 채택. 아니면 되돌리고 다음. cands 가 비면 ops 를 하나도 부르지 않는다 */
export async function tryPlan(cands: PlanCand[], minRows: number, ops: PlanOps, tried: string[]): Promise<PlanHit | null> {
  for (const c of cands) {
    const undo = await ops.snapshot(c.steps); const memo: PlanHit['memo'] = {}; let ok = true;
    for (const s of c.steps) {
      if (s.kind === 'years') { ok = await ops.widen(s.years); memo.years = s.years; }
      else if (s.kind === 'div') { ok = await ops.setDiv(s.code); memo.div = s.code; if (ok && memo.years) ok = await ops.widen(memo.years); }  // Division 변경이 기간을 되돌리는 화면
      else { const idx = await ops.setReq(s.label, s.code, s.text); ok = idx >= 0; memo.req = { label: s.label, idx }; }
      if (!ok) break;
    }
    const what = c.steps.map(s => (s.kind === 'years' ? `기간 ${s.years}년 확대` : s.kind === 'div' ? `Div ${s.code}` : `${s.label} ${s.text || s.code}`)).join(' + ');
    if (!ok) { tried.push(`계획 ${c.id}(${what}):적용 실패`); if (!(await undo().catch(() => false))) tried.push(`계획 ${c.id}:되돌리기 실패`); continue; }
    const rows = await ops.search(); tried.push(`계획 ${c.id}(${what}):${rows}행(계획 ${c.rows}행)`);
    if (rows >= minRows) return { rows, via: `조회조건 계획 ${c.id} ${what} 조회(cond_plan.json · ${tried.join(' · ')})`, memo };
    if (!(await undo().catch(() => false))) tried.push(`계획 ${c.id}:되돌리기 실패`);
  }
  return null;
}

// 2026-12-02 개선안 20261202070652_SELF_2: 행 찾기(findRowAcrossDivisions)와 팝업 필수 콤보(popk3run fillPopRows)도 계획 순서로 시도한다.
//   후보를 빼지 않고 순서만 바꾼다(계획은 기본 조건에서 잰 값이라 화면 조건이 다르면 0행 후보에도 행이 있을 수 있음). 채택은 호출부가 다시 조회해 행이 나온 때만.
/** Division 순회 순서: 계획 by_div 에서 행이 있는 Division(행 많은 순) → 미측정, 계획에 없는 Division(화면 순서) → 계획 0행. planned = 앞쪽 계획 Division */
export function divOrder(sh: PlanSheet | null, codes: string[]): { codes: string[]; planned: string[]; rows: Record<string, number> } {
  const bd = sh?.by_div || {}; const rows: Record<string, number> = {};
  const get = (c: string) => { const k = Object.keys(bd).find(x => x.toUpperCase() === c.toUpperCase()); const r = k ? bd[k].rows : null; return typeof r === 'number' ? r : null; };
  for (const c of codes) { const r = get(c); if (r !== null) rows[c] = r; }
  const planned = codes.filter(c => (rows[c] || 0) > 0).sort((a, b) => rows[b] - rows[a]);
  const zero = codes.filter(c => rows[c] === 0);
  return { codes: [...planned, ...codes.filter(c => !planned.includes(c) && !zero.includes(c)), ...zero], planned, rows };
}
/** 팝업 조회 시트 이름, 팝업 제목 중 계획에 있는 시트에서 콤보 라벨의 값별 행 수 */
export function popCondItems(plan: Plan | null, names: string[], label: string): CondItem[] {
  const sh = planSheet(plan, names.filter(Boolean)); if (!sh?.by_cond) return [];
  const k = Object.keys(sh.by_cond).find(x => nz(x) === nz(label) || nz(sh.by_cond?.[x]?.arg || '') === nz(label));
  return k ? (sh.by_cond[k].items || []) : [];
}
/** 팝업 콤보 후보 순서. base = 종전 순서(목록 번호). 계획에서 행이 있는 값(행 많은 순, 최대 3개, base 밖 번호도 포함) → base 나머지 → 계획 0행 값 */
export function popOrder(items: CondItem[], texts: string[], base: number[], skip0: boolean): { order: number[]; planned: number[] } {
  const idx = (it: CondItem) => texts.findIndex((t, k) => !(skip0 && k === 0) && optMatch(t, it.code, it.text || ''));
  const pos = items.filter(it => typeof it.rows === 'number' && it.rows > 0).sort((a, b) => (b.rows as number) - (a.rows as number));
  const planned: number[] = []; for (const it of pos) { const k = idx(it); if (k >= 0 && !planned.includes(k)) planned.push(k); if (planned.length >= MAX_TRY) break; }
  const zero = new Set(items.filter(it => it.rows === 0).map(idx).filter(k => k >= 0));
  const rest = base.filter(k => !planned.includes(k));
  return { order: [...planned, ...rest.filter(k => !zero.has(k)), ...rest.filter(k => zero.has(k))], planned };
}

// 2026-12-02 개선안 20261202070655_SELF_2: 조건 계획 밖 순회 상한. sweepCondCombos 가 칸마다 20개, 칸 수 제한 없이 돌아 SSP0005 시험 1건이 1802초(상한 600초)를 썼다.
//   cond_plan.json 이 있고 화면 조건 전부를 잰 경우(시트마다 tried, by_div, by_cond 미측정 0)에만 시험(Nscm 1개)당 계획 밖 순회를 60초로 막는다.
//   막히면 호출부가 '[조건 계획 밖 순회 60초 초과]' 를 남기고 행 수 미달로 돌려준다(미검증 ERROR, PASS 로 바꾸지 않음). 계획이 없거나 미측정이 있으면 상한 없음(종전 순회)
export const SWEEP_CAP_MS = 60_000;
export const SWEEP_CAP_TAG = '[조건 계획 밖 순회 60초 초과]';
/** 계획의 시트 전부가 미측정 0 인가(시트 0개, unmeasured 숫자 아님, by_div·by_cond 의 rows null 이 하나라도 있으면 false) */
export function planComplete(plan: Plan | null): boolean {
  const shs = Object.values(plan?.sheets || {}); if (!shs.length) return false;
  for (const sh of shs as (PlanSheet & { unmeasured?: number })[]) {
    if (sh.unmeasured !== 0) return false;
    if ((sh.tried || []).some(t => t.rows === null || t.rows === undefined)) return false;
    if (Object.values(sh.by_div || {}).some(d => d.rows === null || d.rows === undefined)) return false;
    if (Object.values(sh.by_cond || {}).some(c => (c.items || []).some(i => i.rows === null || i.rows === undefined))) return false;
  }
  return true;
}
type SweepAcc = { spent: number; depth: number; start: number };
const _SWEEP = new WeakMap<object, SweepAcc>();
export type SweepBudget = { capped: boolean; over: (now?: number) => boolean; end: (now?: number) => void };
/** 시험(owner = Nscm)당 계획 밖 순회에 쓴 시간을 더한다. 순회 사이 다른 시험 단계 시간은 세지 않는다.
 *  ensureRows 안에서 sweepCondCombos 를 부르는 것처럼 겹친 호출은 바깥 호출 시간만 센다. 상한 없음이면 over 는 늘 false */
export function sweepBudget(owner: object, plan: Plan | null, now = Date.now(), cap = SWEEP_CAP_MS): SweepBudget {
  if (!planComplete(plan)) return { capped: false, over: () => false, end: () => undefined };
  let a = _SWEEP.get(owner); if (!a) { a = { spent: 0, depth: 0, start: 0 }; _SWEEP.set(owner, a); }
  const acc = a; if (acc.depth++ === 0) acc.start = now; let done = false;
  return {
    capped: true,
    over: (t = Date.now()) => acc.spent + (acc.depth > 0 ? t - acc.start : 0) >= cap,
    end: (t = Date.now()) => { if (done) return; done = true; if (--acc.depth === 0) acc.spent += t - acc.start; },
  };
}
