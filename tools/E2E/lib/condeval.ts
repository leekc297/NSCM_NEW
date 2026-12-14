import * as fs from 'node:fs';
import * as path from 'node:path';
// AS-IS 잠금 규칙 정규형(facts_lockrules.py v2 · edit_expect.csv '*_cond' = 'RULES:[{g, lock, ref}]') 평가기 — 2026-10-30 SCP0111 D1 UNKNOWN 계기
//   원자: GROUP=="X" · DIV=="X" · COL(NAME)=="X" · COL(NAME)[a:b]!="X" · COL(SELF)=="" · TRUE/FALSE · RAW(...)(평가 불가) · NUM(SELF:접두:자릿수)<NUM(출처:자릿수)(기간 비교)
//   연산: && · || · !( ) · ( )
//   규칙 목록은 AS-IS 원문 순서대로 적용한 마지막 상태가 정답(기본 = 편집 가능). 한 규칙이라도 RAW 를 평가해야 결론이 갈리면 '평가 불가'.
//   화면 리터럴 없음 — GROUP 은 계정 속성(plan.json accounts: admin·groups·tobeGroups), DIV 는 조회 요청의 divisionId, COL 은 그 행의 dataItem.
export type Rule = { g: string; lock: 'Y' | 'N'; ref: string };
export type CondCtx = { group: string[]; admin: boolean; div: string; col: (name: string) => string | null; self: string; /** 2026-11-12 T264: 이 계정이 이 화면의 편집 권한자인가(모르면 생략 → AUTH 는 평가 불가) */ auth?: boolean; /** 지금 재는 그리드의 시트 이름(모르면 생략 → SHEET 는 평가 불가) */ sheet?: string; /** 2026-11-18 SCP0111 H2: 조회 결과 전체 행(EXISTS 원자 — AS-IS DBUtils.Filter(조회 결과 전체, …) 존재 검사) · 모르면 생략 → 평가 불가 */ rows?: Record<string, unknown>[]; /** 2026-11-18: 공통 코드 값(lookups.json types — INLOOKUP 원자) · 모르면 생략 → 평가 불가 */ lookups?: Record<string, Record<string, string[]>>; /** 2026-11-26 T673: 조회 요청 본문(평평한 키 → 값) · 모르면 생략 → SRCH 는 평가 불가 */ search?: Record<string, unknown>; /** 2026-11-29 T746: 오늘 날짜(YYYYMMDD · 시험용) · 생략하면 실행 PC 날짜 */ today?: string; /** SRCH 상수 집합(evalRules 가 규칙 목록에서 채움) */ srchLits?: Map<string, Set<string>> };
export type EvalResult = { editable: boolean; by: string } | { error: string };

const nrm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function parseRules(cond: string): Rule[] | null {
  const m = /RULES:(\[.*\])\s*$/s.exec(cond || '');
  if (!m) return null;
  try { return JSON.parse(m[1]) as Rule[]; } catch { return null; }
}

class Unknown extends Error { }
/** 이번 주 월요일 yyyyMMdd(AS-IS Today.AddDays(Monday - Today.DayOfWeek) · 일요일은 요일 0 이라 다음 날). 오늘 값이 숫자 8자리가 아니면 평가 불가 */
function weekMonday(a: string, ctx: CondCtx): string {
  const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const td = /^(\d{4})(\d{2})(\d{2})$/.exec(ctx.today ?? ymd(new Date()));
  if (!td) throw new Unknown(`${a} — 오늘 값 '${ctx.today}' 이 8자리 숫자가 아님`);
  const t = new Date(Number(td[1]), Number(td[2]) - 1, Number(td[3]));
  return ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1 - t.getDay()));
}

// VMO 20261205185345_SELF: 화면 사실 폴더 = 맥락 해석기(vibe-ctx resolve) project.expectDir(전환 NSCM = Doc/asisfacts 종전 값, 신규 greenfield, generative = 요구 원장).
//   na = AS-IS 단계(2)가 대상 아닌 프로젝트의 사유 글(AS-IS 원문에서만 나오는 검사는 이 값이 있으면 하지 않음), 대상이면 ''. 해석 실패 = 종전 경로. 프로세스에서 1번만 계산
let FACTS: { dir: string; na: string } | undefined;
export function factsCtx(): { dir: string; na: string } {
  if (FACTS) return FACTS;
  const tools = path.resolve(__dirname, '..', '..');
  let f = { dir: path.join(tools, '..', 'Doc/asisfacts'), na: '' };
  try {
    const c = require(path.join(tools, 'VibeManager', 'vibe-ctx.js')); const r = c.resolve({ cwd: process.cwd() }); const st = c.stageApplies(r, 2);
    const isNew = (c.NEW_KINDS || []).includes(r.project.kind);
    f = { dir: r.project.expectDir || f.dir, na: isNew || st.applies === false ? `대상 아님(AS-IS 단계 대상 아님: ${st.reason || r.project.kind})` : '' };
  } catch { /* 해석 실패 = 종전 경로 */ }
  return (FACTS = f);
}
/** 화면 사실 파일 경로(<expectDir>/screens/<ID>/...) */
export const screenFact = (id: string, ...names: string[]): string => path.join(factsCtx().dir, 'screens', id, ...names);

// 2026-11-18: 화면 공통 코드 값(Doc/asisfacts/screens/<ID>/lookups.json · facts_lockrules) — 문맥에 lookups 가 없을 때 쓰는 화면 기본값
let DEFAULT_LOOKUPS: Record<string, Record<string, string[]>> | undefined;
export function useScreenLookups(id: string): void {
  try { const j = JSON.parse(fs.readFileSync(screenFact(id, 'lookups.json'), 'utf8')) as { types?: Record<string, Record<string, string[]>> }; DEFAULT_LOOKUPS = j.types; } catch { DEFAULT_LOOKUPS = undefined; }
}

function evalAtom(a: string, ctx: CondCtx): boolean {
  a = a.trim();
  if (a === 'TRUE') return true;
  if (a === 'FALSE') return false;
  if (/^RAW\(/.test(a)) throw new Unknown(a);
  // 2026-11-18 SCP0111 D3(cs:622~642): INLOOKUP(COL(X),"TYPE","FIELD") = 그 행 X 값이 공통 코드 TYPE 의 FIELD 목록에 있는가(AS-IS Data.Common(LookupCommon) 반복 비교)
  const mlk = /^INLOOKUP\(COL\((\w+)\)\s*,\s*"([^"]+)"\s*,\s*"(\w+)"\)$/.exec(a);
  if (mlk) {
    const list = (ctx.lookups || DEFAULT_LOOKUPS)?.[mlk[2]]?.[mlk[3]];
    if (!list) throw new Unknown(`${a} — 공통 코드 값 문맥 없음(lookups.json)`);
    const v = ctx.col(mlk[1]); if (v == null) throw new Unknown(`COL(${mlk[1]}) 없음`);
    return list.includes(v);
  }
  // 2026-11-18 SCP0111 H2(cs:767·782): EXISTS(NAME==COL(X) && NAME=="lit") = 조회 결과 전체 행 중 조건에 맞는 행이 있는가(AS-IS dtPSI = DBUtils.Filter(dtPSIAll, …); dtPSI.Rows.Count > 0)
  const mex = /^EXISTS\((.*)\)$/s.exec(a);
  if (mex) {
    if (!ctx.rows) throw new Unknown(`${a} — 조회 결과 전체 행 문맥 없음`);
    const preds = split(mex[1], '&&').map(c => { const q = /^\s*(\w+)\s*(==|!=)\s*(?:COL\((\w+)\)|"([^"]*)")\s*$/.exec(c); if (!q) throw new Unknown(`EXISTS 절 해석 불가: ${c}`); const want = q[3] !== undefined ? ctx.col(q[3]) : q[4]; if (want == null) throw new Unknown(`COL(${q[3]}) 없음`); return { k: q[1], eq: q[2] === '==', want }; });
    // 2026-12-10 VMO 20261209232524_SELF: 조회 결과가 1행 이상인데 어느 행에도 그 키가 없으면 평가 불가(SSP0200 OPERATION_GROUP 은 TO-BE 응답에 없을 수 있음 · 종전 '' 비교 = 잠금 아님 오판)
    if (ctx.rows.length) for (const pr of preds) if (!ctx.rows.some(r => Object.keys(r).some(z => z.toUpperCase() === pr.k.toUpperCase()))) throw new Unknown(`EXISTS 키 없음: ${pr.k}`);
    return ctx.rows.some(r => preds.every(pr => { const key = Object.keys(r).find(z => z.toUpperCase() === pr.k.toUpperCase()); const v = key ? String(r[key] ?? '') : ''; return pr.eq ? v === pr.want : v !== pr.want; }));
  }
  // 2026-11-12 T264: AUTH = AS-IS 편집 권한 플래그(bEdit_Auth) — 문맥에 권한 여부가 있을 때만 평가
  if (a === 'AUTH') { if (ctx.auth === undefined) throw new Unknown('AUTH(계정 편집 권한 문맥 없음)'); return ctx.auth; }
  // 2026-11-26 T673: SRCH(조회조건 컨트롤)=="값" = AS-IS 조회조건 컨트롤 값 비교(cboBucketType.ControlValues == BucketType.Daily → "DAILY").
  //   TO-BE 조회 요청 본문(ctx.search)에서 컨트롤 이름의 접두(cbo·clb·rdo·cmb·usr)를 뗀 키를 대소문자·기호 무시로 찾는다.
  //   같은 칸 규칙에 나온 AS-IS 상수 집합(ctx.srchLits)에 TO-BE 값이 없으면 코드값 체계가 다를 수 있어 평가 불가로 남긴다(오판 방지)
  const mq = /^SRCH\((\w+)\)\s*(==|!=)\s*"([^"]*)"$/.exec(a);
  if (mq) {
    if (!ctx.search) throw new Unknown(`SRCH(${mq[1]}) — 조회 요청 문맥 없음`);
    const want = nrm(mq[1].replace(/^(cbo|clb|rdo|cmb|usr)/i, ''));
    const key = Object.keys(ctx.search).find(k => nrm(k) === want);
    if (key === undefined) throw new Unknown(`SRCH(${mq[1]}) — 조회 요청에 '${want}' 키 없음`);
    const v = String(ctx.search[key] ?? '');
    const lits = ctx.srchLits?.get(mq[1]);
    if (lits && lits.size && ![...lits].some(l => nrm(l) === nrm(v))) throw new Unknown(`SRCH(${mq[1]}) — TO-BE 값 '${v}' 가 AS-IS 상수(${[...lits].join(',')})에 없음`);
    const same = nrm(v) === nrm(mq[3]);
    return mq[2] === '==' ? same : !same;
  }
  // 2026-11-29 T738 DATE(SELF)>=DATE(SRCH(키)) = 지금 평가 중인 기간 칸(D_20261130) 이름의 날짜 ↔ 조회 요청 본문의 YYYYMMDD 값(SSP0060 EditButton:2777 curPlanDate).
  //   칸 이름이 '영문 1자_숫자 8자리'가 아니거나 조회 요청·키가 없거나 값이 숫자 8자리가 아니면 평가 불가
  const mdt = /^DATE\(SELF\)(>=|>|<=|<)DATE\(SRCH\((\w+)\)\)$/.exec(a);
  if (mdt) {
    const ms8 = /^[A-Z]_(\d{8})$/.exec(ctx.self || '');
    if (!ms8) throw new Unknown(`${a} — 칸 이름 '${ctx.self}' 에 날짜 8자리 없음`);
    if (!ctx.search) throw new Unknown(`${a} — 조회 요청 문맥 없음`);
    const key = Object.keys(ctx.search).find(k => nrm(k) === nrm(mdt[2]));
    if (key === undefined) throw new Unknown(`${a} — 조회 요청에 '${mdt[2]}' 키 없음`);
    const v = String(ctx.search[key] ?? '');
    if (!/^\d{8}$/.test(v)) throw new Unknown(`${a} — 조회 값 '${v}' 이 8자리 숫자가 아님`);
    return mdt[1] === '>=' ? ms8[1] >= v : mdt[1] === '>' ? ms8[1] > v : mdt[1] === '<=' ? ms8[1] <= v : ms8[1] < v;
  }
  // 2026-11-29 T746 DATE(SELF)<DATE(WEEKMON) = 기간 칸 이름의 날짜 < 이번 주 월요일(DMF0003_MktFcst.cs:953 Today.AddDays(Monday - Today.DayOfWeek) · 일요일은 요일 0 이라 다음 날).
  //   칸 이름이 '영문 1자_숫자 8자리'가 아니거나 오늘 값이 숫자 8자리가 아니면 평가 불가
  if (a === 'DATE(SELF)<DATE(WEEKMON)') {
    const ms8 = /^[A-Z]_(\d{8})$/.exec(ctx.self || '');
    if (!ms8) throw new Unknown(`${a} — 칸 이름 '${ctx.self}' 에 날짜 8자리 없음`);
    return ms8[1] < weekMonday(a, ctx);
  }
  // 2026-12-01 T765 MONTH(SELF)<MONTH(WEEKMON) = M_ 월 칸 이름의 yyyyMM < 이번 주 월요일의 yyyyMM(DMF0003_MktFcst.cs:1066 sYYYYMMDD.Substring(0, 6) > M_ 칸).
  //   칸 이름이 'M_숫자 6자리'(dbo.DMF0003_GET_SPREAD_TITLE.sql:212, 327)일 때 평가.
  //   VMO 20261203051830_SELF: 'M_숫자 8자리'(DMF0020 M_20261001)는 AS-IS 6자리 년월 정수 > 8자리 정수가 항상 거짓(DMF0020_SalesFuturePrice.cs:1000)이라 false. 그 밖 자릿수는 평가 불가
  if (a === 'MONTH(SELF)<MONTH(WEEKMON)') {
    if (/^M_\d{8}$/.test(ctx.self || '')) return false;
    const ms6 = /^M_(\d{6})$/.exec(ctx.self || '');
    if (!ms6) throw new Unknown(`${a} — 칸 이름 '${ctx.self}' 이 M_ 숫자 6자리가 아님`);
    return ms6[1] < weekMonday(a, ctx).slice(0, 6);
  }
  // VMO 20261201181728_SELF_2 NUM(SELF[a:b]:접두:자릿수)op NUM(출처[a:b]:자릿수) = 기간 칸 이름의 숫자 ↔ 출처 숫자 크기 비교(facts_lockrules.py period_atom).
  //   AS-IS int.Parse·Convert.ToInt32 정수 비교, GetDateFromYYYYMMDD 날짜 비교(yyyyMMdd 8자리)와 같음(DMF0020 EditButton:978 · DMF0042_BizPlan.cs:675~678 · SSP0060 EditButton:2778).
  //   출처 WEEKMON = 이번 주 월요일 yyyyMMdd · YEAR = 오늘의 해 · SRCH(키) = 조회 요청 값 · COL(X) = 그 행 X 칸 값.
  //   칸 이름 접두가 원자와 다르거나, 자른 값의 자릿수가 원자와 다르거나, 값이 숫자가 아니면 평가 불가
  const mnum = /^NUM\(SELF(?:\[(\d+):(\d*)\])?:([A-Za-z0-9]*_?):(\d+)\)(<=|>=|<|>)NUM\((WEEKMON|YEAR|SRCH\((\w+)\)|COL\((\w+)\))(?:\[(\d+):(\d*)\])?:(\d+)\)$/.exec(a);
  if (mnum) {
    const cut = (v: string, s?: string, e?: string) => (s === undefined ? v : v.slice(Number(s), e ? Number(e) : undefined));
    const name = ctx.self || '';
    if (mnum[3] && !name.startsWith(mnum[3])) throw new Unknown(`${a} — 칸 이름 '${name}' 접두가 '${mnum[3]}' 아님`);
    const lv = mnum[1] !== undefined ? cut(name, mnum[1], mnum[2]) : name.slice(mnum[3].length);
    if (!new RegExp(`^\\d{${mnum[4]}}$`).test(lv)) throw new Unknown(`${a} — 칸 이름 '${name}' 의 값 '${lv}' 이 숫자 ${mnum[4]}자리가 아님`);
    let src: string;
    if (mnum[6] === 'WEEKMON') src = weekMonday(a, ctx);
    else if (mnum[6] === 'YEAR') {
      const d = new Date(); const td = ctx.today ?? `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      if (!/^\d{8}$/.test(td)) throw new Unknown(`${a} — 오늘 값 '${ctx.today}' 이 8자리 숫자가 아님`);
      src = td.slice(0, 4);
    }
    else if (mnum[7] !== undefined) {
      if (!ctx.search) throw new Unknown(`${a} — 조회 요청 문맥 없음`);
      const key = Object.keys(ctx.search).find(k => nrm(k) === nrm(mnum[7]));
      if (key === undefined) throw new Unknown(`${a} — 조회 요청에 '${mnum[7]}' 키 없음`);
      src = String(ctx.search[key] ?? '');
    } else { const v = ctx.col(mnum[8]); if (v == null) throw new Unknown(`COL(${mnum[8]}) 없음`); src = v; }
    const rv = cut(src, mnum[9], mnum[10]);
    if (!new RegExp(`^\\d{${mnum[11]}}$`).test(rv)) throw new Unknown(`${a} — 출처 값 '${rv}' 이 숫자 ${mnum[11]}자리가 아님`);
    const l = Number(lv), r = Number(rv);
    return mnum[5] === '<' ? l < r : mnum[5] === '<=' ? l <= r : mnum[5] === '>' ? l > r : l >= r;
  }
  // SHEET=="이름" = AS-IS 다중 시트 컨트롤의 활성 시트 조건 — 지금 재는 시트를 알 때만 평가(공백·기호 무시 비교)
  const msh = /^SHEET\s*(==|!=)\s*"([^"]*)"$/.exec(a);
  if (msh) { if (ctx.sheet === undefined || ctx.sheet === '') throw new Unknown(`SHEET(${msh[2]}) — 재는 시트 문맥 없음`); const same = nrm(ctx.sheet) === nrm(msh[2]); return msh[1] === '==' ? same : !same; }
  // SELF~"regex" — 지금 평가 중인 동적 binding(ctx.self) 이 정규식에 맞는가(AS-IS GetColumnTag(iCol).IndexOf("M_")==0 · 2026-10-31)
  const ms = /^SELF~"([^"]+)"$/.exec(a);
  if (ms) { try { return new RegExp(ms[1]).test(ctx.self || ''); } catch { throw new Unknown(a); } }
  // 2026-11-26 T679 COL(X)~"regex" — 그 행 X 칸 값이 정규식에 맞는가(AS-IS GetValue(iRow, …X).ToString().IndexOf("RTF") >= 0 · DMF0044 EditButton:358)
  const mcx = /^COL\((\w+)\)~"([^"]+)"$/.exec(a);
  if (mcx) {
    const name = mcx[1] === 'SELF' ? ctx.self : mcx[1];
    const v = ctx.col(name); if (v == null) throw new Unknown(`COL(${name}) 없음`);
    try { return new RegExp(mcx[2]).test(v); } catch { throw new Unknown(a); }
  }
  const m = /^(GROUP|DIV|COL\((\w+)\))(?:\[(\d+):(\d+)\])?\s*(==|!=)\s*("([^"]*)"|-?\d+)$/.exec(a);
  if (!m) throw new Unknown(a);
  const lit = m[7] !== undefined ? m[7] : m[6];
  const slice = (v: string) => (m[3] !== undefined ? v.slice(Number(m[3]), Number(m[4])) : v);
  let hold: boolean;
  if (m[1] === 'GROUP') {
    // AS-IS 그룹 ID 'ADMIN' = TO-BE 관리자(admin) · 그 외는 계정 그룹명과 정규화 비교
    const want = nrm(lit);
    const has = (want === 'admin' && ctx.admin) || ctx.group.some(g => nrm(g) === want);
    hold = has;
  } else if (m[1] === 'DIV') {
    hold = slice(ctx.div) === lit || ctx.div.split(',').map(s => s.trim()).some(d => slice(d) === lit);
  } else {
    const name = m[2] === 'SELF' ? ctx.self : m[2];
    const v = ctx.col(name);
    if (v == null) throw new Unknown(`COL(${name}) 없음`);
    hold = slice(v) === lit;
  }
  return m[5] === '==' ? hold : !hold;
}

/** 식 평가 — 괄호·!·&&·|| */
export function evalExpr(expr: string, ctx: CondCtx): boolean {
  const s = expr.trim();
  if (!s) return true;
  // 바깥 괄호 벗기기
  const strip = (t: string): string => { while (t.startsWith('(') && t.endsWith(')') && balanced(t.slice(1, -1))) t = t.slice(1, -1).trim(); return t; };
  const t = strip(s);
  const parts = split(t, '||');
  if (parts.length > 1) {
    let err: Unknown | null = null;
    for (const p of parts) { try { if (evalExpr(p, ctx)) return true; } catch (e) { if (e instanceof Unknown) err = e; else throw e; } }
    if (err) throw err; return false;
  }
  const ands = split(t, '&&');
  if (ands.length > 1) {
    let err: Unknown | null = null;
    for (const p of ands) { try { if (!evalExpr(p, ctx)) return false; } catch (e) { if (e instanceof Unknown) err = e; else throw e; } }
    if (err) throw err; return true;
  }
  if (t.startsWith('!') && !t.startsWith('!=')) return !evalExpr(t.slice(1), ctx);
  return evalAtom(t, ctx);
}

function balanced(s: string): boolean { let d = 0; for (const ch of s) { if (ch === '(') d++; else if (ch === ')') { d--; if (d < 0) return false; } } return d === 0; }
function split(s: string, op: string): string[] {
  const out: string[] = []; let d = 0, cur = '', i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') d++; else if (ch === ')') d--;
    if (d === 0 && s.startsWith(op, i)) { out.push(cur); cur = ''; i += op.length; continue; }
    cur += ch; i++;
  }
  out.push(cur);
  return out.filter(x => x.trim());
}

/** 규칙 목록 → 그 행·계정·Division 에서의 편집 가능 여부. 결론에 영향을 주는 규칙의 RAW 는 error */
/** 2026-11-13 T301(CR-102): 그룹이 둘 이상인 계정은 그룹 하나씩 평가해 합집합(어느 그룹에서라도 편집 가능이면 편집 가능) */
export function evalRules(rules: Rule[], ctx: CondCtx, defaultEditable = true): EvalResult {
  const gs = [...new Set((ctx.group || []).filter(Boolean))];
  const variants: { group: string[]; admin: boolean }[] = gs.map(g => ({ group: [g], admin: nrm(g) === 'admin' }));
  if (ctx.admin && !variants.some(v => v.admin)) variants.push({ group: ['ADMIN'], admin: true });
  if (variants.length < 2) return evalRulesOne(rules, ctx, defaultEditable);
  let firstLock: EvalResult | null = null; let firstErr: EvalResult | null = null;
  for (const v of variants) {
    const r = evalRulesOne(rules, { ...ctx, group: v.group, admin: v.admin }, defaultEditable);
    if ('error' in r) { firstErr = firstErr || r; continue; }
    if (r.editable) return { editable: true, by: `${r.by} [그룹 ${v.group[0]} 기준, 보유 그룹 합집합 CR-102]` };
    firstLock = firstLock || r;
  }
  if (firstErr) return firstErr;
  return firstLock as EvalResult;
}

function evalRulesOne(rules: Rule[], ctx: CondCtx, defaultEditable = true): EvalResult {
  if (!ctx.srchLits) { const lm = new Map<string, Set<string>>(); for (const r of rules) for (const m of (r.g || '').matchAll(/SRCH\((\w+)\)\s*(?:==|!=)\s*"([^"]*)"/g)) { if (!lm.has(m[1])) lm.set(m[1], new Set()); lm.get(m[1])!.add(m[2]); } if (lm.size) ctx = { ...ctx, srchLits: lm }; }  // T673
  let editable = defaultEditable; let by = defaultEditable ? '기본(편집 모드 전체 해제)' : '기본(잠금)';
  for (const r of rules) {
    let hit: boolean;
    try { hit = evalExpr(r.g, ctx); }
    catch (e) { return { error: `규칙 ${r.ref} 조건 평가 불가: ${(e as Error).message.slice(0, 120)}` }; }
    if (hit) { editable = r.lock !== 'Y'; by = `${r.ref} ${r.g || '(무조건)'} → ${r.lock === 'Y' ? '잠금' : '해제'}`; }
  }
  return { editable, by };
}

/** 규칙 조건에 등장하는 행 컬럼 이름(행 고르기용) */
export function ruleColumns(rules: Rule[]): string[] {
  const s = new Set<string>();
  for (const r of rules) for (const m of r.g.matchAll(/COL\((\w+)\)/g)) if (m[1] !== 'SELF') s.add(m[1]);
  return [...s];
}

/** plan.json 계정 → GROUP 컨텍스트(화면 리터럴 없음) */
export function groupCtx(acc: { admin?: boolean; groups?: string[]; tobeGroups?: string[]; roleNote?: string } | undefined): { group: string[]; admin: boolean } {
  if (!acc) return { group: [], admin: false };
  return { group: [...(acc.groups || []), ...(acc.tobeGroups || [])], admin: !!acc.admin };
}

/** 로그인 계정의 그룹 컨텍스트(화면 리터럴 없음 · 2026-10-30) — plan.accounts → tools/E2E/accounts.json 풀 → TO-BE 메타 Doc/tobefacts/db/user_group_user.csv 순.
 *  어디서도 못 찾으면 unknown=true: GROUP 조건 평가는 ERROR(PASS/FAIL 오판 금지). SCP0111 v12 에서 기본 계정이 plan.accounts(표본 1계정) 에 없어 admin=false 로 D1 PASS 오판한 결함(T16) */
export function loadAccountCtx(id: string, account?: string): { group: string[]; admin: boolean; unknown?: boolean; src: string; account: string } {
  const ROOT = path.resolve(__dirname, '..', '..', '..');
  const rd = (f: string) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const cfg = rd(path.join(ROOT, 'tools', 'E2E', 'e2e.config.json')) || {};
  const acct = String(account || process.env.E2E_ACCOUNT || cfg.defaultAccount || '').toLowerCase();
  const plan = rd(path.join(ROOT, 'Doc', 'e2e', 'specs', `${id}.plan.json`)) || {};
  let acc = (plan.accounts || []).find((a: { id?: string }) => String(a.id || '').toLowerCase() === acct);
  if (acc) return { ...groupCtx(acc), src: 'plan.accounts', account: acct };
  const pool = rd(path.join(ROOT, 'tools', 'E2E', 'accounts.json')) || {};
  acc = (pool.accounts || []).find((a: { id?: string }) => String(a.id || '').toLowerCase() === acct);
  if (acc) { const g = groupCtx(acc); return { group: g.group, admin: g.admin || g.group.some(x => /^ADMIN$/i.test(x)), src: 'accounts.json', account: acct }; }
  try {
    const lines = fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'user_group_user.csv'), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
    const hd = lines[0].split(','); const iu = hd.indexOf('user_id'); const ig = hd.indexOf('user_gr_id'); const iy = hd.indexOf('use_yn');
    const grp = lines.slice(1).map(l => l.split(',')).filter(cc => iu >= 0 && String(cc[iu] || '').toLowerCase() === acct && (iy < 0 || cc[iy] === 'Y')).map(cc => cc[ig]);
    if (grp.length) return { group: grp, admin: grp.some(x => /^ADMIN$/i.test(x)), src: 'user_group_user.csv', account: acct };
  } catch { /* 메타 사실 없음 */ }
  return { group: [], admin: false, unknown: true, src: '미확인', account: acct };
}
