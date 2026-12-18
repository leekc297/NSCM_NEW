// 2026-11-20 하루 1회 큰 그림 점검 — 사용자 지시: "하루에 한번정도는 스스로 큰 그림을 보고 목적에 부합하기 위하여 전체적으로 VM, VMO 가 잘못된 것이 없는지
//   스스로 고민하고 판단해서 어떤 문제점이 있는지 확인해서 개선 방향을 제안 ... 기본적으로 사용자가 승인할때만 적용되도록 초기값"
//   흐름: 목적 자료(사용자 지시 메모리, 플랜, 사용자 지적 원장) + 실행 상태(7일 집계, 자가진단, 사건, 개선안, CheckList 소요) → Claude(읽기 전용) 판단
//         → 목적별 판단(맞음/어긋남 + 근거) · 문제점 · 개선 방향 → 개선안 source 'vision' 등록 → 사용자 승인 뒤 반영(visionAutoApply false 초기값)
//   주기: 환경설정 vibeManager.orch.visionEveryDays(일, 기본 1) · 적용 여부 vibeManager.orch.visionEnabled(기본 적용, 미적용 = 주기 점검 안 함 · 단추 점검은 됨). 2026-11-20 사용자 지시. 1시간마다 확인. 읽기 전용이라 체인 실행 중에도 한다. VMO 꺼짐이면 안 함. '큰 그림 점검' 단추 = 즉시
//   기록: .vibe/orch/vision/<yyyymmdd_hhmmss>.json(회차 결과) · meta.json(마지막 회차)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

let getPaths = null; let opts = {}; let timer = null; let running = null; let notifier = null;
const listeners = new Set();
const P = () => getPaths();
// 검증 폴더(개선안 20261217230659_SELF_2). paths.verifyDir, 없으면 vibe-ctx 기본값과 같은 root/Doc/verify
const verifyDir = () => P().verifyDir || path.join(P().root, 'Doc/verify');
const vDir = () => path.join(P().vibeDir, 'orch', 'vision');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const readText = (f, max) => { try { const t = fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); return max ? t.slice(0, max) : t; } catch { return ''; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, JSON.stringify(v, null, 1), 'utf8'); return true; } catch (e) { errlog.note('orch-vision', 'writeJson', e); return false; } }; // 2026-11-27 개선안 20261127212408_SELF: 쓰기 일시 실패 재시도(fs-retry.js)
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const two = n => String(n).padStart(2, '0');
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; };
const mod = n => { if (opts.mods && opts.mods[n]) return opts.mods[n]; try { return require('./mod-load').load('orch-vision', n); } catch (e) { errlog.note('orch-vision', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
const DEF = { visionEnabled: true, visionEveryDays: 1, visionAutoApply: false, visionMaxPerRun: 8 }; // 2026-11-26 사용자 지시('VMO 기능에 한계 없음 · 기능 개선과 추가 · UI MODE 준비 · UI/UX 추천'): 관점 3개를 더해 상한 5 → 8
/** harness.json orch 절 위에 환경설정(VS Code 설정 · opts.settings) 값을 덮는다. 일수는 1 이상 */
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); let s = {}; try { s = opts.settings ? opts.settings() || {} : {}; } catch { s = {}; } const c = Object.assign({}, DEF, (h && h.orch) || {}, s); c.visionEveryDays = Math.max(1, Number(c.visionEveryDays) || 1); return c; }
const say = (kind, o) => { const m = Object.assign({ type: 'vision', kind }, o || {}); for (const fn of listeners) { try { fn(m); } catch (e) { errlog.note('orch-vision', 'listener', e); } } };
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function ladderSummary() { try { const l = require('./orch-ladder'); if (!l.ready()) l.init({ paths: () => P() }); return l.summary(); } catch (e) { errlog.note('orch-vision', 'ladder', e); return null; } } // 2026-11-20 진단 사다리 요약(Overview)
// 개선안 20261126173842_SELF 후속: Overview 에 효력 뒤 CheckList 1판 원장 표시(60초 캐시, events.jsonl 끝 8MB 를 화면 갱신마다 읽지 않게)
let ceCache = { ms: 0, v: null };
function checklistEffectCached(c) { if (Date.now() - ceCache.ms < 60000 && ceCache.v) return ceCache.v; let v = null; try { v = checklistEffect(c); } catch (e) { errlog.note('orch-vision', 'checklistEffectCached', e); } ceCache = { ms: Date.now(), v }; return v; }
function meta() { const c = cfg(); const m = readJson(path.join(vDir(), 'meta.json'), {}); const nextMs = c.visionEnabled && c.enabled !== false && !byRole(c) ? (m.lastMs || 0) + c.visionEveryDays * 86400000 : 0; let consult = null; try { consult = require('./orch-consult').ready() ? require('./orch-consult').meta() : null; } catch (e) { errlog.note('orch-vision', 'consult meta', e); } // 2026-11-26 Overall Review 카드에 컨설팅 상태·결과
  return Object.assign({ consult, checklistEffect: checklistEffectCached(c), ladder: ladderSummary(), enabled: !!c.visionEnabled && !byRole(c), byRole: byRole(c), everyDays: c.visionEveryDays, autoApply: !!c.visionAutoApply, running: !!running, nextAt: nextMs ? nowLocal(Math.max(nextMs, Date.now())) : '' }, m); }
/** 첫 점검까지 지연(ms). 실행 기록(meta.json lastMs)이 없으면 60초, 있으면 10분(2026-11-26 R254) */
function firstDelayMs() { try { return readJson(path.join(vDir(), 'meta.json'), {}).lastMs ? 10 * 60000 : 60000; } catch { return 10 * 60000; } }
// 2026-12-10 사용자 지시 '자가진단은 오류 보완이 기본, Role 은 오류 보완에 더해 기능 보완, 새 기능, 새 기술 적용. 겹치는 기능은 제거':
//   큰 그림 점검(목적, 방향)과 컨설팅(기능 추가, 보완 의견)은 Role 컨설턴트 스스로 점검과 겹침. orch.improveByRole(기본 켬) = 주기 실행 안 함(단추 실행은 됨), 그 일은 Role 이 맡음.
//   종전대로 주기 실행 = harness.json orch.improveByRole false(컨설팅 타이머는 창 다시 로드 뒤 적용)
// 개선안 20261210173840_INC: Role 이 멈춰 있으면(orch.roleEnabled false 또는 orch.roleBatchPark true) 맡을 곳이 없으므로 종전대로 주기 실행. orch-afterwork.js 작업 뒤 컨설팅, orch-usercheck.js U32 도 이 판정을 씀
const byRole = c0 => { const c = c0 || cfg(); return c.improveByRole !== false && c.roleEnabled !== false && !c.roleBatchPark; };
function due() { const c = cfg(); if (c.enabled === false || !c.visionEnabled || byRole(c)) return false; const m = readJson(path.join(vDir(), 'meta.json'), {}); return !m.lastMs || Date.now() - m.lastMs >= c.visionEveryDays * 86400000; }

/** 목적 자료: 사용자 지시 메모리(VM, VMO, CheckList 속도), 플랜 파일 앞부분, 사용자 지적 원장 */
function purposeDocs() {
  const out = []; const memDir = opts.memDir || path.join(os.homedir(), '.claude', 'projects', String(P().root).replace(/[^A-Za-z0-9]/g, '-'), 'memory');
  let names = []; try { names = fs.readdirSync(memDir); } catch { names = []; }
  const pick = names.filter(n => /^(feedback_vmo_|feedback_checklist_speed|project_vm_orchestra_plan|feedback_no_guess|feedback_sentence_rule)/.test(n)).sort();
  for (const n of pick) out.push({ src: `memory/${n}`, text: readText(path.join(memDir, n), 2500) });
  const plan = opts.planFile || path.join(os.homedir(), '.claude', 'plans', 'vm-ui-snug-mountain.md'); const pt = readText(plan, 3000); if (pt) out.push({ src: 'plans/vm-ui-snug-mountain.md(앞 3000자)', text: pt });
  const L = readJson(path.join(opts.vmDir || path.join(P().root, 'tools', 'VibeManager'), 'user_checks.json'), { items: [] });
  out.push({ src: 'tools/VibeManager/user_checks.json(사용자 지적 원장)', text: (L.items || []).map(u => `${u.id} ${u.at} [${u.status}] ${u.symptom} · 원문 "${String(u.quote || '').slice(0, 160)}"`).join('\n') });
  return out;
}
// 개선안 20261126155824_SELF(L4 단계 원장 20261125000242_VISION 단계 2): CheckList 시간 목적 판정 자료 = 같은 목적 L4 안(20261123000419_VISION, 30분 시계 = 측정 1회와 문서 1판)의
//   효력 시각 뒤에 끝난 CheckList 체인의 1판 소요. 효력 전 자료(checklistTiming, digest7d)로 어긋남을 연속으로 내던 것(Overall Review 11-22, 11-23)을 막는다.
//   1판 계산 = orch-usercheck.js chainTarget 과 같음(같은 runId 의 첫 성공 step.end 중 stepKey ':--docs', 옛 기록은 S8.checklistRun 이면서 이름에 '문서')
//   기준 안 바꾸기 = harness.json orch.checklistEffectProposal
// 개선안 20261129140134_VISION: 효력 시각 = 기준 안 효력과 목적 원장(orch-ladder.js purposeLedger checklistTime) 효력 중 늦은 쪽. 원장 효력 전이면 effAt 빈 값.
//   남은 구현(remaining = 원장 open 항목)은 자료에 표시만 하고 판정은 그대로 냄. 원장 끄기 = harness.json orch.purposeLedger false(기준 안 효력만)
function checklistLedger() { try { const l = mod('orch-ladder'); if (!l || typeof l.purposeLedger !== 'function') return null; if (l.ready && !l.ready()) l.init({ paths: () => P() }); return l.purposeLedger().checklistTime || null; } catch (e) { errlog.note('orch-vision', 'checklistLedger', e); return null; } }
// 개선안 20261127103943_SELF(L4 원장 20261125000616_VISION 단계 4): 문장 규칙 목적 판정 = 효력 뒤 잔량 0, 새로 생긴 위반은 limitH(기본 24시간) 안에 정리.
//   rows = selfcheck/history.jsonl 의 S11 위반 수 시계열 { ms, at, n }. 효력 뒤 증가(앞 행보다 큼)마다 그 앞 값 이하로 돌아온 첫 행까지 분 = 정리 소요. 안 돌아왔으면 open
function styleEffect(rows, o) {
  const lim = (Number(o && o.limitH) || 24) * 3600000; const eff = o && o.effMs; const now = (o && o.now) || Date.now(); const out = { rises: [], open: 0, overdue: 0, maxCleanMin: null, limitH: lim / 3600000 };
  if (!eff) return out; const rs = (rows || []).slice().sort((a, b) => a.ms - b.ms);
  for (let i = 1; i < rs.length; i++) { if (rs[i].ms < eff || !(rs[i].n > rs[i - 1].n)) continue; const base = rs[i - 1].n; let j = i + 1; while (j < rs.length && rs[j].n > base) j++;
    const cleaned = j < rs.length; const ms = (cleaned ? rs[j].ms : now) - rs[i].ms; const r = { at: rs[i].at || nowLocal(rs[i].ms), from: base, to: rs[i].n, cleanedAt: cleaned ? (rs[j].at || nowLocal(rs[j].ms)) : '', cleanMin: cleaned ? Math.round(ms / 60000) : null, openMin: cleaned ? null : Math.round(ms / 60000), overdue: ms > lim };
    out.rises.push(r); if (!cleaned) out.open++; if (r.overdue) out.overdue++; if (cleaned && (out.maxCleanMin == null || r.cleanMin > out.maxCleanMin)) out.maxCleanMin = r.cleanMin; }
  return out;
}
/** 문장 규칙 목적 효력 시각. 원장(harness orch.styleEffectPlan, 기본 20261125000616_VISION)의 판정 단계(마지막 단계) 전 단계 중 반영 완료 안의 가장 늦은 효력. 안 끝난 단계가 있으면 note */
function styleEffMs(c) {
  const id = String((c && c.styleEffectPlan) || '20261125000616_VISION'); const out = { plan: id, ms: null, note: '' };
  const pl = ((readJson(path.join(P().vibeDir, 'orch', 'vision', 'plans.json'), {}) || {}).plans || {})[id]; if (!pl) { out.note = '원장 없음'; return out; }
  const imp = mod('orch-improve'); const steps = (pl.steps || []).slice(0, -1); const wait = [];
  for (const s of steps) { const p = s.proposal && imp && imp.get ? imp.get(s.proposal) : null;
    if (!p || p.status !== 'applied') { if (s.status === 'applied') continue; /* 원장 단계 완료, 개선안은 superseded 등(20261125005937_SELF) = 대기 아님, 효력 시각 없음 */ if (!s.observe) wait.push(`단계 ${s.n}`); continue; }
    let e = null; try { e = imp.effectiveMsOf ? imp.effectiveMsOf(p) : (Number(p.appliedMs) || null); } catch { e = null; } if (!e) { wait.push(`단계 ${s.n} 효력 전`); continue; } if (out.ms == null || e > out.ms) out.ms = e; }
  if (wait.length) { out.note = `구현 대기: ${wait.join(', ')}`; out.ms = null; }
  return out;
}
const isCLChain = e => /^checklist/i.test(e.chain || '') || /CheckList/i.test(e.chainLabel || e.label || '');
const isDocStep = s => (s.stepKey ? /:--docs(:|$)/.test(s.stepKey) : (s.task === 'S8.checklistRun' && /문서/.test(s.name || '')));
/** 반환 { proposal, effAt, effFrom: 'proposal'|'ledger'|'', remaining: [원장 남은 구현 id], targetMin, runsAfter: [{ runId, screen, at, firstDocMin, chainMin }], note } */
function checklistEffect(c) {
  const id = String((c && c.checklistEffectProposal) || '20261123000419_VISION'); const targetMin = Number(c && c.checklistTargetMin) || 30;
  const led = checklistLedger(); const out = { proposal: id, effAt: '', effFrom: '', remaining: led ? led.remaining.slice() : [], targetMin, runsAfter: [], note: '' };
  const imp = mod('orch-improve'); let p = null; try { p = imp && imp.get ? imp.get(id) : null; } catch { p = null; }
  if (!p) { out.note = '기준 개선안 없음'; return out; }
  let eff = null; try { eff = imp.effectiveMsOf ? imp.effectiveMsOf(p) : (Number(p.appliedMs) || null); } catch { eff = null; }
  if (!eff) { out.note = p.status === 'applied' ? '반영 완료, 효력 전(창 다시 로드 대기)' : `기준 개선안 상태 ${p.status}`; return out; }
  if (led && led.effMs == null) { out.note = '목적 원장 효력 전(창 다시 로드 대기)'; return out; }
  out.effFrom = 'proposal'; if (led && led.effMs > eff) { eff = led.effMs; out.effFrom = 'ledger'; }
  out.effAt = nowLocal(eff);
  const evs = opts.events ? opts.events() : (orchEv && orchEv.tail ? orchEv.tail(8 * 1024 * 1024) : []);
  for (const e of evs) {
    if (e.type !== 'chain.end' || !isCLChain(e) || !((e.ms || 0) >= eff)) continue;
    const t0 = (e.ms || 0) - (e.ms_run || 0); let best = null;
    if (e.runId) for (const s of evs) if (s.type === 'step.end' && s.runId === e.runId && /^(OK|WARN)$/.test(s.status || '') && isDocStep(s) && (best == null || s.ms < best)) best = s.ms;
    const row = { runId: e.runId || '', screen: e.screen || '', at: e.at || nowLocal(e.ms), firstDocMin: best == null ? null : Math.round((best - t0) / 6000) / 10, chainMin: Math.round((e.ms_run || 0) / 60000) };
    // 개선안 20261127114235_VISION: 1판 전 사용자 중지(chain.end stopped) 또는 창 다시 로드로 끊긴(aborted) 실행 = stopNoDoc, 판정에 쓰지 않음(orch-ladder.js stopNoDoc 과 같은 뜻, aborted 도 포함)
    if (best == null && (e.stopped || e.aborted)) { row.stopNoDoc = true; row.stopBy = e.aborted ? '창 다시 로드' : String(e.stopBy || '중지'); }
    // 개선안 20261126173842_SELF(단계 6, 흡수 20261126000934_VISION 단계 3): 1판 단계별 분과 단계 밖 분. run_timing.json 중 run_at 이 1판 구간(체인 시작 ~ 첫 문서 단계 끝, 1판 없으면 체인 끝) 안인 기록
    //   측정 기록(docs 외 단계)의 unattributed_min 합 = 단계 밖 분, docs 만 있는 기록 = 문서 1판 분(1판 길이로 읽지 않음). 동시 실행 = 구간이 겹친 다른 CheckList 체인 수
    try {
      const end = best != null ? best : (e.ms || 0); const tm = readJson(path.join(verifyDir(), String(e.screen || ''), 'run_timing.json'), []);
      const stage = {}; let outMin = 0, docsMin = 0, nRec = 0;
      for (const r of Array.isArray(tm) ? tm : []) { const at = Date.parse(String((r && r.run_at) || '').replace(' ', 'T')); if (!Number.isFinite(at) || at < t0 - 60000 || at > end) continue; nRec++;
        const sm = (r && r.stage_min) || {}; const keys = Object.keys(sm); for (const k of keys) stage[k] = Math.round(((stage[k] || 0) + Number(sm[k] || 0)) * 10) / 10;
        if (keys.length && keys.every(k => k === 'docs')) docsMin += Number(r.wall_min || 0); else outMin += Number(r.unattributed_min || 0); }
      row.stageMin = stage; row.timingRecords = nRec; row.outsideMin = Math.round(outMin * 10) / 10; row.docsMin = Math.round(docsMin * 10) / 10;
      const span = (end - t0) / 60000; row.outsidePct = nRec && span > 0 ? Math.round(outMin / span * 1000) / 10 : null;
      row.concurrent = evs.filter(o => o !== e && o.type === 'chain.end' && isCLChain(o) && ((o.ms || 0) - (o.ms_run || 0)) < (e.ms || 0) && (o.ms || 0) > t0).length;
      const bud = (c && c.checklistStageBudget && typeof c.checklistStageBudget === 'object') ? c.checklistStageBudget : null;
      row.overBudget = bud ? Object.keys(stage).filter(k => Number(bud[k]) > 0 && stage[k] > Number(bud[k])).sort((x, y) => (stage[y] - bud[y]) - (stage[x] - bud[x])).slice(0, 3) : [];
    } catch (ex) { errlog.note('orch-vision', 'checklistStages', ex); }
    out.runsAfter.push(row);
  }
  // 개선안 20261127114236_VISION: VM 체인 밖에서 돈 CheckList(Doc/verify/<화면>/run_timing.json 만 있음) = source 'direct' 행. 효력 뒤 측정 기록(docs 외 단계 있음) 중
  //   같은 화면 CheckList chain.end 구간(시작 1분 전 ~ 끝) 안에 들지 않는 것. firstDocMin = wall_min, 단계 밖 분 = unattributed_min. 실례 DMF0042 2026-11-26 17:39:50 wall 418.2분, events 에 체인 기록 0건
  try {
    const bud = (c && c.checklistStageBudget && typeof c.checklistStageBudget === 'object') ? c.checklistStageBudget : null;
    const spans = evs.filter(e => e.type === 'chain.end' && isCLChain(e)).map(e => ({ screen: String(e.screen || '').toUpperCase(), t0: (e.ms || 0) - (e.ms_run || 0) - 60000, t1: e.ms || 0 }));
    // 끝 기록(chain.end) 없이 시작만 있는 CheckList 체인 = 그 화면 다음 체인 시작(없으면 24시간)까지를 그 체인 구간으로 봄. 그 안의 기록은 direct 행에 openChain(runId)을 붙임
    //   실례 SCP0005_1795544944003(2026-11-25 03:29:04 시작, 끝 기록 없음) 안의 run_timing 03:29:05, 06:12:20
    const ended = new Set(evs.filter(e => e.type === 'chain.end' && e.runId).map(e => e.runId)); const starts = evs.filter(e => e.type === 'chain.start' && isCLChain(e)).sort((a, b) => (a.ms || 0) - (b.ms || 0));
    const opens = starts.filter(s => s.runId && !ended.has(s.runId)).map(s => { const nx = starts.find(o => o !== s && String(o.screen || '').toUpperCase() === String(s.screen || '').toUpperCase() && (o.ms || 0) > (s.ms || 0)); return { runId: s.runId, screen: String(s.screen || '').toUpperCase(), t0: (s.ms || 0) - 60000, t1: nx ? nx.ms : (s.ms || 0) + 86400000 }; });
    const vd = verifyDir(); let dirs = []; try { dirs = fs.readdirSync(vd, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name); } catch { dirs = []; }
    for (const scr of dirs) { const f = path.join(vd, scr, 'run_timing.json'); if (!fs.existsSync(f)) continue; const tm = readJson(f, []);
      for (const r of Array.isArray(tm) ? tm : []) { const at = Date.parse(String((r && r.run_at) || '').replace(' ', 'T')); if (!Number.isFinite(at) || at < eff) continue;
        const sm = (r && r.stage_min) || {}; const keys = Object.keys(sm); if (!keys.length || keys.every(k => k === 'docs')) continue;
        if (spans.some(s => s.screen === scr.toUpperCase() && at >= s.t0 && at <= s.t1)) continue;
        const wall = Number(r.wall_min) || 0; const outMin = Math.round((Number(r.unattributed_min) || 0) * 10) / 10; const stage = {}; for (const k of keys) stage[k] = Math.round(Number(sm[k] || 0) * 10) / 10;
        const oc = opens.find(s => s.screen === scr.toUpperCase() && at >= s.t0 && at < s.t1);
        out.runsAfter.push({ runId: '', screen: scr, at: nowLocal(at), source: 'direct', ...(oc ? { openChain: oc.runId } : {}), firstDocMin: Math.round(wall * 10) / 10, chainMin: null, stageMin: stage, timingRecords: 1, outsideMin: outMin, docsMin: 0, outsidePct: wall > 0 ? Math.round(outMin / wall * 1000) / 10 : null, concurrent: 0, overBudget: bud ? keys.filter(k => Number(bud[k]) > 0 && stage[k] > Number(bud[k])).sort((x, y) => (stage[y] - bud[y]) - (stage[x] - bud[x])).slice(0, 3) : [] }); } }
    out.runsAfter.sort((a, b) => Date.parse(String(a.at).replace(' ', 'T')) - Date.parse(String(b.at).replace(' ', 'T')));
  } catch (ex) { errlog.note('orch-vision', 'checklistDirect', ex); }
  out.budget = (c && c.checklistStageBudget && typeof c.checklistStageBudget === 'object') ? c.checklistStageBudget : null; // 단계 예산(분). 값은 첫 실측 뒤 사용자 판정 대상이라 기본값 없음
  out.runsAfter = out.runsAfter.slice(-20); if (!out.runsAfter.length) out.note = '실측 대기: 효력 뒤 CheckList 0건';
  return out;
}
/** 실행 상태 자료(코드 집계) */
function stateDocs() {
  const o = {};
  try { const imp = mod('orch-improve'); o.digest7d = imp && imp.digest ? imp.digest(7) : null; const ps = imp ? imp.list() : []; const by = {}; for (const p of ps) { const k = `${p.source || '-'}:${p.status}`; by[k] = (by[k] || 0) + 1; } o.proposals = by; o.applyFailed = ps.filter(p => p.status === 'apply-failed').slice(0, 10).map(p => `${p.id} ${String(p.title).slice(0, 80)}`); } catch (e) { errlog.note('orch-vision', 'proposals', e); }
  try { const sc = mod('orch-selfcheck'); const r = sc && sc.result ? sc.result() : null; if (r && r.checks) o.selfcheck = Object.fromEntries(Object.entries(r.checks).map(([k, v]) => [k, { status: v.status, count: v.count, items: (v.items || []).slice(0, 5).map(i => `${i.level} ${i.what}`) }])); } catch (e) { errlog.note('orch-vision', 'selfcheck', e); }
  try { const w = mod('orch-watch'); const inc = w ? w.list(400) : []; const cut = Date.now() - 7 * 86400000; const by = {}; for (const i of inc) if ((i.ms || 0) >= cut) { const k = `${i.rule}:${i.status}`; by[k] = (by[k] || 0) + 1; } o.incidents7d = by; } catch (e) { errlog.note('orch-vision', 'incidents', e); }
  try { const vd = verifyDir(); const tm = {}; for (const id of fs.readdirSync(vd)) { const t = readJson(path.join(vd, id, 'run_timing.json'), null); if (Array.isArray(t) && t.length) { const l = t[t.length - 1]; tm[id] = { at: l.run_at, wallMin: l.wall_min, top: (l.top || []).slice(0, 3).map(x => `${x.stage} ${x.tool} ${x.min}분`) }; } } o.checklistTiming = tm; } catch { /* 소요표 없음 */ }
  try { const ch = readText(path.join(opts.vmDir || path.join(P().root, 'tools', 'VibeManager'), 'CHANGELOG.md'), 400000); const d = new Date(); const ds = [0, 1].map(k => { const x = new Date(d.getTime() - k * 86400000); return `${x.getFullYear()}-${two(x.getMonth() + 1)}-${two(x.getDate())}`; }); o.changes24h = ch.split('\n').filter(l => /^## /.test(l) && ds.some(s => l.includes(s))).slice(0, 40).map(l => l.slice(3, 200)); } catch { /* 변경 기록 없음 */ }
  try { const lg = mod('orch-ledger'); if (lg) { if (!lg.ready()) lg.init({ paths: () => P() }); const s = lg.stats(7); o.interventions7d = { total: s.total, byRule: s.byRule, falses: s.falses.slice(-10), observe: s.observe, overdue: s.overdue }; } } catch (e) { errlog.note('orch-vision', 'interventions', e); } // 2026-11-20 VMO 개입 장부(오판, 관찰 모드)
  // 2026-11-23 개선안 20261123000643_VISION 단계 4: 문장 규칙(S11) 판정 수치 = 대상 문장 잔량(remain), 7일 안 점검 사이 증가 합(newSum7d), 반영 게이트가 막은 개선안 수(gateBlocked7d)
  try {
    const cut = Date.now() - 7 * 86400000; const sc = mod('orch-selfcheck'); const r = sc && sc.result ? sc.result() : null; const s11 = r && r.checks && r.checks.S11;
    const rows = []; let hl = ''; try { hl = fs.readFileSync(path.join(P().vibeDir, 'orch', 'selfcheck', 'history.jsonl'), 'utf8'); } catch { hl = ''; }
    for (const ln of hl.split('\n')) { if (!ln.includes('"S11"')) continue; try { const j = JSON.parse(ln); const m = /^(\w+):(\d+)$/.exec((j.status || {}).S11 || ''); const ms = Date.parse(String(j.at || '').replace(' ', 'T')); if (m && m[1] !== 'skip' && Number.isFinite(ms)) rows.push({ at: j.at, ms, n: Number(m[2]) }); } catch { /* 깨진 줄 건너뜀 */ } }
    const rises = []; for (let i = 1; i < rows.length; i++) if (rows[i].ms >= cut && rows[i].n > rows[i - 1].n) rises.push({ at: rows[i].at, from: rows[i - 1].n, to: rows[i].n });
    const ps = mod('orch-improve') ? mod('orch-improve').list() : []; const blocked = ps.filter(p => p.gate && (p.gate.newBad || []).some(x => /^S11 /.test(x)) && (p.autoMs || p.applyStartMs || 0) >= cut).length;
    o.styleRule = { remain: s11 && s11.status !== 'skip' ? (s11.status === 'ok' ? 0 : s11.count) : null, remainAt: s11 ? s11.at || '' : '', newSum7d: rises.reduce((a, x) => a + x.to - x.from, 0), rises7d: rises.slice(-10), gateBlocked7d: blocked, measured7d: rows.filter(x => x.ms >= cut).length };
    // 개선안 20261127103943_SELF(L4 원장 20261125000616_VISION 단계 4): 효력 시각 = 원장 판정 단계 전 단계 개선안 중 마지막 효력. 효력 뒤 증가마다 정리 소요(분)와 24시간 초과 여부
    try { const ef = styleEffMs(cfg()); const se = styleEffect(rows, { effMs: ef.ms, now: Date.now(), limitH: Number(cfg().styleCleanHours) || 24 });
      Object.assign(o.styleRule, { effAt: ef.ms ? nowLocal(ef.ms) : '', effNote: ef.note, effPlan: ef.plan, risesAfterEff: se.rises.slice(-10), openAfterEff: se.open, overdueAfterEff: se.overdue, maxCleanMin: se.maxCleanMin, limitH: se.limitH }); } catch (e) { errlog.note('orch-vision', 'styleEffect', e); }
  } catch (e) { errlog.note('orch-vision', 'styleRule', e); }
  try { o.checklistEffect = checklistEffect(cfg()); } catch (e) { errlog.note('orch-vision', 'checklistEffect', e); }
  try { const uc = mod('orch-usercheck'); const lj = readJson(path.join(P().vibeDir, 'orch', 'usercheck', 'learn.json'), {}); o.userLearn = { lastAt: lj.lastAt || '', lastResult: lj.lastResult || '', excluded: (lj.excluded || []).slice(-10) }; if (uc && uc.pendingPrompts) o.userPromptsPending = uc.pendingPrompts().length; } catch (e) { errlog.note('orch-vision', 'usercheck', e); }
  return o;
}
const READ_TOOLS = 'Skill,Read,Glob,Grep,Bash(git log*),Bash(git diff*),Bash(git status*)';
function buildPrompt(c) {
  const known = (mod('orch-improve') ? mod('orch-improve').list() : []).filter(p => p.source === 'vision' || /^(pending|rejected)$/.test(p.status)).slice(0, 40).map(p => ({ title: p.title, status: p.status, source: p.source, reason: p.reason || '' }));
  return [
    '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 하루 1회 큰 그림 점검이다. 파일을 고치지 않는다(읽기만).',
    'Skill 도구로 vmo-diagnosis-ladder 를 불러 어긋난 목적마다 단계(L3 구조 · L4 개념)를 판정한다. L4 로 판정한 목적은 vmo-concept-review 를 불러 그 순서대로 개념 재정립안을 낸다(impact core, level L4, 제목 "개념 재정립: …").',
    'VibeManager(VM = VMO, VMW, VMU, VMA 네 창. VMO: 감시, 자가 복구, 자가진단, 개선안, 에이전트. VMW: 업무 작업. VMU: UI별 작업. VMA: 화면 ID 없는 BATCH JOB, VM 작업. 공통 기능)가 아래 [목적] 에 맞게 움직이는지 판단한다.',
    '',
    '할 일',
    '1. [목적] 에서 사용자가 요구한 목적을 항목으로 뽑고, 항목마다 지금 상태가 맞음/어긋남/미확인 인지 [실행 상태] 수치와 소스를 근거로 판단한다.',
    '1-1. 목적 "VM 고정 문구가 문장 규칙을 지킴"(S11)은 [실행 상태] styleRule 의 효력 뒤 수치로 판정한다. effAt(전환 원장 effPlan 의 효력 시각)이 비었으면 미확인(사유 effNote). remain(점검 시점 잔량)이 0 이고 overdueAfterEff(효력 뒤 새로 생긴 위반 중 limitH 시간 안에 정리 안 된 것)가 0 이면 맞음. remain 이 0 보다 크거나 overdueAfterEff 가 1 이상이면 어긋남. 아직 limitH 안인 열린 위반(openAfterEff)만 있으면 맞음으로 두고 남은 시간을 적는다. remain 이 null 이거나 measured7d 가 0 이면 미확인. 효력 전 증가(newSum7d 중 effAt 전)로 어긋남을 내지 않는다. evidence 에 effAt, remain, remainAt, 효력 뒤 증가마다 정리 소요(cleanMin) 또는 열린 시간(openMin)을 적는다. 줄 머리 상태 표지와 메뉴 이름 인용은 doc_style.py 가 문장에서 빼므로 위반으로 세지 않는다.',
    '1-2. 목적 "CheckList 화면 1개 10분, 길어야 30분"은 [실행 상태] checklistEffect 로만 판정한다. effAt(같은 목적 L4 안 proposal 효력과 목적 원장 효력 중 늦은 시각, effFrom 이 어느 쪽인지 표시)이 비었거나 runsAfter(효력 뒤 끝난 CheckList 체인)가 0건이면 미확인(사유 "실측 대기: 효력 뒤 CheckList 0건" 또는 note). runsAfter 중 firstDocMin(측정 1회와 문서 1판 소요)이 targetMin 보다 큰 건이 1건 이상이면 어긋남, 0건이면 맞음. firstDocMin 이 null(1판 없음)인 건은 chainMin 으로 판정하고, 1판이 있으면 chainMin 은 표시만 한다. 효력 전 자료(checklistTiming, digest7d)로 이 목적을 어긋남으로 판정하지 않는다. stopNoDoc 이 true 인 행(1판 전 중지, 창 다시 로드로 끊김)은 판정에 쓰지 않고 표시만 한다. source 가 direct 인 행(VM 체인 밖에서 돈 CheckList, run_timing.json 기록)은 firstDocMin 으로 같은 기준을 쓴다. openChain 이 있는 direct 행(끝 기록 없는 체인 안의 측정)은 1판 경계를 알 수 없어 미확인으로 두고 표시만 한다. 판정에 쓴 실행의 outsidePct(1판 구간 중 단계 밖 시간 비율)가 10 보다 크면 그 실행은 미확인(귀속 부족)으로 두고 단계 밖 분을 적는다. 어긋남이면 stageMin 상위 3단계(budget 이 있으면 overBudget 단계)와 concurrent(동시 실행 체인 수)를 근거로 적고, 속도 개선안은 그 단계에만 판정 결과가 같은 대체안(ledger_diff.py 차이 0건 조건)으로 낸다. remaining(목적 원장에 남은 구현)이 있어도 판정은 같은 기준으로 내고, 남은 구현 항목은 VMO 가 개선안으로 등록하므로(orch-worklist.js purposeTick) 같은 내용의 안을 새로 올리지 않는다. evidence 에 effAt, remaining, runsAfter 건수, 판정에 쓴 runId 와 firstDocMin 을 적는다.',
    '2. 어긋난 항목은 원인(어느 파일, 어느 함수, 어느 설정)을 소스에서 확인한다. tools/VibeManager, tools/Harness, tools/E2E 를 읽는다.',
    '3. 구조 문제(감시 빈틈, 목적과 다른 동작, 반복되는 사용자 지적, CheckList 판정 결과가 AS-IS 와 달라지는 위험)를 개선 방향으로 올린다.',
    `4. 개선안은 최대 ${c.visionMaxPerRun}건. 근거 수치와 출처가 없으면 올리지 않는다. 이미 올라온 안(아래 목록), 반려된 안과 같은 내용은 올리지 않는다.`,
    '5. CheckList 속도 개선은 CheckList 판정 결과가 같은 대체 방법만 올린다(할 일을 빼는 안 금지).',
    '6. 반영은 자동 반영 기준(orch-selfcheck.js autoEligible)을 따른다. ' + (() => { try { return require('./orch-selfcheck').approvalNote(); } catch { return ''; } })() + ' plain 에 업무 말로 무엇이 바뀌는지, 위험, 되돌리는 법을 적는다.',
    '8. 기능 개선과 기능 추가(2026-11-26 사용자 지시 "VMO 기능에 한계 없음"): VM 전 과정(파싱 → 분석 → 개발 → 보완 → 시험 → CheckList)과 VMW 업무 작업을 단계마다 따라가며 사람이 손으로 하고 있는 일, 빠진 도구, 끊긴 연결(생성기 없이 수작업 1화면에만 있는 사실 파일 등)을 찾아 기능 추가 안을 낸다. 요청받지 않은 기능도 목적에 필요하면 올린다.',
    '9. UI MODE 전환 준비(차주부터 UI/DB MODE 로 AS-IS → TO-BE 화면 전환 개발): UI 개발 경로(tools/Harness gen.js·check.js 게이트, 화면별 대조표 __asis-mapping__.md, 참조 화면 DMF0004~0006 패턴, 신규 화면 필수 3종 ui-dynamic-property-management·menu-button-dynamic-fetch·ui-category-setup-column-meta, 화면 완료 게이트 screen-completion-gate G1~G11, 작업 모드 전환 set_scope.py, 보완 체인 보완 메뉴)을 점검해 UI 개발이 누락 없이 끝까지 돌도록 부족한 생성기·게이트·VMO 감시·체인 단계를 안으로 올린다. 개발 중 CheckList 가 같은 기준으로 바로 잴 수 있는지도 본다.',
    '10. UI/UX 추천: VM·VMO·VMW 웹뷰(tools/VibeManager 의 workbench.js, orchestra.js, jobs.js, flow-panel.js, menu-view.js, prompt-panel.js, history.js, tabview.js 와 media 폴더)를 읽고, 사용자가 요청한 부분에 한정하지 않고 지금 널리 쓰이는 UI/UX 관행(정보 위계와 요약 먼저, 진행 상태와 남은 시간 표시, 빈 상태·오류 안내와 다음 행동, 키보드 접근성, 일관된 컴포넌트와 간격, 다크 모드, 좁은 폭 대응, 알림 과다 줄이기)에 비춰 개선안을 낸다. 근거는 화면 파일:줄과 어긋난 관행.',
    '7. 감·예측 금지. 확인하지 못한 것은 "미확인" 으로 적는다. 문장은 한국어 업무 문서 문체(수식어, 번역투, 줄표 금지).',
    '',
    '마지막 출력은 JSON 코드 블록 1개다.',
    require('./orch-improve').IMPACT_RULE,
    require('./orch-improve').VERIFY_RULE,
    require('./orch-proptarget').FIELDS_RULE,
    require('./orch-ladder').DONE_PROBE_NOTE || '', // 개선안 20261217121958_SELF
    '```json',
    '{ "summary": "3문장 이내", "purposes": [ { "purpose": "", "source": "근거 문서", "verdict": "맞음|어긋남|미확인", "evidence": "수치와 출처" } ], "proposals": [ { "title": "", "impact": "core|fix", "level": "L1|L2|L3|L4", "levelWhy": "", "evidence": "수치와 출처 파일", "targets": ["바꿀 파일 경로"], "newFiles": [], "deletes": [], "before_after": "변경 전 → 변경 후", "verify": "검증 명령과 반영 전 값 → 반영 뒤 기대값", "rollback": "되돌리는 방법", "sig": "같은 안을 가릴 짧은 서명", "doneProbe": [{ "file": "", "has": "" }], "plain": { "what": "", "risk": "", "undo": "" } } ] }',
    '```',
    '',
    '[목적]', ...purposeDocs().map(d => `--- ${d.src}\n${d.text}`),
    '',
    '[실행 상태]', JSON.stringify(stateDocs(), null, 1).slice(0, 60000),
    '',
    `[이미 올라온 개선안 ${known.length}건]`, known.length ? JSON.stringify(known, null, 1) : '없음',
  ].join('\n');
}

let hostLag = null; try { hostLag = require('./host-lag'); } catch { hostLag = null; } // 2026-12-03 멈춤 기록(host-lag.js): 이 작업 이름을 멈춘 구간 기록에 남김
const lag = (n, fn) => (hostLag ? hostLag.wrap(n, fn) : fn());
/** 큰 그림 점검 1회. manual = 단추. 반환 { ok, added, dups, file } | { skipped } */
async function run(manual) {
  // 2026-12-08 사용자 지시 '큰그림 점검의 경우에 컨설팅 업무에 포함되므로 큰그림 점검은 하지 않도록': 주기, 단추 모두 실행 안 함. 목적 점검은 컨설턴트 역할(orch-consult.js, orch-roles.js)이 맡음
  //   지난 결과 보기, 컨설팅 연결(init 이 orch-consult 를 같이 초기화)은 그대로 둠. 다시 켜기 = harness.json orch.visionRetired false
  { const c0 = cfg(); if (c0.visionRetired !== false) return { skipped: '큰 그림 점검은 컨설팅에 포함되어 하지 않음(2026-12-08). Overall Review 의 컨설팅 단추를 씀' }; }
  const c = cfg(); if (!manual && (c.enabled === false || !c.visionEnabled)) return { skipped: '꺼짐' };
  if (running) return { skipped: '점검 중' };
  const agent = mod('orch-agent'); if (!agent || !agent.runClaude) return { skipped: '에이전트 없음' };
  // 2026-12-07 사용자 지적 '90% 상한이면 AI 작업을 멈춰야 하는데, 방금 큰그림이 실행되는것이 보였습니다': 종전엔 시작 표시와 지시문 만들기(1.6~2.6초) 뒤에 withLock 이 상한으로 막아
  //   화면에 점검 시작이 보였음(events ai.limit 15:21:40, 16:00:16 · Claude 실행 없음). 상한이면 시작 표시 전에 멈춤(사람 지시도 같음)
  { const L = agent.aiLimit ? agent.aiLimit() : null; if (L && L.stop) { try { agent.limitNote && agent.limitNote(L, '큰 그림 점검'); } catch { } return { skipped: L.why, limit: true }; } }
  let endMsg = null; // 개선안 20261202035715_SELF: 끝 알림(end)은 running 을 끈 뒤 finally 에서 보냄
  running = (async () => {
    const t0 = Date.now(); say('start', { manual: !!manual });
    const prompt = lag('큰 그림 점검 지시문 만들기', () => buildPrompt(c));
    const r = await agent.withLock('vision', async () => { agent.say('start', { id: 'vision', text: '큰 그림 점검. VM, VMO 가 목적에 맞는지 판단' }); const r0 = await agent.runClaude(prompt, { label: '큰 그림 점검', permissionMode: 'default', allowedTools: READ_TOOLS });
      // 개선안 20261128202935_SELF: 결과 JSON 문법 오류면 같은 세션에 고친 JSON 만 1회 다시 요청함(자리를 쥔 채)
      if (r0 && r0.ok && agent.jsonOrRetry) r0.jr = await agent.jsonOrRetry(r0, { label: '큰 그림 점검', permissionMode: 'default', allowedTools: READ_TOOLS });
      return r0; });
    if (r && r.busy) { endMsg = { own: { ok: false, why: '에이전트 사용 중' } }; return { skipped: '에이전트 사용 중' }; }
    const jr = r.jr || null; const out = jr ? jr.out : agent.lastJsonBlock(r.text); const m = { lastMs: Date.now(), lastAt: nowLocal(), manual: !!manual, sec: Math.round((Date.now() - t0) / 1000), log: r.log || '' };
    if (jr && jr.r2) m.retryLog = jr.r2.log || '';
    if (!r.ok || !out) { m.lastResult = !r.ok ? `점검 실패 exit ${r.code}${r.timedOut ? ' (시간 초과)' : ''}` : (jr && jr.err) ? `JSON 문법 오류 ${jr.err.pos || '위치 미확인'}, ${jr.retried ? '다시 받기 실패' : '다시 받기 안 함(세션 없음)'}` : '결과 JSON 없음'; writeJson(path.join(vDir(), 'meta.json'), m); endMsg = { agent: { id: 'vision', ok: false, text: `큰 그림 점검 ${m.lastResult}` }, own: { ok: false, why: m.lastResult } }; return { ok: false, why: m.lastResult }; }
    const imp = mod('orch-improve'); let added = 0, dups = 0; const ids = [];
    for (const o of (Array.isArray(out.proposals) ? out.proposals : []).slice(0, c.visionMaxPerRun)) { if (!o || !o.title || !o.evidence) continue; const a = imp ? imp.add(o, 'vision') : {}; if (a.id) { added++; ids.push(a.id); } else dups++; }
    const file = path.join(vDir(), `${stamp()}.json`); writeJson(file, { at: nowLocal(), summary: String(out.summary || ''), purposes: Array.isArray(out.purposes) ? out.purposes.slice(0, 40) : [], proposals: ids, log: r.log || '' });
    const miss = (out.purposes || []).filter(p => p && p.verdict === '어긋남').length;
    m.lastResult = `목적 ${(out.purposes || []).length}건 중 어긋남 ${miss} · 개선안 ${added}건 등록${dups ? ` · 중복 ${dups}건 제외` : ''}`; m.summary = String(out.summary || '').slice(0, 600); m.file = path.relative(P().root, file); m.purposes = (out.purposes || []).slice(0, 40);
    writeJson(path.join(vDir(), 'meta.json'), m);
    endMsg = { agent: { id: 'vision', ok: true, text: `큰 그림 점검 완료. ${m.lastResult}. ${m.summary}` }, own: { ok: true, added }, note: added ? `큰 그림 점검: 개선안 ${added}건 승인 대기` : '' };
    if (orchEv) orchEv.emit('vision', { added, miss, sec: m.sec });
    return { ok: true, added, dups, file: m.file };
  })();
  try { return await running; } catch (e) { errlog.note('orch-vision', 'run', e); return { ok: false, why: e.message }; } finally {
    running = null;
    if (endMsg) { if (endMsg.agent) { try { agent.say('end', endMsg.agent); } catch (e) { errlog.note('orch-vision', 'agentEnd', e); } } say('end', endMsg.own); if (endMsg.note && notifier) { try { notifier(endMsg.note); } catch (e) { errlog.note('orch-vision', 'notify', e); } } }
  }
}

function init(o) {
  getPaths = o.paths; opts = o || {}; notifier = o.notify || null;
  try { require('./orch-consult').init({ paths: o.paths, notify: o.notify, noTimer: o.noTimer, noRegular: byRole() }); /* 2026-12-10 improveByRole = 주기 컨설팅 타이머 안 띄움(Role 컨설턴트가 맡음) · 개선안 20261212120427_INC: 정기 실행만 끄고 직접 요청 대기열 확인은 돎 */ } catch (e) { errlog.note('orch-vision', 'consult init', e); }
  try { require('./orch-afterwork').init({ paths: o.paths, notify: o.notify, noListen: o.noTimer }); } catch (e) { errlog.note('orch-vision', 'afterwork init', e); } // 2026-11-26 사용자 지시 '작업 종료 시 개선항목 찾아서 자동 진행'(orch-afterwork.js) // 2026-11-26 VMO 컨설팅 검토(orch-consult.js) — 큰 그림 점검과 같은 paths·알림, 자기 타이머
  if (timer) return;
  if (o.noTimer) return;
  timer = setInterval(() => { try { if (due()) run(false); } catch (e) { errlog.note('orch-vision', 'timer', e); } }, 3600000);
  // 2026-11-26 개선안 20261126182422_SELF(R254): 실행 기록(meta.json lastMs)이 없으면(신설, 기록 삭제) 60초 뒤 바로 기동. 기록이 있으면 종전대로 창을 연 뒤 10분(다시 로드 때마다 바로 도는 일은 due() 의 일수 조건이 막음)
  const first = setTimeout(() => { try { if (due()) run(false); } catch (e) { errlog.note('orch-vision', 'first', e); } }, firstDelayMs()); if (first.unref) first.unref();
}
function dispose() { try { require('./orch-consult').dispose(); } catch { /* 없음 */ } try { require('./orch-afterwork').dispose(); } catch { /* 없음 */ } if (timer) { clearInterval(timer); timer = null; } }
module.exports = { byRole, firstDelayMs, init, dispose, on, run, due, meta, buildPrompt, purposeDocs, stateDocs, checklistEffect, styleEffect, styleEffMs, DEF };
