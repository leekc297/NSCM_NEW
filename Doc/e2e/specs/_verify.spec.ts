// 화면 정합검증(@verify) — Doc/verify/<ID>/verify_ledger.csv 의 E2E 행을 실행해 결과를 Doc/verify/<ID>/e2e_results.json 에 쓴다(2026-10-23).
//   생성기(gen-e2e.js) 산출 스펙이 아니라 원장 구동 범용 스펙이다. 화면 = 환경변수 VERIFY_ID (없으면 전체 skip).
//   저장(Save)은 하지 않는다 — 입력 프로브 값은 화면을 닫으면 버려진다(사내 DB 무변경).
//   판정: 기대값은 원장(AS-IS 근거)에서 읽는다. 기대가 '조건부'·'판정필요'면 실측만 남기고 판정필요로 둔다(추측 PASS 금지).
import { measurable } from '../../../tools/E2E/lib/precond';
import { fillPrereq } from '../../../tools/E2E/lib/prereq';  // 2026-11-09 T176 선행 칸(AS-IS 사용자 순서) — 신규행 측정 전 채움
import type { Nscm } from '../../../tools/E2E/lib/nscm';
import { execFileSync } from 'node:child_process';
import { diffSnap, judgeAudit, judgeHistory, judgeHistValues, judgeMaxValue, judgeRowCount, judgeSaveTime, judgeTwice, linkedSummary, type Snap } from '../../../tools/E2E/lib/savecheck';  // 저장 전후 DB 대조(E05 · 2026-10-31)
import { addPhase, fmtPhase, newPhase, cellRoundTrip, NET_FAIL, classifyNoCall, editableValueRow, nextOf, notePrecheck, saveDurs, twoRowSave, soloIdentity, typeCell, typeRaw, recordTouched, ensureClean } from '../../../tools/E2E/lib/saveprobe';  // 저장 세부 프로브(E05 · 2026-10-31)
import { guardReaches, msgCodeOf, sameMsg } from '../../../tools/E2E/lib/rowlink';  // 2026-11-25 T595·T596 저장 세부 AS-IS 검증 대입 경로·메시지 문구 대조
import { asisBlankDefault, judgeBadInput, judgeBlankReject, judgeDecimal } from '../../../tools/E2E/lib/inputcheck';
import { judgeDynPeriod, periodOf } from '../../../tools/E2E/lib/dynperiod';
import { judgeSum } from '../../../tools/E2E/lib/sumcheck';
import { judgeDivCols, judgeLayout, type Rect } from '../../../tools/E2E/lib/viewcheck';
import { judgeBadUpload, judgeForm, type Sheet, judgeBlankUpload, judgeFormBucket, judgeFormTwoRow, judgeUploadBlock } from '../../../tools/E2E/lib/excelcheck';
import { judgeFilterKeep } from '../../../tools/E2E/lib/filterkeep';
import { judgeCellClear, judgeSubClear } from '../../../tools/E2E/lib/cellclear';
import { judgeCodeName, judgeFreeze, judgeHeaders, judgeNumFmt } from '../../../tools/E2E/lib/exceldl';
import { asisPeriodNoCheck } from '../../../tools/E2E/lib/periodasis';
import { judgeOpen, judgeSearchBtn, judgeTabName, judgeInitVals, judgePeriodGarbage, judgePeriodReverse, judgeVersionAfterDiv } from '../../../tools/E2E/lib/shellcheck';
import { judgeFormAction, colDates, judgeSaveRows, judgeDynLock, judgeFrozen, judgeWeekEdge, judgeScenario, labelNext, NOT_APPLICABLE_TAG, parseSteps, reqHas } from '../../../tools/E2E/lib/scenario';
import { judgeColOrder, judgeCountLabel, judgeSentinel, judgeEditMode, judgeEditAfterSearch, judgeZeroShow, judgePeriodColor, judgeCondRange, judgeNameIdCount, judgeSumToggle, judgeNumFormat, judgeTextShown, judgeCheckImmediate, judgeMetaWidth } from '../../../tools/E2E/lib/griddisp';
import { judgeAllRound, judgeBlankExisting, judgeDivCands, judgeInsertDiv, judgeInsertInState, judgeLike, judgePasteBad, judgePasteCode, judgeSelected, judgeTextDelete } from '../../../tools/E2E/lib/rowstate';
import { emptyOverrideLine, judgeHierMerge, judgeMergeDelete, judgeMergeInput, judgeNewRowMerge, judgeRestore } from '../../../tools/E2E/lib/mergecheck';
import { judgeBtnClick } from '../../../tools/E2E/lib/extrabtn';
import { judgeDocUi } from '../../../tools/E2E/lib/docui';
import { acquireLangExclusive, releaseLang, markLangChanging, langRestored } from '../../../tools/E2E/lib/langlock';  // 2026-11-10 T189 언어 전환 잠금
import { takeLangAccount, takeLangAccountFor, markLangOrig, releaseLangAccount, type LangAcct } from '../../../tools/E2E/lib/langacct';  // 2026-11-19 사용자: 언어 전환 시험 = 다른 세션이 쓰지 않는 ADMIN 계정(users.json adminPool) — 다른 화면 E2E 를 기다리지 않음
/** 2026-11-19: 언어 전환 시험 계정으로 로그인 — 없으면 null(종전 방식). 끊긴 시험이 남긴 언어(staleOrig)는 언어 설정 API 로 먼저 되돌린다 */
async function enterLangAccount(nscm: { page: import('@playwright/test').Page; loginAs: (u: string) => Promise<unknown> }, tag: string): Promise<LangAcct | null> { const la = takeLangAccount(tag); if (!la) { console.log(`[langacct] ${tag}: 쓸 수 있는 언어 시험 계정 없음 — 기본 계정으로 다른 화면 대기(종전 방식)`); return null; } try { await nscm.loginAs(la.user); } catch (e) { releaseLangAccount(la.user, true); console.log(`[langacct] ${tag}: ${la.user} 로그인 실패 — 기본 계정으로(종전 방식) · ${String(e).slice(0, 120)}`); return null; } if (la.staleOrig) { const st = await nscm.page.evaluate(async (lc: string) => { try { const r = await fetch('/api/user/session/lang-cd', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ langCd: lc }) }); return r.status; } catch { return 0; } }, la.staleOrig).catch(() => 0); await nscm.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await nscm.page.waitForTimeout(2_000); console.log(`[langacct] ${tag}: ${la.user} 끊긴 시험이 남긴 언어를 원래 ${la.staleOrig} 로 되돌림(HTTP ${st})`); } console.log(`[langacct] ${tag}: 언어 시험 계정 ${la.user} 로 로그인(다른 화면 대기 없음)`); return la; }
/** 2026-11-19: 언어 시험 계정 마무리 — 머리글이 원래 언어가 아니면 언어 설정 API 로 되돌린 뒤 잠금 정리, 기본 계정으로 다시 로그인 */
async function leaveLangAccount(nscm: { page: import('@playwright/test').Page; loginAs: (u: string) => Promise<unknown> }, la: LangAcct, origCode: string, origName: string, base: string): Promise<string> { const hdr = async () => ((await nscm.page.locator('header').getByText(/^(KOR|ENG|CHN)$/).first().innerText({ timeout: 5_000 }).catch(() => '')) || '').trim(); let now = await hdr(); if (origCode && origName && now !== origName) { const st = await nscm.page.evaluate(async (lc: string) => { try { const r = await fetch('/api/user/session/lang-cd', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ langCd: lc }) }); return r.status; } catch { return 0; } }, origCode).catch(() => 0); await nscm.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await nscm.page.waitForTimeout(2_500); now = await hdr(); console.log(`[langacct] ${la.user}: 원래 언어 ${origCode} 로 되돌림 재시도(API HTTP ${st}) → ${now}`); } releaseLangAccount(la.user, !origName || now === origName); if (base) await nscm.loginAs(base).catch(() => undefined); return now; }
let LANG_BUSY_AT = 0;  // 2026-11-12 T252: 시나리오 lang 단계가 '다른 화면 실행 중' 으로 잠금을 못 얻은 시각 — 10분 안의 다음 lang 단계는 20초만 기다린다(대기로 테스트 제한을 다 쓰지 않게)
import { badPeriod, badPeriodName, judgeCodeShown, judgeDivSearches, judgeDynSort, judgeKeyTrend, judgePeriodSweep, judgeSortedCopyHide, judgeSumBefore } from '../../../tools/E2E/lib/disp2';
import { judgeAllSearch, judgeBodyDiff, judgeCandDash, judgeFilterItems, judgeHeaderFit, judgeHeaderHeight, judgeScroll, judgeTypingStable } from '../../../tools/E2E/lib/layout2';
import { judgeEditorText, judgeKeepQty, judgeMonthSum } from '../../../tools/E2E/lib/celledit';
import { judgeApplied, judgeDefaultBtn, judgeNoChangeOk, judgeRequiredLocked, judgeRequiredRed, judgeRequiredShown } from '../../../tools/E2E/lib/colsetting';
import { judgeFill } from '../../../tools/E2E/lib/cellfill';
import { buildM1Rows, judgeM1, mapFormToGrid, overwriteChain, parseUploadKinds, uploadStatuses } from '../../../tools/E2E/lib/m1upload';  // 2026-11-25 T584 Excel Upload 검증 행 상태 AS-IS 대조(M1) · T600 응답 행 상태 값으로 찾기(uploadStatuses) · T601 AS-IS 덮어쓰기 문구(overwriteChain)
import { judgeCancel, judgePaste, judgeSaveFail, judgeSpinner } from '../../../tools/E2E/lib/savepath';
import { asisDeleteNewOnly, asisInsertGuard, asisInsertNoop, judgeDup, judgeRequired } from '../../../tools/E2E/lib/newrow';
import { driveModalGuard, guardKind, judgeModalGuard, type GuardKind, type ModalRun } from '../../../tools/E2E/lib/btnmodal';  // 2026-12-02 T793
import { labelVariants, msgTexts } from '../../../tools/E2E/lib/labeltrans';  // 2026-11-20 T435 메뉴 메시지 코드 번역 글자(탭 이름)
import { aliasFor, loadLabelAliases, stdAlias } from '../../../tools/E2E/lib/labelalias';  // 2026-11-19 조회조건 명칭 변경 룰(CR-092 Valid→Active)
import { asisInsertSheet, asisInsertSheetsStrict, asisSaveSheet } from '../../../tools/E2E/lib/insertpre';  // 2026-11-10 T190 Insert 전제 시트
import { pickSheetGrid, gridSheetsResolved, nSh as nShId } from '../../../tools/E2E/lib/sheetid';  // 2026-11-10 T203 그리드 시트 확정
import { dialogCount, pickRows, waitPopRows, waitPopup } from '../../../tools/E2E/lib/popupprobe';
import { judgePopK3, popK3Keys, type PopK3 } from '../../../tools/E2E/lib/popk3';  // 2026-11-20 T496 팝업 그리드 K3 판정
import { asisPopCalls, condPopupArgs, popK3Measure } from '../../../tools/E2E/lib/popk3run';  // 2026-11-20 T496·T498 팝업 측정
import * as fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as path from 'node:path';

import { test } from '../../../tools/E2E/fixtures/test';
import { withFileLock, PHASE as E2E_PHASE } from '../../../tools/E2E/lib/writeguard';  // 2026-11-20 D1 동시 실행: 결과 파일 잠금 · 단계
// 2026-11-10 T212: 이번 테스트에서 호출된 저장(sheet/btn) → PROC_M 프로시저 → AS-IS 저장 SP 이름(P_ 제거) → append_tables.csv root 로 '저장마다 새 키 행' 표
// 2026-11-10 T224: 수정 저장 시험이 AS-IS Save 대상 시트 그리드를 편집하도록 — 탭 열기 → 시트 그리드 확정(probe) → DOM 기본 그리드 지정(nscm.forceGrid).
//   반환 = 근거 문구('' = AS-IS Save 시트가 하나로 정해지지 않음 → 종전 동작) · 호출부는 시험 끝에 unfocusSaveSheet 로 되돌린다
async function focusSaveSheet(nscm: Nscm, id: string): Promise<string> {
  const ss = asisSaveSheet(id); if (!ss.sheet) return '';
  const p = nscm.page; await clickSheetTab(nscm, ss.sheet).catch(() => false); await p.waitForTimeout(600);
  const psg = await pickSheetGrid(p, id, ss.sheet).catch(() => ({ ok: false, how: '시트 판정 오류' }));
  if (!psg.ok) { await probe.pickGrid(p, null).catch(() => undefined); return `AS-IS Save 대상 '${ss.sheet}'(${ss.ref}) 그리드 확정 실패 — ${psg.how}`; }
  if ((await probe.rowCount(p).catch(() => 0)) <= 0) { await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs(); await clickSheetTab(nscm, ss.sheet).catch(() => false); await p.waitForTimeout(600); await pickSheetGrid(p, id, ss.sheet).catch(() => undefined); }
  const g = (await gridSheetsResolved(p, id).catch(() => [])).find(z => nShId(z.sheet) === nShId(ss.sheet)); const idx = g ? await nscm.indexOfGridWith(g.cols.slice(0, 40)) : -1;
  nscm.forceGrid = idx >= 0 ? idx : null;
  return `AS-IS Save 대상 시트 '${ss.sheet}'(${ss.ref}) 그리드에서 측정 · ${psg.how} · DOM 그리드 #${idx}(T224)`;
}
async function unfocusSaveSheet(nscm: Nscm): Promise<void> { nscm.forceGrid = null; await probe.pickGrid(nscm.page, null).catch(() => undefined); }

function appendTablesOf(id: string, calls: { sheet?: string; btn?: string }[], insOnly = false): Map<string, string> {  /* insOnly=true: 새 키 여부와 무관하게 이 저장 체인의 INSERT 표 전체(T222) */
  const out = new Map<string, string>();
  try {
    const pm = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'proc_meta.csv'), 'utf8').replace(/^﻿/, '')).filter(r => (r.menu_id || '').toUpperCase() === id.toUpperCase());
    const roots = new Set(calls.filter(c => /^(SAVE|INS|UPD|DEL)/i.test(c.btn || '')).map(c => pm.find(r => r.sheet === c.sheet && r.btn === c.btn)?.proc_nm || '').filter(Boolean).map(n => n.toUpperCase().replace(/^P_/, '')));
    const ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', id, 'append_tables.csv');
    if (roots.size && fs.existsSync(ap)) for (const r of parseCsv(fs.readFileSync(ap, 'utf8').replace(/^﻿/, ''))) { if (!roots.has((r.root || '').toUpperCase())) continue; const k = (r.key_src || '').trim(); if (k || insOnly) out.set((r.table || '').toUpperCase(), `${r.sp}:${r.line} ${k || 'INSERT'}`); }
  } catch { /* 사실 없음 — 종전 판정 */ }
  return out;
}
import { dropdownOptions, parseCsv, probe } from '../../../tools/E2E/lib/probe';
import { crudCycle, readSaveObs, searchSig, type SaveObs } from '../../../tools/E2E/lib/crud';
import { useScreenLookups, loadAccountCtx, evalRules, groupCtx, parseRules, ruleColumns, type CondCtx } from '../../../tools/E2E/lib/condeval';
import { CFG } from '../../../tools/E2E/lib/nscm';
import { isDrillSheet, clickSheetTab, openSheetPopup, ensureRows, sweepCondCombos, findRowAcrossDivisions, widenFrom, setCondByLabel, findCondAny, sheetNav, isSplitPeriod, pickSplitMonth, isDayPair, fillDay } from '../../../tools/E2E/lib/smoke-extra';

/** 도구 오류 문구를 판정 증거로 남길 때 — Playwright 색상 제어문자(\x1b[2m 등)·공백 정리 후 자름.
 *  2026-10-30 SCP0100: 제어문자가 원장 → xlsx 로 흘러가 CheckList 생성이 IllegalCharacterError 로 중단(검사기 결함 T10). */
function errText(e: unknown, max: number): string {
  // eslint-disable-next-line no-control-regex
  return String(e).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

const ID = (process.env.VERIFY_ID || '').toUpperCase();
/** T775: AS-IS 필수 칸(머리글에 '*' · grid_columns_asis.csv label · 표시 칸) — DataUtil.checkRequiredOfSpread 와 같은 기준(IndexOf('*')) */
const asisReqCols = (id: string): string[] => { try { return [...new Set(parseCsv(fs.readFileSync(path.join(__dirname, '..', '..', 'asisfacts', 'screens', id, 'grid_columns_asis.csv'), 'utf8').replace(/^\uFEFF/, '')).filter(g => /[*]/.test(String(g.label || '')) && String(g.visible || 'Y') !== 'N').map(g => String(g.column || '').toUpperCase()).filter(Boolean))]; } catch { return []; } };
/** T797: 동적 칸 기존행 편집 기대(edit_expect.csv '<DYNAMIC:…>' 행, 조건 없는 Y, N 만). 없으면 null */
const dynExpect = (fam: string): { want: string; ref: string } | null => { try { const f = parseCsv(fs.readFileSync(path.join(__dirname, '..', '..', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8').replace(/^\uFEFF/, '')).filter(z => String(z.column || '') === fam && /^[YN]$/.test(String(z.existing_row || ''))); return f.length ? { want: f[0].existing_row === 'Y' ? '편집 가능' : '잠금(편집 불가)', ref: String(f[0].ref || '') } : null; } catch { return null; } };
/** T798: AS-IS 가 만드는 동적 칸 접두(dyn_columns.csv only_prefix). 전 패밀리에 접두가 정해진 때만 목록, 아니면 null */
const dynOnlyPrefix = (): string[] | null => { try { const f = parseCsv(fs.readFileSync(path.join(__dirname, '..', '..', 'asisfacts', 'screens', ID, 'dyn_columns.csv'), 'utf8').replace(/^\uFEFF/, '')); return f.length && f.every(z => String(z.only_prefix || '')) ? [...new Set(f.map(z => String(z.only_prefix)))] : null; } catch { return null; } };
/** T819: 칸 이름 → 동적 묶음 이름(dyn_columns.csv binding_regex). 사실 파일이 없으면 기간 칸 이름 모양(D_, W_, M_ + 숫자)으로 묶는다 */
const dynFamOf = (b: string): string => { try { const f = parseCsv(fs.readFileSync(path.join(__dirname, '..', '..', 'asisfacts', 'screens', ID, 'dyn_columns.csv'), 'utf8').replace(/^﻿/, '')).find(z => { try { return !!z.binding_regex && new RegExp(String(z.binding_regex)).test(b); } catch { return false; } }); if (f) return String(f.family_id); } catch { /* 사실 파일 없음 */ } const m = /^([WMDY])_?\d{6,8}$/.exec(b); return m ? `<PERIOD:${m[1]}>` : ''; };
const VERIFY_ALIASES = loadLabelAliases(ID);  // 2026-11-19 TO-BE 명칭 변경 룰(label_alias.csv · CR-092), 조회조건 칸 찾기에 씀
useScreenLookups(ID);  // 2026-11-18 INLOOKUP 원자(공통 코드 값)
const ROOT = path.resolve(__dirname, '..', '..', '..');
// 2026-11-04 W8-2: 화면별 기대 행 = 손 행(Doc/verify/<name>) + 자동 행(Doc/verify/<ID>/auto_expect/<name> · gen_expect.py — 손 행과 같은 패턴 키는 생성 때 이미 뺐다) · 자동 행 = 기본 켜짐(2026-11-05 사용자 지시) · VERIFY_AUTO=0 이면 손 행만
// 2026-11-05 W8-5: 데이터 전제 프로필(Doc/verify/<ID>/scenario_env.json · scenario_env.py) — 0행 ERROR 근거에 전제 사실 한 줄(원인 추정 아님)
const envLine = (): string => { try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', ID, 'scenario_env.json'), 'utf8')); const acc = Object.keys(j.divisions_accounts || {}).join(',') || '없음'; const req = (j.required_conds || []).map((x: { label: string }) => x.label).join(',') || '없음'; const mx = j.observed && j.observed.max_rows_after_search != null ? `${j.observed.max_rows_after_search}행(${String(j.observed.source || '').slice(0, 40)})` : '미측정'; return ` · [전제] Div조건 ${j.division_cond && j.division_cond.present ? '있음' : '없음'} · 기본 Div ${(j.default && j.default.division) || '-'} · 계정 Div ${acc} · 필수조건 ${req} · 이전 관측 최대 ${mx}${(j.warnings || []).length ? ' · ⚠ ' + j.warnings.join('; ') : ''}`; } catch { return ' · [전제] 프로필 없음(scenario_env.py 미실행)'; } };
const readExpect = (name: string): Record<string, string>[] => { const h = path.join(ROOT, 'Doc', 'verify', name); const a = path.join(ROOT, 'Doc', 'verify', ID, 'auto_expect', name); return [...(fs.existsSync(h) ? parseCsv(fs.readFileSync(h, 'utf8')) : []), ...(fs.existsSync(a) && process.env.VERIFY_AUTO !== '0' ? parseCsv(fs.readFileSync(a, 'utf8')) : [])]; };
const DIR = path.join(ROOT, 'Doc', 'verify', ID);
const LEDGER = path.join(DIR, 'verify_ledger.csv');
const OUT = process.env.CL_RESULTS || path.join(DIR, 'e2e_results.json');  // CL_RESULTS = CheckList 자기검증(변이) 실행의 별도 결과 파일(2026-10-28)
const CL_SELFTEST = !!(process.env.CL_MUTATE || process.env.CL_SELFTEST_BASE);  // 자기검증 기준선 실행도 공식 산출물 미기록  // 변이 실행 = 공식 산출물(combo_runtime·dyn_facts) 미기록

// 2026-11-09 T176: 실행 식별 — 결과 병합의 '확정 판정을 판정필요로 덮지 않음' 은 같은 실행 안에서만(이전 실행의 낡은 FAIL 이 재측정을 막던 결함 · SSP0025 V-1cd2a756)
const RUN_ID = process.env.VERIFY_RUN_ID || '';
type Res = { row_id: string; result: 'PASS' | 'FAIL' | '판정필요' | 'ERROR' | 'NA'; evidence: string; tobe_ref?: string; cond?: string; mctx?: { calls: number; rows: number; req: number }; run?: string; test?: string };
const results: Res[] = [];
// 2026-11-25 행 단위 해소(row_run.py): VERIFY_ROWS = 다시 잴 원장 행 ID(쉼표). 있으면 그 행만 고르고 그 행 결과만 남김(다른 행은 지난 결과가 행 단위 병합으로 남음).
//   결과마다 판정한 시험 제목(test)을 적어 row_run 이 '이 행은 어느 시험이 쟀는가'를 실측 대응표로 씀
const ROWS_ONLY = new Set(String(process.env.VERIFY_ROWS || '').split(',').map(z => z.trim()).filter(Boolean));
const curTitle = (): string => { try { return test.info().title; } catch { return ''; } };
{ const push0 = results.push.bind(results); results.push = (...xs: Res[]): number => push0(...xs.filter(x => !ROWS_ONLY.size || ROWS_ONLY.has(x.row_id)).map(x => (x.test ? x : { ...x, test: curTitle() }))); }
// 2026-11-25 측정 전 중복 정리(dedup_pre.py · Doc/verify/<ID>/dup_groups.csv): 같은 확인 구성원 행은 재지 않음(judge 가 대표 측정 결과로 판정). 끄기 = VERIFY_DUP=0 · VERIFY_ROWS 로 고른 행은 그대로 잼
const DUP_MEMBERS = new Set<string>(((): string[] => { if (process.env.VERIFY_DUP === '0' || !ID) return []; try { return parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', ID, 'dup_groups.csv'), 'utf8')).filter(r => r.row_id && r.rep_row_id && r.row_id !== r.rep_row_id && !ROWS_ONLY.has(r.row_id)).map(r => r.row_id); } catch { return []; } })());
const rows = (ID && fs.existsSync(LEDGER) ? parseCsv(fs.readFileSync(LEDGER, 'utf8')) : []).filter(r => (!ROWS_ONLY.size || ROWS_ONLY.has(r.row_id)) && !DUP_MEMBERS.has(r.row_id));
const flush = () => withFileLock(OUT, () => {  // 2026-11-20 D1: 동시 실행 작업자끼리 읽고-합치고-쓰기 구간이 겹치지 않게
  const prev: Res[] = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : [];
  // 정밀 검증 엔진(_trace.spec @trace)이 이미 판정한 행은 범용 @verify 가 덮지 않는다 — Playwright 가 파일을 알파벳 순(_trace → _verify)으로 돌려 엔진 결과가 되돌아가던 결함(2026-10-27)
  const isTag = (t?: string) => /^E2E @verify \S/.test(t || ''); const ded = new Set(rows.filter(x => x.note === '전용').map(x => x.row_id)); /* 전용 행 = 전용 시험(TAG) 결과가 우선 — 규칙 단위 일괄 판정·@trace 가 덮으면 전용 시험이 무의미(2026-11-02 T32 재발 · SCP0028 체인) */ const m = new Map(prev.map(r => [r.row_id, r])); for (const r of results) { const ex = m.get(r.row_id); if (r.tobe_ref === 'E2E @verify 버튼 모달' && r.result !== 'ERROR') { m.set(r.row_id, r); continue; } if (r.tobe_ref === 'E2E @verify Excel M1') { m.set(r.row_id, r); continue; } /* 2026-11-25 T602(SCP0005 V-219edc76: m1_upload.json 07:10 은 새로 썼는데 e2e_results 는 03:29 @trace '[측정 코드 없음]' 그대로): _trace M1 은 이 행을 건너뛰게 바뀌었는데(T586) 지난 @trace 결과가 남아 '@trace 판정 행은 @verify 가 덮지 않음' 규칙에 막혔다 → M1 업로드 시험 결과는 ERROR 여도 기록 */ /* 2026-11-18 미검증 해소(SCP0096): 버튼 경로 메시지 전용 시험의 실측(PASS·FAIL)은 @trace 의 '해당 동작 시나리오에서 판정'(판정필요)보다 우선 */ if (ded.has(r.row_id)) { if (isTag(r.tobe_ref)) { m.set(r.row_id, r); continue; } if (ex && isTag(ex.tobe_ref)) continue; } if (ex && !(r.tobe_ref || '').startsWith('E2E @verify CRUD') && ((ex.tobe_ref || '').startsWith('E2E @trace') || (['PASS', 'FAIL', 'NA'].includes(ex.result) && ['판정필요', 'ERROR'].includes(r.result) && (!RUN_ID || ex.run === RUN_ID)))) continue; m.set(r.row_id, r); }  // 'E2E @verify CRUD' = 저장 SP TRACE F4 를 실저장으로 판정한 결과 — _trace 의 '저장 경로' NA 를 덮는다(2026-10-28)  // 확정 판정은 판정필요로 덮지 않음(2026-10-28)
  // 2026-11-13 점검: Windows 에서 다른 프로세스가 결과 파일을 잠깐 잡으면 "UNKNOWN: unknown error, open …e2e_results.json" 로 기록이 통째로 빠졌다(11-11 DMF0005 · 11-12 SCP0028 10회) → 짧게 기다려 최대 5회 다시 쓴다
  { const body = JSON.stringify([...m.values()], null, 1); for (let k = 0; ; k++) { try { fs.writeFileSync(OUT, body, 'utf8'); break; } catch (e) { if (k >= 4) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * (k + 1)); } } }
});
// W1(2026-10-24): 콤보 후보 실측 덤프 — combo_oracle.py 가 AS-IS 원천 실행 결과와 비교(B4 집합·B3 순서)
const RT_P = path.join(DIR, 'combo_runtime.json');
const RT: { at: string; search: Record<string, unknown>; grid: Record<string, unknown>; combos: unknown[]; gridCascade?: unknown[] } = { at: new Date().toISOString(), search: {}, grid: {}, combos: [] };
// CRUD 실제 저장 안전장치(2026-10-24) — cleanup_spec.json keyset 정의 화면은 저장 전 빈 키 확인(ledger_guard.py check) · 스냅샷 기록(record)
const KEYSPEC: { keys: string[]; vary?: string[]; prefer?: Record<string, string> } | null = (() => {
  try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[ID]; return j && j.mode === 'keyset' ? j : null; } catch { return null; }
})();
// 2026-11-06 T64: 기존행 수정 저장 시험은 저장 키 컬럼(cleanup_spec keys)을 편집 대상으로 고르지 않는다 — 키를 바꾸면 (a) 업무 키 중복 검증에 막히고
//   (SCP0122 OPMZ_ACTV_SEQ '신규 입력 데이터 중 중복된 데이터') (b) 복원기가 바뀐 키를 못 따라가 사내 DB 에 남는다(SCP0131 PG0031→PG0001 · SCP0122 A007→A001, 11-06 수동 복원).
const SAVE_KEYS = new Set<string>(((): string[] => { try { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[ID]; return (j && Array.isArray(j.keys) ? j.keys : []).map((s: string) => String(s).toUpperCase()); } catch { return []; } })());
const isSaveKey = (b: string) => SAVE_KEYS.has(String(b || '').toUpperCase());
// 마지막으로 기록(record)한 저장 키 — 저장 후 화면 자동 재조회로 신규행 자리가 다른 행이 되므로 재조회 판정은 이 값으로 찾는다(2026-10-25)
let lastRecordedKeys: Record<string, string> = {};
const guard = (mode: 'check' | 'record' | 'suggest', vals: Record<string, string>): { ok: boolean; free?: boolean; why?: string } => {
  if (mode === 'record') lastRecordedKeys = { ...vals };
  try { return JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'Harness', 'verify', 'ledger_guard.py'), mode, ID, JSON.stringify(vals)], { encoding: 'utf8', timeout: 60_000 })); }
  catch (e) { return { ok: false, free: false, why: `가드 실행 실패 ${String(e).slice(0, 120)}` }; }
};
const addCombos = (list: { body: string }[]) => { const seen = new Set((RT.combos as { body: string }[]).map(c => c.body)); for (const c of list) if (!seen.has(c.body)) { seen.add(c.body); RT.combos.push(c); } };
const flushRt = () => withFileLock(RT_P, () => {
  if (!ID) return;
  const prev = fs.existsSync(RT_P) ? JSON.parse(fs.readFileSync(RT_P, 'utf8')) : { search: {}, grid: {}, combos: [] };
  // 이번 실행에서 채운 구역은 통째로 교체(이전 실행의 낡은 항목이 섞이지 않게 — 2026-10-24 Sales Site 잔존), 비어 있는 구역만 이전 값 유지(--grep 부분 실행)
  // 2026-11-19 SCP0096 재수행 2(--only F6,X-REASON): 부분 실행이 주 조회조건(Div·Plant Site)만 채워 search 구역을 통째로 바꾸면서
  //   Bulk Update 창 콤보(Day of the week·Input Value) 항목이 지워졌다 → B3 2행 '실행 경로 없음'. 부분 실행(VERIFY_ONLY)이면 항목 단위로 합친다(이번에 잰 항목만 바꿈)
  // 2026-11-20 D1: 같은 실행(VERIFY_RUN_ID)의 다른 작업자가 이미 쓴 구역(prev.rr[구역] === RUN_ID)은 통째로 바꾸지 않고 항목 단위로 합친다. 지난 실행이 남긴 구역은 종전대로 바꾼다
  const partial = !!process.env.VERIFY_ONLY;
  const rr: Record<string, string> = (prev && prev.rr) || {}; const sameRun = (k: string) => !!RUN_ID && rr[k] === RUN_ID;
  const pick2 = <T,>(cur: T, old: T) => (cur && Object.keys(cur as object).length ? (partial && old && typeof old === 'object' ? ({ ...(old as object), ...(cur as object) } as T) : cur) : old);
  fs.writeFileSync(CL_SELFTEST ? path.join(process.env.E2E_RESULTS || DIR, 'combo_runtime.json') : RT_P, JSON.stringify({ at: RT.at, search: (sameRun('search') && Object.keys(RT.search).length ? { ...prev.search, ...RT.search } : pick2(RT.search, prev.search)), grid: (sameRun('grid') && Object.keys(RT.grid).length ? { ...prev.grid, ...RT.grid } : pick2(RT.grid, prev.grid)), rr: { ...rr, ...(Object.keys(RT.search).length ? { search: RUN_ID } : {}), ...(Object.keys(RT.grid).length ? { grid: RUN_ID } : {}), ...(RT.combos.length ? { combos: RUN_ID } : {}) }, combos: RT.combos.length ? ((partial || sameRun('combos')) ? [...(prev.combos || []).filter((c: { body: string }) => !(RT.combos as { body: string }[]).some(x => x.body === c.body)), ...RT.combos] : RT.combos) : prev.combos, gridCascade: (RT.gridCascade || []).length ? RT.gridCascade : prev.gridCascade }, null, 1), 'utf8');
});
const COND_HASH = new Map(rows.map(r => [r.row_id, createHash('sha1').update(String(r.condition || ''), 'utf8').digest('hex').slice(0, 8)]));  // 측정 시점의 검사 조건(2026-10-29)
// 2026-11-06 사용자 지시: TO-BE 화면 편집기 생성 오류(Wijmo assert 등)는 오류 항목(FAIL)으로 알린다 — probe.editable 이 삼킨 예외 중 이 컬럼 것(읽으면 비워짐)
const editorErrOf = async (pg: import('@playwright/test').Page, b: string): Promise<string> => { const all = await probe.editorErrors(pg).catch(() => [] as string[]); const mine = all.filter(z => z.startsWith(b + ':')); return mine.length ? mine[0].replace(/\s+/g, ' ').slice(0, 160) : ''; };
// P1(2026-11-06 근본 보완): 측정 맥락 — 이 테스트에서 지금까지 나간 call-proc 수·조회 응답 최대 행·필수 조건 자동 채움 횟수. judge 가 '측정 전제 미충족' FAIL 을 ERROR 로 돌리는 근거
const CUR: { nscm: Nscm | null } = { nscm: null };
// 2026-11-13 점검(SCP0104 '문서 시나리오' 12:23 SyntaxError "Invalid regular expression: /^+\b/i"): 시나리오 btn/download 단계의 버튼 값은 정규식 계약이지만
//   자동 행(gen_expect P15)이 버튼 글자를 그대로 넣어('+' · 'Insert(Multi)') 정규식 예외로 테스트 전체가 죽거나 엉뚱한 버튼을 찾았다.
//   ① 정규식으로 못 읽으면 글자 그대로 일치 ② 끝이 단어 문자가 아니면 \b 를 붙이지 않는다('+'·')' 뒤에는 단어 경계가 없어 영원히 불일치).
const btnRe = (a: string): RegExp => { const tail = /\w$/.test(a) ? '\\b' : ''; try { return new RegExp(`^${a}${tail}`, 'i'); } catch { return new RegExp(`^${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${tail}`, 'i'); } };
const FIRST_SHEET: string = (() => { try { const n = ((JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')).mainSheets || []) as { name: string }[]).map(x => x.name).filter(Boolean); return n.length > 1 ? n[0] : ''; } catch { return ''; } })();  // 2026-11-26 탭을 안 바꾼 측정 = 계획 첫 시트
const mctxOf = () => { const n = CUR.nscm; if (!n) return undefined; const rows = n.calls.reduce((m, c) => Math.max(m, c.rows == null ? -1 : Number(c.rows)), -1); const sheet = (n as unknown as { curSheet?: string }).curSheet ?? FIRST_SHEET; return { calls: n.calls.length, rows, req: (n as unknown as { requiredNotes?: string[] }).requiredNotes?.length || 0, ...(sheet ? { sheet } : {}) }; };
// 2026-11-06 T108(SCP0127 4·5번 허위 FAIL · 사용자 "AS-IS 와 동일하게 편집 가능"): 날짜 칸의 'Assertion failed in Wijmo: Date expected' 는 프로브가 빈 셀에 startEditing 을 부른 경로에서만 난다 —
//   실제 사용자 경로(더블클릭 → 20991231 입력)로 값이 날짜로 들어가면 편집 정상. 값이 안 바뀌면 그대로 화면 오류.
const dateEditorReallyWorks = async (n: Nscm, row: number, b: string, ee: string): Promise<boolean> => {
  if (!/Date expected/i.test(ee)) return false;
  const pg = n.page; const before = String((await probe.displayText(pg, row, b)) ?? '');
  const ty = await typeCell(n, row, b, '20991231').catch(() => ({ ok: false, how: '' }));
  const after = String((await probe.displayText(pg, row, b)) ?? '');
  const ok = ty.ok || /2099/.test(after);
  if (ok && before && before !== after) await typeCell(n, row, b, before.replace(/\D/g, '')).catch(() => undefined);
  return ok;
};
// 2026-11-07 T142: 스냅샷 행(_snap.spec 전용)은 규칙 묶음 판정이 덮지 않는다(_trace.spec 과 같은 계약)
const SNAP_IDS = new Set(rows.filter(r => /스냅샷/.test(r.target || '')).map(r => r.row_id));
const put = (row_id: string, result: Res['result'], evidence: string, tobe_ref = 'E2E @verify') => { if (SNAP_IDS.has(row_id)) return; results.push({ row_id, result, evidence: evidence.slice(0, 900), tobe_ref, cond: COND_HASH.get(row_id), mctx: mctxOf(), run: RUN_ID }); };
// D3 같은 조회는 한 번만(2026-11-29 개선안 20261129154319_VISION) — '실전송 건수(A1)' 시험이 기본 조회 뒤 읽은 값(calls/_grid_main.json)을 화면 조작이 없는 시험 4개(A8 기간 동적 컬럼, A3 합계 값, B8 Team 값 덤프, 그리드 표시 묶음)가 읽는다.
//   조건: 같은 실행 ID, 같은 계정, 기본 조회로 행이 나옴(조건을 바꾸지 않음), 60분 이내, 그 뒤 쓰기 시험 기록 없음. 하나라도 어긋나면 종전대로 화면에서 잰다.
//   판정이 PASS, NA 가 아니면 기록을 쓰지 않고 화면에서 다시 잰다(FAIL 캡처와 측정 맥락 유지). 끄기 = VERIFY_GRID_REUSE=0
type SumRead = { kind: string; shown: Record<string, number | null>; sums: Record<string, number>; rows: number; sumRows: number };
type SentinelRead = { hits: Record<string, number>; scanned: number; n: number };
type GridRead = { period: ReturnType<typeof periodOf> | null; sum: SumRead | null; team: unknown[] | null; sentinel: SentinelRead | null; label: string | null; visible: string[] | null };
type GridMain = { run: string; user: string; at: string; via: string; cols: string[]; rows: number; mctx?: Res['mctx']; read: GridRead };
const SUM_SRC = `(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c) return null;
      const num = v => { if (typeof v === 'number') return v; const t = String(v == null ? '' : v).replace(/,/g, '').trim(); return t !== '' && !isNaN(Number(t)) ? Number(t) : null; };
      const LABEL = /^(sum|total|합계|총계|소계|subtotal)$/i; const rows = []; const sumRows = [];
      for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (!d) continue; const isSum = Object.values(d).some(v => typeof v === 'string' && LABEL.test(v.trim())); (isSum ? sumRows : rows).push(d); }
      const cols = c.columns.map(k => k.binding).filter(Boolean); const sums = {}; for (const b of cols) { let t = 0; let any = false; for (const d of rows) { const v = num(d[b]); if (v != null) { t += v; any = true; } } if (any) sums[b] = t; }
      const shown = {}; let kind = '없음';
      if (c.columnFooters && c.columnFooters.rows.length) { kind = '푸터'; c.columns.forEach((k, i) => { if (!k.binding || !(k.binding in sums)) return; if (!k.aggregate || k.aggregate === 0) return; shown[k.binding] = num(c.columnFooters.getCellData(0, i, false)); }); }
      else if (sumRows.length === 1) { kind = '합계 행'; for (const b of Object.keys(sums)) { const v = num(sumRows[0][b]); if (v != null) shown[b] = v; } }
      return { kind, shown, sums, rows: rows.length, sumRows: sumRows.length }; })()`;
const TEAM_SRC = `(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; const N = Math.min(c.rows.length, 2000); for (let i = 0; i < N; i++) { const d = c.rows[i].dataItem; if (d && d.DEPT_ID !== undefined && d.ITEM_ID) { const tc = c.columns.getColumn('TEAM_NAME'); const u = { SCM_SITE_ID: d.SCM_SITE_ID, ITEM_ID: d.ITEM_ID, DEPT_ID: d.DEPT_ID }; if (tc && tc.visible !== false) u.TEAM_NAME = String(c.getCellData(i, tc.index, true) ?? ''); o.push(u); } } return o; })()`;
const SENTINEL_SRC = `(() => { const c = ${probe.CTL_SRC}; const hits = {}; let scanned = 0; if (!c) return { hits, scanned, n: 0 }; const R = Math.min(c.rows.length, 300); for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding) continue; for (let r = 0; r < R; r++) { scanned++; const t = String(c.getCellData(r, i, true) ?? '').trim(); if (t === '/') hits[x.binding] = (hits[x.binding] || 0) + 1; } } return { hits, scanned, n: c.rows.length }; })()`;
const COUNT_LABEL_SRC = `(() => { const m = /(Total|총)\\s*[:：]?\\s*[\\d,]+(\\s*\\/\\s*[\\d,]+)?/i.exec(document.body.innerText || ''); return m ? m[0] : ''; })()`;
const gridMain = (n: Nscm): GridMain | null => {
  if (process.env.VERIFY_GRID_REUSE === '0' || !RUN_ID || CL_SELFTEST) return null;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(DIR, 'calls', '_grid_main.json'), 'utf8')) as GridMain; const at = Date.parse(j.at || '');
    if (j.run !== RUN_ID || !j.user || j.user !== n.curUser || !(Number(j.rows) > 0) || j.via !== '기본 조회' || !j.read || !Array.isArray(j.cols) || !(Date.now() - at < 3_600_000)) return null;
    const kp = path.join(DIR, 'e2e_test_kind.jsonl'); if (!fs.existsSync(kp)) return null;
    for (const l of fs.readFileSync(kp, 'utf8').split('\n')) { if (!l.trim()) continue; const k = JSON.parse(l) as { write?: boolean; at?: string }; if (k.write && !(Date.parse(k.at || '') <= at)) return null; }
    return j;
  } catch { return null; }  // 기록 없음, 쓰는 중, 읽기 실패 = 종전대로 화면에서 잼
};
const reusable = (js: { result: string }[]) => js.length > 0 && js.every(j => j.result === 'PASS' || j.result === 'NA');
const putRead = (g: GridMain, row_id: string, result: Res['result'], evidence: string, tag: string) => { const n0 = results.length; put(row_id, result, `${evidence} · 같은 실행 A1 조회 기록(calls/_grid_main.json ${g.at})으로 판정`, tag); for (const x of results.slice(n0)) if (g.mctx) x.mctx = g.mctx; };
/* 2026-11-26 SCP0005: 소문자 섞인 컬럼(One_SEGMENT_COST)이 'O' 로 잘려 '현재 그리드에 없음' 해당없음 12행 → 대소문자 모두 */
const binding = (target: string) => (/^[^.]+\.([A-Za-z0-9_]+)/.exec(target) || [])[1] || '';
const pick = (pred: (r: Record<string, string>) => boolean) => rows.filter(pred);
// 2026-11-20 T500(SCP0028 V-04302ccf [DMF0049 결함 유형] 신규 입력 그리드 복사/붙여넣기·한글·자동완성·병합 셀): K3 행이지만 신규행 키 입력 항목이라 E6 시험이 잰다(K3 시험은 건너뜀)
const E6_IN_K3 = (x: Record<string, string>) => x.rule_id === 'K3' && x.source !== 'RULE_SCREEN' && /한글|자동완성|IME/.test(`${x.target} ${x.expected}`);
const NO_SAVE = !!process.env.VERIFY_NO_SAVE; const NO_SAVE_WHY = '[저장 미실행] VERIFY_NO_SAVE — 이 화면은 정리 정의(cleanup_spec)가 없어 사내 DB 실저장 검사를 하지 않았다(미측정)';
// 화면 안 탭(plan.mainSheets) — 1개 이하면 [''] (단일 시트 경로)
const nrmSheet = (t: string) => (t || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
// CR-100(2026-11-10 · T178) 대상 = TO-BE 메타 셀 팝업 컬럼(FPModal·FPTextModal) — eg_popup 이 쓰는 같은 메타 사본
const META_MODAL_COLS: Set<string> = (() => { try { const mj = JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'verify', '_parallel', 'E02', 'facts', `${ID}.meta.json`), 'utf8')) as { columns?: { COLUMN_NAME?: string; CELL_CONTROL_OBJECT_TYPE_CODE?: string }[] }; return new Set((mj.columns || []).filter(c => /FP(Text)?Modal/i.test(c.CELL_CONTROL_OBJECT_TYPE_CODE || '')).map(c => String(c.COLUMN_NAME || '').toUpperCase())); } catch { return new Set<string>(); } })();
const SHEET_LIST: string[] = (() => { try { const n = ((JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')).mainSheets || []) as { name: string }[]).map(x => x.name).filter(Boolean); return n.length > 1 ? n : ['']; } catch { return ['']; } })();
// 2026-10-30 WP1 동적(런타임) 컬럼 행 — 원장 note {"dyn":{"re","family"}} (ledger.py ← facts_dyncols). target 의 '<DYNAMIC:…>' 은 실행 시 정규식으로 실제 binding 을 고른다
const dynOf = (x: Record<string, string>): { re: string; family: string } | null => { try { const j = JSON.parse((x.note || '').replace(/\s\[잠금 해석 실패\].*$/s, '')); return j && j.dyn && j.dyn.re ? { re: j.dyn.re, family: j.dyn.family } : null; } catch { return null; } };
// 2026-10-30 WP2 계정 컨텍스트(화면 리터럴 없음) — plan.json accounts 의 로그인 계정 속성(admin·groups·tobeGroups) 으로 AS-IS GROUP 조건을 평가
const ACCOUNT = (process.env.E2E_ACCOUNT || CFG.defaultAccount || '').toLowerCase();
// 로그인 계정이 plan.accounts 에 없으면(기본 계정 ≠ 표본 계정 · 2026-10-30 SCP0111 v12: minyonglee1 이 jooyong026 만 담긴 plan 에 없어 admin=false 로 D1 PASS 오판) accounts.json 풀 → TO-BE 메타 user_group_user.csv 순으로 그룹을 찾고,
// 그래도 없으면 group 비움 + unknown=true → judgeCond 가 GROUP 규칙을 ERROR('계정 그룹 미확인') 로 낸다(PASS/FAIL 오판 금지)
const ACCT_CTX = loadAccountCtx(ID, ACCOUNT);
const isMainSheetCall = (sheet: string) => {
  try { const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); const ms: string[] = plan.mainSheets || (plan.mainSheet ? [plan.mainSheet] : []); if (ms.length) return ms.includes(sheet); } catch { /* plan 없음 */ }
  const first = (rows.find(r => r.source === 'SP' && /SEARCH/i.test(r.condition || '') && r.target) || {}).target || '';
  return !first || first.toLowerCase().includes((sheet || '').toLowerCase());
};

const searchedDiv = (body?: string) => { try { const j = JSON.parse(body || '{}'); const v = j.divisionId ?? j.data?.divisionId; return v == null ? '' : String(v); } catch { return ''; } };
// AS-IS 액션(guard·지역 변수 추적용) — 원장과 같은 화면 ID 의 Fact Pack
const ACTS_P = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv');
const ACTS = ID && fs.existsSync(ACTS_P) ? parseCsv(fs.readFileSync(ACTS_P, 'utf8')) : [];
// 2026-11-19 T341: AS-IS 화면 소스의 DeleteButton 빈 재정의 위치('파일:줄' · 없으면 '') — 병합 셀 Delete 판정 근거(mergecheck.emptyOverrideLine)
const asisNoDeleteAt = (): string => { for (const f of [...new Set(ACTS.map(z => z.file).filter(Boolean))]) { const rel = String(f).replace(/\\/g, '/'); const sp = [path.join(ROOT, 'GSCM', rel), path.join(ROOT, 'GSCM_20260512', rel)].find(q => fs.existsSync(q)); if (!sp) continue; const ln = emptyOverrideLine(fs.readFileSync(sp, 'utf8'), 'DeleteButton'); if (ln) return `${path.basename(sp)}:${ln} DeleteButton`; } return ''; };
const methodOf = (asisRef: string) => (/\.(\w+)(?:\s|$)/.exec(asisRef.split('·')[0].trim()) || [])[1] || '';
/**
 * 연쇄·cascade 의 원천 컬럼 — ① guard 체인('▸')의 가장 안쪽 'e.Column == …DefColumns.X' (바깥 'else of' 제외)
 *  ② 임의 변수와 컬럼 인덱스 비교 'i == …GetColumnIndex(DefColumns.X)' ③ guard 의 지역 변수(strX)를 같은 메서드에서 GetText/GetValue(…DefColumns.X) 로 세팅한 경우
 */
/** 2026-11-25 T568: 분기 문구가 컬럼 비교 중간에서 잘렸는지(GetColumnIndex(DefColumns.X) 를 끝까지 못 읽음) */
// 2026-11-27 개선안 20261127134521_SELF_2: 칸 상수는 DefColumns 밖(DefPack 등)도 읽는다(SCP0041 cs:834 DefPack.DATE_FORECAST_START) — 217·221·225 정규식
function condTruncated(seg: string): boolean { return /GetColumnInd|DefColumns|Def[A-Z]\w*\./.test(seg) && !/GetColumnIndex\(\s*Def[A-Z]\w*\.[A-Z0-9_]+/.test(seg.split('||').pop() || seg); }
function resolveSrc(condition: string, asisRef: string): string {
  const segs = condition.split('▸').map(s => s.trim());
  const inner = segs.filter(s => /e\.Column\s*==/.test(s) && !/^else of/.test(s)).pop() || '';
  const m1 = /e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![a-z])/.exec(inner); if (m1) return m1[1];
  // 2026-11-25 T568(SCP0005 C3 V-eab82e73 LT_VOYAGE): 가장 안쪽 분기 문구가 잘려('… if (e.Column == siMain.GetColumnInd') 컬럼을 못 읽으면 바깥 if 의 첫 컬럼(LT_ARRIVAL_INLAND)으로 넘어가
  //   다른 칸을 원천으로 잡았다 → 안쪽 분기가 컬럼 비교인데 못 읽으면 바깥으로 넘어가지 않고 빈 값(호출부가 '조건 문구 잘림' ERROR)
  if (inner && condTruncated(inner)) return '';
  const m2 = /\b\w+\s*==\s*\w+\.GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)(?![a-z])/.exec(segs.filter(s => !/^else of/.test(s)).join(' ')); if (m2) return m2[1];
  const meth = methodOf(asisRef);
  for (const v of new Set(condition.match(/\bstr[A-Z_][A-Za-z0-9_]*\b/g) || [])) {
    const a = ACTS.find(x => x.method === meth && x.target === v && /DefColumns\.[A-Z0-9_]+/.test(x.value + x.raw));
    const m3 = a && /DefColumns\.([A-Z0-9_]+)(?![a-z])/.exec(a.value + a.raw); if (m3) return m3[1];
  }
  // 2026-11-27 개선안 20261127134522_SELF(SCP0020 V-0f2962f0 cs:2680 대상 TACT_TIME): 같은 메서드 앞쪽 'if (…GetColumnIndex(DefColumns.X) != nCol) return;'(cs:2673)
  //   으로 원천 칸을 거른 형태를 못 읽어 '원천 컬럼 분기 해석 불가' 였다 → 이 행보다 앞 줄의 RETURN guard 에서 X 를 원천으로 쓴다(가장 가까운 줄)
  const ln = Number((/:(\d+)/.exec(asisRef) || [])[1] || 0);
  if (meth && ln) {
    const r4 = ACTS.filter(a => a.method === meth && a.kind === 'RETURN' && Number(a.line) > 0 && Number(a.line) < ln)
      .map(a => ({ n: Number(a.line), m: /GetColumnIndex\(\s*Def[A-Z]\w*\.([A-Z0-9_]+)\s*\)\s*!=\s*\w+/.exec(a.guard || '') }))
      .filter(z => z.m).sort((p, q) => q.n - p.n)[0];
    const m4 = r4 && r4.m; if (m4) return m4[1];
  }
  return '';
}
/**
 * 2026-11-27 개선안 20261127134521_SELF(SSP0023 V-11d3d2b7 cs:1602 · V-eefdeac8 cs:1076 · SSP0015 V-ab138d95 cs:9072 · SCP0037 V-3e69ded9 cs:805 · SSP0024 V-86f49ec4 cs:718):
 *   C3·C6 의 대상이 원천 칸 자신이면 종전엔 대상에서 원천을 빼 대상 0개 → '원천 컬럼 분기 해석 불가' 판정필요(이어서 W7 ERROR)였다.
 *   자기 칸 대입의 형태를 나눈다.
 *   paste = 메서드가 ClipboardPasted(붙여넣기 자기 칸 보정 · 편집기 측정 경로 없음)
 *   key   = 대입문 행 인자가 반복 변수(for (i < …RowCount))이고 조건에 키 비교(a == b)가 있음 → 같은 메서드에서 그 변수로 GetValue/GetText(i, …Def*.X) 를 읽은 칸 = 키 칸
 *   nokey = key 형태인데 키 칸을 못 읽음
 *   null  = 위 형태 아님(종전 처리)
 */
/**
 * 2026-11-27 개선안 20261127134521_SELF_2(DMF0042 cs:1810·1852 SetValue(e.Row, e.Column, …)): 원장 대상이 칸 이름이 아니고
 *   AS-IS 대입문 칸 인자가 변수면 그 변수 이름(원장이 guard 에서 칸을 정하지 못한 경우 · 칸 범위 조건 'MEASURE < e.Column' 등). 칸 이름이 있거나 변수를 못 읽으면 ''
 */
function targetVarCol(x: Record<string, string>): string {
  if ((x.target || '').split(',').some(t => /^[A-Z0-9_]+$/.test(t))) return '';
  const meth = methodOf(x.asis_ref || ''); const ln = (/:(\d+)/.exec(x.asis_ref || '') || [])[1] || '';
  const setTxt = /Set(?:Value|Text)\s*\(/.test(x.expected || '') ? x.expected : (ACTS.find(a => a.method === meth && a.line === ln && a.kind === 'GRID_SET') || { value: '' }).value;
  return (/(?:Set(?:Value|Text)\s*)?\(\s*[^,()]+,\s*([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\s*,/.exec(setTxt || '') || [])[1] || '';
}
type PeerShape = { kind: 'paste' | 'key' | 'nokey'; loop: string; key: string; lit?: string; litNeg?: boolean };
function peerShape(x: Record<string, string>, src: string): PeerShape | null {
  const meth = methodOf(x.asis_ref || '');
  if (/ClipboardPasted/i.test(meth)) return { kind: 'paste', loop: '', key: '' };
  const segs = (x.condition || '').split('▸').map(s => s.trim());
  const li = segs.findIndex(s => /^for\s*\(\s*\w+\s*<[^)]*RowCount\s*\)$/.test(s)); if (li < 0) return null;
  const loop = (/^for\s*\(\s*(\w+)/.exec(segs[li]) || [])[1] || '';
  // 대입문 행 인자: 원장 기대 문구의 SetValue/SetText 첫 인자 · 없으면(C6 기대 문구) AS-IS 액션의 같은 줄 대입문
  const ln = (/:(\d+)/.exec(x.asis_ref || '') || [])[1] || '';
  const setTxt = /Set(?:Value|Text)\s*\(/.test(x.expected || '') ? x.expected : (ACTS.find(a => a.method === meth && a.line === ln && a.kind === 'GRID_SET') || { value: '' }).value;
  const rowArg = (/(?:Set(?:Value|Text)\s*)?\(\s*(\w+)\s*,/.exec(setTxt || '') || [])[1] || '';
  if (!loop || rowArg !== loop) return null;
  const ki = segs.findIndex((s, i) => i > li && /^if\s*\(\s*\w+\s*==\s*\w+\s*\)$/.test(s)); if (ki < 0) return null;
  const reKey = new RegExp(`Get(?:Value|Text)\\(\\s*${loop}\\s*,\\s*\\w+\\.GetColumnIndex\\(\\s*Def\\w*\\.([A-Z0-9_]+)(?![a-z])`);
  const inMeth = ACTS.filter(a => a.method === meth);
  const scoped = inMeth.filter(a => new RegExp(`for \\(${loop} <`).test(a.guard || '') || /^for\s*\(/.test(a.target || ''));
  let key = '';
  for (const a of [...scoped, ...inMeth]) { const m = reKey.exec(`${a.target} ${a.value} ${a.raw}`); if (m && m[1] !== src) { key = m[1]; break; } }
  // 키 비교 뒤 'if (X == "lit")' 분기 = 전파가 그 값일 때만 일어남 → 입력 값으로 쓴다(else of 면 그 값이 아닌 값)
  let lit: string | undefined; let litNeg = false;
  for (const s of segs.slice(ki + 1)) { const m = /^(else of\s*)?\(?\s*(?:if\s*)?\(?\s*\w+\s*==\s*"([^"]*)"\s*\)?\s*\)?$/.exec(s); if (m) { lit = m[2]; litNeg = !!m[1]; } }
  return { kind: key ? 'key' : 'nokey', loop, key, lit, litNeg };
}
/**
 * 조회조건 라벨 → 그 항목의 콤보박스(2026-10-24 W1). 라벨은 정확 일치 → 접두 일치('Div' ↔ 'Division', 3자 이상) 순.
 * 라벨과 콤보가 같은 입력 항목인지 확인 — 가장 가까운 공통 조상에 콤보가 1개뿐이어야 한다(텍스트/팝업형 라벨이 옆 항목 콤보를 집던 오인 방지)
 */
async function findSearchBox(nscm: { visibleFirst: (l: import('@playwright/test').Locator, max?: number) => Promise<import('@playwright/test').Locator | null> }, p: import('@playwright/test').Page, name: string) {
  const area = (await nscm.visibleFirst(p.locator('[class*="searchArea"], [class*="SearchArea"]'))) || p.locator('body');
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let lab = await nscm.visibleFirst(area.getByText(new RegExp(`^\\s*\\*?\\s*${esc}\\s*\\.?\\s*\\*?\\s*$`, 'i')));
  let labText = name;
  if (!lab) {
    const n0 = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const texts = (await area.locator('label, span, div, p').evaluateAll(els => els.filter(e => e.children.length === 0 && (e as HTMLElement).offsetParent !== null)
      .map(e => (e.textContent || '').trim()).filter(t => t && t.length <= 40))).filter((t, i, a) => a.indexOf(t) === i);
    const hit = texts.find(t => { const n1 = t.toLowerCase().replace(/[^a-z0-9]/g, ''); return n1.length >= 3 && (n0.startsWith(n1) || n1.startsWith(n0)); });
    if (hit) { labText = hit; lab = await nscm.visibleFirst(area.getByText(hit, { exact: true })); }
  }
  // 2026-11-19 미검증 해소(SCP0028 조회조건 Valid 8행): TO-BE 명칭 변경 룰(label_alias.csv · CR-092 SCP·SSP 'Valid' → 'Active')이 있으면 바뀐 라벨로 찾는다.
  //   종전에는 AS-IS 라벨만 찾아 'Active' 칸을 못 찾고 B2·B3·B4·B6·G1·G7·H5 가 실행되지 않았다(명칭 일치 판정은 H5 · _trace 가 같은 별칭표로 함)
  if (!lab) { const al = aliasFor(name, VERIFY_ALIASES) || stdAlias(name); /* T434 기준표 표준 명칭 */ if (al) { const esc2 = al.tobe_label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); lab = await nscm.visibleFirst(area.getByText(new RegExp(`^\\s*\\*?\\s*${esc2}\\s*\\.?\\s*\\*?\\s*$`, 'i'))); if (lab) labText = al.tobe_label; } }
  if (!lab) return { box: null, labText, why: `조회조건 라벨 '${name}' 를 조회조건 영역에서 못 찾음 — 명칭 차이는 H5 행에서 판정` };
  let holder = lab.locator('xpath=ancestor::*[.//*[@role="combobox"]][1]');
  let n = await holder.locator('[role="combobox"]').count().catch(() => 0);
  // 2026-11-18 미검증 해소(SCP0096 Plant Site B1~B7·G7 6행): 조회조건 영역 클래스가 없으면 body 에서 찾는데, 열린 왼쪽 메뉴의 같은 이름 메뉴 항목('Plant Site')을
  //   먼저 집어 '콤보 2개'로 판정했다 → 메뉴(nav·aside)·그리드(wj-flexgrid) 안 글자는 건너뛰고, 보이는 같은 라벨 중 가장 가까운 조상에 콤보가 1개인 것을 고른다
  if (n !== 1) {
    const all = area.getByText(new RegExp(`^\\s*\\*?\\s*${labText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\.?\\s*\\*?\\s*$`, 'i'));
    const cnt = Math.min(await all.count().catch(() => 0), 12);
    for (let i = 0; i < cnt; i++) {
      const c = all.nth(i);
      const skip = await c.evaluate(e => !(e as HTMLElement).offsetParent || !!e.closest('nav, aside, [class*="sidebar"], [class*="Sidebar"], .wj-flexgrid')).catch(() => true);
      if (skip) continue;
      const h = c.locator('xpath=ancestor::*[.//*[@role="combobox"]][1]');
      const k = await h.locator('[role="combobox"]').count().catch(() => 0);
      if (k === 1) { holder = h; n = 1; break; }
    }
  }
  if (n !== 1) return { box: null, labText, why: `'${labText}' 항목에 콤보 없음(텍스트/팝업형 — 가장 가까운 콤보가 다른 항목 소속 ${n}개)` };
  return { box: holder.locator('[role="combobox"]').first(), labText, why: '' };
}

/** 콤보의 현재 선택 표시(칩·입력값) — AS-IS 실행 상태(앞 조건 선택값) 재현용 */
async function selectedOf(box: import('@playwright/test').Locator): Promise<string[]> {
  return box.evaluate(el => {
    const root = el.closest('.MuiAutocomplete-root') || el.parentElement || el;
    const clean = (t: string) => t.replace(/[​ ]/g, ' ').trim(); // 미선택(ALL) 표시는 제로폭 공백
    const chips = [...root.querySelectorAll('.MuiChip-label')].map(x => clean(x.textContent || '')).filter(Boolean);
    if (chips.length) return chips;
    const v = (el as HTMLInputElement).value ?? '';
    return clean(v) ? [clean(v)] : [clean((root as HTMLElement).innerText)].filter(Boolean);
  }).catch(() => [] as string[]);
}

/**
 * AS-IS 조건부 잠금 기대 평가 — 기대문 '잠금 when <guard> | 해제 when <guard> …' 중 그리드 행 값으로 계산 가능한 절만 평가한다.
 *  평가 가능: GetText/GetValue(<행>, …DefColumns.X)…(==|!=) "V"  ·  'else of (…)' = 부정. 그 밖(지역 변수·룩업 dr[…])은 평가하지 않는다(추측 금지)
 *  반환: { locked, by } — 평가 가능한 절이 서로 모순이면 null
 */
async function evalCondLock(expected: string, rowVal: (col: string) => Promise<string>): Promise<{ locked: boolean; by: string } | null> {
  const clauses = expected.replace(/^조건부\s*—\s*/, '').split(' | ').map(s => s.trim());
  const res: { locked: boolean; by: string }[] = [];
  for (const cl of clauses) {
    const m = /^(잠금|해제) when (.*)$/.exec(cl); if (!m) continue;
    const neg = /^else of/.test(m[2]);
    const g = /Get(?:Text|Value)\(\s*[\w.+\s-]+,\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])\s*\)\s*\)(?:\.ToString\(\))?\s*(==|!=)\s*"([^"]*)"/.exec(m[2]);
    if (!g) continue;
    const v = (await rowVal(g[1])).trim();
    let hold = g[2] === '==' ? v === g[3] : v !== g[3]; if (neg) hold = !hold;
    if (hold) res.push({ locked: m[1] === '잠금', by: `${g[1]}='${v}' ${neg ? 'not ' : ''}${g[2]} '${g[3]}'` });
  }
  if (!res.length) return null;
  return res.every(r => r.locked === res[0].locked) ? res[0] : null;
}

test.describe(`정합검증 ${ID} @verify`, () => {
  test.describe.configure({ retries: 0 }); // 테스트끼리 독립 — 한 테스트 실패가 다른 판정을 막지 않게(serial 금지)
  test.skip(!ID || !rows.length, `VERIFY_ID 없음 또는 원장 없음: ${LEDGER}`);
  // P7(b) 2026-11-06: 필수 조건 자동 채움(nscm.search 가 '필수 입력' 알림을 후보로 채워 넘긴 것)을 모아 원장 행에 기록 — 기본값·ALL 처리 결함을 우회해 PASS 로 만들지 않게
  const REQ_NOTES = new Set<string>();
  // 2026-11-20 작업 재개(R3): 필수 조건 자동 채움 기록을 시험마다 같은 실행 공용 파일(_req_notes_<RID>.json)에 더한다, 프로세스가 끊겨도 앞 시험 기록이 남고, 다시 돈 실행이 이어서 모은다
  const REQ_FP = path.join(DIR, `_req_notes_${RUN_ID || 'run'}.json`);
  const saveReqNotes = () => { if (!ID || CL_SELFTEST || !REQ_NOTES.size) return; withFileLock(REQ_FP, () => { const cur: string[] = fs.existsSync(REQ_FP) ? JSON.parse(fs.readFileSync(REQ_FP, 'utf8')) : []; const all = [...new Set([...cur, ...REQ_NOTES])]; if (all.length !== cur.length) fs.writeFileSync(REQ_FP, JSON.stringify(all), 'utf8'); }); };
  const reqNotesAll = (): string[] => { try { return [...new Set([...(fs.existsSync(REQ_FP) ? JSON.parse(fs.readFileSync(REQ_FP, 'utf8')) as string[] : []), ...REQ_NOTES])]; } catch { return [...REQ_NOTES]; } };
  test.afterEach(({ nscm }) => { for (const n of ((nscm as unknown as { requiredNotes?: string[] } | null)?.requiredNotes || [])) REQ_NOTES.add(n); try { saveReqNotes(); } catch (e) { console.log(`[req_notes] 기록 실패: ${String(e).slice(0, 120)}`); } });  // 2026-11-13 점검: 로그인 픽스처가 시간 초과로 없으면 nscm = null, 종전엔 여기서 TypeError 가 겹쳐 났다(11-13 SCP0104, SSP0020, SSP0021 8회)
  test.afterEach(() => { try { flush(); } catch (e) { console.log(`[flush] 테스트 뒤 결과 기록 실패: ${String(e).slice(0, 120)}`); } try { flushRt(); } catch (e) { console.log(`[flushRt] 테스트 뒤 콤보 실측 기록 실패: ${String(e).slice(0, 120)}`); } });  // 2026-11-20 작업 재개(R3): 콤보 실측(combo_runtime.json)도 시험마다 같은 실행 병합(종전 = 프로세스 끝 1회, 끊기면 사라짐)  // 2026-11-12 T270: 테스트마다 결과를 파일에, 뒤 테스트가 멈춰 작업자가 죽어도 앞 결과가 남는다(DMF0005 608행 소실)
  // 2026-11-20 D1: 나눠 실행(E2E_SHARD)이면 작업자마다 본 시험이 달라 이 프로세스의 REQ_NOTES 만으로 판정할 수 없다 → 같은 실행 공용 파일에 모으고 판정은 run_verify 가 모든 작업자가 끝난 뒤 한다(finalize_req_notes · 같은 문구)
  // 2026-11-20 작업 재개(R3): 판정은 같은 실행 공용 파일 전체(앞 작업자, 끊기기 전 프로세스 포함)로 한다. 전체 실행은 E2E 가 끝난 뒤 run_verify 가 같은 문구로 다시 확정(e2e_shard.finalize_req_notes)
  test.afterAll(() => { if (process.env.E2E_SHARD) { saveReqNotes(); flush(); flushRt(); return; } const notes = reqNotesAll(); const rq = pick(y => y.source === 'RULE_SCREEN' && /필수 조건 자동 채움/.test(y.target))[0]; if (rq) put(rq.row_id, notes.length ? '판정필요' : 'PASS', notes.length ? `[필수 조건 자동 채움 ${notes.length}건, 검사기가 우회한 필수 알림] ${notes.slice(0, 5).join(' | ')} → 그 조건의 기본값(ALL 등), 필수 처리가 결함인지 사람 판정` : '필수 조건 자동 채움 0건, 조회가 기본값으로 바로 됨'); flush(); flushRt(); });

  // 2026-10-30 테스트결과서: 이 테스트에서 FAIL 로 기록한 행이 있으면 테스트 종료 시점 화면을 저장하고 행 ↔ 파일 색인을 남긴다(Doc/verify/<ID>/e2e/shots/).
  //   판정에는 영향 없음(캡처 실패는 삼킨다) · 스펙별 색인 파일(index_verify.json)로 병렬 워커 간 쓰기 충돌을 피한다 · 캡처는 '종료 시점' 이라 실패 순간과 다를 수 있음을 색인 note 에 남긴다.
  let shotMark = 0;
  test.beforeEach(({ nscm }) => { CUR.nscm = nscm; shotMark = results.length; });
  test.afterEach(async ({ page }, testInfo) => {
    const fails = results.slice(shotMark).filter(r => r.result === 'FAIL');
    if (!fails.length) return;
    try {
      const dir = path.join(DIR, 'e2e', 'shots'); fs.mkdirSync(dir, { recursive: true });
      const slug = testInfo.title.replace(/[^\w가-힣]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'test';
      const file = `verify_${slug}.png`;
      await page.screenshot({ path: path.join(dir, file), fullPage: false, timeout: 15_000 });
      const idxP = path.join(dir, 'index_verify.json');
      withFileLock(idxP, () => {  // 2026-11-20 D1 동시 실행 잠금
      const idx: Record<string, unknown> = fs.existsSync(idxP) ? JSON.parse(fs.readFileSync(idxP, 'utf8')) : {};
      for (const r of fails) idx[r.row_id] = { file, test: testInfo.title, at: new Date().toISOString().slice(0, 19).replace('T', ' '), note: '테스트 종료 시점 화면(실패 순간과 다를 수 있음)' };
      fs.writeFileSync(idxP, JSON.stringify(idx, null, 1), 'utf8'); });
    } catch { /* 캡처 실패는 판정에 영향 없음 */ }
  });

  test('조회 전 버튼 전제조건(D4) · 화면 진입 다국어(I2)', async ({ nscm }) => {
    test.setTimeout(180_000);
    const p = nscm.page;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of pick(x => x.method.includes('E2E'))) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await p.waitForTimeout(2_500);
    const untr = await nscm.untranslatedTexts();
    for (const x of pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'I2'))
      put(x.row_id, untr.length ? 'FAIL' : 'PASS', untr.length ? `진입 화면 '_' 폴백 노출 ${untr.length}건: ${untr.join(' / ')}` : '진입 화면 \'_\' 폴백 0');
    for (const x of pick(x => x.rule_id === 'D4' && x.condition === '조회 전 실행')) {
      const btn = (/^(\w+?)Button/.exec(x.target) || [])[1] || 'Insert';
      // 2026-11-20 T441(SCP0028 V-b48e5d97 'Delete 조회 전 프로브 미구현'): 조회 전 툴바 Delete(F9) — 기대(AS-IS 분기 불충족 = 무동작) = 행 수·D 표시 변화 0 · 쓰기 요청 0.
      //   화면 단추 'Delete'(일괄삭제 팝업)는 누르지 않는다(toolbarButton · T430). 쓰기 요청은 막아 DB 무변경
      if (btn === 'Delete') {
        if (!(await nscm.subButtonVisible('Delete'))) { put(x.row_id, '판정필요', 'Delete 버튼 비노출(권한) — 계정 바꿔 재실행'); continue; }
        const blk = await probe.blockWrites(p); const c0 = nscm.calls.length; const n0 = await probe.rowCount(p).catch(() => -1);
        await (await nscm.toolbarButton('Delete')).click({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000);
        const alertD = await nscm.alertText(); if (alertD) await nscm.clearDialogs();
        const n1 = await probe.rowCount(p).catch(() => -1); const dRows = await p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c) return -1; let k = 0; for (const r of c.rows) { const d = r.dataItem; if (d && d.CRUD_TYPE === 'D') k++; } return k; })()`).catch(() => -1) as number;
        const writes = blk.st.n + nscm.calls.slice(c0).filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn)).length; await blk.off();
        put(x.row_id, writes ? 'FAIL' : (n0 < 0 || n1 < 0 || dRows < 0) ? 'ERROR' : (n1 !== n0 || dRows > 0) ? 'FAIL' : 'PASS', `조회 전 툴바 Delete: 행 ${n0}→${n1} · D 표시 ${dRows} · 쓰기 요청 ${writes}${alertD ? ` · 알림 '${alertD.slice(0, 80)}'` : ''}${n0 < 0 || n1 < 0 || dRows < 0 ? ' · [측정 경로 없음] 그리드 상태를 읽지 못함' : ''} (기대: ${x.expected.slice(0, 120)})`);
        continue;
      }
      if (btn !== 'Insert') { put(x.row_id, '판정필요', `${btn} 조회 전 프로브 미구현`); continue; }
      const before = await probe.newRowCount(p);
      if (!(await nscm.subButtonVisible('Insert'))) { put(x.row_id, '판정필요', 'Insert 버튼 비노출(권한) — 계정 바꿔 재실행'); continue; }
      await nscm.clickInsert({ timeout: 10_000 }); await p.waitForTimeout(1_000);
      const alert = await nscm.alertText(); if (alert) await nscm.clearDialogs();
      const after = await probe.newRowCount(p);
      put(x.row_id, after > before ? 'FAIL' : 'PASS', `조회 전 Insert: 신규행 ${before}→${after}${alert ? ` · 알림 '${alert.slice(0, 80)}'` : ''} (기대: ${x.expected.slice(0, 120)})`);
    }
  });

  // 다중 탭 화면은 시트마다 이 테스트를 돌린다(2026-10-31 SCP0041) — 첫 시트 = 전체 행 · 그 뒤 시트 = 그 시트의 COLUMN 행만
  for (const [SHEET_I, SHEET_NAME] of SHEET_LIST.entries()) test(`그리드 컬럼 프로브${SHEET_I ? ` [탭 ${SHEET_NAME}]` : ''} — 표시(A5)·기존행/신규행 편집(D1)·입력 후 재편집·콤보 후보(B1·B2)·숫자(E1)·날짜(E2)·다국어(I2)`, async ({ nscm }) => {
    const __T0 = Date.now(); const lap = (tag: string) => console.log(`[lap] ${tag} ${Math.round((Date.now() - __T0) / 1000)}s`);
    test.setTimeout(900_000);
    const p = nscm.page;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) return;
    const sheetCols = rows.filter(z => z.source === 'COLUMN' && SHEET_LIST.length > 1 && nrmSheet(z.target.split('.')[0]) === nrmSheet(SHEET_NAME));
    // 2026-11-16 SCP0104: 팝업 안 그리드 시트(LINE·SOP_MODEL_*) — 팝업을 열고 그 그리드로 잰다. 팝업을 닫지 않도록 이 테스트에서는 대화상자 정리를 끈다
    const popNav = sheetNav(ID, SHEET_NAME) as { popup?: string; base?: string } | null; const isPop = !!(popNav && popNav.popup && popNav.base);
    if (isPop) { const op = await openSheetPopup(nscm, SHEET_NAME); if (!op.ok) { for (const z of sheetCols) put(z.row_id, 'ERROR', `[측정 경로 누락] 팝업 시트 '${SHEET_NAME}' 열기 실패 — ${op.how}`); return; } console.log(`[시트] ${SHEET_NAME} = 팝업 '${popNav!.popup}' 안 그리드 · ${op.how}`); (nscm as unknown as { clearDialogs: () => Promise<void> }).clearDialogs = async () => undefined; if (!(await probe.pickGridBySheet(p, SHEET_NAME).catch(() => false))) { const want = [...new Set(sheetCols.map(z => z.target.split('.').pop() || '').filter(t => /^[A-Z0-9_]+$/.test(t)))].slice(0, 4); await probe.pickGridBySheet(p, null).catch(() => undefined); await probe.pickGrid(p, want).catch(() => undefined); } }
    else if (!isPop && isDrillSheet(ID, SHEET_NAME)) { if (!(await clickSheetTab(nscm, SHEET_NAME))) { const dsrc = ((sheetNav(ID, SHEET_NAME) as { drill?: { src?: string } } | null)?.drill?.src) || ''; for (const z of sheetCols) put(z.row_id, 'ERROR', `[측정 경로 누락] 상세 시트 '${SHEET_NAME}' 드릴 진입 실패(메인 그리드 행·칸 더블클릭 뒤 시트 그리드 없음 · AS-IS ${dsrc}) — 다른 그리드에서 재지 않음`); return; } }  // T662: 드릴 시트는 Division 재시도 없이 한 번
    else if ((SHEET_I > 0 || !!sheetNav(ID, SHEET_NAME)) /* 2026-11-16: 시트 이동 사실이 있는 화면은 첫 시트도 조건·탭을 맞춘다(SCP0104 첫 시트 ASSEMBLY = Operation group Cell) */ && !(await clickSheetTab(nscm, SHEET_NAME))) { /* 특정 Division 에서만 열리는 시트(DMF0005 Purchase = Div 40 외) — 다른 Division 에서 다시 시도(2026-11-02 218행 미측정) */ let opened = false; const cb0 = p.getByRole('combobox').first(); if (await cb0.isVisible().catch(() => false)) { await cb0.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); const ds = (await p.getByRole('option').allInnerTexts().catch(() => [] as string[])).map(t => t.trim().split(/\s/)[0]).filter(t => t && !/^(select|all)$/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); for (const d of ds.slice(0, 6)) { if (!(await nscm.setDivision(d).catch(() => false))) continue; await p.waitForTimeout(800); await nscm.clearDialogs(); if (await clickSheetTab(nscm, SHEET_NAME)) { opened = true; console.log(`[시트] ${SHEET_NAME} = Division ${d} 에서 열림`); await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs(); break; } } } if (!opened) { /* 2026-11-10 T177: 탭이 없어도 이 시트 컬럼을 가진 그리드가 이미 보이면 그 그리드가 이 시트다(단일 그리드 화면에 AS-IS 팝업 내부 시트가 메인 시트로 섞인 경우 — SSP0024 'Project' · 161행 미측정) */ const wantC = [...new Set(sheetCols.map(z => z.target.split('.').pop() || '').filter(t => /^[A-Z0-9_]+$/.test(t)))]; const hitN = await p.evaluate(`(() => { const want = ${JSON.stringify(wantC)}; let n = 0; for (const e of [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null)) { const c = e['$WJ-CTRL']; if (!c) continue; n = Math.max(n, want.filter(b => { const x = c.columns.getColumn(b); return x && x.visible !== false; }).length); } return n; })()`).catch(() => 0) as number; if (wantC.length && hitN * 2 >= wantC.length) { opened = true; console.log(`[시트] ${SHEET_NAME} 탭 없음 — 보이는 그리드가 이 시트 컬럼 ${hitN}/${wantC.length} 보유 → 그 그리드로 측정`); } } if (!opened) { for (const z of sheetCols) put(z.row_id, 'ERROR', `[측정 경로 누락] 탭 '${SHEET_NAME}' 전환 실패(Division 순회 포함) — 이 시트 컬럼 미측정`); return; } } if (SHEET_I > 0 && !isPop) { const wantCols = [...new Set(sheetCols.map(z => z.target.split('.').pop() || '').filter(t => /^[A-Z0-9_]+$/.test(t)))]; const best = await p.evaluate(`(() => { const want = ${JSON.stringify(wantCols)}; const els = [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null); let top = null, n = -1; for (const e of els) { const c = e['$WJ-CTRL']; if (!c) continue; const hit = want.filter(b => { const x = c.columns.getColumn(b); return x && x.visible !== false; }); if (hit.length > n) { n = hit.length; top = hit.slice(0, 4); } } return top; })()`).catch(() => null) as string[] | null; if (best && best.length) await probe.pickGrid(p, best).catch(() => undefined); }
    const isDrill = !isPop && isDrillSheet(ID, SHEET_NAME);  // T662: 드릴로 채운 상세 시트 — 다시 조회하면 상세 그리드가 비므로 조회·행 확보를 건너뛴다
    const calls = isPop || isDrill ? ([] as Awaited<ReturnType<typeof nscm.search>>) : await nscm.search();
    // search() 는 첫 call-proc 만 기다린다 — 보조 조회(예 countryCity)가 먼저 오면 본 조회 전이다. 그리드에 행이 찰 때까지(최대 120s) 대기
    if (!isPop && !isDrill) { await probe.waitRows(p);  // 시간 상한 120s(2026-10-29 횟수 상한 → 시간 상한)
    await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);
    await nscm.clearDialogs();
    { const er = await ensureRows(nscm, 3, ID); if (er.via !== '기본 조회') console.log(`[ensureRows] ${er.via}`); } }  // 기본 조회 0행이면 Division·기간 대안 조회(2026-10-31 SCP0041)
    // 2026-11-26 T661(SSP0015·SSP0021·SSP0023·SSP0060 D1 '[조건 평가 불가] COL(ERP_STATUS) 없음' 159행): 탭을 바꿔도 그리드 프로브가 첫 보이는 그리드(메인)를 재서
    //   상세 시트(Shipment Confirm Detail 등 · 메인 기간 칸 더블클릭으로 채워짐) 칸의 잠금 규칙을 메인 행 값으로 계산했다. 보이는 그리드의 시트를 확정할 수 있으면
    //   그 시트 그리드를 골라 재고, 그 시트 그리드가 화면에 없으면 이 시트 칸은 다른 그리드에서 재지 않고 측정 경로 누락(미검증)으로 둔다. 시트 이름을 못 읽는 화면은 종전대로
    let sheetMiss = '';
    if (SHEET_LIST.length > 1 && !isPop) { const gs = await gridSheetsResolved(p, ID).catch(() => [] as { sheet: string; cols: string[]; how: string }[]); const known = gs.filter(g => g.sheet); if (known.some(g => nShId(g.sheet) === nShId(SHEET_NAME))) await pickSheetGrid(p, ID, SHEET_NAME).catch(() => undefined); else if (known.length && known.length === gs.length) sheetMiss = known.map(g => g.sheet).join(' / '); }  // 시트 확정 = T203 sheetid(props 시트 이름 → TO-BE 메타 칸 구성) · 미확정 그리드가 있으면 종전대로
    if (sheetMiss) { for (const z of sheetCols) put(z.row_id, 'ERROR', `[측정 경로 누락] 시트 '${SHEET_NAME}' 그리드가 화면에 없음(보이는 그리드 시트: ${sheetMiss.slice(0, 80)}) — 다른 시트 그리드에서 재지 않음 · 이 시트 진입 경로(상세 그리드 드릴 등) 필요`); console.log(`[시트] '${SHEET_NAME}' 그리드 없음 → 칸 ${sheetCols.length}행 측정 경로 누락`); if (SHEET_I > 0) return; }
    // 이 테스트가 재는 행: COLUMN 은 지금 탭의 시트만 · 그 밖의 행은 첫 시트 실행에서만
    const pick = (pred: (r: Record<string, string>) => boolean) => rows.filter(z => pred(z) && !(sheetMiss && z.source === 'COLUMN' && nrmSheet(z.target.split('.')[0]) === nrmSheet(SHEET_NAME)) && (SHEET_LIST.length < 2 || (z.source === 'COLUMN' ? nrmSheet(z.target.split('.')[0]) === nrmSheet(SHEET_NAME) || !SHEET_LIST.some(n => nrmSheet(n) === nrmSheet(z.target.split('.')[0])) && SHEET_I === 0 : SHEET_I === 0)));
    const div = searchedDiv([...nscm.calls].reverse().find(c => /SEARCH/i.test(c.btn) && /divisionId/.test(c.body || ''))?.body ?? calls[0]?.body);
    // 2026-11-26 T673: 조회 요청 본문(최상위 + data 아래 키) — AS-IS 조회조건 컨트롤 비교 SRCH(cboBucketType)=="DAILY" 를 평가(condeval.ts)
    const srchBody: Record<string, unknown> = (() => { try { const j = JSON.parse([...nscm.calls].reverse().find(c => /SEARCH/i.test(c.btn) && /divisionId/.test(c.body || ''))?.body ?? calls[0]?.body ?? '{}') as Record<string, unknown>; const d = (j && typeof j.data === 'object' && j.data) ? j.data as Record<string, unknown> : {}; return { ...j, ...d }; } catch { return {}; } })();
    const vis = (await probe.visibleBindings(p)) || [];
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'A5')) {
      const b = binding(x.target); const wantHidden = /VISIBLE_FLAG 'N'/.test(x.expected);
      const shown = vis.includes(b);
      put(x.row_id, wantHidden === shown ? 'FAIL' : 'PASS', `${b} 화면 표시=${shown ? 'Y' : 'N'} (기대 ${x.expected.slice(0, 80)})`);
    }
    lap('기존행 편집(D1)');
    // 기존행 편집 — 편집 가능 여부는 H2(셀 색) 판정에 재사용
    let ex = await probe.findRow(p, 'existing');
    const editEx = new Map<string, boolean>(); const editNew = new Map<string, boolean>();
    // 동적 컬럼 대표 binding(패밀리별 1회): 값이 있는 행이 하나라도 있는 binding 우선 — 없으면 첫 일치 binding(2026-10-30 WP1)
    const dynPick = new Map<string, { b: string; valueRow: number | null; emptyRow: number | null; all: string[] }>();
    const resolveDyn = async (x: Record<string, string>): Promise<{ b: string; valueRow: number | null; emptyRow: number | null; all: string[] } | null> => {
      const d = dynOf(x); if (!d) return null;
      if (dynPick.has(d.family)) return dynPick.get(d.family)!;
      const all = await probe.dynColumns(p, d.re);
      let chosen = all[0] || ''; let valueRow: number | null = null; let emptyRow: number | null = null;
      for (const b of all) {
        const vr = await probe.findRowsByValue(p, `d => d[${JSON.stringify(b)}] != null && String(d[${JSON.stringify(b)}]) !== ''`, 1);
        if (vr.length) { chosen = b; valueRow = vr[0]; const er = await probe.findRowsByValue(p, `d => d[${JSON.stringify(b)}] == null || String(d[${JSON.stringify(b)}]) === ''`, 1); emptyRow = er.length ? er[0] : null; break; }
      }
      if (chosen) { const uf = await probe.unfreezeIfNeeded(p, chosen); if (uf?.did) console.log(`[dyn] ${chosen}: 고정 ${uf.n}컬럼(${uf.fw}px) ≥ 가시 폭 ${uf.cw}px → 측정 동안 고정 해제`); }
      const r = { b: chosen, valueRow, emptyRow, all }; dynPick.set(d.family, r); return r;
    };
    const bindingOf = async (x: Record<string, string>) => { const d = await resolveDyn(x); return d ? d.b : binding(x.target); };
    const dynTag = (x: Record<string, string>, dp: { b: string; all: string[] } | null) => (dp ? `동적 ${dynOf(x)?.family} → 대표 ${dp.b}(${dp.all.length}개 중)` : '');
    // AS-IS 조건부 잠금(RULES JSON) 평가 — 규칙에 걸리는 행·안 걸리는 행을 각각 최대 2개 골라 모두 측정한다(2026-10-30 WP2 · 행 0 하나만 보던 T11)
    const authEdit = await nscm.subButtonVisible('Save');  // 2026-11-12 T264: AS-IS 편집 권한 플래그(AUTH) 문맥 — 이 계정에 저장 권한(Save 버튼)이 있는가
    const judgeCond = async (x: Record<string, string>, b: string, rules: NonNullable<ReturnType<typeof parseRules>>, where: string, candRows: number[], selfCol: string): Promise<boolean | null> => {
      const want = new Map<number, { editable: boolean; by: string }>(); const errs: string[] = [];
      if (ACCT_CTX.unknown && JSON.stringify(rules).includes('GROUP')) { put(x.row_id, 'ERROR', `[계정 그룹 미확인] ${where} ${b}: 로그인 계정 '${ACCOUNT}' 의 그룹을 plan.accounts·accounts.json·user_group_user.csv 어디서도 찾지 못해 AS-IS GROUP 조건을 평가할 수 없음 — 측정 보류(PASS/FAIL 오판 금지 · 검사기 입력 결함)`); return null; }
      /* 2026-11-26 T668(checker_defect_scan K5 SCP0020 '신규행 LANE_QTY: COL(OPERATION_GROUP_ID) 없음'): 신규행은 비운 칸의 키가 행 데이터에 없다.
         그 칸이 그리드 칸(숨김 포함)이거나 다른 행 데이터에 있는 필드면 AS-IS GetText 처럼 빈 문자열로 평가한다. 어디에도 없는 필드만 평가 불가로 남긴다 */
      const knownCols = new Set<string>([...((await probe.allBindings(p)) || []), ...((await probe.dataKeys(p)) || [])]);
      for (const r of candRows) {
        const item = await probe.rowItem(p, r); if (!item) continue;
        const ctx: CondCtx = { ...ACCT_CTX, div, self: selfCol, col: (n: string) => (n in item ? item[n] : knownCols.has(n) ? '' : null), search: srchBody, auth: authEdit, sheet: (/^(.+?)\.[A-Z0-9_<]/.exec(x.target || '') || [])[1] /* T264: 원장 대상 '시트.컬럼' 의 시트 · 없으면 SHEET 원자는 평가 불가 */ };
        const ev = evalRules(rules, ctx);
        if ('error' in ev) { errs.push(`r${r}: ${ev.error}`); continue; }
        want.set(r, ev);
      }
      if (!want.size) { put(x.row_id, 'ERROR', `[조건 평가 불가] ${where} ${b}: AS-IS 조건부 잠금 규칙을 행 값으로 평가하지 못함 — ${errs.slice(0, 2).join(' · ') || '행 없음'} (계정 ${ACCOUNT} 그룹 ${ACCT_CTX.group.join('/') || '-'} admin=${ACCT_CTX.admin})`); return null; }
      // 기대가 갈리는 행을 우선(편집 가능 기대 ≤2 · 잠금 기대 ≤2)
      const picks = [...want.entries()]; const yes = picks.filter(([, v]) => v.editable).slice(0, 2); const no = picks.filter(([, v]) => !v.editable).slice(0, 2);
      const ev: string[] = []; let fail = false; let firstE: boolean | null = null;
      for (const [r, w] of [...yes, ...no]) {
        await probe.editorErrors(p).catch(() => [] as string[]);  // 앞 단계 잔여 예외 비움
        let e = await probe.editable(p, r, b); if (e == null) continue; if (firstE == null) firstE = e;
        // 2026-11-18 SCP0111 사용자 판정(V-8c320f28 등 '오류 아님'): 편집기는 안 열려도 더블클릭 입력 팝업이 열리는 칸 = 편집 가능(CR-072)
        let popN = ''; if (e === false && w.editable) { const pt = await probe.popupOnDblclick(p, r, b); if (pt) { e = true; popN = `(더블클릭 입력 팝업 '${pt}' 열림 · CR-072)`; } }
        const ok = e === w.editable; if (!ok) fail = true;
        ev.push(`r${r} 편집=${e}${popN} / AS-IS ${w.editable ? '편집 가능' : '잠금'}(${w.by.slice(0, 90)}) ${ok ? 'OK' : 'NG'}`);
        { let ee = await editorErrOf(p, b); if (ee && await dateEditorReallyWorks(nscm, r, b, ee)) { ev.push(`r${r} 날짜 편집기: 프로브(startEditing 빈값)에서만 'Date expected' — 실제 더블클릭·입력 정상(T108)`); ee = ''; } if (ee) { fail = true; ev.push(`[화면 오류] r${r} 편집기 생성 중 오류 — ${ee}`); } }  // T60·사용자 지시 11-06: Wijmo assert 는 오류 항목(실제 경로로 재확인한 날짜 칸 제외)
      }
      if (!ev.length) { put(x.row_id, 'NA', `${where} ${b}: 현재 그리드에 없음 — 표시 여부는 A5`); return null; }
      put(x.row_id, fail ? 'FAIL' : 'PASS', `${where} ${b}: ${ev.join(' · ')}${errs.length ? ` · 평가 불가 행 ${errs.length}` : ''} (계정 ${ACCOUNT} 그룹 ${ACCT_CTX.group.join('/') || '-'} admin=${ACCT_CTX.admin}[${ACCT_CTX.src}] · 조회 Div '${div}')${fail ? ' — AS-IS 잠금 조건(계정 그룹·Division·행 값)과 TO-BE 편집 가능 여부가 다름(FE editLock/beginningEdit · 메타 INPUT_TP_CD 확인)' : ''}`);
      return firstE;
    };
    const condRowsFor = async (rules: NonNullable<ReturnType<typeof parseRules>>, b: string, dp: { valueRow: number | null; emptyRow: number | null } | null): Promise<number[]> => {
      // 후보 행: 규칙에 등장하는 컬럼 값이 서로 다른 행들 + (동적) 값 있는 행/빈 행 — 최대 12행
      const cols = ruleColumns(rules); const seen = new Set<string>(); const out: number[] = [];
      const n = Math.min(await probe.rowCount(p), 120);
      for (let r = 0; r < n && out.length < 12; r++) {
        const item = await probe.rowItem(p, r); if (!item) continue;
        const sig = cols.map(c => item[c] ?? '').join('|') + '|' + ((item[b] ?? '') === '' ? 'E' : 'V');
        if (seen.has(sig)) continue; seen.add(sig); out.push(r);
      }
      if (dp) for (const r of [dp.valueRow, dp.emptyRow]) if (r != null && !out.includes(r)) out.push(r);
      return out.length ? out : (ex ? [ex.row] : []);
    };
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'D1' && x.condition === '기존행')) {
      const dp = await resolveDyn(x); const b = dp ? dp.b : binding(x.target);
      if (!ex) { put(x.row_id, 'ERROR', `조회 결과 0행 — 기존행 프로브 불가 (조회 Div '${div}')`); continue; }
      if (dp && !dp.b) { put(x.row_id, 'ERROR', `[측정 경로 누락] 동적 컬럼(/${dynOf(x)?.re}/) binding 0 — 조회 기간·피벗 컬럼 생성 확인`); continue; }
      const rules = parseRules(x.expected);
      if (rules) {
        const e = await judgeCond(x, b, rules, `기존행${dp ? ' ' + dynTag(x, dp) : ''}`, await condRowsFor(rules, b, dp), b);
        if (e != null) editEx.set(b, e);
        // 규칙에 SELF~"regex"(동적 binding 접두 조건)가 있으면 그 접두에 맞는 binding 도 대표로 판정 — 대표가 D_ 일자 컬럼이면 M_/W_ 합계 컬럼 잠금은 측정되지 않는다(2026-10-31 SCP0096)
        if (dp) {
          const pats = [...new Set(rules.flatMap(r => [...r.g.matchAll(/SELF~"([^"]+)"/g)].map(mm => mm[1])))];
          for (const pat of pats) { let rx: RegExp | null = null; try { rx = new RegExp(pat); } catch { rx = null; } if (!rx || rx.test(b)) continue;
            const b2 = dp.all.find(z => rx!.test(z)); if (!b2) continue;
            await probe.unfreezeIfNeeded(p, b2).catch(() => null);
            await judgeCond(x, b2, rules, `기존행 ${dynTag(x, dp)} · 접두 /${pat}/ 대표 ${b2}`, await condRowsFor(rules, b2, dp), b2);
          }
        }
        continue;
      }
      const row = dp && dp.valueRow != null ? dp.valueRow : ex.row;
      const e = await probe.editable(p, row, b);
      if (e != null) editEx.set(b, e);
      // 2026-12-02 T797(SSP0005 V-4c0fb1d3): 원장이 만들어진 뒤 추출기가 동적 칸 편집 기대(edit_expect.csv <DYNAMIC:…>)를 쓴 경우 그 기대로 판정
      if (dp && /^AS-IS 동적 컬럼 잠금 기대 없음/.test(x.expected)) { const de = dynExpect(dynOf(x)?.family || ''); if (de) { await judgeEdit({ ...x, expected: de.want }, e, `기존행 r${row} ${dynTag(x, dp)} · AS-IS ${de.ref}`, row); continue; } }
      await judgeEdit(x, e, `기존행 r${row}${dp ? ' ' + dynTag(x, dp) : ''}`, row);
    }
    lap('신규행');
    // 신규행
    // 2026-10-29 SCP0096: Insert 없는 화면(수정 저장형)에서 여기서 return 하던 탓에 아래 E1·E2·E5·D5·H2·A2·C2·C3·C6·I2 가 전부 미실행 → NA(수동 검수)로 사라짐
    //   (Working Time Default AS-IS 정수 0~7 ↔ TO-BE 제한 없음 미검출). 신규행 조건 행만 대상 없음으로 두고, 나머지는 편집 가능한 기존행으로 계속 검사한다
    const hasInsert = !isPop && await nscm.subButtonVisible('Insert');
    let insDlg = '';
    if (isPop) for (const x of pick(x => x.condition === '신규행')) put(x.row_id, 'NA', `선택 팝업 '${popNav!.popup}' 안 그리드 — 팝업 버튼은 Search·OK·Close 뿐이고 Insert 가 없어 신규 행이 생기지 않음 · 신규행 조건 해당 없음(기존행 조건으로 측정)`);
    else if (!hasInsert) for (const x of pick(x => x.condition === '신규행')) put(x.row_id, '판정필요', 'Insert 버튼 비노출 — 신규행 조건 행은 이 화면에 측정 대상 없음(입력 검증·연쇄·표시 검사는 기존행으로 계속)');
    else {
      // 2026-11-10 T190: AS-IS Insert 전제 시트(guard 'ActiveSheet.SheetName == SpdSheet.X')를 먼저 연다 — 원문 상수값으로 탭을 찾고, 그 시트 컬럼을 가진 그리드를 고른다
      const insSh = asisInsertSheet(ID); if (insSh.sheet && await clickSheetTab(nscm, insSh.sheet)) { console.log(`[Insert 전제] 시트 '${insSh.sheet}' 선택(${insSh.ref})`); const want = [...new Set(rows.filter(z => z.source === 'COLUMN' && nrmSheet(z.target.split('.')[0]) === nrmSheet(insSh.sheet)).map(z => z.target.split('.').pop() || '').filter(t => /^[A-Z0-9_]+$/.test(t)))].slice(0, 4); if (want.length) await probe.pickGrid(p, want).catch(() => undefined); await p.waitForTimeout(500); }
      await nscm.clickInsert({ timeout: 10_000 }); await p.waitForTimeout(1_000); insDlg = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').slice(0, 80); await nscm.clearDialogs();
    }
    let nr = hasInsert ? await probe.findRow(p, 'new') : null;
    // 2026-11-12 Y01(C1-01 · SSP 5개 화면 1,518행 '신규행 없음' 미검증): TO-BE Insert 는 선택 행을 원본으로 쓴다(AS-IS 활성 행) — 행을 선택한 뒤 다시 Insert. 대화상자를 띄운 Insert(insDlg)는 제외
    let insTrail = '';
    if (hasInsert && !nr && !insDlg) { insTrail = nscm.lastInsertTrail; /* 재시도는 nscm.clickInsert 가 했다 */ const any = await probe.gridSheets(p).catch(() => [] as { sheet: string; cols: string[] }[]); for (const g of any) { if (!g.sheet) continue; await probe.pickGridBySheet(p, g.sheet).catch(() => undefined); nr = await probe.findRow(p, 'new'); if (nr) break; } if (!nr) await probe.pickGridBySheet(p, null).catch(() => undefined); }
    // 2026-11-09 T176(SSP0025 D1·H2 허위 FAIL): AS-IS 선행 칸(cell_prereq.csv — 예 Division 미선택 시 다른 칸 클릭 → MSG00093 + return)을 사용자 순서대로 먼저 채운다
    if (nr) { const pl = await fillPrereq(p, ID, nr.row, { isNew: true }); if (pl.length) test.info().annotations.push({ type: 'prereq', description: `신규행 선행 칸 채움 ${pl.join(' · ')}` }); }
    // Insert 가 맨 위에 넣으면 기존행 인덱스가 밀린다 — '기존행' 은 CRUD_TYPE 로 다시 찾는다(2026-10-27: H2/F5 가 신규행을 기존행으로 읽어 허위 FAIL)
    if (hasInsert) ex = await probe.findRow(p, 'existing');
    // W1 덤프: 콤보 컬럼마다 기존행·신규행 후보(코드·표시값·표시 순서) + 그 행의 Division 등 상위 값(AS-IS 인자 해석용)
    if (nr) {
      const ctxCols = ['DIVISION_ID', 'DEPT_ID', 'TEAM_ID', 'END_CUSTOMER', 'SCM_SITE_ID', 'FROM_SITE_CODE', 'TO_SITE_CODE', 'ITEM_ID', 'PROJECT_CODE', 'SALES_COMPANY'];
      const rowCtx = async (row: number) => Object.fromEntries((await Promise.all(ctxCols.map(async k => [k, (await probe.value(p, row, k)) ?? ''] as const))).filter(([, v]) => v));
      for (const b of (await probe.allBindings(p)) || []) {
        const info = await probe.colInfo(p, b); if (!info || !info.hasMap) continue;
        // 편집을 연 상태에서 읽는다 — 화면이 beginningEdit 에서 후보 필터·행별 후보를 설치한다(닫힌 상태 = 누적 표시맵)
        const dumpAt = async (row: number) => {
          const opened = await probe.startEdit(p, row, b); if (opened) await p.waitForTimeout(700);
          const d0 = await probe.comboDump(p, row, b); await probe.cancelEdit(p); await p.waitForTimeout(150);
          return d0 ? { ...d0, editing: opened } : d0;
        };
        RT.grid[b] = { header: info.header, newRow: await dumpAt(nr.row), newCtx: await rowCtx(nr.row),
          existing: ex ? await dumpAt(ex.row) : null, exCtx: ex ? await rowCtx(ex.row) : null };
      }
      addCombos(nscm.combos);
    }
    const insNoop = (() => { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ep) || !fs.existsSync(ap)) return { noop: false, ref: '' }; return asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8')), parseCsv(fs.readFileSync(ep, 'utf8'))); })();
    // 2026-11-10 T190(SSP0015·SSP0023·SSP0060 조치필요 238~283건): AS-IS Insert 가 전제 guard(편집 잠금 해제·활성 시트 등) 안에서만 행을 만드는데 검사기가 그 전제를 못 맞춰 신규 행이 없으면
    //   결함이 아니라 측정 실패 — 종전엔 전 시트 '신규행' 행에 FAIL 을 찍고 결함·일반화 행이 상속해 수백 건이 됐다(TO-BE ShipmentPlanElectrode.tsx:592-593 도 같은 전제)
    const insGuard = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8'))); } catch { return { guarded: false, guard: '', ref: '' }; } })();
    if (hasInsert && !nr && insNoop.noop && !insDlg) for (const x of pick(x => x.condition === '신규행')) put(x.row_id, 'NA', `Insert 무동작 = AS-IS 파리티(${insNoop.ref}) — 신규 행 없음이 정상`);
    // 2026-11-27 T691(checker_scan 묶음 D1 ERROR 687행 · SSP0015·SSP0021·SSP0023·SSP0060 '조회 후 Insert 했으나 신규행 없음'): AS-IS Insert 문장 전부가 활성 시트 조건 안에 있으면(insertpre.asisInsertSheetsStrict)
    //   그 시트 밖 시트 칸의 신규행 행은 AS-IS 도 신규 행을 만들지 않는다 → 원문 근거 해당없음. 시트 안 칸·시트 없는 행은 종전 판정(측정 경로 없음)
    const insStrict = hasInsert && !nr && !insDlg && !insNoop.noop && insGuard.guarded ? asisInsertSheetsStrict(ID) : { sheets: [] as string[], complete: false, ref: '' };
    const insOff = (x: Record<string, string>) => { if (!insStrict.complete || x.source !== 'COLUMN') return false; const sh = x.target.split('.')[0]; return !!sh && SHEET_LIST.some(n => nrmSheet(n) === nrmSheet(sh)) && insStrict.sheets.every(s => SHEET_LIST.some(n => nrmSheet(n) === nrmSheet(s))) && !insStrict.sheets.some(s => nrmSheet(s) === nrmSheet(sh)); };
    if (insStrict.complete) for (const x of pick(x => x.condition === '신규행' && insOff(x))) put(x.row_id, 'NA', `AS-IS Insert 는 시트 ${insStrict.sheets.map(s => `'${s}'`).join('·')} 에서만 신규 행을 만듦(${insStrict.ref}) — 시트 '${x.target.split('.')[0]}' 칸은 AS-IS 도 신규 행 없음 · 신규행 조건 대상 아님(원문 근거 T691)`);
    if (hasInsert && !nr && !(insNoop.noop && !insDlg)) for (const x of pick(x => x.condition === '신규행' && !insOff(x))) put(x.row_id, insDlg || insGuard.guarded ? 'ERROR' : 'FAIL', insDlg ? `[측정 경로 없음] Insert 가 대화상자를 띄움(신규 행 직접 생성 아님) '${insDlg}'` : insGuard.guarded ? `[측정 경로 없음] 조회 후 Insert 했으나 신규행 없음 — AS-IS Insert 전제(${insGuard.ref} · ${insGuard.guard}) 를 검사기가 맞추지 못함(시트·선택 행 조건) · 시도: ${insTrail || '없음'} · 신규행 검사 미측정` : `조회 후 Insert 했으나 신규행 없음 · 시도: ${insTrail || '없음'}`);
    lap('입력 프로브 행');
    // 입력 프로브 행 — 신규행에서 열리면 신규행, 아니면(Insert 없음·신규행 잠금) 편집 가능한 기존행. 기존행은 프로브 뒤 원값으로 되돌린다(저장은 하지 않음)
    const inRowMissing = new Set<string>();  // 그리드에 없는 컬럼(firstEditableRow -2) — E1/K5/H13 는 '현재 그리드에 없음' NA(표시 여부는 A5)
    const inRowMemo = new Map<string, { row: number; where: string; orig: string | null } | null>();  // 같은 컬럼을 여러 규칙(E1·H13·K5·E5…)이 반복 탐색 — 1회만(2026-10-30 v14 타임아웃)
    const inRow = async (b: string): Promise<{ row: number; where: string; orig: string | null } | null> => {
      if (inRowMemo.has(b)) { const m = inRowMemo.get(b) ?? null; return m ? { ...m, orig: m.orig == null ? null : (await probe.value(p, m.row, b)) ?? '' } : null; }
      const got = await inRow0(b); inRowMemo.set(b, got); return got;
    };
    const inRow0 = async (b: string): Promise<{ row: number; where: string; orig: string | null } | null> => {
      if (nr && (await probe.editable(p, nr.row, b))) return { row: nr.row, where: `신규행 r${nr.row}`, orig: null };
      if (ex && (await probe.editable(p, ex.row, b))) return { row: ex.row, where: `기존행 r${ex.row}`, orig: (await probe.value(p, ex.row, b)) ?? '' };
      // 행 조건부 편집 컬럼(BOH 등)은 0행이 잠겨 있어도 다른 행은 열린다 — 최대 40행을 훑어 편집 가능한 첫 행(2026-10-30 WP2 · 종전 2행만 시도하던 결함)
      // 2026-10-30 v13: 40행 → 최대 400행 일괄 탐색(probe.firstEditableRow · 한 번의 evaluate) — SCP0111 월 컬럼은 Line 있는 행만 열려 상위 40행이 전부 잠겨 있었다
      const r = await probe.firstEditableRow(p, b, 160, [ex?.row, nr?.row].filter((v): v is number => v != null), 6_000);
      if (r >= 0) return { row: r, where: `기존행 r${r}`, orig: (await probe.value(p, r, b)) ?? '' };
      if (r === -3) console.warn(`[inRow] ${b}: 편집 가능 행 탐색 시간 예산 초과(6초) — 훑은 범위 안에 편집 가능 행 없음`);
      if (r === -2) inRowMissing.add(b);
      return null;
    };
    const restore = async (b: string, ir: { row: number; orig: string | null }) => { if (ir.orig != null) { await probe.setByEditor(p, ir.row, b, ir.orig).catch(() => false); await p.waitForTimeout(200); } };
    lap('연쇄 프로브 행');
    // 연쇄(C2·C3·C6) 프로브 행 — 신규행이 있으면 신규행(기존 판정 유지), Insert 없는 화면은 기존행
    const cr = nr ?? ex; const crNm = nr ? '신규행' : '기존행';
    // 2026-11-12 T268(Y05): 원천 칸이 열리는 행 찾기 — 신규행 → 기존행 → 앞 40행. 못 찾으면 기본 행(cr)을 그대로 돌려준다(호출부가 '편집 불가' 로 기록)
    const crBase = cr;
    const srcRowMemo = new Map<string, { row: number; nm: string }>();
    const srcRowOf = async (src: string): Promise<{ row: number; nm: string }> => { const hit = srcRowMemo.get(src); if (hit) return hit; const base = { row: cr!.row, nm: crNm }; const tryRows: { row: number; nm: string }[] = [base]; if (nr && ex) tryRows.push({ row: ex.row, nm: '기존행' }); const n = await probe.rowCount(p); for (let r = 0; r < Math.min(n, 40); r++) if (!tryRows.some(z => z.row === r)) tryRows.push({ row: r, nm: `기존행 r${r}` }); let out = base; for (const z of tryRows) { if (await probe.editable(p, z.row, src)) { out = z; break; } } if (out !== base) console.log(`[연쇄] ${ID} 원천 ${src}: ${crNm} 에서 안 열려 ${out.nm} 에서 측정`); srcRowMemo.set(src, out); return out; };
    if (nr) for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'D1' && x.condition === '신규행')) {
      const dp = await resolveDyn(x); const b = dp ? dp.b : binding(x.target);
      if (dp && !dp.b) { put(x.row_id, 'ERROR', `[측정 경로 누락] 동적 컬럼(/${dynOf(x)?.re}/) binding 0`); continue; }
      await probe.editorErrors(p).catch(() => [] as string[]);  // 앞 단계 잔여 예외 비움
      const e = await probe.editable(p, nr.row, b);
      if (e != null) editNew.set(b, e);
      { let ee = await editorErrOf(p, b); if (ee && await dateEditorReallyWorks(nscm, nr.row, b, ee)) ee = ''; if (ee) { put(x.row_id, 'FAIL', `[화면 오류] 신규행 r${nr.row} ${b} 셀 편집 시작 시 편집기 생성 오류 — ${ee} — 사용자가 이 칸을 편집하면 오류가 난다(편집 시작 자체는 허용 · FE 셀 값 형식↔편집기 형식 불일치 확인)`); continue; } }  // T60·사용자 지시 11-06
      const rules = parseRules(x.expected);
      if (rules) { await judgeCond(x, b, rules, `신규행${dp ? ' ' + dynTag(x, dp) : ''}`, [nr.row], b); continue; }
      // 조건 'strSel_Division …Length==2' = 조회한 Division 이 단일(2자리)일 때만 잠금 — 조회 요청 본문으로 평가
      if (/조건부/.test(x.expected) && /strSel_Division[^|]*Length\s*==\s*2/.test(x.expected) && div) {
        const wantLocked = div.length === 2;
        put(x.row_id, e === !wantLocked ? 'PASS' : 'FAIL', `신규행 ${b} 편집=${e} · 조회 Div '${div}' → AS-IS ${wantLocked ? '잠금' : '편집 가능'}`);
      } else await judgeEdit(x, e, `신규행 r${nr.row}${dp ? ' ' + dynTag(x, dp) : ''}`, nr.row);
    }
    lap('콤보 후보+재편집');
    // 콤보 후보 품질 + 입력 후 재편집(AS-IS 행조건 잠금 근거 없으면 계속 편집 가능해야 함)
    // AS-IS 가 '행 조건'으로 잠그는 셀(D3)만 예외 — EditButton 일괄 LockColumn(D1)은 기존행 규칙이라 신규행 재편집 판정과 무관(2026-10-23 #18 누락 원인)
    const rowCondLock = new Set(pick(x => x.source === 'ASIS' && x.rule_id === 'D3').flatMap(x => x.target.split(',')));
    // 신규행 Division 을 조회 Division(단일)으로 먼저 채운다 — 실제 사용은 Division 단일이며, 비워 두면 전 Division 캐시가 겹쳐 사이트 후보가 '중복' 으로 보인다(2026-10-27 사용자: 실제 조회 시 이상 없음)
    const divOne = /^[A-Z0-9]{2}$/i.test(div) ? div : '';
    if (nr && !(await probe.value(p, nr.row, 'DIVISION_ID'))) {
      const dc = divOne || (((await probe.candidates(p, nr.row, 'DIVISION_ID')) || []).map(s => s.trim()).find(Boolean) ?? '');
      if (dc) { await probe.setByEditor(p, nr.row, 'DIVISION_ID', dc).catch(() => false); await p.waitForTimeout(600); }
    }
    const divNow = nr ? (await probe.value(p, nr.row, 'DIVISION_ID')) ?? '' : '';
    if (nr) for (const x of pick(x => x.source === 'COLUMN' && (x.rule_id === 'B1' || x.rule_id === 'B2') && x.condition === '신규행')) {
      const b = binding(x.target);
      // 편집 중 후보(사용자가 보는 목록)로 판정 — 닫힌 상태의 dataMap 은 누적 표시맵일 수 있다(2026-10-24)
      const opened = await probe.startEdit(p, nr.row, b); if (opened) await p.waitForTimeout(500);
      const c = await probe.candidates(p, nr.row, b); await probe.cancelEdit(p);
      if (c == null) { put(x.row_id, '판정필요', `${b} 셀 콤보(dataMap) 없음 — 에디터 유형 확인(D5)`); continue; }
      const q = probe.comboQuality(c);
      if (x.rule_id === 'B1') put(x.row_id, q.count === 0 || q.blanks ? 'FAIL' : 'PASS', `${b} 후보 ${q.count}건 · 빈 항목 ${q.blanks}`);
      else put(x.row_id, q.dups.length ? 'FAIL' : 'PASS', `${b} 후보 ${q.count}건(신규행 Division='${divNow || '없음'}' 기준) · 중복 ${q.dups.length ? q.dups.slice(0, 8).join(', ') : '0'}${q.dups.length && !divNow ? ' — Division 미지정 상태라 전 Division 후보가 겹침(실사용 아님)' : ''}`);
    }
    if (nr) for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'D1' && x.condition === '신규행')) {
      const b = binding(x.target); const c = await probe.candidates(p, nr.row, b);
      if (!c || !c.length || !(await probe.editable(p, nr.row, b))) continue;
      const v = c.find(s => s.trim()) || ''; if (!(await probe.setByEditor(p, nr.row, b, v))) continue;
      await p.waitForTimeout(400);
      const again = await probe.editable(p, nr.row, b);
      if (again === false && !rowCondLock.has(b))
        results.push({ row_id: x.row_id, result: 'FAIL', evidence: `신규행 ${b} 에 '${v}' 입력 후 잠김 — AS-IS 에 이 셀의 행 조건 잠금 근거 없음(입력값으로 잠금 판정하는 결함 의심)`, tobe_ref: 'E2E @verify', run: RUN_ID });
    }
    lap('E1');
    // 숫자 규칙(E1)
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'E1' && !/판정필요/.test(x.note))) {
      const dp = await resolveDyn(x); const b = dp ? dp.b : binding(x.target);
      if (dp && !dp.b) { put(x.row_id, 'ERROR', `[측정 경로 누락] 동적 컬럼(/${dynOf(x)?.re}/) binding 0`); continue; }
      const ir = await inRow(b);
      if (!ir && inRowMissing.has(b)) { put(x.row_id, 'NA', `${b}: 현재 그리드에 없음 — 표시 여부는 A5`); continue; }
      if (!ir) {
        // 같은 컬럼 D1 이 FAIL(AS-IS 편집 가능 기대인데 TO-BE 잠금)이면 '대상 없음' NA 가 아니라 편집 불가로 막힌 미측정(ERROR · D1 보완 뒤 재측정) — 2026-10-30 SCP0111 v12 E1 NA
        const d1f = results.find(r => r.result === 'FAIL' && rows.some(z => z.row_id === r.row_id && z.rule_id === 'D1' && z.source === 'COLUMN' && (dp ? !!dynOf(z) : binding(z.target) === b)));
        put(x.row_id, d1f ? 'ERROR' : (ex || nr ? 'NA' : 'ERROR'), d1f ? `[편집 불가로 미측정] ${b}: TO-BE 가 이 컬럼을 잠가(D1 FAIL ${d1f.row_id} 참조) 숫자 입력 규칙을 측정하지 못함 — D1 보완 뒤 재측정` : ex || nr ? `${b} 편집 가능한 행 없음(신규행·기존행 40행 탐색) — 입력 경로 없음(규칙 밖 값 입력 불가 · 편집 여부는 D1)` : `조회 결과 0행 — 입력 검증 측정 불가`); continue;
      }
      const dec = Number((/소수 (\d+)자리/.exec(x.expected) || [])[1] || 0);
      const mn = (/최소 (-?\d+)/.exec(x.expected) || [])[1]; const mx = (/최대 (-?\d+)/.exec(x.expected) || [])[1];
      const ev: string[] = []; let fail = false;
      // 대조군(2026-10-31): 유효값이 들어가는지 먼저 본다. 입력 경로가 값을 못 넣으면 규칙 밖 값도 '거부' 로 보여 거짓 PASS 가 된다(SCP0096 '1.5'→'1' 사례)
      const cur0 = Number(String((await probe.value(p, ir.row, b)) ?? '').replace(/,/g, '')) || 0;
      const lo = mn != null ? Number(mn) : -Infinity; const hi = mx != null ? Number(mx) : Infinity;
      const validV = String(Math.trunc(cur0) + 1 <= hi ? Math.trunc(cur0) + 1 : Math.trunc(cur0) - 1 >= lo ? Math.trunc(cur0) - 1 : Math.trunc(cur0));
      let useKeyboard = false;
      if (await probe.setByEditor(p, ir.row, b, validV)) { await p.waitForTimeout(200); }
      if (Number(String((await probe.value(p, ir.row, b)) ?? '').replace(/,/g, '')) !== Number(validV)) {
        const tk = await typeCell(nscm, ir.row, b, validV); useKeyboard = tk.ok;
        if (!tk.ok) { put(x.row_id, 'ERROR', `[입력 경로 실패] ${b} r${ir.row}: 유효값 '${validV}' 이 편집기·키보드 모두 들어가지 않음 — 규칙 밖 값 거부를 판정할 수 없음(${tk.how})`); continue; }
      }
      ev.push(`유효값 '${validV}' 입력 OK(${useKeyboard ? '키보드' : '편집기'})`);
      // R33(2026-11-23 SELF_3 · SSP0024 Pancake Roll Length·Steelcrate/Cut): 규칙 밖 값은 사용자와 같은 키 입력(typeRaw)으로 먼저 잰다.
      //   편집기 대입(setByEditor)은 키 입력 제한(정수·음수·문자)을 건너뛰어 판정 근거가 될 수 없다 → 참고 근거로 함께 적고, 두 결과가 다르면 FAIL
      const nv = (v: string) => String(v ?? '').replace(/,/g, '').trim();
      const tryVal = async (input: string, ok: (v: string) => boolean, what: string) => {
        const ed = await typeRaw(nscm, ir.row, b, input).catch(() => ''); const kbOk = /^(INPUT|TEXTAREA)/.test(ed);
        const gotKb = kbOk ? String((await probe.value(p, ir.row, b)) ?? '') : null;
        const edSet = await probe.setByEditor(p, ir.row, b, input).catch(() => false); if (edSet) await p.waitForTimeout(200);
        const gotEd = edSet ? String((await probe.value(p, ir.row, b)) ?? '') : null;
        const got = gotKb ?? gotEd ?? ''; const good = ok(got); const diff = gotKb != null && gotEd != null && nv(gotKb) !== nv(gotEd);
        ev.push(`${what} 입력 '${input}' → 키 입력 ${gotKb != null ? `'${gotKb}'` : `편집기 안 열림(${ed || '포커스 없음'})`} · 편집기 대입 ${gotEd != null ? `'${gotEd}'` : '실패'}(참고) ${good && !diff ? 'OK' : 'NG'}${diff ? ' [키 입력과 대입 결과 다름]' : ''}${gotKb == null ? ' [키 입력 미측정 · 대입 값으로 판정]' : ''}`);
        if (!good || diff) fail = true;
      };
      // 2026-11-25 T581(SCP0005 E1 V-0bbe47b0·V-aa0e05de·V-1695d2c6·V-caa77d38 LT_SUM·One/Two/Three_SEGMENT_COST): ledger 기대 문구 '소수 미지정 · 기본값 미확인' = AS-IS NumberCellType 기본 소수 자리 미확인.
      //   종전엔 dec 0 으로 '1.55' 를 넣어 근거 없는 FAIL 이 났다 → 소수 미지정이면 소수 시험을 하지 않고 문자 거부('ab')와 최소·최대만 본다
      if (/소수 미지정/.test(x.expected)) ev.push('소수 자리 기대 미확인 → 소수 시험 안 함(T581)');
      else { const frac = '1.' + '5'.repeat(dec + 1);
      await tryVal(frac, v => !v.includes('.') || (v.split('.')[1] || '').replace(/0+$/, '').length <= dec, `소수 ${dec}자리 초과`); }
      await tryVal('ab', v => v === '' || !isNaN(Number(v)), '문자(숫자 아님)');  // 2026-10-27 사용자: 숫자 셀에 문자가 들어가는 것이 실제 오류
      if (mn != null && Math.abs(Number(mn)) < 1e9) await tryVal(String(Number(mn) - 1), v => v === '' || Number(v) >= Number(mn), `최소 ${mn} 미만`);
      // 음수 허용(2026-11-10 T177 · SSP0024 Pancake Roll Length·Steelcrate/Cut '-입력 가능') — AS-IS 최소가 음수면 '-' 값이 그대로 들어가야 한다(거부·부호 탈락 = FAIL)
      if (mn != null && Number(mn) < 0) await tryVal('-1', v => Number(String(v).replace(/,/g, '')) === -1, `음수(AS-IS 최소 ${mn} — 음수 허용)`);
      if (mx != null && Number(mx) < 1e9) await tryVal(String(Number(mx) + 1), v => v === '' || Number(v) <= Number(mx), `최대 ${mx} 초과`);
      await restore(b, ir);
      // T369(2026-11-19 SCP0005 V-d1252f42 등 4행): 신규행(orig null)은 restore 가 아무것도 안 해 '최대 초과' 시험 값(999)이 남았다 → 다음 칸 유효값 '1' 이
      //   AS-IS 와 같은 합계 상한 규칙(cs:1005 합계 999 초과 → MSG00209 + "0")에 걸려 '입력 경로 실패'로 기록됨. 신규행도 시험 전 값으로 되돌린다
      if (ir.orig == null) { const back = String(cur0); if (Number(String((await probe.value(p, ir.row, b)) ?? '').replace(/,/g, '')) !== cur0) { if (useKeyboard) await typeRaw(nscm, ir.row, b, back); else await probe.setByEditor(p, ir.row, b, back).catch(() => false); await p.waitForTimeout(200); } }
      put(x.row_id, fail ? 'FAIL' : 'PASS', `${ir.where} ${b}${dp ? ' (' + dynTag(x, dp) + ')' : ''}: ${ev.join(' · ')} (AS-IS cell_rules 기대: ${x.expected.slice(0, 80)})${fail ? ' — AS-IS 가 막는 값이 TO-BE 셀에 그대로 들어감(FE 컬럼 editor/dataType·scale 확인)' : ''}`);
    }
    lap('H13');
    // 음수 글자색(H13 · 2026-10-30 WP7) — AS-IS NumberCellType.NegativeRed=true(프레임워크 기본). 음수 값 행 표본과 편집 가능 셀 키 입력 -1 직후를 둘 다 측정 후 복원(R33 SELF_4)
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'H13')) {
      const dp = await resolveDyn(x); const b = dp ? dp.b : binding(x.target);
      if (dp && !dp.b) { put(x.row_id, 'ERROR', `[측정 경로 누락] 동적 컬럼(/${dynOf(x)?.re}/) binding 0`); continue; }
      const cands = dp ? dp.all : [b];
      // 같은 컬럼 E1 규칙 '최소 N' 이 0 이상이면 음수가 들어올 수 없는 컬럼 — -1 강제 입력으로 색을 재지 않는다(2026-10-31 SCP0096 WORKING_TIME_DEFAULT 최소 0 → 허위 FAIL)
      { const e1 = rows.find(z => z.rule_id === 'E1' && z.source === 'COLUMN' && (dp ? !!dynOf(z) : binding(z.target) === b)); const mn0 = e1 ? (/최소 (-?\d+)/.exec(e1.expected) || [])[1] : undefined;
        if (mn0 !== undefined && Number(mn0) >= 0) { put(x.row_id, 'NA', `${b}: AS-IS 숫자 규칙 최소 ${mn0}(음수 불가 컬럼) — 음수 글자색 대상 아님`); continue; } }
      // R33(2026-11-23 SELF_4 · SSP0024 Pancake Roll Length·Steelcrate/Cut '-입력 시 FontColor'): 기존 음수 데이터 행 측정(가)과
      //   편집 가능 행에 사용자와 같은 키 입력 '-1' 을 넣은 직후 측정(나)을 항상 둘 다 하고 따로 기록한다. 하나라도 빨강이 아니면 FAIL
      //   기대색 = 규칙 기대값의 AS-IS 실측 색(rgb·#hex) · 없으면 NegativeRed 원문 색(FarPoint Color.Red rgb(255, 0, 0)). 빨강 범위는 기대색 기준 R±105 · G±110 · B±110
      const expC = ((): { rgb: number[]; src: string } => {
        const m1 = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(x.expected || ''); if (m1) return { rgb: [Number(m1[1]), Number(m1[2]), Number(m1[3])], src: `AS-IS 실측 ${m1[0]})` };
        const m2 = /#([0-9a-f]{6})\b/i.exec(x.expected || ''); if (m2) { const h = m2[1]; return { rgb: [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)], src: `AS-IS 실측 #${h}` }; }
        return { rgb: [255, 0, 0], src: 'AS-IS NegativeRed=true 원문 색 Color.Red rgb(255, 0, 0)' }; })();
      const nearExp = (c: string) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); if (!m) return false; const v = [Number(m[1]), Number(m[2]), Number(m[3])]; return Math.abs(v[0] - expC.rgb[0]) <= 105 && Math.abs(v[1] - expC.rgb[1]) <= 110 && Math.abs(v[2] - expC.rgb[2]) <= 110; };
      type H13M = { s: 'PASS' | 'FAIL' | 'NA' | 'ERROR'; note: string };
      const judge = (where: string, st: { color: string; innerColor: string; text: string }, ng: string): H13M => {
        const vNum = Number(String(st.text || '').replace(/[,\s]/g, '')); if (!(vNum < 0)) return { s: 'NA', note: `${where} 값 '${st.text}' 이 음수가 아님${ng}` };
        const col = st.innerColor || st.color; const red = nearExp(st.innerColor) || nearExp(st.color);
        return { s: red ? 'PASS' : 'FAIL', note: `${where} 값 '${st.text}' 글자색 ${col}${red ? ' 기대색 범위 안' : ' 기대색 범위 밖(음수가 빨강이 아님)'}` }; };
      // (가) 기존 음수 데이터 행
      let mData: H13M = { s: 'ERROR', note: '측정 안 됨' };
      { let found: { b: string; row: number } | null = null;
        for (const c0 of cands) { const rs = await probe.findRowsByValue(p, `d => { const v = Number(String(d[${JSON.stringify(c0)}] ?? '').replace(/,/g, '')); return !isNaN(v) && v < 0; }`, 1); if (rs.length) { found = { b: c0, row: rs[0] }; break; } }
        /* 2026-11-26 개선안 20261126190220_SELF: 음수 데이터 행이 없으면 글자색을 재지 못한 것 = 미검증(2026-11-11 결정). 칸이 그리드에 없을 때만 해당없음(표시 여부는 A5) */
        if (!found) mData = inRowMissing.has(b) ? { s: 'NA', note: '음수 데이터 행 없음 · 현재 그리드에 없음(표시 여부는 A5)' } : { s: 'ERROR', note: '[미검증] 음수 데이터 행 없음(데이터 조건 · 측정 재료 없음)' };
        else {
          let st = await probe.cellStyle(p, found.row, found.b);
          if (!st || st.err) {  // 데이터로 찍은 행이 렌더되지 않으면(가로 가상화) 렌더된 음수 셀을 대상 컬럼 집합에서 직접 고른다(2026-10-30 v16 진단: viewRange c-1~-1 · x=0)
            const alt = await probe.renderedNegativeStyle(p, cands);
            if (alt && !alt.err && alt.b) { found = { b: alt.b, row: alt.row ?? -1 }; st = { color: alt.color || '', innerColor: alt.innerColor || '', bg: alt.bg || '', cls: alt.cls || '', text: alt.text || '' }; }
            else st = null;
            if (!st) mData = { s: 'ERROR', note: `${found.b} r${found.row} 셀 스타일 읽기 실패 · 렌더된 음수 셀 탐색 ${alt?.err || '실패'}` };
          }
          if (st) mData = judge(`${found.b} r${found.row}`, st, ' — 음수 표본 없음(데이터 조건)');
        } }
      // (나) 편집 가능 행에 키 입력 '-1' 직후(사용자가 '-' 를 입력한 직후의 색) — 측정 뒤 시험 전 값으로 되돌린다
      let mKey: H13M = { s: 'ERROR', note: '측정 안 됨' };
      { const ir = await inRow(b);
        if (!ir) mKey = { s: 'NA', note: inRowMissing.has(b) ? '현재 그리드에 없음(표시 여부는 A5)' : '편집 가능 행 없음(입력 경로 없음)' };
        else {
          const before = String((await probe.value(p, ir.row, b)) ?? '');
          const ed = await typeRaw(nscm, ir.row, b, '-1').catch(() => ''); let how = '키 입력';
          if (!/^(INPUT|TEXTAREA)/.test(ed)) { const ok = await probe.setByEditor(p, ir.row, b, '-1').catch(() => false); how = ok ? `편집기 대입(키 입력 편집기 안 열림: ${ed || '포커스 없음'})` : ''; }
          await p.waitForTimeout(300);
          let st = how ? await probe.cellStyle(p, ir.row, b) : null;
          if (how && (!st || st.err)) { const alt = await probe.renderedNegativeStyle(p, [b]); st = alt && !alt.err ? { color: alt.color || '', innerColor: alt.innerColor || '', bg: alt.bg || '', cls: alt.cls || '', text: alt.text || '' } : st; }
          await restore(b, ir);
          if (ir.orig == null && String((await probe.value(p, ir.row, b)) ?? '') !== before) { await probe.setByEditor(p, ir.row, b, before).catch(() => false); await p.waitForTimeout(200); }
          if (!how) mKey = { s: 'ERROR', note: `${ir.where} r${ir.row} '-1' 키 입력·편집기 대입 모두 실패(${ed || '포커스 없음'})` };
          else if (!st || st.err) mKey = { s: 'ERROR', note: `${ir.where} r${ir.row} 셀 스타일 읽기 실패(${st?.err || '그리드 없음'})` };
          else { mKey = judge(`${ir.where} r${ir.row} ${how}`, st, " — '-1' 입력이 거부·보정됨(E1 규칙)"); mKey.note += ' · 복원'; }
        } }
      /* 20261126190220_SELF: inRowMissing 은 (나)의 inRow 에서 채워지므로 (가) 미검증을 여기서 다시 본다 — 칸이 그리드에 없으면 해당없음 */
      if (mData.s === 'ERROR' && /^\[미검증\] 음수 데이터 행 없음/.test(mData.note) && inRowMissing.has(b)) mData = { s: 'NA', note: '음수 데이터 행 없음 · 현재 그리드에 없음(표시 여부는 A5)' };
      const ms = [mData, mKey]; const head = `${b}${dp ? ' (' + dynTag(x, dp) + ')' : ''}`;
      const verdict = ms.some(m => m.s === 'FAIL') ? 'FAIL' : ms.some(m => m.s === 'PASS') ? 'PASS' : ms.some(m => m.s === 'ERROR') ? 'ERROR' : 'NA';
      put(x.row_id, verdict, `${head}: (가) 음수 데이터 행 ${mData.s} ${mData.note} · (나) 키 입력 '-1' 직후 ${mKey.s} ${mKey.note} · 기대색 근거 ${expC.src}${verdict === 'FAIL' ? ' — AS-IS 는 음수를 빨강으로 표시(TO-BE 그리드 formatter 음수 글자색 처리 확인)' : ''}`);
    }
    lap('E2');
    // 날짜 규칙(E2)
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'E2')) {
      const b = binding(x.target);
      const ir = await inRow(b);
      if (!ir) { put(x.row_id, ex || nr ? 'PASS' : 'ERROR', ex || nr ? `${b} 신규행·기존행 모두 편집 불가(입력 경로 없음) — 잘못된 날짜 입력 불가` : `조회 결과 0행 — 날짜 입력 검증 측정 불가`); continue; }
      const before = (await probe.value(p, ir.row, b)) ?? '';
      await probe.setByEditor(p, ir.row, b, '2026-10-33'); const got = (await probe.value(p, ir.row, b)) ?? '';
      const stored = /2026-?10-?33/.test(got);
      await restore(b, ir);
      put(x.row_id, stored ? 'FAIL' : 'PASS', `${ir.where} ${b}: '2026-10-33' 입력 → 값 '${got}' (입력 전 '${before}')${stored ? ' — 존재하지 않는 날짜가 그대로 저장 대상(AS-IS 날짜 셀은 거부)' : ''}`);
    }
    lap('C3');
    // 연쇄 자동 채움(C3) — AS-IS 'e.Column == GetColumnIndex(DefColumns.<원천>)' 분기의 SetValue 대상이 원천 선택 후 채워지는지(신규행)
    const c3 = pick(x => x.source === 'ASIS' && x.rule_id === 'C3');
    // 20261127134521_SELF: 키 칸 값이 같은 기존 행 둘(r0 = 원천 편집 가능, r1 = 같은 키 다른 행) — 없으면 null
    const peerPair = async (key: string, src: string, near?: number): Promise<{ r0: number; r1: number; kv: string } | null> => {
      const grp = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const m = new Map(); for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; const k = d[${JSON.stringify(key)}]; if (k == null || String(k).trim() === '') continue; const s = String(k); m.set(s, [...(m.get(s) || []), i]); } return [...m.entries()].filter(e => e[1].length > 1).slice(0, 200); })()`).catch(() => []) as Array<[string, number[]]>;
      const order = near == null ? grp : [...grp.filter(g => g[1].includes(near)), ...grp.filter(g => !g[1].includes(near))];
      for (const [kv, idx] of order.slice(0, 8)) {
        const r0 = near != null && idx.includes(near) ? near : idx[0];
        if (!(await probe.editable(p, r0, src))) continue;
        return { r0, r1: idx.find(i => i !== r0)!, kv };
      }
      return null;
    };
    const sameV = (a: string, b: string) => { const n = (v: string) => { const t = String(v ?? '').replace(/,/g, '').trim(); const d = /^(\d{4}-\d{2}-\d{2})T/.exec(t); return d ? d[1] : t; }; return n(a) === n(b); };
    // 원천 칸에 넣을 다른 값(콤보 = 후보 · 날짜 = 하루 뒤 · 그 밖 = 그 칸의 다른 기존 값) — 조건의 고정 값 분기가 있으면 그 값(부정이면 그 값 아닌 값)
    const otherVal = async (row: number, src: string, sh: PeerShape): Promise<string> => {
      const cur = String((await probe.value(p, row, src)) ?? ''); const cand = ((await probe.candidates(p, row, src)) || []).filter(v => v.trim());
      if (sh.lit !== undefined && !sh.litNeg && (!cand.length || cand.includes(sh.lit)) && !sameV(cur, sh.lit)) return sh.lit;
      const okV = (v: string) => !sameV(v, cur) && (sh.lit === undefined || (sh.litNeg ? v !== sh.lit : true));
      if (cand.length) return cand.find(okV) || '';
      const disp = String((await probe.displayText(p, row, src)) ?? ''); const dm = /^(\d{4})([-./]?)(\d{2})\2(\d{2})/.exec(disp) || /^(\d{4})(-)(\d{2})-(\d{2})T/.exec(cur);
      if (dm) { const d = new Date(Date.UTC(Number(dm[1]), Number(dm[3]) - 1, Number(dm[4]) + 1)); const sep = dm[2]; return [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, '0'), String(d.getUTCDate()).padStart(2, '0')].join(sep); }
      const vs = (((await probe.columnValues(p, src).catch(() => null)) || []) as unknown[]).map(v => String(v ?? '').trim()).filter(Boolean);
      return vs.find(okV) || '';
    };
    for (const x of c3) {
      // 원천 = guard 체인('▸')에서 가장 안쪽의 'e.Column == …' 분기(‘else of’ 로 시작하는 바깥 분기 부정은 제외) — 2026-10-23 오탐: TO_SITE 분기 대상(TO_CITY)을 바깥 FROM_SITE 분기로 오인
      const src = resolveSrc(x.condition, x.asis_ref);
      const tgts = x.target.split(',').filter(t => /^[A-Z0-9_]+$/.test(t) && t !== src);
      // T367(2026-11-19 SCP0005 cs:1005~1028): 원천 = 대상(자기 칸)이고 고정 값 대입 + 같은 메서드 메시지 = 입력 거부 뒤 되돌림 — 다른 칸 연쇄 아님(메시지는 E4 행)
      if (src && !tgts.length && x.target.split(',').includes(src) && /"[^"]*"\s*$/.test(x.expected)) {
        const msgA = ACTS.find(a => a.method === methodOf(x.asis_ref) && a.kind === 'MESSAGE');
        if (msgA) { put(x.row_id, 'NA', `${src}: AS-IS 가 자기 칸을 고정 값으로 되돌림(${x.expected.slice(-40)}) + 같은 메서드 메시지 ${(/MSG\d{5}/.exec(msgA.value + msgA.raw) || ['(동적)'])[0]} — 입력 거부 규칙(연쇄 채움 아님 · 메시지 판정은 E4) · AS-IS ${x.asis_ref.slice(0, 80)}`); continue; }
      }
      if (!src && condTruncated((x.condition.split('▸').pop() || '').trim())) { put(x.row_id, 'ERROR', `[측정 경로 없음] 원천 분기 조건 문구가 잘려 컬럼을 못 읽음('…${x.condition.slice(-60)}') — 원장 조건 전문 필요(T568)`); continue; }
      // 20261127134521_SELF: 원천을 읽었고 대상 = 원천 칸 자신 → 같은 칸 다른 행 전파를 잰다(못 재면 사유를 나눠 ERROR · 판정을 PASS 로 바꾸지 않음)
      if (src && !tgts.length && x.target.split(',').includes(src)) {
        const sh = peerShape(x, src); const ref = x.asis_ref.slice(0, 80);
        if (sh?.kind === 'paste') { put(x.row_id, 'ERROR', `[측정 경로 없음] 붙여넣기 자기 칸 보정(AS-IS ${ref}) — 붙여넣기 측정 필요`); continue; }
        if (sh?.kind === 'nokey') { put(x.row_id, 'ERROR', `[측정 경로 없음] 같은 칸 다른 행 전파 기준 칸 미해석 — 반복 변수 ${sh.loop} 로 읽은 Def 칸을 AS-IS 액션(같은 메서드 ${methodOf(x.asis_ref)})에서 못 찾음 (AS-IS ${ref})`); continue; }
        if (sh?.kind === 'key') {
          if (!crBase) { put(x.row_id, 'ERROR', '조회 결과 0행 — 같은 칸 다른 행 전파 측정 불가'); continue; }
          const pr = await peerPair(sh.key, src);
          if (!pr) { put(x.row_id, 'ERROR', `[미검증] ${src} 같은 칸 다른 행 전파: 키 칸 ${sh.key} 값이 같고 원천이 편집 가능한 기존 행 둘이 없음(데이터 조건 · 측정 재료 없음) (AS-IS ${ref})`); continue; }
          const b0 = String((await probe.value(p, pr.r0, src)) ?? ''); const b1 = String((await probe.value(p, pr.r1, src)) ?? '');
          const v = await otherVal(pr.r0, src, sh);
          if (!v) { put(x.row_id, 'ERROR', `[입력 경로 실패] ${src} r${pr.r0}: 현재 값 '${b0}' 과 다른 입력 값을 찾지 못함 (AS-IS ${ref})`); continue; }
          const ok = await probe.setByEditor(p, pr.r0, src, v).catch(() => false); await p.waitForTimeout(800);
          const a0 = String((await probe.value(p, pr.r0, src)) ?? ''); const a1 = String((await probe.value(p, pr.r1, src)) ?? '');
          // 되돌림: r0 → 원래 값(전파가 있으면 r1 도 따라옴), r1 이 원래 값이 아니면 r1 도 되돌린다
          if (!sameV(a0, b0)) { await probe.setByEditor(p, pr.r0, src, b0).catch(() => false); await p.waitForTimeout(600); }
          if (!sameV(String((await probe.value(p, pr.r1, src)) ?? ''), b1)) { await probe.setByEditor(p, pr.r1, src, b1).catch(() => false); await p.waitForTimeout(400); }
          const ev = `키 ${sh.key}='${pr.kv}' 같은 행 r${pr.r0}·r${pr.r1} · r${pr.r0} ${src} '${b0}' → '${v}' 입력(${ok ? '편집기' : '편집기 실패'}) 뒤 r${pr.r0} '${a0}' · r${pr.r1} '${b1}'→'${a1}' · 복원`;
          if (sameV(a0, b0)) { put(x.row_id, 'ERROR', `[입력 경로 실패] ${ev} — 원천 값이 바뀌지 않아 전파를 재지 못함 (AS-IS ${ref})`); continue; }
          const prop = sameV(a1, a0);
          put(x.row_id, prop ? 'PASS' : 'FAIL', `기존행 같은 칸 다른 행 전파 ${src}: ${ev}${prop ? '' : ' — AS-IS 는 같은 키 다른 행의 같은 칸도 바꿈(TO-BE 셀 편집 종료 처리에서 같은 키 행 반영 확인)'} (AS-IS ${ref})`);
          continue;
        }
      }
      { const tv = targetVarCol(x); if (tv) { put(x.row_id, 'ERROR', `[측정 경로 없음] 대상 칸이 변수(${tv}) — 칸 범위 조건 측정 필요 (AS-IS ${x.asis_ref.slice(0, 80)})`); continue; } }  // 20261127134521_SELF_2
      if (!src || !tgts.length) { put(x.row_id, '판정필요', `원천 컬럼 분기 해석 불가 — 조건 '${x.condition.slice(0, 100)}'`); continue; }
      if (!crBase) { put(x.row_id, 'ERROR', '조회 결과 0행 — 연쇄 측정 불가'); continue; }
      let cr = await srcRowOf(src);  // T268 · T569 합계 초과 분기 전제 행으로 바뀔 수 있음
      if (!(await probe.editable(p, cr.row, src))) { put(x.row_id, '판정필요', `원천 ${src} ${cr.nm} 편집 불가(신규행·기존행·앞 40행 모두) — 연쇄 프로브 불가`); continue; }
      const prefer = (await probe.candidatesWithField(p, src, 'CITY')).concat((await probe.candidates(p, cr.row, src)) || []);
      // 2026-11-25 T563(SCP0005 C3 V-03851efe·V-63a7bd27 '원천 LT_ARRIVAL_INLAND 에 값을 입력하지 못함(후보 0건)'): 원천이 숫자 자유 입력 칸이면 콤보 후보가 없어 입력을 한 번도 시도하지 않았다.
      //   AS-IS 숫자 칸(SetReNumerCellType · SCP0005 cs:254~258 = 0~999)은 키 입력 값 → 숫자 칸이면 기존 행에 있는 0 아닌 숫자 값(빈도순 3개, 없으면 '1')을 입력 후보로 쓴다. 판정(judgeFill)·대상은 그대로
      let numHow = '';
      if (!prefer.filter(Boolean).length) {
        const dt = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const k = c && c.columns.getColumn(${JSON.stringify(src)}); return k ? k.dataType : null; })()`).catch(() => null) as number | null;
        const vs = (((await probe.columnValues(p, src).catch(() => null)) || []) as unknown[]).map(v => String(v ?? '').trim()).filter(Boolean); const nums = vs.filter(v => /^-?\d+(\.\d+)?$/.test(v));
        if (dt === 2 || (nums.length > 0 && nums.length === vs.length)) { const fq = new Map<string, number>(); for (const v of nums) if (Number(v) !== 0) fq.set(v, (fq.get(v) || 0) + 1); const top = [...fq.entries()].sort((a, b) => b[1] - a[1]).map(z => z[0]).slice(0, 3); prefer.push(...(top.length ? top : ['1'])); numHow = `숫자 칸(dataType ${dt ?? '?'} · 기존 값 ${nums.length}건) 입력 후보 ${top.length ? top.join('/') + '(기존 행 0 아닌 값 빈도순)' : "'1'(기존 행 0 아닌 값 없음)"} · T563 · `; }
        // 2026-11-25 T569(SCP0005 C3 V-03851efe LT_SUM cs:1031): 이 행은 'if (Int64.Parse(strLtSum) > 999)' 분기 안이라 값 하나 입력(합 ≤ 999)으로는 분기에 들어가지 않는다.
        //   조건 체인의 가장 안쪽 비부정 'X > N' 분기면 입력 값 = N(AS-IS 숫자 칸 상한과 같은 값 · cs:254~258 0~999)으로 하고, 대상(합계 칸) − 원천 ≥ 1 인 기존 행(나머지 칸 합 > 0)을 골라 합이 N 을 넘게 한다. 그런 행이 없으면 전제 미충족을 증거에 남긴다
        const thrSeg = x.condition.split('▸').map(z => z.trim()).filter(z => z && !/^else of/.test(z)).reverse().find(z => /\)\s*>\s*\d+\s*\)\s*$/.test(z));
        const thrN = thrSeg ? Number((/>\s*(\d+)\s*\)\s*$/.exec(thrSeg) || [])[1]) : NaN;
        if (numHow && Number.isFinite(thrN) && tgts.length) {
          const hit = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; const t = Number(d[${JSON.stringify(tgts[0])}]); const v = Number(d[${JSON.stringify(src)}] || 0); if (Number.isFinite(t) && t - v >= 1) return { i, rest: t - v }; } return null; })()`).catch(() => null) as { i: number; rest: number } | null;
          prefer.splice(0, prefer.length, String(thrN));
          if (hit) { cr = { row: hit.i, nm: '기존행' }; numHow += `'${thrSeg!.slice(0, 50)}' 분기 전제: 기존 행 r${hit.i}(나머지 합 ${hit.rest}) 에 ${thrN} 입력 → 합 ${thrN + hit.rest} > ${thrN} · `; }
          else numHow += `'${thrSeg!.slice(0, 50)}' 분기 전제 미충족: ${tgts[0]} − ${src} ≥ 1 인 기존 행 없음 · `;
        }
      }
      // 채운 값 대조(EG092 · 2026-11-01) — AS-IS 가 다른 칸 복사면 그 칸 값, 아니면 같은 원천 값의 기존 행 값과 비교. 값이 채워졌는지만 보면 틀린 값도 PASS 였다
      const copyFrom = (/Get(?:Text|Value)\(\s*\w+(?:\.\w+)?\s*,\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])/.exec(x.expected) || [])[1] || '';
      const tried: string[] = []; let verdict: { result: 'PASS' | 'FAIL' | 'ERROR'; why: string } | null = null;
      // 대상 값이 있는 기존 행의 원천 값을 먼저 시험 — 원천 데이터 없는 후보의 빈 값을 결함으로 보지 않게 · 이미 그 값이면 다시 넣지 않는다(2026-11-01 DMF0005 시간 초과)
      const withT = new Set((await Promise.all(tgts.map(t => probe.srcWithTarget(p, src, t).catch(() => [] as string[])))).flat()); const uniq = [...new Set(prefer.filter(Boolean))]; const curV = ((await probe.value(p, cr.row, src)) ?? '').toString();
      const ordered = [...uniq.filter(v => withT.has(v)), ...uniq.filter(v => !withT.has(v))].slice(0, 3); if (ordered.includes(curV)) { ordered.splice(ordered.indexOf(curV), 1); ordered.unshift(curV); }
      for (const v of ordered) {
        if (v !== curV || v !== ((await probe.value(p, cr.row, src)) ?? '').toString()) { if (!(await probe.setByEditor(p, cr.row, src, v))) continue; await p.waitForTimeout(800); }
        const js = []; for (const t of tgts.filter(z => z !== copyFrom)) { const g = ((await probe.value(p, cr.row, t)) ?? '').toString(); const peer = await probe.peerValues(p, src, v, t, cr.row).catch(() => null); const copyVal = copyFrom ? ((await probe.value(p, cr.row, copyFrom)) ?? '').toString() : ''; js.push(judgeFill({ src, tgt: t, v, got: g, copyFrom: copyFrom || undefined, copyVal, peer })); }
        tried.push(js.map(j => j.why).join(', '));
        const worst = js.find(j => j.result === 'FAIL') || js.find(j => j.result === 'ERROR') || js[0];
        // 채워진 값이 있으면 그 시도로 판정, 빈 값이면 다음 후보(후보별 원천 데이터 유무가 다르다)
        if (!js.some(j => /빈 값/.test(j.why))) { verdict = worst; break; } verdict = verdict || worst;
      }
      if (!tried.length) { put(x.row_id, '판정필요', `${crNm} 연쇄 ${src} → ${tgts.join(',')}: 원천 ${src} 에 값을 입력하지 못함(${numHow}후보 ${prefer.length}건) — 후보 없음이면 B1·B4 결함, 아니면 입력 경로 확인 (AS-IS ${x.asis_ref.slice(0, 60)})`); continue; }
      put(x.row_id, verdict!.result, `${crNm} 연쇄 ${numHow}${tried.join(' | ')} (AS-IS ${x.asis_ref.slice(0, 60)})`);
    }

    lap('D5');
    // 에디터 유형(D5) — AS-IS 셀 타입 ↔ TO-BE 컬럼 정의(dataMap·dataType·format). 콤보가 Key-in 으로 바뀐 회귀(DM-162) · 날짜가 문자열 칸(#23)
    const DT = ['Object', 'String', 'Number', 'Boolean', 'Date'];
    lap('K5');
    // 특수 편집기(K5 · 2026-10-30 신설) — 표본 값을 에디터로 넣고 확정 뒤 셀 값이 보존되는지(에디터 열림·값 확정·재표시)
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'K5')) {
      const b = binding(x.target); const ir = await inRow(b);
      if (!ir && inRowMissing.has(b)) { put(x.row_id, 'NA', `${b}: 현재 그리드에 없음 — 표시 여부는 A5`); continue; }
      if (!ir) { put(x.row_id, 'ERROR', `[측정 경로 누락] ${b}: 편집 가능한 행 없음 — 특수 편집기 입력 동작 미측정(편집 여부는 D1)`); continue; }
      const sample = 'K5 sample'; const ok = await probe.setByEditor(p, ir.row, b, sample); await p.waitForTimeout(300);
      const got = (await probe.value(p, ir.row, b)) ?? '';
      await restore(b, ir);
      put(x.row_id, ok && String(got).includes(sample) ? 'PASS' : 'FAIL', `${b} r${ir.row}: 표본 '${sample}' 입력 → 에디터 ${ok ? '확정' : '열림/확정 실패'} · 재표시 값 '${String(got).slice(0, 60)}' (${x.expected})${ok && String(got).includes(sample) ? '' : ' — 특수 편집기 입력이 보존되지 않음(TO-BE 셀 에디터 유형·formatter 확인)'}`);
    }
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'D5')) {
      const b = await bindingOf(x); const info = b ? await probe.colInfo(p, b) : null;
      if (!info) { put(x.row_id, 'NA', `${b} 현재 그리드에 없음 — 표시 여부는 A5`); continue; }
      const want = (/AS-IS (\w+)/.exec(x.expected) || [])[1] || '';
      const isNum = info.dataType === 2 || /^[nNcCpP]\d*$/.test(info.format);
      const isDate = info.dataType === 4 || /y{2,}|M{2}|d{2}/.test(info.format);
      let ok = true;
      if (want === 'COMBO') ok = info.hasMap || !!info.editor;
      else if (want === 'NUMBER') ok = isNum;
      else if (want === 'DATE' || want === 'DATETIME') ok = isDate;
      else if (want === 'CHECK') ok = info.dataType === 3 || info.hasMap;
      const desc = `dataType=${DT[info.dataType] || info.dataType} · dataMap=${info.hasMap ? 'Y' : 'N'}${info.editor ? ' · editor' : ''}${info.format ? ' · format=' + info.format : ''}`;
      // 2026-11-06(SCP0084 조치 필요 10·11번 허위 FAIL): 셀 입력 방식(D5)은 사용자가 값을 넣는 칸에만 의미가 있다. 콤보 기대 칸이 TO-BE 에서
      //   편집 개시가 안 되고(beginningEdit 차단) 조회 결과 값도 전부 비어 있으면(표시할 코드→이름 변환도 없음) 입력 방식 차이가 드러날 곳이 없다 → NA(근거 기록).
      //   값이 하나라도 있으면 콤보 이름 표시(dataMap) 차이가 보이므로 종전대로 판정한다.
      if (!ok && want === 'COMBO') {
        const ed = await probe.editable(p, 0, b).catch(() => null);
        const filled = await p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c || !c.collectionView) return -1; let n = 0; for (const it of c.collectionView.sourceCollection || []) { const v = it[${JSON.stringify(b)}]; if (v !== null && v !== undefined && String(v).trim() !== '') n++; } return n; })()`).catch(() => -1) as number;
        // 2026-11-10 T198(SSP0060 D5 4건 · SSP0003 6·7번): 편집 불가 칸은 입력 방식(에디터)이 의미 없다 — 값이 있으면 남는 차이는 '코드↔이름 표시' 뿐이고 그것은 에디터 유무로 판정할 수 없다 → 판정필요(표시값 표본 근거)
        if (ed === false && filled > 0) { const smp = await p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; const col = c && c.columns.getColumn(${JSON.stringify(b)}); if (!col) return []; const o = new Set(); for (let r = 0; r < Math.min(c.rows.length, 200) && o.size < 5; r++) { const v = c.getCellData(r, col.index, true); if (v != null && String(v).trim()) o.add(String(v).trim()); } return [...o]; })()`).catch(() => []) as string[]; put(x.row_id, '판정필요', `${b}: AS-IS ${want} ↔ TO-BE ${desc} — 편집 불가 칸(편집 개시 차단)이라 입력 방식 차이는 없음 · 남는 차이는 표시값(코드↔이름)뿐 — 표시 표본 [${smp.join(', ')}] 을 AS-IS 표시와 대조 필요(T198)`); continue; }
        if (ed === false && filled === 0) { put(x.row_id, 'NA', `${b}: AS-IS ${want} ↔ TO-BE ${desc} — 편집 불가 칸(편집 개시 차단)이고 조회 결과 값 0건이라 입력 방식·콤보 이름 표시 차이가 생길 곳 없음(대상 아님)`); continue; }
      }
      put(x.row_id, ok ? 'PASS' : 'FAIL', `${b}: AS-IS ${want} ↔ TO-BE ${desc}${ok ? '' : ' — AS-IS ' + want + ' 에디터가 아님'}`);
    }
    { const ee = await probe.editorErrors(p); if (ee.length) console.log(`[editor] T60 편집기 생성 예외 ${ee.length}건(편집 가능으로 판정·프로브 계속) — ${[...new Set(ee)].slice(0, 6).join(' | ')}`); }
    lap('H2');
    // 편집 표시(H2) — 편집 가능 셀 = 노랑(wj-cell-editable) / 편집 불가 = 흰색(회색 wj-cell-non-editable 은 특수 경우만, hook #95)
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'H2')) {
      const dp = await resolveDyn(x); const b = dp ? dp.b : binding(x.target); const ev: string[] = []; let fail = false; let human = false; let probed = 0;
      const exRow = dp && dp.valueRow != null ? { row: dp.valueRow } : ex;
      const targets: Array<[string, { row: number } | null, Map<string, boolean>]> = [['기존행', exRow, editEx], ['신규행', nr, editNew]];
      if (dp && dp.emptyRow != null && dp.emptyRow !== exRow?.row) targets.push(['기존행(빈 셀)', { row: dp.emptyRow }, new Map()]);
      for (const [nm, ref, mp] of targets) {
        if (!ref) continue;
        const cls = await probe.cellClasses(p, ref.row, b); if (cls == null) continue;
        const popupCell = /CELL=FPModal/i.test(x.asis_ref || '') || /FPModal/.test(x.expected || '');  // 팝업 입력 셀 = 사용자가 값을 바꿀 수 있는 셀(더블클릭 팝업) → 노랑 정상(CR-072)
        const e0 = mp.has(b) ? mp.get(b) : await probe.editable(p, ref.row, b); if (e0 == null && !popupCell) continue;
        const e = popupCell ? true : e0;
        probed++; const yellow = /wj-cell-editable/.test(cls); const gray = /wj-cell-non-editable/.test(cls);
        // 2026-11-18 SCP0111 사용자 판정(V-03e0d108·V-2dc9a06a 'TO-BE RULE'): 메타가 FPModal 이 아니어도 더블클릭 입력 팝업이 열리면 편집 가능 칸 — 노랑 정상(CR-072)
        if (!e && yellow) { const pt = await probe.popupOnDblclick(p, ref.row, b); if (pt) { ev.push(`${nm} 더블클릭 입력 팝업 '${pt}' 열림 → 편집 가능 칸 노랑 일치(CR-072)`); continue; } }
        if (e && !yellow) { fail = true; ev.push(`${nm} 편집 가능인데 노랑 아님`); }
        else if (!e && yellow) { fail = true; ev.push(`${nm} 편집 불가인데 노랑`); }
        else if (!e && gray) { human = true; ev.push(`${nm} 잠금 회색(특수 경우만 허용)`); }
        else ev.push(`${nm} 편집=${e}${popupCell ? '(팝업 입력 셀)' : ''} 표시 일치`);
      }
      /* 2026-11-26 SCP0005: 컬럼은 있는데 셀을 못 읽은 경우는 해당없음이 아니라 미검증(재지 못한 행 = ERROR) */
      if (!probed) { const has = !!(await probe.colInfo(p, b).catch(() => null)); put(x.row_id, has ? 'ERROR' : 'NA', has ? `[측정 실패] ${b} 컬럼은 그리드에 있음 · 셀 표시(클래스)·편집 여부를 읽지 못함` : `${b} 현재 그리드에 없음`); continue; }
      let res: Res['result'] = 'PASS'; if (fail) res = 'FAIL'; else if (human) res = '판정필요';
      put(x.row_id, res, `${b}${dp ? ' (' + dynTag(x, dp) + ')' : ''}: ${ev.join(' · ')}${fail ? ' — 셀 색(wj-cell-editable 노랑)과 실제 편집 가능 여부가 다름(FE formatter/editLock · 메타 INPUT_TP_CD)' : ''}`);
    }
    lap('A2');
    // 코드→Name 표시(A2) — 기존행 원값이 dataMap 에 이름이 있는데 화면에 코드 그대로면 FAIL
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'A2')) {
      const b = binding(x.target);
      if (!ex) { put(x.row_id, 'ERROR', '조회 결과 0행 — 측정 불가(데이터 없음 · 검사기 미검증)'); continue; }
      const raw = (await probe.value(p, ex.row, b)) ?? '';
      if (!raw) { put(x.row_id, '판정필요', `${b} 기존행 값 공란 — 다른 행으로 확인`); continue; }
      const disp = (await probe.displayText(p, ex.row, b)) ?? ''; const nm = await probe.mapName(p, b, raw);
      if (nm == null) { put(x.row_id, '판정필요', `${b} dataMap 없음 — 에디터 유형(D5) 행 참고 · 표시 '${disp}'`); continue; }
      // 사용자 룰(2026-10-26): 코드/NAME 표시는 AS-IS 와 동일 — AS-IS 가 조회 시점(로드 경로)에 콤보(NAME)인 컬럼만 코드 표시를 FAIL. Insert/Edit 때만 콤보인 컬럼은 AS-IS 도 코드
      const asisName = pick(r => r.source === 'ASIS' && /SetCellTypeCombo/.test(r.expected || '') && /(FindData_Main|SetImageCell|Set_ValidTextColor|InitSpread|CreateSpread)/.test(r.asis_ref || '')).some(r => r.target.split(',').map(t => t.trim()).includes(b));
      const codeShown = disp === raw && nm !== raw && nm !== '';
      put(x.row_id, codeShown && asisName ? 'FAIL' : 'PASS', `${b}: 원값 '${raw}' → 표시 '${disp}' (이름 '${nm}') · AS-IS 조회 시점 ${asisName ? 'NAME(콤보)' : '코드(TextCell · 콤보는 Insert/Edit 때만)'}${codeShown && asisName ? ' — AS-IS 는 NAME 인데 코드 표시' : codeShown ? ' — 코드 표시 = AS-IS 동일' : ''}`);
    }
    lap('C2');
    // 셀 Cascade(C2) — AS-IS ComboSelChange 등에서 원천 셀 값에 따라 대상 셀 콤보를 바꿈 → 원천 값을 바꾸면 대상 후보가 달라져야 한다
    for (const x of pick(x => x.source === 'ASIS' && x.rule_id === 'C2')) {
      const src = resolveSrc(x.condition, x.asis_ref);
      const tgt = x.target.split(',').find(t => /^[A-Z0-9_]+$/.test(t) && t !== src) || '';
      if (!src || !tgt) { put(x.row_id, '판정필요', `원천/대상 해석 불가 — 조건 '${x.condition.slice(0, 100)}'`); continue; }
      if (!crBase) { put(x.row_id, 'ERROR', '조회 결과 0행 — 연쇄 측정 불가'); continue; }
      const cr = await srcRowOf(src);  // T268
      if (!(await probe.editable(p, cr.row, src))) { put(x.row_id, '판정필요', `원천 ${src} ${cr.nm} 편집 불가(신규행·기존행·앞 40행 모두)`); continue; }
      const cands = [...new Set(((await probe.candidates(p, cr.row, src)) || []).filter(Boolean))];
      const sigs = new Map<string, string>(); const ev: string[] = [];
      // 대표값 = (코드 접미 × 원천 항목의 분기 속성 조합)별 1개 — AS-IS 분기는 접미('E'/'A')와 속성(OSP_YN 등)으로 갈린다.
      //   2026-10-24 SCP0007: 접미만으로 고르면 외주(OSP_YN='Y') From Site 가 빠져 PLANT 분기를 못 건드리고 '후보 동일' 판정필요가 났다
      const attrOf = new Map((await probe.candidateAttrs(p, src)).map(a => [a.v, a.attrs]));
      const groups = new Map<string, string>();
      for (const v of cands) { const g = (/[-_]([A-Za-z0-9]+)$/.exec(v) || [, ''])[1] + '|' + JSON.stringify(attrOf.get(v) || {}); if (!groups.has(g)) groups.set(g, v); }
      const tryVals = [...groups.values(), ...cands.filter(v => ![...groups.values()].includes(v))].slice(0, Math.max(5, Math.min(groups.size, 10)));
      for (const v of tryVals) {
        if (!(await probe.setByEditor(p, cr.row, src, v))) continue;
        await p.waitForTimeout(500);
        const tc = (await probe.candidates(p, cr.row, tgt)) || [];
        sigs.set(v, `${tc.length}:${[...tc].sort().join('|')}`); ev.push(`${src}='${v}' → ${tgt} 후보 ${tc.length}건`);
        (RT.gridCascade = RT.gridCascade || []).push({ src, v, tgt, cands: [...new Set(tc.filter(Boolean))], ctx: await (async () => { const o: Record<string, string> = {}; for (const k of ['DIVISION_ID', 'DEPT_ID', 'TEAM_ID', 'END_CUSTOMER', 'SCM_SITE_ID']) { const q = await probe.value(p, cr.row, k).catch(() => null); if (q) o[k] = String(q); } return o; })() }); // 원천 값별 후보 덤프(EG088) — combo_oracle 이 AS-IS 원천으로 대조
      }
      if (sigs.size < 2) { put(x.row_id, '판정필요', `원천 값 2개 이상 입력 불가(후보 ${cands.length}) — ${ev.join(' · ')}`); continue; }
      const distinct = new Set(sigs.values()).size >= 2;
      put(x.row_id, distinct ? 'PASS' : '판정필요', `${ev.join(' · ')}${distinct ? '' : ' — 원천 값과 무관하게 후보 동일(AS-IS 필터 분기 조건 확인 필요)'} (AS-IS ${x.asis_ref.slice(0, 60)})`);
    }

    const untr = await nscm.untranslatedTexts();
    for (const x of pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'I2'))
      if (untr.length) put(x.row_id, 'FAIL', `조회·Insert 후 '_' 폴백 노출: ${untr.join(' / ')}`);

    lap('C6');
    // 무변경 편집 종료 시 연쇄 미발동(C6) — 원천 셀을 더블클릭해 편집기를 열고 값 변경 없이 Esc → 대상 셀 값이 그대로여야 한다
    //   (2026-10-23 SCP0007 실측: From Site 더블클릭+Esc 만으로 To Site 가 지워짐 — AS-IS ComboSelChange 는 값 변경 때만 발동)
    const c6 = pick(x => x.source === 'ASIS' && x.rule_id === 'C6');
    const bySrc = new Map<string, Record<string, string>[]>();
    for (const x of c6) {
      { const tv = targetVarCol(x); if (tv) { put(x.row_id, 'ERROR', `[측정 경로 없음] 대상 칸이 변수(${tv}) — 칸 범위 조건 측정 필요 (AS-IS ${x.asis_ref.slice(0, 80)})`); continue; } }  // 20261127134521_SELF_2
      const src = resolveSrc(x.condition, x.asis_ref); const k = src || '?'; bySrc.set(k, [...(bySrc.get(k) || []), x]);
    }
    for (const [src, xs0] of bySrc) {
      let xs = xs0;
      if (src === '?') { for (const x of xs) put(x.row_id, condTruncated((x.condition.split('▸').pop() || '').trim()) ? 'ERROR' : '판정필요', condTruncated((x.condition.split('▸').pop() || '').trim()) ? `[측정 경로 없음] 원천 분기 조건 문구가 잘려 컬럼을 못 읽음('…${x.condition.slice(-60)}') — 원장 조건 전문 필요(T568)` : `원천 컬럼 분기 해석 불가 — 조건 '${x.condition.slice(0, 100)}'`); continue; }
      // 20261127134521_SELF: 대상 = 원천 칸 자신인 행 중 붙여넣기 보정·같은 칸 다른 행 전파 형태는 따로 잰다(못 재면 사유를 나눠 ERROR)
      //   전파 형태 = 키 칸 값이 같은 행 r0·r1 에서 r0 원천을 더블클릭+Esc(값 변경 없음) 뒤 r0·r1 원천 값이 그대로인지
      { const own: Array<[Record<string, string>, PeerShape]> = [];
        for (const x of xs) { const tg = x.target.split(',').filter(t => /^[A-Z0-9_]+$/.test(t)); if (tg.length && tg.every(t => t === src)) { const sh = peerShape(x, src); if (sh) own.push([x, sh]); } }
        const ref = (x: Record<string, string>) => x.asis_ref.slice(0, 80);
        for (const [x, sh] of own) {
          if (sh.kind === 'paste') put(x.row_id, 'ERROR', `[측정 경로 없음] 붙여넣기 자기 칸 보정(AS-IS ${ref(x)}) — 붙여넣기 측정 필요`);
          else if (sh.kind === 'nokey') put(x.row_id, 'ERROR', `[측정 경로 없음] 같은 칸 다른 행 전파 기준 칸 미해석 — 반복 변수 ${sh.loop} 로 읽은 Def 칸을 AS-IS 액션(같은 메서드 ${methodOf(x.asis_ref)})에서 못 찾음 (AS-IS ${ref(x)})`);
        }
        const keyed = own.filter(o => o[1].kind === 'key');
        for (const [x, sh] of keyed) {
          if (!crBase) { put(x.row_id, 'ERROR', '조회 결과 0행 — 같은 칸 다른 행 전파 측정 불가'); continue; }
          const pr = await peerPair(sh.key, src);
          if (!pr) { put(x.row_id, 'ERROR', `[미검증] ${src} 값 변경 없이 편집 종료: 키 칸 ${sh.key} 값이 같고 원천이 편집 가능한 기존 행 둘이 없음(데이터 조건 · 측정 재료 없음) (AS-IS ${ref(x)})`); continue; }
          const b0 = String((await probe.value(p, pr.r0, src)) ?? ''); const b1 = String((await probe.value(p, pr.r1, src)) ?? '');
          if (!b0.trim()) { put(x.row_id, 'ERROR', `[미검증] ${src} r${pr.r0} 원천 값 비어 있음 — 값 변경 없이 편집 종료 측정 재료 없음 (AS-IS ${ref(x)})`); continue; }
          const pt = await probe.cellCenter(p, pr.r0, src);
          if (!pt) { put(x.row_id, 'ERROR', `${src} r${pr.r0} 셀 위치 확인 불가`); continue; }
          await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
          const a0 = String((await probe.value(p, pr.r0, src)) ?? ''); const a1 = String((await probe.value(p, pr.r1, src)) ?? '');
          const lost = !sameV(a0, b0) || !sameV(a1, b1);
          if (!sameV(a0, b0)) await probe.setByEditor(p, pr.r0, src, b0).catch(() => false);
          if (!sameV(String((await probe.value(p, pr.r1, src)) ?? ''), b1)) await probe.setByEditor(p, pr.r1, src, b1).catch(() => false);
          put(x.row_id, lost ? 'FAIL' : 'PASS', `키 ${sh.key}='${pr.kv}' 같은 행 r${pr.r0}·r${pr.r1} · r${pr.r0} ${src}='${b0}' 더블클릭+Esc(값 변경 없음) → r${pr.r0} '${b0}'→'${a0}' · r${pr.r1} '${b1}'→'${a1}'${lost ? ' — 값 변경 없이 같은 칸 값이 바뀜(복원함)' : ''} (AS-IS ${ref(x)})`);
        }
        const done = new Set(own.map(o => o[0].row_id)); xs = xs.filter(x => !done.has(x.row_id)); if (!xs.length) continue; }
      if (!crBase) { for (const x of xs) put(x.row_id, 'ERROR', '조회 결과 0행 — 연쇄 측정 불가'); continue; }
      const cr = await srcRowOf(src);  // T268
      if (!(await probe.editable(p, cr.row, src))) { for (const x of xs) put(x.row_id, '판정필요', `원천 ${src} ${cr.nm} 편집 불가(신규행·기존행·앞 40행 모두)`); continue; }
      // 원천에 값이 없으면 채운다
      if (!((await probe.value(p, cr.row, src)) ?? '')) { const c = (await probe.candidates(p, cr.row, src)) || []; const v = c.find(t => t.trim()); if (v) { await probe.setByEditor(p, cr.row, src, v); await p.waitForTimeout(600); } }
      // 대상(연쇄로 바뀌는 칸)들: 콤보면 값이 없을 때 후보로 채운다
      const tgts0 = [...new Set(xs.flatMap(x => x.target.split(',')).filter(t => /^[A-Z0-9_]+$/.test(t) && t !== src))];
      // 2026-11-25 T564(SCP0005 C6 V-4ce029f5·V-4ad20009·V-3fa9771e "LT_WAIT_SHIPPING='0' 더블클릭+Esc(값 변경 없음) → — 대상 값을 채우지 못해 판정 불가"): AS-IS 분기(cs:1005~1028)가 바꾼 칸 자신을 "0" 으로 되돌리는 행이라
      //   대상 = 원천 자신인데 대상 목록에서 원천을 빼 대상 0개로 끝났다. 원천 값도 되돌림 값 '0' 과 같아 대조가 안 됐다 → 자기 대상 행은 원천 칸 자체를 대상으로 보고,
      //   원천 값이 비었거나 되돌림 값과 같으면 먼저 다른 값을 넣는다(숫자 칸 = 기존 행 0 아닌 최다 값 · 없으면 '1' · 콤보 = 되돌림 값 아닌 첫 후보). 그 뒤 더블클릭+Esc 로 값이 그대로인지 본다
      const selfT = !tgts0.length && xs.some(x => x.target.split(',').includes(src)); let selfHow = '';
      if (selfT) {
        const lit = (/"([^"]*)"\s*;?\s*$/.exec(xs[0].expected || '') || [])[1]; const cur = String((await probe.value(p, cr.row, src)) ?? '');
        // 되돌림 값을 expected 에서 못 읽으면(ledger expected = '원천 셀을 값 변경 없이 편집 종료하면 대상 셀 값 유지') 숫자 0 을 되돌림 값과 같은 값으로 본다(AS-IS cs:1005~1028 되돌림 값 "0")
        if (!cur || (lit !== undefined ? cur === lit : /^-?0+(\.0+)?$/.test(cur))) {
          const vs = (((await probe.columnValues(p, src).catch(() => null)) || []) as unknown[]).map(v => String(v ?? '').trim()).filter(Boolean); const nums = vs.filter(v => /^-?\d+(\.\d+)?$/.test(v));
          let v = ''; if (nums.length && nums.length === vs.length) { const fq = new Map<string, number>(); for (const z of nums) if (Number(z) !== 0 && z !== lit) fq.set(z, (fq.get(z) || 0) + 1); v = [...fq.entries()].sort((a, b) => b[1] - a[1]).map(z => z[0])[0] || '1'; }
          else { const c = (await probe.candidates(p, cr.row, src)) || []; v = c.find(t => t.trim() && t !== lit) || ''; }
          const ok = v ? await probe.setByEditor(p, cr.row, src, v).catch(() => false) : false; await p.waitForTimeout(600);
          selfHow = `전제: 원천 '${cur}'(되돌림 값 '${lit ?? '?'}') → '${v}' 입력 ${ok ? '성공' : '실패'} 뒤 · T564 · `;
        }
      }
      const tgts = selfT ? [src] : tgts0;
      for (const t of tgts) {
        if (t === src || ((await probe.value(p, cr.row, t)) ?? '')) continue;
        const c = await probe.candidates(p, cr.row, t); const v = c && c.find(s2 => s2.trim());
        if (v) { await probe.setByEditor(p, cr.row, t, v); await p.waitForTimeout(400); }
      }
      const before = Object.fromEntries(await Promise.all(tgts.map(async t => [t, (await probe.value(p, cr.row, t)) ?? ''] as const)));
      const pt = await probe.cellCenter(p, cr.row, src);
      if (!pt) { for (const x of xs) put(x.row_id, 'ERROR', `${src} 셀 위치 확인 불가`); continue; }
      await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
      const after = Object.fromEntries(await Promise.all(tgts.map(async t => [t, (await probe.value(p, cr.row, t)) ?? ''] as const)));
      const srcAfter = (await probe.value(p, cr.row, src)) ?? '';
      const lost = tgts.filter(t => before[t] && before[t] !== after[t]);
      const ev = `${selfHow}${src}='${srcAfter}' 더블클릭+Esc(값 변경 없음) → ${tgts.map(t => `${t} '${before[t]}'→'${after[t]}'`).join(', ')}`;
      for (const x of xs) put(x.row_id, lost.length ? 'FAIL' : (tgts.some(t => before[t]) ? 'PASS' : '판정필요'), lost.length ? `${ev} — 값 변경 없이 연쇄가 발동해 ${lost.join(',')} 초기화` : (tgts.some(t => before[t]) ? ev : `${ev} — 대상 값을 채우지 못해 판정 불가`));
    }

    lap('E5');
    // 후보 밖 값 입력 차단(E5) — 마지막(행 값을 오염시키므로). 콤보 셀에 목록에 없는 값을 넣으면 거부돼야 한다
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'E5')) {
      const b = binding(x.target);
      const ir = await inRow(b);
      if (!ir) { put(x.row_id, ex || nr ? 'PASS' : 'ERROR', ex || nr ? `${b} 신규행·기존행 모두 편집 불가 — 입력 경로 없음` : '조회 결과 0행 — 목록 밖 값 입력 측정 불가'); continue; }
      if ((await probe.candidates(p, ir.row, b)) == null) { put(x.row_id, '판정필요', `${b} 콤보(dataMap) 없음 — D5 행 참고`); continue; }
      const bad = 'ZZ_E2E_NOT_IN_LIST'; await probe.setByEditor(p, ir.row, b, bad); const got = (await probe.value(p, ir.row, b)) ?? ''; await restore(b, ir);
      put(x.row_id, got === bad ? 'FAIL' : 'PASS', `${b}: 목록 밖 '${bad}' 입력 → 값 '${got}'${got === bad ? ' — 후보 밖 값이 저장 대상' : ''}`);
    }

    lap('E7');
    // 팝업 입력 컬럼 Key-in 검증(E7 · 2026-10-30 SSP45 공통요건 23) — 팝업으로 고르는 셀에 직접 입력이 열리면 잘못된 값은 되돌리거나 검증 메시지로 막아야 한다.
    //   직접 편집이 막혀 있으면(D1 '팝업 입력' 기대 충족) key-in 경로가 없어 대상 없음(PASS). 마지막에 실행(행 값 오염) · 원값 복원 · 저장 안 함
    for (const x of pick(x => x.source === 'COLUMN' && x.rule_id === 'E7')) {
      const b = binding(x.target);
      const ir = await inRow(b);
      if (!ir) { put(x.row_id, 'PASS', `${b}: 신규행·기존행 모두 직접 편집 불가(팝업으로만 입력) — key-in 경로 없음(D1 기대 충족)`); continue; }
      const bad = 'ZZ_E2E_BAD_POPUP_KEY';
      // 2026-11-09 T173(SSP0025 7~9번 허위 FAIL): 기대는 '되돌림 또는 검증 메시지(저장 차단)' 인데 저장을 눌러 보지 않고 '값이 남음' 만으로 FAIL 을 냈다.
      //   AS-IS SSP0025 는 TextCellType(직접 입력 허용) + 저장 시 GetUserIDChk(MSG00251) 로 막는다(SaveData:400-408) · TO-BE 도 저장 시 USER_CHECK 로 막는다.
      //   → 값이 남고 즉시 메시지가 없으면 Save 를 눌러 '저장 시 차단' 을 실측한다. 필수 칸이 채워진 기존행을 우선(신규행은 필수 검사에 먼저 막힘) ·
      //     저장 구간은 조회(READ)·검증(CHECK/CHK/VALID) 요청만 서버로 보내고 나머지 call-proc 은 가로채 서버 미전송(DB 무변경) — 가로챈 요청 = 저장 시도
      const er = ex && ex.row !== ir.row && (await probe.editable(p, ex.row, b)) ? { row: ex.row, where: `기존행 r${ex.row}`, orig: (await probe.value(p, ex.row, b)) ?? '' } : ir;
      const typed = await probe.setByEditor(p, er.row, b, bad);
      await p.waitForTimeout(600);
      const got = (await probe.value(p, er.row, b)) ?? '';
      const alert = await nscm.alertText();
      if (alert) await nscm.clearDialogs();
      if (!typed) { await restore(b, er); put(x.row_id, 'PASS', `${b} ${er.where}: 편집기가 열리지 않음 — key-in 차단`); continue; }
      const kept = got === bad;
      if (!kept || alert) { await restore(b, er); put(x.row_id, 'PASS', `${b} ${er.where}: 잘못된 값 '${bad}' key-in → 셀 값 '${got}'${alert ? ` · 검증 메시지 '${alert.replace(/\s+/g, ' ').slice(0, 80)}'` : ''}${kept ? ' — 메시지로 차단' : ' — 되돌림'}`); continue; }
      let saveNote = 'Save 버튼 없음 — 저장 시 차단 미측정'; let res: 'PASS' | 'FAIL' | '판정필요' = '판정필요';
      if (await nscm.subButtonVisible('Save')) {
        const OK_RE = /[/][^/]*(SEARCH|GET|INIT|LIST|COMBO|CHECK|CHK|VALID)[^/]*[/]call-proc/i; const ANY = /[/]call-proc/; const blocked: string[] = []; const msgs: string[] = [];
        await p.route(ANY, async rt => { const u = rt.request().url(); if (OK_RE.test(u)) { await rt.fallback(); return; } blocked.push((u.match(/[/]([^/]+)[/]call-proc/) || [])[1] || u); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: '0', message: '', result: { O_RESULT_CURSOR: [{ CODE: '-1', MSG: '[E7 저장 차단 시험] 서버 미전송' }] } }) }); });
        try {
          await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined);
          for (let k = 0; k < 6; k++) { await p.waitForTimeout(1_000); const m = await nscm.alertText(); if (!m) { if (k >= 2) break; continue; } msgs.push(m.replace(/\s+/g, ' ').slice(0, 120)); await nscm.closeAlert('ok').catch(() => undefined); }
        } finally { await p.unroute(ANY).catch(() => undefined); await nscm.clearDialogs(); }
        const realMsgs = msgs.filter(m => !/저장하시겠|save\?|진행하시겠/i.test(m));
        if (blocked.length) { res = 'FAIL'; saveNote = `Save → 잘못된 값으로 저장 요청 시도 ${blocked.join(',')}(검사기가 가로채 서버 미전송)${realMsgs.length ? ` · 메시지 '${realMsgs.join(' / ')}'` : ''} — 저장 시에도 차단 안 됨`; }
        else if (realMsgs.some(m => m.includes(bad) || /미등록|등록되지|not registered|invalid|존재하지|없는 사용자/i.test(m))) { res = 'PASS'; saveNote = `Save → 검증 메시지 '${realMsgs.join(' / ')}' · 저장 요청 없음 — 저장 시 차단(AS-IS 저장 시 검증과 같은 방식)`; }
        else if (realMsgs.length) { saveNote = `Save → 다른 검증 메시지에 먼저 막힘 '${realMsgs.join(' / ')}' · 저장 요청 없음 — 이 칸의 잘못된 값 차단 여부 미확인`; }
        else saveNote = 'Save → 메시지·저장 요청 모두 없음 — 차단 여부 미확인';
      }
      await restore(b, er);
      put(x.row_id, res, `${b} ${er.where}: 잘못된 값 '${bad}' key-in → 셀 값 '${got}'(즉시 메시지 없음) · ${saveNote}`);
    }

    async function judgeEdit(x: Record<string, string>, e: boolean | null, where: string, row: number) {
      const b = binding(x.target);
      // 조건부 기대 — 그 행의 실제 값으로 AS-IS guard 를 계산해 확정(계산 불가면 판정필요 유지)
      if (e != null && /^조건부/.test(x.expected)) {
        const ev = await evalCondLock(x.expected, async c => (await probe.value(p, row, c)) ?? '');
        if (ev) { put(x.row_id, e === !ev.locked ? 'PASS' : 'FAIL', `${where} ${b} 편집=${e} · AS-IS ${ev.locked ? '잠금' : '편집 가능'} (행 값 ${ev.by})`); return; }
      }
      // 그리드에 없는 컬럼 = 이 Division·개인화·다른 시트(탭)에서 미표시 — 도구 오류가 아니라 이 조건에서 해당없음(표시 여부는 A5 행이 판정)
      if (e == null) { put(x.row_id, 'NA', `${where} ${b}: 현재 그리드에 없음(Division·개인화·다른 시트) — 표시 여부는 A5 행에서 판정`); return; }
      if (/^잠금 해석 실패/.test(x.expected)) { put(x.row_id, 'ERROR', `[잠금 해석 실패] ${where} ${b} 편집=${e} — AS-IS 잠금 문장을 해석하지 못해 기대값 없음(facts_lockrules 보강 대상): ${x.expected.slice(0, 160)}`); return; }
      // T114: AS-IS 일반 텍스트 셀 + 더블클릭 팝업(보조) — TO-BE 직접 입력+팝업 / 팝업 전용(CR-072) 모두 정상 · 잘못된 값 처리는 E7 · 팝업 동작은 G5
      if (/^팝업 보조 입력/.test(x.expected)) put(x.row_id, 'PASS', `${where} ${b} 직접 편집=${e} — AS-IS 일반 텍스트 셀(직접 입력 + 더블클릭 팝업) · TO-BE ${e ? '직접 입력 + 팝업' : '팝업 전용(CR-072)'} 정상(잘못된 값 처리 E7 · 팝업 동작 G5)`);
      else if (/^팝업 입력/.test(x.expected)) put(x.row_id, e ? 'FAIL' : 'PASS', `${where} ${b} 직접 편집=${e} (AS-IS 직접 입력 차단·더블클릭 팝업으로만 입력 — 팝업 동작은 G5 행)`);
      else if (/^편집 가능/.test(x.expected)) put(x.row_id, e ? 'PASS' : 'FAIL', `${where} ${b} 편집=${e} (AS-IS 편집 가능)`);
      else if (/^잠금/.test(x.expected)) put(x.row_id, e ? 'FAIL' : 'PASS', `${where} ${b} 편집=${e} (AS-IS 잠금)`);
      else put(x.row_id, '판정필요', `${where} ${b} 편집=${e} — 기대: ${x.expected.slice(0, 160)}`);
    }
  });

  test('그리드 더블클릭 팝업 인자(G5) — AS-IS 가 팝업에 넘기는 셀 값이 TO-BE 팝업 조회 요청에 들어가는지', async ({ nscm }) => {
    test.setTimeout(600_000);  // 2026-11-26 Division 순회(후보마다 조회 25초 상한) 포함
    const p = nscm.page;
    const g5 = pick(x => x.source === 'ASIS' && x.rule_id === 'G5' && /DoubleClick/.test(x.asis_ref));
    if (!g5.length) return;
    const actsP = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv');
    const acts = fs.existsSync(actsP) ? parseCsv(fs.readFileSync(actsP, 'utf8')) : [];
    const r = await nscm.openScreen(ID);
    if (!r.authorized) return;
    await nscm.search();
    await probe.waitRows(p);  // 시간 상한 120s(2026-10-29 횟수 상한 → 시간 상한)
    await nscm.clearDialogs();
    if ((await probe.rowCount(p).catch(() => 0)) <= 0) { const er = await ensureRows(nscm, 3, ID).catch(() => ({ via: '대안 조회 실패' })); console.log(`[ensureRows] G5 기본 조회 0행 → ${er.via}`); }  // 2026-11-26 VMO 20261126130851_SELF(R237)
    const ex = await probe.findRow(p, 'existing');
    let exRow = ex ? ex.row : -1; let divNote = '';  // 2026-11-26 Division 순회로 바뀐 기존 행(아래 팝업 셀이 이 Division 그리드에 없을 때)
    for (const x of g5) {
      const col = (/e\.Column\s*==\s*\w+\.GetColumnIndex\(\s*DefColumns\.([A-Z0-9_]+)(?![a-z])/.exec(x.condition) || [])[1];
      const method = (/\.(\w*DoubleClick\w*)/.exec(x.asis_ref) || [])[1] || 'CellDoubleClick';
      // 팝업 인자 원천 = 같은 핸들러에서 GetText/GetValue(e.Row, …DefColumns.X) 로 읽는 셀
      const srcCols = [...new Set(acts.filter(a => a.method === method && /Get(Text|Value)\(\s*e\.Row/.test(a.value + a.raw)).flatMap(a => [...(a.value + a.raw).matchAll(/DefColumns\.([A-Z0-9_]+)(?![a-z])/g)].map(m => m[1])))].filter(c => c !== col);
      if (!col || !ex) { put(x.row_id, !ex ? 'ERROR' : '판정필요', !ex ? `[측정 전제 미충족] Division·기간 대안 조회 뒤에도 조회 0행 (col=${col || '-'})` : `팝업 셀 해석 불가 (col=${col || '-'})`); continue; }  /* VMO 20261126130851_SELF: 0행 = 미검증 */
      let pt = await probe.cellCenter(p, exRow, col);
      if (!pt) {
        const all = (await probe.allBindings(p)) || [];
        if (all.includes(col)) { put(x.row_id, 'ERROR', `${col} 셀 위치 확인 불가(컬럼은 있음 — 도구 확인 필요)${divNote}`); continue; }
        /* 2026-11-26 사용자 '팝업 셀 33행도 Division 순회로 보완'(DMF0005 USER_ID_82·PRJ_OWNR_ID 등): 이 Division 그리드에 없는 팝업 셀 = Division 후보를 차례로 골라 그 컬럼과 기존 행이 있는 Division 에서 잰다.
           어느 Division 에도 없으면 해당없음(순회 기록을 근거로) · Division 칸이 없거나 선택 실패가 섞이면 미검증 */
        const fd = await findRowAcrossDivisions(nscm, async () => { const a = (await probe.allBindings(p)) || []; if (!a.includes(col)) return -1; const e2 = await probe.findRow(p, 'existing'); return e2 ? e2.row : -1; }, `${ID}#row:${col}`)  // 2026-12-03 VMO 20261202081936_SELF: 칸별 기록
          .catch(e => ({ row: -1, via: `순회 오류 ${String((e as Error)?.message || e).slice(0, 80)}` }));
        if (fd.row < 0) { const bad = /선택 실패|Division 칸 없음|순회 오류|시도 없음/.test(fd.via); put(x.row_id, bad ? 'ERROR' : 'NA', `${bad ? '[측정 경로 없음] ' : ''}팝업 셀 ${col} 이 그리드에 없음 · ${fd.via}`); continue; }
        exRow = fd.row; divNote = ` · ${fd.via.slice(0, 160)}`;
        pt = await probe.cellCenter(p, exRow, col);
        if (!pt) { put(x.row_id, 'ERROR', `${col} 셀 위치 확인 불가(Division 순회 뒤 컬럼은 있음)${divNote}`); continue; }
      }
      const vals = Object.fromEntries(await Promise.all(srcCols.map(async c => [c, (await probe.value(p, exRow, c)) ?? ''] as const)));
      const before = nscm.calls.length;
      pt = (await probe.cellCenter(p, exRow, col)) || pt;  // 값 읽기로 스크롤이 움직였을 수 있어 다시 잡음
      await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(2_500);
      const pop = nscm.calls.slice(before).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn));
      const body = pop.map(c => c.body || '').join(' ');
      // 값이 그대로 없더라도 같은 이름의 요청 키(FROM_CITY → fromCity)가 비어 있지 않으면 전달된 것으로 본다 — 명칭→코드 환산(TRUCK→TRK) 허용(2026-10-23 오탐)
      const camel = (c: string) => c.toLowerCase().replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase());
      const keyFilled = (c: string) => [camel(c), camel(c).replace(/Name$/, '')].some(k => new RegExp(`"${k}"\\s*:\\s*"[^"]+"`).test(body));
      const missing = Object.entries(vals).filter(([c, v]) => v && !body.includes(v) && !keyFilled(c)).map(([c, v]) => `${c}='${v}'`);
      const filled = Object.entries(vals).filter(([, v]) => v).length;
      if (!pop.length) put(x.row_id, 'FAIL', `기존행 ${col} 더블클릭 후 팝업 조회 호출 없음 (AS-IS ${x.asis_ref.slice(0, 60)})`);
      // 2026-11-19 SSP0014 미검증 해소(T352): AS-IS 핸들러가 팝업에 넘기는 셀 값이 없으면(GetText/GetValue(e.Row, …) 0개 · SSP0014 UserInfoPopup = SSOUserYN·SingleSelectYn·Language 만) 대조할 인자가 없다 —
      //   종전엔 '원천 셀() 값이 모두 비어' 판정필요(16행). 팝업 조회 호출이 있으면 PASS(셀 값 인자 0개 근거 = 핸들러 원문)
      else if (!srcCols.length) put(x.row_id, 'PASS', `AS-IS ${method} 의 ${col} 분기는 팝업에 셀 값을 넘기지 않음(GetText/GetValue(e.Row, …) 0개 · actions.csv) · TO-BE 팝업 호출 ${pop.map(c => `${c.sheet}/${c.btn}`).join(',')} — 셀 값 인자 대조 대상 없음`);
      else if (!filled) put(x.row_id, '판정필요', `원천 셀(${srcCols.join(',')}) 값이 모두 비어 인자 대조 불가 — 다른 행으로 재확인`);
      else put(x.row_id, missing.length ? 'FAIL' : 'PASS', `팝업 호출 ${pop.map(c => `${c.sheet}/${c.btn}`).join(',')} · AS-IS 인자 원천 ${srcCols.join(',')} · 요청에 없음: ${missing.join(', ') || '없음'} · 요청 ${body.slice(0, 200)}${divNote}`);
      // 팝업 표준(H6) — 팝업이 열린 상태에서: 버튼 순서 OK→CLOSE · 그리드 No. 컬럼 · 건수 표시 (확정 규칙 CR-005 · C8)
      for (const h of pick(y => y.source === 'ASIS' && y.rule_id === 'H6' && y.target === x.target)) {
        if (!pop.length) { put(h.row_id, '판정필요', '팝업이 열리지 않아 표준 확인 불가(G5 행 참고)'); continue; }
        const d = await p.evaluate(() => {
          const dlg = [...document.querySelectorAll('[role="dialog"], .MuiDialog-root')].filter(e => (e as HTMLElement).getBoundingClientRect().height > 0).pop() as HTMLElement | undefined;
          if (!dlg) return null;
          const btns = [...dlg.querySelectorAll('button')].map(b => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean);
          // No. 는 좌상단 코너(.wj-topleft, 행 머리글 영역)에 있을 수 있다 — 컬럼 헤더만 보면 'Route Id' 를 첫 컬럼으로 오인(2026-10-23 H6 오탐 3건)
          const corner = [...dlg.querySelectorAll('.wj-topleft .wj-cell')].map(c => (c as HTMLElement).innerText.trim()).filter(Boolean);
          const hdr = [...corner, ...[...dlg.querySelectorAll('.wj-colheaders .wj-cell')].map(c => (c as HTMLElement).innerText.trim()).filter(Boolean)];
          const text = dlg.innerText || '';
          return { btns, firstHdr: hdr[0] || '', count: /(Total|총)\s*[:：]?\s*[\d,]+|[\d,]+\s*건/i.test(text) };
        });
        if (!d) { put(h.row_id, '판정필요', '팝업 대화상자 DOM 확인 불가'); continue; }
        const okI = d.btns.findIndex(t => /^(OK|확인|Apply|적용|Select|선택)$/i.test(t));
        const clI = d.btns.findIndex(t => /^(Close|닫기|Cancel|취소)$/i.test(t));
        const orderOk = okI >= 0 && clI >= 0 ? okI < clI : null;
        const noCol = /^No\.?$/i.test(d.firstHdr);
        // CR-100(2026-11-10 · T178): TO-BE 메타 공통 셀 팝업(FPModal·FPTextModal) 은 건수 표시 없음이 TO-BE 팝업 룰 — 결함 아님(eg_ingest.py CR100 과 같은 규칙)
        const cr100 = META_MODAL_COLS.has(String(col).toUpperCase()) && !d.count;
        const issues = [orderOk === false ? 'OK/CLOSE 순서 반대' : '', noCol ? '' : `첫 컬럼 '${d.firstHdr}'(No. 아님)`, d.count || cr100 ? '' : '건수 표시 없음'].filter(Boolean);
        put(h.row_id, issues.length ? 'FAIL' : (orderOk == null ? '판정필요' : 'PASS'), `팝업 버튼 [${d.btns.slice(0, 8).join(', ')}] · 첫 컬럼 '${d.firstHdr}' · 건수 ${d.count ? 'Y' : 'N'}${cr100 ? ` · [CR-100] ${col} = TO-BE 메타 공통 셀 팝업 — 건수 표시 없음은 TO-BE 팝업 룰(결함 아님)` : ''}${issues.length ? ' — ' + issues.join(' · ') : ''}${orderOk == null ? ' · OK/CLOSE 버튼 식별 불가' : ''}`);
      }
      await nscm.clearDialogs(); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    }
  });


  test('CRUD — 필수 공란 실제 저장 시도(E3) → 필수 채워 실제 저장·재조회·값 보존·정리(F1·F2·F4·F6)', async ({ nscm }) => {
    const t0 = Date.now();
    // T344: 본문이 어느 return 으로 끝나도 세션 그룹 재현(권한 분기 저장 경로)을 마지막에 한 번 돌린다
    const t210Left = new Set<string>(); const holder: { fn?: () => Promise<void> } = {}; const putRow = put;
    const crudBody = async () => {
    // 사용자 지시(2026-10-23): CRUD 테스트에서 저장을 실제로 실행해 판정한다(요청 차단 없음).
    //   PASS = 저장 요청 없이 필수 안내로 차단, 또는 서버(SP) 검증이 사용자 메시지로 차단
    //   FAIL = 무반응 · SQL 오류(ORA-/SQL Error) 노출 · 필수 공란 행이 실제로 저장됨(→ 증거에 '정리 필요' 표시)
    const e3 = pick(x => x.rule_id === 'E3' && (x.source === 'RULE_SCREEN' || (x.source === 'ASIS' && /Spread/.test(x.target))));
    const fAny = pick(y => y.source === 'RULE_SCREEN' && /^F[1246]$/.test(y.rule_id));
    if (!e3.length && !fAny.length) return; // E3(필수 표시 컬럼) 없는 화면도 CRUD 실제 저장은 검사한다(2026-10-24 DMF0005 9.8초 종료)
    if (NO_SAVE) { for (const x of [...e3, ...fAny]) put(x.row_id, 'ERROR', NO_SAVE_WHY); return; }
    test.setTimeout(900_000);
    const p = nscm.page;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) return;
    await nscm.search();
    await probe.waitRows(p);  // 시간 상한 120s(2026-10-29 횟수 상한 → 시간 상한)
    await nscm.clearDialogs();
    { const er = await ensureRows(nscm, 3, ID); if (er.via !== '기본 조회') console.log(`[ensureRows] ${er.via}`); }
    // Save 가 기본 탭에 없고 화면 안 탭(plan.mainSheets)이 여럿이면 Save 가 보이는 탭으로 옮겨 측정한다(2026-10-31 SCP0041: Save 는 Pack Hold Stock 탭 → 종전 'Save 비노출 = 조회 전용' NA)
    let tabNote = '';
    if (!(await nscm.subButtonVisible('Save'))) {
      const plan0 = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return null; } })() as { mainSheets?: { name: string }[] } | null;
      const names = (plan0?.mainSheets || []).map(s => s.name).filter(Boolean);
      for (const nm of names.slice(1)) {
        const rx = new RegExp(`^${nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
        const tab = p.getByRole('tab', { name: rx }).first(); const el = (await tab.isVisible({ timeout: 1_500 }).catch(() => false)) ? tab : p.getByRole('button', { name: rx }).first();
        if (!(await el.isVisible({ timeout: 1_000 }).catch(() => false))) continue;
        await el.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800);
        if (await nscm.subButtonVisible('Save')) { tabNote = ` [탭 '${nm}']`; console.log(`[crud] Save 는 탭 '${nm}' 에 있음 — 그 탭에서 측정`); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); break; }
      }
    }
    const fRows = (rid: string) => pick(y => y.source === 'RULE_SCREEN' && y.rule_id === rid && !/저장 행 수 불변|수정 감사 컬럼|저장 연계·이력|컬럼별 저장 왕복|0 값 저장|빈값 저장|2행 동시 저장/.test(y.target));  // DB 전후 대조 전용 행은 따로 판정
    // 저장 SP 의 TRACE F4 행 — _trace 는 진입·조회 경로에서 안 불리는 저장 SP 를 '저장 경로 — @verify CRUD 실저장 행에서 판정' 으로 NA 두었다 → 여기서 실제 저장 호출로 판정(2026-10-28, 그동안 두 화면 모두 NA 로 남아 있던 빈틈)
    const saveSpRows = pick(y => y.source === 'TRACE' && y.rule_id === 'F4' && /"et": "SP"/.test(y.condition) && /"btn": "(SAVE|INS|UPD|DEL)[^"]*"/i.test(y.condition) && !/"dead":\s*"/.test(y.condition)
      // 2026-11-20 T506(SCP0028 T-6b9a8ce8): 버튼 이름이 INSERT 여도 SP 이름이 _GET_ 인 조회 SP(일괄 입력 팝업 OK 뒤 후보 불러오기)는 저장 SP 가 아님. _trace 'BTN 팝업 경로'(T502)가 재고 여기서 덮지 않음
      && !/"name":\s*"[^"]*\b(?:P_)?\w*_GET_\w*"/i.test(y.condition));  // dead = 실행되지 않는 AS-IS 코드의 SP(2026-10-30)
    // cellChanged(2026-10-30 WP3): 셀을 바꾸고 Save 를 눌렀는데 저장 SP 호출이 0건 = 'Save 버튼이 저장 호출을 내지 않음' FAIL(종전 NA — SCP0111 #2 미검출)
    // 2026-11-19 T344(SCP0111 F4 2행 T210): onlyIds = 이 행들만 판정 · tag = 증거 머리말. T210(다른 저장 경로만 나감) 행은 t210Left 에 모아 세션 그룹 재현(holder.fn)이 다시 잰다
    const judgeSaveSp = (calls: typeof nscm.calls, msg: string, cellChanged = false, onlyIds?: Set<string>, tag = '') => {
      const put = (id: string, r: Res['result'], ev: string, ref?: string) => { if (/\(T210\)$/.test(ev)) t210Left.add(id); else t210Left.delete(id); putRow(id, r, tag + ev, ref); };
      for (const y of saveSpRows) {
        if (onlyIds && !onlyIds.has(y.row_id)) continue;
        const cps = [...y.condition.matchAll(/"sheet": "([^"]*)", "btn": "([^"]*)"/g)].map(m => ({ sheet: m[1], btn: m[2] }));
        const hit = calls.filter(c => cps.some(cp => c.sheet === cp.sheet && c.btn === cp.btn));
        // 2026-11-10 T210(SSP0060 v4 F4 3건): 메인 그리드 셀 1개 수정 + Save 로 main/SAVE 가 나가 PASS 인데, 다른 시트(planDetail)·다른 버튼(SAVE_SHIPMENT_REQUEST_DRAFTING) 저장 SP 까지
        //   '호출 0건 = Save 무반응' FAIL 로 썼다. 이번 저장에서 다른 저장 호출이 나갔으면 이 SP 경로는 이 시험이 누른 Save 의 대상이 아님 → 미측정(ERROR)
        const otherSave = calls.filter(c => /^(SAVE|INS|UPD|DEL)/i.test(c.btn || '') && !cps.some(cp => c.sheet === cp.sheet && c.btn === cp.btn));
        if (!hit.length && cellChanged && otherSave.length) { put(y.row_id, 'ERROR', `[측정 경로 없음] ${y.target}: 이번 Save 는 ${[...new Set(otherSave.map(c => `${c.sheet}/${c.btn}`))].join(', ')} 로 저장(정상 호출) — 이 SP 경로 ${cps.map(cp => cp.sheet + '/' + cp.btn).join(', ')} 는 다른 시트·버튼 저장이라 이 시험(메인 셀 수정·Save)에서 미측정(T210)`, 'E2E @verify CRUD 실저장'); continue; }
        if (!hit.length && cellChanged) { put(y.row_id, 'FAIL', `${y.target}: 셀을 수정하고 Save 를 눌렀는데 ${cps.map(cp => cp.sheet + '/' + cp.btn).join(', ')} 호출 0건 — Save 버튼이 저장 호출을 내지 않음${msg ? ` · 알림 '${msg.slice(0, 120)}'` : ''} (FE handleSave 편집 셀 추적/PROC_M SAVE 배선 확인)`, 'E2E @verify CRUD 실저장'); continue; }
        if (!hit.length) { put(y.row_id, 'NA', `${y.target}: 저장 실행 중에도 ${cps.map(cp => cp.sheet + '/' + cp.btn).join(', ')} 호출 없음 — 이 화면의 저장 버튼이 다른 call-proc 를 쓰거나 저장 요청이 나가지 않음(F2 참조)`, 'E2E @verify CRUD 실저장'); continue; }
        const body = hit.map(c => (c.res || '')).join(' ');
        const ora = /ORA-\d+|PLS-\d+|SQL Error|SQLException/i.exec(body + ' ' + msg);
        const code = hit.some(c => /"(?:CODE|code|ERR_CODE)"\s*:\s*"?-?[1-9]\d*"?/.test(c.res || ''));
        const http = hit.filter(c => c.status >= 400).map(c => c.status);
        const desc = hit.map(c => `${c.sheet}/${c.btn}:${c.status}${c.res ? ' 응답=' + c.res.replace(/\s+/g, ' ').slice(0, 160) : ''}`).join(' | ');
        if (ora || http.length) put(y.row_id, 'FAIL', `${y.target}: 저장 호출 ${hit.length}회 — ${ora ? 'SQL 오류 노출 ' + ora[0] : 'HTTP ' + http.join('/')} · ${desc}${msg ? ' · 화면 메시지 ' + msg.slice(0, 160) : ''}`, 'E2E @verify CRUD 실저장');
        else if (code) put(y.row_id, 'FAIL', `${y.target}: 저장 호출 ${hit.length}회 HTTP 200 이지만 결과 커서 CODE≠0(업무 검증 거부 또는 SP 오류) · ${desc}${msg ? ' · 화면 메시지 ' + msg.slice(0, 160) : ''}`, 'E2E @verify CRUD 실저장');
        else put(y.row_id, 'PASS', `${y.target}: 저장 호출 ${hit.length}회 HTTP 200 · SQL 오류 없음 · ${desc}`, 'E2E @verify CRUD 실저장');
      }
    };
    // 2026-11-19 T344(SCP0111 F4 2행): 저장 SP 경로가 권한 그룹으로 갈리는 화면(ADMIN 은 main/SAVEDETAIL, 그 밖은 main/SAVE)은 시험 계정 그룹 1개로는
    //   다른 경로를 못 잰다(T210 미측정). 다른 계정으로 저장하면 그 사람 명의 행이 생겨 복원 경로가 없다(결정 D10).
    //   → 같은 시험 계정 그대로, FE 가 읽는 세션 그룹 목록(/user/login·/user/session 응답 result.groups 와 sessionStorage 보관본)에서 그룹을 하나씩 빼고
    //     같은 수정 저장(edit-save: 1칸 수정 → Save → 재조회 → 원복 Save)을 다시 해 그 경로 호출을 잰다. 저장 계정이 같아 restore_touched(감사 칸 기준)가 그대로 되돌린다.
    //   서버 권한·DB 는 바꾸지 않는다(화면 분기만 재현). 어느 그룹을 빼도 그 경로가 안 나가면 시도 내역을 증거에 붙이고 미측정(ERROR) 유지
    holder.fn = async () => {
      if (!t210Left.size || NO_SAVE) return;
      const SK_RX = /\/user\/(session|login)(\?|$)/;
      const s0 = await p.evaluate(() => { for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i) || ''; const raw = sessionStorage.getItem(k) || ''; try { const j = JSON.parse(raw); const g = j && j.state && j.state.session && j.state.session.groups; if (Array.isArray(g)) return { k, raw, groups: g.map(String) }; } catch { /* JSON 아닌 키 */ } } return null; }).catch(() => null);
      const note = (why: string) => { for (const id of t210Left) { const r0 = results.filter(r => r.row_id === id).pop(); if (r0 && r0.result === 'ERROR') r0.evidence = (r0.evidence + ` · [세션 그룹 재현 T344] ${why}`).slice(0, 900); } };
      if (!s0 || !s0.groups.length) { note('세션 그룹 목록 없음 — 권한 그룹 분기 재현 불가'); return; }
      test.setTimeout(test.info().timeout + 600_000);
      let keep: string[] = s0.groups; const tried: string[] = [];
      const handler = async (route: import('@playwright/test').Route) => { const resp = await route.fetch(); let body = await resp.text(); try { const j = JSON.parse(body); if (j && j.result && Array.isArray(j.result.groups)) { j.result.groups = keep; body = JSON.stringify(j); } } catch { /* JSON 아님 — 그대로 */ } await route.fulfill({ response: resp, body }); };
      await p.route(SK_RX, handler);
      try {
        for (const g of s0.groups.slice(0, 4)) {
          if (!t210Left.size) break;
          if (Date.now() - t0 > 25 * 60_000) { tried.push('시간 한도(25분) — 남은 그룹 미시도'); break; }
          keep = s0.groups.filter(x => x !== g);
          await p.evaluate(({ k, raw, keep: kp }) => { const j = JSON.parse(raw); j.state.session.groups = kp; sessionStorage.setItem(k, JSON.stringify(j)); }, { k: s0.k, raw: s0.raw, keep });
          await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await p.waitForLoadState('networkidle').catch(() => undefined);
          const r1 = await nscm.openScreen(ID).catch(() => ({ authorized: false })); if (!r1.authorized) { tried.push(`'${g}' 제외: 화면 권한 없음`); continue; }
          await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
          await ensureRows(nscm, 3, ID).catch(() => undefined);
          if (!(await nscm.subButtonVisible('Save'))) { tried.push(`'${g}' 제외: Save 버튼 없음`); continue; }
          const b0 = nscm.calls.length; const ss = await focusSaveSheet(nscm, ID);
          const out = await crudCycle(nscm, test.info(), {}, `E2E_${new Date().toISOString().replace(/\D/g, '').slice(4, 12)}`, { mode: 'edit-save', excludeBindings: [...SAVE_KEYS] });
          await unfocusSaveSheet(nscm);
          const saves = nscm.calls.slice(b0).filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn || ''));
          tried.push(`'${g}' 제외: 편집 ${out.editable === false ? '불가' : out.editable ? '가능' : '판정 불가'} · 저장 호출 ${[...new Set(saves.map(c => `${c.sheet}/${c.btn}`))].join(', ') || '없음'}${ss ? ' · ' + ss : ''}`);
          const hitIds = new Set(saveSpRows.filter(y => t210Left.has(y.row_id) && [...y.condition.matchAll(/"sheet": "([^"]*)", "btn": "([^"]*)"/g)].some(m => saves.some(c => c.sheet === m[1] && c.btn === m[2]))).map(y => y.row_id));
          if (hitIds.size) judgeSaveSp(saves, out.saveErrors.join(' · ').replace(/\s+/g, ' ').slice(0, 300), true, hitIds, `[세션 그룹 재현 T344: 세션 그룹에서 '${g}' 제외 → 권한 분기 저장 경로 · 저장 계정 ${ACCOUNT} 그대로 · 수정 저장 ${out.saved ? '성공' : '실패'} · ${out.restored ? '원복 확인' : '원복 미확인(restore_touched 대상)'}] `);
        }
      } finally {
        await p.unroute(SK_RX, handler).catch(() => undefined);
        await p.evaluate(({ k, raw }) => sessionStorage.setItem(k, raw), { k: s0.k, raw: s0.raw }).catch(() => undefined);
        await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined);
      }
      if (t210Left.size) note(tried.join(' | ') || '재현 시도 없음');
    };
    const insVis0 = await nscm.subButtonVisible('Insert'); const saveVis = await nscm.subButtonVisible('Save'); void tabNote;
    const insEnabled = insVis0 ? await nscm.subButton('Insert').isEnabled({ timeout: 2_000 }).catch(() => false) : false;
    // 정리 키를 쓸 수 없는 화면(cleanup_spec mode=editonly) = 신규행을 만들지 않는다 — 기존행 수정·원복 저장으로만 측정(2026-10-31)
    const EDIT_ONLY = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8'))[ID]?.mode === 'editonly'; } catch { return false; } })();
    const insVis = insVis0 && insEnabled && !EDIT_ONLY;  // 보이지만 비활성(2026-10-31 SCP0111 FHD 뷰포트) = 신규행 경로 없음 → 수정 저장 경로
    if (insVis0 && !insEnabled) console.log('[crud] Insert 버튼 비활성 — 신규행 경로 대신 기존 행 수정 저장으로 측정');
    if (!saveVis) {
      // Save 버튼 자체가 없으면 저장 기능이 없거나(조회 전용) 권한이 없는 것 — 저장 검사 대상 아님(판정필요 금지 2026-10-27)
      for (const x of e3) put(x.row_id, 'NA', 'Save 버튼 비노출 — 저장 기능 없음(조회 전용) 또는 계정 권한 없음 → 저장 검사 대상 아님');
      for (const rid of ['F1', 'F2', 'F4', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'NA', 'Save 버튼 비노출 — 저장 기능 없음(조회 전용) 또는 계정 권한 없음 → 저장 검사 대상 아님');
      return;
    }
    // ── 수정 저장형 경로(기존 행 셀 1칸 수정 → Save → 재조회 반영 확인 → 원복 Save → 재조회 복원 확인 · lib/crud.ts edit-save)
    //   2026-10-28 사용자: SCP0096 저장 SQL 오류를 CheckList 가 놓침(Insert 없으면 저장 검사를 통째로 건너뛰던 결함)
    //   2026-10-30 WP3: Insert 가 보여도 신규행 경로가 막히면(Insert 후 신규행 없음·E3 뒤 신규행 소멸) 이 경로로 폴백 — SCP0111 #2 '저장 버튼 동작 안함' 이 '프로브 불가 → NA' 로 묻혔던 원인
    const editSaveProbe = async (why: string) => {
      const mark = `E2E_${new Date().toISOString().replace(/\D/g, '').slice(4, 12)}`;
      const before2 = nscm.calls.length;
      // 저장 전후 DB 스냅샷 — 원복 저장 전에 비교한다. 행 수 불변(F6) · 감사 컬럼(F8) · 연계·이력 표 변화(F7)
      const snapOf = (item: unknown): Snap | null => { try { return JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'Harness', 'verify', 'db_snapshot.py'), ID, JSON.stringify(item)], { encoding: 'utf8', timeout: 120_000, maxBuffer: 64 * 1024 * 1024 })); } catch (e) { console.log(`[snapshot] 실패 ${String(e).slice(0, 160)}`); return null; } };
      let snapA: Snap | null = null; let snapItem: unknown = null;
      const dbRows = (re: RegExp) => pick(y => y.source === 'RULE_SCREEN' && re.test(y.target));
      const ssNote = await focusSaveSheet(nscm, ID); if (ssNote) console.log(`[save-sheet] ${ssNote}`);
      const dbJudge = (a: Snap, b: Snap) => { const d = diffSnap(a, b); return [{ ys: dbRows(/저장 행 수 불변/), j: judgeRowCount(d, b.skipped) }, { ys: dbRows(/수정 감사 컬럼/), j: judgeAudit(d, ACCOUNT) }, { ys: dbRows(/저장 연계·이력 표/), j: judgeHistory(d, b.skipped) }]; };
      // D4(개선안 20261129154320_VISION): 같은 실행의 crud 시험이 같은 계정, 같은 조회, 같은 방식(기존 행 수정 → 저장 → 원복)으로 끝까지 통과한 왕복이 있으면 그 기록으로 판정한다.
      //   저장 오류가 있거나 저장 SP 행의 호출이 기록에 없거나 DB 대조가 PASS, NA 가 아니면 쓰지 않고 종전대로 저장 왕복. 끄기 = VERIFY_SAVE_REUSE=0
      const so = ((): SaveObs | null => {
        if (process.env.VERIFY_SAVE_REUSE === '0' || CL_SELFTEST || ROWS_ONLY.size || ssNote || tabNote) return null;
        const o = readSaveObs(ID, nscm.curUser, searchSig(nscm), RUN_ID, [...SAVE_KEYS]); if (!o) return null;
        if (o.calls.some(c => c.status >= 400 || /ORA-\d+|PLS-\d+|SQL Error|SQLException|"(?:CODE|code|ERR_CODE)"\s*:\s*"?-?[1-9]\d*"?/i.test(c.res || ''))) return null;
        if (!saveSpRows.every(y => [...y.condition.matchAll(/"sheet": "([^"]*)", "btn": "([^"]*)"/g)].some(m => o.calls.some(c => c.sheet === m[1] && c.btn === m[2])))) return null;
        return reusable(dbJudge(o.snapA, o.snapB).filter(z => z.ys.length).map(z => z.j).concat([{ result: 'PASS', evidence: '' }])) ? o : null;
      })();
      if (so) { for (const z of dbJudge(so.snapA, so.snapB)) for (const y of z.ys) put(y.row_id, z.j.result, `${z.j.evidence} · 같은 실행 crud 저장 왕복 기록(_save_obs.json ${so.at})으로 판정`, 'E2E @verify DB 대조'); }
      const out = so ? { ...so.out, notes: [`같은 실행 crud 저장 왕복 기록(_save_obs.json ${so.at})으로 판정`, ...so.out.notes] } : await crudCycle(nscm, test.info(), {}, mark, { mode: 'edit-save', excludeBindings: [...SAVE_KEYS],
        onBeforeSave: async (row) => { snapItem = await probe.rowItem(p, row); snapA = snapOf(snapItem); },
        onAfterSave: async (saved) => {
          const rc = dbRows(/저장 행 수 불변/); const au = dbRows(/수정 감사 컬럼/); const lk = dbRows(/저장 연계·이력 표/);
          const snapA2 = snapA as Snap | null;
          if (!saved || !snapA2) return;  // 표본이 막혔으면 컬럼별 왕복(저장 세부)이 같은 행을 잰다
          const snapB = snapOf(snapItem); if (!snapB) { for (const y of [...rc, ...au, ...lk]) put(y.row_id, 'ERROR', '[측정 경로 누락] 저장 후 스냅샷 실패', 'E2E @verify DB 대조'); return; }
          const d = diffSnap(snapA2, snapB); const j1 = judgeRowCount(d, snapB.skipped); const j2 = judgeAudit(d, ACCOUNT);
          for (const y of rc) put(y.row_id, j1.result, j1.evidence, 'E2E @verify DB 대조'); for (const y of au) put(y.row_id, j2.result, j2.evidence, 'E2E @verify DB 대조');
          { const j3 = judgeHistory(d, snapB.skipped); for (const y of lk) put(y.row_id, j3.result, j3.evidence, 'E2E @verify DB 대조'); }
        } });
      const saves = so ? so.calls as typeof nscm.calls : nscm.calls.slice(before2).filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn));
      if (ssNote) out.notes.unshift(ssNote); await unfocusSaveSheet(nscm);  // T224
      const note = out.notes.join(' · ').replace(/\s+/g, ' ').slice(0, 420);
      const errs = out.saveErrors.join(' · ').replace(/\s+/g, ' ').slice(0, 300);
      const sqlErrE = /ORA-\d+|PLS-\d+|SQL Error|SQLException/i.exec(errs + ' ' + saves.map(c => c.res || '').join(' '));
      const codeFailE = saves.some(c => /"(?:CODE|code|ERR_CODE)"\s*:\s*"?-?[1-9]\d*"?/.test(c.res || ''));
      const httpE = saves.filter(c => c.status >= 400).map(c => c.status);
      const desc2 = saves.map(c => `${c.sheet}/${c.btn}:${c.status}${c.req ? ' 요청=' + c.req.replace(/\s+/g, ' ').slice(0, 160) : ''}${c.res ? ' 응답=' + c.res.replace(/\s+/g, ' ').slice(0, 160) : ''}`).join(' | ').slice(0, 700);
      if (out.editable === false || out.editable == null) {
        // 측정 경로 누락 = 검사기/환경 한계(ERROR · 작업 원장 W7/W9) — NA(대상 없음) 로 묻지 않는다(2026-10-30 WP3)
        const how = out.editable === false ? '편집 가능 셀 없음(전 컬럼 잠금 또는 조회 행 0 · 계정 그룹 권한 확인)' : '편집 가능 여부 판정 불가';
        for (const rid of ['F1', 'F2', 'F4', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'ERROR', `[측정 경로 누락] ${why} → 수정 저장 경로: ${how} — 저장 검사 미실행 · ${note}`);
        judgeSaveSp(saves, errs);
        return;
      }
      if (!saves.length && NET_FAIL.test(`${note} ${errs}`)) { for (const rid of ['F1', 'F2', 'F4', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'ERROR', `[측정 실패] 저장 요청이 서버에 닿지 않음(화면 알림) — 저장 경로 미측정, 재실행 대상 · ${note}`); return; }  // T811
      // 2026-11-20 T372: crud 가 저장 전 검증 호출에서 멈춘 것을 '[업무 검증 차단]' 으로 남긴다(알림 문구를 못 읽은 실행 포함 · SSP0014 V-9526999b 'Save 버튼이 저장 호출을 내지 않음' 허위 FAIL)
      if (!saves.length && (classifyNoCall((/알림=([^·]*)/.exec(note) || [])[1] || '') === 'VALIDATION' || /\[업무 검증 차단\]/.test(note))) {
        // 고른 표본 값이 화면 업무 검증에 막힘 = 저장 경로 결함 아님(2026-11-01 SCP0028 0 값 행) — 컬럼별 왕복 행이 저장 경로를 잰다
        for (const rid of ['F1', 'F2', 'F4', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'ERROR', `[업무 검증 차단] 표본 값이 저장 전 검증에 막힘 — 저장 세부(컬럼별 왕복) 행 참조 · ${note}`);
        return;
      }
      // F4 — SQL 오류 · 저장 호출 유무
      for (const y of fRows('F4')) put(y.row_id, sqlErrE || httpE.length ? 'FAIL' : (saves.length ? 'PASS' : 'FAIL'), sqlErrE || httpE.length ? `수정 저장 중 ${sqlErrE ? 'SQL 오류 노출 ' + sqlErrE[0] : 'HTTP ' + httpE.join('/')} — ${errs} · ${desc2}` : saves.length ? `수정 저장 ${saves.length}회 SQL 오류 없음 — ${desc2}` : `셀을 수정하고 Save 를 눌렀지만 저장 요청(call-proc)이 서버로 나가지 않음 — Save 버튼이 저장 호출을 내지 않음(FE handleSave 편집 셀 추적·PROC_M SAVE 배선) · ${note}${errs ? ' · ' + errs : ''}`);
      // F2 — Save 1회로 저장 요청·성공
      if (!saves.length) {
        for (const y of fRows('F2')) put(y.row_id, 'FAIL', `셀을 수정하고 Save 를 눌렀지만 저장 요청(call-proc)이 서버로 나가지 않음 — ${note}${errs ? ' · ' + errs : ''}`);
        for (const rid of ['F1', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'FAIL', `저장 요청이 나가지 않아 DB 반영 확인 불가 — ${note}`);
        judgeSaveSp(saves, errs, true); return;
      }
      const failWhyE = [httpE.length ? `저장 호출 HTTP ${httpE.join('/')}` : '', sqlErrE ? 'SQL 오류 노출 ' + sqlErrE[0] : '', codeFailE ? '결과 커서 CODE≠0' : '', !out.saved && !httpE.length && !sqlErrE && !codeFailE ? '오류성 메시지' : ''].filter(Boolean).join(' · ');
      for (const y of fRows('F2')) put(y.row_id, out.saved ? 'PASS' : 'FAIL', out.saved ? `수정 저장 성공(Save 1회) — ${note} · ${desc2}` : `수정 저장 실패 — ${failWhyE || errs} · ${errs} · ${desc2}`);
      if (!out.saved) { for (const rid of ['F1', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'FAIL', `수정 저장 실패(${failWhyE || errs})로 DB 반영 확인 불가 — ${note}`); judgeSaveSp(saves, errs); return; }
      // F1 — 재조회에 수정값 반영(DB 반영) · 원복
      // T179: 저장 성공 뒤 재조회에서 그 행을 못 찾으면(조회 조건 필터·정렬 이동) 반영 여부를 잰 것이 아니다 — FAIL 이 아니라 측정 실패(ERROR)
      if (out.lost) { for (const rid of ['F1', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'ERROR', `[측정 경로 누락] 저장 성공 뒤 재조회에서 그 행을 찾지 못함(조회 조건 필터에서 빠졌을 수 있음) — 반영 여부 미측정 · ${note}`); judgeSaveSp(saves, errs, true); return; }
      for (const y of fRows('F1')) put(y.row_id, out.found ? 'PASS' : 'FAIL', out.found ? `저장 후 재조회에 수정값 반영 — DB 반영 확인 · ${out.restored ? '원복 저장·복원 확인(정리 완료)' : '⚠ 원복 미확인 — 수동 확인 필요'} · ${note}` : `저장 성공 응답 후 재조회에 수정값이 없음 — 허위 성공 의심 · ${note} · ${desc2}`);
      // F6 — 저장 값 보존(수정값이 변형 없이 그대로 · 원복값도 그대로)
      // 2026-11-17 SCP0104 V-f4309640: 원복 저장은 성공했는데 원복 뒤 재조회에서 행을 식별하지 못하면(행 식별 0건) 값 변형을 잰 것이 아니다 → FAIL 이 아니라 측정 실패(ERROR)
      //   (실측: VALID_YN 'N'→'Y' 저장·반영 · 원복 'N' 저장 성공 · 재조회 행 식별 0건 · DB 보관본 대조 값 변경 0)
      const restoreLost = /원복 '[^']*' 저장 성공 · 재조회 값 '\(행 식별 0건\)'/.test(note);
      if (out.found && !out.restored && restoreLost) { for (const y of fRows('F6')) put(y.row_id, 'ERROR', `[측정 경로 누락] 원복 저장은 성공했으나 원복 뒤 재조회에서 그 행을 식별하지 못함 — 값 보존 미측정(컬럼별 저장 왕복 행 참조) · ${note}`); judgeSaveSp(saves, errs, true); return; }
      for (const y of fRows('F6')) put(y.row_id, out.found && out.restored ? 'PASS' : (out.found ? 'FAIL' : 'NA'), out.found && out.restored ? `수정값·원복값 모두 재조회에 그대로(변형 없음) · ${note}` : out.found ? `수정값은 반영됐으나 원복 저장 후 복원되지 않음(값 변형 또는 원복 저장 실패) — ${errs || note}` : `저장 행을 찾지 못해 값 보존 확인 불가(F1 참조)`);
      judgeSaveSp(saves, errs, true);
    };
    if (!insVis) {
      // 수정 저장형 화면 — 기존 행 필수 칸을 비우고 Save(쓰기 요청 전부 차단, 값은 화면에서만 바뀜) · 편집 못 하는 칸은 대상 아님(2026-11-02 E3 측정 0)
      const blankOne = async (col: string, deep: boolean): Promise<{ result: 'PASS' | 'FAIL' | 'ERROR' | 'NA'; why: string; skip?: boolean }> => { const re0 = await nscm.openScreen(ID); if (!re0.authorized) return { result: 'ERROR', why: '[측정 경로 없음] 화면 권한 없음', skip: true }; await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); const ex0 = await probe.findRow(p, 'existing'); if (!ex0 || !(await probe.editable(p, ex0.row, col))) return { result: 'NA', why: `Insert ${insVis0 ? '비활성' : '없음'}(수정 저장형) · ${col} 기존 행 편집 불가 — 공란 시나리오 없음`, skip: true }; const v0 = String((await probe.value(p, ex0.row, col)) ?? ''); await probe.setByEditor(p, ex0.row, col, '').catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); const crudNow = () => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${ex0.row}] && c.rows[${ex0.row}].dataItem; return d ? String(d.CRUD_TYPE || '') : ''; })()`).catch(() => '') as Promise<string>; if (!/^(U|M)$/.test(await crudNow())) { const pt0 = await probe.cellCenter(p, ex0.row, col); if (pt0) { await p.mouse.click(pt0.x, pt0.y); await p.waitForTimeout(200); await p.keyboard.press('Escape').catch(() => undefined); await p.keyboard.press('Delete').catch(() => undefined); await p.waitForTimeout(400); await nscm.clearDialogs(); } } const empt = async () => !String((await probe.value(p, ex0.row, col)) ?? '').trim(); if (deep && !(await empt())) { for (const k of ['Delete', 'Backspace']) { const pt1 = await probe.cellCenter(p, ex0.row, col); if (!pt1) break; await probe.endEdit(p).catch(() => false); await p.mouse.click(pt1.x, pt1.y); await p.waitForTimeout(200); await p.keyboard.press(k).catch(() => undefined); await p.waitForTimeout(400); await nscm.clearDialogs(); await probe.endEdit(p).catch(() => false); if (await empt()) break; } } const cleared = await empt(); if (deep && !cleared) { const cd = ((await probe.candidates(p, ex0.row, col).catch(() => null)) || []); if (cd.length && !cd.some(v => !v.trim())) return { result: 'NA', why: `${col} 콤보 후보 ${cd.length}개(${cd.slice(0, 4).join(',')})에 빈 값 없음 · 편집기 빈 값, Delete, Backspace 뒤에도 '${v0}' 유지 — 빈 값 상태를 만들 수 없는 칸` }; } const crud = await crudNow(); const blk = await probe.blockWrites(p); await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(600); /* 2026-11-20 T374(SSP0014 V-7ac6b179 'USER_ID 빈 값 Save — 저장 요청·안내 모두 없음'): 숨은 요소까지 포함한 첫 요소(.first())를 읽어 보이는 안내를 놓쳤다 · 검증 호출 응답 뒤 뜨는 안내는 1.2초 뒤일 수 있다 → 보이는 대화상자·토스트를 4초까지 다시 읽는다 */ let msg = ''; { const loc = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiSnackbar-root:visible, [role="alert"]:visible, .Toastify__toast:visible'); const end = Date.now() + 4_000; while (!msg && Date.now() < end) { const n = Math.min(await loc.count().catch(() => 0), 8); for (let i = 0; i < n && !msg; i++) msg = ((await loc.nth(i).innerText({ timeout: 800 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (!msg) await p.waitForTimeout(250); } } await nscm.clearDialogs(); await p.waitForTimeout(400); await blk.off(); const j = judgeBlankExisting({ b: col, cleared, posts: blk.st.n, msg, v0, crud }); return { result: j.result, why: j.why }; };
      // 2026-12-02 T800(SSP0005 V-054016a3): AS-IS checkRequiredOfSpread 는 머리글에 '*' 있는 칸만 검사한다. AS-IS 칸 사실에 '*' 0개이고 화면 머리글에도 '*' 0개면 검사 대상 칸 없음
      const noReqCols = async (): Promise<string | null> => { try { const g = parseCsv(fs.readFileSync(path.join(__dirname, '..', '..', 'asisfacts', 'screens', ID, 'grid_columns_asis.csv'), 'utf8').replace(/^\uFEFF/, '')).filter(z => z.column); if (!g.length || g.some(z => /[*]/.test(String(z.label || '')))) return null; const h = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const o = []; for (let i = 0; i < c.columns.length; i++) for (let r = 0; r < c.columnHeaders.rows.length; r++) o.push(String(c.columnHeaders.getCellData(r, i, true) ?? '')); return o; })()`).catch(() => null) as string[] | null; if (!h || !h.length || h.some(z => z.includes('*'))) return null; return `AS-IS 칸 ${g.length}개(${g.map(z => z.label).join(', ').slice(0, 80)})와 화면 머리글 ${h.length}칸에 '*' 0개 — checkRequiredOfSpread 검사 대상 칸 없음(DataUtil.cs 머리글 '*' 칸만 검사)`; } catch { return null; } };
      for (const x of e3) { const col = (/필수 공란 (?:.*[ .])?([A-Za-z0-9_]+)$/.exec(x.target) || [])[1] || ''; if (!col) { if (/신규행/.test(x.target)) put(x.row_id, 'NA', `Insert ${insVis0 ? '비활성' : '없음'}(수정 저장형) — 신규행 시나리오 없음: ${x.target.slice(0, 60)}`); else { const cs = asisReqCols(ID); const nz = cs.length ? null : await noReqCols(); if (!cs.length && nz) put(x.row_id, 'NA', nz); else if (!cs.length) put(x.row_id, 'ERROR', `[미검증] Insert ${insVis0 ? '비활성' : '없음'}(수정 저장형) · 화면 단위 행이라 공란 시험 칸을 정하지 못함(AS-IS 머리글 '*' 칸 사실 없음): ${x.target.slice(0, 60)}`); else { /* 2026-12-01 T775(SSP0014 V-12443416): AS-IS checkRequiredOfSpread(DataUtil.cs:23) 는 머리글에 '*' 있는 칸마다 빈 값을 막는다 → 그 칸을 하나씩 비워 재고 묶어 판정 */ const js: { c: string; result: string; why: string }[] = []; for (const c of cs) js.push({ c, ...(await blankOne(c, true)) }); const res: Res['result'] = js.some(z => z.result === 'FAIL') ? 'FAIL' : js.some(z => z.result === 'ERROR') ? 'ERROR' : js.some(z => z.result === 'PASS') ? 'PASS' : 'NA'; put(x.row_id, res, `Insert ${insVis0 ? '비활성' : '없음'}(수정 저장형) · AS-IS 머리글 '*' 칸 ${cs.length}개(${cs.join(', ')})를 하나씩 비우고 Save — ${js.map(z => `[${z.result}] ${z.why}`).join(' / ')}`, 'E2E @verify 필수 공란'); } } continue; }  /* 2026-11-26 T660 */ { const j0 = await blankOne(col, false); put(x.row_id, j0.result, j0.why, j0.skip ? undefined : 'E2E @verify 필수 공란'); } }
      await nscm.openScreen(ID).catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
      // 2026-11-06: 화면을 다시 열면 앞의 대안 조회(ensureRows 메모)가 풀린다 — 다시 적용(앞 단계와 같은 조회 조건으로 측정)
      { const er = await ensureRows(nscm, 3, ID).catch(() => ({ rows: 0, via: '실패' })); if (er.via !== '기본 조회') console.log(`[ensureRows] ${er.via}`); }
      await editSaveProbe(`Insert 버튼 ${insVis0 ? '비활성' : '없음'}(수정 저장형 화면)`); return;
    }
    const rowsBefore = await probe.rowCount(p);
    await nscm.clickInsert({ timeout: 10_000 }); await p.waitForTimeout(800); await nscm.clearDialogs();
    if (!(await probe.findRow(p, 'new'))) { const ig3 = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8'))); } catch { return { guarded: false, guard: '', ref: '' }; } })(); for (const x of e3) put(x.row_id, ig3.guarded ? 'ERROR' : 'FAIL', ig3.guarded ? `[측정 경로 없음] Insert 후 신규행 없음 — AS-IS Insert 전제(${ig3.ref} · ${ig3.guard}) 미충족(T190) · 필수 공란 저장 미측정` : 'Insert 후 신규행 없음'); await editSaveProbe('Insert 후 신규행 없음(신규행 경로 차단)'); return; }
    const toasts: string[] = [];
    const grabToast = async () => { for (const t of await p.locator('.MuiSnackbar-root, [role="alert"], [role="status"], .Toastify__toast').allInnerTexts().catch(() => [] as string[])) { const v = t.replace(/\s+/g, ' ').trim(); if (v && !toasts.includes(v)) toasts.push(v); } };
    const tick = setInterval(() => { void grabToast(); }, 300);
    const before = nscm.calls.length; const dialogs: string[] = [];
    await nscm.subButton('Save').click({ timeout: 10_000 });
    for (let k = 0; k < 6; k++) {
      await p.waitForTimeout(1_000);
      const m = await nscm.alertText(); if (!m) { if (k >= 2) break; continue; }
      dialogs.push(m.replace(/\s+/g, ' ').slice(0, 160)); await nscm.closeAlert('ok');
    }
    await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined);
    await p.waitForTimeout(1_000); await grabToast(); clearInterval(tick);
    const sv = { calls: nscm.calls.slice(before).filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn)), message: dialogs.join(' / ') };
    const msg = [sv.message, ...toasts].filter(Boolean).join(' / ').replace(/\s+/g, ' ').slice(0, 240);
    const sent = sv.calls.length;
    const httpErr = sv.calls.some(c => c.status >= 400);
    const sqlErr = /ORA-\d+|SQL Error|SQLException|Exception/i.test(msg + ' ' + sv.calls.map(c => c.res || '').join(' '));
    const reqMsg = /필수|입력|required|mandatory|empty|누락|Please|하십시오|하세요|MSG\d{5}/i.test(msg);
    let saved = false;
    if (sent && !httpErr && !sqlErr && !reqMsg) {
      // 저장 성공처럼 보이면 재조회해서 행이 늘었는지 확인(필수 공란 행 생성 여부)
      await nscm.search(); for (let k = 0; k < 120 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500);
      saved = (await probe.rowCount(p)) > rowsBefore;
    }
    const req = sv.calls.map(c => `${c.sheet}/${c.btn}:${c.status}${c.req ? ' req=' + c.req.slice(0, 120) : ''}${c.res ? ' res=' + c.res.slice(0, 120) : ''}`).join(' | ');
    for (const x of e3) {
      if (!sent && reqMsg) put(x.row_id, 'PASS', `저장 요청 없이 차단 · 메시지 '${msg}'`);
      else if (!sent && !msg) put(x.row_id, 'FAIL', '필수 공란 저장 시 저장 요청도 메시지도 없음(무반응) — 필수 안내 누락(O3)');
      else if (!sent) put(x.row_id, '판정필요', `저장 요청 없음 · 필수 안내가 아닌 메시지 '${msg}'`);
      else if (sqlErr || httpErr) put(x.row_id, 'FAIL', `필수 공란 저장 → 서버 오류 노출 '${msg}' (${req}) — AS-IS 는 저장 전 차단(${x.asis_ref.slice(0, 80)})`);
      else if (saved) put(x.row_id, 'FAIL', `필수 공란 행이 실제로 저장됨(재조회 ${rowsBefore}→증가) — ⚠ 정리 필요 · ${req}`);
      else if (reqMsg) put(x.row_id, 'PASS', `서버(SP) 검증으로 차단 · 메시지 '${msg}' (AS-IS 는 화면에서 저장 전 차단 — 동작 결과는 같음) · ${req}`);
      else put(x.row_id, '판정필요', `저장 요청 ${sent}건 · 메시지 '${msg}' · 재조회 행 증가 없음 — 결과 확인 필요 · ${req}`);
    }
    // ── CRUD 실제 저장(F1·F2·F4·F6) — 사용자 지시 2026-10-23: CRUD 테스트에서 실제 저장 실행 ──
    //   필수 컬럼을 채우고(콤보=후보, 숫자=1, 날짜=기존 형식, 텍스트=마커) 저장 → 재조회로 마커 행 존재·값 보존 확인 → 삭제·저장으로 정리
    if (!fRows('F1').length && !fRows('F2').length) return;
    const nr2 = await probe.findRow(p, 'new');
    if (!nr2) { await editSaveProbe('E3(필수 공란 저장) 뒤 신규행 소멸 — 신규행 경로 대신 기존행 수정 저장으로 측정'); return; }
    const vis2 = (await probe.visibleBindings(p)) || [];
    const reqCols = vis2.filter(b => /\*$/.test(rows.find(y => y.source === 'COLUMN' && binding(y.target) === b)?.target.replace(/\)$/, '') || ''));
    const marker = `E2E_${new Date().toISOString().replace(/\D/g, '').slice(4, 12)}`;
    const filled: Record<string, string> = {};
    // 마커 칸 = 필수 아닌 편집 가능 텍스트 컬럼. 팝업 반환·연쇄 대상 칸은 제외(2026-10-23 실측: TRANSPORT_MODE 마커를 Route 팝업이 덮어써 F1 오탐), REMARKS 류 우선
    const asisCols = (re: RegExp) => new Set(pick(y => y.source === 'ASIS' && re.test(y.rule_id)).flatMap(y => [...y.target.split(','), ...[...y.condition.matchAll(/DefColumns\.([A-Z0-9_]+)(?![a-z])/g)].map(m => m[1])]).filter(t => /^[A-Z0-9_]+$/.test(t)));
    const overwritten = new Set([...asisCols(/^(G5|H6|C3|C6|C2)$/)]);
    const markerCands: string[] = [];
    for (const b of vis2) {
      if (reqCols.includes(b) || overwritten.has(b)) continue;
      const info = await probe.colInfo(p, b); if (!info || info.hasMap || info.dataType === 2 || info.dataType === 4 || info.dataType === 3) continue;
      markerCands.push(b);
    }
    markerCands.sort((a, b) => Number(!/REMARK|COMMENT|DESC|NOTE|MEMO|RMK/.test(a)) - Number(!/REMARK|COMMENT|DESC|NOTE|MEMO|RMK/.test(b)));
    let markerCol = '';
    for (const b of markerCands) if (await probe.editable(p, nr2.row, b)) { markerCol = b; break; }
    // 값 원천 = 조회된 기존 행(실제로 유효한 조합 — 그 조합에 맞는 팝업 후보(Route 등)도 존재). 숫자 필수값은 키 중복을 피해 97
    const exRow = await probe.findRow(p, 'existing');
    const srcVal = async (b: string) => {
      if (!exRow) return '';
      const raw = (await probe.value(p, exRow.row, b)) ?? ''; if (!raw) return '';
      const nm = await probe.mapName(p, b, raw); return nm ?? raw;
    };
    const valueFor = async (b: string) => {
      const info = await probe.colInfo(p, b);
      if (info && (info.dataType === 2 || /^[nN]\d*$/.test(info.format))) return '97';
      const v = await srcVal(b); if (v) return v;
      const c = await probe.candidates(p, nr2.row, b);
      return (c && c.find(t => t.trim())) || (info && info.dataType === 4 ? new Date().toISOString().slice(0, 10) : marker);
    };
    for (let pass = 0; pass < 2; pass++) { // 연쇄로 다른 칸이 초기화될 수 있어 2회
      for (const b of reqCols) {
        if (!(await probe.editable(p, nr2.row, b))) continue;
        const cur = (await probe.value(p, nr2.row, b)) ?? ''; if (cur && pass === 1) continue;
        const v = await valueFor(b);
        if (v && (await probe.setByEditor(p, nr2.row, b, v))) { filled[b] = (await probe.value(p, nr2.row, b)) ?? ''; await p.waitForTimeout(400); }
      }
    }
    // 빈 필수 칸만 다시 채운다(키 변경 연쇄로 지워진 칸 · 필수 안내 메시지가 지목한 칸). 값이 있는 칸은 편집기를 열지 않는다(C6 결함 회피)
    const extraReq: string[] = [];
    const fillEmpty = async () => {
      for (const b of [...new Set([...reqCols, ...extraReq])]) {
        if ((await probe.value(p, nr2.row, b)) ?? '') continue;
        const v = await valueFor(b);
        if (v && (await probe.setByEditor(p, nr2.row, b, v)) && ((await probe.value(p, nr2.row, b)) ?? '')) { filled[b] = (await probe.value(p, nr2.row, b)) ?? ''; await p.waitForTimeout(400); continue; }
        // 기존 행 값이 이 행의 후보가 아니면(상위 변경 후) 편집 중 후보에서 실제 값(빈값·'-'·Common 제외)을 고른다
        const opened = await probe.startEdit(p, nr2.row, b); if (opened) await p.waitForTimeout(500);
        // 행 값으로 조회하는 콤보(DMF0005 Sales Plant = Sales Company 기준 SALES_PLANT_DM)는 후보가 늦게 온다 — 최대 6초 기다린다(2026-10-25)
        let cs: string[] = [];
        for (let k = 0; k < 12 && !cs.length; k++) { cs = ((await probe.candidates(p, nr2.row, b)) || []).filter(t => t && !/^(-|Common|ALL)$/i.test(t.trim())); if (!cs.length) await p.waitForTimeout(500); }
        await probe.cancelEdit(p);
        if (!cs.length) {
          // 콤보 목록이 없는 칸(DMF0005 Sales Company·Plant = dataMap 없음, 입력값을 화면 가드가 후보와 대조해 지운다 — 2026-10-25 실측)
          //   → 같은 행 값을 가장 많이 공유하는 기존 행(신규행 제외)의 값을 쓴다(실제로 쓰이는 조합 = 유효값)
          const sib = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return ''; const me = c.rows[${nr2.row}].dataItem; const ks = ['SCM_SITE_ID','SALES_COMPANY','DIVISION_ID','END_CUSTOMER','PROJECT_CODE'].filter(k => me[k]);
            let best = '', bs = -1; for (const r of c.rows) { const d = r.dataItem; if (!d || d === me || d[${JSON.stringify(b)}] == null || String(d[${JSON.stringify(b)}]) === '') continue;
              const s = ks.reduce((a, k) => a + (String(d[k]) === String(me[k]) ? (k === 'SCM_SITE_ID' ? 4 : k === 'SALES_COMPANY' ? 3 : 1) : 0), 0); if (s > bs) { bs = s; best = String(d[${JSON.stringify(b)}]); } } return best; })()`).catch(() => '') as string;
          const ok = !!sib && (await probe.setByEditor(p, nr2.row, b, sib)); await p.waitForTimeout(800);
          const got = (await probe.value(p, nr2.row, b)) ?? '';
          popNotes.push(`${b}: 편집 후보 없음(목록 없는 칸) → 기존 행 값 '${sib}' 입력 ${ok ? '' : '실패 '}→ '${got}'`);
          if (got) { filled[b] = got; continue; }
        }
        for (const c of cs.slice(0, 3)) if ((await probe.setByEditor(p, nr2.row, b, c)) && ((await probe.value(p, nr2.row, b)) ?? '')) { filled[b] = (await probe.value(p, nr2.row, b)) ?? ''; await p.waitForTimeout(400); break; }
      }
    };
    // 팝업으로만 입력하는 필수 칸(AS-IS CellDoubleClick 팝업) — 더블클릭 → 팝업 첫 행 선택 → OK. force = 값이 있어도 다시 고름(키 변경 후)
    const popNotes: string[] = [];
    let popEmpty = 0; // 이번 호출에서 후보 0행이던 팝업 수 — 키 변경 뒤 0행이면 이전 선택값(Route 등)이 낡은 채 남는다
    const fillPopups = async (force: boolean) => {
      popEmpty = 0;
      for (const b of [...new Set([...reqCols, ...extraReq])]) {
        // 팝업 경로가 있는 컬럼만 — 편집기를 열어 편집 가능 여부를 묻지 않는다(원천 편집 취소가 연쇄를 일으켜 값이 지워지는 C6 결함 회피)
        const viaPopup = pick(y => y.source === 'ASIS' && y.rule_id === 'G5' && new RegExp(String.raw`DefColumns\.${b}\b`).test(y.condition)).length > 0; // String.raw — 템플릿의 '\b' 는 백스페이스로 해석된다(2026-10-23 오탐)
        const cur = (await probe.value(p, nr2.row, b)) ?? '';
        // AS-IS 팝업 근거(G5)가 없어도 저장 키 칸(KEYSPEC)이 비어 있으면 팝업을 시도한다 — TO-BE FPTextModal(키인+팝업) 셀(DMF0082 Model, 2026-10-24)
        // 저장 키 칸 + 필수 안내가 지목한 칸(extraReq)은 G5 근거가 없어도 팝업을 시도 — DMF0005 Team(TeamModal 더블클릭, 2026-10-24)
        const keyCell = (!!KEYSPEC && KEYSPEC.keys.includes(b)) || extraReq.includes(b);
        if (!viaPopup && !(keyCell && !cur)) { if (!cur && !force) popNotes.push(`${b}: 값 없음 · 팝업 경로 없음`); continue; }
        if (!force && cur) continue;
        const pt = await probe.cellCenter(p, nr2.row, b); if (!pt) { popNotes.push(`${b}: 셀 위치 없음`); continue; }
        // 더블클릭 전 남은 대화상자·편집기를 닫는다 — 앞 팝업(Item 등)이 남아 있으면 그 팝업을 이 칸의 팝업으로 오인한다(DMF0005 Owner, 2026-10-25)
        const preDlg = await p.locator('[role="dialog"]:visible').count().catch(() => 0);
        if (preDlg) { await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(500); }
        await probe.cancelEdit(p).catch(() => undefined);
        await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(2_500);
        const dlg = p.locator('[role="dialog"]:visible').last(); // 보이는 것만(숨은 잔존 대화상자 오인 방지)
        const dlgTitle = ((await dlg.innerText({ timeout: 2_000 }).catch(() => '')) || '').split(/\r?\n/)[0].slice(0, 30);
        popNotes.push(`${b}: 더블클릭 전 대화상자 ${preDlg} · 열린 대화상자 '${dlgTitle}' 그리드 ${await dlg.locator('.wj-flexgrid').count().catch(() => 0)}`);
        const firstRow = dlg.locator('.wj-cells .wj-row').first();
        // 팝업 조회는 조건 반영 재조회가 늦게 온다(DMF0082 Item Popup 실측 14초 — 첫 요청은 빈 본문 {}). 행이 나올 때까지 최대 90초
        let nRows = 0;
        for (let k = 0; k < 180 && nRows === 0; k++) { nRows = await dlg.locator('.wj-cells .wj-row').count().catch(() => 0); if (!nRows) await p.waitForTimeout(500); }
        // 열자마자 목록을 안 채우는 팝업(DMF0082 Item Popup) — 팝업 안 Search 를 눌러 조회한 뒤 고른다(2026-10-24)
        if (nRows === 0) {
          const sb = dlg.getByRole('button', { name: /^(Search|조회)(\(F5\))?$/i }).first();
          if (await sb.isVisible().catch(() => false)) {
            await sb.click().catch(() => undefined);
            for (let k = 0; k < 40 && nRows === 0; k++) { await p.waitForTimeout(500); nRows = await dlg.locator('.wj-cells .wj-row').count().catch(() => 0); }
          }
        }
        if (nRows > 0 || (await firstRow.isVisible().catch(() => false))) { // 2단 팝업(Owner)은 첫 행 isVisible 이 거짓으로 나와 선택 단계를 통째로 건너뛰었다(2026-10-25) — 행 수로 판정
          // 2단 이동형 팝업(후보 그리드 → 선택 그리드, OK = 선택 그리드 확정 — DMF0005 OwnerModal.tsx handleSubmit, 2026-10-24 실측)
          //   후보 행 더블클릭 = 선택 그리드로 이동. 이동 후 후보 행을 다시 클릭+OK 하면 안 된다(선택은 그대로라 무해하지만 증거를 남긴다)
          const grids = dlg.locator('.wj-flexgrid');
          if ((await grids.count().catch(() => 0)) >= 2) {
            const cnt = async () => grids.evaluateAll(gs => gs.map(g => g.querySelectorAll('.wj-cells .wj-row').length)).catch(() => [] as number[]);
            const before = await cnt();
            await grids.nth(0).locator('.wj-cells .wj-row').first().locator('.wj-cell').nth(1).dblclick({ timeout: 3_000 }).catch(() => undefined);
            await p.waitForTimeout(800);
            const after = await cnt();
            const okB = dlg.getByRole('button', { name: /^(OK|확인)$/i }).first();
            if (await okB.isVisible().catch(() => false)) await okB.click().catch(() => undefined);
            await p.waitForTimeout(1_500);
            popNotes.push(`${b}: 2단 팝업 선택 그리드 ${before[1] ?? '?'}→${after[1] ?? '?'} · OK 후 대화상자 ${(await dlg.isVisible().catch(() => false)) ? '남음' : '닫힘'}`);
          }
          // 다중 선택(체크박스) 팝업 — 첫 행 체크 후 OK
          const chk = firstRow.locator('input[type="checkbox"]').first();
          if (await dlg.isVisible().catch(() => false) && await chk.isVisible().catch(() => false)) {
            await chk.check({ force: true }).catch(() => chk.click().catch(() => undefined)); await p.waitForTimeout(300);
            const okB = dlg.getByRole('button', { name: /^(OK|확인|Apply|적용|Select|선택)$/i }).first();
            if (await okB.isVisible().catch(() => false)) await okB.click().catch(() => undefined);
            await p.waitForTimeout(1_000);
          }
          // 행 더블클릭 = 적용(TO-BE 팝업 dblclick → handleApply). 남아 있으면 행 선택 후 OK
          if (await dlg.isVisible().catch(() => false)) { await firstRow.locator('.wj-cell').nth(1).dblclick({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(1_200); }
          if (await dlg.isVisible().catch(() => false)) {
            await firstRow.locator('.wj-cell').nth(1).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300);
            const okBtn = dlg.getByRole('button', { name: /^(OK|확인|Apply|적용|Select|선택)$/i }).first();
            if (await okBtn.isVisible().catch(() => false)) await okBtn.click().catch(() => undefined);
            await p.waitForTimeout(1_200);
          }
        }
        // 후보 0행이면 OK 로 닫히지 않는다 — 그때만 Close 로 닫는다(2026-10-23 실측: 빈 Route 팝업이 Save 를 가림).
        //   행을 고른 뒤 남은 대화상자는 선택 확인일 수 있어 아래 clearDialogs(OK)로 받아들인다(Close 로 닫으면 선택이 취소됨)
        if (nRows === 0 && (await dlg.isVisible().catch(() => false))) {
          const closeBtn = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first();
          if (await closeBtn.isVisible().catch(() => false)) await closeBtn.click().catch(() => undefined); else await p.keyboard.press('Escape');
          await p.waitForTimeout(500);
        }
        await nscm.clearDialogs();
        if (nRows === 0) popEmpty++;
        const got = (await probe.value(p, nr2.row, b)) ?? ''; if (got) filled[b] = got;
        popNotes.push(`${b}: 팝업 행 ${nRows} → '${got}'`);
      }
    };
    // 재시도용 키 콤보 목록은 팝업 선택 '전에' 만든다 — 팝업 뒤에 편집기를 열었다 닫으면 연쇄 처리로 값이 비워졌다(2026-10-23 실측 To Site 공란)
    const keyCombos: string[] = [];
    for (const b of reqCols) { if (b === 'DIVISION_ID') continue; if (filled[b] && (await probe.candidates(p, nr2.row, b))) keyCombos.push(b); } // 편집기를 열지 않는다(C6 결함 회피 — 원천 편집 취소로 대상이 지워짐)
    await fillPopups(false);
    if (markerCol) { await probe.setByEditor(p, nr2.row, markerCol, marker); filled[markerCol] = marker; }
    const keyCol = markerCol || Object.keys(filled).find(b => filled[b] === marker) || '';
    // 저장 실행(실제 저장) — 대화상자는 읽은 뒤 닫는다
    // 저장 직전 그리드 값 = 실제 전송값(팝업·연쇄가 바꾼 칸 포함). F6 값 보존은 이 값과 비교한다(입력 시점 값과 비교하면 팝업이 채운 칸을 '변형'으로 오판)
    let preSave: Record<string, string> = {};
    // 2026-11-09 T173(SSP0025 1번 허위 FAIL): 콤보 칸은 신규행 원시 값이 코드('AC00-A')인데 재조회 행은 표시 문구('LGESOC Cell HQ07')가 원시 값으로 온다(조회 SP 가 SITE_DESCRIPTION=설명 · TO_SITE=코드 따로 반환).
    //   원시 값끼리만 비교하면 저장된 행을 못 찾고(F1 '허위 성공 의심') 찾아도 '값 변형'(F6)으로 오판한다 → 저장 직전 표시 문구도 기록해 원시/표시 어느 쪽이든 일치하면 같은 값
    let preSaveDisp: Record<string, string> = {};
    const sameSaved = async (r: number, b: string) => {
      const raw = (await probe.value(p, r, b)) ?? ''; if (raw === preSave[b]) return { ok: true, got: raw };
      const disp = (await probe.displayText(p, r, b)) ?? ''; const pd = preSaveDisp[b] ?? '';
      const ok = [raw, disp].some(x => x !== '' && (x === preSave[b] || (pd !== '' && x === pd)));
      return { ok, got: raw === disp ? raw : `${raw}(표시 '${disp}')` };
    };
    // 저장 전 빈 키 확보 — 키가 원장에 있으면 vary 컬럼(Sales Site 등)을 다른 후보로 바꿔 빈 키를 찾는다. 못 찾으면 저장하지 않는다(기존 원장 보호)
    const keyVals = async () => Object.fromEntries(await Promise.all((KEYSPEC?.keys || []).map(async k => [k, (await probe.value(p, nr2.row, k)) ?? ''] as const)));
    let guardNote = '';
    // 팝업 전용 칸에 정해진 값 넣기 — 팝업 검색칸(Model 등)에 값을 입력하고 Search 로 좁혀 그 값의 행을 고른다(전체 목록 대기 회피)
    const popupPick = async (b: string, value: string) => {
      const pt = await probe.cellCenter(p, nr2.row, b); if (!pt) return `${b}: 셀 위치 없음`;
      // Esc 금지 — 직전 편집(Sales Site)을 취소해 값이 되돌아갔다(2026-10-24). 디버그에서 열린 방식 그대로 더블클릭만, 안 열리면 위치를 다시 구해 3회
      const dlg = p.locator('[role="dialog"]:visible').last();
      let opened = false;
      for (let tr = 0; tr < 3 && !opened; tr++) {
        const pp = (await probe.cellCenter(p, nr2.row, b)) || pt;
        await p.mouse.dblclick(pp.x, pp.y);
        for (let k = 0; k < 12 && !opened; k++) { opened = (await p.locator('[role="dialog"]:visible').count().catch(() => 0)) > 0; if (!opened) await p.waitForTimeout(500); }
      }
      if (!opened) {
        await p.screenshot({ path: path.join(DIR, `_popup_fail_${b}.png`) }).catch(() => undefined);
        const st = await p.evaluate(() => ({ active: (document.activeElement as HTMLElement | null)?.className?.toString().slice(0, 80), dialogs: document.querySelectorAll('[role="dialog"]').length }));
        return `${b}: 팝업 안 열림(3회 · 캡처 _popup_fail_${b}.png · ${JSON.stringify(st)})`;
      }
      const inputs = dlg.locator('input[type="text"]:not([disabled]):not([readonly])');
      const n = await inputs.count().catch(() => 0);
      if (n) { const box = inputs.nth(n - 1); await box.fill(value).catch(() => undefined); }
      const sb = dlg.getByRole('button', { name: /^(Search|조회)(\(F5\))?$/i }).first();
      if (await sb.isVisible().catch(() => false)) await sb.click().catch(() => undefined);
      const row = dlg.locator('.wj-cells .wj-row').filter({ hasText: value }).first();
      let ok = false; for (let k = 0; k < 120 && !ok; k++) { ok = await row.isVisible().catch(() => false); if (!ok) await p.waitForTimeout(500); }
      if (!ok) { const close = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first(); await close.click().catch(() => p.keyboard.press('Escape')); return `${b}: 팝업에 '${value}' 행 없음`; }
      await row.locator('.wj-cell').nth(1).click().catch(() => undefined); await p.waitForTimeout(300);
      const okBtn = dlg.getByRole('button', { name: /^(OK|확인|Apply|적용|Select|선택)$/i }).first();
      if (await okBtn.isVisible().catch(() => false)) await okBtn.click().catch(() => undefined); else await row.locator('.wj-cell').nth(1).dblclick().catch(() => undefined);
      await p.waitForTimeout(1_000); await nscm.clearDialogs();
      const got = (await probe.value(p, nr2.row, b)) ?? ''; if (got) filled[b] = got;
      return `${b}: 팝업 '${value}' → '${got}'`;
    };
    // 팝업 목록에서 '빈 키'인 행 고르기 — 팝업이 실제로 보여 준 후보(사용자가 고를 수 있는 값)만 쓴다.
    //   DB 추천(SITE_ITEM)과 팝업 후보 원천이 달라 추천 Model 이 팝업에 없던 사례(2026-10-24 DMF0082) 대응
    const popupPickFree = async (b: string, isFree: (code: string) => boolean) => {
      const pt = await probe.cellCenter(p, nr2.row, b); if (!pt) return `${b}: 셀 위치 없음`;
      const dlg = p.locator('[role="dialog"]:visible').last();
      let opened = false;
      for (let tr = 0; tr < 3 && !opened; tr++) {
        const pp = (await probe.cellCenter(p, nr2.row, b)) || pt; await p.mouse.dblclick(pp.x, pp.y);
        for (let k = 0; k < 12 && !opened; k++) { opened = (await p.locator('[role="dialog"]:visible').count().catch(() => 0)) > 0; if (!opened) await p.waitForTimeout(500); }
      }
      if (!opened) return `${b}: 팝업 안 열림`;
      let n = 0; for (let k = 0; k < 180 && !n; k++) { n = await dlg.locator('.wj-cells .wj-row').count().catch(() => 0); if (!n) await p.waitForTimeout(500); }
      const close = async () => { const c = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first(); if (await c.isVisible().catch(() => false)) await c.click().catch(() => undefined); await p.waitForTimeout(500); };
      if (!n) { await close(); return `${b}: 팝업 0행`; }
      const heads = (await dlg.locator('.wj-colheaders .wj-row').last().locator('.wj-cell').allInnerTexts().catch(() => [] as string[])).map(t => t.trim());
      const ci = heads.findIndex(h => /^(Model|Item|ITEM|모델|품목)/i.test(h));
      if (ci < 0) { await close(); return `${b}: 팝업 Model 컬럼 없음(헤더 ${heads.slice(0, 8).join('|')})`; }
      const rowsL = dlg.locator('.wj-cells .wj-row');
      const cnt = Math.min(await rowsL.count(), 40); let tested = 0;
      for (let r = 0; r < cnt; r++) {
        const code = ((await rowsL.nth(r).locator('.wj-cell').nth(ci).innerText().catch(() => '')) || '').trim();
        if (!code || code.startsWith('-')) continue; tested++; // '-' 로 시작 = 빈값 센티널 계열 코드는 고르지 않는다(2026-10-24 DMF0005 '-M01-M01…')
        if (!isFree(code)) continue;
        await rowsL.nth(r).locator('.wj-cell').nth(ci).click().catch(() => undefined); await p.waitForTimeout(300);
        const okBtn = dlg.getByRole('button', { name: /^(OK|확인|Apply|적용|Select|선택)$/i }).first();
        if (await okBtn.isVisible().catch(() => false)) await okBtn.click().catch(() => undefined); else await rowsL.nth(r).locator('.wj-cell').nth(ci).dblclick().catch(() => undefined);
        await p.waitForTimeout(1_000); await nscm.clearDialogs();
        const got = (await probe.value(p, nr2.row, b)) ?? ''; if (got) filled[b] = got;
        return `${b}: 팝업 ${n}행 중 ${tested}번째 '${code}' 빈 키 → '${got}'`;
      }
      await close();
      return `${b}: 팝업 ${n}행 중 ${tested}건 모두 기존 원장 있음`;
    };
    const ctxVals = async () => {
      const ks = [...new Set([...(KEYSPEC?.keys || []), 'END_CUSTOMER', 'DEPT_ID', 'PROJECT_CODE'])];
      return Object.fromEntries(await Promise.all(ks.map(async k => [k, (await probe.value(p, nr2.row, k)) ?? ''] as const)));
    };
    const ensureFreeKey = async (): Promise<boolean> => {
      if (!KEYSPEC) return true;
      let g = guard('check', await keyVals()); const seen: string[] = [`초기 ${JSON.stringify(await keyVals())}: ${g.why}`];
      if (!g.free) {
        // DB 가 추천한 빈 키(대상 테이블 전부 0건)를 화면에 넣는다 — 편집 가능 칸은 편집기, 팝업 전용 칸은 팝업 검색
        // 추천 조건 칸(End Customer 등)이 비어 있으면 기존 행 값으로 먼저 채운다(DMF0005 신규행 End Customer 공란 → 추천 0건, 2026-10-24)
        for (const k of ['END_CUSTOMER', 'DEPT_ID', 'PROJECT_CODE']) if (!((await probe.value(p, nr2.row, k)) ?? '') && !extraReq.includes(k) && (await probe.colInfo(p, k))) extraReq.push(k);
        await fillEmpty();
        const sg = guard('suggest', await ctxVals()) as { keys?: Record<string, string>[]; why?: string };
        seen.push(`추천 ${sg.keys?.length ?? 0}건`);
        // 편집 가능한 키(Sales Site)는 추천값으로, 팝업 전용 키(Model)는 팝업 목록에서 빈 키인 행으로 고른다
        const editKeys: string[] = []; const popKeys: string[] = [];
        for (const k of KEYSPEC.keys) { const opened = await probe.startEdit(p, nr2.row, k); await probe.cancelEdit(p); (opened ? editKeys : popKeys).push(k); }
        const seenCombo = new Set<string>();
        for (const key of (sg.keys || [])) {
          const combo = editKeys.map(k => String(key[k] ?? '')).join('|'); if (seenCombo.has(combo)) continue; seenCombo.add(combo);
          if (seenCombo.size > 4) break;
          const steps: string[] = [];
          for (const k of editKeys) {
            const want = String(key[k] ?? ''); if (!want || ((await probe.value(p, nr2.row, k)) ?? '') === want) continue;
            if (await probe.setByEditor(p, nr2.row, k, want)) { await p.waitForTimeout(600); steps.push(`${k}=편집 '${want}'`); }
          }
          for (const k of popKeys) {
            const base = await keyVals();
            steps.push(await popupPickFree(k, code => !!guard('check', { ...base, [k]: code }).free));
          }
          await fillEmpty();
          g = guard('check', await keyVals());
          seen.push(`${steps.join(', ')} → ${JSON.stringify(await keyVals()).slice(0, 100)}: ${String(g.why).slice(0, 40)}`);
          if (g.free) break;
        }
      }
      guardNote = seen.join(' · ').slice(0, 1500);
      if (!g.free) return false;
      const rec = guard('record', await keyVals());
      guardNote += rec.ok ? ' · 저장 전 키·스냅샷 기록' : ` · 기록 실패 ${rec.why}`;
      return !!rec.ok;
    };
    const doSave = async () => {
      if (markerCol && ((await probe.value(p, nr2.row, markerCol)) ?? '') !== marker) await probe.setByEditor(p, nr2.row, markerCol, marker);
      preSave = Object.fromEntries(await Promise.all(Object.keys(filled).map(async b => [b, (await probe.value(p, nr2.row, b)) ?? ''] as const)));
      preSaveDisp = Object.fromEntries(await Promise.all(Object.keys(filled).map(async b => [b, (await probe.displayText(p, nr2.row, b)) ?? ''] as const)));
      const b0 = nscm.calls.length; const dlg: string[] = []; const ts: string[] = [];
      const grab = async () => { for (const t of await p.locator('.MuiSnackbar-root, [role="alert"], [role="status"], .Toastify__toast').allInnerTexts().catch(() => [] as string[])) { const v = t.replace(/\s+/g, ' ').trim(); if (v && !ts.includes(v)) ts.push(v); } };
      const tk = setInterval(() => { void grab(); }, 300);
      await nscm.subButton('Save').click({ timeout: 10_000 });
      for (let k = 0; k < 8; k++) { await p.waitForTimeout(1_000); const m = await nscm.alertText(); if (!m) { if (k >= 3) break; continue; } dlg.push(m.replace(/\s+/g, ' ').slice(0, 160)); await nscm.closeAlert('ok'); }
      await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await grab(); clearInterval(tk);
      return { saves: nscm.calls.slice(b0).filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn)), msg: [...dlg, ...ts].join(' / ').slice(0, 300) };
    };
    // 키 중복(기간 중복 등 업무 검증)으로 거절되면 키 콤보 하나를 다른 후보로 바꾸고 팝업을 다시 골라 재저장(최대 4회). 거절된 저장은 DB 에 남지 않는다
    const tries: string[] = [`키 콤보 [${keyCombos.join(',')}]`];
    if (!(await ensureFreeKey())) {
      // 신규행 저장 키를 못 만든 것은 '대상 없음' 이 아니라 신규행 경로 실패 — 기존행 수정 저장으로 측정한다(2026-10-31 DMF0082 F1·F2·F4 NA · 사용자 실저장 승인)
      console.log(`[crud] 빈 키 없음 — 신규행 경로 무효, 기존행 수정 저장으로 측정 · ${guardNote.slice(0, 160)}`);
      await nscm.openScreen(ID); await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs();
      await editSaveProbe(`빈 키 없음(신규행 경로 무효) · ${guardNote.slice(0, 120)}`);
      return;
    }
    let att = await doSave();
    // 바꿀 순서 = 팝업 인자로 쓰이지 않는 키 먼저(Incoterms 등 — 바꿔도 팝업 후보(Route)가 유지된다) → 팝업 인자 키(두 번째부터 — 첫째 원천을 바꾸면 연쇄로 뒤 키가 지워진다) → 첫째.
    //   Y/N 류(후보 ≤2)는 키가 아닐 가능성이 커 제외. 2026-10-23 실측: To Site 만 바꾸면 Route 후보 0행이 반복돼 저장 불가
    const popArgs = new Set(pick(y => y.source === 'ASIS' && y.rule_id === 'G5').flatMap(y => [...y.condition.matchAll(/DefColumns\.([A-Z0-9_]+)(?![a-z])/g)].map(m => m[1])));
    const order = [...keyCombos.slice(1), keyCombos[0]].filter(Boolean);
    const keyOrder: string[] = [];
    for (const b of order) if ((((await probe.candidates(p, nr2.row, b)) || []).length) > 2) keyOrder.push(b);
    keyOrder.sort((a, b) => Number(popArgs.has(a)) - Number(popArgs.has(b)));
    tries.push(`재시도 키 순서 [${keyOrder.join(',')}] (팝업 인자 ${[...popArgs].join(',') || '없음'})`);
    let nSaved = 0; let ki = 0; const used: Record<string, number> = {};
    // 필수·업무 검증 안내에서 컬럼 헤더 읽기 — '[X] value is required' · 'X* 를 Common으로 등록 할 수 없습니다'(DMF0082 Cell Prod Site, 2026-10-24)
    const reqNamed = (m: string) => [...[...m.matchAll(/\[([^\]]+)\]\s*(?:value is required|은\(는\) 필수|필수)/gi)].map(x => x[1].trim()),
      ...[...m.matchAll(/(?:^|[\s:/])([A-Za-z][\w .()/-]{1,40}?)\*\s*(?:를|을|는|가|is |must )/g)].map(x => x[1].trim())]; // JS 의 단어경계 는 한글 조사 뒤 경계를 못 잡아 조사로 끝을 정한다(2026-10-24)
    // 수량·금액 필요 안내(DMF0082 'Quantity or price must be entered for at least one day') → 신규행 숫자 칸(기간 버킷 우선) 하나에 1 입력
    const qtyFilled: string[] = [];
    const fillQty = async () => {
      const cand: string[] = [];
      for (const b of (await probe.visibleBindings(p)) || []) {
        if (filled[b] || qtyFilled.includes(b)) continue;
        const info = await probe.colInfo(p, b); if (!info || info.dataType !== 2) continue;
        cand.push(b);
      }
      cand.sort((x, y) => Number(!/\d{6,8}|^[DWM]_/.test(x)) - Number(!/\d{6,8}|^[DWM]_/.test(y)));
      for (const b of cand) { if (await probe.setByEditor(p, nr2.row, b, '1')) { qtyFilled.push(b); filled[b] = (await probe.value(p, nr2.row, b)) ?? '1'; return b; } }
      return '';
    };
    for (let a = 0; a < 16 && nSaved < 8; a++) { // 필수 안내가 칸마다 차례로 나온다(DMF0005 Team→Cust Group→Owner) — 재저장 8회까지
      const nrNow = await probe.findRow(p, 'new'); if (!nrNow) { tries.push('재시도 중단: 신규행 없음(저장 후 그리드 갱신)'); break; }
      nr2.row = nrNow.row;
      // 필수 안내로 거절 → 지목된 칸(헤더명 → 바인딩)을 채워 같은 키로 재저장(2026-10-23 실측: To Site 변경 연쇄로 SSP Incoterms 공란)
      const missing = reqNamed(att.msg);
      if (missing.length) {
        for (const h of missing) for (const b of await probe.bindingsByHeader(p, h)) if (!extraReq.includes(b)) extraReq.push(b); // 같은 헤더의 표시용·편집용 컬럼 모두
        await fillEmpty(); await fillPopups(false);
        tries.push(`시도${a + 1}: 필수 안내 [${missing.join(',')}] → 빈 칸 채워 재저장`);
        att = await doSave(); nSaved++; continue;
      }
      if (/quantity|수량|price|가격|at least one/i.test(att.msg) && !att.saves.length) {
        const qb = await fillQty();
        if (qb) { tries.push(`시도${a + 1}: 수량 안내 → ${qb}=1 입력 후 재저장`); att = await doSave(); nSaved++; continue; }
      }
      if (!/중복|duplicate/i.test(att.msg) || !keyOrder.length) break;
      if (ki >= keyOrder.length) { tries.push('재시도 중단: 바꿀 키 후보 소진'); break; }
      const kc = keyOrder[ki];
      const k = (used[kc] = (used[kc] ?? -1) + 1);
      if (k >= 2) ki++; // 키마다 후보 3개까지
      const prev = filled[kc] ?? '';
      const cands = [...new Set(((await probe.candidates(p, nr2.row, kc)) || []).filter(v => v && v !== prev))];
      const withCity = new Set(await probe.candidatesWithField(p, kc, 'CITY'));
      const pool = cands.filter(v => withCity.has(v)).length ? cands.filter(v => withCity.has(v)) : cands;
      const nv = pool[(k * 7 + 3) % Math.max(pool.length, 1)] || '';
      if (!nv || !(await probe.setByEditor(p, nr2.row, kc, nv))) { tries.push(`시도${a + 1}: ${kc} 새 값 입력 실패(후보 ${cands.length})`); continue; }
      filled[kc] = (await probe.value(p, nr2.row, kc)) ?? nv; await p.waitForTimeout(600);
      await fillPopups(true);
      // 바꾼 키 조합에 팝업 후보가 없으면 이전 선택값(낡은 Route 등)으로 저장하지 않는다 — 키를 원래 값으로 되돌리고 팝업을 다시 골라 다음 후보로(2026-10-23 실측: To Site 변경 후 Route 0행인데 740 으로 저장)
      if (popEmpty) {
        tries.push(`시도${a + 1}: ${kc}='${nv}' → 팝업 후보 0행 — 저장 생략·원래 값 '${prev}' 복원`);
        if (prev) { await probe.setByEditor(p, nr2.row, kc, prev); filled[kc] = (await probe.value(p, nr2.row, kc)) ?? prev; await p.waitForTimeout(600); await fillEmpty(); await fillPopups(true); }
        ki++; // 이 키는 바꾸면 팝업 후보가 사라진다 — 다음 키로
        continue;
      }
      await fillEmpty(); // 키 변경 연쇄로 지워진 필수 칸 복구
      if (KEYSPEC) {
        const g = guard('check', await keyVals());
        if (!g.free) { tries.push(`시도${a + 1}: ${kc}='${nv}' → 가드 거절(${g.why?.slice(0, 60)}) — 저장 생략`); continue; }
        guard('record', await keyVals());
      }
      tries.push(`시도${a + 1}: ${kc}='${nv}' 저장 (이전 '${att.msg.slice(0, 60)}')`);
      att = await doSave(); nSaved++;
    }
    // 신규행에 아무 값도 넣지 못하고 Save 한 경우 = '셀을 수정하고 저장' 이 아니다. 빈 행 검증 메시지로 막힌 것을 저장 미동작으로 판정하면 근거가 틀린 FAIL 이다(2026-10-31 SCP0111 F1·F2·F4: 전송값 공란 · 중복 조합 메시지) → 기존행 수정 저장으로 측정
    if (!att.saves.length && !Object.values(preSave).some(v => String(v ?? '').trim()) && !Object.values(filled).some(v => String(v ?? '').trim())) {
      console.log(`[crud] 신규행 입력값 0 · Save 메시지 '${att.msg.slice(0, 80)}' — 신규행 경로 무효, 기존행 수정 저장으로 측정`);
      await nscm.openScreen(ID); await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs();
      await editSaveProbe(`신규행 경로 무효(입력 가능한 값 없음 · 빈 행 Save 메시지 '${att.msg.slice(0, 60)}')`); return;
    }
    const saves = att.saves;
    const msg2 = att.msg + (tries.length ? ` · ${tries.join(' · ')}` : '');
    const sqlErr2 = /ORA-\d+|SQL Error|SQLException|Exception/i.test(att.msg + ' ' + saves.map(c => c.res || '').join(' '));
    // 업무 검증 거부(RAISE_INVALID — DMF0005 '[모델] Invalid Item ID !', '…처리가 불가합니다')는 HTTP 200 이어도 실패다(2026-10-25 'Save 1회로 저장 성공' 오판).
    //   결과 커서 CODE 가 0 이 아니면 실패(메모리 call-proc 성공판정 = 결과커서 CODE)
    const resCodeFail = saves.some(c => /"(?:CODE|code)"\s*:\s*"?-?[1-9]\d*"?/.test(c.res || ''));
    const ok2 = saves.length > 0 && saves.every(c => c.status < 400) && !sqlErr2 && !resCodeFail && !/fail|실패|오류|error|중복|duplicate|없습니다|invalid|불가|않습니다|존재하지/i.test(att.msg);
    const changedPre = Object.keys(preSave).filter(k => preSave[k] !== filled[k]).map(k => `${k} '${filled[k]}'→'${preSave[k]}'`); // 입력 후 저장 전에 팝업·연쇄가 바꾼 칸(AS-IS 동작 여부는 asis 근거로 판단)
    const savedDesc = `${guardNote ? '[가드 ' + guardNote + '] ' : ''}전송값 ${Object.entries(preSave).map(([k, v]) => k + '=' + v).join(', ').slice(0, 260)}${changedPre.length ? ' · 입력 후 저장 전 변경 ' + changedPre.join(', ') : ''}${popNotes.length ? ' · 팝업 ' + popNotes.slice(-6).join(' / ') + (popNotes.length > 3 ? ` (외 ${popNotes.length - 3}회)` : '') : ''} · 저장 요청 ${saves.length}건 · 메시지 '${msg2}'`;
    // 저장 요청 0건 = '판정필요' 가 아니라 FAIL(2026-10-30 SCP0111 v12 F4 6행 NA — 필수를 채워 Save 를 눌렀는데 call-proc 0건인데 cellChanged 없이 judgeSaveSp 호출). 필수 칸을 못 채운 경우만 아래 ERROR 블록이 덮는다
    const unfilledReq0 = reqCols.filter(b => !String(preSave[b] ?? filled[b] ?? '').trim());
    for (const y of fRows('F4')) if (saves.length || !unfilledReq0.length) put(y.row_id, sqlErr2 ? 'FAIL' : (saves.length ? 'PASS' : 'FAIL'), sqlErr2 ? `저장 중 SQL 오류 노출 — ${savedDesc}` : saves.length ? `SQL 오류 없음 — ${savedDesc}` : `필수값을 채우고 Save 를 눌렀지만 저장 요청(call-proc)이 서버로 나가지 않음${att.msg ? ` — 화면 메시지 '${att.msg.slice(0, 160)}'` : ''} · ${savedDesc}`);
    judgeSaveSp(saves, att.msg || '', !unfilledReq0.length);
    // 실패 사유를 문장으로(2026-10-27 사용자: 판정필요 금지 · 어떤 오류인지 읽히게) — HTTP 상태 / SQL 오류 / 결과 CODE / 오류성 메시지 / 응답 앞부분
    const failWhy = [saves.some(c => c.status >= 400) ? `저장 호출 HTTP ${saves.map(c => c.status).join('/')}` : '', sqlErr2 ? 'SQL 오류 노출' : '', resCodeFail ? '결과 커서 CODE≠0' : '', /fail|실패|오류|error|중복|duplicate|없습니다|invalid|불가|않습니다|존재하지/i.test(att.msg) ? `화면 메시지 '${att.msg.slice(0, 140)}'` : ''].filter(Boolean).join(' · ') || `저장 호출 ${saves.length}건 중 성공 판정 조건 미충족`;
    const resHead = saves.map(c => (c.res || '').replace(/\s+/g, ' ').slice(0, 220)).filter(Boolean).join(' | ');
    if (!saves.length) {
      // 2026-10-29(SCP0020 F1/F2/F6 허위 FAIL): 검사기가 필수 칸(YIELD·DAILY_CAPACITY)을 채우지 못해 화면 검증('0 초과의 값만')에 막힌 것은 화면 결함이 아니라 입력 한계 → ERROR
      const unfilledReq = reqCols.filter(b => !String(preSave[b] ?? filled[b] ?? '').trim());
      if (unfilledReq.length) {
        for (const rid of ['F1', 'F2', 'F4', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'ERROR', `[검사기 입력 한계] 필수 칸 ${unfilledReq.join(', ')} 을 채우지 못해 화면 검증에 막힘(저장 요청 없음)${att.msg ? ` — 화면 메시지 '${att.msg.slice(0, 160)}'` : ''} — 저장 검사 미실행 · ${savedDesc}`);
        judgeSaveSp(saves, att.msg || ''); return;
      }
      for (const y of fRows('F2')) put(y.row_id, 'FAIL', `필수값을 채우고 Save 를 눌렀지만 저장 요청(call-proc)이 서버로 나가지 않음${att.msg ? ` — 화면 메시지 '${att.msg.slice(0, 160)}'` : ''} · ${savedDesc}`);
      for (const rid of ['F1', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'FAIL', `저장 요청이 나가지 않아 DB 반영 확인 불가${att.msg ? ` — 화면 메시지 '${att.msg.slice(0, 160)}'` : ''} · ${savedDesc}`);
      return;
    }
    for (const y of fRows('F2')) put(y.row_id, ok2 ? 'PASS' : 'FAIL', ok2 ? `Save 1회로 저장 성공 — ${savedDesc}` : `저장 실패 — ${failWhy} · 응답: ${resHead || '(없음)'} · ${savedDesc}`);
    if (!ok2) { for (const rid of ['F1', 'F6']) for (const y of fRows(rid)) put(y.row_id, 'FAIL', `저장 실패(${failWhy})로 DB 반영 확인 불가 · 응답: ${resHead || '(없음)'} · ${savedDesc}`); return; }
    // 재조회 → 마커 행 존재(F1) · 값 보존(F6)
    const savedKeys = KEYSPEC ? lastRecordedKeys : {}; // 저장 직전 가드가 기록한 키 — 저장 뒤엔 신규행 자리가 다른 행이 된다
    await nscm.search(); await probe.waitRows(p);  // 시간 상한 120s(2026-10-29 횟수 상한 → 시간 상한)
    await p.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined); await p.waitForTimeout(1_000);
    // 행 번호는 c.rows 기준(probe.value 와 같은 번호)으로 찾는다 — columnValues 인덱스는 다른 행일 수 있다(2026-10-25)
    const markerHit = keyCol ? await probe.findRowBy(p, { [keyCol]: marker }) : -1;
    let hit = markerHit;
    let how = `마커 '${marker}'(${keyCol})`;
    if (hit < 0 && KEYSPEC) {
      // 저장 키(cleanup_spec keys — 가드가 빈 키로 확인한 값)로 먼저 찾는다. 필수 칸 전체 일치는 저장 후 표시가 바뀌는 칸
      //   (DMF0005 Team·Owner 등)에서 놓친다(2026-10-25 저장 성공·DB 2행 반영인데 '허위 성공 의심' 오판)
      const kv = savedKeys as Record<string, string>;
      const ks = KEYSPEC.keys.filter(k => kv[k]);
      if (ks.length) {
        const r = await probe.findRowBy(p, Object.fromEntries(ks.map(k => [k, kv[k]])));
        if (r >= 0) { hit = r; how = `저장 키 ${ks.map(k => k + '=' + kv[k]).join(', ')} 일치 행`; }
      }
    }
    if (hit < 0) {
      // 마커 칸이 없거나 덮어써졌으면 필수 키 값 전부가 일치하는 행으로 찾는다(마커 칸 제외)
      const keys = Object.keys(preSave).filter(b => b !== markerCol && reqCols.includes(b) && preSave[b]);
      const n = await probe.rowCount(p);
      for (let r = 0; r < n && keys.length; r++) { let all = true; for (const b of keys) if (!(await sameSaved(r, b)).ok) { all = false; break; } if (all) { hit = r; how = `필수 키 ${keys.length}칸 일치 행(마커 칸 ${keyCol || '없음'} 미일치)`; break; } }
    }
    if (hit < 0) {
      for (const y of fRows('F1')) put(y.row_id, 'FAIL', `저장 성공 메시지 후 재조회에 마커 '${marker}'(${keyCol || '마커 칸 없음'})·필수 키 일치 행 모두 없음 — 허위 성공 의심 · ${savedDesc}`);
      for (const y of fRows('F6')) put(y.row_id, '판정필요', '저장 행을 찾지 못해 값 보존 확인 불가');
      return;
    }
    for (const y of fRows('F1')) put(y.row_id, 'PASS', `저장 후 재조회에 ${how} 행 존재 — DB 반영 확인`);
    // 값 보존 — 저장 직전 그리드 값(전송값) ↔ 재조회 값. 다르면 FAIL 이되, 저장 SP 가 AS-IS 에서도 바꾸는 칸인지는 사람 확인이 필요해 근거를 남긴다
    const diffs: string[] = [];
    for (const [b, v] of Object.entries(preSave)) { if (b === markerCol && hit !== markerHit) continue; const sv = await sameSaved(hit, b); if (!sv.ok) diffs.push(`${b}: 저장 직전 '${v}'${preSaveDisp[b] && preSaveDisp[b] !== v ? `(표시 '${preSaveDisp[b]}')` : ''} → 재조회 '${sv.got}'`); }
    for (const y of fRows('F6')) put(y.row_id, diffs.length ? 'FAIL' : 'PASS', diffs.length ? `저장 후 값 변형 — ${diffs.join(' · ')} (기준 = 저장 직전 그리드 값)` : `저장 직전 값 ${Object.keys(preSave).length}칸이 재조회에 그대로${changedPre.length ? ` (입력 후 저장 전 변경 ${changedPre.join(', ')} — 팝업·연쇄 결과, AS-IS 동일 여부는 ASIS 행 참조)` : ''}`);
    // 정리 — 저장된 마커 행 삭제(Delete → Save). 화면이 신규행만 삭제하면 '정리 필요'로 남긴다
    let cleaned = false;
    // 화면 삭제는 시간 여유가 있을 때만 — 저장 행을 화면에서 못 지우는 화면(BOD, AS-IS 도 신규행만 삭제)에서 테스트 제한시간을 다 써 끊겼다(2026-10-24).
    //   남은 행은 run_verify 의 cleanup_marker.py 가 사내 DB 에서 백업 후 정리한다
    if (Date.now() - t0 < 7 * 60_000 && await nscm.subButtonVisible('Delete')) {
      const pt = await probe.cellCenter(p, hit, keyCol); if (pt) await p.mouse.click(pt.x, pt.y);
      await nscm.subButton('Delete').click({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.closeAlert('ok');
      await nscm.subButton('Save').click({ timeout: 10_000 }).catch(() => undefined);
      for (let k = 0; k < 6; k++) { await p.waitForTimeout(1_000); if (!(await nscm.closeAlert('ok')) && k >= 2) break; }
      await nscm.search(); for (let k = 0; k < 120 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500); await p.waitForTimeout(1_000);
      cleaned = !((await probe.columnValues(p, keyCol)) || []).includes(marker);
    }
    // 정리 결과는 F1 증거에 덧붙인다(원장에 없는 행 ID 로 남기면 판정기가 버린다)
    for (const y of fRows('F1')) { const r0 = results.filter(r => r.row_id === y.row_id).pop(); if (r0) r0.evidence = (r0.evidence + (cleaned ? ` · 정리 완료(마커 행 삭제·저장·재조회 부재 확인)` : ` · 화면 삭제 안 됨(저장 행 화면 삭제 불가·실패·시간 초과) — 마커 '${marker}'(${keyCol}) 행은 cleanup_marker.py 가 사내 DB 에서 정리`)).slice(0, 900); }
    };
    try { await crudBody(); } finally { if (holder.fn) await holder.fn().catch(e => console.log(`[group-retry] 예외 ${String(e).split(String.fromCharCode(10))[0].slice(0, 160)}`)); }
  });

  // K3 그리드 조작(2026-10-28) — 단위테스트 결함(공통 Ctrl+클릭 다중선택·헤더 클릭 열 선택 · DMF0020 Copy·Hide Column · DMF0035 F5 조회)의 같은 유형을 이 화면 메인 그리드에서 실측.
  //   기대 = 확정 요구(CONFIRMED K3: Ctrl+클릭 비연속 다중 선택 · 헤더 클릭 = 열 전체 선택) + 공용 DataGrid 사양(MultiRange · 우클릭 Copy/Hide Column · F5 = 조회, 새로고침 아님)
  //   항목별 행 매칭: 원장 K3 행의 대상·기대 문구 → Ctrl / 헤더 / Copy / Hide / F5. 그 외 문구(Sort/Filter 동적 컬럼·팝업 No. 컬럼·붙여넣기 Team 코드)는 이 테스트 판정 대상 아님
  // ── 2026-10-30 WP9 신설 검사기: H12 고정 컬럼 · A9 동적 헤더 · H11 로딩 표시 · G10 팝업 Enter · M2 특수 버튼 · J3 권한별 편집 ──
  // 2026-10-31 엔진 갭 E05 — 저장 세부: 편집 가능 컬럼 전부 왕복(대표 1칸만 재던 F1 보강) · 0 값 저장
  test('저장 세부(F1·F6) — 컬럼별 왕복·0 값 저장', async ({ nscm }) => {
    const rtRows = pick(y => y.source === 'RULE_SCREEN' && /컬럼별 저장 왕복/.test(y.target)); const zeroRows = pick(y => y.source === 'RULE_SCREEN' && /0 값 저장/.test(y.target));
    const blankRows = pick(y => y.source === 'RULE_SCREEN' && /빈값 저장/.test(y.target)); const twoRows = pick(y => y.source === 'RULE_SCREEN' && /2행 동시 저장/.test(y.target));
    // 2026-11-25 T631(SCP0005 V-26d2974c row_run RR20261125170349 '저장 세부' 534ms 종료 · 판정 미기록): 행만 다시 잴 때(VERIFY_ROWS) 원장이 고른 행만 남아
    //   2행 동시 저장·빈값 저장 행만 있으면 첫 줄 조건이 시험을 끝냈다 → 이 시험이 판정하는 행 묶음 전부로 확인
    if (!rtRows.length && !zeroRows.length && !blankRows.length && !twoRows.length) return;
    if (NO_SAVE) { for (const x of [...rtRows, ...zeroRows, ...blankRows, ...twoRows]) put(x.row_id, 'ERROR', NO_SAVE_WHY); return; }
    test.setTimeout(1_800_000);
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) return;
    await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs();
    { const er = await ensureRows(nscm, 3, ID); if (er.via !== '기본 조회') console.log(`[ensureRows] ${er.via}`); }
    const err = (why: string) => { for (const x of [...rtRows, ...zeroRows, ...blankRows, ...twoRows]) put(x.row_id, 'ERROR', why, 'E2E @verify 저장 세부'); };
    const ssNote2 = await focusSaveSheet(nscm, ID); if (ssNote2) console.log(`[save-sheet] ${ssNote2}`);  // T224 AS-IS Save 대상 시트 그리드에서 왕복
    if (!(await nscm.subButtonVisible('Save'))) { err('[측정 경로 누락] Save 버튼 없음(기본 탭)'); return; }
    const n0 = await probe.rowCount(p); if (n0 <= 0) { err('조회 결과 0행 — 저장 세부 측정 불가'); return; }
    const vis = ((await probe.visibleBindings(p)) || []).filter(b => b !== 'CRUD_TYPE');
    // 편집 가능 컬럼: 행 탐색(같은 컬럼은 1회)
    const targets: { b: string; row: number }[] = [];
    const keySkip: string[] = [];  // T64 저장 키 컬럼 제외
    for (const b of vis) { if (isSaveKey(b)) { keySkip.push(b); continue; } await probe.unfreezeIfNeeded(p, b).catch(() => null); const fr = await probe.firstEditableRow(p, b, 120, [], 6_000); if (fr >= 0) targets.push({ b, row: fr }); }
    if (keySkip.length) console.log(`[저장 세부] T64 저장 키 컬럼 제외 ${keySkip.length}: ${keySkip.join(',')}`);
    if (!targets.length) { err('[측정 경로 없음] 편집 가능 컬럼 없음 — 저장 세부 미측정(D1 참조)'); return; }
    // 컬럼 탐색(startEditing 반복)이 남긴 스크롤·선택 상태를 지운다 — 탐색 직후엔 더블클릭이 편집기를 못 연다(2026-10-31 SCP0096 포커스 BODY · 재조회 뒤엔 정상)
    await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs();
    // 동적 컬럼은 패밀리당 대표 1개만(나머지는 같은 규칙)
    const seenDyn = new Set<string>(); const list = targets.filter(t => { const d = (rows.find(z => z.source === 'COLUMN' && dynOf(z) && new RegExp(dynOf(z)!.re).test(t.b))); const f = d ? dynOf(d)!.family : dynFamOf(t.b); if (!f) return true; if (seenDyn.has(f)) return false; seenDyn.add(f); return true; });  // 2026-12-02 T819 행만 다시 잴 때(VERIFY_ROWS)는 원장에 동적 칸 행이 없어 사실 파일로 묶는다(SSP0005 일자 칸 182개를 하나씩 저장, 원복한 사고)
    // 0·빈값을 화면이 메시지로 거부한 경우 — AS-IS 저장 경로에 같은 컬럼을 검사하는 메시지가 있어야 정상(근거 없으면 ERROR · 화면 리터럴 금지 · 2026-10-31 SCP0028 checkValidSize)
    // 2026-11-25 T596(SCP0005 V-7116d2aa '[AS-IS 검증 근거 없음] 저장 전 화면 검증 거부'): 메시지 조건이 칸 이름을 직접 쓰지 않고 지역 변수를 거치면 못 찾았다
    //   (CheckValid cs:1293 'intPRIORITY < 1' ← cs:1290 Int64.Parse(strPRIORITY) ← cs:1288 GetValue(i, nPriorityIdx1) ← cs:1268 GetColumnIndex(DefColumns.PRIORITY)) →
    //   같은 메서드 본문 대입을 따라가 칸에 닿는지 본다(guardReaches). 메시지 코드 문구(TB_FX_MessageInfo Ko·En·Ch)도 모아 화면 문구와 대조한다(T595·T596 · 문구가 다르면 PASS 아님)
    const srcCache = new Map<string, string[]>(); const srcOf = (f: string): string[] => { if (srcCache.has(f)) return srcCache.get(f)!; const rel = String(f).split(String.fromCharCode(92)).join('/'); const sp = rel ? [path.join(ROOT, 'GSCM', rel), path.join(ROOT, 'GSCM_20260512', rel)].find(q => fs.existsSync(q)) : undefined; const ls = sp ? fs.readFileSync(sp, 'utf8').split(/\r?\n/) : []; srcCache.set(f, ls); return ls; };
    let msgRows: Record<string, string>[] | null = null; const msgOf = (code: string): string[] => { if (!code) return []; if (!msgRows) { const mp = path.join(ROOT, 'Doc', 'asisfacts', 'db', 'meta', 'dbo.TB_FX_MessageInfo.csv'); msgRows = fs.existsSync(mp) ? parseCsv(fs.readFileSync(mp, 'utf8')) : []; } const r0 = msgRows.find(z => String(z.MessageID || '').toUpperCase() === code.toUpperCase()); return r0 ? [r0.Ko, r0.En, r0.Ch].filter(Boolean) : []; };
    type GuardHit = { ref: string; texts: string[]; eq0: boolean }; const guardCache = new Map<string, GuardHit[]>();
    const asisGuards = (b: string): GuardHit[] => { if (guardCache.has(b)) return guardCache.get(b)!; const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'); const ents = fs.existsSync(ep) ? parseCsv(fs.readFileSync(ep, 'utf8')) : []; const saveM = new Set(ents.filter(z => /save/i.test(z.entry || '')).map(z => z.method)); const re = new RegExp('(^|[^A-Za-z0-9_])Def[A-Za-z0-9_]*[.]' + b + '([^A-Za-z0-9_]|$)'); const out: GuardHit[] = [];
      for (const z of ACTS.filter(y => y.kind === 'MESSAGE' && saveM.has(y.method))) { let via = re.test(z.guard || '') ? 'direct' : '';
        if (!via) { const ms = ACTS.filter(y => y.method === z.method && y.file === z.file).map(y => Number(y.line)).filter(n => n > 0); const ls = srcOf(z.file || ''); if (ms.length && ls.length) via = guardReaches(ls.slice(Math.min(...ms) - 1, Math.max(...ms)).join('\n'), z.guard || '', b); }
        if (!via) continue; const code = msgCodeOf(z.value || z.raw || ''); const texts = msgOf(code);
        out.push({ ref: `${z.method}:${z.line}${code ? ` ${code}` : ''}${texts[0] ? ` '${texts[0]}'` : ''}${via !== 'direct' ? ` · 대입 경로 ${via}` : ''}`, texts, eq0: /[=][=] *0/.test(z.guard || '') }); }
      guardCache.set(b, out); return out; };
    const asisGuard = (b: string, msg = ''): string => { const gs = asisGuards(b); if (!gs.length) return ''; return ((msg ? gs.find(g => sameMsg(msg, g.texts)) : undefined) || gs.find(g => g.eq0) || gs[0]).ref; };
    const guardMsgOk = (b: string, msg = ''): boolean => { const wt = asisGuards(b).filter(g => g.texts.length); return !wt.length || !msg || wt.some(g => sameMsg(msg, g.texts)); };
    const blockedRes = (b: string, tt: { blocked?: string; msg?: string }): Res['result'] => tt.blocked === 'VALIDATION' && asisGuard(b) && guardMsgOk(b, tt.msg) ? 'PASS' : 'ERROR';
    const blockedTxt = (b: string, tt: { blocked?: string; msg?: string }): string => tt.blocked !== 'VALIDATION' ? '[사유 불명] 저장 요청 없음' : !asisGuard(b) ? '[AS-IS 검증 근거 없음] 저장 전 화면 검증 거부' : guardMsgOk(b, tt.msg) ? `저장 전 화면 검증 거부 · AS-IS 같은 컬럼 검증 ${asisGuard(b, tt.msg)}${tt.msg && asisGuards(b).some(g => g.texts.length && sameMsg(tt.msg!, g.texts)) ? ' · 화면 문구 = AS-IS 문구' : ''}` : `[화면 메시지 불일치] 저장 전 화면 검증 거부 · AS-IS 같은 컬럼 검증 ${asisGuard(b)} · 화면 '${String(tt.msg || '').slice(0, 60)}'`;
    // 2026-11-25 T595: AS-IS 가 빈값을 기본값으로 바꾸는 곳(빈값 → '0' cs:1289) — 빈값 저장 증거에 남긴다
    const asisBlankDef = (b: string): string => { for (const f of [...new Set(ACTS.map(z => z.file).filter(Boolean))]) { const ls = srcOf(f); if (!ls.length) continue; const hit = asisBlankDefault(ls.join('\n'), b); if (hit) return `AS-IS 빈값 → '${hit.lit}'(${path.basename(String(f).split(String.fromCharCode(92)).join('/'))}:${hit.line})`; } return ''; };
    // 2026-11-25 T597(SCP0005 V-be38da4d 경계값 '99' 가 'Priority는 양의 정수입니다.' 에 막힘 = 앞 빈값 단계가 r360 을 '0' 으로 남김): 단계마다 화면 수정 행을 비우고 시작 · 남으면 그 단계는 ERROR
    const cleanOr = async (rowsX: Record<string, string>[], what: string): Promise<boolean> => { const c = await ensureClean(nscm); if (c.before > 0) console.log(`[저장 세부] T597 ${what} 전 남은 수정 ${c.before}행 재조회로 버림 · 남음 ${c.left}`); if (c.left > 0) { for (const x of rowsX) put(x.row_id, 'ERROR', `[측정 전제 미충족] ${what} 전 화면 수정 행 ${c.left}건이 재조회 뒤에도 남음(T597)`, 'E2E @verify 저장 세부'); return false; } return true; };
    const snapOf0 = (item: unknown): Snap | null => { try { return JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'Harness', 'verify', 'db_snapshot.py'), ID, JSON.stringify(item)], { encoding: 'utf8', timeout: 120_000, maxBuffer: 64 * 1024 * 1024 })); } catch (e) { console.log(`[snapshot] 실패 ${String(e).slice(0, 160)}`); return null; } }; let dbDone = false;
    const allEd = targets.map(t => t.b); const stamp = (w: string) => console.log(`[저장 세부] ${new Date().toISOString().slice(11, 19)} ${w}`);
    const ev: string[] = []; let fail = 0, nocall = 0, tried = 0, inputFail = 0, blocked = 0, stopped = ''; const rbDeleg: string[] = [];  // T582
    const phAll = newPhase(); let phN = 0;  // 2026-11-27 20261127220209_REVIEW 칸 왕복 구간 합계(입력·저장 응답·재조회·원복)
    const needRt = rtRows.length > 0 || pick(z => z.source === 'RULE_SCREEN' && /저장 행 수 불변|수정 감사 컬럼|저장 연계·이력 표|이력 행 값|2회 저장 행 수/.test(z.target)).length > 0;
    for (const t of (needRt ? list : [])) {  // T819 컬럼별 왕복 행을 고르지 않았으면 왕복하지 않는다(2행 저장, 빈값, 0 값 행만 잴 때)
      await p.waitForTimeout(100);
      const fr = await editableValueRow(nscm, t.b, [], allEd); if (fr < 0) { ev.push(`${t.b}: 값 있는 편집 행 없음(제외)`); continue; }
      stamp(`${t.b} r${fr} 시작`);
      // 첫 왕복만 DB 스냅샷: 저장 전·첫 저장 후·원복 후(F6 행 수·F8 감사·F7 이력·EG235 2회·EG240 이력 값)
      const wantDb = !dbDone; let item0 = wantDb ? await probe.rowItem(p, fr) : null; let snapA = wantDb ? snapOf0(item0) : null; let snapB: Snap | null = null;
      const hooks = { ...(wantDb ? { afterSave: async () => { snapB = snapOf0(item0); } } : {}), guardKeys: [...SAVE_KEYS] };  // T74 저장 키 연동 칸 감시
      let tr = await cellRoundTrip(nscm, fr, t.b, undefined, hooks); const phC = addPhase(newPhase(), tr.phaseMs);  // 20261127220209_REVIEW 이 칸 재시도까지 합산
      // 2026-11-20 T377(SSP0014 V-9bcbf1f5 'r20 User ID : guoxiaoliang'): 그 행의 다른 칸 값이 저장 전 검증에 막히면 값을 바꿔도 같은 행은 막힌다 → 막힌 값이 없는 다른 행으로 1번 더(DB 대조 기준 행도 바꿈)
      if (!tr.called && tr.blocked === 'VALIDATION' && tr.rowBad) { const fr2 = await editableValueRow(nscm, t.b, [fr], allEd); if (fr2 >= 0) { ev.push(`${t.b}: r${fr} 행의 다른 칸 값이 저장 전 검증에 막힘 → r${fr2} 로 다시(${tr.note.slice(0, 80)})`); if (wantDb) { item0 = await probe.rowItem(p, fr2); snapA = snapOf0(item0); snapB = null; } tr = await cellRoundTrip(nscm, fr2, t.b, undefined, hooks); addPhase(phC, tr.phaseMs); } }
      if (tr.keyLinked) { addPhase(phAll, phC); phN++; stamp(`${t.b} 키 연동 제외 · ${fmtPhase(phC)}`); ev.push(`${t.b}: 저장 키 연동 칸 — 실저장 제외(${tr.keyLinked})`); continue; }
      // 값 +1 이 업무 검증에 막히면(예: 상한 컬럼) -1 로 한 번 더 — 저장 경로 자체를 재기 위함
      if (tr.next && !tr.called && tr.blocked === 'VALIDATION' && !isNaN(Number(tr.orig.replace(/,/g, ''))) && Number(tr.orig.replace(/,/g, '')) > 1) { ev.push(`${t.b}: +1 차단(${tr.note})`); tr = await cellRoundTrip(nscm, fr, t.b, String(Number(tr.orig.replace(/,/g, '')) - 1), hooks); addPhase(phC, tr.phaseMs); }
      addPhase(phAll, phC); phN++; stamp(`${t.b} 끝 · ${fmtPhase(phC)}`);
      const snapB2 = snapB as Snap | null;
      if (wantDb && tr.called && snapA && snapB2) {
        dbDone = true; const snapC = snapOf0(item0); const d = diffSnap(snapA, snapB2); const why = 'E2E @verify 저장 세부 DB';
        const rows0 = (re: RegExp) => pick(y => y.source === 'RULE_SCREEN' && re.test(y.target));
        const j1 = judgeRowCount(d, snapB2.skipped, appendTablesOf(ID, nscm.calls)); for (const y of rows0(/저장 행 수 불변/)) put(y.row_id, j1.result, j1.evidence, why);
        const j2 = judgeAudit(d, ACCOUNT); for (const y of rows0(/수정 감사 컬럼/)) put(y.row_id, j2.result, j2.evidence, why);
        const j3 = judgeHistory(d, snapB2.skipped, new Set(appendTablesOf(ID, nscm.calls, true).keys())); for (const y of rows0(/저장 연계·이력 표/)) put(y.row_id, j3.result, j3.evidence, why);
        const j4 = judgeHistValues(d); for (const y of rows0(/이력 행 값/)) put(y.row_id, j4.result, j4.evidence, why);
        const j5 = snapC ? judgeTwice(diffSnap(snapA, snapC), tr.restored ? 2 : 1, appendTablesOf(ID, nscm.calls)) : { result: 'ERROR' as const, evidence: '[측정 경로 누락] 원복 후 스냅샷 실패' }; for (const y of rows0(/2회 저장 행 수/)) put(y.row_id, j5.result, j5.evidence, why);
      }
      if (!tr.next) { ev.push(`${t.b}: 건너뜀(${tr.note})`); continue; }
      if (tr.inputFail) { inputFail++; ev.push(`${t.b}: ${tr.note}`); continue; }
      tried++;
      if (!tr.called) { if (tr.blocked === 'NOCHANGE') nocall++; else blocked++; } else if (!tr.ok) fail++;
      ev.push(`${t.b} r${tr.row} '${tr.orig}'→'${tr.next}' ${!tr.called ? `저장 요청 없음(${tr.blocked === 'NOCHANGE' ? '변경 인식 실패' : tr.blocked === 'VALIDATION' ? '업무 검증 차단' : '사유 불명'})` : `재조회 '${tr.got}' ${tr.ok ? 'OK' : 'NG'}`}${tr.called ? ` · 원복 ${tr.restored ? 'OK' : 'NG'}` : ''}${tr.note ? ` · ${tr.note}` : ''}`);
      if (tr.called && /\[원복 DB 위임\]/.test(tr.note || '')) rbDeleg.push(`${t.b} r${tr.row}`);  // 2026-11-25 T582 saveprobe T556 원복 실패 뒤 계속 · 표식 보존
      if (tr.stop) { stopped = `⚠ 수동 원복 확인 필요 — ${t.b} 원값 '${tr.orig}' (r${tr.row}) · 이후 컬럼 중단`; break; }
    }
    if (phN) stamp(`구간 합계 ${phN}칸 · ${fmtPhase(phAll)}`);  // 20261127220209_REVIEW
    if (!dbDone && needRt) for (const y of pick(z => z.source === 'RULE_SCREEN' && /저장 행 수 불변|수정 감사 컬럼|저장 연계·이력 표|이력 행 값|2회 저장 행 수/.test(z.target))) put(y.row_id, 'ERROR', '[측정 경로 없음] 저장이 성공한 왕복이 없어 DB 전후 대조 불가', 'E2E @verify 저장 세부 DB');
    const res1: Res['result'] = stopped ? 'ERROR' : !tried ? 'ERROR' : fail || nocall ? 'FAIL' : inputFail || blocked ? 'ERROR' : 'PASS';
    for (const x of rtRows) put(x.row_id, res1, `편집 가능 ${list.length}컬럼 중 왕복 ${tried} · 입력 경로 실패 ${inputFail} · 변경 인식 실패 ${nocall} · 업무 검증 차단·사유 불명 ${blocked} · 값 불일치 ${fail}${stopped ? ' · ' + stopped : ''}${rbDeleg.length ? ` · 원복 NG · [원복 DB 위임] ${rbDeleg.length}칸(${rbDeleg.slice(0, 6).join(', ')}) — 값 왕복 판정은 그대로 · 복원은 restore_touched(T582)` : ''} — ${[...ev.filter(e => !/ OK · 원복 OK\s*$/.test(e)), ...ev.filter(e => / OK · 원복 OK\s*$/.test(e))].join(' / ')}`, 'E2E @verify 저장 세부');  // 2026-11-17 SCP0104 4번 '확인 필요': 증거가 900자에서 잘려 불일치 컬럼이 안 보였다 → 문제 항목을 앞에
    // 2026-11-18 SCP0111 V-f9ba47ee L1: 저장 응답 시간 판정이 2행 저장 끝에만 있어 앞 단계가 중단되면 빠졌다 — 지금까지 잰 저장 시간으로 먼저 판정(2행 저장 뒤 다시 덮음)
    if (saveDurs.length) { const jt0 = judgeSaveTime(saveDurs); for (const y of pick(z => z.source === 'RULE_SCREEN' && (z.rule_id === 'L1' || /저장 응답 시간/.test(z.target)) && /저장 응답 시간/.test(z.target))) put(y.row_id, jt0.result, jt0.evidence, 'E2E @verify 저장 세부'); }
    if (stopped) { for (const x of [...zeroRows, ...blankRows, ...twoRows]) put(x.row_id, 'ERROR', `[측정 중단] 앞 단계 행 식별 실패 — ${stopped}`, 'E2E @verify 저장 세부'); return; }
    // 0 값 저장 — 값 있는 숫자 편집 셀
    if (zeroRows.length && await cleanOr([...zeroRows, ...blankRows], '0 값 저장')) {  // T597
      let zr: { b: string; row: number } | null = null;
      for (const t of list) { const info = await probe.colInfo(p, t.b); if (!info || (info as { dataType?: unknown }).dataType !== 2) continue; const fr = await editableValueRow(nscm, t.b, [], allEd); if (fr < 0) continue; const v = Number(String((await probe.displayText(p, fr, t.b)) ?? '').replace(/,/g, '')); if (v) { zr = { b: t.b, row: fr }; break; } }
      // 2026-11-17 SCP0104(V-2d0e0965·V-34ccc111 NA '숫자 칸 없음'): 수량 칸이 숫자 형식이 아닌 글자 칸(메타 FPTextBox · LANE_QTY)인 화면 — 콤보가 아니고 값이 숫자인 편집 칸을 쓴다
      if (!zr) for (const t of list) { const info = await probe.colInfo(p, t.b); if (!info || info.hasMap) continue; const fr = await editableValueRow(nscm, t.b, [], allEd); if (fr < 0) continue; const raw = String((await probe.displayText(p, fr, t.b)) ?? '').replace(/,/g, '').trim(); if (/^\d+(\.\d+)?$/.test(raw) && Number(raw)) { zr = { b: t.b, row: fr }; break; } }
      if (!zr) { for (const x of [...zeroRows, ...blankRows]) put(x.row_id, 'NA', '값 있는 숫자 편집 셀 없음 — 0·빈값 저장 대상 없음', 'E2E @verify 저장 세부'); }
      else {
      const tr = await cellRoundTrip(nscm, zr.row, zr.b, '0');
      const shown = tr.got.replace(/,/g, '').trim(); const okZero = tr.called && !/저장 오류/.test(tr.note) && (shown === '0' || shown === '');
      for (const x of zeroRows) put(x.row_id, tr.stop || tr.inputFail ? 'ERROR' : !tr.called ? blockedRes(zr.b, tr) : okZero ? 'PASS' : 'FAIL', `${zr.b} r${zr.row} '${tr.orig}'→0 ${tr.called ? `재조회 '${tr.got}'` : blockedTxt(zr.b, tr)} · 원복 ${tr.restored ? 'OK' : 'NG'}${tr.note ? ' · ' + tr.note : ''}${tr.stop ? ` · ⚠ 수동 원복 확인 필요(원값 '${tr.orig}')` : ''}`, 'E2E @verify 저장 세부');
      // 빈값 저장 — 같은 셀을 비운다
      const cl2 = await ensureClean(nscm); if (cl2.before > 0) console.log(`[저장 세부] T597 빈값 저장 전 남은 수정 ${cl2.before}행 재조회로 버림 · 남음 ${cl2.left}`);  // 2026-11-25 T597 0 값 단계가 남긴 수정 행을 비우고 시작
      const fr2 = cl2.left > 0 ? -1 : await editableValueRow(nscm, zr.b, [], allEd);
      const tb = fr2 >= 0 ? await cellRoundTrip(nscm, fr2, zr.b, '') : null;
      /* 2026-11-19 미검증 해소(SCP0096 V-70799fba · 같은 증상 SCP0037·SCP0122·SCP0127): 빈값이 키보드 Delete·편집기 둘 다 안 들어가면 '입력 경로 실패' 로 끝났다 →
         그리드 칸 설정(isRequired·dataType)과 칸 표시값을 실측하고 AS-IS 원문의 빈값 처리(같은 칸 저장 검증 · 빈값 → 기본값)와 대조해 판정한다 */
      if (tb && tb.inputFail && blankRows.length) {
        /* 2026-11-19 라운드 5: 칸 isRequired=false 인데도 빈값 거부(SCP0096 00:2x 실측) → 칸 편집기(custom editor) isRequired 도 기록 · 같은 칸 '0' 왕복이 같은 키보드 경로로 들어갔으면 입력 경로 정상(pathOk) */
        const ci = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const col = c && c.columns.getColumn(${JSON.stringify(zr.b)}); const ed = col && col.editor; return col ? String(col.isRequired) + '|' + String(col.dataType) + '|' + (ed ? String(ed.isRequired) : '-') : '||'; })()`).catch(() => '||') as string;
        const [req, dt, edReq] = ci.split('|'); const pathOk = !tr.inputFail && tr.next !== '' ? `'${tr.next}' 입력됨(${zr.b} r${zr.row} · 편집기 isRequired=${edReq})` : '';
        const shownNow = String((await probe.displayText(p, fr2, zr.b)) ?? '').replace(/,/g, '').trim();
        let asisDefault = '';
        for (const f of [...new Set(ACTS.map(z => z.file).filter(Boolean))]) { const rel = String(f).replace(/\\/g, '/'); const sp = [path.join(ROOT, 'GSCM', rel), path.join(ROOT, 'GSCM_20260512', rel)].find(q => fs.existsSync(q)); if (!sp) continue; const hit = asisBlankDefault(fs.readFileSync(sp, 'utf8'), zr.b); if (hit) { asisDefault = `빈값을 '${hit.lit}' 로 바꿔 저장(${path.basename(sp)}:${hit.line})`; break; } }
        const jb = judgeBlankReject({ rejected: shownNow === tb.orig.replace(/,/g, '').trim(), req, dataType: dt, orig: tb.orig, asisGuard: asisGuard(zr.b), asisDefault, pathOk });
        for (const x of blankRows) put(x.row_id, jb.result, `${zr.b} r${fr2} '${tb.orig}'→빈값 · ${jb.why} · 저장 요청 없음 · 칸 표시 '${shownNow}'`, 'E2E @verify 저장 세부');
      }
      else for (const x of blankRows) { if (!tb) { put(x.row_id, 'ERROR', cl2.left > 0 ? `[측정 전제 미충족] 빈값 저장 전 화면 수정 행 ${cl2.left}건이 재조회 뒤에도 남음(T597)` : '[측정 경로 없음] 빈값 저장 셀 없음', 'E2E @verify 저장 세부'); continue; } const shownB = tb.got.replace(/,/g, '').trim(); const okB = tb.called && !/저장 오류/.test(tb.note) && (shownB === '' || shownB === '0'); put(x.row_id, tb.stop || tb.inputFail ? 'ERROR' : !tb.called ? blockedRes(zr.b, tb) : okB ? 'PASS' : 'FAIL', `${zr.b} r${fr2} '${tb.orig}'→빈값${tb.blankAs ? ` · TO-BE 칸 표시 '${tb.blankAs}'(빈값 → ${tb.blankAs}) · ${asisBlankDef(zr.b) || 'AS-IS 빈값 처리 원문 없음'}` : ''} ${tb.called ? `재조회 '${tb.got}'` : blockedTxt(zr.b, tb)} · 원복 ${tb.restored ? 'OK' : 'NG'}${tb.note ? ' · ' + tb.note : ''}${tb.stop ? ` · ⚠ 수동 원복 확인(원값 '${tb.orig}')` : ''}`, 'E2E @verify 저장 세부'); if (tb.stop) return; }  // 2026-11-25 T595 빈값 → 0 표시 화면도 저장까지 재고 AS-IS 와 대조
      }
    }
    // 경계값 저장 — AS-IS 최대값(cell_rules max). 저장 후 원복
    { const mr = pick(z => z.source === 'RULE_SCREEN' && /경계값 저장/.test(z.target));
      if (mr.length && await cleanOr(mr, '경계값 저장')) {  // T597
        const crp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'cell_rules.csv'); const cr = fs.existsSync(crp) ? parseCsv(fs.readFileSync(crp, 'utf8')) : [];
        const cand = list.map(t => ({ b: t.b, max: (cr.find(z => z.column === t.b) || {} as Record<string, string>).max || '' })).filter(t => /^[0-9]+$/.test(t.max));
        if (!cand.length) { for (const y of mr) put(y.row_id, 'NA', 'AS-IS 최대값이 있는 편집 컬럼 없음 — 경계값 저장 대상 없음', 'E2E @verify 저장 세부'); }
        else { const c0 = cand[0]; let rw = await editableValueRow(nscm, c0.b, [], allEd);
          /* 2026-11-18 미검증 해소(SCP0096 원값 '7' = 경계값 '7' → '저장할 데이터 없음' 차단): 원값이 경계값과 같은 행은 건너뛰고 다른 값인 행을 고른다(최대 8행)
             2026-11-18 17:18 사고(AU000062_81-P): 원값 빈칸 행은 DB 행이 없는 행이라 저장이 행을 새로 만들고 빈칸 복원이 0 으로 저장됐다 → 빈칸 행도 건너뛴다(사내 DB 행 1건 삭제로 원복) */
          { const skip: number[] = []; for (let k = 0; k < 8 && rw >= 0; k++) { const cur = String((await probe.displayText(p, rw, c0.b)) ?? '').replace(/,/g, '').trim(); if (cur !== c0.max && cur !== '') break; skip.push(rw); rw = await editableValueRow(nscm, c0.b, skip, allEd); }
            if (rw >= 0) { const cur2 = String((await probe.displayText(p, rw, c0.b)) ?? '').replace(/,/g, '').trim(); if (cur2 === c0.max || cur2 === '') rw = -1; } }  /* 남은 후보가 경계값·빈칸뿐이면 시험하지 않는다(미검증 · 사유 기록) */
          /* 2026-11-18 미검증 해소(SCP0096 Div 81 3행이 7·빈칸뿐): 이 조회에 쓸 행이 없으면 행이 더 많은 Division 으로 바꿔(ensureRows 5행) 같은 규칙으로 다시 고른다 */
          if (rw < 0) { await ensureRows(nscm, 3, `${ID}#min5`, 5).catch(() => undefined); await nscm.clearDialogs(); const skip2: number[] = []; rw = await editableValueRow(nscm, c0.b, [], allEd);
            for (let k = 0; k < 12 && rw >= 0; k++) { const cur = String((await probe.displayText(p, rw, c0.b)) ?? '').replace(/,/g, '').trim(); if (cur !== c0.max && cur !== '') break; skip2.push(rw); rw = await editableValueRow(nscm, c0.b, skip2, allEd); }
            if (rw >= 0) { const cur3 = String((await probe.displayText(p, rw, c0.b)) ?? '').replace(/,/g, '').trim(); if (cur3 === c0.max || cur3 === '') rw = -1; } }
          /* 2026-11-19 미검증 해소(SCP0096 V-e663a76c): 행 수가 많은 Division 하나만 보고 끝나 Div 82(원값 5 행 2개)를 못 봤다 → Division 후보 전부를 같은 규칙(경계값·빈칸 아님)으로 순회 */
          let divVia = '';
          if (rw < 0) { const pickB = async (): Promise<number> => { const sk: number[] = []; let r0 = await editableValueRow(nscm, c0.b, [], allEd); for (let k = 0; k < 12 && r0 >= 0; k++) { const cur = String((await probe.displayText(p, r0, c0.b)) ?? '').replace(/,/g, '').trim(); if (cur !== c0.max && cur !== '') return r0; sk.push(r0); r0 = await editableValueRow(nscm, c0.b, sk, allEd); } return -1; };
            const fd = await findRowAcrossDivisions(nscm, pickB, `${ID}#row:${c0.b}`).catch(e => ({ row: -1, via: `순회 오류 ${String(e).slice(0, 80)}` })); rw = fd.row; divVia = fd.via; console.log(`[경계값 저장] ${fd.via}`); }
          if (rw < 0) { for (const y of mr) put(y.row_id, 'ERROR', `[측정 경로 없음] ${c0.b} 원값이 경계값(${c0.max})·빈칸이 아닌 편집 행 없음(빈칸 = DB 행 없음, 저장하면 행이 새로 생김) · ${divVia}`, 'E2E @verify 저장 세부'); }
          else { const tm = await cellRoundTrip(nscm, rw, c0.b, c0.max); const jm = judgeMaxValue({ called: tm.called, err: /저장 오류/.test(tm.note) ? tm.note : '', ok: tm.ok, got: tm.got, val: c0.max, msg: tm.note }); for (const y of mr) put(y.row_id, jm.result, `${c0.b} r${rw} 원값 '${tm.orig}' · ${jm.evidence} · 원복 ${tm.restored ? 'OK' : 'NG'}${tm.stop ? ' · ⚠ 수동 원복 확인 필요' : ''}`, 'E2E @verify 저장 세부'); if (tm.stop) return; } }
      } }
    // 2행 동시 저장 — 편집 가능 행이 2개인 첫 컬럼
    if (twoRows.length) {
      let pair: { b: string; rows: [number, number] } | null = null;
      /* 2026-11-18 미검증 해소(SCP0096 'r0 원값 빈칸'): 행을 고른 뒤 다시 조회하면 행 순서·조건이 바뀌어 고른 행이 빈칸이 됐다 → 재조회를 먼저 하고 그 결과에서 값 있는 두 행을 고른다 */
      await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs(); await ensureRows(nscm, 3, `${ID}#min2`, 2).catch(() => undefined);
      /* 2026-11-18 미검증 해소(SCP0096 'r0 원값 빈칸'): 빈칸 행(DB 행 없음)은 짝에서 뺀다 · 짝이 없으면 행이 많은 Division 으로 바꿔(ensureRows 5행) 다시 고른다 */
      /* 2026-11-25 T635(SCP0005 V-26d2974c LT_TYPE r360·r361 '저장에 실패'): 시험 칸만 다른 형제 행이 있는 행(유일 키 충돌)·서로 식별 값이 같은 두 행은 짝에서 뺀다(soloIdentity) · 뺀 행 수는 증거에 남김 */
      let sibSkip = 0;
      const pickPair = async (): Promise<{ b: string; rows: [number, number] } | null> => { for (const t of list) { const got: number[] = []; const ids: string[] = []; const skip: number[] = []; for (let k = 0; k < 20 && got.length < 2; k++) { const r = await editableValueRow(nscm, t.b, [...skip, ...got], allEd); if (r < 0) break; if (String((await probe.displayText(p, r, t.b)) ?? '').replace(/,/g, '').trim() === '') { skip.push(r); continue; } const sid = await soloIdentity(nscm, r, t.b); if (sid == null || ids.includes(sid)) { skip.push(r); sibSkip++; continue; } got.push(r); ids.push(sid); } if (got.length === 2) return { b: t.b, rows: [got[0], got[1]] }; } return null; };
      if (!(await cleanOr(twoRows, '2행 저장'))) return;  // 2026-11-25 T597
      pair = await pickPair();
      if (!pair) { await ensureRows(nscm, 3, `${ID}#min5`, 5).catch(() => undefined); await nscm.clearDialogs(); pair = await pickPair(); }
      if (!pair) { for (const x of twoRows) put(x.row_id, sibSkip ? 'ERROR' : 'NA', sibSkip ? `[측정 전제 미충족] 형제 행(시험 칸만 다른 행) 없는 편집 행 2개 없음 · 형제 행 제외 ${sibSkip}행(T635 · 조회 ${await probe.rowCount(p)}행)` : `편집 가능 행 2개인 컬럼 없음(조회 ${await probe.rowCount(p)}행) — 2행 저장 대상 없음`, 'E2E @verify 저장 세부'); return; }
      const tw = await twoRowSave(nscm, pair.rows, pair.b); for (const x of twoRows) put(x.row_id, tw.result, `${tw.evidence}${sibSkip ? ` · 형제 행 제외 ${sibSkip}행(T635)` : ''}`, 'E2E @verify 저장 세부');
      await p.waitForTimeout(500); { const jt = judgeSaveTime(saveDurs); for (const y of pick(z => z.source === 'RULE_SCREEN' && (z.rule_id === 'L1' || /저장 응답 시간/.test(z.target)) && /저장 응답 시간/.test(z.target))) put(y.row_id, jt.result, jt.evidence, 'E2E @verify 저장 세부'); }
    }
  });

  // 2026-10-31 엔진 갭 E05 — 저장 경로: 저장 요청을 가짜 응답으로 끊고 화면 반응만 잰다(DB 무변경)
  test('저장 경로(F1 실패·H10 취소·H11 로딩·F2 붙여넣기)', async ({ nscm }) => {
    const q = (re: RegExp) => pick(y => y.source === 'RULE_SCREEN' && re.test(y.target));
    const fr = q(/저장 실패 처리/), cr = q(/저장 취소 요청 없음/), sr = q(/저장 중 로딩/), pr = q(/붙여넣기 저장 인식/); const all = [...fr, ...cr, ...sr, ...pr];
    if (!all.length) return;
    test.setTimeout(1_200_000);
    const TAG = 'E2E @verify 저장 경로'; const err = (why: string) => { for (const x of all) put(x.row_id, 'ERROR', why, TAG); };
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { err('화면 권한 없음'); return; }
    await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs(); await ensureRows(nscm, 3, ID);
    if (!(await nscm.subButtonVisible('Save'))) { err('[측정 경로 누락] Save 버튼 없음(기본 탭)'); return; }
    if ((await probe.rowCount(p)) <= 0) { err('조회 결과 0행 — 저장 경로 측정 불가'); return; }
    const vis = ((await probe.visibleBindings(p)) || []).filter(b => b !== 'CRUD_TYPE' && !isSaveKey(b)); const allEd: string[] = [];  // T64 저장 키 제외
    for (const b of vis) { await probe.unfreezeIfNeeded(p, b).catch(() => null); if ((await probe.firstEditableRow(p, b, 120, [], 6_000)) >= 0) allEd.push(b); if (allEd.length >= 6) break; }
    if (!allEd.length) { err('[측정 경로 없음] 편집 가능 컬럼 없음(D1 참조)'); return; }
    const reset = async () => { await nscm.search({ timeout: 6_000 }); await nscm.clearDialogs(); await p.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(500); await probe.waitRows(p, 30_000).catch(() => undefined); await nscm.clearDialogs(); };
    await reset();
    const SAVE_RE = new RegExp('[/](SAVE|INS|UPD|DEL)[^/]*[/]call-proc', 'i'); const ANY_RE = new RegExp('[/]call-proc'); const READ_RE = new RegExp('[/](SEARCH|GET|INIT|LIST|COMBO)[^/]*[/]call-proc', 'i'); const PRE_RE = new RegExp('[/][^/]*(CHECK|VALID|VERIFY|CHK)[^/]*[/]call-proc', 'i'); const mode = { v: 'ok' }; const armed = { v: false }; const reqT = { a: 0, b: 0 };
    // 저장 클릭 구간은 call-proc 전부 가로챈다 — 저장 요청 이름이 SAVE 형식이 아닌 화면도 서버로 나가지 않게(DB 무변경 보장 · 2026-10-31)
    const guarded = async <T>(fn: () => Promise<T>): Promise<T> => { armed.v = true; try { return await fn(); } finally { armed.v = false; } };
    await p.route(ANY_RE, async rt => {
      // 2026-11-20 T373(SSP0014 V-5473aa5a): 저장 전 검증 호출(이름에 CHECK·VALID·VERIFY·CHK · SAVE 류 아님 · 조회 SP)까지 가짜 응답을 주면 화면이 검증 실패로 저장을 멈춰
      //   주입한 실패가 저장 요청에 닿지 않았다(USER_CHECK 에 강제 실패 → MSG01261) → 검증 호출은 실제 서버로 보낸다(DB 쓰기 없음)
      if (PRE_RE.test(rt.request().url()) && !SAVE_RE.test(rt.request().url())) { await rt.fallback(); return; }
      if (READ_RE.test(rt.request().url()) || (!armed.v && !SAVE_RE.test(rt.request().url()))) { if (mode.v === 'slowRead') { reqT.a = Date.now(); await new Promise(res => setTimeout(res, 1_500)); reqT.b = Date.now(); } await rt.fallback(); return; }
      // 2026-11-06(SCP0037 6번 허위 FAIL): 종전 HTTP 500 + {success:false} 는 BE 계약이 아니다 — FE 공용 responseErrorInterceptor 가 500 을 reject 하지 않고 응답으로 넘겨
      //   성공 경로(MSG00002 토스트)를 탔다. 실제 SP 업무 실패 = HTTP 200 + result.O_RESULT_CURSOR[0].CODE≠0(responseInterceptor 가 throw) 형태로 넣는다
      if (mode.v === 'fail' && !process.env.CL_SAVEPATH_MUT) { await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: '0', message: '', result: { O_RESULT_CURSOR: [{ CODE: '-1', MSG: '[저장 경로 시험] 강제 실패' }] } }) }); return; }
      if (mode.v === 'slow') { reqT.a = Date.now(); await new Promise(res => setTimeout(res, 1_500)); reqT.b = Date.now(); }
      await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[저장 경로 시험] 서버 미전송' }) });
    });
    // 값 수정 — 업무 검증에 막히지 않는 값을 쓴다(+1 이 상한에 걸리면 -1)
    const dirty = async (): Promise<{ ok: boolean; b: string; row: number; v: string }> => {
      for (const b of allEd) {
        const row = await editableValueRow(nscm, b, [], allEd); if (row < 0) continue;
        const cur = String((await probe.displayText(p, row, b)) ?? '').replace(/,/g, ''); const nv = !isNaN(Number(cur)) && Number(cur) > 1 ? String(Number(cur) - 1) : await nextOf(nscm, row, b, cur); if (nv == null) continue;
        if ((await typeCell(nscm, row, b, nv)).ok) return { ok: true, b, row, v: nv };
      }
      return { ok: false, b: '', row: -1, v: '' };
    };
    try {
      if (fr.length) {
        mode.v = 'fail'; let d = await dirty();
        if (!d.ok) { for (const x of fr) put(x.row_id, 'ERROR', '[입력 경로 실패] 수정 불가', TAG); }
        else { let s1 = await guarded(() => nscm.save({ timeout: 15_000 })); if (s1.preCheckOnly && classifyNoCall(s1.message || '') === 'VALIDATION') { notePrecheck(s1.calls, d.v, s1.message || '', await probe.rowItem(p, d.row).catch(() => null)); await reset();  /* T377 행의 막힌 값도 기록 → dirty() 가 그 행을 뺌 */ const d2 = await dirty(); if (d2.ok) { d = d2; s1 = await guarded(() => nscm.save({ timeout: 15_000 })); } }  /* T373: 시험 값이 검증에 막히면 통과 값으로 1번 더 */ const j = judgeSaveFail(s1.preCheckOnly && classifyNoCall(s1.message || '') === 'VALIDATION' ? 0 : s1.calls.length, s1.message || '');  /* T373: 저장 전 검증에서 멈춤 = 저장 요청 전 차단 */ for (const x of fr) put(x.row_id, j.result, `${d.b} r${d.row} → ${d.v} · ${j.why}`, TAG); }
        await reset();
      }
      if (sr.length) {
        mode.v = 'slow'; const SP = '[role="progressbar"], .MuiCircularProgress-root, .MuiLinearProgress-root, [class*="spinner" i], [class*="loading" i]:not([class*="loaded"])';
        const d = await dirty();
        if (!d.ok) { for (const x of sr) put(x.row_id, 'ERROR', '[입력 경로 실패] 수정 불가', TAG); }
        else {
          // 2026-11-17 Q5(사용자 확정 '검사 보완 뒤 판정'): offsetParent 는 position:fixed 요소에서 null 이라 고정 위치 로딩 오버레이를 못 잡는다 → 크기·visibility·opacity 로 판정
          //   보조로 MutationObserver 를 걸어 50ms 사이에 붙었다 떨어진 표시도 기록한다(__spM)
          const countVis = () => p.evaluate((sel: string) => [...document.querySelectorAll(sel)].filter(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity || '1') > 0; }).length, SP).catch(() => 0);
          const base = await countVis();
          const startS = () => p.evaluate((sel: string) => { const w = window as unknown as { __spS: number[][]; __spT: number; __spO?: MutationObserver }; const vis = (el: Element) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity || '1') > 0; }; const cnt = () => [...document.querySelectorAll(sel)].filter(vis).length; w.__spS = []; w.__spT = window.setInterval(() => { w.__spS.push([Date.now(), cnt()]); }, 50); w.__spO = new MutationObserver(() => { w.__spS.push([Date.now(), cnt()]); }); w.__spO.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); }, SP);
          const stopS = () => p.evaluate(() => { const w = window as unknown as { __spS: number[][]; __spT: number; __spO?: MutationObserver }; window.clearInterval(w.__spT); w.__spO?.disconnect(); return w.__spS; }).catch(() => [] as number[][]);
          await startS();
          const s1 = await guarded(() => nscm.save({ timeout: 15_000 }));
          const samples = await stopS();
          const seen = samples.filter(x => x[0] >= reqT.a && x[0] <= reqT.b && x[1] > base).length; let stillAfter = true; for (let k = 0; k < 40 && stillAfter; k++) { stillAfter = (await countVis()) > base; if (stillAfter) await p.waitForTimeout(500); } const baseline = false;
          const saveWin = reqT.b - reqT.a; let control: number | undefined; if (!seen) { await reset(); mode.v = 'slowRead'; reqT.a = 0; reqT.b = 0; await startS(); await nscm.search({ timeout: 30_000 }); await p.waitForTimeout(300); const cs = await stopS(); mode.v = 'slow'; control = cs.filter(x => x[0] >= reqT.a && x[0] <= reqT.b && x[1] > base).length; }
          const j = judgeSpinner({ baseline, calls: s1.calls.length, seen, stillAfter, control }); for (const x of sr) put(x.row_id, j.result, `${d.b} r${d.row} → ${d.v} · ${j.why} · 표본 ${samples.length}개·저장 구간 ${saveWin}ms`, TAG);
        }
        await reset();
      }
      if (cr.length) {
        mode.v = 'ok'; const d = await dirty();
        if (!d.ok) { for (const x of cr) put(x.row_id, 'ERROR', '[입력 경로 실패] 수정 불가', TAG); }
        else {
          const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'); const ents = fs.existsSync(ep) ? parseCsv(fs.readFileSync(ep, 'utf8')) : []; const saveM = new Set(ents.filter(z => /save/i.test(z.entry || '')).map(z => z.method));
          // 2026-11-18 SCP0111 V-0184021b(허위 FAIL): AS-IS 확인창(MSG00453 cs:1500)은 '비ADMIN 경로 · 신규 행(action I) · Line "-"' 에서만 뜬다 — 이 시험(로그인 계정 · 기존 행 수정)이
          //   가드 경로에 없으면 확인 코드로 세지 않는다. 가드 판정: 'else of (… == "ADMIN")' + 관리자 계정 / 'action == …FlagI' 신규 행 전용 + 기존 행 수정
          const notPath = (g: string) => (/else of \([^▸]*==\s*"ADMIN"/.test(g) && ACCT_CTX.admin) ? `관리자 계정은 이 확인창 경로 아님(가드 ${g.slice(0, 80)}…)` : (/action\s*==\s*\w*\.?FlagI\b/.test(g) ? '신규 행(action I) 저장에서만 뜨는 확인창 — 이 시험은 기존 행 수정' : '');
          const hits = ACTS.filter(z => saveM.has(z.method) && /DialogResult|YesNo/.test(`${z.raw || ''} ${z.guard || ''}`)); const onPath = hits.filter(z => !notPath(z.guard || '')); const hit = onPath[0];
          const asisConfirm = hit ? `${hit.method}:${hit.line}` : ''; const skipWhy = !hit && hits.length ? ` · AS-IS 확인창 ${hits.map(z => `${z.method}:${z.line}`).join(',')} 은 이 경로 아님(${notPath(hits[0].guard || '')})` : '';
          armed.v = true; const before = nscm.calls.length; await nscm.subButton('Save').click({ timeout: 10_000 });
          const dlg = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiDialog-root:visible').last(); let shown = false; for (let k = 0; k < 30 && !shown && nscm.calls.length === before; k++) { await p.waitForTimeout(500); shown = await dlg.isVisible().catch(() => false); }
          const cancel = dlg.getByRole('button', { name: /^(취소|Cancel|No|아니오)$/i }).first(); const dialogHasCancel = shown && await cancel.isVisible().catch(() => false);
          let otherAlert = ''; if (dialogHasCancel) await cancel.click(); else if (shown) { otherAlert = (await dlg.innerText().catch(() => '')).replace(/[ ]+/g, ' ').trim(); await nscm.clearDialogs(); }
          await p.waitForTimeout(2_500); armed.v = false; const j = judgeCancel({ dialogHasCancel, otherAlert, delta: nscm.calls.length - before, asisConfirm }); for (const x of cr) put(x.row_id, j.result, `${d.b} r${d.row} → ${d.v} · ${j.why}${skipWhy}`, TAG);
        }
        await reset();
      }
      if (pr.length) {
        mode.v = 'ok'; let res: ReturnType<typeof judgePaste> | null = null; let ev = '';
        // 2026-11-06 사용자 지시: 복사/붙여넣기 '기능' 확인과 중복 체크는 별도 항목 — 다른 행 값을 복사해 붙이면 업무 유일 컬럼(SCP0122 OPMZ_ACTV_SEQ)에서
        //   중복 검증에 막혀 붙여넣기 자체를 못 쟀다. 그 컬럼에 없는 값을 클립보드로 붙여넣는다(저장 요청은 이 테스트가 가짜 응답으로 가로챔 · DB 무변경).
        //   업무 검증에 막히면 다음 컬럼. 중복 차단은 '신규행 검증(E4 키 중복)' 항목이 판정한다. 빈 칸 행도 대상(SCP0084 MEMO).
        const norm0 = (v: string | null) => String(v ?? '').replace(/,/g, '').trim();
        const colVals = async (b: string): Promise<Set<string>> => new Set(((await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; for (let i = 0; i < c.rows.length && i < 20000; i++) { const d = c.rows[i].dataItem; if (d) o.push(String(d[${JSON.stringify(b)}] ?? '')); } return o; })()`).catch(() => [])) as string[]).map(v => norm0(v)));
        const freshValue = async (b: string, dst: number): Promise<string | null> => {
          const cur = norm0(await probe.displayText(p, dst, b)); const cands = await probe.candidates(p, dst, b);
          if (cands && cands.length) return cands.map(v => v.trim()).find(v => v && v !== cur && v.split(/\s+/)[0] !== cur) ?? null;
          if (/^\d{4}[-./]?\d{2}[-./]?\d{2}/.test(cur)) return null;  // 날짜는 E2 경로
          const vals = await colVals(b);
          if (cur === '' || !isNaN(Number(cur))) { const nums = [...vals].filter(v => v !== '' && !isNaN(Number(v))).map(Number); let n = Math.floor(nums.length ? Math.max(...nums) : 0) + 1; while (vals.has(String(n))) n++; return String(n); }
          let v = cur + 'X'; while (vals.has(v)) v += 'X'; return v;
        };
        const tried: string[] = [];
        for (const b of allEd) {
          const dst = await editableValueRow(nscm, b, [], allEd); if (dst < 0) { tried.push(`${b}: 편집 행 없음`); continue; }
          await probe.unfreezeIfNeeded(p, b).catch(() => null); const want = await freshValue(b, dst); if (want == null) { tried.push(`${b}: 붙일 값 없음(후보 1개·날짜)`); continue; }
          const c = await probe.cellCenter(p, dst, b); if (!c) { tried.push(`${b}: 셀 위치 없음`); continue; }
          const before0 = norm0(await probe.displayText(p, dst, b));
          await p.mouse.click(c.x, c.y); await probe.pasteText(p, dst, b, want).catch(() => false); await p.waitForTimeout(1_200); await nscm.clearDialogs();
          const afterPaste = norm0(await probe.displayText(p, dst, b)); const pasted = afterPaste === want || afterPaste.split(/\s+/)[0] === want;
          const s1 = pasted ? await guarded(() => nscm.save({ timeout: 15_000 })) : { calls: [], message: '' };
          const body = s1.calls.map(z => z.body || '').join(' '); const bodyHas = !s1.calls.length || body.length >= 4000 ? null : body.includes(want);
          res = judgePaste({ pasted, calls: s1.calls.length, kind: pasted ? classifyNoCall(s1.message || '') : '', msg: s1.message || '', want, bodyHas }); ev = `${b} r${dst} '${before0}' ← 붙여넣기 '${want}'(이 컬럼에 없는 값) · 붙여넣은 뒤 칸 '${afterPaste}'`;
          await reset(); if (res.result !== 'ERROR') break;
          tried.push(`${b}: ${res.why.slice(0, 60)}`);
        }
        if (res && res.result === 'ERROR' && tried.length > 1) ev += ` · 시도 컬럼 ${tried.length}: ${tried.slice(0, 4).join(' / ')}`;
        for (const x of pr) put(x.row_id, res ? res.result : 'ERROR', res ? `${ev} · ${res.why}` : `[측정 경로 없음] 붙여넣을 편집 칸 없음 — ${tried.slice(0, 4).join(' / ') || '편집 가능 컬럼 0'}`, TAG);
      }
    } finally { await p.unroute(ANY_RE).catch(() => undefined); }
    await reset();
  });

  // 2026-10-31 엔진 갭 E05 — 신규행 검증: 필수 컬럼을 하나씩 비운 저장·같은 키 저장(저장 구간 전부 가짜 응답 · DB 무변경)
  test('신규행 검증(E3 컬럼별 필수·E4 키 중복)', async ({ nscm }) => {
    const reqRows = pick(y => y.source === 'RULE_SCREEN' && /필수 공란 [^ ]*[.]/.test(y.target)); const dupRows = pick(y => y.source === 'RULE_SCREEN' && /키 중복 신규행/.test(y.target)); const all = [...reqRows, ...dupRows];
    if (!all.length) return;
    test.setTimeout(1_800_000); const t0 = Date.now(); const LIMIT = 1_600_000;
    const TAG = 'E2E @verify 신규행 검증'; const err = (why: string, rs = all) => { for (const x of rs) put(x.row_id, 'ERROR', why, TAG); };
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { err('화면 권한 없음'); return; }
    await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs(); await ensureRows(nscm, 3, ID);
    const READ_RE = new RegExp('[/](SEARCH|GET|INIT|LIST|COMBO)[^/]*[/]call-proc', 'i'); const ANY_RE = new RegExp('[/]call-proc');
    // 쓰기 요청은 이 시험 내내 서버로 보내지 않는다
    await p.route(ANY_RE, async rt => { if (READ_RE.test(rt.request().url())) { await rt.fallback(); return; } await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[신규행 검증] 서버 미전송' }) }); });
    const reset = async () => { await nscm.search({ timeout: 6_000 }); await nscm.clearDialogs(); await p.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(500); await probe.waitRows(p, 30_000).catch(() => undefined); await nscm.clearDialogs(); };
    const norm0 = (v: string | null) => String(v ?? '').replace(/,/g, '').trim();
    // 팝업형 칸 — 더블클릭으로 팝업을 열어 첫 행을 고른다. 글자 입력은 코드가 안 채워져 값으로 인정되지 않는다(2026-11-01 DMF0004 COUNTRY_NAME)
    const POP_TAG = 'e2e-newrow-pop'; const popCols = new Set<string>();
    const fillByPopup = async (row: number, b: string): Promise<boolean> => {
      const before = await dialogCount(p); await probe.unfreezeIfNeeded(p, b).catch(() => null); const pt = await probe.cellCenter(p, row, b); if (!pt) return false;
      await p.mouse.dblclick(pt.x, pt.y); const dlg = await waitPopup(p, POP_TAG, before, 6_000); if (!dlg) return false;
      let cnt = await waitPopRows(p, POP_TAG, 5_000);
      if (cnt <= 0) { const sb = dlg.getByRole('button', { name: /^(조회|Search)/ }).first(); if (await sb.isVisible().catch(() => false)) { await sb.click().catch(() => undefined); cnt = await waitPopRows(p, POP_TAG, 15_000); } }
      if (cnt <= 0) { await p.keyboard.press('Escape').catch(() => undefined); await nscm.clearDialogs(); return false; }
      await pickRows(p, dlg, POP_TAG, [0], 'dbl').catch(() => undefined); await p.waitForTimeout(600);
      if ((await dialogCount(p)) > before) { const ok = dlg.getByRole('button', { name: /^(확인|OK|Confirm|선택|Select|Apply|적용)/i }).first(); if (await ok.isVisible().catch(() => false)) { await ok.click().catch(() => undefined); await p.waitForTimeout(600); } }
      if ((await dialogCount(p)) > before) { await p.keyboard.press('Escape').catch(() => undefined); await nscm.clearDialogs(); return false; }
      return !!norm0(await probe.displayText(p, row, b));
    };
    const metaRows = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8')).filter(z => (z.program_id || '').toUpperCase() === ID);
    const isModal = (sh: string, b: string) => popCols.has(`${sh}|${b}`) || metaRows.some(z => z.sheet_name === sh && z.column_name === b && /Modal/i.test(z.cell_control_object_type_code || ''));
    // 신규 행 만들기 → 필수 컬럼만 채운다(전 컬럼 복사는 화면당 28분 · 2026-10-31 DMF0005). 기존 행 값이 후보에 없으면(연쇄 콤보) 후보 첫 값
    const fillNew = async (skip: string, req: string[], sh = '', copyBlank = false): Promise<{ ok: boolean; why: string; fails: string[]; row: number }> => {
      if (!(await nscm.subButtonVisible('Insert'))) return { ok: false, why: 'Insert 버튼 없음', fails: [], row: -1 };
      const q = JSON.stringify(req); const full = await probe.findRowsByValue(p, `d => d.CRUD_TYPE !== 'I' && ${q}.every(c => d[c] != null && String(d[c]).trim() !== '')`, 1);
      await nscm.clickInsert({ timeout: 10_000 }); await p.waitForTimeout(1_000); await nscm.clearDialogs();
      let nr = await probe.findRow(p, 'new'); const ex = await probe.findRow(p, 'existing'); if (!nr) return { ok: false, why: 'Insert 뒤 신규 행 없음', fails: [], row: -1 }; if (!ex) return { ok: false, why: '복사할 기존 행 없음', fails: [], row: -1 };
      // 2026-11-16 SCP0104(E3 대조군 실패 21행): 셀 더블클릭 팝업이 '현재 행 채우기'가 아니라 '고른 라인을 새 행으로 추가'인 화면 —
      //   AS-IS InsertAssignLine(cs:2437~2476)·TO-BE handleLinePopupConfirm(CapaLineAssign.tsx:703~744) 둘 다 같다.
      //   키 칸이 팝업형이면 Insert 빈 행 대신 팝업이 만든 행을 대조군으로 쓰고, 빈 Insert 행과 팝업이 더 만든 행은 Delete(신규 행만 제거)로 지운다
      let adopted = false;
      if (nscm.navFact('cell_dblclick_popup')) {
        // 라인 팝업은 셀 형식과 무관하게 더블클릭으로 열린다(AS-IS spdAssign_CellDoubleClick cs:5711~5747 — 품목 칸만 품목 팝업) → 팝업형(품목) 칸이 아닌 빈 필수 칸을 고른다
        let mk = ''; for (const b of req) { if (b === skip || isModal(sh, b)) continue; if (!norm0(await probe.displayText(p, nr.row, b))) { mk = b; break; } }
        if (mk) {
          const iRows = () => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE === 'I') o.push({ r, v: String(d[${JSON.stringify(mk)}] ?? '').trim() }); } return o; })()`).catch(() => []) as Promise<{ r: number; v: string }[]>;
          const n0 = (await iRows()).length; await probe.unfreezeIfNeeded(p, mk).catch(() => null); const pt = await probe.cellCenter(p, nr.row, mk);
          if (pt) { await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(1_000); await nscm.pickFromInsertPopup(1); await nscm.clearDialogs(); }
          const after = await iRows();
          if (after.length > n0) {
            const keep = after.find(z => z.v); const drop = after.filter(z => z !== keep).map(z => z.r);
            if (keep && drop.length) {
              await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return; const d = ${JSON.stringify(drop)}; for (let r = 0; r < c.rows.length; r++) c.rows[r].isSelected = d.includes(r); c.invalidate(); })()`).catch(() => undefined);
              if (await nscm.subButtonVisible('Delete')) { await nscm.subButton('Delete').click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); }
            }
            nr = (await probe.findRow(p, 'new')) || nr; adopted = true;
            console.log(`[신규행] ${sh} 팝업 행 채택 — 키 칸 ${mk} · 'I' 행 ${n0}→${after.length}→${(await iRows()).length}`);
          }
        }
      }
      // 채택한 팝업 행은 선행 칸(Site 등)이 이미 채워져 있다 — 같은 값을 다시 넣으면 하위 키 칸이 지워진다(결정 목록 결함 후보 9 · 11-16 22:14 실측) → 선행 칸 입력 생략
      if (!adopted) await fillPrereq(p, ID, nr.row, { isNew: true, targets: req });  // T176 선행 칸 먼저(필수 칸 채움 순서 = AS-IS 사용자 순서)
      const srcRow = full.length ? (nr.row <= full[0] ? full[0] + 1 : full[0]) : ex.row; const fails: string[] = [];
      for (const b of req) {
        // 2026-11-16: 채워진 칸은 편집 가능 여부를 묻지 않는다 — 편집기를 열었다 닫기만 해도 하위 키 칸이 지워지는 화면이 있다(SCP0104 · 결정 목록 결함 후보 9)
        if (b === skip) continue; if (norm0(await probe.displayText(p, nr.row, b))) continue; await probe.unfreezeIfNeeded(p, b).catch(() => null); if (!(await probe.editable(p, nr.row, b))) continue;
        if (isModal(sh, b)) { if (await fillByPopup(nr.row, b)) continue; const v0 = norm0(await probe.displayText(p, srcRow, b)); if (v0) await typeCell(nscm, nr.row, b, v0).catch(() => undefined); if (await fillByPopup(nr.row, b)) continue; fails.push(b); continue; }
        // 2026-11-16 SCP0104 Line Type: 입력 '성공'이어도 칸이 비어 있을 수 있다(후보 밖 값 · 연쇄 후보) → 표시값으로 확인하고, 후보는 '-' 를 빼고 3개까지 시도
        const v = norm0(await probe.displayText(p, srcRow, b)); if (v && (await typeCell(nscm, nr.row, b, v)).ok && norm0(await probe.displayText(p, nr.row, b))) continue;
        // T547(2026-11-25 SCP0005 E4 1행 '[입력 경로 실패] SHIP_DOC_PREPARATION_DATE,One_SEGMENT_COST,Two_SEGMENT_COST,Three_SEGMENT_COST 입력 실패 — 같은 키 재현 아님'):
        //   키 중복 시험(복사)은 원본 행 칸이 비어 있으면 신규 행도 빈 칸이 같은 값이다(사내 SCP_MST_DISTRIBUTION_ROUTE 8076행 중 SHIP_DOC_PREPARATION_DATE 빈 값 7716행 · COST 3칸은 표 컬럼 없음 = 조회 파생 · 03:17 조회).
        //   종전엔 빈 원본 값을 후보 입력으로 채우려다 실패로 셌다 → 복사 시험에서 원본이 빈 칸은 입력 실패로 세지 않는다(필수 칸 대조군 경로는 그대로)
        if (copyBlank && !v) continue;
        const cands = (await probe.candidates(p, nr.row, b)) || []; let hit = false;
        for (const c0 of cands.filter(x => String(x).trim() && String(x).trim() !== '-').slice(0, 3)) { if ((await typeCell(nscm, nr.row, b, String(c0))).ok && norm0(await probe.displayText(p, nr.row, b))) { hit = true; break; } }
        if (hit) continue;
        fails.push(b);
      }
      return { ok: true, why: '', fails, row: nr.row };
    };
    const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'); const ents = fs.existsSync(ep) ? parseCsv(fs.readFileSync(ep, 'utf8')) : []; const saveM = new Set(ents.filter(z => /save/i.test(z.entry || '')).map(z => z.method));
    const dh = ACTS.find(z => z.kind === 'MESSAGE' && saveM.has(z.method) && /dup|중복|Dupl/i.test(`${z.method} ${z.raw || ''} ${z.guard || ''}`)); const asisDup = dh ? `${dh.method}:${dh.line}` : '';
    try {
      const shOf = (x: Record<string, string>) => (/필수 공란 ([^.]*)[.]/.exec(x.target) || [])[1] || ''; const colOf = (x: Record<string, string>) => (/[.]([^.]*)$/.exec(x.target) || [])[1] || '';
      const sheets = [...new Set(reqRows.map(shOf))]; if (!sheets.length) sheets.push(''); let dupDone = !dupRows.length;
      for (const sh of sheets) {
        const shRows = reqRows.filter(x => shOf(x) === sh); const m = /^(.*)_([0-9A-Z]+)$/.exec(sh); const base = m ? m[1] : sh;
        // 시트 이름 끝의 Division 으로 전환 → 조회 → 탭 전환. 못 가면 그 시트 행은 ERROR(측정 실패)
        if (m) { await nscm.setDivision(m[2]).catch(() => undefined); await reset(); await ensureRows(nscm, 1, ID).catch(() => undefined); }
        const want = shRows.map(colOf); const overlap = async () => { const v = (await probe.visibleBindings(p)) || []; return want.filter(c => v.includes(c)).length; };
        let tabName = ''; const tabs = sheets.length > 1 ? (await p.getByRole('tab').allInnerTexts().catch(() => [] as string[])).map(z => z.trim()).filter(Boolean) : [];
        let bestN = await overlap(); let bestT = '';
        // 2026-11-16 SCP0104 SOP_*(대조군 실패): 시트 이동 사실이 있는 시트는 그대로 이동한다 — Line Assign 탭과 SOP 탭은 컬럼 ID 가 같아 '보이는 필수 컬럼 수'로는 탭을 옮기지 않았다
        if (sheetNav(ID, sh) && await clickSheetTab(nscm, sh)) { bestT = sh; bestN = want.length; }
        for (const t of [base, ...tabs]) { if (!t || bestN === want.length) break; if (!(await clickSheetTab(nscm, t))) continue; await p.waitForTimeout(500); const c = await overlap(); if (c > bestN) { bestN = c; bestT = t; } }
        if (bestT) { tabName = bestT; await clickSheetTab(nscm, bestT); await p.waitForTimeout(500); }
        const goTab = async () => { if (tabName) { await clickSheetTab(nscm, tabName); await p.waitForTimeout(300); } };
        // 2026-11-16 SCP0104(ASSEMBLY 필수 공란 18행 'Insert 뒤 신규 행 없음'): 시트 이동 사실이 조회조건 값(Operation group)을 바꾸는 화면은 그 뒤 조회를 다시 해야 한다 — 조건이 바뀌면 화면이 확정 조회조건을 비워 Insert 가 무동작이다(CapaLineAssign.tsx:408 if (!applied) return)
        if (sheetNav(ID, sh || base)) { await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs(); await goTab(); }
        const vis = ((await probe.visibleBindings(p)) || []); const req = want.filter(c => vis.includes(c));
        if (!req.length) { for (const x of shRows) put(x.row_id, 'ERROR', `[측정 경로 없음] 시트 ${sh} 로 전환 뒤 필수 컬럼이 그리드에 없음 — Division·탭 전환 실패 가능(A5 참조)`, TAG); continue; }
        // 대조군: 필수 전부 채운 신규 행 — 첫 시트는 키 중복 판정을 겸한다
        const f0 = await fillNew('', req, sh); if (!f0.ok) { const noIns = /Insert 버튼 없음/.test(f0.why); const asisIns = ents.some(z => /insert/i.test(z.entry || '')); const naWhy = `Insert 버튼 없음 · AS-IS 진입점에도 Insert 없음 — 신규 행 검증 대상 아님`; for (const x of [...shRows, ...(dupDone ? [] : dupRows)]) put(x.row_id, noIns && !asisIns ? 'NA' : 'ERROR', noIns && !asisIns ? naWhy : `[측정 경로 없음] ${f0.why}${noIns ? ' · AS-IS 에는 Insert 있음(K4 참조)' : ''}`, TAG); dupDone = true; await reset(); continue; }
        // 문구가 다른 컬럼을 필수로 요구하면(메타 M·IM 밖의 화면 검증) 그 컬럼을 채워 대조군을 맞춘다 — 라벨은 메타에서 찾는다(화면 리터럴 금지)
        const lbl = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8')).filter(z => (z.program_id || '').toUpperCase() === ID && z.sheet_name === sh && vis.includes(z.column_name) && (z.column_label_name || '').trim()).sort((u, w) => w.column_label_name.length - u.column_label_name.length);
        const heads: { b: string; h: string }[] = []; for (const b of vis) { const ci = await probe.colInfo(p, b).catch(() => null) as { header?: string } | null; const h = String(ci?.header || '').replace(/[*]/g, '').trim(); if (h) heads.push({ b, h }); } heads.sort((u, w) => w.h.length - u.h.length);
        // 2026-11-16 SCP0104(E3 대조군 실패 21행): 화면 자체 검증이 라벨 대신 컬럼 ID 를 문구에 넣는다('[COMPANY_ID] 값은 필수 입력 항목입니다.' · CapaLineAssign.tsx:549~553) → '[바인딩]' 표기도 컬럼으로 인정
        const named = (msg: string) => { const h = lbl.find(z => msg.includes(z.column_label_name.replace(/[*]/g, '').trim())); if (h) return h.column_name; const g2 = heads.find(z => msg.includes(z.h)); if (g2) return g2.b; const g3 = vis.filter(b => msg.includes(`[${b}]`)).sort((u, w) => w.length - u.length)[0]; return g3 || ''; };
        const notes: string[] = []; const extra: string[] = []; const popTried = new Set<string>();
        let s0 = await nscm.save({ timeout: 8_000, quickBlock: true });
        for (let k = 0; k < 6 && !s0.calls.length; k++) {
          const c = named(s0.message || ''); if (!c) { notes.push(`문구에서 컬럼을 찾지 못함 '${(s0.message || '').slice(0, 50)}'`); break; }
          // 2026-11-16 SCP0104 ASSEMBLY Line Type: 팝업형이 아닌 필수 칸(콤보)이 비어 차단되면 후보 값으로 한 번 채운다 — 팝업 입력만 시도하면 콤보 칸을 못 채운다
          if (req.includes(c) && !isModal(sh, c) && !popTried.has(c)) { popTried.add(c); const nw1 = await probe.findRow(p, 'new'); let okc = false; if (nw1) { await probe.unfreezeIfNeeded(p, c).catch(() => null); const ex3 = await probe.findRow(p, 'existing'); const v3 = ex3 ? norm0(await probe.displayText(p, ex3.row, c)) : ''; okc = !!v3 && (await typeCell(nscm, nw1.row, c, v3)).ok && !!norm0(await probe.displayText(p, nw1.row, c)); if (!okc) { const cs = (await probe.candidates(p, nw1.row, c)) || []; for (const c0 of cs.filter(x => String(x).trim() && String(x).trim() !== '-').slice(0, 3)) { if ((await typeCell(nscm, nw1.row, c, String(c0))).ok && norm0(await probe.displayText(p, nw1.row, c))) { okc = true; break; } } } } if (!okc) { notes.push(`${c} 콤보 입력 실패`); break; } s0 = await nscm.save({ timeout: 8_000, quickBlock: true }); continue; }
          if (req.includes(c)) { const nw0 = await probe.findRow(p, 'new'); if (popTried.has(c) || !nw0 || !(await fillByPopup(nw0.row, c))) { notes.push(`${c} 를 채웠는데도 같은 문구(팝업 ${popTried.has(c) ? '재시도 뒤' : '입력 실패'})`); break; } popTried.add(c); popCols.add(`${sh}|${c}`); s0 = await nscm.save({ timeout: 8_000, quickBlock: true }); continue; }
          req.push(c); extra.push(c); const nw = await probe.findRow(p, 'new'); const ex2 = await probe.findRow(p, 'existing'); if (!nw || !ex2) { notes.push('신규 행 사라짐'); break; }
          await probe.unfreezeIfNeeded(p, c).catch(() => null); if (!(await probe.editable(p, nw.row, c))) { notes.push(`${c} 신규 행 편집 불가`); break; }
          let done = isModal(sh, c) ? await fillByPopup(nw.row, c) : false; if (done) popTried.add(c); const v = norm0(await probe.displayText(p, ex2.row, c)); done = done || (!!v && (await typeCell(nscm, nw.row, c, v)).ok);
          if (!done) { const cs = (await probe.candidates(p, nw.row, c)) || []; const c0 = cs.find(x => String(x).trim()); done = !!c0 && (await typeCell(nscm, nw.row, c, String(c0))).ok; }
          if (!done) { notes.push(`${c} 입력 실패(팝업 입력일 수 있음)`); break; }
          s0 = await nscm.save({ timeout: 8_000, quickBlock: true });
        }
        if (!dupDone) { const j = judgeDup({ calls: s0.calls.length, msg: s0.message || '', fillFails: f0.fails, asisDup }); for (const x of dupRows) put(x.row_id, j.result, `${sh} · ${j.why}`, TAG); dupDone = true; }
        const control: 'sent' | 'dup' | 'blocked' | 'none' = s0.calls.length ? 'sent' : /중복|duplicate|already|이미|존재/i.test(s0.message || '') ? 'dup' : 'blocked'; const cWhy = `대조군 ${control}${extra.length ? ` · 화면 추가 필수 ${extra.join(',')}` : ''}${notes.length ? ` · ${notes.join(' · ')}` : ''}`; console.log(`[신규행] ${sh} ${cWhy} · 입력 실패 ${f0.fails.join(',')} · '${(s0.message || '').slice(0, 60)}'`); const blockedCol = control === 'blocked' ? named(s0.message || '') : '';
        // 2026-11-16 진단: 대조군 차단 때 신규 행 원본 값(키 칸·이름 칸)을 남긴다 — 검사기 입력 실패인지 화면 값 동기 결함인지 가르기 위함
        if (control === 'blocked') console.log(`[신규행 원본] ${sh} ` + JSON.stringify(await p.evaluate(`(() => { const out = []; for (const el of document.querySelectorAll('.wj-flexgrid')) { if (!el.getClientRects().length) continue; let c = el['$WJ-CTRL']; if (!c || !c.collectionView) for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.collectionView) { c = v; break; } } const src = (c && c.collectionView && c.collectionView.sourceCollection) || []; for (const d of src) if (d && (d.CRUD_TYPE === 'I' || d.CRUD_TYPE === 'M')) { const o = {}; for (const k of Object.keys(d)) if (/^(CRUD_TYPE|DIVISION_ID|COMPANY_|SITE_|PLANT_|FACTORY_|LINE_|OPERATION_|ELTR_LN_TP_CD|ITEM_ID|NICK_NAME)/.test(k)) o[k] = d[k]; out.push(o); } } return out.slice(0, 4); })()`).catch(e => String(e).slice(0, 120))));
        await reset();
        await goTab();
        for (const x of shRows) {
          if (Date.now() - t0 > LIMIT) { put(x.row_id, 'ERROR', '[시간 제한 미측정] 시험 제한 안에 도달하지 못함', TAG); continue; }
          const col = colOf(x); const label = (/[(](.*)[)]/.exec(x.expected) || [])[1] || '';
          if (control === 'blocked' && col !== blockedCol) { put(x.row_id, 'ERROR', `[대조군 실패] 시트 ${sh} ${cWhy} · 문구 '${(s0.message || '').slice(0, 60)}' — ${col} 공란 효과 측정 불가`, TAG); continue; }
          if (!vis.includes(col)) { put(x.row_id, 'NA', `시트 ${sh} 그리드에 ${col} 없음(Division·개인화) — 표시 여부는 A5 행에서 판정`, TAG); continue; }
          const f = await fillNew(col, req, sh); if (!f.ok) { put(x.row_id, 'ERROR', `[측정 경로 없음] ${f.why}`, TAG); await reset(); continue; }
          let left = norm0(await probe.displayText(p, f.row, col));
          if (left) { await typeRaw(nscm, f.row, col, '').catch(() => ''); left = norm0(await probe.displayText(p, f.row, col)); }
          if (left) { put(x.row_id, 'NA', `${col} 기본값 '${left}' 이 지워지지 않아 공란 저장이 성립하지 않음(실측)`, TAG); await reset(); await goTab(); continue; }
          const s1 = await nscm.save({ timeout: 8_000, quickBlock: true }); const oc = (() => { const o = named(s1.message || ''); return o && o !== col ? o : ''; })();
          // 문구가 가리키는 컬럼이 채워 둔 칸인데 지금 비어 있으면 이 컬럼을 비울 때 연쇄로 지워진 것(하위 키 칸 비움)
          const cascaded = !!oc && req.includes(oc) && !f.fails.includes(oc) && !norm0(await probe.displayText(p, f.row, oc));
          const j = judgeRequired({ calls: s1.calls.length, msg: s1.message || '', label, col, fillFails: f.fails, control, otherCol: oc, cascaded }); put(x.row_id, j.result, `${j.why}${f.fails.length ? ` · 입력 실패 ${f.fails.join(',')}` : ''}`, TAG);
          await reset(); await goTab();
        }
      }
      // 2026-11-18 SCP0111 V-7039bfc6: 메타 필수 컬럼이 없는 화면 — 신규 행에 기존 행 값을 칸별로 그대로 넣어(동적 기간 칸·선택 칸 제외) 같은 키 행을 만들고 Save(이 시험의 쓰기 요청은 위 route 가 서버에 보내지 않음)
      if (!dupDone) {
        const visD = ((await probe.visibleBindings(p)) || []).filter(b => !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(b) && !/^[WMDY]?_?\d{6,8}$/.test(b));
        const fD = visD.length ? await fillNew('', visD, '', true) : { ok: false, why: '표시 칸 없음', fails: [] as string[], row: -1 };  // T547 복사 시험
        if (!fD.ok) for (const x of dupRows) put(x.row_id, 'ERROR', `[측정 경로 없음] ${fD.why}`, TAG);
        else {
          let sD = await nscm.save({ timeout: 8_000, quickBlock: true }); const notesD: string[] = []; const triedD = new Set<string>();
          // 필수 안내가 가리키는 칸(팝업 전용 칸은 편집기가 안 열려 값 복사에서 빠진다 — SCP0111 Model 'Model 값은 필수 입력 항목입니다.')을 팝업·입력으로 채우고 다시 저장(최대 4회)
          for (let k = 0; k < 4 && !sD.calls.filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn)).length; k++) {
            const lab = (/^\s*\[?([^\]]+?)\]?\s*(값은|은|는|이|가)?\s*필수/.exec((sD.message || '').trim()) || [])[1] || ''; if (!lab) break;
            const col = (await probe.bindingByHeader(p, lab)) || ''; if (!col || triedD.has(col)) { notesD.push(`필수 안내 칸 '${lab}' ${col ? '재시도 뒤에도 같은 안내' : '컬럼 못 찾음'}`); break; } triedD.add(col);
            const nwD = await probe.findRow(p, 'new'); const exD = await probe.findRow(p, 'existing'); if (!nwD) break;
            await probe.unfreezeIfNeeded(p, col).catch(() => null);
            let ok = await fillByPopup(nwD.row, col).catch(() => false);
            if (!ok && exD) { const v = norm0(await probe.displayText(p, exD.row, col)); ok = !!v && (await typeCell(nscm, nwD.row, col, v)).ok; }
            notesD.push(`${lab}(${col}) ${ok ? '채움' : '입력 실패'}`); if (!ok) { fD.fails.push(col); break; }
            sD = await nscm.save({ timeout: 8_000, quickBlock: true });
          }
          const jD = judgeDup({ calls: sD.calls.filter(c => /SAVE|INS|UPD|DEL/i.test(c.btn)).length, msg: sD.message || '', fillFails: fD.fails, asisDup });
          for (const x of dupRows) put(x.row_id, jD.result, `기존 행 값을 신규 행 ${visD.length}칸에 그대로 입력(메타 필수 컬럼 없음 · 동적 기간 칸 제외) → Save(서버 미전송)${notesD.length ? ` · ${notesD.join(' · ')}` : ''} · ${jD.why}`, TAG);
          await reset();
        }
      }
    } finally { await p.unroute(ANY_RE).catch(() => undefined); }
    await reset();
  });

  // 2026-11-01 엔진 갭 E05 — 입력 검증 저장: 규칙 밖 값이 저장 요청에 실리는지(쓰기 요청은 전부 가짜 응답 · DB 무변경)
  test('입력 검증 저장(E1 음수·소수·E2 날짜·E5 콤보)', async ({ nscm }) => {
    const all = pick(y => y.source === 'RULE_SCREEN' && /입력검증 (음수|소수|날짜|콤보키인|콤보붙여넣기) /.test(y.target)); if (!all.length) return;
    test.setTimeout(1_500_000); const t0 = Date.now(); const LIMIT = 1_300_000; const TAG = 'E2E @verify 입력 검증'; const err = (why: string) => { for (const x of all) put(x.row_id, 'ERROR', why, TAG); };
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { err('화면 권한 없음'); return; }
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    await nscm.search(); await probe.waitRows(p); await nscm.clearDialogs(); await ensureRows(nscm, 3, ID);
    if (!(await nscm.subButtonVisible('Save'))) { err('[측정 경로 누락] Save 버튼 없음(기본 탭)'); return; }
    if ((await probe.rowCount(p)) <= 0) { err('조회 결과 0행 — 입력 검증 측정 불가'); return; }
    const READ_RE = new RegExp('[/](SEARCH|GET|INIT|LIST|COMBO)[^/]*[/]call-proc', 'i'); const ANY_RE = new RegExp('[/]call-proc');
    await p.route(ANY_RE, async rt => { if (READ_RE.test(rt.request().url())) { await rt.fallback(); return; } await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[입력 검증] 서버 미전송' }) }); });
    const reset = async () => { await nscm.search({ timeout: 6_000 }); await nscm.clearDialogs(); await p.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(500); await probe.waitRows(p, 30_000).catch(() => undefined); await nscm.clearDialogs(); };
    const norm0 = (v: string | null) => String(v ?? '').replace(/,/g, '').trim();
    try {
      const metaDivs = [...new Set(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8')).filter(z => (z.program_id || '').toUpperCase() === ID).flatMap(z => [(/_([0-9]{2})$/.exec(z.sheet_name || '') || [])[1] || '', z.division_id || '']).filter(Boolean))];
      const left = new Map(all.map(x => [x.row_id, x])); const missing = new Map<string, string>();
      for (const dv of ['', ...metaDivs]) {
      if (!left.size) break;
      if (dv) { await nscm.setDivision(dv).catch(() => undefined); await reset(); await ensureRows(nscm, 1, ID).catch(() => undefined); }
      const vis = ((await probe.visibleBindings(p)) || []);
      for (const x of [...left.values()]) {
        if (Date.now() - t0 > LIMIT) { put(x.row_id, 'ERROR', '[시간 제한 미측정] 시험 제한 안에 도달하지 못함', TAG); left.delete(x.row_id); continue; }
        const m = /입력검증 (음수|소수|날짜|콤보키인|콤보붙여넣기) (.+)$/.exec(x.target); const kind = m ? m[1] : ''; const col = m ? m[2] : '';
        if (!vis.includes(col)) { missing.set(x.row_id, col); continue; }
        await probe.unfreezeIfNeeded(p, col).catch(() => null); const row = await editableValueRow(nscm, col); if (row < 0) { missing.set(x.row_id, `${col} 값 있는 편집 행 없음`); continue; }
        const cur = norm0(await probe.displayText(p, row, col));
        const val = kind === '음수' ? '-1' : kind === '소수' ? `${Math.max(1, Math.trunc(Number(cur) || 1))}.5` : kind === '날짜' ? '2026-13-45' : 'ZZZ_E2E_BAD';
        let typed = true;
        if (kind === '콤보붙여넣기') {
          const ok = await p.evaluate(v => navigator.clipboard.writeText(v).then(() => navigator.clipboard.readText()).then(t => t === v).catch(() => false), val).catch(() => false); const pt = await probe.cellCenter(p, row, col);
          if (!ok || !pt) typed = false; else { await p.mouse.click(pt.x, pt.y); await probe.pasteText(p, row, col, val).catch(() => false); await p.waitForTimeout(800); await nscm.clearDialogs(); }
        } else { const ed = await typeRaw(nscm, row, col, val); typed = /^(INPUT|TEXTAREA)/.test(ed); await nscm.clearDialogs(); }
        const shown = norm0(await probe.displayText(p, row, col));
        const before = nscm.calls.length; const s1 = await nscm.save({ timeout: 8_000, quickBlock: true }); const writes = s1.calls.filter(c => !READ_RE.test(c.url)); const body = writes.map(c => c.body || '').join(' '); const truncated = writes.some(c => (c.body || '').length >= 4000);
        const j = kind === '소수' ? judgeDecimal({ typed, val, shown, calls: writes.length, body, msg: s1.message || '', truncated }) : judgeBadInput({ typed, bad: val, shown, calls: writes.length, body, msg: s1.message || '', truncated });
        put(x.row_id, j.result, `${dv ? `Div ${dv} · ` : ''}${col} r${row} 원값 '${cur}' · ${j.why}`, TAG); void before; left.delete(x.row_id);
        await reset();
      }
      }
      for (const x of left.values()) put(x.row_id, 'NA', `Division ${['기본', ...metaDivs].join('·')} 순회 — ${missing.get(x.row_id) || '그리드에 없음'}(표시 여부는 A5·편집은 D1 행에서 판정)`, TAG);
    } finally { await p.unroute(ANY_RE).catch(() => undefined); }
    await reset();
  });

  // 2026-11-01 엔진 갭 EG043 — 기간 동적 컬럼: 조회 기간 전 구간 칸 생성 · 중복·역순 없음
  // 2026-11-01 엔진 갭 EG006 — 실전송 건수: 조회 요청 본문과 결과를 남겨 a1_live.py 가 같은 인자로 AS-IS SP 를 실행한다
  test('실전송 건수(A1)', async ({ nscm }) => {
    test.setTimeout(300_000); const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) return;
    const before = nscm.calls.length; await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); const er = await ensureRows(nscm, 1, ID).catch(() => null);
    const calls = nscm.calls.slice(before).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn) && !!c.body);
    // D3(개선안 20261129154319_VISION): 같은 조회를 읽기만 하는 시험(A8, A3, B8, 표시 묶음)이 쓸 값을 같은 식으로 이 화면에서 읽어 _grid_main.json 에 남긴다. 읽지 못한 값은 null 이고 그 시험은 종전대로 화면에서 잰다
    const period = nscm.calls.slice(before).filter(c => /GET|SEARCH/i.test(c.btn) && c.body).map(c => periodOf(c.body || '')).filter(Boolean).slice(-1)[0] || null;
    const read: GridRead = { period, sum: (await p.evaluate(SUM_SRC).catch(() => null)) as SumRead | null, team: (await p.evaluate(TEAM_SRC).catch(() => null)) as unknown[] | null, sentinel: (await p.evaluate(SENTINEL_SRC).catch(() => null)) as SentinelRead | null, label: (await p.evaluate(COUNT_LABEL_SRC).catch(() => null)) as string | null, visible: await probe.visibleBindings(p).catch(() => null) };
    const cols = (await probe.allBindings(p)) || []; const rows = await probe.rowCount(p);
    // 2026-11-20 T473(SSP0005 EG-57ab9048 'calendar TO-BE 0행' 오판): 조회 1회에 본 조회와 보조 조회(calendar)가 함께 나가면 마지막 호출(보조)을 기록하고
    //   행 수는 보이는 그리드(본 조회) 것을 적어 짝이 어긋났다 → 응답 행 수가 그리드 행 수와 같은 호출 중 마지막을 고른다(없으면 종전대로 마지막 호출)
    const last = [...calls].reverse().find(c => c.rows === rows) || calls[calls.length - 1];
    const sample = await p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c) return []; const out = []; for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (d) out.push(d); } return out; })()`).catch(() => []);
    // 2026-11-25 D3: 실행 ID(run), 계정(user), 시각(at), 이 조회 경로의 call-proc 전체(allCalls)를 같이 남긴다 → _trace A6 이 같은 실행의 이 기록으로 판정(화면 다시 열기·조회 생략)
    if (!CL_SELFTEST) fs.writeFileSync(path.join(DIR, 'a1_live.json'), JSON.stringify({ run: RUN_ID, user: nscm.curUser, at: new Date().toISOString(), calls: last ? [{ sheet: last.sheet, btn: last.btn, body: last.body }] : [], allCalls: nscm.calls.filter(c => !!c.body).map(c => ({ menu: c.menu, sheet: c.sheet, btn: c.btn, body: c.body, status: c.status })), cols, rows, sample }), 'utf8');
    else fs.writeFileSync(path.join(process.env.E2E_RESULTS || DIR, 'a1_live.json'), JSON.stringify({ calls: last ? [{ sheet: last.sheet, btn: last.btn, body: last.body }] : [], cols, rows, sample }), 'utf8');
    // 2026-11-06 플랜 2-1: 차등 검증(diff_verify.py)의 TO-BE 그리드 측 키 후보 원천 — 마지막 조회 본문 전체 + 바인딩·행수·표본
    try { if (!CL_SELFTEST && last) { fs.mkdirSync(path.join(DIR, 'calls'), { recursive: true }); fs.writeFileSync(path.join(DIR, 'calls', '_grid_main.json'), JSON.stringify({ sheet: last.sheet, btn: last.btn, body: last.body, cols, rows, sample: (sample as unknown[]).slice(0, 20), run: RUN_ID, user: nscm.curUser, at: new Date().toISOString(), via: er ? er.via : '', mctx: mctxOf(), read }), 'utf8'); } } catch { /* 보조 산출물 */ }
  });

  // D3: '실전송 건수(A1)' 뒤로 옮김(종전에는 앞에 있어 차례 실행에서 조회 기록을 읽을 수 없음)
  test('기간 동적 컬럼(A8)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && /기간 동적 컬럼/.test(y.target)); if (!rs.length) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 기간 동적 컬럼';
    const dp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dyn_columns.csv'); const fam = fs.existsSync(dp) ? parseCsv(fs.readFileSync(dp, 'utf8')) : []; const res = [...new Set(fam.map(z => z.binding_regex).filter(Boolean))];
    const g = gridMain(nscm); if (g) { const rx = res.map(re => new RegExp(re)); const j = judgeDynPeriod({ bindings: g.cols.filter(b => rx.some(q => q.test(b))), period: g.read.period }); if (reusable([j])) { for (const x of rs) putRead(g, x.row_id, j.result, `${j.why} · 행 ${g.rows}`, TAG); return; } }
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    const before = nscm.calls.length; await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 1, ID).catch(() => undefined);
    const bs = new Set<string>(); for (const re of res) for (const b of await probe.dynColumns(p, re)) bs.add(b);
    const calls = nscm.calls.slice(before).filter(c => /GET|SEARCH/i.test(c.btn) && c.body); const per = calls.map(c => periodOf(c.body || '')).filter(Boolean).slice(-1)[0] || null;
    const all = (await probe.allBindings(p)) || []; const ordered = all.filter(b => bs.has(b));
    const j = judgeDynPeriod({ bindings: ordered, period: per }); for (const x of rs) put(x.row_id, j.result, `${j.why} · 행 ${await probe.rowCount(p)}`, TAG);
  });

  // 2026-11-01 엔진 갭 EG018 — 합계 값: 그리드 푸터 또는 '합계' 표시 행의 숫자 칸 = 구성 행 합
  test('합계 값(A3)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && /합계 값$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 합계 값';
    // D3: 푸터가 있으면 필터 뒤 합계를 화면에서 다시 재야 하므로 기록을 쓰지 않는다
    const g = gridMain(nscm); if (g && g.read.sum && g.read.sum.kind !== '푸터') { const j = judgeSum(g.read.sum); if (reusable([j])) { for (const x of rs) putRead(g, x.row_id, j.result, `${j.why}${g.read.sum.sumRows > 1 ? ` · 합계 행 ${g.read.sum.sumRows}개(그룹 소계는 미대조)` : ''}`, TAG); return; } }
    const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 1, ID).catch(() => undefined);
    const m = await p.evaluate(SUM_SRC).catch(() => null) as SumRead | null;
    if (!m) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 그리드를 읽지 못함', TAG); return; }
    // 필터 뒤 합계 — 숨긴 행을 빼고 다시 계산되는가(문서 GAP-339). 행의 절반만 남겨 푸터를 다시 읽고 필터를 푼다(화면 값 무변경)
    let fj: ReturnType<typeof judgeSum> | null = null;
    if (m.kind === '푸터') {
      const f = await p.evaluate(`(async () => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; const cv = c && c.collectionView; if (!cv) return null; const num = v => { if (typeof v === 'number') return v; const t = String(v == null ? '' : v).replace(/,/g, '').trim(); return t !== '' && !isNaN(Number(t)) ? Number(t) : null; };
        const old = cv.filter; let i = 0; const keep = new Set(); for (const d of cv.sourceCollection) { if (i++ % 2 === 0) keep.add(d); } cv.filter = d => keep.has(d) && (!old || old(d)); await new Promise(r => setTimeout(r, 800));
        const sums = {}; const shown = {}; c.columns.forEach((k, ci) => { if (!k.binding || !k.aggregate) return; let t = 0; let any = false; for (const d of cv.items) { const v = num(d[k.binding]); if (v != null) { t += v; any = true; } } if (any) { sums[k.binding] = t; shown[k.binding] = num(c.columnFooters.getCellData(0, ci, false)); } });
        const rows = cv.items.length; cv.filter = old; await new Promise(r => setTimeout(r, 300)); return { kind: '필터 뒤 푸터', shown, sums, rows }; })()`).catch(() => null) as { kind: string; shown: Record<string, number | null>; sums: Record<string, number>; rows: number } | null;
      if (f) fj = judgeSum(f);
    }
    const j = judgeSum(m); const worst = fj && fj.result === 'FAIL' ? fj : j; for (const x of rs) put(x.row_id, worst.result, `${j.why}${fj ? ` · ${fj.why}` : ''}${m.sumRows > 1 ? ` · 합계 행 ${m.sumRows}개(그룹 소계는 미대조)` : ''}`, TAG);
  });

  // 2026-11-01 엔진 갭 EG029 — Division 별 컬럼 표시 = AS-IS grid_effective
  test('Division 컬럼(A5)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && /Division 컬럼 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(1_200_000); const TAG = 'E2E @verify Division 컬럼'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    const ge = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_effective.csv'), 'utf8'));
    for (const x of rs) {
      const m = /Division 컬럼 ([^/]+)[/](.*)$/.exec(x.target); const dv = m ? m[1] : ''; const sh = m ? m[2] : '';
      { const od = p.locator('[role="dialog"]:visible').last(); if (await od.isVisible({ timeout: 200 }).catch(() => false)) { await od.getByRole('button', { name: /^(Close|닫기)$/i }).first().click({ timeout: 2_000 }).catch(() => undefined); await p.waitForTimeout(400); } }  // 앞 반복이 연 팝업 시트 닫기(2026-11-16)
      if (!(await nscm.setDivision(dv).catch(() => false))) { put(x.row_id, 'NA', `Div ${dv} 이 계정 Division 후보에 없음 — 계정 순회는 E03`, TAG); continue; }
      await nscm.search({ timeout: 30_000 }); await nscm.clearDialogs(); await p.waitForTimeout(800);
      // 2026-11-16 SCP0104(Division 컬럼 21행 '조회 행 0'): 시트 이동 사실이 있는 화면은 ① 팝업 안 그리드면 팝업을 연다 ② 탭 시트면 이동이 조회조건(Operation group·Div)을 바꾸므로 Division 을 다시 맞추고 조회한다.
      //   이런 화면은 컬럼이 조회 행과 무관하게 그려지므로(0행이어도 컬럼 있음 · SOP 데이터는 81_HG·81_ST 뿐) 행 수 전제를 두지 않는다
      const navS = sh ? sheetNav(ID, sh) as { popup?: string; base?: string } | null : null;
      { const od = p.locator('[role="dialog"]:visible').last(); if (await od.isVisible({ timeout: 200 }).catch(() => false)) { await od.getByRole('button', { name: /^(Close|닫기)$/i }).first().click({ timeout: 2_000 }).catch(() => undefined); await p.waitForTimeout(400); } }
      if (navS && navS.popup && navS.base) { const op = await openSheetPopup(nscm, sh); if (!op.ok) { put(x.row_id, 'ERROR', `${sh} · [측정 경로 없음] 팝업 시트 열기 실패 — ${op.how}`, TAG); continue; } }
      else if (sh && navS && (navS as { drill?: unknown }).drill) { await nscm.setDivision(dv).catch(() => false); await clickSheetTab(nscm, sh).catch(() => false); await p.waitForTimeout(500); }  // T662: 드릴 시트 = Division 먼저 고르고 드릴(드릴 안에서 조회) — 드릴 뒤 조회하면 상세 그리드가 빈다
      else if (sh) { await clickSheetTab(nscm, sh).catch(() => false); await p.waitForTimeout(500); if (navS) { await nscm.setDivision(dv).catch(() => false); await nscm.search({ timeout: 30_000 }).catch(() => undefined); await nscm.clearDialogs(); await p.waitForTimeout(800); } }
      // 2026-11-20 T475(SSP0005 A5 3행 '조회 행 0'): Div 를 고른 뒤 0행이면 Division 외 단일 선택 조건(Company 등) 후보를 순회한다(Div 는 그대로)
      if (!navS && (await probe.rowCount(p)) <= 0) { const sw = await sweepCondCombos(nscm, 1).catch(() => null); if (sw) console.log(`[A5] Div ${dv} · ${sw.via.slice(0, 160)}`); }
      if (!navS) { const pre = await measurable(nscm, { rows: true, idle: false }); if (!pre.ok) { put(x.row_id, 'ERROR', `${sh} · ${pre.why} — Div ${dv} 조회 결과 없이 컬럼 구성 판정 불가`, TAG); continue; } }
      // 2026-11-10 T196·T203(SSP0060 A5 13건 · 시트당 누락 6~34개): 종전엔 탭을 눌러도 probe 기본 그리드(보이는 첫 그리드 = 메인)로 모든 시트를 대조했다.
      //   이제 그 시트의 그리드를 확정(DataGrid props 시트 이름 → TO-BE 메타 시트 정의 대조 · lib/sheetid)해서만 측정하고, 확정 못 하면 측정 실패(ERROR) — 컬럼 겹침 추정은 쓰지 않는다(사용자 지적)
      // (확정 방식 실측 2026-11-10 17:2x: SSP0060 상세 탭 MES Stock 9/9 · Stock Location Detail 20/20 · oWMS Detail 25/25 · Shipment Result 16/16 · SSP0003 메인·Detail 각각 확정)
      let pickHow = ''; const psg = await pickSheetGrid(p, ID, sh).catch(() => ({ ok: false, how: '시트 판정 오류' })); if (psg.ok) pickHow = `시트 확정: ${psg.how}`; else { put(x.row_id, 'ERROR', `${sh} · [측정 경로 없음] ${psg.how} — 이 시트 컬럼 구성 미측정(T203)`, TAG); await probe.pickGrid(p, null).catch(() => undefined); continue; }
      const vis = ((await probe.visibleBindings(p)) || []); const expect: Record<string, string> = {}; const labels: Record<string, string> = {}; for (const z of ge) if ((z.sheet || '') === sh && z.column) { expect[z.column] = z[dv] ?? ''; labels[z.column] = z.label || ''; } const hd = (await probe.headersOf(p)) || {}; const shownLabels = vis.map(b => hd[b]).filter(Boolean);
      // 2026-11-06 T69(SCP0122 A5 허위 FAIL 3건): AS-IS 폭 0(grid_columns_asis width=0) 컬럼은 visible=Y 여도 화면에 보이지 않는 숨김 — 기대 '숨김'
      const w0: string[] = []; { const gp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_columns_asis.csv'); if (fs.existsSync(gp)) for (const g of parseCsv(fs.readFileSync(gp, 'utf8'))) if ((g.sheet || '') === sh && g.column && String(g.width ?? '').trim() === '0' && ['기본', '필수'].includes(String(expect[g.column] ?? '').trim())) { expect[g.column] = '숨김'; w0.push(g.column); } }
      // 이 시트의 컬럼이 그리드에 하나도 없으면 탭 전환 실패 — FAIL 로 쓰지 않는다
      // 2026-11-06(SCP0016 8~10번 DEPT_NAME_KO 허위 FAIL · 사용자: sheet_columns 기준이면 오류 아님): TO-BE SCM_MST_SHEET_COLUMNS 에서 DEFAULT=Y·USER_SELECTABLE=Y 인 컬럼은 사용자가 개인화(TITLESET)로 뺄 수 있다 → '선택'(없어도 결함 아님) · VISIBLE=N 은 '숨김'
      { try { const sc = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8').replace(/^\uFEFF/, '')).filter(z => (z.program_id || '').toUpperCase() === ID && (z.valid_yn || 'Y') !== 'N'); const byCol = new Map(sc.filter(z => !sh || String(z.sheet_name || '').toUpperCase() === sh.toUpperCase() || !sc.some(q => String(q.sheet_name || '').toUpperCase() === sh.toUpperCase())).map(z => [String(z.column_name || '').toUpperCase(), z]));  /* 2026-11-16 SCP0104 A5 허위 FAIL 9건: 시트 구분 없이 컬럼 이름으로만 메타를 찾아 다른 시트(SOP_MODEL_* COMPANY_ID VISIBLE N)의 값이 덮었다 → 이 시트 메타만 */ for (const c of Object.keys(expect)) { const z = byCol.get(c.toUpperCase()); if (!z) continue; const t = expect[c].trim(); if ((z.visible_flag || 'Y') === 'N') expect[c] = '숨김'; else if ((t === '기본' || t === '필수') && (z.default_flag || 'Y') === 'Y' && (z.user_selectable_flag || 'Y') === 'Y') expect[c] = '선택'; } } catch { /* 메타 없음 — AS-IS 기대 그대로 */ } }
      const hit = Object.keys(expect).filter(c => vis.some(v => v.toUpperCase() === c.toUpperCase())).length; const wantVis = Object.values(expect).filter(v => ['기본', '필수'].includes(v.trim())).length;
      if (hit && wantVis && hit * 10 < wantVis * 3) { put(x.row_id, 'ERROR', `${sh} · ${pickHow} · [측정 경로 없음] 이 시트 기대 표시 컬럼 ${wantVis}개 중 현재 그리드에 ${hit}개뿐 — 시트 그리드 식별 실패(탭 전환·그리드 선택) · 컬럼 구성 미측정(T196)`, TAG); await probe.pickGrid(p, null).catch(() => undefined); await probe.pickGridBySheet(p, null).catch(() => undefined); continue; }
      const j = hit ? judgeDivCols({ div: dv, expect, visible: vis, gridOk: vis.length > 0, labels, shownLabels }) : { result: 'ERROR' as const, why: `[측정 경로 없음] 시트 ${sh} 컬럼이 현재 그리드에 없음(탭 전환 실패 가능)` };
      put(x.row_id, j.result, `${sh} · ${pickHow} · ${j.why}${w0.length ? ` · AS-IS 폭 0(숨김) ${w0.length}개 숨김 기대: ${w0.slice(0, 6).join(',')}` : ''}`, TAG);
      await probe.pickGrid(p, null).catch(() => undefined); await probe.pickGridBySheet(p, null).catch(() => undefined); // T196·T203 — 다음 시트·다른 검사에 그리드 지정이 남지 않게
    }
  });

  // 2026-11-01 엔진 갭 EG270·EG321·EG324 — 조회조건 칸 겹침·넘침(폭 1920·1366)
  test('조회조건 겹침(H4)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && /조회조건 겹침 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 조회조건 겹침'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.expandSearchArea(true).catch(() => undefined);
    for (const x of rs) {
      const w = Number((/겹침 ([0-9]+)$/.exec(x.target) || [])[1] || 1920); await p.setViewportSize({ width: w, height: w > 1500 ? 1080 : 768 }); await p.waitForTimeout(800);
      const m = await p.evaluate(() => { const out: { label: string; x: number; y: number; w: number; h: number; reach?: boolean }[] = []; for (const it of Array.from(document.querySelectorAll('[class*="_formItem_"], [class*="formItem"]')) as HTMLElement[]) { if (it.offsetParent === null || it.closest('[role="dialog"], .MuiDialog-root, .wj-flexgrid') || it.parentElement?.closest('[class*="_formItem_"], [class*="formItem"]')) continue; const b = it.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; out.push({ label: ((it.firstElementChild as HTMLElement | null)?.innerText || '').trim().slice(0, 30), x: b.x, y: b.y, w: b.width, h: b.height, reach: (() => { /* 2026-11-06 가로 스크롤 조상(overflow-x auto|scroll)으로 도달 가능한지 — 공용 ViewContainer minWidth 1460 설계 */ for (let a = it.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll)/.test(cs.overflowX) && a.scrollWidth > a.clientWidth + 1) { const ar = a.getBoundingClientRect(); return b.right <= ar.left - a.scrollLeft + a.scrollWidth + 1; } if (/hidden|clip/.test(cs.overflowX)) return false; } return false; })() }); } return { rects: out, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1 }; }) as { rects: Rect[]; overflowX: boolean };
      const j = judgeLayout({ width: w, rects: m.rects, overflowX: m.overflowX }); put(x.row_id, j.result, j.why, TAG);
    }
    await p.setViewportSize({ width: 1920, height: 1080 });
  });

  // 2026-11-01 엔진 갭 EG420·EG421 — Excel 양식 다운로드 · 머리글 틀린 파일 업로드(저장 요청은 가짜 응답 · DB 무변경)
  test('Excel 2단계 차단(M1)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && /Excel 2단계 차단$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify Excel 2단계'; const p = nscm.page; const t0 = new Date(Date.now() - 60_000); const pad2 = (v: number) => String(v).padStart(2, '0'); const since = `${t0.getFullYear()}-${pad2(t0.getMonth() + 1)}-${pad2(t0.getDate())} ${pad2(t0.getHours())}:${pad2(t0.getMinutes())}:${pad2(t0.getSeconds())}`;
    const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    const up = p.getByRole('button', { name: /^(Excel\s*Upload|엑셀\s*업로드|Upload)/i }).first(); if (!(await up.isVisible({ timeout: 3_000 }).catch(() => false))) { put(x.row_id, 'NA', 'Excel Upload 버튼 없음', TAG); return; }
    const outDir = process.env.E2E_RESULTS || DIR; fs.mkdirSync(outDir, { recursive: true }); const formFp = path.join(outDir, `form2_${ID}.xlsx`); const blankFp = path.join(outDir, `blank2_${ID}.xlsx`); const py = (a: string[]) => execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_probe.py'), ...a], { encoding: 'utf8', timeout: 120_000 });
    const fb = p.getByRole('button', { name: /^(Excel\s*Form|엑셀\s*양식|양식)/i }).first(); if (!(await fb.isVisible({ timeout: 3_000 }).catch(() => false))) { put(x.row_id, 'ERROR', '[측정 경로 없음] 양식 버튼 없어 오류 파일을 못 만듦', TAG); return; } const dl = p.waitForEvent('download', { timeout: 60_000 }).catch(() => null); await fb.click({ timeout: 8_000 }).catch(() => undefined); const d = await dl; if (!d) { put(x.row_id, 'ERROR', '[측정 경로 없음] 양식 다운로드 없음', TAG); return; } await d.saveAs(formFp).catch(() => undefined); await nscm.clearDialogs();
    let others = 0; try { const b0 = JSON.parse(py(['blankreq', formFp, blankFp])) as { req: string[]; others: string[] }; others = b0.req.length + b0.others.length; } catch { others = 0; } if (!others) { put(x.row_id, 'ERROR', '[측정 경로 없음] 양식 머리글을 못 읽어 오류 파일 못 만듦', TAG); return; } // 필수 칸은 비우고 나머지 칸은 없는 값 'E2E' — 필수 표시 없는 양식도 오류 행이 된다
    const SAVE_RE = new RegExp('[/](SAVE|INS|UPD|DEL|CONFIRM|REPLACE|EXECUTE|ACTION|TRANSFER|FIX|UNFIX|REJECT|REQUEST|COMPLETE|CANCEL|MODEL_CHANGE|MANUAL|APPROVE|COPY|CREATE|ERP_ERROR_CONFIRM|UPLOAD_SAVE|SET_|CUTOFF|SEND|STATUS_UPDATE|BPS|INTERFACE|VERSION_CREATE|VER_CREATE|GENERATE|BATCH|RUN|CALC|NEW(?=[/])|IF(?=[/]))[^/]*[/]call-proc|excel-(save|confirm|commit)', 'i'); /* 2026-11-04 T47 데이터 변경 버튼 코드 전부(SCM_ADM_MNU_BTN_MPG_M · REPLACE 등) */ let saves = 0; await p.route(SAVE_RE, async rt => { saves++; await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[Excel 시험] 서버 미전송' }) }); });
    let validated = false; const onResp = (rs: import('@playwright/test').Response) => { if (/excel-upload|UPLOAD[^/]*[/]call-proc/i.test(rs.url())) validated = true; }; p.on('response', onResp); let fi = false, okBtn = false, msg = '', resultText = '';
    try { await nscm.openScreen(ID).catch(() => undefined); await p.waitForTimeout(800); const u2 = p.getByRole('button', { name: /^(Excel\s*Upload|엑셀\s*업로드|Upload)/i }).first(); const ch = p.waitForEvent('filechooser', { timeout: 6_000 }).catch(() => null); await u2.click({ timeout: 8_000 }).catch(() => undefined); const fc = await ch; if (fc) { await fc.setFiles(blankFp); fi = true; } else { const inp = p.locator('input[type="file"]').last(); if (await inp.count().catch(() => 0)) { await inp.setInputFiles(blankFp).catch(() => undefined); fi = true; } } await p.waitForTimeout(2_000); const dlg = p.locator('[role="dialog"]:visible, .MuiDialog-root:visible').last(); const stepUp = dlg.getByRole('button', { name: /^(Upload|업로드)$/i }).first(); if (await stepUp.isVisible().catch(() => false)) { await stepUp.click({ timeout: 3_000 }).catch(() => undefined); for (let k = 0; k < 60 && !validated; k++) await p.waitForTimeout(1_000); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(1_000); } msg = (await nscm.alertText().catch(() => '')).replace(/\s+/g, ' ').trim(); await nscm.closeAlert().catch(() => undefined); resultText = ((await dlg.innerText({ timeout: 1_000 }).catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 300); const ok = dlg.getByRole('button', { name: /^(OK|확인|Confirm|Save|저장)$/i }).first(); okBtn = await ok.isVisible().catch(() => false); if (okBtn) { const dis = await ok.isDisabled().catch(() => false); if (dis) msg = `저장할 수 없음(OK 비활성) ${msg}`; else { await ok.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(2_500); const all = await p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiDialog-root:visible').allInnerTexts().catch(() => [] as string[]); const stop = all.map(t => t.replace(/\s+/g, ' ').trim()).filter(t => t && !t.startsWith('Excel Upload')); msg = stop.join(' | ') || (await nscm.alertText().catch(() => '')).replace(/\s+/g, ' ').trim() || msg; } } await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined); } finally { p.off('response', onResp); await p.unroute(SAVE_RE).catch(() => undefined); try { console.log(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'excel_stage_clean.py'), ID, since], { encoding: 'utf8', timeout: 120_000 }).trim()); } catch (e) { console.warn(`[Excel 스테이징 정리 실패] ${String(e).slice(0, 160)}`); } }
    const j = judgeUploadBlock({ fileInput: fi, validated, resultText, okBtn, saves, msg }); put(x.row_id, j.result, j.why, TAG);
  });

  test('Excel 양식·업로드(M1)', async ({ nscm }) => {
    const fr = pick(y => y.source === 'RULE_SCREEN' && /Excel 양식$/.test(y.target)); const ur = pick(y => y.source === 'RULE_SCREEN' && /Excel 잘못된 업로드$/.test(y.target)); const br = pick(y => y.source === 'RULE_SCREEN' && /Excel 필수 칸 빈 업로드$/.test(y.target)); const bk = pick(y => y.source === 'RULE_SCREEN' && /Excel 양식 버킷$/.test(y.target)); const tw = pick(y => y.source === 'RULE_SCREEN' && /Excel 양식 2단 머리글$/.test(y.target));
    // 2026-11-25 T631: 행만 다시 잴 때 업로드 검증 행(M1 CONFIRMED·DEFECT)·Excel Form 행만 남으면 첫 줄 조건이 시험을 끝냈다(SCP0005 V-219edc76 row_run 489ms)
    // 2026-11-25 T632(SCP0005 V-a32c8abf CR-095 'Excel Form 버튼' · _trace.spec 고정 '[측정 코드 없음]'): Excel Form 동작 행을 여기서 잰다(scenario.judgeFormAction · 팝업 = PASS · 팝업 없이 다운로드·자동 조회 = 판정필요 · 동작 없음 = FAIL)
    const m1any = pick(y => ['CONFIRMED', 'DEFECT'].includes(y.source) && y.rule_id === 'M1'); const fmR = m1any.filter(y => /excel\s*form|엑셀\s*양식/i.test(y.target));
    if (!fr.length && !ur.length && !br.length && !bk.length && !tw.length && !m1any.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify Excel'; const p = nscm.page; const t0 = new Date(Date.now() - 60_000); const pad2 = (v: number) => String(v).padStart(2, '0'); const since = `${t0.getFullYear()}-${pad2(t0.getMonth() + 1)}-${pad2(t0.getDate())} ${pad2(t0.getHours())}:${pad2(t0.getMinutes())}:${pad2(t0.getSeconds())}`; const stageClean = () => { try { console.log(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'excel_stage_clean.py'), ID, since], { encoding: 'utf8', timeout: 120_000 }).trim()); } catch (e) { console.warn(`[Excel 스테이징 정리 실패] ${String(e).slice(0, 160)}`); } }; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of [...fr, ...ur]) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    const py = (a: string[]) => execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_probe.py'), ...a], { encoding: 'utf8', timeout: 120_000, maxBuffer: 16 * 1024 * 1024 });
    const outDir = process.env.E2E_RESULTS || DIR; fs.mkdirSync(outDir, { recursive: true });
    const hit = ACTS.find(z => /excel\s*form|ExcelForm|btnForm|ExcelTemplate/i.test(`${z.method} ${z.target} ${z.raw || ''}`)); const asisHas = hit ? `${hit.method}:${hit.line}` : '';
    const btn = p.getByRole('button', { name: /^(Excel\s*Form|엑셀\s*양식|양식)/i }).first(); const hasForm = await btn.isVisible({ timeout: 3_000 }).catch(() => false);
    let download = false, dialog = '', bytes = 0, parseErr = ''; let sheets: Sheet[] = []; let fmDlg = false, fmReads = 0;
    if (hasForm) {
      const fmN = nscm.calls.length;  // T632 Excel Form 클릭 뒤 조회 요청 수(CR-095 자동 조회)
      const dl = p.waitForEvent('download', { timeout: 60_000 }).catch(() => null); await btn.click({ timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(1_500); dialog = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').trim();
      fmDlg = (await p.locator('[role="dialog"]:visible').count().catch(() => 0)) > 0;  // T632 팝업 열림(CR-095 기본 동작)
      const d = await dl; fmReads = nscm.calls.slice(fmN).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '')).length; if (d) { download = true; const fp = path.join(outDir, `form_${ID}.xlsx`); await d.saveAs(fp).catch(() => undefined); bytes = fs.existsSync(fp) ? fs.statSync(fp).size : 0; try { sheets = JSON.parse(py(['read', fp])) as Sheet[]; } catch (e) { parseErr = String(e).slice(0, 120); } }
      await nscm.clearDialogs();
    }
    { const j = judgeForm({ button: hasForm, asisHas, download, dialog, bytes, sheets, parseErr }); for (const x of fr) put(x.row_id, j.result, j.why, TAG); }
    if (fmR.length) {  // 2026-11-25 T632 CR-095 Excel Form 동작 — 팝업 없이 다운로드는 FAIL 이 아니라 판정필요(사용자 판정), 파일이 안 열리면 judgeForm 결과를 덧붙임
      const fa = judgeFormAction({ button: hasForm, dialog: fmDlg, download, reads: fmReads }); const jf = judgeForm({ button: hasForm, asisHas, download, dialog, bytes, sheets, parseErr });
      const res: Res['result'] = fa.kind === 'ok' ? 'PASS' : fa.kind === 'review' ? (download && jf.result === 'FAIL' ? 'FAIL' : '판정필요') : fa.kind === 'bad' ? 'FAIL' : (asisHas ? 'FAIL' : 'NA');
      const why = `${fa.why} · Excel Form 동작(CR-095 · 증거 첫머리 = 판정 문구, judge 판정필요 정리 예외 FORM_REVIEW_TAG) · 팝업 ${fmDlg ? '열림' : '없음'} · 다운로드 ${download ? `${bytes}바이트` : '없음'} · 조회 요청 ${fmReads}건 · 파일 확인 ${jf.result} ${jf.why.slice(0, 120)}${fa.kind === 'none' ? ` · AS-IS ${asisHas || '진입점 없음'}` : ''}`;
      for (const x of fmR) put(x.row_id, res, why, `${TAG} M1`);
    }
    { const fp0 = path.join(outDir, `form_${ID}.xlsx`); let fh: { merged: number; buckets: string[]; row2: string[] } = { merged: 0, buckets: [], row2: [] }; if (download && fs.existsSync(fp0)) { try { fh = JSON.parse(py(['formhead', fp0])); } catch { /* 파일 읽기 실패는 judgeForm 이 잰다 */ } } await nscm.expandSearchArea().catch(() => undefined); const rgs = await p.evaluate(() => { const out: { label: string; from: string; to: string }[] = []; for (const it of Array.from(document.querySelectorAll('[class*="_formItem_"]')) as HTMLElement[]) { if (it.parentElement?.closest('[class*="_formItem_"]')) continue; const v = Array.from(it.querySelectorAll('input')).map(e => (e as HTMLInputElement).value.trim()).filter(x => /^\d{4}[-.]?\d{2}([-.]?\d{2})?$/.test(x)).map(x => x.replace(/\D/g, '')); if (v.length === 2) out.push({ label: ((it.querySelector('label') || it).textContent || '').replace(/[*\s]+/g, ' ').trim().slice(0, 30), from: v[0], to: v[1] }); } return out; }).catch(() => [] as { label: string; from: string; to: string }[]); const jb = judgeFormBucket({ download, buckets: fh.buckets, ranges: rgs }); /* 2026-11-10 T206 — 시작·끝 2칸을 가진 조회조건 칸 단위(Plan Date 단일 칸과 Period 시작을 짝짓던 허위 FAIL) */ for (const x of bk) put(x.row_id, jb.result, jb.why, TAG); const ep = path.join(ROOT, 'Doc', 'verify', 'excel_form_expect.csv'); const expect = fs.existsSync(ep) && parseCsv(fs.readFileSync(ep, 'utf8')).some(z => z.menu_id === ID && z.two_row_header === 'Y'); const jt = judgeFormTwoRow({ expect, download, merged: fh.merged, row2: fh.row2 }); for (const x of tw) put(x.row_id, jt.result, jt.why, TAG); }
    const up = p.getByRole('button', { name: /^(Excel\s*Upload|엑셀\s*업로드|Upload)/i }).first(); const hasUp = await up.isVisible({ timeout: 3_000 }).catch(() => false); let fileInput = false, calls = 0, msg = '';
    if (hasUp && ur.length) {
      const ANY_RE = new RegExp('[/]call-proc'); const READ_RE = new RegExp('[/](SEARCH|GET|INIT|LIST|COMBO)[^/]*[/]call-proc', 'i');
      await p.route(ANY_RE, async rt => { if (READ_RE.test(rt.request().url())) { await rt.fallback(); return; } await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[Excel 시험] 서버 미전송' }) }); });
      try {
        const bad = path.join(outDir, `bad_${ID}.xlsx`); py(['badheader', bad]); const before = nscm.calls.length;
        const chooser = p.waitForEvent('filechooser', { timeout: 6_000 }).catch(() => null); await up.click({ timeout: 8_000 }).catch(() => undefined); const fc0 = await chooser;
        if (fc0) { await fc0.setFiles(bad); fileInput = true; }
        else { const inp = p.locator('input[type="file"]').last(); if (await inp.count().catch(() => 0)) { await inp.setInputFiles(bad).catch(() => undefined); fileInput = true; } }
        await p.waitForTimeout(2_500); const dlg = p.locator('[role="dialog"]:visible, .MuiDialog-root:visible').last(); msg = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').trim();
        const ok = dlg.getByRole('button', { name: /^(Upload|업로드|확인|OK|Confirm|Save|저장)/i }).first(); if (await ok.isVisible().catch(() => false) && !/header|머리글|칸 제목|컬럼/i.test(msg)) { await ok.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(2_500); msg = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').trim() || msg; }
        calls = nscm.calls.slice(before).filter(c => !READ_RE.test(c.url)).length; await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined);
      } finally { await p.unroute(ANY_RE).catch(() => undefined); stageClean(); }
    }
    { const j = judgeBadUpload({ button: hasUp, fileInput, calls, msg }); for (const x of ur) put(x.row_id, j.result, j.why, TAG); }
    if (br.length) { const reqs2: string[] = []; let resp2 = ''; let req: string[] = []; let fi2 = false, calls2 = 0, msg2 = ''; let resp2Full = ''; const formFp = path.join(outDir, `form_${ID}.xlsx`); const haveForm = download && fs.existsSync(formFp); if (hasUp && haveForm) { const blankFp = path.join(outDir, `blank_${ID}.xlsx`); try { req = (JSON.parse(py(['blankreq', formFp, blankFp])) as { req: string[] }).req; } catch { req = []; } if (req.length) { await nscm.openScreen(ID).catch(() => undefined); await p.waitForTimeout(800); /* 앞 시험의 업로드 창이 남아 있으면 그 문구를 읽는다(2026-11-02 허위 FAIL) */ const READ2 = new RegExp('[/](SEARCH|GET|INIT|LIST|COMBO)[^/]*[/]call-proc', 'i'); const onReq = (q: import('@playwright/test').Request) => { if (q.method() !== 'GET' && ['xhr', 'fetch'].includes(q.resourceType())) reqs2.push(q.url().replace(/^https?:\/\/[^/]+/, '').slice(-70)); }; p.on('request', onReq); const onResp = async (rs: import('@playwright/test').Response) => { if (/excel-upload/i.test(rs.url())) { const body = await rs.text().catch(() => ''); resp2 = `HTTP ${rs.status()} ${body.replace(/\s+/g, ' ').slice(0, 260)}`; resp2Full = body; } }; p.on('response', onResp); try { await nscm.clearDialogs(); const before = nscm.calls.length; const up2 = p.getByRole('button', { name: /^(Excel\s*Upload|엑셀\s*업로드|Upload)/i }).first(); const ch2 = p.waitForEvent('filechooser', { timeout: 6_000 }).catch(() => null); await up2.click({ timeout: 8_000 }).catch(() => undefined); const fc2 = await ch2; if (fc2) { await fc2.setFiles(blankFp); fi2 = true; } else { const inp = p.locator('input[type="file"]').last(); if (await inp.count().catch(() => 0)) { await inp.setInputFiles(blankFp).catch(() => undefined); fi2 = true; } } await p.waitForTimeout(2_500); const dlg2 = p.locator('[role="dialog"]:visible, .MuiDialog-root:visible').last(); msg2 = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').trim(); const ok2 = dlg2.getByRole('button', { name: /^(Upload|업로드|확인|OK|Confirm|Save|저장)/i }).first(); if (await ok2.isVisible().catch(() => false)) { await ok2.click({ timeout: 3_000 }).catch(() => undefined); for (let k = 0; k < 90 && !resp2; k++) await p.waitForTimeout(1_000); await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(2_000); msg2 = (await nscm.alertText().catch(() => '')).replace(/[ ]+/g, ' ').trim() || msg2; } calls2 = nscm.calls.slice(before).filter(c => !READ2.test(c.url)).length; await p.screenshot({ path: path.join(outDir, `blank_result_${ID}.png`) }).catch(() => undefined); await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined); } finally { p.off('request', onReq); p.off('response', onResp); stageClean(); } } } /* 2026-11-25 T567(SCP0005 E3 V-087d756b '필수 15칸 빈 파일 — 저장 요청도 필수 안내도 없음' FAIL): AS-IS 는 필수 칸이 비면 업로드 결과 그리드 행 상태를 'Error-Required' 로 표시하고 팝업은 없다(ExcelUploadForm2.cs:964). TO-BE 도 PKG_SCP0005 가 행 상태 'Error-Required'(T_STAT) 를 돌려주는데 응답 본문을 260자로 잘라 문구 판정에서 빠졌다 → 응답 전문의 행 배열에서 상태 값 Error-Required 행 수와 ERROR_COUNT·SUCCESS_COUNT 를 읽어 문구에 붙인다(화면 독립: 키 이름 고정 없이 배열 전체 훑음) */ /* 2026-11-25 T601(SCP0005 E3 V-087d756b 06:12 재측정도 FAIL): T567 은 값 'Error-Required' 인 행만 셌다. 이 양식의 빈 파일은 비필수 칸에 'E2E' 가 들어가 AS-IS·TO-BE 모두 뒤 검사(요일 Y/N·숫자)가 행 상태를 덮는다(ExcelUploadForm2.cs:1104~1148 'Error-Departure days'·'Error-Number' · PKG_SCP0005 1990~2013 T_STAT 같은 순서) → Error-Required 0행으로 문구 판정에서 빠짐. 상태는 키 이름 없이 값으로 찾고(m1upload.uploadStatuses · 공용 결과 O_CUR_LIST = 오류 행만 · 상태 = MESSAGE_TEXT) 건수는 O_CUR_CNT · AS-IS 기대 상태 = 필수 문구 + 그 뒤 'Success' 확인 없이 덮는 문구(overwriteChain) · 판정 excelcheck.judgeBlankUpload rows */ let upStat = ''; let rowsE3: { statuses: string[]; total: number | null; ok: number | null; err: number | null; allowed: string[]; ref: string } | undefined; try { const us = uploadStatuses(JSON.parse(resp2Full || 'null') as unknown); const csE = ['ExcelUploadForm2.cs', 'ExcelUploadForm.cs'].map(f => path.join(ROOT, 'GSCM', '01.Framework', 'GSCM.Windows.Forms', 'UI', f)).find(f => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(`Validation_Check_${ID}`)) || ''; const csT = csE ? fs.readFileSync(csE, 'utf8') : ''; const reqK = csT ? parseUploadKinds(csT, ID).kinds.find(k => k.kind === 'required') : undefined; const oc = csT && reqK ? overwriteChain(csT, ID, reqK.status) : { list: [] as string[], lines: [] as string[] }; rowsE3 = { statuses: us.errRows.map(z => z.status), total: us.total, ok: us.ok, err: us.err, allowed: oc.list, ref: csE ? `${path.basename(csE)} ${oc.lines.join(', ')}` : 'AS-IS 업로드 원문 없음' }; upStat = ` [응답 행 상태 ${[...new Set(rowsE3.statuses)].join(', ') || '없음'} · ERROR_COUNT ${us.err ?? '?'} · SUCCESS_COUNT ${us.ok ?? '?'} · T601]`; } catch { upStat = ''; rowsE3 = undefined; } const j = judgeBlankUpload({ hasForm: haveForm, button: hasUp, req, fileInput: fi2, calls: calls2, msg: `${msg2} ${resp2}${upStat}`, rows: rowsE3 }); for (const x of br) put(x.row_id, j.result, `${j.why} · 요청 ${reqs2.length}건 [${[...new Set(reqs2)].slice(0, 5).join(', ')}] · 응답 ${resp2 || '없음'}`, TAG); }
    // 2026-11-25 T584(SCP0005 M1 V-219edc76 '[측정 코드 없음] Excel Upload 버튼 있음 … 양식·검증 시나리오 미구현'): 업로드 검증 행 상태를 AS-IS 원문과 종류별로 대조한다.
    //   AS-IS ExcelUploadForm2.cs Validation_Check_<ID> 의 상태 문구·조건(lib/m1upload.ts) → 조회 결과 기존 행 1개를 기준으로 종류별 오류 행 + 대조군 1행을 한 파일로 올린다.
    //   누르는 버튼은 검증 단계 'Upload/업로드' 하나뿐이고 적재·저장 요청(excel-save·confirm·commit·SAVE 계열 call-proc)은 가로채 서버로 보내지 않는다. 스테이징 표는 excel_stage_clean.py 가 지운다.
    //   결과 = 이 스펙 결과(e2e_results.json · 규칙 M1 CONFIRMED·DEFECT 중 검증 메시지 행) + 상세 Doc/verify/<ID>/m1_upload.json(_trace.spec M1 이 읽을 수 있게)
    const m1v = pick(y => ['CONFIRMED', 'DEFECT'].includes(y.source) && y.rule_id === 'M1' && /validation|검증|메시지/i.test(`${y.target} ${y.expected}`));
    if (m1v.length) {
      test.setTimeout(600_000);
      const m1Fp = path.join(DIR, 'm1_upload.json'); const formM = path.join(outDir, `form_${ID}.xlsx`);
      const csFp = ['ExcelUploadForm2.cs', 'ExcelUploadForm.cs'].map(f => path.join(ROOT, 'GSCM', '01.Framework', 'GSCM.Windows.Forms', 'UI', f)).find(f => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(`Validation_Check_${ID}`)) || '';
      const ps = csFp ? parseUploadKinds(fs.readFileSync(csFp, 'utf8'), ID) : null;
      const detail: Record<string, unknown> = { at: new Date().toISOString(), cs: csFp ? path.relative(ROOT, csFp) : '', kinds: ps ? ps.kinds : [], skipped: ps ? ps.skipped : [] };
      let res: Res['result'] = 'ERROR'; let why = '';
      if (!hasUp) { res = 'NA'; why = 'Excel Upload 버튼 없음 · 업로드 검증 대상 아님'; }
      else if (!ps || !ps.kinds.length) why = `[측정 경로 없음] AS-IS 업로드 검증 원문 ${ps ? ps.why : `Validation_Check_${ID} 없음(ExcelUploadForm2.cs·ExcelUploadForm.cs)`}`;
      else if (!(download && fs.existsSync(formM))) why = '[측정 경로 없음] 양식 파일을 못 받아 업로드 파일을 못 만듦';
      else {
        const W = (a: string[]) => execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_rows.py'), ...a], { encoding: 'utf8', timeout: 120_000 });
        const SAVE_GUARD = /excel-(save|confirm|commit)|[/](SAVE|INS|UPD|DEL|UPLOAD_SAVE|CONFIRM)[^/]*[/]call-proc/i; let guarded = 0; let respM = ''; let fiM = false;
        const onRespM = async (rs: import('@playwright/test').Response) => { if (/excel-upload/i.test(rs.url())) respM = await rs.text().catch(() => ''); };
        try {
          const heads = JSON.parse(W(['heads', formM])) as string[];
          await nscm.openScreen(ID).catch(() => undefined); await nscm.clearDialogs(); await nscm.search({ timeout: 30_000 }).catch(() => undefined); await probe.waitRows(p, 120_000).catch(() => undefined); await nscm.clearDialogs();
          const grid = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const o = []; if (!c) return o; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding || /^(CHK|CHECK|SEL|CRUD_TYPE|ROW_STATUS)$/i.test(x.binding)) continue; o.push({ b: String(x.binding), header: String(x.header || '') }); } return o; })()`).catch(() => []) as { b: string; header: string }[];
          const mp = mapFormToGrid(heads, grid); detail.map = { agree: mp.agree, of: heads.length, diff: mp.diff };
          if (!mp.ok) why = `[측정 경로 없음] 양식 머리글 ${heads.length}칸 ↔ 그리드 칸 순서 대응 ${mp.agree}칸(80% 미만): ${mp.diff.slice(0, 6).join(', ')}`;
          else {
            const reqIx = heads.map((h, i) => (/\*\s*$|^\s*\*/.test(h) ? i : -1)).filter(i => i >= 0);
            const base = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const m = ${JSON.stringify(mp.map)}; const rq = ${JSON.stringify(reqIx)}; for (let r = 0; r < Math.min(c.rows.length, 3000); r++) { const d = c.rows[r].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; const v = m.map(b => (b && d[b] != null ? String(d[b]) : '')); if (rq.every(i => v[i] !== '' && !/\s/.test(v[i]))) return { r, v }; } return null; })()`).catch(() => null) as { r: number; v: string[] } | null;
            if (!base) why = `[측정 전제 실패] 필수 ${reqIx.length}칸이 모두 있고 공백 없는 기존 행 없음(앞 3000행)`;
            else {
              const bm = buildM1Rows(base.v, ps); detail.base = { row: base.r, values: base.v }; detail.notBuilt = bm.notBuilt;
              const rowsFp = path.join(outDir, `m1rows_${ID}.json`); const upFp = path.join(outDir, `m1_${ID}.xlsx`); fs.writeFileSync(rowsFp, JSON.stringify(bm.rows.map(r0 => r0.cells))); W(['write', formM, upFp, rowsFp]);
              await p.route(SAVE_GUARD, async rt => { guarded++; await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[M1 시험] 서버 미전송' }) }); });
              p.on('response', onRespM);
              await nscm.clearDialogs(); const upM = p.getByRole('button', { name: /^(Excel\s*Upload|엑셀\s*업로드|Upload)/i }).first(); const chM = p.waitForEvent('filechooser', { timeout: 6_000 }).catch(() => null); await upM.click({ timeout: 8_000 }).catch(() => undefined); const fcM = await chM;
              if (fcM) { await fcM.setFiles(upFp); fiM = true; } else { const inp = p.locator('input[type="file"]').last(); if (await inp.count().catch(() => 0)) { await inp.setInputFiles(upFp).catch(() => undefined); fiM = true; } }
              await p.waitForTimeout(2_500); const dlgM = p.locator('[role="dialog"]:visible, .MuiDialog-root:visible').last(); const stepM = dlgM.getByRole('button', { name: /^(Upload|업로드)$/i }).first();
              /* 2026-11-25 T633(SCP0005 V-219edc76 '업로드 응답 없음(90초)' · 화면 m1_result_SCP0005.png): 업로드 창 단추가 'OK'·'Cancel' 뿐이라 'Upload' 단추를 못 찾고 아무것도 누르지 않았다
                 → 'Upload' 가 없으면 창의 확인 단추(OK·확인·Confirm)를 누른다(E3 빈 양식 업로드와 같은 단추 · 적재·저장 요청은 SAVE_GUARD 가 가로챔) */
              const okM = dlgM.getByRole('button', { name: /^\s*(OK|확인|Confirm)\s*$/i }).first(); let stepHow = '';
              if (!respM && await stepM.isVisible().catch(() => false)) { await stepM.click({ timeout: 3_000 }).catch(() => undefined); stepHow = 'Upload'; }
              else if (!respM && await okM.isVisible().catch(() => false)) { await okM.click({ timeout: 3_000 }).catch(() => undefined); stepHow = 'OK'; }
              detail.step = stepHow || '누를 단추 없음';
              for (let k = 0; k < 90 && !respM; k++) await p.waitForTimeout(1_000);
              await p.screenshot({ path: path.join(outDir, `m1_result_${ID}.png`) }).catch(() => undefined);
              let parsed: unknown = null; try { parsed = JSON.parse(respM || 'null'); } catch { parsed = null; }
              /* 2026-11-25 T600(V-219edc76 07:10 '[측정 경로 없음] 업로드 응답에서 행 상태 배열 못 찾음'): 공용 결과 O_CUR_LIST 는 오류 행만 준다 → 오류 행은 ATTRIBUTE 값으로 올린 행과 짝짓고 성공 행은 O_CUR_CNT 건수로 채운다(uploadStatuses) */ const us = uploadStatuses(parsed, bm.rows.map(r0 => r0.cells)); const got = us.statuses; const j = judgeM1(bm.rows, got, bm.notBuilt, ps.skipped, respM ? us.why : '업로드 응답 없음(90초)'); detail.upload = { total: us.total, ok: us.ok, err: us.err, errRows: us.errRows, why: us.why };
              res = !fiM ? 'ERROR' : j.result; why = !fiM ? '[측정 경로 없음] 업로드 버튼을 눌러도 파일 입력을 찾지 못함' : `${j.why} · 기준 행 r${base.r} · 누른 단추 ${stepHow || '없음'}(T633) · 적재·저장 요청 가로챔 ${guarded}건(서버 미전송)`;
              detail.rows = bm.rows.map((r0, i) => ({ status: r0.status, kind: r0.kind, how: r0.how, got: got ? got[i] ?? '' : '' }));
            }
          }
        } catch (e) { why = `[측정 실패] ${String((e as Error).message || e).slice(0, 200)}`; }
        finally { p.off('response', onRespM); await p.unroute(SAVE_GUARD).catch(() => undefined); await nscm.clearDialogs().catch(() => undefined); await p.keyboard.press('Escape').catch(() => undefined); stageClean(); }
      }
      detail.result = res; detail.why = why; try { fs.writeFileSync(m1Fp, JSON.stringify(detail, null, 1)); } catch { /* 상세 기록 실패는 판정에 영향 없음 */ }
      for (const x of m1v) put(x.row_id, res, `업로드 검증 행 상태 AS-IS(${ps ? `${path.basename(csFp)} ${ps.fn}` : '원문 없음'}) 대조: ${why}`, `${TAG} M1`);  // 2026-11-25 T602 결과 태그 'E2E @verify Excel M1' = flush 에서 지난 @trace 결과보다 우선(ERROR 포함)
    }
  });

  // 2026-11-01 엔진 갭 EG383 — 필터 유지 재조회: 헤더 필터 적용 → 조회 → 행 수·건수 표시 → 해제 복원
  test('셀 연쇄 초기화(C2)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 셀 초기화 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(1_200_000); const t0 = Date.now(); const LIMIT = 1_080_000; const TAG = 'E2E @verify 셀 초기화'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined);
    const shown = async (row: number, b: string) => ((await probe.value(p, row, b)) ?? '').toString();
    const metaRows = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8'));
    // 원천·대상 컬럼이 함께 있는 탭·Division 으로 이동 — 공용 탭은 role=tab 이 아니고(2026-11-01 DMF0003·DMF0004 '탭 없음'), 시트 메타의 Division 에서만 보이는 컬럼이 있다(기본 Div 40 은 SCM_SITE_ID40)
    let goTrace = ''; let curDiv = '';
    const goCols = async (cols: string[]) => {
      goTrace = '';
      const ready = async () => { if ((await probe.rowCount(p)) > 0) return; await probe.pickGrid(p, null); const q = await probe.cellCenter(p, 0, ((await probe.visibleBindings(p)) || [])[0] || '').catch(() => null); if (q) { await p.mouse.dblclick(q.x, q.y); await p.waitForTimeout(1_500); await nscm.clearDialogs(); } await probe.pickGrid(p, cols); await p.waitForTimeout(500); };
      if (await probe.pickGrid(p, cols)) { await ready(); return true; }
      const meta = metaRows.filter(z => (z.program_id || '').toUpperCase() === ID && cols.includes(z.column_name));
      const sheets = [...new Set(meta.map(z => z.sheet_name))].filter(sh => cols.every(c => meta.some(z => z.sheet_name === sh && z.column_name === c)));
      const seen = new Set<string>();
      for (const sh of sheets) {
        const m0 = /^(.*)_([0-9A-Z]+)$/.exec(sh); const tab = m0 ? m0[1] : sh;
        const divs = [...new Set(meta.filter(z => z.sheet_name === sh).flatMap(z => (z.division_id || '').split(',').map(d => d.trim())).filter(Boolean))]; if (m0 && !divs.includes(m0[2])) divs.unshift(m0[2]);
        for (const d of [curDiv, ...(divs.length ? divs : [''])]) {
          const k = `${tab}|${d}`; if (seen.has(k)) continue; seen.add(k);
          if (d && d !== curDiv) { await nscm.setDivision(d).catch(() => undefined); curDiv = d; await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); }
          const clicked = await clickSheetTab(nscm, tab).catch(() => false); await p.waitForTimeout(600); await nscm.clearDialogs();
          const ok = await probe.pickGrid(p, cols); const v = (await probe.visibleBindings(p)) || [];
          goTrace += ` [${tab}/Div${d || '기본'} 탭${clicked ? '이동' : '실패'} 컬럼${v.length}]`;
          if (ok) { if ((await probe.rowCount(p)) <= 0) { await nscm.search().catch(() => undefined); await probe.waitRows(p, 15_000).catch(() => undefined); await nscm.clearDialogs(); await ready(); } return true; }
        }
      }
      if (!sheets.length) goTrace = ' [두 컬럼을 함께 가진 메타 시트 없음]';
      return false;
    };
    for (const x of rs) {
      const m = / 셀 초기화 ([^→]+)→(.+)$/.exec(x.target); const src = m?.[1] || ''; const tgt = m?.[2] || ''; const grid = (/^그리드 (\w+)/.exec(x.condition) || [])[1] || ''; const refilled = / · 재채움/.test(x.condition); const cond = (/ · 조건부: (.*)$/.exec(x.condition) || [])[1] || '';
      const base = { src, tgt, v1: '', v2: '', before: '', after: '', cond, refilled, why: '' };
      const done = (s: typeof base, where = '') => { const j = judgeCellClear(s); put(x.row_id, j.result, `${where ? where + ' · ' : ''}${j.why} (AS-IS ${x.asis_ref.slice(0, 60)})`, TAG); };
      if (Date.now() - t0 > LIMIT) { done({ ...base, why: '시험 시간 상한 도달' }); continue; }
      if (!/^[A-Z0-9_]+$/.test(src) || !/^[A-Z0-9_]+$/.test(tgt)) { done({ ...base, why: `AS-IS 상수 값 해석 실패(${src}→${tgt})` }); continue; }
      if (!(await goCols([src, tgt]))) { done({ ...base, why: `어느 탭·Division 에도 ${src}·${tgt} 함께 표시 안 됨${goTrace} · AS-IS 그리드 ${grid}` }); continue; }
      // 행 — 이 탭의 신규행(없으면 Insert) → 기존행 순. 사유는 행마다 모은다
      let nr = await probe.findRow(p, 'new'); if (!nr && await nscm.subButtonVisible('Insert')) { await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); nr = await probe.findRow(p, 'new'); }
      if (nr) await fillPrereq(p, ID, nr.row, { isNew: true, targets: [tgt] });  // T176 선행 칸(원천 칸이 선행 칸이면 이미 값이 있어 연쇄 시험은 값 변경으로 진행)
      const ex = await probe.findRow(p, 'existing'); const rows = [nr ? { row: nr.row, nm: '신규행' } : null, ex ? { row: ex.row, nm: '기존행' } : null].filter(Boolean) as { row: number; nm: string }[];
      const whys: string[] = []; if (!nr) whys.push('신규행 없음'); let res: typeof base | null = null; let at = '';
      for (const rw of rows) {
        at = rw.nm; await probe.unfreezeIfNeeded(p, src).catch(() => null);
        if (!(await probe.editable(p, rw.row, src))) { whys.push(`${rw.nm} 원천 ${src} 편집 불가`); continue; }
        const cands = [...new Set(((await probe.candidates(p, rw.row, src)) || []).filter(t => (t || '').trim()))]; const typed = !cands.length;
        if (cands.length === 1) { whys.push(`${rw.nm} 원천 ${src} 후보 1건 — 값 변경 불가`); continue; }
        const setSrc = async (v: string) => { const ok = typed ? (await typeCell(nscm, rw.row, src, v).catch(() => ({ ok: false }))).ok : await probe.setByEditor(p, rw.row, src, v); await p.waitForTimeout(800); await nscm.clearDialogs(); return ok; };
        const cur = await shown(rw.row, src); const disp = (await probe.displayText(p, rw.row, src).catch(() => '')) || '';
        let v1 = cur; if (!cur.trim()) { v1 = typed ? 'E2ECLR1' : cands[0]; if (!(await setSrc(v1))) { whys.push(`${rw.nm} 원천 ${src} 값 입력 실패`); continue; } }
        let before = await shown(rw.row, tgt);
        if (!before.trim() && await probe.editable(p, rw.row, tgt)) {
          const tc = ((await probe.candidates(p, rw.row, tgt)) || []).filter(t => (t || '').trim());
          if (tc.length) await probe.setByEditor(p, rw.row, tgt, tc[0]).catch(() => false); else await typeCell(nscm, rw.row, tgt, 'E2ECLR').catch(() => undefined);
          await p.waitForTimeout(500); await nscm.clearDialogs(); before = await shown(rw.row, tgt);
        }
        // 표시 전용 하위 칸은 화면 입력 경로가 없다 — 이전 값을 직접 넣고 초기화만 잰다(저장 안 함)
        let seeded = false; if (!before.trim()) { seeded = await probe.seedCell(p, rw.row, tgt, 'E2ESEED').catch(() => false); before = await shown(rw.row, tgt); }
        if (!before.trim()) { whys.push(`${rw.nm} 대상 ${tgt} 에 값을 넣지 못함`); continue; }
        const v2 = typed ? 'E2ECLR2' : (cands.find(t => t !== v1 && t !== cur && t !== disp) || '');
        if (!v2 || !(await setSrc(v2))) { whys.push(`${rw.nm} 원천 ${src} 다른 값 입력 실패`); continue; }
        res = { ...base, v1, v2, before, after: await shown(rw.row, tgt) }; at = `${rw.nm}${seeded ? '(이전 값 주입)' : ''}`; break;
      }
      if (res) done(res, at); else done({ ...base, why: whys.join(' · ') || '시험할 행 없음' });
    }
  });

  test('컬럼 설정 필수 컬럼(K2)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (필수 컬럼 (Visible|빨간 표시|이동 차단)|컬럼 설정 (Default|무변경 Save|즉시 반영))$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 컬럼 설정'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target))!; const errAll = (why: string) => { for (const x of rs) put(x.row_id, 'ERROR', `[측정 경로 없음] ${why}`, TAG); };
    const r = await nscm.openScreen(ID); if (!r.authorized) { errAll('화면 권한 없음'); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const all = (await probe.allBindings(p)) || []; const meta = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8')).filter(z => (z.program_id || '').toUpperCase() === ID && z.user_selectable_flag === 'N' && z.visible_flag === 'Y' && all.includes(z.column_name));
    const hdr = new Map<string, string>(); for (const z of meta) { const ci = await probe.colInfo(p, z.column_name).catch(() => null) as { header?: string } | null; hdr.set(z.column_name, String(ci?.header || z.column_label_name || '').trim()); }
    const required = [...new Set([...hdr.values()].filter(Boolean))]; if (!required.length) { errAll('현재 그리드에 메타 필수 컬럼 없음'); return; }
    // 여는 경로 2종 — 화면 버튼(7개 화면) · 공용 그리드 우클릭 메뉴 'Column Settings…'(DataGrid layoutKey 그리드)
    // SubTitle 아이콘 버튼은 이름이 title·상위 aria-label 에 있다(nscm.visibleButtons)
    const btn = (await nscm.visibleFirst(p.getByRole('button', { name: /^(Columns?|Column Settings?|Layout|컬럼\s*설정)$/i }))) || (await nscm.visibleFirst(p.locator('button[title*="Column" i], [aria-label*="Column" i] button, [title*="Column" i] button')));
    if (btn) await btn.click({ timeout: 5_000 }).catch(() => undefined);
    else { const b0 = ((await probe.visibleBindings(p)) || [])[0] || ''; const q = await probe.cellCenter(p, 0, b0).catch(() => null); if (!q) { errAll('우클릭할 셀 없음(조회 0행)'); return; } await p.mouse.click(q.x, q.y, { button: 'right' }); const it = p.getByText(/^(Column Settings|컬럼 설정)/i).first(); if (!(await it.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false))) { errAll(`Columns 버튼·우클릭 메뉴 모두 없음 · 보이는 버튼: ${(await nscm.visibleButtons()).join(', ').slice(0, 300)}`); return; } await it.click({ timeout: 5_000 }).catch(() => undefined); }
    const dlg = p.locator('[role="dialog"]:has([class*="dualListContainer"])').first(); if (!(await dlg.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true).catch(() => false))) { errAll('컬럼 설정 팝업 안 열림'); return; }
    const sides = dlg.locator('[class*="sideTable"]');
    for (let k = 0; k < 40 && (await sides.nth(1).locator('tbody tr').count()) === 0; k++) await p.waitForTimeout(300);
    const read = async (i: number) => sides.nth(i).locator('tbody tr').evaluateAll(trs => trs.map(tr => { const td = tr.querySelectorAll('td')[2] as HTMLElement | undefined; const sp = (td?.querySelector('span:not([class*="colResizer"])') || td) as HTMLElement | null; const c = sp ? getComputedStyle(sp).color : ''; const m = /rgb[a]?\((\d+), *(\d+), *(\d+)/.exec(c); return { t: (sp?.innerText || '').trim(), red: !!m && +m[1] > 150 && +m[2] < 100 && +m[3] < 100 }; }));
    const left = await read(0); const right = await read(1);
    let j = judgeRequiredShown({ required, left: left.map(z => z.t), right: right.map(z => z.t) }); put(of(/Visible$/).row_id, j.result, j.why, TAG);
    j = judgeRequiredRed({ required, right: right.map(z => z.t), red: [...left, ...right].filter(z => z.red).map(z => z.t) }); put(of(/빨간 표시$/).row_id, j.result, j.why, TAG);
    // 이동 시도 — 저장하지 않고 닫는다(서버 개인화 변경 없음)
    const nz = (t: string) => t.replace(/[*\s]/g, '').toLowerCase(); const reqN = new Set(required.map(nz)); const col = right.find(z => reqN.has(nz(z.t)))?.t || ''; const ctl = right.find(z => !reqN.has(nz(z.t)))?.t || '';
    const rowOf = (i: number, t: string) => sides.nth(i).locator('tbody tr').filter({ has: p.locator(`td:nth-child(3) span:text-is("${t.replace(/"/g, '\\"')}")`) }).first();
    let stayed: boolean | null = null; let msg = ''; let ctlMoved: boolean | null = null;
    if (col) { const ok = await rowOf(1, col).dblclick({ timeout: 5_000 }).then(() => true).catch(() => false); if (ok) { await p.waitForTimeout(600); msg = await nscm.alertText().catch(() => ''); await nscm.closeAlert().catch(() => undefined); await p.waitForTimeout(300); stayed = (await read(1)).some(z => z.t === col); } }
    if (ctl) { const ok = await rowOf(1, ctl).dblclick({ timeout: 5_000 }).then(() => true).catch(() => false); if (ok) { await p.waitForTimeout(500); ctlMoved = (await read(0)).some(z => z.t === ctl); } }
    j = judgeRequiredLocked({ col, stayed, msg, ctl, ctlMoved }); put(of(/이동 차단$/).row_id, j.result, j.why, TAG);
    // Default · 무변경 Save · 즉시 반영(EG394·EG396·EG397) — 즉시 반영만 개인화를 저장하고 Default+Save 로 되돌린다
    const btnIn = (nm: RegExp) => dlg.getByRole('button', { name: nm }).first();
    const dX = of(/컬럼 설정 Default$/); if (dX) { const before = right.map(z => z.t); await btnIn(/^Default$/i).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(600); const after = (await read(1)).map(z => z.t); const metaAll = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8')).filter(z => (z.program_id || '').toUpperCase() === ID && all.includes(z.column_name)); let ctlDefault: boolean | null = null; for (const z of metaAll) { const ci = await probe.colInfo(p, z.column_name).catch(() => null) as { header?: string } | null; const h = String(ci?.header || z.column_label_name || '').trim(); if (h && nz(h) === nz(ctl)) { ctlDefault = (z.default_flag || '').toUpperCase() === 'Y'; break; } } const jd = judgeDefaultBtn({ moved: ctlMoved === true, before, after, ctl, ctlDefault }); put(dX.row_id, jd.result, jd.why, TAG); }
    // Save 는 개인화를 덮어쓴다(2026-11-02 DMF0082 40→20행 2회 · Escape 로 안 닫혀 Default 상태로 저장됨 · flashback 복원) — 이 시험의 모든 Save 는 그 계정·화면의 개인화가 0행일 때만
    const nX = of(/컬럼 설정 무변경 Save$/); const aX = of(/컬럼 설정 즉시 반영$/);
    // 2026-11-04 개인화 0행 조건 → 스냅샷·복원으로 교체: 조회 SP 가 첫 LOAD 때 기본 칼럼을 넣어(AS-IS 동일) 0행 조건이 항상 막혔다(DMF0021 28행 15:36).
    //   Save 전 (USER_ID, PROGRAM_ID) 개인화 전 행 백업 → 시험 끝 finally 에서 지우고 다시 넣음 → 백업과 같은지 대조(same). 백업 실패면 Save 안 누름.
    const tsFile = path.join(process.env.E2E_RESULTS || DIR, `titleset_${ID}_${ACCOUNT}.json`);
    const tsRun = (act: string): { ok?: boolean; rows?: number; deleted?: number; restored?: number; same?: boolean; err?: string } => { try { return JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'titleset_guard.py'), act, ACCOUNT, ID, tsFile], { encoding: 'utf8', timeout: 90_000 })); } catch (e) { return { ok: false, err: errText(e, 120) }; } };
    const bk = (nX || aX) ? tsRun('backup') : { ok: false, err: '대상 행 없음' };
    if (!bk.ok) { for (const x of [nX, aX]) if (x) put(x.row_id, 'ERROR', `[측정 경로 없음] 개인화 백업 실패(${bk.err || ''}) — Save 를 누르면 덮어써 미측정`, TAG); }
    else try {
      const closeDlg = async () => { const cb = dlg.getByRole('button', { name: /^(Close|닫기|Cancel|취소)$/i }).first(); if (await cb.isVisible().catch(() => false)) { await cb.click({ timeout: 3_000 }).catch(() => undefined); if (await dlg.waitFor({ state: 'hidden', timeout: 5_000 }).then(() => true).catch(() => false)) return true; } const x = dlg.locator('button[aria-label*="close" i], [class*="close" i] button, button:has(svg[data-testid*="Close"])').first(); if (await x.isVisible().catch(() => false)) await x.click({ timeout: 3_000 }).catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); if (await dlg.waitFor({ state: 'hidden', timeout: 5_000 }).then(() => true).catch(() => false)) return true; /* 닫기 수단 없는 팝업(Default/Save 만) — 화면 재진입으로 닫음(저장 없음) */ await nscm.openScreen(ID).catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); return !(await dlg.isVisible().catch(() => false)); };
      const open = async () => { const b1 = await nscm.visibleFirst(p.getByRole('button', { name: /^(Columns?|Column Settings?|Layout|컬럼\s*설정)$/i })); const b2 = b1 || (await nscm.visibleFirst(p.locator('button[title*="Column" i], [aria-label*="Column" i] button, [title*="Column" i] button'))); if (b2) await b2.click({ timeout: 5_000 }).catch(() => undefined); else { /* 우클릭 메뉴 경로 */ const b0 = ((await probe.visibleBindings(p)) || [])[0] || ''; const q = await probe.cellCenter(p, 0, b0).catch(() => null); if (!q) return false; await p.mouse.click(q.x, q.y, { button: 'right' }); const it = p.getByText(/^(Column Settings|컬럼 설정)/i).first(); if (!(await it.waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false))) return false; await it.click({ timeout: 3_000 }).catch(() => undefined); } const ok = await dlg.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true).catch(() => false); for (let q = 0; q < 40 && (await sides.nth(1).locator('tbody tr').count()) === 0; q++) await p.waitForTimeout(300); return ok; };
      const closedOk = await closeDlg();
      if (nX) { if (!closedOk || !(await open())) put(nX.row_id, 'ERROR', `[측정 경로 없음] 팝업을 닫고 다시 열지 못함 — Save 안 누름(닫힘 ${closedOk} · 팝업 버튼 ${(await dlg.getByRole('button').allInnerTexts().catch(() => [] as string[])).map(z => z.trim()).filter(Boolean).join('/').slice(0, 120)} · 화면 버튼 ${(await p.getByRole('button', { name: /column|컬럼|layout/i }).allInnerTexts().catch(() => [] as string[])).join('/').slice(0, 80)})`, TAG); else { const c0 = nscm.calls.length; await btnIn(/^Save$/i).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_500); await nscm.clearDialogs(); const closed = !(await dlg.isVisible().catch(() => false)); const jn = judgeNoChangeOk({ calls: nscm.calls.length - c0, closed }); put(nX.row_id, jn.result, jn.why, TAG); } }
      if (aX) { const headOf = async () => { const out: string[] = []; for (const b of (await probe.visibleBindings(p)) || []) { const ci = await probe.colInfo(p, b).catch(() => null) as { header?: string } | null; if (ci?.header) out.push(nz(String(ci.header))); } return out; };
        const before = (await headOf()).includes(nz(ctl)); let after = before; let restored: boolean | null = null; let movedOk: boolean | null = null; let dbAfter = ''; if (ctl && !(await dlg.isVisible().catch(() => false)) && await open()) { await rowOf(1, ctl).dblclick({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400); movedOk = (await read(0)).some(z => z.t === ctl); const cS = nscm.calls.length; await btnIn(/^Save$/i).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(2_000); await nscm.clearDialogs(); after = (await headOf()).includes(nz(ctl)); try { const j = JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'dbq.py'), `SELECT COUNT(*) FROM SCM_MGR.SCM_MST_TITLESET_USER WHERE LOWER(USER_ID)='${ACCOUNT}' AND PROGRAM_ID='${ID}'`, ''], { encoding: 'utf8', timeout: 60_000 })); dbAfter = `Save 요청 ${nscm.calls.length - cS}건 · 저장 뒤 개인화 ${j.rows?.[0]?.[0] ?? '?'}행`; } catch { dbAfter = '저장 뒤 개인화 조회 실패'; } if (await open()) { await btnIn(/^Default$/i).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(500); await btnIn(/^Save$/i).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(2_000); await nscm.clearDialogs(); restored = (await headOf()).includes(nz(ctl)); } }
        const ja = movedOk === null ? { result: 'ERROR' as Res['result'], why: '[측정 경로 없음] 팝업을 닫고 다시 열지 못해 Invisible 이동·Save 미실행' } : movedOk === false ? { result: 'ERROR' as Res['result'], why: `[측정 경로 없음] 다시 연 팝업에서 ${ctl} 을 Invisible 로 옮기지 못함 — 반영 판정 불가` } : judgeApplied({ col: ctl, before, after, restored }); put(aX.row_id, ja.result, `${ja.why} · 팝업 이동 ${movedOk} · ${dbAfter}`, TAG); }
    } finally {
      const rs2 = tsRun('restore');
      const note = rs2.ok ? `개인화 복원 ${rs2.restored}행(지움 ${rs2.deleted})${rs2.same ? ' · 백업과 동일' : ' · ⚠ 백업과 다름 — 수동 확인'}` : `⚠ 개인화 복원 실패(${rs2.err || ''}) — 백업 ${tsFile} 로 수동 복원`;
      for (const x of [nX, aX]) { if (!x) continue; const last = [...results].reverse().find(z => z.row_id === x.row_id); if (last) last.evidence = `${last.evidence} · 백업 ${bk.rows}행 · ${note}`.slice(0, 900); }
      if (!rs2.ok || !rs2.same) for (const x of [nX, aX]) if (x) put(x.row_id, 'ERROR', `[개인화 원복 실패] ${note}`, TAG);
    }
    await p.keyboard.press('Escape').catch(() => undefined);
  });

  test('언어 전환 문구 덤프(I2)', async ({ nscm }) => {
    test.setTimeout(600_000); const p = nscm.page; const LA = await enterLangAccount(nscm, `${ID} I2`); /* 2026-11-19 언어 시험 계정 */ const r = await nscm.openScreen(ID); const out: Record<string, { labels?: string[]; headers?: string[]; buttons?: string[]; untr?: string[]; why?: string; koCells?: Record<string, number>; gridRows?: number; nameVals?: Record<string, Record<string, string>>; nameKey?: string }> = {};
    // 2026-11-25 T583(SCP0005 I3 V-5a7b8946 '언어 전환 비교 미구현'): _trace.spec I3 가 lang_texts.json nameVals({칸: {행 키: 값}})를 KO·EN·CN 행 키로 비교한다(_trace.spec.ts:2514~2521).
    //   명칭 칸 = 표시 칸 중 *_NAME·*_NM·*_DESC(RIPTION) · TO-BE 메타상 사용자 입력 문자 칸(INPUT_TP_CD O/M/IO/IM · 컨트롤 없음/FPText/FPTextBox = i18n_lang_check T580 과 같은 기준)은 뺀다.
    //   행 키 = 표본 200행에서 값이 모두 있고 겹치지 않는 *_ID·*_KEY·*_NO·*_SEQ 칸(첫 칸) · 없으면 명칭·감사 칸을 뺀 원값 묶음. 값 = 서버 원값(dataItem)
    const freeText = (() => { const o = new Set<string>(); try { const t = fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8').replace(/^\uFEFF/, ''); const lines = t.split(/\r?\n/).filter(Boolean); const sp = (ln: string) => { const a: string[] = []; let cur = '', q = false; for (const ch of ln) { if (ch === '"') q = !q; else if (ch === ',' && !q) { a.push(cur); cur = ''; } else cur += ch; } a.push(cur); return a; }; const h = sp(lines[0]); const ix = (k: string) => h.indexOf(k); for (const ln of lines.slice(1)) { const c = sp(ln); if ((c[ix('program_id')] || '').toUpperCase() !== ID) continue; const ctl = (c[ix('cell_control_object_type_code')] || '').trim().toUpperCase().replace(/-/g, ''); if (['O', 'M', 'IO', 'IM'].includes((c[ix('input_tp_cd')] || '').trim().toUpperCase()) && ['', 'FPTEXT', 'FPTEXTBOX'].includes(ctl)) o.add((c[ix('column_name')] || '').toUpperCase()); } } catch { /* 메타 없음 = 제외 없음 */ } return o; })();
    const file = path.join(ROOT, 'Doc', 'verify', ID, 'lang_texts.json'); const LANGS: [string, string][] = [['KO', 'KOR'], ['EN', 'ENG'], ['CN', 'CHN']];
    if (!r.authorized) { for (const [c] of LANGS) out[c] = { why: `화면 권한 없음${LA ? `(언어 시험 계정 ${LA.user})` : ''}` }; fs.writeFileSync(file, JSON.stringify(out)); if (LA) { releaseLangAccount(LA.user, true); await nscm.loginAs(ACCOUNT).catch(() => undefined); } return; }
    const langBtn = p.locator('header button, [class*="header" i] button').filter({ hasText: /^(KOR|ENG|CHN)$/ }).first(); const orig = ((await langBtn.innerText().catch(() => '')) || '').trim(); const origCode = (LANGS.find(z => z[1] === orig) || [''])[0];
    // 2026-11-10 T200: 다른 화면 E2E 가 없을 때만 언어를 바꾼다(서버 계정 설정 — 이미 열린 다른 화면까지 바뀜 · SSP0060 16:42 KOR 측정). 못 얻으면 전환 생략·사유 기록
    if (LA) markLangOrig(LA.user, origCode); /* 2026-11-19 전용 계정 = 다른 화면을 기다리지 않음(아래 종전 잠금은 계정을 못 받았을 때만) */
    else { const lk = await acquireLangExclusive(`${ID} I2`, ID, 6 * 60_000) /* T208 테스트 제한 600s 안에서 끝나게 */; if (lk.waited < 0) { for (const [c] of LANGS) out[c] = { why: `[측정 경로 없음] 다른 화면 E2E 동시 실행(${lk.others.join(',')}) — 계정 언어 전환이 그 화면 측정을 오염시켜 전환 생략(T200)` }; fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(out)); return; } if (lk.waited > 0) console.log(`[langlock] ${ID} I2 단독 실행 ${Math.round(lk.waited / 1000)}s 대기 후 언어 잠금 획득`); markLangChanging(`${ID} I2`, origCode, orig); /* T251 끊겨도 다음 화면 열기가 원복 */ }
    const pick1 = async (code: string, nm: string) => { await nscm.clearDialogs(); const it = p.locator(`button[id="${code}"]`).first(); for (let k = 0; k < 4 && !(await it.isVisible().catch(() => false)); k++) { await langBtn.evaluate(b => (b as HTMLElement).click()).catch(() => undefined); await it.waitFor({ state: 'visible', timeout: 3_000 }).catch(() => undefined); } await it.evaluate(b => (b as HTMLElement).click(), undefined, { timeout: 5_000 }); for (let k = 0; k < 30 && ((await langBtn.innerText().catch(() => '')) || '').trim() !== nm; k++) await p.waitForTimeout(300); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(1_500); };
    try {
      for (const [code, nm] of LANGS) {
        try {
          await pick1(code, nm); if (((await langBtn.innerText().catch(() => '')) || '').trim() !== nm) { out[code] = { why: `언어 버튼 표시가 ${nm} 로 안 바뀜` }; continue; }
          for (let k = 0; k < 2 && (k === 0 || (await probe.rowCount(p)) <= 0); k++) { await nscm.clearDialogs(); await nscm.search({ timeout: 30_000 }).catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); } if ((await probe.rowCount(p)) <= 0) await ensureRows(nscm, 3, ID).catch(() => undefined); /* T791 */ await p.waitForTimeout(800); await nscm.clearDialogs();
          const labels = await p.evaluate(() => [...document.querySelectorAll('[class*="_formItem_"] label, [class*="_formItem_"] [class*="label" i]')].filter(e => (e as HTMLElement).offsetParent !== null && !e.closest('.wj-flexgrid')).map(e => ((e as HTMLElement).innerText || '').trim()).filter(Boolean));
          const headers: string[] = []; for (const b of (await probe.visibleBindings(p)) || []) { if (/^[WMDY]?_?\d{6,8}$/.test(b)) continue; const ci = await probe.colInfo(p, b).catch(() => null) as { header?: string } | null; if (ci?.header) headers.push(String(ci.header)); }
          const buttons = (await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => (b as HTMLElement).offsetParent !== null && !b.closest('header, nav, [role="tablist"], [class*="header" i], [class*="tab" i], .wj-flexgrid')).map(b => ((b as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean)));
          const koCells = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const o = {}; if (!c) return o; const R = Math.min(c.rows.length, 200); for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding) continue; let n = 0; for (let r = 0; r < R; r++) if (/[가-힣]/.test(String(c.getCellData(r, i, true) ?? ''))) n++; if (n) o[x.binding] = n; } return o; })()`).catch(() => ({})) as Record<string, number>; out[code] = { labels: [...new Set(labels)], headers: [...new Set(headers)], buttons: [...new Set(buttons)], untr: await nscm.untranslatedTexts(), koCells, gridRows: await probe.rowCount(p) };
          { const nmCols = ((await probe.visibleBindings(p)) || []).filter(b => /(_NAME|_NM|_DESC|_DESCRIPTION)$/i.test(b) && !freeText.has(b.toUpperCase()));  // T583
            if (nmCols.length) { const nv = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const names = ${JSON.stringify(nmCols)}; const R = Math.min(c.rows.length, 200); const ds = []; for (let r = 0; r < R; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE !== 'I') ds.push(d); } if (!ds.length) return null; const keys = Object.keys(ds[0]); let kc = ''; for (const k of keys) { if (!/(_ID|^ID|_KEY|_NO|_SEQ)$/i.test(k) || names.includes(k)) continue; const vs = ds.map(d => d[k] == null ? '' : String(d[k])); if (vs.every(v => v !== '') && new Set(vs).size === vs.length) { kc = k; break; } } const rest = keys.filter(k => !names.includes(k) && !/(DATE|_BY|_NAME|_NM|_DESC|_DESCRIPTION|CRUD_TYPE)$/i.test(k)).sort(); const keyOf = d => kc ? String(d[kc]) : rest.map(k => d[k] == null ? '' : String(d[k])).join('|'); const o = {}; for (const n of names) { o[n] = {}; for (const d of ds) o[n][keyOf(d)] = d[n] == null ? '' : String(d[n]); } return { o, kc: kc || ('묶음(' + rest.join('+') + ')') }; })()`).catch(() => null) as { o: Record<string, Record<string, string>>; kc: string } | null;
              if (nv) { out[code].nameVals = nv.o; out[code].nameKey = nv.kc; } } }
        } catch (e) { const seen = await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => (b as HTMLElement).offsetParent !== null).slice(0, 25).map(b => `${b.id || ''}:${((b as HTMLElement).innerText || '').trim().slice(0, 12)}`)).catch(() => [] as string[]); await p.screenshot({ path: path.join(process.env.E2E_RESULTS || path.join(ROOT, 'Doc', 'verify', ID), `lang_fail_${code}.png`) }).catch(() => undefined); out[code] = { why: `${String((e as Error).message || e).slice(0, 300)} · 원래 언어 표시 '${orig}' · 보이는 버튼 ${seen.join(' | ')}`.slice(0, 900) }; }
      }
    } finally {
      if (origCode) await pick1(origCode, orig).catch(() => undefined); // 계정 언어 원복
      if (LA) { const now = await leaveLangAccount(nscm, LA, origCode, orig, ACCOUNT); if (now !== orig) console.warn(`[언어 원복 실패] ${LA.user} ${orig} → ${now}`); }
      else { const now = ((await langBtn.innerText().catch(() => '')) || '').trim(); if (now !== orig) console.warn(`[언어 원복 실패] ${orig} → ${now}`); langRestored(now); // T251
      releaseLang(); } // T189
      fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(out));
    }
  });

  test('병합 셀 입력·Delete·원값 복원(H3·F5·D1·F3)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (병합 셀 입력|병합 셀 붙여넣기|병합 셀 Delete 범위|입력 중 병합 해제|계층 병합 중간 미병합|원값 복원 상태 해제)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify 병합 셀'; const p = nscm.page; const CTL = probe.CTL_SRC; const of = (re: RegExp) => rs.find(y => re.test(y.target));
    const say = (x: Record<string, string> | undefined, j: { result: Res['result']; why: string }) => { if (x) put(x.row_id, j.result, j.why, TAG); };
    const fresh = async () => { const r = await nscm.openScreen(ID); if (!r.authorized) return false; await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined); return true; };
    const tF0 = Date.now(); if (!(await fresh())) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    { const fMs = Date.now() - tF0; const lim = Math.min(1_500_000, 420_000 + 5 * fMs); test.setTimeout(lim); if (fMs > 40_000) console.log(`[병합 셀] ${ID} 화면 열기+조회 ${Math.round(fMs / 1000)}초 — 테스트 제한 ${Math.round(lim / 1000)}초로 늘림(T255 · 이 테스트는 화면을 최대 5번 다시 연다)`); }
    // 시험은 저장하지 않는다 — 값은 화면에서만 바꾸고 매번 다시 연다
    // 2026-11-06(SCP0084 조치 필요 4번 허위 FAIL · 사용자 확인 '정상 세로 병합'): 계층 병합 = AS-IS SmartColMerge(Restricted) — 왼쪽에 병합되지 않는 칸
    //   (빈 값 · 병합 제외 칸 MEMO 등)이 끼면 그 뒤 칸은 나뉘는 것이 정상이다. 종전 스캔은 병합 제외 칸·빈 값 칸을 건너뛰고 계속 봐서
    //   'MDM_NICK_NAME 중간 미병합' 으로 오판 → 병합이 시작된 뒤 병합 안 되는 칸(병합 제외·빈 값)을 만나면 그 행 쌍 검사를 끝낸다.
    const scan = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return { ranges: [], checked: 0, bad: [] }; const vis = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.binding && x.visible !== false && !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) vis.push(i); } const N = Math.min(c.rows.length, 400); const ranges = []; const seen = new Set(); for (const i of vis) for (let r = 0; r < N; r++) { const m = c.getMergedRange(c.cells, r, i); if (m && m.rowSpan > 1 && m.row === r && !seen.has(i)) { seen.add(i); ranges.push({ b: String(c.columns[i].binding), row: r, span: m.rowSpan, map: !!c.columns[i].dataMap, num: c.columns[i].dataType === 2 }); } } const mc = new Set(vis.filter(i => seen.has(i) || c.columns[i].allowMerging)); let checked = 0; const bad = []; for (let r = 0; r + 1 < N; r++) { let started = false; for (const i of vis) { const a = String(c.getCellData(r, i, false) ?? ''), d = String(c.getCellData(r + 1, i, false) ?? ''); if (a !== d) break; if (!mc.has(i)) { if (started) break; continue; } const m = c.getMergedRange(c.cells, r, i); const on = !!m && m.row <= r && m.row + m.rowSpan > r + 1; if (on) { if (!started) checked++; started = true; continue; } if (a === '') break; if (started) { bad.push('r' + r + ' ' + c.columns[i].binding + "='" + a + "'"); break; } } } return { ranges, checked, bad }; })()`).catch(() => ({ ranges: [], checked: 0, bad: [] })) as { ranges: { b: string; row: number; span: number; map: boolean; num: boolean }[]; checked: number; bad: string[] };
    say(of(/계층 병합 중간 미병합$/), judgeHierMerge(scan));
    const dispOf = (row: number, b: string) => p.evaluate(`(() => { const c = ${CTL}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); return col ? String(c.getCellData(${row}, col.index, true) ?? '') : ''; })()`).catch(() => '') as Promise<string>;
    const spanOf = (row: number, b: string) => p.evaluate(`(() => { const c = ${CTL}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); if (!col) return 0; const m = c.getMergedRange(c.cells, ${row}, col.index); return m ? m.rowSpan : 1; })()`).catch(() => 0) as Promise<number>;
    const crudOf = (row: number) => p.evaluate(`(() => { const c = ${CTL}; const d = c && c.rows[${row}] && c.rows[${row}].dataItem; return d ? String(d.CRUD_TYPE || '') : ''; })()`).catch(() => '') as Promise<string>;
    const itemOf = (row: number) => p.evaluate(`(() => { const c = ${CTL}; const d = c && c.rows[${row}] && c.rows[${row}].dataItem; return d ? JSON.parse(JSON.stringify(d)) : {}; })()`).catch(() => ({})) as Promise<Record<string, unknown>>;
    const rangeVals = (row: number, n: number, b: string) => p.evaluate(`(() => { const c = ${CTL}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); if (!col) return []; const o = {}; for (let r = ${row}; r < ${row} + ${n}; r++) { const v = String(c.getCellData(r, col.index, true) ?? ''); o[v] = (o[v] || 0) + 1; } return Object.entries(o).map(([k, v]) => k + ' ' + v + '행'); })()`).catch(() => [] as string[]) as Promise<string[]>;
    const reveal = (row: number, b: string) => p.evaluate(`(() => { const c = ${CTL}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); if (col) c.scrollIntoView(${row}, col.index); })()`).catch(() => undefined);
    const otherVal = async (row: number, q: { b: string; map: boolean; num: boolean }, cur: string) => { if (q.map) { const cs = ((await probe.candidates(p, row, q.b)) || []).map(t => (t || '').trim()).filter(t => t && t !== cur); return cs[0] || ''; } if (q.num) { const n = Number(cur.replace(/,/g, '')); return Number.isFinite(n) ? String(n + 1) : '1'; } return `${cur}X`; };
    // 원값 복원(EG219) — 병합 아닌 기존 행 편집 칸
    const rR = of(/원값 복원 상태 해제$/); if (rR) { const ex = await probe.findRow(p, 'existing'); let done = false; if (ex) { const cols = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && x.binding && !x.isReadOnly && !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) { const m = c.getMergedRange(c.cells, ${ex.row}, i); o.push({ b: String(x.binding), map: !!x.dataMap, num: x.dataType === 2, mg: !!m && m.rowSpan > 1 }); } } return o.sort((u, v) => Number(u.mg) - Number(v.mg)); })()`).catch(() => []) as { b: string; map: boolean; num: boolean }[];
        for (const q of cols.slice(0, 30)) { if (!(await probe.editable(p, ex.row, q.b))) continue; const v0 = await dispOf(ex.row, q.b); if (!v0.trim()) continue; const item0 = await itemOf(ex.row); const nv = await otherVal(ex.row, q, v0); if (!nv) continue; await probe.setByEditor(p, ex.row, q.b, nv).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); let v1 = await dispOf(ex.row, q.b); /* 2026-11-20 T446(SCP0028 V-4b34e536 'LOT_SIZE 값 변경이 안 됨'): 숫자 칸은 편집기 주입이 안 먹을 때가 있다 → 사용자와 같은 키보드 입력(typeCell)으로 한 번 더 */ if (v1.replace(/,/g, '').trim() === v0.replace(/,/g, '').trim()) { await typeCell(nscm, ex.row, q.b, nv).catch(() => undefined); await p.waitForTimeout(300); await nscm.clearDialogs(); v1 = await dispOf(ex.row, q.b); } const crud1 = await crudOf(ex.row); await probe.setByEditor(p, ex.row, q.b, v0).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); let v2 = await dispOf(ex.row, q.b); if (v2.replace(/,/g, '').trim() !== v0.replace(/,/g, '').trim()) { await typeCell(nscm, ex.row, q.b, v0).catch(() => undefined); await p.waitForTimeout(300); await nscm.clearDialogs(); v2 = await dispOf(ex.row, q.b); } /* T446 원복도 같은 방식 */ const crud2 = await crudOf(ex.row); const item2 = await itemOf(ex.row); const diff = Object.keys(item2).filter(k => k !== 'CRUD_TYPE' && String(item0[k] ?? '') !== String(item2[k] ?? '')).map(k => `${k} '${item0[k] ?? ''}'→'${item2[k] ?? ''}'`); say(rR, judgeRestore({ b: q.b, v0, v1, v2, crud1, crud2, diff })); done = true; break; } }
      if (!done) put(rR.row_id, 'NA', ex ? '값 있는 편집 가능 칸 없음 — 수정 기능 없는 화면' : '기존 행 없음', TAG); }
    // 병합 칸 입력(EG099)·붙여넣기(EG203) — 편집 가능한 병합 칸
    const rI = of(/병합 셀 입력$/), rP = of(/병합 셀 붙여넣기$/); await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    // 2026-11-10 T225(SSP0021 '병합 셀' 테스트 420s 초과 2회 · probe.editable 반복 중 종료): 병합 범위 전부(400행 × 표시 컬럼)를 편집기 열기로 검사했다 —
    //   컬럼별 편집 가능 여부는 같은 컬럼 범위에서 대개 같다 → 컬럼마다 처음 범위 1개 · 최대 40개 · 90초 안에서만 찾고 못 찾으면 종전대로 '편집 가능 병합 범위 없음' 경로
    let erMemo: (typeof scan.ranges)[number] | null | undefined; const editRange = async () => { if (erMemo !== undefined) return erMemo; erMemo = await editRange0(); return erMemo; }; /* 같은 스캔 결과 — 하위 시험마다 다시 찾지 않음 */
    const editRange0 = async () => { const t1 = Date.now(); const seenB = new Set<string>(); let n = 0; for (const q of scan.ranges) { if (seenB.has(q.b)) continue; seenB.add(q.b); if (++n > 40 || Date.now() - t1 > 90_000) break; if (await probe.editable(p, q.row, q.b)) return q; } return null; };
    for (const [x, how] of [[rI, '더블클릭 입력'], [rP, '붙여넣기']] as const) { if (!x) continue; if (!(await fresh())) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); continue; } const q = await editRange(); if (!q) { put(x.row_id, 'NA', scan.ranges.length ? `병합 칸 ${scan.ranges.map(z => z.b).slice(0, 5).join(',')} 전부 편집 불가` : '조회 결과에 병합 칸 없음', TAG); continue; }
      const before = await dispOf(q.row, q.b); const want = await otherVal(q.row, q, before); const span0 = await spanOf(q.row, q.b); if (!want) { say(x, judgeMergeInput({ how, b: q.b, opened: false, want, before, after: before, span0, span1: span0, why: '다른 후보 값 없음' })); continue; }
      await reveal(q.row, q.b); await p.waitForTimeout(300); const ce = await probe.cellCenter(p, q.row, q.b); if (!ce) { say(x, judgeMergeInput({ how, b: q.b, opened: false, want, before, after: before, span0, span1: span0, why: '칸 좌표 없음' })); continue; } let opened = false; let edVal = '';
      if (how === '더블클릭 입력') { await p.mouse.dblclick(ce.x, ce.y); await p.waitForTimeout(500); opened = await p.evaluate(`(() => { const c = ${CTL}; return !!(c && c.activeEditor); })()`).catch(() => false) as boolean; if (opened) { await p.keyboard.press('Control+A'); await p.keyboard.type(want, { delay: 20 }); await p.waitForTimeout(300); edVal = await p.evaluate(`(() => { const c = ${CTL}; const e = c && c.activeEditor; const s = c && c.selection; return (e ? String(e.value) : '') + ' @행' + (s ? s.row : '?'); })()`).catch(() => '') as string; await p.keyboard.press('Enter'); } }
      else { await p.mouse.click(ce.x, ce.y); await p.waitForTimeout(300); opened = await probe.pasteText(p, q.row, q.b, want).catch(() => false); await p.waitForTimeout(500); if ((await dispOf(q.row, q.b)).trim() !== want.trim()) edVal = await probe.pasteDebug(p, q.row, q.b, want).catch(e => String(e).slice(0, 100)); }
      await p.waitForTimeout(800); const alert = (await p.locator('[role="dialog"], [role="alertdialog"]').first().innerText({ timeout: 500 }).catch(() => '')).replace(/\s+/g, ' ').slice(0, 60); await nscm.clearDialogs(); const after = await dispOf(q.row, q.b); const span1 = await spanOf(q.row, q.b); const vals = await rangeVals(q.row, span0, q.b); let ctrlOk: boolean | undefined; let ctrlName = '편집기 직접 입력'; const same = (u: string) => u.replace(/,/g, '').trim() === want.replace(/,/g, '').trim(); if (!same(after)) { if (how === '붙여넣기') { ctrlName = '신규 행(병합 아닌 칸) 붙여넣기'; if (await nscm.subButtonVisible('Insert')) { await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); const nr = await probe.findRow(p, 'new'); const cn = nr && await probe.cellCenter(p, nr.row, q.b); if (nr && cn) { await p.mouse.click(cn.x, cn.y); await p.waitForTimeout(300); await probe.pasteText(p, nr.row, q.b, want).catch(() => false); await p.waitForTimeout(800); await nscm.clearDialogs(); ctrlOk = same(await dispOf(nr.row, q.b)); } } } else { await probe.setByEditor(p, q.row, q.b, want).catch(() => false); await p.waitForTimeout(500); await nscm.clearDialogs(); ctrlOk = same(await dispOf(q.row, q.b)); } } say(x, judgeMergeInput({ how, b: q.b, opened, want, before, after, span0, span1, ctrlOk, ctrlName, note: [alert && `알림 '${alert}'`, `병합 범위 값 ${vals.join(', ')}`, edVal && `편집기 '${edVal}'`].filter(Boolean).join(' · ') })); }
    // 병합 칸 Delete 범위(EG317·EG215) — 서버 요청은 전부 막는다
    const rD = of(/병합 셀 Delete 범위$/); if (rD) { if (!(await fresh())) put(rD.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); else if (!(await nscm.subButtonVisible('Delete'))) put(rD.row_id, 'NA', 'Delete 버튼 비노출', TAG); else if (!scan.ranges.length) put(rD.row_id, 'NA', '조회 결과에 병합 칸 없음', TAG); else { const q = scan.ranges[0]; const span = await spanOf(q.row, q.b); await reveal(q.row, q.b); await p.waitForTimeout(300); const ce = await probe.cellCenter(p, q.row, q.b); if (!ce) say(rD, judgeMergeDelete({ b: q.b, cruds: [], outD: 0, posts: 0, why: '칸 좌표 없음' })); else { await p.mouse.click(ce.x, ce.y); await p.waitForTimeout(300); const blk = await probe.blockWrites(p); const snap = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let r = ${q.row}; r < ${q.row + span}; r++) { const d = c.rows[r] && c.rows[r].dataItem; o.push(d ? JSON.stringify(d) : ''); } return o; })()`).catch(() => [] as string[]) as string[]; await (await nscm.toolbarButton('Delete')).click({ timeout: 10_000 }).catch(() => undefined); /* T440 툴바 Delete(F9) — 화면 단추 'Delete'(일괄삭제 팝업) 아님 */ await p.waitForTimeout(800); const alert = await p.locator('[role="dialog"], [role="alertdialog"]').first().innerText({ timeout: 500 }).catch(() => ''); await nscm.clearDialogs(); await p.waitForTimeout(500); const st = await p.evaluate(`(() => { const c = ${CTL}; const L = ${q.row}, H = ${q.row + span}; const S = ${JSON.stringify(snap)}; const cruds = []; let outD = 0; let toggled = 0; const keys = new Set(); for (let r = 0; r < c.rows.length; r++) { const d = c.rows[r].dataItem; const v = d ? String(d.CRUD_TYPE || '') : ''; if (r >= L && r < H) { cruds.push(v); const o = S[r - L] ? JSON.parse(S[r - L]) : null; if (o && d) { let ch = false; for (const k of Object.keys(d)) if (k !== 'CRUD_TYPE' && String(o[k] ?? '') !== String(d[k] ?? '')) { ch = true; keys.add(k); } if (ch) toggled++; } } else if (v === 'D') outD++; } return { cruds, outD, toggled, keys: [...keys].slice(0, 5) }; })()`).catch(() => ({ cruds: [], outD: 0, toggled: 0, keys: [] })) as { cruds: string[]; outD: number; toggled: number; keys: string[] }; await blk.off(); say(rD, judgeMergeDelete({ b: q.b, ...st, posts: blk.st.n, alert: alert.replace(/\s+/g, ' ').slice(0, 60), asisNoDelete: asisNoDeleteAt(), asisNewOnly: (() => { const z = asisDeleteNewOnly(ACTS); return z.newOnly ? z.ref : ''; })() })); } } }
    // 입력 중 병합 해제(EG314) — 신규 행에 옆 행과 같은 값
    const rN = of(/입력 중 병합 해제$/); if (rN) { if (!(await fresh())) put(rN.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); else if (!(await nscm.subButtonVisible('Insert'))) put(rN.row_id, 'NA', 'Insert 버튼 비노출', TAG); else if (!scan.ranges.length) put(rN.row_id, 'NA', '조회 결과에 병합 칸 없음', TAG); else { await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); const nr = await probe.findRow(p, 'new'); if (!nr) say(rN, judgeNewRowMerge({ b: scan.ranges[0].b, same: false, span: 0, why: 'Insert 뒤 신규 행 없음' })); else { const res = await p.evaluate(`(() => { const c = ${CTL}; const row = ${nr.row}; const near = row > 0 && c.rows[row - 1].dataItem && c.rows[row - 1].dataItem.CRUD_TYPE !== 'I' ? row - 1 : row + 1; const nb = c.rows[near] && c.rows[near].dataItem; const d = c.rows[row].dataItem; if (!d) return null; if (!nb) return { only: c.rows.length }; const bs = ${JSON.stringify(scan.ranges.map(z => z.b))}; for (const b of bs) d[b] = nb[b]; c.invalidate(); const out = []; for (const b of bs) { const col = c.columns.getColumn(b); if (!col) continue; const m = c.getMergedRange(c.cells, row, col.index); out.push({ b, same: String(d[b] ?? '') !== '' && String(d[b] ?? '') === String(nb[b] ?? ''), span: m ? m.rowSpan : 1, nb: String(nb[b] ?? ''), near }); } return out; })()`).catch(() => null) as { b: string; same: boolean; span: number; nb: string; near: number }[] | { only: number } | null; if (res && !Array.isArray(res)) { put(rN.row_id, 'NA', `Insert 뒤 그리드 ${res.only}행 — 옆에 기존 행 없는 입력 전용 그리드, 병합 대상 없음`, TAG); return; } if (res && res.length && res.every(z => !z.nb)) { put(rN.row_id, 'NA', `신규 행 r${nr.row} 옆 행 r${res[0].near} 값 없음 — 병합될 기존 데이터가 맞닿지 않음`, TAG); return; } const hit = (res || []).filter(z => z.same); const worst = hit.find(z => z.span > 1) || hit[0]; say(rN, judgeNewRowMerge(worst || { b: scan.ranges[0].b, same: false, span: 0, why: '그리드 읽기 실패' })); } } }
  });

  test('텍스트 부분 삭제·Insert 행 Div 변경(E6·D1)', async ({ nscm }) => {
    const rT = pick(y => y.source === 'RULE_SCREEN' && / 텍스트 부분 선택 삭제$/.test(y.target))[0]; const rD = pick(y => y.source === 'RULE_SCREEN' && / Insert 행 Div 변경 후보$/.test(y.target))[0]; if (!rT && !rD) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 입력 조작'; const p = nscm.page; const CTL = probe.CTL_SRC; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of [rT, rD]) if (x) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    if (rT) { await nscm.expandSearchArea().catch(() => undefined); const full = 'ABCDEF', want = 'ADEF'; const out: { result: Res['result']; why: string }[] = []; const boxes = p.locator('[class*="_formItem_"] input[type="text"]:not([readonly]):not([disabled]):not([role="combobox"])'); let box = boxes.first(); let found = false; const nBox = await boxes.count().catch(() => 0); for (let k = 0; k < nBox && !found; k++) { const q = boxes.nth(k); if (!(await q.isVisible().catch(() => false))) continue; await q.fill(full).catch(() => undefined); if ((await q.inputValue().catch(() => '')) === full) { box = q; found = true; } else await q.fill('').catch(() => undefined); } /* 날짜 마스크 칸은 글자가 안 들어가 대상이 아니다 */ if (!found) put(rT.row_id, 'NA', `글자 입력되는 텍스트 조회조건 없음(입력칸 ${nBox}개)`, TAG); else { for (const key of ['Delete', 'Backspace']) { await box.fill(full).catch(() => undefined); await box.focus().catch(() => undefined); await box.evaluate(e => (e as HTMLInputElement).setSelectionRange(1, 3)).catch(() => undefined); await p.keyboard.press(key); await p.waitForTimeout(150); out.push(judgeTextDelete({ where: '텍스트 조건', key, full, want, got: await box.inputValue().catch(() => '') })); } await box.fill('').catch(() => undefined); const bad = out.find(z => z.result !== 'PASS'); put(rT.row_id, bad ? bad.result : 'PASS', out.map(z => z.why).join(' / '), TAG); } }
    if (!rD) return; await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); if (!(await nscm.subButtonVisible('Insert'))) { put(rD.row_id, 'NA', 'Insert 버튼 비노출', TAG); return; }
    await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); const nr = await probe.findRow(p, 'new'); const fail = (why: string) => { const j = judgeDivCands({ divEditable: false, divs: [], changed: [], same: [], why }); put(rD.row_id, j.result, j.why, TAG); }; if (!nr) { fail('Insert 뒤 신규 행 없음'); return; }
    const cols = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && x.binding) o.push(String(x.binding)); } return o; })()`).catch(() => []) as string[]; const dv = cols.find(b => /^DIV(ISION)?(_ID|_CD|_CODE|_NAME)?$/i.test(b)); if (!dv) { put(rD.row_id, 'NA', 'Insert 행에 Division 칸 없음', TAG); return; }
    // AS-IS 신규행 Division 편집 기대 — edit_expect.csv(facts_lockrules) new_row(Y/N) 또는 RULES 를 로그인 계정 그룹·조회 Division 으로 계산
    const asisDiv = (() => { try { const ee = parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'), 'utf8').replace(/^﻿/, '')).find(z => (z.column || '').toUpperCase() === dv.toUpperCase() && !z.control); if (!ee) return null; if (ee.new_row === 'Y' || ee.new_row === 'N') return { editable: ee.new_row === 'Y', by: `edit_expect 신규행 ${ee.new_row} · ${ee.ref || ''}`.slice(0, 160) }; const rules = parseRules(ee.new_row_cond || ''); if (!rules) return null; const ac = loadAccountCtx(ID); if (ac.unknown) return null; const ev = evalRules(rules, { group: ac.group, admin: ac.admin, div: '', self: dv, col: () => null }); return 'error' in ev ? null : { editable: ev.editable, by: `${ev.by} · 계정 ${ac.account} 그룹 ${ac.group.join('/')}`.slice(0, 200) }; } catch { return null; } })();
    const divEditable = !!(await probe.editable(p, nr.row, dv)); const divs = ((await probe.candidates(p, nr.row, dv)) || []).map(t => (t || '').trim()).filter(Boolean).slice(0, 2); if (!divEditable || divs.length < 2) { const j = judgeDivCands({ divEditable, divs, changed: [], same: [], asis: asisDiv }); put(rD.row_id, j.result, j.why, TAG); return; }
    const snap = async () => { const o: Record<string, string> = {}; for (const b of cols) { if (b === dv) continue; if (!(await probe.editable(p, nr.row, b))) continue; o[b] = ((await probe.candidates(p, nr.row, b)) || []).join('|'); } return o; };
    await probe.setByEditor(p, nr.row, dv, divs[0]).catch(() => false); await p.waitForTimeout(800); await nscm.clearDialogs(); const a = await snap(); await probe.setByEditor(p, nr.row, dv, divs[1]).catch(() => false); await p.waitForTimeout(800); await nscm.clearDialogs(); const b = await snap(); const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]; const j = judgeDivCands({ divEditable, divs, changed: keys.filter(k => a[k] !== b[k]), same: keys.filter(k => a[k] === b[k]) }); put(rD.row_id, j.result, j.why, TAG);
  });

  test('조회 전 합계·기간 이상값·정렬 Copy(A10·N1·K1)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (조회 전 합계 행|기간 칸 이상값|정렬 상태 Copy·Hide)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 표시 묶음2'; const p = nscm.page; const CTL = probe.CTL_SRC; const of = (re: RegExp) => rs.find(y => re.test(y.target)); const say = (x: Record<string, string> | undefined, j: { result: Res['result']; why: string }) => { if (x) put(x.row_id, j.result, j.why, TAG); };
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    const gridInfo = () => p.evaluate(`(() => { const c = ${CTL}; return c ? { rows: c.rows.length, foot: c.columnFooters ? c.columnFooters.rows.length : 0 } : null; })()`).catch(() => null) as Promise<{ rows: number; foot: number } | null>; await p.waitForTimeout(1_000); const g0 = await gridInfo();
    await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await p.waitForTimeout(500); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined); const g1 = await gridInfo();
    say(of(/조회 전 합계 행$/), g0 && g1 ? judgeSumBefore({ rows0: g0.rows, foot0: g0.foot, rows1: g1.rows, foot1: g1.foot }) : judgeSumBefore({ rows0: 0, foot0: 0, rows1: 0, foot1: 0, why: '진입 직후 그리드를 못 찾음' }));
    const sw = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return { cols: [], vals: [] }; const cols = []; const vals = []; const N = Math.min(c.rows.length, 2000); for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; const b = String(x.binding || ''); if (x.visible === false) continue; const dyn = /^[WMDY]?_?(\\d{6}|\\d{8})$/.exec(b); if (dyn) { cols.push(b); vals.push('칸이름=' + dyn[1]); continue; } if (!/(DATE|MONTH|WEEK|PERIOD|YYYYMM|_DT$|_YM$)/i.test(b)) continue; cols.push(b); for (let r = 0; r < N; r++) { const raw = c.getCellData(r, i, false); if (raw instanceof Date) { vals.push(b + '=' + (raw.getFullYear() * 10000 + (raw.getMonth() + 1) * 100 + raw.getDate())); continue; } const t0 = String(raw ?? '').trim(); const v = (/^\\d{4}[-./]\\d{2}[-./]\\d{2}/.test(t0) ? t0.slice(0, 10) : t0).replace(/[-./]/g, ''); if (/^\\d{6}$|^\\d{8}$/.test(v)) vals.push(b + '=' + v); } } return { cols, vals }; })()`).catch(() => ({ cols: [], vals: [] })) as { cols: string[]; vals: string[] };
    say(of(/기간 칸 이상값$/), judgePeriodSweep({ cols: sw.cols, checked: sw.vals.length, bad: [...new Set(sw.vals.filter(v => { const [k0, v0] = v.split('='); return k0 === '칸이름' ? badPeriodName(v0) : badPeriod(v0); }))] }));
    const rC = of(/정렬 상태 Copy·Hide$/); if (!rC) return; const fail = (why: string) => say(rC, judgeSortedCopyHide({ sorted: false, want: '', clip: '', hideMenu: false, hidden: false, why }));
    const h = await p.evaluate(`(() => { const c = ${CTL}; if (!c || c.rows.length < 2) return null; const vis = [...Array(c.columns.length).keys()].filter(i => c.columns[i].visible !== false && c.columns[i].binding && c.columns[i].renderWidth > 20 && !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(c.columns[i].binding)); const idx = vis.find(i => { const m = c.getMergedRange(c.cells, 0, i); return c.columns[i].allowSorting !== false && (!m || m.rowSpan <= 1); }) ?? vis[0]; if (idx == null) return null; c.scrollIntoView(0, idx); const col = c.columns[idx]; const rect = c.columnHeaders.getCellBoundingRect(c.columnHeaders.rows.length - 1, idx); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, b: String(col.binding) }; })()`).catch(() => null) as { x: number; y: number; b: string } | null; if (!h) { fail('정렬할 칸 없음'); return; }
    const ce0 = await probe.cellCenter(p, 0, h.b); if (ce0) await p.mouse.click(ce0.x, ce0.y); await p.waitForTimeout(300); await p.keyboard.press('F3'); await p.waitForTimeout(500); await nscm.clearDialogs(); await p.mouse.click(h.x, h.y); await p.waitForTimeout(800); await nscm.clearDialogs(); const isSorted = () => p.evaluate(`(() => { const c = ${CTL}; const v = c && c.collectionView; return !!v && v.sortDescriptions.length > 0; })()`).catch(() => false) as Promise<boolean>; if (!(await isSorted())) { fail(`헤더 ${h.b} 클릭으로 정렬 안 됨`); return; }
    const want = await p.evaluate(`(() => { const c = ${CTL}; const col = c.columns.getColumn(${JSON.stringify(h.b)}); return String(c.getCellData(0, col.index, true) ?? ''); })()`).catch(() => '') as string; const ce = await probe.cellCenter(p, 0, h.b); if (!ce) { fail('칸 좌표 없음'); return; } await p.mouse.click(ce.x, ce.y); await p.waitForTimeout(200); await p.evaluate("navigator.clipboard.writeText('__K1__')").catch(() => undefined); await p.keyboard.press('Control+C'); await p.waitForTimeout(400); const clip = String(await p.evaluate('navigator.clipboard.readText()').catch(() => '') ?? '');
    await p.mouse.click(ce.x, ce.y, { button: 'right' }); await p.waitForTimeout(400); const hide = p.locator('button', { hasText: /^Hide$/ }).first(); const hideMenu = await hide.isVisible().catch(() => false); let hidden = false; if (hideMenu) { await hide.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); hidden = await p.evaluate(`(() => { const c = ${CTL}; const col = c.columns.getColumn(${JSON.stringify(h.b)}); return !!col && col.visible === false; })()`).catch(() => false) as boolean; } else await p.keyboard.press('Escape').catch(() => undefined);
    say(rC, judgeSortedCopyHide({ sorted: await isSorted(), want, clip, hideMenu, hidden }));
  });

  test('레이아웃·조회 묶음(H4·N1·G1·L2)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (헤더 높이 유지|불필요 스크롤|헤더 글자 잘림|조건 후보 기호 일색|ALL 상태 조회|조건 입력 중 재렌더|칸 폭 메타)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify 레이아웃 묶음'; const p = nscm.page; const CTL = probe.CTL_SRC; const of = (re: RegExp) => rs.find(y => re.test(y.target)); const say = (x: Record<string, string> | undefined, j: { result: Res['result']; why: string }) => { if (x) put(x.row_id, j.result, j.why, TAG); };
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await p.waitForTimeout(800);
    const hdrH = () => p.evaluate(`(() => { const c = ${CTL}; return c && c.columnHeaders ? Number(c.columnHeaders.height || 0) : 0; })()`).catch(() => 0) as Promise<number>; const steps: { name: string; h: number; cols?: number }[] = [{ name: '조회 전', h: await hdrH(), cols: (await probe.allBindings(p).catch(() => null) || []).length }];
    // 조회조건 콤보 후보 — 보이는 콤보만 · Division 은 후보가 있어야 다음 시험이 된다
    const fields: { name: string; opts: string[] }[] = []; const items = p.locator('[class*="_formItem_"]'); const nI = await items.count().catch(() => 0); const allFields: string[] = [];
    for (let i = 0; i < Math.min(nI, 14); i++) { const it = items.nth(i); const cb = it.locator('[role="combobox"]').first(); if (!(await cb.isVisible().catch(() => false))) continue; const name = ((await it.locator('label').first().innerText({ timeout: 500 }).catch(() => '')) || `조건${i}`).replace(/\s+/g, ' ').trim(); const cur = (await cb.inputValue().catch(() => '')) || (await cb.getAttribute('placeholder').catch(() => '')) || ''; const curAll = ((await it.innerText().catch(() => '')) || '').split(/\n/).map(t => t.trim()); if (/^(select\s*)?all$/i.test(cur.trim()) || curAll.some(t => /^(select\s*)?all$/i.test(t))) allFields.push(name); await cb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(350); const opts = (await p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]').allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(t => t && !/^(select\s*)?all$/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150); fields.push({ name, opts }); }
    say(of(/조건 후보 기호 일색$/), judgeCandDash({ fields }));
    // ALL 조회(EG254·EG263) — 기본 조회가 ALL 조건을 안고 간다
    const before = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await p.waitForTimeout(500); const dialog = ((await p.locator('[role="dialog"], [role="alertdialog"]').first().innerText({ timeout: 500 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim(); await nscm.clearDialogs(); const rows = await probe.rowCount(p); say(of(/ALL 상태 조회$/), judgeAllSearch({ allFields, sent: nscm.calls.length > before, dialog, rows })); steps.push({ name: '조회 뒤', h: await hdrH(), cols: (await probe.allBindings(p).catch(() => null) || []).length });
    // 스크롤·헤더 잘림 — 조회 뒤 레이아웃 · T791 0행이면 행이 나오는 조건으로 다시 조회한 뒤 잰다
    let rowsL = rows; if (rowsL <= 0) { await ensureRows(nscm, 3, ID).catch(() => undefined); await nscm.clearDialogs(); rowsL = await probe.rowCount(p); }
    const lay = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return null; const host = c.hostElement; const de = document.documentElement; const page = de.scrollHeight > de.clientHeight + 2; const nested = []; for (let e = host.parentElement; e && e !== document.body; e = e.parentElement) { const st = getComputedStyle(e); if (/(auto|scroll)/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 2) nested.push((e.className && String(e.className).slice(0, 40)) || e.tagName); } const clipped = []; let seen = 0; const hr = c.columnHeaders.rows.length - 1; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding) continue; const el = c.columnHeaders.getCellElement(hr, i); if (!el) continue; seen++; const inner = el.querySelector('.wj-elem-collapse, div, span') || el; if (el.scrollWidth > el.clientWidth + 1 || inner.scrollWidth > el.clientWidth + 1) clipped.push(String(x.binding) + '(글자 ' + Math.max(el.scrollWidth, inner.scrollWidth) + ' > 칸 ' + el.clientWidth + 'px)'); } return { page, nested, seen, clipped }; })()`).catch(() => null) as { page: boolean; nested: string[]; seen: number; clipped: string[] } | null;
    say(of(/불필요 스크롤$/), judgeScroll({ page: !!lay?.page, nested: lay?.nested || [], rows: rowsL })); say(of(/헤더 글자 잘림$/), judgeHeaderFit({ seen: lay?.seen || 0, clipped: lay?.clipped || [] }));
    // 칸 폭 = 메타(EG354)
    { const rW = of(/칸 폭 메타$/); if (rW) { let personal = -1; try { personal = Number(execFileSync('python', ['-c', `import sys;sys.path.insert(0,r'${path.join(ROOT, 'tools', 'DbConn')}');from dbconn import connect\ncx=connect('tobe');c=cx.cursor();c.execute("select count(*) from SCM_MGR.SCM_MST_TITLESET_USER where lower(user_id)=:1 and program_id=:2",['${ACCOUNT}','${ID}']);print(c.fetchone()[0])`], { encoding: 'utf8', timeout: 60_000 }).trim()); } catch { personal = -1; } const metaW = new Map<string, number[]>(); for (const z of parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'tobefacts', 'db', 'sheet_columns.csv'), 'utf8'))) { if ((z.program_id || '').toUpperCase() !== ID || !(Number(z.column_width) > 0)) continue; const k = String(z.column_name).toUpperCase(); metaW.set(k, [...(metaW.get(k) || []), Number(z.column_width)]); } const live = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && k.binding) o.push({ b: String(k.binding), w: Math.round(k.renderWidth) }); } return o; })()`).catch(() => []) as { b: string; w: number }[]; say(rW, judgeMetaWidth({ personal, cols: live.filter(z => metaW.has(z.b.toUpperCase())).map(z => ({ b: z.b, w: z.w, meta: (metaW.get(z.b.toUpperCase()) as number[]).reduce((m0, v) => (Math.abs(v - z.w) < Math.abs(m0 - z.w) ? v : m0)) /* 시트·Division 별 폭 중 가장 가까운 값 */ })) })); } }
    // 입력 중 재렌더(EG419) — 입력 없는 구간을 대조군으로
    const rT = of(/조건 입력 중 재렌더$/); if (rT) { const boxes = p.locator('[class*="_formItem_"] input[type="text"]:not([readonly]):not([disabled]):not([role="combobox"])'); let box = null; const nB = await boxes.count().catch(() => 0); for (let k = 0; k < nB && !box; k++) { const q = boxes.nth(k); if (!(await q.isVisible().catch(() => false))) continue; await q.fill('A').catch(() => undefined); if ((await q.inputValue().catch(() => '')) === 'A') box = q; await q.fill('').catch(() => undefined); }
      if (!box) say(rT, judgeTypingStable({ typed: false, idle: 0, typing: 0, moved: false })); else { await p.evaluate(`(() => { const c = ${CTL}; window.__mt = 0; window.__st0 = c.scrollPosition ? c.scrollPosition.y : 0; window.__mo = new MutationObserver(l => { window.__mt += l.length; }); window.__mo.observe(c.cells.hostElement, { childList: true, subtree: true }); })()`).catch(() => undefined); await box.focus().catch(() => undefined); await p.waitForTimeout(1_500); const idle = await p.evaluate('window.__mt').catch(() => 0) as number; await p.evaluate('window.__mt = 0').catch(() => undefined); await p.keyboard.type('ABCDE', { delay: 120 }); await p.waitForTimeout(600); const typing = await p.evaluate('window.__mt').catch(() => 0) as number; const moved = await p.evaluate(`(() => { const c = ${CTL}; window.__mo.disconnect(); return (c.scrollPosition ? c.scrollPosition.y : 0) !== window.__st0; })()`).catch(() => false) as boolean; await box.fill('').catch(() => undefined); say(rT, judgeTypingStable({ typed: true, idle, typing, moved })); } }
    // Division 전환 뒤 헤더 높이(EG325)
    const dvItem = p.locator('[class*="_formItem_"]').filter({ hasText: /^\*?\s*Div/ }).first(); const dvBox = dvItem.locator('[role="combobox"]').first(); if (await dvBox.isVisible().catch(() => false)) { await dvBox.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(350); const others = p.locator('.MuiAutocomplete-popper [role="option"], [role="listbox"] [role="option"]'); const cnt = await others.count().catch(() => 0); if (cnt > 1) { await others.nth(cnt - 1).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); await nscm.search().catch(() => undefined); await probe.waitRows(p, 90_000).catch(() => undefined); await p.waitForTimeout(500); await nscm.clearDialogs(); steps.push({ name: 'Div 전환 조회 뒤', h: await hdrH(), cols: (await probe.allBindings(p).catch(() => null) || []).length }); } else await p.keyboard.press('Escape').catch(() => undefined); }
    say(of(/헤더 높이 유지$/), judgeHeaderHeight({ steps }));
  });

  test('필터 항목·연속 조회 본문(K1·G6)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (필터 편집기 항목|연속 조회 본문)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify 필터·본문'; const p = nscm.page; const CTL = probe.CTL_SRC; const rF = rs.find(y => /필터 편집기 항목$/.test(y.target)); const rB = rs.find(y => /연속 조회 본문$/.test(y.target)); const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined);
    const searchBody = async () => { const n0 = nscm.calls.length; await nscm.search().catch(() => undefined); await probe.waitRows(p, 90_000).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(500); await nscm.clearDialogs(); const cs = nscm.calls.slice(n0).filter(z => z.body && /SEARCH|GET/i.test(z.btn || '')); const b = cs.sort((u, v) => (v.rows ?? 0) - (u.rows ?? 0))[0]; try { return b ? JSON.parse(b.body as string) as Record<string, unknown> : null; } catch { return null; } };
    const flat = (o: Record<string, unknown>) => { const f: Record<string, string> = {}; const walk = (x: unknown, pre: string) => { if (x && typeof x === 'object' && !Array.isArray(x)) for (const [k, v] of Object.entries(x)) walk(v, pre ? `${pre}.${k}` : k); else f[pre] = JSON.stringify(x); }; walk(o, ''); return f; }; const diff = (a: Record<string, string>, b: Record<string, string>) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]);
    const b0 = await searchBody(); if (rB) { const b1 = await searchBody(); let typed = false; let changed: string[] = []; const same = b0 && b1 ? diff(flat(b0), flat(b1)) : []; const boxes = p.locator('[class*="_formItem_"] input[type="text"]:not([readonly]):not([disabled]):not([role="combobox"])'); let box = null; const nB = await boxes.count().catch(() => 0); for (let k = 0; k < nB && !box; k++) { const q = boxes.nth(k); if (!(await q.isVisible().catch(() => false))) continue; await q.fill('E2E').catch(() => undefined); if ((await q.inputValue().catch(() => '')) === 'E2E') box = q; else await q.fill('').catch(() => undefined); } let sent2 = true; let boxLabel = ''; const req0 = (nscm as unknown as { requiredNotes?: string[] }).requiredNotes?.length || 0; let reqNote = ''; if (box && b1) { typed = true; boxLabel = ((await box.evaluate((e: Element) => ((e.closest('[class*="_formItem_"]') as HTMLElement | null)?.innerText || '').split(/\r?\n/)[0].trim()).catch(() => '')) as string); const b2 = await searchBody(); sent2 = !!b2; reqNote = ((nscm as unknown as { requiredNotes?: string[] }).requiredNotes || []).slice(req0).join(' | '); changed = b2 ? diff(flat(b1), flat(b2)) : []; await box.fill('').catch(() => undefined); await searchBody(); } const j = judgeBodyDiff({ sent: !!(b0 && b1), same, changed, typed, sent2, label: boxLabel, required: reqNote }); put(rB.row_id, j.result, j.why, TAG); }
    if (!rF) return; const fd = (why: string) => { const j = judgeFilterItems({ b: '', items: [], distinct: 0, blanksInGrid: false, why }); put(rF.row_id, j.result, j.why, TAG); }; if ((await probe.rowCount(p)) <= 0) await ensureRows(nscm, 3, ID).catch(() => undefined); /* T791 */ if ((await probe.rowCount(p)) <= 0) { fd('조회 0행'); return; }
    const pick1 = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && x.binding && x.renderWidth > 20 && !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) { const m = c.getMergedRange(c.cells, 0, i); if (!m || m.rowSpan <= 1) { const u = new Set(); for (let r = 0; r < c.rows.length; r++) u.add(String(c.getCellData(r, i, true) ?? '')); o.push({ b: String(x.binding), n: u.size }); } } } return o.sort((u, v) => v.n - u.n).map(z => z.b).slice(0, 6); })()`).catch(() => []) as string[]; if (!pick1.length) { fd('필터할 칸 없음'); return; } const b = pick1[0]; await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); c.scrollIntoView(0, k.index); })()`).catch(() => undefined); await p.waitForTimeout(300); const q = await probe.cellCenter(p, 0, b); if (!q) { fd('칸 좌표 없음'); return; } await p.mouse.click(q.x, q.y); await p.waitForTimeout(200); await p.keyboard.press('F4').catch(() => undefined); await p.waitForTimeout(900); await nscm.clearDialogs();
    const ic = await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); const hr = c.columnHeaders.rows.length - 1; const el = c.columnHeaders.getCellElement(hr, k.index); const ico = el && el.querySelector('.wj-elem-filter, .wj-glyph-filter'); if (!ico) return null; const r = ico.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`).catch(() => null) as { x: number; y: number } | null; if (!ic) { fd(`F4 뒤 ${b} 필터 아이콘 없음`); return; } await p.mouse.click(ic.x, ic.y); const editor = p.locator('.wj-columnfiltereditor').first(); if (!(await editor.waitFor({ state: 'visible', timeout: 8_000 }).then(() => true).catch(() => false))) { fd('필터 편집기가 안 열림'); return; } await p.waitForTimeout(500);
    const items = await p.evaluate(`(() => { const ed = document.querySelector('.wj-columnfiltereditor'); const lb = ed && ed.querySelector('.wj-listbox'); const ctl = lb && lb['$WJ-CTRL']; const src = ctl && ctl.collectionView ? ctl.collectionView.sourceCollection || ctl.collectionView.items : null; if (src && src.length != null) return Array.from(src).map(v => String((v && v.text != null ? v.text : v) ?? '')); return [...ed.querySelectorAll('.wj-listbox-item')].map(e => e.innerText.trim()); })()`).catch(() => []) as string[]; const gv = await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); const s = new Set(); let bl = false; for (let r = 0; r < c.rows.length; r++) { const t = String(c.getCellData(r, k.index, true) ?? '').trim(); if (t) s.add(t); else bl = true; } return { n: s.size, bl }; })()`).catch(() => ({ n: 0, bl: false })) as { n: number; bl: boolean }; const vals = items.filter(t => !/select all|전체 선택/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); const j = judgeFilterItems({ b, items: vals, distinct: gv.n, blanksInGrid: gv.bl }); put(rF.row_id, j.result, j.why, TAG);
  });

  test('조회조건 초기값·Division 변경 뒤 Version(G6)', async ({ nscm }) => {
    const rI = pick(y => y.source === 'RULE_SCREEN' && / 조회조건 초기값$/.test(y.target))[0]; const rV = pick(y => y.source === 'RULE_SCREEN' && / Division 변경 뒤 Version$/.test(y.target))[0]; if (!rI && !rV) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 조건 초기값'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of [rI, rV]) if (x) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await p.waitForTimeout(800);
    const OPT = '.MuiAutocomplete-popper [role="option"], [role="listbox"] [role="option"]'; const item = (re: RegExp) => p.locator('[class*="_formItem_"]').filter({ hasText: re }).first(); const valOf = async (it: ReturnType<typeof item>) => { const cb = it.locator('[role="combobox"], input').first(); const v = (await cb.inputValue().catch(() => '')) || ''; if (v.trim()) return v.trim(); const lines = ((await it.innerText().catch(() => '')) || '').split(/\n/).map(t => t.trim()).filter(Boolean); return lines.length > 1 ? lines[lines.length - 1] : ''; };
    const optsOf = async (it: ReturnType<typeof item>) => { const cb = it.locator('[role="combobox"]').first(); if (!(await cb.isVisible().catch(() => false))) return [] as string[]; await cb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); const o = (await p.locator(OPT).allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(t => t && !/^(select\s*)?all$/i.test(t)); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150); return o; };
    const dv = item(/^\*?\s*Div/); const hasDiv = await dv.isVisible().catch(() => false); const yr = item(/^\*?\s*Year/); const hasYear = await yr.isVisible().catch(() => false); const div0 = hasDiv ? await valOf(dv) : ''; const divCands = hasDiv ? await optsOf(dv) : [];
    if (rI) { const divAll = hasDiv && (await dv.locator('input[placeholder="ALL"]').count().catch(() => 0)) > 0; const j = judgeInitVals({ divAll, div: div0, divCands, year: hasYear ? await valOf(yr) : null, nowYear: String(new Date().getFullYear()), hasDiv }); put(rI.row_id, j.result, j.why, TAG); }
    if (!rV) return; const ver = item(/^\*?\s*(Version|Ver\.?)\b/); const hasVersion = await ver.isVisible().catch(() => false); if (!hasVersion) { const j = judgeVersionAfterDiv({ hasVersion, changedDiv: false, before: '', after: '', cands: [] }); put(rV.row_id, j.result, j.why, TAG); return; } const before = await valOf(ver); const target = divCands.find(t => t !== div0); let changedDiv = false; if (target) { await dv.locator('[role="combobox"]').first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); await p.locator(OPT).filter({ hasText: target }).first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); changedDiv = (await valOf(dv)) !== div0; } const after = await valOf(ver); const cands = await optsOf(ver); const j = judgeVersionAfterDiv({ hasVersion, changedDiv, before, after, cands }); put(rV.row_id, j.result, j.why, TAG);
  });

  test('Team 값 덤프(B8)', async ({ nscm }) => {
    test.setTimeout(240_000); const p = nscm.page; const g = gridMain(nscm); let cells: unknown[] | null = g ? g.read.team : null;
    if (!cells) { const r = await nscm.openScreen(ID); if (!r.authorized) return; await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); cells = await p.evaluate(TEAM_SRC).catch(() => []) as unknown[]; }
    const file = path.join(ROOT, 'Doc', 'verify', ID, 'team_cells.json'); if (cells.length) fs.writeFileSync(file, JSON.stringify(cells)); else if (fs.existsSync(file)) fs.unlinkSync(file);
  });

  test('Insert 행 Division(D4)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / Insert 행 Division$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify Insert Div'; const p = nscm.page; const CTL = probe.CTL_SRC; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    if (!(await nscm.subButton('Insert').isEnabled({ timeout: 2_000 }).catch(() => false)) || !(await nscm.subButtonVisible('Insert'))) { put(x.row_id, 'NA', 'Insert 비노출·비활성 — 신규 행 없는 화면', TAG); return; }
    const dv = p.locator('[class*="_formItem_"]').filter({ hasText: /^\*?\s*Div/ }).first(); const cb = dv.locator('[role="combobox"]').first(); if (!(await cb.isVisible().catch(() => false))) { put(x.row_id, 'NA', '조회조건 Division 콤보 없음', TAG); return; } const cond = (await cb.inputValue().catch(() => '')) || (((await dv.innerText().catch(() => '')) || '').split(/\n/).map(t => t.trim()).filter(Boolean).pop() || ''); await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); const nr = await probe.findRow(p, 'new'); const asisClears = (() => { const ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ap)) return false; return parseCsv(fs.readFileSync(ap, 'utf8')).some(a => a.kind === 'GRID_CLEAR' && /(Div|Division).*Changed|Changed.*(Div|Division)/i.test(a.method || '')); })(); const dj = (why?: string, cell = '', changed = false, newAfter = 0) => { const j = judgeInsertDiv({ cond, cell, changed, newAfter, asisClears, why }); put(x.row_id, j.result, j.why, TAG); }; if (!nr) { dj('Insert 뒤 신규 행 없음'); return; }
    const cell = await p.evaluate(`(() => { const c = ${CTL}; for (let i = 0; i < c.columns.length; i++) { const b = String(c.columns[i].binding || ''); if (/^DIV(ISION)?(_ID|_CD|_CODE|_NAME)?$/i.test(b)) return String(c.getCellData(${nr.row}, i, true) ?? ''); } return null; })()`).catch(() => null) as string | null; if (cell == null) { put(x.row_id, 'NA', '그리드에 Division 칸 없음', TAG); return; }
    await cb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); const opts = p.locator('.MuiAutocomplete-popper [role="option"], [role="listbox"] [role="option"]'); const cnt = await opts.count().catch(() => 0); let changed = false; for (let k = 0; k < cnt && !changed; k++) { const t = ((await opts.nth(k).innerText().catch(() => '')) || '').trim(); if (t && t !== cond.trim() && !/^(select\s*)?all$/i.test(t)) { await opts.nth(k).click({ timeout: 3_000 }).catch(() => undefined); changed = true; } } if (!changed) await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(1_200); await nscm.clearDialogs(); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); const newAfter = changed ? await probe.newRowCount(p).catch(() => -1) : 0; dj(newAfter < 0 ? '신규 행 수 읽기 실패' : undefined, cell, changed, Math.max(0, newAfter));
  });

  test('동적 칸 정렬·방향키 응답(K1·L1)', async ({ nscm }) => {
    const rD = pick(y => y.source === 'RULE_SCREEN' && / 동적 칸 정렬·필터$/.test(y.target))[0]; const rK = pick(y => y.source === 'RULE_SCREEN' && / 방향키 누적 지연$/.test(y.target))[0]; if (!rD && !rK) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 동적·응답'; const p = nscm.page; const CTL = probe.CTL_SRC; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of [rD, rK]) if (x) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined); await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    if (rK) { const first = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return null; const vis = [...Array(c.columns.length).keys()].filter(i => c.columns[i].visible !== false && c.columns[i].binding); return vis.length ? String(c.columns[vis[0]].binding) : null; })()`).catch(() => null) as string | null; const round1 = async () => { const pt = first ? await probe.cellCenter(p, 0, first) : null; const ms: number[] = []; if (!pt) return ms; await p.evaluate(`(() => { const c = ${CTL}; c.scrollPosition = { x: c.scrollPosition.x, y: 0 }; })()`).catch(() => undefined); await p.waitForTimeout(300); await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300); await p.keyboard.press('Escape').catch(() => undefined); const selRow = () => p.evaluate(`(() => { const c = ${CTL}; return c.selection ? c.selection.row : -1; })()`).catch(() => -1) as Promise<number>; const total = await probe.rowCount(p); /* 2026-11-18 미검증 해소(SCP0096 조회 3~19행 · 방향키 1회만 측정): 행이 20개 미만이고 열이 많으면 열 방향(ArrowRight)으로 잰다 */ const nCols = (await p.evaluate(`(() => { const c = ${CTL}; return c ? c.columns.length : 0; })()`).catch(() => 0)) as number; const byCol = total - 1 < 20 && nCols > 21; const selCol = () => p.evaluate(`(() => { const c = ${CTL}; return c.selection ? c.selection.col : -1; })()`).catch(() => -1) as Promise<number>; const selPos = byCol ? selCol : selRow; for (let k = 0; k < Math.min(40, byCol ? nCols - 1 : total - 1); k++) { const r0 = await selPos(); const t0 = Date.now(); await p.keyboard.press(byCol ? 'ArrowRight' : 'ArrowDown'); let moved = false; for (let w = 0; w < 100; w++) { if ((await selPos()) !== r0) { moved = true; break; } await p.waitForTimeout(10); } if (!moved) break; ms.push(Date.now() - t0); } return ms; }; const ms1 = await round1(); let j = judgeKeyTrend({ ms: ms1, moved: ms1.length }); if (j.result === 'FAIL') { /* 1회 측정은 PC 부하로 흔들린다 — 재측정에서도 나와야 FAIL */ const ms2 = await round1(); const j2 = judgeKeyTrend({ ms: ms2, moved: ms2.length }); j = j2.result === 'FAIL' ? { result: 'FAIL', why: `${j.why} / 재측정 ${j2.why}` } : { result: 'ERROR', why: `[확인 대상] 1회차 ${j.why} · 재측정 ${j2.why} — 재현 안 됨(PC 부하 영향 미확인)` }; } put(rK.row_id, j.result as Res['result'], j.why, TAG); }
    if (!rD) return; const dj = (s0: { binding: string; sorted?: boolean; filterIcon?: boolean; want?: string; clip?: string; why?: string }) => { const j = judgeDynSort({ sorted: false, filterIcon: false, want: '', clip: '', ...s0 }); put(rD.row_id, j.result, j.why, TAG); };
    const dynRe = (() => { const dp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dyn_columns.csv'); const gs = fs.existsSync(dp) ? parseCsv(fs.readFileSync(dp, 'utf8')).map(x => x.binding_regex).filter(Boolean) : []; return gs.length ? gs.map(g => `(${g})`).join('|') : '^[WMDY]?_?\\d{2}[-_]?\\d{0,6}$'; })(); const b = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return ''; const re = new RegExp(${JSON.stringify(dynRe)}); let fb = -1; /* 2026-11-16 SCP0104 K1(V-a46b1624): 맨 뒤 동적 칸(Y_2031)은 값이 있는 행이 없어 Copy 재료 부족 — 값이 있는 동적 칸을 뒤에서부터 고르고 없으면 맨 뒤 칸 */ for (let i = c.columns.length - 1; i >= 0; i--) { const x = c.columns[i]; const k = String(x.binding || ''); if (x.visible !== false && re.test(k)) { if (fb < 0) fb = i; let has = false; for (let r = 0; r < Math.min(c.rows.length, 300) && !has; r++) has = String(c.getCellData(r, i, true) ?? '').trim() !== ''; if (has) { c.scrollIntoView(0, i); return k; } } } if (fb >= 0) { c.scrollIntoView(0, fb); return String(c.columns[fb].binding); } return ''; })()`).catch(() => '') as string; if (!b) { const sample = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = c.columns.length - 1; i >= 0 && o.length < 5; i--) if (c.columns[i].visible !== false) o.push(String(c.columns[i].binding)); return o; })()`).catch(() => []) as string[]; put(rD.row_id, 'NA', `동적 기간 칸 없음(정규식 ${dynRe.slice(0, 60)} · 뒤쪽 칸 ${sample.join(',')})`, TAG); return; } await p.waitForTimeout(400); const ce = await probe.cellCenter(p, 0, b); if (!ce) { dj({ binding: b, why: '칸 좌표 없음' }); return; } await p.mouse.click(ce.x, ce.y); await p.waitForTimeout(250); await p.keyboard.press('Escape').catch(() => undefined); await p.keyboard.press('F3'); await p.waitForTimeout(600); await nscm.clearDialogs();
    const hd = await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); const r = c.columnHeaders.getCellBoundingRect(c.columnHeaders.rows.length - 1, k.index); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`).catch(() => null) as { x: number; y: number } | null; if (!hd) { dj({ binding: b, why: '헤더 좌표 없음' }); return; } await p.mouse.click(hd.x, hd.y); let sorted = false; for (let k = 0; k < 10 && !sorted; k++) { await p.waitForTimeout(500); sorted = await p.evaluate(`(() => { const c = ${CTL}; const v = c.collectionView; return !!v && Array.from(v.sortDescriptions).some(s => s.property === ${JSON.stringify(b)}); })()`).catch(() => false) as boolean; } await nscm.clearDialogs();
    /* 2026-11-10 T187(SCP0108 3번 허위 FAIL): 0행 칸이 빈 값이면 Copy 를 증명할 재료가 없다(클립보드 '
' ≠ '') — 값이 있는 첫 행을 고른다 */ const wr = await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); let r = 0; for (let i = 0; i < Math.min(c.rows.length, 300); i++) { const v = String(c.getCellData(i, k.index, true) ?? '').trim(); if (v) { r = i; break; } } c.scrollIntoView(r, k.index); return { r, v: String(c.getCellData(r, k.index, true) ?? '') }; })()`).catch(() => ({ r: 0, v: '' })) as { r: number; v: string }; const want = wr.v; await p.waitForTimeout(300); const ce2 = await probe.cellCenter(p, wr.r, b); let clip = ''; if (ce2) { await p.mouse.click(ce2.x, ce2.y); await p.waitForTimeout(200); await p.keyboard.press('Escape').catch(() => undefined); await p.evaluate("navigator.clipboard.writeText('__DY__')").catch(() => undefined); await p.keyboard.press('Control+C'); await p.waitForTimeout(400); clip = String(await p.evaluate('navigator.clipboard.readText()').catch(() => '') ?? ''); } await p.keyboard.press('F4').catch(() => undefined); await p.waitForTimeout(900); await nscm.clearDialogs(); const filterIcon = await p.evaluate(`(() => { const c = ${CTL}; const k = c.columns.getColumn(${JSON.stringify(b)}); const el = c.columnHeaders.getCellElement(c.columnHeaders.rows.length - 1, k.index); return !!(el && el.querySelector('.wj-elem-filter, .wj-glyph-filter')); })()`).catch(() => false) as boolean; dj({ binding: b, sorted, filterIcon, want, clip });
  });

  test('기간 조건 글자·역전(E2)', async ({ nscm }) => {
    const rG = pick(y => y.source === 'RULE_SCREEN' && / 기간 칸 글자 입력$/.test(y.target))[0]; const rR = pick(y => y.source === 'RULE_SCREEN' && / 기간 역전 조회$/.test(y.target))[0]; if (!rG && !rR) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 기간 조건'; const p = nscm.page; const open = async () => { const r = await nscm.openScreen(ID); if (r.authorized) { await nscm.expandSearchArea().catch(() => undefined); await p.waitForTimeout(800); } return r.authorized; }; if (!(await open())) { for (const x of [rG, rR]) if (x) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    const dates = () => p.locator('[class*="_formItem_"]').filter({ hasText: /Period|기간|Date|Month|Year|From|To\b/i }).locator('input:not([type="checkbox"]):not([type="radio"]):not([role="combobox"])'); const looksDate = (v: string) => /^\d{4}([-./]?\d{2}){0,2}$/.test(v.trim()); const pick2 = async () => { const o: import('@playwright/test').Locator[] = []; const n0 = await dates().count().catch(() => 0); for (let k = 0; k < n0; k++) { const q = dates().nth(k); if ((await q.isVisible().catch(() => false)) && looksDate((await q.inputValue().catch(() => '')) || '')) o.push(q); } return o; };
    const askMsg = async () => ((await p.locator('[role="dialog"], [role="alertdialog"], .MuiSnackbar-root, .Toastify__toast').first().innerText({ timeout: 800 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim(); const trySearch = async () => { const n0 = nscm.calls.length; await nscm.search({ timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(1_200); const msg = await askMsg(); const sent = nscm.calls.slice(n0).some(c => /SEARCH|GET/i.test(c.btn || '')); await nscm.clearDialogs(); return { msg, sent }; };
    const first = await pick2(); if (rG) { if (!first.length) { const j = judgePeriodGarbage({ hasPeriod: false, v0: '', typed: '', sent: false, msg: '' }); put(rG.row_id, j.result, j.why, TAG); } else { const q = first[0]; const v0 = await q.inputValue().catch(() => ''); await q.click({ timeout: 3_000 }).catch(() => undefined); await p.keyboard.press('Control+A').catch(() => undefined); await p.keyboard.type('ABCD', { delay: 30 }); await p.keyboard.press('Tab').catch(() => undefined); await p.waitForTimeout(300); const typed = await q.inputValue().catch(() => ''); const t = /[A-Za-z]/.test(typed) ? await trySearch() : { msg: '', sent: false }; const j = judgePeriodGarbage({ hasPeriod: true, v0, typed, sent: t.sent, msg: t.msg }); put(rG.row_id, j.result, j.why, TAG); } }
    if (!rR) return; if (!(await open())) return; const asisGuard = (() => { const ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ap)) return false; return parseCsv(fs.readFileSync(ap, 'utf8')).some(a => /MSG0?1135|MSG00164|MSG00049/.test(a.raw || '') || /(From|Start|Fr)\w*.*\b(>|<|CompareTo)\b.*(To|End)/i.test(a.raw || '') || /DateTime\.Compare\s*\(\s*\w*(from|start|fr)\w*\s*,\s*\w*(to|end)\w*\s*\)\s*>\s*0/i.test(`${a.raw || ''} ${a.guard || ''}`) /* 2026-11-18 SCP0111 V-ce8459b6: 'DateTime.Compare(dtFrom, dtTo) > 0' 형태(cs:845 MSG00344)를 못 잡음 — _trace G1 역전 판정과 같은 패턴 */); })(); const ds = await pick2(); if (ds.length < 2) { const j = judgePeriodReverse({ hasRange: false, set: false, from: '', to: '', sent: false, msg: '', asisGuard }); put(rR.row_id, j.result, j.why, TAG); return; }
    const from0 = await ds[0].inputValue().catch(() => ''); const yr = parseInt(from0.slice(0, 4), 10); const to1 = `${yr - 2}${from0.slice(4)}`; await ds[1].click({ timeout: 3_000 }).catch(() => undefined); await p.keyboard.press('Control+A').catch(() => undefined); await p.keyboard.type(to1, { delay: 30 }); await p.keyboard.press('Tab').catch(() => undefined); await p.waitForTimeout(400); await nscm.clearDialogs(); let toNow = await ds[1].inputValue().catch(() => ''); let set = toNow.replace(/\D/g, '') === to1.replace(/\D/g, ''); const t = set ? await trySearch() : { msg: '', sent: false }; let ctrlOk = false; if (!set) { const to2 = `${yr + 1}${from0.slice(4)}`; await ds[1].click({ timeout: 3_000 }).catch(() => undefined); await p.keyboard.press('Control+A').catch(() => undefined); await p.keyboard.type(to2, { delay: 30 }); await p.keyboard.press('Tab').catch(() => undefined); await p.waitForTimeout(400); await nscm.clearDialogs(); ctrlOk = (await ds[1].inputValue().catch(() => '')).replace(/\D/g, '') === to2.replace(/\D/g, ''); }
    // 2026-11-18 SCP0111 V-ce8459b6: 시작·끝 월 칸 분리형(MUI 월 칸)은 키보드 입력이 안 들어가 역전·대조군 모두 '못 넣음' 으로 끝났다 → 칸 옆 달력으로 고른다(대조군 = 끝 칸을 From 다음 해 같은 달로)
    let how = '키보드 입력';
    if (!set && !ctrlOk) { const fi = ds[1].locator('xpath=ancestor::*[contains(@class,"_formItem_")][1]'); if (await isSplitPeriod(fi)) { how = '달력 선택'; await open(); const f0 = (await ds[0].inputValue().catch(() => '')).replace(/\D/g, '').slice(0, 6); const fi2 = ds[0].locator('xpath=ancestor::*[contains(@class,"_formItem_")][1]'); const c2 = await pickSplitMonth(nscm, fi2, 1, `${Number(f0.slice(0, 4)) + 1}${f0.slice(4, 6)}`); ctrlOk = !c2.why; await open(); const r1 = await pickSplitMonth(nscm, fi2, 1, `${Number(f0.slice(0, 4)) - 2}${f0.slice(4, 6)}`); toNow = r1.after[1]; set = !r1.why && r1.after[1].slice(0, 6) < f0; if (set) Object.assign(t, await trySearch()); else if (!r1.why.startsWith('[비활성]')) ctrlOk = false; }
      else if (await isDayPair(fi)) { /* T810 일자 칸 2개: 값 전체를 한 번에 넣는다. 대조군(정상 범위)이 들어간 때만 거부로 본다 */ how = '값 한 번에 입력'; await open(); const fi2 = ds[0].locator('xpath=ancestor::*[contains(@class,"_formItem_")][1]'); const d0 = (await ds[0].inputValue().catch(() => '')).replace(/\D/g, ''); const c2 = await fillDay(fi2, 1, `${Number(d0.slice(0, 4)) + 1}${d0.slice(4, 6)}05`); ctrlOk = !c2.why; await open(); const r1 = await fillDay(fi2, 1, `${Number(d0.slice(0, 4)) - 2}${d0.slice(4, 6)}05`); await nscm.clearDialogs(); toNow = r1.after[1]; set = !r1.why && r1.after[1] < r1.after[0]; if (set) Object.assign(t, await trySearch()); } }
    const j = judgePeriodReverse({ hasRange: true, set, from: from0, to: toNow, sent: t.sent, msg: t.msg, asisGuard, ctrlOk, asisNone: asisGuard ? '' : asisPeriodNoCheck(ROOT, ID) }); put(rR.row_id, j.result, `${j.why} · 입력 방법 ${how}`, TAG);
  });

  test('Division별 조회 오류·콤보 이름(F4·A2)', async ({ nscm }) => {
    const rD = pick(y => y.source === 'RULE_SCREEN' && / Division별 조회 오류$/.test(y.target))[0]; const rC = pick(y => y.source === 'RULE_SCREEN' && / 콤보 칸 이름 표시$/.test(y.target))[0]; if (!rD && !rC) return;
    test.setTimeout(1_200_000); const TAG = 'E2E @verify 조회 순회'; const p = nscm.page; const CTL = probe.CTL_SRC; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of [rD, rC]) if (x) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    if (rC) { const st = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return { checked: 0, cols: [] }; let checked = 0, identChecked = 0; const cols = []; const N = Math.min(c.rows.length, 500); for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding || !x.dataMap) continue; let any = false, cnt = 0, ex = ''; for (let r = 0; r < N; r++) { const raw = c.getCellData(r, i, false); if (raw == null || String(raw).trim() === '' || String(raw) === '/' || String(raw) === '-') continue; any = true; const d = String(c.getCellData(r, i, true) ?? ''); if (d === String(raw) && x.dataMap.getKeyValue(d) == null) { cnt++; if (!ex) ex = d; } } const it = (x.dataMap.collectionView && x.dataMap.collectionView.items) || []; const sv = x.dataMap.selectedValuePath, dp = x.dataMap.displayMemberPath; const ident = it.length > 0 && (sv === dp || it.every(o => o && String(o[sv]) === String(o[dp]))); if (any) { checked++; if (ident) identChecked++; } if (cnt) cols.push({ b: String(x.binding), n: cnt, ex: ex.slice(0, 20), ident, items: it.length }); } return { checked, cols, identChecked }; })()`).catch(() => ({ checked: 0, cols: [] })) as { checked: number; cols: { b: string; n: number; ex: string; ident?: boolean; items?: number }[]; identChecked?: number }; /* T338 identity DataMap 칸 구분 */ const j = judgeCodeShown(st); put(rC.row_id, j.result, j.why, TAG); }
    if (!rD) return; const OPT = '.MuiAutocomplete-popper [role="option"], [role="listbox"] [role="option"]'; const dv = p.locator('[class*="_formItem_"]').filter({ hasText: /^\*?\s*Div/ }).first(); const cb = dv.locator('[role="combobox"]').first(); if (!(await cb.isVisible().catch(() => false))) { put(rD.row_id, 'NA', '조회조건 Division 콤보 없음', TAG); return; } await cb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); const divs = (await p.locator(OPT).allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(t => t && !/^(select\s*)?all$/i.test(t)).slice(0, 8); await p.keyboard.press('Escape').catch(() => undefined);
    const runs: { div: string; bad: string[]; rows: number; sentDiv?: string }[] = []; let cur: string[] = []; const onResp = async (rs: import('@playwright/test').Response) => { if (!/call-proc|\/api\//.test(rs.url())) return; if (rs.status() >= 400) cur.push(`HTTP ${rs.status()} ${rs.url().slice(-40)}`); else if (rs.request().method() !== 'GET') { const t = await rs.text().catch(() => ''); const m = /ORA-\d{5}/.exec(t); if (m) cur.push(`${m[0]} ${rs.url().slice(-40)}`); } }; p.on('response', onResp); try { for (const d of divs) { cur = []; await nscm.setDivision(d.split(/\s/)[0]).catch(() => undefined); await p.waitForTimeout(700); await nscm.clearDialogs(); const n0 = nscm.calls.length; await nscm.search({ timeout: 30_000 }).catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(600); await nscm.clearDialogs(); const pickSc = () => nscm.calls.slice(n0).filter(z => z.body && /SEARCH|GET/i.test(z.btn || '')).sort((u, v) => (v.rows ?? -1) - (u.rows ?? -1))[0]; for (let w = 0; w < 120 && pickSc()?.rows == null; w++) await p.waitForTimeout(500); /* 응답 전에 읽으면 이전 Division 행 수다(2026-11-02 8개 전부 2430행) */ const sc = pickSc(); const DIVK = /\\?"(?:divisionId|DIVISION_ID|p_division_id|division)\\?"\s*:\s*\\?"([^"\\]+)\\?"/i;
      /* 2026-11-18 미검증 해소(SCP0096 8개 '없음' · calls 실측): 행 수가 가장 많은 호출이 Division 인자 없는 달력 호출(437행)이었다 → Division 인자가 실린 조회 호출에서 읽는다 */
      const scD = nscm.calls.slice(n0).filter(z => z.body && /SEARCH|GET/i.test(z.btn || '') && DIVK.test(String(z.body))).pop(); const sentDiv = (DIVK.exec(String(scD?.body || sc?.body || '')) || [])[1] || ''; runs.push({ div: d, bad: [...new Set(cur)], rows: await probe.rowCount(p), sentDiv }); } } finally { p.off('response', onResp); } const j = judgeDivSearches({ runs }); put(rD.row_id, j.result, j.why, TAG);
  });

  // 2026-11-18 미검증 해소(SCP0096 E4 6행 · 조건 콤보 B3/B4 2행 · 버튼 G4 1행): AS-IS 입력 버튼(Btn*_Click) 경로 메시지와 TO-BE 버튼 모달로 옮긴 조건 콤보를 잰다
  //   ① 조회 전 버튼 클릭 → 차단 알림(가드 'Visible == false' · 'RowCount == 0')  ② 조회 뒤 버튼 → 모달 라벨·콤보 후보(combo_runtime search 에 modal 표시로 기록 → combo_oracle)
  //   ③ 모달 콤보에 'Select' 후보가 있으면 고르고 그리드 선택을 비운 채 확인 → 차단 알림(가드 'sel*.Length < 1')  · 저장 버튼은 누르지 않고 끝에 화면을 새로 고쳐 입력을 버린다
  test('버튼 경로 메시지·모달 조건(E4·B3·B4·G4)', async ({ nscm }) => {
    const btnMeth = /Btn\w*_Click/i;
    const e4 = pick(y => y.rule_id === 'E4' && ((y.source === 'ASIS' && btnMeth.test(y.asis_ref || '')) || (y.source === 'TRACE' && /"meth":\s*"Btn\w*_Click"/i.test(y.condition || ''))));
    const btnRows = pick(y => y.source === 'TRACE' && y.rule_id === 'G4' && /"et":\s*"BTN"/.test(y.condition || '') && /"name":\s*"btn(?!Search|Save|Insert|Delete|Excel|Sort|Filter|Close)\w+"/i.test(y.condition || ''));
    const condRows = pick(y => y.source === 'TRACE' && (y.rule_id === 'B3' || y.rule_id === 'B4') && /"et":\s*"COND"/.test(y.condition || ''));
    if (!e4.length && !btnRows.length && !condRows.length) return;
    test.setTimeout(600_000); const TAG = 'E2E @verify 버튼 모달'; const p = nscm.page; const CTL = probe.CTL_SRC;
    const COMMONB = /^(Search|조회|Insert|Delete|Save|Sort|Filter|Condition|Reset Condition|Excel( Upload| Form| Download)?|Close( others| All)?|Home|OK|Cancel|Open|Open calendar|Scroll tabs (left|right)|Full screen|KOR|ENG|CHN|Columns?|Column Setting)(\s*\(F\d+\))?$/i;
    const dlgInfo = () => p.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter(e => { const b = (e as HTMLElement).getBoundingClientRect(); return b.width > 0 && b.height > 0; })
      .map(e => ({ text: ((e as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160), combos: e.querySelectorAll('[role="combobox"]').length }))).catch(() => [] as { text: string; combos: number }[]);
    const closeModal = async () => { const md = p.locator('[role="dialog"]').filter({ has: p.locator('[role="combobox"]') }).last(); if (await md.isVisible().catch(() => false)) { const c = md.getByRole('button', { name: /^(Cancel|취소|Close|닫기)$/i }).first(); if (await c.isVisible().catch(() => false)) await c.click().catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(400); } };
    const r0 = await nscm.openScreen(ID); if (!r0.authorized) { for (const x of [...e4, ...btnRows]) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    const names = (await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = (b as HTMLElement).getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.closest('header, nav, aside, [role="tablist"], [class*="header" i], [class*="tab" i], [class*="sidebar" i], [class*="breadcrumb" i], .wj-flexgrid, [role="dialog"], [class*="searchArea" i], [class*="SearchArea"]'); })
      .map(b => ((b as HTMLElement).innerText || '').trim()).filter(t => t && t.length <= 30))).filter((t, i, a) => a.indexOf(t) === i && !COMMONB.test(t));
    // ① 조회 전
    const pre: Record<string, { alert: string; modal: boolean }> = {};
    for (const nm of names.slice(0, 4)) { const b = p.getByRole('button', { name: nm, exact: true }).first(); if (!(await b.isVisible().catch(() => false))) continue; await b.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200);
      const info = await dlgInfo(); pre[nm] = { alert: (info.find(d => d.combos === 0 && d.text) || { text: '' }).text, modal: info.some(d => d.combos > 0) }; /* 2026-12-02 T816(SSP0005 T-ff291a6c 팝업 콤보 미기록): 안내창이 없을 때 확인 단추를 누르면 입력 팝업의 OK 가 눌려 안내창이 겹쳐 남고 뒤 조회가 막힌다 → 안내창이 있을 때만 닫는다 */ if (pre[nm].alert) await nscm.closeAlert('ok').catch(() => false); await closeModal(); }
    // ② 조회 뒤 모달
    /* 2026-12-03 20261202074627_SELF(SCP0028 '[required 팝업] From Site: 후보 없음'): closeModal 은 콤보 있는 팝업만 닫아 ① 이 연 그리드 팝업이 남은 채 search() 가 팝업 Search 를 눌렀다
       → 조회 전에 남은 팝업을 확인해 문구를 기록하고 취소·닫기(없으면 Esc)로 닫는다. 확인(OK) 단추는 입력이 들어갈 수 있어 누르지 않는다. 판정 기준 변경 없음 */
    for (let k = 0; k < 3; k++) { const left = await dlgInfo(); if (!left.length) break; console.log(`[버튼 모달] 조회 전 남은 팝업 ${left.length}개 닫음: ${left.map(d => d.text.slice(0, 80)).join(' | ')}`);
      const dl = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last(); const c = dl.getByRole('button', { name: /^(Cancel|취소|Close|닫기)$/i }).first(); if (await c.isVisible().catch(() => false)) await c.click({ timeout: 3_000 }).catch(() => undefined); else await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(400); }
    await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 3, ID).catch(() => undefined);
    const modal: Record<string, { label: string; opts: string[] }[]> = {};
    for (const nm of Object.keys(pre)) { const b = p.getByRole('button', { name: nm, exact: true }).first(); await b.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200);
      const md = p.locator('[role="dialog"]').filter({ has: p.locator('[role="combobox"]') }).last(); if (!(await md.isVisible().catch(() => false))) { await nscm.closeAlert('ok').catch(() => false); continue; }
      const cbs = md.locator('[role="combobox"]'); const n = Math.min(await cbs.count().catch(() => 0), 6); modal[nm] = [];
      for (let i = 0; i < n; i++) { const cb = cbs.nth(i); const lab = await cb.evaluate(e => { const f = e.closest('[class*="formItem"], [class*="FormItem"]'); const l = f ? f.querySelector('label') : null; return ((l && l.textContent) || '').replace(/\*/g, '').trim(); }).catch(() => '');
        if (await cb.isDisabled().catch(() => true)) { modal[nm].push({ label: lab, opts: [] }); continue; } await cb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(500);
        const opts = (await p.locator('[role="listbox"] [role="option"]').allInnerTexts().catch(() => [] as string[])).map(t => t.trim()).filter(Boolean); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(200); modal[nm].push({ label: lab, opts });
        if (lab && opts.length) RT.search[lab] = { label: lab, opts, multi: false, sel: [], modal: nm }; }
      await closeModal(); }
    flushRt();
    await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined);  // 시험 중 바뀐 셀 값은 저장하지 않고 버린다
    const btn = Object.keys(modal)[0] || Object.keys(pre)[0] || '';
    // ③ 2026-12-02 T793: 안내는 팝업 확인 단추까지 눌러 잰다(lib/btnmodal.ts, _trace W4 와 같은 구동)
    const gRaw = (x: Record<string, string>): string => { const c = String(x.condition || ''); if (x.source !== 'TRACE') return c; try { return String((JSON.parse(c).e4 || [])[0]?.guard || ''); } catch { return ''; } };
    const e4Of = (x: Record<string, string>): { msg: string; tobe: string; text: string } => { const t = x.source === 'TRACE' ? x : rows.find(z => z.source === 'TRACE' && z.rule_id === 'E4' && (z.condition || '').includes(`"msg": "${x.target}"`)); try { const q = (JSON.parse(t?.condition || '{}').e4 || [])[0] || {}; return { msg: q.msg || x.target, tobe: q.tobe || '', text: q.text || '' }; } catch { return { msg: x.target, tobe: '', text: '' }; } };
    const mruns = new Map<GuardKind, ModalRun | null>();
    for (const k of ['pre', 'noval', 'nosel'] as GuardKind[]) { if (!e4.some(x => guardKind(gRaw(x)) === k)) continue; await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); const o = await nscm.openScreen(ID); if (!o.authorized) { mruns.set(k, null); continue; }
      if (k !== 'pre') { await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 3, ID).catch(() => undefined); }
      mruns.set(k, await driveModalGuard(nscm, k).catch(() => null)); }
    if (mruns.size) await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined);
    for (const x of e4) { const k = guardKind(gRaw(x)); const q = e4Of(x); const j = judgeModalGuard(`${q.msg}${q.tobe ? `→${q.tobe}` : ''}`, k, mruns.get(k) || null, [q.text, ...msgTexts(q.tobe)].filter(Boolean), k !== 'pre'); put(x.row_id, j.result, `${j.why} · AS-IS ${gRaw(x).slice(0, 100)}`, TAG); }
    for (const x of btnRows) put(x.row_id, btn ? 'PASS' : 'ERROR', btn ? `AS-IS 입력 버튼 ↔ TO-BE 버튼영역 '${btn}' 표시 · 조회 전 ${pre[btn]?.alert ? '차단 알림' : '알림 없음'} · 조회 뒤 모달 ${modal[btn] ? `열림(조건 ${modal[btn].map(c => c.label).join('·')})` : '안 열림'}` : `[측정 경로 없음] 전용 버튼 없음(후보 ${names.join(',') || '없음'})`, TAG);
  });

  test('전용 버튼 확인창(M2)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 전용 버튼 확인창$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify 전용 버튼'; const p = nscm.page; const COMMON = /^(Search|조회|Insert|Delete|Save|Sort|Filter|Condition|Reset Condition|Excel( Upload| Form| Download)?|Close( others| All)?|Home|OK|Cancel)(\(F\d+\))?$/i; const open = async () => { const r = await nscm.openScreen(ID); if (r.authorized) { await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs(); } return r.authorized; }; if (!(await open())) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; }
    const vis = (await p.evaluate(() => [...document.querySelectorAll('button')].filter(b => (b as HTMLElement).offsetParent !== null && !b.closest('header, nav, aside, [role="tablist"], [class*="header" i], [class*="tab" i], [class*="sidebar" i], [class*="breadcrumb" i], .wj-flexgrid') && !(b.closest('[class*="_formItem_"]') && !((b as HTMLElement).innerText || '').trim()) /* 2026-11-18 SCP0111 V-81d39949: 조회조건 칸 안 글자 없는 아이콘 버튼(달력·지우기·팝업 열기) = 입력 칸의 일부 — 화면 전용 기능 버튼 아님 */).map(b => ((b as HTMLElement).innerText || b.getAttribute('aria-label') || '').trim()))).map(t => t.replace(/\s+/g, ' ').trim()); const names = [...new Set(vis.filter(t => t && t.length > 1 && !COMMON.test(t) && !/^(KOR|ENG|CHN|Open|Clear|Full screen|Scroll tabs (left|right))$/.test(t) && !/^\d/.test(t)))].slice(0, 8); if (!names.length) { put(x.row_id, 'NA', `화면 전용 버튼 없음(보이는 버튼 ${vis.length}개)`, TAG); return; }
    const res: { result: Res['result']; why: string }[] = []; for (const nm of names) { if (!(await open())) break; const btn = p.getByRole('button', { name: nm, exact: true }).first(); if (!(await btn.isVisible().catch(() => false))) continue; const blk = await probe.blockWrites(p); const dl = p.waitForEvent('download', { timeout: 2_500 }).then(() => true).catch(() => false); await btn.click({ timeout: 5_000 }).catch(() => undefined); const got = await dl; await p.waitForTimeout(800); const dlg = ((await p.locator('[role="dialog"], [role="alertdialog"]').first().innerText({ timeout: 800 }).catch(() => '')) || '').replace(/\s+/g, ' ').trim(); await blk.off(); res.push(judgeBtnClick({ name: nm, writes: blk.st.n, dialog: dlg, reads: blk.st.reads, dl: got }) as { result: Res['result']; why: string }); const can = p.getByRole('button', { name: /^(Cancel|취소|Close|닫기|아니오|No)$/i }).first(); if (await can.isVisible().catch(() => false)) await can.click({ timeout: 2_000 }).catch(() => undefined); await p.keyboard.press('Escape').catch(() => undefined); await nscm.clearDialogs(); }
    const f = res.find(z => z.result === 'FAIL'), e = res.find(z => z.result === 'ERROR'); put(x.row_id, f ? 'FAIL' : e ? 'ERROR' : res.length ? 'PASS' : 'ERROR', res.map(z => z.why).join(' / ').slice(0, 850) || '[측정 경로 없음] 버튼을 못 찾음', TAG);
  });

  test('편집 모드 구분(D1)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 편집 모드 구분$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 편집 모드'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    if ((await probe.rowCount(p)) <= 0) { await ensureRows(nscm, 3, ID).catch(() => undefined); await nscm.clearDialogs(); }  // T791
    const save = await nscm.subButtonVisible('Save'); const editBtn = await nscm.subButtonVisible('Edit'); const rows = await probe.rowCount(p); const ex = await probe.findRow(p, 'existing'); const editable: string[] = []; let checked = 0; if (ex) for (const b of ((await probe.visibleBindings(p)) || []).filter(t => !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(t)).slice(0, 40)) { checked++; if (await probe.editable(p, ex.row, b)) editable.push(b); } let j = judgeEditMode({ save, editBtn, rows, editable, checked });
    // 2026-11-12 CR-103(C1-26 · 사용자 '권한이 있는 사람이 조회했을 때 편집이 불가하면 오류'): 메인 그리드 첫 행으로 편집 가능 칸을 못 찾았으면
    //   AS-IS 가 편집 가능으로 두는 시트·컬럼(edit_expect.csv existing_row EDIT·COND)을 열어 여러 행에서 다시 잰다 — 종전엔 '첫 기존 행 편집 가능 칸 0' 을 해당없음으로 냈다(SSP0015·SSP0023·SSP0060)
    if (save && !editBtn && !editable.length) { try { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'edit_expect.csv'); const ex2 = fs.existsSync(ep) ? parseCsv(fs.readFileSync(ep, 'utf8').replace(/^\uFEFF/, '')).filter(z => z.asis_visible !== 'N' && /^(EDIT|COND)$/.test(z.existing_row || '')) : [];
      const bySheet = new Map<string, Record<string, string>[]>(); for (const z of ex2) { const k = z.sheet || ''; if (!bySheet.has(k)) bySheet.set(k, []); bySheet.get(k)!.push(z); }
      let rowsAll = 0, measured = 0; const ed = new Set<string>(); const sheets: string[] = [];
      for (const [sh, list] of [...bySheet].slice(0, 4)) { if (sh) { await clickSheetTab(nscm, sh).catch(() => false); await probe.pickGridBySheet(p, sh).catch(() => undefined); } await p.waitForTimeout(400); const n = await probe.rowCount(p); if (n <= 0) continue; sheets.push(sh || '(기본)'); rowsAll += n; const vb = new Set((await probe.visibleBindings(p)) || []); const cols = list.map(z => z.column).filter(c => vb.has(c)).slice(0, 25); const pick3 = [...new Set([0, Math.floor(n / 2), n - 1])];
        for (const c of cols) { for (const r of pick3) { measured++; if (await probe.editable(p, r, c)) { ed.add(c); break; } } } }
      await probe.pickGridBySheet(p, null).catch(() => undefined);
      if (ex2.length) j = judgeEditAfterSearch({ save, editBtn, rows: rowsAll, asisEdit: ex2.filter(z => z.existing_row === 'EDIT').length, asisCond: ex2.filter(z => z.existing_row === 'COND').length, measured, editable: [...ed], sheets, account: ACCOUNT }); } catch (e) { console.log(`[편집 모드] ${ID} AS-IS 편집 가능 시트 재측정 실패: ${String(e).slice(0, 120)}`); } }
    put(x.row_id, j.result as Res['result'], j.why, TAG);
  });

  test('실적 구간 색(H2)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 실적 구간 색$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(900_000); const TAG = 'E2E @verify 실적 구간 색'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const ep = readExpect('period_color_expect.csv').find(z => z.menu_id === ID); if (!ep) return;
    if (ep.cond) { await nscm.expandSearchArea().catch(() => undefined); for (const c of ep.cond.split(';')) { const [l, v] = c.split('='); if (!(await setCondByLabel(nscm, l.trim(), v.trim()))) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조건 ${c} 못 맞춤`, TAG); return; } } } const wid = await widenFrom(p, 3); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); const er = await ensureRows(nscm, 1, ID).catch(() => ({ rows: 0, via: '실패' })); if (!er.rows) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조회 0행(${er.via}) · 기간 칸 ${wid}개 3개월 앞으로`, TAG); return; }
    const bs: string[] = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && /^[WMDY]?_?\\d{6,8}$/.test(String(k.binding || ''))) o.push(String(k.binding)); } return o; })()`) as string[];
    const cols: { b: string; bg: string; hdr: string }[] = []; let lastErr = '';
    const step = Math.max(1, Math.floor(bs.length / 40)); for (const b of bs.filter((_, i) => i % step === 0 || i === bs.length - 1)) { let st: { bg?: string; err?: string } | null = null; for (const rw of [0, 2, 5]) { st = await probe.cellStyle(p, rw, b).catch(() => null) as { bg?: string; err?: string } | null; if (st && st.bg) break; } if (!st || !st.bg) { lastErr = String(st?.err || 'null').slice(0, 120); continue; } const hdr = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const col = c.columns.getColumn(${JSON.stringify(b)}); const h = c.columnHeaders; const el = h.getCellElement(h.rows.length - 1, col.index); return el ? getComputedStyle(el).backgroundColor : ''; })()`).catch(() => '') as string; cols.push({ b, bg: st.bg, hdr }); }
    const d = new Date(); const today = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const j = judgePeriodColor({ mode: ep.mode, cols, today }); put(x.row_id, j.result, `${j.why} · 기간 ${wid}칸 3개월 앞으로 · ${er.rows}행 · 칸 ${bs.length}개 · 조건 ${ep.cond || '기본'}${cols.length ? '' : ` · 읽기 실패 ${lastErr}`} · 문서 ${ep.source}`, TAG);
  });

  test('이름·ID 조건 건수(A1)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 이름·ID 조건 /.test(y.target))[0]; if (!x) return;
    test.setTimeout(600_000); const TAG = 'E2E @verify 이름·ID 조건'; const p = nscm.page; const ep = readExpect('cond_equiv_expect.csv').find(z => z.menu_id === ID); if (!ep) return;
    const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const pair = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const cnt = {}; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (!d) continue; const a = String(d[${JSON.stringify(ep.id_col)}] ?? '').trim(), b = String(d[${JSON.stringify(ep.name_col)}] ?? '').trim(); if (a && b && a !== b && !/,/.test(a + b)) { const k = a + '\u0001' + b; cnt[k] = (cnt[k] || 0) + 1; } } const e = Object.entries(cnt).sort((u, v) => v[1] - u[1])[0]; return e ? e[0].split('\u0001') : null; })()`).catch(() => null) as string[] | null;
    if (!pair) { const j = judgeNameIdCount({ label: ep.label, id: '', name: '', byId: 0, byName: 0 }); put(x.row_id, j.result, j.why, TAG); return; }
    const box = p.locator('[class*="_formItem_"]').filter({ hasText: new RegExp(`^\\*?\\s*${ep.label}`, 'i') }).first().locator('input[type="text"]:not([readonly]):not([role="combobox"])').first();
    if (!(await box.isVisible().catch(() => false))) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조건 ${ep.label} 입력칸 없음`, TAG); return; }
    const count = async (v: string) => { await box.fill(v).catch(() => undefined); const n0 = nscm.calls.length; await nscm.search().catch(() => undefined); for (const t0 = Date.now(); nscm.calls.length === n0 && Date.now() - t0 < 60_000;) await p.waitForTimeout(300); await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); return probe.rowCount(p); };
    const byId = await count(pair[0]); const byName = await count(pair[1]); const j = judgeNameIdCount({ label: ep.label, id: pair[0], name: pair[1], byId, byName }); put(x.row_id, j.result, `${j.why} · 문서 ${ep.source}`, TAG);
  });

  test('Sum 체크박스(A3)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 체크박스 \S+$/.test(y.target) && y.rule_id === 'A3'); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify Sum 체크박스'; const p = nscm.page; const tb = readExpect('sum_toggle_expect.csv').filter(z => z.menu_id === ID);
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.expandSearchArea().catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const vis = () => p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false) o.push(String(k.binding || '')); } return o; })()`).catch(() => []) as Promise<string[]>;
    for (const e of tb) { const x = rs.find(y => y.target.endsWith(`체크박스 ${e.label}`)); if (!x) continue; if (e.mode === 'immediate') { await nscm.openScreen(ID).catch(() => undefined); await nscm.expandSearchArea().catch(() => undefined); await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); } if (e.cond) { for (const c of e.cond.split(';')) { const [l, v] = c.split('='); if (!(await setCondByLabel(nscm, l.trim(), v.trim()))) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조건 ${c} 못 맞춤`, TAG); continue; } } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); } const nRows = await probe.rowCount(p); if (e.mode === 'toggle' && !nRows) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조회 0행 — 토글 재료 없음 · 조건 ${e.cond || '기본'}`, TAG); continue; } const markRe = JSON.stringify(`^\\*?\\s*${e.label}\\b`); const found = await p.evaluate(`(() => { document.querySelectorAll('[data-e2e-chk]').forEach(z => z.removeAttribute('data-e2e-chk')); const re = new RegExp(${markRe}, 'i'); for (const i of document.querySelectorAll('input[type="checkbox"]')) { if (i.closest('.wj-flexgrid, [role="dialog"], .MuiAutocomplete-popper, [role="listbox"]')) continue; let h = i.parentElement; for (let d = 0; d < 4 && h; d++, h = h.parentElement) { const t = (h.innerText || '').trim(); if (t && t.length <= 30 && re.test(t) && h.getClientRects().length) { h.setAttribute('data-e2e-chk', '1'); return true; } if (t.length > 30) break; } } return false; })()`).catch(() => false) as boolean; const box = p.locator('[data-e2e-chk="1"]').first(); let before: string[] = [], on: string[] = [], off: string[] = [], reqs = 0;
      if (found && e.mode === 'toggle') { before = await vis(); const n0 = nscm.calls.length; await box.locator('input[type="checkbox"]').first().click({ force: true, timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(1_500); on = await vis(); await box.locator('input[type="checkbox"]').first().click({ force: true, timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(1_500); off = await vis(); reqs = nscm.calls.slice(n0).filter(c => /SEARCH|GET/i.test(c.btn || '')).length; }
      if (e.mode === 'immediate') { const lre = (t: string) => JSON.stringify(`^\\*?\\s*${t}\\b`); const chkOf = async (t: string) => p.evaluate(`(() => { const re = new RegExp(${lre(t)}, 'i'); for (const i of document.querySelectorAll('input[type="checkbox"]')) { if (i.closest('.wj-flexgrid, [role="dialog"]')) continue; let h = i.parentElement; for (let d = 0; d < 4 && h; d++, h = h.parentElement) { const v = (h.innerText || '').trim(); if (v && v.length <= 30 && re.test(v)) return i.checked; if (v.length > 30) break; } } return null; })()`).catch(() => null) as Promise<boolean | null>; let rq = 0; if (found) { const n1 = nscm.calls.length; await box.locator('input[type="checkbox"]').first().click({ force: true, timeout: 3_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(1_000); rq = nscm.calls.slice(n1).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '')).length; } const jc = judgeCheckImmediate({ label: e.label, found, reqs: rq, other: e.other || '', otherChecked: e.other ? await chkOf(e.other) : false }); if (found) { await box.locator('input[type="checkbox"]').first().click({ force: true, timeout: 3_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); } put(x.row_id, jc.result, `${jc.why} · 문서 ${e.source}`, TAG); continue; }
      const j = judgeSumToggle({ mode: e.mode, found, before, on, off, reqs, label: e.label }); put(x.row_id, j.result, `${j.why} · ${nRows}행 · 조건 ${e.cond || '기본'} · 문서 ${e.source}`, TAG); }
  });

  test('숫자 표시 형식(H8)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 숫자 형식 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(600_000); const TAG = 'E2E @verify 숫자 형식'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 1, ID).catch(() => undefined);
    for (const e of readExpect('num_format_expect.csv').filter(z => z.menu_id === ID)) { const x = rs.find(y => y.target.endsWith(`숫자 형식 ${e.desc}`)); if (!x) continue; if (e.cond) { await nscm.expandSearchArea().catch(() => undefined); let ok = true; for (const c of e.cond.split(';')) { const [l, v] = c.split('='); if (!(await setCondByLabel(nscm, l.trim(), v.trim()))) ok = false; } if (!ok) { put(x.row_id, 'ERROR', `[측정 경로 없음] 조건 ${e.cond} 못 맞춤`, TAG); continue; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); } const rowCol = e.row_col || ''; const rowVal = e.row_val || '';
      const st = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return { cols: [], checked: 0, bad: [] }; const cre = new RegExp(${JSON.stringify(e.column_re)}, 'i'); const fre = new RegExp(${JSON.stringify(e.format_re)}); const rc = ${JSON.stringify(rowCol)}; const rv = ${JSON.stringify(rowVal)}; const cols = []; let n = 0; const bad = []; const N = Math.min(c.rows.length, 3000); for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible === false || !cre.test(String(k.binding || ''))) continue; cols.push(String(k.binding)); if (rc === '@header') { const t = String(k.header || '').trim(); const h = c.columnHeaders; const lv = []; for (let q = 0; q < h.rows.length; q++) lv.push(String(h.getCellData(q, i, false) ?? '').trim()); const all = lv.join('|'); n++; if (!fre.test(t) && !lv.some(z => fre.test(z)) && bad.length < 20) bad.push(k.binding + '=' + all); continue; } for (let r = 0; r < N; r++) { const d = c.rows[r].dataItem; if (rc && (!d || String(d[rc] ?? '') !== rv)) continue; const t = String(c.getCellData(r, i, true) ?? '').trim(); if (!t) continue; n++; if (!fre.test(t) && bad.length < 20) bad.push(k.binding + '=' + t); } } return { cols, checked: n, bad }; })()`).catch(() => ({ cols: [], checked: 0, bad: [] })) as { cols: string[]; checked: number; bad: string[] };
      if (rowCol !== '@header' && st.cols.length) { /* 표시 문구는 formatItem 이 바꿀 수 있어 실제 셀 DOM 으로 표본 대조(2026-11-03 DMF0003 getCellData 2.95 · 화면 서식 별도) */ const smp = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const cre = new RegExp(${JSON.stringify(e.column_re)}, 'i'); const rc = ${JSON.stringify(rowCol)}; const rv = ${JSON.stringify(rowVal)}; const o = []; for (let i = 0; i < c.columns.length && o.length < 30; i++) { const k = c.columns[i]; if (k.visible === false || !cre.test(String(k.binding || ''))) continue; for (let r = 0; r < Math.min(c.rows.length, 3000) && o.length < 30; r++) { const d = c.rows[r].dataItem; if (rc && (!d || String(d[rc] ?? '') !== rv)) continue; const v = c.getCellData(r, i, false); if (v === null || v === undefined || v === '') continue; o.push([r, String(k.binding)]); if (o.length % 5 === 0) break; } } return o; })()`).catch(() => []) as [number, string][]; const fre = new RegExp(e.format_re); const badDom: string[] = []; let nDom = 0; for (const [rw, bd] of smp) { const cs = await probe.cellStyle(p, rw, bd).catch(() => null) as { text?: string } | null; const t = String(cs?.text ?? '').trim(); if (!t) continue; nDom++; if (!fre.test(t)) badDom.push(`${bd}=${t}`); } st.checked = nDom; st.bad = badDom; }
      const j = judgeNumFormat({ ...st, desc: e.desc }); put(x.row_id, j.result, `${j.why} · 문서 ${e.source}`, TAG); }
  });

  test('문서 표시 문구(H5)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 표시 문구 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(1_500_000); const TAG = 'E2E @verify 표시 문구'; const p = nscm.page;
    for (const e of readExpect('text_expect.csv').filter(z => z.menu_id === ID && (!process.env.TXT_ONLY || new RegExp(process.env.TXT_ONLY).test(z.name)))) { const x = rs.find(y => y.target.endsWith(`표시 문구 ${e.name}`)); if (!x) continue;
      const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); continue; } await nscm.expandSearchArea().catch(() => undefined); let applied = true; if (e.cond) for (const c of e.cond.split(';')) { const [l, v] = c.split('='); if (!(await setCondByLabel(nscm, l.trim(), v.trim()))) applied = false; }
      if (applied) { await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 1, ID).catch(() => undefined); }
      const rows = await probe.rowCount(p); const isFooter = e.where === 'footer'; const cre = isFooter ? '' : e.where.replace(/^cell:/, ''); if (e.where === 'header') { const hd = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const h = c.columnHeaders; const o = []; for (let i = 0; i < c.columns.length; i++) { if (c.columns[i].visible === false) continue; for (let q = 0; q < h.rows.length; q++) { const t = String(h.getCellData(q, i, false) ?? '').trim(); if (t) o.push(t); } } return [...new Set(o)]; })()`).catch(() => []) as string[]; const jh = judgeTextShown({ name: e.name, text: e.text, rows, vals: hd, applied }); put(x.row_id, jh.result, `${jh.why} · 문서 ${e.source}`, TAG); continue; } if (e.where === 'page') { const txt = await p.locator('main, [class*="content"], body').first().innerText({ timeout: 3_000 }).catch(() => ''); const lines = txt.split(/\n+/).map(z => z.replace(/\s*:\s*$/, '').trim()).filter(Boolean); const jp = judgeTextShown({ name: e.name, text: e.text, rows: 1, vals: lines, applied }); put(x.row_id, jp.result, jp.result === 'FAIL' ? `${e.name} '${e.text}' 없음 · 문서 ${e.source}` : `${jp.why} · 문서 ${e.source}`, TAG); continue; }
      const vals = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; if (${isFooter}) { const f = c.columnFooters; for (let r = 0; r < f.rows.length; r++) for (let i = 0; i < c.columns.length; i++) { const t = String(f.getCellData(r, i, true) ?? '').trim(); if (t && !/^-?[\\d,.]+$/.test(t)) o.push(t); } const tl = c.bottomLeftCells; if (tl) for (let r = 0; r < tl.rows.length; r++) for (let i = 0; i < tl.columns.length; i++) { const t = String(tl.getCellData(r, i, true) ?? '').trim(); if (t) o.push(t); } for (let r = 0; r < Math.min(c.rows.length, 3); r++) for (let i = 0; i < Math.min(c.columns.length, 12); i++) { const t = String(c.getCellData(r, i, true) ?? '').trim(); if (/^(sum|합계|total)$/i.test(t)) o.push(t); } return o; } const re = new RegExp(${JSON.stringify(cre)}, 'i'); for (let i = 0; i < c.columns.length; i++) { if (!re.test(String(c.columns[i].binding || ''))) continue; for (let r = 0; r < Math.min(c.rows.length, 3000); r++) { const t = String(c.getCellData(r, i, true) ?? '').trim(); if (t) o.push(t); } } return o; })()`).catch(() => []) as string[];
      const j = judgeTextShown({ name: e.name, text: e.text, rows, vals, applied }); put(x.row_id, j.result, `${j.why} · ${rows}행 · 문서 ${e.source}`, TAG); }
  });

  // 시나리오 표 user 열 'Div=81;DM Planner (W/S)' → users.json 명부(areas.<DM|SCP|SSP>.divisions[div][group]) 의 계정 id. 없으면 ''.
  const resolveScnUser = (menuId: string, spec: string): string => { try { const uj = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'E2E', 'users.json'), 'utf8').replace(/^\uFEFF/, '')); const area = /^SCP/i.test(menuId) ? 'SCP' : /^SSP/i.test(menuId) ? 'SSP' : 'DM'; let div = ''; let grp = ''; for (const part of spec.split(';').map(z => z.trim()).filter(Boolean)) { const m = part.match(/^Div\s*=\s*(.+)$/i); if (m) div = m[1].trim(); else grp = part; } const g = (((uj.areas || {})[area] || {}).divisions || {})[div] || {}; return String(g[grp] || ''); } catch { return ''; } };
  /* 2026-11-26 속도: 문서 시나리오를 SCN_SHARDS(기본 4)개 시험으로 나눔. 시나리오마다 화면을 새로 열어(openScreen) 서로 상태를 넘기지 않음.
     SCP0005 J20261125_210634 읽기 단계 22.3분 중 이 시험 1개가 20.1분(시나리오 약 80건 차례 실행)이라 다른 작업자가 놀았음. 제목 '문서 시나리오 k/N' = --grep '문서 시나리오' 로 모두 고름 */
  const SCN_SHARDS = Math.max(1, Number(process.env.SCN_SHARDS) || 4);
  /* 2026-12-01 VMO 20261130233509_VISION_2: 언어 전환 시나리오(lang 단계)는 '문서 시나리오 언어' 시험 1개로 모음. e2e_shard.py WRITE_TITLES 가 이 제목을 차례 실행에만 넣음(언어 변경 요청이 읽기 단계에서 끊겨 묶음 전체를 다시 돌던 것).
     나머지는 종전 순번 % N 그대로(지난 기록의 읽기, 쓰기 구분 유지) */
  const isLangScn = (z: Record<string, string>): boolean => parseSteps(z.steps || '').some(s0 => s0.kind === 'lang');
  const scnShardOf = (z: Record<string, string>, zi: number): number => (isLangScn(z) ? SCN_SHARDS : zi % SCN_SHARDS);
  const scnTitle = (sk: number): string => (sk === SCN_SHARDS ? '언어' : `${sk + 1}/${SCN_SHARDS}`); /* judge.py test_ownership 이 읽는 템플릿 제목 꼴을 유지하려고 제목 식을 함수로 뺌 */
  for (let SK = 0; SK <= SCN_SHARDS; SK++) test(`문서 시나리오 ${scnTitle(SK)}`, async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 시나리오 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(Math.max(900_000, rs.length * 150_000)); /* 2026-11-04 자동 시나리오 행 수 비례(행당 150초 상한) */ const TAG = 'E2E @verify 시나리오'; const p = nscm.page; const SAVE_RE = new RegExp('[/](SAVE|INS|UPD|DEL|CONFIRM|REPLACE|EXECUTE|ACTION|TRANSFER|FIX|UNFIX|REJECT|REQUEST|COMPLETE|CANCEL|MODEL_CHANGE|MANUAL|APPROVE|COPY|CREATE|ERP_ERROR_CONFIRM|UPLOAD_SAVE|SET_|CUTOFF|SEND|STATUS_UPDATE|BPS|INTERFACE|VERSION_CREATE|VER_CREATE|GENERATE|BATCH|RUN|CALC|NEW(?=[/])|IF(?=[/]))[^/]*[/]call-proc', 'i'); /* 2026-11-04 T47 데이터 변경 버튼 코드 전부(SCM_ADM_MNU_BTN_MPG_M · REPLACE 등) — 종전 SAVE 계열만 가로채 Replace 는 서버로 나갔다 */
    const take = async (out: string[]) => { await p.waitForTimeout(800); const t = await p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible, .MuiSnackbar-root:visible').allInnerTexts().catch(() => [] as string[]); for (const z of t) { const v = z.replace(/\s+/g, ' ').trim(); if (v) out.push(v); } await nscm.clearDialogs(); };
    const scnList = readExpect('scenario_expect.csv').filter(z => z.menu_id === ID && (!process.env.SCN_ONLY || new RegExp(process.env.SCN_ONLY).test(z.name))).filter((z, zi) => scnShardOf(z, zi) === SK); if (!scnList.length) return; /* 이 분할의 시나리오 0건 */
    const scnMine = new Set(scnList.map(z => (rs.find(y => y.target.endsWith(`시나리오 ${z.name}`)) || { row_id: '' }).row_id).filter(Boolean)); /* 2026-11-26 나눈 시험 = 이 분할의 시나리오 행만 */
    for (const e of scnList) { const x = rs.find(y => y.target.endsWith(`시나리오 ${e.name}`)); if (!x) continue;
      console.log(`[시나리오] ${ID} '${e.name}' 시작 ${new Date().toTimeString().slice(0, 8)}`); /* 2026-11-11 T249: DMF0005 가 이 검사 안에서 두 번 무응답(18:58·21:20) — 어느 시나리오인지 로그에 남긴다 */
      let saves = 0; const saveBodies: string[] = []; await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); });
      let switched = ''; let langFrom = ''; let realSaved = false; let newRow0: Record<string, unknown> | null = null; let comboMark = 0; let lastTypedRow = -1; let lastTypedCol = ''; let lastTypedVal = ''; let lastDblVal = ''; const resolveTarget = async (col: string, bRaw: string) => { const tm = bRaw.match(/^(@cand:\d+|@row:\d+|@copy:(?:in|out))(?:@(.*))?$/); const b2 = tm ? (tm[2] ? `${tm[1]}@${tm[2]}` : tm[1]) : bRaw; const at = tm ? (tm[2] ? tm[1].length : -1) : b2.indexOf('@'); const val0 = at >= 0 ? b2.slice(0, at) : b2; const loc = at >= 0 ? b2.slice(at + 1) : ''; const locParts = loc.split('&'); const lm = locParts[0].match(/^([^=]+)=(.*)$/); const sameAs: string[] = locParts.slice(1).filter(z => /=@last$/.test(z)).map(z => z.replace(/=@last$/, '').trim()); const extraRe: [string, string][] = locParts.slice(1).filter(z => !/=@last$/.test(z) && z.includes('=')).map(z => [z.slice(0, z.indexOf('=')).trim(), z.slice(z.indexOf('=') + 1)] as [string, string]); const lastVals: Record<string, string> = lastTypedRow >= 0 && sameAs.length ? (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${lastTypedRow}] ? c.rows[${lastTypedRow}].dataItem : null; const o = {}; for (const k of ${JSON.stringify(sameAs)}) o[k] = d ? String(d[k] ?? '') : ''; return o; })()`).catch(() => ({}))) as Record<string, string> : {}; const row = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; const lc = ${JSON.stringify(lm ? lm[1].trim() : '')}; const lre = ${JSON.stringify(lm ? lm[2] : '')}; const same = ${JSON.stringify(lastVals)}; const ex = ${JSON.stringify(extraRe)}.map(([k, r]) => [k, new RegExp(r)]); if (lc) { const re = new RegExp(lre); for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I' || !re.test(String(d[lc] ?? ''))) continue; let ok = true; for (const k of Object.keys(same)) if (String(d[k] ?? '') !== same[k]) { ok = false; break; } for (const [k, r] of ex) if (!r.test(String(d[k] ?? ''))) { ok = false; break; } if (ok) return i; } return -1; } for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') return i; } return c.rows.length ? 0 : -1; })()`).catch(() => -1) as number; let val = val0; let how = ''; let rowSel = row; let col2 = col === '@LASTCOL' ? (lastTypedCol || col) : col; if (row >= 0 && /^@DYN(VAL)?$/.test(col2)) { /* 2026-11-03 그 행에서 실제 편집기가 열리는 첫 동적 칸 · 조건 행 여러 개면 편집 가능한 칸이 있는 첫 행(최대 10행) */ const pick = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c) return null; const lc = ${JSON.stringify(lm ? lm[1].trim() : '')}; const lre = ${JSON.stringify(lm ? lm[2] : '')}; const same = ${JSON.stringify(lastVals)}; const ex = ${JSON.stringify(extraRe)}.map(([k, r]) => [k, new RegExp(r)]); const cands = []; if (lc) { const re = new RegExp(lre); for (let i = 0; i < Math.min(c.rows.length, 30000) && cands.length < 10; i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I' || !re.test(String(d[lc] ?? ''))) continue; let ok = true; for (const k of Object.keys(same)) if (String(d[k] ?? '') !== same[k]) { ok = false; break; } for (const [k, r] of ex) if (!r.test(String(d[k] ?? ''))) { ok = false; break; } if (ok) cands.push(i); } } else { cands.push(${row}); /* 2026-11-05 SCP0111 P19: 조건 없는 @DYN 이 첫 행만 보고 '편집 칸 없음' ERROR — 행별 잠금(Measure) 화면. 기존 행이면 다음 기존 행 최대 50개까지 편집기 열리는 칸 탐색(신규 행 시작이면 그 행만) */ const d0 = c.rows[${row}] ? c.rows[${row}].dataItem : null; if (!(d0 && d0.CRUD_TYPE === 'I')) for (let i = ${row} + 1; i < Math.min(c.rows.length, 3000) && cands.length < 50; i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE !== 'I') cands.push(i); } } const needVal = ${col2 === '@DYNVAL'}; for (const rw of cands) { const d = c.rows[rw] ? c.rows[rw].dataItem : null; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (!(/^[WMD]?_?\\d{6,8}$/.test(String(k.binding || '')) || /^[WMDY]#\\d{4,8}#[A-Za-z0-9_]+$/.test(String(k.binding || ''))) || k.visible === false) continue; if (needVal) { const v = d ? d[String(k.binding)] : null; if (v === null || v === undefined || String(v).trim() === '' || Number.isNaN(Number(v)) || Number(v) === 0) continue; } c.scrollIntoView(rw, i); const ok = c.startEditing(true, rw, i); await new Promise(r => setTimeout(r, 60)); const open = !!c.activeEditor; c.finishEditing(true); if (ok && open) return { row: rw, b: String(k.binding), tried: cands.length }; } } return { row: -1, b: '', tried: cands.length }; })()`).catch(() => null) as { row: number; b: string; tried: number } | null; if (!pick || !pick.b) { how = `${col2} 에 맞는 편집 가능 동적 칸 없음(조건 행 ${pick ? pick.tried : 0}개 확인)`;
            /* 2026-11-19 미검증 해소(SCP0096 V-ca0b2246 D2): @DYNVAL 은 '수량' 값이 있는 칸 전제, 동적 칸이 전부 숫자 칸이 아니면(메타 dataType · 값 종류 Y·N) 시나리오 대상 아님(NA). 숫자 칸·숫자 값이 하나라도 있으면 종전대로 미검증 */
            if (col2 === '@DYNVAL') { const dg = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; let n = 0, numType = 0, numVal = 0; const types = {}; const vals = new Set(); const R = Math.min(c.rows.length, 500); for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const b = String(k.binding || ''); if (!(/^[WMD]?_?\\d{6,8}$/.test(b) || /^[WMDY]#\\d{4,8}#[A-Za-z0-9_]+$/.test(b)) || k.visible === false) continue; n++; types[String(k.dataType)] = (types[String(k.dataType)] || 0) + 1; if (k.dataType === 2) numType++; for (let r = 0; r < R; r++) { const d = c.rows[r].dataItem; const v = d ? d[b] : null; if (v === null || v === undefined || String(v).trim() === '') continue; if (!Number.isNaN(Number(v))) numVal++; else if (vals.size < 6) vals.add(String(v).slice(0, 10)); } } return { n, numType, numVal, types, vals: [...vals], rows: R }; })()`).catch(() => null) as { n: number; numType: number; numVal: number; types: Record<string, number>; vals: string[]; rows: number } | null;
              if (dg && dg.n > 0 && dg.numType === 0 && dg.numVal === 0) how = `${NOT_APPLICABLE_TAG} 동적 기간 칸 ${dg.n}개 모두 숫자 칸 아님(메타 dataType ${Object.entries(dg.types).map(([t, c]) => `${t}:${c}`).join(',')} · 값 종류 ${dg.vals.join(',') || '없음'} · ${dg.rows}행 확인), 수량 셀 편집 전제 없음`;
              else if (dg) how += ` · 동적 칸 ${dg.n}개 중 숫자 칸 ${dg.numType} · 숫자 값 ${dg.numVal}`; } }
          else { col2 = pick.b; rowSel = pick.row; /* 2026-12-02 T799(SSP0005 V-8bcce9c3 'Y'→'Y' 입력 안 됨): 동적 칸이 후보 목록 칸이면 시나리오 값(7) 대신 지금 값과 다른 후보를 넣는다(값 자체를 보는 단계가 뒤에 있으면 쓰지 않음) */
            if (/^\d+$/.test(val) && !parseSteps(e.steps).some(z => /^(cell|savehas|reqhas|req|val)$/.test(z.kind))) { const cd = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const k = c && c.columns.getColumn(${JSON.stringify(pick.b)}); if (!k || !k.dataMap || !k.dataMap.getDisplayValues) return null; return { v: k.dataMap.getDisplayValues(c.rows[${pick.row}].dataItem).map(String).filter(z => z.trim()), cur: String(c.getCellData(${pick.row}, k.index, true) ?? '') }; })()`).catch(() => null) as { v: string[]; cur: string } | null; if (cd && cd.v.length && !cd.v.includes(val)) { const nv = cd.v.find(z => z !== cd.cur); if (nv) val = nv; } } } } col = col2; if (row >= 0 && loc === '~edit') { /* 2026-11-05 SCP0111 P12: 행 단위 편집 칸(BOH_QTY = INV 행만) — '값@~edit' = 편집기가 실제 열리는 첫 기존 행(최대 3000행) */ const r3 = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c) return -1; const k = c.columns.getColumn(${JSON.stringify(col)}); if (!k || k.visible === false) return -2; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; c.scrollIntoView(i, k.index); const ok = c.startEditing(true, i, k.index); await new Promise(r => setTimeout(r, 30)); const open = !!c.activeEditor; c.finishEditing(true); if (ok && open) return i; } return -1; })()`).catch(() => -1) as number; if (r3 < 0) how = `${col} 편집기 열리는 기존 행 없음(${r3 === -2 ? '칸 없음·숨김' : '최대 3000행 확인'})`; else rowSel = r3; } if (row >= 0 && /^@(cand|row):\d+$/.test(val0)) { const r2 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const k = c.columns.getColumn(${JSON.stringify(col)}); if (!k) return null; const t = ${JSON.stringify(val0)}; const n = Number(t.split(':')[1]); if (t.startsWith('@row:')) { let k = 0; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; const v = String(d[${JSON.stringify(col)}] ?? '').trim(); if (!v) continue; k++; if (k === n) return v; } return null; } let st = false; try { st = !!c.startEditing(true, ${row}, k.index); } catch (e) { st = false; } /* 2026-11-06(SCP0037 F3 허위 FAIL): 편집 시작 뒤 행 조건으로 좁힌 dataMap 기준으로 후보를 고른다 */ if (!k.dataMap || typeof k.dataMap.getDisplayValues !== 'function') { if (st) { try { c.finishEditing(true); } catch (e) { /* ignore */ } } return null; } const vs = k.dataMap.getDisplayValues(c.rows[${row}].dataItem).map(String); if (st) { try { c.finishEditing(true); } catch (e) { /* ignore */ } } return vs[n - 1] ?? null; })()`).catch(() => null) as string | null; if (r2 === null || r2 === '') how = `값 토큰 ${val0} 해석 실패(값 없음)`; else val = r2; } let note = ''; let pend = ''; /* 2026-11-25 T562 AS-IS 기대 미확인 사유(합성 붙여넣기 뒤 ERROR) */ /* 2026-11-09(SCP0131 사용자 보고 'Copy & Paste 시 Plan Group 붙이기 안됨' 이 조치 필요에 없었음): 실제 사용자 경로 = 기존 행 셀 Copy(그리드 getClipString = Ctrl+C 결과) → 신규 행 붙여넣기. @copy:in = 그 행 후보(편집 시작 뒤 dataMap)에 있는 값을 가진 기존 행 셀의 Copy 결과 · @copy:out = 후보 밖 값(비활성 마스터 등)을 가진 기존 행 셀의 Copy 결과 — 기존 P08 은 후보 1번째 이름만 붙여 이 경로를 한 번도 시험하지 않았다 */ if (rowSel >= 0 && /^@copy:(in|out)$/.test(val0)) { const r4 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const k = c.columns.getColumn(${JSON.stringify(col)}); if (!k) return null; const dm0 = k.dataMap; const full = []; try { const dp = dm0 && dm0.displayMemberPath; for (const x of ((dm0 && dm0.collectionView && dm0.collectionView.sourceCollection) || [])) { const t = String(dp ? ((x || {})[dp] ?? '') : x).trim(); if (t && !full.includes(t)) full.push(t); } } catch (e) { /* 전체 후보 못 읽음 */ } let st = false; try { st = !!c.startEditing(true, ${rowSel}, k.index); } catch (e) { st = false; } const dm = k.dataMap; const keys = new Set(); let nd = 0; if (dm && typeof dm.getDisplayValues === 'function') for (const n of dm.getDisplayValues(c.rows[${rowSel}].dataItem)) { nd++; keys.add(String(dm.getKeyValue(n) ?? '').trim()); keys.add(String(n).trim()); } if (st) { try { c.finishEditing(true); } catch (e) { /* ignore */ } } const want = ${JSON.stringify(val0)} === '@copy:in'; const CR = c.selection.constructor; for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I' || i === ${rowSel}) continue; const v = String(d[${JSON.stringify(col)}] ?? '').trim(); if (!v) continue; if (keys.has(v) === want) return { i, v, clip: c.getClipString(new CR(i, k.index)), nk: nd }; } return { i: -1, nk: nd, n: c.rows.length, na: full.length, dom: full.filter(t => !keys.has(t)) }; })()`).catch(() => null) as { i: number; v?: string; clip?: string; nk: number; n?: number; na?: number; dom?: string[] } | null; if (!r4) how = `값 토큰 ${val0} 해석 실패(컬럼·그리드 없음)`; else if (r4.i < 0 && val0 === '@copy:out') { /* 2026-11-25 T562(SCP0005 F3 9행 V-6f2db8d3 등 '@copy:out 해석 실패(값 없음) — 후보 N건 밖 값을 가진 기존 행 없음'): 조회 8076행(조회 본문 조건 전부 빈 값 = 전체 · calls/_grid_main.json)에 후보 밖 값 행이 없어 전제가 데이터에 없다. 후보 건수도 코드·명칭 키 수/2 로 세어 코드=명칭(Y/N) 칸이 1건으로 찍혔다 → 표시 후보 수로 센다. DB 저장 없이 전제를 만든다: ① 칸 콤보 전체 후보(행 필터 전) 중 이 행 후보 밖 값이 있으면 그 값을 붙여넣는다(기존 행이 가졌을 값과 같은 종류 · 판정 경로 그대로). ② 전체 후보 = 이 행 후보(밖 값이 도메인에 없음)면 합성 토큰을 같은 붙여넣기 경로로 넣어 TO-BE 결과만 남기고 ERROR 로 둔다. AS-IS 붙여넣기는 프레임워크 SpreadInfo.cs:521 ClipboardPasteAsStringSkipHidden(FarPoint 라이브러리)이고 화면 cs 에 붙여넣기 처리가 없어 후보 밖 문자열 처리 결과를 원문으로 정할 수 없다(기대값 지어내지 않음) */ const base = `기존 행 후보 밖 값 0건/조회 ${r4.n ?? '?'}행 · 이 행 후보 ${r4.nk}건 · 칸 전체 후보 ${r4.na ?? '?'}건`; if ((r4.dom || []).length) { val = (r4.dom || [])[0]; note = `합성 값 '${val}'(${base} 중 이 행 후보 밖 ${(r4.dom || []).length}건 · T562)`; } else { val = 'ZZ_E2E_COPY_OUT'; note = `합성 값 '${val}'(${base} = 후보 밖 값 도메인에 없음 · T562)`; pend = `[AS-IS 기대 미확인] 후보 밖 값 전제가 데이터·도메인에 없음(${base}) → 합성 토큰 붙여넣기로 TO-BE 결과만 기록 · AS-IS 후보 밖 문자열 붙여넣기 결과는 FarPoint ClipboardPasteAsStringSkipHidden(SpreadInfo.cs:521) 라이브러리 동작이라 원문 미확인 · 같은 경로 P09(후보 밖 값 거부) 행 참조 — AS-IS 실측 또는 사람 판정 필요`; } } else if (r4.i < 0) how = `값 토큰 ${val0} 해석 실패(값 없음) — 이 행 후보 ${r4.nk}건 ${val0 === '@copy:in' ? '안' : '밖'} 값을 가진 기존 행 없음`; else { val = r4.clip || ''; note = `기존 행 r${r4.i} 원값 '${r4.v}' Copy='${val}'(이 행 후보 ${r4.nk}건 ${val0 === '@copy:in' ? '안' : '밖'})`; } } return { row: rowSel, val, loc, lm: !!lm, how, col, note, pend }; }; const sv = (v: string) => (v === '~' ? lastDblVal : v); const msgs: string[] = []; let failed = ''; let review = ''; let cellErr = ''; let popMark: { i: number; v: number } | null = null; let callMark = 0; let editor: boolean | null = null; const trail: string[] = []; let netReads = 0; const onNet = (q: import('@playwright/test').Request) => { if (q.method() !== 'GET' && ['xhr', 'fetch'].includes(q.resourceType()) && !SAVE_RE.test(q.url())) netReads++; }; p.on('request', onNet); const stat = async (nm: string) => { const q = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return 'no grid'; let i = 0; for (let k = 0; k < Math.min(c.rows.length, 30000); k++) { const d = c.rows[k].dataItem; if (d && d.CRUD_TYPE === 'I') i++; } /* 2026-11-18 SCP0111 V-2eed0400: 신규행이 맨 끝(r1261)에 들어가는 화면 — 앞 500행만 세면 '신규 0' */ return c.rows.length + '행·신규' + i; })()`).catch(() => '?'); trail.push(`${nm}:${q}·호출${nscm.calls.length}·요청${netReads}`); };
      /* 2026-11-14 T306: 시나리오 1건 감시 타이머. 대기 1건이 끝나지 않으면 페이지를 닫아 이 테스트를 끝낸다(주기 1 DMF0005 3.5h) */
      const SCN_CAP = Number(process.env.SCN_CAP_MS) || 1_200_000; let wdHit = false; const wd = setTimeout(() => { wdHit = true; console.log(`[시나리오] ${ID} '${e.name}' ${Math.round(SCN_CAP / 1000)}초 상한 초과 — 페이지 닫음(T306)`); p.close().catch(() => undefined); }, SCN_CAP);
      let SLA: LangAcct | null = null; /* 2026-11-19 언어 단계가 있는 시나리오 = 시작부터 언어 시험 계정으로(다른 화면 대기 없음) */
      try { try { if (!e.user && parseSteps(e.steps).some(s0 => s0.kind === 'lang')) { SLA = await enterLangAccount(nscm, `${ID} 시나리오 ${e.name}`); if (SLA) { switched = SLA.user; trail.push(`언어 시험 계정 ${SLA.user}`); } } if (e.user) { const uid = resolveScnUser(ID, e.user); if (!uid) failed = `[측정 경로 없음] 명부(users.json)에 계정 없음: ${e.user}`; else { try { await nscm.loginAs(uid); switched = uid; trail.push(`계정 ${uid}(${e.user})`); /* 2026-11-25 T530: 언어 단계가 있는 지정 계정 시나리오 = 그 계정을 다른 실행이 안 쓰면 계정 잠금으로 바로 전환(다른 화면 대기 없음) */ if (!SLA && parseSteps(e.steps).some(s0 => s0.kind === 'lang')) { const la = takeLangAccountFor(uid, `${ID} 시나리오 ${e.name}`); if (la) { SLA = la; trail.push(`언어 시험 계정 잠금 ${uid}`); if (la.staleOrig) { const st0 = await p.evaluate(async (lc: string) => { try { const r = await fetch('/api/user/session/lang-cd', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ langCd: lc }) }); return r.status; } catch { return 0; } }, la.staleOrig).catch(() => 0); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await p.waitForTimeout(2_000); trail.push(`끊긴 시험 언어 원복 ${la.staleOrig}(HTTP ${st0})`); } } else trail.push(`계정 ${uid} 다른 실행 사용 중 — 언어 전환은 다른 화면 대기(T200)`); } } catch (err) { failed = `계정 ${uid} 로그인 실패: ${errText(err, 100)}`; } } } const r = failed ? { authorized: false } : await nscm.openScreen(ID); if (!r.authorized) { if (!failed) failed = ('beDown' in r && r.beDown) ? '[BE 응답 없음] 화면 진입 실패(BE 정지 · 권한 아님 · 재실행 대상)' : '화면 권한 없음'; } else { await nscm.expandSearchArea().catch(() => undefined); await p.waitForTimeout(500); /* 2026-11-17 사용자 지적(SCP0104 SOP 탭 시나리오가 기본 탭에서 0행으로 돔): 자동 시나리오가 특정 시트 컬럼에서 만들어졌으면(근거 'sheet_columns <시트>.<컬럼>') 시트 이동 사실(sheet_nav.json)대로 그 시트로 간 뒤 실행 */ { const scSh = (/sheet_columns ([A-Z0-9_]+)\./i.exec(`${e.basis || ''} ${e.source || ''}`) || [])[1] || ''; if (scSh && sheetNav(ID, scSh)) { if (await clickSheetTab(nscm, scSh).catch(() => false)) { trail.push(`시트 ${scSh}`); /* 2026-11-17: 새 행을 만드는 시나리오(insert · 기존 행 복사 없음)는 미배정 선택 후보가 있는 조건(sheet_nav new_row_cond)으로 바꾼다, SCP0104 SOP 탭 81_HG 는 팝업 모델 전부 배정 */ const nrc = sheetNav(ID, scSh)?.new_row_cond; if (nrc && /(^|;)insert(;|$)/.test(e.steps) && !/@copy/.test(e.steps)) { for (const [lb, vv] of Object.entries(nrc)) { if (await setCondByLabel(nscm, lb, vv).catch(() => false)) trail.push(`새 행 조건 ${lb}=${vv}`); else trail.push(`새 행 조건 ${lb}=${vv} 못 맞춤`); } } } else failed = `[측정 경로 없음] 시트 ${scSh} 이동 실패(sheet_nav.json)`; } }
        for (const st of parseSteps(e.steps)) { if (failed) break; if (st.kind !== 'reqhas' && st.kind !== 'req') callMark = nscm.calls.length; if (trail.length) await p.screenshot({ path: path.join(process.env.E2E_RESULTS || DIR, `scn_${trail.length}.png`) }).catch(() => undefined); await stat(st.kind);
          if (st.kind === 'cond') { if (!(await setCondByLabel(nscm, st.a, st.b))) failed = `조건 ${st.a}=${st.b} 못 맞춤`; await p.waitForTimeout(600); await take(msgs); }
          else if (st.kind === 'btnhide' || st.kind === 'btnshow') { const vis = await nscm.subButton(st.a).isVisible({ timeout: 2_000 }).catch(() => false); if (st.kind === 'btnhide' && vis) cellErr = `${st.a} 버튼이 보임`; else if (st.kind === 'btnshow' && !vis) cellErr = `${st.a} 버튼이 안 보임`; else trail.push(`${st.a} ${vis ? '보임' : '숨김'}`); }
          else if (st.kind === 'exists') { await p.locator(st.a).first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => undefined); const n = await p.locator(st.a).count().catch(() => -1); if (n < 0) failed = `선택자 오류 ${st.a}`; else if (!n) cellErr = `화면 요소 ${st.a} 없음`; else trail.push(`요소 ${n}개`); }
          else if (st.kind === 'noload') { await p.evaluate(`(() => { window.__lt = []; window.__lo = new MutationObserver(() => { for (const e of document.querySelectorAll('.MuiSnackbar-root, [role="alert"], .Toastify__toast')) { const t = (e.textContent || '').trim(); if (t && /loading|로딩|불러오는/i.test(t) && !window.__lt.includes(t)) window.__lt.push(t.slice(0, 60)); } }); window.__lo.observe(document.body, { childList: true, subtree: true, characterData: true }); })()`).catch(() => undefined); await nscm.search().catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(800); const lt = await p.evaluate(`(() => { window.__lo && window.__lo.disconnect(); return window.__lt || []; })()`).catch(() => null) as string[] | null; if (lt === null) failed = '문구 감시 실패'; else if (lt.length) cellErr = `조회 중 로딩 토스트: ${lt[0]}`; else trail.push('조회 중 로딩 토스트 0'); await take(msgs); }
          else if (st.kind === 'tab') { const rx = new RegExp(`^\\s*${st.a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i'); const t = p.getByRole('tab', { name: rx }).first(); const el = (await t.isVisible({ timeout: 2_000 }).catch(() => false)) ? t : p.getByRole('button', { name: rx }).first(); if (!(await el.isVisible({ timeout: 2_000 }).catch(() => false))) failed = `탭 ${st.a} 없음`; else { await el.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await take(msgs); } }
          else if (st.kind === 'anyhas') { const n = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; let n = 0; for (let i = 0; i < Math.min(c.rows.length, 5000); i++) { const d = c.rows[i].dataItem; if (d && String(d[${JSON.stringify(st.a)}] ?? '') === ${JSON.stringify(sv(st.b))}) n++; } return n; })()`).catch(() => -1) as number; if (n <= 0) { const vs = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return ''; const s = new Set(); for (let i = 0; i < Math.min(c.rows.length, 5000); i++) { const d = c.rows[i].dataItem; if (d) s.add(String(d[${JSON.stringify(st.a)}])); } return [...s].slice(0, 6).join('/'); })()`).catch(() => '') as string; failed = `전제 행 없음(${st.a}=${st.b} · 실제 값 ${vs})`; } else trail.push(`전제 행 ${n}건`); }
          else if (st.kind === 'val') { const v = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || !c.rows.length) return null; let d = null; for (let i = 0; i < Math.min(c.rows.length, 500); i++) { const x = c.rows[i].dataItem; if (x && x.CRUD_TYPE === 'I') { d = x; break; } } return d ? String(d[${JSON.stringify(st.a)}] ?? '') : null; })()`).catch(() => null) as string | null; if (v === null) failed = '신규 행 없음(Insert 가 이 그리드에 행을 안 만듦)'; else if (v !== st.b) cellErr = `${st.a} 값 '${v}' ≠ 기대 '${st.b}'`; else trail.push(`${st.a}=${v}`); }
          else if (st.kind === 'gridcols') { const cols = st.a.split(',').map(z => z.trim()); await p.evaluate(`window.__e2eGridCols = ${JSON.stringify(cols)}`).catch(() => undefined); const pt = await probe.cellCenter(p, 0, cols[0]).catch(() => null) as { x: number; y: number } | null; if (pt) { await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300); await p.keyboard.press('Escape').catch(() => undefined); } else trail.push('활성화 클릭 못 함(행 없음)'); }
          else if (st.kind === 'seek') { const cnt = `(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; let n = 0; for (let i = 0; i < Math.min(c.rows.length, 500); i++) { const d = c.rows[i].dataItem; if (d && String(d[${JSON.stringify(st.a)}] ?? '') === ${JSON.stringify(st.b)}) n++; } return n; })()`; const want = await p.evaluate('window.__e2eGridCols').catch(() => null); let hit = -1; let tried = 0; for (let r = 1; r < 41 && hit < 0; r++) { await p.evaluate('window.__e2eGridCols = null').catch(() => undefined); const b = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || c.rows.length <= ${r}) return ''; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && k.binding) { c.scrollIntoView(${r}, i); return String(k.binding); } } return ''; })()`).catch(() => '') as string; if (!b) break; await p.waitForTimeout(150); const pt = await probe.cellCenter(p, r, b).catch(() => null) as { x: number; y: number } | null; if (!pt) break; await p.mouse.dblclick(pt.x, pt.y); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(600); await p.keyboard.press('Escape').catch(() => undefined); tried++; await p.evaluate(`window.__e2eGridCols = ${JSON.stringify(want)}`).catch(() => undefined); if (((await p.evaluate(cnt).catch(() => -1)) as number) > 0) hit = r; } await p.evaluate(`window.__e2eGridCols = ${JSON.stringify(want)}`).catch(() => undefined); if (hit < 0) failed = `전제 행 못 찾음(${st.a}=${st.b} · 상단 ${tried}행 탐색)`; else { trail.push(`상단 ${hit}번째 행에서 ${st.a}=${st.b} 찾음`); /* 상단 더블클릭이 활성 그리드를 상단으로 돌려놓으므로 대상 그리드를 다시 클릭해 활성화 */ const pt2 = await probe.cellCenter(p, 0, st.a).catch(() => null) as { x: number; y: number } | null; if (pt2) { await p.mouse.click(pt2.x, pt2.y); await p.waitForTimeout(300); await p.keyboard.press('Escape').catch(() => undefined); } } await take(msgs); }
          else if (st.kind === 'gridcands') { const mm = (st.b ? `${st.a}=${st.b}` : st.a).match(/^([^!~=*]+?)\s*(!~|\*~|~|=)\s*(.*)$/); if (!mm) failed = `gridcands 형식 오류 ${st.a}`; else { const col = mm[1].trim(); const op = mm[2]; const arg = mm[3].trim(); const row = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || !c.rows.length) return -1; for (let i = 0; i < Math.min(c.rows.length, 500); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') return i; } return 0; })()`).catch(() => -1) as number; if (row < 0) failed = '후보 볼 행 없음'; else { const pt = await probe.cellCenter(p, row, col).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `칸 위치 못 찾음 ${col}`; else { const allv = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const k = c && c.columns.getColumn(${JSON.stringify(col)}); if (!k || !k.dataMap || typeof k.dataMap.getDisplayValues !== 'function') return null; return k.dataMap.getDisplayValues().map(String); })()`).catch(() => null) as string[] | null; const allc = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const k = c && c.columns.getColumn(${JSON.stringify(col)}); const dm = k && k.dataMap; if (!dm || !dm.collectionView) return null; const vp = dm.selectedValuePath; return (dm.collectionView.sourceCollection || []).map(x => String(vp ? ((x || {})[vp] ?? '') : x)); })()`).catch(() => null) as string[] | null; /* 2026-11-25 T561 칸 dataMap 코드 전체(행 필터 전) = 서버 응답 식별용 */ /* T75 행 필터 전 전체 후보 — 2026-11-06 SCP0037 C1 허위 FAIL: 편집 시작 때 dataMap 을 행 조건 후보로 교체하는 화면은 편집 뒤에 읽으면 전체 후보도 좁혀진다 → 더블클릭 전에 읽는다 */ await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(600); const vals = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const k = c.columns.getColumn(${JSON.stringify(col)}); if (!k || !k.dataMap || typeof k.dataMap.getDisplayValues !== 'function') return null; return k.dataMap.getDisplayValues(c.rows[${row}].dataItem).map(String); })()`).catch(() => null) as string[] | null; await p.keyboard.press('Escape').catch(() => undefined); await take(msgs); if (!vals) failed = `칸 ${col} 에 콤보(dataMap) 없음`; else if (op === '=') { const cid = arg.replace(/^@combo:/, ''); let rec = [...nscm.combos].reverse().find(z => (z.url + ' ' + z.body).includes(cid)); let recHow = ''; /* 2026-11-25 T561(SCP0005 C1 V-1f03b82a LT_TYPE·V-2e931168 TRANSPORT_MODE '서버 콤보 LookupCommon 응답 없음(수집 54·78건)'): 시나리오 콤보 ID 는 AS-IS(UP_FX_GetCommonDataList LookupCommon + 메타)인데 TO-BE 그리드는 TO-BE 메타 CELL_COMBO_DATA_TYPE(LtType·TransportModeCode·YesOrNo)으로 admin/combo?src=grid 를 부른다(DataGrid.tsx:1123 · 수집 본문 comboId LtType·TransportModeCode·YesOrNo). sheet_columns.csv 내보내기에 CELL_COMBO_DATA_TYPE 열이 없어 T552(gen_expect) 대체가 안 걸렸다. 그 ID 요청이 없으면 이 칸 dataMap 코드(행 필터 전 전체)와 코드가 가장 많이 겹치는 그리드 콤보 응답을 이 칸의 실제 원천으로 보고 같은 대조(화면에만·서버에만)를 한다. AS-IS 후보 집합과의 대조는 combo_oracle B4 가 따로 한다 */ if (!rec && arg.startsWith('@combo:') && allc && allc.length) { const cs = new Set(allc.filter(v => v.trim())); const pool = nscm.combos.filter(z => /[?&]src=grid\b/i.test(z.url) && (z.rows || []).length); let best: (typeof nscm.combos)[number] | null = null; let bs = 0; for (const z of (pool.length ? pool : nscm.combos.filter(y => (y.rows || []).length))) { const zc = new Set((z.rows || []).map(w => w.c)); const inter = [...cs].filter(v => zc.has(v)).length; const sc = inter / ((cs.size + zc.size - inter) || 1); if (inter && sc > bs) { bs = sc; best = z; } } if (best) { rec = best; let tid = ''; try { tid = String((JSON.parse(best.body || '{}') as Record<string, unknown>).comboId || ''); } catch { tid = ''; } recHow = ` · 서버 콤보 ${cid} 요청 없음(수집 ${nscm.combos.length}건) → 칸 dataMap 코드 ${cs.size}건과 코드 겹침 최대 그리드 콤보 응답 ${tid || best.url.slice(-40)}(겹침 ${Math.round(bs * 100)}%)로 대조 · AS-IS ${cid} 후보 대조는 combo_oracle B4(T561)`; } }  if (!arg.startsWith('@combo:')) failed = `gridcands = 는 @combo:ID 만 지원(${arg})`; else if (!rec) failed = `서버 콤보 ${cid} 응답 없음(수집 ${nscm.combos.length}건)`; else { const names = new Set((rec.rows || []).map(z => z.v)); const extra = vals.filter(v => !names.has(v)); const miss = [...names].filter(v => v.trim() && !vals.includes(v)); if (!vals.length) cellErr = `${col} 후보 0건(서버 ${names.size}건)`; else if (!extra.length && miss.length && allv && allv.length > vals.length && [...names].every(v => !v.trim() || allv.includes(v))) trail.push(`${col} 후보 ${vals.length}건 = 행 조건 필터(이 행 기준 · 필터 전 전체 ${allv.length}건 ⊇ 서버 ${cid} ${names.size}건) — T75`); else if (extra.length || miss.length) cellErr = `${col} 후보 ${vals.length}건 ≠ 서버 콤보 ${cid} ${names.size}건${extra.length ? ` · 화면에만: ${extra.slice(0, 4).join(', ')}` : ''}${miss.length ? ` · 서버에만(화면 누락): ${miss.slice(0, 4).join(', ')}` : ''}`; else trail.push(`${col} 후보 ${vals.length}건 = 서버 ${cid} ${names.size}건${recHow}`); if (recHow && cellErr) cellErr += recHow; } } else { const re = new RegExp(arg, 'i'); const hit = vals.filter(v => re.test(v)); if (op === '*~' && hit.length < vals.length) cellErr = `${col} 후보 ${vals.length}건 중 /${arg}/ 불일치: ${vals.filter(v => !re.test(v)).slice(0, 6).join(', ')}`; else if (op === '~' && !hit.length) cellErr = `${col} 후보에 /${arg}/ 없음(후보 ${vals.length}: ${vals.slice(0, 20).join(', ')})`; else if (op === '!~' && hit.length) cellErr = `${col} 후보에 /${arg}/ 있음: ${hit.slice(0, 4).join(', ')}`; else trail.push(`${col} 후보 ${vals.length}건 /${arg}/ ${hit.length}건`); } } } } }
          else if (st.kind === 'cell') { const cm = st.a.match(/^\s*(~|\d+)\s*,\s*(.+)$/); if (!cm) failed = `cell 형식 오류 ${st.a}`; else { const row = cm[1] === '~' ? lastTypedRow : Number(cm[1]); const col = cm[2].trim() === '@LAST' ? lastTypedCol : cm[2].trim(); if (row < 0) failed = '행 미지정(앞선 type 없음)'; else { const readV = async () => await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || c.rows.length <= ${row}) return null; const d = c.rows[${row}].dataItem; return d ? String(d[${JSON.stringify(col)}] ?? '') : null; })()`).catch(() => null) as string | null; const okV = (x: string | null) => x !== null && (st.b.startsWith('~') ? new RegExp(st.b.slice(1)).test(x) : x === st.b); let v = await readV(); for (let k = 0; k < 6 && !okV(v); k++) { await p.waitForTimeout(500); v = await readV(); } if (v === null) failed = `행 ${row} 없음`; else if (st.b.startsWith('~')) { if (!new RegExp(st.b.slice(1)).test(v)) cellErr = `${col}@${row} 값 '${v}' 이 /${st.b.slice(1)}/ 아님`; else trail.push(`${col}@${row}='${v}'`); } else if (v !== st.b) cellErr = `${col}@${row} 값 '${v}' ≠ 기대 '${st.b}'`; else trail.push(`${col}@${row}='${v}'`); } } }
          else if (st.kind === 'samekey') { const at = st.b.indexOf('@'); const val = at >= 0 ? st.b.slice(0, at) : st.b; const keys = at >= 0 ? st.b.slice(at + 1).split(',').map(z => z.trim()).filter(Boolean) : []; if (!keys.length) failed = 'samekey 키 칸 없음'; else { const found = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const K = ${JSON.stringify(keys)}; const col = ${JSON.stringify(st.a)}; const nv = ${JSON.stringify(val)}; const kf = d => K.map(k => String(d[k] ?? '').trim().toUpperCase()).join('|'); const g = {}; const n = Math.min(c.rows.length, 3000); for (let i = 0; i < n; i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; const k = kf(d); if (K.some(x => !String(d[x] ?? '').trim())) continue; (g[k] = g[k] || []).push(i); } for (const k of Object.keys(g)) { const rows = g[k]; if (rows.length < 2) continue; const d = c.rows[rows[0]].dataItem; if (String(d[col] ?? '') === nv) continue; return { row: rows[0], others: rows.slice(1), key: k }; } return { row: -1, others: [], key: '' }; })()`).catch(() => null) as { row: number; others: number[]; key: string } | null; if (!found) failed = '그리드 없음'; else if (found.row < 0) failed = `같은 키(${keys.join(',')}) 묶음 행 없음(현재 조회 결과)`; else { await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.scrollIntoView(${found.row}, 0); })()`).catch(() => undefined); const ty = await typeCell(nscm, found.row, st.a, val); if (!ty.ok) failed = `칸 ${st.a} 입력 실패: ${ty.how}`; else { lastTypedRow = found.row; await take(msgs); const chk = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const col = ${JSON.stringify(st.a)}; const out = []; for (const i of ${JSON.stringify(found.others)}) { const d = c.rows[i].dataItem; out.push({ i, v: d ? String(d[col] ?? '') : null, crud: d ? String(d.CRUD_TYPE ?? '') : '' }); } return out; })()`).catch(() => null) as { i: number; v: string | null; crud: string }[] | null; if (!chk) failed = '묶음 행 재확인 실패'; else { const bad = chk.filter(z => z.v !== val); const notMod = chk.filter(z => z.v === val && z.crud !== 'M'); if (bad.length) cellErr = `${st.a}@${found.row}=${val} 입력 후 같은 키 ${found.key} 행 ${bad.map(z => `${z.i}('${z.v}')`).join(', ')} 값 안 바뀜(묶음 ${chk.length + 1}행)`; else if (notMod.length) cellErr = `같은 키 행 ${notMod.map(z => z.i).join(', ')} 값은 ${val} 이나 수정 표시(CRUD M) 없음`; else trail.push(`키 ${found.key} 묶음 ${chk.length + 1}행 모두 ${val}·M`); } } } } }
          else if (st.kind === 'insertat') { const n = Number(st.a); const b = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || c.rows.length <= ${n}) return ''; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && k.binding) { c.scrollIntoView(${n}, i); return String(k.binding); } } return ''; })()`).catch(() => '') as string; if (!b) failed = `행 ${n} 없음(행 수 부족)`; else { await p.waitForTimeout(150); const pt = await probe.cellCenter(p, n, b).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `행 ${n} 칸 위치 못 찾음`; else { await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300); await p.keyboard.press('Escape').catch(() => undefined); const before = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return c ? c.rows.length : -1; })()`).catch(() => -1) as number; const ib = nscm.subButton('Insert'); if (!(await ib.isVisible({ timeout: 3_000 }).catch(() => false))) failed = 'Insert 버튼 없음'; else { await ib.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); await take(msgs); const pos = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const out = []; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') out.push(i); } return { rows: c.rows.length, news: out }; })()`).catch(() => null) as { rows: number; news: number[] } | null; if (!pos || pos.rows <= before) failed = `Insert 뒤 행이 늘지 않음(${before}→${pos ? pos.rows : '?'})`; else if (!pos.news.length) failed = '신규 행(CRUD I) 없음'; else if (!pos.news.includes(n)) cellErr = `선택 행 ${n} 위가 아니라 ${pos.news.join(',')} 위치에 신규 행 생김(행 ${before}→${pos.rows})`; else trail.push(`신규 행 위치 ${n}(선택 행 바로 위)`); } } } }
          else if (st.kind === 'clickrow') { const row = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; const re = new RegExp(${JSON.stringify(st.b)}); for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && re.test(String(d[${JSON.stringify(st.a)}] ?? ''))) { c.scrollIntoView(i, 0); return i; } } return -1; })()`).catch(() => -1) as number; if (row < 0) failed = `행 없음(${st.a}=/${st.b}/)`; else { await p.waitForTimeout(150); const pt = await probe.cellCenter(p, row, st.a).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `행 ${row} 칸 ${st.a} 위치 못 찾음`; else { await p.mouse.click(pt.x, pt.y); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(600); await p.keyboard.press('Escape').catch(() => undefined); trail.push(`행 ${row} 클릭(${st.a})`); await take(msgs); } } }
          else if (st.kind === 'fmt') { const fm = st.a.match(/^(.+?)\s*~\s*(.+?)(?:@(\d+))?$/); if (!fm) failed = `fmt 형식 오류 ${st.a}`; else { const col = fm[1].trim(); const re = new RegExp(fm[2]); const n = Number(fm[3] || 10); const rows = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return c ? c.rows.length : -1; })()`).catch(() => -1) as number; if (rows <= 0) failed = '행 없음'; else { const bad: string[] = []; const seen: string[] = []; for (let i = 0; i < Math.min(n, rows); i++) { const cs = await probe.cellStyle(p, i, col).catch(() => null) as { text?: string; err?: string } | null; if (!cs || cs.err !== undefined || cs.text === undefined) { failed = `행 ${i} 칸 ${col} 표시 글자 못 읽음(${cs && cs.err ? cs.err : '요소 없음'})`; break; } seen.push(cs.text); if (!re.test(cs.text)) bad.push(`${i}:'${cs.text}'`); } if (!failed) { if (bad.length) cellErr = `${col} 표시 ${Math.min(n, rows)}행 중 /${fm[2]}/ 불일치 ${bad.length}: ${bad.slice(0, 5).join(', ')}`; else trail.push(`${col} ${Math.min(n, rows)}행 표시 전부 /${fm[2]}/ (예 ${seen.slice(0, 2).join(' · ')})`); } } } }
          else if (st.kind === 'review') { review = `[업무 결정 대기] ${st.a}`; trail.push(`관측: 문구 '${msgs.join(' | ').slice(0, 160)}' · 저장 요청 ${saves}`); }
          else if (st.kind === 'setcell') { const at = st.b.indexOf('@'); const val = at >= 0 ? st.b.slice(0, at) : st.b; const loc = at >= 0 ? st.b.slice(at + 1) : ''; const lm = loc.match(/^([^=]+)=(.*)$/); const r2 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return { row: -1, how: '그리드 없음' }; const lc = ${JSON.stringify(lm ? lm[1].trim() : '')}; const lre = ${JSON.stringify(lm ? lm[2] : '')}; let row = -1; if (lc) { const re = new RegExp(lre); for (let i = 0; i < Math.min(c.rows.length, 2000); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE !== 'I' && re.test(String(d[lc] ?? ''))) { row = i; break; } } } else { row = ${lastTypedRow}; if (row < 0) { for (let i = 0; i < Math.min(c.rows.length, 300); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') { row = i; break; } } } if (row < 0 && c.rows.length) row = 0; } if (row < 0) return { row, how: '행 없음' }; const col = c.columns.getColumn(${JSON.stringify(st.a)}); if (!col) return { row, how: '칸 없음' }; c.setCellData(row, col.index, ${JSON.stringify(val)}, true, true); const d = c.rows[row].dataItem; return { row, how: '', now: String(d ? d[${JSON.stringify(st.a)}] ?? '' : '') }; })()`).catch(() => null) as { row: number; how: string; now?: string } | null; if (!r2 || r2.row < 0) failed = `setcell ${st.a}: ${r2 ? r2.how : '평가 실패'}`; else if (r2.how) failed = `setcell ${st.a}: ${r2.how}`; else { lastTypedRow = r2.row; trail.push(`${st.a}@${r2.row}:='${r2.now}'`); await p.waitForTimeout(300); await take(msgs); } }
          else if (st.kind === 'nonehas') { const want = sv(st.b); const n = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; let n = 0; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && String(d[${JSON.stringify(st.a)}] ?? '') === ${JSON.stringify(want)}) n++; } return n; })()`).catch(() => -1) as number; if (n < 0) failed = '그리드 없음'; else if (n > 0) cellErr = `${st.a}=${want} 행이 ${n}건 남아 있음`; else trail.push(`${st.a}=${want} 행 0`); }
          else if (st.kind === 'nomsg') { if (msgs.length) cellErr = `여기까지 안내·토스트 ${msgs.length}건: '${msgs[0].slice(0, 100)}'`; else trail.push('안내 0'); }
          else if (st.kind === 'weekedge') { const wm = st.a.match(/^D(?::([+-]\d+))?@(.+)$/); if (!wm) failed = `weekedge 형식 오류 ${st.a}`; else { const off = Number(wm[1] || 0); const lc = wm[2].trim(); const now = new Date(); const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (1 - now.getDay()) + off); const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; const boundary = ymd(mon); const q = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const re = new RegExp(${JSON.stringify(st.b)}); let row = -1; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE !== 'I' && re.test(String(d[${JSON.stringify(lc)}] ?? ''))) { row = i; break; } } const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const m = /^D_?(\\d{8})$/.exec(String(k.binding || '')); if (m && k.visible !== false) o.push({ d: m[1], b: String(k.binding) }); } return { row, cols: o }; })()`).catch(() => null) as { row: number; cols: { d: string; b: string }[] } | null; if (!q) failed = '그리드 없음'; else if (q.row < 0) failed = `조건 ${lc}=/${st.b}/ 행 없음`; else if (!q.cols.length) failed = '일자 칸(D_) 없음'; else { const pickD = q.cols.filter(z => z.d < boundary).slice(-3).concat(q.cols.filter(z => z.d >= boundary).slice(0, 3)); const cells: { d: string; editable: boolean | null }[] = []; for (const z of pickD) { const ed = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; const col = c.columns.getColumn(${JSON.stringify(z.b)}); if (!col) return null; c.scrollIntoView(${q.row}, col.index); const ok = c.startEditing(true, ${q.row}, col.index); await new Promise(r => setTimeout(r, 120)); const open = !!c.activeEditor; c.finishEditing(true); if (!(ok && open) && !c.cells.getCellElement(${q.row}, col.index)) return null; /* T54 미렌더 칸(고정 폭 > 가시 폭) = 측정 불가 · 잠김 아님 */ return !!(ok && open); })()`).catch(() => null) as boolean | null; cells.push({ d: z.d, editable: ed }); } await take(msgs); const we = judgeWeekEdge({ cells, boundary }); trail.push(`행 ${q.row} · ${we.why} · 표본 ${cells.map(x => `${x.d}${x.editable ? '편집' : x.editable === false ? '잠김' : '?'}`).join(' ')}`); if (we.kind === 'none') failed = we.why; else if (we.kind === 'bad') cellErr = we.why; } } }
          else if (st.kind === 'paste') { const rt0 = await resolveTarget(st.a, st.b); const { row, val, loc, lm } = rt0; const colP = rt0.col; if (row < 0) failed = lm ? `조건 ${loc} 에 맞는 행 없음` : '붙여넣을 행 없음'; else if (rt0.how) failed = rt0.how; else { lastTypedRow = row; lastTypedCol = colP; lastTypedVal = val; await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined); const wrote = await p.evaluate(`navigator.clipboard.writeText(${JSON.stringify(val)}).then(() => true).catch(() => false)`).catch(() => false) as boolean; if (!wrote) failed = '클립보드 쓰기 실패(권한)'; else { await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.scrollIntoView(${row}, 0); })()`).catch(() => undefined); const pt = await probe.cellCenter(p, row, colP).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `칸 ${colP} 위치 못 찾음`; else { const before = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${row}] ? c.rows[${row}].dataItem : null; return d ? String(d[${JSON.stringify(colP)}] ?? '') : ''; })()`).catch(() => '') as string; await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(200); /* 2026-11-09(SCP0127 2·3번 · SCP0131 2·3번 허위 판정): 헤드리스 Ctrl+V 는 그리드에 닿지 않는다(probe.pasteText 주석 · 2026-11-02 이벤트 0건) — 전 화면 P08 붙여넣기가 ''→'' 로 남고 P09 '후보 밖 거부' 는 헛 PASS 였다 → 공용 DataGrid paste 리스너와 같은 setClipString(pastingCell·pastedCell) 경로로 붙여넣는다 */ const pasted = await probe.pasteText(p, row, colP, val).catch(() => false); if (!pasted) failed = `칸 ${colP} 붙여넣기 API 실패(컬럼 없음)`; await p.waitForTimeout(800); await take(msgs); const after = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${row}] ? c.rows[${row}].dataItem : null; return d ? String(d[${JSON.stringify(colP)}] ?? '') : ''; })()`).catch(() => '') as string; trail.push(`${colP}@${row} 붙여넣기 '${val}'${rt0.note ? ' [' + rt0.note + ']' : ''}: '${before}'→'${after}'`); if (rt0.pend && !failed) failed = `${rt0.pend} · TO-BE '${before}'→'${after}'`; } } } }
          else if (st.kind === 'dynlock') { const mt = st.b.match(/^(.*):(ALL|NONE|M>@set:[^:]+|M>@ym:[+-]?\d+|D>@mon:[+-]?\d+|W>@mon:[+-]?\d+)$/); const reS = mt ? mt[1] : st.b; const modeS = mt ? mt[2] : ''; let mode: 'ALL' | 'NONE' | 'GT' = 'ALL'; let boundary = ''; if (modeS === 'ALL') mode = 'ALL'; else if (modeS === 'NONE') mode = 'NONE'; else { const sm = modeS.match(/^M>@set:([^.]+)\.(.+)$/); const ym = modeS.match(/^M>@ym:([+-]?\d+)$/); const dm = modeS.match(/^D>@mon:([+-]?\d+)$/); const wm2 = modeS.match(/^W>@mon:([+-]?\d+)$/); const pad = (n: number) => String(n).padStart(2, '0'); if (sm) { mode = 'GT'; const last = [...nscm.calls].reverse().find(z => z.sets && z.sets[sm[1]]); const v = last && last.sets ? String((last.sets[sm[1]][0] || {})[sm[2]] ?? '') : ''; boundary = v.replace(/[^0-9]/g, '').slice(0, 6); if (!boundary) failed = `조회 응답 부가셋 ${sm[1]}.${sm[2]} 값 없음(수집 ${nscm.calls.filter(z => z.sets).length}건 · 키 ${[...new Set(nscm.calls.flatMap(z => z.sets ? Object.entries(z.sets).map(([k, v]) => `${k}[${Object.keys(v[0] || {}).slice(0, 4).join('/')}]`) : []))].slice(0, 8).join(', ')})`; } else if (ym) { mode = 'GT'; const d = new Date(); d.setMonth(d.getMonth() + Number(ym[1])); boundary = `${d.getFullYear()}${pad(d.getMonth() + 1)}`; } else if (dm) { mode = 'GT'; const d = new Date(); const b = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (1 - d.getDay()) + Number(dm[1])); boundary = `${b.getFullYear()}${pad(b.getMonth() + 1)}${pad(b.getDate())}`; } else if (wm2) { mode = 'GT'; const d = new Date(); const b = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (1 - d.getDay()) + Number(wm2[1])); const t = new Date(Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); const wk = Math.ceil((((t.getTime() - y0.getTime()) / 86400000) + 1) / 7); boundary = `${b.getFullYear()}${pad(b.getMonth() + 1)}${pad(wk)}`; } else failed = `dynlock 모드 해석 불가 ${modeS}`; } if (!failed) { const q = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const re = new RegExp(${JSON.stringify(reS)}); let row = -1; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE !== 'I' && re.test(String(d[${JSON.stringify(st.a)}] ?? ''))) { row = i; break; } } const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const m = /^[WMD]?_?(\\d{6,8})$/.exec(String(k.binding || '')); if (m && k.visible !== false) o.push({ d: m[1], b: String(k.binding) }); } return { row, cols: o }; })()`).catch(() => null) as { row: number; cols: { d: string; b: string }[] } | null; if (!q) failed = '그리드 없음'; else if (q.row < 0) failed = `조건 ${st.a}=/${reS}/ 행 없음`; else if (!q.cols.length) failed = '동적 기간 칸 없음'; else { const pick = mode === 'GT' ? q.cols.filter(z => z.d.slice(0, boundary.length) <= boundary).slice(-3).concat(q.cols.filter(z => z.d.slice(0, boundary.length) > boundary).slice(0, 3)) : q.cols.slice(0, 3).concat(q.cols.slice(-2)); const cells: { d: string; editable: boolean | null }[] = []; for (const z of pick) { const ed = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; const col = c.columns.getColumn(${JSON.stringify(z.b)}); if (!col) return null; c.scrollIntoView(${q.row}, col.index); const ok = c.startEditing(true, ${q.row}, col.index); await new Promise(r => setTimeout(r, 120)); const open = !!c.activeEditor; c.finishEditing(true); if (!(ok && open) && !c.cells.getCellElement(${q.row}, col.index)) return null; /* T54 미렌더 칸(고정 폭 > 가시 폭) = 측정 불가 · 잠김 아님 */ return !!(ok && open); })()`).catch(() => null) as boolean | null; cells.push({ d: z.d, editable: ed }); } await take(msgs); const dj = judgeDynLock({ cells, mode, boundary }); trail.push(`행 ${q.row} · ${dj.why} · 표본 ${cells.map(x => `${x.d}${x.editable ? '편집' : x.editable === false ? '잠김' : '?'}`).join(' ')}`); if (dj.kind === 'none') failed = dj.why; else if (dj.kind === 'bad') cellErr = dj.why; } } }
          else if (st.kind === 'dbcell') { const cm = st.a.match(/^\s*(~|\d+)\s*,\s*(.+)$/); if (!cm) failed = `dbcell 형식 오류 ${st.a}`; else { const row = cm[1] === '~' ? lastTypedRow : Number(cm[1]); const col = cm[2].trim(); let dbv: string | null = null; let dbErr = ''; try { const out = execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'dbq.py'), st.b, lastTypedVal], { encoding: 'utf8', timeout: 60_000 }); const j = JSON.parse(out) as { ok: boolean; rows?: string[][]; err?: string }; if (!j.ok) dbErr = j.err || 'DB 조회 실패'; else dbv = j.rows && j.rows.length ? (j.rows[0][0] ?? '') : ''; } catch (e) { dbErr = String(e).slice(0, 120); } if (dbErr) failed = `DB 조회 실패: ${dbErr}`; else { const readV = async () => await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || c.rows.length <= ${row}) return null; const d = c.rows[${row}].dataItem; return d ? String(d[${JSON.stringify(col)}] ?? '') : null; })()`).catch(() => null) as string | null; let v = await readV(); for (let k = 0; k < 6 && v !== dbv; k++) { await p.waitForTimeout(500); v = await readV(); } if (v === null) failed = `행 ${row} 없음`; else if ((v ?? '').trim() !== (dbv ?? '').trim()) cellErr = `${col}@${row} 값 '${v}' ≠ DB 원천 '${dbv}'(:v='${lastTypedVal}')`; else trail.push(`${col}@${row}='${v}' = DB 원천`); } } }
          else if (st.kind === 'rail') { const rm = st.a.match(/^([WD])@(set:([^.]+)\.(.+)|mon)$/); if (!rm) failed = `rail 형식 오류 ${st.a}`; else { const pad = (n: number) => String(n).padStart(2, '0'); const d0 = new Date(); const mon = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + (1 - d0.getDay())); let want = ''; if (rm[2] === 'mon') { if (rm[1] === 'D') want = `${mon.getFullYear()}${pad(mon.getMonth() + 1)}${pad(mon.getDate())}`; else { const t = new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); const wk = Math.ceil((((t.getTime() - y0.getTime()) / 86400000) + 1) / 7); want = `${mon.getFullYear()}${pad(mon.getMonth() + 1)}${pad(wk)}`; } } else { const last = [...nscm.calls].reverse().find(z => z.sets && z.sets[rm[3]]); const v = last && last.sets ? String((last.sets[rm[3]][0] || {})[rm[4]] ?? '') : ''; want = v.replace(/^[WMD]_/, '').replace(/[^0-9]/g, ''); if (!want) failed = `조회 응답 부가셋 ${rm[3]}.${rm[4]} 값 없음`; } if (!failed) { const cols = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const m = /^([WMD])_?(\\d{6,10})$/.exec(String(k.binding || '')); if (m && k.visible !== false && m[1] === ${JSON.stringify(rm[1])}) o.push({ key: m[2], b: String(k.binding) }); } return o; })()`).catch(() => []) as { key: string; b: string }[]; if (!cols.length) { const op = dynOnlyPrefix(); failed = op && !op.includes(rm[1]) ? `${NOT_APPLICABLE_TAG} AS-IS 는 ${op.map(z => `${z}_`).join(', ')} 칸만 만듦(dyn_columns.csv only_prefix), ${rm[1]}_ 칸 없음 · TO-BE 도 ${rm[1]}_ 칸 0` : `${rm[1]}_ 동적 칸 없음`; } else { const rails: string[] = []; const seen: string[] = []; for (const z of cols) { const cs = await probe.cellStyle(p, 0, z.b).catch(() => null) as { bl?: string; err?: string } | null; if (!cs || cs.err !== undefined) { failed = `칸 ${z.b} 표시 스타일 못 읽음`; break; } const w = parseFloat((cs.bl || '0').split('|')[0]); seen.push(`${z.key}:${cs.bl}`); if (w >= 2) rails.push(z.key); } if (!failed) { if (!rails.length) cellErr = `현재기간 구분선(왼쪽 2px 이상) 칸 없음 — 기대 ${want}(표본 ${seen.slice(0, 4).join(' ')})`; else if (!rails.includes(want)) cellErr = `구분선 칸 ${rails.join(',')} ≠ 기대 ${want}`; else if (rails.length > 1) cellErr = `구분선 칸이 ${rails.length}개(${rails.join(',')}) — 한 줄만 기대`; else trail.push(`구분선 칸 ${rails[0]} = 기대 ${want}`); } } } } }
          else if (st.kind === 'download') { const gridRows = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; let n = 0; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (d) n++; } return n; })()`).catch(() => -1) as number; if (gridRows < 0) failed = '그리드 없음'; else { const dlgOpen = p.locator('[role="dialog"]:visible').last(); const inDlg = (await dlgOpen.count().catch(() => 0)) > 0; const b0 = (inDlg ? dlgOpen : p).getByRole('button', { name: btnRe(st.a) }).first(); const b = (await b0.isVisible({ timeout: 2_000 }).catch(() => false)) ? b0 : (inDlg ? dlgOpen : p).locator(`[aria-label^="${st.a}" i] button, button[aria-label^="${st.a}" i], [aria-label^="${st.a}" i][role="button"], [aria-label^="${st.a}" i]`).first(); if (!(await b.isVisible({ timeout: 3_000 }).catch(() => false))) failed = `버튼 ${st.a} 없음(이름·aria-label)`; else { const dl = p.waitForEvent('download', { timeout: 60_000 }).catch(() => null); await b.click({ timeout: 5_000 }).catch(() => undefined); await take(msgs); const d = await dl; if (!d) cellErr = `${st.a} 클릭 뒤 60초 내 다운로드 없음`; else { const outDir = process.env.E2E_RESULTS || DIR; const fp = path.join(outDir, `dl_${ID}_${Date.now()}.xlsx`); await d.saveAs(fp).catch(() => undefined); let n = -1; let hdr = ''; try { const j = JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_probe.py'), 'content', fp], { encoding: 'utf8', timeout: 120_000, maxBuffer: 32 * 1024 * 1024 })) as { rows: string[][]; header: string[] }; n = (j.rows || []).filter(r => r.some(v => String(v).trim() !== '')).length; hdr = (j.header || []).slice(0, 6).join(','); } catch (e) { failed = `다운로드 파일 읽기 실패: ${String(e).slice(0, 100)}`; } if (!failed) { if (n > 200 && gridRows > 200) trail.push(`다운로드 ${n}행(상한 200)·그리드 ${gridRows}행 — 건수 상한으로 동일 판정 생략 · 머리글 ${hdr}`); else if (n !== gridRows) cellErr = `다운로드 데이터 ${n}행 ≠ 현재 그리드 ${gridRows}행(머리글 ${hdr})`; else trail.push(`다운로드 ${n}행 = 그리드 ${gridRows}행 · 머리글 ${hdr}`); } } } } }
          else if (st.kind === 'popcell') { const rt0 = await resolveTarget(st.a, st.b); const { row, val, loc, lm } = rt0; const colQ = rt0.col; if (row < 0) failed = lm ? `조건 ${loc} 에 맞는 행 없음` : '대상 행 없음'; else if (rt0.how) failed = rt0.how; else { lastTypedRow = row; lastTypedCol = colQ; await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.scrollIntoView(${row}, 0); })()`).catch(() => undefined); const pt = await probe.cellCenter(p, row, colQ).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `칸 ${colQ} 위치 못 찾음`; else { await p.mouse.dblclick(pt.x, pt.y); const dlg = p.locator('[role="dialog"]:visible').last(); if (!(await dlg.waitFor({ state: 'visible', timeout: 6_000 }).then(() => true).catch(() => false))) { await p.keyboard.press('Escape').catch(() => undefined); failed = `칸 ${colQ} 더블클릭 뒤 팝업 안 열림`; } else { const inp = dlg.locator('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([readonly]):visible').first(); if (!(await inp.count().catch(() => 0))) failed = '팝업에 입력칸 없음'; else { await inp.fill(val, { timeout: 5_000 }).catch(() => undefined); await inp.press('Enter', { timeout: 5_000 }).catch(() => undefined); const sb = dlg.getByRole('button', { name: /^(Search|조회)/i }).first(); if (await sb.isVisible({ timeout: 800 }).catch(() => false)) await sb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800); { const t0 = Date.now(); while (Date.now() - t0 < 120_000) { const busy = await p.locator('[role="progressbar"]:visible, .MuiCircularProgress-root:visible').count().then(n => n > 0).catch(() => false); if (!busy) break; await p.waitForTimeout(1_000); } } await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await p.waitForTimeout(600); const pr = await p.evaluate(`(() => { const dl = [...document.querySelectorAll('[role="dialog"] .wj-flexgrid')].filter(e => e.offsetParent !== null).pop(); if (!dl) return { n: -1 }; let c = dl['$WJ-CTRL']; if (!c || !c.columns) for (const k of Object.getOwnPropertyNames(dl)) { const v = dl[k]; if (v && typeof v === 'object' && v.columns && typeof v.columns.length === 'number') { c = v; break; } } if (!c) return { n: -1 }; const n = c.rows.length; if (!n) return { n }; let col = 0; for (let i = 0; i < c.columns.length; i++) { if (c.columns[i].visible !== false) { col = i; break; } } c.scrollIntoView(0, col); const el = c.cells.getCellElement(0, col); const r = el ? el.getBoundingClientRect() : null; return { n, x: r ? r.left + r.width / 2 : 0, y: r ? r.top + r.height / 2 : 0 }; })()`).catch(() => ({ n: -1 })) as { n: number; x?: number; y?: number }; if (pr.n < 0) failed = '팝업 그리드 없음'; else if (pr.n === 0) failed = `팝업 검색 '${val}' 결과 0행`; else if (!pr.x) failed = '팝업 첫 행 위치 못 찾음'; else { await p.mouse.dblclick(pr.x || 0, pr.y || 0); await p.waitForTimeout(800); const still = await dlg.isVisible().catch(() => false); if (still) { const ok = dlg.getByRole('button', { name: /^(Select|선택|OK|확인|Apply|적용)/i }).first(); if (await ok.isVisible({ timeout: 800 }).catch(() => false)) await ok.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(600); } await take(msgs); const now = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${row}] ? c.rows[${row}].dataItem : null; return d ? String(d[${JSON.stringify(colQ)}] ?? '') : ''; })()`).catch(() => '') as string; lastTypedVal = now; trail.push(`팝업 '${val}' 검색 ${pr.n}행 → 선택 → ${colQ}@${row}='${now}'`); if (!now) cellErr = `팝업 선택 뒤 ${colQ} 값 비어 있음`; } } } } } }
          else if (st.kind === 'nomsgre') { const re = new RegExp(st.a, 'i'); const hit = msgs.filter(z => re.test(z)); if (hit.length) cellErr = `안내 중 /${st.a}/ 일치 ${hit.length}건: '${hit[0].slice(0, 120)}'`; else trail.push(`안내 ${msgs.length}건 중 /${st.a}/ 0`); }
          else if (st.kind === 'idle') { const lim = (Number(st.a) || 120) * 1000; const t0 = Date.now(); let busy = true; while (Date.now() - t0 < lim) { busy = await p.locator('[role="progressbar"]:visible, .MuiCircularProgress-root:visible').count().then(n => n > 0).catch(() => false); if (!busy) break; await p.waitForTimeout(1_000); } if (busy) failed = `로딩 ${Math.round(lim / 1000)}초 넘게 계속`; else trail.push(`로딩 끝 ${Math.round((Date.now() - t0) / 1000)}초`); await p.waitForTimeout(500); }
          else if (st.kind === 'btnnth') { const bm = st.a.match(/^(\d+):(.+)$/); if (!bm) failed = `btnnth 형식 오류 ${st.a}`; else { const all = p.getByRole('button', { name: new RegExp(`^${bm[2]}`, 'i') }); const n = await all.count().catch(() => 0); const idx = Number(bm[1]) - 1; const hadDlg = await p.locator('[role="dialog"]:visible').count().catch(() => 0); if (n <= idx) failed = `버튼 ${bm[2]} ${n}개 — ${bm[1]}번째 없음`; else { await all.nth(idx).click({ timeout: 5_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(800); trail.push(`버튼 ${bm[2]} ${bm[1]}/${n} 클릭`); if (hadDlg) { /* T51 팝업 안 버튼 — take() 는 팝업까지 닫으므로 알림 글자만 읽음 */ await p.waitForTimeout(800); for (const z of await p.locator('[role="alertdialog"]:visible, .MuiSnackbar-root:visible').allInnerTexts().catch(() => [] as string[])) { const v = z.replace(/\s+/g, ' ').trim(); if (v) msgs.push(v); } } else await take(msgs); } } }
          else if (st.kind === 'fill') { const labs = p.getByText(new RegExp(`^\\s*\\*?\\s*${st.a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')); let lab = labs.last(); for (let li = (await labs.count().catch(() => 0)) - 1; li >= 0; li--) { if (await labs.nth(li).isVisible().catch(() => false)) { lab = labs.nth(li); break; } } const inp = lab.locator('xpath=following::input[not(@type="hidden") and not(@type="checkbox") and not(@type="radio")][1]'); if (!(await inp.count().catch(() => 0))) failed = `입력칸 ${st.a} 없음`; else { await inp.fill(st.b, { timeout: 5_000 }).catch(() => undefined); const v = await inp.inputValue({ timeout: 3_000 }).catch(() => ''); if (v !== st.b) failed = `입력칸 ${st.a} 값 입력 실패('${v}')`; else trail.push(`${st.a}='${st.b}'`); } }
          else if (st.kind === 'realsave') { let spec: { mode?: string; keys?: string[]; tables?: string[]; table_keys?: Record<string, string[]> } = {}; try { spec = (JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'Harness', 'verify', 'cleanup_spec.json'), 'utf8')) || {})[ID] || {}; } catch { spec = {}; } const rows = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const out = []; const insRows = []; for (let i = 0; i < Math.min(c.rows.length, 5000); i++) { const d = c.rows[i].dataItem; if (!d) continue; if (d.CRUD_TYPE === 'I') insRows.push(JSON.parse(JSON.stringify(d))); else if (d.CRUD_TYPE === 'M' || d.CRUD_TYPE === 'U') out.push(JSON.parse(JSON.stringify(d))); } return { ins: insRows.length, insRows, out }; })()`).catch(() => null) as { ins: number; insRows: Record<string, unknown>[]; out: Record<string, unknown>[] } | null; if (!spec.tables || !spec.tables.length) failed = `실저장 불가 — cleanup_spec ${ID} 표 없음(복원 경로 없음 · mode ${spec.mode || '없음'})`; else if (!rows) failed = '그리드 없음'; else if ((spec.keys || []).length && rows.insRows.some(it => ![spec.keys || [], ...Object.values(spec.table_keys || {})].some(ks => ks.length && ks.every(k => String(it[k] ?? '').trim())))) failed = `실저장 불가 — 신규 행 키(${(spec.keys || []).join(',')} 또는 표별 키) 빈칸(정리 대상 특정 불가)`; else if (!rows.out.length && !rows.insRows.length) failed = '실저장 대상(수정·신규 행) 없음'; else { const at = new Date(Date.now() - 3_000 - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 19); for (const it of [...rows.out, ...rows.insRows]) recordTouched(it, at); realSaved = true; newRow0 = rows.insRows[0] || null; comboMark = nscm.combos.length; await p.unroute(SAVE_RE).catch(() => undefined); const sv = await nscm.save({ timeout: 120_000 }).catch(() => null); await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); }); if (!sv) failed = '실저장 호출 실패'; else { saves += sv.calls.length; for (const c of sv.calls) saveBodies.push(c.req || c.body || ''); if (sv.message) msgs.push(sv.message); trail.push(`실저장 수정 ${rows.out.length}·신규 ${rows.insRows.length}행 기록 · 호출 ${sv.calls.map(c => `${c.btn}:${c.status}`).join(',') || '0'} · 알림 '${(sv.message || '').slice(0, 100)}'`); } } }
          else if (st.kind === 'savedump') { const fp = path.join(process.env.E2E_RESULTS || DIR, `scn_save_${ID}.json`); try { fs.writeFileSync(fp, JSON.stringify(saveBodies.map(b => { try { return JSON.parse(b); } catch { return b; } }), null, 1)); await take(msgs); trail.push(`저장 본문 ${saveBodies.length}건 → ${path.basename(fp)} · 안내 ${msgs.length}건 '${msgs.join(' | ').slice(0, 200)}'`); } catch (e) { failed = `저장 본문 기록 실패 ${String(e).slice(0, 80)}`; } }
          else if (st.kind === 'savechk') { const rowsJ: Record<string, unknown>[] = []; for (const b of saveBodies) { try { const j = JSON.parse(b); const arr = Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : Array.isArray(j?.rows) ? j.rows : [j]; for (const x of arr) if (x && typeof x === 'object') rowsJ.push(x as Record<string, unknown>); } catch { /* 비JSON */ } } const cd = colDates(lastTypedCol || ''); const tm0 = new Date(); const tmon = new Date(tm0.getFullYear(), tm0.getMonth(), tm0.getDate() + (1 - (tm0.getDay() || 7))); const tmonS = `${tmon.getFullYear()}${String(tmon.getMonth() + 1).padStart(2, '0')}${String(tmon.getDate()).padStart(2, '0')}`; const expr = (st.b ? `${st.a}=${st.b}` : st.a).replace(/@thismon/g, tmonS).replace(/@colmon/g, cd.mon).replace(/@colym/g, cd.ym).replace(/@val/g, lastTypedVal); const jr = judgeSaveRows(rowsJ, expr); if (jr.ok === null) failed = `저장 본문 판정 불가: ${jr.why}`; else if (!jr.ok) cellErr = (cellErr ? `${cellErr} · ` : '') + `저장 본문 ${expr}: ${jr.why}`; else trail.push(`저장 본문 ${expr}: ${jr.why}`); }
          else if (st.kind === 'dbcount') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const dm = raw.match(/^(.*)\|(=|>)(\d+)$/s); if (!dm) failed = `dbcount 형식 오류(…|=N / |>N)`; else { const sql = dm[1].replace(/@user/g, (switched || ACCOUNT).toLowerCase()); try { const out = execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'dbq.py'), sql, ''], { encoding: 'utf8', timeout: 60_000 }); const j = JSON.parse(out) as { ok: boolean; rows?: string[][]; err?: string }; if (!j.ok) failed = `DB 조회 실패: ${(j.err || '').slice(0, 120)}`; else { const n = Number((j.rows && j.rows[0] && j.rows[0][0]) || 0); const want = Number(dm[3]); const ok = dm[2] === '=' ? n === want : n > want; if (!ok) cellErr = (cellErr ? `${cellErr} · ` : '') + `DB 건수 ${n} (기대 ${dm[2]}${want}) — ${sql.slice(0, 140)}`; else trail.push(`DB 건수 ${n} ${dm[2]}${want}`); } } catch (e) { failed = `DB 조회 실패: ${String(e).slice(0, 100)}`; } } }
          else if (st.kind === 'combohas') { const cid = new RegExp(st.a); const want0 = st.b.startsWith('@new:') ? String((newRow0 || {})[st.b.slice(5)] ?? '') : st.b; if (!want0) failed = `combohas 기대 값 없음(${st.b})`; else { await p.waitForTimeout(1_500); const recs = nscm.combos.slice(comboMark).filter(z => { try { return cid.test(String(JSON.parse(z.body).comboId || '')); } catch { return false; } }); if (!recs.length) cellErr = (cellErr ? `${cellErr} · ` : '') + `저장 뒤 콤보 /${st.a}/ 재조회 없음(수집 ${nscm.combos.length - comboMark}건) — 즉시 노출 안 됨`; else { const last = recs[recs.length - 1]; const hit = (last.rows || []).some(r => r.c === want0 || r.v === want0); if (!hit) cellErr = (cellErr ? `${cellErr} · ` : '') + `저장 뒤 콤보 ${JSON.parse(last.body).comboId} ${last.n}건에 '${want0}' 없음`; else trail.push(`저장 뒤 콤보 ${JSON.parse(last.body).comboId} 에 '${want0}' 있음`); } } }
          else if (st.kind === 'formsave') { const b = p.getByRole('button', { name: /^(Excel\s*Form|엑셀\s*양식|양식)/i }).first(); if (!(await b.isVisible({ timeout: 3_000 }).catch(() => false))) failed = 'Excel Form 버튼 없음'; else { const dl = p.waitForEvent('download', { timeout: 60_000 }).catch(() => null); await p.screenshot({ path: path.join(process.env.E2E_RESULTS || DIR, 'scn_formsave_0.png') }).catch(() => undefined); await b.click({ timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(1_500); await p.screenshot({ path: path.join(process.env.E2E_RESULTS || DIR, 'scn_formsave_1.png') }).catch(() => undefined); const dlg = p.locator('[role="dialog"]:visible').last(); if ((await dlg.count().catch(() => 0)) > 0) { /* 템플릿 모달(DMF0082 ForecastTemplateModal): 모달 Search → 대기 → Excel Download 아이콘 */ const sb = dlg.getByRole('button', { name: /^(Search|조회)/i }).first(); if (await sb.isVisible({ timeout: 1_500 }).catch(() => false)) { await sb.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(1_000); } const xb = dlg.locator('[aria-label*="Excel Download" i] button, button[aria-label*="Excel Download" i], [aria-label*="Excel Download" i]').first(); const ok = (await xb.isVisible({ timeout: 1_500 }).catch(() => false)) ? xb : dlg.getByRole('button', { name: /^(Download|다운로드|Excel)/i }).first(); if (await ok.isVisible({ timeout: 1_500 }).catch(() => false)) await ok.click({ timeout: 5_000 }).catch(() => undefined); await p.screenshot({ path: path.join(process.env.E2E_RESULTS || DIR, 'scn_formsave_2.png') }).catch(() => undefined); } const d = await dl; if (!d) failed = '양식 다운로드 없음(60초)'; else { const fp = path.join(process.env.E2E_RESULTS || DIR, `form_${ID}.xlsx`); await d.saveAs(fp).catch(() => undefined); try { const hd = execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_probe.py'), 'formhead', fp], { encoding: 'utf8', timeout: 60_000 }); trail.push(`양식 저장 ${path.basename(fp)} · ${hd.replace(/\s+/g, ' ').slice(0, 600)}`); } catch (e) { failed = `양식 머리글 읽기 실패 ${String(e).slice(0, 80)}`; } await nscm.clearDialogs(); } } }
          else if (st.kind === 'rowcnt') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const rm = raw.match(/^(?:([A-Z0-9_]+)=([^=]*))?(=|>=)(\d+)$/); if (!rm) failed = `rowcnt 형식 오류 ${raw}`; else { const n = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return -1; const col = ${JSON.stringify(rm[1] || '')}; const v = ${JSON.stringify(rm[2] || '')}; let n = 0; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (!d) continue; if (!col || String(d[col] ?? '') === v) n++; } return n; })()`).catch(() => -1) as number; const want = Number(rm[4]); if (n < 0) failed = '그리드 없음'; else if (rm[3] === '=' ? n !== want : n < want) cellErr = (cellErr ? `${cellErr} · ` : '') + `행 수 ${n}${rm[1] ? `(${rm[1]}=${rm[2]})` : ''} (기대 ${rm[3]}${want})`; else trail.push(`행 수 ${n}${rm[1] ? `(${rm[1]}=${rm[2]})` : ''} ${rm[3]}${want}`); } }
          else if (st.kind === 'rowhas') { const raw0 = st.b ? `${st.a}=${st.b}` : st.a; const nv = (k: string): string => String((newRow0 || {})[k] ?? ''); const esc = (v: string): string => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const bar = raw0.indexOf('|'); const left = bar >= 0 ? raw0.slice(0, bar) : ''; const right = (bar >= 0 ? raw0.slice(bar + 1) : '').replace(/@new:([A-Z0-9_]+)/g, (_m: string, k: string) => esc(nv(k))); const rm = right.match(/^([A-Z0-9_]+)~(.*)$/); const kv = left.split('&').map(z => z.match(/^([A-Z0-9_]+)=(.*)$/)).filter((m): m is RegExpMatchArray => !!m).map(m => [m[1], m[2].replace(/^@new:([A-Z0-9_]+)$/, (_x: string, k: string) => nv(k))]); if (!rm || !kv.length) failed = `rowhas 형식 오류 ${raw0}`; else if (/@new:/.test(raw0) && !newRow0) failed = 'rowhas @new: — realsave 신규 행 없음'; else { const v = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const kv = ${JSON.stringify(kv)}; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (!d) continue; if (kv.every(([k, x]) => String(d[k] ?? '') === x)) return String(d[${JSON.stringify(rm[1])}] ?? ''); } return null; })()`).catch(() => null) as string | null; const kd = kv.map(([k, x]) => `${k}=${x}`).join('&'); if (v === null) failed = `키 행 없음(${kd})`; else if (!new RegExp(rm[2]).test(v)) cellErr = (cellErr ? `${cellErr} · ` : '') + `${kd} 행 ${rm[1]} '${v}' 이 /${rm[2]}/ 아님`; else trail.push(`${kd} 행 ${rm[1]}='${v}'`); } }
          else if (st.kind === 'srvblock') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const sm = raw.match(/^([^>|]+)>=([0-9.eE+]+)\|(.+)$/); if (!sm) failed = `srvblock 형식 오류 ${raw}`; else { const fre = new RegExp(sm[1], 'i'); const lim = Number(sm[2]); const over: string[] = []; let fwd = 0; let held = 0; const scan = (o: unknown, k = ''): void => { if (Array.isArray(o)) { for (const z of o) scan(z, k); return; } if (o && typeof o === 'object') { for (const [kk, vv] of Object.entries(o as Record<string, unknown>)) scan(vv, kk); return; } if (fre.test(k) && (typeof o === 'string' || typeof o === 'number')) for (const t of String(o).split('^')) { const n = Number(t.replace(/[,\s]/g, '')); if (t.trim() && Number.isFinite(n) && Math.abs(n) >= lim) over.push(t.trim()); } }; await p.unroute(SAVE_RE).catch(() => undefined); await p.route(SAVE_RE, async rt => { saves++; const body = rt.request().postData() || ''; saveBodies.push(body); const before = over.length; try { scan(JSON.parse(body)); } catch { /* 본문 JSON 아님 */ } if (over.length > before) { fwd++; await rt.continue(); } else { held++; await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송(한계 초과 값 없음)' }) }); } }); const sv = await nscm.save({ timeout: 120_000 }).catch(() => null); await p.unroute(SAVE_RE).catch(() => undefined); await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); }); const all: string[] = []; if (sv && sv.message) all.push(sv.message); for (const c of (sv?.calls || [])) all.push(String(c.res || c.body || '')); await take(all); msgs.push(...all.filter(Boolean)); const txt = all.join(' | '); if (!fwd) failed = `[측정 경로 없음] 저장 본문에 ${sm[1]} |값|>=${sm[2]} 없음(요청 ${held}건 서버 미전송) — 화면이 값을 바꿔 보냈거나 저장 요청 없음`; else if (!new RegExp(sm[3]).test(txt)) cellErr = (cellErr ? `${cellErr} · ` : '') + `서버 전송 ${fwd}건(초과 값 ${over.slice(0, 2).join(',')}) 응답·알림에 /${sm[3]}/ 없음 — 실제 '${txt.replace(/\s+/g, ' ').slice(0, 200)}'`; else trail.push(`서버 전송 ${fwd}건(초과 값 ${over.slice(0, 2).join(',')}) → 차단 문구 '${(txt.match(new RegExp(sm[3])) || [''])[0]}' · 알림 '${txt.replace(/\s+/g, ' ').slice(0, 160)}'`); } }
          else if (st.kind === 'poprow') { const re = new RegExp(st.b ? `${st.a}=${st.b}` : st.a, 'i'); const tgt = await p.evaluate(`(() => { const el = [...document.querySelectorAll('[role="dialog"] .wj-flexgrid')].filter(e => e.offsetParent !== null).pop() || [...document.querySelectorAll('.MuiModal-root .wj-flexgrid, .MuiDialog-root .wj-flexgrid, [class*="odal"] .wj-flexgrid')].filter(e => e.offsetParent !== null).pop() || [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null).pop(); /* 대화상자 표식 없는 팝업 — 보이는 마지막 그리드(행 글자 정규식 일치로만 클릭) */ let c = el && el['$WJ-CTRL']; if (el && (!c || !c.columns)) { c = null; for (const k of Object.getOwnPropertyNames(el)) { const v = el[k]; if (v && typeof v === 'object' && v.columns && typeof v.columns.length === 'number') { c = v; break; } } } if (!c) return { nogrid: el ? 'ctl' : ('dlg ' + document.querySelectorAll('[role="dialog"]').length + ' · 대화상자 안 그리드 ' + document.querySelectorAll('[role="dialog"] .wj-flexgrid').length + ' · 전체 그리드 ' + document.querySelectorAll('.wj-flexgrid').length + ' · 보이는 그리드 ' + [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null).length) }; const re = new RegExp(${JSON.stringify(re.source)}, 'i'); for (let r = 0; r < Math.min(c.rows.length, 50); r++) { let t = ''; for (let i = 0; i < c.columns.length; i++) if (c.columns[i].visible !== false) t += String(c.getCellData(r, i, true) ?? '') + ' '; if (!re.test(t)) continue; for (let i = 0; i < c.columns.length; i++) { if (c.columns[i].visible === false || !c.columns[i].binding) continue; c.scrollIntoView(r, i); const e2 = c.cells.getCellElement(r, i); if (e2) { const q = e2.getBoundingClientRect(); if (q.width > 10) return { x: q.left + q.width / 2, y: q.top + q.height / 2, t: t.trim().slice(0, 80), n: c.rows.length }; } } } return { miss: true, n: c.rows.length }; })()`).catch(() => null) as { x?: number; y?: number; t?: string; n?: number; miss?: boolean } | null; if (!tgt || (tgt as { nogrid?: string }).nogrid) failed = `[측정 경로 없음] 팝업 그리드 없음${tgt ? ' (' + (tgt as { nogrid?: string }).nogrid + ')' : ''}`; else if (tgt.miss || tgt.x === undefined || tgt.y === undefined) failed = `[측정 경로 없음] 팝업 그리드 ${tgt.n}행 중 /${re.source}/ 행 없음`; else { await p.mouse.click(tgt.x, tgt.y); await p.waitForTimeout(500); trail.push(`팝업 행 선택 '${tgt.t}'`); } }
          else if (st.kind === 'srvguard') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const parts = raw.split('|'); if (parts.length < 3) failed = `srvguard 형식 오류 ${raw}`; else { const btnRe = new RegExp(`^${parts[0]}`, 'i'); const sqlT = parts.slice(1, -1).join('|'); const respMode = parts[parts.length - 1].startsWith('@resp:'); /* 2026-11-04 성공 경로(화면 알림 없음 · 응답만) — 문구를 서버 응답까지 포함해 판정 */ const msgRe = new RegExp(parts[parts.length - 1].replace(/^@resp:/, '')); let fwd = 0; let held = 0; let fwdDone = 0; const resBodies: string[] = []; const notes: string[] = []; await p.unroute(SAVE_RE).catch(() => undefined); await p.route(SAVE_RE, async rt => { saves++; const body = rt.request().postData() || ''; saveBodies.push(body); const flat: Record<string, string> = {}; const walk = (o: unknown, k = ''): void => { if (Array.isArray(o)) { o.forEach(z => walk(z, k)); return; } if (o && typeof o === 'object') { for (const [kk, vv] of Object.entries(o as Record<string, unknown>)) walk(vv, kk); return; } if (k && !(k.toLowerCase() in flat)) flat[k.toLowerCase()] = String(o ?? ''); }; try { walk(JSON.parse(body)); } catch { /* 본문 JSON 아님 */ } let miss = ''; const sql = sqlT.replace(/@([A-Za-z_][A-Za-z0-9_]*)/g, (_m: string, k: string) => { const v = flat[k.toLowerCase()]; if (v === undefined) { miss = k; return "''"; } return `'${v.replace(/'/g, "''")}'`; }); let n = -1; if (!miss) { try { const out = execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'dbq.py'), sql, ''], { encoding: 'utf8', timeout: 60_000 }); const j = JSON.parse(out) as { ok: boolean; rows?: string[][]; err?: string }; if (j.ok) n = Number((j.rows && j.rows[0] && j.rows[0][0]) ?? -1); else notes.push(`조회 오류 ${(j.err || '').slice(0, 80)}`); } catch (e) { notes.push(`조회 실패 ${String(e).slice(0, 60)}`); } } notes.push(miss ? `본문에 @${miss} 없음` : `사전 확인 ${n}건(${sql.slice(0, 160)})`); if (!miss && n === 0) { fwd++; try { const r2 = await rt.fetch({ timeout: 180_000 }); const tb = await r2.text().catch(() => ''); resBodies.push(tb); await rt.fulfill({ response: r2, body: tb }); } catch (e) { notes.push(`전송 오류 ${String(e).slice(0, 60)}`); await rt.abort().catch(() => undefined); } fwdDone++; } else { held++; await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송(사전 확인 불통과)' }) }); } }); const dlg0 = p.locator('[role="dialog"]:visible').last(); const inDlg = (await dlg0.count().catch(() => 0)) > 0; const bt = (inDlg ? dlg0 : p).getByRole('button', { name: btnRe }).first(); const before = saves; if (!(await bt.isVisible({ timeout: 3_000 }).catch(() => false))) failed = `버튼 /${parts[0]}/ 없음`; else { await bt.click({ timeout: 5_000 }).catch(() => undefined); for (let t = 0; t < 12 && saves === before; t++) { await p.waitForTimeout(700); const ok = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last().getByRole('button', { name: /^(OK|확인|Yes|예|Confirm)$/i }).first(); if (await ok.isVisible().catch(() => false)) await ok.click({ timeout: 3_000 }).catch(() => undefined); } for (let t = 0; t < 360 && fwdDone < fwd; t++) await p.waitForTimeout(500); await p.waitForTimeout(2_000); } const all: string[] = []; await take(all); const scrTxt = all.join(' | '); for (const rb of resBodies) { try { const jj = JSON.parse(rb) as { message?: string; result?: { O_RESULT_CURSOR?: { MSG?: string }[] } }; const mm = [jj.message, ...((jj.result && jj.result.O_RESULT_CURSOR) || []).map(z => z.MSG)].filter(Boolean).join(' / '); if (mm) all.push(`[응답] ${mm}`); } catch { if (rb) all.push(`[응답] ${rb.slice(0, 300)}`); } } msgs.push(...all.filter(Boolean)); await p.unroute(SAVE_RE).catch(() => undefined); await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); }); const txt = all.join(' | '); if (!failed) { if (saves === before) failed = `[측정 경로 없음] 버튼 뒤 데이터 변경 요청 없음 · 알림 '${txt.slice(0, 120)}'`; else if (!fwd) failed = `[측정 경로 없음] 사전 확인 불통과 — 서버 미전송(${notes.join(' · ').slice(0, 260)})`; else if (!msgRe.test(respMode ? txt : scrTxt)) cellErr = (cellErr ? `${cellErr} · ` : '') + (msgRe.test(txt) ? `서버 전송 ${fwd}건 — 서버 차단 문구는 응답에 있으나 화면 알림에 없음 · 응답 '${txt.replace(/\s+/g, ' ').slice(0, 200)}'` : `서버 전송 ${fwd}건(${notes.join(' · ').slice(0, 200)}) 알림에 /${parts[parts.length - 1]}/ 없음 — 실제 '${txt.replace(/\s+/g, ' ').slice(0, 200)}'`); else trail.push(`서버 전송 ${fwd}건(${notes.join(' · ').slice(0, 200)}) → 문구 '${(txt.match(msgRe) || [''])[0]}'`); } } }
          else if (st.kind === 'mockresp') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const parts = raw.split('|');
            if (parts.length !== 4 || !/^\d{3}$/.test(parts[1].trim())) failed = `mockresp 형식 오류 ${raw.slice(0, 120)}`;
            else {
              const btnRe = new RegExp(`^${parts[0]}`, 'i'); const status = Number(parts[1].trim()); const body = parts[2]; const msgRe = new RegExp(parts[3]); let hit = 0; const urls: string[] = []; const toastSeen: string[] = [];
              try { JSON.parse(body); } catch { failed = `mockresp 응답 JSON 해석 불가 ${body.slice(0, 80)}`; }
              if (!failed) {
                await p.unroute(SAVE_RE).catch(() => undefined);
                await p.route(SAVE_RE, async rt => { saves++; hit++; saveBodies.push(rt.request().postData() || ''); urls.push(rt.request().url().replace(/^.*\/api/, '')); await rt.fulfill({ status, contentType: 'application/json', body }); });
                const bt = p.getByRole('button', { name: btnRe }).first(); const before = saves;
                if (!(await bt.isVisible({ timeout: 5_000 }).catch(() => false))) failed = `버튼 /${parts[0]}/ 없음`;
                else {
                  await bt.click({ timeout: 5_000 }).catch(() => undefined);
                  for (let t = 0; t < 12 && saves === before; t++) { await p.waitForTimeout(700); const ok = p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last().getByRole('button', { name: /^(OK|확인|Yes|예|Confirm)$/i }).first(); if (await ok.isVisible().catch(() => false)) await ok.click({ timeout: 3_000 }).catch(() => undefined); }
                  for (let t = 0; t < 12; t++) { await p.waitForTimeout(300); for (const z of await p.locator('.MuiSnackbar-root, [role="alert"], [role="status"], .Toastify__toast').allInnerTexts().catch(() => [] as string[])) { const v = z.replace(/\s+/g, ' ').trim(); if (v && !toastSeen.includes(v)) toastSeen.push(v); } }  /* 토스트는 수 초 뒤 사라짐 — 대기 중 수집 */
                }
                const all: string[] = [...toastSeen]; await take(all); msgs.push(...all.filter(Boolean)); const txt = all.join(' | ');
                await p.unroute(SAVE_RE).catch(() => undefined);
                await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); });
                if (!failed) { if (!hit) failed = `[측정 경로 없음] 버튼 뒤 데이터 변경 요청 없음 · 알림 '${txt.slice(0, 120)}'`; else if (!msgRe.test(txt)) cellErr = (cellErr ? `${cellErr} · ` : '') + `가짜 응답 ${status}(${urls.join(',')}) 뒤 화면 /${parts[3]}/ 불일치 — 실제 '${txt.replace(/\s+/g, ' ').slice(0, 200)}'`; else trail.push(`가짜 응답 ${status}(${urls.join(',')} · 서버 미전송) → 화면 '${txt.replace(/\s+/g, ' ').slice(0, 160)}'`); }
              }
            }
          }
          else if (st.kind === 'setcells') {
            const r3 = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; let row = ${lastTypedRow}; if (row < 0 && c.rows.length) row = 0; if (row < 0) return { row, n: 0, cols: [] }; const re = new RegExp(${JSON.stringify(st.a)}); const cols = []; for (let i = 0; i < c.columns.length; i++) { const b = String(c.columns[i].binding || ''); if (re.test(b)) { c.setCellData(row, i, ${JSON.stringify(st.b)} === '' ? null : ${JSON.stringify(st.b)}, true, true); cols.push(b); } } return { row, n: cols.length, cols: cols.slice(0, 12), crud: String((c.rows[row].dataItem || {}).CRUD_TYPE ?? '') }; })()`).catch(() => null) as { row: number; n: number; cols: string[]; crud?: string } | null;
            if (!r3) failed = '그리드 없음'; else if (!r3.n) failed = `칸 /${st.a}/ 0개(행 ${r3.row})`; else trail.push(`행 ${r3.row} 칸 ${r3.n}개 → '${st.b}' (${r3.cols.join(',')}) · CRUD ${r3.crud}`);
          }
          else if (st.kind === 'viewport') {
            const w = Number(st.a.trim()); if (!(w >= 800 && w <= 4000)) failed = `viewport 너비 해석 불가 ${st.a}`; else { await p.setViewportSize({ width: w, height: 1080 }); await p.waitForTimeout(800); trail.push(`창 너비 ${w}`); }
          }
          else if (st.kind === 'fiberprops') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const bar = raw.indexOf('|');
            const keys = (bar >= 0 ? raw.slice(0, bar) : raw).split(',').map(z => z.trim()).filter(Boolean);
            const cm = bar >= 0 ? raw.slice(bar + 1).match(/^([^@]+)@([^=]+)=(.*)$/) : null;
            const out = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; if (!c) return null; const keys = ${JSON.stringify(keys)}; const host = c.hostElement; let props = null; const fk = Object.keys(host).find(k => k.startsWith('__reactFiber$')); let f = fk ? host[fk] : null; let depth = 0; while (f && depth < 400) { const mp = f.memoizedProps; if (mp && typeof mp === 'object' && keys.every(k => k in mp)) { props = {}; for (const k of keys) { const v = mp[k]; props[k] = (v === null || ['string','number','boolean','undefined'].includes(typeof v)) ? v : ('[' + typeof v + ']'); } break; } f = f.return; depth++; } let cell = null; const b = ${JSON.stringify(cm ? cm[1].trim() : '')}; if (b) { const re = new RegExp(${JSON.stringify(cm ? cm[3] : '')}); let row = -1; for (let i = 0; i < Math.min(c.rows.length, 3000); i++) { const d = c.rows[i].dataItem; if (d && re.test(String(d[${JSON.stringify(cm ? cm[2].trim() : '')}] ?? ''))) { row = i; break; } } const col = c.columns.getColumn(b); if (row >= 0 && col) { const d = c.rows[row].dataItem; const mr = c.getMergedRange(c.cells, row, col.index); c.scrollIntoView(row, col.index); const ok = c.startEditing(true, row, col.index); await new Promise(r => setTimeout(r, 150)); const open = !!c.activeEditor; c.finishEditing(true); cell = { row, binding: b, inputEditType: col._inputEditType ?? null, colReadOnly: !!col.isReadOnly, gridReadOnly: !!c.isReadOnly, EDIT_FLAG: d.EDIT_FLAG ?? null, CRUD_TYPE: d.CRUD_TYPE ?? null, MEASURE: d.MEASURE ?? null, value: d[b] ?? null, merged: mr ? [mr.row, mr.row2, mr.col, mr.col2] : null, startEditing: ok, editorOpen: open, handlers: (c.beginningEdit && c.beginningEdit._handlers) ? c.beginningEdit._handlers.length : null, colKeys: Object.keys(col).filter(k => k.startsWith('_') && !k.startsWith('__') && k.length < 30).map(k => k + '=' + String(col[k]).slice(0, 20)).slice(0, 40), fmt: col.format, dataType: col.dataType, header: col.header, colIndex: col.index, colCount: c.columns.length, wj: (() => { const r0 = c.rows[row]; const bc = c._getBindingColumn ? c._getBindingColumn(c.cells, row, col) : null; let allow = null; try { allow = c._edtHdl && c._edtHdl._allowEditing ? c._edtHdl._allowEditing(row, col.index) : 'n/a'; } catch (x) { allow = 'err ' + String(x).slice(0, 60); } const steps = (() => { const out = {}; try { const before = c.rows[row].dataItem; const rng = c.getMergedRange(c.cells, row, col.index, false); out.mrng = rng ? [rng.row, rng.row2, rng.col, rng.col2] : null; c.scrollIntoView(row, col.index, true); const sel = c.select(row, col.index); out.selRet = sel; out.selNow = [c.selection.row, c.selection.col]; out.sameItem = before === (c.rows[row] && c.rows[row].dataItem); out.selChgHandlers = c.selectionChanging && c.selectionChanging._handlers ? c.selectionChanging._handlers.length : null; const fe = { row, col: col.index, panel: c.cells, cancel: false, range: { row, col: col.index, row2: row, col2: col.index } }; out.onBE = c.onBeginningEdit(fe); out.beCancel = fe.cancel; out.second = c.startEditing(true, row, col.index); out.secondEditor = !!c.activeEditor; out.secondEditRange = c.editRange ? [c.editRange.row, c.editRange.col] : null; c.finishEditing(true); out.third = c.startEditing(false, row, col.index); out.thirdEditor = !!c.activeEditor; c.finishEditing(true); const bcol = c._getBindingColumn(c.cells, row, col); out.colEditor = bcol && bcol.editor ? bcol.editor.constructor.name : null; out.cfgEditor = (() => { const fl = (c.columnGroups || []).flatMap(g => g.columns ?? [g]).flatMap(g => g.columns ?? [g]); const z = fl[col.index]; return z && z.editor ? z.editor.constructor.name : null; })(); out.v0 = c.rows[row].dataItem[col.binding]; const st4 = c.startEditing(true, row, col.index); out.fourth = st4; { const el = c.cells.getCellElement(row, col.index); out.cellEl = el ? el.outerHTML.slice(0, 300) : null; out.edt = c._edtHdl && c._edtHdl._edt ? c._edtHdl._edt.outerHTML.slice(0, 120) : null; out.fiHandlers = (c.formatItem && c.formatItem._handlers ? c.formatItem._handlers : []).map((h, i) => i + ':' + (/textContent|innerHTML/.test(String(h.handler)) ? 'WRITES' : '-') + ':' + (/editRange|activeEditor/.test(String(h.handler)) ? 'GUARD' : 'noguard') + ':' + String(h.handler).replace(/\s+/g, ' ').slice(0, 90)); out.cf = c.cellFactory ? c.cellFactory.constructor.name : null; out.cfOwn = c.cellFactory ? Object.getOwnPropertyNames(Object.getPrototypeOf(c.cellFactory)).join(',') : null; out.hostW = c.hostElement.clientWidth; out.frozen = c.frozenColumns; out.frozenW = Array.from({ length: c.frozenColumns }, (_, i) => c.columns[i].renderWidth).reduce((x, y) => x + y, 0); out.rowHdrW = c.rowHeaders.width; out.vr = c.viewRange ? [c.viewRange.row, c.viewRange.row2, c.viewRange.col, c.viewRange.col2] : null; out.col31Pos = col.pos; out.totalW = c.columns.getTotalSize(); out.clientW = c.clientSize ? c.clientSize.width : null; out.renderedInRow0 = Array.from(c.cells.hostElement.querySelectorAll('.wj-cell')).filter(x => x.getAttribute('aria-rowindex') === '2' || x.parentElement && x.parentElement.getAttribute('aria-rowindex') === '2').length; out.fi7 = c.formatItem && c.formatItem._handlers && c.formatItem._handlers[7] ? String(c.formatItem._handlers[7].handler).replace(/\s+/g, ' ').slice(0, 700) : null; out.scrollX = c.scrollPosition.x; } out.er4 = c.editRange ? [c.editRange.row, c.editRange.col] : null; if (bcol && bcol.editor) { try { bcol.editor.value = 7; } catch (x) { out.edErr = String(x).slice(0, 60); } out.edFocus = bcol.editor.hostElement ? bcol.editor.hostElement.contains(document.activeElement) : null; } else if (c.activeEditor) { c.activeEditor.value = '7'; } out.fin = c.finishEditing(false); out.v1 = c.rows[row].dataItem[col.binding]; c.rows[row].dataItem[col.binding] = out.v0; if (c.rows[row].dataItem.CRUD_TYPE === 'U' && out.v1 !== out.v0) out.crudAfter = 'U'; } catch (x) { out.err = String(x).slice(0, 120); } return out; })(); return { steps, canEditCell: c.canEditCell ? c.canEditCell(row, col.index) : 'n/a', ecv: !!c.editableCollectionView, cvType: c.collectionView ? c.collectionView.constructor.name : null, srcType: c.itemsSource ? c.itemsSource.constructor.name : null, rowReadOnly: r0 ? r0.isReadOnly : null, rowType: r0 ? r0.constructor.name : null, rowVisible: r0 ? r0.isVisible : null, selMode: c.selectionMode, disabled: c.isDisabled, cvCanEdit: c.collectionView ? (c.collectionView.canEditItem ?? 'n/a') : null, cvReadOnly: c.collectionView ? !!c.collectionView.isReadOnly : null, bindCol: bc ? String(bc.binding) + ':ro=' + bc.isReadOnly : null, allow, colBinding: col._binding ? String(col._binding._key || col._binding.path || '') : null, editableCls: !!document.querySelector('.wj-cell-editable') , activeEditorBefore: !!c.activeEditor, edtSrc: c._edtHdl && c._edtHdl._allowEditing ? String(c._edtHdl._allowEditing).replace(/\s+/g, ' ').slice(0, 700) : null }; })(), perHandler: (c.beginningEdit && c.beginningEdit._handlers ? c.beginningEdit._handlers : []).map((h, i) => { const e = { row, col: col.index, panel: c.cells, cancel: false, range: { row, col: col.index, row2: row, col2: col.index }, getRow: () => c.rows[row], getColumn: () => col, data: null }; let err = null; try { h.handler.call(h.self, c, e); } catch (x) { err = String(x).slice(0, 80); } return i + ':' + (e.cancel ? 'CANCEL' : 'ok') + (err ? ' err=' + err : '') + ' src=' + String(h.handler).replace(/\s+/g, ' ').slice(0, 160); }), cfgFlat: (() => { const fl = (c.columnGroups || []).flatMap(g => g.columns ?? [g]).flatMap(g => g.columns ?? [g]); const at = fl[col.index]; const ix = fl.findIndex(z => z && z.binding === col.binding); return { len: fl.length, atIdx: at ? (String(at.binding) + ':' + String(at._inputEditType) + ':' + String(at._dynamic)) : null, bindingIdx: ix, bindingCfg: ix >= 0 ? String(fl[ix]._inputEditType) : null, top: (c.columnGroups || []).length, depth3: fl.filter(z => z && z.columns).length, wijBindings: Array.from({ length: Math.min(c.columns.length, 40) }, (_, i) => String(c.columns[i].binding)).join(','), cfgBindings: fl.slice(0, 40).map(z => String(z && z.binding)).join(',') }; })(), dynOK: Array.from(c.columns).filter(k => /^M_\d{6}$/.test(String(k.binding))).map(k => String(k.binding) + ':' + String(k._inputEditType) + ':' + String(k._dynamic)).slice(0, 14) }; } else cell = { row, binding: b, col: !!col }; } return { props, depth, cell }; })()`).catch(e => ({ err: String(e).slice(0, 200) })) as Record<string, unknown> | null;
            const fp = path.join(process.env.E2E_RESULTS || DIR, `fiber_${ID}.json`); fs.writeFileSync(fp, JSON.stringify(out, null, 0));
            trail.push(`진단 ${JSON.stringify(out).slice(0, 700)}`);
          }
          else if (st.kind === 'griddump') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const at = raw.indexOf('@'); const cols = (at >= 0 ? raw.slice(0, at) : raw).split(',').map(z => z.trim()).filter(Boolean); const fm = at >= 0 ? raw.slice(at + 1).match(/^([^=]+)=(.*)$/) : null; const out = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const cols = ${JSON.stringify(cols)}; const fc = ${JSON.stringify(fm ? fm[1] : '')}; const fr = ${JSON.stringify(fm ? fm[2] : '')} ? new RegExp(${JSON.stringify(fm ? fm[2] : '')}) : null; const seen = new Set(); const rows = []; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (!d) continue; if (fr && !fr.test(String(d[fc] ?? ''))) continue; const v = cols.map(k => String(d[k] ?? '')); const key = v.join('\u0001'); if (seen.has(key)) continue; seen.add(key); rows.push(v); } return { cols, rows, total: c.rows.length }; })()`).catch(() => null) as { cols: string[]; rows: string[][]; total: number } | null; if (!out) failed = '그리드 없음'; else { const fp = path.join(process.env.E2E_RESULTS || DIR, `grid_${ID}.json`); fs.writeFileSync(fp, JSON.stringify(out, null, 0)); trail.push(`그리드 ${out.total}행 · 조합 ${out.rows.length}개 → ${path.basename(fp)}`); } }
          else if (st.kind === 'lang') { const want = st.a.trim().toUpperCase(); const NAMES: Record<string, string> = { KO: 'KOR', EN: 'ENG', CN: 'CHN' }; const cur = p.locator('header').getByText(/^(KOR|ENG|CHN)$/).first(); const curTxt = ((await cur.innerText({ timeout: 3_000 }).catch(() => '')) || '').trim(); const back = Object.keys(NAMES).find(k => NAMES[k] === curTxt) || ''; if (!NAMES[want]) failed = `lang 코드 오류 ${st.a}`; else if (!curTxt) failed = '[측정 경로 없음] 머리글 언어 버튼 없음'; else { if (!langFrom && SLA) { langFrom = back; markLangOrig(SLA.user, back); } if (!langFrom) { const lk = await acquireLangExclusive(`${ID} 시나리오`, ID, (Date.now() - LANG_BUSY_AT < 10 * 60_000) ? 20_000 : 8 * 60_000) /* T208 · T252 */; if (lk.waited < 0) { LANG_BUSY_AT = Date.now(); failed = `[측정 경로 없음] 다른 화면 E2E 동시 실행(${lk.others.join(',')}) — 계정 언어 전환 생략(T200)`; } else { langFrom = back; markLangChanging(`${ID} 시나리오`, back, curTxt); /* T251 */ } } if (!failed) { /* 2026-11-19 SCP0096 V-67eb6936: 1회 클릭 + 2.5초 고정 대기로 07:21 실행만 'ENG→ENG' 실패(00:25 같은 코드 PASS) → 바뀔 때까지 최대 8초 확인 · 메뉴 다시 열어 최대 3회 */ let now = ''; const tries: string[] = []; for (let k = 0; k < 3 && now !== NAMES[want]; k++) { const hd = p.locator('header').getByText(/^(KOR|ENG|CHN)$/).first(); await hd.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400 + k * 400); const opt = p.locator(`button#${want}`).first(); const vis = await opt.isVisible({ timeout: 2_000 }).catch(() => false); await opt.click({ timeout: 3_000 }).catch(() => undefined); for (let w = 0; w < 16; w++) { await p.waitForTimeout(500); now = ((await p.locator('header').getByText(/^(KOR|ENG|CHN)$/).first().innerText({ timeout: 2_000 }).catch(() => '')) || '').trim(); if (now === NAMES[want]) break; } tries.push(`${k + 1}회 메뉴 ${vis ? '열림' : '안 열림'}→${now}`); await nscm.clearDialogs().catch(() => undefined); } if (now !== NAMES[want]) failed = `언어 변경 실패(${curTxt}→${now} · ${tries.join(', ')})`; else trail.push(`언어 ${curTxt}→${now}${tries.length > 1 ? `(${tries.length}회)` : ''}`); } } }
          else if (st.kind === 'pagetext') { const re = new RegExp(st.b ? `${st.a}=${st.b}` : st.a); const txt = ((await p.locator('main, body').first().innerText({ timeout: 5_000 }).catch(() => '')) || '').replace(/\s+/g, ' '); const m = txt.match(re); if (m) trail.push(`화면 글자 '${m[0].slice(0, 80)}'`); else { const near = (txt.match(/.{0,30}(총|Total|共|合计)\s*[\d,]+\s*(건|rows?|条|行).{0,10}/) || [''])[0]; cellErr = (cellErr ? `${cellErr} · ` : '') + `화면 글자에 /${re.source}/ 없음${near ? ` — 근처 '${near}'` : ''}`; } }
          else if (st.kind === 'widen') { const n = await widenFrom(p, Number(st.a) || 0); if (!n) failed = '[측정 경로 없음] 기간 칸 없음(widen)'; else trail.push(`기간 시작 ${st.a}개월 앞(${n}칸)`); }
          else if (st.kind === 'upload') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const [fp0, mode] = raw.split('|'); const fp = fp0.trim(); const dlg = p.locator('[role="dialog"]:visible').last(); const inp = dlg.locator('input[type="file"]').first(); if (!fs.existsSync(fp)) failed = `업로드 파일 없음 ${fp}`; else if (!(await inp.count().catch(() => 0))) failed = '[측정 경로 없음] 업로드 모달 파일 입력 없음'; else { await inp.setInputFiles(fp).catch(e => { failed = `파일 넣기 실패 ${String(e).slice(0, 80)}`; }); for (let t = 0; t < 120; t++) { await p.waitForTimeout(500); const busy = await dlg.locator('[role="progressbar"]').count().catch(() => 0); if (!busy && t > 4) break; } const txt1 = ((await dlg.innerText().catch(() => '')) || '').replace(/\s+/g, ' '); try { fs.writeFileSync(path.join(process.env.E2E_RESULTS || DIR, `upload_check_${ID}.txt`), txt1); } catch { /* 기록 실패 무시 */ } const errRows = await p.evaluate(`(() => { const out = []; for (const el of [...document.querySelectorAll('[role="dialog"] .wj-flexgrid')].filter(e => e.offsetParent !== null)) { const c = el['$WJ-CTRL']; if (!c) continue; for (let r = 0; r < Math.min(c.rows.length, 20); r++) { const d = c.rows[r].dataItem; if (d) out.push(JSON.parse(JSON.stringify(d))); } } return out; })()`).catch(() => []) as Record<string, unknown>[]; try { fs.writeFileSync(path.join(process.env.E2E_RESULTS || DIR, `upload_err_${ID}.json`), JSON.stringify(errRows, null, 1)); } catch { /* 기록 실패 무시 */ } const errMsgs = errRows.map(r => Object.entries(r).filter(([k]) => /MSG|ERR|REASON|DESC|RESULT/i.test(k)).map(([k, v]) => `${k}=${String(v)}`).join(' ')).filter(Boolean); if (errMsgs.length) trail.push(`업로드 오류 상세 ${errMsgs.join(' | ').slice(0, 400)}`); const al1 = (await p.locator('[role="alertdialog"]:visible, .MuiSnackbar-root:visible').allInnerTexts().catch(() => [] as string[])).map(z => z.replace(/\s+/g, ' ').trim()).filter(Boolean); /* T49 — take() 는 업로드 모달까지 닫는다 → 알림만 읽음 */ trail.push(`업로드 검증 '${txt1.replace(/^.*?Upload Result/, 'Upload Result').slice(0, 400)}'${al1.length ? ` · 알림 '${al1.join(' | ').slice(0, 200)}'` : ''}`); msgs.push(...al1); if (/OK/i.test(mode || '')) { const ok = p.locator('[role="dialog"]:visible').last().getByRole('button', { name: /^(OK|확인)$/i }).first(); if (!(await ok.isEnabled({ timeout: 3_000 }).catch(() => false))) failed = `업로드 OK 비활성(검증 오류) · '${txt1.slice(0, 200)}'`; else { const at = new Date(Date.now() - 3_000 - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 19); recordTouched({ _upload: path.basename(fp) } as Record<string, unknown>, at); realSaved = true; await p.unroute(SAVE_RE).catch(() => undefined); const b0 = nscm.calls.length; await ok.click({ timeout: 5_000 }).catch(() => undefined); for (let t = 0; t < 240; t++) { await p.waitForTimeout(500); if (nscm.calls.slice(b0).some(c => /SAVE/i.test(c.btn))) break; } await p.waitForTimeout(2_500); await p.route(SAVE_RE, async rt => { saves++; saveBodies.push(rt.request().postData() || ''); await rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [], message: '[시나리오] 서버 미전송' }) }); }); const cs = nscm.calls.slice(b0).filter(c => /SAVE/i.test(c.btn)); const al2: string[] = []; await take(al2); msgs.push(...al2); trail.push(`업로드 저장 호출 ${cs.map(c => `${c.btn}:${c.status}`).join(',') || '0'} · 알림 '${al2.join(' | ').slice(0, 200)}'`); if (!cs.length) failed = '업로드 OK 뒤 저장 호출 없음'; } } } }
          else if (st.kind === 'condval') { const raw = st.b ? `${st.a}=${st.b}` : st.a; const eq = raw.indexOf('='); const lab = raw.slice(0, eq).trim(); const re = new RegExp(raw.slice(eq + 1)); await p.waitForTimeout(1_500); const v = await p.evaluate((lb: string) => { for (const it of Array.from(document.querySelectorAll('[class*="formItem"]')) as HTMLElement[]) { if (it.offsetParent === null || it.closest('[role="dialog"]')) continue; const t = (it.innerText || '').trim().replace(/^\*\s*/, ''); if (!t.toLowerCase().startsWith(lb.toLowerCase())) continue; const i = it.querySelector('input:not([type="hidden"])') as HTMLInputElement | null; if (i) return i.value; } return null; }, lab).catch(() => null); if (v === null) failed = `[측정 경로 없음] 조건 칸 ${lab} 없음`; else if (!re.test(v)) cellErr = (cellErr ? `${cellErr} · ` : '') + `조건 ${lab} 값 '${v}' 이 /${re.source}/ 아님`; else trail.push(`조건 ${lab}='${v}'`); }
          else if (st.kind === 'weeksplit') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const [main, bcol0] = raw.split('|'); const bcol = (bcol0 || 'BUCKET').trim();
            const at = main.indexOf('@'); const qm = /^(\d+)(P?)$/i.exec((at >= 0 ? main.slice(0, at) : main).trim()); const filt = (at >= 0 ? main.slice(at + 1) : '').split('&').filter(z => z.includes('=')).map(z => [z.slice(0, z.indexOf('=')).trim(), z.slice(z.indexOf('=') + 1)] as [string, string]);
            if (!qm) failed = `weeksplit 수량 형식 오류 '${raw}'`;
            else {
              const qty = Number(qm[1]); const needPartial = !!qm[2];
              const info = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const bs = []; for (let i = 0; i < c.columns.length; i++) bs.push(String(c.columns[i].binding || '')); const groups = []; for (let i = 0; i < bs.length; i++) { if (!/^W_\\d+/.test(bs[i])) continue; let ds = []; for (let j = i + 1; j < bs.length && /^D_\\d{8}$/.test(bs[j]); j++) ds.push(bs[j]); if (!ds.length) { for (let j = i - 1; j >= 0 && /^D_\\d{8}$/.test(bs[j]); j--) ds.unshift(bs[j]); } if (ds.length) groups.push({ w: bs[i], ds }); } const ex = ${JSON.stringify(filt)}.map(([k, r]) => [k, new RegExp(r)]); const rows = []; for (let i = 0; i < Math.min(c.rows.length, 30000) && rows.length < 15; i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; let ok = true; for (const [k, r] of ex) if (!r.test(String(d[k] ?? ''))) { ok = false; break; } if (ok) rows.push(i); } return { groups, rows, nW: bs.filter(b => /^W_/.test(b)).length, nD: bs.filter(b => /^D_/.test(b)).length }; })()`).catch(() => null) as { groups: Array<{ w: string; ds: string[] }>; rows: number[]; nW: number; nD: number } | null;
              if (!info) failed = '[측정 경로 없음] 그리드 없음';
              else if (!info.groups.length) failed = `[측정 경로 없음] W_ 칸에 이어진 D_ 일자 묶음 없음(W_ ${info.nW} · D_ ${info.nD})`;
              else if (!info.rows.length) failed = `[측정 경로 없음] 조건 ${filt.map(f => f.join('=')).join('&')} 에 맞는 기존 행 없음`;
              else {
                const order = [...info.groups.filter(g => g.ds.length < 7), ...(needPartial ? [] : info.groups.filter(g => g.ds.length >= 7))];
                let pick: { row: number; g: { w: string; ds: string[] } } | null = null;
                for (const g of order) { for (const rw of info.rows.slice(0, 8)) { if (await probe.editable(p, rw, g.w)) { pick = { row: rw, g }; break; } } if (pick) break; }
                if (!pick) failed = `[측정 경로 없음] ${needPartial ? 'Partial Week(7일 미만) ' : ''}W_ 칸 중 편집 가능한 칸 없음(묶음 ${info.groups.length} · Partial ${info.groups.filter(g => g.ds.length < 7).length} · 행 ${info.rows.length})`;
                else {
                  const { row, g } = pick;
                  const readRow = async () => await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${row}] ? c.rows[${row}].dataItem : null; if (!d) return null; const o = {}; for (const k of Object.keys(d)) o[k] = d[k] == null ? '' : String(d[k]); return o; })()`).catch(() => null) as Record<string, string> | null;
                  const before = await readRow() || {};
                  const flags = (before[bcol] || '').trim() || '0000010';
                  const dowOf = (b: string) => { const d = b.slice(2); return new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8))).getUTCDay(); };
                  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
                  const allowed = g.ds.filter(b => flags.charAt(dowOf(b)) === '1');
                  const divId = before.DIVISION_ID || searchedDiv(nscm.calls.find(c => /SEARCH/i.test(c.btn) && /divisionId/.test(c.body || ''))?.body).split(',')[0] || '';
                  let defDay = ''; let defErr = '';
                  if (!allowed.length) { try { const j = JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'DbConn', 'bucket_day.py'), divId, 'WEEKLY'], { encoding: 'utf8', timeout: 90_000 })); defDay = String(j.day || '').toUpperCase().slice(0, 3); defErr = j.error || ''; } catch (e) { defErr = errText(e, 100); } }
                  const expect: Record<string, number> = {}; for (const b of g.ds) expect[b] = 0;
                  let rule = '';
                  if (allowed.length) { const per = Math.trunc(qty / allowed.length); const rem = qty % allowed.length; allowed.forEach((b, i) => { expect[b] = per + (i === allowed.length - 1 ? rem : 0); }); rule = `행 ${bcol}='${flags}' 요일 ${allowed.map(b => DOW[dowOf(b)]).join('/')} 균등(나머지 마지막 날)`; }
                  else { const hit = defDay ? g.ds.find(b => DOW[dowOf(b)] === defDay) : undefined; const tgt = hit || g.ds[g.ds.length - 1]; expect[tgt] = qty; rule = `행 ${bcol}='${flags}' 요일 없음 → 기본 요일 ${defDay || '(룩업 없음' + (defErr ? ': ' + defErr : '') + ')'}${hit ? '' : ' 이 주에 없음 → 마지막 날'} ${tgt.slice(6)}`; }
                  if (process.env.WEEKSPLIT_MUTATE === '1') { const tk = g.ds.reduce((m, x) => expect[x] > expect[m] ? x : m, g.ds[0]); expect[tk] += 1; rule += ' · [변이] 기대 +1'; }  // 검사기 변이 시험(값 대조 입증 · 2026-11-04)
                  const sb0 = saveBodies.length;
                  const okSet = await probe.setByEditor(p, row, g.w, String(qty));
                  if (!okSet) failed = `W_ 칸 ${g.w} r${row} 입력 실패`;
                  else {
                    await p.waitForTimeout(1_200); await take(msgs);
                    const after = await readRow() || {};
                    const num = (v: string | undefined) => Number(String(v ?? '').replace(/,/g, '')) || 0;
                    const gridBad = g.ds.filter(b => Math.abs(num(after[b]) - expect[b]) > 0.0001);
                    await nscm.save().catch(() => undefined); await p.waitForTimeout(1_500); await take(msgs);
                    const bodies = saveBodies.slice(sb0).join('\n');
                    const sent: Record<string, number> = {};
                    for (const b of g.ds) { const ymd = b.slice(2); const re = new RegExp(`\\{[^{}]*"${ymd}"[^{}]*\\}`, 'g'); for (const m of bodies.match(re) || []) { try { const o = JSON.parse(m) as Record<string, unknown>; const qk = Object.keys(o).find(k => /^(V_)?QTY$|^qty$|^value$|^VALUE$/i.test(k)); if (qk) sent[ymd] = Number(o[qk]) || 0; } catch { /* 본문 조각 */ } } }
                    const bodyBad = Object.keys(sent).length ? g.ds.filter(b => Math.abs((sent[b.slice(2)] ?? 0) - expect[b]) > 0.0001) : [];
                    const show = (o: (b: string) => number) => g.ds.map(b => `${b.slice(6)}(${DOW[dowOf(b)]})=${o(b)}`).join(' ');
                    const ev = `주 ${g.w} r${row} [${divId}] 묶음 ${g.ds.length}일${g.ds.length < 7 ? '(Partial Week)' : ''} '${before[g.w] || ''}'→${qty} · 규칙 ${rule} · 기대 ${show(b => expect[b])} · 그리드 ${show(b => num(after[b]))} · 저장 본문 ${Object.keys(sent).length ? show(b => sent[b.slice(2)] ?? 0) : `일자 행 미식별(본문 ${saveBodies.length - sb0}건)`}`;
                    if (gridBad.length || bodyBad.length) cellErr = (cellErr ? `${cellErr} · ` : '') + `일자 배분 불일치 ${[...new Set([...gridBad, ...bodyBad])].map(b => b.slice(6)).join(',')} — ${ev}`;
                    else trail.push(`일자 배분 일치 — ${ev}`);
                  }
                }
              }
            }
          }
          else if (st.kind === 'curprop') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const [head, baseM0, skipM0, rateTb0] = raw.split('|'); const at = head.indexOf('@'); const newCur = (at >= 0 ? head.slice(0, at) : head).trim(); const keys = (at >= 0 ? head.slice(at + 1) : '').split(',').map(z => z.trim()).filter(Boolean);
            const baseM = (baseM0 || '').trim(); const skipM = (skipM0 || '').trim(); const rateTb = (rateTb0 || '').trim();
            if (!newCur || !keys.length || !baseM || !/^[A-Z0-9_.]+$/i.test(rateTb)) failed = `curprop 형식 오류 '${raw}'`;
            else {
              const g = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const K = ${JSON.stringify(keys)}; const kf = d => K.map(k => String(d[k] ?? '').trim()).join('|'); const bs = []; for (let i = 0; i < c.columns.length; i++) bs.push(String(c.columns[i].binding || '')); for (let i = 1; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I' || String(d.MEASURE ?? '') !== ${JSON.stringify(baseM)} || String(d.CURRENCY ?? '') === ${JSON.stringify(newCur)}) continue; const sib = []; for (let j = i - 1; j >= 0; j--) { const e = c.rows[j].dataItem; if (!e || kf(e) !== kf(d) || String(e.MEASURE ?? '') === ${JSON.stringify(baseM)}) break; sib.unshift(j); } if (!sib.length) continue; return { row: i, sib, bs: bs.filter(b => /^W_\\d{8}$/.test(b)) }; } return { row: -1, sib: [], bs: [] }; })()`).catch(() => null) as { row: number; sib: number[]; bs: string[] } | null;
              if (!g) failed = '[측정 경로 없음] 그리드 없음';
              else if (g.row < 0) failed = `[측정 경로 없음] ${baseM} 행 중 통화≠${newCur} 이고 위에 같은 키(${keys.join(',')}) 묶음이 있는 행 없음`;
              else if (!g.bs.length) failed = '[측정 경로 없음] W_YYYYMMDD 칸 없음';
              else {
                const snap = async () => await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const out = {}; for (const i of ${JSON.stringify([g.row, ...g.sib])}) { const d = c && c.rows[i] ? c.rows[i].dataItem : null; const o = {}; if (d) for (const k of Object.keys(d)) o[k] = d[k] == null ? null : String(d[k]); out[i] = o; } return out; })()`).catch(() => ({})) as Record<string, Record<string, string | null>>;
                const before = await snap(); const base0 = before[g.row] || {};
                const div = String(base0.DIVISION_ID || ''); const oldCur = String(base0.CURRENCY || '');
                const now = new Date(); const dow = now.getDay(); const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (1 - dow)); const monYmd = `${mon.getFullYear()}${String(mon.getMonth() + 1).padStart(2, '0')}${String(mon.getDate()).padStart(2, '0')}`;
                const fut = g.bs.filter(b => Number(b.slice(2)) >= Number(monYmd)); const past = g.bs.filter(b => Number(b.slice(2)) < Number(monYmd));
                const months = [...new Set(fut.map(b => b.slice(2, 8)))];
                let rates: Array<[string, string, string, number]> = []; let rateErr = '';
                if (months.length) { try { const sql = `SELECT DISTINCT SUBSTR(YYYYMMDD,1,6), CURRENCY, UNIT_CURRENCY, EXCHANGE_PRICE FROM SCM_MGR.${rateTb} WHERE DIVISION_ID='${div.replace(/'/g, '')}' AND SUBSTR(YYYYMMDD,1,6) IN (${months.map(m => `'${m}'`).join(',')}) AND CURRENCY IN (${[...new Set(['KRW', newCur, ...g.sib.map(j => String((before[j] || {}).MEASURE || ''))])].map(z => `'${z.replace(/'/g, '')}'`).join(',')}) AND UNIT_CURRENCY IN (${[...new Set(['KRW', 'USD', newCur, ...g.sib.map(j => String((before[j] || {}).MEASURE || ''))])].map(z => `'${z.replace(/'/g, '')}'`).join(',')})`; /* dbq 행 상한 회피 — 공식이 쓰는 통화 쌍만 */ const j = JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'dbq.py'), sql], { encoding: 'utf8', timeout: 90_000, env: { ...process.env, DBQ_MAX: '20000' } })); if (!j.ok) rateErr = String(j.err || '').slice(0, 120); else if (j.truncated) rateErr = '환율 조회 행 상한 초과(잘림)'; else rates = (j.rows as unknown[][]).map(r => [String(r[0]), String(r[1]), String(r[2]), Number(r[3])]); } catch (e) { rateErr = errText(e, 120); } }
                const rate = (cur: string, unit: string, ym: string) => rates.filter(r => r[0] === ym && r[1] === cur && r[2] === unit).map(r => r[3]);
                const num = (v: string | null | undefined) => Number(String(v ?? '').replace(/,/g, '')) || 0;
                const exch = (base: string, target: string, ym: string, val: number, tv: string | null): number | null => { if (base === target) return val; const r1 = rate(target, base, ym); if (r1.length) return r1[0] * val; const r2 = rate(base, target, ym); if (r2.length) return Math.round((1 / r2[0]) * 1e5) / 1e5 * val; const r4 = rate('KRW', base, ym); const r5 = rate('KRW', 'USD', ym); if (r4.length && r5.length) return (val * r4[0]) / r5[0]; return tv == null ? null : 0; };
                let ty = await typeCell(nscm, g.row, 'CURRENCY', newCur); if (!ty.ok) { /* 첫 진입 = 변경 범위 안내 후 편집 취소(AS-IS MSG00447 · .cs:3686-3691) → 안내 닫고 재입력 */ await take(msgs); await nscm.clearDialogs().catch(() => undefined); await p.waitForTimeout(600); ty = await typeCell(nscm, g.row, 'CURRENCY', newCur); }
                if (!ty.ok) failed = `CURRENCY 입력 실패: ${ty.how}`;
                else {
                  await p.waitForTimeout(1_500); await take(msgs); lastTypedRow = g.row;
                  const after = await snap(); const errs: string[] = []; const okv: string[] = [];
                  if (String(after[g.row]?.CURRENCY || '') !== newCur) errs.push(`${baseM} 행 통화 '${after[g.row]?.CURRENCY}'(입력 ${newCur} 미반영)`);
                  for (const j of g.sib) { const a = after[j] || {}; const b0 = before[j] || {}; const m = String(b0.MEASURE || ''); if (String(a.CURRENCY || '') !== newCur) errs.push(`${m} 행 통화 '${a.CURRENCY}'≠${newCur}`); if (m !== skipM && String(a.CRUD_TYPE || '') !== 'M') errs.push(`${m} 행 수정 표시 '${a.CRUD_TYPE || ''}'`);
                    for (const b of past) if (num(a[b]) !== num(b0[b])) errs.push(`${m} 과거 ${b} ${b0[b]}→${a[b]} 바뀜`);
                    for (const b of fut) { if (m === skipM) { if (num(a[b]) !== num(b0[b])) errs.push(`${m}(환산 제외) ${b} ${b0[b]}→${a[b]} 바뀜`); continue; } const ex = exch(newCur, m, b.slice(2, 8), num(base0[b]), b0[b] ?? null); if (ex == null) { if (a[b] != null && a[b] !== '') errs.push(`${m} ${b} 기대 빈값 · 실제 ${a[b]}`); continue; } const got = num(a[b]); if (Math.abs(got - ex) > Math.max(0.01, Math.abs(ex) * 1e-6)) errs.push(`${m} ${b} 기대 ${+ex.toFixed(6)}(LOC ${num(base0[b])}) · 실제 ${got}`); else okv.push(`${m} ${b.slice(6)}=${got}`); } }
                  const ev = `[${keys.map(k => String(base0[k] ?? '')).join('/')}] ${baseM} r${g.row} 통화 ${oldCur}→${newCur} · 묶음 ${g.sib.length}행 · 이번 주 월요일 ${monYmd} 이후 W_ ${fut.length}칸·이전 ${past.length}칸 · 환율 ${rates.length}행${rateErr ? ' 오류 ' + rateErr : ''} · 안내 '${msgs.join(' | ').slice(0, 120)}'`;
                  if (rateErr) failed = `[측정 경로 없음] 환율 원천 조회 실패 — ${rateErr}`; else if (errs.length) cellErr = (cellErr ? `${cellErr} · ` : '') + `통화 전파·재환산 불일치 ${errs.length}건: ${errs.slice(0, 8).join(' · ')} — ${ev}`;
                  else trail.push(`통화 전파·재환산 일치 — ${ev} · 표본 ${okv.slice(0, 6).join(' ')}`);
                }
              }
            }
          }
          else if (st.kind === 'popcombo') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const eq = raw.indexOf('='); const lab = raw.slice(0, eq).trim(); const re = new RegExp(raw.slice(eq + 1));
            const dlg = p.locator('[role="dialog"]:visible').last();
            const labEsc = lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            let item = dlg.locator('[class*="formItem"]').filter({ hasText: new RegExp(`^\\s*\\*?\\s*_?${labEsc}`, 'i') }).first();
            if (!(await item.count().catch(() => 0))) { /* formItem 클래스가 없는 팝업 — 라벨 글자 → 콤보를 가진 가장 가까운 조상 */ item = dlg.getByText(new RegExp(`^[\\s\\u200b*_]*${labEsc}[\\s\\u200b*]*$`, 'i')).first().locator('xpath=ancestor::*[.//*[@role="combobox"]][1]'); }
            if (!(await dlg.count().catch(() => 0))) failed = '[측정 경로 없음] 열린 팝업 없음';
            else if (!(await item.count().catch(() => 0))) failed = `[측정 경로 없음] 팝업에 ${lab} 칸 없음 — 팝업 글자 '${(((await dlg.innerText().catch(() => '')) || '').replace(/\s+/g, ' ')).slice(0, 300)}'`;
            else {
              const cb = item.locator('[role="combobox"], input:not([type="hidden"])').first();
              await cb.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(500);
              const opts = p.locator('[role="listbox"] [role="option"], .MuiAutocomplete-popper [role="option"], .MuiMenu-list [role="option"], ul[role="listbox"] li');
              const n = await opts.count().catch(() => 0); let hit = -1; const seen: string[] = [];
              for (let i = 0; i < n; i++) { const t = ((await opts.nth(i).innerText().catch(() => '')) || '').trim(); seen.push(t); if (hit < 0 && re.test(t)) hit = i; }
              if (hit < 0) { await p.keyboard.press('Escape').catch(() => undefined); failed = `[측정 경로 없음] ${lab} 콤보 옵션에 /${re.source}/ 없음(옵션 ${seen.slice(0, 8).join(',')})`; }
              else { await opts.nth(hit).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(800); const shown = ((await item.innerText().catch(() => '')) || '').replace(/\s+/g, ' '); trail.push(`팝업 ${lab}='${seen[hit]}' 선택 · 칸 '${shown.slice(0, 60)}'`); }
            }
          }
          else if (st.kind === 'copykeys') {
            const raw = st.b ? `${st.a}=${st.b}` : st.a; const at = raw.indexOf('@'); const cols = (at >= 0 ? raw.slice(0, at) : raw).split(',').map(z => z.trim()).filter(Boolean); const fm = at >= 0 ? raw.slice(at + 1).match(/^([^=]+)=(.*)$/) : null;
            const out = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const cols = ${JSON.stringify(cols)}; const fc = ${JSON.stringify(fm ? fm[1].trim() : '')}; const fr = fc ? new RegExp(${JSON.stringify(fm ? fm[2] : '')}) : null; let src = -1; for (let i = 0; i < Math.min(c.rows.length, 30000); i++) { const d = c.rows[i].dataItem; if (!d || d.CRUD_TYPE === 'I') continue; if (fr && !fr.test(String(d[fc] ?? ''))) continue; if (cols.some(k => String(d[k] ?? '').trim() === '')) continue; src = i; break; } if (src < 0) return { src: -1 }; const sd = c.rows[src].dataItem; const tg = []; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') { for (const k of cols) d[k] = sd[k]; tg.push(i); } } c.collectionView && c.collectionView.refresh && c.collectionView.refresh(); c.invalidate && c.invalidate(); const vals = {}; for (const k of cols) vals[k] = String(sd[k] ?? ''); return { src, tg, vals }; })()`).catch(() => null) as { src: number; tg?: number[]; vals?: Record<string, string> } | null;
            if (!out) failed = '[측정 경로 없음] 그리드 없음';
            else if (out.src < 0) failed = `[측정 경로 없음] 칸 ${cols.join(',')} 이 모두 채워진 기존 행 없음`;
            else if (!out.tg || !out.tg.length) failed = '[측정 경로 없음] 신규 행(CRUD_TYPE=I) 없음 — insert 먼저';
            else { lastTypedRow = out.src; trail.push(`기존 r${out.src} 키 → 신규 ${out.tg.length}행 복사 ${Object.entries(out.vals || {}).map(([k, v]) => `${k}=${v}`).join(' ').slice(0, 300)}`); }
          }
          else if (st.kind === 'colvis') {
            const b = st.a.trim(); const want = /^y/i.test((st.b || '').trim());
            await p.waitForTimeout(800); const vis = (await probe.visibleBindings(p)) || [];
            if (!vis.length) failed = '[측정 경로 없음] 보이는 그리드 칸 없음';
            else { const has = vis.includes(b); if (has !== want) cellErr = (cellErr ? `${cellErr} · ` : '') + `칸 ${b} ${has ? '보임' : '안 보임'}(기대 ${want ? '보임' : '안 보임'} · 보이는 칸 ${vis.length})`; else trail.push(`칸 ${b} ${has ? '보임' : '안 보임'}`); }
          }
          else if (st.kind === 'frozen') { const n = Number(st.a) || 0; const now = new Date(); const lim = new Date(now.getTime() + n * 86400000); const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; const q = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; let row = -1; for (let i = 0; i < Math.min(c.rows.length, 500); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') { row = i; break; } } const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; const m = /^D_?(\\d{8})$/.exec(String(k.binding || '')); if (m && k.visible !== false) o.push({ d: m[1], b: String(k.binding) }); } return { row, cols: o }; })()`).catch(() => null) as { row: number; cols: { d: string; b: string }[] } | null; if (!q || q.row < 0) failed = '신규 행 없음'; else if (!q.cols.length) failed = '일자 칸(D_) 없음'; else { const pickD = q.cols.filter(z => z.d <= ymd(lim)).slice(-4).concat(q.cols.filter(z => z.d > ymd(lim)).slice(0, 4)); const cells: { d: string; editable: boolean | null }[] = []; for (const z of pickD) { const ed = await p.evaluate(`(async () => { const c = ${probe.CTL_SRC}; const col = c.columns.getColumn(${JSON.stringify(z.b)}); if (!col) return null; c.scrollIntoView(${q.row}, col.index); const ok = c.startEditing(true, ${q.row}, col.index); await new Promise(r => setTimeout(r, 120)); const open = !!c.activeEditor; c.finishEditing(true); if (!(ok && open) && !c.cells.getCellElement(${q.row}, col.index)) return null; /* T54 미렌더 칸(고정 폭 > 가시 폭) = 측정 불가 · 잠김 아님 */ return !!(ok && open); })()`).catch(() => null) as boolean | null; cells.push({ d: z.d, editable: ed }); } const fz = judgeFrozen({ cells, limit: ymd(lim) }); trail.push(fz.why); if (fz.kind === 'none') failed = fz.why; else if (fz.kind === 'bad') cellErr = fz.why; } }
          else if (st.kind === 'formdl') { const b = p.getByRole('button', { name: /^(Excel\s*Form|엑셀\s*양식|양식)/i }).first(); const has = await b.isVisible({ timeout: 3_000 }).catch(() => false); let dlOk = false, dlgOpen = false, rd = 0; if (has) { const n1 = nscm.calls.length; const dl = p.waitForEvent('download', { timeout: 15_000 }).catch(() => null); await b.click({ timeout: 8_000 }).catch(() => undefined); await p.waitForTimeout(1_500); dlgOpen = (await p.locator('[role="dialog"]:visible').count().catch(() => 0)) > 0; if (!dlgOpen) { dlOk = !!(await dl); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); rd = nscm.calls.slice(n1).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '')).length; } } const fa = judgeFormAction({ button: has, dialog: dlgOpen, download: dlOk, reads: rd }); trail.push(fa.why); if (fa.kind === 'none') failed = fa.why; else if (fa.kind === 'review') review = fa.why; else if (fa.kind === 'bad') cellErr = fa.why; else { /* 팝업 기본 — 팝업 Search 동작까지(문서 DM-156) */ const dlg = p.locator('[role="dialog"]:visible').last(); const sb = dlg.getByRole('button', { name: /^Search/i }).first(); if (await sb.isVisible().catch(() => false)) { const n2 = nscm.calls.length; await sb.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(800); const rq = nscm.calls.slice(n2).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '')).length; if (!rq) cellErr = 'Excel Form 팝업 Search 를 눌러도 조회 요청 없음'; else trail.push(`팝업 Search 요청 ${rq}건`); } await p.keyboard.press('Escape').catch(() => undefined); } }
          else if (st.kind === 'delrow') { const pt = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c || !c.rows.length) return null; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible === false || !k.binding) continue; const mg = c.getMergedRange ? c.getMergedRange(c.cells, 0, i) : null; if (mg && mg.rowSpan > 1) continue; /* 병합 칸은 여러 행을 함께 고른다 */ const el = c.cells.getCellElement(0, i); if (el) { const r = el.getBoundingClientRect(); if (r.width > 10) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } } return null; })()`).catch(() => null) as { x: number; y: number } | null; const b = nscm.subButton('Delete'); if (!pt) failed = '삭제할 행 없음'; else if (!(await b.isVisible({ timeout: 2_000 }).catch(() => false))) failed = 'Delete 버튼 없음'; else { await p.mouse.click(pt.x, pt.y); await b.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(700); const alD = (await nscm.alertText().catch(() => '')).replace(/\s+/g, ' ').trim(); if (alD) { msgs.push(alD); trail.push(`Delete 문구 '${alD.slice(0, 80)}'`); } await nscm.closeAlert('ok').catch(() => undefined); await p.waitForTimeout(500); const cr = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[0] && c.rows[0].dataItem; return d ? String(d.CRUD_TYPE ?? '') : ''; })()`).catch(() => '') as string; trail.push(`첫 행 CRUD=${cr}`); if (cr !== 'D') cellErr = `Delete 뒤 첫 행 CRUD '${cr}' — D 아님`; } }
          else if (st.kind === 'savehas') { if (!saveBodies.length) cellErr = (cellErr ? `${cellErr} · ` : '') + `저장 요청 없음(${msgs.length ? `화면 문구 '${msgs.slice(-2).join(' | ').slice(0, 240)}'` : '화면 문구 0건'} T302)`; else if (!new RegExp(sv(st.a)).test(saveBodies.join(' '))) cellErr = (cellErr ? `${cellErr} · ` : '') + `저장 요청에 /${st.a}/ 없음 — ${saveBodies[0].slice(0, 160)}`; else trail.push(`저장 요청 ${saveBodies.length}건 /${st.a}/ 있음`); }
          else if (st.kind === 'popopen') { const it = p.locator('[class*="_formItem_"]').filter({ hasText: new RegExp(`^\\*?\\s*(?:[A-Za-z]+\\s+)?${st.a}`, 'i') }).first(); if (!(await it.count().catch(() => 0))) failed = `조건 ${st.a} 없음`; else { await it.locator('button').last().click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); if (!(await p.locator('[role="dialog"]:visible').count().catch(() => 0))) failed = `${st.a} 팝업 안 열림`; } }
          else if (st.kind === 'labelorder') { const [la, lb] = st.a.split('>'); const labs = await p.locator('[class*="_formItem_"] label').allInnerTexts().catch(() => [] as string[]); const m0 = labelNext(labs.map(z => z.trim()).filter(Boolean), la, lb); if (m0) cellErr = m0; else trail.push(`${la} 다음 ${lb}`); }
          else if (st.kind === 'search0') { await nscm.search().catch(() => undefined); await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(800); await take(msgs); }
          else if (st.kind === 'search') { await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await take(msgs); /* 2026-11-17(SCP0104 SOP): 새 행 조건(new_row_cond)으로 일부러 0행 조건을 맞춘 시나리오는 행 확보(ensureRows)로 Division 을 바꾸지 않는다 — 바꾸면 미배정 모델이 없는 조건으로 돌아가 새 행이 생기지 않는다 */ if (!(await probe.rowCount(p)) && !trail.some(t => t.startsWith('새 행 조건 ') && !/못 맞춤/.test(t))) { const er = await ensureRows(nscm, 1, ID).catch(() => ({ rows: 0, via: '실패' })); if (!er.rows) failed = `조회 0행(${er.via})${envLine()}`; } }
          else if (st.kind === 'insert') { const b = nscm.subButton('Insert'); if (!(await b.isVisible({ timeout: 3_000 }).catch(() => false))) failed = 'Insert 버튼 없음'; else { await b.click({ timeout: 5_000 }).catch(() => undefined); /* 2026-11-17(SCP0104 SOP 탭): Insert 가 행 대신 선택 팝업을 여는 화면(AS-IS InsertSop → ShowSopAssignModel 과 같음)은 팝업 행을 골라 확정해야 새 행이 생긴다. 이미 배정된 모델이면 행이 늘지 않으므로 팝업 첫 행 → 마지막 행 → 가운데 행 순으로 최대 3번 시도 */ { const pickIdx = ['first', 'last', 'mid']; for (let tryI = 0; tryI < pickIdx.length; tryI++) { if (tryI > 0) { await b.click({ timeout: 5_000 }).catch(() => undefined); } await p.waitForTimeout(1_500); const dlgI = p.locator('[role="dialog"]:visible').last(); if (!((await dlgI.locator('.wj-flexgrid').count().catch(() => 0)) > 0)) break; for (let k = 0; k < 30 && !(await dlgI.locator('.wj-cells .wj-row').count().catch(() => 0)); k++) await p.waitForTimeout(500); const rws = dlgI.locator('.wj-cells .wj-row'); const nR = await rws.count().catch(() => 0); const ri = pickIdx[tryI] === 'first' ? 0 : pickIdx[tryI] === 'last' ? Math.max(0, nR - 1) : Math.floor(nR / 2); const rw = rws.nth(ri); const cb = rw.locator('input[type="checkbox"]').first(); if (await cb.isVisible({ timeout: 2_000 }).catch(() => false)) await cb.click({ timeout: 3_000 }).catch(() => undefined); else await rw.locator('.wj-cell').first().click({ timeout: 3_000 }).catch(() => undefined); const okb = dlgI.getByRole('button', { name: /^\s*(OK|Apply|Select|Confirm|확인|선택)\s*$/i }).first(); if (!(await okb.isVisible({ timeout: 2_000 }).catch(() => false))) { trail.push('Insert 선택 팝업 확정 버튼 없음'); break; } await okb.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200); if (await probe.findRow(p, 'new')) { trail.push(`Insert 선택 팝업 ${pickIdx[tryI]} 행(${ri + 1}/${nR}) 확정 → 새 행`); break; } trail.push(`Insert 선택 팝업 ${pickIdx[tryI]} 행 확정 → 새 행 없음(이미 배정된 행)`); await take(msgs); } } await take(msgs); const nq = await probe.findRow(p, 'new'); if (nq) { const pl = await fillPrereq(p, ID, nq.row, { isNew: true }); if (pl.length) trail.push(`선행 칸 채움(AS-IS 사용자 순서 · T176) ${pl.join(' · ')}`); } } }
          else if (st.kind === 'btn') { const dlgOpen = p.locator('[role="dialog"]:visible').last(); const inDlg = (await dlgOpen.count().catch(() => 0)) > 0; let b = (inDlg ? dlgOpen : p).getByRole('button', { name: btnRe(st.a) }).first(); /* 팝업이 열려 있으면 그 안에서 — 상단 탭 Close others 오인 방지 */ /* 2026-11-20 T444(SCP0028 V-a1923fff '버튼 Input 없음'): 측정 계정 언어 글자('입력' · LBL00872 KO)도 찾는다 */ if (!(await b.isVisible({ timeout: 3_000 }).catch(() => false))) { for (const alt of labelVariants(st.a)) { const b2 = (inDlg ? dlgOpen : p).getByRole('button', { name: btnRe(alt) }).first(); if (await b2.isVisible({ timeout: 1_000 }).catch(() => false)) { b = b2; break; } } } if (!(await b.isVisible({ timeout: 1_000 }).catch(() => false))) failed = `버튼 ${st.a} 없음${labelVariants(st.a).length ? `(다른 언어 글자 ${labelVariants(st.a).join(',')} 도 없음)` : ''}`; else { await b.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(1_200); await p.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => undefined); if (!(await p.locator('[role="dialog"]:visible .wj-flexgrid').count().catch(() => 0))) await take(msgs); /* 그리드 팝업은 닫지 않는다 */ else if ((await p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').count().catch(() => 0)) >= 2) { const top = await p.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last().innerText({ timeout: 1_000 }).catch(() => ''); if (top) msgs.push(top.replace(/\s+/g, ' ').trim()); await nscm.closeAlert('ok').catch(() => undefined); } else { const al = (await nscm.alertText().catch(() => '')).trim(); if (al && !(await p.locator('[role="dialog"]:visible .wj-flexgrid').count().catch(() => 0))) msgs.push(al); } } }
          else if (st.kind === 'edit') { const cells = await nscm.editableCells(0, 60).catch(() => [] as { row: number; col: number; text: string }[]); const metas = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return c ? Array.from({ length: c.columns.length }, (_, i) => String(c.columns[i].binding || '')) : []; })()`).catch(() => []) as string[]; let done = false; for (const q of cells.slice(0, 5)) { const b = metas[q.col]; if (!b) continue; const ty = await typeCell(nscm, q.row, b, '1'); if (ty.ok) { done = true; trail.push(`입력 ${b}@${q.row}`); await take(msgs); break; } } if (!done) failed = `화면에 보이는 편집 가능 칸 ${cells.length}개에 입력 못 함`; }
          else if (st.kind === 'popedit') { const POPC = `(() => { const el = [...document.querySelectorAll('[role="dialog"] .wj-flexgrid')].find(e => e.offsetParent !== null); return el && el['$WJ-CTRL']; })()`; const tg = await p.evaluate(`(() => { const c = ${POPC}; if (!c) return null; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible === false || k.isReadOnly) continue; const v = c.getCellData(0, i, false); if (typeof v === 'number') { const el = c.cells.getCellElement(0, i); if (!el) continue; const r = el.getBoundingClientRect(); return { i, v, x: r.left + r.width / 2, y: r.top + r.height / 2 }; } } return null; })()`).catch(() => null) as { i: number; v: number; x: number; y: number } | null; if (!tg) failed = '팝업 그리드 숫자 칸 없음'; else { await p.mouse.dblclick(tg.x, tg.y); await p.waitForTimeout(400); await p.keyboard.press('Control+A').catch(() => undefined); await p.keyboard.type(String(tg.v + 7)); await p.keyboard.press('Enter'); await p.waitForTimeout(500); const now = await p.evaluate(`(() => { const c = ${POPC}; return c ? c.getCellData(0, ${tg.i}, false) : null; })()`).catch(() => null); if (Number(now) !== tg.v + 7) failed = `팝업 칸 입력 안 됨(${tg.v}→${now})`; else popMark = { i: tg.i, v: tg.v }; trail.push(`팝업 칸 ${tg.v}→${now}`); } }
          else if (st.kind === 'popsame') { const POPC = `(() => { const el = [...document.querySelectorAll('[role="dialog"] .wj-flexgrid')].find(e => e.offsetParent !== null); return el && el['$WJ-CTRL']; })()`; if (!popMark) failed = '수정 기록 없음'; else { await p.waitForTimeout(1_000); const now = await p.evaluate(`(() => { const c = ${POPC}; return c ? c.getCellData(0, ${popMark.i}, false) : null; })()`).catch(() => null); if (now === null) failed = '재오픈 팝업 그리드 없음'; else if (Number(now) !== popMark.v) cellErr = `재오픈 값 ${now} — 수정 전 ${popMark.v} 로 돌아오지 않음(미저장 편집 잔존)`; else trail.push(`재오픈 값 ${now} = 수정 전`); } }
          else if (st.kind === 'req') { const n = nscm.calls.slice(callMark).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '')).length; if (!n) cellErr = '직전 단계 뒤 읽기 요청 없음 — 재조회 안 됨'; else trail.push(`읽기 요청 ${n}건`); }
          else if (st.kind === 'iscombo') { /* 2026-11-20 T444(SCP0028 V-5a8ff1e6 '조건 Division 없음'): TO-BE 라벨 'Div.' · 명칭 변경 룰 · 기준표 표준 명칭 · 다른 언어 글자도 찾는다 */ const labs = [...new Set([st.a, ...(/^division$/i.test(st.a.trim()) ? ['Div'] : /^div\.?$/i.test(st.a.trim()) ? ['Division'] : []), aliasFor(st.a, VERIFY_ALIASES)?.tobe_label || '', stdAlias(st.a)?.tobe_label || '', ...labelVariants(st.a)].filter(Boolean))]; let it = p.locator('[class*="_formItem_"]').filter({ hasText: new RegExp(`^\\*?\\s*${st.a}`, 'i') }).first(); if (!(await it.count().catch(() => 0))) { for (const lb of labs.slice(1)) { const c = p.locator('[class*="_formItem_"]').filter({ hasText: new RegExp(`^\\*?\\s*${lb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i') }).first(); if (await c.count().catch(() => 0)) { it = c; break; } } } if (!(await it.count().catch(() => 0))) failed = `조건 ${st.a} 없음(라벨 후보 ${labs.join(',')})`; else if (!(await it.locator('[role="combobox"]').count().catch(() => 0))) cellErr = `조건 ${st.a} 가 콤보가 아님`; }
          else if (st.kind === 'reqhas') { const bodies = nscm.calls.slice(callMark).filter(c => !/SAVE|INS|UPD|DEL/i.test(c.btn || '') && !!c.body).map(c => c.body as string); if (!bodies.length) failed = '직전 단계 뒤 읽기 요청 없음'; else if (!reqHas(bodies, st.a, st.b)) cellErr = `요청 ${bodies.length}건에 ${st.a}=${st.b} 없음 — ${bodies[bodies.length - 1].slice(0, 160)}`; }
          else if (st.kind === 'blank') { const v = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; for (let i = 0; i < Math.min(c.rows.length, 300); i++) { const d = c.rows[i].dataItem; if (d && d.CRUD_TYPE === 'I') return String(d[${JSON.stringify(st.a)}] ?? ''); } return null; })()`).catch(() => null) as string | null; if (v === null) failed = '신규 행 없음'; else if (v.trim()) cellErr = `${st.a} 가 자동으로 '${v}' 채워짐`; }
          else if (st.kind === 'save') { const sv = await nscm.save({ quickBlock: true }).catch(() => null); if (sv && sv.message) msgs.push(sv.message); await take(msgs); }
          else if (st.kind === 'type') { const rt0 = await resolveTarget(st.a, st.b); const { row, val, loc, lm } = rt0; const colR = rt0.col; if (row < 0) failed = lm ? `조건 ${loc} 에 맞는 행 없음` : '입력할 행 없음'; else if (rt0.how) failed = rt0.how; else { lastTypedRow = row; lastTypedCol = colR; lastTypedVal = val; await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (c) c.scrollIntoView(${row}, 0); })()`).catch(() => undefined); await p.evaluate(`(() => { window.__dt = []; window.__do = new MutationObserver(() => { for (const e of document.querySelectorAll('[role="dialog"], [role="alertdialog"], .MuiSnackbar-root')) { const t = (e.textContent || '').replace(/\\s+/g, ' ').trim(); if (t && !window.__dt.includes(t)) window.__dt.push(t.slice(0, 300)); } }); window.__do.observe(document.body, { childList: true, subtree: true, characterData: true }); })()`).catch(() => undefined); const ty = await typeCell(nscm, row, colR, val); const before = msgs.length; await take(msgs); const seen = await p.evaluate(`(() => { window.__do && window.__do.disconnect(); return window.__dt || []; })()`).catch(() => []) as string[]; for (const t of seen) if (!msgs.includes(t)) msgs.push(t); const chg = ty.how.match(/'([^']*)'→'([^']*)'/); if (!ty.ok && chg && /^\d{6,8}$/.test(val) && chg[2].replace(/\D/g, '') === val.replace(/\D/g, '')) trail.push(`${colR}@${row}=${val} 입력됨(표시 형식 '${chg[2]}' · T109)`); else if (!ty.ok && (msgs.length > before || (chg && chg[1] !== chg[2]))) trail.push(`${colR}@${row}=${val} 입력 뒤 값이 다른 값으로 바뀜(${ty.how.slice(0, 70)}${msgs.length > before ? ` · 안내 '${msgs[msgs.length - 1].slice(0, 80)}'` : ''})`); else if (!ty.ok) failed = `칸 ${colR} 입력 실패: ${ty.how}`; else trail.push(`${colR}@${row}=${val}`); } }
          else if (st.kind === 'dbl') { const dyn = st.c === 'DYN'; const tgt = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; let row = 0; const want = ${JSON.stringify(sv(st.b))}; if (want) { row = -1; for (let i = 0; i < c.rows.length; i++) { const d = c.rows[i].dataItem; if (d && String(d[${JSON.stringify(st.a)}] ?? '') === want) { row = i; break; } } } let b = ${JSON.stringify(st.c || st.a)}; if (b === 'FIRST') { b = ''; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && k.binding) { b = String(k.binding); break; } } } if (${dyn}) { b = ''; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible !== false && /^[WMDY]?_?\\d{6,8}$/.test(String(k.binding || ''))) { b = String(k.binding); break; } } } return { row, b }; })()`).catch(() => null) as { row: number; b: string } | null; if (!tgt || tgt.row < 0 || !tgt.b) failed = `더블클릭 대상 없음 ${st.a}=${st.b}`; else { lastDblVal = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; const d = c && c.rows[${tgt.row}] ? c.rows[${tgt.row}].dataItem : null; return d ? String(d[${JSON.stringify(st.a)}] ?? '') : ''; })()`).catch(() => '')) as string; const pt = await probe.cellCenter(p, tgt.row, tgt.b).catch(() => null) as { x: number; y: number } | null; if (!pt) failed = `칸 위치 못 찾음 ${tgt.b}`; else { await p.mouse.dblclick(pt.x, pt.y); await p.waitForTimeout(700); editor = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; return !!(c && c.activeEditor); })()`).catch(() => null) as boolean | null; await p.keyboard.press('Escape').catch(() => undefined); await take(msgs); } } }
        } } } finally { p.off('request', onNet); await p.unroute(SAVE_RE).catch(() => undefined); if (langFrom) { const cur = p.locator('header').getByText(/^(KOR|ENG|CHN)$/).first(); await cur.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); await p.locator(`button#${langFrom}`).first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(2_000); const now = ((await cur.innerText({ timeout: 3_000 }).catch(() => '')) || '').trim(); let now2 = now; { const NM: Record<string, string> = { KO: 'KOR', EN: 'ENG', CN: 'CHN' }; /* 2026-11-16(SSP0020 3회차: 'CN 언어 조회 건수' 시나리오 뒤 계정 언어가 CN 으로 남음 — 머리글 버튼 클릭이 대화상자에 가려 실패해도 그대로 지나감): 복원 뒤 머리글 표시가 원래 언어가 아니면 대화상자를 닫고 언어 설정 API 로 되돌린 뒤 화면을 다시 읽어 확인한다 */ if (NM[langFrom] && now !== NM[langFrom]) { await nscm.clearDialogs().catch(() => undefined); const st2 = await p.evaluate(async (lc: string) => { try { const r = await fetch('/api/user/session/lang-cd', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ langCd: lc }) }); return r.status; } catch { return 0; } }, langFrom).catch(() => 0); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => undefined); await p.waitForTimeout(2_500); now2 = ((await p.locator('header').getByText(/^(KOR|ENG|CHN)$/).first().innerText({ timeout: 5_000 }).catch(() => '')) || '').trim(); trail.push(`언어 복원 재시도(API HTTP ${st2}) → ${now2}`); console.log(`[lang] ${ID} 시나리오 언어 복원 재시도: 원래 ${langFrom} · 버튼 복원 뒤 '${now}' · API ${st2} 뒤 '${now2}'`); } } trail.push(`언어 복원 → ${now2}`); if (SLA) releaseLangAccount(SLA.user, now2 === ({ KO: 'KOR', EN: 'ENG', CN: 'CHN' } as Record<string, string>)[langFrom]); else { langRestored(now2); /* T251 */ releaseLang(); } } else if (SLA) releaseLangAccount(SLA.user, true); if (switched) { await nscm.loginAs(ACCOUNT).catch(() => undefined); } if (realSaved) { try { const out = execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'restore_touched.py'), ID], { encoding: 'utf8', timeout: 300_000, env: { ...process.env, E2E_RESTORE_ACCOUNT: switched || ACCOUNT } }); trail.push(`복원: ${out.replace(/\s+/g, ' ').slice(0, 240)}`); } catch (e) { failed = failed || `실저장 뒤 복원 실패(수동 확인 필요): ${String((e as { stdout?: string }).stdout || e).replace(/\s+/g, ' ').slice(0, 200)}`; } } }
      } catch (err) { if (!wdHit) throw err; } finally { clearTimeout(wd); }
      if (wdHit) { releaseLang(); put(x.row_id, 'ERROR', `[측정 경로 없음] 시나리오 1건 ${Math.round(SCN_CAP / 1000)}초 상한 초과 — 화면 무응답으로 중단(T306) · ${trail.join(' → ').slice(0, 500)} · 문서 ${e.source}`, TAG);
        for (const y of rs) if (scnMine.has(y.row_id) && !results.some(z => z.row_id === y.row_id)) put(y.row_id, 'ERROR', `[측정 경로 없음] 앞 시나리오 '${e.name}' 상한 초과로 미실행(T306)`, TAG);
        return; }
      /* 2026-11-17(SCP0104 SOP 붙여넣기 4건이 기존 행에서 PASS): 이름이 '신규 행' 시나리오인데 새 행이 끝내 생기지 않았으면 측정 경로 없음 */ if (!failed && /신규 행/.test(e.name) && !trail.some(t => /신규[1-9]/.test(t) || /→ 새 행$/.test(t))) failed = '[측정 경로 없음] 신규 행이 생기지 않음(Insert 뒤 새 행 0) — 기존 행에서 잰 결과는 판정하지 않음'; const j = judgeScenario({ review, cellErr, failed, msgs, saves, editor, entryBlocked: (trail.find(t => /입력 뒤 값이 다른 값으로 바뀜\(입력 안 됨/.test(t)) || ''), msgRe: e.msg_re, noSave: e.no_save === 'Y', noEditor: e.no_editor === 'Y', name: e.name }); await stat('끝').catch(() => undefined); await p.screenshot({ path: path.join(process.env.E2E_RESULTS || DIR, 'scn_end.png') }).catch(() => undefined); put(x.row_id, j.result as Res['result'], `${j.why} · 저장 요청 ${saves} · 편집기 ${editor} · ${trail.join(' → ')} · 문서 ${e.source}`, TAG); }
  });

  test('0 표시 규칙(H8)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 0 표시 규칙$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 0 표시'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); return; } await nscm.search().catch(() => undefined); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const ep = readExpect('zero_display_expect.csv').find(z => z.menu_id === ID); if (!ep) return; const st = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return { cols: [], zeroCells: 0, blankShown: 0, zeroShown: 0, ex: '' }; const re = new RegExp(${JSON.stringify(ep.column_re)}); const cols = []; let z = 0, bl = 0, zs = 0, ex = ''; const N = Math.min(c.rows.length, 2000); for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (k.visible === false || !re.test(String(k.binding || ''))) continue; cols.push(String(k.binding)); for (let r = 0; r < N; r++) { const raw = c.getCellData(r, i, false); const isZero = raw === 0 || raw === '0' || raw == null || raw === ''; if (!isZero) continue; z++; const t = String(c.getCellData(r, i, true) ?? '').trim(); if (t === '') bl++; else if (/^0([.,]0+)?$/.test(t)) zs++; if (!ex) ex = 'r' + r + ' 값 ' + JSON.stringify(raw) + ' 표시 ' + JSON.stringify(t); } } return { cols, zeroCells: z, blankShown: bl, zeroShown: zs, ex }; })()`).catch(() => ({ cols: [], zeroCells: 0, blankShown: 0, zeroShown: 0, ex: '' })) as { cols: string[]; zeroCells: number; blankShown: number; zeroShown: number; ex: string }; if (st.cols.length && st.zeroCells) { /* T42 — 표시는 실제 셀 글자로 재확인 */ const smp = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const re = new RegExp(${JSON.stringify(ep.column_re)}); const o = []; for (let i = 0; i < c.columns.length && o.length < 20; i++) { const k = c.columns[i]; if (k.visible === false || !re.test(String(k.binding || ''))) continue; for (let r = 0; r < Math.min(c.rows.length, 2000) && o.length < 20; r++) { const raw = c.getCellData(r, i, false); if (raw === 0 || raw === '0' || raw == null || raw === '') { o.push([r, String(k.binding)]); if (o.length % 5 === 0) break; } } } return o; })()`).catch(() => []) as [number, string][]; let zb = 0, zs = 0, zn = 0, zx = ''; for (const [rw, bd] of smp) { const cs = await probe.cellStyle(p, rw, bd).catch(() => null) as { text?: string } | null; if (!cs || cs.text === undefined) continue; zn++; const t = String(cs.text).trim(); if (t === '') zb++; else if (/^0([.,]0+)?$/.test(t)) zs++; if (!zx) zx = `${bd}='${t}'`; } if (zn) Object.assign(st, { zeroCells: zn, blankShown: zb, zeroShown: zs, ex: zx }); }
    const j = judgeZeroShow({ want: ep.zero_shows, ...st }); put(x.row_id, j.result as Res['result'], j.why, TAG);
  });

  test('문서 조건별 버튼·컬럼 노출(K4·A5)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / 문서 노출 /.test(y.target)); if (!rs.length) return;
    test.setTimeout(600_000); const TAG = 'E2E @verify 문서 노출'; const p = nscm.page; const OPT = '.MuiAutocomplete-popper [role="option"], [role="listbox"] [role="option"]'; const tb = readExpect('doc_ui_expect.csv').filter(z => z.menu_id === ID);
    const setCond = (label: string, val: string) => setCondByLabel(nscm, label, val);
    for (const e of tb) { const x = rs.find(y => y.target.includes(`문서 노출 ${e.kind} ${e.name} [${e.cond}]`)); if (!x) continue; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '[측정 경로 없음] 화면 권한 없음', TAG); continue; } await nscm.expandSearchArea().catch(() => undefined); await p.waitForTimeout(600); let applied = true; for (const c of e.cond.split(';')) { const [l, v] = c.split('='); if (!(await setCond(l.trim(), v.trim()))) applied = false; } await nscm.search({ timeout: 30_000 }).catch(() => undefined); await probe.waitRows(p, 45_000).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); let found = false, enabled = false; let near: string[] = []; if (e.kind.startsWith('btn')) { const b = nscm.subButton(e.name); found = await b.isVisible().catch(() => false); enabled = found && await b.isEnabled().catch(() => false); } else { found = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return false; const want = ${JSON.stringify(e.name.toLowerCase().replace(/\s+/g, ''))}; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false) continue; if (String(x.header || '').toLowerCase().replace(/\\s+/g, '') === want) return true; } return false; })()`).catch(() => false) as boolean; } if (!e.kind.startsWith('btn') && !found) near = await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return []; const w = ${JSON.stringify(e.name.toLowerCase())}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && String(x.header || '').toLowerCase().includes(w)) o.push(String(x.header)); } return o; })()`).catch(() => []) as string[]; const j = judgeDocUi({ kind: e.kind, name: e.name, cond: e.cond, applied, found, enabled, near }); put(x.row_id, j.result, j.why, TAG); }
  });

  test('셀 편집 표시·값 유지(A2·F6)', async ({ nscm }) => {
    const rA = pick(y => y.source === 'RULE_SCREEN' && / 편집기 표시값$/.test(y.target))[0]; const rF = pick(y => y.source === 'RULE_SCREEN' && / 다른 셀 편집 값 유지$/.test(y.target))[0]; if (!rA && !rF) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 셀 편집'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { if (rA) put(rA.row_id, 'ERROR', '화면 권한 없음', TAG); if (rF) put(rF.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined);
    if (await nscm.subButtonVisible('Insert')) { await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); }
    const nr = await probe.findRow(p, 'new'); if (nr) await fillPrereq(p, ID, nr.row, { isNew: true });  // T176
    const row = (nr || await probe.findRow(p, 'existing'))?.row ?? -1; if (row < 0) { if (rA) put(rA.row_id, 'ERROR', '[측정 경로 없음] 행 없음', TAG); if (rF) put(rF.row_id, 'ERROR', '[측정 경로 없음] 행 없음', TAG); return; }
    const CTL = probe.CTL_SRC; const cols = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && x.binding && !x.isReadOnly) o.push({ b: String(x.binding), map: !!x.dataMap, num: x.dataType === 2 }); } return o; })()`) as { b: string; map: boolean; num: boolean }[];
    // A2 — 값을 넣어 코드·표시값이 달라지는 콤보 칸의 편집기 입력값을 읽는다
    if (rA) { const samples: { b: string; raw: string; disp: string; editor: string | null; mapDiff?: number; mapN?: number }[] = [];
      for (const q of cols.filter(z => z.map).slice(0, 8)) {
        if (!(await probe.editable(p, row, q.b))) continue; const cs = ((await probe.candidates(p, row, q.b)) || []).filter(t => (t || '').trim()); if (cs.length && !((await probe.value(p, row, q.b)) ?? '')) { await probe.setByEditor(p, row, q.b, cs[0]).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); }
        type EdM = { raw: string; disp: string; editor: string | null; mapDiff: number; mapN: number; diffDisp: string };
        const measure = async (): Promise<EdM | null> => (await p.evaluate(`(() => { const c = ${CTL}; const col = c.columns.getColumn(${JSON.stringify(q.b)}); const raw = String(c.getCellData(${row}, col.index, false) ?? ''); const disp = String(c.getCellData(${row}, col.index, true) ?? ''); const dm = col.dataMap; const items = dm && dm.collectionView ? dm.collectionView.items : []; const kp = dm ? dm.selectedValuePath : ''; const dp = dm ? dm.displayMemberPath : ''; const diffs = items.filter(it => kp && dp && String(it[kp] ?? '') !== String(it[dp] ?? '')); const ok = c.startEditing(true, ${row}, col.index); const ed = c.activeEditor; const v = ok && ed ? String(ed.value ?? '') : null; if (ok) c.finishEditing(true); return { raw, disp, editor: v, mapDiff: diffs.length, mapN: items.length, diffDisp: diffs.length ? String(diffs[0][dp]) : '' }; })()`).catch(() => null)) as EdM | null;
        let m = await measure();
        // 2026-11-18: 지금 값이 코드=표시여도 후보에 코드≠표시 쌍이 있으면 그 표시값을 골라 다시 잰다(재료 부족 ERROR 방지)
        if (m && m.raw === m.disp && m.mapDiff > 0 && m.diffDisp) { await probe.setByEditor(p, row, q.b, m.diffDisp).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); m = (await measure()) || m; }
        if (m) samples.push({ b: q.b, raw: m.raw, disp: m.disp, editor: m.editor, mapDiff: m.mapDiff, mapN: m.mapN });
      }
      const j = judgeEditorText(samples); put(rA.row_id, j.result, j.why, TAG); }
    // F6 — 숫자 칸 입력 → 다른 칸 편집 → 숫자 칸 값
    if (rF) { const qty: string[] = []; for (const z of cols.filter(y => y.num)) if (await probe.editable(p, row, z.b)) { qty.push(z.b); break; }
      // 2026-11-17 SCP0104 F6(V-2e15f74d '숫자 칸 없음'): 수량 칸이 숫자 형식이 아닌 글자 칸(메타 FPTextBox · LANE_QTY·기간 칸)인 화면 — 값이 숫자인 편집 가능 칸을 쓴다(콤보 제외)
      if (!qty.length) for (const z of cols.filter(y => !y.map)) { const v = String((await probe.value(p, row, z.b)) ?? '').replace(/,/g, '').trim(); if (/^\d+(\.\d+)?$/.test(v) && (await probe.editable(p, row, z.b))) { qty.push(z.b); break; } }
      const q0 = qty[0] || '';
      let why = ''; let before = ''; let after = ''; let other = ''; const typed = '7';
      // 2026-11-19 SSP0014 미검증 해소(T353): AS-IS 셀 규칙(cell_rules.csv)에 숫자 칸이 하나도 없고 TO-BE 편집 칸에도 숫자 칸이 없으면 수량 값 유지 검사 대상 없음 = NA(근거 = 셀 규칙 행 수)
      const crP = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'cell_rules.csv'); const crRows = fs.existsSync(crP) ? parseCsv(fs.readFileSync(crP, 'utf8')) : [];
      const crNum = crRows.filter(z => /^(NUMBER|FPNumber|FPDouble|FPCurrency|FPInteger)/i.test(z.cell_type || ''));
      if (!q0 && crRows.length && !crNum.length) { put(rF.row_id, 'NA', `숫자 칸 없음 — AS-IS 셀 규칙 ${crRows.length}칸 중 숫자 0칸(cell_rules.csv) · TO-BE 편집 칸 ${cols.length}개 중 숫자 형식·숫자 값 0개 — 다른 칸 편집 뒤 수량 값 유지 검사 대상 없음`, TAG); return; }
      if (!q0) why = '편집 가능한 숫자 칸 없음';
      else { /* 2026-11-08 T167(SCP0127 F6 '7'→'0'): 숫자 칸 편집기 값 주입(문자열 '7')을 InputNumber 가 0 으로 받음 — 사용자와 같은 키보드 입력(typeCell) 먼저, 주입은 대체(T157 과 같은 비대칭) */
        if (!(await typeCell(nscm, row, q0, typed).catch(() => ({ ok: false }))).ok && !(await probe.setByEditor(p, row, q0, typed))) why = `${q0} 입력 실패`; await p.waitForTimeout(500); await nscm.clearDialogs(); before = String((await probe.value(p, row, q0)) ?? '');
        for (const z of cols) { if (z.b === q0 || z.num || !(await probe.editable(p, row, z.b))) continue; const cs = ((await probe.candidates(p, row, z.b)) || []).filter(t => (t || '').trim()); const ok = cs.length ? await probe.setByEditor(p, row, z.b, cs[cs.length - 1]).catch(() => false) : (await typeCell(nscm, row, z.b, 'E2EKEEP').catch(() => ({ ok: false }))).ok; if (ok) { other = z.b; break; } }
        await p.waitForTimeout(800); await nscm.clearDialogs(); after = String((await probe.value(p, row, q0)) ?? ''); if (!other && !why) why = '편집할 다른 칸 없음'; }
      const j = judgeKeepQty({ qty: q0, typed, before, after, other, why }); put(rF.row_id, j.result, j.why, TAG); }
  });

  test('재조회 하위 시트 초기화(A4)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 재조회 하위 시트 초기화$/.test(y.target))[0]; if (!x) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 하위 시트'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs();
    const subs = async () => p.evaluate(`(() => [...document.querySelectorAll('.wj-flexgrid')].filter(e => e.offsetParent !== null && !e.closest('[role="dialog"], .MuiDialog-root')).map(e => { const k = e['$WJ-CTRL']; return k ? k.rows.length : -1; }).slice(1))()`) as Promise<number[]>;
    const b0 = ((await probe.visibleBindings(p)) || [])[0] || ''; const q = await probe.cellCenter(p, 0, b0).catch(() => null); if (q) { await p.mouse.dblclick(q.x, q.y); await p.waitForTimeout(2_500); await nscm.clearDialogs(); }
    const before = await subs(); if (!before.length) { const j0 = judgeSubClear({ before: [], after: [], autoLoad: 0, why: '보이는 하위 그리드 없음 — 하위 시트가 다른 탭일 수 있음' }); put(x.row_id, j0.result, j0.why, TAG); return; }
    const from = nscm.calls.length; await nscm.search({ timeout: 30_000 }).catch(() => undefined); await p.waitForTimeout(800); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); await nscm.clearDialogs(); const after = await subs();
    const mainCalls = nscm.calls.slice(from).filter(c => /SEARCH|GET/i.test(c.btn)); const autoLoad = Math.max(0, mainCalls.length - 1);
    const j = judgeSubClear({ before, after, autoLoad }); put(x.row_id, j.result, `${j.why} (AS-IS ${x.asis_ref.slice(0, 60)})`, TAG);
  });

  test('월 Bucket 합계(F1)', async ({ nscm }) => {
    const x = pick(y => y.source === 'RULE_SCREEN' && / 월 Bucket 합계$/.test(y.target))[0]; if (!x) return;
    if (NO_SAVE) { put(x.row_id, 'ERROR', NO_SAVE_WHY); return; }
    test.setTimeout(600_000); const TAG = 'E2E @verify CRUD 실저장'; const p = nscm.page; const err = (why: string) => { const j = judgeMonthSum({ month: '', want: 0, days: [], daysInMonth: 0, why }); put(x.row_id, j.result, j.why, TAG); };
    const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return {}; } })();
    const bf = ((plan.fields || []) as Array<{ label?: string; labels?: string[]; excluded?: boolean }>).find(f => !f.excluded && /bucket/i.test([f.label, ...(f.labels || [])].join(' '))); if (!bf) { err('plan.json 에 Bucket 조회조건 없음'); return; }
    const r = await nscm.openScreen(ID); if (!r.authorized) { err('화면 권한 없음'); return; }
    const setBucket = async (want: RegExp): Promise<string> => { const c = await findCondAny(nscm, [bf.label || '', ...(bf.labels || [])].filter(Boolean), 'm_bucket').catch(() => null); if (!c) return ''; await c.root.locator('[role="combobox"], input').first().click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(300); const opt = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]').filter({ hasText: want }).first(); if (!(await opt.isVisible({ timeout: 3_000 }).catch(() => false))) { await p.keyboard.press('Escape').catch(() => undefined); return ''; } const t = (await opt.innerText().catch(() => '')).trim(); await opt.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); return t; };
    const search = async () => { await nscm.search().catch(() => undefined); await probe.waitRows(p, 90_000); await p.waitForTimeout(800); await nscm.clearDialogs(); };
    if (!(await setBucket(/month/i))) { err('Bucket 콤보에 Monthly 옵션 없음'); return; } await search();
    const mo = await probe.dynColumns(p, '^M_?\\d{6}$|^\\d{6}$'); if (!mo.length) { err('월 동적 컬럼 0'); return; }
    let cell: { row: number; b: string; v0: string; key: string } | null = null; const n0 = Math.min(await probe.rowCount(p), 40);
    for (const b of mo.slice(0, 12)) { for (let row = 0; row < n0 && !cell; row++) if (await probe.editable(p, row, b)) cell = { row, b, v0: (await probe.value(p, row, b)) ?? '', key: await nscm.rowKey(row) }; if (cell) break; }
    if (!cell) { err('편집 가능한 월 셀 없음'); return; }
    const ym = (/(\d{6})/.exec(cell.b) || [])[1] || ''; const want = (Number(String(cell.v0).replace(/,/g, '')) || 0) + 7; const dim = new Date(Date.UTC(Number(ym.slice(0, 4)), Number(ym.slice(4, 6)), 0)).getUTCDate();
    if (!(await probe.setByEditor(p, cell.row, cell.b, String(want)))) { err(`월 셀 ${cell.b} 입력 실패`); return; }
    await p.waitForTimeout(300); const s1 = await nscm.save(); const saved = s1.calls.length > 0 && s1.calls.every(c => c.status < 400) && !/ORA-|실패|error|오류/i.test(s1.message || '');
    if (!saved) { put(x.row_id, 'ERROR', `[측정 경로 없음] 월 셀 저장 실패 — ${s1.message || '저장 호출 없음'} (저장 자체는 F1·F2·F4 판정)`, TAG); return; }
    let why = ''; let days: { d: string; v: number }[] = [];
    if (!(await setBucket(/dai|day/i))) why = 'Bucket 콤보에 Daily 옵션 없음';
    else { await search(); const r2 = await nscm.findRowByKey(cell.key); const dy = (await probe.dynColumns(p, '^D_?\\d{8}$|^\\d{8}$')).filter(b => ((/(\d{8})/.exec(b) || [])[1] || '').startsWith(ym)); if (r2 < 0) why = `Daily 재조회에서 행 [${cell.key}] 못 찾음`; else days = await Promise.all(dy.map(async b => ({ d: (/(\d{8})/.exec(b) || [])[1], v: Number(String((await probe.value(p, r2, b)) ?? '').replace(/,/g, '')) || 0 }))); }
    let restored = '';
    if (await setBucket(/month/i)) { await search(); const r3 = await nscm.findRowByKey(cell.key); if (r3 >= 0 && await probe.setByEditor(p, r3, cell.b, cell.v0 === '' ? '0' : cell.v0)) { const s2 = await nscm.save(); restored = s2.calls.length && s2.calls.every(c => c.status < 400) ? '원복 저장 성공' : `⚠ 원복 저장 실패 — 수동 복원 필요 [${cell.key}]`; } else restored = `⚠ 원복 입력 실패 — 수동 복원 필요 [${cell.key}]`; } else restored = `⚠ Monthly 복귀 실패 — 수동 복원 필요 [${cell.key}]`;
    const j = judgeMonthSum({ month: cell.b, want, days, daysInMonth: dim, why }); put(x.row_id, j.result, `${j.why} · ${restored}`, TAG);
  });

  test('정렬·필터 상태 Insert(D6)·붙여넣기 후보 외(F3)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (정렬 상태 Insert|필터 상태 Insert|붙여넣기 후보 외 값|붙여넣기 코드 동반)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify 행 상태'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target))!; const CTL = probe.CTL_SRC;
    const fresh = async () => { const r = await nscm.openScreen(ID); if (!r.authorized) return false; await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined); return true; };
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    const insGuardD6 = (() => { try { return asisInsertGuard(parseCsv(fs.readFileSync(path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'), 'utf8'))); } catch { return { guarded: false, guard: '', ref: '' }; } })(); // T197
    for (const st of ['정렬', '필터']) {
      const x = of(new RegExp(`${st} 상태 Insert$`)); const base = { state: st, kept: false, newRow: false, editable: 0 }; const done = (j: { result: Res['result']; why: string }) => put(x.row_id, j.result, j.why, TAG);
      if (!(await fresh())) { done(judgeInsertInState({ ...base, why: '화면 권한 없음' })); continue; }
      if (!(await nscm.subButtonVisible('Insert'))) { put(x.row_id, 'NA', 'Insert 버튼 비노출 — 신규행 없는 화면', TAG); continue; }
      // AS-IS Insert 가 빈 구현인 화면은 무동작이 정상(SCP0028 · 사용자 지시 2026-10-07) — '신규 행 없음' FAIL 금지(2026-11-02 허위 FAIL)
      const nop = (() => { const ep = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions_entries.csv'), ap = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'actions.csv'); if (!fs.existsSync(ep) || !fs.existsSync(ap)) return { noop: false, ref: '' }; return asisInsertNoop(parseCsv(fs.readFileSync(ap, 'utf8')), parseCsv(fs.readFileSync(ep, 'utf8'))); })();
      if (nop.noop) { put(x.row_id, 'NA', `AS-IS Insert 빈 구현(${nop.ref}) — 신규행 없는 화면`, TAG); continue; }
      // 정렬 = 헤더 실제 클릭(공용 그리드 경로) · 필터 = 컬렉션 필터 직접 적용(필터 UI 왕복은 K1 이 잰다)
      let applied = ''; let sortWhy = ''; if (st === '정렬') { const h = await p.evaluate(`(() => { const c = ${CTL}; if (!c) return null; const vis = [...Array(c.columns.length).keys()].filter(i => c.columns[i].visible !== false && c.columns[i].binding && c.columns[i].renderWidth > 20 && !/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(c.columns[i].binding)); const idx = vis.find(i => { const m = c.getMergedRange(c.cells, 0, i); return c.columns[i].allowSorting !== false && (!m || m.rowSpan <= 1); }) ?? vis[0]; if (idx == null) return null; c.scrollIntoView(0, idx); const r = c.columnHeaders.getCellBoundingRect(c.columnHeaders.rows.length - 1, idx); return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: String(c.columns[idx].binding) }; })()`).catch(e => { sortWhy = ` · 좌표 계산 실패 ${String(e).slice(0, 120)}`; return null; }) as { x: number; y: number; b: string } | null; if (h) { const ce0 = await probe.cellCenter(p, 0, h.b); if (ce0) await p.mouse.click(ce0.x, ce0.y); await p.waitForTimeout(300); await p.keyboard.press('F3'); await p.waitForTimeout(500); await nscm.clearDialogs(); /* F3 스위치 없이는 헤더 클릭이 정렬하지 않는다(CR-034) */ await p.mouse.click(h.x, h.y); await p.waitForTimeout(800); await nscm.clearDialogs(); let on = 0; for (let k = 0; k < 10 && !on; k++) { on = await p.evaluate(`(() => { const c = ${CTL}; return c.collectionView.sortDescriptions.length; })()`).catch(() => 0) as number; if (!on) await p.waitForTimeout(500); } if (!on) sortWhy = await p.evaluate(`(() => { const c = ${CTL}; const s = c && c._userSortEnabledBindings; return ' · 헤더 ${h.b} 스위치 ' + !!(s && s.has && s.has(${JSON.stringify(h.b)})) + ' · 좌표 ' + ${Math.round(h.x)} + ',' + ${Math.round(h.y)}; })()`).catch(() => '') as string; applied = on ? `S:${h.b}` : ''; } }
      else applied = await p.evaluate(`(() => { const c = ${CTL}; const cv = c && c.collectionView; if (!cv) return ''; const col = [...Array(c.columns.length).keys()].map(i => c.columns[i]).find(k => k.visible !== false && k.binding && !/^(CRUD_TYPE)$/.test(k.binding)); if (!col) return ''; const v = cv.items[0] && cv.items[0][col.binding]; cv.filter = i => i.CRUD_TYPE === 'I' || i[col.binding] === v; return 'F:' + col.binding; })()`).catch(() => '') as string;
      if (!applied) { done(judgeInsertInState({ ...base, why: `${st} 적용 실패 — 헤더 클릭으로 정렬 안 됨 또는 컬렉션 없음${sortWhy}` })); continue; }
      await p.waitForTimeout(400); await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs();
      const nr = await probe.findRow(p, 'new'); if (nr) await fillPrereq(p, ID, nr.row, { isNew: true });  // T176
      let editable = 0; if (nr) for (const b of ((await probe.visibleBindings(p)) || []).slice(0, 25)) if (await probe.editable(p, nr.row, b)) editable++;
      const kept = await p.evaluate(`(() => { const c = ${CTL}; const cv = c && c.collectionView; return !!cv && (${JSON.stringify(st)} === '정렬' ? cv.sortDescriptions.length > 0 : !!cv.filter); })()`).catch(() => false) as boolean;
      done(judgeInsertInState({ guard: insGuardD6.guarded ? `${insGuardD6.ref} · ${insGuardD6.guard.slice(0, 120)}` : '', state: `${st}(${applied})`, kept, newRow: !!nr, editable }));
    }
    const px = of(/붙여넣기 후보 외 값$/); const bad = 'E2EBADVAL'; const pd = (s0: { b: string; before: string; after: string; pasted: boolean; why?: string }) => { const j = judgePasteBad({ bad, ...s0 }); put(px.row_id, j.result, j.why, TAG); };
    if (!(await fresh())) { pd({ b: '', before: '', after: '', pasted: false, why: '화면 권한 없음' }); return; }
    if (await nscm.subButtonVisible('Insert')) { await nscm.clickInsert({ timeout: 10_000 }).catch(() => undefined); await p.waitForTimeout(1_000); await nscm.clearDialogs(); }
    { const nq = await probe.findRow(p, 'new'); if (nq) await fillPrereq(p, ID, nq.row, { isNew: true }); }  // T176
    const row = (await probe.findRow(p, 'new') || await probe.findRow(p, 'existing'))?.row ?? -1; const cols = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible !== false && x.binding && x.dataMap && !x.isReadOnly) o.push(String(x.binding)); } return o; })()`) as string[];
    let col = ''; for (const b of cols) { if (row >= 0 && await probe.editable(p, row, b)) { col = b; break; } }
    if (!col) { pd({ b: '', before: '', after: '', pasted: false, why: '편집 가능한 콤보 칸 없음' }); const pcn = rs.find(y => / 붙여넣기 코드 동반$/.test(y.target)); if (pcn) put(pcn.row_id, 'NA', '편집 가능한 콤보 칸 없음', TAG); return; }
    await probe.unfreezeIfNeeded(p, col).catch(() => null); const before = String((await probe.value(p, row, col)) ?? ''); const ok = await p.evaluate(v => navigator.clipboard.writeText(v).then(() => navigator.clipboard.readText()).then(t => t === v).catch(() => false), bad).catch(() => false); const pt = await probe.cellCenter(p, row, col);
    if (!ok || !pt) { pd({ b: col, before, after: '', pasted: false }); return; }
    // 대조군 — 유효한 후보를 먼저 붙여넣어 붙여넣기 자체가 동작하는지 확인. 안 되면 '거부' 를 판정할 수 없다(2026-11-02 '' → '' 허위 PASS)
    const cur0 = String((await probe.displayText(p, row, col).catch(() => '')) || '').trim(); const cs = ((await probe.candidates(p, row, col)) || []).filter(t => (t || '').trim() && t.trim() !== cur0); const good = cs[cs.length - 1] || ''; const pasteVal = async (v: string) => { await p.mouse.click(pt.x, pt.y); await p.evaluate(`(() => { const c = ${CTL}; const col = c.columns.getColumn(${JSON.stringify(col)}); c.finishEditing(true); c.select(${row}, col.index); c.setClipString(${JSON.stringify(v)}); })()`).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs(); }; // 그리드 붙여넣기 API — pastingCell 이벤트까지 같은 경로(헤드리스 Ctrl+V 는 반영 안 됨 · 2026-11-02 실측)
    if (!good) { pd({ b: col, before, after: '', pasted: false, why: '대조군으로 쓸 후보 없음' }); return; }
    await pasteVal(good); const afterGood = String((await probe.value(p, row, col)) ?? ''); const disp = String((await probe.displayText(p, row, col).catch(() => '')) || '');
    const pcx = rs.find(y => / 붙여넣기 코드 동반$/.test(y.target)); if (pcx) { const j = judgePasteCode({ b: col, good, raw: afterGood, disp, keyEqName: await p.evaluate(`(() => { const c = ${CTL}; const dm = c.columns.getColumn(${JSON.stringify(col)}).dataMap; return !!dm && String(dm.getKeyValue(${JSON.stringify(good)}) ?? '').trim() === ${JSON.stringify(good.trim())}; })()`).catch(() => false) as boolean }); put(pcx.row_id, j.result, j.why, TAG); } if (disp.trim() !== good.trim()) { const dbg = await probe.pasteDebug(p, row, col, good).catch(e => String(e).slice(0, 120)); pd({ b: col, before, after: afterGood, pasted: false, why: `유효 후보 '${good}' 붙여넣기도 반영 안 됨 — 진단 ${dbg}` }); return; }
    await pasteVal(bad); pd({ b: col, before: afterGood, after: String((await probe.value(p, row, col)) ?? ''), pasted: true });
  });

  test('그리드 표시 묶음(N1·H8·A5)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (센티널 표시|총 건수 천단위|컬럼 순서)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(240_000); const TAG = 'E2E @verify 표시'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target));
    const a = of(/센티널 표시$/); const b = of(/총 건수 천단위$/); const c0 = of(/컬럼 순서$/);
    const colOrder = (vis: string[]) => { const fp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv'); const rows0 = fs.existsSync(fp) ? parseCsv(fs.readFileSync(fp, 'utf8')) : []; const by = new Map<string, string[]>(); for (const z of [...rows0].sort((u, w) => Number(u.SORT_ORDER_NO) - Number(w.SORT_ORDER_NO))) by.set(z.SHEET_NAME, [...(by.get(z.SHEET_NAME) || []), z.COLUMN_NAME]); let best = ''; let ov = 0; for (const [k, v] of by) { const m = v.filter(q => vis.includes(q)).length; if (m > ov) { ov = m; best = k; } } return judgeColOrder({ asis: [...new Set(by.get(best) || [])], tobe: vis, sheet: best || '(대응 시트 없음)' }); };
    const g = gridMain(nscm); if (g && g.read.sentinel && g.read.label != null && g.read.visible) {
      const js = [a && { x: a, j: judgeSentinel(g.read.sentinel) }, b && { x: b, j: judgeCountLabel({ label: g.read.label, n: g.read.sentinel.n }) }, c0 && { x: c0, j: colOrder(g.read.visible) }].filter(z => !!z) as { x: Record<string, string>; j: { result: Res['result']; why: string } }[];
      if (reusable(js.map(z => z.j))) { for (const z of js) putRead(g, z.x.row_id, z.j.result, z.j.why, TAG); return; } }
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 1, ID).catch(() => undefined);
    const sc = await p.evaluate(SENTINEL_SRC) as SentinelRead;
    if (a) { const j = judgeSentinel(sc); put(a.row_id, j.result, j.why, TAG); }
    if (b) { const label = await p.evaluate(COUNT_LABEL_SRC).catch(() => '') as string; const j = judgeCountLabel({ label, n: sc.n }); put(b.row_id, j.result, j.why, TAG); }
    if (c0) { const j = colOrder((await probe.visibleBindings(p)) || []); put(c0.row_id, j.result, j.why, TAG); }
  });

  test('화면 틀(J4 메뉴 오픈·탭 이름 · G4 돋보기)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (메뉴 오픈|탭 이름|돋보기 위치)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(180_000); const TAG = 'E2E @verify 화면 틀'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target)); const failed: string[] = [];
    p.on('response', q => { if (q.status() >= 400 && /\.(js|css|tsx?)(\?|$)/.test(q.url())) failed.push(`${q.url().split('/').pop()} ${q.status()}`); });
    const r = await nscm.openScreen(ID) as { authorized: boolean; notFound?: boolean }; await p.waitForTimeout(800);
    const a = of(/메뉴 오픈$/); if (a) { const j = judgeOpen({ notFound: !!r.notFound, authorized: r.authorized, failed }); put(a.row_id, j.result, j.why, TAG); }
    if (!r.authorized) { for (const x of rs.filter(y => y !== a)) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    const b = of(/탭 이름$/); if (b) { const vis = await nscm.visibleButtons(); const mp = path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv'); const mr = (fs.existsSync(mp) ? parseCsv(fs.readFileSync(mp, 'utf8')) : []).filter(z => Object.values(z).some(v => String(v).toUpperCase() === ID)); const names = [...new Set(mr.flatMap(z => [z.mnu_desc, ...msgTexts(z.mnu_msg_id || '')].filter(Boolean)))];  /* T435 메뉴 메시지 코드 번역 글자 */ const nm = (v: string) => v.replace(/\s+/g, ' ').trim().toLowerCase(); const tab = vis.find(v => names.some(x => nm(x) === nm(v))) || vis.filter(v => !/^(KOR|ENG|CHN|Home|Scroll tabs|Close|Open|Search|Insert|Delete|Save|Sort|Filter|Condition|Reset|Excel|Toggle)/i.test(v)).slice(1, 2)[0] || ''; const j = judgeTabName({ tab, names }); put(b.row_id, j.result, j.why, TAG); }
    const c0 = of(/돋보기 위치$/); if (c0) { const pairs = await p.evaluate(() => [...document.querySelectorAll('[class*="_formItem_"]')].filter(e => (e as HTMLElement).offsetParent !== null).flatMap(e => { const inp = e.querySelector('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])') as HTMLElement | null; const btn = e.querySelector('button svg, button img')?.closest('button') as HTMLElement | null; if (!inp || !btn || e.querySelector('[role="combobox"]')) return [];
      // 2026-11-06(SCP0084 조치 필요 6번 허위 FAIL): 달력(DatePicker) 아이콘은 돋보기(검색 팝업 단추)가 아니다 — 조회조건 기준표 SCP0084 Month = '텍스트·단일·달력'.
      //   단추 이름·아이콘에 달력/날짜 표식이 있거나 입력값이 날짜·월 형식(2026.09 · 20260901 · 2026-09)이면 대상에서 뺀다
      if (/calendar|date|달력|날짜|month/i.test(`${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''} ${btn.innerHTML.slice(0, 400)}`) || /^\d{4}[.\-/]?\d{2}([.\-/]?\d{2})?$/.test(((inp as HTMLInputElement).value || '').trim())) return []; const box = (inp.closest('.MuiInputBase-root, .MuiOutlinedInput-root') as HTMLElement | null) || inp; const q = (x: HTMLElement) => { const k = x.getBoundingClientRect(); return { x: k.x, y: k.y, w: k.width, h: k.height }; }; const slotEl = (btn.closest('[class*="_formItem_"] > *:last-child') as HTMLElement | null) || (e.lastElementChild as HTMLElement | null) || (e as HTMLElement); return [{ label: ((e as HTMLElement).innerText || '').trim().split('\n')[0], input: q(box), btn: q(btn), slot: q(slotEl) }]; })).catch(() => [] as { label: string; input: { x: number; y: number; w: number; h: number }; btn: { x: number; y: number; w: number; h: number } }[]); const j = judgeSearchBtn(pairs); put(c0.row_id, j.result, `${j.why} · 좌표 ${JSON.stringify(pairs.slice(0, 2)).slice(0, 300)}`, TAG); }
  });

  test('선택 조회 복수·단일·전체 왕복(G2·B6)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / (복수 선택 조회|단일 선택 조회|전체 재선택 왕복)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(900_000); const t0 = Date.now(); const TAG = 'E2E @verify 선택 조회'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target))!; const done = new Set<string>();
    const conds = pick(y => y.source === 'SEARCH' && y.rule_id === 'G1').map(x => x.target.replace(/^조회조건\s*/, '')); const popper = p.locator('.MuiAutocomplete-popper'); const lis = p.locator('.MuiAutocomplete-popper li[role="option"]');
    for (const name of conds) {
      if (done.size === 3 || Date.now() - t0 > 780_000) break;
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const r = await nscm.openScreen(ID); if (!r.authorized) break; await nscm.expandSearchArea(); await nscm.search(); const n0 = await probe.waitRows(p, 60_000); await nscm.clearDialogs(); if (n0 <= 0) continue; await p.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined);
      const b = await probe.bindingByHeader(p, name); if (!b) continue; const base = ((await probe.columnValues(p, b)) || []).map(v => String(v).trim()).filter(Boolean); const freq = new Map<string, number>(); for (const v of base) freq.set(v, (freq.get(v) || 0) + 1); const sorted = [...freq.entries()].sort((u, w) => u[1] - w[1]).map(e => e[0]); if (sorted.length < 2) continue;
      const area = (await nscm.visibleFirst(p.locator('[class*="searchArea"], [class*="SearchArea"]'))) || p.locator('body'); const lab = await nscm.visibleFirst(area.getByText(new RegExp(`^\\s*\\*?\\s*${esc}\\s*\\.?\\s*\\*?\\s*$`, 'i'))); const box = lab ? lab.locator('xpath=ancestor::*[.//*[@role="combobox"]][1]').locator('[role="combobox"]').first() : null; if (!box || !(await box.isVisible().catch(() => false))) continue;
      const openList = async () => { await p.keyboard.press('Escape').catch(() => undefined); await popper.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined); await box.click({ timeout: 5_000 }).catch(() => undefined); return popper.first().waitFor({ state: 'visible', timeout: 5_000 }).then(() => true).catch(() => false); };
      if (!(await openList())) continue; await p.waitForTimeout(300); const isMulti = await p.evaluate(() => document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]').length > 0);
      // 2026-11-09 T176(SSP0025 G2 허위 FAIL): 같은 표시명이 후보에 2개 이상이면(LGESOC Cell HQ07 = HQ07-A·AC00-A·MT00-A) 이름으로 고를 때 어느 코드인지 정해지지 않는다 → 그런 값은 고르지 않고 증거에 남긴다
      const optTs = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); const hits = (v: string) => optTs.filter(t => t === v || t.split(/\s+/)[0] === v || t.startsWith(v + ' ')).length; const ambig = sorted.filter(v => hits(v) > 1); const sortedU = sorted.filter(v => hits(v) <= 1); const ambNote = ambig.length ? ` · 표시명 중복 후보 제외 ${ambig.slice(0, 3).map(v => `'${v}'×${hits(v)}`).join(', ')}(이름으로 코드 특정 불가 · T176)` : '';
      // 본 조회 응답을 받은 뒤 읽는다 — 15,674행 조회는 networkidle 뒤에도 그리드가 비어 있었다(2026-11-02 DMF0005·SCP0007 허위 0행). 본 조회 = 기본 조회에서 행이 가장 많던 시트
      const mainSheet = [...nscm.calls].filter(c => /SEARCH/i.test(c.btn) && String(c.menu || '').toUpperCase() === ID.toUpperCase()).sort((u, w) => (w.rows || 0) - (u.rows || 0))[0]?.sheet || ''; /* 2026-11-10 T221: 화면 자기 메뉴 호출만 — 머리의 공통 사용자 조회 COM0010/ssoUser/SEARCH(8,613행)가 본 조회로 잡혀 G2 AS-IS 대조·조회 대기가 빗나감 */
      const searchSettled = async () => { const from = nscm.calls.length; await nscm.search(); const t1 = Date.now(); let ok = false; while (Date.now() - t1 < 120_000) { const after = nscm.calls.slice(from).filter(c => /SEARCH/i.test(c.btn)); const hit = after.find(c => (!mainSheet || c.sheet === mainSheet) && c.rows != null) || (Date.now() - t1 > 30_000 ? after.find(c => c.rows != null) : undefined); if (hit) { ok = true; const want = hit.rows || 0; for (let k = 0; k < 40 && (await probe.rowCount(p)) !== want; k++) await p.waitForTimeout(300); break; } if (after.length) ok = true; await p.waitForTimeout(500); } await p.waitForTimeout(500); await nscm.clearDialogs(); return ok; };
      const pickText = async (v: string) => { const sb = p.locator('.MuiAutocomplete-popper [data-dropdown-search]'); if (await sb.isVisible().catch(() => false)) { await sb.fill(v); await p.waitForTimeout(400); } const ts0 = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); const i = ts0.findIndex(t => t === v || t.split(/\s+/)[0] === v || t.startsWith(v + ' ')); if (i < 0) return false; await lis.nth(i).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); if (await sb.isVisible().catch(() => false)) { await sb.fill(''); await p.waitForTimeout(200); } return true; };
      // 2026-11-10 T217(SSP0015 v3 G2 허위 FAIL): '조건 밖 값' 이 나오면 화면이 보낸 같은 인자로 AS-IS 조회 SP 를 실행해 대조(g2_asis.py) —
      //   AS-IS 결과에도 같은 값 = AS-IS 동일(PASS) · AS-IS 결과에 없음 = FAIL 유지(근거 보강) · AS-IS 0행이면 원문 '복수 값이면 필터 해제' 문장(SSP0015_GET_SHIPMENT_PSI:161 IF LEN(@p_from_site) > 6 SET @p_from_site = '')
      //   + TO-BE 행 수 = 기본(전체) 조회 행 수일 때만 PASS · 그 밖은 판정필요
      const run = async (want: string[]) => { await p.keyboard.press('Escape').catch(() => undefined); const from = nscm.calls.length; const sent = await searchSettled(); const vals = ((await probe.columnValues(p, b)) || []).map(v => String(v).trim()).filter(Boolean); const j = judgeSelected({ name, want, vals, sent });
        if (j.result !== 'FAIL' || !/조건 밖 값/.test(j.why)) return j;
        const set = new Set(want); const out = [...new Set(vals.filter(v => !set.has(v)))].slice(0, 6); const sc = nscm.calls.slice(from).filter(c => /SEARCH/i.test(c.btn) && (!mainSheet || c.sheet === mainSheet) && c.body).pop(); if (!sc) return j;
        let g: { ok?: boolean; asis_sp?: string; asis_rows?: number; asis_has?: string[]; asis_lacks?: string[]; clears?: string[]; note?: string } = {};
        try { const bf = path.join(process.env.E2E_RESULTS || DIR, `g2_body_${ID}.json`); fs.mkdirSync(path.dirname(bf), { recursive: true }); fs.writeFileSync(bf, sc.body || ''); g = JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'g2_asis.py'), ID, sc.sheet || '', sc.btn || '', bf, b, ...out], { encoding: 'utf8', timeout: 180_000 }).trim().split(String.fromCharCode(10)).pop() || '{}'); } catch (e) { g = { ok: false, note: String(e).slice(0, 120) }; }
        const nNow = vals.length;
        if (g.ok && (g.asis_rows || 0) > 0 && (g.asis_has || []).length === out.length) return { result: 'PASS' as const, why: `${j.why} — 같은 인자 AS-IS ${g.asis_sp} 결과(${g.asis_rows}행)에도 같은 값 ${out.length}종 = AS-IS 동일(T217)` };
        if (g.ok && (g.asis_rows || 0) > 0) return { result: 'FAIL' as const, why: `${j.why} — 같은 인자 AS-IS ${g.asis_sp} 결과(${g.asis_rows}행)에는 없음: ${(g.asis_lacks || []).join(', ')}(T217 실결함 근거)` };
        if ((g.clears || []).length && want.length > 1 && n0 > 0 && nNow === n0) return { result: 'PASS' as const, why: `${j.why} — AS-IS 원문이 복수 값이면 필터 해제(${(g.clears || [])[0]}) · TO-BE ${nNow}행 = 기본 조회 ${n0}행(전체) = AS-IS 동작 동일 · 같은 인자 AS-IS 실행 ${g.asis_rows ?? '-'}행(데이터 시점 차이로 대조 불가)(T217)` };
        return { result: '판정필요' as const, why: `${j.why} — AS-IS 같은 인자 대조 불가(${g.ok ? `AS-IS ${g.asis_rows}행` : g.note || '실행 실패'}${(g.clears || []).length ? ` · 원문 필터 해제 ${(g.clears || [])[0]} 이나 TO-BE ${nNow}행 ≠ 기본 ${n0}행` : ''})(T217)` }; };
      if (isMulti && !done.has('m')) {
        const first = (await lis.first().innerText().catch(() => '')).trim(); const allOn = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); }); if (allOn && /^SELECT ALL$/i.test(first)) { await lis.first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
        if (sortedU.length < 2) continue; const want = sortedU.slice(0, 2); const okA = await pickText(want[0]); const okB = okA && await pickText(want[1]); if (!okB) continue; const j = await run(want); put(of(/복수 선택 조회$/).row_id, j.result, j.why + ambNote, TAG); done.add('m');
      } else if (!isMulti && !done.has('s')) {
        if (!sortedU.length) continue; const want = sortedU.slice(0, 1); if (!(await pickText(want[0]))) continue; const j = await run(want); put(of(/단일 선택 조회$/).row_id, j.result, j.why + ambNote, TAG); done.add('s');
        if (!done.has('a')) { const n1 = await probe.rowCount(p); if (await openList()) { const ts1 = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim()); const i = ts1.findIndex(t => /^(all|select all|전체)$/i.test(t)); if (i >= 0) { await lis.nth(i).click({ timeout: 3_000 }).catch(() => undefined); await p.keyboard.press('Escape').catch(() => undefined); await searchSettled(); const ja = judgeAllRound({ name, n0, n1, n2: await probe.rowCount(p) }); put(of(/전체 재선택 왕복$/).row_id, ja.result, ja.why, TAG); done.add('a'); } } }
      }
    }
    for (const [k, re] of [['m', /복수 선택 조회$/], ['s', /단일 선택 조회$/], ['a', /전체 재선택 왕복$/]] as [string, RegExp][]) if (!done.has(k)) put(of(re).row_id, 'NA', '같은 이름의 결과 컬럼·값 2종 이상을 가진 해당 유형 콤보 조건 없음', TAG);
  });

  test('Excel 다운로드 내용(H7)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && / Excel (컬럼 구성|코드 표시|틀 고정|숫자 서식)$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(420_000); const TAG = 'E2E @verify Excel 내용'; const p = nscm.page; const of = (re: RegExp) => rs.find(y => re.test(y.target))!; const errAll = (why: string) => { for (const x of rs) put(x.row_id, 'ERROR', `[측정 경로 없음] ${why}`, TAG); };
    const r = await nscm.openScreen(ID); if (!r.authorized) { errAll('화면 권한 없음'); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined);
    const btn = (await nscm.visibleFirst(p.getByRole('button', { name: /^Excel$/i }))) || (await nscm.visibleFirst(p.locator('[aria-label="Excel"] button, button[aria-label="Excel"], button[title="Excel"]'))); if (!btn) { for (const x of rs) put(x.row_id, 'NA', 'Excel 버튼 비노출', TAG); return; }
    const dlw = p.waitForEvent('download', { timeout: 180_000 }).catch(() => null); await btn.click({ timeout: 8_000 }).catch(() => undefined); const d = await dlw; if (!d) { errAll(`180초 안에 파일 없음 · 알림 '${(await nscm.alertText().catch(() => '')).slice(0, 60)}'`); return; }
    const f = path.join(test.info().outputDir, `dl_${Date.now()}.xlsx`); const saved = await d.saveAs(f).then(() => true).catch(() => false); if (!saved) { errAll('다운로드 저장 실패'); return; } // Playwright 임시 파일은 확장자가 없어 openpyxl 이 거부한다
    let c: { header: string[]; rows: string[][]; freeze: string | null; numCells: number; general: number; samples: string[] }; try { c = JSON.parse(execFileSync('python', ['-I', path.join(ROOT, 'tools', 'Harness', 'verify', 'xlsx_probe.py'), 'content', f], { encoding: 'utf8', timeout: 180_000, maxBuffer: 64 * 1024 * 1024 })); } catch (e) { errAll(`파일 읽기 실패 ${String((e as { stderr?: string }).stderr || e).slice(-300)}`); return; } finally { await d.delete().catch(() => undefined); fs.rmSync(f, { force: true }); }
    const CTL = probe.CTL_SRC; const info = await p.evaluate(`(() => { const c = ${CTL}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (x.visible === false || !x.binding) continue; o.push({ b: String(x.binding), h: String(x.header || ''), map: !!x.dataMap, raw: String(c.getCellData(0, i, false) ?? ''), disp: String(c.getCellData(0, i, true) ?? '') }); } return o; })()`) as { b: string; h: string; map: boolean; raw: string; disp: string }[];
    let j = judgeHeaders({ file: c.header.filter(Boolean), screen: info.map(z => z.h).filter(Boolean) }); put(of(/컬럼 구성$/).row_id, j.result, j.why, TAG);
    const pairs = info.filter(z => z.map).map(z => { const k = c.header.findIndex(h => h.replace(/[*\s]/g, '').toLowerCase() === z.h.replace(/[*\s]/g, '').toLowerCase()); return { col: z.b, file: k >= 0 ? String(c.rows[0]?.[k] ?? '') : '', disp: z.disp, raw: z.raw }; }).filter(z => z.file);
    j = judgeCodeName(pairs); put(of(/코드 표시$/).row_id, j.result, `${j.why} · 첫 데이터 행 기준(정렬이 같다는 전제)`, TAG);
    j = judgeFreeze({ freeze: c.freeze }); put(of(/틀 고정$/).row_id, j.result, j.why, TAG);
    j = judgeNumFmt(c); put(of(/숫자 서식$/).row_id, j.result, j.why, TAG);
  });

  test('필터 유지 재조회(K1)', async ({ nscm }) => {
    const rs = pick(y => y.source === 'RULE_SCREEN' && /필터 유지 재조회$/.test(y.target)); if (!rs.length) return;
    test.setTimeout(300_000); const TAG = 'E2E @verify 필터 유지'; const p = nscm.page; const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of rs) put(x.row_id, 'ERROR', '화면 권한 없음', TAG); return; }
    await nscm.search(); await probe.waitRows(p).catch(() => undefined); await nscm.clearDialogs(); await ensureRows(nscm, 2, ID).catch(() => undefined);
    const editorBtn = (re: string) => editor.evaluate((el, src) => { const rx = new RegExp(src, 'i'); const all = Array.from(el.querySelectorAll('a, button, [wj-part], [class*="wj-btn"]')) as HTMLElement[]; const hit = all.find(b => rx.test((b.innerText || b.textContent || '').trim()) || rx.test(b.getAttribute('wj-part') || '')); if (hit) { hit.click(); return (hit.innerText || hit.getAttribute('wj-part') || 'ok').trim(); } return `없음: ${all.map(b => (b.innerText || b.getAttribute('wj-part') || '').trim()).filter(Boolean).join('|')}`; }, re);
    let why = ''; let n1 = -1, n2 = -1, n3 = -1, label = ''; const n0 = await probe.rowCount(p); const editor = p.locator('.wj-columnfiltereditor').first();
    // 필터도 선택 컬럼에 켜진다 — 값 2종 이상인 문자 컬럼의 셀을 먼저 선택(공용 그리드 · 2026-11-01 아이콘 0 재현)
    const cands = await p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const k = c.columns[i]; if (!k.binding || k.visible === false || k.renderWidth <= 20 || /^(CRUD_TYPE|CHK|CHECK|SEL)/i.test(k.binding)) continue; const vs = new Set(); for (let r = 0; r < Math.min(c.rows.length, 300); r++) { const d = c.rows[r].dataItem; if (d) vs.add(String(d[k.binding] ?? '')); } if (vs.size >= 2) o.push({ b: k.binding, s: k.dataType === 1 ? 1 : 0, f: i < c.frozenColumns ? 1 : 0 }); } o.sort((u, w) => (u.f - w.f) || (w.s - u.s)); return o.slice(0, 6).map(x => x.b); })()`).catch(() => []) as string[];
    const iconOf = (b: string) => p.evaluate(`(() => { const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el && el['$WJ-CTRL']; const k = c && c.columns.getColumn(${JSON.stringify('§')}.replace('§', ${JSON.stringify(b)})); if (!k) return null; const cell = c.columnHeaders.getCellElement(c.columnHeaders.rows.length - 1, k.index); const ic = cell && cell.querySelector('.wj-elem-filter, .wj-glyph-filter'); if (!ic) return null; const q = ic.getBoundingClientRect(); return q.width ? { x: q.left + q.width / 2, y: q.top + q.height / 2, b: ${JSON.stringify(b)} } : null; })()`).catch(() => null) as Promise<{ x: number; y: number; b: string } | null>;
    const fb = p.getByRole('button', { name: /^Filter(\(F4\))?$/i }).first(); const pts: { x: number; y: number; b: string }[] = [];
    for (const b of cands) {
      const q = await probe.cellCenter(p, 0, b).catch(() => null); if (!q) continue; await p.mouse.click(q.x, q.y); await p.waitForTimeout(200);
      if (await fb.isVisible().catch(() => false)) await fb.click({ timeout: 5_000 }).catch(() => undefined); else await p.keyboard.press('F4').catch(() => undefined); await p.waitForTimeout(800);
      const ic = await iconOf(b); if (ic) { pts.push(ic); break; }
    }
    if (!pts.length) why = `Filter 켠 뒤 필터 아이콘 없음(시도 컬럼 ${cands.join(',')})`;
    else {
      const ip = pts[0];
      try {
        // 편집기에서 실제 필터 객체를 얻어 값 1개만 남긴다 — 값 목록 클릭이 필터에 반영되지 않았다(2026-11-01 SCP0028 1940→1940). 재조회 유지는 같은 공용 필터 동작을 잰다
        await p.mouse.click(ip.x, ip.y); await editor.waitFor({ state: 'visible', timeout: 8_000 });
        const setF = await p.evaluate(`(() => { const ed = document.querySelector('.wj-columnfiltereditor'); const ctl = ed && ed['$WJ-CTRL']; const cf = ctl && ctl.filter; const f = cf && (cf._owner || cf.owner); if (!f) return '편집기에서 필터 객체를 못 얻음'; window.__e2eF = f; const el = [...document.querySelectorAll('.wj-flexgrid')].find(e => e.offsetParent !== null); const c = el['$WJ-CTRL']; const k = c.columns.getColumn(${JSON.stringify(ip.b)}); const vals = new Map(); for (let r = 0; r < c.rows.length; r++) { const t = c.getCellData(r, k.index, true); vals.set(t, (vals.get(t) || 0) + 1); } const pick = [...vals.entries()].filter(x => x[0] !== '' && x[0] != null).sort((u, w) => u[1] - w[1])[0]; if (!pick) return '고를 값 없음'; cf.filterType = 2; cf.valueFilter.showValues = { [pick[0]]: true }; f.apply(); return ''; })()`).catch(e => String(e).slice(0, 120)) as string;
        if (setF) throw new Error(setF);
        await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(800); n1 = await probe.rowCount(p);
        await nscm.search({ timeout: 30_000 }); await p.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined); for (let k = 0; k < 40 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500); await p.waitForTimeout(800); await nscm.clearDialogs(); n2 = await probe.rowCount(p);
        label = await p.evaluate(() => { const m = /(Total|총)\s*[:：]?\s*[\d,]+(\s*\/\s*[\d,]+)?/i.exec(document.body.innerText || ''); return m ? m[0] : ''; }).catch(() => '');
        await p.evaluate(`(() => { const f = window.__e2eF; if (f) f.clear(); })()`).catch(() => undefined); await p.waitForTimeout(800); n3 = await probe.rowCount(p);
      } catch (e) { const ed = await editor.innerText({ timeout: 1_000 }).catch(() => ''); const hh = await editor.evaluate(el => el.outerHTML.slice(0, 500)).catch(() => ''); console.log(`[필터] ${hh}`); why = `${String(e).replace(/\s+/g, ' ').slice(0, 90)} · 편집기 글자 '${ed.replace(/\s+/g, ' ').slice(0, 80)}'`; await p.keyboard.press('Escape').catch(() => undefined); }
    }
    const j = judgeFilterKeep({ n0, n1, n2, n3, label, why }); for (const x of rs) put(x.row_id, j.result, `${pts[0] ? `${pts[0].b} · ` : ''}${j.why}`, TAG);
  });

  test('고정 컬럼(H12)·동적 헤더(A9)·로딩 표시(H11)·팝업 Enter(G10)·특수 버튼(M2)', async ({ nscm }) => {
    const h12 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'H12'); const h11 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'H11');
    const g10 = pick(x => x.source === 'SEARCH' && x.rule_id === 'G10'); const m2 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'M2');
    const a9 = pick(x => x.source === 'COLUMN' && x.rule_id === 'A9' && /<DYNAMIC:/.test(x.target));  // A9 는 동적 패밀리 행이 있는 화면만(H8 동적 행을 자리로 씀 → 별도 A9 행 없이 note 로 기록)
    // 2026-11-20 T498(SCP0028 V-99331be4 G5 '조회조건 Model' 측정 경로 없음): 조회조건 팝업 인자(SEARCH G5)는 같은 조건의 G10 행이 있을 때만 G10 경로에서 쟀다 → G10 행 없는 조건은 아래 별도 측정
    const g10Nm = new Set(g10.map(x => x.target.replace(/^조회조건\s*/, '').trim()));
    const g5c = pick(y => y.source === 'SEARCH' && y.rule_id === 'G5' && !g10Nm.has(y.target.replace(/^조회조건\s*/, '').trim()));
    if (!h12.length && !h11.length && !g10.length && !m2.length && !g5c.length) return;
    test.setTimeout(420_000);
    const p = nscm.page;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of [...h12, ...h11, ...g10, ...m2, ...g5c]) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    // H11 — 조회 클릭 직후 응답 전까지 로딩 표시가 한 번이라도 보였는가 · 응답 후 사라졌는가(100ms 폴링)
    {
      const SP = '[role="progressbar"], .MuiCircularProgress-root, .MuiLinearProgress-root, [class*="spinner" i], [class*="loading" i]:not([class*="loaded"])';
      let seen = 0; let stillAfter = false; let afterCls = '';
      const before = nscm.calls.length;
      const base = await p.locator(SP).count().catch(() => 0);  // 조회 전부터 있는 요소(상시 progressbar 류)는 로딩 표시가 아니다 — 2026-10-30 SCP0100 '응답 후 표시 남음' 허위 FAIL(T22)
      const watch = (async () => { for (let i = 0; i < 150; i++) { await p.waitForTimeout(100); const n = await p.locator(SP).count().catch(() => 0); if (n > base) seen++; if (nscm.calls.length > before && i > 5) { /* 2026-11-06(SCP0016 12번 허위 FAIL): 조회 1회에 call-proc 여러 개(spreadTitle+main) — 첫 응답이 아니라 요청이 모두 끝난 뒤 기준 */ await p.waitForLoadState('networkidle', { timeout: 60_000 }).catch(() => undefined); await p.waitForTimeout(1_500); const nn = await p.locator(SP).count().catch(() => 0); stillAfter = nn > base; if (stillAfter) afterCls = await p.locator(SP).evaluateAll(els => els.slice(0, 3).map(e => (e as HTMLElement).className || e.tagName).join(' | ')).catch(() => ''); break; } } })();
      await nscm.search().catch(() => undefined); await watch; await probe.waitRows(p, 60_000); await nscm.clearDialogs();
      const ms = nscm.calls.slice(before)[0]?.ms ?? 0;
      for (const x of h11) put(x.row_id, seen > 0 && !stillAfter ? 'PASS' : (!seen && ms < 400 ? 'NA' : 'FAIL'), `조회 클릭 → 로딩 표시 관측 ${seen}회(100ms 폴링) · 응답 ${ms}ms · 응답 1.5초 뒤 표시 ${stillAfter ? `남음(${afterCls.slice(0, 120)})` : '없음'}${base ? ` · 조회 전 상시 요소 ${base}개 제외` : ''}${seen > 0 && !stillAfter ? '' : !seen && ms < 400 ? ' — 응답이 400ms 미만이라 표시 관측 불가(데이터 조건)' : !seen ? ' — 서버 호출 중 로딩 표시 없음(공통 UI 규칙 · GAP 자체결함 3·7·16)' : ' — 응답 후에도 로딩 표시가 남음'}`);
    }
    // H12 — 좌측 고정 컬럼 ↔ SHEET_COLUMNS FIXED_FLAG=Y
    for (const x of h12) {
      const want: string[] = (() => { try { return JSON.parse(x.note || '{}').fixed || []; } catch { return []; } })();
      const fz = await probe.frozenColumns(p);
      if (!fz) { put(x.row_id, 'ERROR', '그리드 없음 — 고정 컬럼 측정 불가'); continue; }
      const vis = (await probe.visibleBindings(p)) || [];
      const wantVis = want.filter(w => vis.includes(w));
      const got = fz.bindings.filter(b => b && !/^__|^\$|^No\.?$/i.test(b));
      // 공용 DataGrid: frozenColumns = findLastIndex(_fixed)+1(packages/shared data-grid/DataGrid.tsx:1082) → 메타 FIXED_FLAG=Y 는 '여기까지 고정' 표식. 기대 고정 집합 = 보이는 컬럼 중 마지막 FIXED 컬럼까지 전부(2026-10-30 SCP0100 H12 허위 FAIL · T21)
      // 2026-11-10 T213(SSP0060 v4 H12 허위 FAIL): FIXED_FLAG=Y 컬럼이 숨김(VISIBLE=N · 'Shipment Plan' MEASURE)이면 wantVis 가 비어 기대 [] 가 됐다 —
      //   DataGrid 는 숨김 포함 전체 컬럼 순서에서 마지막 FIXED 까지 고정한다 → 마지막 FIXED 위치는 전체 바인딩(allBindings · 숨김 포함 순서)에서 찾고, 기대 = 그 위치까지의 보이는 컬럼
      const allB = ((await probe.allBindings(p)) || []); const lastAll = Math.max(-1, ...want.map(w => allB.indexOf(w)));
      const lastIdx = Math.max(-1, ...wantVis.map(w => vis.indexOf(w)));
      const expect = lastAll >= 0 ? vis.filter(b => allB.indexOf(b) >= 0 && allB.indexOf(b) <= lastAll && !/^__|^\$|^No\.?$/i.test(b)) : lastIdx >= 0 ? vis.slice(0, lastIdx + 1).filter(b => !/^__|^\$|^No\.?$/i.test(b)) : [];
      const missing = expect.filter(w => !got.includes(w)); const extra = got.filter(g => !expect.includes(g) && vis.includes(g));
      const ok = !missing.length && !extra.length;
      // 고정 영역 폭이 FHD(1920) 기준 가시 폭의 80% 를 넘으면 스크롤 컬럼이 보이지 않을 수 있다 — 메타(FIXED_FLAG) 설계 판단은 사용자 몫 → 판정필요(2026-10-31 SCP0111 21컬럼 1415px)
      const wide = fz.frozenW > 0 && fz.frozenW > 1920 * 0.75;
      const widthNote = ` · 고정 영역 폭 ${Math.round(fz.frozenW)}px / 그리드 가시 폭 ${Math.round(fz.clientW)}px(뷰포트 ${fz.viewportW})${wide ? ' — FHD(1920) 모니터에서 스크롤 컬럼 영역이 ' + Math.max(0, 1920 - 140 - Math.round(fz.frozenW)) + 'px 남음(메타 FIXED_FLAG 범위 재검토 · 사용자 판단)' : ''}`;
      put(x.row_id, want.length === 0 && fz.n === 0 ? 'PASS' : ok ? (wide ? '판정필요' : 'PASS') : 'FAIL', `고정 컬럼 ${fz.n}개 [${got.slice(0, 8).join(', ')}] ↔ META FIXED_FLAG=Y [${want.slice(0, 8).map(w => vis.includes(w) ? w : `${w}(숨김)`).join(', ')}] → 기대 고정(마지막 FIXED 까지) [${expect.slice(0, 8).join(', ')}]${widthNote}${missing.length ? ` — 고정 누락 ${missing.join(', ')}` : ''}${extra.length ? ` — 기대 밖 고정 ${extra.join(', ')}` : ''}${ok ? '' : ' (공용 그리드 frozenColumns = findLastIndex(fixed)+1 ← SHEET_COLUMNS FIXED_FLAG 반영 확인)'}`);
    }
    // A9 — 동적 컬럼 헤더(패밀리별): 바인딩 수 = 보이는 헤더 수 · 빈 헤더 0 · 중복 0 · 원천 형식
    for (const x of a9) {
      const re0 = (() => { try { return JSON.parse((x.note || '').replace(/\s\[잠금 해석 실패\].*$/s, '')).dyn.re as string; } catch { return ''; } })(); if (!re0) continue;
      const bs = await probe.dynColumns(p, re0); const hd = (await probe.headersOf(p)) || {};
      // 2026-11-06(SCP0016 A9 허위 FAIL): 다단 헤더(월→주차→일/SUM)는 맨 아래 칸 문자열이 월마다 반복되는 것이 정상 — 중복 판정 키 = 상위 그룹까지 포함한 헤더 경로
      const hp = (await p.evaluate(`(() => { const c = ${probe.CTL_SRC}; if (!c) return null; const o = {}; const R = c.columnHeaders.rows.length; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (!x.binding || x.visible === false) continue; const path = []; for (let r = 0; r < R; r++) { const v = c.columnHeaders.getCellData(r, i, true); path.push(v == null ? '' : String(v)); } o[String(x.binding)] = path.join(' > '); } return o; })()`).catch(() => null)) as Record<string, string> | null;
      const heads = bs.map(b => hd[b]).filter(h => h !== undefined); const paths = bs.map(b => (hp || {})[b] ?? hd[b]).filter(h => h !== undefined);
      const empty = heads.filter(h => !h.trim()).length; const dup = paths.length - new Set(paths).size;
      const hdr = !bs.length ? 'ERROR' : empty || dup ? 'FAIL' : 'PASS';
      put(x.row_id, hdr, !bs.length ? `[측정 경로 누락] 동적 컬럼 binding 0(/${re0}/)` : `동적 헤더 바인딩 ${bs.length} · 헤더 ${heads.length}(빈 ${empty} · 중복 ${dup}) 예 ${heads.slice(0, 3).join(' | ')}${hdr === 'FAIL' ? ' — 조건값 기반 헤더 생성 확인' : ''}`, 'E2E @verify A9');
    }
    // G10 — 팝업 연결 텍스트 조회조건: 입력칸 포커스 → Enter → dialog 열림
    for (const x of g10) {
      const labels: string[] = (() => { try { return JSON.parse(x.note || '{}').labels || []; } catch { return []; } })();
      const c = await findCondAny(nscm, labels.filter(Boolean), `g10_${x.row_id}`).catch(() => null);
      if (!c) { put(x.row_id, 'ERROR', `조회조건 ${x.target.replace(/^조회조건\s*/, '')} 칸 없음 — 측정 불가`); continue; }
      const inp = c.root.locator('input:not([type="hidden"]), textarea').first();
      if (!(await inp.isVisible().catch(() => false))) { put(x.row_id, 'NA', `${x.target}: 텍스트 입력칸 없음(아이콘 전용)`); continue; }
      const before0 = nscm.calls.length;
      await inp.click({ timeout: 3_000 }).catch(() => undefined); await inp.press('Enter').catch(() => undefined);
      const dlg = p.locator('[role="dialog"]:visible, .MuiDialog-root:visible'); const opened = await dlg.first().isVisible({ timeout: 4_000 }).catch(() => false);
      let openedAny = opened;
      put(x.row_id, opened ? 'PASS' : 'FAIL', `${x.target.replace(/^조회조건\s*/, '')} 입력칸 Enter → 팝업 ${opened ? '열림' : '열리지 않음 — AS-IS 는 Enter 로 팝업(GAP DMF0072 F-09·DMF0074 F-07) · FE onKeyDown Enter → 모달 열기 확인'}`);
      // G5(조회조건 팝업 인자) — 같은 조건의 SEARCH G5 행 + AS-IS 'new …Popup()/ShowDialog()' 행: 팝업이 열려 자동 조회가 나가면 그 요청 본문에 조회 Division 값이 실려야 한다(AS-IS popItem.Form_Load(true, division, …)). 2026-10-30 v13 무판정 20건
      {
        const nm = x.target.replace(/^조회조건\s*/, '').trim();
        const g5Search = pick(y => y.source === 'SEARCH' && y.rule_id === 'G5' && y.target.replace(/^조회조건\s*/, '').trim() === nm);
        // ASIS 팝업 행은 이 조건에 속하는 것만(조건명 토큰 · model/nickname↔item 별칭) — 2026-10-30 SCP0100: Project 조건에 Measure(TitleSetForm) 팝업 행까지 FAIL 귀속(T6 변형)
        const toks = [nm, ...labels].flatMap(s => String(s).toLowerCase().split(/[^a-z0-9가-힣]+/)).filter(t => t.length >= 3);
        const alias: Record<string, string[]> = { model: ['item'], nickname: ['item'], nick: ['item'], item: ['model', 'nickname'] };
        const toks2 = [...new Set(toks.flatMap(t => [t, ...(alias[t] || [])]))];
        const g5Asis = pick(y => y.source === 'ASIS' && y.rule_id === 'G5' && /new \w*Popup\(|ShowDialog\(/.test(y.target) && !/DoubleClick|Cell/i.test(y.asis_ref) && toks2.some(t => (y.target + ' ' + y.asis_ref + ' ' + y.condition).toLowerCase().includes(t)));
        if (g5Search.length || g5Asis.length) {
          const mainBody = nscm.calls.find(k => /SEARCH/i.test(k.btn) && /division/i.test(k.body || ''))?.body || '';
          const divV = searchedDiv(mainBody) || ((/"division[A-Za-z_]*"\s*:\s*"([^"]+)"/i.exec(mainBody) || [])[1] || '');
          if (!openedAny) { const icon = c.root.locator('button, [role="button"], svg').first(); if (await icon.count().catch(() => 0)) { await icon.click({ timeout: 3_000 }).catch(() => undefined); openedAny = await dlg.first().isVisible({ timeout: 3_000 }).catch(() => false); } }
          if (!openedAny) { for (const y of [...g5Search, ...g5Asis]) put(y.row_id, 'ERROR', `[측정 경로 누락] ${nm}: Enter·아이콘 어느 경로로도 팝업이 열리지 않아 인자 전달을 측정하지 못함(Enter 미동작 자체는 G10 FAIL)`); }
          else {
            await p.waitForTimeout(1_500);
            const pop = nscm.calls.slice(before0).filter(k => !/SEARCH/i.test(k.btn) || k.sheet !== (nscm.calls.find(z => /SEARCH/i.test(z.btn))?.sheet));
            const withDiv = pop.filter(k => divV && (k.body || '').includes(divV));
            const ev = `${nm} 팝업 열림 → 팝업 조회 요청 ${pop.length}건${pop.length ? ` (${pop.slice(0, 2).map(k => k.sheet + '/' + k.btn).join(', ')})` : ''} · 조회 Division '${divV}' 포함 ${withDiv.length}건`;
            const res = !pop.length || !divV ? 'ERROR' : withDiv.length ? 'PASS' : 'FAIL';
            for (const y of [...g5Search, ...g5Asis]) put(y.row_id, res, res === 'ERROR' ? `[측정 경로 누락] ${ev} — ${!divV ? '메인 조회 요청에서 Division 값을 읽지 못해 인자 전달 대조 불가(검사기: 조회 본문 키 확인)' : '팝업이 자동 조회를 내지 않아 인자 전달을 요청 본문으로 확인할 수 없음(팝업 내 Search 클릭 경로 미구현)'}` : res === 'PASS' ? `${ev} — 메인 조회 Division 이 팝업 조건으로 전달됨(AS-IS Form_Load(true, division…) 와 같음)` : `${ev} — 팝업 조회 요청에 메인 Division 값이 없음(AS-IS 는 division 을 팝업 인자로 전달 · FE 팝업 props/초기 조회 조건 확인)`);
          }
        }
      }
      if (openedAny) { await p.keyboard.press('Escape').catch(() => undefined); await nscm.clearDialogs(); }
    }
    // G5(T498) · G10 행 없는 조회조건 팝업 인자: 조건 칸에 결과 값을 넣고 아이콘으로 팝업을 연다 → 팝업 조회 요청 본문을 AS-IS 인자 기대(popup_args.csv · E02 facts)와 대조
    if (g5c.length) {
      test.setTimeout(600_000);
      await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined);
      const mainSheet = [...nscm.calls].filter(c => /SEARCH/i.test(c.btn) && String(c.menu || '').toUpperCase() === ID.toUpperCase()).sort((u, w) => (w.rows || 0) - (u.rows || 0))[0]?.sheet || '';
      const mainBody = [...nscm.calls].reverse().find(k => /SEARCH/i.test(k.btn) && String(k.menu || '').toUpperCase() === ID.toUpperCase() && /division/i.test(k.body || ''))?.body || '';
      const divV = searchedDiv(mainBody) || ((/"division[A-Za-z_]*"\s*:\s*"([^"]+)"/i.exec(mainBody) || [])[1] || '');
      for (const nm of [...new Set(g5c.map(y => y.target.replace(/^조회조건\s*/, '').trim()))]) {
        const ys = g5c.filter(y => y.target.replace(/^조회조건\s*/, '').trim() === nm);
        // 넣을 값 = 같은 이름 결과 컬럼의 기본 조회 값(센티널 '-'·'/'·콤마 값 제외) · 없으면 입력 없이 Division 만 대조
        const parts = [nm, ...nm.split(/\s*\/\s*/)].map(s0 => s0.trim()).filter(Boolean);
        let bnd = ''; for (const h of [...new Set(parts)]) { bnd = (await probe.bindingByHeader(p, h)) || ''; if (bnd) break; }
        const typed = bnd ? (((await probe.columnValues(p, bnd)) || []).map(v => String(v).trim()).find(v => v && !v.includes(',') && !/^[-\/]+$/.test(v)) || '') : '';
        const g = await condPopupArgs(nscm, ID, nm, typed, divV, mainSheet).catch(e => ({ result: 'ERROR' as const, ev: `[측정 실패] ${errText(e, 160)}` }));
        for (const y of ys) put(y.row_id, g.result, `${g.ev}${bnd ? '' : ` · 결과 컬럼 '${nm}' 없음(입력값 대조 생략)`}${divV ? '' : ' · 메인 조회 Division 값 못 읽음'}`);
        await nscm.clearDialogs().catch(() => undefined);
      }
    }
    // M2 — 특수 기능 버튼: 클릭 → 5초 안에 요청/팝업/다운로드/알림 중 하나
    for (const x of m2) {
      const meta = (() => { try { return JSON.parse(x.note || '{}'); } catch { return {}; } })();
      const label: string = meta.label || ''; const code: string = meta.tobe || '';
      const btn = await nscm.visibleFirst(p.getByRole('button', { name: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\(F\\d+\\))?$`, 'i') })).catch(() => null);
      if (!btn) { put(x.row_id, 'NA', `버튼 '${label}'(${code}) 비노출 — 권한/화면 기능 없음(노출 규칙은 K4·J2)`); continue; }
      const before = nscm.calls.length; const errFrom = nscm.consoleErrors.length;
      const dl = p.waitForEvent('download', { timeout: 5_000 }).then(() => true).catch(() => false);
      await btn.click({ timeout: 5_000 }).catch(() => undefined);
      let reacted = ''; const t0 = Date.now();
      while (Date.now() - t0 < 5_000 && !reacted) {
        if (nscm.calls.length > before) reacted = `요청 ${nscm.calls.slice(before).map(c => c.sheet + '/' + c.btn).join(',')}`;
        else if (await p.locator('[role="dialog"]:visible, .MuiDialog-root:visible').count().catch(() => 0)) reacted = '팝업 열림';
        else { const a = await nscm.alertText().catch(() => ''); if (a) reacted = `알림 '${a.slice(0, 60)}'`; }
        if (!reacted) await p.waitForTimeout(250);
      }
      if (!reacted && await dl) reacted = '다운로드';
      const fatal = nscm.consoleErrors.slice(errFrom).filter(e => /pageerror|Uncaught|Cannot read|is not a function/i.test(e));
      put(x.row_id, reacted && !fatal.length ? 'PASS' : 'FAIL', `버튼 '${label}'(${code}) 클릭 → ${reacted || '5초간 요청·팝업·알림·다운로드 없음(무반응)'}${fatal.length ? ` · 치명 콘솔 ${fatal[0].slice(0, 80)}` : ''}${reacted ? '' : ' — AS-IS 버튼 로직(M2) 대응 핸들러 배선 확인'}`);
      await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined);
    }
  });

  test('주 Bucket 입력 → 일자 배분(F9) — 사업부 기본 요일 1일 전량 · 주 합계 = 입력값 · 원복', async ({ nscm }) => {
    if (NO_SAVE) { for (const x of pick(z => z.rule_id === 'F9' && !['GENERAL', 'DEFECT', 'CONFIRMED'].includes(z.source))) put(x.row_id, 'ERROR', NO_SAVE_WHY); return; }
    const f9 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'F9'); if (!f9.length) return;
    test.setTimeout(600_000);
    const p = nscm.page;
    const fail = (why: string) => { for (const x of f9) put(x.row_id, 'ERROR', `[측정 경로 누락] ${why}`); };
    const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return {}; } })();
    const bf = ((plan.fields || []) as Array<{ label?: string; labels?: string[]; excluded?: boolean }>).find(f => !f.excluded && /bucket/i.test([f.label, ...(f.labels || [])].join(' ')));
    if (!bf) { fail('plan.json 에 Bucket 조회조건 없음'); return; }
    const r = await nscm.openScreen(ID); if (!r.authorized) { fail('화면 권한 없음'); return; }
    // Bucket 콤보를 지정 옵션으로(텍스트 일치) — MUI Autocomplete/Select 공통
    const setBucket = async (want: RegExp): Promise<string> => {
      const c = await findCondAny(nscm, [bf.label || '', ...(bf.labels || [])].filter(Boolean), 'f9_bucket').catch(() => null); if (!c) return '';
      const combo = c.root.locator('[role="combobox"], input').first(); await combo.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(300);
      const opt = p.locator('.MuiAutocomplete-popper [role="option"], .MuiAutocomplete-popper li, [role="listbox"] [role="option"]').filter({ hasText: want }).first();
      if (!(await opt.isVisible({ timeout: 3_000 }).catch(() => false))) { await p.keyboard.press('Escape').catch(() => undefined); return ''; }
      const t = (await opt.innerText().catch(() => '')).trim(); await opt.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); return t;
    };
    const search = async () => { await nscm.search().catch(() => undefined); await probe.waitRows(p, 90_000); await p.waitForTimeout(800); await nscm.clearDialogs(); };
    if (!(await setBucket(/week/i))) { fail('Bucket 콤보에서 Weekly 옵션을 고르지 못함'); return; }
    await search();
    const div = searchedDiv(nscm.calls.find(c => /SEARCH/i.test(c.btn) && /divisionId/.test(c.body || ''))?.body);
    // 주 컬럼(W_YYYYMMDD · YYYYWW · Wnn) 중 편집 가능한 첫 셀
    const wk = await probe.dynColumns(p, '^W_?\\d{6,8}$|^\\d{4}W?\\d{2}$|^W\\d{2}$');
    if (!wk.length) { fail('주(W) 동적 컬럼 바인딩 0 — Weekly 조회에 주 컬럼 없음'); return; }
    let cell: { row: number; b: string; v0: string; key: string } | null = null;
    const n = Math.min(await probe.rowCount(p), 40);
    for (const b of wk.slice(0, 12)) { for (let row = 0; row < n && !cell; row++) { if (await probe.editable(p, row, b)) cell = { row, b, v0: (await probe.value(p, row, b)) ?? '', key: await nscm.rowKey(row) }; } if (cell) break; }
    if (!cell) { fail('편집 가능한 주 셀 없음(계정 권한·행 조건)'); return; }
    const v0n = Number(String(cell.v0).replace(/,/g, '')) || 0; const v1 = v0n + 7;
    // 주 시작일(월요일) — W_YYYYMMDD 는 그 날짜 · YYYYWW/Wnn 은 ISO 주 월요일
    const wkStart = (() => { const d8 = /(\d{8})/.exec(cell!.b); if (d8) return d8[1]; const m = /^(\d{4})W?(\d{2})$/.exec(cell!.b.replace(/^W_?/, '')); if (!m) return ''; const y = Number(m[1]), w = Number(m[2]); const jan4 = new Date(Date.UTC(y, 0, 4)); const dow = jan4.getUTCDay() || 7; const mon = new Date(jan4.getTime() - (dow - 1) * 86400000 + (w - 1) * 7 * 86400000); return mon.toISOString().slice(0, 10).replace(/-/g, ''); })();
    if (!wkStart) { fail(`주 컬럼 ${cell.b} 에서 주 시작일을 해석하지 못함`); return; }
    const days = [...Array(7)].map((_, i) => { const d = new Date(Date.UTC(Number(wkStart.slice(0, 4)), Number(wkStart.slice(4, 6)) - 1, Number(wkStart.slice(6, 8)) + i)); return d.toISOString().slice(0, 10).replace(/-/g, ''); });
    const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const bucketDay = (() => { try { return JSON.parse(execFileSync('python', [path.join(ROOT, 'tools', 'DbConn', 'bucket_day.py'), div.split(',')[0] || '', 'WEEKLY'], { encoding: 'utf8', timeout: 90_000 })); } catch (e) { return { day: '', error: errText(e, 100) }; } })();
    const wantDow = String(bucketDay.day || '').toUpperCase().slice(0, 3);
    // 입력 → 저장
    if (!(await probe.setByEditor(p, cell.row, cell.b, String(v1)))) { fail(`주 셀 ${cell.b} r${cell.row} 입력 실패`); return; }
    await p.waitForTimeout(300); const s1 = await nscm.save(); const saved1 = s1.calls.length > 0 && s1.calls.every(c => c.status < 400) && !/ORA-|실패|error|오류/i.test(s1.message || '');
    if (!saved1) { for (const x of f9) put(x.row_id, 'FAIL', `주 셀 ${cell.b} r${cell.row} '${cell.v0}'→'${v1}' 저장 실패 — ${s1.message || (s1.calls.length ? s1.calls.map(c => c.btn + ':' + c.status).join(',') : '저장 호출 없음')} (저장 자체는 F1/F2/F4 판정)`); return; }
    // Daily 재조회 → 같은 행의 그 주 일자 컬럼
    let verdict: Res['result'] = 'ERROR'; let ev = '';
    if (!(await setBucket(/dai|day/i))) { ev = 'Bucket 콤보에서 Daily 옵션을 고르지 못함'; }
    else {
      await search();
      const r2 = await nscm.findRowByKey(cell.key);
      const dy = await probe.dynColumns(p, '^D_?\\d{8}$|^\\d{8}$');
      const inWeek = dy.filter(b => days.includes((/(\d{8})/.exec(b) || [])[1] || ''));
      if (r2 < 0) ev = `Daily 재조회에서 행 [${cell.key}] 을 찾지 못함`;
      else if (!inWeek.length) ev = `Daily 조회에 ${wkStart} 주의 일자 컬럼 없음(일 컬럼 ${dy.length}개: ${dy.slice(0, 3).join(',')})`;
      else {
        const vals = await Promise.all(inWeek.map(async b => ({ b, d: (/(\d{8})/.exec(b) || [])[1], v: Number(String((await probe.value(p, r2, b)) ?? '').replace(/,/g, '')) || 0 })));
        const sum = vals.reduce((a, x) => a + x.v, 0); const nonzero = vals.filter(x => x.v !== 0);
        const dowOf = (d: string) => DOW[new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(4, 6)) - 1, Number(d.slice(6, 8)))).getUTCDay()];
        const hasWant = wantDow && days.some(d => dowOf(d) === wantDow);
        const expectDay = hasWant ? days.find(d => dowOf(d) === wantDow)! : days[days.length - 1];
        const sumOk = Math.abs(sum - v1) < 0.001; const single = nonzero.length === 1; const dayOk = single && nonzero[0].d === expectDay;
        verdict = sumOk && single && dayOk ? 'PASS' : 'FAIL';
        ev = `주 ${cell.b}(${wkStart}~) r${cell.row} '${cell.v0}'→'${v1}' 저장 → Daily 행 r${r2} ${vals.map(x => `${x.d.slice(4)}(${dowOf(x.d)})=${x.v}`).join(' ')} · 합계 ${sum}${sumOk ? '' : ' ≠ ' + v1} · 기본 요일 ${wantDow || '(룩업 없음' + (bucketDay.error ? ': ' + bucketDay.error : '') + ')'} → 기대 일자 ${expectDay.slice(4)}${verdict === 'PASS' ? '' : single ? ` — 전량이 ${nonzero[0].d.slice(4)}(${dowOf(nonzero[0].d)}) 에 실림(기대 ${expectDay.slice(4)})` : nonzero.length ? ` — ${nonzero.length}일에 분산(AS-IS 는 기본 요일 1일 전량 · GAP-7/GAPPI-4)` : ' — 일자 값 없음'}`;
      }
    }
    // 원복: Weekly 로 돌아가 원값 저장
    let restored = '';
    if (await setBucket(/week/i)) { await search(); const r3 = await nscm.findRowByKey(cell.key); if (r3 >= 0 && await probe.setByEditor(p, r3, cell.b, cell.v0)) { const s2 = await nscm.save(); restored = s2.calls.length && s2.calls.every(c => c.status < 400) ? '원복 저장 성공' : '⚠ 원복 저장 실패 — 수동 복원 필요 [' + cell.key + ']'; } else restored = '⚠ 원복 입력 실패 — 수동 복원 필요 [' + cell.key + ']'; }
    else restored = '⚠ Weekly 복귀 실패 — 수동 복원 필요 [' + cell.key + ']';
    for (const x of f9) put(x.row_id, verdict, `${ev} · ${restored}` + (verdict === 'ERROR' ? ' — [측정 경로 누락]' : ''), 'E2E @verify CRUD 실저장');
  });

  test('권한별 편집 구간(J3) — GROUP 조건이 있는 AS-IS 잠금 규칙을 다른 권한 계정으로 재평가', async ({ nscm }) => {
    const j3 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'J3'); if (!j3.length) return;
    const d1 = pick(x => x.source === 'COLUMN' && x.rule_id === 'D1' && x.condition === '기존행' && /GROUP/.test(x.expected));
    if (!d1.length) { for (const x of j3) put(x.row_id, 'NA', 'AS-IS 잠금 규칙에 권한 그룹(GROUP) 조건이 있는 컬럼 없음 — 권한별 편집 구간 없음'); return; }
    test.setTimeout(480_000);
    const p = nscm.page;
    const plan = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')); } catch { return {}; } })();
    const alt = ((plan.accounts || []) as Array<{ id: string; admin?: boolean; menuAccess?: string; groups?: string[]; tobeGroups?: string[] }>).find(a => !a.admin && (a.menuAccess || 'Y') === 'Y' && a.id.toLowerCase() !== ACCOUNT);
    if (!alt) { for (const x of j3) put(x.row_id, 'ERROR', '[측정 경로 누락] 계정 풀(plan.accounts)에 admin 이 아닌 메뉴 접근 계정이 없어 권한별 편집 구간을 측정하지 못함 — users.json 명부에 대표 사용자 등록 필요'); return; }
    try { await nscm.loginAs(alt.id); } catch (e) { for (const x of j3) put(x.row_id, 'ERROR', `[측정 경로 누락] 대체 계정 ${alt.id} 로그인 실패: ${errText(e, 120)}`); return; }
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of j3) put(x.row_id, 'NA', `대체 계정 ${alt.id} 는 화면 권한 없음(메뉴 접근 J2 에서 판정)`); return; }
    await nscm.search().catch(() => undefined); await probe.waitRows(p, 60_000); await nscm.clearDialogs();
    const div = searchedDiv(nscm.calls.find(c => /SEARCH/i.test(c.btn) && /divisionId/.test(c.body || ''))?.body);
    const ctx0 = groupCtx(alt); const ev: string[] = []; let fail = 0; let measured = 0; let errs = 0;
    for (const x of d1) {
      const rules = parseRules(x.expected); if (!rules) continue;
      const d = dynOf(x); let b = binding(x.target);
      if (d) { const cands = await probe.dynColumns(p, d.re); b = cands[0] || ''; if (!b) { errs++; continue; } }
      const n = Math.min(await probe.rowCount(p), 60); let done = 0;
      for (let row = 0; row < n && done < 2; row++) {
        const item = await probe.rowItem(p, row); if (!item) continue;
        const evr = evalRules(rules, { ...ctx0, div, self: b, col: (nm: string) => (nm in item ? item[nm] : null) });
        if ('error' in evr) { errs++; break; }
        const e = await probe.editable(p, row, b); if (e == null) break;
        measured++; done++; const ok = e === evr.editable; if (!ok) fail++;
        ev.push(`${b} r${row} 편집=${e}/AS-IS ${evr.editable ? '가능' : '잠금'}(${evr.by.slice(0, 50)}) ${ok ? 'OK' : 'NG'}`);
      }
    }
    for (const x of j3) put(x.row_id, !measured ? 'ERROR' : fail ? 'FAIL' : 'PASS', `대체 계정 ${alt.id}(그룹 ${ctx0.group.join('/') || '-'} · admin=${ctx0.admin}) · 조회 Div '${div}' · 측정 ${measured}셀 불일치 ${fail}${errs ? ` · 평가 불가 ${errs}` : ''} — ${ev.slice(0, 6).join(' · ')}${!measured ? ' — [측정 경로 누락] 측정 가능한 셀 없음' : fail ? ' — 권한 그룹에 따른 편집 가능 여부가 AS-IS 와 다름(FE isPiAdmin/isPlanner 등 권한 판정·editLock)' : ''}`);
  });

  test('상단·하단 그리드 연동(K6) — 상단 행 클릭/더블클릭으로 하단 조회 시 상단 재조회·재렌더(깜빡임) 없음', async ({ nscm }) => {
    // 2026-10-29 사용자(SCP0020 상단 깜빡임): HEAD/DETAIL 그리드에서 상단을 클릭/더블클릭해 하단을 조회할 때 상단이 다시 조회되거나 다시 그려지면(깜빡임) 오류
    const k6 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'K6');
    const c5pre = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'C5');
    if (!k6.length && !c5pre.length) return;
    test.setTimeout(240_000);
    const p = nscm.page;
    const r = await nscm.openScreen(ID); if (!r.authorized) { for (const x of k6) put(x.row_id, 'ERROR', '화면 권한 없음'); return; }
    await nscm.search(); for (let k = 0; k < 120 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500); await nscm.clearDialogs();
    const grids = p.locator('.wj-flexgrid:visible'); const ng = await grids.count();
    if (ng < 2) { for (const x of [...k6, ...c5pre]) put(x.row_id, 'NA', `그리드 ${ng}개 — 상단·하단(HEAD/DETAIL) 구조 아님(TO-BE 단일 그리드 · AS-IS 시트 구성 차이는 A 규칙)`); return; }
    if ((await probe.rowCount(p)) <= 0) { for (const x of k6) put(x.row_id, 'ERROR', '조회 결과 0행 — 상단 행 클릭 검사 불가(데이터 없음)'); return; }
    const top = grids.first();
    // 상단 첫 데이터 셀에 표식을 달아 두고(재렌더되면 표식 요소가 DOM 에서 떨어진다) 호출·행수·표식을 관찰한다
    const marked = await p.evaluate(() => { const cell = document.querySelector('.wj-flexgrid .wj-cells .wj-row .wj-cell'); if (!cell) return false; cell.setAttribute('data-e2e-k6', '1'); return true; });
    const rowsBefore = await probe.rowCount(p);
    const before = nscm.calls.length;
    const cell = top.locator('.wj-cells .wj-row').nth(0).locator('.wj-cell').nth(1);
    const dips: number[] = []; let minRows = rowsBefore;
    const watch = (async () => { for (let i = 0; i < 30; i++) { await p.waitForTimeout(100); const n = await probe.rowCount(p).catch(() => -1); if (n >= 0 && n < minRows) minRows = n; if (n === 0) dips.push(i); } })();
    for (const act of ['click', 'dblclick'] as const) {
      if (act === 'click') await cell.click({ timeout: 5_000 }).catch(() => undefined); else await cell.dblclick({ timeout: 5_000 }).catch(() => undefined);
      await p.waitForTimeout(1_200); await nscm.clearDialogs();
    }
    await watch;
    const calls = nscm.calls.slice(before);
    const topCalls = calls.filter(c => /SEARCH/i.test(c.btn) && isMainSheetCall(c.sheet));
    const detailCalls = calls.filter(c => /SEARCH/i.test(c.btn) && !isMainSheetCall(c.sheet));
    const still = marked ? await p.evaluate(() => !!document.querySelector('[data-e2e-k6]')) : null;
    const rowsAfter = await probe.rowCount(p);
    const reRender = marked && still === false; const reQuery = topCalls.length > 0; const dip = minRows < rowsBefore;
    const ev = `상단 1행 클릭+더블클릭 → 하단 조회 호출 ${detailCalls.length}건(${detailCalls.slice(0, 2).map(c => c.sheet + '/' + c.btn).join(', ') || '없음'}) · 상단 재조회 호출 ${topCalls.length}건 · 상단 행수 ${rowsBefore}→최소 ${minRows}→${rowsAfter}${dips.length ? ` (0행 순간 ${dips.length}회)` : ''} · 상단 셀 DOM ${marked ? (still ? '유지' : '재생성(재렌더=깜빡임)') : '표식 실패'}`;
    for (const x of k6) put(x.row_id, reQuery || reRender || dip ? 'FAIL' : (marked ? 'PASS' : 'ERROR'), ev + (reQuery ? ' — 상단이 다시 조회됨' : '') + (reRender ? ' — 상단 그리드가 다시 그려짐(깜빡임)' : '') + (dip ? ' — 상단 행이 비었다가 다시 채워짐' : '') + (!marked ? ' — 표식 실패(측정 불가)' : ''));
    // C5(2026-10-30 WP9) — 하단 조회 요청 본문에 상단 선택 행의 키 값이 실리는가(마스터-디테일 연동)
    const c5 = pick(x => x.source === 'RULE_SCREEN' && x.rule_id === 'C5');
    if (c5.length) {
      const item = await probe.rowItem(p, 0); const vals = Object.values(item || {}).map(v => String(v)).filter(v => v.length >= 2 && !/^\d{1,2}$/.test(v));
      const body = detailCalls.map(c => c.body || '').join(' ');
      const hit = vals.filter(v => body.includes(v));
      for (const x of c5) put(x.row_id, !detailCalls.length ? 'FAIL' : hit.length ? 'PASS' : 'FAIL', !detailCalls.length ? '상단 행 클릭/더블클릭 뒤 하단 조회 요청 없음 — 그리드 간 연동 미동작' : `하단 조회 요청 본문에 상단 행 값 ${hit.length}개 포함(${hit.slice(0, 3).join(', ')})${hit.length ? '' : ' — 상단 선택 행의 값이 하단 조회 인자에 없음(GAP DMF0004 F: 더블클릭 시점 값 전달 확인)'}`);
    }
  });

  test('그리드 조작(K3) — Ctrl+클릭 다중선택·헤더 클릭 열 선택·Copy(Ctrl+C·우클릭)·Hide Column·F5 조회', async ({ nscm }) => {
    test.setTimeout(600_000);  // 2026-11-18: 행 부족 시 ensureRows 가 Division 후보 전부를 순회(SCP0096 4개 순회에서 240초 초과)
    const p = nscm.page;
    const k3 = pick(x => x.rule_id === 'K3');
    if (!k3.length) return;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of k3) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    await nscm.search();
    for (let k = 0; k < 120 && (await probe.rowCount(p)) < 3; k++) await p.waitForTimeout(500);
    await nscm.clearDialogs();
    let n = await probe.rowCount(p); let k3via = '';
    // 2026-11-18 미검증 해소(SCP0096 기본 조회 2행): 3행 미만이면 Division·기간·필수 후보를 바꿔 3행 이상인 조건을 찾는다(ensureRows minRows)
    if (n < 3) { const er = await ensureRows(nscm, 3, `${ID}#min3`, 3).catch(e => ({ rows: n, via: `대안 조회 실패 ${String(e).slice(0, 80)}` })); n = await probe.rowCount(p); k3via = ` · 대안 조회: ${er.via}`; await nscm.clearDialogs(); }
    if (n < 3) { for (const x of k3) put(x.row_id, '판정필요', `조회 결과 ${n}행 — 다중 선택 시험에 3행 이상 필요(조회조건 바꿔 재실행)${k3via}`); return; }
    const CTLX = probe.CTL_SRC;
    // 시험 열 = 보이는 binding 컬럼 중 상태(CRUD)·체크 열이 아니고 0~2행이 병합되지 않은 컬럼(병합 셀은 클릭이 병합 범위를 잡아 다중 선택 판정이 흐려진다 —
    //   2026-10-28 SCP0007 CUSTOMER = 병합 컬럼) · 고정 열이 아닌 것 우선
    const ciList = await p.evaluate(`(() => { const c = ${CTLX}; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i];
      if (!x.binding || x.visible === false || x.renderWidth <= 20 || /^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) continue;
      let merged = false; for (let r = 0; r < 3 && !merged; r++) { const m = c.getMergedRange(c.cells, r, i); merged = !!m && !m.isSingleCell; }
      if (!merged) o.push([i, i < c.frozenColumns ? 1 : 0]); }
      o.sort((a, b) => a[1] - b[1]); return o.map(q => q[0]); })()`) as number[];
    let ci = ciList.length ? ciList[0] : -1;  // 2026-11-07 T144: Copy 단계가 표시값 있는 열로 바꿀 수 있게 let(후보 목록 ciList)
    if (ci < 0) { for (const x of k3) put(x.row_id, '판정필요', '시험할 보이는 컬럼 없음'); return; }
    let bnd = await p.evaluate(`(() => ${CTLX}.columns[${ci}].binding)()`) as string;
    // 클릭 좌표 = 실제 셀 DOM 의 화면 좌표(getCellElement · getBoundingClientRect). getCellBoundingRect 는 화면 좌표가 아니어서
    //   그리드 밖(MDI 컨테이너)을 눌러 '선택 안 됨' 허위 판정이 났다(2026-10-28 진단: elementFromPoint = _mdiContent). 클릭 지점이 그 셀인지 hitTest(행·열·패널)로 확인해 아니면 예외
    //   (고정 열은 셀이 두 겹으로 그려져 DOM 일치 비교가 안 된다)
    const cellPt = async (row: number, hdr = false, again = false): Promise<{ x: number; y: number }> => {
      // 좌표 = 그리드 hitTest 가 (패널·행·열) 을 돌려주는 지점을 그리드 영역에서 찾는다 — 가상 스크롤이 재활용한 셀 DOM 위치는 다른 행일 수 있다(2026-10-28 실측 0행 요소 자리 = 14행)
      // 2026-11-25 T630(SCP0005 K3 4행 '셀 좌표 확인 실패(2행 · LT_TYPE): wj-listbox-item'): 이미 선택된 콤보 칸을 다시 누르면 편집기 목록이 열려 다음 행 자리를 덮는다
      //   → 좌표를 찾기 전에 열린 편집기를 취소로 닫고(값 변경 없음), 그래도 목록·드롭다운이 덮으면 Escape 뒤 1회 다시 찾는다
      const r0 = await p.evaluate(`(async () => { const c = ${CTLX}; if (c.activeEditor) { c.finishEditing(true); await new Promise(r => setTimeout(r, 200)); } c.scrollIntoView(${hdr ? 0 : row}, ${ci}); await new Promise(r => setTimeout(r, 300));
        const pn = ${hdr} ? c.columnHeaders : c.cells; const rr = ${hdr} ? pn.rows.length - 1 : ${row}; const hb = c.hostElement.getBoundingClientRect();
        const ht = (x, y) => c.hitTest(x + window.pageXOffset, y + window.pageYOffset);
        let fy = -1, fx = -1;
        for (let y = hb.top + 2; y < hb.bottom - 2 && fy < 0; y += 3) { for (let x = hb.left + 2; x < hb.right - 2; x += 6) { const h = ht(x, y); if (h && h.panel === pn && h.row === rr && h.col === ${ci}) { fy = y; fx = x; break; } } }
        if (fy < 0) return { ok: false, at: '그리드 영역에 대상 셀 없음' };
        let x2 = fx; while (x2 + 3 < hb.right) { const h = ht(x2 + 3, fy); if (!h || h.col !== ${ci} || h.panel !== pn) break; x2 += 3; }
        let y2 = fy; while (y2 + 2 < hb.bottom) { const h = ht(fx, y2 + 2); if (!h || h.row !== rr || h.panel !== pn) break; y2 += 2; }
        const x = Math.round((fx + Math.min(x2, fx + 60)) / 2), y = Math.round((fy + y2) / 2); const hit = document.elementFromPoint(x, y);
        return { x, y, ok: !!hit && c.hostElement.contains(hit), at: hit ? String(hit.className || hit.tagName).slice(0, 40) : 'none' }; })()`) as { x: number; y: number; ok: boolean; at: string };
      if (!r0.ok && !again && /listbox|dropdown|wj-content|wj-popup/i.test(r0.at)) { await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(300); return cellPt(row, hdr, true); }
      if (!r0.ok) throw new Error(`셀 좌표 확인 실패(${hdr ? '헤더' : `${row}행`} · ${bnd}): ${r0.at}${again ? ' · 편집기 목록 닫은 뒤 재시도' : ''}`);
      return { x: r0.x, y: r0.y };
    };
    const out: Record<string, { res: Res['result']; ev: string }> = {};
    // 검사기 변이 시험(K3_MUTATE=1 일 때만) — 다중 선택 끔(selectionMode=Cell) · F5 단계에서 조회 call-proc 차단(조회 미실행). 검사기가 FAIL 을 내는지 확인용(평소 실행 무영향)
    const MUT = process.env.K3_MUTATE === '1';
    if (MUT) await p.evaluate(`(() => { const c = ${CTLX}; c.selectionMode = 1; })()`);
    // 단계 하나가 예외(셀 좌표 확인 실패 등)로 끝나도 나머지 판정은 남긴다 — 실행 안 된 항목은 ERROR(PASS 로 넘기지 않음)
    const step = async (key: string, fn: () => Promise<void>) => { try { await fn(); } catch (e) { out[key] = { res: 'ERROR', ev: `실행 실패: ${errText(e, 200)}` }; } };
    // ③ Copy(먼저 실행 — 헤더 클릭의 열 전체 선택이 남으면 열 전체가 복사된다) — 셀 1개 선택 후 Ctrl+C / 우클릭 메뉴 Copy → 클립보드 = 셀 표시값
    await step('copy', async () => {
      // 2026-11-07 T132(SCP0084 K3 허위 FAIL): 0행 셀이 빈 값이면 우클릭 Copy 가 클립보드를 건드리지 않아(execCommand 빈 복사) 센티널 '__K3__' 이 남는다 → 표시값이 있는 첫 행으로 시험
      // 2026-11-07 T144(SCP0084 K3 재발): 시험 열(GPLM_CELL_MODEL)이 40행 모두 빈 값이면 행을 바꿔도 재료가 없다 → 후보 열 전체(ciList)에서 표시값 있는 첫 (행,열)을 고르고 그 열로 시험. 없으면 판정필요(재료 없음)
      const hit = await p.evaluate(`(() => { const c = ${CTLX}; const n = Math.min(c.rows.length, 40); for (const col of ${JSON.stringify(ciList)}) { for (let r = 0; r < n; r++) { const v = String(c.getCellData(r, col, true) ?? '').trim(); if (v) return { r, col }; } } return null; })()`) as { r: number; col: number } | null;
      if (!hit) { out.copy = { res: '판정필요', ev: `표시값 있는 셀 없음(앞 40행 × 후보 ${ciList.length}열) — 복사 검사 재료 없음(조회조건을 바꿔 재실행)` }; return; }
      if (hit.col !== ci) { ci = hit.col; bnd = await p.evaluate(`(() => ${CTLX}.columns[${ci}].binding)()`) as string; }
      const rowC = hit.r;
      const want = String(await p.evaluate(`(() => { const c = ${CTLX}; return c.getCellData(${rowC}, ${ci}, true); })()`) ?? '').trim();
      const clip = async () => String(await p.evaluate('navigator.clipboard.readText()').catch(e => `ERR ${String(e).slice(0, 60)}`)).trim();
      await p.evaluate("navigator.clipboard.writeText('__K3__')").catch(() => undefined);
      let a = await cellPt(rowC); await p.mouse.click(a.x, a.y); await p.waitForTimeout(200);
      const sel = await p.evaluate(`(() => { const c = ${CTLX}; const x = c.selection; return [x.topRow, x.leftCol, x.bottomRow, x.rightCol].join(','); })()`) as string;
      await p.keyboard.press('Control+C'); await p.waitForTimeout(400);
      const c1 = await clip();
      await p.evaluate("navigator.clipboard.writeText('__K3__')").catch(() => undefined);
      a = await cellPt(rowC); await p.mouse.click(a.x, a.y, { button: 'right' }); await p.waitForTimeout(400);
      const mi = p.getByRole('button', { name: /^Copy$/ }).or(p.locator('button', { hasText: /^Copy$/ })).first();
      const hasMenu = await mi.isVisible().catch(() => false);
      if (hasMenu) { await mi.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400); }
      const c2 = hasMenu ? await clip() : '(우클릭 Copy 메뉴 없음)';
      await p.keyboard.press('Escape').catch(() => undefined);
      const okK = c1 === want && c1 !== '__K3__'; const okM = c2 === want && c2 !== '__K3__';
      out.copy = { res: c1.startsWith('ERR') ? 'ERROR' : okK && okM ? 'PASS' : 'FAIL',
        ev: `선택 ${sel} · ${rowC}행 ${bnd} 표시값 '${want.slice(0, 40)}' · Ctrl+C 클립보드 '${c1.replace(/\r?\n/g, '⏎').slice(0, 40)}'(${okK ? '일치' : '불일치'}) · 우클릭 Copy '${c2.replace(/\r?\n/g, '⏎').slice(0, 40)}'(${okM ? '일치' : '불일치'})` };
    });
    // ① Ctrl+클릭 비연속 다중 선택 — 0행 클릭 → Ctrl+2행 클릭 → selectedRanges 가 0·2행을 담고 1행은 제외
    //   앞 단계 우클릭 메뉴가 남아 첫 클릭을 삼키는 간섭(2026-10-28 실측: 순서에 따라 [[2,2]]) — 메뉴 닫기 후 시도 · 실패 시 1회 재시도(두 시도 모두 증거)
    await step('ctrl', async () => {
      const tries: string[] = []; let ok = false; let mode = -1;
      for (let t = 0; t < 2 && !ok; t++) {
        await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(300);
        let a = await cellPt(0); await p.mouse.click(a.x, a.y); await p.waitForTimeout(300);
        a = await cellPt(2); await p.keyboard.down('Control'); await p.mouse.click(a.x, a.y); await p.keyboard.up('Control'); await p.waitForTimeout(400);
        const s = await p.evaluate(`(() => { const c = ${CTLX}; const rs = (c.selectedRanges && c.selectedRanges.length ? c.selectedRanges : [c.selection]).map(x => [x.topRow, x.bottomRow]);
          const has = r => rs.some(([t, b]) => r >= t && r <= b); return { mode: c.selectionMode, rs, r0: has(0), r1: has(1), r2: has(2) }; })()`) as { mode: number; rs: number[][]; r0: boolean; r1: boolean; r2: boolean };
        ok = s.r0 && s.r2 && !s.r1; mode = s.mode; tries.push(`시도${t + 1} ${JSON.stringify(s.rs)}`);
      }
      out.ctrl = { res: ok ? 'PASS' : 'FAIL', ev: `Ctrl+클릭 0행·2행(${bnd}) → 선택 범위 ${tries.join(' / ')} · selectionMode=${mode}${ok ? ' — 비연속 다중 선택' : ' — 비연속 다중 선택 안 됨'}` };
    });
    // ①-2 2026-11-20 T496 Shift+클릭 연속 선택 · 행 문구가 Shift/드래그 연속 선택을 말할 때만(V-cbcda052·V-729c8d58 기대 'Shift/드래그로 연속 선택')
    if (k3.some(x => x.source !== 'RULE_SCREEN' && /Shift|드래그|연속 선택/i.test(`${x.target} ${x.expected}`))) await step('shift', async () => {
      await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(300);
      let a = await cellPt(0); await p.mouse.click(a.x, a.y); await p.waitForTimeout(300);
      a = await cellPt(2); await p.keyboard.down('Shift'); await p.mouse.click(a.x, a.y); await p.keyboard.up('Shift'); await p.waitForTimeout(400);
      const rd = () => p.evaluate(`(() => { const c = ${CTLX}; const rs = (c.selectedRanges && c.selectedRanges.length ? c.selectedRanges : [c.selection]).map(x => [x.topRow, x.bottomRow]);
        const has = r => rs.some(([t, b]) => r >= t && r <= b); return { rs, ok: has(0) && has(1) && has(2) }; })()`) as Promise<{ rs: number[][]; ok: boolean }>;
      const s = await rd();
      // 드래그(마우스 누른 채 0행 → 2행) 연속 선택
      await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(300);
      const d0 = await cellPt(0); const d2 = await cellPt(2); await p.mouse.move(d0.x, d0.y); await p.mouse.down(); await p.mouse.move(d2.x, d2.y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
      const d = await rd();
      out.shift = { res: s.ok && d.ok ? 'PASS' : 'FAIL', ev: `Shift+클릭 0행→2행(${bnd}) → 선택 범위 ${JSON.stringify(s.rs)}${s.ok ? '' : ' · 연속 선택 안 됨'} · 드래그 0행→2행 → ${JSON.stringify(d.rs)}${d.ok ? '' : ' · 연속 선택 안 됨'}` };
    });
    // ② 헤더 클릭 = 해당 열 전체 선택(확정 요구 유형1)
    await step('hdr', async () => {
      const a = await cellPt(0, true); await p.mouse.click(a.x, a.y); await p.waitForTimeout(400);
      const s = await p.evaluate(`(() => { const c = ${CTLX}; const x = c.selection; return { top: x.topRow, bottom: x.bottomRow, left: x.leftCol, right: x.rightCol, rows: c.rows.length, sorted: c.collectionView && c.collectionView.sortDescriptions ? c.collectionView.sortDescriptions.length : 0 }; })()`) as { top: number; bottom: number; left: number; right: number; rows: number; sorted: number };
      const ok = s.top === 0 && s.bottom === s.rows - 1 && s.left <= ci && s.right >= ci;
      out.hdr = { res: ok ? 'PASS' : 'FAIL', ev: `헤더(${bnd}) 클릭 → 선택 행 ${s.top}~${s.bottom}/${s.rows} · 열 ${s.left}~${s.right}(시험 열 ${ci})${s.sorted ? ` · 정렬 ${s.sorted}건 걸림` : ''}${ok ? ' — 열 전체 선택' : ' — 열 전체 선택 아님'}` };
    });
    // ④ Hide Column — 헤더 우클릭 → Hide Column → 그 컬럼 비표시 → Unhide All 로 복원
    await step('hide', async () => {
      // 2026-11-16 사용자 지적(SCP0104 'Hide Column → 컬럼 여전히 표시' 허위 FAIL): 공용 그리드는 필수 컬럼(헤더 '*' · INPUT_TP_CD M/IM)의 Hide Column 을 비활성으로 둔다
      //   (packages/shared …/data-grid/gridContextMenu.ts:226~234 isHideableColumn · :321~325 disabled). 첫 컬럼이 필수(Div*)인 화면에서 비활성 항목을 눌러 놓고 '안 숨겨짐'으로 적었다.
      //   → 항목이 비활성이면 그 컬럼은 숨김 금지가 맞는지만 적고, 숨길 수 있는 다른 컬럼으로 바꿔 숨김·복원을 잰다(끝나면 시험 컬럼을 되돌린다)
      const ci0 = ci; const bnd0 = bnd; const locked: string[] = [];
      let mi = p.locator('button', { hasText: /^Hide Column$/ }).first(); let menuOk = false;
      for (const c2 of [ci0, ...ciList.filter(z => z !== ci0)].slice(0, 15)) {
        ci = c2; bnd = await p.evaluate(`(() => ${CTLX}.columns[${ci}].binding)()`) as string;
        const a = await cellPt(0, true).catch(() => null); if (!a) continue;
        await p.mouse.click(a.x, a.y, { button: 'right' }); await p.waitForTimeout(400);
        mi = p.locator('button', { hasText: /^Hide Column$/ }).first();
        if (!(await mi.isVisible().catch(() => false))) { await p.keyboard.press('Escape').catch(() => undefined); break; }
        menuOk = true;
        // 공용 메뉴는 비활성 항목에 disabled 속성을 주지 않고 글자색 #b0b0b0 · cursor default 로만 표시한다(gridContextMenu.ts:124~126)
        const dis = (await mi.isDisabled().catch(() => false)) || (await mi.getAttribute('aria-disabled').catch(() => null)) === 'true' || /disabled/i.test((await mi.getAttribute('class').catch(() => '')) || '')
          || await mi.evaluate(e => { const s = (e as HTMLElement).style; return s.cursor === 'default' || /#b0b0b0|rgb\(176,\s*176,\s*176\)/i.test(s.color || ''); }).catch(() => false);
        if (!dis) break;
        locked.push(bnd); await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(250); menuOk = false;
      }
      const lockNote = locked.length ? ` · 필수 컬럼 ${locked.join(',')} 은 Hide Column 비활성(숨김 금지 규칙)` : '';
      if (!menuOk && locked.length) { out.hide = { res: 'PASS', ev: `시험한 컬럼 ${locked.length}개가 전부 필수 — Hide Column 비활성(숨김 금지 규칙대로) · 숨길 수 있는 컬럼 없음` }; }
      else if (!menuOk) { out.hide = { res: 'FAIL', ev: `헤더(${bnd}) 우클릭 메뉴에 Hide Column 없음` }; }
      else {
        await mi.click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(600);
        const vis = (await probe.visibleBindings(p)) || [];
        const hidden = !vis.includes(bnd);
        const b2 = await cellPt(0, true).catch(() => null);
        if (b2) { await p.mouse.click(b2.x, b2.y, { button: 'right' }); await p.waitForTimeout(300); await p.locator('button', { hasText: /^Unhide All Columns$/ }).first().click({ timeout: 3_000 }).catch(() => p.keyboard.press('Escape')); }
        await p.waitForTimeout(500);
        let back = ((await probe.visibleBindings(p)) || []).includes(bnd);
        if (!back) { await p.reload(); await nscm.openScreen(ID); await nscm.search(); await probe.waitRows(p, 60_000).catch(() => undefined); await nscm.clearDialogs(); if ((await probe.rowCount(p)) < 3) { await ensureRows(nscm, 3, `${ID}#min3`, 3).catch(() => undefined); await nscm.clearDialogs(); } /* T791 화면을 다시 열면 대안 조회 조건이 풀린다 */ back = ((await probe.visibleBindings(p)) || []).includes(bnd); }
        out.hide = { res: hidden ? 'PASS' : 'FAIL', ev: `헤더(${bnd}) 우클릭 → Hide Column → ${hidden ? '컬럼 비표시' : '컬럼 여전히 표시'} · Unhide All ${back ? '복원' : '복원 안 됨(화면 재진입 후에도)'}${lockNote}` };
      }
      ci = ci0; bnd = bnd0;
    });
    // ⑤ F5 = 조회(브라우저 새로고침 아님) — 그리드에 포커스를 둔 채 F5 → 조회 call-proc 발생 · 페이지 이동 없음
    await step('f5', async () => {
      let nav = 0; const onNav = (f: import('@playwright/test').Frame) => { if (f === p.mainFrame()) nav++; }; p.on('framenavigated', onNav);
      if ((await probe.rowCount(p)) <= 0) { await ensureRows(nscm, 3, `${ID}#min3`, 3).catch(() => undefined); await nscm.clearDialogs(); }  // T791
      const a = await cellPt(0); await p.mouse.click(a.x, a.y); await p.waitForTimeout(200);
      const before = nscm.calls.length;
      // 2026-11-25 T566(SCP0005 K3 V-96a5218a 'F5 → 조회 호출 0건 — 조회 미실행'): 이 화면 본 조회는 응답까지 63235ms(8076행 · L1 응답 시간 실측)라 응답 60초 대기와
      //   응답 때 쌓는 nscm.calls 로는 F5 조회를 못 잡았다. 조회 실행 여부는 요청 시작으로 본다(요청 대기 20초) · 요청이 잡히면 응답은 최대 180초 기다려 다음 단계가 진행 중 조회와 겹치지 않게 한다
      const isQ = (u: string) => /call-proc/.test(u) && !/\/dayRange\//i.test(u) && !/\/(SAVE|INS|UPD|DEL)[^/]*\/call-proc/i.test(u);
      const rqW = p.waitForRequest(x => isQ(x.url()), { timeout: 20_000 }).catch(() => null);
      if (MUT) await p.route(/call-proc/, rt => rt.abort());
      /* 2026-11-25 T603(V-96a5218a 06:12 'F5 → 조회 요청 없음(20초)'): 앞 단계가 콤보 칸(LT_TYPE)을 건드려 그리드가 미저장 상태 → F5 가 SearchArea confirmIfDirtyKey 확인창(MSG00704 '작업중인 데이터가 있습니다. 조회 하시겠습니까?')을 띄우고 기다려 조회 0건. 편집기를 닫고(Escape) F5 뒤 확인창이 뜨면 '확인'(버리고 조회 진행)을 누르고 그 사실을 근거에 남긴다 */ await p.keyboard.press('Escape').catch(() => undefined); await p.waitForTimeout(150); let reqSeen = false; void rqW.then(x => { if (x) reqSeen = true; }); let dirtyAsk = '';
      const tF5 = Date.now(); await p.keyboard.press('F5'); for (let k = 0; k < 12 && !reqSeen && !dirtyAsk; k++) { await p.waitForTimeout(500); if (reqSeen) break; const al = (await nscm.alertText().catch(() => '')).replace(/\s+/g, ' ').trim(); if (al && /작업중인 데이터|조회 하시겠습니까|unsaved|discard/i.test(al)) { dirtyAsk = al.slice(0, 70); await nscm.closeAlert('ok').catch(() => false); } } const req = await rqW; const tReq = req ? Date.now() - tF5 : -1; const resp = req ? await Promise.race([req.response().catch(() => null), new Promise<null>(r => setTimeout(() => r(null), 180_000))]) : null; const reqFail = req ? (req.failure()?.errorText || '') : ''; const tResp = resp ? Date.now() - tF5 : -1; await p.waitForTimeout(800); p.off('framenavigated', onNav);
      await nscm.clearDialogs();
      const fired = nscm.calls.slice(before).filter(c => /SEARCH|SEL|GET/i.test(c.btn));
      // 조회 call-proc 가 포착됐으면 조회는 실행된 것 — waitForResponse 가 응답을 놓쳐(스트림·타이밍) null 이어도 '조회 미실행' 이 아니다(2026-11-07 SCP0127 K3 F5 허위 FAIL: 호출 1건인데 미실행)
      const ok = (!!resp || fired.length > 0 || (!!req && !reqFail)) && nav === 0;  // 변이 시험(MUT 요청 차단) = 요청 실패 → 조회 미실행
      out.f5 = { res: ok ? 'PASS' : 'FAIL', ev: `F5 → 조회 요청 ${req ? `시작 ${tReq}ms` : '없음(20초)'}${req ? ` · 응답 ${resp ? tResp + 'ms' : reqFail ? `실패(${reqFail})` : '180초 안 없음'}` : ''} · 조회 호출 ${fired.length}건(${fired.map(c => c.btn).slice(0, 3).join(',') || '-'}) · 페이지 이동 ${nav}회${dirtyAsk ? ` · 미저장 확인창 '${dirtyAsk}' → 확인(조회 진행 · T603)` : ''}${ok ? '' : nav ? ' — 브라우저 새로고침' : ' — 조회 미실행'}` };
    });
    // ⑥ 2026-11-20 T496(SCP0028 K3 '미포함: 팝업 그리드(이 시험은 메인 그리드만)' ERROR 5행): 행 문구에 '팝업'이 있으면 화면의 팝업을 열어 같은 조작을 잰다.
    //   팝업 = 조회조건 팝업 칸(돋보기) + AS-IS 사실이 팝업을 연다고 한 버튼(E02 facts BTN). 쓰기 요청은 끊고 팝업은 Close 로 닫는다(popk3run.ts)
    const popWant = new Set<string>(k3.filter(x => !E6_IN_K3(x)).flatMap(x => popK3Keys(`${x.target} ${x.condition || ''} ${x.expected}`)));
    const asisPops = [...new Set([...asisPopCalls(ID).map(c => c.cls), ...pick(y => y.source === 'ASIS' && y.rule_id === 'G5').map(y => (/new (\w+)\(/.exec(y.target) || [])[1] || '').filter(Boolean)])];
    let popRes: { pops: PopK3[]; writes: number; why: string } = { pops: [], writes: 0, why: '' };
    if (popWant.size && !MUT) {
      test.setTimeout(900_000);
      const mainSheet = [...nscm.calls].filter(c => /SEARCH/i.test(c.btn) && String(c.menu || '').toUpperCase() === ID.toUpperCase()).sort((u, w) => (w.rows || 0) - (u.rows || 0))[0]?.sheet || '';
      await nscm.clearDialogs(); await p.keyboard.press('Escape').catch(() => undefined);
      popRes = await popK3Measure(nscm, ID, popWant, mainSheet).catch(e => ({ pops: [] as PopK3[], writes: 0, why: errText(e, 160) }));
    }
    const all = Object.entries(out).map(([k, v]) => `${k} ${v.res}: ${v.ev}`).join(' | ');
    const pickRes = (keys: string[]) => { const vs = keys.map(k => out[k] || { res: 'ERROR' as Res['result'], ev: `${k} 미실행` }); const res: Res['result'] = vs.some(v => v.res === 'FAIL') ? 'FAIL' : vs.some(v => v.res === 'ERROR') ? 'ERROR' : 'PASS'; return { res, ev: keys.map((k, i) => `${k} ${vs[i].res}: ${vs[i].ev}`).join(' | ') }; };
    const nrmK = (z: string) => String(z || '').toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
    for (const x of k3) {
      const t = `${x.target} ${x.expected}`;
      if (E6_IN_K3(x)) continue;  // T500 신규 입력 그리드 키 입력 행은 E6 시험이 잰다
      // T496: 행 문구가 팝업을 말하면 Ctrl·F5 는 팝업 쪽 항목으로도 잰다(pk) · 메인 그리드 항목(keys)은 그대로
      const pk = popK3Keys(`${x.target} ${x.condition || ''} ${x.expected}`);
      const keys = [/Ctrl/i.test(t) && 'ctrl', /Shift|드래그|연속 선택/i.test(t) && out.shift && 'shift', /헤더 클릭|열 전체/.test(t) && 'hdr', /Copy|복사/i.test(t) && !/붙여넣기 시 Team|병합 셀/.test(t) && 'copy', /Hide/i.test(t) && 'hide', /F5|단축키/.test(t) && 'f5'].filter(Boolean) as string[];
      if (x.source === 'RULE_SCREEN') { const v = pickRes(Object.keys(out).filter(k => k !== 'shift')); put(x.row_id, v.res, v.ev); continue; }
      if (!keys.length && !pk.length) { put(x.row_id, '판정필요', `K3 조작 실측(이 행 문구는 Ctrl·헤더·Copy·Hide·F5 외 — Sort/Filter 동적 컬럼·팝업 No.·붙여넣기 등 별도 확인): ${all}`); continue; }
      // 이 시험이 안 다루는 측면(Sort/Filter = K1 smoke · 동적 Bucket 컬럼)이 행 문구에 있으면 PASS 단정 금지 — FAIL 은 그대로. 팝업 그리드·팝업 Sort/Filter 는 T496 에서 잼
      const rest = [/팝업/.test(t) && !pk.length && '팝업 그리드(행 문구에서 팝업 측정 항목을 못 고름)', /Sort|Filter|정렬 후/i.test(t) && !pk.some(k => k === 'sort' || k === 'filter') && 'Sort/Filter·정렬 후 동작(K1 smoke 행)', /동적|Bucket/i.test(t) && '동적 Bucket 컬럼'].filter(Boolean);
      const v = keys.length ? pickRes(keys) : null;
      const pj = pk.length ? judgePopK3(popRes.pops, pk as Parameters<typeof judgePopK3>[1], asisPops, popRes.why) : null;
      // 행이 이름으로 가리킨 팝업(예 'Version 팝업')이 이 화면 팝업(TO-BE 제목·AS-IS 팝업 클래스)에 없으면 근거를 남기고 이 화면 팝업 전체로 잰다
      const named = [...t.matchAll(/([A-Za-z][\w.]*(?:\s+[A-Za-z][\w.]*)*)\s*팝업/g)].map(m => m[1].trim().split(/\s+/).pop() || '').filter(n => n && !/^(Ctrl|No|F5|All)$/i.test(n));
      const known = nrmK(popRes.pops.map(q => `${q.name} ${q.title}`).join(' ') + ' ' + asisPops.join(' '));
      const missNm = [...new Set(named.filter(n => !known.includes(nrmK(n))))];
      const live = [v?.res, pj && pj.res !== 'NA' ? pj.res : undefined].filter(Boolean) as Res['result'][];
      let res: Res['result'] = live.some(r0 => r0 === 'FAIL') ? 'FAIL' : live.some(r0 => r0 === 'ERROR') ? 'ERROR' : live.length ? 'PASS' : 'NA';
      if (res === 'PASS' && rest.length) res = '판정필요';
      const ev = [pj && `[팝업] ${pj.ev}`, missNm.length && `행 문구 팝업 이름 '${missNm.join("','")}' 은 이 화면 팝업(TO-BE ${popRes.pops.map(q => q.title || q.name).join(', ') || '-'} · AS-IS ${asisPops.join(', ') || '-'})에 없음 · 이 화면 팝업 전체로 측정`,
        popRes.writes && `팝업 측정 중 쓰기 요청 ${popRes.writes}건 차단`, v && `[메인] ${v.ev}`, rest.length && `미포함: ${rest.join(', ')}`].filter(Boolean).join(' · ');
      put(x.row_id, res, ev);
    }
  });

  // E6 셀 키 입력(2026-10-28) — 단위테스트 결함 DMF0049(한글 첫 글자 영문 입력 · 콤보 자동완성 미동작)의 같은 유형을 이 화면 신규행에서 실측.
  //   ① 한글: 셀을 선택만 한 상태(편집기 닫힘)에서 IME 조합 입력 '한글' → 셀 값 '한글'. 모사 = CDP Input.imeSetComposition/insertText(+keydown 229 'Process').
  //      실제 OS IME 와 같지 않다(한계) — 다만 첫 타건 시점에 조합을 받을 입력칸이 없으면 OS 에서도 첫 글자가 조합되지 않는다(영문)는 원인 축은 같다.
  //   ② 자동완성: 콤보 셀에 후보 앞 2~3글자 입력 → 편집기 값이 그 후보로 채워짐(또는 Enter 후 셀 = 그 후보).
  //   저장하지 않는다 — 신규행은 화면 재진입으로 버려진다.
  test('셀 키 입력(E6) — 한글 IME 첫 글자·콤보 자동완성', async ({ nscm }) => {
    test.setTimeout(240_000);
    const p = nscm.page;
    const e6 = pick(x => x.rule_id === 'E6' || E6_IN_K3(x));  // T500 K3 행 중 신규 입력 그리드 한글·자동완성·붙여넣기·병합 항목
    if (!e6.length) return;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of e6) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await nscm.search();
    await probe.waitRows(p, 30_000).catch(() => undefined);
    await nscm.clearDialogs();
    if ((await probe.rowCount(p)) <= 0) { await ensureRows(nscm, 3, ID).catch(() => undefined); await nscm.clearDialogs(); }  // T791 기본 조회 0행이면 행이 나오는 조건으로
    // 2026-10-29: Insert 없는 수정 저장형 화면(SCP0096 등)도 편집 가능한 기존행 셀이 있으면 키 입력 대상 — 이전엔 Insert 없으면 NA 로 통째로 건너뜀
    const hasIns = await nscm.subButtonVisible('Insert');
    if (hasIns) { await nscm.clickInsert({ timeout: 10_000 }); await p.waitForTimeout(1_000); await nscm.clearDialogs(); }
    const nr0 = hasIns ? await probe.findRow(p, 'new') : null;
    if (nr0) await fillPrereq(p, ID, nr0.row, { isNew: true });  // T176 선행 칸 먼저(AS-IS: Division 미선택 시 다른 칸 입력 불가)
    if (hasIns && !nr0) { for (const x of e6) put(x.row_id, '판정필요', 'Insert 후 신규행 미발견'); return; }
    const nr = nr0 ?? await probe.findRow(p, 'existing'); const rowNm = nr0 ? '신규행' : '기존행';
    if (!nr) { for (const x of e6) put(x.row_id, 'ERROR', '조회 결과 0행 — 셀 키 입력 측정 불가(Insert 없음 · 기존행 없음)'); return; }
    const CTLX = probe.CTL_SRC;
    const out: Record<string, { res: Res['result']; ev: string }> = {};
    const textCols: string[] = []; const comboCols: string[] = [];
    for (const b of (await probe.visibleBindings(p)) || []) {
      if (/^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(b)) continue;
      const info = await probe.colInfo(p, b); if (!info || info.readOnly || info.editor) continue;
      if (!(await probe.editable(p, nr.row, b))) continue;
      if (info.hasMap) comboCols.push(b); else if (info.dataType !== 2 && info.dataType !== 4 && info.dataType !== 3) textCols.push(b);
    }
    // 검사기 변이 시험(E6_MUTATE=1 일 때만) — IME 입력칸 켬(wijmo imeEnabled → ① PASS 로 바뀌어야) · 콤보 편집기 keypress·input 이벤트를 문서 캡처에서 끊음(자동완성 처리기 미실행 → ② FAIL 이어야).
    //   dataMap 제거 방식은 화면 재렌더가 되살려 변이가 안 걸렸다(2026-10-28). 평소 실행 무영향
    if (process.env.E6_MUTATE === '1') await p.evaluate(`(() => { const c = ${CTLX}; c.imeEnabled = true;
      const cut = e => { const t = e.target; const col = c.editRange ? c.columns[c.editRange.col] : null;
        if (t && t.classList && t.classList.contains('wj-grid-editor') && col && col.dataMap) e.stopImmediatePropagation(); };
      document.addEventListener('input', cut, true); document.addEventListener('keypress', cut, true); })()`);
    // ① 한글 IME
    if (!textCols.length) out.ime = { res: 'NA', ev: `${rowNm}에 직접 입력하는 문자 컬럼 없음` };
    else {
      const b = textCols.find(x => /REMARK|COMMENT|DESC|NOTE|MEMO|RMK/i.test(x)) || textCols[0];
      const cdp = await p.context().newCDPSession(p);
      await p.evaluate(`(() => { const c = ${CTLX}; const col = c.columns.getColumn(${JSON.stringify(b)}); if (c.activeEditor) c.finishEditing(true); c.select(${nr.row}, col.index); c.focus(); })()`);
      await p.waitForTimeout(300);
      const key229 = () => cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: 229, nativeVirtualKeyCode: 229, key: 'Process', code: '' });
      const syll = async (steps: string[], fin: string) => { for (const t of steps) { await key229(); await cdp.send('Input.imeSetComposition', { text: t, selectionStart: t.length, selectionEnd: t.length }); await p.waitForTimeout(120); } await cdp.send('Input.insertText', { text: fin }); await p.waitForTimeout(150); };
      const focus0 = await p.evaluate('(() => { const e = document.activeElement; return e ? e.tagName + (e.isContentEditable ? "[ce]" : "") + "." + String(e.className || "").slice(0, 30) : "none"; })()') as string;
      await syll(['ㅎ', '하', '한'], '한'); await syll(['ㄱ', '그', '글'], '글');
      const live = await p.evaluate(`(() => { const c = ${CTLX}; return c.activeEditor ? String(c.activeEditor.value) : null; })()`) as string | null;
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      const v = (await probe.value(p, nr.row, b)) ?? '';
      // 대조군 — 편집기를 연 상태에서 같은 조합을 넣는다. 여기서 '한글' 이 안 되면 모사 자체가 무효(ERROR, 판정 안 함)
      await p.evaluate(`(() => { const c = ${CTLX}; const col = c.columns.getColumn(${JSON.stringify(b)}); c.select(${nr.row}, col.index); c.focus(); c.startEditing(true, ${nr.row}, col.index); if (c.activeEditor) c.activeEditor.value = ''; })()`);
      await p.waitForTimeout(300);
      await syll(['ㅎ', '하', '한'], '한'); await syll(['ㄱ', '그', '글'], '글');
      await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      const vc = (await probe.value(p, nr.row, b)) ?? '';
      await cdp.detach().catch(() => undefined);
      const ok = v === '한글'; const ctrlOk = vc === '한글';
      out.ime = { res: !ctrlOk ? 'ERROR' : ok ? 'PASS' : 'NA',  // CDP IME 모사 ≠ OS IME — 불일치는 FAIL 이 아니라 수동 확인(2026-10-28 사용자 판정오류)
        ev: `${rowNm} ${b} 선택(편집기 닫힘·포커스 ${focus0}) → IME 조합 '한글' → 편집기 '${live ?? '(안 열림)'}' · 셀 값 '${v}'${ok ? '' : ' — 첫 타건에 조합 받을 입력칸 없음(실제 OS IME 에선 첫 글자가 영문으로 들어가는 원인)'}`
          + ` · 대조군(편집기 연 뒤 같은 조합) '${vc}'${ctrlOk ? ' = 모사 유효' : ' — 모사 무효(판정 불가)'} (CDP IME 모사 — OS IME 와 동일하지 않음)` };
    }
    // ② 콤보 자동완성
    if (!comboCols.length) out.auto = { res: 'NA', ev: `${rowNm}에 편집 가능한 콤보 컬럼 없음` };
    else {
      let done = false;
      // 시도 상한 12칸 — 기존행 프로브(Insert 없는 화면)는 일자별 콤보(D_*)가 수백 칸이라 전부 열면 시간 초과(2026-10-29 SCP0096 240s). 같은 후보 목록 칸은 1칸만
      const seenSig = new Set<string>(); let tried = 0;
      for (const b of comboCols) {
        if (tried >= 12) break;
        const sig = ((await probe.candidates(p, nr.row, b)) || []).join('|'); if (seenSig.has(sig)) continue; seenSig.add(sig); tried++;
        const opened = await probe.startEdit(p, nr.row, b); if (opened) await p.waitForTimeout(600);
        const cands = ((await probe.candidates(p, nr.row, b)) || []).filter(t => t && t.trim().length >= 3 && !/^(-|\/|ALL|Common)$/i.test(t.trim()));
        await probe.cancelEdit(p); await p.waitForTimeout(150);
        // 앞 글자가 후보 중 유일한 것 — 2글자 → 3글자 순
        let pickC = ''; let pre = '';
        for (const n of [2, 3]) { const c0 = cands.find(t => cands.filter(u => u.toLowerCase().startsWith(t.slice(0, n).toLowerCase())).length === 1 && t.length > n); if (c0) { pickC = c0; pre = c0.slice(0, n); break; } }
        if (!pickC) continue;
        await p.evaluate(`(() => { const c = ${CTLX}; const col = c.columns.getColumn(${JSON.stringify(b)}); c.select(${nr.row}, col.index); c.focus(); })()`);
        await p.waitForTimeout(200);
        await p.keyboard.type(pre, { delay: 120 }); await p.waitForTimeout(700);
        const live = await p.evaluate(`(() => { const c = ${CTLX}; return c.activeEditor ? String(c.activeEditor.value) : null; })()`) as string | null;
        await p.keyboard.press('Enter'); await p.waitForTimeout(400);
        const shown = await p.evaluate(`(() => { const c = ${CTLX}; const col = c.columns.getColumn(${JSON.stringify(b)}); return String(c.getCellData(${nr.row}, col.index, true) ?? ''); })()`) as string;
        // 자동완성 = 입력 도중 편집기에 후보가 채워지는 것(Enter 때 앞글자로 값을 찾아 넣는 확정 처리와 구별) — 편집기 실시간 값으로 판정
        const ok = live === pickC;
        out.auto = { res: ok ? 'PASS' : 'FAIL', ev: `${rowNm} ${b} 에 '${pre}' 입력 → 편집기 '${live ?? '(안 열림)'}' · Enter 후 셀 '${shown}' (기대 후보 '${pickC}')${ok ? '' : shown === pickC ? ' — 입력 중 자동완성 안 됨(Enter 확정 때만 후보로 바뀜)' : ' — 자동완성 안 됨'}` };
        done = true; break;
      }
      if (!done) out.auto = { res: 'NA', ev: `콤보 ${comboCols.length}칸(후보 목록 다른 ${tried}칸 시도: ${comboCols.slice(0, 6).join(',')}${comboCols.length > 6 ? ' …' : ''}) — 앞 2~3글자가 유일한 후보 없음(자동완성 판별 불가)` };
    }
    // ③ 2026-11-20 T500 붙여넣기 · 행 문구가 복사/붙여넣기를 말할 때만. 문자 칸 = 붙여넣은 값 그대로 · 콤보 칸 = 후보 값은 들어가고 후보 밖 값은 거부(DMF0049 '콤보는 후보 값만').
    //   붙여넣기 = 그리드 setClipString(Ctrl+V 와 같은 pastingCell 경로 · probe.pasteText). 저장하지 않는다(신규행·기존행 값은 화면 재진입으로 버려짐)
    const e6t = e6.map(x => `${x.target} ${x.expected}`).join(' ');
    const dispE6 = (row: number, b: string) => p.evaluate(`(() => { const c = ${CTLX}; const col = c && c.columns.getColumn(${JSON.stringify(b)}); return col ? String(c.getCellData(${row}, col.index, true) ?? '') : ''; })()`).catch(() => '') as Promise<string>;
    if (/붙여넣기|복사/.test(e6t)) {
      const parts: string[] = []; let bad = 0; let err = 0;
      if (textCols.length) {
        // 2026-11-25 T565(SCP0005 K3 V-8fd091cc "FROM_COUNTRY 에 'E2EPASTE1' 붙여넣기 → 'E2' · 미반영"): 시험 값 9자가 TO-BE 편집기 최대 길이(2자)를 넘어 잘린 값을 '미반영'으로 셌다.
        //   칸 최대 길이(그리드 컬럼 maxLength)를 읽어 길이 제한 없는 칸·긴 칸을 먼저 고르고, 시험 값은 그 길이 안에서 만든다. 최대 길이 자체가 AS-IS 와 맞는지는 이 행 대상 아님(칸 길이 사실 행이 따로 판정)
        const mlOf = async (bb: string) => p.evaluate(`(() => { const c = ${CTLX}; const col = c && c.columns.getColumn(${JSON.stringify(bb)}); const m = col ? Number(col.maxLength) : NaN; return m > 0 ? m : 0; })()`).catch(() => 0) as Promise<number>;
        /* 2026-11-25 T604(V-8fd091cc 'E2EPASTE1 → E2'): 그리드 컬럼 maxLength 가 0(편집기 쪽에서만 제한)이면 길이 제한 없는 칸으로 보고 2자 칸 FROM_COUNTRY 를 고른다 → 그리드 값이 0이면 AS-IS 칸 길이(asisfacts grid_columns_asis.csv max_length · SCM_MST_SHEET_COLUMNS)로 고르고, 붙여넣은 값이 앞 N자로 잘려 들어가면 '반영(길이 제한)'으로 본다. 칸 길이 자체의 AS-IS 일치는 이 행 대상 아님 */ const asisMl = (bb: string): number => { try { const fp = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'grid_columns_asis.csv'); if (!fs.existsSync(fp)) return 0; const r0 = parseCsv(fs.readFileSync(fp, 'utf8').replace(/^\uFEFF/, '')).find(z => String(z.column || '').toUpperCase() === bb.toUpperCase()); const m = Number(r0 ? r0.max_length : NaN); return m > 0 ? m : 0; } catch { return 0; } };
        const mls = await Promise.all(textCols.map(async x => [x, (await mlOf(x)) || asisMl(x)] as const)); const roomy = (m: number) => !m || m >= 9;
        const b = (mls.find(([x, m]) => roomy(m) && /REMARK|COMMENT|DESC|NOTE|MEMO|RMK/i.test(x)) || mls.find(([, m]) => roomy(m)) || [...mls].sort((a2, b2) => b2[1] - a2[1])[0])[0]; const ml = (mls.find(([x]) => x === b) || [b, 0])[1]; const v = ml && ml < 9 ? 'E2EPASTE1'.slice(-ml).replace(/^\d/, 'Z') : 'E2EPASTE1';
        const okP = await probe.pasteText(p, nr.row, b, v).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs();
        const got = await dispE6(nr.row, b); const cut = !!got && got.length < v.length && v.startsWith(got); const am = asisMl(b); if (!okP) err++; else if (got !== v && !cut) bad++;
        parts.push(`문자 칸 ${b}${ml ? `(최대 ${ml}자)` : '(최대 길이 없음)'} 에 '${v}' 붙여넣기 → '${got}'${!okP ? '(붙여넣기 실행 실패)' : got === v ? '' : cut ? ` · 앞 ${got.length}자로 잘려 반영(AS-IS 칸 길이 ${am || '미확인'}${am && am !== got.length ? ' · 길이 다름 = 칸 길이 행에서 판정' : ''} · T604)` : ' · 미반영'}`);
      }
      if (comboCols.length) {
        const b = comboCols[0]; const cur = await dispE6(nr.row, b);
        const cands = ((await probe.candidates(p, nr.row, b)) || []).map(t => (t || '').trim()).filter(t => t && !/^(-|\/)$/.test(t));
        const good = cands.find(t => t !== cur) || '';
        if (!good) { err++; parts.push(`콤보 칸 ${b} 후보 ${cands.length}개 · 바꿔 넣을 후보 없음`); }
        else {
          await probe.pasteText(p, nr.row, b, good).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); const g1 = await dispE6(nr.row, b);
          const badV = 'ZZ_E2E_NOT_IN_LIST'; await probe.pasteText(p, nr.row, b, badV).catch(() => false); await p.waitForTimeout(400); await nscm.clearDialogs(); const g2 = await dispE6(nr.row, b);
          if (g1 !== good || g2 === badV) bad++;
          parts.push(`콤보 칸 ${b} 후보 '${good}' 붙여넣기 → '${g1}'${g1 === good ? '' : ' · 후보 값 미반영'} · 후보 밖 '${badV}' 붙여넣기 → '${g2}'${g2 === badV ? ' · 후보 밖 값이 들어감' : '(거부)'}`);
        }
      }
      out.paste = { res: !textCols.length && !comboCols.length ? 'NA' : bad ? 'FAIL' : err ? 'ERROR' : 'PASS', ev: `${rowNm} ${parts.join(' · ') || '편집 가능한 문자·콤보 칸 없음'} (그리드 setClipString 붙여넣기)` };
    }
    // ④ T500 붙여넣기 병합 셀 · 행 문구가 병합을 말할 때만. 조회 결과의 병합 범위 중 편집 가능한 칸에 다른 값을 붙여넣어 값 반영·병합 유지(judgeMergeInput · H3 와 같은 기준)
    if (/병합/.test(e6t)) {
      /* 2026-11-25 T604(V-8fd091cc merge ERROR 'AS-IS 병합 호출 있음(SCP0005_DistributionRoutePopup.cs:182 siMain.SmartColMerge)'): 그 호출은 다른 창(팝업 클래스) 그리드다. 메인 그리드 대조는 메인 화면 파일(actions.csv 에서 행이 가장 많은 .cs · Designer 포함) 병합 호출만 센다 */ const actCnt = new Map<string, number>(); for (const a of ACTS) { const f = String(a.file || '').replace(/\.Designer\.cs$/i, '.cs'); if (f) actCnt.set(f, (actCnt.get(f) || 0) + 1); } const mainF = [...actCnt.entries()].sort((u, w) => w[1] - u[1])[0]?.[0] || ''; const isMainF = (a: Record<string, string>) => !mainF || String(a.file || '').replace(/\.Designer\.cs$/i, '.cs') === mainF; const mergeAll = ACTS.filter(a => /Merge|AddSpanCell/i.test(String(a.target || ''))); const mergeOther = mergeAll.filter(a => !isMainF(a)).map(a => `${a.class || ''} ${String(a.file || '').split(/[\\/]/).pop()}:${a.line} ${a.target}`);
      const asisMerge = mergeAll.filter(isMainF).map(a => `${String(a.file || '').split(/[\/]/).pop()}:${a.line} ${a.target}`);
      const ranges = await p.evaluate(`(() => { const c = ${CTLX}; if (!c) return []; const o = []; const seen = new Set(); const N = Math.min(c.rows.length, 300); for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i]; if (!x.binding || x.visible === false || /^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) continue; for (let r = 0; r < N; r++) { const d = c.rows[r].dataItem; if (d && d.CRUD_TYPE === 'I') continue; const m = c.getMergedRange(c.cells, r, i); if (m && m.rowSpan > 1 && m.row === r && !seen.has(i)) { seen.add(i); o.push({ b: String(x.binding), row: r, span: m.rowSpan, map: !!x.dataMap, num: x.dataType === 2 }); break; } } } return o; })()`).catch(() => []) as { b: string; row: number; span: number; map: boolean; num: boolean }[];
      let q: (typeof ranges)[number] | null = null; for (const z of ranges.slice(0, 20)) { if (await probe.editable(p, z.row, z.b)) { q = z; break; } }
      if (!ranges.length) out.merge = asisMerge.length ? { res: 'ERROR', ev: `조회 결과(기존행)에 병합 범위 없음 · AS-IS 병합 호출 있음(${asisMerge.slice(0, 2).join(', ')}) · 병합 재료 없음` } : { res: 'NA', ev: `조회 결과에 병합 범위 없음 · AS-IS 메인 화면(${mainF.split(/[\\/]/).pop() || '-'}) 병합 호출 0건(actions.csv)${mergeOther.length ? ` · 병합 호출은 다른 창에만 ${mergeOther.length}건(${mergeOther.slice(0, 2).join(', ')}) = 메인 그리드 대상 아님` : ''} · 병합 셀 대상 아님(T604)` };
      else if (!q) out.merge = { res: 'NA', ev: `병합 칸 ${ranges.map(z => z.b).slice(0, 5).join(',')} 전부 편집 불가 · 붙여넣기 대상 아님${asisMerge.length ? ` · AS-IS ${asisMerge[0]}` : ''}` };
      else {
        const before = await dispE6(q.row, q.b);
        const want = q.map ? (((await probe.candidates(p, q.row, q.b)) || []).map(t => (t || '').trim()).find(t => t && t !== before) || '') : q.num ? String((Number(before.replace(/,/g, '')) || 0) + 1) : `${before}X`;
        const span0 = q.span;
        if (!want) out.merge = { res: 'ERROR', ev: `${q.b} 병합 칸 · 바꿔 넣을 다른 후보 없음` };
        else {
          const okP = await probe.pasteText(p, q.row, q.b, want).catch(() => false); await p.waitForTimeout(500); await nscm.clearDialogs();
          const after = await dispE6(q.row, q.b); const span1 = await p.evaluate(`(() => { const c = ${CTLX}; const col = c && c.columns.getColumn(${JSON.stringify(q.b)}); if (!col) return 0; const m = c.getMergedRange(c.cells, ${q.row}, col.index); return m ? m.rowSpan : 1; })()`).catch(() => 0) as number;
          const j = judgeMergeInput({ how: '붙여넣기', b: q.b, opened: okP, want, before, after, span0, span1 });
          out.merge = { res: j.result as Res['result'], ev: `${j.why}${asisMerge.length ? ` · AS-IS ${asisMerge[0]}` : ''}` };
        }
      }
    }
    const all = Object.entries(out).map(([k, v]) => `${k} ${v.res}: ${v.ev}`).join(' | ');
    for (const x of e6) {
      const t = `${x.target} ${x.expected}`;
      const keys = [/한글|IME|첫 글자/.test(t) && 'ime', /자동완성|auto/i.test(t) && 'auto', /복사|붙여넣기/.test(t) && out.paste && 'paste', /병합/.test(t) && out.merge && 'merge'].filter(Boolean) as string[];
      // 2026-11-10 T183(SCP0033 7번 허위 FAIL): 결함·일반화 행이 IME·자동완성 어느 쪽도 말하지 않으면(예 GAPPI-7 '드래그 선택 후 Delete') 이 프로브가 재는 대상이 아니다 —
      //   종전엔 측정 전부(ime+auto)를 갖다 붙여 자동완성 FAIL 을 드래그 삭제 결함에 상속했다. 전용 검사(' 텍스트 부분 선택 삭제' 행)·judge 상속에 맡긴다
      if (!keys.length && x.source !== 'RULE_SCREEN') continue;
      const use = keys.length && x.source !== 'RULE_SCREEN' ? keys : Object.keys(out).filter(k => k === 'ime' || k === 'auto');  // T500 붙여넣기·병합은 그 항목을 말하는 행에만
      const vs = use.map(k => out[k] || { res: 'ERROR' as Res['result'], ev: `${k} 미실행` });
      let res: Res['result'] = vs.some(v => v.res === 'FAIL') ? 'FAIL' : vs.some(v => v.res === 'ERROR') ? 'ERROR' : vs.every(v => v.res === 'NA') ? 'NA' : 'PASS';
      const rest = [/복사|붙여넣기/.test(t) && !out.paste && '복사/붙여넣기(K3·F3 행)', /병합/.test(t) && !out.merge && '붙여넣기 병합 셀(H3 행)'].filter(Boolean);
      if (res === 'PASS' && rest.length && x.source !== 'RULE_SCREEN') res = '판정필요';
      put(x.row_id, res, use.map((k, i) => `${k} ${vs[i].res}: ${vs[i].ev}`).join(' | ') + (rest.length ? ` · 미포함: ${rest.join(', ')}` : '') + (x.source === 'RULE_SCREEN' ? '' : ` [전체: ${all.slice(0, 200)}]`));
    }
  });

  // B7 기준 데이터 변경 후 후보 갱신(2026-10-28) — 단위테스트 결함 DMF0004(저장한 Sales Site 가 조회조건에 안 보임)·DMF0005(Team 저장 후 재바인딩)·
  //   DMF0004 LOOKUP 신규 End Customer · DMF0082/DMF0003 SSPM DEPT 변경 재조회 의 같은 유형.
  //   (a) 자기 저장 → 콤보 = b7_check.py 정적 대조(Doc/verify/<ID>/b7_check.json) 결과를 그대로 싣는다
  //   (b) 외부 변경 → 재진입 = 탭을 닫고 SPA 안에서 다시 열 때 admin/combo 재조회 실측(캐시로만 그리면 그 사이 바뀐 마스터가 안 보인다)
  //       '재조회' 문구 행 = 조회 버튼 때 후보 재조회 여부도 실측 — 기대는 AS-IS 바인딩 시점(조회 메서드에서 재바인딩하면 조회 때도 받아야, 초기화만이면 재진입 기준)
  test('후보 갱신(B7) — 저장→콤보 원천 대조(a)·재진입/재조회 시 콤보 재조회(b)', async ({ nscm }) => {
    if (NO_SAVE) { for (const x of pick(z => z.rule_id === 'B7' && !['GENERAL', 'DEFECT', 'CONFIRMED'].includes(z.source))) put(x.row_id, 'ERROR', NO_SAVE_WHY); return; }
    test.setTimeout(240_000);
    const p = nscm.page;
    const b7 = pick(x => x.rule_id === 'B7');
    if (!b7.length) return;
    const st = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'b7_check.json'), 'utf8')).a as { verdict: Res['result'] | '판정필요'; note: string }; } catch { return null; } })();
    const SRC_P = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'combo_src.csv');
    const srcRows = fs.existsSync(SRC_P) ? parseCsv(fs.readFileSync(SRC_P, 'utf8')) : [];
    const asisOnSearch = srcRows.filter(x => /Search|Find|Retrieve|Query/i.test(x.method || '') && !/^Init|Load/i.test(x.method || '')).map(x => `${x.target}@${x.method}`);
    const comboHits: string[] = [];
    p.on('response', rsp => { if (/\/admin\/combo/i.test(rsp.url())) comboHits.push(rsp.url()); });
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of b7) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await p.waitForTimeout(2_500);
    const nOpen = comboHits.length;
    // 재조회(조회 버튼) 때 콤보 재조회
    let k0 = comboHits.length; await nscm.search(); await p.waitForTimeout(1_500); await nscm.clearDialogs();
    const nSearch = comboHits.length - k0;
    // 재진입 — 이 화면 탭 닫기 → SPA 라우팅으로 다시 열기(page.goto 는 앱을 새로 띄워 메모리 캐시까지 버리므로 사용자 재진입과 다르다)
    const tab = p.locator('button[class*="_tab_"]').filter({ has: p.locator('[class*="closeBtn"], [class*="_close"]') }).last();
    const closeBtn = tab.locator('[class*="closeBtn"], [class*="_close"]').first();
    let reopenHow = '';
    if (process.env.B7_MUTATE === '1') await p.route(/\/admin\/combo/i, rt => rt.abort());  // 변이 시험: 재진입 콤보 요청 차단 → FAIL 이어야
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(800); await nscm.clearDialogs();
      k0 = comboHits.length;
      await p.evaluate(`(() => { history.pushState({}, '', '/view/${ID}'); window.dispatchEvent(new PopStateEvent('popstate')); })()`);
      let navs = 0; const onNav = (f: import('@playwright/test').Frame) => { if (f === p.mainFrame()) navs++; }; p.on('framenavigated', onNav);
      const how = await nscm.activateScreenTab(ID); await p.waitForTimeout(2_500); p.off('framenavigated', onNav);
      // 'regoto' = 같은 URL 로 페이지를 다시 띄움(앱 재시작 → 메모리 캐시 소멸) — 사용자 재진입과 달라 증거로 쓰지 않는다
      reopenHow = how === 'regoto' ? 'goto 재로딩(SPA 재진입 아님)' : `SPA 재진입(${how})`;
    }
    const nReopen = reopenHow ? comboHits.length - k0 : -1;
    const bRes: Res['result'] = nReopen < 0 || /재로딩/.test(reopenHow) ? '판정필요' : nReopen > 0 ? 'PASS' : 'FAIL';
    const bEv = nReopen < 0 ? '탭 닫기 버튼 없음 — 재진입 실측 불가' : `탭 닫고 ${reopenHow} → admin/combo ${nReopen}건${nReopen > 0 ? ' 재조회(새 마스터 반영 경로 있음)' : ' — 캐시로만 그림(그 사이 바뀐 마스터 미반영)'} · 최초 진입 ${nOpen}건`;
    const sNeed = asisOnSearch.length > 0;
    const sRes: Res['result'] = sNeed ? (nSearch > 0 ? 'PASS' : 'FAIL') : bRes;
    const sEv = `조회 버튼 → admin/combo ${nSearch}건 · AS-IS 조회 때 재바인딩 ${sNeed ? asisOnSearch.slice(0, 4).join(',') : '없음(초기화 때만 바인딩 — 재진입 기준으로 판정)'}`;
    const aRes = (st?.verdict || '판정필요') as Res['result']; const aEv = `(a) ${st ? st.note : 'b7_check.json 없음 — 정적 대조 미실행'}`;
    for (const x of b7) {
      const t = `${x.target} ${x.condition} ${x.expected}`;
      const parts: { res: Res['result']; ev: string }[] = [];
      if (/저장/.test(t) || (x.source === 'SEARCH' && st && st.verdict !== 'NA')) parts.push({ res: aRes, ev: aEv });  // 조회조건 행 = 저장이 원천을 바꾸는 화면이면 (a) 도 함께
      if (/재조회/.test(t)) parts.push({ res: sRes, ev: `(b-재조회) ${sEv}` });
      if (/재오픈|재진입|LOOKUP|신규 등록|변경 후|SSPM/i.test(t) || !parts.length) parts.push({ res: bRes, ev: `(b-재진입) ${bEv}` });
      const live = parts.filter(v => v.res !== 'NA');
      const res: Res['result'] = !live.length ? 'NA' : live.some(v => v.res === 'FAIL') ? 'FAIL' : live.some(v => v.res === 'ERROR') ? 'ERROR' : live.some(v => v.res === '판정필요') ? '판정필요' : 'PASS';
      put(x.row_id, res, parts.map(v => `${v.res}: ${v.ev}`).join(' | '));
    }
  });

  test('조회조건 콤보 후보 품질(B1·B2)', async ({ nscm }) => {
    test.setTimeout(900_000); // G1 이 조건마다 화면을 새로 열고 2회 조회한다
    const p = nscm.page;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) return;
    await nscm.expandSearchArea();
    // 조건별로 한 번만 열어 B1·B2·G2 를 함께 판정(같은 칸을 다시 찾다가 SELECT ALL 이후 상태 변화로 실패하던 문제)
    const seenTarget = new Set<string>();
    for (const x0 of pick(x => x.source === 'SEARCH' && x.rule_id === 'B1')) {
      if (seenTarget.has(x0.target)) continue; seenTarget.add(x0.target);
      const b2 = pick(y => y.source === 'SEARCH' && y.rule_id === 'B2' && y.target === x0.target)[0];
      const x = x0;
      const name = x.target.replace(/^조회조건\s*/, '');
      // 라벨은 끝의 '.'·'*' 를 허용(예 기준 'Div' ↔ 화면 'Div.') — 조회조건 영역(SearchArea) 안에서만 찾는다(그리드 헤더 오인 방지)
      const fb = await findSearchBox(nscm, p, name);
      if (!fb.box) { put(x.row_id, '판정필요', fb.why); continue; }
      const box = fb.box;
      if (!(await box.isVisible().catch(() => false))) { put(x.row_id, '판정필요', `'${name}' 콤보박스 아님(텍스트/팝업형)`); continue; }
      const sel = await selectedOf(box); // 열기 전 선택 표시(초기 상태)
      const popper = p.locator('.MuiAutocomplete-popper');
      await p.keyboard.press('Escape'); await popper.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
      await box.click({ timeout: 5_000 }).catch(() => undefined); await popper.first().waitFor({ state: 'visible', timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(400);
      const raw = await dropdownOptions(p);
      // 다중선택 여부는 목록이 열려 있을 때 읽는다(닫은 뒤 세면 항상 false — 2026-10-23 B6 오탐 8건)
      const isMultiOpen = await p.evaluate(() => [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')].length > 0);
      await p.keyboard.press('Escape'); await popper.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
      if (raw == null) { put(x.row_id, 'ERROR', `'${name}' 드롭다운 목록이 열리지 않음 — 판정 불가`); continue; }
      const opts = raw.map(s => s.trim());
      RT.search[name] = { label: fb.labText, opts, multi: isMultiOpen, sel }; // W1 덤프(표시 순서 그대로 · 열기 전 선택 표시)
      addCombos(nscm.combos);
      // ALL·다중선택 사양(B6) — 기준: SCP·SSP 기준표 '선택/다중·ALL버튼' 또는 AS-IS 컨트롤(UsrCheckedList=다중 · UsrCombo=단일)
      const b6 = pick(y => y.source === 'SEARCH' && y.rule_id === 'B6' && y.target === x0.target)[0];
      if (b6) {
        const isMulti = isMultiOpen;
        const hasAll = opts.some(o => /^(SELECT ALL|ALL|전체)$/i.test(o));
        const tag = (/\[순서[^\]]*\]/.exec(b6.expected) || [''])[0];           // SCP·SSP 기준표 표기
        // 2026-11-10 T181(SCP0033 4번 허위 FAIL): 기준표(Excel) 'Div 선택/단일' 을 AS-IS 원문 컨트롤 UsrCheckedList(다중 체크 · Designer.cs:39)보다 앞세워 FAIL.
        //   AS-IS 직접 비교 1순위(W8) — plan 필드의 AS-IS 컨트롤명(asis) → controls.csv 형식이 있으면 그것이 기대, 기준표는 원문이 없을 때만
        const ctlSrc = (() => { try { const pl = JSON.parse(fs.readFileSync(path.join(ROOT, 'Doc', 'e2e', 'specs', `${ID}.plan.json`), 'utf8')) as { fields?: { label?: string; labels?: string[]; asis?: string }[] }; const nk = (s: string) => s.replace(/[.*\s]/g, '').toLowerCase(); const f = (pl.fields || []).find(z => [z.label || '', ...(z.labels || [])].some(l => nk(l) === nk(name))); if (!f || !f.asis) return ''; const cp2 = path.join(ROOT, 'Doc', 'asisfacts', 'screens', ID, 'controls.csv'); if (!fs.existsSync(cp2)) return ''; const c = parseCsv(fs.readFileSync(cp2, 'utf8').replace(/^﻿/, '')).find(z => z.name === f.asis && String(z.variant || 'current') !== 'legacy'); return c ? String(c.type || '').split('.').pop() || '' : ''; } catch { return ''; } })();
        const ctl = /^Usr(CheckedList|Combo)$/.test(ctlSrc) ? ctlSrc : ((/\((Usr\w+)\)/.exec(b6.asis_ref) || [])[1] || '');             // DM: AS-IS 조회조건 패널 컨트롤
        const srcWins = /^Usr(CheckedList|Combo)$/.test(ctlSrc);
        const wantMulti = srcWins ? ctl === 'UsrCheckedList' : (/\/다중/.test(tag) || ctl === 'UsrCheckedList' ? true : (/\/단일/.test(tag) || ctl === 'UsrCombo' ? false : null));
        const wantAll = srcWins ? ctl === 'UsrCheckedList' || /ALL/.test(tag) : (/ALL/.test(tag) || ctl === 'UsrCheckedList');
        const srcNote = srcWins && ((/\/단일/.test(tag) && ctl === 'UsrCheckedList') || (/\/다중/.test(tag) && ctl === 'UsrCombo')) ? ` · 기준표 '${tag}' ↔ AS-IS 원문 ${ctl} — AS-IS 원문 우선(T181)` : (srcWins ? ` · 기대 원천 AS-IS 원문 ${ctl}` : '');
        if (wantMulti == null) put(b6.row_id, '판정필요', `조회조건 ${name} 사양 기준 없음 — 화면 다중=${isMulti} · ALL=${hasAll}`);
        else put(b6.row_id, isMulti === wantMulti && (!wantAll || hasAll) ? 'PASS' : 'FAIL', `조회조건 ${name}: 다중선택 기대 ${wantMulti}/화면 ${isMulti} · ALL 기대 ${wantAll}/화면 ${hasAll}${srcNote}`);
      }
      // Select ALL 로 전체 선택 상태에 도달 가능한지(G2, 고객 #20) — 다중선택(체크박스) 콤보만. 최대 2회 클릭(전체→해제→전체)
      const g2 = pick(y => y.source === 'SEARCH' && y.rule_id === 'G2' && y.target === x.target)[0];
      if (g2 && opts.some(o => /^SELECT ALL$/i.test(o))) {
        await box.click({ timeout: 5_000 }).catch(() => undefined); await popper.first().waitFor({ state: 'visible', timeout: 5_000 }).catch(() => undefined);
        const state = () => p.evaluate(() => { const lis = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"]')].filter(e => (e as HTMLElement).getBoundingClientRect().height > 0);
          const items = lis.filter(e => !/^SELECT ALL$/i.test((e as HTMLElement).innerText.trim())); return { n: items.length, on: items.filter(e => (e.querySelector('input[type="checkbox"]') as HTMLInputElement | null)?.checked).length }; });
        const seq: string[] = []; let all = false;
        for (let k = 0; k < 2 && !all; k++) {
          await p.locator('.MuiAutocomplete-popper li[role="option"]').filter({ hasText: /^\s*SELECT ALL\s*$/i }).first().click({ timeout: 3_000 }).catch(() => undefined);
          await p.waitForTimeout(400); const s = await state(); seq.push(`클릭${k + 1}: ${s.on}/${s.n} 선택`); all = s.n > 0 && s.on === s.n;
        }
        put(g2.row_id, all ? 'PASS' : 'FAIL', `조회조건 ${name} SELECT ALL — ${seq.join(' → ')}${all ? '' : ' — 전체 선택 상태에 도달 못함'}`);
        await p.keyboard.press('Escape'); await popper.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
      }
      const q = probe.comboQuality(opts.filter(o => !/^(ALL|Select All|전체)$/i.test(o)));
      put(x.row_id, q.count === 0 || q.blanks ? 'FAIL' : 'PASS', `조회조건 ${name} 후보 ${q.count}건 · 빈 항목 ${q.blanks}`);
      if (b2) put(b2.row_id, q.dups.length ? 'FAIL' : 'PASS', `조회조건 ${name} 후보 ${q.count}건 · 중복 ${q.dups.length ? q.dups.slice(0, 8).join(', ') : '0'}`);
    }
    // 조회조건 결과 반영(G1) — 다중선택 조건에서 '기본 조회 결과에 실제로 있는 값' 1개만 고르고 조회 → 같은 이름 컬럼 값이 모두 그 값이어야 한다
    //   (첫 항목을 고르면 0건이 잦았다 — 2026-10-23). 조건마다 화면을 새로 열어 서로 영향이 없게 한다
    let zeroBase = false;  // 2026-10-29: 기본 조회가 0행이면 같은 기본 조회를 조건마다 반복(각 120s 대기)하지 않는다 — SCP0111 B1·B2 15분 타임아웃(기본 조회 0행 × 6조건 × 부하)
    for (const x of pick(y => y.source === 'SEARCH' && y.rule_id === 'G1').sort((u, w) => Number(/Team|Customer|Site/i.test(w.target)) - Number(/Team|Customer|Site/i.test(u.target))).slice(0, 6)) {
      const name = x.target.replace(/^조회조건\s*/, '');
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await nscm.openScreen(ID); await nscm.expandSearchArea();
      // 2026-11-18 SCP0111 V-3ad49759·V-3c97177e: 텍스트·팝업·기간 칸은 콤보 시험 대상 아님 — 이 시험이 상위 요소의 다른 칸 콤보를 잡아 '단일선택 콤보'·'결과 컬럼 없음' 판정필요를 쓰고,
      //   그 칸을 재는 텍스트 시험(G8·G9 · EG255 값 입력 조회)·@trace 기간 실측 결과를 실행 순서에 따라 덮었다 → 칸 종류를 먼저 보고 맡긴다(여기서 판정 안 씀)
      { const kb = await findCondAny(nscm, [name, ...name.split(/\s*\/\s*/)], `g1k_${x.row_id}`).catch(() => null); if (kb && ['text', 'popup', 'period'].includes(kb.kind)) continue; }
      if (zeroBase) { put(x.row_id, 'ERROR', `[측정 전제 미충족] 기본·대안 조회 결과 0행(앞 조건에서 확인 — 같은 조회를 반복하지 않음)`); continue; }  /* VMO 20261126130851_SELF */
      await nscm.search(); let n0 = await probe.waitRows(p); await nscm.clearDialogs();
      if (n0 <= 0) { const er = await ensureRows(nscm, 3, ID).catch(() => ({ via: '대안 조회 실패' })); n0 = await probe.rowCount(p).catch(() => 0); console.log(`[ensureRows] G1 기본 조회 0행 → ${er.via} · ${n0}행`); }  // VMO 20261126130851_SELF(R237)
      if (n0 <= 0) { zeroBase = true; put(x.row_id, 'ERROR', `[측정 전제 미충족] Division·기간 대안 조회 뒤에도 결과 0행 — 조건 반영을 판정할 재료 없음`); continue; }
      await p.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined);
      // 본 조회 시트 = 기본 조회 응답 중 행이 가장 많은 시트(보조 조회와 구분)
      const mainSheet = [...nscm.calls].filter(c => /SEARCH/i.test(c.btn) && String(c.menu || '').toUpperCase() === ID.toUpperCase()).sort((a, c) => (c.rows || 0) - (a.rows || 0))[0]?.sheet || ''; /* T221 화면 자기 메뉴 호출만 */
      const b = await probe.bindingByHeader(p, name);
      if (!b) { put(x.row_id, '판정필요', `'${name}' 과 같은 이름의 결과 컬럼 없음 — 조건 ↔ 컬럼 대응 확인 필요`); continue; }
      const base = ((await probe.columnValues(p, b)) || []).filter(Boolean);
      if (!base.length) { put(x.row_id, '판정필요', `기본 조회 결과 0행 또는 '${b}' 값 없음`); continue; }
      const freq = new Map<string, number>(); for (const v of base) freq.set(v, (freq.get(v) || 0) + 1);
      const target = [...freq.entries()].sort((a, c) => a[1] - c[1])[0][0]; // 가장 적은 값 = 다른 값과 섞여 있으면 거르는지 드러남
      const area = (await nscm.visibleFirst(p.locator('[class*="searchArea"], [class*="SearchArea"]'))) || p.locator('body');
      const lab = await nscm.visibleFirst(area.getByText(new RegExp(`^\\s*\\*?\\s*${esc}\\s*\\.?\\s*\\*?\\s*$`, 'i')));
      const box = lab ? lab.locator('xpath=ancestor::*[.//*[@role="combobox"]][1]').locator('[role="combobox"]').first() : null;
      if (!box || !(await box.isVisible().catch(() => false))) { put(x.row_id, '판정필요', `조회조건 '${name}' 콤보 아님 또는 미발견 — 텍스트·팝업 조건 프로브 필요`); continue; }
      const popper = p.locator('.MuiAutocomplete-popper');
      await box.click({ timeout: 5_000 }).catch(() => undefined); await popper.first().waitFor({ state: 'visible', timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(300);
      const isMulti = await p.evaluate(() => [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')].length > 0);
      if (!isMulti) { await p.keyboard.press('Escape'); put(x.row_id, '판정필요', `'${name}' 단일선택 콤보 — 단일 조건 프로브 미구현`); continue; }
      // 검색창(data-dropdown-search)에 값을 넣어 항목을 좁힌 뒤 고른다(가상 목록이라 스크롤 없이 찾기 위함)
      const search = p.locator('.MuiAutocomplete-popper [data-dropdown-search]');
      const lis = p.locator('.MuiAutocomplete-popper li[role="option"]');
      const allChecked = await p.evaluate(() => { const c = [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"] input[type="checkbox"]')] as HTMLInputElement[]; return c.length > 0 && c.every(i => i.checked); });
      if (allChecked && /^SELECT ALL$/i.test(((await lis.first().innerText().catch(() => '')) || '').trim())) { await lis.first().click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(300); }
      // 결과 컬럼 값은 코드(OPMZ_PLAN_GR_ID='PG0002')인데 조건 후보는 명칭('E161A')으로 표시된다 — 콤보 응답(CODE→NAME)으로 환산한 명칭도 후보 대조에 쓴다
      //   (2026-11-06 SCP0127 G1 허위 FAIL: 코드 'PG0002' 를 명칭 후보에서 찾아 '후보에 없음' — 검사기 결함 T114)
      const names = [...new Set(nscm.combos.flatMap(cb => (cb.rows || []).filter(rw => rw.c === target).map(rw => rw.v)).filter(Boolean))];
      const wants = [target, ...names];
      if (await search.isVisible().catch(() => false)) { await search.fill(names[0] || target); await p.waitForTimeout(500); }
      const texts = (await lis.allInnerTexts().catch(() => [] as string[])).map(t => t.trim());
      const idx = texts.findIndex(t => wants.some(w => t === w || t.split(/\s+/)[0] === w || t.startsWith(w + ' ')));
      if (idx < 0) { await p.keyboard.press('Escape'); put(x.row_id, 'FAIL', `결과에 있는 '${b}'='${target}'${names.length ? `(명칭 ${names.slice(0, 3).join('/')})` : '(콤보 응답에 코드→명칭 없음)'} 이 조회조건 '${name}' 후보 ${texts.length}건에 없음 — 조건 후보와 결과 불일치`); continue; }
      const optText = texts[idx];
      await lis.nth(idx).click({ timeout: 3_000 }).catch(() => undefined); await p.waitForTimeout(400);
      const checked = await p.evaluate(() => [...document.querySelectorAll('.MuiAutocomplete-popper li[role="option"]')]
        .filter(li => (li.querySelector('input[type="checkbox"]') as HTMLInputElement | null)?.checked).map(li => (li as HTMLElement).innerText.trim()));
      await p.keyboard.press('Escape'); await popper.first().waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
      const before = nscm.calls.length;
      await nscm.search();
      // 보조 조회(예 countryCity)가 먼저 응답한다 — 선택값이 담긴 조회 요청의 응답이 올 때까지(최대 120s) 기다린다(2026-10-23 오탐: 보조 응답 직후 결과를 읽음)
      const hasSel = () => nscm.calls.slice(before).some(c => (mainSheet && c.sheet === mainSheet) || `${c.body || ''} ${decodeURIComponent(c.url || '')}`.includes(target));
      for (const t0 = Date.now(); !hasSel() && Date.now() - t0 < 120_000;) await p.waitForTimeout(500);  // 시간 상한 120s(2026-10-29)
      await p.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined);
      // 호출 기록은 응답 헤더 시점 — 그리드가 다시 그려질 때까지(행 >0, 최대 60s) 기다린 뒤 읽는다. 진짜 0건이면 60s 후 0 으로 판정
      for (let k = 0; k < 120 && (await probe.rowCount(p)) <= 0; k++) await p.waitForTimeout(500);
      await p.waitForTimeout(800); await nscm.clearDialogs();
      const vals = ((await probe.columnValues(p, b)) || []);
      const body = nscm.calls.slice(before).map(c => `${c.body || ''} ${decodeURIComponent(c.url || '')}`).join(' ');
      // 선택 확인 = 체크된 항목이 정확히 그 1개 + 본 조회 요청이 실제로 나감(값이 코드로 환산돼 문구가 요청에 없을 수 있음 — RAIL→코드)
      const mainSent = nscm.calls.slice(before).some(c => mainSheet && c.sheet === mainSheet);
      // 'SELECT ALL' 은 머리 항목(전체 선택 토글)이라 선택 항목 수에 넣지 않는다 — 2026-11-06 SCP0127 Plan Group: 체크 [SELECT ALL, E161A]·요청에 코드 있음·결과 1행인데 '선택 확인 실패(도구)' 판정필요
      const checkedItems = checked.filter(t => !/^(SELECT ALL|ALL|전체)$/i.test(t));
      const selOk = checkedItems.length === 1 && checkedItems[0] === optText && (body.includes(target) || mainSent);
      if (!selOk) { put(x.row_id, '판정필요', `선택 확인 실패(도구) — 체크된 항목 [${checked.slice(0, 4).join(', ')}] · 조회 요청에 '${target}' ${body.includes(target) ? '있음' : '없음'} · 결과 ${vals.length}행 · 요청 ${nscm.calls.slice(before).map(c => c.sheet + '/' + c.btn + ' ' + (c.body || '').slice(0, 120)).join(' | ') || '(캡처 없음)'}`); continue; }
      if (!vals.length) { put(x.row_id, 'FAIL', `'${name}'='${optText}' 만 선택(요청 본문 확인)해 조회했는데 0행 — 기본 조회에는 이 값 ${freq.get(target)}행이 있었음`); continue; }
      const ok = (v: string) => v === target || v === optText || optText.startsWith(v + ' ');
      const bad = [...new Set(vals.filter(v => !ok(v)))];
      if (bad.length) { put(x.row_id, 'FAIL', `'${name}'='${optText}' 조회 → ${b} ${vals.length}행 중 조건 밖 값 ${bad.length}종: ${bad.slice(0, 6).join(', ')} — 조회조건이 결과에 반영되지 않음 (기본 조회 ${freq.get(target)}행)`); continue; }
      const rg = judgeCondRange({ base: freq.get(target) || 0, cond: vals.length, label: `'${name}'='${optText}'` }); put(x.row_id, rg.result, `${rg.why} · ${b} 전부 조건 일치`);
    }
  });
  // ── 2026-10-30 SSP45 공통요건 7·8·13·14 → G8(대소문자 무시)·G9(콤마 다중값): 텍스트 조회조건에 기본 결과의 실제 값을 대소문자 반전 / 'a,b' 로 넣어 조회하고 같은 이름 결과 컬럼으로 대조
  test('조회조건 텍스트 — 대소문자 무시(G8)·콤마 다중값(G9)', async ({ nscm }) => {
    test.setTimeout(600_000);
    const p = nscm.page;
    // 2026-11-20 T497(SCP0028 V-db17a330 G2 '조회조건 Model' 미실행): G2(ALL·다중 선택/콤마 다중 입력)는 콤보면 _trace G1 멀티선택이 재지만 텍스트 칸은 아무 시험도 재지 않았다.
    //   텍스트(팝업 겸용 포함) 칸의 G2 = 콤마 다중 입력(G9 와 같은 측정) → 이 시험이 G2 행도 받는다. 텍스트 칸으로 확인된 뒤에만 G2 를 쓴다(콤보면 손대지 않음)
    const xs = pick(x => x.source === 'SEARCH' && (x.rule_id === 'G8' || x.rule_id === 'G9' || x.rule_id === 'G2'));
    const likes = pick(x => x.source === 'RULE_SCREEN' && / 텍스트 부분일치 /.test(x.target));  // T815 부분일치 행만 골라 다시 재는 경우
    if (!xs.length && !likes.length) return;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of [...xs, ...likes]) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await nscm.expandSearchArea();
    await nscm.search(); let n0 = await probe.waitRows(p); await nscm.clearDialogs();
    if (n0 <= 0) { const er = await ensureRows(nscm, 3, ID).catch(() => ({ rows: 0, via: '대안 조회 실패' })); n0 = er.rows; console.log(`[ensureRows] ${er.via}`); }  // 2026-12-02 T791 기본 조회 0행이면 행이 나오는 조건으로
    if (n0 <= 0) { for (const x of xs) put(x.row_id, 'ERROR', '기본 조회 결과 0행 — 텍스트 조건 검사 재료 없음(측정 실패)'); return; }
    const nameOf = (x: Record<string, string>) => x.target.replace(/^조회조건\s*/, '').trim();
    const names = [...new Set([...xs.map(nameOf), ...likes.map(x => (/ 텍스트 부분일치 (.+)$/.exec(x.target) || [])[1] || '').filter(Boolean)])];
    const ci = (s: string) => s.replace(/\s+/g, ' ').trim().toUpperCase();
    const swap = (s: string) => s.replace(/[A-Za-z]/g, ch => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()));
    let prevInput: import('@playwright/test').Locator | null = null;
    for (const name of names) {
      // 앞 조건의 입력·좁혀진 결과를 지운다 — 남으면 다음 조건의 재료 값이 줄어 측정이 안 된다(2026-11-01 DMF0005 Owner)
      if (prevInput) { await prevInput.fill('').catch(() => undefined); await nscm.search(); await probe.waitRows(p, 30_000).catch(() => undefined); await nscm.clearDialogs(); prevInput = null; }
      const rowsOf = (rid: string) => xs.filter(x => x.rule_id === rid && nameOf(x) === name);
      const putAll = (rid: string, res: Res['result'], ev: string) => { for (const x of rowsOf(rid)) put(x.row_id, res, ev); };
      const putBoth = (res: Res['result'], ev: string) => { putAll('G8', res, ev); putAll('G9', res, ev); };
      const putTxt = (res: Res['result'], ev: string) => { putBoth(res, ev); putAll('G2', res, ev); };  // T497 텍스트 칸 확인 뒤 G2 포함
      const putG9 = (res: Res['result'], ev: string) => { putAll('G9', res, ev); putAll('G2', res, `[텍스트 칸 콤마 다중 입력 · T497] ${ev}`); };
      const area = (await nscm.visibleFirst(p.locator('[class*="searchArea"], [class*="SearchArea"]'))) || p.locator('body');
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let lab = await nscm.visibleFirst(area.getByText(new RegExp(`^\\s*\\*?\\s*${esc}\\s*\\.?\\s*\\*?\\s*$`, 'i')));
      // 2026-11-20 T442(SCP0028 G8·G9 V-93e5a09c·V-ed2ee896 '입력값이 조회 요청 본문에 실리지 않음'): 조회영역 클래스가 없어 body 에서 찾을 때 그리드 머리글 'Model' 을 라벨로 잡고
      //   그 조상 안 다른 입력칸에 썼다(TO-BE 라벨 'Model/Nickname'). 그리드·대화상자·메뉴 안 글자는 라벨이 아니다 → 버리고 공용 조건 탐색(기준표 표준 명칭 포함 · T434)으로 찾는다
      if (lab && await lab.evaluate(e => !!e.closest('.wj-flexgrid, [role="dialog"], [role="alertdialog"], .MuiDialog-root, nav, aside, header')).catch(() => false)) lab = null;
      // 라벨 글자가 다르면(복합 'Model / Nickname' 등) 공용 조건 탐색으로 찾는다(2026-11-01 DMF0005)
      const fb = lab ? null : await findCondAny(nscm, [name, ...name.split(/\s*\/\s*/)], `g89_${name}`).catch(() => null);
      if (!lab && !fb) { putBoth('판정필요', `조회조건 라벨 '${name}' 를 조회조건 영역에서 못 찾음 — 명칭 차이는 H5 행`); continue; }
      // 2026-11-18 SCP0111 Period: 라벨 기준 ancestor::*[.//input] 이 입력칸 없는 칸(기간 달력)에서 상위 줄로 올라가 옆 칸(Model) 입력칸을 잡았다 → 칸 종류를 먼저 본다
      { const kb = fb || await findCondAny(nscm, [name, ...name.split(/\s*\/\s*/)], `g89k_${name}`).catch(() => null);
        if (kb && !['text', 'popup'].includes(kb.kind)) { const ev = `'${name}' 은 텍스트 입력칸이 아님(${kb.kind}) — 텍스트 조건 검사 대상 아님`; putBoth('NA', ev); for (const y of pick(y => y.source === 'RULE_SCREEN' && y.target.endsWith(` 텍스트 부분일치 ${name}`))) put(y.row_id, 'NA', ev); continue; } }
      // 2026-11-07 T145(SCP0131 G8/G9): 조건 칸이 여러 줄 입력(MUI multiline = textarea)이면 ancestor::*[.//input] 이 상위 컨테이너로 올라가 다른 칸의 input 에 입력했다
      //   (calls 실측 itemId '' · 61행 그대로) → textarea 도 입력칸으로 본다 · autosize 보조 textarea(aria-hidden) 제외
      const holder = lab ? lab.locator('xpath=ancestor::*[.//input or .//textarea][1]') : fb!.root;
      const input = holder.locator('input:not([role="combobox"]):not([type="checkbox"]):not([type="radio"]):not([aria-hidden="true"]), textarea:not([aria-hidden="true"])').first();
      if (!(await input.isVisible().catch(() => false))) { putBoth('NA', `'${name}' 은 텍스트 입력칸이 아님(콤보/체크/라디오) — 텍스트 조건 검사 대상 아님`); continue; }
      // 결과 컬럼 = 조건 이름과 같은 헤더 · 'Model/Nickname' 처럼 복합 조건은 각 부분(Model · Nickname/Nick Name)으로도 찾는다
      const parts = name.split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean);
      const cands = [...new Set([name, ...parts, ...parts.flatMap(s => [`${s} Code`, `${s} Name`, `${s} ID`, s.replace(/Nickname/i, 'Nick Name'), s.replace(/Nick Name/i, 'Nickname')]), name.replace(/\s*\(.*\)$/, '')].map(s => s.trim()).filter(Boolean))];
      let b: string | null = null; let usedHdr = '';
      for (const h of cands) { b = await probe.bindingByHeader(p, h); if (b) { usedHdr = h; break; } }
      if (!b) { putTxt('판정필요', `'${name}' 과 같은 이름의 결과 컬럼 없음(후보 ${cands.join(' · ')}) — 결과 대조 불가(조건 ↔ 컬럼 대응 확인)`); continue; }
      if (usedHdr !== name) { /* 복합 조건의 일부 컬럼으로 대조 */ }
      // 2026-11-18 SCP0111 Cell Model G9 허위 FAIL: 빈값 표시 '-'·'/'(TO-BE NOT NULL 센티널)를 재료 값으로 골라 '-,ACEF…' 조회 → 0행 — 센티널은 재료에서 뺀다
      const base = [...new Set(((await probe.columnValues(p, b)) || []).map(v => String(v).trim()).filter(v => v && !v.includes(',') && !/^[-\/]+$/.test(v)))];
      if (!base.length) { putTxt('판정필요', `기본 조회 결과에 '${b}' 값 없음(또는 전부 콤마 포함) — 재료 없음`); continue; }
      prevInput = input;
      const runSearch = async (txt: string) => {
        await input.fill(''); await input.fill(txt); await input.press('Tab').catch(() => undefined);
        const before = nscm.calls.length;
        await nscm.search(); await probe.waitRows(p, 30_000); await nscm.clearDialogs();
        await p.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
        const sent = nscm.calls.slice(before).some(c => /SEARCH/i.test(c.btn));
        const vals = ((await probe.columnValues(p, b)) || []).map(v => String(v).trim()).filter(Boolean);
        // 입력값이 조회 요청 본문에 실렸는지(대소문자 무시) — 0행이 '조건 전달됐는데 결과 없음' 인지 '입력 조작 실패' 인지 가르는 근거(2026-11-10 T177)
        const inBody = !!txt && nscm.calls.slice(before).some(c => /SEARCH/i.test(c.btn) && (c.body || '').toLowerCase().includes(txt.toLowerCase()));
        return { sent, vals, inBody };
      };
      // EG255 텍스트 조건 그대로 입력 → 결과가 그 값으로 필터(조건 무시 경로 검출) · 요청 본문에 값이 실렸는지도 근거로 남긴다
      { const g1Rows = pick(y => y.source === 'SEARCH' && y.rule_id === 'G1' && nameOf(y) === name);
        if (g1Rows.length) {
          const v0 = base[0]; const bf = nscm.calls.length; const rr0 = await runSearch(v0); const inBody = nscm.calls.slice(bf).some(c => (c.body || '').includes(v0)); const bad0 = [...new Set(rr0.vals.filter(v => !ci(v).includes(ci(v0))))];
          const res0: Res['result'] = !rr0.sent ? 'ERROR' : !rr0.vals.length ? 'FAIL' : bad0.length ? 'FAIL' : 'PASS';
          for (const y of g1Rows) put(y.row_id, res0, `${res0 === 'ERROR' ? '[측정 경로 없음] 조회 요청 없음 · ' : ''}텍스트 조건 '${name}'='${v0}' 조회 → ${b} ${rr0.vals.length}행${bad0.length ? ` 중 조건 밖 ${bad0.length}종 ${bad0.slice(0, 4).join(', ')}` : ''} · 요청 본문에 값 ${inBody ? '있음' : '없음'}${!rr0.vals.length ? ' — 기본 조회에 있던 값인데 0행' : ''}`);
          await input.fill('').catch(() => undefined);
        } }
      if (rowsOf('G8').length) {
        const v1 = base.find(v => /[A-Za-z]/.test(v)) || '';
        if (!v1) putAll('G8', 'NA', `'${b}' 값에 영문자 없음(예 ${base.slice(0, 3).join(', ')}) — 대소문자 검사 대상 아님`);
        else {
          // 2026-11-07 T134(SCP0131 G8 허위 FAIL): 입력값이 조회 요청 본문에 실리지 않았으면(조건 칸 상태 미반영 — calls 실측 itemId '') 결과 61행은 조건 무시가 아니라 검사기 조작 실패 → ERROR(G1 경로와 같은 계약)
          const q = swap(v1); const bfq = nscm.calls.length; const rr = await runSearch(q);
          const inBodyQ = nscm.calls.slice(bfq).some(c => /SEARCH/i.test(c.btn) && (c.body || '').toLowerCase().includes(q.toLowerCase()));
          const bad = [...new Set(rr.vals.filter(v => !ci(v).includes(ci(v1))))];
          const res: Res['result'] = !rr.sent ? 'ERROR' : !inBodyQ ? 'ERROR' : (rr.vals.length && !bad.length ? 'PASS' : 'FAIL');
          putAll('G8', res, `'${name}' 에 '${q}'(기본 결과 값 '${v1}' 대소문자 반전) 입력 조회 → ${b} ${rr.vals.length}행${bad.length ? ` 중 조건 밖 ${bad.length}종: ${bad.slice(0, 4).join(', ')}` : ''}${rr.sent ? '' : ' · 조회 요청 없음(측정 실패)'}${rr.sent && !inBodyQ ? ' · [측정 실패] 입력값이 조회 요청 본문에 실리지 않음(조건 칸 상태 미반영 — 검사기 조작 실패) — 판정 불가' : ''}${rr.sent && inBodyQ && !rr.vals.length ? ' — 대소문자가 다르면 조회되지 않음(AS-IS 는 대소문자 무관 조회)' : ''}`);
        }
      }
      { const lr = pick(y => y.source === 'RULE_SCREEN' && y.target.endsWith(` 텍스트 부분일치 ${name}`)); const full = base.find(v => v.length >= 4) || ''; // EG245 부분일치
        if (lr.length) { if (!full) for (const y of lr) put(y.row_id, 'NA', `'${b}' 값이 짧아(4자 미만) 부분 문자열을 만들 수 없음`); else { const part = full.slice(1, -1); const rr = await runSearch(part); const j = judgeLike({ b, full, part, vals: rr.vals, sent: rr.sent, inBody: rr.inBody }); for (const y of lr) put(y.row_id, j.result, `${name} · ${j.why}`); await input.fill('').catch(() => undefined); } } }
      if (rowsOf('G9').length || rowsOf('G2').length) {
        const a = base[0]; const c = base.find(v => ci(v) !== ci(a)) || '';
        if (!c) putG9('판정필요', `기본 조회 결과 '${b}' 에 서로 다른 값이 1개('${a}') — 콤마 다중 입력 검사 재료 부족(조회조건을 바꿔 재실행)`);
        else {
          // 2026-11-07 T145: G8 과 같은 계약 — 입력값이 조회 요청 본문에 실리지 않았으면 검사기 조작 실패(ERROR), 조건 무시 FAIL 이 아니다(SCP0131 v7 G9 허위 FAIL · calls itemId '')
          const bfg = nscm.calls.length; const rr = await runSearch(`${a},${c}`);
          const inBodyG = nscm.calls.slice(bfg).some(q => /SEARCH/i.test(q.btn) && (q.body || '').toLowerCase().includes(a.toLowerCase()));
          const okv = (v: string) => ci(v).includes(ci(a)) || ci(v).includes(ci(c));
          const bad = [...new Set(rr.vals.filter(v => !okv(v)))];
          const hasA = rr.vals.some(v => ci(v).includes(ci(a))), hasC = rr.vals.some(v => ci(v).includes(ci(c)));
          const res: Res['result'] = !rr.sent ? 'ERROR' : !inBodyG ? 'ERROR' : (rr.vals.length && !bad.length && hasA && hasC ? 'PASS' : 'FAIL');
          putG9(res, `'${name}' 에 '${a},${c}' 입력 조회 → ${b} ${rr.vals.length}행 · '${a}' ${hasA ? '있음' : '없음'} · '${c}' ${hasC ? '있음' : '없음'}${bad.length ? ` · 조건 밖 ${bad.length}종: ${bad.slice(0, 4).join(', ')}` : ''}${rr.sent ? '' : ' · 조회 요청 없음(측정 실패)'}${rr.sent && !inBodyG ? ' · [측정 실패] 입력값이 조회 요청 본문에 실리지 않음(조건 칸 상태 미반영 — 검사기 조작 실패) — 판정 불가' : ''}${rr.sent && inBodyG && rr.vals.length && (!hasA || !hasC) ? ' — 콤마 다중 입력이 전부 조회되지 않음(공통 요건 8·CR-040)' : ''}`);
        }
      }
      await input.fill('').catch(() => undefined);
    }
  });

  // ── 2026-10-30 SSP45 공통요건 9·10 → K1: Sort(F3) 3단 토글(collectionView.sortDescriptions) · Filter(F4) 필터 UI 표시 · 값 필터 적용/해제 행수 — 버튼과 단축키 둘 다
  test('Sort(F3)·Filter(F4) 버튼·단축키(K1) — 정렬 3단 토글·필터 UI·적용/해제 행수', async ({ nscm }) => {
    test.setTimeout(600_000);  // 2026-11-18: 행 부족 시 ensureRows Division 순회 시간 포함
    const p = nscm.page;
    const k1 = pick(x => x.rule_id === 'K1');
    if (!k1.length) return;
    const r = await nscm.openScreen(ID);
    if (!r.authorized) { for (const x of k1) put(x.row_id, 'ERROR', '화면 권한 없음 — 판정 불가'); return; }
    await nscm.search(); let n = await probe.waitRows(p); await nscm.clearDialogs(); let k1via = '';
    if (n < 2) { const er = await ensureRows(nscm, 3, `${ID}#min2`, 2).catch(e => ({ rows: n, via: `대안 조회 실패 ${String(e).slice(0, 80)}` })); n = await probe.rowCount(p); k1via = ` · 대안 조회: ${er.via}`; await nscm.clearDialogs(); }  // 2026-11-18 미검증 해소
    if (n < 2) { for (const x of k1) put(x.row_id, '판정필요', `조회 결과 ${n}행 — 정렬·필터 시험에 2행 이상 필요(조회조건 바꿔 재실행)${k1via}`); return; }
    const CTLX = probe.CTL_SRC;
    // 시험 컬럼 후보 = 보이는 binding 컬럼(고정·상태 열 제외) 중 값 종류가 많은 순 — 그중 화면에서 셀 좌표가 실제로 잡히는 첫 컬럼(동적 주차 컬럼처럼 뷰포트 밖이면 건너뜀 · 2026-10-30 DMF0003 W_20261044 좌표 없음)
    const candCols = await p.evaluate(`(() => { const c = ${CTLX}; if (!c) return []; const o = []; for (let i = 0; i < c.columns.length; i++) { const x = c.columns[i];
      if (!x.binding || x.visible === false || x.renderWidth <= 20 || /^(CRUD_TYPE|CHK|CHECK|SEL|ROW_STATUS)/i.test(x.binding)) continue;
      if (/^(W|M|D|Y)_?\\d{6,8}$|^\\d{6,8}$|^W\\d{2}$/i.test(x.binding)) continue;  // 동적 기간(주차·월) 컬럼은 뷰포트 밖·값 희소 — 정적 컬럼으로 시험(템플릿 리터럴 안이라 \d)
      const vs = new Set(); for (let r = 0; r < Math.min(c.rows.length, 300); r++) { const d = c.rows[r].dataItem; if (d) vs.add(String(d[x.binding] ?? '')); }
      if (vs.size >= 2) o.push({ i, b: String(x.binding), n: vs.size, s: x.dataType === 1 ? 1 : 0, f: i < c.frozenColumns ? 1 : 0 }); }
      o.sort((a, b) => (a.f - b.f) || (b.s - a.s) || (b.n - a.n)); return o.slice(0, 12); })()`) as { i: number; b: string; n: number; s: number; f: number }[];
    if (!candCols.length) { for (const x of k1) put(x.row_id, '판정필요', '값이 2종 이상인 보이는 컬럼 없음 — 정렬·필터 시험 불가'); return; }
    let colIdx = -1; let bnd = ''; let pt: { x: number; y: number } | null = null;
    for (const cc of candCols) { for (const rr of [0, 1, 2]) { const q = await probe.cellCenter(p, rr, cc.b).catch(() => null); if (q) { colIdx = cc.i; bnd = cc.b; pt = q; break; } } if (pt) break; }
    if (colIdx < 0) { for (const x of k1) put(x.row_id, 'ERROR', `시험 컬럼 셀 좌표 확인 불가(후보 ${candCols.map(c => c.b).join(',')}) — 측정 실패(그리드 가상화·뷰포트) · 수동 확인`); return; }
    const sortState = () => p.evaluate(`(() => { const c = ${CTLX}; const sd = c && c.collectionView && c.collectionView.sortDescriptions; return sd ? Array.from(sd).map(s => (s.ascending ? '+' : '-') + s.property).join(',') : ''; })()`) as Promise<string>;
    const ev: string[] = []; let ok = true; let undecided = false;
    if (pt) await p.mouse.click(pt.x, pt.y); else { ev.push(`${bnd} 0행 셀 좌표 없음(후보 ${candCols.map(c => c.b).join(',')}) — 그리드 포커스 생략`); }
    await p.waitForTimeout(300);
    // TO-BE 의 Sort(F3)/Sort 버튼 = 선택 컬럼의 '정렬 스위치' 토글(grid._userSortEnabledBindings · foundation gridAction.toggleColumnSort) → 헤더 클릭이 오름→내림→해제 3단(CR-034).
    //   F3 자체는 sortDescriptions 를 바꾸지 않으므로 스위치 상태 + 헤더 클릭 결과로 판정한다(2026-10-30 1차 프로브가 F3 직후 sortDescriptions 만 봐서 허위 FAIL).
    const sortOnFor = () => p.evaluate(`(() => { const c = ${CTLX}; const s = c && c._userSortEnabledBindings; return !!(s && s.has && s.has(${JSON.stringify(bnd)})); })()`) as Promise<boolean>;
    const headerPt = () => p.evaluate(`(() => { const c = ${CTLX}; const hr = c.columnHeaders.rows.length - 1; const el = c.columnHeaders.getCellElement(hr, ${colIdx}); if (!el) return null; const r = el.getBoundingClientRect(); return r.width > 0 ? { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2 } : null; })()`) as Promise<{ x: number; y: number } | null>;
    const s0 = await sortState(); const on0 = await sortOnFor();
    await p.keyboard.press('F3'); await p.waitForTimeout(500); await nscm.clearDialogs();
    const on1 = await sortOnFor();
    ev.push(`F3(${bnd}): 정렬 스위치 ${on0} → ${on1}`);
    if (on1 === on0) ok = false;
    const seq: string[] = [s0];
    for (let k = 0; k < 3; k++) {
      const hp = await headerPt(); if (!hp) { ev.push('헤더 셀 좌표 없음 — 헤더 클릭 생략'); undecided = true; break; }
      await p.mouse.click(hp.x, hp.y); await p.waitForTimeout(700); await nscm.clearDialogs(); seq.push(await sortState());
    }
    ev.push(`헤더 클릭 ×3: ${seq.map(s => `'${s || '없음'}'`).join(' → ')}`);
    const got = seq.slice(1);
    if (got.length === 3 && !(got[0].includes(`+${bnd}`) && got[1].includes(`-${bnd}`) && !got[2].includes(bnd))) ok = false;  // 오름 → 내림 → 해제(원 순서)
    const sortBtn = await nscm.visibleFirst(p.getByRole('button', { name: /^Sort(\(F3\))?$/i }));
    if (sortBtn) { if (pt) await p.mouse.click(pt.x, pt.y); await sortBtn.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(500); await nscm.clearDialogs(); const on2 = await sortOnFor(); ev.push(`Sort 버튼: 스위치 ${on1} → ${on2}`); if (on2 === on1) ok = false; }
    else { ev.push('Sort 버튼 비노출(단축키만)'); if (pt) await p.mouse.click(pt.x, pt.y); await p.keyboard.press('F3'); await p.waitForTimeout(300); }
    const grid = nscm.grid(0);
    const filterIcons = () => grid.locator('.wj-elem-filter, .wj-glyph-filter').count().catch(() => 0);
    if (pt) await p.mouse.click(pt.x, pt.y);
    const f0 = await filterIcons(); await p.keyboard.press('F4'); await p.waitForTimeout(900); await nscm.clearDialogs(); let f1 = await filterIcons();
    ev.push(`F4: 필터 아이콘 ${f0} → ${f1}`);
    let filterOn = f1 !== f0;
    const filterBtn = await nscm.visibleFirst(p.getByRole('button', { name: /^Filter(\(F4\))?$/i }));
    if (!filterOn) {
      if (filterBtn) { await filterBtn.click({ timeout: 5_000 }).catch(() => undefined); await p.waitForTimeout(900); await nscm.clearDialogs(); const f2 = await filterIcons(); ev.push(`Filter 버튼: ${f1} → ${f2}`); filterOn = f2 !== f1; f1 = f2; if (!filterOn) ok = false; }
      else { ev.push('Filter 버튼 비노출 · F4 로도 필터 UI 변화 없음'); ok = false; }
    }
    if (filterOn && f1 > 0) {
      try {
        const icon = grid.locator('.wj-elem-filter, .wj-glyph-filter').first();
        await icon.click({ timeout: 15_000 });
        const editor = p.locator('.wj-columnfiltereditor').first();
        await editor.waitFor({ state: 'visible', timeout: 15_000 });
        const items = editor.locator('.wj-listbox-item');
        const cnt = await items.count();
        if (cnt >= 3) {
          await items.nth(0).locator('input').first().click({ timeout: 3_000 }).catch(() => items.nth(0).click());   // (Select All) 해제
          await items.nth(1).locator('input').first().click({ timeout: 3_000 }).catch(() => items.nth(1).click());   // 첫 값만 선택
          await editor.getByRole('button', { name: /^(Apply|적용|OK|확인)$/i }).first().click({ timeout: 5_000 });
          await p.waitForTimeout(900);
          const nf = await probe.rowCount(p);
          ev.push(`필터 적용(값 1개) → ${nf}행(전 ${n})`);
          if (!(nf > 0 && nf < n)) ok = false;
          await icon.click({ timeout: 15_000 }); await editor.waitFor({ state: 'visible', timeout: 15_000 });
          await editor.getByRole('button', { name: /^(Clear|지우기|초기화)$/i }).first().click({ timeout: 5_000 });
          await p.waitForTimeout(900);
          const nc = await probe.rowCount(p);
          ev.push(`필터 해제 → ${nc}행`);
          if (nc !== n) ok = false;
        } else { ev.push(`필터 편집기 값 목록 ${cnt}개 — 값 필터 적용/해제 시험 생략`); undecided = true; }
      } catch (e) { ev.push(`필터 적용 시험 불가(도구): ${errText(e, 100)}`); undecided = true; }
      // 필터 UI 원복(토글)
      if (filterBtn) await filterBtn.click({ timeout: 5_000 }).catch(() => undefined); else { if (pt) await p.mouse.click(pt.x, pt.y); await p.keyboard.press('F4'); }
      await p.waitForTimeout(400); await nscm.clearDialogs();
    }
    for (const x of k1) put(x.row_id, !ok ? 'FAIL' : undecided ? '판정필요' : 'PASS', ev.join(' · ') + ' (공통 요건 9·10 · Sort 3단 토글 CR-034 · Filter 적용/해제 CR-009)');
  });

});
