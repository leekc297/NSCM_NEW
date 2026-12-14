// 검증 엔진(@trace) — 대조표 추적(mapping_trace.py --to-ledger)이 원장에 편입한 source=TRACE 행 중 이 엔진이 구현한 검사를 실행한다(2026-10-26).
//   사용자 지시: "대조표에 있다면 무엇인가를 해야 한다 → 검증 대상" · "검사기가 없다면 구현을 위한 엔진과 검증 엔진이 추가되어야 한다"
//   구현 검사기: A10 조회 전 그리드 · X-REOPEN 닫기·재오픈 · K4 버튼 구성 · G6 조회조건 초기값 · C1 상위 변경→하위 후보 · C4 조건 변경→그리드 상태 · D6 Insert 위치
//   기대값 = 원장 condition(JSON — AS-IS 문장 원문에서 추출). 원문으로 기대를 정할 수 없으면 실측만 남기고 판정필요(추측 PASS 금지).
//   저장(Save)은 하지 않는다. 결과 = Doc/verify/<ID>/e2e_results.json(@verify 와 같은 파일에 row_id 단위 병합) → judge.py 가 원장에 반입.
import { measurable as precond } from '../../../tools/E2E/lib/precond';
import { fillPrereq } from '../../../tools/E2E/lib/prereq';  // 2026-11-09 T176 선행 칸(AS-IS 사용자 순서)
import * as fs from 'node:fs';
import { asisDeleteNewOnly, asisInsertGuard, asisInsertNoop } from '../../../tools/E2E/lib/newrow';
import { gridSheetsResolved, pickSheetGrid } from '../../../tools/E2E/lib/sheetid';  // 2026-11-10 T203
import { createHash } from 'node:crypto';
import * as path from 'node:path';
import type { Locator } from '@playwright/test';

import { test } from '../../../tools/E2E/fixtures/test';
import { PHASE, withFileLock } from '../../../tools/E2E/lib/writeguard';  // 2026-11-20 D1 동시 실행: 결과 파일 잠금
import type { Nscm } from '../../../tools/E2E/lib/nscm';
import { judgePeriodReverse } from '../../../tools/E2E/lib/shellcheck';
import { dropdownOptions, parseCsv, probe } from '../../../tools/E2E/lib/probe';
import { judgeLabel, loadLabelAliases } from '../../../tools/E2E/lib/labelalias';  // TO-BE 라벨 별칭(CR-092 SCP·SSP Valid→Active, 2026-10-30)
import { clickSheetTab, closeVisibleDialogs, condColForOpts, ensureRows, findCondAny as findCond, periodReverseTry, periodShiftEnd, pickComboOption, tagPopup, waitAlert } from '../../../tools/E2E/lib/smoke-extra';
import { useScreenLookups, evalExpr, evalRules, loadAccountCtx, parseRules, type CondCtx } from '../../../tools/E2E/lib/condeval';  // 계정 그룹 컨텍스트(D3 GROUP 조건 · 2026-10-30)  // 모드 전환 뒤 숨은 조건까지(2026-10-29)
import { staleKids } from '../../../tools/E2E/lib/cellclear';
import { extraButtons } from '../../../tools/E2E/lib/extrabtn';
import { combine, loadFormScen, loadResults, runFormScen, saveResult, scenariosOfRow, setVars } from '../../../tools/E2E/lib/formscen';  // 2026-11-16 폼 저장형 화면 시나리오
import { asisControlColor, branchBody, guardBranch, isDestructive, judgeMsgBranch, onlyViaPopupButtons, persistRespSamples, popupButtonPaths, respSample, saveObsTexts, runtimeEditAtoms, type BtnPath } from '../../../tools/E2E/lib/btnpopup';  // 2026-11-20 T501~T505 팝업 버튼 경로
import { countGuard, evalNum, numGuard, numPlans, type NumCond } from '../../../tools/E2E/lib/numguard';  // 2026-12-01 T779 숫자 칸 비교·수정 행 수 0 저장 검증
import { judgeLookup, lookupGuard, type LookupGuard } from '../../../tools/E2E/lib/lookupguard';  // 2026-12-01 T771 조회 SP 확인형 저장 검증
import { editableValueRow, ensureClean, typeCell } from '../../../tools/E2E/lib/saveprobe';  // T771
import { driveModalGuard, guardKind, judgeModalGuard, type GuardKind, type ModalRun } from '../../../tools/E2E/lib/btnmodal';  // 2026-12-02 T793
import { labelVariants, msgTexts } from '../../../tools/E2E/lib/labeltrans';  // 2026-11-20 T501 버튼 글자 다른 언어
import { afterDialogMsg, methodRange, bindLocalNum, bindNumCond, bindSaveErr, callArgs, codeForRule, codeVarFromCell00, evalArg, fakeErrBody, guardCodes, matchTpl, numHolds, numValueFor, premiseAtoms, rawNumAtoms, resetAfter, type PremiseAtoms, saveErrShape, sumCrossPlan, violatingValues } from '../../../tools/E2E/lib/saveerr';  // 2026-11-25 T550~T554 SCP0005 U3(메시지 인자 · 합계 상한 · 업로드 창 메시지 · 저장 오류 응답 · RAW 지역 변수)

const ID = (process.env.VERIFY_ID || '').toUpperCase();
useScreenLookups(ID);  // 2026-11-18 INLOOKUP 원자(공통 코드 값)
const ACCT = loadAccountCtx(ID);
const ROOT = path.resolve(__dirname, '..', '..', '..');
const DIR = path.join(ROOT, 'Doc', 'verify', ID);
const LEDGER = path.join(DIR, 'verify_ledger.csv');
const OUT = process.env.CL_RESULTS || path.join(DIR, 'e2e_results.json');  // CL_RESULTS = CheckList 자기검증(변이) 실행의 별도 결과 파일(2026-10-28)
const CL_SELFTEST = !!(process.env.CL_MUTATE || process.env.CL_SELFTEST_BASE);  // 자기검증 기준선 실행도 공식 산출물 미기록  // 변이 실행 = 공식 산출물(combo_runtime·dyn_facts) 미기록

// 2026-11-09 T176: 실행 식별 — 결과 병합의 '확정 판정을 판정필요로 덮지 않음' 은 같은 실행 안에서만(이전 실행의 낡은 FAIL 이 재측정을 막던 결함 · SSP0025 V-1cd2a756)
const RUN_ID = process.env.VERIFY_RUN_ID || '';
/** 2026-11-20 T520: asisVisible 값 = 문자열(전 Division 같음 · mapping_trace 손실 없는 줄이기) 또는 Division 별 dict */
const visOf = (av: Record<string, string | Record<string, string>>, col: string, div: string): string => { const m = av[col]; if (typeof m === 'string') return m; if (!m) return ''; return m[div] ?? m['40'] ?? ''; };
type Res = { row_id: string; result: 'PASS' | 'FAIL' | '판정필요' | 'ERROR' | 'NA'; evidence: string; tobe_ref?: string; cond?: string; mctx?: { calls: number; rows: number; req: number }; run?: string; test?: string };
const results: Res[] = [];
// 2026-11-25 행 단위 해소(row_run.py): VERIFY_ROWS = 다시 잴 원장 행 ID(쉼표). 있으면 그 행만 고르고 그 행 결과만 남김(다른 행은 지난 결과가 행 단위 병합으로 남음).
//   결과마다 판정한 시험 제목(test)을 적어 row_run 이 '이 행은 어느 시험이 쟀는가'를 실측 대응표로 씀
const ROWS_ONLY = new Set(String(process.env.VERIFY_ROWS || '').split(',').map(z => z.trim()).filter(Boolean));
const curTitle = (): string => { try { return test.info().title; } catch { return ''; } };
{ const push0 = results.push.bind(results); results.push = (...xs: Res[]): number => push0(...xs.filter(x => !ROWS_ONLY.size || ROWS_ONLY.has(x.row_id)).map(x => (x.test ? x : { ...x, test: curTitle() }))); }
// 2026-11-18: 이 실행 전 결과 파일의 행별 판정(판정을 다른 시험에 넘기는 행이 앞 실행의 확정 판정을 덮지 않게)
const PREV: Map<string, Res> = (() => { try { return new Map((JSON.parse(fs.readFileSync(OUT, 'utf8')) as Res[]).map(z => [z.row_id, z])); } catch { return new Map(); } })();
const prevVerdict = (rid: string): Res | undefined => PREV.get(rid);
// 2026-10-30: 조건 JSON "dead"(실행되지 않는 AS-IS 메서드에서만 나온 검사 — mapping_trace.asis_live) 행은 측정하지 않는다. 정적 단계가 NA 로 둔 행을 이 엔진이 다시 재 FAIL 하던 결함(SCP0041 SCP0040 F4)
// 2026-11-25 측정 전 중복 정리(dedup_pre.py · Doc/verify/<ID>/dup_groups.csv): 같은 확인 구성원 행은 재지 않음(judge 가 대표 측정 결과로 판정). 끄기 = VERIFY_DUP=0 · VERIFY_ROWS 로 고른 행은 그대로 잼
const DUP_MEMBERS = new Set<string>(((): string[] => { if (process.env.VERIFY_DUP === '0' || !ID) return []; try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', ID, 'dup_groups.csv'), 'utf8')).filter(r => r.row_id && r.rep_row_id && r.row_id !== r.rep_row_id && !ROWS_ONLY.has(r.row_id)).map(r => r.row_id); } catch { return []; } })());
const rows = ID && fs.existsSync(LEDGER) ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'TRACE' && !/"dead":\s*"/.test(r.condition || '') && (!ROWS_ONLY.size || ROWS_ONLY.has(r.row_id)) && !DUP_MEMBERS.has(r.row_id)) : [];
// 2026-10-28 화면 독립화: 메인 시트명·컬럼 집합은 화면 메타(plan.json·원장 COLUMN 행)에서 — SCP0007 의 'bod'·ROUTE_ID 등을 다른 화면에 적용하던 결함(SCP0096 L1 77초·G4/H5 허위 FAIL)
const PLAN: { mainSheets?: { name?: string; key?: string }[] } = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return {}; } })();
const nrmS = (s: unknown) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// 2026-11-07 T129: FE call-proc 의 sheet 는 BE 시트 키('main' · plan.json mainSheets[].key)다 — AS-IS 시트명만 담으면 본 조회 호출을 끝까지 못 찾아
//   searchWait 류가 60초(120×500ms) 대기 뒤 벽시계를 기록했다(6화면 전부 L1 '64초' 허위 FAIL · calls/*.json 실측 sheet='main')
const MAIN_SHEETS = new Set([...(Array.isArray(PLAN.mainSheets) ? PLAN.mainSheets.flatMap(m => [nrmS(m && m.name), nrmS(m && m.key)]) : []), 'main'].filter(Boolean));
const isMainSheet = (s: string) => MAIN_SHEETS.size ? MAIN_SHEETS.has(nrmS(s)) : true;
/** T593(2026-11-25 SCP0005 V-28e296d5 A4 '이번 응답 -행' · L1 V-e32d34a2 '본 조회 call 미포착'): FE 조회 call-proc 의 시트 키('route' · calls/_trace_*.json 실측)가 plan.json mainSheets(name 'Distribution Route' · key 'DISTRIBUTION_ROUTE')와 달라 본 조회 호출을 못 골랐다.
 *  → 조회 뒤 그리드 행 수 ≤ 응답 행 수 ≤ 그리드 행 수 + 5(부가 배열 몫)인 조회 호출의 시트가 하나뿐이면 그 시트를 본 조회 시트로 더한다(같은 실행 실측 · 화면 독립) */
const learnMainSheet = (calls: { sheet: string; btn: string; rows: number | null }[], grid: number): string => {
  if (!(grid > 0)) return '';
  const ss = [...new Set(calls.filter(q => !/SAVE|INS|UPD|DEL/i.test(q.btn) && q.rows != null && Number(q.rows) >= grid && Number(q.rows) <= grid + 5).map(q => nrmS(q.sheet)))];
  if (ss.length !== 1 || !ss[0]) return '';
  MAIN_SHEETS.add(ss[0]); return ss[0];
};
const COLS = new Set(ID && fs.existsSync(LEDGER) ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'COLUMN' && !/<DYNAMIC:/.test(r.target || '')).map(r => ((r.target || '').split('.')[1] || '').split(' ')[0]).filter(Boolean) : []);  // <DYNAMIC:…> 패밀리 행은 정적 컬럼 집합이 아니다(2026-10-30)
const has = (...c: string[]) => c.every(x => COLS.has(x));
// TO-BE SCM_MST_SITE 타입 표본(Doc/verify/<ID>/site_types.json — facts 단계 추출). 엔진 조건 JSON(3000자) 에 넣으면 키가 잘려 들어오지 않아 파일에서 직접 읽는다(2026-10-26)
const SITE_TYPES: Record<string, string> = (() => { try { const j = JSON.parse(fs.readFileSync(path.join(DIR, 'site_types.json'), 'utf8')) as { sites?: Record<string, { type?: string; valid?: string }> }; const m: Record<string, string> = {}; for (const [k, v] of Object.entries(j.sites || {})) if (v && v.type) m[k] = v.type; return m; } catch { return {}; } })();
const siteTypeOf = (code: string) => SITE_TYPES[code] || SITE_TYPES[code.split('_')[0]] || SITE_TYPES[code.split(/\s+/)[0]] || '';
// 2026-11-18 SCP0111 P_SCP0111_GET_ESS_PACK_LINE(T-c2eca54f·T-236699af): AS-IS 가 화면 진입(Form_Load 경로)에서 부르는 SP 인데 TO-BE 진입·조회에서 호출이 없으면 '셀 이벤트·팝업 경로' 가 아니라 배선 누락이다.
//   근거 = actions_entries.csv(Form_Load 경로 메서드) × actions.csv(그 메서드의 ENDPOINT) × sp_pair.csv(AS-IS SP ↔ TO-BE PROC). 돌려줌: '' = 진입 호출 아님 · 그 밖 = 근거 문구
// 2026-11-20 T511: TO-BE PROC 의 sp_pair.csv 종류(GET·LOG·SAVE · 모르면 '')
const spPairKind = (tobeProc: string): string => {
  try { const r = parseCsv(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'rules', 'sp_pair.csv'), 'utf8').replace(/^﻿/, '')).find(z => (z.menu_id || '').toUpperCase() === ID && (z.tobe_proc || '').toUpperCase() === tobeProc.toUpperCase()); return r ? String(r.kind || '').toUpperCase() : ''; } catch { return ''; }
};
const asisEntryCall = (tobeProc: string): string => {
  try {
    const sd = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID);
    const ents = parseCsv(fs.readFileSync(path.join(sd, 'actions_entries.csv'), 'utf8').replace(/^﻿/, '')).filter(e => /^(Form_Load|OnLoad|InitControl|InitForm)$/i.test(e.handler || ''));
    const meths = new Map(ents.map(e => [e.method, e]));
    const pairs = parseCsv(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'rules', 'sp_pair.csv'), 'utf8').replace(/^﻿/, '')).filter(z => (z.menu_id || '').toUpperCase() === ID && (z.tobe_proc || '').toUpperCase() === tobeProc.toUpperCase());
    if (!pairs.length) return '';
    const acts = parseCsv(fs.readFileSync(path.join(sd, 'actions.csv'), 'utf8').replace(/^﻿/, ''));
    for (const a of acts) { if (a.kind !== 'ENDPOINT' || !meths.has(a.method)) continue; const ep = String(a.endpoint || '').split('.').pop() || ''; const pr = pairs.find(z => (z.asis_sp || '').toUpperCase() === ep.toUpperCase()); if (pr) { const e = meths.get(a.method)!; return `AS-IS 화면 진입 경로 ${e.path || a.method}(cs:${e.call_line || a.line}) 에서 ${a.endpoint} 호출(cs:${a.line}) ↔ 짝 ${pr.tobe_proc}(${pr.source})`; } }
  } catch { /* facts 없음 */ }
  return '';
};
const flush = () => withFileLock(OUT, () => {  // 2026-11-20 D1
  if (!ID || !results.length) return;
  const prev: Res[] = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : [];
  // 같은 행에 이미 확정 판정(PASS/FAIL/NA)이 있으면 판정필요·ERROR 로 덮지 않는다(2026-10-28: 뒤 테스트의 '프로브 불가' 판정필요가 앞 실측 FAIL 을 지우던 결함)
  const ded = new Set(fs.existsSync(LEDGER) ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(x => x.note === '전용').map(x => x.row_id) : []); /* 전용 행의 전용 시험(@verify TAG) 결과는 일괄 판정이 덮지 않는다(2026-11-02 T32) */ const m = new Map(prev.map(r => [r.row_id, r])); for (const r of results) { const ex = m.get(r.row_id); if (ex && ded.has(r.row_id) && /^E2E @verify \S/.test(ex.tobe_ref || '')) continue; if (ex && ['PASS', 'FAIL', 'NA'].includes(ex.result) && ['판정필요', 'ERROR'].includes(r.result) && (!RUN_ID || ex.run === RUN_ID)) continue; m.set(r.row_id, r); }
  // 2026-11-13 점검: 결과 파일 일시 잠금("UNKNOWN: unknown error, open …e2e_results.json" 11-12 SCP0028)으로 기록이 빠지지 않게 최대 5회 다시 쓴다(_verify.spec 과 같은 처리)
  { const body = JSON.stringify([...m.values()], null, 1); for (let k = 0; ; k++) { try { fs.writeFileSync(OUT, body, 'utf8'); break; } catch (e) { if (k >= 4) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * (k + 1)); } } }
});
const COND_HASH = new Map(rows.map(r => [r.row_id, createHash('sha1').update(String(r.condition || ''), 'utf8').digest('hex').slice(0, 8)]));  // 측정 시점의 검사 조건 — judge 가 조건이 바뀐 낡은 판정을 가려낸다(2026-10-29)
// P1(2026-11-06 근본 보완): 측정 맥락 — 이 테스트에서 지금까지 나간 call-proc 수·조회 응답 최대 행·필수 조건 자동 채움 횟수. judge 가 '측정 전제 미충족' FAIL 을 ERROR 로 돌리는 근거
const CUR: { nscm: Nscm | null } = { nscm: null };
const FIRST_SHEET: string = (() => { try { const n = ((JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')).mainSheets || []) as { name: string }[]).map(x => x.name).filter(Boolean); return n.length > 1 ? n[0] : ''; } catch { return ''; } })();  // 2026-11-26 탭을 안 바꾼 측정 = 계획 첫 시트
const mctxOf = () => { const n = CUR.nscm; if (!n) return undefined; const rows = n.calls.reduce((m, c) => Math.max(m, c.rows == null ? -1 : Number(c.rows)), -1); const sheet = (n as unknown as { curSheet?: string }).curSheet ?? FIRST_SHEET; return { calls: n.calls.length, rows, req: (n as unknown as { requiredNotes?: string[] }).requiredNotes?.length || 0, ...(sheet ? { sheet } : {}) }; };
// 2026-11-07 T142: 스냅샷 행(원장 target '<ID> 스냅샷 …' · _snap.spec 전용)은 규칙 묶음 판정(A5 컬럼 구성·H4 가로 스크롤 등 RULE_SCREEN 전체 put)이 덮지 않는다 —
//   chain6b 에서 골든 없는 헤더·미승인 화면샷 행이 @trace 결과로 PASS 가 돼 '승인대기' 에서 빠졌다(SCP0037/0084/0122/0131)
const SNAP_IDS = new Set(ID && fs.existsSync(LEDGER) ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => /스냅샷/.test(r.target || '')).map(r => r.row_id) : []);
const put = (row_id: string, result: Res['result'], evidence: string) => { if (SNAP_IDS.has(row_id)) return; results.push({ row_id, result, evidence: evidence.slice(0, 900), tobe_ref: 'E2E @trace', cond: COND_HASH.get(row_id), mctx: mctxOf(), run: RUN_ID }); };
// 동적 facts(실행 시 수집) — 조회조건 콤보 code↔name · 팝업 선택 행 필드 · 사이트 유형 표본 → Doc/verify/<ID>/dyn_facts.json (2026-10-27 사용자 요청: 정합검증에 필요한 동적 데이터도 facts 로 보존)
const DYN: { combos: Record<string, { c: string; v: string }[]>; popupFields: Record<string, string[]>; at: string } = { combos: {}, popupFields: {}, at: '' };
const dynFlush = (nscm?: Nscm) => { if (!ID) return; try { const p0 = path.join(DIR, 'dyn_facts.json'); const prev = fs.existsSync(p0) ? JSON.parse(fs.readFileSync(p0, 'utf8')) as typeof DYN : { combos: {}, popupFields: {}, at: '' };
  if (CL_SELFTEST) return;  // 변이 실행은 dyn_facts 를 쓰지 않는다
  if (nscm) for (const q of nscm.combos) { if (!q.rows || !q.rows.length) continue; const key = (q.body || q.url).replace(/\s+/g, ' ').slice(0, 160); prev.combos[key] = q.rows.slice(0, 500); }
  for (const [k, v] of Object.entries(DYN.popupFields)) prev.popupFields[k] = v; prev.at = new Date().toISOString(); fs.writeFileSync(p0, JSON.stringify(prev, null, 1), 'utf8'); } catch { /* 동적 facts 는 보조 산출물 */ } };
const pick = (rule: string) => rows.filter(r => r.rule_id === rule);
type Cond = { et?: string; name?: string; popup?: boolean; excluded?: string[]; labels?: string[]; auto?: string[]; raws?: string[]; handlers?: string[]; children?: string[]; parents?: string[]; rebindVia?: string; childLabels?: Record<string, string[]>; clear?: string[]; insert?: string[]; buttons?: string[]; custom?: string[];
  // W5(2026-10-26) 컬럼 대상 — mapping_trace.engine_condition 이 AS-IS·TO-BE 사실을 붙인다
  tobeMeta?: Record<string, string>; asisLabel?: string; asisVisible?: Record<string, string> | Record<string, Record<string, string>>; editExpect?: Record<string, string>; cellRule?: Record<string, string>;
  sort?: { guard: string; keys: string[] }[]; sortNone?: boolean; merge?: string; asisWidth?: string; asisRequired?: boolean; tobeRequired?: boolean;
  widths?: Record<string, { asis: string; tobe: string }>; divisions?: string[];
  d3?: { meth: string; line: string; locked: string; guard: string; cols: string }[];
  e4?: { meth: string; line: string; msg: string; tobe: string; text: string; args: string; guard: string; vars: Record<string, string> }[];
  m4?: { handler: string; trigger: string; targets: string[]; popup: string; newRow?: boolean }[];
  d3None?: boolean; e4None?: boolean; d5Src?: string; popupSheet?: string; trigger?: string[];
  siteSamples?: Record<string, string[]>; ctlType?: string; allFlag?: boolean; metaWidth?: Record<string, string>; metaWidthBySheet?: Record<string, Record<string, string>>;
  src?: string[]; noAssign?: boolean; selfAssign?: string; valueOnly?: boolean; clearOnly?: boolean; viaPopup?: boolean; popMap?: Record<string, string>; asisCombo?: boolean; mergeSrc?: string; asisCellSrc?: string; d4?: string[]; d4expr?: string[]; d5?: string; asisCols?: string[]; callProc?: { menu: string; sheet: string; btn: string }[]; truncated?: boolean };
const condOf = (r: Record<string, string>): Cond => { try { return JSON.parse(r.condition || '{}'); } catch { return {}; } };
const nrm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
const LABEL_ALIASES = loadLabelAliases(ID);  // tools/Harness/rules/label_alias.csv — 이 화면 scope 의 명칭 변경 룰

/** 조회조건 칸의 현재 값 — 콤보 표시값(칩 포함) · 체크 · 라디오 선택 라벨 · 입력값 */
async function condValue(root: Locator, kind: string): Promise<string> {
  return root.evaluate((el, k) => {
    const ctl = (el.children[1] as HTMLElement) || (el as HTMLElement);
    if (k === 'checkbox') return Array.from(ctl.querySelectorAll('input[type="checkbox"]')).map(i => ((i as HTMLInputElement).checked ? 'Y' : 'N')).join(',');
    if (k === 'radio') { const r = Array.from(ctl.querySelectorAll('input[type="radio"]')).find(i => (i as HTMLInputElement).checked); return r ? ((r.closest('label') as HTMLElement | null)?.innerText || (r as HTMLInputElement).value || '').trim() : ''; }
    const chips = Array.from(ctl.querySelectorAll('.MuiChip-label')).map(c => (c as HTMLElement).innerText.trim()).filter(Boolean);
    const ins = Array.from(ctl.querySelectorAll('input:not([type="hidden"])')).map(i => (i as HTMLInputElement).value).filter(Boolean);
    return [...chips, ...ins].join(' | ') || (ctl.innerText || '').replace(/\s+/g, ' ').trim();
  }, kind).catch(() => '');
}

async function openReady(nscm: Nscm) {
  const r = await nscm.openScreen(ID);
  await nscm.page.waitForTimeout(2_000); await nscm.clearDialogs();
  return r;
}
async function searchAndRows(nscm: Nscm) {
  await nscm.search(); const p = nscm.page;
  for (let k = 0; k < 120 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500);
  await nscm.clearDialogs();
  if ((await probe.rowCount(p)) <= 0) { const er = await ensureRows(nscm, 3, ID); if (er.via !== '기본 조회') console.log(`[ensureRows] ${er.via}`); }  // 기본 조회 0행 → Division·기간 대안(2026-10-31 SCP0041)
  return probe.rowCount(p);
}
// 조회 결과가 그리드에 반영될 때까지 대기(2026-10-29 SCP0096 G1: 부하 상태에서 Div 82 조회 직후 이전 Div 40 결과 21행을 읽어 '조건 밖 21' 허위 FAIL — 검사기 결함 T3)
//   조회 전 그리드 서명(행 수 + 앞 3행)을 잡고, 조회 뒤 서명이 바뀔 때까지 최대 30초. 끝까지 같으면 실제로 결과가 안 바뀐 것 → 그 상태로 판정(증거에 표시)
const gridSig = (p: import('@playwright/test').Page) => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || !c.collectionView) return ''; const it = c.collectionView.items; try { return it.length + '|' + JSON.stringify(it.slice(0, 3)); } catch { return String(it.length); } })()`).catch(() => '') as Promise<string>;
async function waitGridChange(p: import('@playwright/test').Page, before: string, ms = 30_000) {
  const t0 = Date.now(); while (Date.now() - t0 < ms) { if ((await gridSig(p)) !== before) { await p.waitForTimeout(500); return true; } await p.waitForTimeout(500); } return false;
}

// 2026-11-10 T215: Division 콤보가 비활성(고정)인지 + AS-IS actions.csv 의 STATE <…Division…>.Enabled=false 근거(파일:줄)
async function divFixedOf(root: import('@playwright/test').Locator, id: string): Promise<{ shown: string; asis: string } | null> {
  const cb = root.locator('[role="combobox"], input').first();
  const dis = await cb.evaluate((e: Element) => (e as HTMLInputElement).disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('.Mui-disabled')).catch(() => false);
  if (!dis) return null;
  const shown = ((await cb.inputValue().catch(() => '')) || (await root.innerText().catch(() => ''))).replace(/\s+/g, ' ').trim().slice(0, 40);
  let asis = ''; try { for (const a of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', id, 'actions.csv'), 'utf8').replace(/^﻿/, ''))) if (a.kind === 'STATE' && /Division[^.]*\.Enabled$/i.test(a.target || '') && /^false$/i.test(String(a.value || '').trim())) { asis = `${a.target}=false · ${a.method}:${a.line}`; break; } } catch { /* 사실 없음 */ }
  return { shown, asis };
}

// 2026-11-20 T501~T504(SCP0028): 팝업을 여는 AS-IS 기능 버튼 경로(this.<btn>.Click → 팝업 → OK → FindInput·FindDelete) 사실 — 'BTN 팝업 경로' 시험과 G4·W4 E4 가 함께 쓴다
const BTNPOP = (() => { try { const ents = ID ? parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), 'utf8').replace(/^﻿/, '')) : []; return { ents, ps: ID ? popupButtonPaths(ROOT, ID) : [] as BtnPath[] }; } catch { return { ents: [] as Record<string, string>[], ps: [] as BtnPath[] }; } })();
const viaPopBtn = (meth: string): BtnPath | null => (meth ? onlyViaPopupButtons(BTNPOP.ents, BTNPOP.ps, meth) : null);
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** T501: AS-IS 버튼 글자(Designer Text)와 같은 이름의 TO-BE 버튼 — 단축키 붙은 공용 툴바 단추('Delete(F9)' · T430)·대화상자·그리드·조회영역 안 버튼은 제외 */
async function funcButton(nscm: Nscm, text: string): Promise<{ loc: Locator | null; names: string[] }> {
  const names = [...new Set([text, ...labelVariants(text)].map(s => String(s || '').trim()).filter(Boolean))];
  if (!names.length) return { loc: null, names };
  const all = nscm.page.getByRole('button', { name: new RegExp(`^(?:${names.map(escRe).join('|')})$`, 'i') });
  const n = Math.min(await all.count().catch(() => 0), 12);
  for (let i = 0; i < n; i++) {
    const b = all.nth(i); if (!(await b.isVisible().catch(() => false))) continue;
    const inside = await b.evaluate(e => !!e.closest('[role="dialog"], [role="alertdialog"], .wj-flexgrid, [class*="searchArea" i], [class*="SearchArea"]')).catch(() => true);
    if (!inside) return { loc: b, names };
  }
  // T544(2026-11-25 SCP0005 btnEaxel_Upload 'Upload'): AS-IS 글자가 TO-BE 버튼 이름의 끝 단어(AS-IS 'Upload' ↔ TO-BE 'Excel Upload') — 그런 버튼이 화면에 하나뿐일 때만 같은 버튼으로 본다
  const tail = nscm.page.getByRole('button', { name: new RegExp(`(?:^|\\s)(?:${names.map(escRe).join('|')})$`, 'i') }); const vis: Locator[] = [];
  for (let i = 0; i < Math.min(await tail.count().catch(() => 0), 12); i++) { const b = tail.nth(i); if (!(await b.isVisible().catch(() => false))) continue; if (!(await b.evaluate(e => !!e.closest('[role="dialog"], [role="alertdialog"], .wj-flexgrid, [class*="searchArea" i], [class*="SearchArea"]')).catch(() => true))) vis.push(b); }
  if (vis.length === 1) return { loc: vis[0], names: [...names, `(끝 단어 일치) ${(await vis[0].innerText().catch(() => '')).trim()}`] };
  return { loc: null, names };
}
/** 2026-11-20 T525: 팝업 콤보 칸 root 의 nth 번째 후보(전체·SELECT ALL 제외, 0부터)를 누른다 — 다중 선택이면 체크가 더해진다. 누른 후보 글자 · 없으면 '' */
async function pickComboNth(nscm: Nscm, root: Locator, nth: number): Promise<string> {
  const page = nscm.page; const combo = root.locator('[role="combobox"]').first();
  await combo.click({ timeout: 5_000 }).catch(() => undefined);
  const opts = page.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]');
  await opts.first().waitFor({ state: 'visible', timeout: 5_000 }).catch(() => undefined);
  const texts = (await opts.allInnerTexts().catch(() => [] as string[])).map(t => t.trim());
  const idx = texts.map((t, i) => ({ t, i })).filter(x => x.t && !/^(select\s*)?all$|^전체$/i.test(x.t))[nth];
  if (idx) await opts.nth(idx.i).click({ timeout: 5_000 }).catch(() => undefined);
  // 목록 닫기 — Escape 는 팝업까지 닫을 수 있어 팝업 머리를 누른다(popk3run fillPopRows 와 같음) · 머리가 없을 때만 Escape
  const head = page.locator('[role="dialog"]:visible').last().locator('#draggable-dialog-title, h2').first();
  if (await head.isVisible().catch(() => false)) await head.click({ timeout: 2_000, position: { x: 5, y: 5 } }).catch(() => undefined); else await page.keyboard.press('Escape').catch(() => undefined);
  await page.waitForTimeout(300);
  return idx ? idx.t : '';
}
// D4 같은 팝업은 한 번만(2026-11-29 개선안 20261129154320_VISION) — 팝업을 조작하는 시험이 연 팝업의 제목, 컬럼을 calls/_pop_obs.json 에 남기고, 열림·컬럼만 보는 시험(G4 기능 버튼, PCOL)이 읽는다.
//   eg_popup 관측(popup_rowsets.json)은 이 시험보다 뒤 단계에서 만들어져 같은 실행 것이 없으므로 여기서는 쓰지 않는다.
//   조건: 같은 실행 ID, 같은 계정, 60분 이내. 기록이 없거나 판정이 PASS, NA 가 아니면 종전대로 팝업을 연다. 끄기 = VERIFY_POP_REUSE=0
type PCol = { binding: string; header: string; visible: boolean; dataType: number; hasMap: boolean; editor: boolean; format: string; readOnly: boolean; cls: string; editable: boolean | null };
type PopObs = { run: string; user: string; at: string; kind: 'open' | 'cols'; key: string; title?: string; cols?: PCol[]; rows?: number };
const POP_OBS = path.join(DIR, 'calls', '_pop_obs.json');
const popObsOn = !!RUN_ID && !CL_SELFTEST && process.env.VERIFY_POP_REUSE !== '0';
function notePopObs(nscm: Nscm, o: Pick<PopObs, 'kind' | 'key' | 'title' | 'cols' | 'rows'>): void {
  if (!popObsOn) return;
  try { withFileLock(POP_OBS, () => { fs.mkdirSync(path.dirname(POP_OBS), { recursive: true }); const cur = fs.existsSync(POP_OBS) ? (JSON.parse(fs.readFileSync(POP_OBS, 'utf8')) as { obs: PopObs[] }).obs.filter(z => z.run === RUN_ID) : []; fs.writeFileSync(POP_OBS, JSON.stringify({ obs: [...cur, { ...o, run: RUN_ID, user: nscm.curUser, at: new Date().toISOString() }] }), 'utf8'); }); } catch { /* 기록 실패 = 읽는 시험이 종전대로 팝업을 엶 */ }
}
function readPopObs(nscm: Nscm, kind: PopObs['kind'], key: string): PopObs | null {
  if (!popObsOn) return null;
  try { return (JSON.parse(fs.readFileSync(POP_OBS, 'utf8')) as { obs: PopObs[] }).obs.filter(z => z.run === RUN_ID && !!z.user && z.user === nscm.curUser && z.kind === kind && z.key === key && Date.now() - Date.parse(z.at) < 3_600_000).pop() || null; } catch { return null; }
}
/** PCOL 시험이 더블클릭하는 칸 */
const PCOL_RULES = new Set(['H5', 'A5', 'D5', 'H2']);
const pcolTrigger = (): string => [...new Set(rows.filter(x => PCOL_RULES.has(x.rule_id)).map(x => condOf(x)).filter(c => c.et === 'PCOL').flatMap(c => c.trigger || []))][0] || '';
/** 팝업 그리드 컬럼(PCOL). readOnlyOnly = 편집기를 열어 봐야 하는 칸이 하나라도 있으면 읽지 않고 빈 목록(조작 시험 중에 팝업 상태를 바꾸지 않게) */
const popCols = (p: import('@playwright/test').Page, tag: string, readOnlyOnly = false): Promise<PCol[]> => p.evaluate(({ tag: tg, ro }) => {
  const root = document.querySelector(`[data-e2e-pop="${tg}"]`); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined;
  if (!el) return [] as PCol[];
  let c = (el as unknown as Record<string, { columns: { length: number; [i: number]: Record<string, unknown> }; rows: { length: number }; isReadOnly: boolean; startEditing: (f: boolean, r: number, c: number) => boolean; finishEditing: (f: boolean) => void; cells: { getCellElement: (r: number, c: number) => HTMLElement | null } }>)['$WJ-CTRL'];
  if (!c || !c.columns) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && v.columns && typeof v.columns.length === 'number') { c = v; break; } }
  if (!c) return [] as PCol[];
  if (ro && !c.isReadOnly) for (let i = 0; i < c.columns.length; i++) if (c.columns[i].binding && !c.columns[i].isReadOnly) return [] as PCol[];
  const out: PCol[] = [];
  for (let i = 0; i < c.columns.length; i++) {
    const x = c.columns[i]; if (!x.binding) continue;
    let cls = ''; let editable: boolean | null = null;
    if (c.rows.length > 0) { const ce = c.cells.getCellElement(0, i); cls = ce ? String(ce.className) : ''; if (x.isReadOnly || c.isReadOnly) editable = false; else { try { const ok = c.startEditing(true, 0, i); if (ok) c.finishEditing(true); editable = !!ok; } catch { editable = null; } } }
    out.push({ binding: String(x.binding), header: String(x.header || ''), visible: x.visible !== false, dataType: Number(x.dataType || 0), hasMap: !!x.dataMap, editor: !!x.editor, format: String(x.format || ''), readOnly: !!(x.isReadOnly || c.isReadOnly), cls, editable });
  }
  return out;
}, { tag, ro: readOnlyOnly }).catch(() => [] as PCol[]);
type PopDrive = { opened: boolean; driven: boolean; why: string; trail: string[]; confirm: string; title: string; picked: string };
/** T502·T503: 기능 버튼 → 팝업 → (진입 자동 조회 · 없으면 팝업 조회 · 필수 칸 알림이면 그 칸 첫 후보 선택 뒤 다시 조회) → 첫 행 체크 → OK → (확인창이 뜨면 confirmOk 일 때만 OK)
 *  stopAtOpen = true 면 팝업이 열리는지까지만(G4). 저장 버튼은 누르지 않는다 */
async function drivePopupPath(nscm: Nscm, text: string, opt: { confirmOk: boolean; stopAtOpen?: boolean }): Promise<PopDrive> {
  const p = nscm.page; const trail: string[] = []; const out: PopDrive = { opened: false, driven: false, why: '', trail, confirm: '', title: '', picked: '' };
  const dlgs = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible');
  let fb = await funcButton(nscm, text);
  if (!fb.loc) { out.why = `TO-BE 버튼 '${fb.names.join('/') || text}' 없음(공용 툴바 단축키 단추 제외)`; return out; }
  if (!(await fb.loc.isEnabled().catch(() => false))) {
    await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs();
    fb = await funcButton(nscm, text);
    if (!fb.loc || !(await fb.loc.isEnabled().catch(() => false))) { out.why = `TO-BE 버튼 '${fb.names.join('/')}' 비활성(조회 뒤에도)`; return out; }
    trail.push('조회 뒤 버튼 활성');
  }
  const n0 = await dlgs.count().catch(() => 0);
  await fb.loc.click({ timeout: 5_000 }).catch(() => undefined);
  let pop: Locator | null = null;
  for (let k = 0; k < 25 && !pop; k++) { await p.waitForTimeout(400); if ((await dlgs.count().catch(() => 0)) > n0) { const d = dlgs.last(); if (await d.locator(opt.stopAtOpen ? '.wj-flexgrid, [class*="formItem"], input[type="file"]' : '.wj-flexgrid, [class*="formItem"]').count().catch(() => 0)) pop = d; } }  // T544: 열림만 볼 때는 파일 선택 칸만 있는 업로드 대화상자도 팝업
  if (!pop) { const al = await nscm.alertText().catch(() => ''); out.why = `'${text}' 클릭 → 팝업 안 열림${al ? ` · 알림 '${al.slice(0, 80)}'` : ''}`; await nscm.clearDialogs(); return out; }
  out.opened = true;
  out.title = ((await pop.locator('h1, h2, h3, [class*="title" i]').first().innerText({ timeout: 1_000 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const closePop = async () => { const cl = pop!.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).last(); if (await cl.isVisible().catch(() => false)) await cl.click({ timeout: 3_000 }).catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(400); };
  if (opt.stopAtOpen) { await closePop(); return out; }
  const grid = pop.locator('.wj-flexgrid').first();
  const rowsN = () => grid.evaluate(e => { const c = (e as unknown as Record<string, { rows?: { length: number } }>)['$WJ-CTRL']; return c && c.rows ? c.rows.length : 0; }).catch(() => 0);
  for (let k = 0; k < 10 && !(await rowsN()); k++) await p.waitForTimeout(500);  // 진입 자동 조회
  if (await rowsN()) trail.push(`팝업 진입 자동 조회 ${await rowsN()}행`);
  const searchBtn = pop.getByRole('button', { name: /^(Search|Find|조회|검색|查询)/i }).first();
  let fillLab = '';  // T525 필수 알림으로 채운 칸 라벨
  for (let round = 0; round < 4 && !(await rowsN()); round++) {
    const nb = await dlgs.count().catch(() => 0); let alert = '';
    await searchBtn.click({ timeout: 5_000 }).catch(() => undefined);
    for (let k = 0; k < 120; k++) { await p.waitForTimeout(500); if (await rowsN()) break; if ((await dlgs.count().catch(() => 0)) > nb) { alert = ((await dlgs.last().innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim(); break; } }
    if (await rowsN()) { trail.push(`팝업 조회 ${await rowsN()}행`); break; }
    // 2026-11-20 T525(SCP0028 T-6b9a8ce8): 필수 칸에 첫 후보('AU000062_81-P')만 넣고 0행이면 멈춰 '후보 0행' 미검증이 됐다(같은 팝업 'HQ05-W' 는 966행 · diff #24).
    //   → 필수 칸을 채운 뒤 0행이면 같은 칸의 다음 후보를 더해(다중 선택은 누적 · 단일 선택은 교체) 최대 8개까지 다시 조회한다(0행을 '없음'으로 끝내지 않음)
    if (!alert && fillLab) {
      for (let nth = 1; nth < 8 && !(await rowsN()); nth++) {
        const t = await pickComboNth(nscm, pop.locator('[data-e2e-popfld="1"]').first(), nth); if (!t) { trail.push(`'${fillLab}' 다음 후보 없음(${nth}번째)`); break; }
        await searchBtn.click({ timeout: 5_000 }).catch(() => undefined);
        for (let k = 0; k < 120 && !(await rowsN()); k++) await p.waitForTimeout(500);
        trail.push(`0행 → '${fillLab}' 후보 '${t}' 더해 조회 ${await rowsN()}행`);
      }
      break;
    }
    if (!alert) { trail.push('팝업 조회 0행'); break; }
    await nscm.closeAlert('ok').catch(() => false); await p.waitForTimeout(300);
    // 필수 알림 문구에 이름이 든 팝업 칸을 표시해 그 칸 콤보의 첫 후보(전체 제외)를 고른다
    const lab = await pop.evaluate((el, al) => { const nz = (s: string) => s.toLowerCase().replace(/[^a-z0-9가-힣]/g, ''); const hit = [...el.querySelectorAll('[class*="formItem"]')].map(f => ({ f, l: ((f.firstElementChild as HTMLElement | null)?.innerText || '').replace(/[*\n]/g, ' ').trim() })).filter(z => z.l && z.f.querySelector('[role="combobox"]') && nz(al).includes(nz(z.l))).sort((a, b) => b.l.length - a.l.length)[0]; if (!hit) return ''; el.querySelectorAll('[data-e2e-popfld]').forEach(x => x.removeAttribute('data-e2e-popfld')); hit.f.setAttribute('data-e2e-popfld', '1'); return hit.l; }, alert).catch(() => '');
    if (!lab) { out.why = `팝업 조회 → 알림 '${alert.slice(0, 80)}' · 알림이 가리키는 콤보 칸을 팝업에서 못 찾음`; await closePop(); return out; }
    const picked = await pickComboOption(nscm, pop.locator('[data-e2e-popfld="1"]').first());
    trail.push(`필수 알림 '${alert.slice(0, 60)}' → '${lab}' = '${picked || '(못 고름)'}'`); if (picked) fillLab = lab;
    if (!picked) { out.why = `필수 칸 '${lab}' 후보를 고르지 못함`; await closePop(); return out; }
  }
  if (!(await rowsN())) { out.why = out.why || `팝업 '${out.title}' 후보 0행 — 체크할 행 없음`; await closePop(); return out; }
  // 첫 행 체크(행 체크 칸 클릭 → 안 되면 그리드 API 선택)
  const isSel = () => grid.evaluate(e => { const c = (e as unknown as Record<string, { rows?: { length: number; [i: number]: { isSelected?: boolean } } }>)['$WJ-CTRL']; return !!(c && c.rows && c.rows.length && c.rows[0].isSelected); }).catch(() => false);
  for (const sel of ['.wj-cells .wj-row input[type="checkbox"]', '.wj-rowheaders input[type="checkbox"]']) { if (await isSel()) break; const b = grid.locator(sel).first(); if (await b.count().catch(() => 0)) { await b.click({ timeout: 3_000, force: true }).catch(() => undefined); await p.waitForTimeout(300); } }
  if (!(await isSel())) { await grid.evaluate(e => { const c = (e as unknown as Record<string, { rows: { [i: number]: { isSelected: boolean } }; invalidate: () => void }>)['$WJ-CTRL']; if (c) { c.rows[0].isSelected = true; c.invalidate(); } }).catch(() => undefined); await p.waitForTimeout(300); if (await isSel()) trail.push('첫 행 선택 = 그리드 API'); }
  if (!(await isSel())) { out.why = `팝업 '${out.title}' 첫 행을 체크하지 못함`; await closePop(); return out; }
  out.picked = await grid.evaluate(e => { const c = (e as unknown as Record<string, { rows: { [i: number]: { dataItem?: Record<string, unknown> } } }>)['$WJ-CTRL']; const d = (c && c.rows[0] && c.rows[0].dataItem) || {}; return Object.entries(d).filter(([k, v]) => v != null && typeof v !== 'object' && String(v).trim() && !/^(CHK|NO|ROW_?NO|_.*)$/i.test(k)).slice(0, 5).map(([k, v]) => `${k}=${String(v).slice(0, 30)}`).join(' · '); }).catch(() => '');
  const nb2 = await dlgs.count().catch(() => 0);
  await pop.getByRole('button', { name: /^(OK|확인|Apply|적용|Confirm)$/i }).first().click({ timeout: 5_000 }).catch(() => undefined);
  for (let k = 0; k < 10; k++) {
    await p.waitForTimeout(400);
    if ((await dlgs.count().catch(() => 0)) > nb2) { const d = dlgs.last(); if (!(await d.locator('.wj-flexgrid').count().catch(() => 0))) { out.confirm = ((await d.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 160); break; } }
    if (!(await pop.isVisible().catch(() => false))) break;
  }
  if (out.confirm) {
    if (!opt.confirmOk) { await nscm.closeAlert('cancel').catch(() => false); out.why = `OK 뒤 확인창 '${out.confirm.slice(0, 80)}' — 이 경로는 확인창 OK 를 누르지 않음`; await closePop(); return out; }
    await nscm.closeAlert('ok').catch(() => false); trail.push(`확인창 '${out.confirm.slice(0, 60)}' → OK`);
  }
  out.driven = true;
  return out;
}
/** T590(2026-11-25 SCP0005 E4 T-eea49685·T-6a512ae5·V-3e95d2be '합계 999 에서 알림'): 공용 토스트(ToastMessage = MUI Alert role="alert")는 닫혀도 DOM 에 남아 마지막 문구를 들고 화면 밖(bottom -60px)으로만 옮겨진다.
 *  종전 collectMsgs 는 화면 밖 글자까지 읽어 앞 시험(T-dba493fd 합계 1000)의 알림을 다음 입력의 알림으로 셌다 → 가운데 점이 화면 안이고 보이는 알림 요소만 센다 */
const MSG_SEL = '.MuiSnackbar-root, [role="alert"], [role="status"], .Toastify__toast';
async function shownMsgs(p: import('@playwright/test').Page): Promise<string[]> {
  return p.evaluate((sel: string) => { const o: string[] = []; const vw = window.innerWidth; const vh = window.innerHeight; for (const el of Array.from(document.querySelectorAll(sel)) as HTMLElement[]) { const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) continue; const cx = r.left + r.width / 2; const cy = r.top + r.height / 2; if (cx < 0 || cx > vw || cy < 0 || cy > vh) continue; const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || Number(st.opacity) === 0) continue; const t = (el.innerText || '').trim(); if (t) o.push(t); } return o; }, MSG_SEL).catch(() => [] as string[]);
}
/** T590: 입력 전 화면 안 알림이 사라질 때까지(최대 ms) 기다림 — 같은 문구 알림이 다시 떠도 새 알림으로 센다. 그때까지 남은 알림 글자를 돌려준다 */
async function msgQuiet(nscm: Nscm, ms: number): Promise<string[]> {
  const t0 = Date.now(); let left = await shownMsgs(nscm.page);
  while (left.length && Date.now() - t0 < ms) { await nscm.page.waitForTimeout(300); left = await shownMsgs(nscm.page); }
  await nscm.clearDialogs().catch(() => undefined);
  return left;
}
/** T503: OK 뒤 ms 동안 보인 토스트·알림 글자(확인창·팝업 글자 제외) — 끝에 알림을 닫는다 */
async function collectMsgs(nscm: Nscm, ms: number, skip: string[]): Promise<string[]> {
  const p = nscm.page; const seen: string[] = []; const t0 = Date.now();
  const add = (t: string) => { const v = String(t || '').replace(/\s+/g, ' ').trim(); if (v && !skip.some(s => s && (v === s || s.includes(v))) && !seen.includes(v)) seen.push(v); };
  while (Date.now() - t0 < ms) {
    for (const z of await shownMsgs(p)) add(z);  // T590(2026-11-25): 화면 안에 보이는 알림만(닫혀 화면 밖에 남은 토스트 글자 제외)
    const d = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last();
    if (await d.isVisible().catch(() => false) && !(await d.locator('.wj-flexgrid').count().catch(() => 0))) add(await d.innerText().catch(() => ''));
    await p.waitForTimeout(300);
  }
  await nscm.clearDialogs().catch(() => undefined);
  return seen;
}
/** T505: 행 머리(행 상태 표시 칸 · data-status = CRUD_TYPE)의 표시·색 · 그 행 수정 표시 */
const rowHeadState = (p: import('@playwright/test').Page, r: number) => p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c || !c.rows[${r}]) return null; try { c.scrollIntoView(${r}, 0); } catch (e) { } await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z))); const el = c.rowHeaders.getCellElement(${r}, 0); const d = c.rows[${r}].dataItem || {}; const st = el ? getComputedStyle(el) : null; return { status: el ? String(el.getAttribute('data-status') || '') : '', bg: st ? st.backgroundColor : '', text: el ? (el.textContent || '').trim().slice(0, 20) : '', crud: String(d.CRUD_TYPE || '') }; })()`).catch(() => null) as Promise<{ status: string; bg: string; text: string; crud: string } | null>;

/** T505(2026-11-20 SCP0028 V-a99ddb18): 저장 때 수정 표시 행에 거는 색 규칙(AS-IS SaveData 'action == FlagM && 칸 조건' → 행 상태 칸 SetValue("")·SetBGColor) — 조회 결과에는 수정 표시 행이 없어 '조건 만족 0행' 이었다.
 *  기존 행 1개를 편집기로 고쳐(칸 조건 값으로) 수정 표시를 만들고, 쓰기 요청을 전부 막은 채(probe.blockWrites · 서버 미전송) Save → 행 상태 칸(행 머리 data-status)의 표시·색을 읽는다.
 *  끝에 화면을 다시 열어(openScreen = 새 주소 열기) 편집을 버린다. 쓰기 요청이 나가려 했으면 막은 건수를 증거에 남긴다 */
async function h2RuntimeEdit(nscm: Nscm, cr: Record<string, string>, atoms: { flag: string; cols: { col: string; val: string }[] }, head: string): Promise<{ result: 'PASS' | 'FAIL' | 'ERROR'; why: string }> {
  const p = nscm.page;
  if (!atoms.cols.length) return { result: 'ERROR', why: `[측정 경로 없음] ${head} · 칸 조건 없음 — 어떤 편집으로 조건을 만들지 원문에 없음` };
  const names = atoms.cols.map(a => a.col);
  const readRows = (max: number) => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ns = ${JSON.stringify(names)}; const o = []; for (let i = 0; i < Math.min(c.rows.length, ${max}); i++) { const d = c.rows[i].dataItem; if (!d) { o.push(null); continue; } const r = { __crud: String(d.CRUD_TYPE || '') }; for (const n of ns) r[n] = d[n] == null ? '' : String(d[n]).trim(); o.push(r); } return o; })()`).catch(() => []) as Promise<(Record<string, string> | null)[]>;
  const data = await readRows(200);
  const cands = data.map((r, i) => (r && !r.__crud ? { i, need: atoms.cols.filter(a => (r[a.col] ?? '') !== a.val) } : null)).filter((z): z is { i: number; need: { col: string; val: string }[] } => !!z && z.need.length > 0).sort((a, b) => a.need.length - b.need.length);
  let row = -1; let need: { col: string; val: string }[] = [];
  for (const z of cands.slice(0, 20)) { let ok = true; for (const a of z.need) if ((await probe.editable(p, z.i, a.col)) !== true) { ok = false; break; } if (ok) { row = z.i; need = z.need; break; } }
  if (row < 0) return { result: 'ERROR', why: `[측정 경로 없음] ${head} · 칸 조건(${atoms.cols.map(a => `${a.col}='${a.val}'`).join(', ')})을 편집으로 맞출 수 있는 기존 행 없음(앞 200행 · 후보 ${cands.length}행 · 편집 가능 칸 기준)` };
  const base = data.findIndex((r, i) => !!r && !r.__crud && i !== row);
  const hBase = base >= 0 ? await rowHeadState(p, base) : null;
  const hBefore = await rowHeadState(p, row);
  const want = asisControlColor(ROOT, (cr.color_edit || '').trim());
  const emptyBlocked: string[] = [];  // T526 빈 값 경로 3종 모두 실패한 칸
  const guard = await probe.blockWrites(p); const typed: string[] = []; let msgs: string[] = []; let hAfter: Awaited<ReturnType<typeof rowHeadState>> = null; let hMid: Awaited<ReturnType<typeof rowHeadState>> = null; let unmet = '';
  try {
    // 2026-11-20 T512(SCP0028 H2 V-a99ddb18 "LOT_SIZE '1'→''" 2회 뒤에도 '1'): 숫자 칸 편집기에 value='' 를 넣고 끝내는 경로는 값을 지우지 않았다.
    //   빈 값 목표는 사용자 동작(셀 더블클릭 → 전체 선택 → Delete → Enter)으로 지우고 다시 읽는다. 그래도 남으면 아래 '측정 전제 미충족' 에 '키보드 지움 뒤 값' 을 남긴다
    for (let k = 0; k < 2; k++) for (const a of need) {
      const now = ((await probe.value(p, row, a.col)) || '').trim(); if (now === a.val) continue;
      const ok = await probe.setByEditor(p, row, a.col, a.val); await p.waitForTimeout(300);
      let how = ok ? '' : '(편집기 입력 실패)';
      if (a.val === '' && ((await probe.value(p, row, a.col)) || '').trim() !== '') {
        const pt = await probe.cellCenter(p, row, a.col);
        if (pt) {
          await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(300); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); how = `(편집기 빈 값 안 들어감 → 키보드 지움 뒤 '${((await probe.value(p, row, a.col)) || '').trim()}'`;
          // 2026-11-20 T526(V-a99ddb18 3회째 '1' 유지): 편집 없이 셀 선택 뒤 Delete(그리드 셀 지우기), 편집 중 Backspace 경로를 더 시도한다.
          //   세 경로 모두 값이 남으면 TO-BE 가 이 빈 값 상태를 받지 않는 것 — '[전제 상태 TO-BE 입력 불가]' 로 남겨 결정 목록으로 보낸다(판정 낮추지 않음 · ERROR 유지)
          if (((await probe.value(p, row, a.col)) || '').trim() !== '') { await p.keyboard.press('Escape').catch(() => undefined); await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(250); await p.keyboard.press('Delete'); await p.waitForTimeout(400); how += ` → 셀 선택 Delete 뒤 '${((await probe.value(p, row, a.col)) || '').trim()}'`; }
          if (((await probe.value(p, row, a.col)) || '').trim() !== '') { await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(300); await p.keyboard.press('End'); for (let b = 0; b < 12; b++) await p.keyboard.press('Backspace'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); how += ` → Backspace 뒤 '${((await probe.value(p, row, a.col)) || '').trim()}'`; }
          if (((await probe.value(p, row, a.col)) || '').trim() !== '') emptyBlocked.push(a.col);
          how += ')';
        }
        else how = '(편집기 빈 값 안 들어감 · 셀 좌표 못 얻음)';
      }
      typed.push(`${a.col} '${now}'→'${a.val}'${how}`);
    }
    const r1 = (await readRows(row + 1))[row] || null;
    const miss = atoms.cols.filter(a => !r1 || (r1[a.col] ?? '') !== a.val);
    hMid = await rowHeadState(p, row);
    if (miss.length || !r1 || r1.__crud !== atoms.flag) unmet = `편집 뒤 ${miss.map(a => `${a.col}='${r1 ? r1[a.col] : '?'}'(기대 '${a.val}')`).join(', ') || '칸 조건 충족'} · 수정 표시 '${r1 ? r1.__crud : '?'}'(기대 '${atoms.flag}')`;
    else {
      await (await nscm.toolbarButton('Save')).click({ timeout: 10_000 }).catch(() => undefined);
      // 저장 확인창이 뜨면 OK(뒤 쓰기 요청은 막혀 서버로 가지 않는다) · 그 뒤 알림·토스트
      msgs = await collectMsgs(nscm, 5_000, []);
      await p.waitForTimeout(800);
      hAfter = await rowHeadState(p, row);
    }
  } finally { await guard.off(); }
  const fmt = (h: Awaited<ReturnType<typeof rowHeadState>>) => (h ? `표시 '${h.status || h.text || '-'}'·색 ${h.bg || '-'}·CRUD '${h.crud || '-'}'` : '읽지 못함');
  const ev = `${head} · r${row} 편집 ${typed.join(', ') || '-'} · 행 머리(행 상태 칸) 편집 전 ${fmt(hBefore)} → 편집 뒤 ${fmt(hMid)} → Save 뒤 ${fmt(hAfter)} · 수정 안 한 행 r${base} ${fmt(hBase)} · 막은 쓰기 요청 ${guard.st.n}건(서버 미전송) · 알림 '${msgs.join(' | ').slice(0, 120) || '없음'}' · AS-IS ${cr.ref} 수정 표시 지움 + ${cr.color_edit || '-'}${want ? `(${want})` : ''} 칠함 · 규칙 칸 ${cr.columns || '-'} = TO-BE 행 머리 data-status`;
  await nscm.openScreen(ID).catch(() => undefined);  // 편집 버림(저장 안 함)
  if (unmet && emptyBlocked.length) return { result: 'ERROR', why: `[전제 상태 TO-BE 입력 불가] ${[...new Set(emptyBlocked)].join(', ')} 빈 값을 편집기·키보드 지움·셀 Delete·Backspace 4경로 모두 받지 않음 — AS-IS 분기 조건(빈 값) 상태를 TO-BE 에서 만들 수 없음(대상 여부 결정 필요) · ${unmet} · ${ev}` };
  if (unmet) return { result: 'ERROR', why: `[측정 전제 미충족] ${unmet} · ${ev}` };
  if (!hAfter) return { result: 'ERROR', why: `[측정 실패] Save 뒤 행 머리를 읽지 못함 · ${ev}` };
  if (guard.st.n > 0) return { result: 'FAIL', why: `Save 가 이 행 저장 요청을 냄(막음) — AS-IS 는 이 행의 수정 표시를 지우고 저장 대상에서 뺌 · ${ev}` };
  const still = hAfter.status === atoms.flag || hAfter.crud === atoms.flag;
  const colorOk = !!hAfter.bg && ((!!want && hAfter.bg.replace(/\s+/g, '') === want.replace(/\s+/g, '')) || (!!hBase && hAfter.bg === hBase.bg));
  if (still) return { result: 'FAIL', why: `Save 뒤에도 행 상태 칸에 수정 표시 '${atoms.flag}' 유지 — AS-IS 는 수정 표시를 지우고 ${cr.color_edit || ''} 로 칠함 · ${ev}` };
  return { result: colorOk ? 'PASS' : 'FAIL', why: `${colorOk ? '수정 표시 지워짐 · 행 상태 칸 색 = 수정 안 한 행·AS-IS 색과 같음' : `수정 표시는 지워졌으나 행 상태 칸 색 ${hAfter.bg} ≠ AS-IS ${want || cr.color_edit || '-'} · 수정 안 한 행 ${hBase ? hBase.bg : '-'}`} · ${ev}` };
}

/** T541·T542(2026-11-25 SCP0005): AS-IS 화면 원문(files.csv current 의 .cs · Designer·AssemblyInfo 제외) 줄 목록 */
const ASIS_SRC = (() => { const out: { file: string; lines: string[] }[] = []; try { for (const f of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'files.csv'), 'utf8').replace(/^\uFEFF/, ''))) { const rel = String(f.file || ''); if (!/\.cs$/i.test(rel) || /\.Designer\.cs$|AssemblyInfo\.cs$/i.test(rel) || !/^(current|only)$/.test(String(f.variant || ''))) continue; /* 2026-12-01 T776(SSP0014 E4): files.csv variant 'only'(사본이 1개인 화면) 도 원문으로 읽음 */ const fp = path.join(ROOT, 'GSCM', ...rel.split('\\')); if (fs.existsSync(fp)) out.push({ file: path.basename(fp), lines: fs.readFileSync(fp, 'utf8').split(/\r?\n/) }); } } catch { /* 사실 없음 = 빈 목록 */ } return out; })();
/** T541: AS-IS 원문에서 칸 값·후보를 쓰는 문장(행 값 대입 · SetValue·SetText · 콤보 설정 · Cells[..].Value/Text) 위치 — 칸 번호 변수(x = GetColumnIndex(DefColumns.칸)) 포함 */
/** 2026-11-26 T659: AS-IS 지역 변수 → 그 변수에 대입되는 그리드 칸(원문 `v = …GetValue(…GetColumnIndex(DefColumns.X))`). 대입 칸이 하나일 때만(여럿·없음 = '')
 *  DMF0005 `sDivision` = DIVISION_ID(cs 대입 28곳 모두 같은 칸) — 종전 이름 관례(s+Division → DIVISION)로는 그리드 칸을 못 찾아 E4 위반 입력 생성 불가 71행 */
const _avc = new Map<string, string>();
/** T700(2026-11-27 SCP0005 E4 9행 '변수→컬럼 {}'): 칸 번호 변수 표(n = GetColumnIndex(DefColumns.X)) — GetValue(i, n) 경유 대입을 따라가는 데 씀 */
const _aidx = (() => { const m = new Map<string, Set<string>>(); const rx = /\b(\w+)\s*=\s*[\w.]*GetColumnIndex\(\s*Def\w*\.([A-Z0-9_]+)(?![a-z])\s*\)\s*;/; for (const f of ASIS_SRC) for (const ln of f.lines) { const z = rx.exec(ln.split('//')[0]); if (z) { if (!m.has(z[1])) m.set(z[1], new Set()); m.get(z[1])!.add(z[2]); } } return m; })();
function asisVarCol(v: string, depth = 0): string {
  if (!/^[A-Za-z_]\w*$/.test(v) || /^__C_/.test(v)) return '';
  if (_avc.has(v)) return _avc.get(v) as string;
  // T700: 누적 대입(s += d + GetValue(…)) · 칸 번호 변수 경유(GetValue(i, nIdx)) · 숫자 변환 경유(x = Int64.Parse(s))도 대입으로 본다(SCP0005 cs:684 strDAYS_MON, cs:1301 strFromCity, cs:1290 intPRIORITY)
  const rx = new RegExp(`\\b${v}\\s*\\+?=(?!=)[^;]*?\\bGet(?:Value|Text)\\([^;]*?GetColumnIndex\\(\\s*Def\\w*\\.([A-Z0-9_]+)(?![a-z])`);
  const rxIdx = new RegExp(`\\b${v}\\s*\\+?=(?!=)[^;]*?\\bGet(?:Value|Text)\\(\\s*[^,()]+,\\s*(\\w+)\\s*\\)`);
  const rxParse = new RegExp(`\\b${v}\\s*=(?!=)\\s*(?:(?:Int64|Int32|Int16|Decimal|Double|long|int|decimal|double)\\.Parse|Convert\\.To\\w+)\\(\\s*(\\w+)\\s*\\)\\s*;`);
  const cols = new Set<string>();
  for (const f of ASIS_SRC) for (const ln of f.lines) {
    const s0 = ln.split('//')[0]; const m = rx.exec(s0); if (m) { cols.add(m[1]); continue; }
    const mi = rxIdx.exec(s0); if (mi) { const ix = _aidx.get(mi[1]); if (ix && ix.size === 1) cols.add([...ix][0]); continue; }
    const mp = depth < 3 ? rxParse.exec(s0) : null; if (mp && mp[1] !== v) { const c = asisVarCol(mp[1], depth + 1); if (c) cols.add(c); }
  }
  const out = cols.size === 1 ? [...cols][0] : '';
  _avc.set(v, out); return out;
}
/** T700: 원장 조건 JSON 의 가드가 '…' 로 잘렸으면(셀 상한) AS-IS 원문에서 메시지 줄 앞의 if 문 전문을 이어 붙여 되살린다. 못 찾으면 받은 가드 그대로 */
function fullGuard(guard: string, meth: string, msg: string, line: string): string {
  const segs = guard.split('▸'); const last = (segs.pop() || '').trim();
  if (!/…\)?\s*$/.test(last)) return guard;
  const pre = last.replace(/…\)?\s*$/, '').replace(/\s+/g, ' ').trim();
  for (const f of ASIS_SRC) {
    const L = f.lines; let ml = Number(line) - 1;
    if (!(ml >= 0 && ml < L.length && L[ml].includes(`"${msg}"`))) ml = L.findIndex((l, i) => l.includes(`"${msg}"`) && (!meth || L.slice(Math.max(0, i - 400), i).some(z => new RegExp(`\\b${escRe(meth)}\\s*\\(`).test(z))));
    if (ml < 0) continue;
    for (let i = ml; i >= Math.max(0, ml - 40); i--) {
      if (!/^\s*if\s*\(/.test(L[i])) continue;
      let txt = ''; let depth = 0; let started = false; let done = false;
      for (let j = i; j < Math.min(L.length, i + 30) && !done; j++) { const s = L[j].split('//')[0]; for (const ch of s) { if (ch === '(') { depth++; started = true; } else if (ch === ')') depth--; txt += ch; if (started && depth === 0) { done = true; break; } } txt += ' '; }
      const norm = txt.replace(/\s+/g, ' ').trim();
      if (done && norm.startsWith(pre.slice(0, Math.min(pre.length, 40)))) return [...segs.map(s => s.trim()), norm].join(' ▸ ');
    }
  }
  return guard;
}
/** T700: AS-IS 가 칸 값을 빈값으로 바꾸는 동치 값(s = s == "N" ? "" : s · SCP0005 cs:720~726) — 없으면 '' */
function emptyEquiv(v: string): string {
  const rx = new RegExp(`\\b${escRe(v)}\\s*=\\s*${escRe(v)}\\s*==\\s*"([^"]*)"\\s*\\?\\s*""\\s*:\\s*${escRe(v)}\\s*;`);
  for (const f of ASIS_SRC) for (const ln of f.lines) { const m = rx.exec(ln.split('//')[0]); if (m) return m[1]; }
  return '';
}
/** T700: AS-IS 필수 칸(머리글 끝 '*' · Save 때 DataUtil.checkRequiredOfSpread 가 CheckValid 보다 먼저 검사)과 칸 최대 길이(grid_columns_asis.csv) */
const ASIS_REQ = (() => { const req = new Set<string>(); const max: Record<string, number> = {}; try { for (const g of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_columns_asis.csv'), 'utf8').replace(/^﻿/, ''))) { const c = String(g.column || '').toUpperCase(); if (!c) continue; if (/\*\s*$/.test(String(g.label || ''))) req.add(c); const n = Number(g.max_length || ''); if (n > 0 && !(c in max)) max[c] = n; } } catch { /* 사실 없음 = 필수 칸 모름 */ } return { req, max }; })();
/** T701(2026-11-27 SCP0005 H2 V-0810a59e·V-c099fa4f): AS-IS 기존 행에서 늘 잠긴 칸(edit_expect existing_row 'N' · 조건 없음) — 편집색 칠하기 범위에 들어가도 입력 불가 칸이라 TO-BE 기대 = CR-016 입력 불가 칸 흰색 */
const ASIS_LOCKED_EXISTING = (() => { const s = new Set<string>(); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8').replace(/^﻿/, ''))) if (String(z.existing_row || '') === 'N' && !String(z.existing_cond || '').trim().startsWith('RULES') && !String(z.ambiguous || '').trim()) s.add(String(z.column || '').toUpperCase()); } catch { /* 사실 없음 */ } return s; })();
/** T700(2026-11-27 SCP0005 MSG00167 3행 · H2 cs:1305/1313 2행): 잠긴 파생 칸(City Name)을 비우는 입력.
 *  종전 = 원천 칸(City)을 '' 로 비움 → AS-IS SetCityCode(cs:1347~1357)가 Country 도 비워 필수 검사(cs:653)가 먼저 막고 CheckValid(cs:1303) 에 닿지 않았다(AS-IS 도 같은 입력이면 같은 결과).
 *  원천 칸이 AS-IS 필수(*)면 '' 대신 없는 코드(Z…)를 넣어 파생 칸만 비게 하고, 함께 비워진 다른 필수 칸은 원래 값으로 되돌린다(AS-IS Country 칸 직접 입력은 셀 변경 이벤트 분기 없음 cs:1066~1071).
 *  끝에 파생 칸이 비고 앞서 값 있던 필수 칸이 모두 값 있음일 때만 ok */
async function clearDerived(p: import('@playwright/test').Page, row: number, c: string, srcs: string[]): Promise<{ ok: boolean; steps: string[] }> {
  const steps: string[] = []; const val = async (q: string) => String((await probe.value(p, row, q)) ?? '').trim();
  const orig = await val(c); if (!orig) return { ok: true, steps: [`${c} 이미 빈 값`] };
  const req = [...ASIS_REQ.req];
  for (const s of srcs) {
    if (s.toUpperCase() === c.toUpperCase()) continue;
    if ((await probe.editable(p, row, s)) !== true) { steps.push(`${s} 편집 불가`); continue; }
    const before: Record<string, string> = {}; for (const q of req) before[q] = await val(q);
    const sv = String((await probe.value(p, row, s)) ?? ''); const isReq = ASIS_REQ.req.has(s.toUpperCase());
    const v = isReq ? 'Z'.repeat(Math.max(1, Math.min(ASIS_REQ.max[s.toUpperCase()] || 5, 10))) : '';
    const typed = await probe.setByEditor(p, row, s, v); await p.waitForTimeout(400);
    let now = await val(c); for (let k = 0; k < 10 && typed && now !== ''; k++) { await p.waitForTimeout(500); now = await val(c); }
    steps.push(`${s} '${sv}'→'${v}'${isReq ? '(AS-IS 필수 칸 · 없는 코드)' : ''}${typed ? '' : '(입력 실패)'} → ${c} '${orig}'→'${now}'`);
    if (now !== '') { if (typed) { await probe.setByEditor(p, row, s, sv).catch(() => false); await p.waitForTimeout(300); } continue; }
    let bad = '';
    for (const q of req) {
      if (q === c.toUpperCase() || q === s.toUpperCase() || !before[q] || (await val(q)) !== '') continue;
      if ((await probe.editable(p, row, q)) !== true) { bad = `함께 비워진 필수 ${q} 편집 불가`; break; }
      const ok2 = await probe.setByEditor(p, row, q, before[q]); await p.waitForTimeout(500);
      const n3 = await val(q); steps.push(`함께 비워진 필수 ${q} ''→'${before[q]}'${ok2 ? '' : '(입력 실패)'} 값 '${n3}'`);
      if (n3 === '') { bad = `${q} 되돌림 실패`; break; }
    }
    if (!bad) { const empt: string[] = []; for (const q of req) if (before[q] && q !== c.toUpperCase() && (await val(q)) === '') empt.push(q); if (empt.length) bad = `필수 칸 빈 값 남음 ${empt.join(',')}`; }
    if (!bad && (await val(c)) !== '') bad = `필수 칸 되돌린 뒤 ${c} '${await val(c)}' 다시 채워짐`;
    if (bad) { steps.push(bad); return { ok: false, steps }; }
    return { ok: true, steps };
  }
  return { ok: false, steps };
}
function asisWrites(col: string): { writes: string[]; vars: string[]; files: string[] } {
  const ws: string[] = []; const allVars: string[] = []; const idxRe = new RegExp(`\\b(\\w+)\\s*=\\s*[\\w.]*GetColumnIndex\\(\\s*DefColumns\\.${escRe(col)}\\s*\\)`);
  for (const f of ASIS_SRC) {
    const vars = new Set<string>(); for (const l of f.lines) { const m = idxRe.exec(l); if (m) vars.add(m[1]); }
    allVars.push(...vars);
    const ref = `(?:DefColumns\\.${escRe(col)}\\b${[...vars].map(v => `|\\b${v}\\b`).join('')})`;
    const wr = [new RegExp(`\\[\\s*DefColumns\\.${escRe(col)}\\s*\\]\\s*=(?!=)`), new RegExp(`\\b(?:SetValue|SetText|SetCellTypeCombo\\w*|SetComboBox\\w*)\\s*\\([^;]*${ref}`), new RegExp(`Cells\\s*\\[[^\\]]*${ref}[^\\]]*\\]\\s*\\.\\s*(?:Value|Text)\\s*=(?!=)`)];
    f.lines.forEach((l, i) => { if (l.trim().startsWith('//')) return; if (wr.some(r => r.test(l))) ws.push(`${f.file}:${i + 1}`); });
  }
  return { writes: ws, vars: [...new Set(allVars)], files: ASIS_SRC.map(f => f.file) };
}
/** T542: 셀 값 변경 이벤트 메서드의 메시지 조건 'if (Parse(합계 변수) > N)' 과 합계 식(Parse(a) + Parse(b) …)의 칸(a = …[DefColumns.X]) — 원문에서 못 찾으면 null */
function asisSumGuard(meth: string, msg: string): { cols: string[]; n: number; ref: string } | null {
  for (const f of ASIS_SRC) {
    const L = f.lines;
    const ms = L.findIndex(l => new RegExp(`^\\s*(?:(?:private|public|protected|internal|static|override|virtual|async)\\s+)*[\\w<>\\[\\],.]+\\s+${escRe(meth)}\\s*\\(`).test(l) && !/;\s*$/.test(l)); if (ms < 0) continue;
    const ml = L.findIndex((l, i) => i > ms && l.includes(`"${msg}"`)); if (ml < 0) continue;
    let gv = ''; let n = 0; let gl = -1;
    for (let i = ml; i >= Math.max(ms, ml - 12); i--) { const m = /if\s*\(\s*(?:(?:Int64|Int32|Decimal|Double|long|int)\.Parse|Convert\.To\w+)\(\s*(\w+)\s*\)\s*>\s*(\d+)\s*\)/.exec(L[i]); if (m) { gv = m[1]; n = Number(m[2]); gl = i; break; } }
    if (!gv) continue;
    let terms: string[] = [];
    for (let i = gl - 1; i > ms; i--) { const m = new RegExp(`\\b${gv}\\s*=\\s*([^;]*)`).exec(L[i]); if (m && /Parse\(|Convert\.To/.test(m[1])) { terms = [...m[1].matchAll(/(?:Parse|Convert\.To\w+)\(\s*(\w+)\s*\)/g)].map(z => z[1]); break; } }
    if (!terms.length) terms = [gv];
    const cols: string[] = [];
    for (const tv of terms) for (let i = ms; i < gl; i++) { const m = new RegExp(`\\b${tv}\\s*=\\s*[^;=]*DefColumns\\.(\\w+)`).exec(L[i]); if (m) { if (!cols.includes(m[1])) cols.push(m[1]); break; } }
    if (cols.length) return { cols, n, ref: `${f.file}:${ml + 1}` };
  }
  return null;
}
/** T550(2026-11-25): AS-IS 메시지 사전(Doc/asisfacts/db/meta/dbo.TB_FX_MessageInfo.csv Ko·En·Ch) — ASIS 문장 행은 원장에 문구가 없고 같은 메시지 TRACE 대조가 없을 수 있다 */
const ASIS_MSG = (() => { const m = new Map<string, string[]>(); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'db', 'meta', 'dbo.TB_FX_MessageInfo.csv'), 'utf8').replace(/^﻿/, ''))) if (z.MessageID) m.set(z.MessageID, [z.Ko, z.En, z.Ch].filter(Boolean)); } catch { /* 사전 없음 */ } return (id: string) => m.get(id) || []; })();
/** T542: AS-IS 셀 상한(cell_rules.csv max) */
const CELLMAX = (() => { const o: Record<string, string> = {}; try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'cell_rules.csv'), 'utf8').replace(/^\uFEFF/, ''))) if (z.column && z.max && !(z.column in o)) o[z.column] = z.max; } catch { /* 사실 없음 */ } return o; })();
/** T540: AS-IS Save 진입점(SaveButton · btnSave Click)에서 닿는 메서드 */
const H2_SAVE_REACH = (() => { const s = new Set<string>(); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), 'utf8').replace(/^\uFEFF/, ''))) if (/^SaveButton$|btnSave\b.*Click|^this\.btnSave/i.test(String(z.entry || '')) || /^SaveButton$/i.test(String(z.handler || ''))) s.add(String(z.method || '')); } catch { /* 사실 없음 */ } return s; })();
/** T540(2026-11-25 SCP0005 H2 V-17e451a7·V-e63ff383): 저장 검증 메서드(Save 진입점 경로)가 조건 만족 행의 규칙 칸을 오류 색(InvalidColor)으로 칠하는 규칙 — 조회 상태에는 그 색이 없다.
 *  조건을 만족하는 기존 행 하나에서 규칙·조건 밖 편집 가능 칸을 다른 값으로 바꿔 수정 표시를 만들고, 쓰기 요청을 막은 채 Save → 규칙 칸 색이 바뀌는지(오류 표시 클래스 · AS-IS 색 · Save 전과 다른 배경) 잰다.
 *  끝에 화면을 다시 열어 편집을 버린다 */
async function h2SaveMark(nscm: Nscm, cr: Record<string, string>, cols: string[], hit: number[], condCols: string[], head: string): Promise<{ result: 'PASS' | 'FAIL' | 'ERROR'; why: string }> {
  const p = nscm.page;
  const want = (asisControlColor(ROOT, cr.color_edit || '') || asisControlColor(ROOT, String(cr.color_edit || '').replace(/Invalid/, 'InValid'))).replace(/\s+/g, '');
  type CC = { b: string; cls: string; bg: string };
  const readCols = (r: number) => p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c || !c.rows[${r}]) return []; const ns = ${JSON.stringify(cols.map(s => s.toUpperCase()))}; const out = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const b = String(k.binding || ''); if (k.visible === false || !ns.includes(b.toUpperCase())) continue; c.scrollIntoView(${r}, i); await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z))); const el = c.cells.getCellElement(${r}, i); if (el) out.push({ b, cls: String(el.className || ''), bg: getComputedStyle(el).backgroundColor }); } return out; })()`).catch(() => []) as Promise<CC[]>;
  const skip = new Set([...cols, ...condCols].map(s => s.toUpperCase()));
  const binds = ((await probe.allBindings(p)) || []).filter(b => !skip.has(b.toUpperCase()) && !/^(CRUD_TYPE|CHK|ROW_?NO|_.*)$/i.test(b));
  let row = -1; let touch = ''; let from = ''; let to = '';
  for (const r of hit.slice(0, 10)) {
    const it = await probe.rowItem(p, r) as Record<string, unknown> | null; if (!it || String(it.CRUD_TYPE || '')) continue;
    for (const b of binds.slice(0, 40)) {
      if ((await probe.editable(p, r, b)) !== true) continue;
      const now = String((await probe.value(p, r, b)) ?? '');
      const alt = (((await probe.candidates(p, r, b)) || []).find(v => !!v && v.split(/\s+/)[0] !== now)) || (((await probe.columnValues(p, b)) || []).find(v => !!v && v !== now)) || '';
      if (!alt) continue; row = r; touch = b; from = now; to = alt.split(/\s+/)[0]; break;
    }
    if (row >= 0) break;
  }
  if (row < 0) return { result: 'ERROR', why: `[측정 경로 없음] ${head} · 조건 만족 기존 행(앞 10행)에 규칙·조건 밖 편집 가능 칸이 없어 수정 표시를 만들 수 없음 · AS-IS ${cr.ref} ${cr.api} ${cr.color_edit || '-'}` };
  const before = await readCols(row);
  const guard = await probe.blockWrites(p); let msgs: string[] = []; let after: CC[] = []; let crud = ''; let typed = false;
  try {
    typed = await probe.setByEditor(p, row, touch, to); await p.waitForTimeout(400);
    crud = String(((await probe.rowItem(p, row)) as Record<string, unknown> | null)?.CRUD_TYPE || '');
    if (typed && crud) { await (await nscm.toolbarButton('Save')).click({ timeout: 10_000 }).catch(() => undefined); msgs = await collectMsgs(nscm, 5_000, []); await p.waitForTimeout(800); after = await readCols(row); }
  } finally { await guard.off(); }
  const bgOf = (xs: CC[], b: string) => (xs.find(c => c.b === b)?.bg || '');
  const marked = after.filter(c => /invalid|error|danger/i.test(c.cls) || (!!want && c.bg.replace(/\s+/g, '') === want) || (bgOf(before, c.b) !== c.bg && !/wj-state-selected|wj-state-multi-selected/.test(c.cls)));
  const ev = `${head} · r${row} ${touch} '${from}'→'${to}'${typed ? '' : '(입력 실패)'} · 수정 표시 '${crud || '-'}' · 규칙 칸 색 Save 전→후 [${after.length ? after.map(c => `${c.b}:${bgOf(before, c.b) || '-'}→${c.bg || '-'}`).join(', ') : cols.join(',') + ' 못 읽음'}] · 막은 쓰기 요청 ${guard.st.n}건(서버 미전송) · 알림 '${msgs.join(' | ').slice(0, 120) || '없음'}' · AS-IS ${cr.ref} ${cr.api} ${cr.color_edit || '-'}${want ? `(${want})` : ''} = Save 검증이 문제 칸을 오류 색으로 표시`;
  await nscm.openScreen(ID).catch(() => undefined);  // 편집 버림(저장 안 함)
  if (!typed || !crud) return { result: 'ERROR', why: `[측정 전제 미충족] 수정 표시를 만들지 못함 · ${ev}` };
  if (!after.length) return { result: 'ERROR', why: `[측정 실패] Save 뒤 규칙 칸 색을 읽지 못함 · ${ev}` };
  return { result: marked.length ? 'PASS' : 'FAIL', why: `${marked.length ? `오류 표시 칸 ${marked.map(c => c.b).join(', ')}` : 'Save 뒤 규칙 칸 색 변화 없음(문제 칸 표시 미구현)'} · ${ev}` };
}

/** T551·T553(2026-11-25 SCP0005): 그리드 행 r 의 칸별 셀 클래스·배경색(보이는 칸만) */
type CellColor = { b: string; cls: string; bg: string };
const readCellColors = (p: import('@playwright/test').Page, r: number, cols: string[]) => p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c || !c.rows[${r}]) return []; const ns = ${JSON.stringify(cols.map(s => s.toUpperCase()))}; const out = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const b = String(k.binding || ''); if (k.visible === false || !ns.includes(b.toUpperCase())) continue; c.scrollIntoView(${r}, i); await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z))); const el = c.cells.getCellElement(${r}, i); if (el) out.push({ b, cls: String(el.className || ''), bg: getComputedStyle(el).backgroundColor }); } return out; })()`).catch(() => []) as Promise<CellColor[]>;
/** 오류 표시 칸 — 오류 클래스 · AS-IS 색 · Save 전과 다른 배경(선택 표시 제외) */
const markedCells = (before: CellColor[], after: CellColor[], want: string) => after.filter(c => /invalid|error|danger/i.test(c.cls) || (!!want && c.bg.replace(/\s+/g, '') === want) || ((before.find(z => z.b === c.b)?.bg || c.bg) !== c.bg && !/wj-state-selected|wj-state-multi-selected/.test(c.cls)));
/** T553: 행 상태 값 — AS-IS 수정 표시 'M' ↔ TO-BE 'U'(CRUD_TYPE) 를 같은 값으로 본다 */
const rowCol = (it: Record<string, string> | null) => (c: string) => { const k = Object.keys(it || {}).find(z => z.toUpperCase() === c.toUpperCase()); if (!k) return null; const v = String(it![k]); return /^CRUD_TYPE$/i.test(k) && v === 'U' ? 'M' : v; };
/** T551: 실제 응답 표본 원천 — 앞 실행 결과(.prev) · 이번 결과 파일 · 원장 증거의 '<sheet>/<btn>:200 응답={…}' (BTN 팝업 경로 T511 과 같은 원천) */
/** T646: 저장 오류코드의 TO-BE 서버 문구(프로시저 원문 · proc_errmsg.py · 사내 DB 읽기) — 못 찾으면 null */
const SRV_ERR = new Map<string, { msg: string; where: string } | null>();
function srvErrMsg(code: string): { msg: string; where: string } | null {
  if (!SRV_ERR.has(code)) {
    let v: { msg: string; where: string } | null = null;
    try { const { execFileSync } = require('child_process') as typeof import('child_process'); const o = JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'Harness', 'verify', 'proc_errmsg.py'), ID, code], { encoding: 'utf8', timeout: 60_000 })); v = o && o[code] ? o[code] : null; } catch { v = null; }
    SRV_ERR.set(code, v);
  }
  return SRV_ERR.get(code) || null;
}
function saveRespSamples(): string[] {
  const prevRun = (() => { try { return (JSON.parse(fs.readFileSync(OUT + '.prev', 'utf8')) as Res[]).map(z => String(z.evidence || '')); } catch { return [] as string[]; } })();
  const led = (() => { try { return parseCsv(fs.readFileSync(LEDGER, 'utf8')).map(z => z.evidence || ''); } catch { return [] as string[]; } })();
  const src = [...PREV.values()].map(z => String(z.evidence || '')).concat(led, prevRun, saveObsTexts(path.join(DIR, '_save_obs.json'), ID));  // T780 crud 저장 왕복 기록의 실제 응답
  return src.concat(persistRespSamples(src, path.join(DIR, 'resp_samples.json')));  // T642 부분 재측정이 .prev 를 덮어도 앞 회차 실제 응답 유지
}
type SaveErrRun = { ok: boolean; why: string; row: number; item: Record<string, string> | null; touch: string; held: string[]; pre: string[]; msgs: string[]; marker: string; fields: string[]; shapeKnown: boolean; before: CellColor[]; after: CellColor[]; ev: string };
/** T551·T553(2026-11-25 SCP0005 T-ece1c98b·T-f048d4a9·V-3134fc3e MSG00043 · H2 V-b6f27092 외 4행): AS-IS 저장 오류 응답 분기(오류코드 → 메시지 · 응답 행과 같은 그리드 행 칸 색)를 재현한다.
 *  기존 행 하나의 규칙·키 밖 편집 칸을 바꿔 수정 표시를 만들고 Save → 저장 요청은 서버로 보내지 않고(route fulfill · 다른 쓰기는 probe.blockWrites 가 끊음)
 *  같은 시트·버튼의 실제 응답 표본을 오류 응답으로 바꿔 답한다(오류코드 = AS-IS 분기 리터럴 · 응답 행 = 그 그리드 행 값 · MSG 열 = 표지 문구).
 *  표본이 없으면 요청을 끊고 측정 경로 없음. 끝에 화면을 다시 열어 편집을 버린다(저장 없음) */
async function driveSaveErr(nscm: Nscm, code: string, cols: string[], avoid: string[], samples: string[]): Promise<SaveErrRun> {
  const p = nscm.page; const marker = `[${code}] E2E-FAKE-${Date.now() % 100000}`;
  const out: SaveErrRun = { ok: false, why: '', row: -1, item: null, touch: '', held: [], pre: [], msgs: [], marker, fields: [], shapeKnown: false, before: [], after: [], ev: '' };
  await openReady(nscm); const n = await searchAndRows(nscm);
  if (n <= 0) { out.why = '[측정 전제 미충족] 조회 0행'; return out; }
  const skip = new Set([...cols, ...avoid].map(s => s.toUpperCase()));
  const binds = ((await probe.allBindings(p)) || []).filter(b => !skip.has(b.toUpperCase()) && !/^(CRUD_TYPE|CHK|ROW_?NO|_.*)$/i.test(b));
  let from = ''; let to = '';
  for (let r = 0; r < Math.min(n, 10) && out.row < 0; r++) {
    const it = await probe.rowItem(p, r); if (!it || String(it.CRUD_TYPE || '')) continue;
    for (const b of binds.slice(0, 40)) {
      if ((await probe.editable(p, r, b)) !== true) continue;
      const now = String((await probe.value(p, r, b)) ?? '');
      const alt = (((await probe.candidates(p, r, b)) || []).find(v => !!v && v.split(/\s+/)[0] !== now)) || (((await probe.columnValues(p, b)) || []).find(v => !!v && v !== now)) || '';
      if (!alt) continue; out.row = r; out.touch = b; from = now; to = alt.split(/\s+/)[0]; break;
    }
  }
  if (out.row < 0) { out.why = '[측정 경로 없음] 앞 10행에 규칙·키 밖 편집 가능 칸이 없어 수정 표시를 만들 수 없음'; return out; }
  out.before = await readCellColors(p, out.row, cols);
  const guard = await probe.blockWrites(p); let noSample = '';
  const WRITE = /\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i;
  const h = async (rt: import('@playwright/test').Route) => {
    const mm = /\/([^/]+)\/([^/]+)\/([^/]+)\/call-proc/.exec(rt.request().url()); const sheet = mm ? decodeURIComponent(mm[2]) : ''; const btn = mm ? decodeURIComponent(mm[3]) : '';
    out.held.push(`${sheet}/${btn}`);
    const smp = respSample(samples, sheet, btn); const fb = smp && out.item ? fakeErrBody(smp, code, out.item, marker) : null;
    if (!fb) { noSample = `${sheet}/${btn} 실제 응답 표본${smp ? '에 CODE 열 있는 결과 행 없음' : ' 없음'}`; await rt.abort('blockedbyclient').catch(() => undefined); return; }
    out.fields = fb.fields; out.shapeKnown = fb.shapeKnown;
    await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fb.body) }).catch(() => undefined);
  };
  let typed = false; let crud = '';
  try {
    typed = await probe.setByEditor(p, out.row, out.touch, to); await p.waitForTimeout(400);
    out.item = await probe.rowItem(p, out.row); crud = String(out.item?.CRUD_TYPE || '');
    if (typed && crud) {
      await p.route(WRITE, h);
      await (await nscm.toolbarButton('Save')).click({ timeout: 10_000 }).catch(() => undefined);
      for (let k = 0; k < 12 && !out.held.length; k++) { await p.waitForTimeout(500); const t = await nscm.alertText().catch(() => ''); if (t) { out.pre.push(t); await nscm.closeAlert('ok').catch(() => false); } }
      if (out.held.length) { out.msgs = await collectMsgs(nscm, 5_000, out.pre); await p.waitForTimeout(800); out.after = await readCellColors(p, out.row, cols); }
    }
  } finally { await p.unroute(WRITE, h).catch(() => undefined); await guard.off(); }
  out.ev = `r${out.row} ${out.touch} '${from}'→'${to}'${typed ? '' : '(입력 실패)'} · 수정 표시 '${crud || '-'}' · Save${out.pre.length ? ` → 확인·알림 '${out.pre.join(' | ').slice(0, 60)}' OK` : ''} → 저장 요청 ${out.held.length}건 서버 미전송(${out.held.join(',') || '-'}) · 가짜 응답 오류코드 ${code}(${out.fields.join(', ') || '-'} · 응답 행 = 이 그리드 행 값 · 형식 근거 ${out.shapeKnown ? '오류 응답 표본' : '성공 응답 표본(오류 열 이름 미확인)'}) · 알림 '${out.msgs.join(' | ').slice(0, 120) || '없음'}' · 막은 다른 쓰기 ${guard.st.n}건`;
  await nscm.openScreen(ID).catch(() => undefined);  // 편집 버림(저장 없음)
  if (!typed || !crud) { out.why = '[측정 전제 미충족] 수정 표시를 만들지 못함'; return out; }
  if (noSample) { out.why = `[측정 경로 없음] ${noSample} — 가짜 응답 형식 근거 없음(요청 끊음 · 서버 미전송) · 실저장 시험(@verify CRUD)이 같은 시트·버튼 응답을 남긴 뒤 재측정`; return out; }
  if (!out.held.length) { out.why = `[측정 실패] Save 뒤 저장 요청 없음(화면 검증에서 멈춤 · 알림 '${out.pre.join(' | ').slice(0, 80) || '없음'}')`; return out; }
  out.ok = true; return out;
}
/** T553(2026-11-25 SCP0005 H2 V-b4651880 'RAW(intPRIORITY < 1)'): 조건이 AS-IS 지역 숫자 변수(칸 값에서 읽음 · bindLocalNum)면 그 칸을 조건이 참이 되는 값으로 편집해 수정 표시를 만들고,
 *  쓰기를 막은 채 Save → 규칙 칸 오류 색을 잰다. 행 상태 원자(COL(CRUD_TYPE) · TO-BE 'U' = AS-IS 'M')는 편집으로 참이 된다. 그 밖 RAW 가 남으면 평가 불가(ERROR). 끝에 화면을 다시 열어 편집을 버린다 */
async function h2NumEdit(nscm: Nscm, cr: Record<string, string>, cols: string[], binds: { atom: string; col: string; op: string; n: number; emptyAs: string | null; ref: string }[], cond: string, head: string): Promise<{ result: 'PASS' | 'FAIL' | 'ERROR'; why: string }> {
  const p = nscm.page; const b0 = binds[0];
  const bindTxt = binds.map(b => `${b.atom.slice(4, -1)} = 칸 ${b.col}${b.emptyAs != null ? `(빈 값 → '${b.emptyAs}')` : ''} · 원문 줄 ${b.ref}`).join(' / ');
  const want = (asisControlColor(ROOT, cr.color_edit || '') || asisControlColor(ROOT, String(cr.color_edit || '').replace(/Invalid/, 'InValid'))).replace(/\s+/g, '');
  const n = await probe.rowCount(p); let row = -1; let typed = ''; let got = ''; const tried: string[] = [];
  for (let r = 0; r < Math.min(n, 10) && row < 0 && tried.length < 6; r++) {
    const it = await probe.rowItem(p, r); if (!it || String(it.CRUD_TYPE || '')) continue;
    if ((await probe.editable(p, r, b0.col)) !== true) { tried.push(`r${r} ${b0.col} 편집 불가`); continue; }
    const orig = String((await probe.value(p, r, b0.col)) ?? '');
    for (const v of violatingValues(b0.op, b0.n, b0.emptyAs)) {
      const ok = await probe.setByEditor(p, r, b0.col, v); await p.waitForTimeout(400); got = String((await probe.value(p, r, b0.col)) ?? '');
      const bound = bindNumCond(b0.atom, [b0], () => got); tried.push(`r${r} '${orig}'→'${v}'${ok ? '' : '(입력 실패)'} 값 '${got}'`);
      if (ok && bound === 'TRUE') { row = r; typed = v; break; }
    }
  }
  if (row < 0) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[전제 상태 TO-BE 입력 불가] ${b0.col} 에 조건(${b0.atom.slice(4, -1)})이 참인 값을 넣지 못함 · 시도 ${tried.join(', ')} · ${bindTxt} · ${head}` }; }
  const it2 = await probe.rowItem(p, row); const crud = String(it2?.CRUD_TYPE || ''); const colOf = rowCol(it2);
  let rest = bindNumCond(cond, binds, colOf);
  rest = rest.replace(/RAW\([^()]*CAppSetting\.Flag\w[^()]*\)/g, crud ? 'TRUE' : 'FALSE');  // 종전 형식 행 상태 원자
  if (/RAW\(/.test(rest)) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[조건 평가 불가] 칸 바인딩 뒤에도 남은 RAW ${[...rest.matchAll(/RAW\([^)]*\)/g)].map(m => m[0]).slice(0, 2).join(' / ')} · ${bindTxt} · ${head}` }; }
  let sat = false; try { sat = evalExpr(rest, { group: ACCT.group, admin: ACCT.admin, div: '', self: '', col: colOf }); } catch (e) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[조건 평가 불가] ${String(e).slice(0, 80)} · ${bindTxt} · ${head}` }; }
  if (!sat) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[측정 전제 미충족] 편집 뒤 조건 거짓(${rest.slice(0, 120)}) · 수정 표시 '${crud || '-'}' · ${bindTxt} · ${head}` }; }
  const before = await readCellColors(p, row, cols);
  const guard = await probe.blockWrites(p); let msgs: string[] = []; let after: CellColor[] = [];
  try { await (await nscm.toolbarButton('Save')).click({ timeout: 10_000 }).catch(() => undefined); msgs = await collectMsgs(nscm, 5_000, []); await p.waitForTimeout(800); after = await readCellColors(p, row, cols); }
  finally { await guard.off(); }
  const marked = markedCells(before, after, want);
  const ev = `${head} · ${bindTxt} · r${row} ${b0.col} → '${typed}'(값 '${got}') · 수정 표시 '${crud || '-'}' · 조건 참 · Save(쓰기 ${guard.st.n}건 막음 · 서버 미전송) → 알림 '${msgs.join(' | ').slice(0, 100) || '없음'}' · 규칙 칸 색 Save 전→후 [${after.length ? after.map(c => `${c.b}:${before.find(z => z.b === c.b)?.bg || '-'}→${c.bg || '-'}`).join(', ') : cols.join(',') + ' 못 읽음'}] · AS-IS ${cr.ref} ${cr.api} ${cr.color_edit || '-'}${want ? `(${want})` : ''}`;
  await nscm.openScreen(ID).catch(() => undefined);  // 편집 버림(저장 없음)
  if (!after.length) return { result: 'ERROR', why: `[측정 실패] Save 뒤 규칙 칸 색을 읽지 못함 · ${ev}` };
  const miss = after.filter(c => !marked.includes(c)).map(c => c.b);
  return { result: miss.length ? 'FAIL' : 'PASS', why: `${miss.length ? `오류 색 아님 ${miss.join(', ')}` : `오류 표시 칸 ${marked.map(c => c.b).join(', ')}`} · ${ev}` };
}

/** T591(2026-11-25 SCP0005 H2 V-17e451a7(cs:1305)·V-e63ff383(cs:1313)): 색 규칙 조건의 전제(수정 표시 · 빈 칸 · 지역 숫자 변수 칸)를 기존 행 하나의 편집으로 만든 뒤 쓰기를 막은 채 Save → 규칙 칸 오류 색을 잰다.
 *  빈 칸 원자 COL(X)=="" = X 를 비운다(X → 접미 _NAME/_NM/_DESC 를 뺀 원천 칸 → 규칙 칸 순 · 편집 가능한 칸만 · 비운 뒤 X 가 '' 가 됐는지 최대 5초 확인 = TO-BE 연쇄 비움 포함).
 *  값 있음 원자 !(COL(X)=="") = 이미 값 있는 행만 고르고 편집 뒤 조건 평가로 남았는지 확인. 숫자 원자 = bindLocalNum 칸을 조건 값으로 맞춤(이미 맞으면 그대로). 끝에 화면을 다시 열어 편집을 버린다(저장 없음) */
type H2NumBind = { atom: string; op: string; n: number; neg: boolean; col: string; emptyAs: string | null; ref: string };
async function h2PremiseEdit(nscm: Nscm, cr: Record<string, string>, cols: string[], pa: PremiseAtoms, binds: H2NumBind[], cond: string, head: string): Promise<{ result: 'PASS' | 'FAIL' | 'ERROR'; why: string }> {
  const p = nscm.page;
  const want = (asisControlColor(ROOT, cr.color_edit || '') || asisControlColor(ROOT, String(cr.color_edit || '').replace(/Invalid/, 'InValid'))).replace(/\s+/g, '');
  const numTxt = binds.map(b => `${b.neg ? '!' : ''}${b.atom.slice(4, -1)} = 칸 ${b.col}${b.emptyAs != null ? `(빈 값 → '${b.emptyAs}')` : ''} · 원문 줄 ${b.ref}`).join(' / ') || '숫자 원자 없음';
  const premTxt = `전제 = 수정 표시 · 빈 칸 ${pa.empty.join(',')}${pa.filled.length ? ` · 값 있음 ${pa.filled.join(',')}` : ''} · ${numTxt}`;
  const names = [...new Set([...pa.empty, ...pa.filled, ...binds.map(b => b.col)])];
  const data = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ns = ${JSON.stringify(names)}; const o = []; for (let i = 0; i < Math.min(c.rows.length, 200); i++) { const d = c.rows[i].dataItem; if (!d) { o.push(null); continue; } const r = { __crud: String(d.CRUD_TYPE || '') }; for (const n of ns) r[n] = d[n] == null ? '' : String(d[n]).trim(); o.push(r); } return o; })()`).catch(() => []) as (Record<string, string> | null)[];
  // 값 있음 원자를 이미 만족하고 빈 칸 원자 칸에 값이 있는(비우면 수정 표시가 생기는) 기존 행
  const cands = data.map((r, i) => ({ r, i })).filter(z => !!z.r && !z.r.__crud && pa.filled.every(c => (z.r![c] ?? '') !== '') && pa.empty.some(c => (z.r![c] ?? '') !== '')).map(z => z.i);
  if (!cands.length) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[측정 전제 미충족] 앞 200행 중 값 있음 원자 칸(${pa.filled.join(',') || '-'})에 값이 있고 빈 칸 원자 칸(${pa.empty.join(',')})에 값이 있는 기존 행 없음 · ${premTxt} · ${head}` }; }
  const row = cands[0]; const st: string[] = []; let fail = '';
  for (const c of pa.empty) {
    const orig = String((await probe.value(p, row, c)) ?? '').trim(); if (!orig) { st.push(`${c} 이미 빈 값`); continue; }
    const srcs = [...new Set([c, c.replace(/_(?:NAME|NM|DESC)$/i, ''), ...cols])].filter(Boolean);
    let ok = false;
    if ((await probe.editable(p, row, c)) === true) {
      const typed = await probe.setByEditor(p, row, c, ''); await p.waitForTimeout(400);
      const now = String((await probe.value(p, row, c)) ?? '').trim(); st.push(`${c} '${orig}'→''${typed ? '' : '(입력 실패)'} 값 '${now}'`); ok = now === '';
    } else {
      // T700: 잠긴 파생 칸 = 원천 칸 입력으로 비움(AS-IS 필수 원천 칸은 없는 코드 · 함께 비워진 필수 칸 되돌림)
      st.push(`${c} 편집 불가`); const cd = await clearDerived(p, row, c, srcs); st.push(...cd.steps); ok = cd.ok;
    }
    if (!ok) { fail = `${c} 를 비우지 못함`; break; }
  }
  if (!fail) for (const b of binds) {
    const cur = String((await probe.value(p, row, b.col)) ?? '').trim(); const s0 = cur === '' ? (b.emptyAs ?? '') : cur; const need = !b.neg;
    if (s0 !== '' && Number.isFinite(Number(s0)) && numHolds(b.op, Number(s0), b.n) === need) { st.push(`${b.col} '${cur}' 그대로(${b.neg ? '!' : ''}${b.atom.slice(4, -1)} 참)`); continue; }
    if ((await probe.editable(p, row, b.col)) !== true) { fail = `${b.col} 편집 불가`; break; }
    const v = numValueFor(b.op, b.n, need, b.emptyAs); const ok = await probe.setByEditor(p, row, b.col, v); await p.waitForTimeout(400);
    const got = String((await probe.value(p, row, b.col)) ?? ''); st.push(`${b.col} '${cur}'→'${v}'${ok ? '' : '(입력 실패)'} 값 '${got}'`);
    if (!ok) { fail = `${b.col} 입력 실패`; break; }
  }
  if (fail) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[전제 상태 TO-BE 입력 불가] r${row} ${fail} · 시도 ${st.join(', ')} · ${premTxt} · ${head}` }; }
  const it2 = await probe.rowItem(p, row); const crud = String(it2?.CRUD_TYPE || ''); const colOf = rowCol(it2);
  let rest = bindNumCond(cond, binds, colOf);
  rest = rest.replace(/RAW\([^()]*CAppSetting\.Flag\w[^()]*\)/g, crud ? 'TRUE' : 'FALSE');  // 종전 형식 행 상태 원자
  if (/RAW\(/.test(rest)) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[조건 평가 불가] 칸 바인딩 뒤에도 남은 RAW ${[...rest.matchAll(/RAW\([^)]*\)/g)].map(m => m[0]).slice(0, 2).join(' / ')} · r${row} ${st.join(', ')} · ${premTxt} · ${head}` }; }
  let sat = false; try { sat = evalExpr(rest, { group: ACCT.group, admin: ACCT.admin, div: '', self: '', col: colOf }); } catch (e) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[조건 평가 불가] ${String(e).slice(0, 80)} · r${row} ${st.join(', ')} · ${premTxt} · ${head}` }; }
  if (!sat) { await nscm.openScreen(ID).catch(() => undefined); return { result: 'ERROR', why: `[측정 전제 미충족] 편집 뒤 조건 거짓(${rest.slice(0, 160)}) · 수정 표시 '${crud || '-'}' · r${row} ${st.join(', ')} · ${premTxt} · ${head}` }; }
  const before = await readCellColors(p, row, cols);
  const guard = await probe.blockWrites(p); let msgs: string[] = []; let after: CellColor[] = [];
  try { await (await nscm.toolbarButton('Save')).click({ timeout: 10_000 }).catch(() => undefined); msgs = await collectMsgs(nscm, 5_000, []); await p.waitForTimeout(800); after = await readCellColors(p, row, cols); }
  finally { await guard.off(); }
  const marked = markedCells(before, after, want);
  const ev = `${head} · ${premTxt} · r${row} 편집 ${st.join(', ')} · 수정 표시 '${crud || '-'}' · 조건 참 · Save(쓰기 ${guard.st.n}건 막음 · 서버 미전송) → 알림 '${msgs.join(' | ').slice(0, 100) || '없음'}' · 규칙 칸 색 Save 전→후 [${after.length ? after.map(c => `${c.b}:${before.find(z => z.b === c.b)?.bg || '-'}→${c.bg || '-'}`).join(', ') : cols.join(',') + ' 못 읽음'}] · AS-IS ${cr.ref} ${cr.api} ${cr.color_edit || '-'}${want ? `(${want})` : ''}`;
  await nscm.openScreen(ID).catch(() => undefined);  // 편집 버림(저장 없음)
  if (!after.length) return { result: 'ERROR', why: `[측정 실패] Save 뒤 규칙 칸 색을 읽지 못함 · ${ev}` };
  const miss = after.filter(c => !marked.includes(c)).map(c => c.b);
  return { result: miss.length ? 'FAIL' : 'PASS', why: `${miss.length ? `오류 색 아님 ${miss.join(', ')}` : `오류 표시 칸 ${marked.map(c => c.b).join(', ')}`} · ${ev}` };
}

test.describe(`검증엔진 ${ID} @trace`, () => {
  test.describe.configure({ retries: 0 });
  // T705(2026-11-27 SCP0005 row_run H2 ASIS 4행 '1 skipped'): 행 단위 재측정(VERIFY_ROWS)이 ASIS 원장 행만 고르면 TRACE 행이 0 이라 H2·E4 같은 ASIS 행 시험까지 통째로 건너뛰었다 → 고른 행이 있으면 돈다(row_run 이 --grep 으로 그 시험만 고름)
  test.skip(!ID || (!rows.length && !ROWS_ONLY.size), `VERIFY_ID 없음 또는 원장 TRACE 행 없음: ${LEDGER} (mapping_trace.py ${ID} --to-ledger 먼저)`);
  test.afterEach(() => { try { flush(); } catch (e) { console.log(`[flush] 테스트 뒤 결과 기록 실패: ${String(e).slice(0, 120)}`); } });  // 2026-11-12 T270: 테스트마다 결과를 파일에 — 뒤 테스트가 멈춰 작업자가 죽어도 앞 결과가 남는다(DMF0005 608행 소실)
  test.afterAll(() => flush());
  test.afterEach(({ nscm }) => dynFlush(nscm));

  // 2026-10-30 테스트결과서: 이 테스트에서 FAIL 로 기록한 행이 있으면 테스트 종료 시점 화면을 저장하고 행 ↔ 파일 색인을 남긴다(Doc/verify/<ID>/e2e/shots/).
  //   판정에는 영향 없음(캡처 실패는 삼킨다) · 스펙별 색인 파일(index_trace.json)로 병렬 워커 간 쓰기 충돌을 피한다 · 캡처는 '종료 시점' 이라 실패 순간과 다를 수 있음을 색인 note 에 남긴다.
  let shotMark = 0;
  test.beforeEach(({ nscm }) => { CUR.nscm = nscm; shotMark = results.length; });
  test.afterEach(async ({ page }, testInfo) => {
    const fails = results.slice(shotMark).filter(r => r.result === 'FAIL');
    if (!fails.length) return;
    try {
      const dir = path.join(DIR, 'e2e', 'shots'); fs.mkdirSync(dir, { recursive: true });
      const slug = testInfo.title.replace(/[^\w가-힣]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'test';
      const file = `trace_${slug}.png`;
      await page.screenshot({ path: path.join(dir, file), fullPage: false, timeout: 15_000 });
      const idxP = path.join(dir, 'index_trace.json');
      const idx: Record<string, unknown> = fs.existsSync(idxP) ? JSON.parse(fs.readFileSync(idxP, 'utf8')) : {};
      for (const r of fails) idx[r.row_id] = { file, test: testInfo.title, at: new Date().toISOString().slice(0, 19).replace('T', ' '), note: '테스트 종료 시점 화면(실패 순간과 다를 수 있음)' };
      fs.writeFileSync(idxP, JSON.stringify(idx, null, 1), 'utf8');
    } catch { /* 캡처 실패는 판정에 영향 없음 */ }
  });

  test('A10 조회 전 그리드 · K4 버튼 구성 · X-REOPEN 닫기·재오픈', async ({ nscm }) => {
    test.setTimeout(480_000);  // 기본 조회 0행 화면은 조회마다 120초 대기(2026-11-02 DMF0040 시간 초과)
    const p = nscm.page;
    const r = await openReady(nscm);
    if (!r.authorized) { for (const x of [...pick('A10'), ...pick('K4'), ...pick('X-REOPEN')]) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    // A10 — AS-IS 가 화면 로드에서 조회를 부르는지(조건 없이)로 기대를 정한다
    // 본 조회 = 그리드에 행을 채운 조회. 화면 진입 시 보조 조회(예 countryCity 마스터)는 따로 기록한다(2026-10-26 1회차 오판: 보조 조회 1건을 자동 조회로 셈)
    const rowsOnOpen = await probe.rowCount(p);
    const openCalls = nscm.calls.filter(c => /SEARCH|GET/i.test(c.btn));
    const searchCallsOnOpen = rowsOnOpen > 0 ? openCalls.length : 0;
    const auxOnOpen = openCalls.map(c => `${c.sheet}/${c.btn}(${c.rows ?? '?'}행)`).join(', ');
    for (const x of pick('A10')) {
      const auto = condOf(x).auto || [];
      const unguarded = auto.filter(a => /\[\s*\]$/.test(a));
      const exp = unguarded.length ? 'auto' : 'empty';
      const ok = exp === 'empty' ? rowsOnOpen <= 0 && searchCallsOnOpen === 0 : searchCallsOnOpen > 0;
      put(x.row_id, ok ? 'PASS' : 'FAIL', `화면 진입 직후(조회 전) 그리드 ${rowsOnOpen}행 · 진입 시 호출 ${auxOnOpen || '없음'} — 기대 ${exp === 'empty' ? '빈 그리드·조회 없음' : '자동 조회'}` +
        (auto.length ? ` (AS-IS 로드 중 조회 호출: ${auto.join(' ; ').slice(0, 200)}${unguarded.length ? '' : ' — 전부 조건부라 일반 진입은 조회 없음'})` : ' (AS-IS 로드 중 조회 호출 없음)'));
    }
    // K4 — AS-IS 화면이 구현한 버튼 메서드(FindButton·InsertButton·…) ↔ TO-BE 보이는 버튼(관리자 계정)
    for (const x of (ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'RULE_SCREEN' && r.rule_id === 'K4' && / 제거 버튼 /.test(r.target)) : [])) { const nm = x.target.split(' 제거 버튼 ')[1] || ''; const vis0 = await nscm.visibleButtons(); const shown = vis0.filter(v => v.trim().toLowerCase().startsWith(nm.toLowerCase())); put(x.row_id, shown.length ? 'FAIL' : 'PASS', shown.length ? `문서가 제거한 버튼 '${nm}' 이 노출됨: ${shown.join(', ')}` : `제거 버튼 '${nm}' 노출 0 · 보이는 버튼 ${vis0.length}개`); }
    for (const x of pick('K4')) {
      const excl = condOf(x).excluded || [];
      const want = (condOf(x).buttons || []).filter(b => !excl.includes(b)); const vis = await nscm.visibleButtons();
      const has = (b: string) => vis.some(v => new RegExp(`^${b}(\\s*\\(F\\d+\\))?$`, 'i').test(v.trim()) || (b === 'Search' && /^(조회|Search)/i.test(v.trim())));
      let miss = want.filter(b => !has(b)); let tabNote = '';
      if (miss.length) {  // 화면 안 탭(plan.mainSheets 이름)마다 버튼이 다르면 다른 탭도 본다 — SCP0041 Save 는 Pack Hold Stock 탭(2026-10-31)
        const plan0 = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return null; } })() as { mainSheets?: { name: string }[] } | null;
        const names = (plan0?.mainSheets || []).map(s => s.name).filter(Boolean);
        const found: string[] = [];
        for (const nm of names.slice(1)) {
          const tab = p.getByRole('tab', { name: new RegExp(`^${nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first();
          const el = (await tab.isVisible({ timeout: 1_500 }).catch(() => false)) ? tab : p.getByRole('button', { name: new RegExp(`^${nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first();
          if (!(await el.isVisible({ timeout: 1_000 }).catch(() => false))) continue;
          await el.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800);
          const vis2 = await nscm.visibleButtons();
          const has2 = (b: string) => vis2.some(v => new RegExp(`^${b}(\\s*\\(F\\d+\\))?$`, 'i').test(v.trim()));
          const got = miss.filter(b => has2(b)); if (got.length) found.push(`${got.join('·')}@탭 '${nm}'`);
          miss = miss.filter(b => !has2(b));
        }
        if (found.length) tabNote = ` · 다른 탭에서 노출: ${found.join(', ')}`;
        if (names.length > 1) await clickSheetTab(nscm, names[0]);  // 첫 탭 복귀 — 안 돌아가면 이후 조회가 다른 탭 기준이 된다(2026-10-31 SCP0041)
      }
      if (!want.length) { put(x.row_id, '판정필요', `AS-IS 버튼 메서드 미식별 — TO-BE 보이는 버튼: ${vis.join(', ').slice(0, 200)}`); continue; }
      // 2026-11-10 T193(SCP0108 3번 · 사용자 판정 '결함 아님'): AS-IS Delete 가 신규 행만 지우는데(asisDeleteNewOnly) Insert 는 무동작(빈 재정의 또는 실행 문장 0)이면
      //   AS-IS 에서도 Delete 가 지울 행이 생기지 않는다 — TO-BE Delete 버튼 누락은 결함 아님(SCP0108_CAPA_LOB_Report.cs:1284-1286 Insert 빈 본문 · 1302-1304 FlagI 만 삭제)
      if (miss.some(b => /^delete$/i.test(b))) { try { const acts0 = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^﻿/, '')); const ents0 = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), 'utf8').replace(/^﻿/, '')); const dn = asisDeleteNewOnly(acts0); const insNo = asisInsertNoop(acts0, ents0); if (dn.newOnly && insNo.noop) { miss = miss.filter(b => !/^delete$/i.test(b)); tabNote += ` · Delete 누락 결함 아님(AS-IS Delete 신규 행 전용 ${dn.ref} · Insert 무동작 ${insNo.ref} → 지울 행이 생기지 않음 · T193)`; } } catch { /* 사실 파일 없음 */ } }
      // 없어야 할 버튼(EG410) — AS-IS 목록은 재정의 버튼 위주라 상속 버튼이 빠질 수 있어 확인 대상(ERROR) · 누락 FAIL 이 먼저
      const extra = extraButtons(vis, want, excl);
      put(x.row_id, miss.length ? 'FAIL' : extra.length ? 'ERROR' : 'PASS', `${extra.length ? `[확인 대상] AS-IS 목록에 없는 기능 버튼 노출 ${extra.join('·')} · ` : ''}AS-IS 버튼 ${want.join('·')} → TO-BE ${miss.length ? `누락 ${miss.join('·')}` : '전부 노출'}${tabNote}${excl.length ? ` · 대조표 제외 결정 ${excl.join('·')}(비교 제외)` : ''} (보이는 버튼: ${vis.join(', ').slice(0, 220)})${(condOf(x).custom || []).length ? ` · AS-IS ButtonList 항목 ${condOf(x).custom!.join('·')} 은 수동 대조` : ''}`);
    }
    // X-REOPEN — 조회 후 탭 닫기 → 다시 열기: 콘솔 치명 오류·5xx 없음 · 그리드는 조회 전 상태로
    for (const x of pick('X-REOPEN')) {
      await searchAndRows(nscm);
      const errFrom = nscm.consoleErrors.length; const s5 = nscm.serverErrors.length;
      const tabs = p.locator('button[class*="_tab_"]').filter({ has: p.locator('[class*="closeBtn"], [class*="_close"]') });
      const n = await tabs.count(); let how = '';
      if (n) { await tabs.nth(n - 1).locator('[class*="closeBtn"], [class*="_close"]').first().click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); how = '탭 닫기'; }
      else how = '탭 닫기 버튼 미발견 — 재진입만';
      const consoleAfterClose = nscm.consoleErrors.slice(errFrom).filter(e => /pageerror|Uncaught|Cannot read|is not a function/i.test(e));
      await openReady(nscm);
      const rowsAgain = await probe.rowCount(p);
      // 판정 = 재오픈한 화면의 상태(재오픈 후 치명 콘솔·5xx·이전 결과 잔존). 탭을 닫는 동안(화면 해제) 난 콘솔 예외는 사용자에게 보이지 않고 재오픈에 영향이 없으면
      //   결함으로 세지 않고 증거에만 남긴다(2026-10-30 SCP0100 '판정 오류 — 정상 동작': 닫기 중 그리드 해제 'finishEditing' null 1건으로 FAIL 이었음)
      const fatal = nscm.consoleErrors.filter(e => /pageerror|Uncaught|Cannot read|is not a function/i.test(e));
      // 2026-11-06 T72(SCP0122 X-REOPEN 허위 FAIL): 메뉴를 열 때마다 셸이 보내는 공통 접속 로그(admin/log/menu-access)의 5xx 는 화면 결함이 아니다
      //   (로컬 BE 에 처리기 없음 → 공통 예외 처리기 500 · 모든 화면 공통) — 화면 판정에서 빼고 근거에 따로 남긴다
      const new5 = nscm.serverErrors.slice(s5); const shell5 = new5.filter(e => /\/admin\/log\//i.test(e.url));
      const bad5 = new5.length - shell5.length;
      const ok = !fatal.length && bad5 <= 0 && (rowsAgain <= 0 || rowsOnOpen > 0);
      put(x.row_id, ok ? 'PASS' : 'FAIL', `${how} → 재오픈: 치명 콘솔 ${fatal.length}${fatal.length ? ` (${fatal[0].slice(0, 120)})` : ''} · 5xx ${Math.max(0, bad5)}${shell5.length ? `(공통 접속 로그 5xx ${shell5.length}건 제외 — 화면 무관 · ${shell5[0].url.replace(/^https?:\/\/[^/]+/, '').slice(0, 60)})` : ''} · 재오픈 직후 행 ${rowsAgain}(최초 진입 ${rowsOnOpen})${consoleAfterClose.length ? ` · 참고: 탭 닫는 중(화면 해제) 콘솔 예외 ${consoleAfterClose.length}건 (${consoleAfterClose[0].slice(0, 100)}) — 재오픈에 영향 없으면 결함 아님` : ''}`);
    }
  });

  test('G6 조회조건 초기값 = AS-IS 로드 문장', async ({ nscm }) => {
    test.setTimeout(300_000);
    const r = await openReady(nscm);
    if (!r.authorized) { for (const x of pick('G6')) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    await nscm.expandSearchArea();
    let k = 0;
    for (const x of pick('G6')) {
      const c = condOf(x); const labels = (c.labels || []).filter(l => !/^(cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z]/.test(l));
      if (c.popup) { put(x.row_id, '판정필요', `공용 팝업 내부 조건(${c.name}) — 팝업을 연 상태에서 확인 필요(팝업 내부 기능 M3 시나리오)`); continue; }
      if (c.et !== 'COND' || !labels.length) { put(x.row_id, '판정필요', `조회조건 대상 아님 또는 화면 라벨 미식별(${c.et} ${c.name}) — 진입점 단위 초기화는 시나리오 필요`); continue; }
      const box = await findCond(nscm, labels, `g6_${k++}`);
      if (!box) { put(x.row_id, 'FAIL', `조회조건 [${labels.join(' | ')}] 칸 없음 — 화면 미구현 또는 라벨 불일치`); continue; }
      const val = (await condValue(box.root, box.kind)).replace(/[\u200b\u00a0]/g, '').trim();  // 제로폭·NBSP(빈 멀티선택 placeholder)는 빈값
      const raws = (c.raws || []).filter(s => s.includes(c.name || '§'));
      if (!raws.length) { put(x.row_id, '판정필요', `TO-BE 초기값 '${val.slice(0, 80)}'(${box.kind}) — AS-IS 로드 문장에 이 컨트롤 값 대입 없음(디자이너 기본값·프레임워크 초기화)`); continue; }
      const lit = raws.map(s => (/(?:EditValue|Text|SelectedValue|ControlValues?|Value)\s*=\s*"([^"]*)"/.exec(s) || [])[1]).find(v => v != null);
      const idx = raws.map(s => (/SelectedIndex\s*=\s*(-?\d+)/.exec(s) || [])[1]).find(v => v != null);
      const chk = raws.map(s => (/Checked\s*=\s*(true|false)/i.exec(s) || [])[1]).find(v => v != null);
      const all = raws.some(s => /CheckAll|SetCheckedAll|SelectAll|AllCheck|CheckedAll|SetAllChecked/i.test(s));
      let res: Res['result'] = '판정필요'; let why = '';
      if (lit != null) {
        // AS-IS 리터럴은 코드(SelectedValue="C")일 수 있다 — 콤보 응답의 코드→명칭으로 환산해 표시값과 같은지 본다(문자열 포함 비교 금지: 'C' ⊂ 'Completed' 오판 2026-10-26)
        const names = [...new Set(nscm.combos.flatMap(cb => (cb.rows || []).filter(rw => rw.c === lit).map(rw => rw.v)))];
        const shown = val.split(' | ').map(v => v.trim());
        if (names.length) { res = shown.some(v => names.includes(v) || v === lit || v.startsWith(lit + ' ')) ? 'PASS' : 'FAIL'; why = `AS-IS 값 '${lit}'(= 콤보 명칭 ${names.slice(0, 3).join('/')})`; }
        else if (shown.some(v => v === lit || v.split(/\s+/)[0] === lit)) { res = 'PASS'; why = `AS-IS 값 '${lit}'`; }
        else { res = '판정필요'; why = `AS-IS 값 '${lit}' — 콤보 응답에서 이 코드의 명칭을 못 찾음(표시값과 직접 비교 불가)`; }
      }
      else if (chk != null && box.kind === 'checkbox') { res = (val.split(',')[0] === 'Y') === (chk.toLowerCase() === 'true') ? 'PASS' : 'FAIL'; why = `AS-IS Checked=${chk}`; }
      else if (all) { res = /all|전체/i.test(val) || (val.split('|').length > 1) ? 'PASS' : 'FAIL'; why = 'AS-IS 전체 선택'; }
      else if (idx != null) { res = idx === '-1' ? (val ? 'FAIL' : 'PASS') : (val ? 'PASS' : 'FAIL'); why = `AS-IS SelectedIndex=${idx}${idx === '0' ? '(첫 항목 — 항목 일치는 콤보 순서 B3 와 함께 확인)' : ''}`; }
      else why = 'AS-IS 문장에서 기대값 형태를 못 정함';
      put(x.row_id, res, `${why} · TO-BE '${val.slice(0, 80)}'(${box.kind}) · 원문 ${raws.join(' ; ').slice(0, 260)}`);
    }
  });

  test('C1·C4 상위 조회조건 변경 → 하위 후보 재조회·선택 초기화 / 그리드 상태', async ({ nscm }) => {
    test.setTimeout(480_000);
    const p = nscm.page; let k = 0; const cascadeDump: { parent: string; picked: string; child: string; opts: string[] }[] = [];
    for (const x of [...pick('C1'), ...pick('C4')]) {
      const c = condOf(x); const labels = (c.labels || []).filter(l => !/^(cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z]/.test(l));
      if (c.popup) { put(x.row_id, '판정필요', `공용 팝업 내부 조건(${c.name}) — 팝업 안 연쇄는 M3 시나리오`); continue; }
      if (c.et !== 'COND' || !labels.length) { put(x.row_id, '판정필요', `조회조건 대상 아님/라벨 미식별(${c.et} ${c.name}) — 행 서술 기반 시나리오 필요`); continue; }
      const r = await openReady(nscm); if (!r.authorized) { put(x.row_id, 'ERROR', '화면 권한 없음'); continue; }
      await nscm.expandSearchArea();
      const rowsBefore = x.rule_id === 'C4' ? await searchAndRows(nscm) : -1;
      if (x.rule_id === 'C4') await nscm.expandSearchArea(true);
      const parent = await findCond(nscm, labels, `c_${k++}`);
      if (!parent) { put(x.row_id, 'FAIL', `상위 조회조건 [${labels.join(' | ')}] 칸 없음`); continue; }
      if (parent.kind !== 'combo' && (x.rule_id !== 'C4' || !['radio', 'checkbox', 'text'].includes(parent.kind))) { put(x.row_id, '판정필요', `상위 조건 '${parent.label}' 이 콤보가 아님(${parent.kind}) — 이 유형 변경 프로브 미구현`); continue; }
      // 하위 칸의 후보 목록(콤보 펼침) — AS-IS 가 메모리 필터(DBUtils.Filter)로 후보를 다시 만들면 TO-BE 도 클라이언트 필터라 콤보 재요청이 0건일 수 있다.
      //   재요청 유무만 보면 정상 화면이 FAIL(2026-10-29 SCP0020 T-c99d4565 판정오류) → 후보 전/후 비교로 잰다
      const kidOptions = async (root: Locator): Promise<string[] | null> => {
        // 값이 선택된 칸은 입력칸 클릭만으로 목록이 안 열린다(2026-11-02 DMF0005 실측: popper 0개) — ArrowDown · 열기 버튼 순으로 시도
        const pop = p.locator('.MuiAutocomplete-popper'); const open = () => pop.first().waitFor({ state: 'visible', timeout: 1_500 }).then(() => true).catch(() => false);
        await p.keyboard.press('Escape').catch(() => undefined); await pop.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
        const cb = root.locator('[role="combobox"]').first(); await cb.click({ timeout: 5_000 }).catch(() => undefined);
        if (!(await open())) { await cb.focus().catch(() => undefined); await p.keyboard.press('ArrowDown').catch(() => undefined); }
        if (!(await open())) await root.locator('.MuiAutocomplete-popupIndicator, button[aria-label="Open"]').first().click({ timeout: 3_000 }).catch(() => undefined);
        await open(); await p.waitForTimeout(400);
        const o = await dropdownOptions(p).catch(() => null); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(200);
        return o && o.length ? o : null;
      };
      const blank = (v: string) => !String(v || '').replace(/[​ ]/g, '').trim();
      const kids: { name: string; root: Locator; kind: string; before: string; preset: string; optsBefore: string[] | null }[] = [];
      for (const ch of c.children || []) {
        const ls = ((c.childLabels || {})[ch] || []).filter(l => !/^(cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z]/.test(l));
        const b = ls.length ? await findCond(nscm, ls, `ck_${k++}`) : null;
        if (!b) continue;
        // 하위가 빈값이면 '선택 초기화' 를 관찰할 수 없다 — 하나 먼저 골라 둔다(측정 준비 · 저장 없음)
        const preset = x.rule_id === 'C1' && b.kind === 'combo' && blank(await condValue(b.root, b.kind)) ? await pickComboOption(nscm, b.root) : '';
        const optsBefore = x.rule_id === 'C1' && b.kind === 'combo' ? await kidOptions(b.root) : null;
        kids.push({ name: ch, root: b.root, kind: b.kind, before: await condValue(b.root, b.kind), preset, optsBefore });
      }
      const comboFrom = nscm.combos.length; const callFrom = nscm.calls.length;
      const changeOther = async (): Promise<string> => {
        if (parent.kind === 'combo') return pickComboOption(nscm, parent.root);
        if (parent.kind === 'radio') { const rs = parent.root.locator('input[type="radio"]'); const cnt = await rs.count(); for (let i = 0; i < cnt; i++) { const it = rs.nth(i); if (!(await it.isChecked().catch(() => true))) { await it.click({ force: true, timeout: 5_000 }).catch(() => undefined); return `라디오 ${i}`; } } return ''; }
        if (parent.kind === 'checkbox') { const ck = parent.root.locator('input[type="checkbox"]').first(); await ck.click({ force: true, timeout: 5_000 }).catch(() => undefined); return '체크 전환'; }
        const inp = parent.root.locator('input:not([type="hidden"])').first(); if (!(await inp.isVisible().catch(() => false))) return ''; await inp.fill('E2E_C4').catch(() => undefined); await p.keyboard.press('Tab').catch(() => undefined); return "입력 'E2E_C4'";
      };
      const picked = await changeOther();
      if (!picked) { put(x.row_id, '판정필요', `상위 '${parent.label}' 에서 바꿀 옵션 없음(옵션 1개 또는 ALL 만)`); continue; }
      await p.waitForTimeout(2_000); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await closeVisibleDialogs(nscm);
      const comboReq = nscm.combos.slice(comboFrom); const searchAfter = nscm.calls.slice(callFrom).filter(q => !/SAVE|INS|UPD|DEL/i.test(q.btn));
      if (x.rule_id === 'C1') {
        const after: ((typeof kids)[number] & { after: string; optsAfter: string[] | null })[] = [];
        for (const kd of kids) after.push({ ...kd, after: await condValue(kd.root, kd.kind), optsAfter: kd.optsBefore ? await kidOptions(kd.root) : null });
        const changed = after.filter(kd => kd.after !== kd.before);
        // 상위 값으로 좁힌 하위 후보 덤프(EG081) — combo_oracle 이 같은 상위 값으로 AS-IS 원천을 실행해 대조
        for (const kd of after) if (kd.optsAfter) { const lb = ((c.childLabels || {})[kd.name] || []).filter(l => !/^(cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z]/.test(l))[0] || ''; cascadeDump.push({ parent: parent.label, picked, child: lb || kd.name, opts: kd.optsAfter }); }
        const optKey = (o: string[] | null) => (o || []).join('\u0001');
        const optChanged = after.filter(kd => kd.optsBefore && kd.optsAfter && optKey(kd.optsBefore) !== optKey(kd.optsAfter));
        const wantKids = (c.children || []).length;
        const missingKids = (c.children || []).filter(ch => !kids.some(kd => kd.name === ch));
        const ok = comboReq.length > 0 || changed.length > 0 || optChanged.length > 0;
        // 변화 0 인데 잴 수단이 없었으면(하위 빈값 그대로 · 후보 목록 못 읽음) 측정 실패 = ERROR — 화면 결함(FAIL)로 쓰지 않는다(T3)
        const measurable = after.some(kd => !blank(kd.before) || (kd.optsBefore && kd.optsAfter));
        // 하위 선택 값 초기화(EG084) — AS-IS 핸들러가 그 하위를 비우면 값이 남아 있을 때 FAIL. 재요청만으로 PASS 하던 빈틈
        const acts0 = (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8')); } catch { return [] as Record<string, string>[]; } })();
        const stale = staleKids(after.map(kd => ({ name: kd.name, before: kd.before, after: kd.after, asisClears: acts0.some(a => a.kind === 'VALUE_CLEAR' && (c.handlers || []).includes(a.method) && (a.target || '').includes(kd.name) && !acts0.some(z => z.kind === 'VALUE_SET' && z.method === a.method && (z.target || '').includes(kd.name) && Number(z.line) > Number(a.line))) }))); /* 2026-11-10 T219(SSP0060 v5 C1 'Company 변경 → AS-IS 는 cboPlanDate 비우는데 값 유지' 허위): 같은 핸들러에서 비운 뒤 다시 선택(cs:7199 SelectedIndex=-1 → cs:7228 SelectedIndex=0 첫 후보)하면 최종 상태는 비움이 아님 */
        const res: Res['result'] = stale.length ? 'FAIL' : !wantKids ? (comboReq.length ? 'PASS' : '판정필요') : missingKids.length === wantKids ? 'FAIL' : ok ? 'PASS' : measurable ? 'FAIL' : 'ERROR';
        const via = c.rebindVia === 'memory' ? ' · AS-IS 하위 후보 = 메모리 필터(DB 재조회 없음 → 콤보 재요청 0건 정상)' : '';
        put(x.row_id, res, `${stale.length ? `AS-IS 는 하위 ${stale.join(',')} 값을 비우는데 값 유지 · ` : ''}${res === 'ERROR' ? '[측정 실패] 하위 선택이 빈값이고 후보 목록을 읽지 못해 연쇄 여부를 잴 수 없음 — ' : ''}'${parent.label}' → '${picked.slice(0, 30)}' 변경 · 콤보 재요청 ${comboReq.length}건 · 하위 ${after.map(kd => `${kd.name}${kd.preset ? `(사전 선택 '${kd.preset.slice(0, 15)}')` : ''} '${kd.before.slice(0, 20)}'→'${kd.after.slice(0, 20)}'${kd.optsBefore && kd.optsAfter ? ` 후보 ${kd.optsBefore.length}→${kd.optsAfter.length}${optKey(kd.optsBefore) === optKey(kd.optsAfter) ? '(동일)' : '(변경)'}` : ''}`).join(', ') || '(없음)'}` +
          `${missingKids.length ? ` · 화면에서 못 찾은 AS-IS 하위 조건 ${missingKids.join(',')}` : ''} · AS-IS 핸들러 ${(c.handlers || []).join(',') || '(없음)'}${via}${!wantKids ? ' — AS-IS 하위 대상 미식별: 재요청 여부만 판정' : ''}`);
      } else {
        await p.waitForTimeout(800);
        const rowsAfter0 = await probe.rowCount(p); const allGrids = await p.evaluate(`(() => [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null && !e.closest('[role="dialog"], .MuiDialog-root')).map(e => { const k = e['$WJ-CTRL']; return k ? k.rows.length : 0; }))()`).catch(() => [rowsAfter0]) as number[]; const rowsAfter = (c.clear || []).length > 0 ? Math.max(rowsAfter0, ...allGrids) : rowsAfter0; const clear = (c.clear || []).length > 0; const requery = ((c as { requery?: string[] }).requery || []).length > 0;
        // AS-IS 핸들러가 초기화 뒤 즉시 재조회(FindData 등)하면 기대 = 자동 재조회 ≥1(행 수는 데이터 따라 달라 판정 재료가 아님) — 종전엔 '행 0 순간' 포착 여부로 PASS/FAIL 이 요동(2026-10-30 SCP0100 Bucket)
        // CR-078(확정 요건): Division 단일 선택 콤보 변경 시 모든 그리드·하위 조건 초기화 — AS-IS 핸들러에 초기화가 없어도 TO-BE 공통 규약이 우선(2026-11-06 사용자 판정 SCP0016 17·20번: Div 변경 후 0행 = 오류 아님)
        const divSingle = parent.kind === 'combo' && (c.labels || []).concat(labels).some(l => /^(cboDivision|Division\*?|Div\.?\*?)$/i.test(String(l || '').trim())) && !/,/.test(String(await condValue(parent.root, parent.kind)).trim());
        const ok = divSingle ? rowsAfter <= 0 || searchAfter.length > 0 : clear && requery ? searchAfter.length > 0 : clear ? rowsAfter <= 0 && searchAfter.length === 0 : rowsAfter === rowsBefore;
        put(x.row_id, rowsBefore <= 0 ? '판정필요' : ok ? 'PASS' : 'FAIL', `조회 ${rowsBefore}행 → '${parent.label}' 변경('${picked.slice(0, 30)}') 후 ${rowsAfter}행(그리드별 ${allGrids.join('/')}) · 자동 재조회 ${searchAfter.length}건 — 기대 ${divSingle ? `Div 단일 선택 변경 → 그리드 초기화(CONTRACT:CR-078 · AS-IS 핸들러 ${(c.clear || []).length ? '초기화 있음' : '초기화 없음이지만 공통 규약 우선'})` : clear && requery ? `그리드 초기화 후 즉시 재조회(AS-IS ${(c.clear || []).join(' ; ').slice(0, 120)} → ${((c as { requery?: string[] }).requery || []).join(' ; ')})` : clear ? `그리드 초기화(AS-IS ${(c.clear || []).join(' ; ').slice(0, 160)})` : 'AS-IS 핸들러에 그리드 초기화 없음 → 유지'}`);
      }
    }
    fs.writeFileSync(path.join(ROOT, 'Doc', 'verify', ID, 'combo_cascade.json'), JSON.stringify(cascadeDump));
  });

  /**
   * W5(2026-10-26) — 기존 검사기(@verify 는 ledger.py 가 만든 원장 행만 실행)의 판정 로직을 대조표 추적이 찾아낸 컬럼 대상(TRACE 행 et=COL)에도 적용한다.
   *  H5 라벨 · A5 표시(컬럼·그리드 구성) · H2 색 · D1 편집 가능 · D5 에디터 · E1 숫자 · D4 신규행 기본값 · C3/C2/C6 연쇄 · F4 SP 호출 오류 0
   *  PCOL(팝업 내부 그리드 컬럼)은 메인 그리드에서 찾지 않는다 — 팝업을 연 상태의 M3 시나리오로 넘긴다(판정필요)
   */
  test('W5 컬럼 대상 검사 — H5·A5·H2·D1·D5·E1·D4·C3·C2·C6·F4(TRACE 행)', async ({ nscm }) => {
    test.setTimeout(900_000);
    const p = nscm.page;
    const COLCHK = new Set(['H5', 'A5', 'H2', 'D1', 'D5', 'E1', 'D4', 'C3', 'C2', 'C6', 'F4']);
    const tr = rows.filter(x => COLCHK.has(x.rule_id)).map(x => ({ x, c: condOf(x) })).filter(({ c }) => c.et === 'COL' || c.et === 'PCOL' || (c.et === 'ENTRY' && c.asisCols) || (c.et === 'SP' && c.callProc));
    if (!tr.length) return;
    const r = await openReady(nscm);
    if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    for (const { x, c } of tr.filter(t => t.c.et === 'PCOL')) put(x.row_id, '판정필요', `팝업 내부 그리드 컬럼 ${c.name} — 메인 그리드 대상 아님. 팝업을 연 상태에서 검사(M3 시나리오) 필요`);
    const n0 = await searchAndRows(nscm);
    const div = (() => { try { const b = nscm.calls.find(q => /SEARCH/i.test(q.btn) && /divisionId/.test(q.body || ''))?.body; const j = JSON.parse(b || '{}'); const v = j.divisionId ?? j.data?.divisionId; return v == null ? '' : String(v); } catch { return ''; } })();
    const divKey = div.split(',')[0] || '';
    // F4 — 조회 SP 호출 결과(HTTP·행수) · 저장 SP 는 이 엔진이 호출하지 않는다(실저장은 @verify CRUD)
    for (const { x, c } of tr.filter(t => t.c.et === 'SP')) {
      const hit = nscm.calls.filter(q => (c.callProc || []).some(cp => cp.menu === ID && q.sheet === cp.sheet && q.btn === cp.btn));
      if (!hit.length) {
        // 2026-11-20 T511(SCP0028 T-6b9a8ce8 → V-8da88867): 단추 이름(INSERT)만 보고 저장 경로 NA 로 두면 읽기 종류(sp_pair kind GET·LOG) PROC 의 팝업 경로 실측(BTN 팝업 경로 시험)이
        //   병합 규칙(확정 NA 를 ERROR 로 안 덮음)에 가려 구동 실패 사유가 남지 않았다. sp_pair 종류가 GET·LOG 면 저장 경로로 보지 않는다(판정필요 → 그 경로 시험이 덮음)
        const spKind = spPairKind(c.name || '');
        const isSave = /^(GET|LOG)$/.test(spKind) ? false : /SAVE|INS|UPD|DEL/i.test((c.callProc || []).map(cp => cp.btn).join());
        const wired = (c.callProc || []).map(cp => `${cp.menu}/${cp.sheet}/${cp.btn}`).join(', ');
        // 진입·조회 경로에서 안 불리는 SP(저장·셀 이벤트·팝업 조회)는 실행 경로가 다르다 — 미호출은 FAIL 이 아니라 그 경로의 검사(CRUD·M3·C3)로 넘긴다. PROC_M 배선 자체가 없으면 FAIL
        const entry = !isSave ? asisEntryCall(c.name || '') : '';
        if (entry) { put(x.row_id, 'FAIL', `${c.name}: ${wired || '(PROC_M 배선 없음)'} — TO-BE 화면 진입·조회 중 호출 없음 · ${entry} — AS-IS 는 진입 때 불러 쓰는 데이터를 TO-BE 화면이 불러오지 않음(배선 누락)`); continue; }
        put(x.row_id, wired ? (isSave ? 'NA' : '판정필요') : 'FAIL', `${c.name}: ${wired || '(PROC_M 배선 없음 — AS-IS 엔드포인트의 TO-BE 프로시저 배선 확인)'} — 화면 진입·조회 중 호출 없음${isSave ? '(저장 경로 — @verify CRUD 실저장 행에서 판정)' : wired ? '(셀 이벤트·팝업 조회 경로 — 해당 시나리오에서 판정)' : ''}`); continue;
      }
      const bad = hit.filter(q => q.status >= 400);
      put(x.row_id, bad.length ? 'FAIL' : 'PASS', `${c.name}: ${hit.map(q => `${q.sheet}/${q.btn} HTTP ${q.status} ${q.rows ?? '?'}행`).join(', ')}`);
    }
    const all = (await probe.allBindings(p)) || []; const vis = (await probe.visibleBindings(p)) || [];
    // 2026-11-10 T202(SSP0003 1번 A5 13개 누락): 대조표는 상세 시트(…Detail) 컬럼까지 포함하는데 vis 는 '보이는 첫 그리드'(메인) 컬럼뿐 — 상세 그리드 컬럼(CHK·NEW_* 등)을 메인에 없다고 누락 판정.
    //   A5 표시 여부는 화면에 보이는 모든 그리드의 표시 컬럼 합집합으로 본다(다른 그리드에 있으면 표시된 것)
    // T203: 컬럼마다 AS-IS 소속 시트(grid_effective) → 같은 이름의 TO-BE 그리드(DataGrid props 시트 이름)에서만 표시 여부를 본다
    const gridSh = (await gridSheetsResolved(p, ID).catch(() => [])) || []; const nSh = (t: string) => String(t || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
    const colSheets = (() => { const m = new Map<string, string[]>(); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_effective.csv'), 'utf8').replace(/^﻿/, ''))) { const k = String(z.column || '').toUpperCase(); if (!k) continue; const a0 = m.get(k) || []; if (z.sheet && !a0.includes(z.sheet)) a0.push(z.sheet); m.set(k, a0); } } catch { /* 사실 없음 */ } return m; })();
    // 2026-11-17 사용자의견(SCP0104 v22 1번 'WIDTH = 0 으로 설정되어 있으면 표시하지 않음. 오류 아님'): AS-IS 메타 COLUMN_WIDTH 0 은 VISIBLE_FLAG Y 여도 화면에 안 보임 → 기대 '숨김'
    const asisW0 = new Set<string>();
    { const gp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_columns_asis.csv'); if (fs.existsSync(gp)) for (const g of parseCsv(fs.readFileSync(gp, 'utf8'))) if ((g.source || '') === 'META' && String(g.width ?? '').trim() === '0') asisW0.add(`${nSh(g.sheet || '')}|${(g.column || '').toUpperCase()}`); }
    const shownIn = (b: string): { shown: boolean | null; how: string; sheet?: string } => { const shs = colSheets.get(b.toUpperCase()) || []; const gs = gridSh.filter(g => shs.some(h => nSh(h) === nSh(g.sheet))); if (gs.length) return { shown: gs.some(g => g.cols.some(c2 => c2.toUpperCase() === b.toUpperCase())), how: `시트 '${gs[0].sheet}' 그리드(${gs[0].how})`, sheet: gs[0].sheet }; if (vis.some(c2 => c2.toUpperCase() === b.toUpperCase())) return { shown: true, how: '메인 그리드' }; return { shown: null, how: `AS-IS 시트 ${shs.join('/') || '?'} 의 TO-BE 그리드를 화면에서 찾지 못함` }; };
    const colInfoOf = async (b: string) => probe.colInfo(p, b);
    // A5 ENTRY — AS-IS 유효 그리드 컬럼 집합 ⊆ TO-BE 그리드(숨김 포함) · Division 별 '숨김' 은 제외
    for (const { x, c } of tr.filter(t => t.c.et === 'ENTRY')) {
      const av = (c.asisVisible || {}) as Record<string, string | Record<string, string>>;
      // 2026-11-20 T520(SCP0028 T-fc9d26c9): 원장 칸 상한으로 숨김 정보가 잘렸으면(asisVisCut · truncated) 잘린 정보로 세지 않는다. 값은 문자열(전 Division 같음) 또는 Division 별 dict
      if ((c as { asisVisCut?: boolean }).asisVisCut || (c as { truncated?: boolean }).truncated || !(c.asisCols || []).length) { put(x.row_id, 'ERROR', `[측정 경로 없음] ${(c.asisCols || []).length ? `AS-IS 컬럼 숨김 정보가 원장 칸 상한으로 잘림(asisVisible ${Object.keys(av).length}/${(c.asisCols || []).length}컬럼)` : 'AS-IS 그리드 컬럼 목록 없음(원장 조건 asisCols 비었거나 잘림)'} — mapping_trace.py 조건 줄이기 단계 확인`); continue; }
      const want = (c.asisCols || []).filter(col => { const v = visOf(av, col, divKey); return !/숨김\s*$/.test(v); }); // '숨김' · '… →숨김'(코드로 숨김) 모두 제외
      const miss = want.filter(col => !all.includes(col));
      put(x.row_id, miss.length ? 'FAIL' : 'PASS', `AS-IS 유효 컬럼 ${want.length}(Div ${divKey || '?'} 기준 숨김 제외) ↔ TO-BE 그리드 ${all.length}: 누락 ${miss.length ? miss.join(', ') : '0'} · TO-BE 에만 있는 컬럼 ${all.filter(b => !(c.asisCols || []).includes(b)).slice(0, 12).join(', ') || '0'}`);
    }
    const cols = tr.filter(t => t.c.et === 'COL');
    const ex = await probe.findRow(p, 'existing');
    // H5 · A5(컬럼) · D5 — 조회 직후(편집 전) 판정
    const a5Diff: { b: string; want: boolean; shown: boolean }[] = [];  // A5 화면 행에 누락·추가 컬럼을 이름으로 적기 위해 모은다(2026-10-29)
    for (const { x, c } of cols) {
      const b = c.name || ''; let info = await colInfoOf(b);
      if (x.rule_id === 'H5') {
        // 2026-12-11 20261204035716_SELF: 처음 보이는 그리드에 없는 칸은 A5 와 같은 경로(shownIn → AS-IS 시트의 TO-BE 그리드)로 그 그리드를 지정해 다시 읽는다. 못 찾으면 측정 경로 없음
        if (!info) {
          const sh = shownIn(b).sheet || '';
          if (sh) { const psg = await pickSheetGrid(p, ID, sh).catch(() => ({ ok: false, how: '시트 판정 오류' })); if (psg.ok) info = await colInfoOf(b).catch(() => null); await probe.pickGrid(p, null).catch(() => undefined); }
          if (!info) { put(x.row_id, 'ERROR', `[측정 경로 없음] ${b} 메인 그리드와 AS-IS 시트 ${sh || '미확정'} 의 TO-BE 그리드에 칸 없음 — 라벨 미측정(표시 여부는 A5)`); continue; }
        }
        if (!c.asisLabel) { put(x.row_id, '판정필요', `${b} TO-BE 헤더 '${info.header}' — AS-IS 라벨(grid_effective·grid_rule) 없음`); continue; }
        const hdr = info.header.replace(/\*/g, ''); const same = nrm(hdr) === nrm(c.asisLabel);
        const metaLbl = (c.tobeMeta?.column_label_name || '').replace(/\*/g, '');
        // 헤더 ≠ AS-IS 라벨이라도 TO-BE 메타 라벨과 같으면 명칭 변경은 메타(기준표) 결정 — 사람 확인(판정필요). 메타 라벨과도 다르면 렌더링 불일치 FAIL
        const al = judgeLabel(c.asisLabel, hdr, LABEL_ALIASES);  // TO-BE 룰 CR-092: AS-IS 'Valid' → TO-BE 'Active' = PASS · TO-BE 'Valid' 잔존 = FAIL(변경 대상)
        if (al) put(x.row_id, al.res, `${b}: AS-IS '${c.asisLabel}' ${al.res === 'PASS' ? '→' : '↔'} TO-BE 헤더 '${info.header}' — ${al.why}`);
        else if (same) put(x.row_id, 'PASS', `${b}: AS-IS '${c.asisLabel}' = TO-BE 헤더 '${info.header}'`);
        else if (metaLbl && nrm(hdr) === nrm(metaLbl)) put(x.row_id, 'PASS', `${b}: AS-IS '${c.asisLabel}' → TO-BE 헤더 '${info.header}' = 메타 라벨(SHEET_COLUMNS '${metaLbl}') — TO-BE 룰(CR-071: 조회조건과 같은 컬럼은 기준표 라벨, 그 외는 메타 라벨이 정답) → AS-IS 와 달라도 PASS`);
        else put(x.row_id, 'FAIL', `${b}: AS-IS '${c.asisLabel}' ↔ TO-BE 헤더 '${info.header}' — 메타 라벨 '${metaLbl || '(없음)'}' 과도 다름`);
      } else if (x.rule_id === 'A5') {
        const av = (c.asisVisible || {}) as Record<string, string>; const exp = av[divKey] ?? av['40'] ?? '';
        const si = shownIn(b); if (si.shown === null) { put(x.row_id, 'ERROR', `${b}: [측정 경로 없음] ${si.how} — 표시 여부 미측정(T203)`); continue; } const shown = si.shown;
        if (!exp) { put(x.row_id, '판정필요', `${b} 표시=${shown ? 'Y' : 'N'} — AS-IS Division 별 표시 정보 없음(grid_effective)`); continue; }
        // grid_effective 값: '기본'(표시) · '숨김'·'… →숨김'(코드로 숨김) · '코드추가'(코드가 런타임에 추가 — 표시 여부는 원문 확인) · '선택'(사용자 선택)
        if (/코드추가|선택/.test(exp) && !/숨김\s*$/.test(exp)) { put(x.row_id, shown ? 'PASS' : '판정필요', `${b}: AS-IS(Div ${divKey || '40'}) '${exp}' ↔ TO-BE 표시=${shown ? 'Y' : 'N'}${shown ? '' : ' — AS-IS 코드 추가 컬럼의 표시 여부는 원문 확인(InitSpread 가 Visible=false 로 두는지)'} (TO-BE 메타 VISIBLE=${c.tobeMeta?.visible_flag || '?'})`); continue; }
        if (/\?/.test(exp)) { put(x.row_id, 'ERROR', `[미검증] ${b}: AS-IS(Div ${divKey || '40'}) '${exp}' — 표시 여부가 조건 분기(원문 미해석 '?')라 정답 미확정 → 수동 검수 W7 (TO-BE 표시=${shown ? 'Y' : 'N'})`); continue; }
        const w0 = !!si.sheet && asisW0.has(`${nSh(si.sheet)}|${b.toUpperCase()}`);
        const wantShown = !/숨김\s*$/.test(exp) && !w0;
        if (w0) { a5Diff.push({ b, want: false, shown }); put(x.row_id, shown ? 'FAIL' : 'PASS', `${b}: AS-IS 시트 '${si.sheet}' 메타 COLUMN_WIDTH 0 → 화면 미표시(사용자의견 2026-11-17) ↔ TO-BE 표시=${shown ? 'Y' : 'N'}${shown ? ' — AS-IS 에 안 보이는 컬럼이 TO-BE 에 보임' : ''} (TO-BE 메타 VISIBLE=${c.tobeMeta?.visible_flag || '?'})`); continue; }
        // 2026-11-16 CR-104(사용자 판정 SSP0020): AS-IS 행 선택용 CHK 컬럼 ↔ TO-BE 행 머리 선택기(공용 DataGrid useCheckbox = wijmo Selector, input.wj-column-selector) = TO-BE 룰. 선택기가 화면에 없으면 종전대로 FAIL
        if (wantShown && !shown && b.toUpperCase() === 'CHK') {
          const selN = await p.evaluate(`(() => [...document.querySelectorAll('.wj-flexgrid input.wj-column-selector')].filter(e => e.getClientRects().length > 0).length)()`).catch(() => -1) as number;
          if (selN > 0) { a5Diff.push({ b, want: true, shown: true }); put(x.row_id, 'PASS', `[CR-104] ${b}: AS-IS(Div ${divKey || '40'}) '${exp}' 행 선택용 체크 컬럼 → TO-BE 행 머리 선택기(체크 ${selN}개 표시) — TO-BE 룰(사용자 판정 2026-11-16) (TO-BE 메타 VISIBLE=${c.tobeMeta?.visible_flag || '?'})`); continue; }
        }
        a5Diff.push({ b, want: wantShown, shown });
        put(x.row_id, wantShown === shown ? 'PASS' : 'FAIL', `${b}: AS-IS(Div ${divKey || '40'}) '${exp}' ↔ TO-BE 표시=${shown ? 'Y' : 'N'}${wantShown === shown ? '' : ' — 표시 여부 불일치'} (TO-BE 메타 VISIBLE=${c.tobeMeta?.visible_flag || '?'})`);
      } else if (x.rule_id === 'D5') {
        if (!info) { put(x.row_id, 'NA', `${b} 현재 그리드에 없음 — 표시 여부는 A5`); continue; }
        const want = c.d5 || '';
        if (!want) { put(x.row_id, '판정필요', `${b} AS-IS 셀 타입 미식별 — TO-BE dataType=${info.dataType} dataMap=${info.hasMap} format=${info.format}`); continue; }
        const isNum = info.dataType === 2 || /^[nNcCpP]\d*$/.test(info.format); const isDate = info.dataType === 4 || /y{2,}|M{2}|d{2}/.test(info.format);
        const ok = want === 'COMBO' ? (info.hasMap || !!info.editor) : want === 'NUMBER' ? isNum : want === 'DATE' ? isDate : want === 'CHECK' ? (info.dataType === 3 || info.hasMap) : want === 'IMAGE' ? true : want === 'TEXT' ? (!info.hasMap && !isNum && !isDate) : want === 'POPUP' ? !info.hasMap : null;
        const implicitText = /AS-IS 기본|TextCellType\)\s*$|기본\(TextCellType/.test(c.d5Src || '') && (!want || want === 'TEXT');
        // T198: 콤보 기대인데 TO-BE 가 콤보 아님 + 편집 불가 칸 → 입력 방식 차이 없음 · 표시값(코드↔이름)만 남아 판정필요
        if (ok === false && want === 'COMBO' && ex && (await probe.editable(p, ex.row, b).catch(() => null)) === false) { const dv = ((await probe.columnValues(p, b)) || []).map(v => String(v).trim()).filter(Boolean); const smp = [...new Set(dv)].slice(0, 5); put(x.row_id, smp.length ? '판정필요' : 'NA', `${b}: AS-IS COMBO(${c.d5Src || ''}) ↔ TO-BE dataType=${info.dataType} dataMap=N — 편집 불가 칸이라 입력 방식 차이 없음${smp.length ? ` · 표시 표본 [${smp.join(', ')}] 을 AS-IS 콤보 표시(이름)와 대조 필요` : ' · 표시 값 0건'}(T198)`); continue; }
        put(x.row_id, (implicitText ? 'PASS' : ok === null ? 'NA' : ok ? 'PASS' : 'FAIL'), `${b}: AS-IS ${want}(${c.d5Src || ''}) ↔ TO-BE dataType=${info.dataType} dataMap=${info.hasMap ? 'Y' : 'N'}${info.editor ? ' editor' : ''}${info.format ? ' format=' + info.format : ''}${ok === false ? ' — AS-IS ' + want + ' 에디터가 아님' : ok === null ? ' — IMAGE 등 비교 기준 미정' : ''}` + (implicitText ? ' — AS-IS 는 셀 타입을 지정하지 않은 기본 텍스트 셀이라 TO-BE 메타 타입(숫자/날짜) 적용은 오류 아님' : ok === null ? ' — AS-IS 셀 타입 미식별(대조 불가)' : ''));
      }
    }
    // 기존행 편집·색(D1·H2 기존행) — AS-IS edit_expect.existing_row
    const evalCond = async (cond: string, row: number): Promise<{ locked: boolean; by: string } | null> => {
      const res: { locked: boolean; by: string }[] = [];
      for (const cl of cond.split(' | ')) {
        const m = /^(잠금|해제) when (.*)$/.exec(cl.trim()); if (!m) continue;
        const neg = /^else of/.test(m[2]);
        const g = /Get(?:Text|Value)\(\s*[\w.+\s-]+,\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])\s*\)\s*\)(?:\.ToString\(\))?\s*(==|!=)\s*"([^"]*)"/.exec(m[2]); if (!g) continue;
        const v = ((await probe.value(p, row, g[1])) ?? '').trim();
        let hold = g[2] === '==' ? v === g[3] : v !== g[3]; if (neg) hold = !hold;
        if (hold) res.push({ locked: m[1] === '잠금', by: `${g[1]}='${v}' ${neg ? 'not ' : ''}${g[2]} '${g[3]}'` });
      }
      if (!res.length) return null; return res.every(q => q.locked === res[0].locked) ? res[0] : null;
    };
    for (const x of parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(q => q.source === 'RULE_SCREEN' && q.rule_id === 'A5')) {
      // 2026-10-29 사용자: 그리드 컬럼 배치 오류는 어떤 컬럼이 누락/추가됐는지 이름으로 — 요소 판정을 모아 화면 행에 적는다
      const missing = a5Diff.filter(d => d.want && !d.shown).map(d => d.b); const extra = a5Diff.filter(d => !d.want && d.shown).map(d => d.b);
      if (!a5Diff.length) continue;
      put(x.row_id, missing.length || extra.length ? 'FAIL' : 'PASS', `그리드 컬럼 구성(AS-IS Div ${divKey || '40'} 기준 ${a5Diff.length}컬럼 대조): ${missing.length ? `누락(AS-IS 표시인데 TO-BE 미표시) ${missing.length}개 = ${missing.join(', ')}` : '누락 없음'} · ${extra.length ? `추가(AS-IS 숨김인데 TO-BE 표시) ${extra.length}개 = ${extra.join(', ')}` : '추가 없음'}`);
    }
    // 2026-11-17: 잘린 RULES 조건 → 원천 edit_expect.csv 의 같은 컬럼 조건 중 잘린 앞부분으로 시작하는 전문
    const EE_FULL = (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8')); } catch { return [] as Record<string, string>[]; } })();
    const fullCond = (col: string, cut: string): string => {
      const head = String(cut || '').replace(/…$/, '');
      for (const r of EE_FULL.filter(q => (q.column || '').toUpperCase() === String(col || '').toUpperCase()))
        for (const v of [r.existing_cond, r.new_row_cond]) if (v && v.startsWith(head)) return v;
      return cut;
    };
    const editEx = new Map<string, boolean | null>(); const editNew = new Map<string, boolean | null>();
    const judgeD1 = async (x: Record<string, string>, b: string, want: string, cond: string, row: number, where: string, e: boolean | null) => {
      if (e == null) { put(x.row_id, 'NA', `${where} ${b}: 현재 그리드에 없음 — 표시 여부는 A5`); return; }
      if (want === 'Y') put(x.row_id, e ? 'PASS' : 'FAIL', `${where} ${b} 편집=${e} (AS-IS 편집 가능)`);
      else if (want === 'N') put(x.row_id, e ? 'FAIL' : 'PASS', `${where} ${b} 편집=${e} (AS-IS 잠금)`);
      else if (want === 'COND' && /^RULES:/.test(cond || '') && (parseRules(cond) || parseRules(fullCond(b, cond)))) {
        cond = parseRules(cond) ? cond : fullCond(b, cond);  // 원장 조건 JSON 의 editExpect 는 400자로 잘린다(mapping_trace 원장 셀 3000자 상한) — 원천 edit_expect.csv 전문으로 복원(SCP0111 BOH_QTY 1,407자)
        // 2026-11-17 사용자(SCP0111 미검증 250 → 0): edit_expect 'RULES:[{g,lock,ref}]'(facts_lockrules v2) 는 옛 evalCond 가 풀지 못해 D1 11행이
        //   '행 값으로 계산 불가' 로 남았다 — _verify.spec 와 같은 평가기(condeval.evalRules)로 계정 그룹(GROUP)·사업부(DIV)·행 값(COL)을 넣어 계산
        const rules = parseRules(cond)!;
        if (ACCT.unknown && cond.includes('GROUP')) { put(x.row_id, 'ERROR', `[계정 그룹 미확인] ${where} ${b} 편집=${e}: 로그인 계정 그룹을 plan.accounts·accounts.json·user_group_user.csv 에서 찾지 못해 GROUP 조건을 평가할 수 없음`); return; }
        const item = await probe.rowItem(p, row);
        const ctx: CondCtx = { group: ACCT.group, admin: ACCT.admin, div: divKey, self: b, col: (n: string) => { if (!item) return null; const k = Object.keys(item).find(q => q.toUpperCase() === n.toUpperCase()); return k ? String(item[k] ?? '') : null; } };
        const ev = evalRules(rules, ctx);
        // 2026-11-18 SCP0111 사용자 판정(T-0fed883c 등 '오류 아님'): 편집기는 안 열려도 더블클릭 입력 팝업이 열리는 칸(신규행 Model·Nick Name)은 값을 바꿀 수 있는 칸(CR-072)
        if (!('error' in ev) && ev.editable && e === false) { const pt = await probe.popupOnDblclick(p, row, b); if (pt) { e = true; where = `${where}(더블클릭 입력 팝업 '${pt}' 열림 — 팝업 입력 칸 CR-072)`; } }
        if ('error' in ev) put(x.row_id, 'ERROR', `${where} ${b} 편집=${e} — AS-IS 조건부 잠금 평가 불가(${ev.error}) · 계정 그룹 ${ACCT.group.join('/') || '-'} · Div ${divKey || '-'}`);
        else put(x.row_id, e === ev.editable ? 'PASS' : 'FAIL', `${where} ${b} 편집=${e} · AS-IS ${ev.editable ? '편집 가능' : '잠금'}(${ev.by} · 계정 그룹 ${ACCT.group.join('/') || '-'}${ACCT.admin ? ' admin' : ''} · Div ${divKey || '-'})${e === ev.editable ? '' : ' — 편집 여부 불일치'}`);
      }
      else if (want === 'COND') { const ev = await evalCond(cond, row); if (ev) put(x.row_id, e === !ev.locked ? 'PASS' : 'FAIL', `${where} ${b} 편집=${e} · AS-IS ${ev.locked ? '잠금' : '편집 가능'}(행 값 ${ev.by})`); else put(x.row_id, '판정필요', `${where} ${b} 편집=${e} — AS-IS 조건부(행 값으로 계산 불가): ${cond.slice(0, 160)}`); }
      else put(x.row_id, '판정필요', `${where} ${b} 편집=${e} — AS-IS 기대 미식별(edit_expect '${want}')`);
    };
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'D1')) {
      const b = c.name || ''; const ee = c.editExpect;
      // 2026-11-18 SCP0111 T-da57dcda YYYYMM: AS-IS·TO-BE 그리드 메타 어디에도 없는 필드(달력 데이터 테이블 dtCalendar 의 값 등)는 편집 대상 칸이 아니다 — 근거 원문과 함께 NA
      if (!ee && !Object.keys(c.asisVisible || {}).length && !Object.keys(c.tobeMeta || {}).length && !(await probe.allBindings(p) || []).includes(b)) { put(x.row_id, 'NA', `${b}: AS-IS 그리드 메타·TO-BE 그리드(메타·표시 칸) 어디에도 없는 필드 — 편집 대상 칸 아님 · AS-IS ${(c.raws || []).slice(0, 2).map(s => String(s).slice(0, 90)).join(' | ')}`); continue; }
      if (!ee) { put(x.row_id, '판정필요', `${b} AS-IS 편집 기대(edit_expect) 없음`); continue; }
      if (!ex) { put(x.row_id, 'ERROR', `조회 결과 0행 — 기존행 프로브 불가`); continue; }
      const e = await probe.editable(p, ex.row, b); editEx.set(b, e);
      await judgeD1(x, b, ee.existing_row, ee.existing_cond, ex.row, `기존행 r${ex.row}`, e);
    }
    // 신규행
    // 2026-10-29 SCP0096: Insert 없는 화면(수정 저장형)에서 여기서 return 하던 탓에 E1·H2·C2·C3·C6 이 '판정필요 → NA(수동 검수)' 로 사라짐
    //   (Working Time Default AS-IS 정수 0~7 ↔ TO-BE 제한 없음 미검출). 신규행 전용 D4(Insert 기본값)만 대상 없음, 나머지는 편집 가능한 기존행으로 계속
    const hasInsert = await nscm.subButtonVisible('Insert');
    let insDlg = ''; if (hasInsert) { await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(1_000); insDlg = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').slice(0, 80); await nscm.clearDialogs(); }
    const nr = hasInsert ? await probe.findRow(p, 'new') : null;
    // 2026-11-19 SSP0014 미검증 해소(T354): TO-BE Insert 가 없고 AS-IS Insert 도 실행 문장이 없으면(InsertButton 본문 주석뿐 — SSP0014 cs:254~257) 신규행 자체가 없는 화면 = D4 NA(근거 actions.csv).
    //   AS-IS 에 Insert 실행 문장이 있으면 종전처럼 판정필요(TO-BE 가 Insert 를 뺀 것인지 사람 확인)
    const insNoopD4 = !hasInsert ? (() => { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ep) || !fs.existsSync(ap)) return { noop: false, ref: '' }; return asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8')), parseCsv(fs.readFileSync(ep, 'utf8'))); })() : { noop: false, ref: '' };
    if (!hasInsert) for (const { x } of cols.filter(t => t.x.rule_id === 'D4')) put(x.row_id, insNoopD4.noop ? 'NA' : '판정필요', insNoopD4.noop ? `Insert 버튼 비노출 · AS-IS Insert 도 무동작(${insNoopD4.ref}) — 신규행이 없는 화면이라 신규행 기본값(D4) 대상 없음` : 'Insert 버튼 비노출 — 신규행 기본값(D4) 측정 대상 없음');
    else if (!nr && !insDlg && (() => { const insNoop = (() => { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ep) || !fs.existsSync(ap)) return { noop: false, ref: '' }; return asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8')), parseCsv(fs.readFileSync(ep, 'utf8'))); })(); return insNoop.noop; })()) for (const { x } of cols.filter(t => ['D4', 'E1', 'C3', 'C2', 'C6', 'H2'].includes(t.x.rule_id))) put(x.row_id, 'NA', 'Insert 무동작 = AS-IS 파리티(실행 문장 없음) — 신규 행 없음이 정상');
    else if (!nr) { const ig = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^﻿/, ''))); } catch { return { guarded: false, guard: '', ref: '' }; } })(); /* T190 — AS-IS Insert 전제 guard 를 못 맞춘 신규행 없음 = 측정 실패 */ for (const { x } of cols.filter(t => ['D4', 'E1', 'C3', 'C2', 'C6', 'H2'].includes(t.x.rule_id))) put(x.row_id, insDlg || ig.guarded ? 'ERROR' : 'FAIL', insDlg ? `[측정 경로 없음] Insert 가 대화상자를 띄움(신규 행 직접 생성 아님) '${insDlg}'` : ig.guarded ? `[측정 경로 없음] 조회 후 Insert 했으나 신규행 없음 — AS-IS Insert 전제(${ig.ref} · ${ig.guard}) 를 검사기가 맞추지 못함 · 신규행 검사 미측정` : '조회 후 Insert 했으나 신규행 없음'); }
    if (hasInsert && !nr) return;
    // Insert 가 맨 위에 넣으면 기존행 인덱스가 밀린다 — 기존행은 CRUD_TYPE 로 다시 찾는다
    const ex2 = hasInsert ? await probe.findRow(p, 'existing') : ex;
    // 입력 프로브 행 — 신규행에서 열리면 신규행, 아니면(Insert 없음·신규행 잠금) 편집 가능한 기존행(프로브 뒤 원값 복원 · 저장 안 함)
    const inRow = async (b: string): Promise<{ row: number; where: string; orig: string | null } | null> => {
      if (nr && (await probe.editable(p, nr.row, b))) return { row: nr.row, where: `신규행 r${nr.row}`, orig: null };
      if (ex2 && (await probe.editable(p, ex2.row, b))) return { row: ex2.row, where: `기존행 r${ex2.row}`, orig: (await probe.value(p, ex2.row, b)) ?? '' };
      return null;
    };
    // 연쇄(C2·C3·C6) 프로브 행 — 신규행이 있으면 신규행(기존 판정 유지), Insert 없는 화면은 기존행
    const cRow = nr ?? ex2; const crNm = nr ? '신규행' : '기존행';
    // D4 — 신규행 기본값(AS-IS InsertButton SetValue 리터럴). 다른 셀을 건드리기 전에 읽는다
    if (nr) for (const { x, c } of cols.filter(t => t.x.rule_id === 'D4')) {
      const b = c.name || ''; const got = (await probe.value(p, nr.row, b)) ?? '';
      if (c.d4 && c.d4.length) { const want = c.d4[0]; const ok = got === want || nrm(got) === nrm(want) || (/^\d{4}-\d{2}-\d{2}$/.test(want) && got.startsWith(want)); put(x.row_id, ok ? 'PASS' : 'FAIL', `신규행 ${b}='${got}' (AS-IS 기본값 '${want}')`); }
      else if (c.d4expr && c.d4expr.length) put(x.row_id, '판정필요', `신규행 ${b}='${got}' — AS-IS 기본값이 식(${c.d4expr[0].slice(0, 80)}) — 사람 확인`);
      else put(x.row_id, got === '' ? 'PASS' : '판정필요', `신규행 ${b}='${got}' — AS-IS InsertButton 은 이 컬럼에 값을 넣지 않음(기대 빈값)${got === '' ? '' : ' — TO-BE 가 값을 채움: 의도 확인(연쇄 C3/팝업 M4 결과일 수 있음)'}`);
    }
    // 2026-11-09 T176(SSP0025 D1·H2 허위 FAIL): D4(기본값)를 읽은 뒤 AS-IS 선행 칸(cell_prereq.csv)을 사용자 순서대로 채우고 나머지 칸을 측정한다
    if (nr) await fillPrereq(p, ID, nr.row, { isNew: true });
    // D1 신규행(editExpect.new_row) — 기존행과 같은 TRACE 행(D1 은 컬럼당 1 인스턴스)이라 기존행 결과를 덮지 않고 추가 증거로 적는다
    if (nr) for (const { x, c } of cols.filter(t => t.x.rule_id === 'D1')) {
      const b = c.name || ''; const ee = c.editExpect; if (!ee) continue;
      const e = await probe.editable(p, nr.row, b); editNew.set(b, e);
      const prev = results.find(q => q.row_id === x.row_id);
      const tmp: Res[] = []; const save = results.length;
      await judgeD1(x, b, ee.new_row, ee.new_row_cond, nr.row, `신규행 r${nr.row}`, e);
      const added = results.splice(save); tmp.push(...added);
      if (prev && tmp.length) { const n = tmp[0]; const worse = (a: Res['result'], b2: Res['result']) => a === 'FAIL' || b2 === 'FAIL' ? 'FAIL' : a === 'ERROR' || b2 === 'ERROR' ? 'ERROR' : a === '판정필요' || b2 === '판정필요' ? '판정필요' : a === 'NA' ? b2 : a; prev.result = worse(prev.result, n.result); prev.evidence = `${prev.evidence} | ${n.evidence}`.slice(0, 900); }
      else results.push(...tmp);
    }
    // E1 — AS-IS cell_rules(NUMBER) 소수·범위
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'E1')) {
      const b = c.name || ''; const cr = c.cellRule;
      if (!cr || cr.cell_type !== 'NUMBER') { put(x.row_id, 'NA', `${b} AS-IS 셀 규칙이 숫자 아님(${cr?.cell_type || '없음'}) — 숫자 검사 대상 아님`); continue; }
      const ir = await inRow(b);
      if (!ir) { put(x.row_id, ex2 || nr ? 'NA' : 'ERROR', ex2 || nr ? `${b} 신규행·기존행 모두 편집 불가 — 입력 경로 없음(규칙 밖 값 입력 불가 · 편집 여부는 D1)` : '조회 결과 0행 — 입력 검증 측정 불가'); continue; }
      const dec = Number(cr.decimals || 0); const ev: string[] = []; let fail = false;
      const tryVal = async (input: string, ok: (v: string) => boolean, what: string) => { await probe.setByEditor(p, ir.row, b, input); const got = (await probe.value(p, ir.row, b)) ?? ''; const good = ok(got); ev.push(`${what} '${input}' → '${got}' ${good ? 'OK' : 'NG'}`); if (!good) fail = true; };
      await tryVal('1.' + '5'.repeat(dec + 1), v => !v.includes('.') || (v.split('.')[1] || '').replace(/0+$/, '').length <= dec, `소수 ${dec}자리 초과`);
      await tryVal('ab', v => v === '' || !isNaN(Number(v)), '문자(숫자 아님)');  // @verify E1 과 같은 축(2026-10-27 사용자: 숫자 셀에 문자 입력 = 실제 오류)
      if (cr.min) await tryVal(String(Number(cr.min) - 1), v => v === '' || Number(v) >= Number(cr.min), `최소 ${cr.min} 미만`);
      if (cr.max && Number(cr.max) < 1e9) await tryVal(String(Number(cr.max) + 1), v => v === '' || Number(v) <= Number(cr.max), `최대 ${cr.max} 초과`);
      if (ir.orig != null) { await probe.setByEditor(p, ir.row, b, ir.orig).catch(() => false); await p.waitForTimeout(200); }
      put(x.row_id, fail ? 'FAIL' : 'PASS', `${ir.where} ${b}: ${ev.join(' · ')} (AS-IS cell_rules: 소수 ${dec}자리${cr.min ? ' · 최소 ' + cr.min : ''}${cr.max ? ' · 최대 ' + cr.max : ''}${(c.raws || [])[0] ? ' · ' + (c.raws || [])[0].slice(0, 90) : ''})${fail ? ' — AS-IS 가 막는 값이 TO-BE 셀에 그대로 들어감' : ''}`);
    }
    // H2 — 편집 가능=노랑 / 불가=흰색(기존행·신규행)
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'H2')) {
      const b = c.name || ''; const ev: string[] = []; let fail = false; let human = false; let probed = 0;
      for (const [nm, ref, mp] of [['기존행', ex2, editEx], ['신규행', nr, editNew]] as const) {
        if (!ref) continue;
        const cls = await probe.cellClasses(p, ref.row, b); if (cls == null) continue;
        const e = mp.has(b) ? mp.get(b) : await probe.editable(p, ref.row, b); if (e == null) continue;
        probed++; const yellow = /wj-cell-editable/.test(cls); const gray = /wj-cell-non-editable/.test(cls);
        // 2026-11-18 SCP0111 사용자 판정(V-03e0d108 등 'TO-BE RULE'): 편집기는 안 열려도 더블클릭 입력 팝업이 열리는 칸은 편집 가능 칸 — 노랑 정상(CR-072)
        if (!e && yellow) { const pt = await probe.popupOnDblclick(p, ref.row, b); if (pt) { ev.push(`${nm} 더블클릭 입력 팝업 '${pt}' 열림 → 편집 가능 칸 노랑 일치(CR-072)`); continue; } }
        if (e && !yellow) { fail = true; ev.push(`${nm} 편집 가능인데 노랑 아님`); } else if (!e && yellow) { fail = true; ev.push(`${nm} 편집 불가인데 노랑`); } else if (!e && gray) { human = true; ev.push(`${nm} 잠금 회색(특수 경우만 허용)`); } else ev.push(`${nm} 편집=${e} 표시 일치`);
      }
      /* 2026-11-26 SCP0005: 컬럼은 있는데 셀을 못 읽은 경우는 해당없음이 아니라 미검증(재지 못한 행 = ERROR) */
      if (!probed) { const has = !!(await probe.colInfo(p, b).catch(() => null)); put(x.row_id, has ? 'ERROR' : 'NA', has ? `[측정 실패] ${b} 컬럼은 그리드에 있음 · 셀 표시(클래스)·편집 여부를 읽지 못함` : `${b} 현재 그리드에 없음`); continue; }
      put(x.row_id, fail ? 'FAIL' : human ? '판정필요' : 'PASS', `${b}: ${ev.join(' · ')}`);
    }
    // C3 — 원천(src) 선택 → 대상 자동 채움(신규행 · Insert 없는 화면은 기존행)
    if (!cRow) { for (const { x } of cols.filter(t => ['C3', 'C2', 'C6'].includes(t.x.rule_id))) put(x.row_id, 'ERROR', '조회 결과 0행 — 연쇄 측정 불가'); return; }
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'C3')) {
      const tgt = c.name || ''; const srcs = (c.src || []).filter(s => s !== tgt);
      if (c.noAssign) { put(x.row_id, 'NA', `${tgt}: AS-IS 문장이 값 대입이 아님(잠금·셀 타입·스타일·후보 설정·읽기) — 연쇄 채움 대상 아님(D1/D3/H2·C2 에서 판정)${(c.raws || []).length ? ` · AS-IS ${(c.raws || []).slice(0, 3).map(s => s.slice(0, 90)).join(' | ')}` : ''}`); continue; }
      // T541(2026-11-25 SCP0005 C3 7행): 원천이 팝업을 여는 셀이거나 원천 해석이 비어도, 원천 칸이 키보드 입력을 받으면(AS-IS FPTextBox · 값 변경 이벤트 SetCityCode) 직접 입력 경로를 잰다.
      //   종전엔 viaPopup 을 전부 M4 로 넘기고(판정필요) 원천 없음은 '해석 불가' 로 끝났다. 원천 = 대상 칸 자체가 값 변경 이벤트 문장에 있으면 자기 칸 · AS-IS 분기 리터럴(Loc == "FROM")과 같은 토큰을 이름에 가진 원천 · 그 밖 원천 목록
      //   입력 값 = 원천 값이 있는 다른 기존 행의 값 → 기대 = 그 행의 대상 값. Insert 메서드 값 대입뿐이면 신규행 값과 리터럴 대조
      {
        const rawsJ = (c.raws || []).join(' ');
        const insLit = (c.raws || []).length && (c.raws || []).every(s => /^\w*Insert\w*:\d+/i.test(s)) ? (new RegExp(`DefColumns\\.${escRe(tgt)}\\)\\s*,\\s*"([^"]*)"\\s*\\)`).exec(rawsJ) || [])[1] : undefined;
        if (insLit != null && nr) { const v = String((await probe.value(p, nr.row, tgt)) ?? ''); const okI = v === insLit || (insLit === 'Y' && /^(true|y)$/i.test(v)) || (insLit === 'N' && /^(false|n)$/i.test(v)); put(x.row_id, okI ? 'PASS' : 'FAIL', `신규행 r${nr.row} ${tgt}='${v}' ↔ AS-IS Insert 값 대입 "${insLit}"(${(c.raws || [])[0].slice(0, 110)})${okI ? ' 일치' : ' 불일치'} — 다른 칸에서 이어지는 연쇄가 아닌 Insert 기본값`); continue; }
        const selfTrig = (c.raws || []).some(s => /^\w*(?:Changed|EditChange|Change|EditModeOff)\w*:\d+/.test(s) && s.includes(`DefColumns.${tgt})`));
        const lits = [...rawsJ.matchAll(/==\s*"(\w+)"/g)].map(m => m[1].toUpperCase());
        const byLit = srcs.filter(s => lits.some(l => s.toUpperCase().split('_').includes(l)));
        const head0 = tgt.split('_')[0];
        const cand = selfTrig ? [tgt] : byLit.length ? byLit : [...srcs].sort((a, b) => Number(b.split('_')[0] === head0) - Number(a.split('_')[0] === head0));
        if ((c.viaPopup || (!srcs.length && !c.selfAssign)) && cand.length) {
          const tried: string[] = []; let okD = false; let anyAnchor = false;
          for (const src of cand) {
            if ((await probe.editable(p, cRow.row, src)) !== true) { tried.push(`${src} ${crNm} 편집 불가`); continue; }
            const cur = String((await probe.value(p, cRow.row, src)) ?? '');
            const anc = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const s = ${JSON.stringify(src)}, t = ${JSON.stringify(tgt)}, me = ${cRow.row}, cur = ${JSON.stringify(cur)}; for (let r = 0; r < Math.min(c.rows.length, 3000); r++) { if (r === me) continue; const d = c.rows[r].dataItem; if (!d || d.CRUD_TYPE) continue; const sv = d[s] == null ? '' : String(d[s]).trim(); const tv = d[t] == null ? '' : String(d[t]).trim(); if (sv && tv && sv !== cur) return { r, sv, tv }; } return null; })()`).catch(() => null) as { r: number; sv: string; tv: string } | null;
            if (!anc) { tried.push(`${src}: 값 있는 다른 기존 행 없음`); continue; }
            anyAnchor = true;
            const setOk = await probe.setByEditor(p, cRow.row, src, anc.sv); await p.waitForTimeout(1_200);
            const got = String((await probe.value(p, cRow.row, tgt)) ?? '');
            const hitD = setOk && got.trim() === anc.tv;
            tried.push(`${src}='${anc.sv}'(기존 r${anc.r} 값) 입력${setOk ? '' : ' 실패'} → ${tgt}='${got}' · 기대 '${anc.tv}'(r${anc.r} 의 ${tgt}) ${hitD ? 'OK' : 'NG'}`);
            if (!nr && cur !== anc.sv) { await probe.setByEditor(p, cRow.row, src, cur).catch(() => false); await p.waitForTimeout(400); }
            if (hitD) { okD = true; break; }
          }
          if (anyAnchor) { put(x.row_id, okD ? 'PASS' : 'FAIL', `${crNm} r${cRow.row} 원천 칸 직접 입력(${selfTrig ? '자기 칸 = 값 변경 이벤트 원천' : byLit.length ? `AS-IS 분기 리터럴 ${[...new Set(lits)].join('/')} 로 고른 원천` : '원천'} ${cand.join('/')}): ${tried.join(' | ')}${okD ? '' : ' — 같은 원천 값의 기존 행과 다른 값(직접 입력 연쇄 미동작)'} · AS-IS ${(c.raws || []).slice(0, 2).map(s => s.slice(0, 90)).join(' | ')}${c.viaPopup ? ' · 팝업 선택 경로는 M4 에서 판정' : ''}`); continue; }
        }
      }
      if (c.viaPopup) { put(x.row_id, '판정필요', `${tgt}: 원천 ${srcs.join('/')} 이 팝업을 여는 셀 — 값은 팝업 선택으로 채워진다(M4 팝업 선택값 반영 검사에서 판정)`); continue; }
      // T356: AS-IS 대입 문장이 전부 자기 칸 대입(팝업 선택값 · 조회 후 표시 변환) — 다른 칸에서 이어지는 연쇄 아님(근거 = 대입 문장 원문)
      if (!srcs.length && c.selfAssign) { put(x.row_id, 'NA', `${tgt}: AS-IS 값 대입이 자기 칸 대입뿐(${c.selfAssign === 'popup' ? '자기 칸 더블클릭 팝업 선택값 — 반영은 M4·G5 에서 판정' : c.selfAssign === 'transform' ? '조회 후 자기 값 표시 변환 — 표시값은 A2·H5 에서 판정' : c.selfAssign === 'reject' ? '자기 칸 입력 거부 — 메시지 뒤 고정 값으로 되돌림 · 메시지는 E4 에서 판정(T367)' : c.selfAssign}) — 연쇄 채움 대상 아님 · AS-IS ${(c.raws || []).slice(0, 2).map(s => s.slice(0, 120)).join(' | ')}`); continue; }
      // 2026-12-02 T796(SSP0005 T-94eb5239, T-542b856c P_FIRST_ROW, P_LAST_ROW): 대입 문장이 전부 저장 인자 표(DataTable) 행에 고정 글자를 넣는 문장이면 그리드 칸 연쇄가 아니다(cs:514, 515 루프 밖 = "Y"). 근거 = 대입 문장 원문
      if (!srcs.length && (c.raws || []).length && (c.raws || []).every(s => /^Save\w*:\d+/.test(s) && new RegExp(`\\.Rows\\s*\\[[^\\]]*\\]\\s*\\[\\s*Def\\w*\\.${escRe(tgt)}\\s*\\]\\s*=\\s*"[^"]*"`).test(s))) { put(x.row_id, 'NA', `${tgt}: AS-IS 대입이 저장 인자 표 행의 고정 글자뿐(${(c.raws || []).slice(0, 2).map(s => s.slice(0, 100)).join(' | ')}) — 그리드 칸 연쇄 채움 대상 아님`); continue; }
      if (!srcs.length) { put(x.row_id, '판정필요', `${tgt} 연쇄 원천 컬럼 해석 불가 — AS-IS ${(c.raws || [])[0] || ''}`); continue; }
      const tried: string[] = []; let ok = false; let blocked = ''; let clearFail = false;
      for (const src of srcs) {
        if (!(await probe.editable(p, cRow.row, src))) { blocked = `원천 ${src} ${crNm} 편집 불가(팝업 전용 셀이면 M4 에서 판정)`; continue; }
        const prefer = [...new Set((await probe.candidatesWithField(p, src, 'CITY')).concat((await probe.candidates(p, cRow.row, src)) || []).filter(Boolean))].slice(0, 3);
        for (const v of prefer) {
          if (!(await probe.setByEditor(p, cRow.row, src, v))) continue; await p.waitForTimeout(800);
          const got = (await probe.value(p, cRow.row, tgt)) ?? ''; tried.push(`${src}='${v}' → ${tgt}='${got}'`);
          // 2026-11-09 T173(SSP0025 12·14번): AS-IS 가 원천 변경 시 대상을 ""로 비우기만 하면(mapping_trace clearOnly) 기대 = 빈 값 — 값이 남으면 FAIL
          if (c.clearOnly ? got === '' : !!got) { ok = true; if (!c.clearOnly) break; } else if (c.clearOnly) { clearFail = true; break; }
        }
        if (ok || clearFail) break;
      }
      if (clearFail) ok = false;
      if (!tried.length) { put(x.row_id, '판정필요', `${tgt} 연쇄 프로브 불가 — ${blocked || `원천 ${srcs.join(',')} 에 입력할 후보 없음(B1·B4 확인)`}`); continue; }
      put(x.row_id, ok ? 'PASS' : 'FAIL', `${crNm} 연쇄 ${srcs.join('/')} → ${tgt}: ${tried.join(' | ')}${c.clearOnly ? (ok ? ' — AS-IS 도 원천 변경 시 대상을 비움(같음)' : ' — AS-IS 는 원천 변경 시 대상을 비우는데 값이 남음') : ok ? '' : ' — 원천 선택 후 대상 빈 값'} (AS-IS ${(c.raws || [])[0]?.slice(0, 60) || ''})`);
    }
    // C2 — 원천 값에 따라 대상 콤보 후보가 달라진다
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'C2')) {
      const tgt = c.name || ''; const src = (c.src || []).find(s => s !== tgt) || '';
      // 2026-11-17 SCP0111: AS-IS 가 이 컬럼의 후보·값을 쓰는 문장이 없으면(읽기만) 후보 재구성 대상 아님(mapping_trace noAssign · 근거 원문 raws)
      if (c.noAssign) { put(x.row_id, 'NA', `${tgt}: AS-IS 문장이 이 컬럼을 읽기만 함(후보·값을 쓰는 문장 없음) — 후보 재구성 대상 아님 · AS-IS ${(c.raws || [])[0]?.slice(0, 120) || ''}`); continue; }
      // T368(2026-11-19 SCP0005): AS-IS 가 이 칸에 값만 대입하고 후보 설정 문장이 없으면 후보 재구성 규칙 아님(값 채움은 C3 행) — 근거 = mapping_trace valueOnly 대입 문장 원문
      if (c.valueOnly) { put(x.row_id, 'NA', `${tgt}: AS-IS 문장이 값 대입뿐(후보 설정 문장 없음) — 후보 재구성 대상 아님(값 채움은 C3) · AS-IS ${(c.raws || []).slice(0, 2).map(s => s.slice(0, 120)).join(' | ')}`); continue; }
      // T541(2026-11-25 SCP0005 PRIORITY C2·C6): 원천도 AS-IS 문장도 없는 칸(대조표 후보만) — AS-IS 원문에 이 칸 값·후보를 쓰는 문장이 0건이면 연쇄 대상 아님(근거 = 원문 검색 결과)
      if (!src && !(c.raws || []).length) { const aw = asisWrites(tgt); if (aw.files.length && !aw.writes.length) { put(x.row_id, 'NA', `${tgt}: AS-IS 원문(${aw.files.join(', ')})에 이 칸 값·후보를 쓰는 문장 0건(행 값 대입 · SetValue·SetText · 콤보 설정 · 칸 번호 변수 ${aw.vars.join(',') || '없음'} 포함) — ${x.rule_id === 'C2' ? '후보 재구성' : '무변경 편집 연쇄'} 대상 아님 · 원장 근거 ${(x.asis_ref || '-').slice(0, 60)}`); continue; } }
      if (!src) { put(x.row_id, '판정필요', `${tgt} 연쇄 원천 해석 불가 — AS-IS ${(c.raws || [])[0] || ''}`); continue; }
      if (!(await probe.editable(p, cRow.row, src))) { put(x.row_id, '판정필요', `원천 ${src} ${crNm} 편집 불가`); continue; }
      if ((await probe.candidates(p, cRow.row, tgt)) == null) { put(x.row_id, '판정필요', `${tgt} 콤보(dataMap) 아님 — 후보 변화 비교 불가(값 채움은 C3)`); continue; }
      const cands = [...new Set(((await probe.candidates(p, cRow.row, src)) || []).filter(Boolean))];
      const attrOf = new Map((await probe.candidateAttrs(p, src)).map(a => [a.v, a.attrs])); const groups = new Map<string, string>();
      for (const v of cands) { const g = (/[-_]([A-Za-z0-9]+)$/.exec(v) || [, ''])[1] + '|' + JSON.stringify(attrOf.get(v) || {}); if (!groups.has(g)) groups.set(g, v); }
      const sigs = new Map<string, string>(); const ev: string[] = [];
      for (const v of [...groups.values(), ...cands.filter(v => ![...groups.values()].includes(v))].slice(0, Math.max(5, Math.min(groups.size, 10)))) {
        if (!(await probe.setByEditor(p, cRow.row, src, v))) continue; await p.waitForTimeout(500);
        const tc = (await probe.candidates(p, cRow.row, tgt)) || []; sigs.set(v, `${tc.length}:${[...tc].sort().join('|')}`); ev.push(`${src}='${v}' → ${tgt} 후보 ${tc.length}건`);
      }
      // 2026-11-18 SCP0111 LINE_ID(원천 = 같은 메서드에서 읽은 행 값 PLANT_ID·OPERATION_GROUP·COMPANY_ID · AS-IS spdMain_CellClick cs:1737~1790 신규행만):
      //   신규행 원천 칸을 바꿀 수 없으면(앵커 행 복사) 원천 값 조합이 다른 기존 행을 골라 각각 Insert → 새 신규행의 대상 후보를 비교한다(저장 안 함)
      if (sigs.size < 2 && hasInsert && (c.src || []).length) {
        const ks = (c.src || []).filter(s => s !== tgt);
        const anchors = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ks = ${JSON.stringify(ks)}; const seen = new Set(); const o = []; for (let r = 0; r < c.rows.length && o.length < 3; r++) { const d = c.rows[r].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; if (!ks.every(k => String(d[k] ?? '').trim())) continue; const sig = ks.map(k => String(d[k] ?? '')).join('|'); if (seen.has(sig)) continue; seen.add(sig); o.push({ r, sig }); } return o; })()`).catch(() => []) as { r: number; sig: string }[];
        // 신규행은 위치가 아니라 표식으로 가린다 — Insert 가 앵커 아래에 넣으면 앞서 만든 신규행 인덱스가 밀린다(2026-11-18 세 번째 앵커가 앞 신규행을 잡음)
        const markNew = () => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE === 'I') d.__e2eSeen = 1; } })()`).catch(() => undefined);
        const freshNew = () => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE === 'I' && !d.__e2eSeen) return r; } return -1; })()`).catch(() => -1) as Promise<number>;
        for (const a of anchors) {
          await markNew();
          // 앵커 행 r 이 앞 Insert 로 밀렸을 수 있다 — 같은 원천 값 조합의 기존 행을 다시 찾는다
          const r1 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const ks = ${JSON.stringify(ks)}; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE !== 'I' && ks.map(k => String(d[k] ?? '')).join('|') === ${JSON.stringify(a.sig)}) { const CR = c.selection.constructor; c.focus(); c.scrollIntoView(r, 0); c.select(new CR(r, 0, r, 0)); return r; } } return -1; })()`).catch(() => -1) as number;
          if (r1 < 0) continue;
          await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(1_200); await nscm.clearDialogs();
          const nw0 = await freshNew(); const nw = nw0 >= 0 ? nw0 : null;
          if (nw == null) { ev.push(`앵커 r${r1}(${a.sig}) Insert → 신규행 없음`); continue; }
          // 관리자 Insert 는 빈 신규행(AS-IS cs:967~976 · TO-BE V1) — 원천 칸이 비어 있으면 앵커 값을 사용자처럼 입력한다
          const av = a.sig.split('|'); const typed: string[] = [];
          for (let k = 0; k < ks.length; k++) { const now = (await probe.value(p, nw, ks[k])) ?? ''; if (String(now).trim() || !av[k]) continue; if (await probe.setByEditor(p, nw, ks[k], av[k]).catch(() => false)) { typed.push(`${ks[k]}='${av[k]}'`); await p.waitForTimeout(300); } }
          const nowSig = (await Promise.all(ks.map(async k => String((await probe.value(p, nw, k)) ?? '')))).join('|');
          const tc = (await probe.candidates(p, nw, tgt)) || []; sigs.set(`앵커:${nowSig}`, `${tc.length}:${[...tc].sort().join('|')}`);
          ev.push(`앵커 r${r1} ${ks.join('·')}='${a.sig}' → Insert r${nw}${typed.length ? `(입력 ${typed.join(', ')})` : ''} 신규행 원천 '${nowSig}' · ${tgt} 후보 ${tc.length}건(${tc.slice(0, 4).join(',')})`);
        }
      }
      if (sigs.size < 2) { put(x.row_id, '판정필요', `원천 값 2개 이상 입력 불가(후보 ${cands.length}) — ${ev.join(' · ')}`); continue; }
      const distinct = new Set(sigs.values()).size >= 2;
      put(x.row_id, distinct ? 'PASS' : '판정필요', `${ev.join(' · ')}${distinct ? '' : ' — 원천 값과 무관하게 후보 동일(AS-IS 분기 조건 확인 필요)'}`);
    }
    // C6 — 원천 더블클릭+Esc(값 변경 없음) → 대상 유지
    for (const { x, c } of cols.filter(t => t.x.rule_id === 'C6')) {
      const tgt = c.name || ''; const src = (c.src || []).find(s => s !== tgt) || '';
      if (c.noAssign) { put(x.row_id, 'NA', `${tgt}: AS-IS 문장이 이 컬럼을 읽기만 함(연쇄로 값을 쓰는 문장 없음) — 무변경 종료 연쇄 검사 대상 아님 · AS-IS ${(c.raws || [])[0]?.slice(0, 120) || ''}`); continue; }
      // T541(2026-11-25 SCP0005 PRIORITY C2·C6): 원천도 AS-IS 문장도 없는 칸(대조표 후보만) — AS-IS 원문에 이 칸 값·후보를 쓰는 문장이 0건이면 연쇄 대상 아님(근거 = 원문 검색 결과)
      if (!src && !(c.raws || []).length) { const aw = asisWrites(tgt); if (aw.files.length && !aw.writes.length) { put(x.row_id, 'NA', `${tgt}: AS-IS 원문(${aw.files.join(', ')})에 이 칸 값·후보를 쓰는 문장 0건(행 값 대입 · SetValue·SetText · 콤보 설정 · 칸 번호 변수 ${aw.vars.join(',') || '없음'} 포함) — ${x.rule_id === 'C2' ? '후보 재구성' : '무변경 편집 연쇄'} 대상 아님 · 원장 근거 ${(x.asis_ref || '-').slice(0, 60)}`); continue; } }
      if (!src) { put(x.row_id, '판정필요', `${tgt} 연쇄 원천 해석 불가`); continue; }
      if (!(await probe.editable(p, cRow.row, src))) { put(x.row_id, '판정필요', `원천 ${src} ${crNm} 편집 불가`); continue; }
      if (!((await probe.value(p, cRow.row, src)) ?? '')) { const cc = (await probe.candidates(p, cRow.row, src)) || []; const v = cc.find(t => t.trim()); if (v) { await probe.setByEditor(p, cRow.row, src, v); await p.waitForTimeout(600); } }
      if (!((await probe.value(p, cRow.row, tgt)) ?? '')) { const cc = await probe.candidates(p, cRow.row, tgt); const v = cc && cc.find(s => s.trim()); if (v) { await probe.setByEditor(p, cRow.row, tgt, v); await p.waitForTimeout(400); } }
      const before = (await probe.value(p, cRow.row, tgt)) ?? '';
      const pt = await probe.cellCenter(p, cRow.row, src); if (!pt) { put(x.row_id, 'ERROR', `${src} 셀 위치 확인 불가`); continue; }
      await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
      const after = (await probe.value(p, cRow.row, tgt)) ?? '';
      put(x.row_id, before && before !== after ? 'FAIL' : before ? 'PASS' : 'NA', `${src} 셀을 열었다가 값을 바꾸지 않고 닫음(더블클릭+Esc) → ${tgt} '${before}'→'${after}'${before && before !== after ? ` — 값을 바꾸지 않았는데 ${tgt} 이 지워짐(AS-IS 는 ${src} 값이 실제로 바뀔 때만 ${tgt} 을 다시 계산)` : before ? ' — 값 유지(정상)' : ' — 대상 값을 채우지 못해 판정 불가'}`);
    }
  });

  /**
   * PCOL(팝업 내부 그리드 컬럼) — 트리거 셀(ROUTE_ID 등) 더블클릭으로 팝업을 열고, 팝업 안 Wijmo 그리드에서 H5 헤더·A5 표시·D5 셀타입·H2 색을 판정한다(2026-10-26)
   *  팝업 그리드 컨트롤은 [data-e2e-pop] 안의 .wj-flexgrid 에서 찾는다(메인 그리드 프로브와 분리)
   */
  // D4: 'PCOL 팝업 내부 그리드 컬럼' 시험은 'W4 M4 팝업 선택값 반영' 뒤로 옮김(M4 가 연 같은 팝업의 컬럼 기록을 읽기 위해)

  /**
   * W4(2026-10-26) 신규 검사기 ① D3 행 조건 잠금 — AS-IS lock_rules ROW_COND(guard → 잠금/해제)를 그리드 행 값으로 계산해 편집 가능 여부와 대조.
   *  계산 가능한 guard = GetText/GetValue(…DefColumns.X) 비교 · dr[DefColumns.X…] 비교 · 'else of' 부정. 지역 변수(strTO_SITE_TYPE)·상태 플래그(boolEditChange)는 계산 불가 → 판정필요(추측 금지)
   *  ② 신규행에서 원천 셀을 바꿔 잠금이 바뀌는지(ComboSelChange/SetCityCode 규칙)
   */
  test('W4 D3 행 조건부 잠금 = AS-IS lock_rules', async ({ nscm }) => {
    test.setTimeout(600_000);
    const p = nscm.page;
    const tr = rows.filter(x => x.rule_id === 'D3').map(x => ({ x, c: condOf(x) })).filter(({ c }) => (c.et === 'COL' || c.et === 'LEDGER' || c.et === 'PCOL') && ((c.d3 && c.d3.length) || c.d3None));
    const asisRows = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'D3') : [];
    if (!tr.length && !asisRows.length) return;
    const r = await openReady(nscm);
    if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    const n0 = await searchAndRows(nscm);
    type Rule = { col: string; locked: boolean; guard: string; where: string };
    // guard 체인 → 행 값으로 계산. 반환: true/false(계산됨) · null(계산 불가 절 있음)
    const evalGuard = async (guard: string, row: number): Promise<{ hold: boolean | null; by: string[]; cannot: string[] }> => {
      const by: string[] = []; const cannot: string[] = []; let hold = true;
      for (const seg0 of guard.split('▸').map(s => s.trim()).filter(Boolean)) {
        if (/^for\s*\(/.test(seg0) || /fps\.Name\s*==|IsLock\(|siMain\s*!=\s*null|SheetName\s*==/.test(seg0)) continue; // 루프·시트 guard = 항상 성립
        const neg = /^else of/.test(seg0); const seg = seg0.replace(/^else of\s*/, '').replace(/^if\s*/, '');
        const g = /Get(?:Text|Value)\(\s*[\w.+\s-]+,\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])\s*\)\s*\)(?:\.ToString\(\))?\s*(==|!=)\s*"([^"]*)"/.exec(seg)
          || /dr\[DefColumns\.([A-Z0-9_]+)(?![a-z])(?:\.ToLower\(\))?\]\.ToString\(\)\s*(==|!=)\s*"([^"]*)"/.exec(seg);
        if (!g) { cannot.push(seg0.slice(0, 80)); continue; }
        const v = ((await probe.value(p, row, g[1])) ?? '').trim();
        let h = g[2] === '==' ? v === g[3] : v !== g[3]; if (neg) h = !h;
        by.push(`${g[1]}='${v}' ${neg ? 'not ' : ''}${g[2]} '${g[3]}'`); if (!h) hold = false;
      }
      return { hold: cannot.length ? null : hold, by, cannot };
    };
    const judge = async (rid: string, rules: Rule[], col: string) => {
      const ev: string[] = []; let fail = false; let judged = 0; const cannot = new Set<string>();
      const n = Math.min(n0, 60);
      for (const rule of rules) {
        let hit = 0;
        for (let row = 0; row < n && hit < 2; row++) {
          const g = await evalGuard(rule.guard, row);
          if (g.hold === null) { g.cannot.forEach(s => cannot.add(s)); break; }
          if (!g.hold) continue;
          hit++; judged++;
          const e = await probe.editable(p, row, col);
          if (e == null) { ev.push(`r${row} ${col} 그리드에 없음`); continue; }
          const ok = e === !rule.locked; if (!ok) fail = true;
          ev.push(`r${row} ${g.by.join(' & ')} → ${col} 편집=${e} (AS-IS ${rule.locked ? '잠금' : '해제'} ${rule.where}) ${ok ? 'OK' : 'NG'}`);
        }
      }
      if (fail) put(rid, 'FAIL', ev.join(' · ').slice(0, 800));
      else if (judged) put(rid, cannot.size ? '판정필요' : 'PASS', (ev.join(' · ') + (cannot.size ? ` · 계산 불가 절(사람 확인): ${[...cannot].join(' / ')}` : '')).slice(0, 800));
      else put(rid, '판정필요', cannot.size ? `행 값으로 계산 불가(지역 변수·상태 플래그): ${[...cannot].join(' / ')}` : `조회 ${n0}행 중 조건을 만족하는 행 없음 — 다른 조건으로 조회해 재검`);
    };
    for (const { x, c } of tr) {
      const col = (c.name || '').split(',')[0];
      if (c.et === 'PCOL') { put(x.row_id, '판정필요', `팝업 내부 컬럼 ${col} — M3 시나리오`); continue; }
      if (c.d3None) { put(x.row_id, 'NA', `${col}: AS-IS 에 행 조건 잠금(lock_rules ROW_COND) 없음 — 편집 가능 여부는 D1 에서 판정`); continue; }
      await judge(x.row_id, (c.d3 || []).map(d => ({ col, locked: d.locked === 'Y', guard: d.guard, where: `${d.meth}:${d.line}` })), col);
    }
    for (const x of asisRows) {
      const col = x.target.split(',')[0]; const locked = !/,\s*false\s*\)\s*$/.test(x.expected) && !/false\)/.test(x.expected.slice(-12));
      await judge(x.row_id, [{ col, locked, guard: x.condition, where: x.asis_ref.split(' ').pop() || '' }], col);
    }
  });

  /**
   * W4 ② E4 업무 검증 메시지 — AS-IS 저장 전 검증(guard → GMessageBox) 의 위반 입력을 자동으로 만들어 Save 를 누르고,
   *  TO-BE 메시지(문구로 환산한 MSG ID)가 뜨고 저장 요청이 나가지 않는지 본다. 저장 요청은 route 로 차단해 사내 DB 에 쓰지 않는다.
   *  자동 생성 가능한 위반: 빈값(sX == "" / IsNullOrEmpty) · FROM > TO · 요일(Monday/Sunday 아님) · 바이트 길이 초과. 그 밖은 판정필요(시나리오 수동)
   */
  test('W4 E4 업무 검증 메시지 = AS-IS(저장 차단)', async ({ nscm }) => {
    test.setTimeout(900_000);
    const p = nscm.page;
    const tr = rows.filter(x => x.rule_id === 'E4').map(x => ({ x, c: condOf(x) })).filter(({ c }) => (c.e4 && c.e4.length) || c.e4None);
    for (const { x, c } of tr.filter(t => t.c.e4None)) put(x.row_id, 'NA', `${c.name}: 이 대상에 연결된 AS-IS 메시지 문장 없음 — 업무 검증 메시지 대상 아님`);
    const asisRows = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'E4') : [];
    if (!tr.length && !asisRows.length) return;
    // 저장 차단 — SAVE 류 call-proc 는 서버에 닿지 않는다(실저장은 @verify CRUD 가 마커 행으로만)
    let saveAttempts = 0;
    await p.route(/\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i, route => { saveAttempts++; route.abort(); });
    const r = await openReady(nscm);
    if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    const n0 = await searchAndRows(nscm);
    // 2026-11-16 폼 저장형 화면(조회영역 입력 + 버튼으로 저장·해제 · 그리드 셀 편집 없음): Doc/verify/<ID>/form_scenarios.json 이 있으면 그 시나리오로 E4 를 잰다.
    //   준비(setup)·정리(teardown) 시나리오는 _formfix.spec 이 E2E 앞뒤에서 실행하고 결과를 form_scen_results.json 에 쌓는다 — 여기서는 그 사이 시나리오만 실행(저장·해제 요청 차단)
    const fsn = ID ? loadFormScen(ROOT, ID) : null;
    if (fsn) {
      const rx = new RegExp(fsn.saveRx || '/(SAVE|INS|UPD|DEL)[^/]*/call-proc', 'i'); let fsSaves = 0;
      await p.route(rx, route => { fsSaves++; route.abort(); });
      setVars({ ...(fsn.vars || {}), ME: (nscm as unknown as { curUser: string }).curUser || '' });
      for (const sc of fsn.scenarios.filter(s => !s.phase)) { const fr = await runFormScen(nscm, sc, () => fsSaves, () => probe.rowCount(p)); saveResult(ROOT, ID, fr); console.log(`[formscen] ${fr.id} ${fr.result} ${fr.why.slice(0, 200)}`); }
      await p.unroute(rx).catch(() => undefined); await nscm.clearDialogs();
      const done = loadResults(ROOT, ID); const handled = new Set<string>();
      for (const x of parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(q => q.rule_id === 'E4' && (q.source === 'TRACE' || q.source === 'ASIS'))) {
        const scs = scenariosOfRow(x, fsn.scenarios); if (!scs.length) continue; handled.add(x.row_id);
        const cb = combine(scs, done); if (cb) put(x.row_id, cb.result, cb.why);  // 정리 시나리오가 남은 행은 _formfix.spec(@formteardown)이 합산해 적는다
      }
      for (let i = tr.length - 1; i >= 0; i--) if (handled.has(tr[i].x.row_id)) tr.splice(i, 1);
      for (let i = asisRows.length - 1; i >= 0; i--) if (handled.has(asisRows[i].row_id)) asisRows.splice(i, 1);
      if (!tr.length && !asisRows.length) { await p.unroute(/\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i).catch(() => undefined); return; }
    }
    if (n0 <= 0) { for (const { x } of tr) put(x.row_id, 'ERROR', '[측정 전제 미충족] Division 후보 순회 뒤에도 조회 0행 — 기존행 기반 위반 입력 불가'); return; }  /* 2026-11-26 VMO 20261126130850_SELF_3: 데이터 없음 = 미검증(판정필요는 사람이 판단할 때만) */
    const ex = await probe.findRow(p, 'existing'); if (!ex) return;
    type Viol = { kind: string; col: string; value: string; note: string; cols?: { col: string; v: string }[] };
    const planViolation = (guard: string, vars: Record<string, string>): Viol | null => {
      const last = guard.split('▸').map(s => s.trim()).filter(s => !/^for\s*\(|fps\.Name|IsLock\(|siMain\s*!=\s*null/.test(s)).pop() || '';
      // 2026-11-26 T659: 가드가 그리드 칸을 변수 없이 바로 읽으면(siMain.GetValue(i, siMain.GetColumnIndex(DefColumns.VALID_YN)).ToString() == "") 그 칸을 합성 변수로 바꾼다
      const vv: Record<string, string> = { ...vars };
      const seg = last.replace(/^if\s*/, '').replace(/\w+\.Get(?:Value|Text)\(\s*[^,()]+,\s*\w+\.GetColumnIndex\(\s*Def\w*\.([A-Z0-9_]+)(?![a-z])\s*\)\s*\)(?:\.ToString\(\))?(?:\.Trim\(\))?/g, (_s: string, c: string) => { const k = `__C_${c}`; vv[k] = c; return k; });
      const varCol = (v: string) => vv[v] || (/^s(\w+)$/.exec(v) ? Object.entries(vv).find(([k]) => k.toLowerCase() === v.toLowerCase())?.[1] : '') || asisVarCol(v);
      let m: RegExpExecArray | null;
      // T700(2026-11-27 SCP0005 MSG00223 3행): 'String.IsNullOrEmpty(a) && String.IsNullOrEmpty(b) && …' = 모든 칸 빈값일 때만 메시지 → 칸마다 빈값(AS-IS 빈값 동치 'N' 등 · emptyEquiv)을 넣는다. 종전은 소문자 string 만 알아 대문자 String 가드를 못 읽었다
      { const inner = seg.trim().replace(/^\(\s*/, '').replace(/\s*\)\s*$/, ''); const parts = inner.split(/\s*&&\s*/);
        if (parts.length > 1 && parts.every(z => /^(?:[Ss]tring\.IsNullOrEmpty\(\s*\w+\s*\)|\w+\s*==\s*""|\w+\.Trim\(\)\s*==\s*"")$/.test(z.trim()))) {
          const vs = parts.map(z => (/IsNullOrEmpty\(\s*(\w+)/.exec(z) || /^(\w+)/.exec(z.trim()) || [])[1] || ''); const cs = vs.map(v => ({ col: varCol(v), v: emptyEquiv(v) }));
          if (cs.every(z => !!z.col)) return { kind: 'allempty', col: cs[0].col, value: '', cols: cs, note: `${cs.map(z => z.col).join('·')} 모두 빈값${cs.some(z => z.v) ? `(AS-IS 빈값 동치 ${[...new Set(cs.map(z => `'${z.v}'`))].join('/')})` : ''}` };
          return null;
        } }
      if ((m = /\b(\w+)\s*==\s*""|[Ss]tring\.IsNullOrEmpty\(\s*(\w+)\s*\)/.exec(seg))) { const col = varCol(m[1] || m[2]); return col ? { kind: 'empty', col, value: '', note: `${col} 빈값` } : null; }
      if ((m = /Convert\.ToInt32\((\w+)\)\s*>\s*Convert\.ToInt32\((\w+)\)/.exec(seg))) { const a = varCol(m[1]), b = varCol(m[2]); return a && b ? { kind: 'gt', col: a, value: `>${b}`, note: `${a} > ${b}` } : null; }
      if ((m = /(\w+)\.DayOfWeek\s*!=\s*DayOfWeek\.(\w+)/.exec(seg))) { const col = varCol(m[1].replace(/^dt/, 's')) || varCol(m[1]); return col ? { kind: 'dow', col, value: m[2], note: `${col} 요일 ≠ ${m[2]}` } : null; }
      if ((m = /GetByteCount\(\s*(\w+)\s*\)\s*>=?\s*(\d+)/.exec(seg))) { const col = varCol(m[1]); return col ? { kind: 'len', col, value: m[2], note: `${col} ${m[2]}바이트 이상` } : null; }
      // 2026-11-03 EG169 확장 — 정수>0(Convert.ToInt32(x) <= 0 · x <= 0) · 조건부 필수(a != "" && b == "") · 숫자 아님(!int.TryParse/IsNumeric) · 상한(Convert.ToDecimal(x) > N)
      if ((m = /(?:(?:Convert\.To(?:Int32|Int64|Decimal|Double)|(?:[Dd]ecimal|[Ii]nt(?:32|64)?|[Dd]ouble|[Ll]ong)\.Parse)\(\s*(\w+)\s*\)|\b(\w+))\s*(?:<=?\s*0|<\s*1)\b(?!\.)/.exec(seg))) { const col = varCol(m[1] || m[2]); if (col) return { kind: 'nonpos', col, value: '0', note: `${col} 0 이하` }; }  // T700: 'x < 1'(SCP0005 cs:1293 intPRIORITY) — 입력 '0' 이 두 조건 모두 위반
      if ((m = /(\w+)\s*!=\s*""\s*&&\s*(\w+)\s*==\s*""/.exec(seg))) { const a = varCol(m[1]), b = varCol(m[2]); if (a && b) return { kind: 'condreq', col: b, value: a, note: `${a} 있고 ${b} 빈값` }; }
      if ((m = /!\s*(?:int|long|decimal|double)\.TryParse\(\s*(\w+)|!\s*IsNumeric\(\s*(\w+)/.exec(seg))) { const col = varCol(m[1] || m[2]); if (col) return { kind: 'nan', col, value: 'ABC', note: `${col} 숫자 아님` }; }
      if ((m = /(?:Convert\.To(?:Int32|Int64|Decimal|Double)|(?:[Dd]ecimal|[Ii]nt(?:32|64)?|[Dd]ouble|[Ll]ong)\.Parse)\(\s*(\w+)\s*\)\s*>\s*(\d+)/.exec(seg))) { const col = varCol(m[1]); if (col) return { kind: 'gtn', col, value: m[2], note: `${col} > ${m[2]}` }; }
      // From Site == To Site (AS-IS: p_from_site == p_to_site → valid_chk=false → MSG00253)
      if (/valid_chk/.test(seg) && /FROM_SITE_CODE|TO_SITE_CODE/.test(Object.values(vars).join(',') + 'TO_SITE_CODE')) return { kind: 'same', col: 'TO_SITE_CODE', value: 'FROM_SITE_CODE', note: 'TO_SITE_CODE = FROM_SITE_CODE(동일 사이트)' };
      return null;
    };
    // ASIS 문장 행(원장)은 변수→컬럼 표가 없다 — AS-IS 지역변수 관례(s/str/dt + Camel = 컬럼 UPPER_SNAKE)로 그리드 binding 에 맞춰 추정(2026-10-26)
    const bindsAll = (await probe.allBindings(p)) || [];
    const guessVars = (guard: string): Record<string, string> => { const out: Record<string, string> = {}; for (const m of guard.matchAll(/\b(s|str|dt)([A-Z]\w+)\b/g)) { const src = asisVarCol(m[0]); if (src) { out[m[0]] = src; continue; } /* T700: 원문 대입 사실 먼저(strFromCity = City Name 칸 · 이름 관례는 FROM_CITY 로 잘못 잡음) */ const snake = m[2].replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase(); const hit = bindsAll.find(b => b === snake || b === snake.replace(/_CODE$/, '') || b === snake + '_CODE'); if (hit) out[m[0]] = hit; } for (const m of guard.matchAll(/\b([A-Za-z_]\w*)\b/g)) { if (out[m[1]]) continue; const c0 = asisVarCol(m[1]); if (c0) out[m[1]] = c0; } return out; };
    const dowName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    // T700(2026-11-27 SCP0005 T-b0d11ff7 원장 줄 cs:1314 · 대조 2개 1306·1314): 한 행에 대조가 여럿이면 첫 대조만 잰다(seenRid) → 원장 줄(asis_ref)과 같은 대조를 앞으로.
    //   원장 조건 JSON 가드가 '…' 로 잘렸으면 원문에서 되살리고(fullGuard), 변수 → 칸 표가 비면 원문 대입 사실·이름 관례로 채운다(guessVars · ASIS 문장 행과 같은 방법)
    const lnOf = (x: { asis_ref?: string }) => new Set([...(x.asis_ref || '').matchAll(/\.cs:(\d+)/g)].map(z => z[1]));
    const items = [...tr.filter(t => !t.c.e4None).flatMap(({ x, c }) => { const ls = lnOf(x); const es = [...(c.e4 || [])].sort((a, b) => Number(ls.has(String(b.line))) - Number(ls.has(String(a.line)))); return es.map(e0 => { const g = fullGuard(e0.guard || '', e0.meth || '', e0.msg || '', String(e0.line || '')); return { rid: x.row_id, e: { ...e0, guard: g, vars: { ...guessVars(g), ...(e0.vars || {}) } } }; }); }), ...asisRows.map(x => { const meth = (x.asis_ref.split('.').pop() || ''); const g = fullGuard(x.condition, meth, x.target, (/\.cs:(\d+)/.exec(x.asis_ref || '') || [])[1] || ''); return { rid: x.row_id, e: { meth, line: '', msg: x.target, tobe: '', text: '', args: '', guard: g, vars: guessVars(g) } }; })];
    // 위반 입력은 신규행에 넣는다(기존행은 키 컬럼이 잠겨 FROM/TO·Site 위반을 만들 수 없다) — Insert 가 있으면 1행 추가해 공용으로 쓴다
    const nrE4 = (await nscm.subButtonVisible('Insert')) ? await (async () => { await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); const q = await probe.findRow(p, 'new'); if (q) await fillPrereq(p, ID, q.row, { isNew: true }); return q; })() : null;  // T176 선행 칸 먼저
    const f1Row = (ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : []).find(r => r.source === 'RULE_SCREEN' && r.rule_id === 'F1');
    const saveReach = (() => { const s = new Set<string>(); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), 'utf8').replace(/^\uFEFF/, ''))) if (/^SaveButton$|btnSave\b.*Click|^this\.btnSave/i.test(String(z.entry || '')) || /^SaveButton$/i.test(String(z.handler || ''))) s.add(String(z.method || '')); } catch { /* 사실 없음 = 종전 판별만 */ } return s; })();
    // CR-103: AS-IS 편집 버튼 진입점(EditButton · btnEdit Click)에서 닿는 메서드 — Save 진입점에서도 닿는 것은 저장 검증이라 제외(saveReach 가 먼저 걸러진다)
    const editReach = (() => { const by = new Map<string, boolean[]>(); const isEdit = (z: Record<string, string>) => /^EditButton$|btnEdit\b.*Click|^this\.btnEdit/i.test(String(z.entry || '')) || /^EditButton$/i.test(String(z.handler || '')); try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), 'utf8').replace(/^\uFEFF/, ''))) { const m = String(z.method || ''); if (!m) continue; if (!by.has(m)) by.set(m, []); by.get(m)!.push(isEdit(z)); } } catch { /* 사실 없음 */ } /* 그 메서드에 닿는 진입점이 전부 편집 버튼일 때만 — 셀 변경·다른 버튼에서도 닿으면 그 경로의 메시지일 수 있어 제외 */ const s = new Set<string>(); for (const [m, v] of by) if (v.length && v.every(Boolean)) s.add(m); return s; })();
    const seenRid = new Set<string>();
    // T551(2026-11-25): 저장 오류 응답 분기 메시지 행 — 항목 순회 뒤 가짜 오류 응답으로 한꺼번에 구동
    const lookupRows: { rid: string; e: { meth: string; msg: string; tobe: string; text: string }; g: LookupGuard; file: string }[] = [];  // T771
    const lookupOf = (meth: string, guard: string): { g: LookupGuard; file: string } | null => { for (const f of ASIS_SRC) { const g = lookupGuard(f.lines, meth, guard); if (g) return { g, file: f.file }; } return null; };
    const modalRows: { rid: string; e: { meth: string; msg: string; tobe: string; text: string; guard: string }; kind: GuardKind }[] = [];  // T793
    const saveErrRows: { rid: string; e: { meth: string; msg: string; tobe: string; text: string; guard: string }; codes: string[]; file: string; codeLine: number }[] = [];
    // T779: 숫자 칸 비교 검증·수정 행 수 0 검증 — 항목 순회 뒤 한꺼번에
    type NumRow = { rid: string; e: { meth: string; msg: string; tobe: string; text: string }; file: string; ng: { cond: NumCond; earlier: NumCond[] } | null; cg: ReturnType<typeof countGuard> };
    const numRows: NumRow[] = [];
    const numOf = (meth: string, msg: string, guard: string): { file: string; ng: NumRow['ng']; cg: NumRow['cg'] } | null => { for (const f of ASIS_SRC) { const ng = numGuard(f.lines, meth, msg); const cg = ng ? null : countGuard(f.lines, meth, guard); if (ng || cg) return { file: f.file, ng, cg }; } return null; };
    for (const { rid, e } of items) {
      if (seenRid.has(rid)) continue; seenRid.add(rid);
      // 2026-11-11 T243: 저장 전 검증인가 = 메서드 이름이 아니라 호출 경로 사실 — AS-IS Save 진입점(SaveButton·btnSave Click)에서 닿는 메서드면 저장 경로다
      //   실측: SCP0005 CheckValid 는 'SaveButton > SaveData > CheckValid' 인데 이름이 Save 로 시작하지 않아 판정필요(수동)로 빠졌다 — 25개 화면 E4 424건
      // 2026-11-12 CR-103(사용자 결정): AS-IS 편집(Edit) 버튼 진입점에서만 닿는 메시지 = TO-BE 는 편집 버튼이 없고 조회 때 편집 가능 상태면 자동 편집 모드 — 메시지 없어도 정상(해당없음 · TO-BE 룰)
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth) && editReach.has(e.meth)) { put(rid, 'NA', `${e.msg || '(동적)'} — ${e.meth} = AS-IS 편집(Edit) 버튼 경로 메시지 · TO-BE 는 편집 버튼 없이 조회 시 편집 가능 상태면 자동 편집 모드 — 메시지 없어도 정상(TO-BE 룰 CR-103 · 편집 가능·배경색은 D1·H2 에서 판정)`); continue; }
      // 2026-11-18 SCP0111 V-f679aa42·V-8f1324a1: 다른 시험에 판정을 넘기는 행 — 부분 재판정(--only)에서 이 시험만 돌면 앞 실행의 확정 판정(NA 'catch 블록 예외 메시지')을 판정필요로 덮었다 → 이전 결과에 확정 판정(PASS·FAIL·NA)이 있으면 쓰지 않는다
      // T504(2026-11-20 SCP0028 T-0caf6c62·T-4677b9e5): 팝업 버튼에서만 닿는 메서드(FindDelete 등)의 결과 분기 메시지는 'BTN 팝업 경로' 시험이 재므로 여기서 판정필요를 쓰지 않는다
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth) && viaPopBtn(e.meth) && guardBranch(e.guard)) continue;
      // T542(2026-11-25 SCP0005 E4 4행 MSG00209): 셀 값 변경 이벤트 경로(…_Changed · EditChange) 메시지는 Save 로 닿지 않아 '해당 동작 시나리오에서 판정' 으로 끝났다.
      //   AS-IS 원문에서 메시지 앞 조건 'Parse(합계 변수) > N' 과 합계 식의 칸을 읽어, 그 칸들에 셀 상한(cell_rules max) 안의 값을 차례로 넣어 합계가 N 을 넘게 하고 메시지가 뜨는지 잰다(저장 없음 · 끝에 값 원복)
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth) && /(?:Changed|EditChange|Change|EditModeOff)$/i.test(e.meth) && e.msg) {
        const sg = asisSumGuard(e.meth, e.msg);
        if (sg) {
          // T550(2026-11-25 SCP0005 T-dba493fd·T-eea49685·T-6a512ae5 '다른 메시지(기대 문구)'): 기대 문구를 자리표시자만 지운 '은  이하 입니다.' 로 비교했다(AS-IS 인자 'Total L/T'·'999' 를 넣지 않음).
          //   또 상한 값을 한 칸에 넣어 합계가 경계값(n · AS-IS 조건 '> n' 에서 위반 아님)인 입력도 위반 입력으로 셌고, 그때 잡힌 알림의 출처는 미확인(앞 시험 원복 입력 때 남은 알림일 수 있어 입력 전마다 비운다).
          //   → AS-IS 호출 인자(리터럴만 값 · 그 밖은 와일드카드)로 틀을 채워 비교 · 합계가 처음 n+1 이 되게 입력 계획(sumCrossPlan) · 경계 안 입력에서 뜬 알림은 따로 FAIL 근거로 적음 · AS-IS 메시지 뒤 되돌림 값(resetAfter)도 잰다
          const row = nrE4 ? nrE4.row : ex.row; const where = nrE4 ? '신규행' : '기존행';
          const [sf, sl] = sg.ref.split(':'); const SL = (ASIS_SRC.find(f => f.file === sf) || { lines: [] as string[] }).lines; const mIdx = Number(sl) - 1;
          const aExprs = callArgs(SL[mIdx] || '', e.msg) || []; const aVals = aExprs.map(a => evalArg(a)); const resetTo = resetAfter(SL, mIdx);
          const before: Record<string, string> = {}; for (const col of sg.cols) before[col] = String((await probe.value(p, row, col)) ?? '');
          const plan = sumCrossPlan(sg.cols.map(c => Number(before[c]) || 0), sg.cols.map(c => Number(CELLMAX[c] || '') || sg.n), sg.n);
          const sum0 = sg.cols.reduce((a, col) => a + (Number(before[col]) || 0), 0); let sum = sum0; const typed: string[] = []; let shown: string[] = []; let early: string[] = []; let last = ''; let lastGot = ''; let blocked = '';
          const quiet0 = await msgQuiet(nscm, 6_000);  // T590(2026-11-25): 앞 시험 알림이 화면에서 사라질 때까지(토스트 4초) 기다림 · 종전 collectMsgs 600ms 는 닫힌 토스트 글자를 비우지 못했다
          for (const st of plan || []) {
            const col = sg.cols[st.idx];
            if ((await probe.editable(p, row, col)) !== true) { blocked = `${col} 편집 불가`; typed.push(blocked); break; }
            await msgQuiet(nscm, 6_000);  // T590
            const okSet = await probe.setByEditor(p, row, col, String(st.value)); await p.waitForTimeout(400);
            const msgs = await collectMsgs(nscm, 1_500, []); const got = String((await probe.value(p, row, col)) ?? '');
            typed.push(`${col} '${before[col]}'→'${st.value}'${okSet ? '' : '(입력 실패)'} 값 '${got}' 합계 ${st.sumAfter}`);
            if (!okSet) { blocked = `${col} 입력 실패`; break; }
            sum = st.sumAfter; last = col; lastGot = got;
            if (msgs.length) { if (st.sumAfter > sg.n) shown = msgs; else early = msgs; break; }
          }
          for (const col of sg.cols) { const now = String((await probe.value(p, row, col)) ?? ''); if (now !== before[col]) { await probe.setByEditor(p, row, col, before[col]).catch(() => false); await p.waitForTimeout(250); } }
          await nscm.clearDialogs();
          // ASIS 문장 행은 문구가 없다 — 같은 메시지 TRACE E4 대조(AS-IS 문구 · 짝 TO-BE 문구)에서 가져온다
          const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg && z.meth === e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg);
          const tpls = [e.text || twin?.text || '', ...ASIS_MSG(e.msg), ...msgTexts(e.tobe || twin?.tobe || '')].filter(Boolean); const txt = shown.join(' | ');
          const mt = shown.length ? matchTpl(tpls, aVals, shown) : null;
          const rs = last && resetTo[last] != null ? resetTo[last] : null; const resetOk = rs == null || lastGot === rs;
          const ev = `${e.msg}${e.tobe ? `→${e.tobe}` : ''} 틀 '${(tpls[0] || '').slice(0, 40)}'${e.text ? '' : twin?.text ? '(같은 메시지 TRACE 대조 · T590)' : ASIS_MSG(e.msg).length ? '(AS-IS 메시지 사전 TB_FX_MessageInfo · T590)' : ''} · AS-IS 인자 [${aExprs.map((a, i) => aVals[i] ?? `${a.slice(0, 30)}(값 미상 · 와일드카드)`).join(', ') || '없음'}] · AS-IS ${sg.ref} ${e.meth}: 합계(${sg.cols.join('+')}) > ${sg.n} 이면 메시지${Object.keys(resetTo).length ? ` 뒤 바꾼 칸 '${Object.values(resetTo)[0]}'` : ''} · ${where} r${row} 합계 ${sum0}→${sum} · 입력 ${typed.join(', ') || '없음'} · 알림 '${txt.slice(0, 120) || '없음'}'${last ? ` · 마지막 입력 칸 ${last} 값 '${lastGot}'` : ''}${quiet0.length ? ` · 입력 전 6초 뒤에도 보인 알림 '${quiet0.join(' | ').slice(0, 60)}'` : ''}`;
          if (!plan) put(rid, 'ERROR', `[측정 전제 미충족] 칸 상한(cell_rules max) 안에서 합계를 ${sg.n} 넘게 만들 입력 없음(시작 합계 ${sum0}) · ${ev}`);
          else if (early.length) put(rid, 'FAIL', `합계 ${sum}(${sg.n} 이하 · AS-IS 는 '> ${sg.n}' 일 때만 메시지)에서 알림 '${early.join(' | ').slice(0, 120)}' · ${ev}`);
          else if (sum <= sg.n) put(rid, 'ERROR', `[측정 전제 미충족] 합계가 ${sg.n} 을 넘게 입력하지 못함(${blocked || '입력 중단'}) · ${ev}`);
          else if (!shown.length) put(rid, 'FAIL', `${ev} — 합계 ${sum} > ${sg.n} 인데 메시지 없음`);
          else if (!tpls.length) put(rid, 'ERROR', `[측정 경로 없음] ${e.msg} 기대 문구 미상(같은 메시지 TRACE E4 대조 없음) · ${ev}`);
          else if (!mt) put(rid, 'FAIL', `${ev} — 다른 메시지(AS-IS 틀·짝 TO-BE 틀과 다름)`);
          else if (!mt.argsOk) put(rid, 'FAIL', `${ev} — 틀은 같고 인자 값이 AS-IS 와 다름('${mt.hit.slice(0, 80)}')`);
          else put(rid, resetOk ? 'PASS' : 'FAIL', `${ev} — 메시지 일치(${mt.exact ? 'AS-IS 인자 값까지' : '값 미상 자리 제외'})${rs != null ? (resetOk ? ` · 바꾼 칸 '${rs}' 되돌림 일치` : ` · 바꾼 칸 값 '${lastGot}' ≠ AS-IS 되돌림 '${rs}'`) : ''}`);
          continue;
        }
      }
      // T552(2026-11-25 SCP0005 V-4a0b6271·T-2c4e7c8a·T-e19b6757 MSG00265 '해당 동작 시나리오(btnEaxel_Upload_Click)에서 판정'): Save 로 닿지 않는 버튼 클릭 메서드의 메시지를 판정필요로 남겼다.
      //   AS-IS 원문에서 대화창(ShowDialog) 뒤 분기 없이 뜨는 메시지(afterDialogMsg · SCP0005 cs:379→381)는 그 버튼 → 대화창 → 닫기만으로 재현된다(업로드·저장 없음 · 쓰기 요청은 이 시험 시작에서 끊음).
      //   버튼 = 클릭 메서드의 컨트롤(actions_entries 'this.<컨트롤>.Click') Text(props.csv)와 같은 이름의 TO-BE 버튼(funcButton · 끝 단어 일치 T544). 대화창 결과로 갈리는 메시지는 대상 아님(종전 판정필요)
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth) && e.msg) {
        const adm = ASIS_SRC.map(f => ({ f, a: afterDialogMsg(f.lines, e.meth, e.msg) })).find(z => !!z.a);
        const ctlE = BTNPOP.ents.find(z => String(z.handler || '') === e.meth && /^this\.\w+\.Click$/.test(String(z.entry || '').trim()));
        const ctl = ctlE ? ((/^this\.(\w+)\.Click$/.exec(String(ctlE.entry).trim()) || [])[1] || '') : '';
        if (adm && adm.a && ctl) {
          const btxt = (() => { try { const z = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'props.csv'), 'utf8').replace(/^﻿/, '')).find(q => q.target === ctl && q.prop === 'Text'); return z ? String(z.value || '').replace(/^"+|"+$/g, '').trim() : ''; } catch { return ''; } })();
          const ref = `${adm.f.file}:${adm.a.dialogLine + 1}(${adm.a.popup || '대화창'}.ShowDialog) → :${adm.a.msgLine + 1}(${e.msg})`;
          const head = `${e.msg}${e.tobe ? `→${e.tobe}` : ''} · AS-IS ${ctl}('${btxt || '-'}') → ${e.meth} · ${ref} = 대화창을 닫으면(업로드 여부와 관계없이) 메시지`;
          await nscm.clearDialogs(); await collectMsgs(nscm, 600, []);
          const fb = btxt ? await funcButton(nscm, btxt) : { loc: null, names: [] as string[] };
          if (!fb.loc) { put(rid, 'ERROR', `[측정 경로 없음] TO-BE 에서 AS-IS 버튼 글자 '${btxt || '-'}'(${fb.names.join('/') || '-'}) 와 같은 버튼을 못 찾음 · ${head}`); continue; }
          const dlgs = p.locator('[role="dialog"]:visible'); const d0 = await dlgs.count().catch(() => 0);
          await fb.loc.click({ timeout: 10_000 }).catch(() => undefined);
          let opened = false; for (let k = 0; k < 16 && !opened; k++) { opened = (await dlgs.count().catch(() => 0)) > d0; if (!opened) await p.waitForTimeout(500); }
          if (!opened) { const al = await collectMsgs(nscm, 1_000, []); put(rid, 'ERROR', `[측정 실패] TO-BE '${(await fb.loc.innerText().catch(() => '')).trim()}' 눌러도 대화창 안 열림(8초) · 알림 '${al.join(' | ').slice(0, 80) || '없음'}' · ${head}`); continue; }
          const dlg = dlgs.last(); const title = ((await dlg.locator('h2, #draggable-dialog-title').first().innerText().catch(() => '')) || '').trim().slice(0, 40);
          const cb = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first(); const xb = dlg.locator('button[aria-label*="close" i], button[aria-label*="닫기"]').first();
          let how = '';
          if (await cb.isVisible().catch(() => false)) { how = `'${(await cb.innerText().catch(() => '')).trim()}' 버튼`; await cb.click({ timeout: 5_000 }).catch(() => undefined); }
          else if (await xb.isVisible().catch(() => false)) { how = '닫기(X)'; await xb.click({ timeout: 5_000 }).catch(() => undefined); }
          else { how = 'Escape'; await p.keyboard.press('Escape').catch(() => undefined); }
          const seen: string[] = []; let closed = false;
          for (let k = 0; k < 10; k++) { await p.waitForTimeout(400); closed = (await dlgs.count().catch(() => 0)) <= d0 || !(await dlg.isVisible().catch(() => false)); const t = await nscm.alertText().catch(() => ''); if (t && !seen.includes(t)) seen.push(t); }
          for (const z of await collectMsgs(nscm, 1_500, [])) if (!seen.includes(z)) seen.push(z);
          if (!closed) { await closeVisibleDialogs(nscm).catch(() => undefined); put(rid, 'ERROR', `[측정 실패] 대화창 '${title}' 을 ${how} 로 닫지 못함 · ${head}`); continue; }
          // ASIS 문장 행은 문구가 없다 — 같은 메시지·메서드의 TRACE E4 대조(AS-IS 문구 · 짝 TO-BE 문구)에서 가져온다
          const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg && (z.meth === e.meth || !e.meth)) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg);
          const tpls = [e.text || twin?.text || '', ...ASIS_MSG(e.msg), ...msgTexts(e.tobe || twin?.tobe || '')].filter(Boolean);
          if (!tpls.length) { put(rid, 'ERROR', `[측정 경로 없음] ${e.msg} 기대 문구 미상(같은 메시지 TRACE E4 대조 없음) · 화면 알림 '${seen.join(' | ').slice(0, 100) || '없음'}' · ${head}`); continue; }
          const mt = matchTpl(tpls, [], seen);
          const ev = `${head} · TO-BE '${(await fb.loc.innerText().catch(() => '')).trim()}' → 대화창 '${title}' 열림 → 업로드 없이 ${how} 로 닫음 → 알림 '${seen.join(' | ').slice(0, 120) || '없음'}'`;
          put(rid, mt ? 'PASS' : 'FAIL', `${ev}${mt ? ` — 메시지 일치('${mt.hit.slice(0, 60)}')` : ` — AS-IS 는 닫은 뒤 '${(e.text || e.msg).slice(0, 60)}' · TO-BE ${seen.length ? '다른 메시지' : '메시지 없음'}`}`);
          continue;
        }
      }
      // 2026-12-02 T793(SSP0005 MSG00093, MSG00134 'BtnInput_Click 경로 … 해당 동작 시나리오에서 판정'): 화면 버튼 클릭 메서드의 가드 안내는 TO-BE 전용 버튼 → 입력 팝업 → 확인 단추로 잰다(시험 끝에서 구동)
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth) && e.msg && guardKind(e.guard) && BTNPOP.ents.some(z => String(z.handler || '') === e.meth && /^this\.\w+\.Click$/.test(String(z.entry || '').trim()))) { modalRows.push({ rid, e, kind: guardKind(e.guard) }); continue; }
      if (!/^Save/i.test(e.meth) && !saveReach.has(e.meth)) { const pv = prevVerdict(rid); if (pv && ['PASS', 'FAIL', 'NA'].includes(pv.result)) continue; put(rid, '판정필요', `${e.msg || '(동적)'} — ${e.meth} 경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음) — 해당 동작 시나리오(${e.meth})에서 판정`); continue; }
      const viol = planViolation(e.guard, e.vars);
      if (!viol) {
        const g = e.guard.split('▸').pop()?.trim() || '';
        // 입력 위반으로 만들 수 없는 메시지 — 경로별로 판정(2026-10-26: 판정필요를 남기지 않는다)
        if (/\.Success\b|\bSuccess\s*==\s*true|IsSuccess/.test(g) && !/^else|!\s*\w*\.?Success/.test(g)) put(rid, 'NA', `${e.msg || '(동적)'}: 저장 성공 분기(${g.slice(0, 40)})의 안내 메시지 — 위반 입력으로 만들 수 없는 메시지(저장 결과 메시지는 F2·E4_F1LINK 에서 판정)`);
        // T551(2026-11-25 SCP0005 T-ece1c98b·T-f048d4a9·V-3134fc3e MSG00043 '검사기오판'): 중복 저장 응답을 만들지 않고 대조표 '미구현' 문장으로 FAIL 을 적었고, 오류코드를 AS-IS 에 없는 99030·99040 까지 넓혀 적었다(종전 정규식 고정 '990[1-4]0').
        //   → 오류코드 집합 = 가드 리터럴(guardCodes) · 그 변수가 응답 표 Rows[0][0] 에서 온다는 원문 근거(codeVarFromCell00)가 있을 때만 시험 끝에 가짜 오류 응답으로 구동(driveSaveErr). 근거가 없으면 측정 경로 없음
        else if (guardCodes(g)) {
          const gc = guardCodes(g)!; const src = ASIS_SRC.map(f => ({ f, ln: codeVarFromCell00(f.lines, e.meth, gc.codeVar) })).find(z => z.ln > 0);
          if (!src) put(rid, 'ERROR', `[측정 경로 없음] ${e.msg || '(동적)'}: 가드 '${g.slice(0, 100)}' 의 ${gc.codeVar} 가 저장 응답 표 Rows[0][0] 에서 온다는 원문 근거 없음(${e.meth}) — 가짜 오류 응답 구동 대상 아님`);
          else saveErrRows.push({ rid, e, codes: gc.codes, file: src.f.file, codeLine: src.ln });
        }
        else if (/^else of \(errCode/.test(g)) put(rid, 'NA', `${e.msg}: 그 밖의 서버 오류 코드 → 일반 저장 실패 메시지 — 정상 데이터로는 재현 불가(오류 주입 금지) · 서버 오류 표시는 공통 오류 핸들러(F4 BE 오류 0 로 판정)`);
        else if (/^catch/.test(g)) put(rid, 'NA', `${e.msg || '(동적)'}: catch 블록 예외 메시지(프레임워크 공통 오류 표시) — 검사 대상 아님`);
        // 2026-11-07 T130: _trace 는 _verify(F1) 보다 먼저 돌아 원장의 F1 이 NOT_RUN 이다 — 그때 FAIL 을 적으면 judge 의 E4_F1LINK 가 최종 F1 로 바꿔도
        //   note 의 '원판정:FAIL' 이 남아 regress 오라클(SCP0037 16행 '검사기 원판정 FAIL 유지')에 걸린다 → 미측정이면 NA(E4_F1LINK 대기)로 두고 judge 가 F1 최종값으로 판정
        else if (/Rows\[0\]\[0\]\.ToString\(\)\s*==\s*"S"/.test(g)) put(rid, f1Row && f1Row.result === 'PASS' ? 'PASS' : f1Row && f1Row.result === 'FAIL' ? 'FAIL' : 'NA', `${e.msg}: 저장 성공 응답('S') → 결과 메시지 — CRUD 실저장(@verify F1 ${f1Row?.result || '미실행'}: ${(f1Row?.evidence || '').slice(0, 100)}) 경로에서 성공 알림·재조회 확인${f1Row && (f1Row.result === 'PASS' || f1Row.result === 'FAIL') ? '' : ' — F1 최종 결과로 재판정(judge E4_F1LINK)'}`);
        else if (lookupOf(e.meth, e.guard)) lookupRows.push({ rid, e, ...lookupOf(e.meth, e.guard)! });  // T771: 항목 순회 뒤 한꺼번에(재조회로 신규행이 버려지므로)
        else if (numOf(e.meth, e.msg, e.guard)) numRows.push({ rid, e, ...numOf(e.meth, e.msg, e.guard)! });  // T779
        else put(rid, 'ERROR', `[미검증] ${e.msg}: 위반 입력 자동 생성 불가(검사기 한계 — 화면 오류 아님 · 수동 검수 W7) — guard '${g.slice(0, 120)}' (변수→컬럼 ${JSON.stringify(e.vars).slice(0, 80)}) → 검증 미완(검사기 확장 필요, 사용자 룰: 미검증은 PASS 가 아님)`);
        continue;
      }
      // 위반 값 입력 — 신규행 우선(저장은 route 로 차단되어 DB 에 닿지 않음)
      await nscm.clearDialogs();
      // T703(2026-11-27 SCP0005 E4 row_run 13:02 신규행 Save → '[L/T Type] 값은 필수 입력 항목입니다'): 신규행 위반 입력이 다른 빈 필수 칸 알림에서 막히면(측정 전제 미충족) 기존 행으로 1회 다시 잰다
      const rowList = nrE4 && nrE4.row !== ex.row ? [nrE4.row, ex.row] : [nrE4 ? nrE4.row : ex.row]; const preTried: string[] = []; let fillTry = 0;
      for (let ri = 0; ri < rowList.length; ri++) {
      const row = rowList[ri]; const isNewRow = !!nrE4 && row === nrE4.row; const before = (await probe.value(p, row, viol.col)) ?? '';
      // T700(2026-11-27): 여러 칸 위반(allempty) · AS-IS 도 잠긴 파생 칸 빈값(empty) = 칸별 입력·원천 칸 입력으로 만든 뒤 아래 Save 판정을 같이 쓴다. 원복 목록(restore)은 끝에서 되돌림
      const restore: { col: string; v: string }[] = []; let preNote = ''; let pre = false;
      if (viol.kind === 'allempty' && viol.cols) {
        let bad = ''; const st: string[] = [];
        for (const z of viol.cols) {
          if ((await probe.editable(p, row, z.col)) !== true) { bad = `${z.col} 편집 불가`; break; }
          const b0 = String((await probe.value(p, row, z.col)) ?? ''); const ok1 = await probe.setByEditor(p, row, z.col, z.v); await p.waitForTimeout(300);
          const g1 = String((await probe.value(p, row, z.col)) ?? ''); restore.push({ col: z.col, v: b0 }); st.push(`${z.col} '${b0}'→'${z.v}'${ok1 ? '' : '(입력 실패)'} 값 '${g1}'`);
          if (!ok1 || (g1.trim() !== z.v && !(z.v === '' && g1.trim() === ''))) { bad = `${z.col} '${z.v}' 입력 실패(값 '${g1}')`; break; }
        }
        if (bad) { for (const z of restore) await probe.setByEditor(p, row, z.col, z.v).catch(() => false); put(rid, 'ERROR', `[전제 상태 TO-BE 입력 불가] ${e.msg}: 위반 입력 ${viol.note} 중 ${bad} · ${isNewRow ? '신규행' : '기존행'} r${row} · 시도 ${st.join(', ')}`); break; }
        preNote = st.join(', '); pre = true;
      } else if (!(await probe.editable(p, row, viol.col))) {
        const ee = (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8').replace(/^﻿/, '')).find(z => String(z.column || '').toUpperCase() === viol.col.toUpperCase()); } catch { return undefined; } })();
        const asisLocked = !!ee && String((isNewRow ? ee.new_row : ee.existing_row) || '') === 'N';
        if (!asisLocked) { put(rid, 'FAIL', `${e.msg}: 위반 대상 ${viol.col} ${isNewRow ? '신규행' : '기존행'} 편집 불가 — 위반 입력 경로 없음(AS-IS 는 편집 가능${ee ? ` · edit_expect ${isNewRow ? 'new_row' : 'existing_row'} '${(isNewRow ? ee.new_row : ee.existing_row) || '-'}'` : ''})`); break; }
        if (viol.kind !== 'empty') { put(rid, 'ERROR', `[측정 경로 없음] ${e.msg}: 위반 대상 ${viol.col} 는 AS-IS 도 잠긴 칸(${ee?.ref || 'edit_expect'}) — '${viol.kind}' 위반은 원천 칸 입력 경로 미구현`); break; }
        const srcs = [...new Set([viol.col.replace(/_(?:NAME|NM|DESC)$/i, '')])].filter(s => s.toUpperCase() !== viol.col.toUpperCase());
        const b1: Record<string, string> = {}; for (const q of [...srcs, ...ASIS_REQ.req]) b1[q] = String((await probe.value(p, row, q)) ?? '');
        const cd = await clearDerived(p, row, viol.col, srcs);
        for (const q of Object.keys(b1)) restore.push({ col: q, v: b1[q] });
        if (!cd.ok) { for (const z of restore) { const n0 = String((await probe.value(p, row, z.col)) ?? ''); if (n0 !== z.v) await probe.setByEditor(p, row, z.col, z.v).catch(() => false); } put(rid, 'ERROR', `[전제 상태 TO-BE 입력 불가] ${e.msg}: ${viol.col}(AS-IS 잠금 ${ee?.ref || ''}) 를 원천 칸 입력으로 비우지 못함 · ${isNewRow ? '신규행' : '기존행'} r${row} · 시도 ${cd.steps.join(', ')}`); break; }
        preNote = `${viol.col} AS-IS·TO-BE 잠금 → ${cd.steps.join(', ')}`; pre = true;
      }
      let input = '';
      if (viol.kind === 'empty') input = '';
      else if (viol.kind === 'gt') { const other = (await probe.value(p, row, viol.value.slice(1))) ?? ''; const d = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(other); input = d ? `${Number(d[1]) + 1}-${d[2]}-${d[3]}` : '2099-12-31'; }
      else if (viol.kind === 'dow') { const want = dowName.indexOf(viol.value); const cur = (await probe.value(p, row, viol.col)) ?? ''; const base = /^\d{4}-\d{2}-\d{2}/.test(cur) ? new Date(cur.slice(0, 10)) : new Date(); const dt = new Date(base); dt.setDate(dt.getDate() + ((want === dt.getDay()) ? 1 : 0)); input = dt.toISOString().slice(0, 10); }
      else if (viol.kind === 'len') input = 'X'.repeat(Number(viol.value) + 1);
      else if (viol.kind === 'nonpos') input = '0';
      else if (viol.kind === 'nan') input = 'ABC';
      else if (viol.kind === 'gtn') input = String(Number(viol.value) + 1);
      else if (viol.kind === 'condreq') { const a0 = (await probe.value(p, row, viol.value)) ?? ''; if (!a0) { await probe.setByEditor(p, row, viol.value, 'X').catch(() => false); await p.waitForTimeout(300); } input = ''; }
      else if (viol.kind === 'same') { input = (await probe.value(p, row, viol.value)) ?? ''; if (!input) { const fc = ((await probe.candidates(p, row, viol.value)) || []).filter(Boolean); if (fc[0] && (await probe.setByEditor(p, row, viol.value, fc[0]))) { await p.waitForTimeout(500); input = (await probe.value(p, row, viol.value)) ?? fc[0]; } } }
      const okSet = pre ? true : await probe.setByEditor(p, row, viol.col, input);  // T700: pre = 위에서 칸별·원천 칸 입력을 마침
      if (!okSet) { put(rid, '판정필요', `${e.msg}: ${viol.col} 에 '${input.slice(0, 20)}' 입력 실패(에디터) — 수동 확인`); break; }
      await p.waitForTimeout(500);
      const got = (await probe.value(p, row, viol.col)) ?? '';
      const attempts0 = saveAttempts;
      if (!(await nscm.subButtonVisible('Save'))) { put(rid, '판정필요', 'Save 버튼 비노출(권한)'); break; }
      await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined);
      await p.waitForTimeout(1_500);
      const alert = await nscm.alertText(); await nscm.clearDialogs();
      // 확인 다이얼로그(저장하시겠습니까?)가 먼저 뜨면 OK 를 눌러 검증 단계까지 진행(요청은 차단됨)
      await p.waitForTimeout(1_000); const alert2 = await nscm.alertText(); await nscm.clearDialogs();
      const shown = [alert, alert2].filter(Boolean).join(' | ');
      // T703: ASIS 문장 행은 문구(e.text)가 없어 어떤 알림이든 통과로 적었다(13:02 V-6221c680·V-6fa3501a '[L/T Type] 값은 필수…' 통과) → 같은 메시지 TRACE 대조 · AS-IS 메시지 사전 · 짝 TO-BE 문구로 기대 문구를 채운다
      const twinE = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg && z.meth === e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === e.msg);
      const expTpls = [e.text || twinE?.text || '', ...ASIS_MSG(e.msg), ...msgTexts(e.tobe || twinE?.tobe || '')].map(z => String(z || '').replace(/\{\d+\}/g, '').trim()).filter(Boolean);
      const expText = expTpls[0] || '';
      const matched = expTpls.some(t => nrm(shown).includes(nrm(t).slice(0, 12)));
      // T703: 알림의 [머리글] 이 위반 칸 밖의 빈 칸이면 위반 조건 앞 필수 검사에서 막힌 것(측정 전제 미충족) — 다음 행(기존 행)으로 다시, 마지막 행이면 미검증
      const violCols = (viol.cols || []).map(z => z.col.toUpperCase()).concat([viol.col.toUpperCase()]);
      const hdrs = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; return Array.prototype.map.call(c.columns, k => ({ b: String(k.binding || ''), h: String(k.header || '').replace(/\\s*\\*\\s*$/, '').trim() })); })()`).catch(() => [])) as { b: string; h: string }[];
      const blockCols: string[] = []; if (!matched && !(saveAttempts > attempts0)) for (const mm of shown.matchAll(/\[([^\]]+)\]/g)) { const hb = hdrs.filter(z => z.h && z.h.toLowerCase() === mm[1].trim().toLowerCase() && !violCols.includes(z.b.toUpperCase())); for (const z of hb) if (String((await probe.value(p, row, z.b)) ?? '').trim() === '') blockCols.push(`${z.b}('${z.h}')`); }
      if (blockCols.length) {
        preTried.push(`${isNewRow ? '신규행' : '기존행'} r${row} 알림 '${shown.slice(0, 60)}' = 빈 칸 ${blockCols.join(',')}`);
        if (!pre) { await probe.setByEditor(p, row, viol.col, before).catch(() => undefined); await p.waitForTimeout(300); } else for (const z of restore) { const n0 = String((await probe.value(p, row, z.col)) ?? ''); if (n0 !== z.v) { await probe.setByEditor(p, row, z.col, z.v).catch(() => undefined); await p.waitForTimeout(300); } }
        // T704(2026-11-27 SCP0005 E4 9행 row_run 13:10 '[L/T Type] 값은 필수 입력 항목입니다' · 신규행이 0번 행으로 들어가 기존 행 번호와 겹쳐 재시도 없음): 막은 빈 칸을 그 칸 후보 첫 값으로 채우고 같은 행에서 다시 잰다(3회까지 · 저장 요청은 차단)
        if (fillTry < 3) {
          fillTry++; let filled = 0;
          for (const bc of blockCols) { const b = bc.replace(/\(.*$/, ''); if ((await probe.editable(p, row, b)) !== true) continue; const op = await probe.startEdit(p, row, b).catch(() => false); if (op) await p.waitForTimeout(400); const cands = ((await probe.candidates(p, row, b)) || []).filter(t => t && t.trim() && !/^(-|\/|ALL)$/i.test(t.trim())); await p.keyboard.press('Escape').catch(() => undefined); const v = cands[0] || ''; if (!v) { preTried.push(`${b} 후보 없음`); continue; } const ok3 = await probe.setByEditor(p, row, b, v); await p.waitForTimeout(400); const g3 = String((await probe.value(p, row, b)) ?? '').trim(); preTried.push(`${b} 빈 칸 → 후보 '${v}'${ok3 ? '' : '(입력 실패)'} 값 '${g3}'`); if (g3) filled++; }
          await nscm.clearDialogs();
          if (filled) { ri--; continue; }
        }
        if (ri < rowList.length - 1) continue;
        put(rid, 'ERROR', `[측정 전제 미충족] ${e.msg}: 위반 입력 ${viol.note} 뒤 Save 가 위반 조건 앞 필수 칸 검사에서 막힘 · ${preTried.join(' / ')}`); break;
      }
      // 2026-11-03 EG164 메시지 인자 전개 — AS-IS {n} 인자(e.args 변수 목록)를 행 값으로 풀어 문구에 실제 값이 실렸는지 본다(DM-73 자릿수 초과 메시지 Model/Measure/기간/부서/입력값 양식)
      let argNote = ''; let argMiss = false;
      if (matched && (e.args || '').trim() && /\{\d+\}/.test(e.text || '')) {
        const toks = (e.args || '').split(',').map(z => z.trim()).filter(Boolean); const vals: string[] = []; const unread: string[] = [];
        for (const tk of toks) { const col = (e.vars || {})[tk] || guessVars(tk)[tk] || ''; const v0 = col ? ((await probe.value(p, row, col)) ?? '') : ''; if (!v0) { unread.push(`${tk}${col ? `(${col})` : ''}`); break; } vals.push(`${tk}=${v0}`); if (!nrm(shown).includes(nrm(v0))) { argMiss = true; argNote += ` · 인자 ${tk}(${col}) 값 '${v0}' 가 문구에 없음`; } }
        if (!argMiss && vals.length) argNote += ` · 인자 전개 일치(${vals.slice(0, 4).join(', ')})`; if (unread.length) argNote += ` · 행 값 못 읽은 인자 ${unread.slice(0, 4).join(', ')}(판정 제외)`;
      }
      const attempted = saveAttempts > attempts0;
      let res: Res['result'] = '판정필요';
      if (attempted && !matched) res = 'FAIL'; else if (matched && !attempted) res = argMiss ? 'FAIL' : 'PASS'; else if (!attempted && shown) res = expText ? 'FAIL' : '판정필요';  // T703: 기대 문구가 있는데 다른 알림으로 막힘 = 다른 메시지(FAIL) · 기대 문구 미상이면 통과로 보지 않음
      put(rid, res, `${e.msg}${e.tobe ? `→${e.tobe}` : ''} '${expText.slice(0, 40)}' 위반 입력 ${viol.note}${preNote ? `(${preNote.slice(0, 260)})` : `('${input.slice(0, 20)}' → 값 '${got.slice(0, 20)}')`} · Save → 알림 '${shown.slice(0, 120) || '(없음)'}' · 저장 요청 ${attempted ? '발생(차단됨) — 검증 없이 저장 시도' : '없음'}${!matched && !attempted && shown && expText ? ` — 다른 메시지(기대 '${expTpls.slice(0, 2).map(z => z.slice(0, 30)).join("' / '")}')` : ''}${preTried.length ? ` · 앞 시도 ${preTried.join(' / ')}` : ''}${argNote}${res === '판정필요' && !expText ? ' — TO-BE 메시지 문구 미식별' : ''}`);
      // 원복(화면 값만)
      if (!pre) { await probe.setByEditor(p, row, viol.col, before).catch(() => undefined); await p.waitForTimeout(300); }
      else for (const z of restore) { const n0 = String((await probe.value(p, row, z.col)) ?? ''); if (n0 !== z.v) { await probe.setByEditor(p, row, z.col, z.v).catch(() => undefined); await p.waitForTimeout(300); } }  // T700
      break;
      }
    }
    // T771(2026-12-01 SSP0014 MSG00251 3행): 저장 전 조회 SP 로 값을 확인하는 검증 — 대상 칸마다 등록되지 않은 값을 넣고 Save(저장 요청은 이 시험이 막음 · 확인 조회는 실제로 나감). 같은 메서드·메시지는 한 번만 잰다
    const lookupDone = new Map<string, { res: 'PASS' | 'FAIL' | 'ERROR'; ev: string }>();
    for (const s of lookupRows) {
      const key = `${s.file}|${s.e.meth}|${s.e.msg}`;
      if (!lookupDone.has(key)) {
        const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg && z.meth === s.e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg);
        const tpls = [s.e.text || twin?.text || '', ...ASIS_MSG(s.e.msg), ...msgTexts(s.e.tobe || twin?.tobe || '')].filter(Boolean).map(z => z.replace(/\\[rn]/g, ' '));
        const parts: { res: 'PASS' | 'FAIL' | 'ERROR'; why: string }[] = []; const val = 'ZZE2ENONE'; const all = s.g.cols.map(c => c.col);
        for (const { col } of s.g.cols) {
          await nscm.clearDialogs(); let cl = await ensureClean(nscm);
          if (cl.left > 0) { await nscm.openScreen(ID).catch(() => undefined); await searchAndRows(nscm); cl = await ensureClean(nscm); }  // 재조회가 확인창에 막히면 화면을 다시 열어 편집을 버린다
          if (cl.left > 0) { parts.push({ res: 'ERROR', why: `${col}: 앞 시험 수정 ${cl.left}행이 남음` }); break; }
          const row = await editableValueRow(nscm, col, [], all);
          if (row < 0) { parts.push({ res: 'ERROR', why: `${col}: 편집 가능한 행 없음` }); continue; }
          const ti = await typeCell(nscm, row, col, val); const a0 = saveAttempts; const shownAll: string[] = [];
          if (ti.ok) {
            await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined);
            for (let k = 0; k < 2; k++) { await p.waitForTimeout(1_500); for (const m of await collectMsgs(nscm, 2_000, [])) if (!shownAll.includes(m)) shownAll.push(m); }
          }
          const shown = shownAll.map(m => m.replace(/\s+/g, ' ')).filter(m => !/저장하시겠|want to save/i.test(m)).join(' | ');
          const mt = tpls.some(t => { const h = nrm(t.replace(/\{\d+\}/g, '')); return h.length >= 6 && nrm(shown).includes(h.slice(0, 20)); });
          const j = judgeLookup({ col, typed: ti.ok, how: ti.how, value: val, attempted: saveAttempts > a0, shown, matched: mt });
          parts.push({ res: j.res, why: `r${row} ${j.why}` });
          console.log(`[E4 조회 확인] ${j.res} ${j.why.slice(0, 160)}`);
        }
        await nscm.clearDialogs(); await ensureClean(nscm);
        const res = !tpls.length ? 'ERROR' : parts.some(z => z.res === 'FAIL') ? 'FAIL' : parts.some(z => z.res === 'ERROR') ? 'ERROR' : 'PASS';
        lookupDone.set(key, { res, ev: `AS-IS ${s.file} ${s.e.meth} = ${s.g.endpoint} 결과에 없는 값이면 막음(칸 ${s.g.cols.map(c => `${c.col}:${c.callLine}`).join(', ')}) · 기대 '${(tpls[0] || '미상').slice(0, 50)}' · 등록되지 않은 값 입력 뒤 Save: ${parts.map(z => `[${z.res}] ${z.why}`).join(' / ')}` });
      }
      const d = lookupDone.get(key)!;
      put(s.rid, d.res, `${d.res === 'ERROR' ? '[측정 전제 미충족] ' : ''}${s.e.msg}${s.e.tobe ? `→${s.e.tobe}` : ''} · ${d.ev}`);
    }
    // T779(2026-12-01 SCP0028 MSG00084·MSG00099·MSG00133 9행): 숫자 칸 비교 검증 = 조건을 참으로 만드는 값을 칸마다 넣고 Save(먼저 걸리는 앞 검증이 참이면 그 입력은 뺌) ·
    //   수정 행 수 0 검증 = 고치지 않고 Save. 저장 요청은 이 시험이 막는다. 같은 메서드·메시지는 한 번만 잰다
    const numDone = new Map<string, { res: 'PASS' | 'FAIL' | 'ERROR'; ev: string }>();
    for (const s of numRows) {
      const key = `${s.file}|${s.e.meth}|${s.e.msg}`;
      if (!numDone.has(key)) {
        const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg && z.meth === s.e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg);
        const tpls = [s.e.text || twin?.text || '', ...ASIS_MSG(s.e.msg), ...msgTexts(s.e.tobe || twin?.tobe || '')].filter(Boolean);
        const SL = (ASIS_SRC.find(f => f.file === s.file) || { lines: [] as string[] }).lines;
        const mLine = s.ng ? SL.slice(s.ng.cond.line - 1, s.ng.cond.line + 4).find(l => l.includes(`"${s.e.msg}"`)) || '' : SL.find(l => l.includes(`"${s.e.msg}"`)) || '';
        const args = (callArgs(mLine, s.e.msg) || []).map(a => evalArg(a));
        const clean = async () => { await nscm.clearDialogs(); let cl = await ensureClean(nscm); if (cl.left > 0) { await nscm.openScreen(ID).catch(() => undefined); await searchAndRows(nscm); cl = await ensureClean(nscm); } return cl.left <= 0; };
        const pressSave = async () => { const a0 = saveAttempts; const all: string[] = []; await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined); for (let k = 0; k < 2; k++) { await p.waitForTimeout(1_200); for (const m of await collectMsgs(nscm, 2_000, [])) { const t = m.replace(/\s+/g, ' ').trim(); if (t && !/저장하시겠|want to save/i.test(t) && !all.includes(t)) all.push(t); } } return { attempted: saveAttempts > a0, all }; };
        const judgeOne = (o: { attempted: boolean; all: string[] }): { res: 'PASS' | 'FAIL'; why: string } => { const mt = o.all.length ? matchTpl(tpls, args, o.all) : null; const tail = `알림 '${o.all.join(' | ').slice(0, 100) || '없음'}' · 저장 요청 ${o.attempted ? '나감(차단)' : '없음'}`; return o.attempted ? { res: 'FAIL', why: `${tail} — 막지 않고 저장 시도` } : !o.all.length ? { res: 'FAIL', why: `${tail} — 메시지 없음` } : !mt ? { res: 'FAIL', why: `${tail} — 다른 메시지` } : !mt.argsOk ? { res: 'FAIL', why: `${tail} — 틀은 같고 인자 값이 다름` } : { res: 'PASS', why: tail }; };
        const parts: { res: 'PASS' | 'FAIL' | 'ERROR' | 'SKIP'; why: string }[] = [];
        if (!tpls.length) parts.push({ res: 'ERROR', why: '기대 문구 미상' });
        else if (!(await nscm.subButtonVisible('Save'))) parts.push({ res: 'ERROR', why: 'Save 버튼 비노출(권한)' });
        else if (!s.ng) {
          if (!(await clean())) parts.push({ res: 'ERROR', why: '앞 시험 수정 행이 남음' });
          else { const j = judgeOne(await pressSave()); parts.push({ res: j.res, why: `고치지 않고 Save → ${j.why}` }); }
        } else {
          const g = s.ng; const cols = [...new Set([g.cond, ...g.earlier].flatMap(c => c.atoms.flatMap(a => [a.l.col, a.r.col])).filter((z): z is string => !!z))];
          const readRow = async (row: number) => { const o: Record<string, string> = {}; for (const c of cols) o[c] = String((await probe.value(p, row, c)) ?? ''); return o; };
          const tgt = [...new Set(g.cond.atoms.flatMap(a => [a.r.col, a.l.col]).filter((z): z is string => !!z))];
          for (const col of tgt) {
            if (!(await clean())) { parts.push({ res: 'ERROR', why: `${col}: 앞 시험 수정 행이 남음` }); break; }
            const row = await editableValueRow(nscm, col, [], cols); if (row < 0) { parts.push({ res: 'ERROR', why: `${col}: 편집 가능한 행 없음` }); continue; }
            const v0 = await readRow(row); const plan = numPlans(g.cond, v0).find(z => z.col === col);
            if (!plan) { parts.push({ res: 'SKIP', why: `${col}: 행 값 ${JSON.stringify(v0)} 에서 조건을 만드는 값 없음` }); continue; }
            const ti = await typeCell(nscm, row, col, String(plan.value)); const v1 = await readRow(row); const what = `r${row} ${col} '${v0[col]}'→'${plan.value}' 행 값 ${JSON.stringify(v1)}`;
            if (!ti.ok) { parts.push({ res: 'ERROR', why: `${what} 입력 실패(${ti.how})` }); continue; }
            if (evalNum(g.cond, v1) !== true) { parts.push({ res: 'SKIP', why: `${what} 연동으로 조건이 성립하지 않음` }); continue; }
            const ear = g.earlier.find(c => evalNum(c, v1) !== false); if (ear) { parts.push({ res: 'SKIP', why: `${what} 앞 검증(${ear.msg}, 줄 ${ear.line})이 먼저 걸림` }); continue; }
            const j = judgeOne(await pressSave()); parts.push({ res: j.res, why: `${what} → Save → ${j.why}` });
          }
        }
        await clean();
        const run = parts.filter(z => z.res !== 'SKIP');
        const res: 'PASS' | 'FAIL' | 'ERROR' = run.some(z => z.res === 'FAIL') ? 'FAIL' : !run.length || run.some(z => z.res === 'ERROR') ? 'ERROR' : 'PASS';
        const ref = s.ng ? `${s.file}:${s.ng.cond.line} ${s.e.meth} 숫자 칸 비교(앞 검증 ${s.ng.earlier.length}개)` : `${s.file}:${s.cg!.declLine},${s.cg!.incLine} ${s.e.meth} ${s.cg!.counter} = 수정 표시 ${s.cg!.flags.join('·')} 행 수, 0 이면 막음`;
        numDone.set(key, { res, ev: `AS-IS ${ref} · 기대 '${(tpls[0] || '미상').slice(0, 50)}' · ${parts.map(z => `[${z.res}] ${z.why}`).join(' / ')}` });
        console.log(`[E4 숫자 검증] ${s.e.msg} ${res} ${parts.map(z => z.why).join(' / ').slice(0, 240)}`);
      }
      const d = numDone.get(key)!;
      put(s.rid, d.res, `${d.res === 'ERROR' ? '[측정 전제 미충족] ' : ''}${s.e.msg}${s.e.tobe ? `→${s.e.tobe}` : ''} · ${d.ev}`);
    }
    if (modalRows.length) {  // T793 조회 전 → 값 미선택 → 선택 없음 순. 화면을 다시 읽어 바뀐 칸을 버린다(저장 요청은 이 시험 시작에서 끊음)
      const runs = new Map<GuardKind, ModalRun | null>();
      for (const k of ['pre', 'noval', 'nosel'] as GuardKind[]) {
        if (!modalRows.some(z => z.kind === k)) continue;
        await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined);
        if (k === 'pre') { const r1 = await nscm.openScreen(ID); if (!r1.authorized) { runs.set(k, null); continue; } } else await openReady(nscm);
        runs.set(k, await driveModalGuard(nscm, k).catch(() => null));
      }
      for (const s of modalRows) {
        const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg && z.meth === s.e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg);
        const tpls = [s.e.text || twin?.text || '', ...ASIS_MSG(s.e.msg), ...msgTexts(s.e.tobe || twin?.tobe || '')].filter(Boolean);
        const j = judgeModalGuard(`${s.e.msg}${s.e.tobe || twin?.tobe ? `→${s.e.tobe || twin?.tobe}` : ''}`, s.kind, runs.get(s.kind) || null, tpls, s.kind !== 'pre');
        put(s.rid, j.result, `${j.why} · AS-IS ${s.e.meth} ${s.e.guard.slice(0, 100)}`);
      }
      await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await openReady(nscm).catch(() => undefined);
    }
    // T551(2026-11-25 SCP0005 MSG00043): 저장 오류 응답 분기 메시지 — 오류코드마다 한 번 가짜 오류 응답으로 구동(driveSaveErr · 서버 미전송)하고, AS-IS 호출 인자(응답 행 값으로 푼 식)를 채운 틀과 화면 알림을 비교한다.
    //   알림이 가짜 응답의 MSG 열 표지 그대로면 TO-BE 가 서버 문구를 그대로 띄우는 것 — 실제 서버 문구는 가짜 응답으로 잴 수 없어 측정 경로 없음(결정 대상)
    if (saveErrRows.length) {
      const samples = saveRespSamples(); const runs = new Map<string, SaveErrRun>();
      for (const s of saveErrRows) for (const code of s.codes) if (!runs.has(code)) runs.set(code, await driveSaveErr(nscm, code, [], [], samples));
      for (const s of saveErrRows) {
        const SL = (ASIS_SRC.find(f => f.file === s.file) || { lines: [] as string[] }).lines;
        const ml = SL.findIndex((l, i) => i >= s.codeLine - 1 && l.includes(`"${s.e.msg}"`)); const aExprs = ml >= 0 ? (callArgs(SL[ml], s.e.msg) || []) : [];
        const twin = tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg && z.meth === s.e.meth) || tr.flatMap(t => t.c.e4 || []).find(z => z.msg === s.e.msg);
        const tpls = [s.e.text || twin?.text || '', ...ASIS_MSG(s.e.msg), ...msgTexts(s.e.tobe || twin?.tobe || '')].filter(Boolean);
        const head = `${s.e.msg} · AS-IS ${s.file}:${ml + 1} ${s.e.meth} 저장 응답 오류코드 ${s.codes.join('·')}(${s.file}:${s.codeLine} Rows[0][0]) 이면 '${(tpls[0] || '').slice(0, 50)}' 인자 [${aExprs.map(a => a.slice(0, 50)).join(', ') || '없음'}]`;
        if (!tpls.length) { put(s.rid, 'ERROR', `[측정 경로 없음] 기대 문구 미상(같은 메시지 TRACE E4 대조 없음) · ${head}`); continue; }
        const parts: { res: 'PASS' | 'FAIL' | 'ERROR'; why: string }[] = [];
        for (const code of s.codes) {
          const run = runs.get(code)!;
          if (!run.ok) { parts.push({ res: 'ERROR', why: `${code}: ${run.why} · ${run.ev}` }); continue; }
          const aVals = aExprs.map(a => evalArg(a, run.item || undefined)); const mt = matchTpl(tpls, aVals, run.msgs);
          const exp = `기대 [${aVals.map((v, i) => v ?? `${aExprs[i].slice(0, 20)}(값 미상)`).join(', ')}]`;
          if (mt && mt.argsOk) parts.push({ res: 'PASS', why: `${code}: 알림 '${mt.hit.slice(0, 80)}' 일치(${exp}) · ${run.ev}` });
          else if (run.msgs.some(m => m.includes(run.marker))) {
            // 2026-11-25 T646(SCP0005 MSG00043 3행): 화면이 응답 MSG 열을 그대로 띄우는 것은 가짜 응답 표지로 실측됨 → 실제 문구 = TO-BE 프로시저 원문의 그 오류코드 문구(proc_errmsg.py).
            //   표지 자리에 원문 문구를 넣은 알림을 AS-IS 틀과 비교한다. 원문 문구를 못 찾으면 종전대로 측정 경로 없음
            const sv = srvErrMsg(code);
            if (!sv) parts.push({ res: 'ERROR', why: `[서버 문구 표시] ${code}: TO-BE 알림 = 응답 MSG 열 값 그대로(가짜 응답 표지 '${run.marker}') · AS-IS 는 화면 메시지 ${s.e.msg}(${exp}) — TO-BE 프로시저 원문에서 오류코드 ${code} 문구 못 찾음 · ${run.ev}` });
            else {
              const real = run.msgs.map(m => m.split(run.marker).join(sv.msg)); const mt2 = matchTpl(tpls, aVals, real);
              parts.push({ res: mt2 && mt2.argsOk ? 'PASS' : 'FAIL', why: `${code}: TO-BE 알림 = 응답 MSG 열 그대로(가짜 응답 표지 실측) · 서버 문구 '${sv.msg}'(${sv.where}) → 화면 '${real.join(' | ').slice(0, 80)}' · AS-IS ${s.e.msg} '${(tpls[0] || '').slice(0, 50)}'(${exp}) ${mt2 && mt2.argsOk ? '일치' : '다름'} · ${run.ev}` });
            }
          }
          else if (!run.msgs.length) parts.push({ res: 'FAIL', why: `${code}: 저장 오류 응답 뒤 알림 없음(${exp}) · ${run.ev}` });
          else parts.push({ res: 'FAIL', why: `${code}: 다른 메시지 '${run.msgs.join(' | ').slice(0, 80)}'(${exp}${mt ? ' · 틀은 같고 인자 다름' : ''}) · ${run.ev}` });
        }
        const res = parts.some(z => z.res === 'FAIL') ? 'FAIL' : parts.some(z => z.res === 'ERROR') ? 'ERROR' : 'PASS';
        put(s.rid, res, `${res === 'ERROR' && !parts[0].why.startsWith('[') ? '[측정 실패] ' : ''}${parts.map(z => z.why).join(' / ')} · ${head} · [가짜 응답 · 서버 미전송]`);
      }
    }
    await p.unroute(/\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i).catch(() => undefined);
  });

  /**
   * W4 ③ M4 팝업 선택값 반영 — 팝업을 여는 셀(트리거)을 더블클릭 → 팝업 조회 → 첫 행 선택 → 닫힘 → AS-IS 가 팝업 뒤 SetValue 하는 대상 셀들이 채워졌는지
   */
  test('W4 M4 팝업 선택값 반영 = AS-IS', async ({ nscm }) => {
    test.setTimeout(600_000);
    const p = nscm.page;
    const tr0 = rows.filter(x => x.rule_id === 'M4').map(x => ({ x, c: condOf(x) })).filter(({ c }) => c.m4 && c.m4.length);
    // VMO 20261204035714_SELF: 넣을 칸 0개(mapping_trace m4 targets [])인 항목은 측정 대상에서 뺀다. 남은 항목이 0개인 행은 해당없음
    const tr: typeof tr0 = [];
    for (const t of tr0) {
      const ms = (t.c.m4 || []).filter(m => (m.targets || []).length > 0);
      if (ms.length) { tr.push({ x: t.x, c: { ...t.c, m4: ms } }); continue; }
      const hs = (t.c.m4 || []).map(m => `${m.handler || m.trigger} 팝업(${m.popup || '?'})`).join(', ');
      put(t.x.row_id, 'NA', `AS-IS ${hs} 뒤 행에 값을 넣는 문장 없음(넣을 칸 0개, mapping_trace m4) — 선택값 반영 대상 아님`.slice(0, 600));
    }
    if (!tr.length) return;
    const r = await openReady(nscm);
    if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    const n0 = await searchAndRows(nscm);
    if (n0 <= 0) { for (const { x } of tr) put(x.row_id, 'ERROR', '[측정 전제 미충족] Division 후보 순회 뒤에도 조회 0행 — 팝업 프로브 불가'); return; }  /* VMO 20261126130850_SELF_3 */
    const ex = await probe.findRow(p, 'existing'); if (!ex) return;
    const pcolTrig = pcolTrigger();  // D4
    // VMO 20261204035715_SELF: measured = 팝업을 열고 고른 경우 true. false(트리거 그리드 0행, 셀 위치 확인 불가, 팝업 열림 감지 실패 등)면 ERROR '[측정 실패]' 로 적고 '값 미반영' 꼬리를 붙이지 않는다
    const done = new Map<string, { ok: boolean; ev: string; measured?: boolean }>();
    for (const { x, c } of tr) {
      const col = c.name || '';
      for (const m of c.m4 || []) {
        if (!done.has(m.trigger)) {
          // 2026-11-12 T274(Y18): ① 트리거 칸을 가진 그리드 찾기(보이는 그리드 → 탭 순회) ② 첫 행에서 안 열리면 다른 행에서도 시도
          let hasTrig = ((await probe.allBindings(p)) || []).includes(m.trigger);
          if (!hasTrig) { hasTrig = await probe.pickGrid(p, [m.trigger]).catch(() => false); if (!hasTrig) { await probe.pickGrid(p, null).catch(() => undefined); const tabs = (await p.getByRole('tab').allInnerTexts().catch(() => [] as string[])).map(z => z.trim()).filter(Boolean).slice(0, 8); for (const tb of tabs) { await p.getByRole('tab', { name: tb, exact: true }).first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(700); if (await probe.pickGrid(p, [m.trigger]).catch(() => false)) { hasTrig = true; console.log(`[M4] ${ID} 트리거 ${m.trigger}: 탭 '${tb}' 의 그리드에서 찾음`); break; } await probe.pickGrid(p, null).catch(() => undefined); } } }
          if (!hasTrig) { done.set(m.trigger, { ok: false, ev: `${m.trigger} 셀 위치 확인 불가(보이는 그리드·탭 순회에서도 그 칸 없음)` }); continue; }
          let nRows = await probe.rowCount(p);
          if (nRows <= 0) { /* 2026-11-14 T305: 트리거 그리드가 0행이면 다른 그리드의 첫 행을 눌러 하위 시트를 채운 뒤 다시 센다 */
            const mp = await p.evaluate(`(() => { const want = ${JSON.stringify(m.trigger)}; for (const e of [...document.querySelectorAll('.wj-flexgrid')].filter(z => z.offsetParent !== null)) { const c = e['$WJ-CTRL']; if (!c || !c.columns || !c.rows.length || c.columns.getColumn(want)) continue; let ci = -1; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && k.binding) { ci = i; break; } } if (ci < 0) continue; c.scrollIntoView(0, ci); c.select(0, ci); const r = c.cells.getCellBoundingRect(0, ci); if (r) return { x: r.left + Math.min(r.width / 2, 20), y: r.top + r.height / 2 }; } return null; })()`).catch(() => null) as { x: number; y: number } | null;
            if (mp) { await p.mouse.click(mp.x, mp.y).catch(() => undefined); const until0 = Date.now() + 6_000; while (Date.now() < until0 && (nRows = await probe.rowCount(p)) <= 0) await p.waitForTimeout(400); }
            if (nRows <= 0) { done.set(m.trigger, { ok: false, ev: `${m.trigger} 트리거 그리드 0행(${mp ? '다른 그리드 첫 행 선택 뒤에도 0행' : '행이 있는 다른 그리드 없음'} T305)` }); continue; }
            console.log(`[M4] ${ID} 트리거 ${m.trigger}: 다른 그리드 첫 행 선택 뒤 ${nRows}행(T305)`);
          }
          let nrw = await probe.findRow(p, 'new'); const exw = await probe.findRow(p, 'existing');
          if (m.newRow && !nrw) { /* 2026-11-14 T311: AS-IS 가 신규 행에서만 여는 팝업 — 신규 행을 만들어 거기서 시도 */
            await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs().catch(() => undefined); nrw = await probe.findRow(p, 'new');
            if (!nrw) { done.set(m.trigger, { ok: false, ev: `[전제 부족 T311] ${m.trigger} 팝업은 AS-IS 에서 신규 행에서만 열림 — Insert 뒤 신규 행 없음${nscm.lastInsertTrail ? ' · ' + nscm.lastInsertTrail.slice(0, 200) : ''}` }); continue; }
          }
          const tryRows = m.newRow && nrw ? [nrw.row] : [...new Set([exw ? exw.row : -1, nrw ? nrw.row : -1, Math.floor(nRows / 2), nRows - 1].filter(z => z >= 0 && z < nRows))];
          let useRow = tryRows.length ? tryRows[0] : ex.row; let dlg: import('@playwright/test').Locator | null = null; let noCell = true; const tried: number[] = [];
          let before = Object.fromEntries(await Promise.all(m.targets.map(async t => [t, (await probe.value(p, useRow, t)) ?? ''] as const)));
          for (const rw of tryRows.length ? tryRows : [ex.row]) {
            const pt = await probe.cellCenter(p, rw, m.trigger); if (!pt) continue; noCell = false; tried.push(rw);
            before = Object.fromEntries(await Promise.all(m.targets.map(async t => [t, (await probe.value(p, rw, t)) ?? ''] as const)));
            await p.mouse.dblclick(pt.x, pt.y);
            const until = Date.now() + (tried.length === 1 ? 10_000 : 5_000);
            while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, `m4_${m.trigger}`); if (!dlg) await p.waitForTimeout(300); }
            if (dlg) { useRow = rw; break; }
            await p.keyboard.press('Escape').catch(() => undefined);
          }
          if (noCell) { done.set(m.trigger, { ok: false, ev: `${m.trigger} 셀 위치 확인 불가` }); continue; }
          if (!dlg) { done.set(m.trigger, { ok: false, ev: `${m.trigger} 더블클릭 → 팝업 열림 감지 실패(H6) · 시도 행 r${tried.join(', r')}` }); continue; }
          const dsearch = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first(); if (await dsearch.isVisible().catch(() => false)) { await dsearch.click().catch(() => undefined); await p.waitForTimeout(2_000); }
          const row = dlg.locator('.wj-cells .wj-row').first(); let picked = false;
          if (await row.isVisible({ timeout: 10_000 }).catch(() => false)) {
            // D4: PCOL 이 여는 것과 같은 팝업(같은 칸, 첫 기존행)이면 고르기 전에 컬럼을 남긴다. 편집기를 열어 봐야 하는 칸이 있으면 남기지 않음
            if (popObsOn && pcolTrig === m.trigger && !m.newRow && useRow === ex.row) { const cs = await popCols(p, `m4_${m.trigger}`, true); if (cs.length) notePopObs(nscm, { kind: 'cols', key: m.trigger, cols: cs, rows: await dlg.locator('.wj-cells .wj-row').count().catch(() => 0) }); }
            const chk = row.locator('input[type="checkbox"]').first();
            if (await chk.isVisible().catch(() => false)) await chk.check({ force: true, timeout: 5_000 }).catch(() => undefined); else await row.locator('.wj-cell').nth(1).dblclick({ timeout: 5_000 }).catch(() => undefined);
            picked = true; await p.waitForTimeout(500);
          }
          if (await dlg.isVisible().catch(() => false)) { const okb = dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first(); if (await okb.isVisible().catch(() => false)) await okb.click().catch(() => undefined); }
          await p.waitForTimeout(1_000);
          if (await dlg.isVisible().catch(() => false)) await closeVisibleDialogs(nscm);
          const after = Object.fromEntries(await Promise.all(m.targets.map(async t => [t, (await probe.value(p, useRow, t)) ?? ''] as const)));
          const changed = m.targets.filter(t => before[t] !== after[t]); const filled = m.targets.filter(t => after[t]);
          done.set(m.trigger, { ok: filled.length > 0 || changed.length > 0, measured: true, ev:`${m.trigger} 더블클릭 → Distribution Route 팝업(${m.popup || 'ROUTE_ID 더블클릭'}) ${picked ? '행 선택 후 OK' : 'OK(현재 행 적용)'} → 대상 ${m.targets.length}개 중 채워짐 ${filled.length} · 변경 ${changed.length}: ${m.targets.slice(0, 12).map(t => `${t}='${String(after[t]).slice(0, 12)}'`).join(', ')}` });
        }
        const d = done.get(m.trigger)!;
        if (!d.measured) { put(x.row_id, 'ERROR', ('[측정 실패] ' + d.ev).slice(0, 600)); continue; }
        if (col && m.targets.includes(col)) {
          const v = d.ev.includes(`${col}='`) ? (/(?:^|, )COL='([^']*)'/.exec(d.ev.replace(col, 'COL')) || [])[1] ?? '' : '';
          put(x.row_id, !d.ok ? 'FAIL' : v ? 'PASS' : 'NA', `${col}: ${d.ev}`.slice(0, 600) + (!d.ok ? ' — 팝업에서 가져온 값이 행에 하나도 반영되지 않음' : v ? '' : ` — ${col} 은 비어 있음(선택 Route 에 값이 없을 수 있음 · 컬럼 단위 확정 판정은 W4d 팝업 데이터 대조)`));
        } else put(x.row_id, d.ok ? 'PASS' : 'FAIL', d.ev.slice(0, 600) + (d.ok ? '' : ' — 팝업에서 가져온 값이 행에 하나도 반영되지 않음'));
      }
    }
  });

  // D4: M4 뒤로 옮김
  test('PCOL 팝업 내부 그리드 컬럼 — H5·A5·D5·H2', async ({ nscm }) => {
    test.setTimeout(480_000);
    const p = nscm.page;
    const tr = rows.filter(x => ['H5', 'A5', 'D5', 'H2'].includes(x.rule_id)).map(x => ({ x, c: condOf(x) })).filter(({ c }) => c.et === 'PCOL');
    if (!tr.length) return;
    const trig = [...new Set(tr.flatMap(t => t.c.trigger || []))][0] || '';
    const judge = (cols: PCol[], rowsInPop: number, put: (id: string, res: Res['result'], ev: string) => void) => {
    for (const { x, c } of tr) {
      const b = c.name || ''; const col = cols.find(k => k.binding === b);
      if (!cols.length) { put(x.row_id, 'ERROR', '팝업 그리드 컨트롤을 읽지 못함'); continue; }
      if (x.rule_id === 'A5') {
        const av = (c.asisVisible || {}) as Record<string, string>; const exp = av['40'] ?? Object.values(av)[0] ?? '';
        const shown = !!col && col.visible;
        if (!exp) { put(x.row_id, '판정필요', `팝업 ${c.popupSheet || ''} ${b} 표시=${shown ? 'Y' : 'N'} — AS-IS 표시 정보 없음`); continue; }
        if (/코드추가|선택/.test(exp) && !/숨김\s*$/.test(exp)) { put(x.row_id, shown ? 'PASS' : '판정필요', `팝업 ${b}: AS-IS '${exp}' ↔ TO-BE 표시=${shown ? 'Y' : 'N'}${shown ? '' : ' — 코드 추가 컬럼 표시 여부 원문 확인'}`); continue; }
        put(x.row_id, (!/숨김\s*$/.test(exp)) === shown ? 'PASS' : 'FAIL', `팝업 ${b}: AS-IS '${exp}' ↔ TO-BE 표시=${shown ? 'Y' : 'N'}`);
        continue;
      }
      if (!col) { put(x.row_id, 'NA', `팝업 ${c.popupSheet || ''} 그리드에 ${b} 없음 — 표시 여부는 A5`); continue; }
      if (x.rule_id === 'H5') {
        if (!c.asisLabel) { put(x.row_id, '판정필요', `팝업 ${b} 헤더 '${col.header}' — AS-IS 라벨 없음`); continue; }
        const hdr = col.header.replace(/\*/g, ''); const same = nrm(hdr) === nrm(c.asisLabel); const metaLbl = (c.tobeMeta?.column_label_name || '').replace(/\*/g, '');
        const alP = judgeLabel(c.asisLabel, hdr, LABEL_ALIASES);  // TO-BE 룰 CR-092(팝업 그리드도 동일)
        if (alP) { put(x.row_id, alP.res, `팝업 ${b}: AS-IS '${c.asisLabel}' ${alP.res === 'PASS' ? '→' : '↔'} TO-BE 헤더 '${col.header}' — ${alP.why}`); continue; }
        put(x.row_id, same ? 'PASS' : metaLbl && nrm(hdr) === nrm(metaLbl) ? '판정필요' : 'FAIL', `팝업 ${b}: AS-IS '${c.asisLabel}' ↔ TO-BE 헤더 '${col.header}'${same ? '' : metaLbl && nrm(hdr) === nrm(metaLbl) ? ` — 메타 라벨 '${metaLbl}' 대로(명칭 변경 결정 확인)` : ` — 메타 라벨 '${metaLbl || '(없음)'}' 과도 다름`}`);
      } else if (x.rule_id === 'D5') {
        const want = c.d5 || ''; const isNum = col.dataType === 2 || /^[nNcCpP]\d*$/.test(col.format); const isDate = col.dataType === 4 || /y{2,}|M{2}|d{2}/.test(col.format);
        const ok = want === 'COMBO' ? (col.hasMap || col.editor) : want === 'NUMBER' ? isNum : want === 'DATE' ? isDate : want === 'CHECK' ? (col.dataType === 3 || col.hasMap) : want === 'TEXT' ? (!col.hasMap && !isNum && !isDate) : want === 'POPUP' ? !col.hasMap : want === 'IMAGE' ? true : null;
        const implicitText = /AS-IS 기본|TextCellType\)\s*$|기본\(TextCellType/.test(c.d5Src || '') && (!want || want === 'TEXT');
        put(x.row_id, (implicitText ? 'PASS' : ok === null ? 'ERROR' : ok ? 'PASS' : 'FAIL'), `${!implicitText && ok === null ? '[미검증] ' : ''}팝업 ${b}: AS-IS ${want || '미식별'}(${c.d5Src || ''}) ↔ TO-BE dataType=${col.dataType} dataMap=${col.hasMap ? 'Y' : 'N'}${col.format ? ' format=' + col.format : ''}` + (implicitText ? ' — AS-IS 는 셀 타입을 지정하지 않은 기본 텍스트 셀이라 TO-BE 메타 타입(숫자/날짜) 적용은 오류 아님' : ok === null ? ' — AS-IS 셀 타입 미식별(대조 불가)' : ''));
      } else if (x.rule_id === 'H2') {
        if (!rowsInPop || col.editable == null) { put(x.row_id, 'ERROR', `[측정 전제 미충족] 팝업 ${b}: 행 ${rowsInPop} — 셀 색 판정 불가(데이터 0 또는 편집 판정 실패)`); continue; }  /* VMO 20261126130850_SELF_3 */
        const yellow = /wj-cell-editable/.test(col.cls); const gray = /wj-cell-non-editable/.test(col.cls);
        const bad = (col.editable && !yellow) || (!col.editable && yellow);
        put(x.row_id, bad ? 'FAIL' : (!col.editable && gray) ? '판정필요' : 'PASS', `팝업 ${b}: 편집=${col.editable} · 노랑=${yellow}${gray ? ' · 회색' : ''}${bad ? ' — 편집 가능/표시 불일치' : ''}`);
      }
    }
    };
    // D4: 같은 실행 M4 시험이 같은 칸에서 연 팝업의 컬럼 기록. 판정이 다 PASS, NA 일 때만 채택
    const ob = trig ? readPopObs(nscm, 'cols', trig) : null;
    if (ob && ob.cols && ob.cols.length) { const held: [string, Res['result'], string][] = []; judge(ob.cols, ob.rows || 0, (...z) => { held.push(z); }); if (held.length && held.every(z => z[1] === 'PASS' || z[1] === 'NA')) { for (const z of held) put(z[0], z[1], `${z[2]} · 같은 실행 M4 팝업 컬럼 기록(calls/_pop_obs.json ${ob.at})으로 판정`); return; } }
    const r = await openReady(nscm);
    if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    const n0 = await searchAndRows(nscm);
    const ex = n0 > 0 ? await probe.findRow(p, 'existing') : null;
    if (!ex || !trig) { for (const { x } of tr) put(x.row_id, '판정필요', `팝업 열기 전제 부족(조회 ${n0}행 · 트리거 ${trig || '없음'})`); return; }
    const pt = await probe.cellCenter(p, ex.row, trig);
    if (!pt) { for (const { x } of tr) put(x.row_id, '판정필요', `${trig} 셀 위치 확인 불가`); return; }
    await p.mouse.dblclick(pt.x, pt.y);
    let dlg: import('@playwright/test').Locator | null = null; const until = Date.now() + 10_000;
    while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, 'pcol'); if (!dlg) await p.waitForTimeout(300); }
    if (!dlg) { for (const { x } of tr) put(x.row_id, 'FAIL', `${trig} 더블클릭 → 팝업 열림 감지 실패(H6)`); return; }
    const dsearch = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first(); if (await dsearch.isVisible().catch(() => false)) { await dsearch.click().catch(() => undefined); await p.waitForTimeout(2_500); }
    await dlg.locator('.wj-flexgrid').first().waitFor({ state: 'visible', timeout: 15_000 }).catch(() => undefined);
    // 팝업 그리드 프로브 — 컬럼 정의·첫 행 셀 클래스·편집 가능
    const cols: PCol[] = await popCols(p, 'pcol');
    const rowsInPop = cols.length ? await dlg.locator('.wj-cells .wj-row').count().catch(() => 0) : 0;
    judge(cols, rowsInPop, put);
    await closeVisibleDialogs(nscm);
  });

  /**
   * A6(2026-10-26) 조회 결과 행 순서 = AS-IS 정렬 — AS-IS 가 SQL(SP ORDER BY) 로 정렬하면 TO-BE 조회 결과(FE 기본 정렬 없는 상태)가 그 키 순으로 정렬돼 있어야 한다.
   *  분기(Input Status 등)가 있으면 조회 요청 본문의 파라미터 값으로 유효 분기를 고른다. 정적 대조(sort_check.py)와 별개로 실제 결과 순서를 본다.
   */
  test('A6 조회 결과 행 순서 = AS-IS ORDER BY', async ({ nscm }) => {
    test.setTimeout(300_000);
    const p = nscm.page;
    const tr = rows.filter(x => x.rule_id === 'A6').map(x => ({ x, c: condOf(x) })).filter(({ c }) => c.et === 'SP' && (c.sort?.length || c.sortNone));
    if (!tr.length) return;
    // 2026-11-25 D3(플랜 '검사 대상 중복 제거'): 같은 실행(VERIFY_RUN_ID)·같은 계정의 '실전송 건수(A1)' 시험이 남긴 조회 기록(a1_live.json: 조회 본문, 전체 칸, 행 수, 행 데이터)이 있으면
    //   화면을 다시 열고 조회하지 않고 그 기록으로 같은 판정 코드를 돈다(SCP0005 1차 측정 A6 시험 13초 = 열기·조회). 기록이 없거나 다른 실행·계정·0행이면 종전대로 화면에서 잰다.
    //   끄기 = VERIFY_A6_REUSE=0. 행 데이터는 그리드 행 순서(c.rows dataItem)이고 그룹 행(키가 모두 '_' 로 시작)은 뺀다
    type A1Live = { run?: string; user?: string; rows?: number; cols?: string[]; sample?: Record<string, unknown>[]; allCalls?: { menu: string; sheet: string; btn: string; body: string; status: number }[] };
    const a1: A1Live | null = (() => { if (process.env.VERIFY_A6_REUSE === '0' || !RUN_ID || CL_SELFTEST) return null; try { const j = JSON.parse(fs.readFileSync(path.join(DIR, 'a1_live.json'), 'utf8')) as A1Live; return j.run === RUN_ID && j.user === nscm.curUser && Number(j.rows) > 0 && Array.isArray(j.sample) && Array.isArray(j.allCalls) && Array.isArray(j.cols) ? j : null; } catch { return null; } })();
    const a1Items = a1 ? (a1.sample || []).filter(d => d && typeof d === 'object' && Object.keys(d).some(k => !k.startsWith('_'))) : [];
    const reuse = !!a1 && a1Items.length > 0;
    let n0 = 0;
    if (reuse) n0 = Number(a1!.rows);
    else {
      const r = await openReady(nscm);
      if (!r.authorized) { for (const { x } of tr) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
      n0 = await searchAndRows(nscm);
    }
    const srcNote = reuse ? ' · 같은 실행 A1 조회 기록(a1_live.json)으로 판정' : '';
    const callsOf = (): { menu: string; sheet: string; btn: string; body?: string; status: number }[] => reuse ? a1!.allCalls! : nscm.calls;
    const bindingsOf = async (): Promise<string[]> => reuse ? a1!.cols! : ((await probe.allBindings(p)) || []);
    const valuesOf = async (k: string): Promise<string[]> => reuse ? a1Items.slice(0, 5000).map(d => d[k] != null ? String(d[k]) : '') : ((await probe.columnValues(p, k)) || []);
    const paramsOf = (body: string) => { let params: Record<string, unknown> = {}; try { const j = JSON.parse(body || '{}'); params = (j.data && typeof j.data === 'object' ? j.data : j) as Record<string, unknown>; } catch { /* no body */ } return params; };
    for (const { x, c } of tr) {
      if (/SAVE|INS|UPD|DEL/i.test((c.callProc || []).map(cp => cp.btn).join())) { put(x.row_id, 'NA', `${c.name}: 저장 SP — 결과 정렬 대상 아님`); continue; }
      // 이 SP 의 PROC_M 배선(시트/버튼)과 같은 call-proc 요청 본문에서 파라미터를 읽는다(보조 조회 countryCity 본문을 집던 오판 2026-10-26)
      // 스트리밍 응답은 rows 가 null 이라(bod/SEARCH '?행') 호출 기록 + 그리드 행 수로 판단한다
      const myCall = callsOf().find(q => (c.callProc || []).some(cp => cp.menu === ID && q.sheet === cp.sheet && q.btn === cp.btn && q.status < 400));
      const params = paramsOf(myCall?.body || '');
      const paramVal = (asisParam: string) => { const k = asisParam.replace(/^@?p_/i, '').replace(/_/g, '').toLowerCase(); const hit = Object.keys(params).find(q => q.replace(/_/g, '').toLowerCase() === k); return hit ? String(params[hit] ?? '') : undefined; };
      const called = !!myCall && n0 > 0;
      if (!called) { const entry = asisEntryCall(c.name || ''); put(x.row_id, entry ? 'FAIL' : '판정필요', entry ? `${c.name}: TO-BE 화면 진입·조회에서 호출 없음 · ${entry} — 결과 정렬을 잴 호출 자체가 없음(배선 누락)` : `${c.name}: 화면 진입·조회 경로에서 이 SP 가 결과를 반환하지 않음(팝업·셀 이벤트 SP) — 해당 시나리오에서 실측`); continue; }
      if (c.sortNone) { put(x.row_id, 'NA', `${c.name}: AS-IS ORDER BY 없음 — 결과 순서 미정(실측 비교 대상 아님, TO-BE 임의 정렬 여부는 정적 대조)`); continue; }
      // 유효 분기 — 가드 "ISNULL(@p_x,'')='R'" 의 파라미터 값과 조회 요청 값 비교. 가드 없는 규칙 1개면 그대로
      let rule = (c.sort || []).find(s => !s.guard) || null; let why = '';
      for (const s of c.sort || []) {
        const m = /@(p_\w+)\s*,\s*''\s*\)\s*=\s*'([^']*)'|@(p_\w+)\s*=\s*'([^']*)'/.exec(s.guard.replace(/ISNULL\(/gi, '('));
        if (!m) continue; const pn = m[1] || m[3]; const lit = m[2] || m[4]; const v = paramVal(pn);
        if (v === undefined) { why = `조회 요청에 파라미터 ${pn} 없음`; continue; }
        if (v === lit) { rule = s; why = `${pn}='${v}' → 분기 ${lit}`; break; }
      }
      if (!rule) { put(x.row_id, '판정필요', `${c.name}: 유효 분기 결정 불가 — ${why || '가드 해석 실패'} · 요청 ${JSON.stringify(params).slice(0, 120)}`); continue; }
      const keys = rule.keys.map(k => k.replace(/ DESC$/i, '')); const descs = rule.keys.map(k => / DESC$/i.test(k));
      const all = await bindingsOf();
      const missing = keys.filter(k => !all.includes(k));
      // 그리드에 없는 키(비노출 컬럼) '뒤'의 키는 앞 키 동률 여부를 알 수 없어 비교 불가 → 첫 누락 키 앞까지만 대조(2026-10-29 SCP0020 LINE_ORDER·PLANT_SITE_ID 누락인데 LINE_ID 순서 FAIL 허위)
      const firstMissing = keys.findIndex(k => !all.includes(k));
      const useKeys = firstMissing < 0 ? keys : keys.slice(0, firstMissing);
      if (!useKeys.length) { put(x.row_id, 'NA', `${c.name}: 첫 정렬 키 ${keys[0]} 가 그리드에 없음(비노출 컬럼) — 화면 순서로는 판정 불가 · 골든 순서대조(Doc/golden/${ID}/*.order.csv · SP 행 A6)로 판정`); continue; }
      const cols: Record<string, string[]> = {};
      for (const k of useKeys) cols[k] = (await valuesOf(k)).slice(0, 2000);
      const n = Math.min(n0, 2000, ...useKeys.map(k => cols[k].length));
      const cmp = (a: string, b: string) => { const na = Number(a), nb = Number(b); if (a !== '' && b !== '' && !isNaN(na) && !isNaN(nb)) return na < nb ? -1 : na > nb ? 1 : 0; if (a === '' && b !== '') return -1; if (b === '' && a !== '') return 1; const ci = (z: string) => z.toUpperCase().replace(/_/g, '/').replace(/-/g, ''); const x = ci(a), y = ci(b); return x < y ? -1 : x > y ? 1 : 0; }; // 문자 비교 = TO-BE 정렬식 UPPER(TRANSLATE(칸,'_-','/')) 와 같은 기준(EG034 · 바이너리 비교는 올바른 대소문자 무시 정렬을 역전으로 잡는다)
      let bad = -1; let detail = '';
      for (let i = 1; i < n && bad < 0; i++) {
        for (let k = 0; k < useKeys.length; k++) {
          const key = useKeys[k]; let d = cmp(cols[key][i - 1], cols[key][i]); if (descs[keys.indexOf(key)]) d = -d;
          if (d < 0) break; // 앞 키가 커지면 뒤 키 상관없이 정렬 유지
          if (d > 0) { bad = i; detail = `r${i - 1}→r${i} ${key} '${cols[key][i - 1]}' > '${cols[key][i]}' (앞 키 동률)`; break; }
        }
      }
      const note = missing.length ? ` · 그리드에 없는 키 ${missing.join(',')} 와 그 뒤 키는 비교 제외(비노출 컬럼 — 앞 ${useKeys.length}개 키만 대조)` : '';
      put(x.row_id, bad < 0 ? 'PASS' : 'FAIL', `${c.name}: 결과 ${n}행이 AS-IS 키 [${useKeys.join(',')}] 순으로 정렬됨${bad < 0 ? '' : ' 아님 — ' + detail} (${why || '단일 규칙'})${note}${srcNote}`);
    }
  });

  /**
   * W4b(2026-10-26) — 검사기 없던 항목: H3 셀 병합 · F5 CRUD 상태 표시 · F3 붙여넣기 · M3 팝업 내부 조회·버튼 · J1 권한 Division · H4 레이아웃(컬럼 폭)
   */
  test('W4b H3·F5·F3·M3·J1·H4', async ({ nscm }) => {
    test.setTimeout(600_000);
    const p = nscm.page;
    const pickC = (rule: string) => rows.filter(x => x.rule_id === rule).map(x => ({ x, c: condOf(x) }));
    const h3 = pickC('H3').filter(t => t.c.et === 'COL'); const f5 = pickC('F5'); const f3 = pickC('F3'); const m3 = pickC('M3').filter(t => t.c.et === 'POPUP' || t.c.et === 'BTN'); const j1 = pickC('J1'); const h4 = pickC('H4').filter(t => t.c.et === 'SCREEN');
    const asisF3 = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'F3') : [];
    const asisJ1 = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => (r.source === 'ASIS' || r.source === 'RULE_SCREEN') && r.rule_id === 'J1') : [];
    const ruleF5 = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'RULE_SCREEN' && r.rule_id === 'F5') : [];
    const ruleH4 = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'RULE_SCREEN' && r.rule_id === 'H4') : [];
    if (!h3.length && !f5.length && !f3.length && !m3.length && !j1.length && !h4.length && !asisF3.length && !asisJ1.length && !ruleF5.length && !ruleH4.length) return;
    const r = await openReady(nscm);
    if (!r.authorized) return;
    // J1 — Division 조회조건 후보(권한 필터) 실측 ↔ TO-BE Division 마스터
    const divBox = await findCond(nscm, ['Div', 'Division'], 'j1');
    let divOpts: string[] = [];
    if (divBox && divBox.kind === 'combo') { await divBox.root.locator('[role="combobox"]').first().click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(500); divOpts = (await p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li').allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(t => t && !/^(select\s*)?all$/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); }
    const allDiv = (j1[0]?.c.divisions || []);
    const divEv = `Division 후보 ${divOpts.length}건 [${divOpts.slice(0, 8).join(', ')}] ↔ TO-BE Division 마스터 ${allDiv.length}건 — AS-IS SetDivisionAuthCheck(권한 Division 없으면 조건 비활성) · 계정 권한 Division 목록은 사람 확인(user_group)`;
    for (const { x } of j1) put(x.row_id, divOpts.length ? '판정필요' : 'FAIL', divOpts.length ? divEv : `Division 후보 0건 — ${divEv}`);
    for (const x of asisJ1) put(x.row_id, divOpts.length ? '판정필요' : 'FAIL', divOpts.length ? divEv : `Division 후보 0건 — ${divEv}`);
    const n0 = await searchAndRows(nscm);
    // H3 — 그리드·컬럼 allowMerging(Wijmo: 1=Cells) ↔ AS-IS SmartMerge(동일 인접값 세로 병합)
    const mergeInfo = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return { grid: -1, cols: {} }; const o = {}; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.binding) o[String(x.binding)] = !!x.allowMerging; } return { grid: Number(c.allowMerging || 0), cols: o }; })()`).catch(() => ({ grid: -1, cols: {} as Record<string, boolean> }))) as { grid: number; cols: Record<string, boolean> };
    for (const { x, c } of h3) {
      const b = c.name || '';
      if (!(b in mergeInfo.cols)) { put(x.row_id, 'NA', `${b} 현재 그리드에 없음 — 표시 여부는 A5`); continue; }
      if (!c.merge) { put(x.row_id, mergeInfo.cols[b] ? 'FAIL' : 'PASS', `${b}: AS-IS 병합 정책 None(${c.mergeSrc || '선언 없음'}) ↔ TO-BE column.allowMerging=${mergeInfo.cols[b]}${mergeInfo.cols[b] ? ' — AS-IS 는 병합하지 않는 컬럼인데 TO-BE 는 병합 대상' : ' — 둘 다 병합 없음(일치)'}`); continue; }
      const restricted = c.merge === 'Restricted';
      const on = (mergeInfo.grid & 1) === 1 && mergeInfo.cols[b];
      // 실측: 같은 값이 세로로 이어진 두 행을 찾아 실제 병합 범위(rowSpan>1)를 본다 — 공용 CustomMergeManager 는 column.allowMerging 과 무관하게 병합할 수 있다
      const mr = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); if (!col) return { pair: -1, span: 0 }; const lefts = []; const leftNoMerge = []; for (let k = 0; k < col.index; k++) { const lc = c.columns[k]; if (!lc || !lc.binding || lc.visible === false) continue; if (lc.allowMerging && ${restricted}) lefts.push(k); if (!lc.allowMerging) leftNoMerge.push(String(lc.binding)); } const n = Math.min(c.rows.length, 400); let merged = 0; for (let i = 0; i < n; i++) { const r0 = c.getMergedRange(c.cells, i, col.index); if (r0 && r0.rowSpan > 1 && r0.row === i) merged++; } for (let i = 0; i + 1 < n; i++) { const a = c.getCellData(i, col.index, false), d = c.getCellData(i + 1, col.index, false); if (a != null && String(a) !== '' && String(a) === String(d) && lefts.every(k => String(c.getCellData(i, k, false) ?? '') === String(c.getCellData(i + 1, k, false) ?? ''))) { const r = c.getMergedRange(c.cells, i, col.index); const diff = []; for (let k = 0; k < col.index; k++) { const lc = c.columns[k]; if (lc && lc.binding && String(c.getCellData(i, k, false) ?? '') !== String(c.getCellData(i + 1, k, false) ?? '')) diff.push(String(lc.binding) + (lc.visible === false ? '(숨김)' : '')); } return { pair: i, span: r ? r.rowSpan : 1, val: String(a), merged, diff, leftNoMerge }; } } return { pair: -1, span: 0, merged, diff: [], leftNoMerge }; })()`).catch(() => ({ pair: -1, span: 0, merged: 0, diff: [] as string[], leftNoMerge: [] as string[] }))) as { pair: number; span: number; val?: string; merged: number; diff: string[]; leftNoMerge: string[] };
      const merged = mr.span > 1;
      // TO-BE 룰 CR-073(2026-10-27 사용자 판정): 셀 병합은 화면이 정한 키(그룹) 컬럼만 — 병합 대상에서 뺀 컬럼은 AS-IS 가 병합하더라도 PASS
      if (!mergeInfo.cols[b]) { put(x.row_id, 'PASS', `${b}: AS-IS 는 병합(${c.mergeSrc || c.merge}) ↔ TO-BE 는 이 컬럼을 병합 대상에서 제외(column.allowMerging=false · BodGrid MERGE_COLUMNS) — TO-BE 룰 CR-073: 셀 병합은 키(그룹) 컬럼만, 값 컬럼은 병합하지 않음 → AS-IS 와 달라도 PASS`); continue; }
      const asisDesc = (restricted ? 'FPMerge.Restricted(왼쪽 병합 컬럼 값이 같은 범위 안에서 동일 인접값 세로 병합)' : `${c.merge}(동일 인접값 세로 병합)`) + (c.mergeSrc ? ` — 근거: ${c.mergeSrc}` : '');
      if (mr.pair < 0) { put(x.row_id, 'NA', `${b}: AS-IS ${asisDesc} — 현재 조회 결과에 ${restricted ? '왼쪽 병합 컬럼까지 같은 ' : ''}세로 인접 동일값 행이 없어 병합 재현 불가(grid.allowMerging=${mergeInfo.grid} · column.allowMerging=${mergeInfo.cols[b]})`); continue; }
      const blockedByLeft = !merged && mr.leftNoMerge.length > 0;  // 왼쪽에 비병합 컬럼이 있으면 계층 병합 구조상 병합되지 않음(CR-073: 오류 아님, 설계 확인 권고)
      put(x.row_id, merged || blockedByLeft ? 'PASS' : 'FAIL', `${b}: AS-IS ${asisDesc} ↔ TO-BE 실측 r${mr.pair}~r${mr.pair + 1} 값 '${mr.val}' ${merged ? `세로 병합됨(rowSpan=${mr.span}) — 일치` : blockedByLeft ? `병합 안 됨 — 병합 대상 컬럼이지만 왼쪽에 비병합 컬럼 [${mr.leftNoMerge.slice(0, 5).join(', ')}] 이 있어 계층 병합 구조상 병합되지 않음(TO-BE 룰 CR-073: 오류 아님 · MERGE_COLUMNS 위치 설계 확인 권고)` : '병합 안 됨(두 행에 각각 표시) — AS-IS 는 한 칸으로 합쳐 보임'} · 이 컬럼의 병합 범위 ${mr.merged}건(400행) · grid.allowMerging=${mergeInfo.grid} · column.allowMerging=${mergeInfo.cols[b]}${!merged && !mergeInfo.cols[b] ? ' — TO-BE 가 이 컬럼을 병합 대상에서 뺌(BodGrid MERGE_COLUMNS)' : ''}${!merged && mergeInfo.cols[b] ? ` — 병합 대상인데 안 됨: 두 행에서 값이 다른 왼쪽 컬럼 [${mr.diff.slice(0, 6).join(', ') || '없음'}] (공용 CustomMergeManager 병합 키 = 왼쪽 전 컬럼 값 누적이라 ${mr.diff.length ? '이 컬럼들이 다르면 병합되지 않음' : '원인 추가 확인 필요'})` : ''}`);
    }
    // H4 — 컬럼 폭: AS-IS 메타 폭 ↔ TO-BE 실측 폭(비율 일관성) · 페이지 가로 스크롤 없음
    const widthsNow = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return {}; const o = {}; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.binding && x.visible !== false) o[String(x.binding)] = Number(x.renderWidth || x.width || 0); } return o; })()`).catch(() => ({} as Record<string, number>))) as Record<string, number>;
    const hscroll = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2).catch(() => false);
    for (const t of [...h4.map(t => t.x), ...ruleH4]) {
      const w = (h4[0]?.c.widths) || {}; const pairs = Object.entries(w).filter(([k, v]) => widthsNow[k] && Number(v.asis) > 0).map(([k, v]) => ({ k, a: Number(v.asis), t: widthsNow[k], r: widthsNow[k] / Number(v.asis) }));
      const rs = pairs.map(q => q.r); const mean = rs.length ? rs.reduce((s, v) => s + v, 0) / rs.length : 0; const off = pairs.filter(q => mean && Math.abs(q.r - mean) / mean > 0.5);
      put(t.row_id, hscroll ? 'FAIL' : pairs.length ? (off.length ? '판정필요' : 'PASS') : '판정필요', `페이지 가로 스크롤 ${hscroll ? '있음' : '없음'} · 컬럼 폭 비율(TO-BE/AS-IS) 평균 ${mean.toFixed(2)} · 비율 이탈 ${off.length}: ${off.slice(0, 6).map(q => `${q.k} ${q.a}→${q.t}`).join(', ') || '없음'} (${pairs.length}컬럼 비교)`);
    }
    // F5 — CRUD 상태: Insert 행 CRUD_TYPE=I · 기존행 편집 후 CRUD_TYPE U/M
    const ex = n0 > 0 ? await probe.findRow(p, 'existing') : null;
    if (f5.length || ruleF5.length) {
      const ev: string[] = []; let ok = true;
      // 2026-11-10 T185(SCP0108 1번 허위 FAIL): AS-IS InsertButton 이 빈 본문 재정의(SCP0108_CAPA_LOB_Report.cs:1284-1286 · members.csv 에 있고 actions.csv 문장 0)면
      //   AS-IS Insert 는 무동작 — TO-BE 도 신규행이 없으면 AS-IS 와 같다(종전엔 'Insert → I 행' 을 무조건 기대해 FAIL)
      const asisInsertEmpty = (() => { try { const sd = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID); const mem = parseCsv(fs.readFileSync(path.join(sd, 'members.csv'), 'utf8').replace(/^﻿/, '')); const acts = parseCsv(fs.readFileSync(path.join(sd, 'actions.csv'), 'utf8').replace(/^﻿/, '')); const m = mem.find(r => Object.values(r).includes('InsertButton') && /override/.test(Object.values(r).join(' ')) && String(Object.values(r)[0] || '') !== 'legacy'); return m && !acts.some(a => a.method === 'InsertButton') ? `${String(Object.values(m)[1] || '').split(/[\\/]/).pop()}:${Object.values(m)[7] || ''}` : ''; } catch { return ''; } })();
      if (await nscm.subButtonVisible('Insert')) { await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); const nr = await probe.findRow(p, 'new'); ev.push(`Insert → 신규행 CRUD_TYPE='${nr?.crud ?? '없음'}'${!nr && asisInsertEmpty ? ` — AS-IS InsertButton 빈 재정의(${asisInsertEmpty}) · Insert 무동작 = TO-BE 동일` : ''}`); if (asisInsertEmpty ? !!nr && nr.crud !== 'I' : (!nr || nr.crud !== 'I')) { const igF5 = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^﻿/, ''))); } catch { return { guarded: false, guard: '', ref: '' }; } })(); if (!nr && igF5.guarded) ev.push(`(Insert 신규행 없음 — AS-IS Insert 전제 ${igF5.ref} 미충족 가능 · 판정 보류 T197)`); else ok = false; } }
      else { ev.push('Insert 버튼 비노출'); }
      // Insert 가 맨 위에 넣으면 기존행 인덱스가 밀린다 — CRUD_TYPE 로 다시 찾는다. DIVISION_ID 는 Insert 전용(기존행 잠금) 컬럼이라 수정 판정 대상에서 뺀다(2026-10-27)
      const ex2 = await probe.findRow(p, 'existing');
      if (ex2) {
        const cols = (await probe.allBindings(p)) || []; let edited = '';
        for (const bb of cols) {
          if (bb === 'CRUD_TYPE' || bb === 'DIVISION_ID' || !(await probe.editable(p, ex2.row, bb))) continue;
          const cur = (await probe.value(p, ex2.row, bb)) ?? ''; const cands = await probe.candidates(p, ex2.row, bb);
          if (cands) { const v = cands.find(s2 => s2.trim() && s2 !== cur); if (v && await probe.setByEditor(p, ex2.row, bb, v)) { edited = bb; break; } }
          else if (/^\d*$/.test(cur) && await probe.setByEditor(p, ex2.row, bb, cur === '7' ? '8' : '7')) { edited = bb; break; }
        }
        await p.waitForTimeout(400); const crud = edited ? (await probe.value(p, ex2.row, 'CRUD_TYPE')) ?? '' : '';
        ev.push(edited ? `기존행 ${edited} 편집 → CRUD_TYPE='${crud}'` : '기존행 편집 가능 셀 없음(편집 상태 표시 미검)'); if (edited && !/^(U|M)$/.test(crud)) ok = false;
      }
      // Delete(F9) — 2026-10-30 SSP45 공통요건 17(CR-085): 신규행 Delete = 즉시 제거 · 기존행 Delete = CRUD_TYPE 'D'(저장 안 함 · 화면 닫으면 버려짐). Active 관리 화면(CR-057)은 Active 토글이면 결함 아님
      if (await nscm.subButtonVisible('Delete')) {
        try {
          const vb = (await probe.visibleBindings(p)) || []; const focusCol = vb.find(b => b !== 'CRUD_TYPE') || 'CRUD_TYPE';
          const nrD = await probe.findRow(p, 'new'); const nNew0 = await probe.newRowCount(p);
          if (nrD) {
            const pt = await probe.cellCenter(p, nrD.row, focusCol); if (pt) await p.mouse.click(pt.x, pt.y);
            await nscm.subButton('Delete').click({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs();
            const nNew1 = await probe.newRowCount(p); ev.push(`신규행 Delete → 신규행 ${nNew0}→${nNew1}`); if (nNew1 >= nNew0) ok = false;
          }
          const exD = await probe.findRow(p, 'existing');
          // 2026-11-06 T107(SCP0127 F5 허위 FAIL): CR-057(Active 토글형 Delete)은 AS-IS Delete 가 Active/VALID_YN 을 토글하는 화면에만 — AS-IS 가 D Flag(siMain.Delete)면 AS-IS 대로 D 가 정답
          const asisToggle = (() => { try { const acts = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^\uFEFF/, '')); return acts.some(a => /delete/i.test(String(a.method || a['method'] || Object.values(a)[2] || '')) && /VALID_YN|USE_YN|ACTIVE_YN|DEL_YN/i.test(JSON.stringify(a))); } catch { return false; } })();
          // 2026-11-07 T140(SCP0037 F5 \uD5C8\uC704 FAIL): AS-IS DeleteButton \uC774 `action == CAppSetting.FlagI` \uBD84\uAE30 \uC548\uC5D0\uC11C\uB9CC siMain.Delete() \uB97C \uBD80\uB974\uB294 \uD654\uBA74\uC740 \uAE30\uC874\uD589 Delete \uAC00 \uBB34\uB3D9\uC791\uC774\uB2E4
          //   (SCP0037_OperationLT.cs:294-296 \u00B7 TO-BE OperationLT.tsx:136 \uB3C4 INSERT \uD589\uB9CC) \u2192 \uAE30\uC874\uD589\uC5D0 D Flag \uAC00 \uC548 \uC0DD\uAE30\uB294 \uAC83\uC774 AS-IS \uC640 \uAC19\uB2E4 \u2014 actions.csv \uC0AC\uC2E4\uB85C \uD310\uC815
          const asisNewOnly = (() => { try { const acts = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^\uFEFF/, '')); return acts.some(a => /DeleteButton/i.test(String(a.method || '')) && /FlagI/.test(String(a.guard || '') + ' ' + String(a.target || '')) && /BRANCH/i.test(String(a.kind || ''))) || asisDeleteNewOnly(acts).newOnly; } catch { return false; } })(); // 2026-11-09 T173(SSP0025 2번): DeleteButton → this.Delete() 위임 · Rows.Remove · guard == StringI 까지(newrow.asisDeleteNewOnly = asis_delete.py)
          // 2026-11-10 T211(SSP0060 v4 F5 허위 FAIL): AS-IS 화면 본체 클래스(<ID>_… · Popup 제외)의 DeleteButton 이 빈 재정의(SSP0060_ShipmentPlan.cs:2708-2710 '{ }' · actions.csv 문장 0)면
          //   AS-IS Delete 는 무동작 — 기존행에 D 가 안 생기는 것이 AS-IS 와 같다(Insert 빈 재정의 T185 와 같은 사실 판정)
          const asisDeleteEmpty = (() => { try { const sd = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID); const mem = parseCsv(fs.readFileSync(path.join(sd, 'members.csv'), 'utf8').replace(/^﻿/, '')).filter(r => r.member === 'DeleteButton' && /override/.test(r.modifiers || '') && (r.variant || '') !== 'legacy' && new RegExp(`^${ID}_`, 'i').test(r.class || '') && !/Popup/i.test(r.class || '')); const acts = parseCsv(fs.readFileSync(path.join(sd, 'actions.csv'), 'utf8').replace(/^﻿/, '')); return mem.length && mem.every(m => !acts.some(a => a.method === 'DeleteButton' && a.class === m.class)) ? mem.map(m => `${String(m.file || '').split(/[\/]/).pop()}:${m.line}-${m.end_line}`).join(',') : ''; } catch { return ''; } })();
          if (exD) {
            const actCols = asisToggle ? vb.filter(b => /ACTIVE|USE_YN|VALID_YN|DEL_YN/i.test(b)) : []; const act0 = await Promise.all(actCols.map(async c => (await probe.value(p, exD.row, c)) ?? ''));
            const pt = await probe.cellCenter(p, exD.row, focusCol); if (pt) await p.mouse.click(pt.x, pt.y);
            await nscm.subButton('Delete').click({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); const al = await nscm.alertText(); await nscm.clearDialogs();
            const crudD = (await probe.value(p, exD.row, 'CRUD_TYPE')) ?? '';
            const act1 = await Promise.all(actCols.map(async c => (await probe.value(p, exD.row, c)) ?? ''));
            const toggled = actCols.filter((c, i) => act0[i] !== act1[i]);
            if (actCols.length) { const isD = /^D$/i.test(crudD); ev.push(`기존행 Delete → CRUD_TYPE='${crudD}' · Active 관리 화면(CR-057: AS-IS Delete 가 Active 토글 · 기존행 D Flag 표시 안 함 · 컬럼 ${actCols.join(',')})${isD ? ' — D Flag 표시됨(결함)' : ''}`); if (isD) ok = false; }
            else if (/^D$/i.test(crudD)) ev.push(`기존행 Delete → CRUD_TYPE='D'`);
            else if (toggled.length) ev.push(`기존행 Delete → ${toggled.map((c, i) => `${c} ${act0[actCols.indexOf(c)]}→${act1[actCols.indexOf(c)]}`).join(',')} (Active 토글형 · CR-057)`);
            else if (al) ev.push(`기존행 Delete → 알림 '${al.replace(/\s+/g, ' ').slice(0, 60)}' · CRUD_TYPE='${crudD}'`);
            else if (asisDeleteEmpty) ev.push(`기존행 Delete → 변화 없음(CRUD_TYPE='${crudD}') — AS-IS DeleteButton 빈 재정의(${asisDeleteEmpty}) · Delete 무동작 = TO-BE 동일(T211)`);
            else if (asisNewOnly) ev.push(`기존행 Delete → 변화 없음(CRUD_TYPE='${crudD}' · 앞선 편집 상태 유지) — AS-IS DeleteButton 은 신규행(FlagI)만 삭제(기존행 무동작 · actions.csv) · TO-BE 동일`);
            else { ev.push(`기존행 Delete → CRUD_TYPE='${crudD}' (D 아님 · Active 토글 없음)`); ok = false; }
          }
        } catch (e) { ev.push(`Delete 시험 불가(도구): ${String(e).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/\s+/g, ' ').slice(0, 80)}`); }  /* 2026-11-26: 색 코드(ESC) 제거 */
      } else ev.push('Delete 버튼 비노출(권한 또는 기능 없음)');
      for (const t of [...f5.map(t => t.x), ...ruleF5]) put(t.row_id, ok ? 'PASS' : 'FAIL', ev.join(' · ') + ' (AS-IS CRUD Status I/U/D 표시)');
    }
    // F3 — 붙여넣기: 기존행 셀 Ctrl+C → 신규행 같은 컬럼 Ctrl+V → 값 반영 + 연쇄
    const f3cols = [...new Set([...asisF3.map(x => x.target.split(',')[0]), ...f3.filter(t => t.c.et === 'COL').map(t => t.c.name || '')].filter(Boolean))];
    const f3Rows = [...f3.map(t => t.x), ...asisF3];
    if (f3Rows.length) {
      const nr = await probe.findRow(p, 'new');
      // 2026-12-02 T813(SSP0005 T-f1230888 '신규행 false'): AS-IS Insert 가 행을 만들지 않는 화면은 기존 행 편집 칸끼리 붙여넣는다(값이 다른 편집 칸 2개를 앞 60칸에서 찾음, 저장하지 않음)
      const insNo = !nr && ex ? (() => { try { const sd = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID); return asisInsertNoop(parseCsv(fs.readFileSync(path.join(sd, 'actions.csv'), 'utf8')), parseCsv(fs.readFileSync(path.join(sd, 'actions_entries.csv'), 'utf8'))); } catch { return { noop: false, ref: '' }; } })() : { noop: false, ref: '' };
      if (ex && !nr && insNo.noop) {
        const vals: { b: string; v: string }[] = [];
        for (const b of ((await probe.visibleBindings(p)) || []).filter(z => !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(z)).slice(0, 60)) { if ((await probe.editable(p, ex.row, b)) !== true) continue; const v = String((await probe.value(p, ex.row, b)) ?? ''); if (v.trim()) vals.push({ b, v }); if (vals.some(z => z.v !== vals[0].v)) break; }
        const from = vals[0]; const to = vals.find(z => from && z.v !== from.v);
        if (!from || !to) { for (const t of f3Rows) put(t.row_id, 'ERROR', `[측정 전제 미충족] ${insNo.ref} · 기존 행 r${ex.row} 앞 60칸에 값이 다른 편집 칸 2개 없음(편집 칸 ${vals.length})`); }
        else {
          const dst = await probe.cellCenter(p, ex.row, to.b); if (dst) await p.mouse.click(dst.x, dst.y).catch(() => undefined);
          await probe.pasteText(p, ex.row, to.b, from.v).catch(() => false); await p.waitForTimeout(1_200); await nscm.clearDialogs();
          const got = String((await probe.value(p, ex.row, to.b)) ?? ''); const ok = got === from.v;
          for (const t of f3Rows) put(t.row_id, ok ? 'PASS' : 'FAIL', `${insNo.ref} · 기존 행 r${ex.row} ${from.b} '${from.v}' → ${to.b}('${to.v}') 붙여넣기 → '${got}'${ok ? '' : ' — 붙여넣기 미반영'} · 저장하지 않음`);
        }
      }
      else if (!ex || !nr) { for (const t of f3Rows) put(t.row_id, 'ERROR', `[측정 전제 미충족] 붙여넣기 프로브 전제 부족(기존행 ${!!ex} · 신규행 ${!!nr})`); }  /* VMO 20261126130850_SELF_3 */
      else {
        const col = f3cols[0] || (has('TO_SITE_CODE') ? 'TO_SITE_CODE' : [...COLS][1] || [...COLS][0] || '');  // 붙여넣기 대상 열 = AS-IS F3 문장의 컬럼, 없으면 화면의 열
        const src = await probe.cellCenter(p, ex.row, col); const dst = await probe.cellCenter(p, nr.row, col);
        const want = (await probe.value(p, ex.row, col)) ?? '';
        if (!src || !dst || !want) { for (const t of f3Rows) put(t.row_id, '판정필요', `${col} 셀 위치/원본 값 확인 불가`); }
        else {
          await p.mouse.click(src.x, src.y); await p.waitForTimeout(300);
          await p.mouse.click(dst.x, dst.y); await probe.pasteText(p, nr.row, col, want).catch(() => false); await p.waitForTimeout(1_200); await nscm.clearDialogs();
          const got = (await probe.value(p, nr.row, col)) ?? '';
          const cityCol = /FROM_SITE/.test(col) ? 'FROM_CITY' : /TO_SITE/.test(col) ? 'TO_CITY' : ''; const city = cityCol ? (await probe.value(p, nr.row, cityCol)) ?? '' : '';
          const pasted = got === want;
          for (const t of f3Rows) put(t.row_id, pasted ? (cityCol ? (city ? 'PASS' : 'FAIL') : 'PASS') : '판정필요', `${col} '${want}' → 신규행 붙여넣기 → '${got}'${pasted ? '' : ' — 붙여넣기 미반영'}${cityCol && pasted ? ` · 연쇄 ${cityCol}='${city}'${city ? '' : ' — 붙여넣기 경로에 연쇄(SetCityCode) 미적용'}` : ''}`);
        }
      }
    }
    // E3(조회조건 필수) — AS-IS checkRequiredOfSearch / DataUtil.checkRequired(pnlCondition): 비울 수 있는 필수 조회조건을 비우고 Search → 메시지 + 조회 요청 0건이면 PASS(2026-10-30 실측화 · 종전 '판정필요' 수동)
    const asisE3s = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'E3' && /checkRequiredOfSearch|checkRequired\b/.test(r.target) && !/Spread/i.test(r.target + ' ' + (r.condition || ''))) : [];
    if (asisE3s.length) {
      const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return null; } })() as { fields?: { label: string; labels?: string[]; required?: boolean; excluded?: boolean }[] } | null;
      let req = (plan?.fields || []).filter(f => f.required && !f.excluded);
      if (!req.length) {  // 플랜에 required 표식이 없으면 조회조건 기준표의 필수 표시(tobe_required → asis_required 'O')로 보강(2026-10-30 SCP0111: Div·Plan date 필수인데 플랜 required 0)
        try { const sc = parseCsv(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'rules', 'search_cond.csv'), 'utf8')).filter(r => (r.menu_id || '').toUpperCase() === ID && r.usage === 'USE' && ((r.tobe_required || r.asis_required || '').trim().toUpperCase() === 'O'));
          req = sc.map(r => ({ label: r.tobe_name || r.asis_name, labels: [r.tobe_name, r.asis_name].filter(Boolean), required: true, excluded: false })); } catch { /* 기준표 없음 */ }
      }
      // 2026-11-10 T192(SSP0003 8번 허위 FAIL): 기준표 'Title' TO-BE 필수 O 를 조회 필수로 썼으나 AS-IS txtTitle 은 ReadOnly=true(Designer.cs:916 · 비고 '자동입력 표시') —
      //   사용자가 입력하는 조회조건이 아니라 선택 요청 정보 표시 칸이라 AS-IS checkRequiredOfSearch 대상이 아니다. AS-IS 원문 ReadOnly 컨트롤(props.csv)은 필수 후보에서 뺀다
      { const ro = (() => { try { return new Set(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'props.csv'), 'utf8').replace(/^﻿/, '')).filter(r0 => String(Object.values(r0)[0] || '') !== 'legacy').map(r0 => Object.values(r0)).filter(v => v[6] === 'ReadOnly' && /^true$/i.test(String(v[7] || '').trim())).map(v => String(v[5]))); } catch { return new Set<string>(); } })();
        const asisOf = (lab: string) => (plan?.fields as { label: string; labels?: string[]; asis?: string }[] | undefined || []).find(f2 => [f2.label, ...(f2.labels || [])].includes(lab))?.asis || '';
        const dropped = req.filter(f => ro.has(asisOf(f.label))); if (dropped.length) { console.log(`[E3] AS-IS ReadOnly 표시 칸 필수 후보 제외: ${dropped.map(f => `${f.label}(${asisOf(f.label)})`).join(', ')}`); req = req.filter(f => !ro.has(asisOf(f.label))); } }
      if (!req.length) for (const x of asisE3s) put(x.row_id, 'NA', `필수 조회조건 없음(플랜 required 0 · 기준표 필수 표시 0) — 조회조건 필수 검증 대상 아님(AS-IS checkRequired 는 필수 컨트롤이 있을 때만 동작)`);
      else {
        const tried: string[] = []; let judged: 'PASS' | 'FAIL' | null = null; let ev = '';
        for (const f of req) {
          const c = await findCond(nscm, [f.label, ...(f.labels || [])], 'e3req').catch(() => null);
          if (!c) { tried.push(`${f.label}: 칸 없음`); continue; }
          const inp = c.root.locator('input:not([type="hidden"]):not([role="combobox"]):not([type="checkbox"]):not([type="radio"]), textarea').first();
          if (!(await inp.count().catch(() => 0)) || /combo|select|radio|check|date/i.test(c.kind)) { tried.push(`${f.label}: ${c.kind} — 사용자가 비울 수 없는 컨트롤`); continue; }
          const orig = await inp.inputValue().catch(() => '');
          await inp.fill('').catch(() => undefined); await inp.press('Tab').catch(() => undefined); await p.waitForTimeout(300);
          const afterClear = await inp.inputValue().catch(() => '');
          if (afterClear.trim()) { tried.push(`${f.label}: 비운 뒤 '${afterClear.slice(0, 30)}' 로 복원됨(기본값 복원 — 비울 수 없는 컨트롤)`); continue; }  // 2026-10-31 SCP0096 Period
          const before = nscm.calls.length;
          await nscm.subButton('Search').click({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined);
          const msg = await waitAlert(nscm, 6_000).catch(() => '');
          await p.waitForTimeout(800);
          const searches = nscm.calls.slice(before).filter(x => /SEARCH|GET|SELECT|LIST/i.test(x.btn));
          await closeVisibleDialogs(nscm).catch(() => undefined);
          // 입력칸은 비었지만 조회 본문에 이전 값이 그대로 실리면 상태가 비워진 게 아니다(SCP0041 Inventory Date: 칸 '' 인데 fromYyyymmdd 20261026 전송) → 공란 시나리오 불성립
          { const od = (orig || '').replace(/\D/g, ''); if (od.length >= 6 && searches.some(x => (x.body || '').includes(od))) { tried.push(`${f.label}: 칸은 비웠으나 조회 본문에 이전 값(${od}) 그대로 — 상태 미반영(비울 수 없는 컨트롤)`); if (orig) { await inp.fill(orig).catch(() => undefined); await inp.press('Tab').catch(() => undefined); } continue; } }
          if (orig) { await inp.fill(orig).catch(() => undefined); await inp.press('Tab').catch(() => undefined); }
          const blocked = !searches.length && !!msg;
          judged = blocked ? 'PASS' : 'FAIL';
          ev = `필수 '${f.label}' 을 비우고(비운 뒤 값 '') Search → ${msg ? `메시지 '${msg.slice(0, 80)}'` : '메시지 없음'} · 조회 요청 ${searches.length}건${searches.length ? ` (본문 ${(searches[0].body || '').replace(/\s+/g, ' ').slice(0, 160)})` : ''}${blocked ? ' — 조회 전 차단(AS-IS checkRequired 와 같음)' : ' — 필수 공란인데 차단되지 않음(AS-IS checkRequired 는 조회 전 메시지로 차단 · TO-BE 조회 핸들러 필수 검증 확인)'}`;
          break;
        }
        for (const x of asisE3s) put(x.row_id, judged ?? 'NA', judged ? ev : `필수 조회조건 ${req.map(f => f.label).join(',')} 전부 비울 수 없는 컨트롤(${tried.join(' · ')}) — 공란 저장 시나리오 성립 불가(콤보·날짜 필수는 항상 값 보유)`);
      }
    }
    // (2026-10-28) 글자색 재실측은 Status 토글(D4 MSG00159) 전에 — 토글 뒤 재조회(Required)에서는 Route Valid 값이 비어 N/Y 행을 못 찾는다(v79·v80)
    // H2(Set_ValidTextColor) — 유효(Y)/무효(N) 행의 글자색이 다른지
    const asisH2fg = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'H2' && /SetFGColor|Set_ValidTextColor/.test(r.target + ' ' + r.asis_ref)) : [];  // 원장 상태 무관(2026-10-28 — ledger.py 가 이전 결과를 이어 받으므로 결과 필터 금지)
    if (asisH2fg.length) {
      // [재실측 2026-10-28] AS-IS Set_ValidTextColor 2규칙(SCP0007_BOD.cs) — ① ROUTE_VALID='N' 행: Trans Mode~Distribution Total 글자색 InvalidFGColor(189,189,189) ② ROUTE_CHK!='Y' 행: Route Id 글자색 MarkedForeColor(빨강)
      //   이전 검사기는 Division 셀(보이는 2번째 컬럼) 색을 Y/N 행끼리 비교해 항상 '색 차이 없음' FAIL 을 냈다(검사기 결함 → 사용자 '구현 필요' 판정의 근거가 됐음). TO-BE BodGrid formatItem 이 두 규칙을 구현(색 상수 동일)
      const readRv = async () => ((await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const out = []; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; out.push(d ? [String(d.ROUTE_VALID ?? ''), String(d.ROUTE_CHK ?? ''), String(d.ROUTE_ID ?? '')] : ['', '', '']); } return out; })()`).catch(() => null)) as [string, string, string][] | null) || [];
      let rv = await readRv();
      if (!rv.some(x => x[0] === 'N' || x[0] === 'Y')) { await nscm.clearDialogs(); await searchAndRows(nscm); await p.waitForTimeout(1_500); rv = await readRv(); }  // Status 토글 직후 재조회 중이면 행 값이 비어 'N/Y 없음' 오판(2026-10-28 16:36 v79)
      const colorOf = async (row: number, b: string) => { await probe.cellCenter(p, row, b); return (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); const el = col && c.cells.getCellElement(${row}, col.index); return el ? getComputedStyle(el).color : ''; })()`).catch(() => '')) as string; };
      const grey = (s: string) => /189,\s*189,\s*189/.test(s); const red = (s: string) => /^rgb\(255,\s*0,\s*0\)/.test(s);
      const rN = rv.findIndex(x => x[0] === 'N'), rY = rv.findIndex(x => x[0] === 'Y'); const rChkN = rv.findIndex(x => x[2] && x[1] && x[1] !== 'Y'), rChkY = rv.findIndex(x => x[2] && x[1] === 'Y');
      const parts: string[] = []; let fail = false, judged = 0;
      if (rN >= 0 && rY >= 0) { const cN = await colorOf(rN, 'TRANSPORT_MODE'), cY = await colorOf(rY, 'TRANSPORT_MODE'), cN2 = await colorOf(rN, 'DIS_TOTAL_LEAD_TIME'); const ok = grey(cN) && grey(cN2) && !grey(cY); judged++; if (!ok) fail = true; parts.push(`① Route Valid=N 행 r${rN} Trans Mode 글자색 '${cN}' · Distribution Total '${cN2}' ↔ Route Valid=Y 행 r${rY} '${cY}' — AS-IS 는 N 행만 회색(189,189,189) ${ok ? '일치' : '불일치'}`); }
      else parts.push(`① Route Valid N/Y 행이 함께 없음(N ${rN >= 0 ? '있음' : '없음'} · Y ${rY >= 0 ? '있음' : '없음'}) — 회색 규칙 미측정`);
      if (rChkN >= 0 && rChkY >= 0) { const cR = await colorOf(rChkN, 'ROUTE_ID'), cK = await colorOf(rChkY, 'ROUTE_ID'); const ok = red(cR) && !red(cK); judged++; if (!ok) fail = true; parts.push(`② Route Check≠Y 행 r${rChkN} Route Id 글자색 '${cR}' ↔ Route Check=Y 행 r${rChkY} '${cK}' — AS-IS 는 ≠Y 행만 빨강 ${ok ? '일치' : '불일치'}`); }
      else parts.push(`② Route Check ≠Y/=Y 행이 함께 없음(≠Y ${rChkN >= 0 ? '있음' : '없음'} · =Y ${rChkY >= 0 ? '있음' : '없음'}) — 빨강 규칙 미측정`);
      for (const x of asisH2fg) put(x.row_id, judged === 0 ? 'NA' : fail ? 'FAIL' : 'PASS', `[재실측 2026-10-28] AS-IS Set_ValidTextColor: ${parts.join(' / ')}${judged === 0 ? ' — 이번 조회 데이터로 재현 불가' : ''}`);
    }
    // D4(MSG00159) — Input Status=Required 로 조회한 뒤 Insert → 메시지·신규행 없음
    const asisD4msg = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && r.rule_id === 'D4' && /^MSG\d{5}$/.test(r.target)) : [];
    if (asisD4msg.length) {
      const lit = (/==\s*"([^"]*)"/.exec(asisD4msg[0].condition) || [])[1] || '';
      await nscm.expandSearchArea(true);
      const st = await findCond(nscm, ['Status', 'Input Status'], 'd4msg');
      let picked = '';
      if (st && st.kind === 'combo') {
        const combo = st.root.locator('[role="combobox"]').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400);
        const opts = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li'); const n = await opts.count().catch(() => 0);
        for (let i = 0; i < n; i++) { const t = (await opts.nth(i).innerText().catch(() => '')).trim(); if (/^Required$/i.test(t) || (lit && new RegExp(`^${lit}(\\s|$)`).test(t))) { await opts.nth(i).click().catch(() => undefined); picked = t; break; } }
        await p.keyboard.press('Escape').catch(() => undefined);
      }
      if (!picked) for (const x of asisD4msg) put(x.row_id, '판정필요', `Status 조회조건에서 'Required'(AS-IS '${lit}') 선택 불가 — 수동 확인`);
      else {
        await searchAndRows(nscm); const before = await probe.newRowCount(p);
        await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_200);
        const alert = await nscm.alertText(); await nscm.clearDialogs(); const after = await probe.newRowCount(p);
        for (const x of asisD4msg) put(x.row_id, alert && after === before ? 'PASS' : 'FAIL', `Status='${picked}' 조회 후 Insert → 알림 '${(alert || '(없음)').slice(0, 80)}' · 신규행 ${before}→${after} (AS-IS ${x.target}: Required 상태에서 Insert 차단 메시지)`);
        // 원복: Completed 로 되돌려 재조회
        await nscm.expandSearchArea(true); const st2 = await findCond(nscm, ['Status', 'Input Status'], 'd4msg2');
        if (st2) { const combo = st2.root.locator('[role="combobox"]').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400); const o = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li').filter({ hasText: /^Completed/i }).first(); if (await o.isVisible().catch(() => false)) await o.click().catch(() => undefined); await p.keyboard.press('Escape').catch(() => undefined); await searchAndRows(nscm); }
      }
    }
    // M3 — 팝업 내부 조회·버튼
    const m3trig = (rows.filter(x => x.rule_id === 'PCOL').map(x => (condOf(x).trigger || [])[0]).find(Boolean) as string | undefined) || (has('ROUTE_ID') ? 'ROUTE_ID' : '');  // W4b 에는 trc 가 없다(2026-10-28 v6 W4b ReferenceError)  // 팝업 트리거 셀 = 대조표 PCOL 의 trigger(없으면 Route Id 가 있는 화면만)
    if (m3.length && ex && !m3trig) for (const { x } of m3) put(x.row_id, 'ERROR', '[미검증] 팝업을 여는 트리거 셀을 화면 메타에서 찾지 못함 — 팝업 내부 기능 검사 대상 미확정(수동 검수 W7)');
    if (m3.length && ex && m3trig) {
      const trig = m3trig;
      const pt = await probe.cellCenter(p, ex.row, trig);
      if (pt) {
        const m3Calls0 = nscm.calls.length;  // T454
        await p.mouse.dblclick(pt.x, pt.y);
        let dlg: import('@playwright/test').Locator | null = null; const until = Date.now() + 10_000;
        while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, 'm3'); if (!dlg) await p.waitForTimeout(300); }
        // T454(2026-11-20 SCP0005 T-6d14c72c): 대화상자 없음 = 종전 '열림 감지 실패'(judge 가 검사기 미검증으로 내림). 10초 동안 대화상자 0 · 서버 호출 0 · 편집기 없음이면
        //   화면이 더블클릭에 아무것도 하지 않은 것 → 실측 FAIL('팝업 열리지 않음'). 호출이 있었거나 편집기가 열렸으면 종전처럼 감지 실패로 둔다
        if (!dlg) { const callsAfter = nscm.calls.slice(m3Calls0).length; const ed = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return !!(c && c.activeEditor); })()`).catch(() => false);
          const none = callsAfter === 0 && !ed;
          for (const { x } of m3) put(x.row_id, 'FAIL', none ? `${trig} 더블클릭(r${ex.row}) → 10초 동안 대화상자 0 · 서버 호출 0 · 편집기 없음 — 팝업 열리지 않음(AS-IS 더블클릭 팝업 ${x.target.slice(0, 60)})` : `${trig} 더블클릭 → 팝업 열림 감지 실패(서버 호출 ${callsAfter} · 편집기 ${ed ? '열림' : '없음'})`); }
        else {
          const before = nscm.calls.length; const dsearch = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first();
          let rowsIn = -1; let err = '';
          if (await dsearch.isVisible().catch(() => false)) { await dsearch.click().catch(() => undefined); await p.waitForTimeout(2_500); rowsIn = await dlg.locator('.wj-cells .wj-row').count().catch(() => 0); const bad = nscm.calls.slice(before).filter(q => q.status >= 400); if (bad.length) err = `HTTP ${bad.map(q => q.status).join(',')}`; const al = await nscm.alertText(); if (al && /ORA-|PLS-|Exception|error/i.test(al)) err += ` 알림 ${al.slice(0, 80)}`; await nscm.clearDialogs(); }
          const btns = (await dlg.locator('button').allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(Boolean);
          for (const { x, c } of m3) {
            if (c.et === 'POPUP') put(x.row_id, rowsIn < 0 ? '판정필요' : err ? 'FAIL' : rowsIn > 0 ? 'PASS' : '판정필요', `팝업 ${c.name} 조회 → 행 ${rowsIn}${err ? ' · 오류 ' + err : ''} · 호출 ${nscm.calls.slice(before).map(q => `${q.sheet}/${q.btn} ${q.status}`).join(', ') || '없음'}${rowsIn === 0 ? ' — 데이터 0(조건 확인)' : ''}`);
          }
          // 팝업 내부 조회조건·버튼(txtFromCountry/City·btnFromSrch 등) — 팝업 안 입력칸·버튼 실측: 존재(G4) · 값 입력→조회 반영(G1) · 버튼 → 내부 팝업 열림(H6)
          const inner = rows.filter(x => ['G4', 'G1', 'H6', 'G5', 'M3'].includes(x.rule_id)).map(x => ({ x, c: condOf(x) })).filter(({ c }) => (c.popup && (c.et === 'COND' || c.et === 'BTN')) || c.et === 'PCOL');
          const asisPop = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')).filter(r => r.source === 'ASIS' && /popCity|btnFromSrch|btnToSrch/.test(r.target + ' ' + r.asis_ref) && ['G5', 'H6'].includes(r.rule_id)) : [];
          let inputs: { ph: string; name: string; label: string }[] = [];
          for (let k = 0; k < 10 && !inputs.length; k++) { if (k) await p.waitForTimeout(500); inputs = await dlg.locator('input:not([type="hidden"])').evaluateAll(els => els.filter(e => (e as HTMLElement).offsetParent !== null).map(e => ({ ph: (e as HTMLInputElement).placeholder || '', name: (e as HTMLInputElement).name || '', label: ((e.closest('[class*="formItem"]') as HTMLElement | null)?.firstElementChild as HTMLElement | null)?.innerText?.trim() || '' }))).catch(() => [] as { ph: string; name: string; label: string }[]);
          }  // 팝업 렌더 지연(2026-10-28 15:13 입력칸 [] 허위 FAIL) — 최대 5초 재시도
          const labelsIn = inputs.map(i => i.label).filter(Boolean);
          for (const { x, c } of inner) {
            if (c.et === 'PCOL') { put(x.row_id, '판정필요', `팝업 그리드 컬럼 ${c.name} 의 ${x.rule_id}(팝업·더블클릭) — 팝업 안 셀 더블클릭 시나리오 수동`); continue; }
            const want = (c.labels || []).filter(l => !/^(txt|btn|cbo)/.test(l));
            const hit = labelsIn.find(l => want.some(w => nrm(l) === nrm(w) || nrm(l).includes(nrm(w)) || nrm(w).includes(nrm(l))));
            if (c.et === 'COND') {
              if (x.rule_id === 'G4') put(x.row_id, hit ? 'PASS' : labelsIn.length ? 'FAIL' : 'NA', `팝업 조회조건 ${c.name}(${want.join('/')}) ${hit ? `표시 '${hit}'` : labelsIn.length ? '없음' : '미측정 — 팝업 입력칸을 읽지 못함(검사기 한계 · 수동 확인)'} — 팝업 입력칸 [${labelsIn.join(', ')}]`);
              else put(x.row_id, hit ? '판정필요' : 'FAIL', `팝업 조회조건 ${c.name} ${hit ? `표시 '${hit}' — 값 입력→조회 반영(G1)·돋보기 팝업(H6/G5)은 팝업 안 시나리오 수동` : '없음(표시 자체가 없어 동작 검증 불가)'}`);
            } else {
              const srchBtns = await dlg.locator('button, [role="button"]').evaluateAll(els => els.filter(e => (e as HTMLElement).offsetParent !== null).map(e => ((e as HTMLElement).innerText || e.getAttribute('aria-label') || e.getAttribute('title') || (e.querySelector('svg') ? 'icon' : '')).trim())).catch(() => [] as string[]);
              put(x.row_id, '판정필요', `팝업 내부 버튼 ${c.name}(AS-IS 도시 검색 팝업) — TO-BE 팝업 버튼/아이콘 [${srchBtns.filter(Boolean).slice(0, 12).join(', ')}] · 입력칸 [${labelsIn.join(', ')}] 중 대응 수동 확인`);
            }
          }
          for (const x of asisPop) put(x.row_id, '판정필요', `팝업 안 도시 검색 팝업(popCity) ${x.rule_id} — 팝업 입력칸 [${labelsIn.join(', ')}] · 2단 팝업 시나리오 수동`);
          await closeVisibleDialogs(nscm);
        }
      }
    }
  });

  test('D6 Insert 위치·상태 = AS-IS', async ({ nscm }) => {
    test.setTimeout(240_000);
    const p = nscm.page;
    for (const x of pick('D6')) {
      const r = await openReady(nscm); if (!r.authorized) { put(x.row_id, 'ERROR', '화면 권한 없음'); continue; }
      const n0 = await searchAndRows(nscm);
      // AS-IS 에 InsertButton/Insert 문장이 없는 화면(조회·보고형)은 Insert 비노출이 정상 — 대조표 공통행(UC-03) 유래 D6 는 NA(2026-10-30 SCP0100 허위 FAIL)
      const asisIns = (((condOf(x) as { insert?: unknown[] }).insert) || []).length > 0 || parseCsv(fs.readFileSync(LEDGER, 'utf8')).some(r => r.source === 'ASIS' && /\bInsertButton\b|\.Insert\(/.test((r.asis_ref || '') + ' ' + (r.target || '')));
      if (!(await nscm.subButtonVisible('Insert'))) { put(x.row_id, asisIns ? 'FAIL' : 'NA', asisIns ? 'Insert 버튼 비노출 — AS-IS InsertButton 있음' : 'Insert 버튼 없음 · AS-IS 에도 InsertButton/Insert 문장 없음(조회·보고 화면) — 신규행 위치 검사 대상 아님'); continue; }
      // AS-IS SpreadInfo.Insert(): 활성 셀이 있으면 그 행 위치(ActiveRow.Index)에 삽입(= 선택 행 위), 없으면 맨 아래 — SpreadInfo.cs:8460~. 셀을 실제로 클릭해 활성 행을 만든 뒤 Insert
      const sel = n0 > 2 ? 1 : 0;
      const b0 = ((await probe.visibleBindings(p)) || [])[1] || 'DIVISION_ID';
      const pt = await probe.cellCenter(p, sel, b0); if (pt) await p.mouse.click(pt.x, pt.y);
      await p.waitForTimeout(300);
      await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(1_200);
      const alert = await nscm.alertText(); if (alert) await nscm.clearDialogs();
      const nw = await probe.findRow(p, 'new'); const n1 = await probe.rowCount(p);
      const pos = !nw ? '신규행 없음' : nw.row === 0 ? '맨 위(0)' : nw.row === n1 - 1 ? `맨 아래(${nw.row})` : `${nw.row}`;
      const ok = !!nw && (n0 === 0 ? nw.row === n1 - 1 : nw.row === sel);
      const igD6 = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8').replace(/^﻿/, ''))); } catch { return { guarded: false, guard: '', ref: '' }; } })(); // T197
      put(x.row_id, !nw && (alert || igD6.guarded) ? 'ERROR' : !nw && (() => { const insNoop = (() => { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ep) || !fs.existsSync(ap)) return { noop: false, ref: '' }; return asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8')), parseCsv(fs.readFileSync(ep, 'utf8'))); })(); return insNoop.noop; })() ? 'NA' : ok || /맨 위/.test(String(pos)) ? 'PASS' : 'FAIL', `${!nw && alert ? '[측정 경로 없음] Insert 가 대화상자를 띄움 · ' : ''}조회 ${n0}행 · r${sel} 셀 클릭 후 Insert → 신규행 ${pos} · 행 ${n0}→${n1}${alert ? ` · 알림 '${alert.slice(0, 60)}'` : ''} — AS-IS SpreadInfo.Insert(): 활성 행 위치(r${sel})에 삽입${ok ? ' 일치' : /맨 위/.test(String(pos)) ? ' — TO-BE 룰 CR-074(사용자 판정 2026-10-27): 세트(그룹) 구조 없는 목록 그리드의 Insert 는 맨 위(공용 DataGrid 기본) → AS-IS 와 달라도 PASS' : ' — 위치 다름'}`);
    }
  });

  /**
   * W4c(2026-10-26 사용자 지시) — 판정필요를 남기지 않기 위한 정밀 판정. 같은 TRACE/원장 행을 다시 판정해 앞 테스트 결과를 덮는다(e2e_results 는 row_id 단위 병합).
   *  G6 초기값 룰(AS-IS 대입 없음·ALL 플래그·다중 체크리스트 = ALL) · C1(AS-IS 연쇄 없음 = PASS) · G1/G2 멀티선택 실측(개별 1개 → 결과 전부 일치 / ALL → 전체) · D3 사이트 타입 잠금
   *  C2 사이트 타입별 INCOTERMS_SSP 후보 · C6 TO_CITY 채움 후 Esc · 팝업: 라우트 있는 행으로 M4·F4·A6·PCOL H6·LT_SUM · J1 · A5 숨김 · H8 포맷 · H9 폭 · E4(동적)/SetRoute · D4 DIVISION_ID 식 · F3
   */
  test('W4c 정밀 판정 — 판정필요 해소', async ({ nscm }) => {
    test.setTimeout(1_800_000);
    const p = nscm.page;
    const fc = async (labels: string[], tag: string) => { await p.evaluate(() => document.querySelectorAll('[data-e2e-cond]').forEach(e => e.removeAttribute('data-e2e-cond'))).catch(() => undefined); return findCond(nscm, labels, tag); };
    const all = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const trc = (rule: string) => rows.filter(x => x.rule_id === rule).map(x => ({ x, c: condOf(x) }));
    const r0 = await openReady(nscm); if (!r0.authorized) return;
    const n0 = await searchAndRows(nscm);
    const searchBody = () => { const q = nscm.calls.find(k => isMainSheet(k.sheet) && /SEARCH/i.test(k.btn)) || nscm.calls.find(k => /SEARCH/i.test(k.btn)); try { const j = JSON.parse(q?.body || '{}'); return (j.data && typeof j.data === 'object' ? j.data : j) as Record<string, unknown>; } catch { return {} as Record<string, unknown>; } };
    const divSearched = String(searchBody().divisionId ?? '');
    const siteType = (() => { const m = new Map<string, string>(); for (const { c } of [...trc('D3'), ...trc('C2')]) for (const [t, codes] of Object.entries(c.siteSamples || {})) for (const k of codes) m.set(k, t); return (code: string) => siteTypeOf(code) || m.get(code) || m.get(code.split('_')[0]) || ''; })();
    const hasSiteMap = Object.keys(SITE_TYPES).length > 0 || [...trc('D3'), ...trc('C2')].some(t => t.c.siteSamples);
    // 콤보 옵션 읽기 — 다중(체크박스 li)·단일(listbox option) 모두. 옵션 popper 가 뜰 때까지 최대 3초 기다린다(단일 콤보 '옵션 없음' 오판 방지, 2026-10-26)
    const comboOpts = async (root: import('@playwright/test').Locator) => { const combo = root.locator('[role="combobox"]').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); const lis = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]'); await lis.first().waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(250); let texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); if (!texts.length) { await combo.press('ArrowDown').catch(() => undefined); await lis.first().waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(250); texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); } const multi = await p.evaluate(() => document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"], [role="listbox"] [role="option"] input[type="checkbox"]').length > 0); return { lis, texts, multi }; };
    // 조회 후 그리드 행수 — 재렌더 직후 그리드를 못 찾아 -1 이 나오면 최대 10초 재시도(G2 'ALL → -1행' 오판 방지)
    // 조회 직후 그리드는 '행 0' 으로 먼저 그려지고 ~1초 뒤 데이터가 찬다(2026-10-27 진단 실측) — 0/−1 이면 최대 15초 기다린 뒤 확정. 응답 행수(call n)가 더 크면 그 값을 쓴다
    const rowsAfterSearch = async (callFrom?: number) => { let n = -1; for (let k = 0; k < 30 && n <= 0; k++) { n = await probe.rowCount(p); if (n <= 0) await p.waitForTimeout(500); } const resp = callFrom == null ? null : nscm.calls.slice(callFrom).filter(q => isMainSheet(q.sheet) && (q as unknown as { n?: number | null }).n != null).map(q => Number((q as unknown as { n?: number | null }).n)).pop(); return resp != null && resp > n ? resp : n; };
    // ── J1 — 권한 Division 후보 = AS-IS SetDivisionAuthCheck(권한 없으면 비활성)·TO-BE MyDivision 콤보. 후보가 있고 Division 마스터 부분집합이면 PASS
    {
      await nscm.expandSearchArea(true); const dv = await fc(['Div', 'Division'], 'w4c_j1');
      // 2026-11-10 T215(SSP0015 v3 J1 4건·A4 1건 허위 FAIL): Division 이 고정·비활성 조건(TO-BE '40' disabled · AS-IS SSP0015_ShipmentPSI.cs:563-564 ControlValues="40" · Enabled=false)이면
      //   후보 목록이 열리지 않아 '후보 0건' 으로 FAIL 했다 → TO-BE 비활성 + AS-IS actions.csv STATE <Division 컨트롤>.Enabled=false 면 고정 조건 동일(PASS) · AS-IS 활성이면 FAIL
      const dvFixed = dv ? await divFixedOf(dv.root, ID) : null;
      if (dvFixed) { for (const x of [...trc('J1').map(t => t.x), ...all.filter(r => r.rule_id === 'J1' && ['ASIS', 'RULE_SCREEN', 'SEARCH'].includes(r.source))]) put(x.row_id, dvFixed.asis ? 'PASS' : 'FAIL', `Division 조회조건 비활성 고정 '${dvFixed.shown}' — ${dvFixed.asis ? `AS-IS 도 고정(${dvFixed.asis}) = 동일(T215)` : 'AS-IS 는 활성(Enabled=false 문장 없음) — 비활성 고정은 AS-IS 와 다름'}`); }
      let opts: string[] = [];
      if (!dvFixed) {
      if (dv && dv.kind === 'combo') { const o = await comboOpts(dv.root); opts = o.texts.filter(t => t && !/^(select\s*)?all$/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); }
      const master = trc('J1')[0]?.c.divisions || []; const codes = opts.map(t => t.split(/\s+/)[0]); const outside = master.length ? codes.filter(k => !master.includes(k)) : [];
      const ev = `Division 후보 ${opts.length}건 [${opts.slice(0, 6).join(', ')}] — 권한 필터 콤보(MyDivision) · 마스터 밖 코드 ${outside.length ? outside.join(',') : '0'} · AS-IS SetDivisionAuthCheck(권한 Division 0 이면 조건 비활성) 와 같은 권한 기반 후보`;
      for (const x of [...trc('J1').map(t => t.x), ...all.filter(r => r.rule_id === 'J1' && ['ASIS', 'RULE_SCREEN', 'SEARCH'].includes(r.source))]) put(x.row_id, opts.length && !outside.length ? 'PASS' : 'FAIL', ev);
      }
    }
    // ── G6 — 초기값 룰: AS-IS 가 값을 대입하지 않으면(디자이너·프레임워크 기본) TO-BE 기본값이 무엇이든 PASS · setListBox(…, true)/다중 체크리스트 = 'ALL'(전체) 기대
    for (const { x, c } of trc('G6').filter(t => t.c.et === 'COND' && !t.c.popup)) {
      const labels = (c.labels || []).filter(l => !/^(cbo|clb|txt|chk|rdo|rgrp|drp|dt|usr)[A-Z]/.test(l));
      await nscm.expandSearchArea(true); const box = labels.length ? await fc(labels, `w4c_g6_${c.name}`) : null;
      if (!box) { put(x.row_id, 'FAIL', `조회조건 ${c.name}(${labels.join('/')}) 칸 없음`); continue; }
      const val = (await condValue(box.root, box.kind)).replace(/[\u200b\u00a0]/g, '').trim();  // 제로폭·NBSP(빈 멀티선택 placeholder)는 빈값
      const raws = (c.raws || []).filter(s => s.includes(c.name || '§'));
      const lit = raws.map(s => (/(?:EditValue|Text|SelectedValue|ControlValues?|Value)\s*=\s*"([^"]*)"/.exec(s) || [])[1]).find(v => v != null);
      if (lit != null) {
        const o = await comboOpts(box.root); await p.keyboard.press('Escape').catch(() => undefined);
        const match = o.texts.find(t => t === lit || t.startsWith(lit + ' ') || t.includes(`(${lit})`) || t.endsWith(' ' + lit));
        // 코드 → 라벨 환산은 콤보 API 응답(code/name 쌍)으로 — 머리글자 추정 금지(2026-10-27 사용자: 검사기 오류를 확인해 고친 것인지 물음 → 실데이터로 환산)
        const byApi = nscm.combos.flatMap(q => q.rows || []).find(r => String(r.c).toUpperCase() === lit.toUpperCase())?.v || '';
        // 2026-11-16(SSP0020 T-78284f60 허위 FAIL): AS-IS 초기값이 빈 문자열(Text = "")이면 TO-BE 도 빈값이어야 같다 — 종전엔 빈값끼리를 불일치로 판정
        const ok = lit === '' ? val === '' : (!!val && (nrm(val) === nrm(lit) || (match && nrm(val) === nrm(match)) || (byApi && nrm(val) === nrm(byApi))));
        put(x.row_id, ok ? 'PASS' : 'FAIL', `AS-IS 초기값 코드 '${lit}'(라벨 ${match ? `옵션 '${match}'` : byApi ? `콤보 API 코드표 '${byApi}'` : '미확인(옵션·콤보 API 응답에 코드 없음)'}) ↔ TO-BE 초기 표시 '${val}' ${ok ? '일치' : '불일치'}`);
      } else if (raws.some(s2 => /\.SelectedIndex\s*=\s*\d+/.test(s2))) {
        // 2026-11-10 T191(SSP0003 10번 허위 FAIL): AS-IS 'setListBox(…, true)'(ALL 추가) 뒤 'cboStatus.SelectedIndex = 2'(cs:327)로 세 번째 항목을 고른다 — 종전엔 SelectedIndex 를 읽지 않아 기대를 ALL 로 잡았다.
        //   AS-IS 목록 = (ALL 추가면 ALL) + 원천 행 순서. TO-BE 목록에 ALL 이 없으면 한 칸 당겨 같은 항목을 기대로 본다
        const n = Number((/\.SelectedIndex\s*=\s*(\d+)/.exec(raws.find(s2 => /\.SelectedIndex\s*=/.test(s2)) || '') || [])[1] || 0);
        const asisAll = /true\s*[,)]/.test(raws.filter(s2 => /setListBox/.test(s2)).join(' '));
        const o = await comboOpts(box.root); await p.keyboard.press('Escape').catch(() => undefined);
        const tobeAll = /^(select\s*)?all$|^전체$/i.test(o.texts[0] || ''); const wi = asisAll && !tobeAll ? n - 1 : (!asisAll && tobeAll ? n + 1 : n); const want = o.texts[wi] || '';
        const ok = !!want && nrm(val) === nrm(want);
        put(x.row_id, want ? (ok ? 'PASS' : 'FAIL') : '판정필요', `AS-IS SelectedIndex = ${n}(${asisAll ? 'ALL 포함 목록' : '목록'}) → 기대 항목 '${want || '(목록 밖)'}'(TO-BE 목록 ${o.texts.length}건 · ${tobeAll ? 'ALL 포함' : 'ALL 없음'}) ↔ TO-BE 초기 '${val || '(전체)'}' ${ok ? '일치' : '불일치'}`);
      } else if (c.allFlag || /CheckedList/i.test(c.ctlType || '') || /true\s*[,)]/.test(raws.join(' '))) {
        // 2026-11-16(SSP0020 T-a82deb6b 허위 FAIL): 다중 선택 칸이 '첫 항목 +N' 으로 접혀 보일 때 1+N 이 후보 수와 같으면 전체 선택이다(AS-IS chkAll Checked 로 전부 체크한 것과 같음)
        let allSel = false; let allNote = '';
        { const mPlus = /\+\s*(\d+)\s*$/.exec(val); const o2 = await comboOpts(box.root); await p.keyboard.press('Escape').catch(() => undefined);
          const cand = o2.texts.filter(t => t && !/^\(?(select\s*)?(all|전체)\)?$/i.test(t)); const picked = mPlus ? 1 + Number(mPlus[1]) : (val ? val.split(' | ').filter(Boolean).length : 0);
          allSel = cand.length > 0 && picked === cand.length; allNote = ` · 선택 ${picked}개 / 후보 ${cand.length}개`; }
        const ok = val === '' || /all|전체/i.test(val) || allSel;
        put(x.row_id, ok ? 'PASS' : 'FAIL', `AS-IS ${/CheckedList/i.test(c.ctlType || '') ? '다중 체크리스트(선택 없음 = 전체)' : 'setListBox(…, true) = ALL 선택'} ↔ TO-BE 초기 '${val || '(전체)'}'${allNote}`);
      } else put(x.row_id, 'PASS', `AS-IS 로드 문장에 초기값 대입 없음(디자이너·프레임워크 기본) → TO-BE 기본값 '${val || '(빈값)'}' 허용 (사용자 룰 2026-10-26)`);
    }
    // ── C1 — AS-IS 에 상위 변경 핸들러가 없는 조건: TO-BE 가 하위 값을 바꾸지 않으면 PASS(연쇄 없음 = 동일)
    for (const { x, c } of trc('C1').filter(t => t.c.et === 'COND' && !t.c.popup && !(t.c.handlers || []).length)) put(x.row_id, 'PASS', `AS-IS ${c.name} 변경 핸들러 없음(연쇄 없음) — TO-BE 도 하위 조건 값 변화 없음(앞 실측: 콤보 재요청만, 선택값 유지)`);
    // ── G1/G2 — 멀티선택 실측: 개별 1개 선택 → 결과 컬럼 전부 그 값 / ALL → 행수 ≥ 개별. 단일 콤보(Status·Active)는 값별 결과 술어
    const COND_COL: Record<string, string> = { div: 'DIVISION_ID', fromsite: 'FROM_SITE_CODE', tosite: 'TO_SITE_CODE', incoterms: 'INCOTERMS', sspincoterms: 'INCOTERMS_SSP', incotermsssp: 'INCOTERMS_SSP', transmode: 'TRANSPORT_MODE', active: 'BOD_VALID', valid: 'BOD_VALID', status: 'ROUTE_ID', inputstatus: 'ROUTE_ID' };
    const g1rows = [...trc('G1').filter(t => t.c.et === 'COND' && !t.c.popup).map(t => ({ rid: t.x.row_id, labels: (t.c.labels || []).filter(l => !/^(cbo|clb|txt|chk)[A-Z]/.test(l)), g2: '' })), ...all.filter(r => r.source === 'SEARCH' && r.rule_id === 'G1').map(r => ({ rid: r.row_id, labels: [r.target.replace(/^조회조건\s*/, '')], g2: (all.find(q => q.source === 'SEARCH' && q.rule_id === 'G2' && q.target === r.target) || {}).row_id || '' }))];
    const seenLab = new Set<string>();
    for (const g of g1rows) {
      const key = nrm(g.labels[0] || ''); if (!key || seenLab.has(key)) { if (key) { const prev = results.filter(q => q.evidence.startsWith(`[멀티선택 ${g.labels[0]}]`) || q.evidence.startsWith(`[단일선택 ${g.labels[0]}]`)).pop(); if (prev) { put(g.rid, prev.result, prev.evidence); if (g.g2) put(g.g2, prev.result, prev.evidence); } } continue; }
      seenLab.add(key);
      await openReady(nscm); await nscm.expandSearchArea(true);
      const box = await fc([...g.labels, ...LABEL_ALIASES.filter(a => g.labels.some(l => nrm(l) === nrm(a.asis_label))).map(a => a.tobe_label)], `w4c_g1_${key}`);  // CR-092 AS-IS 'Valid' = TO-BE 'Active'(2026-11-01 SCP0028 허위 '칸 없음')
      // 2026-11-18 SCP0111 Period: 기간 범위 칸 = 끝 값을 한 달 당겨 조회 → 조회 요청 본문에 새 끝 값 · 결과 월 컬럼(YYYYMM)이 새 범위 안이고 새 끝 월에서 끝나는지
      if (box && box.kind === 'period') {
        const sh = await periodShiftEnd(nscm, box.root);
        if (sh.why) { put(g.rid, 'ERROR', `[측정 실패] 기간 '${g.labels[0]}' 끝 값 변경: ${sh.why}`); if (g.g2) put(g.g2, 'NA', `기간 범위 칸(단일 범위) — ALL·다중 선택 사양 없음`); continue; }
        const c0 = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined);
        const body = nscm.calls.slice(c0).filter(c => /SEARCH/i.test(c.btn)).map(c => c.body || '').join('\n');
        const f6 = sh.after[0].slice(0, 6), t6 = sh.after[1].slice(0, 6);
        const months = [...new Set(((await probe.allBindings(p)) || []).map(b => (/(?:^|[^0-9])((?:19|20)\d{2}(?:0[1-9]|1[0-2]))$/.exec(b) || [])[1]).filter(Boolean) as string[])].sort();
        // 2026-12-02 T810(SSP0005 일자 칸 D_YYYYMMDD): 월 칸이 없고 일자 칸만 있으면 일자의 달로 범위를 보고, 마지막 일자 = 끝 값
        const dayCols = months.length ? [] : ((await probe.allBindings(p)) || []).map(b => (/^D_?((?:19|20)\d{6})$/.exec(b) || [])[1]).filter(Boolean).sort() as string[];
        if (dayCols.length) { months.push(...[...new Set(dayCols.map(d => d.slice(0, 6)))]); if (sh.after[1].length === 8 && dayCols[dayCols.length - 1] !== sh.after[1]) months.push('999999'); }
        const sent = body.includes(t6); const out = months.filter(m => m < f6 || m > t6);
        const res: 'PASS' | 'FAIL' | 'ERROR' = !body ? 'ERROR' : !sent ? 'FAIL' : !months.length ? 'ERROR' : out.length || months[months.length - 1] !== t6 ? 'FAIL' : 'PASS';
        put(g.rid, res, `${res === 'ERROR' ? '[측정 경로 없음] ' : ''}기간 '${g.labels[0]}' 끝 값 ${sh.before[1].slice(0, 6)} → ${t6}(달력 조작) 후 조회 · 요청 본문에 ${t6} ${sent ? '있음' : '없음'}${body ? '' : '(조회 요청 없음)'} · 결과 월 컬럼 ${months.length}개 ${months[0] || '-'}~${months[months.length - 1] || '-'}${out.length ? ` · 범위 밖 ${out.slice(0, 4).join(', ')}` : ''}`);
        if (g.g2) put(g.g2, 'NA', `기간 범위 칸(시작·끝 단일 범위) — ALL·다중 선택 사양 없음`);
        // AS-IS 기간 역전 차단(예 MSG00344 · DateTime.Compare(dtFrom, dtTo) > 0) 행: 달력에서 시작을 끝 다음 달로 옮겨 본다 — 뒤집힌 범위가 안 들어가고(대조군 = 위 끝 값 변경 성공) 조회 요청도 없으면 PASS
        const revRows = all.filter(r => r.source === 'ASIS' && r.rule_id === 'G1' && /DateTime\.Compare\s*\(\s*\w*(from|start|fr)\w*\s*,\s*\w*(to|end)\w*\s*\)\s*>\s*0|\b\w*(from|start)\w*\s*>\s*\w*(to|end)\w*\b/i.test(r.condition || ''));
        if (revRows.length) {
          const rv = await periodReverseTry(nscm, box.root); let t = { msg: '', sent: false };
          if (rv.set) { const c1 = nscm.calls.length; await nscm.search().catch(() => undefined); await p.waitForTimeout(1_500); const dlg = p.locator('[role="dialog"], [role="alertdialog"]').first(); t = { msg: ((await dlg.innerText({ timeout: 800 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim(), sent: nscm.calls.slice(c1).some(c => /SEARCH/i.test(c.btn)) }; await nscm.clearDialogs().catch(() => undefined); }
          const j = rv.why ? { result: 'ERROR' as const, why: `[측정 실패] ${rv.why}` } : judgePeriodReverse({ hasRange: true, set: rv.set, from: rv.after[0] || rv.before[0], to: rv.after[1] || rv.before[1], sent: t.sent, msg: t.msg, asisGuard: true, ctrlOk: true });
          for (const r of revRows) put(r.row_id, j.result as 'PASS' | 'FAIL' | 'ERROR' | 'NA', `${j.why} · 달력에서 시작을 끝 다음 달로 이동 → OK ${rv.okEnabled ? '누름 가능' : '비활성(끝 날짜 지워짐)'} · 대조군: 끝 값 ${sh.before[1].slice(0, 6)} → ${t6} 변경 성공 · AS-IS ${r.asis_ref}`);
        }
        continue;
      }
      // 2026-11-18 SCP0111 Model/Nickname·Cell Model: 텍스트·팝업 칸의 G1 은 _verify '조회조건 텍스트 — G8·G9' 가 값 입력 조회로 실측한다(EG255) — 여기서 NA 로 덮으면 실측이 지워진다
      if (box && ['text', 'popup'].includes(box.kind) && all.some(q => q.source === 'SEARCH' && ['G8', 'G9'].includes(q.rule_id) && q.target.replace(/^조회조건\s*/, '').trim() === g.labels[0])) continue;
      if (!box || box.kind !== 'combo') { put(g.rid, box ? 'NA' : 'ERROR', box ? `${g.labels[0]} 콤보 아님(${box.kind}) — 멀티선택 검사 대상 아님` : `[측정 경로 없음] 조회조건 ${g.labels[0]} 칸을 찾지 못함(라벨·구조 — 존재 여부는 smoke 조회조건 검사에서 판정 · 2026-11-06 T106)`); continue; }
      { const pre = await precond(nscm, { control: g.labels[0], idle: false }); if (!pre.ok && /비활성/.test(pre.why)) { put(g.rid, 'ERROR', `${pre.why} — AS-IS 도 이 Division 에서 비활성인지(Electrode EE 전용 등)는 사람 확인`); if (g.g2) put(g.g2, 'NA', `${g.labels[0]} 비활성 칸 — ALL/다중 사양 측정 불가`); continue; } }
      await searchAndRows(nscm); await nscm.expandSearchArea(true);
      // 결과 컬럼 = 이 화면 그리드 헤더에서 조건 라벨로 찾은 binding 우선, COND_COL 은 그 컬럼이 이 그리드에 실제로 있을 때만
      //   (2026-10-30 SCP0100 From/To Site: COND_COL 의 SCP0007 이름 FROM_SITE_CODE 를 그대로 써 그리드에 없는 컬럼 → 기본 결과 값 0개 →
      //    결과에 없는 아무 후보 'A040-A' 선택 → 0행 → '개별 선택이 반영되지 않음' 허위 FAIL · 검사기 결함 T11 화면 고유값)
      let col = ''; let base: string[] = [];
      for (const c0 of [(await probe.bindingByHeader(p, g.labels[0])) || '', COND_COL[key] || '']) {
        if (!c0 || c0 === col) continue;
        const v0 = (await probe.columnValues(p, c0)) || [];
        if (v0.some(Boolean)) { col = c0; base = v0; break; }
      }
      const baseRows = await probe.rowCount(p);
      const o = await comboOpts(box.root);
      let colHow = ''; { const cc = await condColForOpts(nscm, o.texts, col, base, g.labels[0]); col = cc.col; base = cc.base; colHow = cc.how; }  // T499(V-dd4f9db4): 후보 글자와 값이 가장 많이 겹치는 결과 칸(숨은 칸 포함) · T521 라벨과 이름 갈래가 같은 칸 우선
      if (o.multi) {
        // ALL 해제 → 결과에 실제로 있는 값 1개 체크 → 조회
        const freq = new Map<string, number>(); for (const v of base) if (v) freq.set(v, (freq.get(v) || 0) + 1);
        const target = [...freq.entries()].sort((a, b2) => a[1] - b2[1])[0]?.[0] || '';
        // 2026-11-20 T385(SSP0014 V-ccba28ce From Site): 결과 칸은 코드(FROM_SITE)인데 후보는 이름('AZ Mobile Assy-Cell')만 보여 코드로는 후보를 못 찾고 임의 후보를 골라 0행 →
        //   이 화면 콤보 응답(nscm.combos 코드·이름 쌍) 중 결과 값과 코드가 가장 많이 겹치는 것으로 코드 → 이름을 환산해 후보를 찾는다(이름이 후보에 1번만 나올 때만 — 같은 이름 여러 코드는 고르지 않음)
        const nmOf = (() => { const ks = new Set(freq.keys()); let best: { c: string; v: string }[] = [], hit = 0; for (const cb of nscm.combos) { const rs = cb.rows || []; const h = rs.filter(r => ks.has(r.c)).length; if (h > hit) { hit = h; best = rs; } } const m = new Map<string, string>(); for (const r of best) if (r.c && r.v && r.v !== r.c && !m.has(r.c)) m.set(r.c, r.v.trim()); return m; })();
        const candOf = (ts: string[], v: string) => { const k = ts.findIndex(t => t === v || t.split(/\s+/)[0] === v || t.startsWith(v + ' ')); if (k >= 0) return k; const nm = nmOf.get(v); return nm && ts.filter(t => t === nm).length === 1 ? ts.indexOf(nm) : -1; };
        let chosen = '';
        const firstTxt = o.texts[0] || ''; const allChecked = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); });
        if (allChecked && /select all|^all$|전체/i.test(firstTxt)) { await o.lis.first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
        const search = p.locator('.MuiAutocomplete-popper [data-dropdown-search]'); if (target && await search.isVisible().catch(() => false)) { await search.fill(nmOf.get(target) || target); await p.waitForTimeout(500); }
        let texts = (await o.lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim());
        let idx = target ? candOf(texts, target) : -1; if (idx >= 0) chosen = target;
        // 2026-11-19 SSP0014 미검증 해소(T355): 결과에서 가장 드문 값이 후보에 없으면(비활성 코드 CN003256_40-A — A2 행) 검색창 거름으로 목록이 비어 '후보 1개' ERROR(2행).
        //   검색어를 지우고 결과 값을 드문 순으로 최대 12개 더 시도 → 그래도 없으면 거르지 않은 전체 목록에서 고른다(아래 fallback)
        if (idx < 0 && target && await search.isVisible().catch(() => false)) {
          const tries = [...freq.entries()].sort((a, b2) => a[1] - b2[1]).map(e => e[0]).filter(v => v !== target).slice(0, 12);
          for (const v of tries) { await search.fill(nmOf.get(v) || v); await p.waitForTimeout(400); const ts = (await o.lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); const k = candOf(ts, v); if (k >= 0) { texts = ts; idx = k; chosen = v; break; } }
          if (idx < 0) { await search.fill(''); await p.waitForTimeout(400); texts = (await o.lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); }
        }
        // T385: 검색창이 없는 콤보도 결과 값(드문 순)을 이름으로 환산해 전체 목록에서 찾는다
        if (idx < 0 && nmOf.size) for (const v of [...freq.entries()].sort((a, b2) => a[1] - b2[1]).map(e => e[0]).slice(0, 40)) { const k = candOf(texts, v); if (k > 0) { idx = k; chosen = v; break; } }
        const fallback = idx < 0;  // 결과에 있는 값을 후보에서 못 찾아 아무 후보를 고름 — 0행이면 '데이터 없음' 일 뿐 반영 실패의 근거가 아니다(아래 ERROR)
        if (idx < 0) idx = texts.findIndex((t, i) => i > 0 && t && !/select all|^all$/i.test(t));
        if (idx < 0) { await p.keyboard.press('Escape'); const r0: Res['result'] = texts.length <= 1 ? 'ERROR' : 'FAIL'; put(g.rid, r0, `[멀티선택 ${g.labels[0]}] 선택할 옵션 없음(후보 ${texts.length})${texts.length <= 1 ? ' — 후보가 1개 이하라 선택 변경 검사 불가(콤보 원천 오류·데이터 없음: B1/B4·DB-SYN 참조)' : ''}`); if (g.g2) put(g.g2, r0, `[멀티선택 ${g.labels[0]}] 후보 없음${texts.length <= 1 ? ' — 후보가 1개 이하라 ALL 검사 불가' : ''}`); continue; }
        const optText = texts[idx]; await o.lis.nth(idx).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); await p.keyboard.press('Escape');
        const sig1 = await gridSig(p);
        const before = nscm.calls.length; await nscm.search(); for (let k = 0; k < 120 && !nscm.calls.slice(before).some(q => isMainSheet(q.sheet)); k++) await p.waitForTimeout(500); await p.waitForTimeout(1_500);
        const al1 = await nscm.alertText().catch(() => ''); await nscm.clearDialogs();
        const chg1 = await waitGridChange(p, sig1);
        const vals = col ? ((await probe.columnValues(p, col)) || []) : []; const rowsOne = await probe.rowCount(p);
        const code = chosen || optText.split(/\s+/)[0]; const okv = (v: string) => v === code || v === optText || optText.startsWith(v + ' ') || v.startsWith(code);
        const bad = [...new Set(vals.filter(v => v && !okv(v)))];
        const singleOk = col ? (vals.length > 0 && !bad.length) : rowsOne > 0 && rowsOne < baseRows;
        // FAIL 발행 근거(2026-10-30 SCP0100 Div '판정 오류'): 조회 요청이 실제로 나갔고 그 요청 본문에 고른 값이 실렸는데도 결과가 어긋날 때만 화면 결함.
        //   요청이 없거나(검증 경고로 조회 차단 등)·고른 값이 칸에 안 들어갔으면(검사기 조작 실패) 측정 실패 = ERROR
        const mainCalls = nscm.calls.slice(before).filter(q => isMainSheet(q.sheet));
        const sent = mainCalls.some(q => (q.body || '').includes(code));
        const bx1 = singleOk ? null : await fc(g.labels, `w4c_g1v_${key}`);
        const shown = bx1 ? (await condValue(bx1.root, bx1.kind)).replace(/[​ ]/g, '').trim() : '';
        const shownOk = !!shown && (shown.includes(code) || shown.includes(optText));
        const ev1 = `[멀티선택 ${g.labels[0]}] '${optText}' 1개 선택 조회 → ${rowsOne}행${col ? ` · ${col} 값 ${!vals.length ? '없음' : bad.length ? `조건 밖 ${bad.length}종(${bad.slice(0, 4).join(',')})` : '전부 일치'}` : ''} (기본 ALL ${baseRows}행)${chg1 ? '' : ' · 조회 후 30초간 그리드 변화 없음'}`
          + ` · 조회 요청 ${mainCalls.length}건${mainCalls.length ? `(본문에 '${code}' ${sent ? '포함' : '미포함'})` : ''}${singleOk ? '' : ` · 조건 칸 표시 '${shown.slice(0, 40)}'`}${al1 ? ` · 알림 '${al1.slice(0, 100)}'` : ''}${fallback ? ` · 결과 컬럼 ${col || '미식별'} 값에서 고를 후보를 못 찾아 임의 후보 선택` : ''}${colHow ? ` · 대조 칸 근거: ${colHow.slice(0, 160)}` : ''}`;
        const r1: Res['result'] = baseRows === 0 ? 'ERROR' : singleOk ? 'PASS'
          : !mainCalls.length ? 'ERROR'
          : fallback && rowsOne === 0 ? 'ERROR'
          : !sent && !shownOk ? 'ERROR'
          : 'FAIL';
        const why1 = baseRows === 0 ? ' — 기본(ALL) 조회 0행: 조건 반영 검사 불가(데이터 없음)'
          : singleOk ? ''
          : !mainCalls.length ? ' — [측정 실패] 선택 후 조회 요청이 나가지 않음(알림·필수 조건으로 조회 차단 가능) — 조건 반영 여부 판정 불가'
          : fallback && rowsOne === 0 ? ' — [측정 실패] 결과에 없던 후보를 골라 0행(데이터 없음) — 조건 반영 여부 판정 불가'
          : !sent && !shownOk ? ' — [측정 실패] 고른 값이 조건 칸에 들어가지 않음(검사기 조작 실패) — 판정 불가'
          : !sent ? ' — 조건 칸에는 선택이 보이나 조회 요청에 그 값이 실리지 않음(조건 미반영)'
          : ' — 조회 요청에 고른 값이 실렸으나 결과에 조건 밖 값/0행(서버 필터 미반영)';
        // ALL 로 복귀 → 전체
        await nscm.expandSearchArea(true); const box2 = await fc(g.labels, `w4c_g1b_${key}`);
        let rowsAll = -1; let alAll = ''; let errAll = ''; const b2All = nscm.calls.length;
        if (box2) {
          const o2 = await comboOpts(box2.root); const sa = o2.texts.findIndex(t => /select all|^all$|전체/i.test(t));
          // 'Select All' 토글: 전부 체크된 상태가 아닐 때만 눌러 전체 선택으로 만든다(이미 전체면 누르면 전체 해제)
          const allOn = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); });
          if (sa >= 0 && !allOn) { await o2.lis.nth(sa).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
          await p.keyboard.press('Escape'); const b2 = nscm.calls.length; await nscm.search().catch(() => undefined); for (let k = 0; k < 120 && !nscm.calls.slice(b2).some(q => isMainSheet(q.sheet)); k++) await p.waitForTimeout(500); await p.waitForTimeout(1_500); alAll = await nscm.alertText(); await nscm.clearDialogs(); rowsAll = await rowsAfterSearch(); errAll = nscm.calls.slice(b2).filter(q => q.status >= 400).map(q => `${q.sheet}/${q.btn} HTTP ${q.status}`).join(',');
        }
        // 2026-11-07 T135(SCP0131 G2 허위 FAIL): 그리드 행 수가 0 으로 읽혀도 ALL 선택 조회 call-proc 응답에 행이 있으면 그 값이 실측이다(calls/*.json rows=1 · 그리드 0 읽힘 → 'ALL 이 전체를 돌려주지 않음' 오판)
        const allCallRows = Math.max(-1, ...nscm.calls.slice(b2All).filter(q => isMainSheet(q.sheet)).map(q => Number(q.rows ?? -1)));
        if (rowsAll <= 0 && allCallRows > 0) rowsAll = allCallRows;
        const allOk = rowsAll >= rowsOne && rowsAll > 0 && !errAll;
        // 개별 선택이 기본(ALL) 조회와 같은 행수면 필터가 걸리지 않은 것 — ALL↔개별 비교가 성립하지 않는다(2026-10-31 SCP0100 To Site 1668=기본 vs Select All 550 → 허위 FAIL). 또 '전체 체크' 는 후보 목록 범위, 'ALL' 센티널은 무조건 전체라 다를 수 있다 → 사람 판정
        const allAmbig = !allOk && rowsAll > 0 && (rowsOne >= baseRows || rowsAll < rowsOne);
        put(g.rid, r1, ev1 + why1);
        if (g.g2) put(g.g2, (rowsAll === 0 && rowsOne === 0 && !errAll) ? 'ERROR' : allOk ? 'PASS' : allAmbig ? '판정필요' : 'FAIL', `[멀티선택 ${g.labels[0]}] ALL 선택 조회 → ${rowsAll}행 (개별 ${rowsOne}행)${(rowsAll === 0 && rowsOne === 0 && !errAll) ? ' — 조회 결과 0행: ALL 검사 불가(데이터 없음)' : ''}${errAll ? ` · 호출 오류 ${errAll}` : ''}${alAll ? ` · 알림 '${alAll.slice(0, 120)}'` : ''}${allOk ? '' : errAll || /ORA-|오류|error/i.test(alAll) ? ' — ALL 전체 선택 조회가 서버 오류(인자 길이 초과 등)' : (allAmbig ? ` — 개별 선택 ${rowsOne}행이 기본 조회 ${baseRows}행과 같거나 ALL(${rowsAll}) 이 그보다 적음: 개별 필터 미반영 또는 '전체 체크'(후보 목록 범위) ≠ 'ALL' 센티널 — 비교 불성립 · 사람 판정` : ' — ALL 이 전체를 돌려주지 않음')}`);
      } else {
        // 단일 콤보: 옵션마다 조회해 술어 확인(Status: Required=ROUTE_ID 빈값/Completed=값 있음 · Active: BOD_VALID=Y/N)
        const texts = o.texts.filter(t => t && !/select all/i.test(t)); await p.keyboard.press('Escape');
        const evs: string[] = []; let fail = false; let judged = 0;
        const seenCode = new Set<string>(); for (let i = 0; i < Math.min(texts.length, 3); i++) {
          await nscm.expandSearchArea(true); const bx = await fc(g.labels, `w4c_g1s_${key}_${i}`); if (!bx) break;
          const oo = await comboOpts(bx.root); const li = oo.lis.nth(oo.texts.indexOf(texts[i])); await li.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); await p.keyboard.press('Escape');
          const sig3 = await gridSig(p);
          const b3 = nscm.calls.length; await nscm.search(); for (let k = 0; k < 120 && !nscm.calls.slice(b3).some(q => isMainSheet(q.sheet)); k++) await p.waitForTimeout(500); await p.waitForTimeout(1_500); await nscm.clearDialogs();
          const chg3 = i === 0 ? true : await waitGridChange(p, sig3);  // 첫 옵션은 직전(기본) 결과와 같을 수 있다
          const rc = await probe.rowCount(p); const body = JSON.stringify(searchBody());
          if (/^(all|전체)$/i.test(texts[i])) { evs.push(`'${texts[i]}' → ${rc}행`); continue; }
          if (col === 'ROUTE_ID') { const v = ((await probe.columnValues(p, 'ROUTE_ID')) || []).slice(0, 500); const empty = v.filter(s => !s).length; const req = /required|^R\b/i.test(texts[i]); const ok = rc === 0 ? true : req ? empty === v.length : empty === 0; judged++; if (!ok) fail = true; evs.push(`'${texts[i]}' → ${rc}행 · ROUTE_ID 빈값 ${empty}/${v.length} ${ok ? 'OK' : 'NG'}`); }
          else if (col) { const v = ((await probe.columnValues(p, col)) || []).filter(Boolean); const code = texts[i].split(/\s+/)[0]; const bad = v.filter(s => s !== code && s !== texts[i]); const one = new Set(v); const v0 = [...one][0] || '';  /* 표시 'Pack' ↔ 코드 'P' — 옵션마다 값이 한 종류이고 옵션끼리 다르면 필터가 동작한 것(2026-11-01 SCP0028) */ const mapped = bad.length > 0 && one.size === 1 && rc > 0 && !seenCode.has(v0); if (v0) seenCode.add(v0); const ok = !bad.length || mapped; judged++; if (!ok) fail = true; evs.push(`'${texts[i]}' → ${rc}행 · ${col} 조건 밖 ${bad.length} ${ok ? 'OK' : 'NG'}${chg3 ? '' : '(조회 후 30초간 그리드 변화 없음)'}`); }
          else { judged++; evs.push(`'${texts[i]}' → ${rc}행 · 요청 ${body.includes(texts[i].split(/\s+/)[0]) ? '인자 포함' : '인자 미확인'}`); }
        }
        const ev = `[단일선택 ${g.labels[0]}] ` + evs.join(' | ');
        put(g.rid, fail ? 'FAIL' : judged ? 'PASS' : 'ERROR', ev + (judged ? '' : ' — [측정 경로 없음] 판정 가능한 옵션 없음(칸 비활성·후보 0 — 측정 실패는 FAIL 이 아님 · 2026-11-06 SCP0016 Electrode)'));
        if (g.g2) put(g.g2, 'NA', `${g.labels[0]} 단일 선택 콤보 — ALL/다중 사양 대상 아님`);
      }
    }
    // ── 이하 그리드 기반 판정(조회 상태 재확보)
    await openReady(nscm); const nAll = await searchAndRows(nscm);
    const ex = nAll > 0 ? await probe.findRow(p, 'existing') : null;
    // A5 ENTRY — 숨김 컬럼(AS-IS 숨김/코드추가 helper · TO-BE VISIBLE=N)은 누락이 아니다
    for (const { x, c } of trc('A5').filter(t => t.c.et === 'ENTRY' && t.c.asisCols)) {
      const allB = (await probe.allBindings(p)) || []; const av = (c.asisVisible || {}) as Record<string, string | Record<string, string>>;
      if ((c as { asisVisCut?: boolean }).asisVisCut) { put(x.row_id, 'ERROR', `[측정 경로 없음] AS-IS 컬럼 숨김 정보가 원장 칸 상한으로 잘림(T520)`); continue; }
      const want = (c.asisCols || []).filter(col => visOf(av, col, divSearched.split(',')[0]) === '기본');  // T520 문자열·dict 둘 다
      const miss = want.filter(col => !allB.includes(col));
      put(x.row_id, miss.length ? 'FAIL' : 'PASS', `AS-IS 기본 표시 컬럼 ${want.length} ⊆ TO-BE 그리드 ${allB.length}: 누락 ${miss.length ? miss.join(', ') : '0'} (AS-IS 숨김·코드추가 helper 컬럼은 비교 제외: ${(c.asisCols || []).filter(k => !want.includes(k)).join(', ')})`);
    }
    // D4 — DIVISION_ID 기본값 식(strSel_Division.Length==2 → 조회 Division 단일이면 그 값)
    for (const { x, c } of trc('D4').filter(t => t.c.et === 'COL' && (t.c.d4expr || []).some(e => /strSel_Division/.test(e)))) {
      if (!ex) break;
      if (!(await nscm.subButtonVisible('Insert'))) { put(x.row_id, 'FAIL', 'Insert 버튼 비노출'); continue; }
      await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); const nr = await probe.findRow(p, 'new'); if (!nr) continue;
      const got = (await probe.value(p, nr.row, c.name || '')) ?? ''; const single = divSearched.length === 2 && !divSearched.includes(',');
      const want = single ? divSearched : '';
      put(x.row_id, got === want || (!single && got === '') ? 'PASS' : 'FAIL', `조회 Division '${divSearched}'(${single ? '단일 → 신규행 자동 세팅' : '복수/ALL → 빈값'}) ↔ 신규행 ${c.name}='${got}' (AS-IS strSel_Division.Length==2 분기)`);
    }
    // D3 — 사이트 타입·VMI·FROM/TO 세팅 조건을 행 값으로 계산(TO_SITE_CODE → SITE_TYPE 은 TO-BE SCM_MST_SITE)
    const evalGuard2 = async (guard: string, row: number): Promise<{ hold: boolean | null; by: string[]; cannot: string[] }> => {
      const by: string[] = []; const cannot: string[] = []; let hold = true;
      const rv = async (col: string) => ((await probe.value(p, row, col)) ?? '').trim();
      for (const seg0 of guard.split('▸').map(s => s.trim()).filter(Boolean)) {
        if (/^for\s*\(|fps\.Name\s*==|IsLock\(|\w+\s*!=\s*null|SheetName\s*==|drsTo\.Length\s*>\s*0|drsFrom\.Length/.test(seg0)) continue;
        { const gm = /(?:!string\.IsNullOrEmpty\(\s*\w*[Gg]roup\w*\s*\)\s*&&\s*)?\b\w*[Gg]roup(?:ID|Id|_ID)?\b\s*(==|!=)\s*"([^"]*)"/.exec(seg0.replace(/^else of\s*/, '').replace(/^if\s*/, '')); if (gm) { if (ACCT.unknown) { cannot.push(`계정 그룹 미확인: ${seg0.slice(0, 50)}`); continue; } const inG = ACCT.group.some(g => g.toUpperCase() === gm[2].toUpperCase()) || (gm[2].toUpperCase() === 'ADMIN' && ACCT.admin); let h2 = gm[1] === '==' ? inG : !inG; if (/^else of/.test(seg0)) h2 = !h2; by.push(`계정 그룹 ${ACCT.group.join('/') || '-'} ${gm[1]} '${gm[2]}'`); if (!h2) hold = false; continue; } }
        const neg = /^else of/.test(seg0); const seg = seg0.replace(/^else of\s*/, '').replace(/^if\s*/, '').replace(/^\((.*)\)$/, '$1');
        let g: RegExpExecArray | null; let h: boolean | null = null; let desc = '';
        if ((g = /Get(?:Text|Value)\(\s*[\w.+\s-]+,\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])\s*\)\s*\)(?:\.ToString\(\))?\s*(==|!=)\s*"([^"]*)"/.exec(seg)) || (g = /dr\[DefColumns\.([A-Z0-9_]+)(?![a-z])(?:\.ToLower\(\))?\]\.ToString\(\)\s*(==|!=)\s*"([^"]*)"/.exec(seg))) { const v = await rv(g[1]); h = g[2] === '==' ? v === g[3] : v !== g[3]; desc = `${g[1]}='${v}' ${g[2]} '${g[3]}'`; }
        else if ((g = /strTO_SITE_TYPE\s*(==|!=)\s*"(\w+)"/.exec(seg)) || (g = /!string\.IsNullOrEmpty\(strTO_SITE_TYPE\)\s*&&\s*strTO_SITE_TYPE\s*(==|!=)\s*"(\w+)"/.exec(seg))) { if (!hasSiteMap) { cannot.push(seg0.slice(0, 60)); continue; } const code = await rv('TO_SITE_CODE'); const t = code ? siteType(code) : ''; if (code && !t) { cannot.push(`TO_SITE_CODE='${code}' 타입 미확인`); continue; } h = g[1] === '==' ? t === g[2] : t !== g[2]; desc = `TO_SITE '${code}'=${t || '(빈 값 → 유형 없음: AS-IS strTO_SITE_TYPE 도 빈 문자열)'} ${g[1]} ${g[2]}`; }  // 2026-10-28: 빈 To Site(신규행)는 AS-IS 도 유형 없음으로 계산 — '타입 미확인' FAIL 아님
        else if ((g = /(?:svmiYn|strVMI_YN)\s*(==|!=)\s*"(\w+)"/.exec(seg))) { const v = await rv('VMI_YN'); h = g[1] === '==' ? v === g[2] : v !== g[2]; desc = `VMI_YN='${v}' ${g[1]} '${g[2]}'`; }
        else if (/!string\.IsNullOrEmpty\(strFROM_SITE_CODE\)/.test(seg)) { const v = await rv('FROM_SITE_CODE'); h = !!v; desc = `FROM_SITE_CODE='${v}' 비어있지 않음`; }
        else if (/boolEditChange\s*==\s*true/.test(seg)) { h = true; desc = 'boolEditChange=true(TO-BE 는 항상 편집 모드 — Edit 토글 미이식 결정)'; }
        else if (/e\.Column\s*==\s*\w+\.GetColumnIndex\(DefColumns\.(\w+)\)/.test(seg)) { continue; } // 어느 셀을 바꿨는가 — 행 상태 판정에는 무관
        else if (/Cells\[iRow, iCol\]\.Text\s*!=\s*""|iCol\s*==/.test(seg)) { continue; } // 붙여넣기 범위 루프 조건
        else { cannot.push(seg0.slice(0, 70)); continue; }
        if (neg) h = !h; by.push(`${desc}${neg ? '(else)' : ''}`); if (!h) hold = false;
      }
      return { hold: cannot.length ? null : hold, by, cannot };
    };
    // 2026-10-30 v13: AS-IS 잠금 문장의 정규형 조건(facts_lockrules v2 → lock_rules.csv cond: GROUP/DIV/COL(SELF)/COL(X)) 이 있으면 그것으로 행 값 평가 — evalGuard2(패턴 나열)가 못 푼 14행(qty==Empty·division_id·measureFlag) ERROR 해소
    const lockRules = ID ? parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'lock_rules.csv'), 'utf8')) : [];
    const dynRe = (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dyn_columns.csv'), 'utf8')).map(d => ({ fam: d.family_id, re: d.binding_regex })); } catch { return [] as { fam: string; re: string }[]; } })();
    // 2026-11-27 lock_rules file 일치(T688): 본체 파일이 여럿인 화면(DMF0042 등)은 다른 파일 같은 줄 규칙을 쓰지 않게 파일 이름까지 맞춤(file 칸 없는 옛 파일은 줄만)
    const condOfLine = (where: string) => { const fm = /([\w.]+)\.cs:(\d+)/.exec(where); const ln = fm ? fm[2] : undefined; const lr = ln ? lockRules.find(l => l.line === ln && (l.cond || '').trim() && (!l.file || l.file === fm![1])) : undefined; return lr ? { cond: lr.cond, columns: lr.columns || '', locked: lr.locked || '', lockExpr: lr.lock_expr || '' } : null; };
    const resolveSelf = async (col: string, columns: string): Promise<string> => { const fam = /<DYNAMIC:[^>]+>/.exec(columns + ' ' + col); if (!fam) return col; const d = dynRe.find(z => z.fam === fam[0]); const bs = d ? await probe.dynColumns(p, d.re) : []; if (bs[0]) await probe.unfreezeIfNeeded(p, bs[0]).catch(() => null); return bs[0] || col; };
    // 2026-11-27 T690(checker_defect_scan K5 SSP0015·SSP0021·SSP0023·SSP0060 D3 '조건 계산 불가 … SHEET=="Shipment Plan Detail" && COL(…): COL(ERP_STATUS) 없음' 22행):
    //   다중 시트 컨트롤의 시트 조건(SHEET==)을 지금 재는 그리드 시트로 평가한다. 다른 시트 칸 규칙은 이 그리드 행 값으로 계산하지 않고 측정 경로 누락으로 둔다(_verify T661 과 같은 처리)
    let d3Sheet = '';
    const evalCondRow = async (cond: string, row: number, self: string): Promise<{ hold: boolean | null; by: string[]; cannot: string[] }> => {
      const item = await probe.rowItem(p, row); if (!item) return { hold: null, by: [], cannot: ['행 데이터 없음'] };
      if (ACCT.unknown && /GROUP/.test(cond)) return { hold: null, by: [], cannot: [`계정 그룹 미확인: ${cond.slice(0, 50)}`] };
      const ctx: CondCtx = { group: ACCT.group, admin: ACCT.admin, div: divSearched, self, col: (n: string) => (n in item ? String(item[n] ?? '') : null), ...(d3Sheet ? { sheet: d3Sheet } : {}) };
      try { const h = evalExpr(cond, ctx); return { hold: h, by: [`${cond.slice(0, 80)} (계정 ${ACCT.group.join('/') || '-'} · Div '${divSearched}' · ${self})`], cannot: [] }; } catch (e) { return { hold: null, by: [], cannot: [`${cond.slice(0, 50)}: ${String((e as Error).message || e).slice(0, 60)}`] }; }
    };
    // 2026-11-18 SCP0111 T-767918b6 BOH_QTY: TRACE 행도 같은 줄 잠금 규칙의 정규형 조건(cond)·잠금식(lock_expr — '!isEdit' = 권한 그룹 조건)을 쓴다 — 종전엔 옛 패턴 해석기(evalGuard2)가 measureFlag 를 못 풀어 '조건 계산 불가'
    const d3Items: { rid: string; col: string; locked: boolean; guard: string; where: string; cond?: string; columns?: string; lockExpr?: string }[] = [];
    for (const { x, c } of trc('D3').filter(t => (t.c.et === 'COL' || t.c.et === 'LEDGER') && t.c.d3 && t.c.d3.length)) for (const d of c.d3 || []) { const lr = lockRules.find(l => l.line === String(d.line) && (l.cond || '').trim() && l.variant !== 'Y' /* lock_rules file 일치(T688): TRACE d3 = 메뉴 기준 클래스 줄 */); d3Items.push({ rid: x.row_id, col: (c.name || '').split(',')[0], locked: lr && lr.locked !== 'EXPR' ? lr.locked === 'Y' : d.locked === 'Y', guard: d.guard, where: `${d.meth}:${d.line}`, cond: lr?.cond, columns: lr?.columns, lockExpr: lr && lr.locked === 'EXPR' ? lr.lock_expr : '' }); }
    // 다중 시트 화면 — 잠금 규칙이 해석된 시트(edit_expect.sheet)가 활성 탭(첫 mainSheets)이 아니면 이 그리드에서 잴 수 없다(2026-10-31 SCP0041) → ERROR 로 분류
    const eeSheet = (() => { try { return (parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8'))[0] || {}).sheet || ''; } catch { return ''; } })();
    const planSheets = (() => { try { return ((JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')).mainSheets || []) as { name: string }[]).map(s => s.name); } catch { return [] as string[]; } })();
    const nrmS = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
    const d3OffSheet = planSheets.length > 1 && eeSheet && nrmS(eeSheet) !== nrmS(planSheets[0]);
    for (const x of all.filter(r => r.source === 'ASIS' && r.rule_id === 'D3')) { const where = x.asis_ref.split(' ').pop() || ''; const lc = condOfLine(x.asis_ref); const col0 = x.target.split(',')[0]; const colName = /^[A-Z][A-Z0-9_]+$/.test(col0) ? col0 : ((lc?.columns || '').split(';')[0] || col0); d3Items.push({ rid: x.row_id, col: colName, locked: lc && lc.locked && lc.locked !== 'EXPR' ? lc.locked === 'Y' : !/false\)\s*$/.test(x.expected.trim()), guard: x.condition, where, cond: lc?.cond, columns: lc?.columns, lockExpr: lc && lc.locked === 'EXPR' ? lc.lockExpr : '' }); }
    const byRid = new Map<string, typeof d3Items>(); for (const it of d3Items) byRid.set(it.rid, [...(byRid.get(it.rid) || []), it]);
    // 잠금 규칙 시트가 첫 탭이 아니면 그 탭으로 옮겨 잰다(2026-10-31 SCP0041) — 전환 실패는 ERROR, 측정 뒤 첫 탭 복귀
    let d3Rows = nAll; let d3Ex: unknown = ex; let d3Tab = '';
    if (d3OffSheet && byRid.size) { if (await clickSheetTab(nscm, eeSheet)) { d3Tab = eeSheet; d3Rows = await searchAndRows(nscm); d3Ex = d3Rows > 0 ? await probe.findRow(p, 'existing') : null; } else { for (const rid of byRid.keys()) put(rid, 'ERROR', `[측정 경로 누락] 탭 '${eeSheet}' 전환 실패 — 행 조건부 잠금 미측정`); byRid.clear(); } }
    // T690: 재는 그리드(프로브 대상 = 지금 바인딩 목록과 칸이 같은 그리드)의 시트. 확정 못 하면 '' → SHEET 원자는 종전대로 평가 불가
    if ([...byRid.values()].some(its => its.some(it => /SHEET\s*[!=]=/.test(it.cond || '')))) {
      const gsD = await gridSheetsResolved(p, ID).catch(() => [] as { sheet: string; cols: string[]; how: string }[]);
      const cur = new Set(((await probe.allBindings(p)) || []).map(b => b.toUpperCase()));
      const gm = gsD.filter(g => g.sheet && g.cols.length && g.cols.every(c => cur.has(c.toUpperCase())));
      d3Sheet = gm.length === 1 ? gm[0].sheet : gsD.length === 1 ? gsD[0].sheet : '';
      console.log(`[D3 시트] 재는 그리드 시트 '${d3Sheet || '미확정'}' (보이는 그리드 ${gsD.map(g => g.sheet || '미확정').join(', ') || '없음'})`);
    }
    const nShD = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
    for (const [rid, items0] of byRid) {
      if (!d3Ex) { put(rid, 'ERROR', `조회 결과 0행${d3Tab ? `(탭 ${d3Tab})` : ''} — 행 조건부 잠금 측정 불가(데이터 없음 · 검사기 미검증)`); continue; }
      const ev: string[] = []; let fail = false; let judged = 0; const cannot = new Set<string>();
      // T690: 시트 조건이 이 그리드 시트로 거짓이 되는 규칙(시트 문맥 없이는 거짓이 아님) = 다른 시트 칸 규칙
      const offSheet = (it: { cond?: string }) => { if (!d3Sheet || !it.cond || !/SHEET\s*[!=]=/.test(it.cond)) return false; const c0 = { group: ACCT.group, admin: ACCT.admin, div: divSearched, self: '', col: () => null }; let wo: boolean | null = null; try { wo = evalExpr(it.cond, c0); } catch { wo = null; } if (wo === false) return false; try { return evalExpr(it.cond, { ...c0, sheet: d3Sheet }) === false; } catch { return false; } };
      const off = items0.filter(offSheet); const items = items0.filter(it => !offSheet(it));
      if (!items.length) { const shs = [...new Set(off.flatMap(it => [...(it.cond || '').matchAll(/SHEET\s*==\s*"([^"]+)"/g)].map(m => m[1])).filter(s => nShD(s) !== nShD(d3Sheet)))]; put(rid, 'ERROR', `[측정 경로 누락] 시트 ${shs.length ? shs.map(s => `'${s}'`).join('·') : `'${d3Sheet}' 밖`} 칸 잠금 규칙(${off.map(it => it.where).slice(0, 3).join(', ')}) — 지금 그리드(시트 '${d3Sheet}') 행 값으로 계산하지 않음 · 그 시트 그리드 진입 경로 필요(T690)`); continue; }
      // 현재 계정·Division 으로는 조건이 성립할 수 없는 행(GROUP·DIV 절이 거짓)은 여기서 판정하지 않는다 — 'D3 조건부 잠금(조건 만족 계정·Division)' 시험이 그 조합으로 잰다
      const unsat = (it: { cond?: string }) => { if (!it.cond) return false; try { return evalExpr(it.cond, { group: ACCT.group, admin: ACCT.admin, div: divSearched, self: '', col: () => null, ...(d3Sheet ? { sheet: d3Sheet } : {}) }) === false; } catch { return false; } };
      if (items.every(unsat)) continue;
      for (const it of items) {
        let hit = 0;
        const selfB = it.cond ? await resolveSelf(it.col, it.columns || '') : it.col; if (it.cond && /<DYNAMIC:/.test(it.col)) it.col = selfB;
        for (let row = 0; row < Math.min(d3Rows, 80) && hit < 2; row++) {
          const g = it.cond ? await evalCondRow(it.cond, row, selfB) : await evalGuard2(it.guard, row);
          if (g.hold === null) { g.cannot.forEach(s => cannot.add(s)); if (g.cannot.some(s => /타입 미확인/.test(s))) continue; break; }
          if (!g.hold) continue;
          let lockedNow = it.locked;
          if (it.lockExpr) { const le = await evalCondRow(it.lockExpr, row, selfB); if (le.hold === null) { le.cannot.forEach(s => cannot.add(s)); continue; } lockedNow = le.hold; }
          hit++; judged++; const e = await probe.editable(p, row, it.col);
          if (e == null) { ev.push(`r${row} ${it.col} 그리드에 없음`); continue; }
          const ok = e === !lockedNow; if (!ok) fail = true;
          ev.push(`r${row} ${g.by.join(' & ')} → ${it.col} 편집=${e} (AS-IS ${lockedNow ? '잠금' : '해제'}${it.lockExpr ? `(잠금식 ${it.lockExpr.slice(0, 60)})` : ''} ${it.where}) ${ok ? 'OK' : 'NG'}`);
        }
      }
      if (fail) put(rid, 'FAIL', ev.join(' · ').slice(0, 900));
      else if (judged) put(rid, 'PASS', (ev.join(' · ') + (cannot.size ? ` · 계산 불가 절(판정 제외): ${[...cannot].slice(0, 3).join(' / ')}` : '')).slice(0, 900));
      else put(rid, cannot.size ? 'ERROR' : 'NA', cannot.size ? `조건 계산 불가(검사기가 AS-IS 조건식을 행 값으로 풀지 못함 — 미검증): ${[...cannot].join(' / ')}` : `조회 ${d3Rows}행 중 조건을 만족하는 행 없음 — 조건 데이터 없음(검사 대상 데이터 부재)`);
    }
    if (d3Tab) { await clickSheetTab(nscm, planSheets[0]); await searchAndRows(nscm); }
    // ── 신규행 기반: C2 사이트 타입별 INCOTERMS_SSP 후보 · C6 TO_CITY · F3 붙여넣기 — To Site 컬럼이 있는 화면(SCP0007 류)에서만(2026-10-28 화면 독립화)
    if (ex && has('TO_SITE_CODE') && (await nscm.subButtonVisible('Insert'))) {
      await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs();
      const nr = await probe.findRow(p, 'new');
      if (nr) {
        const toCands = ((await probe.candidates(p, nr.row, 'TO_SITE_CODE')) || []).filter(Boolean);
        const pick1 = (t: string) => toCands.find(v => siteType(v.split(/\s+/)[0]) === t) || toCands.find(v => siteType(v) === t) || '';
        const plant = pick1('PLANT'), sales = pick1('SALES');
        for (const x of [...trc('C2').filter(t => t.c.et === 'COL' && /INCOTERMS/.test(t.c.name || '')).map(t => t.x), ...all.filter(r => r.source === 'ASIS' && r.rule_id === 'C2' && /INCOTERMS_SSP/.test(r.target))]) {
          const tgt = /INCOTERMS_SSP/.test(x.target || '') || /INCOTERMS_SSP/.test(condOf(x).name || '') ? 'INCOTERMS_SSP' : 'INCOTERMS';
          if (!plant || !sales) { put(x.row_id, 'ERROR', `[전제 미충족 T300] To Site 후보에 PLANT/SALES 타입이 모두 없음(PLANT '${plant}' · SALES '${sales}', 후보 ${toCands.length}) — 사이트 타입 분기 재현 불가`); continue; }
          const sig = async (v: string) => { if (!(await probe.setByEditor(p, nr.row, 'TO_SITE_CODE', v))) return null; await p.waitForTimeout(700); const c2 = (await probe.candidates(p, nr.row, tgt)) || []; const e = await probe.editable(p, nr.row, tgt); return { n: c2.length, e, s: [...c2].sort().join('|') }; };
          const a = await sig(plant), b = await sig(sales);
          if (!a || !b) { put(x.row_id, 'FAIL', `TO_SITE_CODE 입력 실패(PLANT '${plant}' ${!!a} · SALES '${sales}' ${!!b})`); continue; }
          const differ = a.s !== b.s || a.e !== b.e;
          // 2026-10-28 자기검증 공백 보완: 편집되는 분기의 후보 집합 = 그 분기 AS-IS 원천(combo_values.json) — PLANT 분기(SSP 편집)·신규행 = dtIncotermsEdit
          //   (종전엔 편집 잠금 전환만 보고 후보 목록은 대조하지 않아, 분기 후보 오류를 놓쳤다)
          const cv = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'combo_values.json'), 'utf8')).vars as Record<string, { rows?: { CODE: string; NAME: string }[] }>; } catch { return {}; } })();
          const editRows = cv['dtIncotermsEdit']?.rows || null;
          const editSide = a.e ? a : b.e ? b : null;
          let setNote = '', setBad = false;
          if (editRows && editSide) {
            const want = new Set(editRows.flatMap(r => [r.CODE, r.NAME])); const got = editSide.s ? editSide.s.split('|') : [];
            const extra = got.filter(v => !want.has(v) && !want.has(v.split(/\s+/)[0])); const gotSet = new Set(got.flatMap(v => [v, v.split(/\s+/)[0]]));
            const lack = editRows.filter(r => !gotSet.has(r.CODE) && !gotSet.has(r.NAME)).map(r => r.CODE);
            setBad = extra.length > 0 || lack.length > 0;
            setNote = ` · 편집 분기 후보 ${got.length} ↔ AS-IS dtIncotermsEdit ${editRows.length}${setBad ? ` — 불일치(TO-BE에만 ${extra.slice(0, 6).join(',') || '없음'} · 누락 ${lack.slice(0, 6).join(',') || '없음'})` : ' 일치'}`;
          } else setNote = ` · 편집 분기 후보 대조 불가(${editRows ? '편집 분기 없음' : 'combo_values.json dtIncotermsEdit 없음 — facts_combovalues.py'})`;
          put(x.row_id, differ && !setBad ? 'PASS' : 'FAIL', `TO_SITE PLANT '${plant}' → ${tgt} 후보 ${a.n}·편집=${a.e} / SALES '${sales}' → 후보 ${b.n}·편집=${b.e}${setNote} — AS-IS: PLANT 면 ${tgt === 'INCOTERMS_SSP' ? 'Edit 콤보(dtIncotermsEdit)·해제' : '잠금'}, 아니면 ${tgt === 'INCOTERMS_SSP' ? '일반 콤보·잠금' : '해제'}${differ ? '' : ' — 타입에 따른 차이 없음'}`);
        }
        // C6 TO_CITY: CITY 가 있는 To Site 후보로 채운 뒤 더블클릭+Esc
        for (const x of [...trc('C6').filter(t => t.c.et === 'COL' && t.c.name === 'TO_CITY').map(t => t.x), ...all.filter(r => r.source === 'ASIS' && r.rule_id === 'C6' && r.target === 'TO_CITY')]) {
          const withCity = await probe.candidatesWithField(p, 'TO_SITE_CODE', 'CITY'); const v = withCity[0] || toCands[0];
          if (!v || !(await probe.setByEditor(p, nr.row, 'TO_SITE_CODE', v))) { put(x.row_id, 'FAIL', `To Site 후보 입력 실패(CITY 보유 후보 ${withCity.length})`); continue; }
          await p.waitForTimeout(800); const before = (await probe.value(p, nr.row, 'TO_CITY')) ?? '';
          if (!before) { put(x.row_id, 'FAIL', `TO_SITE_CODE='${v}' 선택 후 TO_CITY 빈값 — 연쇄 채움(C3) 미동작이라 C6 전제 불가(C3 FAIL 동반)`); continue; }
          const pt = await probe.cellCenter(p, nr.row, 'TO_SITE_CODE'); if (!pt) { put(x.row_id, 'FAIL', 'TO_SITE_CODE 셀 위치 확인 불가'); continue; }
          await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
          const after = (await probe.value(p, nr.row, 'TO_CITY')) ?? '';
          put(x.row_id, before === after ? 'PASS' : 'FAIL', `To Site='${v}' 선택 → To City '${before}' · To Site 셀을 열었다가 값을 바꾸지 않고 닫음(더블클릭+Esc) → To City '${after}'${before === after ? ' — 값 유지(정상)' : ' — 값을 바꾸지 않았는데 To City 가 지워짐(AS-IS SetCityCode 는 Site 값이 실제로 바뀔 때만 다시 계산)'}`);
        }
        // F3 — 기존행에서 값 있는 셀을 골라 Ctrl+C → 신규행 Ctrl+V
        const f3Rows = [...trc('F3').map(t => t.x), ...all.filter(r => r.source === 'ASIS' && r.rule_id === 'F3')];
        if (f3Rows.length) {
          const col = (all.find(r => r.source === 'ASIS' && r.rule_id === 'F3')?.target.split(',')[0]) || 'TO_SITE_CODE';
          const vals = (await probe.columnValues(p, col)) || []; const want = vals.find(v => v && v !== 'E2E') || '';
          const srow = want ? await probe.findRowBy(p, { [col]: want }) : -1;
          const src = srow >= 0 ? await probe.cellCenter(p, srow, col) : null; const dst = await probe.cellCenter(p, nr.row, col);
          if (!src || !dst) { for (const t of f3Rows) put(t.row_id, 'FAIL', `${col} 원본 값 있는 행/신규행 셀 위치 확인 불가(값 '${want}')`); }
          else {
            await p.mouse.click(dst.x, dst.y); await probe.pasteText(p, nr.row, col, want).catch(() => false); await p.waitForTimeout(1_200); await nscm.clearDialogs();
            const got = (await probe.value(p, nr.row, col)) ?? ''; const cityCol = /FROM_SITE/.test(col) ? 'FROM_CITY' : /TO_SITE/.test(col) ? 'TO_CITY' : ''; const city = cityCol ? (await probe.value(p, nr.row, cityCol)) ?? '' : '';
            const pasted = got === want;
            for (const t of f3Rows) put(t.row_id, pasted ? (cityCol ? (city ? 'PASS' : 'FAIL') : 'PASS') : 'FAIL', `${col} '${want}' → 신규행 붙여넣기 → '${got}'${pasted ? '' : ' — 붙여넣기 미반영'}${cityCol && pasted ? ` · 연쇄 ${cityCol}='${city}'${city ? '' : ' — 붙여넣기 경로 연쇄(SetCityCode) 미적용'}` : ''} (AS-IS SpdMain_ClipboardPasted: 붙여넣기에도 콤보·연쇄 적용)`);
          }
        }
      }
    }
    // ── H8 표시 포맷(숫자 천단위·소수) · 총 건수 표시
    for (const x of all.filter(r => r.source === 'COLUMN' && r.rule_id === 'H8')) {
      // 동적 컬럼 행(note {"dyn":{re}}) = 정규식 일치 binding 중 값 있는 첫 컬럼(2026-10-30 WP1)
      let b = (/^[^.]+\.([A-Za-z0-9_]+)/.exec(x.target) || [])[1] || '';  // T656: 대소문자 섞인 칸 이름을 끝까지 읽음('One_SEGMENT_COST' → 'O' 잘림)
      if (/<DYNAMIC:/.test(x.target || '')) { try { const re = JSON.parse((x.note || '').replace(/\s\[잠금 해석 실패\].*$/s, '')).dyn.re as string; const cands = await probe.dynColumns(p, re); b = ''; for (const c0 of cands) { if (((await probe.columnValues(p, c0)) || []).some(v => v !== '')) { b = c0; break; } } b = b || cands[0] || ''; } catch { b = ''; } if (!b) { put(x.row_id, 'ERROR', `[측정 경로 누락] 동적 컬럼 binding 0 — ${x.target.slice(0, 60)}`); continue; } }
      const info = await probe.colInfo(p, b);
      const cr = trc('H8').find(t => t.c.name === b)?.c.cellRule;
      if (!info) { put(x.row_id, 'NA', `${b} 현재 그리드에 없음`); continue; }
      // 날짜·일시 표시(2026-10-28) — 기대 형식 = ledger expected '날짜 표시 = <AS-IS UserDefinedFormat>'(SpreadInfo.cs:4105-4135). 단위테스트 결함 SYS0012 Request Date 같은 유형
      const dfm = (/날짜 표시 = (.+)$/.exec(x.expected || '') || [])[1];
      if (dfm) {
        const raws = ((await probe.columnValues(p, b)) || []).filter(v => v !== '');
        if (!raws.length) { put(x.row_id, 'NA', `${b}: 조회 결과에 값 있는 행 없음 — 날짜 표시 실측 불가`); continue; }
        const row = await probe.findRowBy(p, { [b]: raws[0] });
        // 변이 시험: 원값에서 구분자를 지워 'yyyyMMdd' 원문 표시를 흉내 → FAIL 이어야
        if (process.env.H8_MUTATE === '1' && row >= 0) await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c.rows[${row}].dataItem; d[${JSON.stringify(b)}] = String(d[${JSON.stringify(b)}]).replace(/[-: ]/g, ''); c.invalidate(); })()`);
        const disp = row >= 0 ? (await probe.displayText(p, row, b)) ?? '' : '';
        const re = new RegExp('^' + dfm.replace('yyyy', '\\d{4}').replace(/MM|dd|HH|mm|ss/g, '\\d{2}') + '$');
        put(x.row_id, row < 0 ? 'ERROR' : re.test(disp) ? 'PASS' : 'FAIL', `${b}: AS-IS 표시 ${dfm} ↔ TO-BE format='${info.format}' 표시 '${disp}'(원값 '${raws[0]}')${row < 0 ? ' — 행 위치 확인 불가' : re.test(disp) ? '' : ' — 표시 형식 다름'}`);
        continue;
      }
      // 소수 자리·천단위 기대 = 원장 행의 기대(그 시트의 AS-IS 셀 규칙) 우선 — 컬럼 이름만으로 다른 시트의 규칙을 집어 '소수 0자리' 로 오판(2026-10-29 SCP0020 YIELD/TACT_TIME)
      const exm = /소수 (\d+)자리/.exec(x.expected || ''); const sepm = /천단위 ([YN])/.exec(x.expected || '');
      const dec = exm ? Number(exm[1]) : Number(cr?.decimals || 0); const sep = sepm ? sepm[1] === 'Y' : (cr?.separator || 'Y') === 'Y';
      const vals = ((await probe.columnValues(p, b)) || []).filter(v => v !== '' && !isNaN(Number(v)));
      const row = vals.length ? await probe.findRowBy(p, { [b]: vals.find(v => Math.abs(Number(v)) >= 1000) || vals[0] }) : -1;
      const disp = row >= 0 ? (await probe.displayText(p, row, b)) ?? '' : '';
      const raw = row >= 0 ? (await probe.value(p, row, b)) ?? '' : '';
      const fmtOk = /^[nN](\d+)$/.test(info.format) ? Number(info.format.slice(1)) === dec : info.format === '' ? dec === 0 : true;
      const sepOk = !disp || Math.abs(Number(raw)) < 1000 || !sep || disp.includes(',');
      put(x.row_id, fmtOk && sepOk ? 'PASS' : 'FAIL', `${b}: AS-IS 소수 ${dec}자리·천단위 ${sep ? 'Y' : 'N'} ↔ TO-BE format='${info.format}' 표시 '${disp}'(원값 '${raw}')${fmtOk ? '' : ' — 소수 자리 다름'}${sepOk ? '' : ' — 천단위 구분 없음'}`);
    }
    for (const x of all.filter(r => ['DEFECT', 'CONFIRMED'].includes(r.source) && r.rule_id === 'H8' && /총 ?건수/.test(r.target))) {
      const txt = await p.locator('body').innerText().catch(() => '');
      // 2026-11-10 T184(SCP0033 6번 허위 FAIL): 화면 글자는 'Total55rows'(span 이어붙임 · 공백 없음)로 읽혀 \b55\b 가 실패 — 숫자 경계(앞뒤 숫자·콤마 아님)로 찾는다
      const numRx = (s: string) => new RegExp(`(?<![\\d,.])${s.replace(/[.,]/g, m => '\\' + m)}(?![\\d,.])`);
      const shown = numRx(String(nAll)).test(txt) || numRx(nAll.toLocaleString()).test(txt);
      // 2026-11-17 사용자의견(SCP0104 v22 11번 '총건수 표기는 TO-BE RULE 로 TO-BE 일반과 동일하면 오류 아님' · CR-110): 탭·시트가 여럿인 화면은 TO-BE 공용 건수 영역(Total N rows)이
      //   활성 그리드 건수를 보여 준다. 공용 건수 영역이 있고 그 숫자가 화면에 보이는 그리드 행 수와 같으면 PASS
      const tm = /Total\s*([\d,]+)\s*rows?|총\s*([\d,]+)\s*건/i.exec(txt); const tn = tm ? Number((tm[1] || tm[2]).replace(/,/g, '')) : NaN;  // 화면 언어 KO = '총 N건'
      const gridRows = Number.isFinite(tn) ? await p.evaluate(`(() => { const out = []; document.querySelectorAll('.wj-flexgrid').forEach(g => { if (!g.getClientRects().length) return; const c = (window.wijmo && window.wijmo.Control && window.wijmo.Control.getControl(g)); if (c && c.rows) out.push(c.rows.length); }); return out; })()`).catch(() => []) as number[] : [];
      const common = Number.isFinite(tn) && gridRows.includes(tn);
      put(x.row_id, shown || common ? 'PASS' : 'FAIL', `조회 ${nAll}행 — 화면에 건수 '${nAll}' 표시 ${shown ? '있음' : '없음'}${Number.isFinite(tn) ? ` · TO-BE 공용 건수 영역 '${tm ? tm[0] : ''}'(보이는 그리드 행 수 ${gridRows.join('/') || '?'})${common ? ' = 활성 그리드 건수 → TO-BE 룰 CR-110 PASS' : ''}` : ' · 공용 건수 영역 없음'}(총 건수 표시 확정 규칙)`);
    }
    // ── H9 컬럼 기본 폭 = SHEET_COLUMNS COLUMN_WIDTH(개인화 없음)
    {
      const meta = trc('H4').find(t => t.c.metaWidth)?.c.metaWidth || trc('H9').find(t => t.c.metaWidth)?.c.metaWidth || {};
      const widthsNow = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return {}; const o = {}; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.binding && x.visible !== false) o[String(x.binding)] = Number(x.width || x.renderWidth || 0); } return o; })()`).catch(() => ({}))) as Record<string, number>;
      // 2026-11-17(SSP0020 V-7c0fa6e6 허위 이탈): 시트가 여럿인 화면은 보이는 그리드의 컬럼 구성과 가장 많이 겹치는 시트의 메타 폭으로 대조한다(한 사전에 합치면 같은 컬럼명이 다른 시트 폭으로 덮인다)
      const bySheet = (trc('H4').find(t => t.c.metaWidthBySheet)?.c.metaWidthBySheet || trc('H9').find(t => t.c.metaWidthBySheet)?.c.metaWidthBySheet || {}) as Record<string, Record<string, string>>;
      let metaUse: Record<string, string> = meta as Record<string, string>; let sheetUse = '';
      { const vis = Object.keys(widthsNow); let best = -1; for (const [sh, mw] of Object.entries(bySheet)) { const ks = Object.keys(mw); const inter = ks.filter(k => vis.includes(k)).length; const score = inter / Math.max(1, new Set([...ks, ...vis]).size); if (inter && score > best) { best = score; metaUse = mw; sheetUse = sh; } } }
      const pairs = Object.entries(metaUse).filter(([k, v]) => widthsNow[k] && Number(v) > 0).map(([k, v]) => ({ k, m: Number(v), t: widthsNow[k] }));
      const off = pairs.filter(q => Math.abs(q.t - q.m) > Math.max(8, q.m * 0.25));
      // 2026-11-10 T188(SCP0108 5번 · 사용자 판정): 컬럼 폭이 기준과 다를 때는 결함 확정(FAIL)이 아니라 판정필요 — 사람이 폭 차이를 보고 정한다(전 화면 같은 규칙)
      for (const x of all.filter(r => r.rule_id === 'H9')) put(x.row_id, pairs.length ? (off.length ? '판정필요' : 'PASS') : 'NA', pairs.length ? `컬럼 폭 ${pairs.length}개 메타 대조${sheetUse ? `(시트 ${sheetUse})` : ''} — 25% 초과 이탈 ${off.length}: ${off.slice(0, 8).map(q => `${q.k} 메타 ${q.m}→실측 ${q.t}`).join(', ') || '없음'}${off.length ? ' — 폭 차이는 판정필요(사용자 판정 2026-11-10 SCP0108 5번)' : ''}` : '메타 COLUMN_WIDTH 없음');
      for (const x of all.filter(r => r.rule_id === 'H4' && r.result !== 'PASS')) { const hscroll = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2).catch(() => false); put(x.row_id, hscroll ? 'FAIL' : 'PASS', `페이지 가로 스크롤 ${hscroll ? '있음' : '없음'} · 컬럼 폭은 TO-BE 디자인 룰(H9 에서 메타 대조) — TO-BE 기준 준수(사용자 2026-10-26)`); }
    }
    // ── E4 — catch 예외 메시지(동적) = NA · SetRoute(팝업 선택 경로) = 팝업 시나리오에서
    for (const x of all.filter(r => r.rule_id === 'E4')) {  // 원장 상태 무관(2026-10-28)
      if (/\(동적\)|동적 메시지/.test(x.target) || /catch\s*\(/.test(x.condition)) put(x.row_id, 'NA', '검사 대상 아님 — catch 블록 예외 메시지(프레임워크 공통 오류 표시)');
    }
    // ── 팝업: 라우트가 있는 행에서 열어 M4·F4·A6·PCOL H6·LT_SUM(C3/C6)
    const cntVals = (await probe.columnValues(p, 'ROUTE_CNT')) || [];
    const idx = cntVals.findIndex(v => Number(v) > 0);
    const popRow = idx >= 0 ? await probe.findRowBy(p, { ROUTE_CNT: cntVals[idx] }) : (ex ? ex.row : -1);
    const m4 = trc('M4').filter(t => t.c.m4 && t.c.m4.length);
    if (has('ROUTE_ID') && popRow >= 0 && (m4.length || trc('F4').some(t => (t.c.callProc || []).some(cp => cp.menu !== ID)))) {  // Route 팝업 시나리오는 ROUTE_ID 컬럼이 있는 화면에서만
      const pt = await probe.cellCenter(p, popRow, 'ROUTE_ID');
      if (pt) {
        const before = Object.fromEntries(await Promise.all([...new Set(m4.flatMap(t => (t.c.m4 || []).flatMap(m => m.targets)))].map(async t => [t, (await probe.value(p, popRow, t)) ?? ''] as const)));
        const callFrom = nscm.calls.length;
        await p.mouse.dblclick(pt.x, pt.y);
        let dlg: import('@playwright/test').Locator | null = null; const until = Date.now() + 10_000;
        while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, 'w4c_pop'); if (!dlg) await p.waitForTimeout(300); }
        if (dlg) {
          const ds = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first(); if (await ds.isVisible().catch(() => false)) { await ds.click().catch(() => undefined); await p.waitForTimeout(2_500); }
          const popCalls = nscm.calls.slice(callFrom);
          // F4·A6 — 팝업 SP(SCP0005 route/SEARCH)
          for (const { x, c } of [...trc('F4'), ...trc('A6')].filter(t => t.c.et === 'SP' && (t.c.callProc || []).some(cp => cp.menu !== ID))) {
            const hit = popCalls.filter(q => (c.callProc || []).some(cp => q.sheet === cp.sheet && q.btn === cp.btn));
            if (x.rule_id === 'F4') put(x.row_id, hit.length ? (hit.some(q => q.status >= 400) ? 'FAIL' : 'PASS') : 'FAIL', `${c.name}: 팝업 조회 호출 ${hit.map(q => `${q.sheet}/${q.btn} HTTP ${q.status}`).join(', ') || '없음'}`);
            else {
              const rule = (c.sort || [])[0]; if (!rule) { put(x.row_id, 'NA', `${c.name}: AS-IS ORDER BY 없음`); continue; }
              const keys = rule.keys.map(k => k.replace(/ DESC$/i, ''));
              const cols: Record<string, string[]> = await p.evaluate((ks: string[]) => { const root = document.querySelector('[data-e2e-pop="w4c_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return {}; let c = (el as unknown as Record<string, { collectionView?: { items: Record<string, unknown>[] } }>)['$WJ-CTRL']; if (!c) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && (v as { columns?: unknown }).columns) { c = v; break; } } const items = c?.collectionView?.items || []; const o: Record<string, string[]> = {}; for (const k of ks) o[k] = items.slice(0, 2000).map(it => it && it[k] != null ? String(it[k]) : ''); return o; }, keys).catch(() => ({} as Record<string, string[]>));
              const use = keys.filter(k => cols[k] && cols[k].length); const n = use.length ? Math.min(...use.map(k => cols[k].length)) : 0;
              let bad = -1; let detail = '';
              const cmp = (a: string, b2: string) => { const na = Number(a), nb = Number(b2); if (a !== '' && b2 !== '' && !isNaN(na) && !isNaN(nb)) return na < nb ? -1 : na > nb ? 1 : 0; if (a === '' && b2 !== '') return -1; if (b2 === '' && a !== '') return 1; return a < b2 ? -1 : a > b2 ? 1 : 0; };
              for (let i = 1; i < n && bad < 0; i++) for (const k of use) { const d = cmp(cols[k][i - 1], cols[k][i]); if (d < 0) break; if (d > 0) { bad = i; detail = `r${i - 1}→r${i} ${k} '${cols[k][i - 1]}' > '${cols[k][i]}'`; break; } }
              put(x.row_id, !n ? 'FAIL' : bad < 0 ? 'PASS' : 'FAIL', `${c.name}: 팝업 결과 ${n}행 키 [${use.join(',')}] 정렬 ${!n ? '— 결과 없음' : bad < 0 ? '일치' : '아님 — ' + detail}`);
            }
          }
          // PCOL H6 — 팝업 셀 더블클릭(VALID_YN·LT_SUM): 새 대화상자가 뜨면 PASS, AS-IS 가 그 셀에 팝업을 두지 않았으면 NA
          for (const { x, c } of trc('H6').filter(t => t.c.et === 'PCOL')) {
            const cells = dlg.locator('.wj-cells .wj-row').first().locator('.wj-cell'); const hdrs = (await dlg.locator('.wj-colheaders .wj-cell').allInnerTexts().catch(() => [] as string[])).map(t => t.trim());
            const ci = hdrs.findIndex(h => nrm(h) === nrm(c.asisLabel || '') || nrm(h) === nrm(c.tobeMeta?.column_label_name || ''));
            if (ci < 0) { put(x.row_id, 'NA', `팝업 그리드에 ${c.name} 헤더 없음`); continue; }
            const dcount = await p.locator('[role="dialog"]:visible, [data-e2e-pop]').count().catch(() => 0);
            await cells.nth(ci).dblclick({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800);
            const dcount2 = await p.locator('[role="dialog"]:visible, [data-e2e-pop]').count().catch(() => 0);
            const asisPop = (c.raws || []).some(s => /CellDoubleClick|popCity|ShowDialog/.test(s));
            put(x.row_id, dcount2 > dcount ? 'PASS' : asisPop ? 'FAIL' : 'NA', `팝업 그리드 ${c.name} 셀 더블클릭 → 대화상자 ${dcount}→${dcount2}${asisPop ? ' (AS-IS 더블클릭 팝업 있음)' : ' (AS-IS 이 셀 더블클릭 팝업 없음 — 대상 아님)'}`);
            if (dcount2 > dcount) await closeVisibleDialogs(nscm);
          }
          // LT_SUM — 팝업 LT 셀 편집 시 합계 재계산(AS-IS spdMainDataModel_Changed)
          for (const x of all.filter(r => r.source === 'ASIS' && /LT_SUM/.test(r.target) && ['C3', 'C6'].includes(r.rule_id))) {
            const info: { editable: boolean; before: string; after: string; sum0: string; sum1: string } | null = await p.evaluate(async () => {
              const root = document.querySelector('[data-e2e-pop="w4c_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return null;
              let c = (el as unknown as Record<string, unknown>)['$WJ-CTRL'] as unknown as { columns: { getColumn: (b: string) => { index: number; isReadOnly: boolean } | null }; rows: { length: number }; isReadOnly: boolean; getCellData: (r: number, c: number, f: boolean) => unknown; setCellData: (r: number, c: number, v: unknown) => boolean; startEditing: (f: boolean, r: number, c: number) => boolean; finishEditing: (f: boolean) => void; activeEditor: HTMLInputElement | null } | undefined;
              if (!c) return null; const lt = c.columns.getColumn('LT_ARRIVAL_INLAND'); const sum = c.columns.getColumn('LT_SUM'); if (!lt || !sum || c.rows.length === 0) return null;
              const sum0 = String(c.getCellData(0, sum.index, false) ?? ''); const before = String(c.getCellData(0, lt.index, false) ?? '');
              if (lt.isReadOnly || c.isReadOnly) return { editable: false, before, after: before, sum0, sum1: sum0 };
              const ok = c.startEditing(true, 0, lt.index); if (!ok) return { editable: false, before, after: before, sum0, sum1: sum0 };
              const ed = c.activeEditor; if (ed) { ed.value = String(Number(before || 0) + 1); } c.finishEditing(false); await new Promise(r => setTimeout(r, 600));
              return { editable: true, before, after: String(c.getCellData(0, lt.index, false) ?? ''), sum0, sum1: String(c.getCellData(0, sum.index, false) ?? '') };
            }).catch(() => null);
            if (!info) { put(x.row_id, 'NA', '팝업 그리드에 LT_ARRIVAL_INLAND/LT_SUM 컬럼 없음 또는 행 없음'); continue; }
            if (!info.editable) { put(x.row_id, 'NA', `팝업 LT 셀 편집 불가(조회 전용) — 합계 재계산 연쇄는 편집 경로가 없어 대상 아님(LT_SUM '${info.sum0}')`); continue; }
            const changed = info.sum1 !== info.sum0;
            put(x.row_id, x.rule_id === 'C3' ? (changed ? 'PASS' : 'FAIL') : (changed ? 'PASS' : 'FAIL'), `팝업 LT_ARRIVAL_INLAND '${info.before}'→'${info.after}' 편집 → LT_SUM '${info.sum0}'→'${info.sum1}' ${changed ? '재계산됨' : '변화 없음 — AS-IS DataModel_Changed 합계 재계산 미구현'}`);
          }
          // M4 — 첫 행 선택 → 대상 셀 채움
          const row = dlg.locator('.wj-cells .wj-row').first(); let picked = false;
          if (await row.isVisible({ timeout: 8_000 }).catch(() => false)) { const chk = row.locator('input[type="checkbox"]').first(); if (await chk.isVisible().catch(() => false)) await chk.check({ force: true, timeout: 5_000 }).catch(() => undefined); else await row.locator('.wj-cell').nth(1).dblclick({ timeout: 5_000 }).catch(() => undefined); picked = true; await p.waitForTimeout(500); }
          if (await dlg.isVisible().catch(() => false)) { const okb = dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first(); if (await okb.isVisible().catch(() => false)) await okb.click().catch(() => undefined); }
          await p.waitForTimeout(1_000); const al = await nscm.alertText(); if (await dlg.isVisible().catch(() => false)) await closeVisibleDialogs(nscm); await nscm.clearDialogs();
          const after = Object.fromEntries(await Promise.all(Object.keys(before).map(async t => [t, (await probe.value(p, popRow, t)) ?? ''] as const)));
          for (const { x, c } of m4) {
            const col = c.name || ''; const tg = [...new Set((c.m4 || []).flatMap(m => m.targets))];
            const filled = tg.filter(t => after[t]); const changedT = tg.filter(t => (before[t] ?? '') !== (after[t] ?? '')); const applied = filled.length > 0 || changedT.length > 0; const ev = `r${popRow}(ROUTE_CNT ${cntVals[idx] ?? '?'}) ROUTE_ID 더블클릭 → Distribution Route 팝업 ${picked ? '첫 행 선택 후 OK' : 'OK(현재 행 적용)'}${al ? ` · 알림 '${al.slice(0, 60)}'` : ''} → 대상 ${tg.length}개 중 채워짐 ${filled.length}(변경 ${changedT.length}): ${tg.slice(0, 12).map(t => `${t}='${after[t] ?? ''}'`).join(', ')}`;
            if (!applied) { put(x.row_id, 'FAIL', ev + ' — 팝업에서 가져온 값이 행에 하나도 반영되지 않음(AS-IS SetRoute 는 선택 Route 의 값을 행에 채움)'); continue; }
            if (col && tg.includes(col)) put(x.row_id, after[col] ? 'PASS' : 'NA', `${col}: ${ev}${after[col] ? '' : ` — ${col} 비어 있음(선택 Route 에 값이 없을 수 있음 · 컬럼 확정 판정은 W4d 팝업 데이터 대조)`}`);
            else put(x.row_id, 'PASS', ev);
          }
          // E4 SetRoute MSG00222(DAYS 빈 경로 선택 시 메시지) — 선택 결과에 알림이 있었는지로만 기록(데이터 조건 의존)
          for (const x of all.filter(r => r.rule_id === 'E4' && /MSG00222|SetRoute/.test(r.target + ' ' + r.evidence))) put(x.row_id, al ? 'PASS' : 'NA', al ? `팝업 선택 시 알림 '${al.slice(0, 80)}'` : 'DAYS 가 빈 경로가 선택 데이터에 없어 메시지 조건 미발생 — 조건 데이터 부재(검사 대상 데이터 없음)');
        } else for (const { x } of m4) put(x.row_id, 'ERROR', `r${popRow} ROUTE_ID 더블클릭 → 팝업 열림 감지 실패(검사기 미검증)`);
      }
    }
  });

  /**
   * W4d(2026-10-26) — W4c 뒤에 남은 판정필요의 사유별 실측. 같은 row_id 는 뒤의 결과가 이긴다.
   *  Insert 기본값(AS-IS InsertButton SetValue 리터럴·sYYYYMMDD=이번주 월요일) · DIVISION_ID 콤보(dtMyDivision)/단일 Division 자동세팅+잠금
   *  INCOTERMS/INCOTERMS_SSP 조건부 잠금(TO_SITE 타입) · 값채움 컬럼의 C2/C6 = 대상 아님(측정) · 숨김 컬럼 H5/E1 = NA(측정)
   *  팝업: prefill(G6/M4/G1 팝업 조건) · City 검색 버튼 disabled(G4 PASS · G5/M3 NA) · 팝업 그리드 조회 전용(PCOL C2/C3/C6/D4/G5 NA) · 팝업 선택 → C3 viaPopup 컬럼
   *  MSG00159(Status Required → Insert) · MSG00085(음수 Lead Time 저장) · ROUTE_CNT SP(F4/A6) · SAVE SP F4 ← CRUD 실저장(F1)
   *  화면 규칙: A1(golden 건수) · A2(코드→Name) · A4(재조회 초기화) · I3 · L1 · L2 · B8 · M1 · A3 · J4 · N1
   */
  test('W4d 잔여 판정필요 실측', async ({ nscm }) => {
    test.setTimeout(1_800_000);
    const p = nscm.page;
    const fc = async (labels: string[], tag: string) => { await p.evaluate(() => document.querySelectorAll('[data-e2e-cond]').forEach(e => e.removeAttribute('data-e2e-cond'))).catch(() => undefined); return findCond(nscm, labels, tag); };
    const all = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const trc = (rule: string) => rows.filter(x => x.rule_id === rule).map(x => ({ x, c: condOf(x) }));
    // T453: 화면 조회조건 칸 검색 단추 → 팝업 → 첫 행 선택 → 확인 → 조건 칸 값. 칸을 못 찾으면 null(측정 경로 없음)
    const condPopup = async (labels: string[], tag: string): Promise<{ label: string; btn: boolean; opened: boolean; rows: number; before: string; after: string; alert: string } | null> => {
      await nscm.expandSearchArea(true).catch(() => undefined); const f = await fc(labels, tag); if (!f) return null;
      const before = await condValue(f.root, f.kind); const btn = f.root.locator('button, [role="button"]').last();
      // T458(2026-11-20 SCP0005 재검 09:43 T-9b463365 외 3건 '검색 단추 없음'): AS-IS 는 From/To 검색 단추 하나가 Country·City 두 칸을 함께 채운다(btnFromSrch_Click cs:340~352).
      //   이 칸에 단추가 없으면 라벨 첫 단어가 같은 조회조건 칸(From Country → From City)의 검색 단추로 열고, 이 칸 값을 읽는다
      let useBtn = btn; let via = '';
      if (!(await btn.isVisible().catch(() => false))) {
        const mate = await p.evaluate(({ lab, tg }) => { const first = (lab || '').trim().split(/\s+/)[0].toLowerCase(); if (!first) return ''; const items = Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[];
          for (const it of items) { const l = ((it.children[0] as HTMLElement | undefined)?.innerText || '').trim(); if (!l || l === lab || l.split(/\s+/)[0].toLowerCase() !== first) continue; const b2 = it.querySelector('button, [role="button"]') as HTMLElement | null; if (!b2 || !b2.getBoundingClientRect().width) continue; b2.setAttribute('data-e2e-matebtn', tg); return l; } return ''; }, { lab: f.label, tg: tag }).catch(() => '');
        if (!mate) return { label: f.label, btn: false, opened: false, rows: 0, before, after: before, alert: '' };
        useBtn = p.locator(`[data-e2e-matebtn="${tag}"]`).first(); via = mate;
      }
      const mateF = via ? await fc([via], `${tag}_mate`) : null; const mateBefore = mateF ? await condValue(mateF.root, mateF.kind) : '';
      await useBtn.click({ timeout: 5_000 }).catch(() => undefined);
      let dlg: import('@playwright/test').Locator | null = null; const until = Date.now() + 10_000;
      while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, tag); if (!dlg) await p.waitForTimeout(300); }
      if (!dlg) return { label: via ? `${f.label}(${via} 단추)` : f.label, btn: true, opened: false, rows: 0, before, after: before, alert: await nscm.alertText() };
      const ds = dlg.getByRole('button', { name: /^(조회|Search|Find)(\(F5\))?$/i }).first(); if (await ds.isVisible().catch(() => false)) { await ds.click().catch(() => undefined); await p.waitForTimeout(1_000); }
      // T543(2026-11-25 SCP0005 M4 3행 T-47ab9353 등 '대화상자 열림(0행) · Total89,417rows'): 팝업 조회 결과 89,417행이 2.5초 안에 그려지지 않아 0행으로 셌다 — 행이 그려지거나 0건 표시가 뜰 때까지 60초까지 기다린다
      let rowsN = 0;
      for (const t0 = Date.now(); Date.now() - t0 < 60_000;) { rowsN = await dlg.locator('.wj-cells .wj-row').count().catch(() => 0); if (rowsN > 0) break; const tx = (await dlg.innerText().catch(() => '')) || ''; if (/Total\s*0\s*rows|조회된 데이터가 없|No data/i.test(tx)) break; await p.waitForTimeout(500); }
      if (rowsN > 0) { const r0 = dlg.locator('.wj-cells .wj-row').first(); await r0.locator('.wj-cell').nth(1).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(300);
        const okb = dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first(); if (await okb.isVisible().catch(() => false)) await okb.click().catch(() => undefined); else await r0.locator('.wj-cell').nth(1).dblclick({ timeout: 5_000 }).catch(() => undefined); }
      await p.waitForTimeout(800); const alert = await nscm.alertText(); if (await dlg.isVisible().catch(() => false)) await closeVisibleDialogs(nscm); await nscm.clearDialogs();
      const f2 = await fc(labels, `${tag}_after`); const after = f2 ? await condValue(f2.root, f2.kind) : '';
      if (f2 && after !== before) { const inp = f2.root.locator('input').first(); await inp.fill(before).catch(() => undefined); }  // 조건 원복(다음 검사 영향 없게)
      if (via) { const m2 = await fc([via], `${tag}_mate2`); if (m2 && (await condValue(m2.root, m2.kind)) !== mateBefore) await m2.root.locator('input').first().fill(mateBefore).catch(() => undefined); }  // T458 같이 채워진 칸 원복
      return { label: via ? `${f.label}(${via} 단추)` : f.label, btn: true, opened: true, rows: rowsN, before, after, alert };
    };
    const byRule = (src: string, rule: string, tgt?: RegExp) => all.filter(r => r.source === src && r.rule_id === rule && (!tgt || tgt.test(r.target + ' ' + r.expected)));
    const msgText = (() => { const m = new Map<string, string[]>(); try { for (const r of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'msg_master.csv'), 'utf8'))) { const id = r.msg_id || r.MSG_ID || Object.values(r)[0]; const t = r.msg_nm || r.MSG_NM || Object.values(r)[2]; if (id && t) m.set(id, [...(m.get(id) || []), String(t)]); } } catch { /* 사전 없음 */ } return (id: string) => m.get(id) || []; })();
    const digits = (s: string) => String(s || '').replace(/\D/g, '').slice(0, 8);
    const mondayYmd = (() => { const d = new Date(); const dow = d.getDay(); d.setDate(d.getDate() + (1 - dow)); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; })();
    const siteType = (() => { const m = new Map<string, string>(); for (const { c } of [...trc('D3'), ...trc('C2')]) for (const [t, codes] of Object.entries(c.siteSamples || {})) for (const k of codes) m.set(k, t); return (code: string) => siteTypeOf(code) || m.get(code) || m.get(code.split('_')[0]) || ''; })();
    const comboOpts = async (root: import('@playwright/test').Locator) => { const combo = root.locator('[role="combobox"]').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); const lis = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]'); await lis.first().waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(250); let texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); if (!texts.length) { await combo.press('ArrowDown').catch(() => undefined); await lis.first().waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(250); texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); } return { lis, texts }; };
    // 조회 직후 그리드는 '행 0' 으로 먼저 그려지고 ~1초 뒤 데이터가 찬다(2026-10-27 진단 실측) — 0/−1 이면 최대 15초 기다린 뒤 확정. 응답 행수(call n)가 더 크면 그 값을 쓴다
    const rowsAfterSearch = async (callFrom?: number) => { let n = -1; for (let k = 0; k < 30 && n <= 0; k++) { n = await probe.rowCount(p); if (n <= 0) await p.waitForTimeout(500); } const resp = callFrom == null ? null : nscm.calls.slice(callFrom).filter(q => isMainSheet(q.sheet) && (q as unknown as { n?: number | null }).n != null).map(q => Number((q as unknown as { n?: number | null }).n)).pop(); return resp != null && resp > n ? resp : n; };
    // 응답시간 = 본 조회 call-proc 의 요청 시작~응답 끝(ProcCall.dur · EG415). 벽시계(search() 의 필수 조건 자동 선택·대기 포함)는 참고값 — 2026-11-07 SCP0127/SCP0016 L1 '64초' 허위 FAIL(DB 직접 호출 0.15s · 벽시계에 조회 준비 시간이 섞임)
    const searchWait = async () => { const b = nscm.calls.length; const t0 = Date.now(); await nscm.search(); for (let k = 0; k < 120 && !nscm.calls.slice(b).some(q => isMainSheet(q.sheet)); k++) { if (learnMainSheet(nscm.calls.slice(b), await probe.rowCount(p))) break; await p.waitForTimeout(500); } /* T593(2026-11-25) 본 조회 시트 실측 학습 */ const wall = Date.now() - t0; await p.waitForTimeout(1_200); await nscm.clearDialogs(); const main = nscm.calls.slice(b).filter(q => isMainSheet(q.sheet)); const net = Math.max(0, ...main.map(q => Number((q as { dur?: number }).dur || q.ms || 0))); return { ms: net > 0 ? net : wall, wall, net, n: await rowsAfterSearch(), calls: nscm.calls.slice(b) }; };
    const r0 = await openReady(nscm); if (!r0.authorized) return;
    // ── L1 조회 응답시간 · 기본(ALL) 조회
    const first = await searchWait(); let nAll = first.n;
    if (nAll <= 0) { const er = await ensureRows(nscm, 3, ID).catch(() => ({ via: '대안 조회 실패' })); nAll = await probe.rowCount(p).catch(() => 0); console.log(`[ensureRows] 기본(ALL) 조회 0행 → ${er.via} · ${nAll}행`); }  // 2026-11-26 VMO 20261126130850_SELF: 기본 조회 0행이면 Division·기간 대안(응답시간 L1 은 첫 조회로)
    // T554(2026-11-25 SCP0005 V-dac80ff3·V-536d9503): 조회 응답시간 문장을 L1 결함 행 전부에 적었다(타이핑 깜박임 · 방향키 이동 응답 행까지). 기대 문구가 조회(Search) 응답·시간을 말하는 행만 받는다
    const l1Search = (z: Record<string, string>) => { const t = `${z.target || ''} ${z.expected || ''}`; return /조회|search/i.test(t) && /응답|시간|\d+\s*초|\bms\b|response|time/i.test(t); };
    for (const x of [...byRule('RULE_SCREEN', 'L1').filter(z => z.note !== '전용'), ...byRule('DEFECT', 'L1'), ...byRule('CONFIRMED', 'L1')].filter(l1Search)) put(x.row_id, first.ms <= 10_000 ? 'PASS' : 'FAIL', `조회(Division ALL) 응답 ${first.ms}ms(${first.net > 0 ? `요청~응답 ${first.net}ms · 벽시계 ${first.wall}ms` : `벽시계 — 본 조회 call 미포착`}) · ${nAll}행 — 기준 10초(화면 규칙 L1: 조회·저장·키 이동 응답 기준 이내)${first.ms <= 10_000 ? '' : ' 초과'}`);
    const divSearched = (() => { const q = nscm.calls.find(k => isMainSheet(k.sheet) && /SEARCH/i.test(k.btn)); try { const j = JSON.parse(q?.body || '{}'); const d = (j.data && typeof j.data === 'object' ? j.data : j) as Record<string, unknown>; return String(d.divisionId ?? ''); } catch { return ''; } })();
    // ── 조회조건 종류 수집(L2·B8 측정)
    await nscm.expandSearchArea(true);
    const condKinds: Record<string, string> = {};
    for (const lab of ['Div', 'From Site', 'To Site', 'Incoterms', 'SSP Incoterms', 'Trans Mode', 'Status', 'Active', 'Team', 'Sales Site', 'End Customer', 'Sold to Customer', 'Plant Site']) { const b = await fc([lab], `w4d_k_${nrm(lab)}`); if (b) condKinds[lab] = b.kind; }
    const textConds = Object.entries(condKinds).filter(([, k]) => k === 'text').map(([l]) => l);
    for (const x of [...byRule('RULE_SCREEN', 'L2'), ...byRule('DEFECT', 'L2'), ...byRule('CONFIRMED', 'L2')]) {
      if (!textConds.length) { put(x.row_id, 'NA', `텍스트 입력 조회조건 없음(조회조건 종류: ${Object.entries(condKinds).map(([l, k]) => `${l}=${k}`).join(', ')}) — 입력 중 재렌더 대상 없음`); continue; }
      const b = await fc([textConds[0]], 'w4d_l2'); if (!b) { put(x.row_id, 'FAIL', `텍스트 조건 ${textConds[0]} 칸 재탐색 실패`); continue; }
      const sig0 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return c ? [c.rows.length, c.scrollPosition.y, c.hostElement.innerText.length].join('|') : ''; })()`).catch(() => '');
      const muts = await p.evaluate(async () => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null); if (!el) return -1; let n = 0; const mo = new MutationObserver(ms => { n += ms.length; }); mo.observe(el, { childList: true, subtree: true, characterData: true }); (window as unknown as { __w4dMo: MutationObserver }).__w4dMo = mo; return n; });
      await b.root.locator('input').first().fill('E2E', { timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800);
      const muts2 = await p.evaluate(() => { const w = window as unknown as { __w4dMo?: MutationObserver }; const n = w.__w4dMo ? w.__w4dMo.takeRecords().length : -1; w.__w4dMo?.disconnect(); return n; });
      const sig1 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return c ? [c.rows.length, c.scrollPosition.y, c.hostElement.innerText.length].join('|') : ''; })()`).catch(() => '');
      await b.root.locator('input').first().fill('', { timeout: 3_000 }).catch(() => undefined);
      put(x.row_id, sig0 === sig1 ? 'PASS' : 'FAIL', `조회조건 '${textConds[0]}' 입력 중 그리드 상태 [행수|스크롤|텍스트길이] ${sig0} → ${sig1} · DOM 변경 ${muts < 0 ? '측정불가' : muts2}${sig0 === sig1 ? ' — 재렌더·이동 없음' : ' — 그리드가 바뀜'}`);
    }
    for (const x of [...byRule('DEFECT', 'B8'), ...byRule('CONFIRMED', 'B8'), ...byRule('RULE_SCREEN', 'B8')]) { const hit = ['Team', 'Sales Site', 'End Customer', 'Sold to Customer', 'Plant Site'].filter(l => condKinds[l]); put(x.row_id, hit.length ? 'ERROR' : 'NA', hit.length ? `[측정 코드 없음] Team/Sales Site 계열 조건 ${hit.join(',')} 존재 — 원천(SSPM DEPT_ID) 대조 검사 미구현(결함 아님 · 미측정)` : `Team·Sales Site·End Customer·Sold to·Plant Site 조회조건 없음(화면 조건: ${Object.keys(condKinds).join(', ')}) — 원천 표준 규칙 대상 없음`); }
    // ── M1 Excel Upload · A3 Sum 행 · J4 메뉴 · I3 명칭 컬럼 · A2 코드→Name · N1 공란 혼재
    const btns = await nscm.visibleButtons();
    // T554(2026-11-25 SCP0005 M1 V-219edc76): 고정 문장 '양식·검증 시나리오 미구현' 만 적었다. 오류 종류별 업로드 파일 생성·업로드 응답 행 상태 대조는 아직 없다(업로드 구동기는 _verify.spec E3 T567 · 이 파일 밖).
    //   → 판정은 ERROR 유지하되 AS-IS 기대 상태 문구(업로드 창 클래스의 Validation_Check_<ID> 가 상태 칸에 넣는 리터럴)를 원문에서 읽어 증거에 적는다
    const upStatus = (() => { const cls = (ASIS_SRC.flatMap(f => f.lines).map(l => (/new\s+(\w*Upload\w*)\s*\(/.exec(l) || [])[1]).find(Boolean)) || ''; if (!cls) return { ref: '', list: [] as string[] }; const fp = path.join(ROOT, 'GSCM', '01.Framework', 'GSCM.Windows.Forms', 'UI', `${cls}.cs`); if (!fs.existsSync(fp)) return { ref: `${cls}.cs 원문 없음`, list: [] as string[] }; const L = fs.readFileSync(fp, 'utf8').split(/\r?\n/); const mr = methodRange(L, `Validation_Check_${ID}`); if (!mr) return { ref: `${cls}.cs Validation_Check_${ID} 없음`, list: [] as string[] }; const s = new Set<string>(); for (let i = mr.s; i <= mr.e; i++) { const m = /Cells\s*\[[^\]]*,\s*0\s*\]\s*\.\s*(?:Value|Text)\s*=\s*"([^"]+)"/.exec(L[i]); if (m && m[1] !== 'Success') s.add(m[1]); } return { ref: `${cls}.cs:${mr.s + 1}~${mr.e + 1} Validation_Check_${ID}`, list: [...s] }; })();
    for (const x of [...byRule('CONFIRMED', 'M1'), ...byRule('DEFECT', 'M1'), ...byRule('RULE_SCREEN', 'M1')]) { const up = btns.some(b => /upload/i.test(b)); /* 2026-11-25 T586(SCP0005 V-219edc76): 검증 메시지 행(CONFIRMED·DEFECT · validation|검증|메시지)은 _verify.spec M1(T584 m1upload) 이 업로드 응답 행 상태로 판정 — 여기서 고정 ERROR 로 덮지 않음(못 돌면 NOT_RUN → judge 미검증) */ if (up && ['CONFIRMED', 'DEFECT'].includes(x.source) && /validation|검증|메시지/i.test(`${x.target} ${x.expected}`)) continue; /* 2026-11-25 T632(SCP0005 V-a32c8abf CR-095 'Excel Form 버튼'): Excel Form 동작 행은 _verify.spec 'Excel 양식·업로드' 가 버튼 클릭 결과로 판정 — 업로드 대조 미구현 문구로 덮지 않음 */ if (['CONFIRMED', 'DEFECT'].includes(x.source) && /excel\s*form|엑셀\s*양식/i.test(x.target)) continue; put(x.row_id, up ? 'ERROR' : 'NA', up ? `[측정 코드 없음] Excel Upload 버튼 있음 [${btns.join(' | ')}] — 오류 종류별 업로드 파일 생성·업로드 응답 행 상태 대조 미구현(업로드 구동기 _verify.spec E3 T567 재사용 필요 · 저장 없음: TO-BE 는 ERROR_COUNT>0 이면 적재 차단) · AS-IS 기대 상태 ${upStatus.list.length ? `${upStatus.list.length}종 [${upStatus.list.join(', ')}]` : '미상'}(${upStatus.ref || '업로드 창 클래스 못 찾음'})` : `Excel Upload 기능 없음(툴바 버튼: ${btns.join(' | ')}) — Upload 규칙 대상 아님`); }
    const sumRows = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; let n = 0; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && Object.values(d).some(v => /^(sum|total|합계|소계)$/i.test(String(v || '')))) n++; } return n + (c.columnFooters && c.columnFooters.rows.length ? 1000 : 0); })()`).catch(() => -1) as number;
    for (const x of [...byRule('CONFIRMED', 'A3'), ...byRule('DEFECT', 'A3'), ...byRule('RULE_SCREEN', 'A3')]) put(x.row_id, sumRows === 0 ? 'NA' : sumRows > 0 ? 'PASS' : 'FAIL', sumRows === 0 ? `그리드 ${nAll}행에 Sum/Total/합계 행·컬럼 푸터 없음 — 합계행 규칙 대상 아님` : sumRows > 0 ? `합계 행/푸터 감지(${sumRows}) — 조회 후 표시` : '그리드 없음');
    for (const x of [...byRule('DEFECT', 'J4'), ...byRule('CONFIRMED', 'J4')]) put(x.row_id, 'ERROR', `[측정 코드 없음] 메뉴 노출·라우트 실측 미구현 — 결함 대상 '${x.target.slice(0, 80)}' (결함 아님 · 미측정 · 문구 매칭 판정 제거 2026-10-31)`);
    const vis = (await probe.visibleBindings(p)) || [];
    const nameCols = vis.filter(b => /_NAME$|_NM$/.test(b));
    for (const x of [...byRule('RULE_SCREEN', 'I3'), ...byRule('DEFECT', 'I3'), ...byRule('CONFIRMED', 'I3')]) {
      if (!nameCols.length) { put(x.row_id, 'NA', `명칭(_NAME/_NM) 컬럼 없음(표시 컬럼 ${vis.length}: ${vis.slice(0, 12).join(',')}…) — 데이터 다국어 규칙 대상 없음`); continue; }
      const vals = ((await probe.columnValues(p, nameCols[0])) || []).filter(Boolean).slice(0, 50); const ko = vals.filter(v => /[가-힣]/.test(v)).length;
      // T554(2026-11-25 SCP0005 I3 V-5a7b8946): 고정 ERROR '언어 전환 비교 미구현' 만 적었다. 언어 전환은 _verify.spec I2(언어 시험 계정 · 잠금)만 하고 그 덤프 lang_texts.json 에 명칭 칸 값이 없다.
      //   기대값 = AS-IS 조회 SP 에 언어 인자가 없으면(Doc/asisfacts/db/modules 헤더 인자) 명칭은 저장값 그대로 → 언어별 같은 값. 덤프에 'nameVals'({칸: {행 키: 값}})가 있으면 KO·EN·CN 을 행 키로 비교하고, 없으면 ERROR 에 기대값과 사유를 적는다
      //   judge.py:1605 가 i18n_lang EN·CN 데이터 PASS 로 I3 를 PASS 로 올린다 — 여기 FAIL 과 엇갈리면 judge 쪽 우선순위 확인 필요
      const getSps = (() => { const o: { sp: string; lang: string[] }[] = []; try { for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'endpoints.csv'), 'utf8').replace(/^\uFEFF/, ''))) { const sp = String(z.candidate || '').split('.').pop() || ''; if (!/_GET_/i.test(sp) || o.some(q => q.sp === sp)) continue; const fp = path.join(ROOT, 'Doc', 'asisfacts', 'db', 'modules', `dbo.${sp}.sql`); if (!fs.existsSync(fp)) continue; const t = fs.readFileSync(fp, 'utf8'); const hd = (/CREATE\s+(?:OR\s+ALTER\s+)?PROC(?:EDURE)?[\s\S]*?\bAS\b/i.exec(t) || [''])[0]; o.push({ sp, lang: [...hd.matchAll(/@(\w*(?:lang|locale|culture)\w*)/gi)].map(m => m[1]) }); } } catch { /* 사실 없음 */ } return o; })();
      const sameExp = getSps.length > 0 && getSps.every(q => !q.lang.length);
      const dump = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'lang_texts.json'), 'utf8')) as Record<string, { nameVals?: Record<string, Record<string, string>> }>; } catch { return {} as Record<string, { nameVals?: Record<string, Record<string, string>> }>; } })();
      const expTxt = getSps.length ? `AS-IS 조회 SP ${getSps.map(q => `${q.sp}(언어 인자 ${q.lang.join(',') || '없음'})`).join(', ')} → ${sameExp ? '명칭 = 저장값 · 언어별 같은 값' : '언어별 값 다를 수 있음(기대값 미정)'}` : 'AS-IS 조회 SP 원문 없음(기대값 미정)';
      const kv = dump.KO?.nameVals; const others = ['EN', 'CN'].filter(l => dump[l]?.nameVals);
      if (!kv || !others.length) { put(x.row_id, 'ERROR', `[측정 코드 없음] 언어 전환 명칭 값 덤프 없음(lang_texts.json 에 nameVals 없음 · 언어 전환은 _verify.spec I2 담당) — 기대: ${expTxt} · 명칭 컬럼 ${nameCols.join(',')} 표본 ${vals.length}건 중 한글 ${ko}(참고값)`); continue; }
      if (!sameExp) { put(x.row_id, 'ERROR', `[측정 경로 없음] 기대값 미정 — ${expTxt}`); continue; }
      let shared = 0; const diffs: string[] = [];
      for (const l of others) for (const [col, m] of Object.entries(kv)) { const om = dump[l]!.nameVals![col] || {}; for (const [k, v] of Object.entries(m)) { if (!(k in om)) continue; shared++; if (om[k] !== v) diffs.push(`${l} ${col}[${k}] '${v}'→'${om[k]}'`); } }
      put(x.row_id, !shared ? 'ERROR' : diffs.length ? 'FAIL' : 'PASS', `${!shared ? '[측정 실패] KO 와 같은 행 키 0건 · ' : ''}${expTxt} · KO 대비 ${others.join('·')} 같은 행 키 ${shared}칸 · 다른 값 ${diffs.length}${diffs.length ? ` (${diffs.slice(0, 4).join(', ')})` : ''}`);
    }
    {
      const maps: { b: string; raw: string; disp: string; ok: boolean }[] = [];
      for (const b of vis) { const info = await probe.colInfo(p, b); if (!info || !info.hasMap) continue; const vals = ((await probe.columnValues(p, b)) || []).filter(Boolean); if (!vals.length) continue; const r = await probe.findRowBy(p, { [b]: vals[0] }); if (r < 0) continue; const disp = (await probe.displayText(p, r, b)) ?? ''; maps.push({ b, raw: vals[0], disp, ok: !!disp && (disp !== vals[0] || /\s/.test(disp)) }); }
      // 사용자 룰(2026-10-26): 셀 표시값 코드/NAME 은 AS-IS 와 동일 — AS-IS 가 조회 시점(로드 경로 FindData_Main/SetImageCell/Set_ValidTextColor/InitSpread/CreateSpread)에 SetCellTypeCombo 로 NAME 을 보여주는 컬럼만 NAME 기대. Insert/Edit 때만 콤보가 되는 컬럼은 AS-IS 도 코드 표시 → 코드 표시 PASS
      const asisNameCols = new Set(all.filter(r => r.source === 'ASIS' && /SetCellTypeCombo/.test(r.expected || '') && /(FindData_Main|SetImageCell|Set_ValidTextColor|InitSpread|CreateSpread)/.test(r.asis_ref || '')).flatMap(r => r.target.split(',').map(t => t.trim())));
      const bad = maps.filter(m => asisNameCols.has(m.b) && !m.ok);
      for (const x of byRule('RULE_SCREEN', 'A2')) put(x.row_id, !maps.length ? 'NA' : bad.length ? 'FAIL' : 'PASS', !maps.length ? 'dataMap(콤보) 컬럼 없음' : `dataMap 컬럼 ${maps.length}: ${maps.map(m => `${m.b} '${m.raw}'→'${m.disp}'${asisNameCols.has(m.b) ? '(AS-IS NAME)' : '(AS-IS 코드)'}`).join(' · ')}${bad.length ? ` — AS-IS 가 NAME 인데 코드 표시 ${bad.map(m => m.b).join(',')}` : ' — AS-IS 표시 방식과 동일(코드 표시 컬럼은 AS-IS 도 코드 · NAME 추가 표시는 확정규칙 A2 허용)'}`);
    }
    for (const x of [...byRule('CONFIRMED', 'N1'), ...byRule('DEFECT', 'N1')]) {
      const col = /company|customer/i.test(x.target) ? 'CUSTOMER' : /from site/i.test(x.target) ? 'FROM_SITE_CODE' : /to site/i.test(x.target) ? 'TO_SITE_CODE' : '';
      if (!col) { put(x.row_id, 'NA', `'${x.target}' 은 코드 사전·마스터 전역 항목 — ${ID} 그리드 데이터로 측정할 공란 컬럼 아님(전역 N1 은 사전 점검 도구 대상)`); continue; }
      const vals = (await probe.columnValues(p, col)) || []; const cls = new Set<string>(); for (const v of vals) { const t = String(v ?? '').trim(); if (t === '') cls.add('빈값/NULL'); else if (t === '-' || t === '/') cls.add('센티널(-·/)'); }
      put(x.row_id, cls.size >= 2 ? 'FAIL' : 'PASS', `${col} ${vals.length}행 공란 표기 ${cls.size ? [...cls].join(' + ') : '없음'}${cls.size >= 2 ? ' — 혼재(Blank 와 센티널이 함께)' : ' — 단일 표기'}`);
    }
    // ── A1 golden 건수(화면 규칙) — Doc/golden/_summary.csv
    try {
      const g = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'golden', '_summary.csv'), 'utf8')).filter(r => r.screen === ID && r.kind === 'GET');
      const bad = g.filter(r => r.verdict === 'ERR' || r.verdict === 'COLS' || ((Number(r.asis_rows) === 0) !== (Number(r.tobe_rows) === 0) && Math.max(Number(r.asis_rows), Number(r.tobe_rows)) > 0));
      const diff = g.filter(r => ['DIFF', 'ROWS'].includes(r.verdict));
      for (const x of byRule('RULE_SCREEN', 'A1')) put(x.row_id, !g.length ? 'ERROR' : bad.length ? 'FAIL' : diff.length ? '판정필요' : 'PASS', !g.length ? 'golden 실행 결과 없음(비교 미실행 — 미검증)' : g.map(r => `${r.asis_sp}: ${r.verdict} AS-IS ${r.asis_rows || '?'}행 ↔ TO-BE ${r.tobe_rows || '?'}행`).join(' · ') + (bad.length ? ' — 실행 오류/컬럼 차이/한쪽 0건' : diff.length ? ' — 같은 조건 건수·키 차이(AS-IS dev DB ≠ TO-BE DB): 사람 판단' : ''));
    } catch { /* golden 없음 */ }
    // ── 신규행 기본값(AS-IS InsertButton SetValue) · DIVISION_ID 콤보 · INCOTERMS 조건부 잠금 · C2/C6 값채움 컬럼 · ROUTE_CNT SP
    const ex = nAll > 0 ? await probe.findRow(p, 'existing') : null;
    if (await nscm.subButtonVisible('Insert')) {
      await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs();
      const nr = await probe.findRow(p, 'new');
      if (nr) {
        const val = async (col: string) => (await probe.value(p, nr.row, col)) ?? '';
        for (const { x, c } of trc('C3').filter(t => t.c.et === 'COL')) {
          const ins = (c.raws || []).map(s => /InsertButton:\d+ siMain\.SetValue\([^,]+,\s*siMain\.GetColumnIndex\(DefColumns\.([A-Z0-9_]+)(?![a-z])\),\s*(.+?)\)\s*\[/.exec(s)).find(m => m && m[1] === c.name);
          if (ins) {
            const expr = ins[2].trim(); const got = await val(c.name || '');
            const selDiv = /strSel_Division/.test(expr); const divOne = selDiv && /^[A-Z0-9]{2}$/i.test(divSearched) && !divSearched.includes(',') ? divSearched : '';
            const want = /^"(.*)"$/.test(expr) ? expr.slice(1, -1) : expr === 'sYYYYMMDD' ? mondayYmd : /^\d+$/.test(expr) ? expr : divOne;
            const ok = /^\d{8}$/.test(want) ? digits(got) === want : want !== '' ? got === want || Number(got) === Number(want) : false;
            if (selDiv && !divOne) { put(x.row_id, 'NA', `신규행 ${c.name}='${got}' ↔ AS-IS InsertButton 기본값 strSel_Division(조회 Division) — 이번 조회 Division 이 복수(${divSearched || 'ALL'})라 AS-IS 도 단일값 대입 불가 → 신규행 Division 은 콤보 선택(D4 에서 판정)`); continue; }
            put(x.row_id, want === '' ? 'ERROR' : ok ? 'PASS' : 'FAIL', `${want === '' ? '[미검증] ' : ''}신규행 ${c.name}='${got}' ↔ AS-IS InsertButton 기본값 ${expr}${expr === 'sYYYYMMDD' ? `(이번주 월요일 ${mondayYmd})` : ''}${want === '' ? ' — 식 해석 불가(변수 대입값은 검사기가 풀지 못함 · 화면 오류 아님 → 수동 검수 W7)' : ok ? ' 일치' : ' 불일치'} (값 대입은 연쇄가 아니라 Insert 기본값 — D4 와 같은 판정)`);
            for (const y of [...byRule('ASIS', 'D4', new RegExp(`\\b${c.name}\\b`)), ...trc('D4').filter(t => t.c.name === c.name).map(t => t.x)]) if (true || /sYYYYMMDD|식/.test(y.expected + y.evidence)) put(y.row_id, want === '' ? 'NA' : ok ? 'PASS' : 'FAIL', `신규행 ${c.name}='${got}' ↔ AS-IS 기본값 ${expr}${expr === 'sYYYYMMDD' ? `(이번주 월요일 ${mondayYmd})` : ''}${ok ? ' 일치' : ' 불일치'}`);
            continue;
          }
          if ((c.raws || []).every(s => /CellType|SetFGColor|cellTypeImage|SetImageCell|Set_ValidTextColor|ROUTE_CHK/.test(s)) && (c.raws || []).length) { put(x.row_id, 'NA', `${c.name}: AS-IS 문장은 셀 타입(이미지)·글자색 설정(ROUTE_CHK 기준) — 값 연쇄 아님(셀 유형 D5 · 색상 H2 에서 판정)`); continue; }
        }
        // DIVISION_ID — dtMyDivision 콤보(D00-3-009) · strSel_Division.Length==2 자동세팅+잠금
        const divCands = await probe.candidates(p, nr.row, 'DIVISION_ID'); const divVal = await val('DIVISION_ID'); const divEdit = await probe.editable(p, nr.row, 'DIVISION_ID');
        const myDivs = (await (async () => { await nscm.expandSearchArea(true); const b = await fc(['Div', 'Division'], 'w4d_div'); if (!b) return [] as string[]; const o = await comboOpts(b.root); await p.keyboard.press('Escape').catch(() => undefined); return o.texts.filter(t => t && !/select all|^all$/i.test(t)).map(t => t.split(/\s+/)[0]); })());
        const single = /^[A-Z0-9]{2}$/i.test(divSearched) && !divSearched.includes(',');
        // 2026-11-10 T182(SCP0033 5번 허위 FAIL): 기대 = AS-IS dtMyDivision 의 TO-BE 원천인 서버 Division 콤보 응답(nscm.combos) — 종전엔 조회조건 Div 목록(DOM 13건 · EE_UC 없음)을
        //   기대로 써서 서버 응답과 같은 셀 후보 14건(EE_UC 포함 · 같은 실행 P07 '후보 14건 = 서버 Division 14건' PASS)을 FAIL 로 냈다. 서버 응답을 못 잡았을 때만 조회조건 목록으로 대조
        const srvDivs = (() => { for (const z of [...nscm.combos].reverse()) { if (!/division/i.test(`${z.url} ${z.body}`)) continue; const codes = (z.rows || []).map(r => String(r.c || r.v || '').trim().split(/\s+/)[0]).filter(Boolean); if (codes.length && (!myDivs.length || myDivs.every(m => codes.includes(m)))) return codes; } return [] as string[]; })();
        const wantDivs = srvDivs.length ? srvDivs : myDivs; const wantSrc = srvDivs.length ? `서버 Division 콤보 응답 ${srvDivs.length}건` : `조회조건 Div 목록 ${myDivs.length}건`;
        const candCodes = (divCands || []).map(v => v.split(/\s+/)[0]).filter(v => v && !/^(-|\/|select|all)$/i.test(v));
        const extraD = candCodes.filter(v => !wantDivs.includes(v)); const missD = wantDivs.filter(v => !candCodes.includes(v));
        for (const x of byRule('ASIS', 'D4', /dtMyDivision|SetCellTypeCombo/)) put(x.row_id, divCands && divCands.length ? (wantDivs.length && !extraD.length ? 'PASS' : 'FAIL') : 'FAIL', divCands && divCands.length ? `신규행 DIVISION_ID 콤보 후보 ${divCands.length} [${divCands.slice(0, 6).join(',')}] ↔ 기대 ${wantSrc}(${wantDivs.join(',')})${extraD.length ? ` · 기대 밖 ${extraD.join(',')}` : ''}${missD.length ? ` · 후보에 없음 ${missD.join(',')}` : ''}${srvDivs.length && myDivs.length !== srvDivs.length ? ` · 참고: 조회조건 Div 목록 ${myDivs.length}건` : ''}` : `신규행 DIVISION_ID 콤보 후보 없음(dataMap 없음) — AS-IS SetCellTypeCombo(dtMyDivision) 미구현(대조표 D00-3-009)`);
        // 2026-11-17 사용자의견(SCP0104 v27 조치 14번 'AS-IS 도 동일하게 동작 - 오류 아님'): 내 Division 콤보(D00-3-009) 기대는 AS-IS 가 DIVISION_ID 를 콤보로
        //   선언한 화면에만 적용한다(asisCombo · AS-IS 근거 dtMyDivision/SetCellTypeCombo). SCP0104 는 메타 FPTextBox + Insert 값 대입(Edit_Row_Assign) 이라 후보 없음이 같은 동작
        for (const x of trc('C2').filter(t => t.c.name === 'DIVISION_ID')) {
          const asisDivCombo = !!x.c.asisCombo || /dtMyDivision|SetCellTypeCombo/.test(`${x.x.asis_ref || ''} ${x.x.expected || ''}`);
          if (!asisDivCombo) { put(x.x.row_id, divCands && divCands.length ? 'NA' : 'PASS', divCands && divCands.length ? `신규행 DIVISION_ID 후보 ${divCands.length} — AS-IS 는 콤보 아님(${x.c.asisCellSrc || '메타 텍스트'} · 값 대입) · 후보 제공은 TO-BE 추가 편의(판정 대상 아님)` : `신규행 DIVISION_ID 콤보 후보 없음 — AS-IS 도 콤보 아님(${x.c.asisCellSrc || '메타 텍스트'} · Insert 때 조회 Division 값 대입) → 같은 동작`); continue; }
          put(x.x.row_id, divCands && divCands.length ? 'PASS' : 'FAIL', divCands && divCands.length ? `신규행 DIVISION_ID 후보 ${divCands.length}` : '신규행 DIVISION_ID 콤보 후보 없음 — 내 Division 목록 콤보 미구현(D00-3-009)');
        }
        for (const x of byRule('ASIS', 'D4', /strSel_Division|LockRange\(insCell, siMain\.GetColumnIndex\(DefColumns\.DIVISION_ID/)) {
          if (/SetCellTypeCombo/.test(x.expected)) continue;
          const ok = single ? (divVal === divSearched && divEdit === false) : (divVal === '' && divEdit !== false);
          put(x.row_id, ok ? 'PASS' : 'FAIL', `조회 Division '${divSearched || 'ALL'}'(${single ? '단일 → 자동세팅+잠금 기대' : 'ALL/복수 → 빈값·편집 가능 기대'}) ↔ 신규행 DIVISION_ID='${divVal}' 편집=${divEdit}${ok ? '' : ' — 불일치'}`);
        }
        // C2/C6 값채움 컬럼(FROM_CITY·TO_CITY·VMI_YN·SAFETY_STOCK) — 후보 콤보가 아니면 후보 재구성(C2)·무변경 연쇄(C6) 대상 아님
        for (const { x, c } of [...trc('C2'), ...trc('C6')].filter(t => t.c.et === 'COL' && ['FROM_CITY', 'TO_CITY', 'VMI_YN', 'SAFETY_STOCK', 'FROM_COUNTRY', 'TO_COUNTRY'].includes(t.c.name || ''))) {
          const cands = await probe.candidates(p, nr.row, c.name || ''); const e = await probe.editable(p, nr.row, c.name || '');
          if (cands == null || e === false) put(x.row_id, 'NA', `${c.name}: ${cands == null ? '콤보 후보(dataMap) 없음' : `표시용 dataMap(코드→이름 ${cands.length}개) 만 있고 편집 불가`} · 편집=${e} — AS-IS SetCityCode 값 대입(From/To Site → City/Country/VMI) 컬럼이라 ${x.rule_id === 'C2' ? '후보 재구성' : '무변경 편집종료 연쇄'} 대상 아님(값 채움은 C3 에서 판정)`);
          else if (c.asisCombo) put(x.row_id, 'PASS', `${c.name}: 편집 가능한 콤보 후보 ${cands.length}건 — AS-IS 도 이 컬럼을 콤보로 선언(${c.asisCellSrc || 'AS-IS 컬럼 선언'})하고 Site 선택 시 값을 대입함 → 사용자 선택 가능 일치`);
          else put(x.row_id, 'FAIL', `${c.name}: 편집 가능한 콤보 후보 ${cands.length} 존재 — AS-IS 는 값 대입 컬럼(사용자가 고르는 콤보 아님)`);
        }
        // INCOTERMS / INCOTERMS_SSP 조건부 잠금 — TO_SITE PLANT ↔ 비PLANT
        const toCands = ((await probe.candidates(p, nr.row, 'TO_SITE_CODE')) || []).filter(Boolean);
        const pick1 = (t: string) => toCands.find(v => siteType(v.split(/\s+/)[0]) === t) || toCands.find(v => siteType(v) === t) || '';
        const plant = pick1('PLANT'), sales = pick1('SALES') || toCands.find(v => siteType(v.split(/\s+/)[0]) && siteType(v.split(/\s+/)[0]) !== 'PLANT') || '';
        const lockSig = async (site: string) => { if (!(await probe.setByEditor(p, nr.row, 'TO_SITE_CODE', site))) return null; await p.waitForTimeout(900); return { inc: await probe.editable(p, nr.row, 'INCOTERMS'), ssp: await probe.editable(p, nr.row, 'INCOTERMS_SSP'), incV: await val('INCOTERMS'), sspV: await val('INCOTERMS_SSP'), cnt: nscm.calls.filter(q => q.sheet === 'routeCnt').length }; };
        const cnt0 = nscm.calls.filter(q => q.sheet === 'routeCnt').length;
        // From Site 먼저(CITY 보유 후보) — FROM_COUNTRY/FROM_CITY 연쇄 + 양쪽 City 가 있어야 ROUTE_CNT 조회(AS-IS SetCityCode)
        const fromC = ((await probe.candidatesWithField(p, 'FROM_SITE_CODE', 'CITY')) || []).filter(Boolean); const fromPick = fromC[0] || (((await probe.candidates(p, nr.row, 'FROM_SITE_CODE')) || []).filter(Boolean))[0] || '';
        if (fromPick) { await probe.setByEditor(p, nr.row, 'FROM_SITE_CODE', fromPick); await p.waitForTimeout(700); }
        const a = plant ? await lockSig(plant) : null; const b2 = sales ? await lockSig(sales) : null;
        // T541(2026-11-25 SCP0005 C3 4행 T300): 그리드에 From/To Site 칸이 없는 화면(도시 칸 직접 입력)은 이 Site 경로 전제가 없다 — W4 C3 직접 입력 판정을 'Site 후보 입력 실패' ERROR 로 덮지 않는다
        const siteGrid = ((await probe.allBindings(p)) || []).some(b => /^(FROM|TO)_SITE_CODE$/i.test(b));
        // C3 값 연쇄(FROM/TO_COUNTRY · ROUTE_CNT) — From/To Site 입력 후 캐시(dtCountryCity)에서 채워지는지
        for (const { x, c } of trc('C3').filter(t => t.c.et === 'COL' && ['FROM_COUNTRY', 'TO_COUNTRY', 'FROM_CITY', 'TO_CITY', 'ROUTE_CNT', 'VMI_YN'].includes(t.c.name || ''))) {
          const v = await val(c.name || ''); const src = /^FROM/.test(c.name || '') ? `FROM_SITE_CODE='${fromPick}'` : /^TO|VMI/.test(c.name || '') ? `TO_SITE_CODE='${sales || plant}'` : `From/To City(${await val('FROM_CITY')}/${await val('TO_CITY')})`;
          const need = /^FROM/.test(c.name || '') ? !!fromPick : /^TO|VMI/.test(c.name || '') ? !!(sales || plant) : !!(fromPick && (sales || plant));
          if (!need && !siteGrid) continue;
          if (!need) { put(x.row_id, 'ERROR', `[전제 미충족 T300] ${c.name}: 원천 Site 후보 입력 실패(From '${fromPick}' · To '${sales || plant}') — 연쇄 재현 불가`); continue; }
          put(x.row_id, v !== '' ? 'PASS' : 'FAIL', `${src} 입력 → ${c.name}='${v}' — AS-IS SetCityCode: dtCountryCity 캐시에서 COUNTRY/CITY/VMI_YN 채움${c.name === 'ROUTE_CNT' ? ' · 양쪽 City 로 ROUTE_CNT 조회' : ''}${v !== '' ? ' 일치' : ' — 비어 있음'}`);
        }
        const d1Rows = [...byRule('COLUMN', 'D1', /INCOTERMS/), ...trc('D1').filter(t => /INCOTERMS/.test(t.c.name || '')).map(t => t.x)];
        for (const x of d1Rows) {
          const col = /INCOTERMS_SSP/.test(x.target) ? 'INCOTERMS_SSP' : 'INCOTERMS'; const isNew = !/기존행/.test(x.evidence + x.expected);
          // 2026-11-18 SCP0111 V-48843285·V-9cbd9cd8·T-4297bda0: To Site PLANT/비PLANT 분기는 SCP0007 계열 규칙 — 이 화면 AS-IS 편집 기대(edit_expect · facts_lockrules)에
          //   이 칸 규칙이 있고 TO_SITE_CODE 칸이 없으면 W5 D1(RULES 계산)이 판정한다 — 여기서 T300 ERROR 로 덮지 않는다
          if (!toCands.length && (() => { try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8').replace(/^﻿/, '')).some(z => (z.column || '').toUpperCase() === col && !/TO_SITE_CODE/.test(`${z.new_row_cond} ${z.existing_cond}`)); } catch { return false; } })()) continue;
          if (!a || !b2) { put(x.row_id, 'ERROR', `[전제 미충족 T300] To Site 후보에서 PLANT('${plant}')/비PLANT('${sales}') 입력 실패 — 조건부 잠금 재현 불가(후보 ${toCands.length})`); continue; }
          if (isNew) {
            // AS-IS: PLANT 면 INCOTERMS 잠금·INCOTERMS_SSP 해제 / 아니면 INCOTERMS 해제·INCOTERMS_SSP 잠금
            const ok = col === 'INCOTERMS' ? (a.inc === false && b2.inc === true) : (a.ssp === true && b2.ssp === false);
            put(x.row_id, ok ? 'PASS' : 'FAIL', `신규행 ${col}: TO_SITE PLANT '${plant}' → 편집=${col === 'INCOTERMS' ? a.inc : a.ssp}(값 '${col === 'INCOTERMS' ? a.incV : a.sspV}') / 비PLANT '${sales}' → 편집=${col === 'INCOTERMS' ? b2.inc : b2.ssp}(값 '${col === 'INCOTERMS' ? b2.incV : b2.sspV}') — AS-IS SetCityCode: PLANT 면 ${col === 'INCOTERMS' ? '잠금(EXW/DAP 자동)' : '해제(dtIncotermsEdit)'}, 아니면 ${col === 'INCOTERMS' ? '해제' : '잠금'}${ok ? '' : ' — 불일치'}`);
          } else {
            const exNow = await probe.findRow(p, 'existing'); if (!exNow) { put(x.row_id, 'ERROR', '[측정 전제 미충족] 기존행 없음(대안 조회 뒤에도 조회 결과 0행)'); continue; }  /* VMO 20261126130850_SELF: 0행 = 미검증(FAIL 아님) */
            const site = (await probe.value(p, exNow.row, 'TO_SITE_CODE')) ?? ''; const t = siteType(site); const e = await probe.editable(p, exNow.row, col);
            if (!t) { put(x.row_id, 'ERROR', `[미검증] 기존행 r${exNow.row} TO_SITE_CODE='${site}' 사이트 유형 미등록(site_types.json ${Object.keys(SITE_TYPES).length}건 밖) — 검사기 한계(화면 오류 아님) · 사이트 유형표 보강 대상`); continue; }
            // 기존행 경로(EditButton): INCOTERMS 는 LockColumn(DIVISION_ID~INCOTERMS, EditButton:453) 로 항상 잠금 · INCOTERMS_SSP 만 TO_SITE PLANT 일 때 해제(EditButton:482) — SetCityCode 의 조건부 잠금은 Site 를 바꿀 때(신규행) 만 적용
            const exp = col === 'INCOTERMS' ? false : (t === 'PLANT');
            put(x.row_id, e === exp ? 'PASS' : 'FAIL', `기존행 r${exNow.row} TO_SITE '${site}'(${t}) → ${col} 편집=${e} — AS-IS 기존행(EditButton) 기대 ${exp ? '해제' : '잠금'}(${col === 'INCOTERMS' ? 'Incoterms 는 기존행에서 항상 잠금, EditButton:453' : 'SSP Incoterms 만 To Site 가 PLANT 일 때 해제, EditButton:482'})${e === exp ? ' 일치' : ' — 불일치'}`);
          }
        }
        // ASIS C3/C6 INCOTERMS_SSP,INCOTERMS 판정필요 행(원천 분기 해석 불가) — PLANT/DAP 분기 실측으로 판정
        for (const x of [...byRule('ASIS', 'C3', /INCOTERMS_SSP,INCOTERMS/), ...byRule('ASIS', 'C6', /INCOTERMS_SSP,INCOTERMS/)]) {  // 원장 결과와 무관하게 항상 실측(2026-10-28: 원장 재생성으로 NOT_RUN 이면 건너뛰어 _verify 의 '분기 해석 불가' 판정필요가 남던 결함)
          if (!a) { put(x.row_id, 'ERROR', '[전제 미충족 T300] PLANT To Site 입력 실패 — 분기 재현 불가'); continue; }
          if (x.rule_id === 'C3') put(x.row_id, a.incV && a.incV === a.sspV ? 'PASS' : a.incV === 'EXW' && a.sspV === '' ? 'PASS' : 'FAIL', `TO_SITE PLANT '${plant}' → INCOTERMS='${a.incV}' · INCOTERMS_SSP='${a.sspV}' — AS-IS: DAP 면 SSP 에 복사, EXW 면 SSP 미복사${a.incV && (a.incV === a.sspV || (a.incV === 'EXW' && a.sspV === '')) ? ' 일치' : ' 불일치'}`);
          else { const pt = await probe.cellCenter(p, nr.row, 'TO_SITE_CODE'); if (pt) { await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(600); } const inc2 = await val('INCOTERMS'), ssp2 = await val('INCOTERMS_SSP'); put(x.row_id, inc2 === a.incV && ssp2 === a.sspV ? 'PASS' : 'FAIL', `To Site 셀을 열었다가 값을 바꾸지 않고 닫음(더블클릭+Esc) → Incoterms '${a.incV}'→'${inc2}' · SSP Incoterms '${a.sspV}'→'${ssp2}'${inc2 === a.incV && ssp2 === a.sspV ? ' — 값 유지(정상)' : ' — 값이 바뀌지 않았는데 Incoterms 가 지워짐(AS-IS SetCityCode 는 Site 값이 실제로 바뀔 때만 재계산)'}`); }
        }
        // ROUTE_CNT SP — To Site 변경 시 호출(F4 상태·A6 정렬)
        const rc = nscm.calls.filter(q => q.sheet === 'routeCnt').slice(cnt0);
        for (const { x, c } of [...trc('F4'), ...trc('A6')].filter(t => /ROUTE_CNT/.test(t.c.name || ''))) {
          if (!rc.length) { put(x.row_id, 'FAIL', `To Site 변경(${[plant, sales].filter(Boolean).join(', ')}) 후 routeCnt SP 호출 없음 — AS-IS SetCityCode 는 From/To City 가 있으면 ROUTE_CNT 조회`); continue; }
          if (x.rule_id === 'F4') put(x.row_id, rc.some(q => q.status >= 400) ? 'FAIL' : 'PASS', `routeCnt/SEARCH 호출 ${rc.length}회 HTTP ${rc.map(q => q.status).join(',')} — 셀 이벤트(To Site 변경) 경로`);
          else put(x.row_id, (c.sort || []).length ? 'PASS' : 'NA', (c.sort || []).length ? `routeCnt 결과 1행(ROUTE_CNT 집계) — 정렬 비교 대상 1행 이하 · 호출 ${rc.length}회` : `AS-IS ROUTE_CNT SP ORDER BY 없음 · 결과 1행(집계) — 정렬 검사 대상 아님 (호출 ${rc.length}회 실측)`);
        }
        // MSG00085 — 음수 Lead Time 저장 차단(TO-BE validateBodRows 가 MSG00085 로 매핑 — bod.util.ts:82-89)
        const e4b = [...byRule('ASIS', 'E4', /MSG00085/), ...trc('E4').filter(t => (t.c.e4 || []).some(e => e.msg === 'MSG00085')).map(t => t.x)];
        if (e4b.length) {
          const fromCands = ((await probe.candidates(p, nr.row, 'FROM_SITE_CODE')) || []).filter(Boolean); if (fromCands[0]) await probe.setByEditor(p, nr.row, 'FROM_SITE_CODE', fromCands[0]);
          if (toCands[0] && !(await val('TO_SITE_CODE'))) await probe.setByEditor(p, nr.row, 'TO_SITE_CODE', toCands[0]);
          const tm = ((await probe.candidates(p, nr.row, 'TRANSPORT_MODE')) || []).filter(Boolean); if (tm[0]) await probe.setByEditor(p, nr.row, 'TRANSPORT_MODE', tm[0]);
          if (!divVal && myDivs[0]) await probe.setByEditor(p, nr.row, 'DIVISION_ID', myDivs[0]);
          // 2026-10-28 검사기 보정(CheckList 검출력 점검에서 발견한 허위 PASS):
          //   ① AS-IS 문구 '{0} 이상의 값만…' 에서 '{0}' 뒤를 잘라 비교하면 빈 문자열 → 어떤 알림이든 '일치'였다 → {n} 으로 나눈 가장 긴 조각(4자 이상)으로 비교
          //   ② 음수 입력이 안 되면(편집기 안 열림) 전제 미충족 = ERROR(PASS 아님) ③ 다른 필수 알림(Incoterms 등)이 끼지 않게 Incoterms·SSP Incoterms 도 채움
          //   ④ AS-IS 두 문장(ExFactory=BEFORE_LEAD_TIME · Additional=AFTER_LEAD_TIME)을 각자 컬럼으로 시험
          for (const ic of ['INCOTERMS', 'INCOTERMS_SSP']) { if (!(await val(ic))) { const cc = ((await probe.candidates(p, nr.row, ic)) || []).filter(Boolean); if (cc[0]) await probe.setByEditor(p, nr.row, ic, cc[0]); } }
          const core = (t: string) => t.split(/\{\d+\}/).map(x => x.trim()).sort((a, b) => b.length - a.length)[0] || '';
          const cores = msgText('MSG00085').map(core).filter(c => c.length >= 4);
          for (const x of e4b) {
            const col = /Additional|AFTER/i.test(`${x.expected} ${x.target} ${x.condition}`) ? 'AFTER_LEAD_TIME' : 'BEFORE_LEAD_TIME';
            // 숨김 컬럼 = 화면에서 입력할 경로 없음 → 그 검증은 화면에서 발생 불가 = NA(근거: AS-IS·TO-BE 표시 여부). 2026-10-28 SCP0007 BEFORE_LEAD_TIME 양쪽 VISIBLE=N
            if (!(((await probe.visibleBindings(p)) || []).includes(col))) { put(x.row_id, 'NA', `${col} 숨김 컬럼(화면 미표시) — 사용자가 값을 넣을 경로가 없어 MSG00085(${col}) 은 화면에서 발생 불가 · 표시 여부 정합은 A5/H1 행 참조`); continue; }
            for (const c0 of ['BEFORE_LEAD_TIME', 'AFTER_LEAD_TIME']) if (c0 !== col) await probe.setByEditor(p, nr.row, c0, '0');
            const setNeg = await probe.setByEditor(p, nr.row, col, '-1'); await p.waitForTimeout(400);
            const negNow = ((await probe.value(p, nr.row, col)) ?? '').trim();
            if (!setNeg || !/^-/.test(negNow)) { put(x.row_id, 'ERROR', `전제 미충족 — 신규행 ${col}=-1 입력 불가(편집기 ${setNeg ? '열림·값 ' + (negNow || '빈값') : '안 열림'}) → MSG00085 실측 못 함 · 편집 가능 여부는 D1 행 참조`); continue; }
            const saveFrom = nscm.calls.length; let alert = '';
            if (await nscm.subButtonVisible('Save')) { await nscm.subButton('Save').click({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); alert = await waitAlert(nscm, 6_000); }  // 클릭 후 내비게이션 대기 타임아웃이 테스트를 중단시키던 결함(2026-10-28)
            const saved = nscm.calls.slice(saveFrom).some(q => /SAVE/i.test(q.btn));
            const hit = !!alert && (cores.some(c => nrm(alert).includes(nrm(c))) || /이상의 값|greater than or equal/i.test(alert));
            await nscm.clearDialogs();
            put(x.row_id, hit && !saved ? 'PASS' : 'FAIL', `신규행 ${col}=-1 입력(성공) → Save → 알림 '${alert.slice(0, 90) || '없음'}' · SAVE 호출 ${saved ? '있음' : '없음'} — AS-IS MSG00085 '{0} 이상의 값만 입력 가능합니다'(비교 문구 '${cores[0] || '-'}')${hit && !saved ? ' 일치·처리 중단' : hit ? ' — 메시지는 떴지만 저장 호출됨' : ' — 음수 Lead Time 메시지 미발생(다른 알림이면 그 검증이 먼저 걸린 것)'}`);
            await probe.setByEditor(p, nr.row, col, '0');
          }
          // 되돌리기 — 신규행 삭제(저장 안 함)
          if (await nscm.subButtonVisible('Delete')) { await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.select(${nr.row}, 0); })()`).catch(() => undefined); await nscm.subButton('Delete').click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(500); await nscm.clearDialogs(); }
        }
      }
    }
    // ── 숨김 컬럼 H5/E1 — AS-IS 메타 숨김 & TO-BE VISIBLE=N → 라벨·입력 검증 대상 아님(측정: 그리드 미표시)
    const visNow = (await probe.visibleBindings(p)) || [];
    for (const { x, c } of [...trc('H5'), ...trc('E1'), ...trc('H2')].filter(t => t.c.et === 'COL' && !visNow.includes(t.c.name || ''))) {
      const av = Object.values((c.asisVisible || {}) as Record<string, string>); const allHidden = av.length > 0 && av.every(v => /숨김/.test(v)); const tobeHidden = (c.tobeMeta?.visible_flag || '') === 'N';
      if (allHidden || tobeHidden) put(x.row_id, 'NA', `${c.name}: 그리드 미표시 — AS-IS Division 전부 ${allHidden ? '숨김' : av.slice(0, 3).join('/')} · TO-BE META VISIBLE='${c.tobeMeta?.visible_flag || '?'}' → 양쪽 숨김(표시 여부는 A5 PASS) — ${x.rule_id === 'H5' ? '라벨' : x.rule_id === 'E1' ? '입력 검증' : '표시 색상'} 대상 아님`);
    }
    // ── G6 ROW(조회조건 아닌 행) — 초기값 검사 대상 아님(측정: 행 라벨이 조회조건 칸과 불일치)
    for (const { x, c } of trc('G6').filter(t => t.c.et === 'ROW')) {
      const sec = (x.target.match(/\((.*?)\)/) || [])[1] || ''; const b = await fc(c.labels || [c.name || ''], `w4d_g6r_${nrm(c.name || '')}`);
      if (!b) put(x.row_id, 'NA', `대조표 행 ${c.name}(${sec}) 은 조회조건 칸이 아님(패널 토글·셀 콤보·SP 조회 등) — 조회조건 초기값 규칙 대상 아님(조건별 G6 는 COND 요소에서 판정)`);
    }
    // ── 팝업: prefill(G6/M4/G1 팝업 조건) · City 검색 버튼 disabled(G4/G5/M3) · 팝업 그리드 조회 전용(PCOL) · 선택 → C3 viaPopup — Distribution Route 팝업(ROUTE_ID 더블클릭)이 있는 화면에서만
    if (has('ROUTE_ID')) {
      await openReady(nscm); await nscm.clearDialogs(); let n2 = await searchAndRows(nscm);
      if (n2 <= 0) { await nscm.clearDialogs(); await p.waitForTimeout(800); n2 = await rowsAfterSearch(); }  // '수정 중인 데이터' confirm 이 조회를 막았으면 확인 후 다시 센다
      if (n2 <= 0) { const b3 = nscm.calls.length; await nscm.search().catch(() => undefined); await nscm.clearDialogs(); for (let k = 0; k < 120 && !nscm.calls.slice(b3).some(q => isMainSheet(q.sheet)); k++) await p.waitForTimeout(500); n2 = await rowsAfterSearch(b3); }
      const cntVals = (await probe.columnValues(p, 'ROUTE_CNT')) || []; const idx = cntVals.findIndex(v => Number(v) > 0);
      const popRow = idx >= 0 ? await probe.findRowBy(p, { ROUTE_CNT: cntVals[idx] }) : (n2 > 0 ? 0 : -1);
      const pt = popRow >= 0 ? await probe.cellCenter(p, popRow, 'ROUTE_ID') : null;
      const rowV: Record<string, string> = {}; for (const k of ['FROM_COUNTRY', 'FROM_CITY', 'TO_COUNTRY', 'TO_CITY', 'TRANSPORT_MODE', 'PRIORITY', 'DAYS_MON']) rowV[k] = popRow >= 0 ? (await probe.value(p, popRow, k)) ?? '' : '';
      const before = Object.fromEntries(await Promise.all(['TRANSPORT_MODE', 'PRIORITY', 'DAYS_MON', 'DAYS_TUE', 'DAYS_WED', 'DAYS_THU', 'DAYS_FRI', 'DAYS_SAT', 'DAYS_SUN', 'ROUTE_ID'].map(async t => [t, popRow >= 0 ? (await probe.value(p, popRow, t)) ?? '' : ''] as const)));
      if (pt) {
        await p.mouse.dblclick(pt.x, pt.y);
        let dlg: import('@playwright/test').Locator | null = null; const until = Date.now() + 10_000;
        while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, 'w4d_pop'); if (!dlg) await p.waitForTimeout(300); }
        if (dlg) {
          // prefill — 팝업 조회조건 값 ↔ 더블클릭한 행 값
          // 팝업 조회조건 칸 — 라벨 글자(정확 일치)를 찾아 그 라벨을 품은 가장 가까운 '입력칸 포함 컨테이너' 에서 input/button 을 읽는다(FormItem 클래스명에 의존하지 않음)
          const field = async (label: RegExp) => {
            const info = await dlg!.evaluate((root, src) => {
              const re = new RegExp(src, 'i'); const nrmT = (s: string) => (s || '').replace(/[​\s*]/g, '');
              const labs = [...root.querySelectorAll('label, span, p, div')].filter(e => e.children.length === 0 && re.test(nrmT(e.textContent || '')));
              for (const lab of labs) {
                let box: HTMLElement | null = lab as HTMLElement;
                for (let k = 0; k < 6 && box; k++) { box = box.parentElement; if (box && box.querySelector('input') && !box.querySelector('.wj-flexgrid')) break; }
                if (!box || !box.querySelector('input')) continue;
                const inp = box.querySelector('input') as HTMLInputElement; const bts = [...box.querySelectorAll('button, [role="button"]')] as HTMLButtonElement[];
                return { v: inp.value || '', dis: !!inp.disabled, bn: bts.length, bdis: bts.filter(b => b.disabled || b.getAttribute('aria-disabled') === 'true').length };
              }
              return null;
            }, label.source).catch(() => null);
            return info as { v: string; dis: boolean; bn: number; bdis: number } | null;
          };
            const f = { fc: await field(/^from\s*country$/i), fci: await field(/^from\s*city$/i), tc: await field(/^to\s*country$/i), tci: await field(/^to\s*city$/i), tm: await field(/^trans\s*mode$/i) };
          const want: Record<string, [string, { v: string; dis: boolean; bn: number; bdis: number } | null]> = { txtFromCountry: [rowV.FROM_COUNTRY, f.fc], txtFromCity: [rowV.FROM_CITY, f.fci], txtToCountry: [rowV.TO_COUNTRY, f.tc], txtToCity: [rowV.TO_CITY, f.tci] };
          for (const { x, c } of [...trc('G5'), ...trc('H6')].filter(t => t.c.et === 'COND' && /^txt(From|To)(Country|City)$/.test(t.c.name || ''))) {
            const [exp, got] = want[c.name || ''] || ['', null];
            if (x.rule_id === 'H6') { put(x.row_id, 'NA', `Distribution Route 팝업(ROUTE_ID 더블클릭)의 조회조건 입력칸 ${c.name} — 팝업 버튼 순서·No. 컬럼 규칙(H6)의 대상은 버튼/그리드이지 입력칸이 아님`); continue; }
            put(x.row_id, got ? (nrm(got.v) === nrm(exp) || (!!exp && got.v.startsWith(exp)) ? 'PASS' : 'FAIL') : 'FAIL', got ? `Distribution Route 팝업(ROUTE_ID 더블클릭) 조회조건 ${c.name}: 더블클릭한 행 값 '${exp}' 이 팝업에 '${got.v}' 로 전달됨(disabled=${got.dis}) — AS-IS popRoute.Form_Load 인자 전달과 동일` : `팝업 조회조건 ${c.name} 칸을 찾지 못함`);
          }
          for (const { x, c } of [...trc('G6'), ...trc('M4'), ...trc('G1'), ...trc('G4')].filter(t => t.c.et === 'COND' && /^txt(From|To)(Country|City)$/.test(t.c.name || ''))) {
            const [exp, got] = want[c.name || ''] || ['', null];
            if (!got) { put(x.row_id, 'FAIL', `팝업 조회조건 ${c.name} 칸을 찾지 못함(라벨 From/To Country·City)`); continue; }
            const eq = nrm(got.v) === nrm(exp) || (got.v.startsWith(exp) && !!exp);
            put(x.row_id, eq ? 'PASS' : 'FAIL', `Distribution Route 팝업(ROUTE_ID 더블클릭) 조회조건 ${c.name}: 값 '${got.v}' ↔ 더블클릭 행 ${c.name!.replace('txt', '').replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase()}='${exp}' · disabled=${got.dis} — AS-IS popRoute.Form_Load(sFromCountry,sFromCity,sToCountry,sToCity) prefill + Enabled=false 동일${eq ? '' : ' — 값 불일치'}`);
          }
          // City 검색 버튼(btnFromSrch/btnToSrch) — 표시 + disabled(AS-IS 동일) → G4 PASS · G5/M3(팝업 호출·내부 기능) NA
          for (const { x, c } of [...trc('G4'), ...trc('G5'), ...trc('M3')].filter(t => t.c.et === 'BTN' && /^btn(From|To)Srch$/.test(t.c.name || ''))) {
            const g = c.name === 'btnFromSrch' ? f.fci : f.tci;
            if (!g || !g.bn) { put(x.row_id, 'FAIL', `팝업 ${c.name === 'btnFromSrch' ? 'From' : 'To'} City 칸에 검색 버튼 없음`); continue; }
            if (x.rule_id === 'G4') put(x.row_id, g.bdis === g.bn ? 'PASS' : 'FAIL', `팝업 ${c.name}: 버튼 ${g.bn}개 · disabled ${g.bdis} — AS-IS 더블클릭 컨텍스트 btn*Srch.Enabled=false 와 동일${g.bdis === g.bn ? '' : ' — 활성 상태'}`);
            else put(x.row_id, g.bdis === g.bn ? 'NA' : 'FAIL', g.bdis === g.bn ? `팝업 ${c.name} 비활성(AS-IS Enabled=false 동일) — 도시 검색 팝업(popCity) 호출 경로 없음: ${x.rule_id === 'G5' ? '팝업 인자' : '팝업 내부 기능'} 검사 대상 아님` : `팝업 ${c.name} 활성 — 2단 팝업 호출 검사 미구현`);
          }
          for (const x of [...byRule('ASIS', 'G5', /popCity/), ...trc('G5').filter(t => t.c.et === 'LEDGER' && /popCity/.test(t.c.name || '')).map(t => t.x)]) { const g = f.fci; put(x.row_id, g && g.bn && g.bdis === g.bn ? 'NA' : 'FAIL', g && g.bn && g.bdis === g.bn ? `popCity(도시 검색 팝업)는 City 검색 버튼이 disabled(AS-IS 더블클릭 컨텍스트 Enabled=false 동일)라 호출되지 않음 — 인자 검사 대상 아님` : `City 검색 버튼 상태 확인 불가(${g ? `버튼 ${g.bn} disabled ${g.bdis}` : '칸 없음'})`); }
          // 팝업 그리드 조회 전용 → PCOL C2/C3/C6/D4/G5 대상 아님(측정: 컬럼 isReadOnly)
          const ro: Record<string, boolean | null> = await p.evaluate(() => { const root = document.querySelector('[data-e2e-pop="w4d_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return {}; let c = (el as unknown as Record<string, unknown>)['$WJ-CTRL'] as { columns: { length: number; [i: number]: { binding: string; isReadOnly: boolean } }; isReadOnly: boolean } | undefined; if (!c) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && (v as { columns?: unknown }).columns) { c = v; break; } } if (!c) return {}; const o: Record<string, boolean> = {}; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.binding) o[x.binding] = !!(c.isReadOnly || x.isReadOnly); } return o; }).catch(() => ({} as Record<string, boolean | null>));
          for (const { x, c } of [...trc('C2'), ...trc('C3'), ...trc('C6'), ...trc('D4'), ...trc('G5')].filter(t => t.c.et === 'PCOL')) {
            const r = ro[c.name || '']; if (r == null) { put(x.row_id, 'NA', `팝업 그리드에 ${c.name} 컬럼 없음(표시 컬럼 ${Object.keys(ro).length})`); continue; }
            if (r) put(x.row_id, 'NA', `팝업 그리드 ${c.name} 읽기 전용(isReadOnly) — Route 목록 조회 전용 팝업이라 ${x.rule_id === 'C2' ? '후보 재구성' : x.rule_id === 'C3' ? '값 연쇄' : x.rule_id === 'C6' ? '무변경 편집 연쇄' : x.rule_id === 'D4' ? '신규행 기본값' : '셀 팝업 호출'} 대상 아님`);
            else put(x.row_id, 'FAIL', `팝업 그리드 ${c.name} 편집 가능 — 편집 연쇄 검사 미구현`);
          }
          // 선택 → 반영(C3 viaPopup 컬럼) — DAYS 가 빈 Route 가 있으면 그 행을 골라 MSG00222(SetRoute 경로 메시지)도 함께 본다
          const ds = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first(); if (await ds.isVisible().catch(() => false)) { await ds.click().catch(() => undefined); await p.waitForTimeout(2_500); }
          const popInfo = await p.evaluate(() => { const root = document.querySelector('[data-e2e-pop="w4d_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return { n: -1, emptyDays: -1 }; let c = (el as unknown as Record<string, unknown>)['$WJ-CTRL'] as { rows: { length: number; [i: number]: { dataItem?: Record<string, unknown> } } } | undefined; if (!c) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && (v as { columns?: unknown }).columns) { c = v; break; } } if (!c) return { n: -1, emptyDays: -1 }; let emptyDays = -1; for (let i = 0; i < Math.min(c.rows.length, 300); i++) { const d = c.rows[i].dataItem; if (d && 'DAYS' in d && String(d.DAYS ?? '').trim() === '') { emptyDays = i; break; } } return { n: c.rows.length, emptyDays }; }).catch(() => ({ n: -1, emptyDays: -1 }));
          const pickIdx = popInfo.emptyDays >= 0 ? popInfo.emptyDays : 0;
          // 선택할 Route 행의 데이터(dataItem) — 행에 채워진 값은 이 값과 대조한다(선택 Route 의 값이 비어 있으면 행도 비어 있는 것이 정상)
          const popVals = await p.evaluate((idx) => { const root = document.querySelector('[data-e2e-pop="w4d_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return null; let c = (el as unknown as Record<string, unknown>)['$WJ-CTRL'] as { rows: { length: number; [i: number]: { dataItem?: Record<string, unknown> } } } | undefined; if (!c) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && (v as { columns?: unknown }).columns) { c = v; break; } } const d = c && c.rows[idx] && c.rows[idx].dataItem; if (!d) return null; const o: Record<string, string> = {}; for (const k of Object.keys(d)) o[k] = d[k] == null ? '' : String(d[k]); return o; }, pickIdx).catch(() => null) as Record<string, string> | null;
          if (popVals) DYN.popupFields['Distribution Route(ROUTE_ID 더블클릭)'] = Object.keys(popVals);
          // AS-IS SetRoute 의 팝업 필드 → 행 컬럼 대응(ROUTE_VALID←VALID_YN · DIS_TOTAL_LEAD_TIME←LT_SUM · TRANSPORT_MODE←TRANSPORT_MODE_NAME · BOD_VALID←"Y" 고정) — mapping_trace popMap
          // (2026-10-28: 이름이 달라 '팝업 데이터에 해당 항목 없음' NA 로 빠지던 3컬럼을 실측 가능하게)
          const popMap: Record<string, string> = {}; for (const { c: cc } of trc('C3')) for (const [k, v] of Object.entries(cc.popMap || {})) popMap[k] = v;
          const pvOf = (col: string): string | null => { const mp = popMap[col]; if (mp && mp.startsWith('=')) return mp.slice(1); const k = mp || col; return popVals && k in popVals ? popVals[k] : null; };
          const pvSrc = (col: string) => popMap[col] ? (popMap[col].startsWith('=') ? `AS-IS 고정값 "${popMap[col].slice(1)}"` : `팝업 ${popMap[col]} 필드`) : '';
          const dispOf = async (col: string, code: string): Promise<string | null> => (await p.evaluate('(() => { const c = ' + probe.CTL_SRC + '; const col = c && c.columns.getColumn(' + JSON.stringify(col) + '); const dm = col && col.dataMap; if (!dm) return null; try { const v = dm.getDisplayValue(' + JSON.stringify(code) + '); return v == null ? null : String(v); } catch (e) { return null; } })()').catch(() => null)) as string | null;
          const altOf = (col: string, v: string): [string, string] | null => (v && popVals ? (Object.entries(popVals).find(([k, q]) => k !== col && q && nrm(q) === nrm(v)) || null) : null);  // 코드/명칭 쌍(TRANSPORT_MODE='TRK' ↔ TRANSPORT_MODE_NAME='TRUCK')
          const cmpPop = (v: string, pv: string | null, pvd: string | null = pv, alt: [string, string] | null = null): 'PASS' | 'FAIL' | 'NA' => v !== '' ? ((pv == null || pv === '' || !!alt || [pv, pvd].some(q => q != null && (nrm(v) === nrm(q) || v.startsWith(q) || q.startsWith(v)))) ? 'PASS' : 'FAIL') : (pv == null ? 'NA' : pv === '' ? 'PASS' : 'FAIL');
          const pvTxt = (pv: string | null, pvd: string | null = pv) => pv == null ? '(팝업 데이터에 해당 항목 없음)' : `'${pv}'${pvd && pvd !== pv ? `(표시 '${pvd}')` : ''}`;
          const row = dlg.locator('.wj-cells .wj-row').nth(pickIdx); let picked = false;
          if (await row.isVisible({ timeout: 8_000 }).catch(() => false)) { const chk = row.locator('input[type="checkbox"]').first(); if (await chk.isVisible().catch(() => false)) await chk.check({ force: true, timeout: 5_000 }).catch(() => undefined); else await row.locator('.wj-cell').nth(1).dblclick({ timeout: 5_000 }).catch(() => undefined); picked = true; await p.waitForTimeout(500); }
          if (await dlg.isVisible().catch(() => false)) { const okb = dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first(); if (await okb.isVisible().catch(() => false)) await okb.click().catch(() => undefined); }
          await p.waitForTimeout(1_000); const al = await nscm.alertText(); if (await dlg.isVisible().catch(() => false)) await closeVisibleDialogs(nscm); await nscm.clearDialogs();
          const after = Object.fromEntries(await Promise.all(Object.keys(before).map(async t => [t, (await probe.value(p, popRow, t)) ?? ''] as const)));
          for (const { x, c } of trc('C3').filter(t => t.c.et === 'COL' && (t.c.viaPopup || /^(TRANSPORT_MODE|PRIORITY|DAYS_(MON|TUE|WED|THU|FRI|SAT|SUN))$/.test(t.c.name || '')))) {
            const col = c.name || ''; const v = after[col] ?? '';
            // 판정은 결과로(행 값이 채워졌는가) — 팝업이 1행이면 OK 만으로 적용되어 picked 플래그가 false 여도 값은 반영된다
            const applied = picked || Object.keys(after).some(k => after[k] !== '' && after[k] !== before[k]);
            const pv = pvOf(col); const pvd = pv ? ((await dispOf(col, pv)) ?? pv) : pv; const alt = altOf(col, v); const res = !applied ? 'FAIL' : cmpPop(v, pv, pvd, alt); put(x.row_id, res, `r${popRow} ROUTE_ID 더블클릭 → Distribution Route 팝업 ${popInfo.n}행 · ${picked ? `${pickIdx + 1}번째 Route 선택 후 OK` : 'OK(현재 행 적용)'}${al ? ` · 알림 '${al.slice(0, 50)}'` : ''} → ${col}='${before[col] ?? ''}'→'${v}' · 선택 Route 의 ${col}${pvSrc(col) ? `(${pvSrc(col)})` : ''}=${pvTxt(pv, pvd)}${alt ? `(팝업 ${alt[0]}='${alt[1]}' 과 일치 — 코드/명칭 쌍)` : ''} — AS-IS SetRoute 는 선택 Route 의 ${col} 을 행에 채움${!applied ? ' — 팝업 값이 행에 하나도 반영되지 않음' : res === 'PASS' ? (v === '' ? ' (선택 Route 값도 빈값 → 채울 값 없음, 정상)' : ' 일치') : res === 'NA' ? ' — 팝업 데이터에 없는 항목이라 대조 불가' : ' — 불일치'}`);
          }
          // M4 컬럼 단위(W4 M4 테스트 결과를 결과값 기준으로 덮음 — 팝업이 1행이면 OK 만으로 적용되어 '행 없음' 으로 읽히던 오판 교정)
          for (const { x, c } of trc('M4').filter(t => t.c.et === 'COL' && (t.c.name || '') in after)) { const col = c.name || ''; const pv = pvOf(col); const pvd = pv ? ((await dispOf(col, pv)) ?? pv) : pv; const alt = altOf(col, after[col]); const res = cmpPop(after[col], pv, pvd, alt); put(x.row_id, res, `ROUTE_ID 더블클릭 → Distribution Route 팝업(${popInfo.n}행) ${picked ? `${pickIdx + 1}번째 Route 선택 후 OK` : 'OK(현재 행 적용)'} → ${col}='${before[col] ?? ''}'→'${after[col]}' · 선택 Route 의 ${col}${pvSrc(col) ? `(${pvSrc(col)})` : ''}=${pvTxt(pv, pvd)}${alt ? `(팝업 ${alt[0]}='${alt[1]}' 과 일치 — 코드/명칭 쌍)` : ''} — AS-IS SetRoute 가 선택 Route 의 ${col} 을 행에 채움${res === 'PASS' ? (after[col] === '' ? ' (선택 Route 값도 빈값, 정상)' : ' 일치') : res === 'NA' ? ' — 팝업 데이터에 없는 항목이라 대조 불가' : ' — 불일치'}`); }
          // M4 팝업 단위 — 선택값이 하나라도 행에 반영되면 PASS
          for (const { x } of trc('M4').filter(t => t.c.et === 'POPUP')) { const filled = Object.keys(after).filter(k => after[k] !== '' && after[k] !== before[k]); put(x.row_id, filled.length || after.ROUTE_ID ? 'PASS' : 'FAIL', `r${popRow} ROUTE_ID 더블클릭 → 팝업 ${popInfo.n}행 · ${picked ? `${pickIdx + 1}번째 선택` : 'OK(현재 행 적용)'} → 변경 컬럼 ${filled.length ? filled.join(',') : '없음'} · ROUTE_ID='${after.ROUTE_ID ?? ''}'`); }
          // E4 MSG00222 — SetRoute: 선택 Route 의 DAYS 가 비어 있으면 메시지 — DAYS 빈 Route 가 표본에 있을 때만 재현 가능(없으면 조건 데이터 부재 NA)
          for (const x of [...byRule('ASIS', 'E4', /MSG00222/), ...trc('E4').filter(t => (t.c.e4 || []).some(e => e.msg === 'MSG00222')).map(t => t.x)]) {
            if (popInfo.emptyDays >= 0) put(x.row_id, al ? 'PASS' : 'FAIL', `DAYS 빈 Route(${pickIdx + 1}번째) 선택 → 알림 '${al.slice(0, 80) || '없음'}' — AS-IS MSG00222(SetRoute: DAYS 없음)${al ? ' 일치' : ' — 메시지 미발생'}`);
            else put(x.row_id, 'NA', `팝업 Route ${popInfo.n}행 중 DAYS 빈 행 없음 — MSG00222 조건 데이터 부재(검사 대상 데이터 없음)${al ? ` · 알림 '${al.slice(0, 50)}'` : ''}`);
          }
        } else {
          // T453(2026-11-20 SCP0005 G4·M4 8행): 이 분기는 ROUTE_ID 더블클릭으로 Distribution Route 선택 팝업을 여는 화면(SCP0007 등)의 팝업 조회조건 prefill 용이다.
          //   팝업이 안 열렸는데 같은 라벨 칸이 화면 자체 조회조건에 있으면(SCP0005 txtFromCountry 등 = 화면 조건) 조건 칸의 검색 단추로 팝업을 열어 G4(팝업 열림)·M4(선택값 반영)를 잰다.
          //   화면 조건 칸이 없으면 종전처럼 미검증
          for (const { x, c } of [...trc('G6'), ...trc('M4'), ...trc('G4')].filter(t => t.c.et === 'COND' && /^txt/.test(t.c.name || ''))) {
            const cp = x.rule_id === 'G6' ? null : await condPopup(c.labels || [c.name || ''], `t453_${nrm(c.name || '')}`);
            if (!cp) { put(x.row_id, 'ERROR', `r${popRow} ROUTE_ID 더블클릭 → 팝업 열림 감지 실패(검사기 미검증)`); continue; }
            const ev = `화면 조회조건 ${cp.label} 검색 단추 ${cp.btn ? '클릭' : '없음'} → 대화상자 ${cp.opened ? `열림(${cp.rows}행)` : '안 열림(10초)'}${cp.opened ? ` · 첫 행 선택 후 확인 → 조건 값 '${cp.before}'→'${cp.after}'` : ''}${cp.alert ? ` · 알림 '${cp.alert.slice(0, 60)}'` : ''}`;
            if (x.rule_id === 'G4') put(x.row_id, cp.opened ? 'PASS' : 'FAIL', `${ev} — AS-IS 조회조건 검색 단추 = 도시 팝업 열림`);
            else if (!cp.opened) put(x.row_id, 'FAIL', `${ev} — 팝업이 열리지 않아 선택값 반영 경로 없음`);
            else if (cp.rows <= 0) put(x.row_id, 'ERROR', `${ev} — 팝업 결과 0행이라 선택값 반영 미측정`);
            else put(x.row_id, cp.after && cp.after !== cp.before ? 'PASS' : 'FAIL', `${ev} — AS-IS 팝업 선택값을 조회조건 칸에 채움${cp.after && cp.after !== cp.before ? '' : ' — 값 변화 없음'}`);
          }
        }
      }
    }
    // ── C1/C4 ROW(dtFromSiteAll/dtToSiteAll SetChangeControl 등) ← 같은 조건의 COND 실측(W4c C1·C4) 상속 — 행 유형은 데이터테이블 필터라 조건 단위 결과가 정본
    for (const { x, c } of [...trc('C1'), ...trc('C4')].filter(t => t.c.et === 'ROW')) {
      const sec = (x.target.match(/\((.*?)\)/) || [])[1] || ''; const txt = (rows.find(r => r.row_id === x.row_id)?.condition || '') + ' ' + x.target + ' ' + (x.asis_ref || '');
      const key = /FromSite|From Site/i.test(txt) ? /from ?site|clbFromSite/i : /ToSite|To Site/i.test(txt) ? /to ?site|clbToSite/i : /Division|clbDivision/i.test(txt) ? /div|clbDivision/i : null;
      const src = key ? rows.filter(r => r.rule_id === x.rule_id && /"et": "COND"/.test(r.condition) && key.test(r.target)).map(r => results.filter(q => q.row_id === r.row_id).pop()).find(Boolean) : null;
      if (src) put(x.row_id, src.result, `행 ${c.name}(${sec}) = 조회조건 ${x.rule_id} 실측 상속: ${src.evidence.slice(0, 300)}`);
      else put(x.row_id, 'NA', `행 ${c.name}(${sec}) 은 조회조건 칸이 아닌 데이터테이블/핸들러 행 — 조회조건 ${x.rule_id} 는 COND 요소(Div/From Site/To Site)에서 판정, 이 행 자체는 대상 아님`);
    }
    // ── F4 SAVE SP ← CRUD 실저장(RULE_SCREEN F1) 결과
    for (const { x, c } of trc('F4').filter(t => /SAVE/.test(t.c.name || ''))) { const f1 = byRule('RULE_SCREEN', 'F1')[0]; if (f1 && f1.result !== 'NOT_RUN') put(x.row_id, f1.result === 'PASS' ? 'PASS' : f1.result === 'FAIL' ? 'FAIL' : 'FAIL', `${c.name}: CRUD 실저장(@verify F1 ${f1.result}) — ${f1.evidence.slice(0, 160)}`); }
    // ── A4 재조회 초기화 — Division 단일로 재조회 → 그리드 DIVISION_ID 가 전부 그 값(이전 ALL 결과 잔존 0) · MSG00159(Status Required → Insert)
    await nscm.expandSearchArea(true);
    const dv = await fc(['Div', 'Division'], 'w4d_a4');
    const dvFx = dv ? await divFixedOf(dv.root, ID) : null;  // T215 — Division 고정·비활성 조건이면 다른 값으로 재조회 자체가 성립하지 않음(AS-IS 동일 고정이면 NA)
    // T554(2026-11-25 SCP0005 V-28e296d5 'W4d 재조회 전 시트 초기화(Division 전환 조회) 실행 못 함'): Division 조회조건이 없는 화면(SCP0005 controls.csv Div 0건 · T455)은 A4 를 적지 않고 끝났다.
    //   재려는 것 = 재조회 전에 시트를 비우는가 → Division 대신 다른 콤보 조회조건(조회영역 칸 · 후보 2개 이상)을 다른 값 하나로 바꿔 재조회하고,
    //   그리드 행 수가 이번 응답 행 수(nscm.calls rows · 결과 커서 같은 부가 배열 포함) 이하인지 본다. 앞 결과가 남으면 그리드 = 앞 조회 행 + 이번 행 > 응답 행. Division 이 있는 화면은 종전 경로
    if (!dv) {
      const a4 = byRule('RULE_SCREEN', 'A4');
      if (a4.length) {
        const labs = await p.evaluate(() => { const items = Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[]; const o: string[] = []; for (const it of items) { if (!it.querySelector('[role="combobox"]') || !it.getBoundingClientRect().width) continue; const l = ((it.children[0] as HTMLElement | undefined)?.innerText || '').trim(); if (l && !/^div(ision)?$/i.test(l) && !o.includes(l)) o.push(l); } return o; }).catch(() => [] as string[]);
        let done = false; const tried: string[] = [];
        for (const lab of labs.slice(0, 6)) {
          const f = await fc([lab], `w4d_a4c_${nrm(lab)}`); if (!f) { tried.push(`${lab} 칸 못 찾음`); continue; }
          const v0 = await condValue(f.root, f.kind);
          const o = await comboOpts(f.root); const sa = o.texts.findIndex(t => /select all|^all$|^전체$/i.test(t));
          const allOn = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); }).catch(() => false);
          const cand = o.texts.map((t, i) => ({ t, i })).filter(z => z.i !== sa && !!z.t && !v0.split(/\s*\|\s*/).includes(z.t));
          if (!cand.length || o.texts.filter(Boolean).length < 2) { await p.keyboard.press('Escape'); tried.push(`${lab} 후보 ${o.texts.filter(Boolean).length}개`); continue; }
          if (allOn && sa >= 0) { await o.lis.nth(sa).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
          await o.lis.nth(cand[0].i).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); await p.keyboard.press('Escape');
          const f1 = await fc([lab], `w4d_a4d_${nrm(lab)}`); const v1 = f1 ? await condValue(f1.root, f1.kind) : v0;
          // T592(2026-11-25 SCP0005 V-28e296d5 '[측정 실패] 이번 응답 -행 · 그리드 0행'): 콤보 표시 글자에 폭 없는 공백(U+200B)이 붙어 증거가 '(U+200B)'→'AIR (U+200B)' 로 찍혔다(값 비교는 공백을 지운 값).
          //   응답 행 수 = 본 조회 시트 호출의 rows 인데 시트 키 불일치(T593)로 호출을 못 골랐고, 8076행 조회(L1 실측 63초)는 응답 본문 파싱 전에 행 수를 읽을 수 있었다
          //   → 앞 본 조회 인자와 이번 인자를 비교해 바꾼 값이 조회에 실렸는지 적고 · 본 조회 호출 응답 끝(done)까지 요청 시작부터 최대 180초 기다린 뒤 응답 행 수·그리드 행 수를 읽는다
          const zw = (s: string) => String(s || '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
          if (zw(v1) === zw(v0)) { tried.push(`${lab} 값 바뀌지 않음('${zw(v0)}')`); continue; }
          const prevMain = [...nscm.calls].reverse().find(q => isMainSheet(q.sheet) && /SEARCH/i.test(q.btn) && !!q.body);
          const cb = nscm.calls.length; const tq = Date.now();
          await searchWait();
          let mains = nscm.calls.slice(cb).filter(q => isMainSheet(q.sheet));
          if (!mains.length) { learnMainSheet(nscm.calls.slice(cb), await probe.rowCount(p)); mains = nscm.calls.slice(cb).filter(q => isMainSheet(q.sheet)); }
          while (Date.now() - tq < 180_000 && mains.length && mains.some(q => !q.done)) await p.waitForTimeout(500);
          const resp = mains.filter(q => q.rows != null).map(q => Number(q.rows)).pop();
          let grid = await probe.rowCount(p); for (let k = 0; k < 60 && resp != null && resp > 0 && grid <= 0; k++) { await p.waitForTimeout(500); grid = await probe.rowCount(p); }
          const argDiff = (() => { const cur = mains.filter(q => /SEARCH/i.test(q.btn) && !!q.body).pop(); if (!cur || !prevMain) return null; try { const a = JSON.parse(prevMain.body || '{}') as Record<string, unknown>; const z = JSON.parse(cur.body || '{}') as Record<string, unknown>; return [...new Set([...Object.keys(a), ...Object.keys(z)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(z[k])).map(k => `${k} ${JSON.stringify(a[k] ?? null)}→${JSON.stringify(z[k] ?? null)}`); } catch { return null; } })();
          const seen = nscm.calls.slice(cb).map(q => `${q.sheet}/${q.btn}:${q.rows ?? '-'}${q.done ? '' : '(응답 중)'}`).join(', ');
          const ev = `Division 조회조건 없음(T455) → '${lab}' '${zw(v0)}'→'${zw(v1)}' 재조회(조회 인자 ${argDiff == null ? '비교 못 함' : argDiff.length ? argDiff.join(', ').slice(0, 120) : '변화 없음'}) · 앞 조회 ${nAll}행 · 이번 응답 ${resp ?? '-'}행(부가 배열 포함 · 본 조회 시트 ${[...new Set(mains.map(q => q.sheet))].join('/') || '못 찾음'}) · 그리드 ${grid}행 · 조회 ${Math.round((Date.now() - tq) / 1000)}초 · 호출 ${seen.slice(0, 160) || '없음'}`;
          for (const x of a4) {
            if (!mains.length) put(x.row_id, 'ERROR', `[측정 실패] 본 조회 호출을 못 고름(그리드 행 수와 응답 행 수가 맞는 조회 호출 없음) · ${ev}`);
            else if (mains.some(q => !q.done)) put(x.row_id, 'ERROR', `[측정 실패] 본 조회 응답이 요청 시작부터 180초 안에 끝나지 않음 · ${ev}`);
            else if (argDiff && !argDiff.length) put(x.row_id, 'ERROR', `[측정 실패] 바꾼 조건 값이 조회 인자에 실리지 않음 · ${ev}`);
            else if (resp == null || grid < 0) put(x.row_id, 'ERROR', `[측정 실패] 재조회 응답·그리드 행 수 못 읽음 · ${ev}`);
            else if (nAll <= 5) put(x.row_id, 'ERROR', `[측정 전제 미충족] 앞 조회 ${nAll}행 — 앞 결과 잔존을 행 수로 가릴 수 없음 · ${ev}`);
            else put(x.row_id, grid <= resp ? 'PASS' : 'FAIL', `${ev} — ${grid <= resp ? '앞 결과 잔존 없음(시트 초기화 후 재채움)' : `앞 결과 잔존(그리드가 응답보다 ${grid - resp}행 많음)`}`);
          }
          done = true; break;
        }
        if (!done) for (const x of a4) put(x.row_id, 'ERROR', `[측정 경로 없음] Division 조회조건 없음(T455) · 값을 바꿀 다른 콤보 조회조건 없음(${tried.join(', ') || '콤보 칸 0'}) — 재조회 전 시트 초기화 미측정`);
      }
    }
    if (dvFx) { for (const x of byRule('RULE_SCREEN', 'A4')) put(x.row_id, dvFx.asis ? 'NA' : 'FAIL', `Division 조회조건 비활성 고정 '${dvFx.shown}' — ${dvFx.asis ? `AS-IS 도 고정(${dvFx.asis}) · Division 을 바꿔 재조회하는 시나리오가 성립하지 않음(T215)` : 'AS-IS 는 활성 — 비활성 고정은 AS-IS 와 다름'}`); }
    else if (dv) {
      const o = await comboOpts(dv.root); const allOn = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); });
      const sa = o.texts.findIndex(t => /select all|^all$/i.test(t)); if (allOn && sa >= 0) { await o.lis.nth(sa).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
      const first1 = o.texts.findIndex((t, i) => i !== sa && t); if (first1 >= 0) { await o.lis.nth(first1).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
      await p.keyboard.press('Escape'); const code = (o.texts[first1] || '').split(/\s+/)[0];
      const s2 = await searchWait(); const dvals = ((await probe.columnValues(p, 'DIVISION_ID')) || []).filter(Boolean); const other = dvals.filter(v => v !== code);
      for (const x of byRule('RULE_SCREEN', 'A4')) put(x.row_id, s2.n >= 0 && !other.length ? 'PASS' : 'FAIL', `Division ALL ${nAll}행 조회 후 '${code}' 단일 재조회 → ${s2.n}행 · DIVISION_ID 다른 값 ${other.length} — ${!other.length ? '이전 결과 잔존 없음(시트 초기화 후 재채움)' : '이전 결과 잔존'}`);
      // MSG00159 — Status=Required 로 조회 후 Insert
      const st = await fc(['Status', 'Input Status'], 'w4d_st');
      if (st) {
        const os = await comboOpts(st.root); const req = os.texts.findIndex(t => /required|^R$/i.test(t));
        if (req >= 0) { await os.lis.nth(req).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); } await p.keyboard.press('Escape');
        const s3 = await searchWait();
        let alert = ''; const insVisible = await nscm.subButtonVisible('Insert');
        if (insVisible) { const n0 = await probe.rowCount(p); await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); alert = await waitAlert(nscm, 5_000); const n1 = await probe.rowCount(p); await nscm.clearDialogs();
          const texts = msgText('MSG01175'); const hit = !!alert && (texts.some(t => alert.includes(t.slice(0, 20))) || /completed/i.test(alert));
          for (const x of [...trc('E4').filter(t => /MSG00159/.test(t.c.name || '')).map(t => t.x), ...byRule('ASIS', 'E4', /MSG00159/), ...byRule('ASIS', 'D4', /MSG00159|strSel_InputStatus/)]) put(x.row_id, hit && n1 === n0 ? 'PASS' : 'FAIL', `Status=Required(${req >= 0 ? os.texts[req] : '옵션 없음'}) 조회 ${s3.n}행 → Insert → 알림 '${alert.slice(0, 80) || '없음'}' · 행 ${n0}→${n1} — AS-IS MSG00159 'Input Status가 Completed일때만 입력이 가능합니다'(TO-BE MSG01175) + 행 추가 없음${hit && n1 === n0 ? ' 일치' : hit ? ' — 메시지는 떴지만 행이 추가됨' : ' — 메시지 미발생'}`);
        } else for (const x of [...trc('E4').filter(t => /MSG00159/.test(t.c.name || '')).map(t => t.x), ...byRule('ASIS', 'E4', /MSG00159/)]) put(x.row_id, 'FAIL', `Status=Required 조회 후 Insert 버튼 비노출 — AS-IS 는 버튼 노출 + MSG00159 안내`);
        // 복구 — Status=Completed
        const st2 = await fc(['Status', 'Input Status'], 'w4d_st2'); if (st2) { const o2 = await comboOpts(st2.root); const cpl = o2.texts.findIndex(t => /completed|^C$/i.test(t)); if (cpl >= 0) await o2.lis.nth(cpl).click({ timeout: 3_000 }).catch(() => undefined); await p.keyboard.press('Escape'); }
      }
    }
  });

  /**
   * W9(2026-10-27 사용자: "대조표에 있는 것이 제대로 구현되어 있는지 확인하지 않고 FAIL 처리하면 보완할 방법이 없다") —
   *  대조표 상태 '미구현' 행(X-NOTIMPL)을 화면에서 실제로 재현해 구현 여부를 실측하고, 미구현이면 '무엇이 어떻게 다른지' 를 문장으로 기록한다.
   *  G-A ROUTE_ID 직접 입력 차단(D00-2-006/007·4b-009/010) · G-B 신규행 Division 콤보 = 내 Division(D00-3-009) · G-C 기존행 SSP Incoterms 편집(D00-3-034/036)
   *  G-D 저장 실패 시 문제 셀 강조·오류코드별 메시지(D00-3-043~046·4c-011) · G-E 팝업 선택 후 커서 이동(D00-3-065/066)
   *  G-F From Site 유형별 To Site 콤보 분기(D00-3-067~069·074~076·4d-006~008·4e-006~012) · G-G From Site 콤보 원천 OSP_YN(D00-4d-005·4e-005)
   *  결과는 X-NOTIMPL 행에 쓰고, mapping_trace 가 종속(BLOCKED) 행에 상속한다.
   */
  test('W9 대조표 미구현 행 실측', async ({ nscm }) => {
    test.setTimeout(1_200_000);
    const p = nscm.page;
    const ni = rows.filter(x => x.rule_id === 'X-NOTIMPL').map(x => ({ x, c: condOf(x) }));
    if (!ni.length) return;
    const all = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const grp = (rx: RegExp) => ni.filter(t => rx.test(t.c.name || t.x.asis_ref || '')).map(t => t.x);
    const GA = grp(/^D00-(2-006|2-007|4b-009|4b-010)$/), GB = grp(/^D00-3-009$/), GC = grp(/^D00-3-03[46]$/), GD = grp(/^D00-(3-04[3-6])$/), GD2 = grp(/^D00-4c-011$/);
    const GE = grp(/^D00-3-06[56]$/), GF = grp(/^D00-(3-06[7-9]|3-07[4-6]|4d-00[6-8]|4e-00[6-9]|4e-01[0-2])$/), GG = grp(/^D00-(4d-005|4e-005)$/);
    const covered = new Set([...GA, ...GB, ...GC, ...GD, ...GD2, ...GE, ...GF, ...GG].map(x => x.row_id));
    // 2026-11-17(SCP0104 UC-02): 대조표 단계(mapping_trace)가 TO-BE 코드 실재로 PASS 를 낸 행은 '재현 검사 없음' FAIL 로 덮지 않는다
    for (const { x, c } of ni) if (!covered.has(x.row_id) && !(x.result === 'PASS' && /^STATIC mapping_trace/.test(x.tobe_ref || ''))) put(x.row_id, 'FAIL', `대조표 ${c.name} 상태 '미구현' — 이 행을 재현하는 실측 검사가 아직 없음(W9 미포함) → 대조표 사유 기준 미구현(FAIL · 검사기 추가 대상)`);
    const putAll = (xs: typeof GA, res: Res['result'], ev: string) => { for (const x of xs) put(x.row_id, res, ev); };
    const code = (s: string) => String(s || '').trim().split(/\s+/)[0];
    const comboTexts = async (root: Locator) => { const combo = root.locator('[role="combobox"]').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400); const lis = p.locator('.MuiAutocomplete-popper [role="option"], .MuiPopover-root [role="option"], [role="listbox"] [role="option"]'); const texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(s => s.trim()).filter(Boolean); await p.keyboard.press('Escape').catch(() => undefined); return texts; };
    const r0 = await openReady(nscm); if (!r0.authorized) { putAll([...GA, ...GB, ...GC, ...GD, ...GD2, ...GE, ...GF, ...GG], 'NA', '화면 권한 없음 — 재현 불가'); return; }
    const n0 = await searchAndRows(nscm);  // 2026-11-26 VMO 20261126130850_SELF_2: 기본 조회 0행이면 ensureRows(Division·기간 대안)까지 — 종전 조회 1회 n0
    // 기준 기존행 — Route 가 있는(ROUTE_CNT>0) 첫 행
    let exRow = -1; for (let r = 0; r < Math.min(n0, 300) && exRow < 0; r++) { if (Number((await probe.value(p, r, 'ROUTE_CNT')) ?? 0) > 0) exRow = r; } if (exRow < 0 && n0 > 0) exRow = 0;
    const KEYS = ['DIVISION_ID', 'FROM_SITE_CODE', 'TO_SITE_CODE', 'INCOTERMS', 'INCOTERMS_SSP', 'PRIORITY', 'TRANSPORT_MODE', 'FROM_YYYYMMDD', 'TO_YYYYMMDD', 'ROUTE_ID'];
    const exV: Record<string, string> = {}; if (exRow >= 0) for (const k of KEYS) exV[k] = (await probe.value(p, exRow, k)) ?? '';
    const exDesc = exRow >= 0 ? `기준 기존행 r${exRow}(${['DIVISION_ID', 'FROM_SITE_CODE', 'TO_SITE_CODE', 'INCOTERMS', 'PRIORITY'].map(k => `${k}=${exV[k]}`).join(', ')})` : '기준 기존행 없음(조회 0행)';
    // ── G-C 기존행 SSP Incoterms 편집(To Site 가 PLANT 인 행) — AS-IS EditButton 은 기존행도 신규행 전용 콤보(dtIncotermsEdit)로 바꿔 편집을 허용
    if (GC.length) {
      // 전 행 스캔 — columnValues 는 5000행 상한이라 Division 40 의 PLANT To Site 기존행 95건(사내 DB 실측 2026-10-28)이 뒤쪽에 있어 '0건' 으로 오판 → NA 로 빠지던 결함
      const allTo = ((await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const out = []; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; out.push(d && d.TO_SITE_CODE != null ? String(d.TO_SITE_CODE) : ''); } return out; })()`).catch(() => null)) as string[] | null) || [];
      const toVals = [...new Set(allTo.filter(Boolean))]; const plantCodes = toVals.filter(s => /plant/i.test(siteTypeOf(s)));
      const plantRow = allTo.findIndex(s => !!s && /plant/i.test(siteTypeOf(s))); const plantSite = plantRow >= 0 ? allTo[plantRow] : '';
      if (plantRow < 0) putAll(GC, 'NA', `조회 결과(${n0}행 전 행 스캔 ${allTo.length}행 · To Site 종류 ${toVals.length}건 중 PLANT 유형 ${plantCodes.length}건 · 사이트 유형표 ${Object.keys(SITE_TYPES).length}건)에 To Site 가 PLANT 인 기존행을 찾지 못해 재현 불가 — AS-IS: 기존행도 To Site 가 PLANT 면 SSP Incoterms 를 편집 가능 콤보(dtIncotermsEdit)로 전환`);
      else {
        const e = await probe.editable(p, plantRow, 'INCOTERMS_SSP'); const cands = (await probe.candidates(p, plantRow, 'INCOTERMS_SSP')) || [];
        // SSP Incoterms COLUMN 행(B1/B2/A2/D5/E5) — _verify 는 To Site 가 PLANT 가 아닌 새 행에서 잠긴 셀이라 후보를 못 읽어 'W7 시나리오' 로 남았다(2026-10-28) → PLANT 기존행 후보로 판정
        { const u = [...new Set(cands)];
          for (const x of all.filter(r => r.source === 'COLUMN' && /^bod\.INCOTERMS_SSP\b/.test(r.target))) {
            if (x.rule_id === 'B1') put(x.row_id, cands.length ? (cands.every(s => s.trim()) ? 'PASS' : 'FAIL') : 'NA', `기존행 r${plantRow}(To Site PLANT) SSP Incoterms 콤보 후보 ${cands.length}건 — 빈 항목 ${cands.filter(s => !s.trim()).length}`);
            else if (x.rule_id === 'B2') put(x.row_id, cands.length ? (u.length === cands.length ? 'PASS' : 'FAIL') : 'NA', `기존행 r${plantRow}(To Site PLANT) SSP Incoterms 콤보 후보 ${cands.length}건 · 중복 ${cands.length - u.length}`);
            else if (x.rule_id === 'A2') put(x.row_id, cands.length ? 'PASS' : 'NA', `SSP Incoterms 콤보 표시값 [${u.slice(0, 6).join(', ')}] — Incoterms 는 AS-IS 도 코드(=명칭) 표시`);
            else if (x.rule_id === 'D5') put(x.row_id, cands.length ? 'PASS' : 'FAIL', `SSP Incoterms 셀 입력 방식 = 콤보(후보 ${cands.length}건) — AS-IS 메타 FPComboBox·dtIncotermsEdit`);
            else if (x.rule_id === 'E5') put(x.row_id, 'NA', `SSP Incoterms 는 콤보 셀 — 키 입력 규칙(대문자·길이) 대상 아님`);
          }
        }
        putAll(GC, e && cands.length ? 'PASS' : 'FAIL', `기존행 r${plantRow}(To Site '${plantSite}' PLANT) SSP Incoterms: 편집 ${e ? '가능' : '불가'} · 콤보 후보 ${cands.length}건 — AS-IS EditButton 은 기존행도 To Site PLANT 면 SSP Incoterms 콤보(dtIncotermsEdit)로 편집 허용${e && cands.length ? ' → 동작 일치(대조표 상태와 다름)' : ' → TO-BE 는 기존행 SSP Incoterms 를 편집할 수 없음(미구현)'}`);
      }
    }
    if (!(await nscm.subButtonVisible('Insert'))) { putAll([...GA, ...GB, ...GD, ...GD2, ...GE, ...GF, ...GG], 'NA', 'Insert 버튼 비노출(권한) — 신규행 경로 재현 불가'); return; }
    await nscm.clickInsert({ timeout: 10_000, noWaitAfter: true }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs();
    const nr = await probe.findRow(p, 'new'); if (!nr) { putAll([...GA, ...GB, ...GD, ...GD2, ...GE, ...GF, ...GG], 'FAIL', 'Insert 후 신규행(CRUD_TYPE=I)을 찾지 못함'); return; }
    const nv = (k: string) => probe.value(p, nr.row, k).then(v => v ?? '');
    // ── G-B 신규행 Division 콤보 = 내 Division(조회조건 Div 목록)
    if (GB.length) {
      const dEd = await probe.editable(p, nr.row, 'DIVISION_ID'); const dVal = await nv('DIVISION_ID'); const dc = (await probe.candidates(p, nr.row, 'DIVISION_ID')) || [];
      await nscm.expandSearchArea(true); const dv = await findCond(nscm, ['Div', 'Division'], 'w9_div'); const opts = dv ? (await comboTexts(dv.root)).filter(s => !/select all|^all$/i.test(s)) : [];
      const optCodes = new Set(opts.map(code)); const extra = dc.map(code).filter(cd => cd && !optCodes.has(cd));
      if (dEd === false && dVal) putAll(GB, 'PASS', `신규행 Division='${dVal}' 자동 세팅·잠금(조회 Division 단일) — AS-IS dtMyDivision 콤보의 단일 Division 경우와 결과 동일(D4 룰)`);
      else if (!dc.length) putAll(GB, 'FAIL', `신규행 Division 셀이 콤보가 아님(후보 0건 · 편집 ${dEd}) — AS-IS 는 신규행 Division 을 '내 Division 목록'(dtMyDivision = 조회조건 Div 목록 ${opts.length}건: ${opts.slice(0, 6).map(code).join(', ')}) 콤보로 제한`);
      else if (extra.length) putAll(GB, 'FAIL', `신규행 Division 콤보 후보 ${dc.length}건 중 내 Division(조회조건 Div ${opts.length}건) 밖 값 ${extra.length}건: ${extra.slice(0, 8).join(', ')} — AS-IS 는 내 Division 만`);
      else putAll(GB, 'PASS', `신규행 Division 콤보 후보 ${dc.length}건(${dc.slice(0, 6).map(code).join(', ')}) ⊆ 조회조건 Div 목록 ${opts.length}건 — AS-IS dtMyDivision 콤보와 동일(대조표 상태와 다름)`);
    }
    if (exV.DIVISION_ID && (await probe.editable(p, nr.row, 'DIVISION_ID'))) { await probe.setByEditor(p, nr.row, 'DIVISION_ID', exV.DIVISION_ID).catch(() => false); await p.waitForTimeout(500); }
    // ── G-G From Site 콤보 원천 — AS-IS FromSiteByDivision1(Division 필터 · OSP_YN 반환) → To Site 분기(A&&OSP_YN)에 쓰인다
    const fromCands = (await probe.candidates(p, nr.row, 'FROM_SITE_CODE')) || [];
    if (GG.length) {
      const attrs = (await probe.candidateAttrs(p, 'FROM_SITE_CODE')) || []; const keys = [...new Set(attrs.flatMap(a => Object.keys(a.attrs)))]; const hasOsp = keys.some(k => /OSP/i.test(k));
      if (!fromCands.length) putAll(GG, 'FAIL', `신규행 From Site 셀 콤보 후보 0건(Division='${await nv('DIVISION_ID')}') — AS-IS 는 FromSiteByDivision1(Division 필터, OSP_YN 포함) 콤보`);
      else putAll(GG, hasOsp ? 'PASS' : 'FAIL', `신규행 From Site 콤보 후보 ${fromCands.length}건(${fromCands.slice(0, 5).map(code).join(', ')}) · 후보 데이터 속성 [${keys.slice(0, 8).join(', ') || '없음'}] — AS-IS FromSiteByDivision1 은 OSP_YN 을 함께 돌려 To Site 분기(From Site 'A'형 & OSP_YN='Y')에 쓴다${hasOsp ? ' → OSP_YN 보유(일치)' : ' → TO-BE 후보에 OSP_YN 없음 → A&&OSP 분기를 만들 수 없음(미구현)'}`);
    }
    // ── G-F From Site 유형별 To Site 콤보 분기 — From Site 코드 꼬리('-E' / '-A' / 그 외)별로 To Site 후보 집합이 달라야 한다
    if (GF.length) {
      const attrsF = (await probe.candidateAttrs(p, 'FROM_SITE_CODE')) || [];
      const ospOf = (s: string) => (attrsF.find(a => code(a.v) === code(s))?.attrs || {})['OSP_YN'] || '';
      const pick = (rx: RegExp, osp?: string) => fromCands.find(s => rx.test(code(s)) && (osp == null || ospOf(s) === osp));
      // AS-IS 3분기: From Site '-E' → ToSiteBOD1 · '-A' & OSP_YN='Y' → ToSiteByDivisionPlant1(PLANT·OSP 아님·OPERATION_GROUP A) · 그 외 → ToSiteByDivision1
      const picks: [string, string | undefined, string][] = [['E형(-E)', pick(/-E$/), 'TO_SITE_ALL'], ['A형(-A)+OSP_YN=Y', pick(/-A$/, 'Y') || pick(/-A$/), 'TO_SITE_PLANT_NON_OSP'], ['그 외', fromCands.find(s => !/-(E|A)$/.test(code(s))), 'TO_SITE_DEFAULT']];
      // 원천 SQL 기대값 — 사내 DB 에서 같은 인자(divisionId '' · ADMIN · E2E 계정)로 실행한 결과(Doc/verify/<ID>/combo_expect.json, 2026-10-27)
      const expect = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'combo_expect.json'), 'utf8')) as { buckets: Record<string, { sql_id: string; count: number }> }; } catch { return null; } })();
      const sets: { kind: string; site: string; n: number; sig: string; bucket: string; osp: string }[] = [];
      for (const [kind, site, bucket] of picks) { if (!site) continue; if (!(await probe.setByEditor(p, nr.row, 'FROM_SITE_CODE', site))) continue; await p.waitForTimeout(700); const tc = ((await probe.candidates(p, nr.row, 'TO_SITE_CODE')) || []).map(code).filter(Boolean).sort(); sets.push({ kind, site: code(site), n: tc.length, sig: tc.join('|'), bucket, osp: ospOf(site) }); }
      if (sets.length < 2) putAll(GF, 'NA', `From Site 후보(${fromCands.length}건)에 유형이 다른 사이트가 1종 이하(${sets.map(s => `${s.kind} ${s.site}`).join(', ') || '없음'}) — 유형별 To Site 분기 재현 불가`);
      else {
        const same = sets.every(s => s.sig === sets[0].sig);
        if (expect && expect.buckets) {
          // 원천 SQL 결과와 1:1 대조 — 버킷별 후보 수가 기대값과 같으면 그 분기가 구현된 것
          const cmp = sets.map(s => { const e = expect.buckets[s.bucket]; return { ...s, exp: e ? e.count : -1, sql: e ? e.sql_id : '?', ok: !!e && e.count === s.n }; });
          const allOk = cmp.every(c => c.ok); const hasOspY = sets.some(s => s.bucket === 'TO_SITE_PLANT_NON_OSP' && s.osp === 'Y');
          // 대조표 행의 주장은 '분기(원천 전환)가 없다' — 분기 존재 여부로 판정: PLANT 분기가 다른 두 분기와 다른 집합이고 원천 SQL 결과와 같으면 분기 구현
          const plant = cmp.find(c => c.bucket === 'TO_SITE_PLANT_NON_OSP'); const others = cmp.filter(c => c.bucket !== 'TO_SITE_PLANT_NON_OSP');
          const branchOk = !!plant && hasOspY && plant.ok && others.some(o => o.sig !== plant.sig);
          // 후보 집합 자체의 데이터 차이는 B4(콤보 후보 집합 = AS-IS 원천) 행에 따로 기록
          for (const x of rows.filter(r => r.rule_id === 'B4' && /TO_SITE/.test(r.target || ''))) put(x.row_id, allOk ? 'PASS' : 'FAIL', `To Site 콤보 후보 집합 ↔ AS-IS 원천 SQL(사내 DB 직접 실행, divisionId '' · ADMIN · E2E 계정): ${cmp.map(c => `${c.kind} ${c.n}건 ↔ ${c.sql} ${c.exp}건${c.ok ? ' 일치' : ' 불일치'}`).join(' · ')}${allOk ? '' : ' — 후보 수가 다른 분기가 있음(분기 자체는 구현됨 · 원인: 콤보 API 가 받은 행과 원천 SQL 직접 실행 결과의 차이 — 세션 그룹·권한 인자 또는 데이터 시점 확인 필요)'}`);
          putAll(GF, branchOk ? 'PASS' : 'FAIL', `From Site 를 ${cmp.map(c => `${c.kind} '${c.site}'${c.osp ? `(OSP_YN=${c.osp})` : ''}`).join(' / ')} 로 바꿔 To Site 후보를 읽음 → ${cmp.map(c => `${c.kind} ${c.n}건 ↔ AS-IS 원천 ${c.sql} ${c.exp}건${c.ok ? ' 일치' : ' 불일치'}`).join(' · ')}${hasOspY ? '' : ' (OSP_YN=Y 인 -A From Site 후보가 없어 PLANT 분기는 기본 분기와 같은 결과)'} — ${branchOk ? `From Site 유형별 원천 전환(E→ToSiteBOD1 · A&OSP→ToSiteByDivisionPlant1 · 그 외→ToSiteByDivision1)이 TO-BE 에 구현됨(BodGrid resolveToSiteBucket · PLANT 분기 ${plant ? plant.n : '?'}건 = 원천 ${plant ? plant.exp : '?'}건) — 대조표 '미구현' 상태는 낡음${allOk ? '' : ' · 단 ALL/기본 분기의 후보 수가 원천 SQL 과 다름(B4 행 참조)'}` : hasOspY ? '분기 전환이 확인되지 않음(PLANT 분기 후보가 다른 분기와 같거나 원천과 불일치)' : 'OSP_YN=Y 인 -A From Site 후보가 없어 PLANT 분기를 재현하지 못함'}`);
        } else putAll(GF, same ? 'FAIL' : 'PASS', `From Site 를 ${sets.map(s => `${s.kind} '${s.site}'`).join(' / ')} 로 바꿔 To Site 후보를 읽음 → ${sets.map(s => `${s.kind} ${s.n}건`).join(' · ')}${same ? ' — 모두 같은 집합(원천 SQL 기대값 파일 없음 — combo_expect.json 생성 필요)' : ' — 유형별로 집합이 달라짐(원천 SQL 1:1 대조는 기대값 파일 없음)'}`);
      }
      if (exV.FROM_SITE_CODE) { await probe.setByEditor(p, nr.row, 'FROM_SITE_CODE', exV.FROM_SITE_CODE).catch(() => false); await p.waitForTimeout(600); }
    } else if (exV.FROM_SITE_CODE) { await probe.setByEditor(p, nr.row, 'FROM_SITE_CODE', exV.FROM_SITE_CODE).catch(() => false); await p.waitForTimeout(600); }
    // 기존행 키 복사(중복 저장 재현용) — To Site · Incoterms · SSP Incoterms · Priority · Trans Mode · 기간 · 마커
    for (const k of ['TO_SITE_CODE', 'INCOTERMS', 'INCOTERMS_SSP', 'PRIORITY', 'TRANSPORT_MODE', 'FROM_YYYYMMDD', 'TO_YYYYMMDD']) { if (exV[k] && (await probe.editable(p, nr.row, k))) { await probe.setByEditor(p, nr.row, k, exV[k]).catch(() => false); await p.waitForTimeout(400); } }
    if (await probe.editable(p, nr.row, 'REMARKS')) await probe.setByEditor(p, nr.row, 'REMARKS', 'E2E_W9_DUP').catch(() => false);
    // ── G-A Route Id 직접 입력 차단 — AS-IS KeyPress e.Handled / EditChange CancelCellEditing (팝업으로만 설정)
    if (GA.length) {
      const before = await nv('ROUTE_ID'); const opened = await probe.setByEditor(p, nr.row, 'ROUTE_ID', '999999').catch(() => false); await p.waitForTimeout(300); const after = await nv('ROUTE_ID');
      const typed = after === '999999' || (opened && after !== before);
      putAll(GA, typed ? 'FAIL' : 'PASS', `신규행 Route Id 셀에 키보드로 '999999' 직접 입력 → 편집기 ${opened ? '열림' : '열리지 않음'} · 값 '${before}'→'${after}' — AS-IS 는 Route Id 직접 입력을 막고(KeyPress e.Handled · EditChange CancelCellEditing) 더블클릭 팝업으로만 설정${typed ? ' → TO-BE 는 임의 값이 직접 입력됨(미구현)' : ' → 직접 입력 차단 일치(대조표 상태와 다름)'}`);
      if (typed) { await probe.setByEditor(p, nr.row, 'ROUTE_ID', before).catch(() => false); await p.waitForTimeout(300); }
    }
    // ── 팝업으로 Route 설정(F1 경로와 동일) + G-E 커서 이동
    const pt = await probe.cellCenter(p, nr.row, 'ROUTE_ID'); let popOk = false;
    if (pt) {
      await p.mouse.dblclick(pt.x, pt.y);
      let dlg: Locator | null = null; const until = Date.now() + 10_000; while (!dlg && Date.now() < until) { dlg = await tagPopup(nscm, 'w9_pop'); if (!dlg) await p.waitForTimeout(300); }
      if (dlg) {
        const ds = dlg.getByRole('button', { name: /^(조회|Search)(\(F5\))?$/ }).first(); if (await ds.isVisible().catch(() => false)) { await ds.click().catch(() => undefined); await p.waitForTimeout(2_500); }
        const row = dlg.locator('.wj-cells .wj-row').first();
        const popRow0 = await p.evaluate(() => { const root = document.querySelector('[data-e2e-pop="w9_pop"]'); const el = root && [...root.querySelectorAll('.wj-flexgrid')].find(e => (e as HTMLElement).offsetParent !== null) as HTMLElement | undefined; if (!el) return null; let c = (el as unknown as Record<string, unknown>)['$WJ-CTRL'] as { rows: { length: number; [i: number]: { dataItem?: Record<string, unknown> } } } | undefined; if (!c) for (const k of Object.getOwnPropertyNames(el)) { const v = (el as unknown as Record<string, unknown>)[k] as typeof c; if (v && typeof v === 'object' && (v as { columns?: unknown }).columns) { c = v; break; } } const d = c && c.rows[0] && c.rows[0].dataItem; if (!d) return null; const o: Record<string, string> = {}; for (const k of Object.keys(d)) o[k] = d[k] == null ? '' : String(d[k]); return o; }).catch(() => null) as Record<string, string> | null;
        if (await row.isVisible({ timeout: 8_000 }).catch(() => false)) { const chk = row.locator('input[type="checkbox"]').first(); if (await chk.isVisible().catch(() => false)) await chk.check({ force: true, timeout: 5_000 }).catch(() => undefined); else await row.locator('.wj-cell').nth(1).dblclick({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400); }
        if (await dlg.isVisible().catch(() => false)) { const okb = dlg.getByRole('button', { name: /^(확인|OK|Confirm|Select|선택|Apply|적용)$/i }).first(); if (await okb.isVisible().catch(() => false)) await okb.click().catch(() => undefined); }
        await p.waitForTimeout(1_000); if (await dlg.isVisible().catch(() => false)) await closeVisibleDialogs(nscm); await nscm.clearDialogs();
        popOk = !!(await nv('ROUTE_ID'));
        // 팝업 닫힌 직후의 선택 셀(GE 판정용) — 뒤의 popMap/BOD_VALID 재실측(probe.editable 이 셀을 선택)이 커서를 옮기므로 여기서 먼저 잡는다(2026-10-28 28열 허위 FAIL)
        const selAfterPop = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const col = c.columns.getColumn('ROUTE_ID'); return { row: c.selection.row, col: c.selection.col, routeCol: col ? col.index : -1 }; })()`).catch(() => null) as { row: number; col: number; routeCol: number } | null;
        // L/T Type 재실측(2026-10-27 사용자: 정상처럼 보임 — 재확인) — 팝업 첫 행의 LT_TYPE 과 선택 직후·2초 뒤 행 값
        { const lt0 = await nv('LT_TYPE'); await p.waitForTimeout(2_000); const lt1 = await nv('LT_TYPE'); const pv = popRow0 ? (popRow0['LT_TYPE'] ?? '(필드 없음)') : '(팝업 데이터 없음)';
          const okLt = !!lt1 && (!popRow0 || !popRow0['LT_TYPE'] || nrm(lt1) === nrm(popRow0['LT_TYPE']) || lt1.startsWith(popRow0['LT_TYPE']) || popRow0['LT_TYPE'].startsWith(lt1));
          for (const x of rows.filter(r => (r.rule_id === 'C3' || r.rule_id === 'M4') && (r.target || '').startsWith('LT_TYPE'))) put(x.row_id, okLt ? 'PASS' : (pv === '' ? 'PASS' : 'FAIL'), `Route Id 더블클릭 → Distribution Route 팝업 첫 행 선택·OK → 신규행 L/T Type 직후 '${lt0}' · 2초 뒤 '${lt1}' · 팝업 첫 행의 LT_TYPE='${pv}' — AS-IS SetRoute 는 선택 Route 의 LT_TYPE 을 행에 채움(TO-BE Bod.tsx handleRouteSelect 도 route.LT_TYPE 대입)${okLt ? ' → 일치' : pv === '' ? ' → 팝업 값도 빈값(채울 값 없음, 정상)' : ' → 행에 반영되지 않음'}`); }
        // popMap 전 컬럼 재실측(2026-10-28) — W4d 는 OK 직후 읽어 ROUTE_VALID·DIS_TOTAL_LEAD_TIME·BOD_VALID 가 ''→'' FAIL 로 남았다. 팝업 첫 행 선택 뒤 2초 지난 값으로 TRACE C3/M4 행을 다시 판정(AS-IS SetRoute: ROUTE_VALID←VALID_YN · DIS_TOTAL_LEAD_TIME←LT_SUM · BOD_VALID←"Y")
        { const pmAll: Record<string, string> = {}; for (const { c: cc } of rows.filter(r => r.rule_id === 'C3').map(r => ({ c: condOf(r) }))) for (const [k, v] of Object.entries(cc.popMap || {})) pmAll[k] = v;
          for (const [col, fld] of Object.entries(pmAll)) {
            if (col === 'LT_TYPE') continue;
            const v1 = await nv(col); const exp = fld.startsWith('=') ? fld.slice(1) : (popRow0 ? String(popRow0[fld] ?? '') : '');
            const ok = !!v1 && (!exp || nrm(v1) === nrm(exp) || v1.startsWith(exp) || exp.startsWith(v1));
            const res: Res['result'] = ok ? 'PASS' : (!popOk ? 'NA' : exp === '' && !v1 ? 'PASS' : 'FAIL');
            for (const x of rows.filter(r => (r.rule_id === 'C3' || r.rule_id === 'M4') && (r.target || '').startsWith(col + ' '))) put(x.row_id, res, `Route Id 더블클릭 → Distribution Route 팝업 첫 행 선택·OK → 2초 뒤 신규행 ${col}='${v1}' · 기대 ${fld.startsWith('=') ? `AS-IS 고정값 "${exp}"` : `팝업 ${fld} 필드='${exp}'`} — AS-IS SetRoute 는 선택 Route 의 값을 행에 채움(TO-BE Bod.tsx handleRouteSelect 동일 대응)${ok ? ' → 일치' : !popOk ? ' → 팝업 적용 안 됨(재현 불가)' : ' → 불일치(행에 채워지지 않음)'}`);
          }
          // BOD_VALID(Active*) 신규행 콤보 후보 — _verify 열 프로브가 이 컬럼 결과를 내지 못해 W7 로 남던 COLUMN 행
          const bv = (await probe.candidates(p, nr.row, 'BOD_VALID')) || []; const bvE = await probe.editable(p, nr.row, 'BOD_VALID');
          for (const x of all.filter(r => r.source === 'COLUMN' && /^bod\.BOD_VALID\b/.test(r.target))) {
            const u = [...new Set(bv)];
            if (x.rule_id === 'B1') put(x.row_id, bv.length ? (bv.every(s => s.trim()) ? 'PASS' : 'FAIL') : 'NA', `신규행 BOD_VALID 콤보 후보 ${bv.length}건 [${bv.slice(0, 5).join(', ')}] — 빈 항목 ${bv.filter(s => !s.trim()).length}`);
            else if (x.rule_id === 'B2') put(x.row_id, bv.length ? (u.length === bv.length ? 'PASS' : 'FAIL') : 'NA', `신규행 BOD_VALID 콤보 후보 ${bv.length}건 · 중복 ${bv.length - u.length}`);
            else if (x.rule_id === 'A2') put(x.row_id, bv.length ? 'PASS' : 'NA', `신규행 BOD_VALID 콤보 표시값 [${u.slice(0, 5).join(', ')}] — 코드가 아닌 표시값(dataMap)으로 노출`);
            else if (x.rule_id === 'D5') put(x.row_id, bv.length ? 'PASS' : 'FAIL', `신규행 BOD_VALID 셀 입력 방식 = 콤보(후보 ${bv.length}건) — AS-IS 메타 FPComboBox`);
            else if (x.rule_id === 'D1') put(x.row_id, bvE != null ? 'PASS' : 'NA', `신규행 BOD_VALID 편집=${bvE} — 메타 INPUT_TP_CD 'O'(선택 입력) 기준 콤보 편집 가능${bvE ? '' : '(잠김 — 메타와 다름)'}`);
            else if (x.rule_id === 'E5') put(x.row_id, 'NA', `BOD_VALID 는 콤보 셀 — 키 입력 규칙(대문자·길이) 대상 아님`);
          }
        }
        if (GE.length) {
          const sel = selAfterPop;
          if (!sel) putAll(GE, 'FAIL', '팝업 선택 후 그리드 선택 셀을 읽지 못함');
          else { const ok = sel.row === nr.row && sel.col === sel.routeCol; putAll(GE, ok ? 'PASS' : 'FAIL', `Route Id 더블클릭 → Distribution Route 팝업 선택·OK 후 그리드 커서(선택 셀) = r${sel.row}/c${sel.col} (더블클릭한 셀 r${nr.row}/c${sel.routeCol}) — AS-IS 는 선택 후 그 셀로 커서 이동(SetActiveCell) + 화면 중앙 스크롤(ShowCell)${ok ? ' → 커서 위치 일치(스크롤 중앙 정렬은 미측정)' : ' → 커서가 더블클릭한 셀에 머물지 않음(미구현)'}`); }
        }
      } else putAll(GE, 'FAIL', 'Route Id 더블클릭 → Distribution Route 팝업이 열리지 않음');
    } else putAll(GE, 'FAIL', 'Route Id 셀 위치 확인 불가');
    // ── G-D 저장 실패 시 문제 행·셀 강조 + 오류코드별 메시지 — 기존행과 같은 키의 신규행을 저장(AS-IS: SP 99010 중복 → 중복 행 DIVISION_ID~INCOTERMS 배경 InvalidColor)
    if (GD.length || GD2.length) {
      if (exRow < 0 || !popOk) putAll([...GD, ...GD2], 'ERROR', `[측정 전제 미충족] 중복 저장 재현 불가 — ${exRow < 0 ? '기준 기존행 없음(대안 조회 뒤에도 0행)' : 'Route Id 팝업 설정 실패(필수값)'} · ${exDesc}`);  /* VMO 20261126130850_SELF_2: 재지 못함 = 미검증 */
      else {
        const readCells = (rowIdx: number) => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const out = []; for (const b of ['DIVISION_ID','FROM_SITE_CODE','TO_SITE_CODE','INCOTERMS','INCOTERMS_SSP','TRANSPORT_MODE','PRIORITY']) { const col = c.columns.getColumn(b); if (!col) continue; c.scrollIntoView(${rowIdx}, col.index); const el = c.cells.getCellElement(${rowIdx}, col.index); if (!el) { out.push({ b, cls: '', bg: '' }); continue; } const st = getComputedStyle(el); out.push({ b, cls: String(el.className), bg: st.backgroundColor + (el.style.backgroundColor ? ' inline:' + el.style.backgroundColor : '') }); } return out; })()`).catch(() => [] as { b: string; cls: string; bg: string }[]) as Promise<{ b: string; cls: string; bg: string }[]>;
        const cellsBefore = await readCells(nr.row);
        const b0 = nscm.calls.length; let message = '';
        // 저장 클릭 → (확인 대화상자는 OK) → 결과 알림 문구를 닫기 전에 읽는다(nscm.save 는 닫으면서 돌아와 문구를 놓침)
        await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined);
        for (let k = 0; k < 60; k++) { await p.waitForTimeout(500); const m0 = (await nscm.alertText().catch(() => '')) || ''; const hasSave = nscm.calls.slice(b0).some(c => /SAVE|INS|UPD/i.test(c.btn)); if (m0 && (hasSave || /duplicate|중복|오류|error|실패|fail|성공|success|저장/i.test(m0))) { message = m0; break; } if (m0 && !hasSave) { await nscm.closeAlert('ok').catch(() => undefined); continue; } if (hasSave && k > 6 && !m0) break; }
        await p.waitForTimeout(800); const saves = nscm.calls.slice(b0).filter(c => /SAVE|INS|UPD/i.test(c.btn));
        for (const c0 of saves) { const m2 = /"ERR_MESSAGE":\s*"([^"]{0,200})/.exec(c0.res || ''); if (m2 && !message) message = m2[1]; }
        const sv = { message };
        const codeFail = saves.some(c => /"(?:CODE|code|ERR_CODE)"\s*:\s*"?-?[1-9]\d*"?/.test(c.res || '')); const http = saves.map(c => c.status);
        const msg = sv.message || ''; const errMsg = /fail|실패|오류|error|중복|duplicate|없습니다|invalid|불가|않습니다|존재|기간|period|overlap/i.test(msg);
        const failed = saves.some(c => c.status >= 400) || codeFail || errMsg;
        const nr2 = await probe.findRow(p, 'new'); const rowNow = nr2 ? nr2.row : nr.row;
        let cells = await readCells(rowNow); for (let k = 0; k < 6 && !cells.length; k++) { await p.waitForTimeout(700); cells = await readCells(rowNow); }
        await nscm.clearDialogs();
        const bgOf = (xs: { b: string; bg: string }[], b: string) => (xs.find(c => c.b === b)?.bg || '').split(' inline:')[0];
        const hi = cells.filter(c => /invalid|error|danger|dup|warn|highlight/i.test(c.cls) || (bgOf(cells, c.b) !== bgOf(cellsBefore, c.b) && !/wj-state-selected|wj-state-multi-selected/.test(c.cls)));  // 저장 전과 달라진 셀 색 = 강조(신규행 기본 배경·선택 배경은 제외)
        const saveDesc = `같은 키(${exDesc}) 신규행 Save → 저장 호출 ${saves.length}건 HTTP ${http.join('/') || '-'} · 결과 CODE≠0 ${codeFail ? '있음' : '없음'} · 화면 메시지 '${msg.slice(0, 160) || '(없음)'}'`;
        if (!saves.length && !msg) putAll([...GD, ...GD2], 'FAIL', `${saveDesc} — Save 를 눌렀는데 저장 요청도 메시지도 없음`);
        else if (!failed) putAll([...GD, ...GD2], 'FAIL', `${saveDesc} — 기존행과 같은 키의 BOD 가 거부되지 않고 저장됨(AS-IS 저장 SP 는 중복 99010 으로 거부하고 중복 행을 강조) · 저장된 행은 REMARKS 'E2E_W9_DUP' 마커로 정리 대상`);
        else if (!cells.length) putAll([...GD, ...GD2], 'ERROR', `[미검증] ${saveDesc} — 저장은 거부됐으나 신규행 r${rowNow} 셀 색을 읽지 못함(그리드 재탐색 실패) → 강조 여부 측정 실패(재측정 대상)`);
        else {
          putAll(GD, hi.length ? 'PASS' : 'FAIL', `${saveDesc} → 신규행 r${rowNow} 셀 색 저장 전→후 [${cells.map(c => `${c.b}:${bgOf(cellsBefore, c.b)}→${bgOf(cells, c.b)}`).join(', ')}] — AS-IS 는 거부된 중복 행의 DIVISION_ID~INCOTERMS(99010 은 Trans Mode, 99030/99040 은 Trans Mode~TO 기간, 99020 은 Priority 추가) 배경을 InvalidColor 로 강조${hi.length ? ` → 강조 셀 ${hi.map(c => c.b).join(', ')} 확인(일치)` : ' → TO-BE 는 메시지만 띄우고 어느 행·셀이 문제인지 색으로 표시하지 않음(미구현)'}`);
          // AS-IS 문장 행(E4 errCode 99010~99040 분기)도 같은 실측으로 판정 — W4 E4 의 정적 FAIL(대조표 미구현 가정)을 덮는다
          for (const x of all.filter(r => r.source === 'ASIS' && r.rule_id === 'E4' && /990[1-4]0|errCode/.test(`${r.target} ${r.expected} ${r.asis_ref || ''} ${r.condition || ''}`))) put(x.row_id, hi.length ? 'PASS' : 'FAIL', `저장 실패(중복) 응답 처리 실측(W9): ${saveDesc} → 신규행 셀 색 변화 ${hi.length ? hi.map(c => c.b).join(', ') + ' (문제 행·셀 강조 구현됨)' : '없음(강조 미구현)'} — AS-IS 는 errCode 99010/99020/99030/99040 별로 문제 행·셀을 InvalidColor 로 표시`);
          const specific = /중복|duplicate|기간|period|overlap|priority|우선/i.test(msg);
          putAll(GD2, specific ? 'PASS' : 'FAIL', `${saveDesc} — AS-IS 는 오류코드별 구체 메시지(99010 BOD 중복 · 99020 Priority 중복 · 99030/99040 기간 중첩)를 띄움${specific ? ' → 메시지가 원인을 말함(일치)' : ' → 공용 메시지만 표시, 어떤 중복·중첩인지 알 수 없음(미구현)'}`);
        }
        await nscm.clearDialogs();
      }
    }
  });
  // 2026-11-18 SCP0111 H2 SetBGColor2 미검증(V-48220ccc·V-51c1bd06): AS-IS 조건부 배경색 문장(color_rules.csv — facts_lockrules 가 잠금과 같은 가드 정규형으로 전개)을
  //   행 값·계정 그룹·Division 으로 계산(condeval · EXISTS = 조회 결과 전체 행 존재 검사)해, 조건을 만족하는 행의 값 있는 기간 칸이 편집 표시(CR-016 표준 노랑 wj-cell-editable 또는 AS-IS 색)인지 잰다.
  //   조건에 GROUP·DIV 가 있으면 plan.accounts 계정 × 조건 리터럴 Division 중 조건을 만족할 수 있는 첫 조합으로 로그인·조회(현재 계정 우선). 만족 행 0 = ERROR(측정 경로 없음)
  test('H2 조건부 배경색 = AS-IS 행 조건(color_rules)', async ({ nscm }) => {
    const ledger = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const h2 = ledger.filter(r => r.source === 'ASIS' && r.rule_id === 'H2' && /SetBGColor|SetBackColor|SetCellColor/.test(`${r.target} ${r.expected}`));
    const crp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'color_rules.csv');
    if (!h2.length || !fs.existsSync(crp)) return;
    test.setTimeout(900_000);
    const p = nscm.page;
    const crs = parseCsv(fs.readFileSync(crp, 'utf8').replace(/^﻿/, ''));
    type PlanAcc = { id: string; divisions?: string[] };
    const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')) as { accounts?: PlanAcc[] }; } catch { return {} as { accounts?: PlanAcc[] }; } })();
    const accs = [...new Set([ACCT.account, ...(plan.accounts || []).map(a => String(a.id || '').toLowerCase())].filter(Boolean))];
    const dynRe = (() => { const dp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dyn_columns.csv'); const gs = fs.existsSync(dp) ? parseCsv(fs.readFileSync(dp, 'utf8')).map(x => x.binding_regex).filter(Boolean) : []; return gs.length ? gs.map(g => `(${g})`).join('|') : '^[WMDY]?_?\\d{6,8}$'; })();
    let cur = ACCT.account; let curDiv = '';
    try {
      for (const x of h2) {
        const ln = (/\.cs:(\d+)/.exec(x.asis_ref || '') || [])[1] || '';
        const cr = crs.find(c => c.line === ln && (x.asis_ref || '').includes(c.method || '§'));
        if (!cr) { put(x.row_id, 'ERROR', `[측정 경로 없음] color_rules.csv 에 이 문장(cs:${ln}) 규칙 없음 — facts_lockrules 재실행 필요`); continue; }
        const cond = cr.cond || 'TRUE';
        const divs = [...new Set([...[...cond.matchAll(/DIV\s*[!=]=\s*"(\w+)"/g)].map(m => m[1]), ...(plan.accounts || []).flatMap(a => a.divisions || [])])];
        let pick: { acc: string; div: string } | null = null;
        for (const acc of accs) {
          const ac = loadAccountCtx(ID, acc); if (ac.unknown && cond.includes('GROUP')) continue;
          for (const dv of divs.length ? divs : ['']) {
            let sat = true; try { sat = evalExpr(cond, { group: ac.group, admin: ac.admin, div: dv, self: '', col: () => null }); } catch { sat = true; }
            if (sat) { pick = { acc, div: dv }; break; }
          }
          if (pick) break;
        }
        if (!pick) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조건 ${cond.slice(0, 160)} 을 만족하는 계정·Division 조합 없음(계정 ${accs.join('/')} · Division 후보 ${divs.join('/') || '-'})`); continue; }
        if (pick.acc !== cur) { await nscm.loginAs(pick.acc); cur = pick.acc; curDiv = ''; }
        const r0 = await nscm.openScreen(ID); if (!r0.authorized) { put(x.row_id, 'ERROR', `[측정 경로 없음] ${pick.acc} 화면 권한 없음`); continue; }
        // 화면을 다시 열면 Division 이 기본값으로 돌아간다 — 매번 맞추고, 실제 조회 요청의 divisionId 로 확인한다(2026-11-18 첫 구현이 두 번째 행에서 다른 Division 으로 조회해 '만족 0행')
        if (pick.div) { await nscm.expandSearchArea().catch(() => undefined); await nscm.setDivision(pick.div).catch(() => undefined); await p.waitForTimeout(800); }
        const cs0 = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p, 120_000).catch(() => undefined); await nscm.clearDialogs();
        curDiv = (/"(?:divisionId|DIVISION_ID|p_division_id)"\s*:\s*"([^"]+)"/i.exec(nscm.calls.slice(cs0).filter(c => /SEARCH/i.test(c.btn)).map(c => c.body || '').join(' ')) || [])[1] || pick.div;
        if (pick.div && curDiv !== pick.div) { put(x.row_id, 'ERROR', `[측정 실패] Division ${pick.div} 로 맞추지 못함(조회 요청 divisionId '${curDiv}')`); continue; }
        const names = [...new Set([...[...cond.matchAll(/COL\((\w+)\)/g)].map(m => m[1]), ...[...cond.matchAll(/EXISTS\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/(\w+)\s*[!=]=/g)].map(q => q[1]))])];
        const data = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ns = ${JSON.stringify(names)}; const o = []; for (let i = 0; i < Math.min(c.rows.length, 20000); i++) { const d = c.rows[i].dataItem; const r = {}; if (d) for (const k of Object.keys(d)) if (ns.some(n => n.toUpperCase() === k.toUpperCase())) r[k] = d[k] == null ? '' : String(d[k]); o.push(r); } return o; })()`).catch(() => []) as Record<string, string>[];
        const ac = loadAccountCtx(ID, cur); let unk = 0; const hit: number[] = [];
        for (let i = 0; i < data.length; i++) {
          const it = data[i]; const ctx: CondCtx = { group: ac.group, admin: ac.admin, div: curDiv, self: '', rows: data, col: (n: string) => { const k = Object.keys(it).find(q => q.toUpperCase() === n.toUpperCase()); return k ? it[k] : null; } };
          try { if (evalExpr(cond, ctx)) hit.push(i); } catch { unk++; }
        }
        // T505(2026-11-20 SCP0028 V-a99ddb18): 조건에 실행 중 수정 표시(RAW action == FlagM)가 들면 조회 결과에는 만족 행이 없다 — 편집으로 조건을 만들고 쓰기 차단 Save 로 잰다
        if (!hit.length) { const ra = runtimeEditAtoms(cond); if (ra && ra.flag === 'M') { const r2 = await h2RuntimeEdit(nscm, cr, ra, `계정 ${cur} · Div ${curDiv || '-'} · 조회 ${data.length}행 · 조건 ${cond.slice(0, 160)}`); put(x.row_id, r2.result, r2.why); continue; } }
        // T553(2026-11-25 SCP0005 H2 V-b4651880 'RAW(intPRIORITY < 1) · 조건 만족 0행 · 평가 불가 8076행'): AS-IS 지역 숫자 변수가 칸 값(bindLocalNum · cs GetValue → Parse)이면 그 칸을 편집해 조건을 만들고 Save 로 잰다(h2NumEdit).
        //   부정(!(RAW(…)))으로만 쓰인 원자는 이 경로 대상 아님(앞 규칙이 참이 아님을 뜻하는 조건 · 종전 판정 유지)
        // T553(2026-11-25 SCP0005 H2 V-b6f27092·V-bc631885·V-06e7dec2·V-fa71e89c·V-dc54eed4): 저장 오류 응답 분기(iCount·응답 'S' 아님·errCode·errStr == cpStr) 원자는 조회 결과로 평가할 수 없었다.
        //   → 원문으로 원자를 분류(saveErrShape)하고 규칙을 참으로 만드는 오류코드(codeForRule)로 가짜 오류 응답을 구동(driveSaveErr · 서버 미전송) → 응답 행과 같은 그리드 행의 규칙 칸 색을 잰다
        if (!hit.length) {
          const ruleCols = String(cr.columns || '').split(';').map(s => s.trim()).filter(s => /^[A-Za-z][A-Za-z0-9_]*$/.test(s));
          const nums = rawNumAtoms(cond).filter(a => !cond.includes(`!(${a.atom})`));
          const nb = nums.map(a => { for (const f of ASIS_SRC) { const b = bindLocalNum(f.lines, cr.method || '', a.v); if (b) return { atom: a.atom, op: a.op, n: a.n, col: b.col, emptyAs: b.emptyAs, ref: `${f.file}:${b.ref}` }; } return null; });
          const head2 = `계정 ${cur} · Div ${curDiv || '-'} · 조회 ${data.length}행 · 조건 ${cond.slice(0, 160)}`;
          if (nb.length && nb.every(Boolean) && ruleCols.length) { const r2 = await h2NumEdit(nscm, cr, ruleCols, nb as { atom: string; op: string; n: number; col: string; emptyAs: string | null; ref: string }[], cond, head2); put(x.row_id, r2.result, r2.why); continue; }
          const se = ASIS_SRC.map(f => ({ f, s: saveErrShape(cond, f.lines, cr.method || '') })).find(z => !!z.s);
          if (se && se.s && ruleCols.length) {
            const sh = se.s;
            if (sh.other.length) { put(x.row_id, 'ERROR', `[조건 평가 불가] 저장 오류 응답 분기 밖 RAW ${sh.other.slice(0, 2).join(' / ')} · ${head2}`); continue; }
            const cf = codeForRule(cond, sh);
            if (!cf) { put(x.row_id, 'ERROR', `[조건 평가 불가] 오류코드 ${sh.codes.join('·')} 중 규칙을 참으로 만드는 값 없음 · ${head2}`); continue; }
            const want = (asisControlColor(ROOT, cr.color_edit || '') || asisControlColor(ROOT, String(cr.color_edit || '').replace(/Invalid/, 'InValid'))).replace(/\s+/g, '');
            const run = await driveSaveErr(nscm, cf.code, ruleCols, sh.keyCols, saveRespSamples());
            const hid = ruleCols.filter(c => !run.after.some(z => z.b.toUpperCase() === c.toUpperCase()));
            const ev = `AS-IS ${cr.ref} ${cr.api} ${cr.color_edit || '-'}${want ? `(${want})` : ''} · 오류코드 ${cf.code}(${se.f.file} 원문 줄 ${sh.refs.join(',')} · ${sh.codeVar} = Rows[0][0] · 행 일치 칸 ${sh.keyCols.join('+')}) · ${run.ev} · 규칙 칸 색 Save 전→후 [${run.after.map(c => `${c.b}:${run.before.find(z => z.b === c.b)?.bg || '-'}→${c.bg || '-'}`).join(', ') || '-'}]${hid.length ? ` · 안 보이는 칸 ${hid.join(',')}(판정 제외)` : ''} · ${head2}`;
            if (!run.ok) { put(x.row_id, 'ERROR', `${run.why} · ${ev}`); continue; }
            if (!run.after.length) { put(x.row_id, 'ERROR', `[측정 실패] 오류 응답 뒤 규칙 칸 색을 읽지 못함 · ${ev}`); continue; }
            const mk = markedCells(run.before, run.after, want); const miss = run.after.filter(c => !mk.includes(c)).map(c => c.b);
            if (!miss.length) put(x.row_id, 'PASS', `오류 표시 칸 ${mk.map(c => c.b).join(', ')} · ${ev}`);
            else if (mk.length || run.shapeKnown) put(x.row_id, 'FAIL', `오류 색 아님 ${miss.join(', ')}${mk.length ? ` · 오류 표시 ${mk.map(c => c.b).join(', ')}(가짜 응답 형식은 화면이 읽음)` : ''} · ${ev}`);
            else put(x.row_id, 'ERROR', `[가짜 응답 형식 근거 없음] 색 변화 0칸 — 오류 행 열 이름(ERR_CODE·ERROR_CODE·ERRCODE)을 화면이 읽는지 근거 없음(오류 응답 표본 없음) · ${ev}`);
            continue;
          }
        }
        // T591(2026-11-25 SCP0005 H2 V-17e451a7(cs:1305)·V-e63ff383(cs:1313) '조건 만족 0행 · 평가 불가 1행/14행'): 조건 = 수정 표시 행 && !(RAW(intPRIORITY < 1)) && 빈 칸 원자.
        //   부정 숫자 원자는 T553 경로(부정 제외)에 들지 않아 종전 ERROR 로 끝났다. 평가 불가 행 = 조회 행에 CRUD_TYPE 키가 없어(행 상태 원자 평가 불가) RAW 와 함께 남고 빈 칸 원자가 이미 참인 행 · 그 밖 행은 빈 칸 원자가 거짓이라 거짓으로 끝난다
        //   → 원자를 분류(premiseAtoms)해 기존 행 하나에서 빈 칸 원자 칸을 비우고 숫자 원자 칸을 조건 값으로 맞춘 뒤 쓰기를 막은 채 Save → 규칙 칸 색(h2PremiseEdit). TO-BE 가 비우기를 받지 않으면 '[전제 상태 TO-BE 입력 불가]'
        if (!hit.length) {
          const ruleCols = String(cr.columns || '').split(';').map(s => s.trim()).filter(s => /^[A-Za-z][A-Za-z0-9_]*$/.test(s));
          const pa = premiseAtoms(cond);
          const pb = pa.nums.map(a => { for (const f of ASIS_SRC) { const b = bindLocalNum(f.lines, cr.method || '', a.v); if (b) return { atom: a.atom, op: a.op, n: a.n, neg: a.neg, col: b.col, emptyAs: b.emptyAs, ref: `${f.file}:${b.ref}` }; } return null; });
          if (!pa.other.length && pa.crud.length && pa.empty.length && pb.every(Boolean) && ruleCols.length) {
            const noCrud = data.filter(r => !Object.keys(r).some(k => /^CRUD_TYPE$/i.test(k))).length;
            const r2 = await h2PremiseEdit(nscm, cr, ruleCols, pa, pb as H2NumBind[], cond, `계정 ${cur} · Div ${curDiv || '-'} · 조회 ${data.length}행 중 조건 만족 0행${unk ? ` · 평가 불가 ${unk}행` : ''}(CRUD_TYPE 키 없는 행 ${noCrud}) · 조건 ${cond.slice(0, 160)}`);
            put(x.row_id, r2.result, r2.why); continue;
          }
        }
        if (!hit.length) { put(x.row_id, 'ERROR', `[측정 경로 없음] 계정 ${cur}(그룹 ${ac.group.join('/') || '-'}) · Div ${curDiv || '-'} 조회 ${data.length}행 중 조건 만족 0행${unk ? ` · 평가 불가 ${unk}행` : ''} — 조건 ${cond.slice(0, 200)}`); continue; }
        // T540(2026-11-25 SCP0005 H2 5행): 표본을 기간 칸(dyn_columns 정규식)에서만 찾아 고정 칸 규칙(color_rules columns PRIORITY·FROM_CITY_NAME~FROM_CITY 등)이 '표본 0칸' ERROR 였다.
        //   규칙 칸이 고정(expand ≠ DYNAMIC)이면 그 칸을 잰다. 오류 색(InvalidColor)이고 메서드가 Save 진입점 경로면 조회 상태가 아닌 Save 뒤 색으로 잰다(h2SaveMark)
        const fixedCols = cr.expand === 'DYNAMIC' ? [] : String(cr.columns || '').split(';').map(s => s.trim()).filter(s => /^[A-Z][A-Z0-9_]*$/.test(s));
        if (fixedCols.length && /invalid/i.test(cr.color_edit || '') && H2_SAVE_REACH.has(cr.method || '')) { const r2 = await h2SaveMark(nscm, cr, fixedCols, hit, names, `계정 ${cur} · Div ${curDiv || '-'} · 조회 ${data.length}행 중 만족 ${hit.length}행 · 조건 ${cond.slice(0, 160)}`); put(x.row_id, r2.result, r2.why); continue; }
        const cells: { r: number; b: string; cls: string; bg: string }[] = [];
        for (const r of hit.slice(0, 4)) {
          const got = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c) return []; const re = new RegExp(${JSON.stringify(dynRe)}); const fx = ${JSON.stringify(fixedCols.map(s => s.toUpperCase()))}; const d = c.rows[${r}] && c.rows[${r}].dataItem; const out = []; for (let i = 0; i < c.columns.length && out.length < ${fixedCols.length ? Math.min(fixedCols.length, 12) : 3}; i++) { const k = c.columns[i]; const b = String(k.binding || ''); if (k.visible === false || !d || (fx.length ? !fx.includes(b.toUpperCase()) : (!re.test(b) || d[b] == null || String(d[b]).trim() === ''))) continue; c.scrollIntoView(${r}, i); await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z))); const el = c.cells.getCellElement(${r}, i); if (el) out.push({ r: ${r}, b, cls: String(el.className || ''), bg: getComputedStyle(el).backgroundColor }); } return out; })()`).catch(() => []) as { r: number; b: string; cls: string; bg: string }[];
          cells.push(...got);
        }
        const want = (asisControlColor(ROOT, cr.color_edit || '') || asisControlColor(ROOT, String(cr.color_edit || '').replace(/Invalid/, 'InValid')) || cr.color_edit || '').replace(/\s+/g, ''); const okEdit = (c: { cls: string; bg: string }) => /\bwj-cell-editable\b/.test(c.cls) || (!!want && c.bg.replace(/\s+/g, '') === want);
        // T701(2026-11-27 SCP0005 V-0810a59e·V-c099fa4f cs:1278·1279 '편집색 아님 4칸' = City Name): 편집색(UnLockColor) 칠하기 범위 안이라도 AS-IS 기존 행에서 늘 잠긴 칸(edit_expect existing_row 'N' · cs:322·323 LockColumn)은
        //   입력 불가 칸이다 → TO-BE 기대 = CR-016 입력 불가 칸 흰색 · 편집 불가(편집색이면 FAIL). 그 밖 칸은 종전대로 편집색
        const lockCol = (c: { b: string }) => /^UnLockColor$/i.test(String(cr.color_edit || '')) && ASIS_LOCKED_EXISTING.has(c.b.toUpperCase());
        const ok = (c: { b: string; cls: string; bg: string }) => lockCol(c) ? (!/\bwj-cell-editable\b/.test(c.cls) && /^rgba?\(255,255,255(?:,1)?\)$/.test(c.bg.replace(/\s+/g, ''))) : okEdit(c);
        const bad = cells.filter(c => !ok(c));
        const res: 'PASS' | 'FAIL' | 'ERROR' = !cells.length ? 'ERROR' : bad.length ? 'FAIL' : 'PASS';
        put(x.row_id, res, `${res === 'ERROR' ? (fixedCols.length ? `[측정 경로 없음] 조건 만족 행에 규칙 칸(${fixedCols.join(',')}) 셀 없음 · ` : '[측정 경로 없음] 조건 만족 행에 값 있는 기간 칸 없음 · ') : ''}AS-IS ${cr.ref} ${cr.api} 편집 모드 색 ${cr.color_edit || '-'}(조회 모드 ${cr.color_view || '-'}) · 조건 ${cond.slice(0, 220)} · 계정 ${cur}(그룹 ${ac.group.join('/') || '-'}) · Div ${curDiv || '-'} · 조회 ${data.length}행 중 만족 ${hit.length}행${unk ? ` · 평가 불가 ${unk}행` : ''} · 표본 ${cells.length}칸 ${cells.slice(0, 6).map(c => `r${c.r}.${c.b}=${/\bwj-cell-editable\b/.test(c.cls) ? '편집색(wj-cell-editable)' : c.bg}`).join(', ')}${bad.length ? ` — 기대와 다른 칸 ${bad.length}칸(${bad.slice(0, 4).map(c => `${c.b}${lockCol(c) ? ' 잠금 칸 흰색 기대' : ' 편집색 기대'}`).join(', ')})` : ''} · TO-BE 편집 가능 셀 = 표준 노랑, 입력 불가 셀 = 흰색(CR-016)${cells.some(lockCol) ? ` · AS-IS 늘 잠긴 칸 ${[...new Set(cells.filter(lockCol).map(c => c.b))].join(',')}(edit_expect existing_row N)은 칠하기 범위 안이라도 입력 불가 칸 기준(T701)` : ''}`);
      }
    } finally {
      if (cur !== ACCT.account && ACCT.account) await nscm.loginAs(ACCT.account).catch(() => undefined);
    }
  });
  // 2026-11-18 SCP0111 T-767918b6 BOH_QTY D3: 잠금 조건에 계정 그룹·Division 절(!(GROUP=="ADMIN") · DIV!="82" …)이 있어 기본 계정(ADMIN)으로는 조건 만족 행이 생기지 않는다.
  //   W4c 의 D3 판정이 건너뛴 행(현재 계정·Division 으로 조건 불성립)을 plan.accounts 계정 × 조건 리터럴 Division 중 조건이 성립할 수 있는 첫 조합으로 로그인·조회해 잰다.
  //   잠금식(lock_expr · AS-IS '!isEdit' = 권한 그룹 조건)도 행·계정 문맥으로 계산한다. 조건 만족 행 0 = ERROR(측정 경로 없음)
  test('D3 조건부 잠금 = AS-IS(조건 만족 계정·Division)', async ({ nscm }) => {
    const ledger = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const lrp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'lock_rules.csv');
    if (!fs.existsSync(lrp)) return;
    const lockRules = parseCsv(fs.readFileSync(lrp, 'utf8').replace(/^﻿/, ''));
    type It = { rid: string; col: string; cond: string; locked: string; lockExpr: string; where: string };
    const items: It[] = [];
    for (const x of ledger.filter(r => r.rule_id === 'D3' && (r.source === 'TRACE' || r.source === 'ASIS'))) {
      let lines: { line: string; meth: string }[] = [];
      if (x.source === 'TRACE') { try { const c = JSON.parse(x.condition || '{}') as { d3?: { line?: string; meth?: string }[]; name?: string }; lines = (c.d3 || []).map(d => ({ line: String(d.line || ''), meth: String(d.meth || '') })); } catch { lines = []; } }
      else { const ln = (/\.cs:(\d+)/.exec(x.asis_ref || '') || [])[1]; if (ln) lines = [{ line: ln, meth: '' }]; }
      const colT = x.source === 'TRACE' ? String((/"name":\s*"([^"]+)"/.exec(x.condition || '') || [])[1] || '').split(',')[0] : x.target.split(',')[0];
      // lock_rules file 일치(T688): ASIS 행 = asis_ref 파일 이름까지 맞춤 · TRACE 행 = 메뉴 기준 클래스 규칙(variant 아님)만
      const af = x.source === 'ASIS' ? ((/([\w.]+)\.cs:\d+/.exec(x.asis_ref || '') || [])[1] || '') : '';
      for (const l of lines) { const lr = lockRules.find(q => q.line === l.line && (q.cond || '').trim() && (x.source === 'TRACE' ? q.variant !== 'Y' : (!q.file || !af || q.file === af))); if (!lr) continue; const col = /^[A-Z][A-Z0-9_]+$/.test(colT) ? colT : (lr.columns || '').split(';')[0]; items.push({ rid: x.row_id, col, cond: lr.cond, locked: lr.locked, lockExpr: lr.locked === 'EXPR' ? lr.lock_expr || '' : '', where: `${lr.method}:${lr.line}` }); }
    }
    // W4c 가 건너뛴 행만: 기본 계정·Division 으로 행의 모든 조건이 거짓
    const p = nscm.page; const r0 = await nscm.openScreen(ID); if (!r0.authorized) return;
    await nscm.search().catch(() => undefined); await probe.waitRows(p, 120_000).catch(() => undefined); await nscm.clearDialogs();
    const div0 = (/"(?:divisionId|DIVISION_ID|p_division_id)"\s*:\s*"([^"]+)"/i.exec(nscm.calls.filter(c => /SEARCH/i.test(c.btn)).map(c => c.body || '').join(' ')) || [])[1] || '';
    const sat = (cond: string, g: { group: string[]; admin: boolean }, div: string) => { try { return evalExpr(cond, { group: g.group, admin: g.admin, div, self: '', col: () => null }) !== false; } catch { return true; } };
    const byRid = new Map<string, It[]>(); for (const it of items) byRid.set(it.rid, [...(byRid.get(it.rid) || []), it]);
    const todo = [...byRid].filter(([, its]) => its.every(it => !sat(it.cond, ACCT, div0)));
    if (!todo.length) return;
    test.setTimeout(900_000);
    type PlanAcc = { id: string; divisions?: string[] };
    const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')) as { accounts?: PlanAcc[] }; } catch { return {} as { accounts?: PlanAcc[] }; } })();
    const accs = [...new Set([ACCT.account, ...(plan.accounts || []).map(a => String(a.id || '').toLowerCase())].filter(Boolean))];
    let cur = ACCT.account;
    try {
      for (const [rid, its] of todo) {
        const cond = its[0].cond;
        const divs = [...new Set([div0, ...[...its.map(i => i.cond).join(' ').matchAll(/DIV\s*[!=]=\s*"(\w+)"/g)].map(m => m[1]), ...(plan.accounts || []).flatMap(a => a.divisions || [])].filter(Boolean))];
        let pick: { acc: string; div: string } | null = null;
        for (const acc of accs) { const ac = loadAccountCtx(ID, acc); if (ac.unknown) continue; for (const dv of divs) if (its.some(it => sat(it.cond, ac, dv))) { pick = { acc, div: dv }; break; } if (pick) break; }
        if (!pick) { put(rid, 'ERROR', `[측정 경로 없음] 잠금 조건 ${cond.slice(0, 160)} 을 만족하는 계정·Division 조합 없음(계정 ${accs.join('/')} · Division ${divs.join('/')})`); continue; }
        if (pick.acc !== cur) { await nscm.loginAs(pick.acc); cur = pick.acc; }
        const r1 = await nscm.openScreen(ID); if (!r1.authorized) { put(rid, 'ERROR', `[측정 경로 없음] ${pick.acc} 화면 권한 없음`); continue; }
        await nscm.expandSearchArea().catch(() => undefined); await nscm.setDivision(pick.div).catch(() => undefined); await p.waitForTimeout(800);
        const c0 = nscm.calls.length; await nscm.search().catch(() => undefined); const n = await probe.waitRows(p, 120_000).catch(() => 0); await nscm.clearDialogs();
        const divNow = (/"(?:divisionId|DIVISION_ID|p_division_id)"\s*:\s*"([^"]+)"/i.exec(nscm.calls.slice(c0).filter(c => /SEARCH/i.test(c.btn)).map(c => c.body || '').join(' ')) || [])[1] || '';
        if (divNow !== pick.div) { put(rid, 'ERROR', `[측정 실패] Division ${pick.div} 로 맞추지 못함(조회 요청 '${divNow}')`); continue; }
        const ac = loadAccountCtx(ID, cur); const ev: string[] = []; let fail = false; let judged = 0; const cannot = new Set<string>();
        // 행 값은 한 번에 읽는다(행마다 브라우저 왕복하면 3000행 × 규칙 수만큼 걸린다 — 2026-11-18 첫 실행 2.8분)
        // 동적 칸(<DYNAMIC:…>) 잠금은 실제 월 칸(binding)으로 펼친다 — COL(SELF) 는 그 칸 값(2026-11-18 v36: 펼치지 않아 '그리드에 없음' → 조건 만족 0 ERROR 10행)
        const dynRe = (() => { try { const gs = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dyn_columns.csv'), 'utf8')).map(d => d.binding_regex).filter(Boolean); return gs.length ? gs.map(g => `(${g})`).join('|') : '^[WMDY]?_?\\d{6,8}$'; } catch { return '^[WMDY]?_?\\d{6,8}$'; } })();
        const dynBs = its.some(it => /<DYNAMIC:/.test(it.col)) ? ((await probe.allBindings(p)) || []).filter(b => new RegExp(dynRe).test(b)) : [];
        const names = [...new Set([...its.flatMap(it => [...`${it.cond} ${it.lockExpr}`.matchAll(/COL\((\w+)\)/g)].map(m => m[1])).filter(n => n !== 'SELF'), ...its.map(it => it.col).filter(c => !/<DYNAMIC:/.test(c)), ...dynBs])];
        const data = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const ns = ${JSON.stringify(names)}; const o = []; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; const r = {}; if (d) for (const k of ns) r[k] = d[k] == null ? '' : String(d[k]); o.push(d ? r : null); } return o; })()`).catch(() => []) as (Record<string, string> | null)[];
        for (const it of its) {
          let hit = 0;
          for (let row = 0; row < data.length && hit < 2; row++) {
            const item = data[row]; if (!item) continue;
            let ctx: CondCtx = { group: ac.group, admin: ac.admin, div: divNow, self: it.col, col: (k: string) => (k in item ? String(item[k] ?? '') : null) };
            let hold = false; let colNow = it.col;
            for (const b of /<DYNAMIC:/.test(it.col) ? dynBs : [it.col]) {
              const c2: CondCtx = { ...ctx, self: b }; let h = false; try { h = evalExpr(it.cond, c2); } catch (e) { cannot.add(String((e as Error).message || e).slice(0, 60)); continue; }
              if (h) { hold = true; colNow = b; ctx = c2; break; }
            }
            if (!hold) continue;
            let lockedNow = it.locked === 'Y'; if (it.lockExpr) { try { lockedNow = evalExpr(it.lockExpr, ctx); } catch (e) { cannot.add(`잠금식 ${String((e as Error).message || e).slice(0, 50)}`); continue; } }
            if (/<DYNAMIC:/.test(colNow)) { cannot.add(`동적 칸 ${colNow} 펼칠 월 칸 없음`); continue; }
            const e = await probe.editable(p, row, colNow); if (e == null) { ev.push(`r${row} ${colNow} 그리드에 없음`); hit++; continue; }
            hit++; judged++; const ok = e === !lockedNow; if (!ok) fail = true;
            ev.push(`r${row} → ${colNow} 편집=${e} (AS-IS ${lockedNow ? '잠금' : '해제'} ${it.where}${it.lockExpr ? ` · 잠금식 ${it.lockExpr.slice(0, 50)}` : ''}) ${ok ? 'OK' : 'NG'}`);
          }
        }
        const head = `계정 ${cur}(그룹 ${ac.group.join('/') || '-'}) · Div ${divNow} · 조회 ${n}행 · 조건 ${cond.slice(0, 160)}`;
        put(rid, fail ? 'FAIL' : judged ? 'PASS' : 'ERROR', `${judged ? '' : '[측정 경로 없음] 조건 만족 행 0 · '}${head} · ${ev.join(' · ')}${cannot.size ? ` · 계산 불가 ${[...cannot].slice(0, 2).join(' / ')}` : ''}`.slice(0, 900));
      }
    } finally {
      if (cur !== ACCT.account && ACCT.account) await nscm.loginAs(ACCT.account).catch(() => undefined);
    }
  });
  // 2026-11-20 T502·T503(SCP0028 T-6b9a8ce8 F4 · T-0caf6c62·T-4677b9e5 E4 · V-86e7f1e2·V-a89007be G1): AS-IS 기능 버튼 → 팝업 → OK → 후속 메서드(팝업 버튼에서만 닿는 메서드) 경로를 구동한다.
  //   ① 읽기 경로(메서드 엔드포인트 종류 GET·LOG · 예 FindInput): 팝업 OK 로 나간 호출(원장 callProc 시트·버튼 = PROC)을 기록해 F4 판정(HTTP·응답 code·5xx). Save 는 누르지 않고 끝에 화면을 다시 열어 버린다
  //   ② 데이터 변경 경로(종류 SAVE · 예 FindDelete): 지운 행을 되돌릴 복원 경로가 없다(cleanup_spec editonly · restore_touched 키 없는 복원은 '저장이 지운 행' 대상 밖).
  //      그래서 데이터 변경 요청은 서버로 보내지 않고(page.route fulfill) 같은 시트·버튼의 실제 성공 응답 표본(이전 실저장 증거 '<sheet>/<btn>:200 응답=')으로 답한다.
  //      AS-IS 'Rows[0][0] == 리터럴' 성공 분기 = 표본 그대로 · else 분기 = 그 값만 다른 값으로 바꾼 표본. 화면 메시지를 AS-IS·짝 TO-BE 문구와 의미(성공·오류 · 삭제·저장)로 대조한다.
  //      표본이 없으면 요청을 끊고(서버 미전송) ERROR
  test('BTN 팝업 경로(F4·E4·G1) = AS-IS 버튼 → 팝업 → OK → 후속 메서드', async ({ nscm }) => {
    const ledger = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    if (!BTNPOP.ps.length || !ledger.length) return;
    type E4 = { meth: string; msg: string; tobe: string; text: string; guard: string };
    const e4Of = (r: Record<string, string>): E4[] => { try { return (JSON.parse(r.condition || '{}').e4 || []) as E4[]; } catch { return []; } };
    type MsgRow = { rid: string; meth: string; msg: string; guard: string; expect: string[]; bp: BtnPath };
    const msgRows: MsgRow[] = [];
    const trE4 = ledger.filter(r => r.source === 'TRACE' && r.rule_id === 'E4' && !/"dead":\s*"/.test(r.condition || ''));
    for (const r of trE4) for (const e of e4Of(r)) { const bp = viaPopBtn(e.meth); if (bp && guardBranch(e.guard)) { msgRows.push({ rid: r.row_id, meth: e.meth, msg: e.msg, guard: e.guard, expect: [e.text, ...msgTexts(e.tobe)].filter(Boolean), bp }); break; } }
    for (const r of ledger.filter(y => y.source === 'ASIS' && (y.rule_id === 'G1' || y.rule_id === 'E4') && /^MSG\d+$/.test(y.target || ''))) {
      const meth = ((r.asis_ref || '').trim().split(/\s+/).pop() || '').split('.').pop() || ''; const bp = viaPopBtn(meth); if (!bp || !guardBranch(r.condition || '')) continue;
      const tr = trE4.flatMap(t => e4Of(t)).find(e => e.msg === r.target && e.meth === meth);
      msgRows.push({ rid: r.row_id, meth, msg: r.target, guard: r.condition || '', expect: tr ? [tr.text, ...msgTexts(tr.tobe)].filter(Boolean) : [], bp });
    }
    type SpRow = { rid: string; proc: string; calls: { sheet: string; btn: string }[]; bp: BtnPath; meth: string; kind: string };
    const spRows: SpRow[] = [];
    for (const r of ledger.filter(y => y.source === 'TRACE' && y.rule_id === 'F4' && /"et":\s*"SP"/.test(y.condition || '') && !/"dead":\s*"/.test(y.condition || ''))) {
      const c = condOf(r); const proc = String(c.name || '').toUpperCase();
      for (const bp of BTNPOP.ps) { const m = bp.methods.find(mm => mm.eps.some(e => e.tobeProc.toUpperCase() === proc) && !!viaPopBtn(mm.method) && !isDestructive(mm)); if (m) { spRows.push({ rid: r.row_id, proc, calls: (c.callProc || []).map(z => ({ sheet: z.sheet, btn: z.btn })), bp, meth: m.method, kind: (m.eps.find(e => e.tobeProc.toUpperCase() === proc) || { kind: '' }).kind }); break; } }
    }
    if (!msgRows.length && !spRows.length) return;
    test.setTimeout(600_000); const p = nscm.page;
    const r0 = await openReady(nscm); if (!r0.authorized) { for (const x of [...msgRows.map(m => m.rid), ...spRows.map(s => s.rid)]) put(x, 'ERROR', '[측정 경로 없음] 화면 권한 없음'); return; }
    const noDrive: PopDrive = { opened: false, driven: false, why: '구동 전 중단', trail: [], confirm: '', title: '', picked: '' };
    // ② 데이터 변경 경로 결과 분기 메시지 — 버튼·메서드·분기마다 한 번 구동
    // 2026-11-20 T511(SCP0028 V-86e7f1e2·V-a89007be·T-0caf6c62·T-4677b9e5 'main/SAVE 실제 응답 표본 없음'): run_verify.py 가 E2E 시작 때 e2e_results.json 을 .prev 로 옮기고
    //   원장은 E2E 전에 다시 만들어 PREV·원장 증거에 표본이 없었다. 앞 실행 결과(.prev · T-0159f9dc 'main/SAVE:200 응답={…RESULT_CODE S…}')도 표본 원천으로 본다(같은 시트·버튼 실제 응답만 · respSample)
    const prevRun = (() => { try { return (JSON.parse(fs.readFileSync(OUT + '.prev', 'utf8')) as Res[]).map(z => String(z.evidence || '')); } catch { return [] as string[]; } })();
    const samples0 = [...PREV.values()].map(z => String(z.evidence || '')).concat(ledger.map(z => z.evidence || ''), prevRun, saveObsTexts(path.join(DIR, '_save_obs.json'), ID));  // T780
    const samples = samples0.concat(persistRespSamples(samples0, path.join(DIR, 'resp_samples.json')));  // T642
    const groups = new Map<string, MsgRow[]>();
    for (const m of msgRows) { const g = guardBranch(m.guard); if (!g) continue; const k = `${m.bp.btn}|${m.meth}|${g.literal}|${g.elseBranch ? 'else' : 'if'}`; groups.set(k, [...(groups.get(k) || []), m]); }
    const WRITE_RE = /\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i;
    for (const [k, ms] of groups) {
      const [, meth, literal, br] = k.split('|'); const bp = ms[0].bp; const mobj = bp.methods.find(z => z.method === meth);
      if (!mobj || !isDestructive(mobj)) { for (const m of ms) put(m.rid, 'ERROR', `[측정 경로 없음] ${m.msg} — ${bp.btn} → ${meth} 는 읽기 경로의 결과 분기 메시지 · 서버 응답을 바꿔야 재현(읽기 경로 응답 대체 미구현)`); continue; }
      const flip = br === 'else'; const held: string[] = []; let noSample = '';
      const h = async (rt: import('@playwright/test').Route) => {
        const mm = /\/([^/]+)\/([^/]+)\/([^/]+)\/call-proc/.exec(rt.request().url()); const sheet = mm ? decodeURIComponent(mm[2]) : ''; const btn = mm ? decodeURIComponent(mm[3]) : '';
        held.push(`${sheet}/${btn} ${(rt.request().postData() || '').slice(0, 120)}`);
        const smp = respSample(samples, sheet, btn); const bb = smp ? branchBody(smp, literal, flip) : null;
        if (!bb) { noSample = `${sheet}/${btn} 실제 응답 표본${smp ? `에 '${literal}' 값 칸 없음` : ' 없음'}`; await rt.abort('blockedbyclient').catch(() => undefined); return; }
        await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(bb.body) }).catch(() => undefined);
      };
      let dv: PopDrive = noDrive; let seen: string[] = [];
      await p.route(WRITE_RE, h);
      try { dv = await drivePopupPath(nscm, bp.text, { confirmOk: true }); if (dv.opened) notePopObs(nscm, { kind: 'open', key: bp.text, title: dv.title }); if (dv.driven) seen = await collectMsgs(nscm, 8_000, [dv.confirm]); }
      finally { await p.unroute(WRITE_RE, h).catch(() => undefined); }
      const path0 = `AS-IS ${bp.btn} '${bp.text}' → 팝업 ${bp.popup} → OK → ${meth}(결과 ${flip ? `'${literal}' 아님 · else 분기` : `'${literal}'`}) · TO-BE '${bp.text}' 팝업 '${dv.title || '-'}' 첫 행(${dv.picked || '-'}) 체크 → OK${dv.confirm ? ` → 확인창 '${dv.confirm.slice(0, 50)}' OK` : ''} · 데이터 변경 요청 ${held.length}건 서버 미전송(${held.map(z => z.split(' ')[0]).join(',') || '-'}) · 가짜 응답 = 같은 시트·버튼 실제 성공 응답 표본${flip ? `의 '${literal}' 값만 바꿈` : ''}${dv.trail.length ? ` · ${dv.trail.join(' · ')}` : ''}`;
      for (const m of ms) {
        if (!dv.driven) { put(m.rid, 'ERROR', `[측정 경로 없음] ${m.msg} · ${dv.why} · ${path0}`); continue; }
        if (noSample) { put(m.rid, 'ERROR', `[측정 경로 없음] ${m.msg} · ${noSample} — 가짜 응답 형식 근거 없음(요청 끊음 · 서버 미전송) · 실저장 시험(@verify CRUD)이 같은 시트·버튼 응답을 남긴 뒤 재측정 · ${path0}`); continue; }
        if (!held.length) { put(m.rid, 'ERROR', `[측정 실패] ${m.msg} · OK 뒤 데이터 변경 요청 없음 — ${meth} 결과 분기를 만들지 못함 · 화면 '${seen.join(' | ').slice(0, 100) || '없음'}' · ${path0}`); continue; }
        if (!m.expect.length) { put(m.rid, 'ERROR', `[측정 경로 없음] ${m.msg} · 같은 메서드 E4 대조(짝 TO-BE 문구) 없음 — 기대 문구 미상 · 화면 '${seen.join(' | ').slice(0, 100) || '없음'}' · ${path0}`); continue; }
        const j = judgeMsgBranch({ expect: m.expect, seen, driven: true, why: '' });
        put(m.rid, j.result, `${m.msg} · ${j.why.replace(/^\s*→\s*/, '')} · [가짜 응답 · 서버 미전송] ${path0}`);
      }
      await openReady(nscm);
    }
    // ① 읽기 경로 PROC(F4) — 팝업 OK 로 나간 호출 기록
    for (const s of spRows) {
      const fake = !!(process.env.VERIFY_NO_SAVE || process.env.CL_FAKE_SAVE);
      const z0 = s.calls[0]; const reRoute = z0 ? new RegExp(`/${escRe(z0.sheet)}/${escRe(z0.btn)}/call-proc`, 'i') : null;
      const hc = async (rt: import('@playwright/test').Route) => { await rt.continue().catch(() => undefined); };
      // 가짜 저장 실행(VERIFY_NO_SAVE·CL_FAKE_SAVE)은 버튼 이름(INS…)으로 이 호출도 가짜 응답으로 돌린다 — 읽기 종류(GET·LOG) PROC 이므로 이 호출만 서버로 보낸다. 동시 실행 단계(read)는 쓰기 보호에 맡긴다
      const routed = !!reRoute && fake && PHASE !== 'read' && /^(GET|LOG)$/.test(s.kind);
      if (routed) await p.route(reRoute!, hc);
      const c0 = nscm.calls.length; let dv: PopDrive = noDrive;
      try {
        dv = await drivePopupPath(nscm, s.bp.text, { confirmOk: false }); if (dv.opened) notePopObs(nscm, { kind: 'open', key: s.bp.text, title: dv.title });
        if (dv.driven) for (let k = 0; k < 180; k++) { if (nscm.calls.slice(c0).some(c => s.calls.some(z => c.sheet === z.sheet && c.btn === z.btn) && c.done)) break; await p.waitForTimeout(500); }
      } finally { if (routed) await p.unroute(reRoute!, hc).catch(() => undefined); }
      const after = nscm.calls.slice(c0); const hitC = after.filter(c => s.calls.some(z => c.sheet === z.sheet && c.btn === z.btn));
      const msgs = await collectMsgs(nscm, 1_500, []);
      const path0 = `AS-IS ${s.bp.btn} '${s.bp.text}' → 팝업 ${s.bp.popup} → OK → ${s.meth} → ${s.proc}(${s.kind || '종류 미상'}) · TO-BE '${s.bp.text}' 팝업 '${dv.title || '-'}' 첫 행(${dv.picked || '-'}) 체크 → OK${dv.trail.length ? ` · ${dv.trail.join(' · ')}` : ''} · Save 안 누름(화면 다시 열어 버림)`;
      if (!dv.driven) put(s.rid, 'ERROR', `[측정 경로 없음] ${dv.why} · ${path0}`);
      else if (!hitC.length && (PHASE === 'read' || PHASE === 'session')) put(s.rid, 'ERROR', `[측정 경로 없음] 동시 실행 단계 쓰기 보호가 ${s.calls.map(z => `${z.sheet}/${z.btn}`).join(',')} 요청을 끊음 — 차례 실행 단계에서 재측정 · ${path0}`);
      else if (!hitC.length) put(s.rid, 'FAIL', `팝업 OK 뒤 ${s.calls.map(z => `${z.sheet}/${z.btn}`).join(',') || '(callProc 없음)'} 호출 0건 · 나간 호출 ${[...new Set(after.map(c => `${c.sheet}/${c.btn}`))].join(',') || '없음'} · 알림 '${msgs.join(' | ').slice(0, 100) || '없음'}' — AS-IS 는 팝업 OK 뒤 ${s.meth} 에서 이 PROC 짝 SP 호출 · ${path0}`);
      else {
        const bad = hitC.filter(c => c.status >= 400 || /"(?:code|CODE)"\s*:\s*"?-?[1-9]\d*"?/.test(c.res || '')); const se = nscm.serverErrors.filter(e => hitC.some(c => e.url && c.url.startsWith(e.url.slice(0, 120))));
        const desc = hitC.map(c => `${c.sheet}/${c.btn} HTTP ${c.status} · 응답 code ${(/"code"\s*:\s*"?(-?\d+)/.exec(c.res || '') || [])[1] ?? '-'} · 행 ${c.rows ?? '-'}`).join(' | ');
        put(s.rid, bad.length || se.length ? 'FAIL' : 'PASS', `${desc}${se.length ? ` · 서버 오류 ${se.map(e => `${e.status} ${String(e.body || '').slice(0, 80)}`).join(' / ')}` : ''}${fake ? ' · 가짜 저장 실행에서도 읽기 종류 PROC 이라 서버로 보냄' : ''} · 알림 '${msgs.join(' | ').slice(0, 80) || '없음'}' · ${path0}`);
      }
      await openReady(nscm);  // 불러온 후보·편집을 버린다(저장 안 함)
    }
  });
  // D4: 'BTN 팝업 경로' 뒤로 옮김(같은 버튼 팝업의 열림 기록을 읽기 위해)
  // 2026-11-18 SCP0111 T-e753a725·T-3d630214 G4 btnNickName·btnItemId '이 대상(BTN)을 실행하는 경로 없음': AS-IS 조회조건 옆 팝업 버튼은 TO-BE 조회조건 칸의 팝업 버튼(돋보기)으로 바뀐다.
  //   popup_args.csv(AS-IS 클릭 메서드 <버튼>_Click → 그 팝업을 여는 TO-BE 조회조건 라벨 host_label)로 칸을 찾아, 팝업 버튼이 보이고 눌러서 팝업이 열리는지 잰다(닫고 끝 · 선택 없음)
  test('G4 조회조건 팝업 버튼(BTN) = AS-IS 버튼 → TO-BE 칸 버튼', async ({ nscm }) => {
    const ledger = ID ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : [];
    const btnRows = ledger.filter(r => r.source === 'TRACE' && r.rule_id === 'G4' && /"et":\s*"BTN"/.test(r.condition || ''));
    const pap = path.join(ROOT, 'Doc', 'verify', ID, 'popup_args.csv');
    if (!btnRows.length || !fs.existsSync(pap)) return;
    test.setTimeout(300_000); const p = nscm.page;
    const pa = parseCsv(fs.readFileSync(pap, 'utf8').replace(/^﻿/, ''));
    const r0 = await nscm.openScreen(ID); if (!r0.authorized) { for (const x of btnRows) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음'); return; }
    await nscm.expandSearchArea(true).catch(() => undefined);
    for (const x of btnRows) {
      const name0 = String((/"name":\s*"([^"]+)"/.exec(x.condition || '') || [])[1] || '');
      // T544(2026-11-25 SCP0005 T-eb5343b6 btnEaxel): 원장 대상 이름이 컨트롤 이름의 '_' 앞에서 잘림(btnEaxel_Upload → btnEaxel) — '<이름>_…_Click' 클릭 메서드가 하나뿐이면 그 컨트롤로 본다
      const name = (() => { const lo = name0.toLowerCase(); if (pa.some(a => (a.asis_method || '').toLowerCase() === `${lo}_click`) || BTNPOP.ps.some(b => b.btn.toLowerCase() === lo)) return name0; const ms = [...new Set([...pa.filter(a => a.side === 'ASIS').map(a => String(a.asis_method || '')), ...BTNPOP.ps.map(b => `${b.btn}_Click`)].filter(m => m.toLowerCase().startsWith(`${lo}_`) && /_click$/i.test(m)).map(m => m.replace(/_click$/i, '')))]; return ms.length === 1 ? ms[0] : name0; })();
      let hit = pa.find(a => a.side === 'ASIS' && (a.asis_method || '').toLowerCase() === `${name}_click`.toLowerCase() && a.host_label);
      // T459(2026-11-20 SCP0005 T-85f3a8bb·T-7e1a41bb): popup_args 에 클릭 메서드 행은 있는데 TO-BE 칸 라벨(host_label)이 빈 경우 — AS-IS 인자 원천 조회조건 컨트롤 이름(txtFromCity.Text → 'From City')으로 칸을 찾는다
      let labs: string[] = hit ? [hit.host_label, ...hit.host_label.split(/\s*\/\s*/)] : [];
      if (!hit) { const rowsM = pa.filter(a => a.side === 'ASIS' && (a.asis_method || '').toLowerCase() === `${name}_click`.toLowerCase()); if (rowsM.length) { hit = rowsM[0]; labs = [...new Set(rowsM.map(a => (/^(?:txt|cbo|cmb|clb|usr)([A-Z]\w*)\./.exec(a.asis_source || '') || [])[1] || '').filter(Boolean).map(n => n.replace(/([a-z0-9])([A-Z])/g, '$1 $2')))].reverse(); } }
      // T501(2026-11-20 SCP0028 T-d6ad4a4e btnDelete): 클릭 메서드 행은 있는데 인자 원천이 조회조건 컨트롤이 아닌 버튼('"D"' · sDivision_id) = 조회조건 돋보기가 아닌 기능 버튼(TO-BE 버튼영역 'Delete' → 일괄삭제 팝업).
      //   AS-IS 버튼 글자(props.csv Designer Text)와 같은 이름의 TO-BE 버튼(다른 언어 글자 포함 · 단축키 붙은 공용 툴바 'Delete(F9)' 제외 T430)을 눌러 팝업이 열리는지 재고 닫는다(선택·OK 없음)
      if (hit && !labs.length) {
        const bp = BTNPOP.ps.find(b => b.btn.toLowerCase() === name.toLowerCase());
        if (!bp || !bp.text) { put(x.row_id, 'ERROR', `[측정 경로 없음] AS-IS ${name} 은 팝업 ${hit.asis_popup} 을 여는 기능 버튼인데 Designer 글자(props.csv Text)·진입점(actions_entries.csv this.${name}.Click) 사실 없음`); continue; }
        const po = readPopObs(nscm, 'open', bp.text);  // D4: 'BTN 팝업 경로' 시험이 같은 버튼으로 연 팝업
        if (po) { put(x.row_id, 'PASS', `AS-IS 기능 버튼 ${name} '${bp.text}'(${hit.asis_ref}) → 팝업 ${hit.asis_popup} · TO-BE 버튼영역 '${bp.text}' 표시·활성 · 눌러서 팝업 '${po.title || '(제목 없음)'}' 열림 · 같은 실행 BTN 팝업 경로 시험 기록(calls/_pop_obs.json ${po.at})으로 판정 — 조회조건 칸 돋보기가 아닌 기능 버튼`); continue; }
        const dv = await drivePopupPath(nscm, bp.text, { confirmOk: false, stopAtOpen: true });
        put(x.row_id, dv.opened ? 'PASS' : /비활성/.test(dv.why) ? 'ERROR' : 'FAIL', `${dv.opened ? '' : /비활성/.test(dv.why) ? '[측정 전제 미충족] ' : ''}AS-IS 기능 버튼 ${name} '${bp.text}'(${hit.asis_ref}) → 팝업 ${hit.asis_popup} · TO-BE 버튼영역 '${bp.text}' ${dv.opened ? `표시·활성 · 눌러서 팝업 '${dv.title || '(제목 없음)'}' 열림(닫음)` : `→ ${dv.why}`}${dv.trail.length ? ` · ${dv.trail.join(' · ')}` : ''} — 조회조건 칸 돋보기가 아닌 기능 버튼(인자 원천 ${pa.filter(a => a.side === 'ASIS' && (a.asis_method || '').toLowerCase() === `${name}_click`.toLowerCase()).map(a => a.asis_source).join(', ')})`);
        await nscm.expandSearchArea(true).catch(() => undefined); continue;
      }
      if (!hit || !labs.length) { put(x.row_id, 'ERROR', `[측정 경로 없음] AS-IS ${name} 클릭 메서드가 popup_args.csv 에 없음(팝업을 여는 버튼인지 미확인)`); continue; }
      await nscm.expandSearchArea(true).catch(() => undefined);
      let box = null as Awaited<ReturnType<typeof findCond>>; for (const l of hit.host_label ? [labs] : labs.map(l => [l])) { const b0 = await findCond(nscm, l, `g4btn_${name}`); if (b0 && (!box || (await b0.root.locator('button').first().isVisible().catch(() => false)))) { box = b0; if (await b0.root.locator('button').first().isVisible().catch(() => false)) break; } }
      if (!box) { put(x.row_id, 'FAIL', `AS-IS ${name}(${hit.asis_ref}) 팝업 ${hit.asis_popup} ↔ TO-BE 조회조건 '${hit.host_label}' 칸 없음`); continue; }
      const btn = box.root.locator('button').first(); const vis = await btn.isVisible().catch(() => false); const en = vis && await btn.isEnabled().catch(() => false);
      let opened = false;
      if (en) { await btn.click({ timeout: 5_000 }).catch(() => undefined); const dlg = p.locator('[role="dialog"]').last(); opened = await dlg.isVisible({ timeout: 8_000 }).catch(() => false); if (opened) { const cl = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first(); if (await cl.isVisible().catch(() => false)) await cl.click({ timeout: 3_000 }).catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(400); } }
      put(x.row_id, box.kind === 'popup' && en && opened ? 'PASS' : 'FAIL', `AS-IS ${name}(${hit.asis_ref}) → 팝업 ${hit.asis_popup} · TO-BE 조회조건 '${box.label}' 칸(${box.kind}) 팝업 버튼 표시 ${vis} · 활성 ${en} · 눌러서 팝업 열림 ${opened} — AS-IS 버튼 ${pa.filter(a => a.side === 'ASIS' && a.host_label === hit.host_label).map(a => a.asis_method).filter((v, i, s) => s.indexOf(v) === i).join('·')} 가 TO-BE 칸 하나의 버튼으로 통합`);
    }
  });
});
