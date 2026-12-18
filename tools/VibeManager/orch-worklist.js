// vm-hot: reinit
// 2026-11-23 개선안 20261120183740_VISION(L4 개념 재정립 · 문서 .vibe/orch/vision/concept_20261120_L4_useraxis_vmoCadence.md): 열린 일 장부.
//   종전: VMO 는 새 사건, 새 점검 실패, 새 반영 실패에 1번 반응하고 이미 열린 일은 하루 1회 진단 전까지 다시 보지 않았다
//     (2026-11-20 18:27 result.json U3 조치 기록 없는 열린 사건 10건 174~209분 · R12 는 agentRules 밖이라 에이전트가 건너뜀).
//   지금: 자가진단 tick(10분 · selfLightMin)마다 열린 일 전부(열린 사건, 자동 반영 대기 개선안, 반영 실패 안)를 이 장부 하나에서 본다.
//     일마다 담당 1개와 시한(worklistDueMin 60분)을 둔다. 시한 안에 조치 기록이나 기다리는 사유가 없으면 담당에게 다시 넘기고 그 사실을 일에 기록한다.
//   담당: R12 = 자가진단 진단(selfdiag) · agentRules 규칙 = 에이전트(agent) · R6 R7 R8 R9 = 코드 조치(code, 에이전트 대기열이 codeAction 먼저 실행)
//     · 자동 반영 대상 개선안 = 자동 반영(autoapply) · 반영 실패 안 = 실패 진단(repair) · 승인 대상 = 사용자(user) · 그 밖 = 담당 없음(none, 막힘으로 표시)
//   기다리는 사유: 조치 중, 에이전트 대기열, 에이전트 꺼짐, 시간당 상한, 관찰 모드, 진단 간격, 사용자 확인, 승인 대기, 실행 중 작업이 읽는 도구, 반영 중
//   다시 넘김은 일마다 worklistMaxHandoff(3)번까지. 넘긴 뒤에도 진척이 없으면 막힘(stuck)으로 두고 사용자 지적 감지기 U3(vmoCadence)가 알린다.
//   호출(개선안 20261124093730_SELF, L4 단계 원장 20261124000718_VISION 단계 3): orch-selfcheck.js worklistCycle 이 selfLightMin 분마다와 새 사건이 생긴 tick 에 tick 을 부르고,
//     diagIds 가 있으면 자가진단 진단 1회 뒤 noteDiag 로 사건마다 조치 기록 1건을 남긴다. 장부가 켜져 있으면 새 사건 진단(selfDiagOnFail)도 이 경로만 쓴다
//   끄기: harness.json orch.worklistEnabled false = 종전 반응 경로(새 사건 + 반영 1건 뒤 tick 종료)
//   목적 원장 남은 구현(개선안 20261129140134_VISION): tick 마다 purposeTick 이 .vibe/orch/purpose_ledger.json 의 open 항목마다 개선안 1건을 한 번만 등록하고,
//     반영 뒤 같은 화면 전후 원장 대조(ledger_diff.json 차이 0건)가 있으면 그 항목을 done 으로 바꾼다. 끄기 = orch.purposeItems false 또는 orch.purposeLedger false
//     개선안 20261204044431_VISION: 대조 = 같은 검사기 지문, 같은 데이터 시점의 종전·새 방식 측정(contrastOf). 차이 행 원인 분류로 되돌림 안 등록, 미확인 근거 붙임
//   기록: .vibe/orch/worklist.json(최근 장부 · 화면 표시) · handoff 횟수는 같은 파일 handoffs
'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { worklistEnabled: true, worklistDueMin: 60, worklistMaxHandoff: 3, selfDiagGapMin: 60, needUserContract: true, agentRules: ['R1', 'R2', 'R3', 'R4', 'R5', 'R10', 'R11', 'R13', 'R14'] };
// 개선안 20261126103110_SELF(L4 단계 원장 20261124000718_VISION 단계 4, 흡수한 안 20261124000237_VISION): need-user 계약.
//   종전: need-user 사건은 규칙 담당(에이전트, 코드 조치)으로 장부에 오르고 기다리는 사유 '사용자 확인'으로 멈춤(2026-11-24 S7 need-user 4건 76~86시간).
//   지금: 사용자 행동이 기록된 사건(agent.next_for_user)만 담당 사용자. 원인이 VM, VMO 코드인 사건과 사용자 행동 기록이 없는 사건은 담당 VMO 로 두고,
//     시한을 넘기면 사건을 다시 열어 담당 경로(R12 = 자가진단 진단, 그 밖 = 에이전트)에 fix 개선안 지시와 함께 넘긴다. 개선안이 붙은 사건 = 담당 VMO, 기다리는 사유 '개선안 진행'
//   끄기: harness.json orch.needUserContract false = 종전(규칙 담당 + '사용자 확인')
const VM_CODE_RE = /tools[\\/]VibeManager|\borch-[a-z-]+\.js|\b(workbench|job-runner|chain-runner|extension|server-svc)\.js|VM 감시기|VMO 코드/;
const CONTRACT_NOTE = 'need-user 계약: 원인이 VM, VMO 코드(tools/VibeManager)면 need-user 로 끝내지 말고 status proposal 로 fix 개선안을 낸다. 사용자에게 넘길 때는 next_for_user 에 사용자가 할 행동을 적는다. 둘 다 아니면 원인 확인을 이어 간다';
const CODE_RULES = ['R6', 'R7', 'R8', 'R9'];
const OWNER_KO = { selfdiag: '자가진단 진단', agent: '에이전트', code: '코드 조치', autoapply: '자동 반영', repair: '반영 실패 진단', user: '사용자', vmo: 'VMO', none: '담당 없음' }; // vmo = L4 단계 원장 남은 단계, need-user 계약으로 VMO 가 이어 가는 사건
// 개선안 20261124000718_VISION: L4 단계 원장(orch-ladder planSteps)의 남은 단계 = 열린 일(kind plan-step, 담당 vmo, 시한 = 단계 준비 시각 + worklistDueMin · 관찰 단계는 관찰 끝 시각).
//   시한을 넘기고 기다리는 사유가 없으면 다음 행동(하위 안 생성 또는 관찰 판정, orch-ladder planDue)을 1회 실행하고 다시 넘김 횟수를 남긴다
const TAG = '열린 일 장부';

let getPaths = null; let opts = {};
const P = () => getPaths();
// 검증 폴더(개선안 20261217230659_SELF_2). paths.verifyDir, 없으면 vibe-ctx 기본값과 같은 root/Doc/verify. 문구에는 root 상대 경로
const verifyDir = () => P().verifyDir || path.join(P().root, 'Doc/verify');
const verifyRel = () => path.relative(P().root, verifyDir()).replace(/\\/g, '/');
const file =() => path.join(P().vibeDir, 'orch', 'worklist.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', JSON.stringify(v, null, 1), 'utf8'); try { require('./fs-retry').renameSyncRetry(f + '.t', f); } catch { fs.copyFileSync(f + '.t', f); try { fs.unlinkSync(f + '.t'); } catch { } } return true; } catch (e) { errlog.note('orch-worklist', 'writeJson', e); return false; } }; // 2026-11-26 개선안 20261126164445_VISION: 쓰기와 바꾸기 일시 실패 재시도(fs-retry.js)
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const mod = n => { if (opts.mods && n in opts.mods) return opts.mods[n]; try { return require('./mod-load').load('orch-worklist', n); } catch (e) { errlog.note('orch-worklist', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); }
const tms = s => { const v = Date.parse(String(s || '')); return Number.isFinite(v) ? v : 0; };
const lastAt = arr => (arr || []).reduce((m, h) => Math.max(m, tms(h && h.at)), 0);

function ownerOfIncident(inc, c) { if (c.agentAllIncidents !== false && !CODE_RULES.includes(inc.rule)) return 'agent'; /* 2026-12-04 사용자 지시: 사건 창 목록 = 에이전트 자동 진행(R12 포함) */ if (inc.rule === 'R12') return 'selfdiag'; if ((c.agentRules || []).includes(inc.rule)) return 'agent'; if (CODE_RULES.includes(inc.rule)) return 'code'; return 'none'; }
/** need-user 사건의 담당(계약). 반환 { owner: 'user'|'vmo', why, next, wait } */
//   원인 글 = agent.cause(결과 JSON 이 없을 때만 마지막 기록). 기록 글의 '허용 범위 밖 파일 변경: tools/VibeManager/CHANGELOG.md' 같은 부기를 원인으로 읽지 않음
//   getProp(id) = 개선안 조회(선택). 개선안이 끝난 상태(반영, 반려 등)면 기다리는 사유 없이 VMO 가 확인 뒤 닫기를 이어 감
//   개선안 20261215011508_SELF: effOf(p) = 효력 시각(orch-improve effectiveMsOf). planned = '단계 진행' 대기. applied + needsReload + 효력 전 = '창 다시 로드 대기'.
//     applied + 효력 시작 = sinceMs(효력 시각, effOf 없으면 appliedMs)를 돌려주고 build 가 시한을 max(마지막 기록, sinceMs) + worklistDueMin 으로 셈.
//     종전: 개선안을 기다린 시간이 시한에 남아 반영 직후 진단에 다시 넘김(2026-12-15 01:12 사건 7건, 12-14 23:45 2건). appliedMs 없음, rejected = 종전
function needUserContract(inc, getProp, effOf) {
  const ag = (inc && inc.agent) || {}; const acts = (inc && inc.actions) || [];
  const userAct = String(ag.next_for_user || '').trim(); const cause = inc && inc.agent ? String(ag.cause || '') : String((acts[acts.length - 1] || {}).what || '');
  if (inc && inc.proposal) {
    let ps = ''; let p = null; try { p = getProp ? getProp(inc.proposal) : null; ps = p ? String(p.status || '') : ''; } catch { ps = ''; }
    const id = inc.proposal;
    if (ps === 'planned') return { owner: 'vmo', why: `개선안 ${id} planned`, next: `개선안 ${id} 남은 단계`, wait: `개선안 ${id} 단계 진행` };
    if (ps === 'applied') {
      let eff = null; let hasEff = false; try { if (typeof effOf === 'function') { hasEff = true; eff = effOf(p); } } catch (e) { errlog.note('orch-worklist', `effectiveMsOf ${id}`, e); hasEff = false; }
      const am = Number(p.appliedMs) || 0;
      if (p.needsReload && hasEff && eff == null && am) return { owner: 'vmo', why: `개선안 ${id} applied`, next: '창 다시 로드 뒤 개선안 결과 확인', wait: `개선안 ${id} 창 다시 로드 대기` };
      const since = hasEff ? Number(eff) || 0 : am;
      if (since > 0) return { owner: 'vmo', why: `개선안 ${id} applied`, next: '개선안 결과 확인 뒤 사건 닫기', wait: '', sinceMs: since };
    }
    if (ps && !/^(pending|approved|applying|apply-failed)$/.test(ps)) return { owner: 'vmo', why: `개선안 ${inc.proposal} ${ps}`, next: '개선안 결과 확인 뒤 사건 닫기', wait: '' };
    return { owner: 'vmo', why: `개선안 ${inc.proposal} 로 이어 감`, next: `개선안 ${inc.proposal} 반영`, wait: `개선안 ${inc.proposal} 진행` };
  }
  if (VM_CODE_RE.test(cause) && ag.cause_class !== 'env' && ag.cause_class !== 'screen') return { owner: 'vmo', why: '원인이 VM, VMO 코드', next: 'fix 개선안 생성', wait: '' };
  if (userAct) return { owner: 'user', why: '사용자 행동 기록 있음', next: userAct.slice(0, 200), wait: `사용자 확인: ${userAct.slice(0, 80)}` };
  return { owner: 'vmo', why: '사용자 행동 기록 없음', next: '원인 확인 이어 감', wait: '' };
}

/** 자가진단 담당 사건의 처리 중 개선안 대기(개선안 20261201120856_SELF). handler.ref 개선안을 읽고 superseded 면 이어진 마지막 안을 따라감.
 *   상태 pending, approved, applying, apply-failed = '개선안 <id> 진행'(시한 뒤 다시 넘기지 않고 막힘으로 세지 않음). 반영 완료, 반려, 개선안 없음, 조회 실패, ref 빈 값 = ''(종전대로 시한 뒤 넘김)
 *   종전: selfdiag 분기는 handler 를 보지 않아 20261201_090105_R12_ALL(ref 20261201090516_SELF pending)을 60분마다 다시 진단에 넘김(handed 3). orch-usercheck.js 는 ref 가 있으면 진행으로 봄 */
function refWait(inc, imp) { return propWait(String((inc && inc.handler && inc.handler.ref) || '').trim(), imp); }
/** 에이전트, 코드 조치 담당 사건의 개선안 대기(개선안 20261213004643_INC). 사건 자신의 개선안(inc.proposal)을 먼저 보고, 비어 있을 때만 handler.ref 를 봄.
 *   자기 안이 반영 완료, 반려면 handler.ref 안이 열려 있어도 ''(종전대로 시한 뒤 넘김)
 *   종전: handler 가 다른 안으로 바뀐 사건(20261212_212917_R12_ALL, 자기 안 20261212144520_INC)을 에이전트에 다시 넘김 */
function ownWait(inc, imp) { const own = String((inc && inc.proposal) || '').trim(); return own ? propWait(own, imp) : refWait(inc, imp); }
/** 개선안 1건을 마지막 안까지 따라가 열려 있으면 '개선안 <id> 진행', 아니면 '' */
/** 에이전트, 코드 조치 담당 사건의 자기 안(inc.proposal) 효력 시각(개선안 20261215231345_SELF). applied 가 아니거나 효력 시각이 없으면 0
 *   효력 시각 = orch-improve effectiveMsOf(없으면 appliedMs). build 가 시한을 max(마지막 기록, 효력 시각) + worklistDueMin 으로 셈
 *   종전: agent/code 분기는 sinceMs 를 쓰지 않아 반영 직후에도 마지막 기록 + 60분으로 다시 넘김 */
function ownSinceMs(inc, imp) {
  const own = String((inc && inc.proposal) || '').trim(); if (!own || !imp || typeof imp.get !== 'function') return 0;
  let p = null; try { p = imp.get(own); } catch (e) { errlog.note('orch-worklist', `ownSinceMs ${own}`, e); return 0; }
  if (!p || p.status !== 'applied') return 0;
  try { return Number(typeof imp.effectiveMsOf === 'function' ? imp.effectiveMsOf(p) : p.appliedMs) || 0; } catch (e) { errlog.note('orch-worklist', `effectiveMsOf ${own}`, e); return 0; }
}
function propWait(ref, imp) {
  if (!ref || !imp || typeof imp.get !== 'function') return '';
  let q = null; try { const byId = id => imp.get(id) || null; q = require('./orch-propstate').lastOf(byId(ref), byId); } catch (e) { errlog.note('orch-worklist', `propWait ${ref}`, e); return ''; }
  return q && /^(pending|approved|applying|apply-failed)$/.test(String(q.status || '')) ? `개선안 ${q.id || ref} 진행` : '';
}

/** 반영 실패 안의 사람 판단 대기(개선안 20261130104056_SELF). 판정 = orch-propstate.stateOf(U11, U21 과 같음). 재진단 stop 뒤 새 반영 실패가 있으면 대기 아님 */
//   needsUser 는 stop 과 함께 켜져 새 실패 뒤에도 남으므로 stop 이 아닌 안(재추출 실패로 사람 확인, orch-longrun)만 봄. stateOf 에는 넣지 않음
function userWait(p, props) { return require('./orch-propstate').stateOf(p, id => props.find(q => q && q.id === id)) === 'hold' || !!(p.needsUser && !(p.repair && p.repair.decision === 'stop')); }

/** 이미 승인한 안(approvedWait)의 기다리는 사유(개선안 20261130154213_SELF, R305). 사유 기록이 없으면 '' = 시한이 지나면 자동 반영에 다시 넘김 */
function approvedWaitText(p) {
  const why = String((p.approvedWait && p.approvedWait.why) || p.waitNote || '').replace(/^승인됨\.\s*/, '');
  let so = /^Claude Code 세션/.test(why); try { const sc = mod('orch-selfcheck'); if (sc && sc.sessionOnly) so = so || sc.sessionOnly(p).length > 0; } catch (e) { errlog.note('orch-worklist', 'sessionOnly', e); }
  return so ? '승인됨. Claude Code 세션 반영 대기' : why ? `승인됨. ${why.slice(0, 200)}` : '';
}

/** 열린 일 목록을 만든다(파일을 고치지 않음). x = { now, lastDiagMs, autoEligible(p) → { ok, kind }, chainBusy, touchesRunTools(p), applying } */
function build(x) {
  const c = cfg(); const now = x.now || Date.now(); const dueMs = c.worklistDueMin * 60000; const items = [];
  const watch = mod('orch-watch'); const imp = mod('orch-improve'); const agent = mod('orch-agent'); const lg = mod('orch-ledger');
  let ag = { unavailable: true }; try { if (agent && agent.status) ag = agent.status() || ag; } catch { ag = { unavailable: true }; /* 에이전트 init 전(VMO 시작 직후, 단독 시험) = 기다리는 사유 '에이전트 준비 전'. 오류 기록에 남기지 않음(S5 R12 사건이 생김) */ }
  const queued = new Set((readJson(path.join(P().vibeDir, 'orch', 'agent_queue.json'), []) || []).map(q => q && q.id).filter(Boolean));
  let incs = []; try { incs = watch ? watch.list(400) : []; } catch (e) { errlog.note('orch-worklist', 'incidents', e); }
  const diagNext = (x.lastDiagMs || 0) + c.selfDiagGapMin * 60000;
  for (const inc of incs) {
    if (!inc || inc.notice || !/^(open|acting|need-user)$/.test(inc.status || '')) continue;
    let owner = ownerOfIncident(inc, c); const acts = inc.actions || []; const last = Math.max(inc.ms || 0, lastAt(acts));
    let wait = ''; let next = ''; let contract = ''; let sinceMs = 0;
    // 개선안 20261128162907_SELF: 자동 반영 대상 개선안이 붙어 조치 중(handler autoapply)인 사건도 같은 계약으로 '개선안 진행' 대기(시한 넘겨 에이전트에 다시 넘기지 않음)
    if ((inc.status === 'need-user' || (inc.proposal && inc.handler && inc.handler.by === 'autoapply')) && c.needUserContract !== false) { const k = needUserContract(inc, id => (imp && imp.get ? imp.get(id) : null), imp && typeof imp.effectiveMsOf === 'function' ? q => imp.effectiveMsOf(q) : null); owner = k.owner; wait = k.wait; next = k.next; contract = k.why; sinceMs = Number(k.sinceMs) || 0; }
    else if (inc.status === 'need-user') wait = '사용자 확인';
    else if (owner === 'agent' || owner === 'code') {
      const pw = ownWait(inc, imp); sinceMs = ownSinceMs(inc, imp);
      if (ag.current === inc.id) wait = '조치 중';
      else if (pw) wait = pw;
      else if (ag.unavailable) wait = '에이전트 준비 전';
      else if (queued.has(inc.id)) wait = '에이전트 대기열';
      else if (ag.on === false || (owner === 'agent' && ag.enabled === false)) wait = '에이전트 꺼짐(agentEnabled)';
      else if (owner === 'agent' && ag.maxPerHour && ag.perHour >= ag.maxPerHour) wait = `시간당 상한 ${ag.perHour}/${ag.maxPerHour}건`;
      else { let ob = false; try { ob = !!(lg && lg.observing && lg.observing(inc.rule)); } catch { ob = false; } if (ob) wait = `${inc.rule} 관찰 모드`; }
    } else if (owner === 'selfdiag') {
      const rw = refWait(inc, imp);
      if (rw) wait = rw;
      else if (x.diagRunning) wait = '진단 중';
      else if (ag.unavailable) wait = '에이전트 준비 전';
      else if (ag.busy) wait = '에이전트가 다른 일 처리 중';
      else if (now < diagNext) wait = `진단 간격 ${c.selfDiagGapMin}분(다음 ${nowLocal(diagNext).slice(11, 16)})`;
    }
    // 개선안 20261210222930_SELF: 중지한 화면의 사람 확인 사건(cancelHold, orch-watch holdOnCancel 이 씀) = 시한이 지나도 다시 열지 않음. 종전: 담당 VMO 로 다시 열려 에이전트가 다시 돎. 사건 탭 직접 실행은 그대로
    if (inc.status === 'need-user' && inc.cancelHold && !wait) wait = `사용자 중지(${dfmt.fmtDT(tms(inc.cancelHold))})`;
    // 자가진단 사건이 아직 진단에 넘어간 적이 없으면 바로 시한(종전 새 사건 반응과 같은 시점). 나머지는 마지막 조치 기록 + 시한
    const handed = acts.some(a => String(a.what || '').startsWith(TAG));
    const due = owner === 'selfdiag' && !handed ? (inc.ms || 0) : Math.max(last, sinceMs) + dueMs; // sinceMs = 붙은 개선안 효력 시각(개선안 20261215011508_SELF)
    const it = { id: inc.id, kind: 'incident', rule: inc.rule, title: String(inc.title || '').slice(0, 120), status: inc.status, owner, lastMs: last, dueMs: due, wait, overdue: now >= due };
    if (next) { it.next = next; it.contract = contract; }
    items.push(it);
  }
  let props = []; try { props = imp ? imp.list() : []; } catch (e) { errlog.note('orch-worklist', 'proposals', e); }
  const elig = p => { try { return x.autoEligible ? x.autoEligible(p) : { ok: false }; } catch { return { ok: false }; } };
  for (const p of props) {
    if (!p || !/^(pending|apply-failed|approved|applying)$/.test(p.status || '')) continue;
    const e = elig(p); const last = Math.max(p.ms || 0, p.autoMs || 0, lastAt(p.history)); let owner = 'user', wait = '';
    if (/^(approved|applying)$/.test(p.status)) { owner = e.ok && e.kind === 'code' ? 'autoapply' : 'user'; wait = '반영 중'; }
    else if (p.approvedWait) { owner = 'autoapply'; wait = approvedWaitText(p); } // pending, apply-failed 둘 다(반영 대기열 pumpApprovals 가 고르는 상태)
    else if (p.status === 'pending') {
      if (!(e.ok && e.kind === 'code')) { owner = e.ok && e.kind === 'delete' ? 'autoapply' : 'user'; if (owner === 'user') wait = '사용자 승인 대기'; }
      else { owner = 'autoapply'; if (x.applying) wait = '반영 중'; else if (p.batchWait) wait = p.waitNote || 'BATCH JOB 마무리 뒤 일괄 진행'; else if (p.autoWaitMs && p.autoWaitMs > now) wait = `반영 대기(${nowLocal(p.autoWaitMs).slice(11, 16)})`; else if (x.chainBusy && x.touchesRunTools && x.touchesRunTools(p)) wait = p.waitNote || '실행 중인 작업이 읽는 검증 도구 대상'; else if (!p.autoTried) wait = '자동 반영 대기열'; }
    } else { // apply-failed
      if (!(e.ok && e.kind === 'code') || p.reason) { owner = 'user'; wait = '사용자 판단(승인 대상 또는 반려 사유 있음)'; }
      else { owner = 'repair'; if (userWait(p, props)) wait = '사용자 확인(자동 해결 중단)'; else if (!p.repair) wait = '반영 실패 진단 대기열'; }
    }
    items.push({ id: p.id, kind: 'proposal', rule: p.source || '', title: String(p.title || '').slice(0, 120), status: p.status, owner, lastMs: last, dueMs: last + dueMs, wait, overdue: now >= last + dueMs });
  }
  for (const it of planItems(x, now)) items.push(it);
  return { at: nowLocal(now), ms: now, dueMin: c.worklistDueMin, items };
}
/** L4 단계 원장의 남은 단계 → 열린 일. x.ladder = orch-ladder 모듈(없으면 require) */
function planItems(x, now) {
  const lad = (x && x.ladder) || mod('orch-ladder'); if (!lad || typeof lad.planSteps !== 'function') return [];
  let st = []; try { st = lad.planSteps(now) || []; } catch (e) { errlog.note('orch-worklist', 'planSteps', e); }
  return st.map(s => ({ id: `plan:${s.plan}:${s.n}`, kind: 'plan-step', plan: s.plan, step: s.n, rule: 'L4plan', title: String(s.title || '').slice(0, 120), status: s.status, owner: 'vmo', next: s.next, proposal: s.proposal, lastMs: s.readyMs, dueMs: s.dueMs, wait: s.wait, overdue: now >= s.dueMs }));
}
/** 단계 열린 일 1건의 다음 행동 1회. hand = 다시 넘김 기록(고침) */
function planHand(it, hand, c, now, x) {
  const h = hand[it.id] || { n: 0 }; if (h.n >= c.worklistMaxHandoff) { it.stuck = `다시 넘김 ${h.n}번 뒤에도 시한 안 진척 없음`; return { stuck: it.stuck }; }
  const lad = (x && x.ladder) || mod('orch-ladder'); let r = { ok: false, why: '진단 사다리 모듈 없음' };
  try { if (lad && lad.planDue) r = lad.planDue(it.plan, it.step) || r; } catch (e) { errlog.note('orch-worklist', `planDue ${it.id}`, e); r = { ok: false, why: e.message }; }
  hand[it.id] = { n: h.n + 1, lastMs: now, owner: 'vmo', what: `${TAG}: 시한 ${c.worklistDueMin}분 넘김. 다음 행동 '${it.next}' 실행(${h.n + 1}번째): ${r.ok ? (r.id || r.why || '실행') : `못 함 ${r.why}`}` };
  it.handed = h.n + 1; return { acted: { id: it.id, next: it.next, ok: !!r.ok, result: r.id || r.why || '' } };
}
/** 단계 열린 일만 돈다(진단 사다리 tick 에서 부름. 장부 전체 순환 tick 연결 전에도 남은 단계에 담당과 시한이 있게). 반환 { items, acted, stuck } */
function planTick(x) {
  const c = cfg(); if (c.worklistEnabled === false) return { off: true };
  const now = (x && x.now) || Date.now(); const items = planItems(x, now); const prev = readJson(file(), {}); const hand = Object.assign({}, prev.planHandoffs || {});
  const live = new Set(items.map(i => i.id)); for (const k of Object.keys(hand)) if (!live.has(k)) delete hand[k];
  const acted = [], stuck = [];
  for (const it of items) { if (!it.overdue || it.wait) continue; const r = planHand(it, hand, c, now, x); if (r.acted) acted.push(r.acted); if (r.stuck) stuck.push({ id: it.id, why: r.stuck }); }
  const cur = readJson(file(), {}); writeJson(file(), Object.assign({}, cur, { planItems: items, planHandoffs: hand, planAt: nowLocal(now) }));
  if (orchEv && (acted.length || stuck.length)) { try { orchEv.emit('worklist.plan', { acted: acted.length, stuck: stuck.length }); } catch { /* 기록만 */ } }
  return { items, acted, stuck };
}

// ── 목적 원장 남은 구현 → 개선안(개선안 20261129140134_VISION) ──
//   종전: 원장 checklistTime 의 D2, D3, D4 가 open 인데 맡은 개선안 0건(2026-11-29 조회). 대상 파일 = 사용자 승인 플랜 linked-leaping-melody D2~D4 절
//   서명은 한 번만 등록하는 열쇠. orch-improve add 가 서명의 숫자를 지워(D2, D3, D4 가 같은 서명이 됨) 항목 id 의 숫자를 글자로 바꿔 씀
const PURPOSE_SPEC = {
  'checklistTime|D2': { targets: ['tools/E2E/fixtures/test.ts', 'tools/Harness/verify/e2e_shard.py'], how: '읽기 시험(쓰기 0건)을 묶음마다 한 화면 세션에서 이어 돌림. 로그인, 화면 열기, 첫 조회는 묶음당 1회. 시험 사이에 조회조건, 정렬, 필터, 열린 팝업을 처음 상태로 되돌림. 쓰기 시험, 언어 전환 시험은 종전처럼 시험마다 새 세션' },
  'checklistTime|D3': { targets: ['Doc/e2e/specs/_verify.spec.ts', 'tools/Harness/verify/judge.py'], how: '화면 조작 없이 응답 데이터만 보는 확인(행 순서, 결과 컬럼 집합, 건수)은 calls/_grid_main.json 에 남은 조회 응답을 읽음' },
  'checklistTime|D4': { targets: ['Doc/e2e/specs/_verify.spec.ts', 'Doc/e2e/specs/_trace.spec.ts', 'Doc/e2e/specs/eg_popup.spec.ts', 'tools/E2E/lib/crud.ts'], how: '같은 계정, 같은 방식의 저장 왕복은 한쪽 결과를 다른 쪽이 읽음. 팝업 제목, 단추, 컬럼 확인은 eg_popup 관측(popup_rowsets.json)을 읽고, 선택값 반영처럼 조작이 필요한 확인만 팝업을 다시 엶. 컬럼별 저장 세부는 그대로 둠' },
};
const CONTRAST_SCREENS = ['SCP0005', 'SCP0028']; // 플랜 원칙 4 의 대조 화면
const purposeFile = () => path.join(P().vibeDir, 'orch', 'purpose_ledger.json');
const purposeSig = (key, id) => `purposeitem|${key}|${String(id).replace(/\d/g, d => `_${String.fromCharCode(97 + Number(d))}`)}`.toLowerCase();
const localMs = s => { const v = Date.parse(String(s || '').trim().replace(' ', 'T')); return Number.isFinite(v) ? v : 0; };
/** 원장 항목 1건 → 개선안 입력. 대상 파일을 모르면 null */
function purposeProposal(key, v, it) {
  const sp = PURPOSE_SPEC[`${key}|${it.id}`] || (Array.isArray(it.targets) && it.targets.length ? { targets: it.targets.map(String), how: String(it.text || '') } : null); if (!sp) return null;
  const scr = CONTRAST_SCREENS.join(', '); const base = `${it.id}_before`;
  return { title: `CheckList 속도 구현 ${it.id}: ${String(it.text || '').slice(0, 120)}`, impact: 'fix', level: 'L2', levelWhy: `목적 원장 ${key} 남은 구현 ${it.id}`, sig: purposeSig(key, it.id), gated: true,
    evidence: `.vibe/orch/purpose_ledger.json ${key} items ${it.id} status open(${String(it.why || '').slice(0, 200)}). 목적 '${v.title || key}', 대상 단계 E2E. 개선안 20261129140134_VISION 에서 등록`,
    targets: sp.targets.slice(),
    before_after: `${it.id} 미착수 → ${sp.how}. 할 일(시험, 원장 행, 판정)은 빼지 않음. 새 방식은 종전 방식으로 돌릴 수 있게 둠. 반영 뒤 ${scr} 에서 종전 방식 측정 → 기준선 보관(python tools/Harness/verify/ledger_diff.py 화면ID --save ${base} --mode old) → 이어서 새 방식 측정 → 지문 기록(--stamp --mode new) → 대조(--base ${base}). 반영 조건 = ledger_diff.py 원인 분류에서 속도 방식 0행, 미확인 0행. 속도 방식 행이 있으면 그 시험만 종전 방식으로 되돌리는 안을 orch-worklist.js purposeTick 이 등록함. 측정하지 않으면 목적 원장 ${it.id} 를 done 으로 바꾸지 않음`,
    verify: `① python tools/Harness/verify/engine_selfcheck.py FAIL 수가 반영 전보다 늘지 않음(반영 전 미측정) ② CheckList 실행 뒤(종전 방식, 새 방식 이어서) ${scr} 각각 python tools/Harness/verify/ledger_diff.py 화면ID --base ${base} 원인 분류 속도 방식 0행, 미확인 0행, run_timing.json e2e 분 전후 기록`,
    rollback: '대상 파일을 반영 백업으로 복원. 목적 원장 항목은 open 그대로 둠',
    plain: { what: `CheckList 에서 같은 확인을 다시 하는 시간을 줄임(${String(it.text || '').slice(0, 80)})`, risk: '앞 시험의 화면 상태나 앞 측정값이 남아 판정이 달라짐. 같은 화면 전후 판정 대조로 잡음', undo: '개선안 탭에서 되돌리기' } };
}
// 개선안 20261204044431_VISION(개념 .vibe/orch/vision/concept_20261204_L4_useraxis_checklistTime.md): 판정 동일성 = 같은 검사기 지문, 같은 데이터 시점에서
//   종전 방식(old)과 새 방식(new)을 이어 돌린 두 원장의 대조(ledger_diff.py --stamp --mode). 차이 행은 ledger_diff.py 가 속도 방식, 검사기 변경, 데이터 변경, 미확인으로 나눔.
//   종전: 차이가 나면 '전후 원장 대조 없음'으로 기다리기만 함(SCP0005 12-01 08:29 changed 47, only_before 28, only_after 36 · 원인 가를 수 없음)
//   지금: 속도 방식 원인 행 = 그 시험만 종전 방식으로 되돌리는 안 1건 등록 · 미확인 행 = 항목 open 유지, 대조 근거(contrast)를 목적 원장 항목에 붙임 · 속도 방식과 미확인 0행 = done
const CONTRAST_GAP_MIN = 180; // ledger_diff.py DATA_GAP_MIN 과 같은 값
/** ledger_diff.json 1건이 이어 돌린 대조인지. 반환 { screen, base, at, same, count, speedRows, unknownRows, diffRows } 또는 null */
function contrastOf(scr, d, appliedMs) {
  const sa = d.stamp_before || {}, sb = d.stamp_after || {}; if (!sa.checker || sa.checker !== sb.checker || sa.mode !== 'old' || sb.mode !== 'new') return null;
  const ta = localMs(sa.data_at), tb = localMs(sb.data_at); if (!ta || !tb || !(ta > appliedMs) || !(tb > appliedMs) || Math.abs(tb - ta) > CONTRAST_GAP_MIN * 60000) return null;
  if (!(localMs(d.at) > appliedMs) || !(d.rows_before > 0) || !(d.rows_after > 0)) return null;
  const m = /^기준선\s+([^\s\\/]+)$/.exec(String(d.before || '')); const rows = Array.isArray(d.rows) ? d.rows : []; const cnt = d.cause_count || {};
  if (d.same !== true && (!d.cause_count || rows.length !== Number(d.diff_rows))) return null; // 분류 칸 없는 옛 결과 파일은 대조로 보지 않음
  return { screen: scr, base: m ? m[1] : '', at: d.at, same: d.same === true, count: cnt, diffRows: rows.length,
    speedRows: rows.filter(r => r && r.cause === '속도 방식').map(r => ({ row_id: r.row_id, rule: r.rule })), unknownRows: rows.filter(r => r && r.cause === '미확인').map(r => r.row_id) };
}
/** 반영 뒤 같은 화면 전후 원장 대조 증거. 이어 돌린 대조(contrastOf) 먼저, 없으면 종전 조건(기준선 반영 전, E2E 측정 반영 뒤, 차이 0건). 반환 { screen, base, at, same, ... } 또는 null */
function purposeContrast(appliedMs) {
  if (!appliedMs) return null; const vd = verifyDir(); let dirs = []; try { dirs = fs.readdirSync(vd); } catch { return null; }
  for (const scr of dirs) { const d = readJson(path.join(vd, scr, 'ledger_diff.json'), null); const c = d && contrastOf(scr, d, appliedMs); if (c) return c; }
  for (const scr of dirs) {
    const d = readJson(path.join(vd, scr, 'ledger_diff.json'), null); if (!d || d.same !== true || !(d.rows_before > 0) || !(d.rows_after > 0)) continue;
    const at = localMs(d.at); if (!(at > appliedMs)) continue;
    const m = /^기준선\s+([^\s\\/]+)$/.exec(String(d.before || '')); if (!m) continue;
    const bAt = localMs((readJson(path.join(vd, scr, 'baseline', m[1], 'baseline.json'), {}) || {}).at); if (!bAt || !(bAt < appliedMs)) continue;
    const tm = readJson(path.join(vd, scr, 'run_timing.json'), []);
    const run = (Array.isArray(tm) ? tm : []).some(r => { const s = localMs(r && r.run_at); return s > appliedMs && r.stage_min && Number(r.stage_min.e2e) > 0 && s + (Number(r.wall_min) || 0) * 60000 <= at; });
    if (run) return { screen: scr, base: m[1], at: d.at, same: true, count: {}, diffRows: 0, speedRows: [], unknownRows: [] };
  }
  return null;
}
/** 속도 방식 원인 행이 있는 대조 → 그 시험만 종전 방식으로 되돌리는 개선안 입력 */
function revertProposal(key, it, p, ct) {
  const sp = PURPOSE_SPEC[`${key}|${it.id}`] || { targets: (p && p.targets) || [] }; const rules = [...new Set(ct.speedRows.map(r => r.rule).filter(Boolean))];
  const ids = ct.speedRows.slice(0, 30).map(r => `${r.row_id}[${r.rule}]`).join(', ');
  return { title: `CheckList 속도 구현 ${it.id} 되돌림: 속도 방식 원인 차이 ${ct.speedRows.length}행(규칙 ${rules.join(', ')})`, impact: 'fix', level: 'L2', levelWhy: `목적 원장 ${key} ${it.id} 대조에서 속도 방식 원인 ${ct.speedRows.length}행`, sig: purposeSig(`revert|${key}`, it.id), gated: true,
    evidence: `${verifyRel()}/${ct.screen}/ledger_diff.json ${ct.at} 원인 분류 ${JSON.stringify(ct.count)}. 속도 방식 행 ${ids}${ct.speedRows.length > 30 ? ` 그 밖 ${ct.speedRows.length - 30}행` : ''}. 반영 안 ${p ? p.id : ''}`,
    targets: sp.targets.slice(),
    before_after: `규칙 ${rules.join(', ')} 시험이 새 방식(${it.id})으로 돌아 종전 방식과 판정이 다름 → 그 규칙 시험만 종전 방식으로 돌림. 나머지 시험은 새 방식 유지`,
    verify: `종전 방식 측정 뒤 python tools/Harness/verify/ledger_diff.py ${ct.screen} --save ${it.id}_old --mode old, 새 방식 측정 뒤 --stamp --mode new, --base ${it.id}_old 의 속도 방식 행 ${ct.speedRows.length} → 0`,
    rollback: '대상 파일을 반영 백업으로 복원',
    plain: { what: `CheckList 빠른 방식이 판정을 바꾼 시험(${rules.length}개 규칙)만 예전 방식으로 돌림`, risk: '되돌린 시험만큼 CheckList 시간이 늘어남', undo: '개선안 탭에서 되돌리기' } };
}
/** 목적 원장 open 항목마다 개선안 1건을 한 번만 등록하고, 반영과 대조가 끝난 항목을 done 으로 바꾼다. 반환 { added, waiting, done, noTarget } */
function purposeTick() {
  const c = cfg(); const out = { added: [], waiting: [], done: [], noTarget: [], reverts: [], unknown: [] }; if (c.purposeItems === false || c.purposeLedger === false) return out;
  const led = readJson(purposeFile(), null); if (!led || !led.purposes) return out;
  const imp = mod('orch-improve'); if (!imp || typeof imp.list !== 'function' || typeof imp.add !== 'function') return out;
  const props = imp.list() || []; const doneNow = []; const noteNow = [];
  for (const [key, v] of Object.entries(led.purposes)) for (const it of (v && v.items) || []) {
    if (!it || !it.id || String(it.status || 'open') !== 'open') continue; const tag = `${key}|${it.id}`; const sig = purposeSig(key, it.id);
    const mine = props.filter(p => p && p.sig === sig); // 상태와 상관없이 등록된 적이 있으면 다시 등록하지 않음(반려, 반영 실패 포함)
    if (!mine.length) { const o = purposeProposal(key, v, it); if (!o) { out.noTarget.push(tag); continue; } const a = imp.add(o, 'vision') || {}; if (a.id) out.added.push({ item: tag, id: a.id }); continue; }
    // 고쳐서 새로 올린 안(supersededBy)까지 따라가 반영 완료 안을 찾음
    const p = require('./orch-propstate').lastOf(mine.find(x => x.status === 'applied') || mine[0], id => props.find(x => x && x.id === id));
    const ms = p && p.status === 'applied' ? (imp.effectiveMsOf ? imp.effectiveMsOf(p) : Number(p.appliedMs) || 0) : 0; const ct = purposeContrast(ms);
    if (!ct) { out.waiting.push({ item: tag, id: p ? p.id : mine[0].id, why: ms ? '전후 원장 대조 없음' : `개선안 ${p ? p.status : '없음'}` }); continue; }
    if (ct.speedRows.length) { // 속도 방식 원인 행 = 그 시험만 종전 방식으로 되돌리는 안 1건(한 번만)
      const rs = purposeSig(`revert|${key}`, it.id); let rp = props.find(x => x && x.sig === rs);
      if (!rp) { const a = imp.add(revertProposal(key, it, p, ct), 'vision') || {}; if (a.id) { out.reverts.push({ item: tag, id: a.id }); rp = a; } }
      out.waiting.push({ item: tag, id: p.id, why: `속도 방식 원인 차이 ${ct.speedRows.length}행, 되돌림 안 ${rp ? rp.id : '등록 실패'}` });
      noteNow.push({ key, id: it.id, ct }); continue;
    }
    if (ct.unknownRows.length) { out.unknown.push({ item: tag, rows: ct.unknownRows.length }); out.waiting.push({ item: tag, id: p.id, why: `대조 차이 미확인 ${ct.unknownRows.length}행` }); noteNow.push({ key, id: it.id, ct }); continue; }
    doneNow.push({ key, id: it.id, p, ct });
  }
  if (doneNow.length || noteNow.length) { // 쓰기 직전에 다시 읽어 그 항목만 바꿈
    const cur = readJson(purposeFile(), null); const at = nowLocal(); let dirty = false;
    const find = (k, id) => cur && cur.purposes && cur.purposes[k] && (cur.purposes[k].items || []).find(i => i.id === id && String(i.status || 'open') === 'open');
    const why = ct => (ct.same ? '차이 0건' : `차이 ${ct.diffRows}행 원인 ${Object.entries(ct.count || {}).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    for (const d of doneNow) { const it = find(d.key, d.id); if (!it) continue; it.status = 'done'; it.doneAt = at; it.doneWhy = `개선안 ${d.p.id} 반영 뒤 ${d.ct.screen} 기준선 ${d.ct.base} 대조 ${why(d.ct)}(${verifyRel()}/${d.ct.screen}/ledger_diff.json ${d.ct.at})`; out.done.push(`${d.key}|${d.id}`); dirty = true; }
    for (const d of noteNow) { // 목적 판정 근거에 대조 결과를 붙임(같은 대조면 다시 쓰지 않음)
      const it = find(d.key, d.id); if (!it || (it.contrast && it.contrast.at === d.ct.at && it.contrast.screen === d.ct.screen)) continue;
      it.contrast = { at: d.ct.at, screen: d.ct.screen, base: d.ct.base, file: `${verifyRel()}/${d.ct.screen}/ledger_diff.json`, diffRows: d.ct.diffRows, count: d.ct.count, unknownRows: d.ct.unknownRows.slice(0, 50), speedRows: d.ct.speedRows.length, noteAt: at }; dirty = true;
    }
    if (dirty && !writeJson(purposeFile(), cur)) out.done = [];
  }
  if (orchEv && (out.added.length || out.done.length || out.reverts.length)) { try { orchEv.emit('worklist.purpose', { added: out.added.length, done: out.done.length, reverts: out.reverts.length }); } catch { /* 기록만 */ } }
  return out;
}

/** 10분 주기에서 부른다. 시한을 넘기고 기다리는 사유가 없는 일을 담당에게 다시 넘긴다.
 *  반환 { off } | { items, diagIds: [자가진단 진단에 넘길 사건 id], handed: [{id, owner}], stuck: [{id, why}] }
 *  자가진단 진단 호출은 부르는 쪽(orch-selfcheck tick)이 diagIds 가 있을 때 1회 하고 noteDiag 로 사건마다 기록 1건을 남긴다 */
function tick(x) {
  const c = cfg(); if (c.worklistEnabled === false) return { off: true };
  let purpose = null; try { purpose = purposeTick(); } catch (e) { errlog.note('orch-worklist', 'purposeTick', e); } // 개선안 20261129140134_VISION
  const now = (x && x.now) || Date.now(); const w = build(Object.assign({}, x, { now }));
  const prev = readJson(file(), {}); const hand = Object.assign({}, prev.handoffs || {}); const live = new Set(w.items.map(i => i.id));
  for (const k of Object.keys(hand)) if (!live.has(k)) delete hand[k];
  const watch = mod('orch-watch'); const imp = mod('orch-improve'); const agent = mod('orch-agent');
  const diagIds = [], handed = [], stuck = [];
  for (const it of w.items) {
    if (!it.overdue || it.wait) continue;
    const h = hand[it.id] || { n: 0 };
    if (it.owner === 'none') { it.stuck = `담당 없음(규칙 ${it.rule} 담당 표에 없음)`; stuck.push({ id: it.id, why: it.stuck }); continue; }
    if (it.owner === 'user' || (it.owner === 'vmo' && it.kind !== 'incident')) continue; // vmo(단계 원장) = planTick 이 다음 행동과 다시 넘김 횟수(planHandoffs)를 맡음
    if (h.n >= c.worklistMaxHandoff) { it.stuck = `다시 넘김 ${h.n}번 뒤에도 시한 안 진척 없음`; stuck.push({ id: it.id, why: it.stuck }); continue; }
    const mins = Math.round((now - it.lastMs) / 60000); const what = `${TAG}: 마지막 기록 뒤 ${mins}분(시한 ${c.worklistDueMin}분) 동안 조치 기록과 기다리는 사유 없음. 담당(${OWNER_KO[it.owner]})에게 다시 넘김(${h.n + 1}번째)`;
    try {
      if (it.owner === 'selfdiag') { diagIds.push(it.id); }
      else if (it.owner === 'vmo') { // need-user 계약: 담당 VMO 사건 = 다시 열고 담당 경로에 넘김(R12 = 자가진단 진단, 그 밖 = 에이전트)
        if (!watch) continue; const vw = `${what}. need-user 계약(${it.contract || ''}), 다음 행동 '${it.next || ''}'`;
        if (it.rule === 'R12') { watch.update(it.id, { status: 'open' }, { by: 'VMO', grade: 'A', what: vw }); diagIds.push(it.id); }
        else { if (!agent) continue; watch.update(it.id, { status: 'open' }, { by: 'VMO', grade: 'A', what: vw }); agent.enqueue(it.id, false, `${TAG}: ${CONTRACT_NOTE}`); }
      }
      else if (it.owner === 'agent' || it.owner === 'code') { if (!watch || !agent) continue; watch.update(it.id, it.status === 'acting' ? { status: 'open' } : null, { by: 'VMO', grade: 'A', what }); agent.enqueue(it.id, false, `${TAG}: 시한 넘겨 다시 넘김. 이번 조치 결과(조치, 담당 아님, 기다림 사유)를 사건에 기록할 것`); }
      else if (it.owner === 'autoapply' || it.owner === 'repair') {
        const cur = imp && imp.get(it.id); if (!cur) continue;
        if (it.owner === 'autoapply') cur.autoTried = false; // 시도 표시가 남아 다시 집지 않던 안을 다시 대기로
        else if (cur.repair && cur.repair.decision === 'retry') cur.repair = null; // 새 반영 실패가 없어 다시 진단되지 않던 '다시 시도' 안을 다시 진단 대상으로
        // 개선안 20261130120614_SELF: 재진단 stop 뒤 새 반영 실패가 난 안도 다시 진단 대상으로. stop 과 함께 켜진 needsUser 를 남기면 사람 판단 대기로 다시 보임
        else if (cur.repair && cur.repair.decision === 'stop' && !require('./orch-propstate').repairAfterFail(cur)) { cur.repairPrev = cur.repair; cur.repair = null; cur.needsUser = false; }
        (cur.history = cur.history || []).push({ at: nowLocal(now), by: 'VMO', what }); imp.save(cur);
      }
      hand[it.id] = { n: h.n + 1, lastMs: now, owner: it.owner }; it.handed = h.n + 1; if (it.owner !== 'selfdiag' && !(it.owner === 'vmo' && it.rule === 'R12')) handed.push({ id: it.id, owner: it.owner });
    } catch (e) { errlog.note('orch-worklist', `handoff ${it.id}`, e); it.stuck = `다시 넘김 실패: ${e.message}`; stuck.push({ id: it.id, why: it.stuck }); }
  }
  const counts = { open: w.items.length, overdue: w.items.filter(i => i.overdue).length, waiting: w.items.filter(i => i.wait).length, handed: handed.length + diagIds.length, stuck: stuck.length };
  writeJson(file(), Object.assign({}, w, { handoffs: hand, counts, lastHand: handed.length || diagIds.length ? nowLocal(now) : (prev.lastHand || '') }));
  if (orchEv && (counts.handed || counts.stuck)) { try { orchEv.emit('worklist', counts); } catch { /* 기록만 */ } }
  return { items: w.items, diagIds, handed, stuck, counts, purpose };
}

/** 자가진단 진단을 부른 뒤 넘긴 사건마다 조치 기록 1건을 남긴다. text = 진단 결과 요약
 *  개선안 20261202030056_SELF: x.ok(진단 성공)이고 사건에 handler 가 있으면 progressAt 도 지금 시각으로 씀.
 *  종전: 조치 기록만 남겨 orch-usercheck.js U3(handler 가 있으면 progressAt 만 봄)가 진단한 사건을 다시 올림(20261202_000107_R12_ALL) */
function noteDiag(ids, text, x) {
  const watch = mod('orch-watch'); if (!watch || !ids || !ids.length) return 0; const c = cfg(); const now = (x && x.now) || Date.now(); const ok = !!(x && x.ok === true); let n = 0;
  for (const id of ids) { const inc = watch.get(id); if (!inc) continue; const mins = Math.round((now - Math.max(inc.ms || 0, lastAt(inc.actions))) / 60000); const patch = Object.assign({}, inc.status === 'acting' ? { status: 'open' } : null, ok && inc.handler ? { progressAt: nowLocal(now) } : null); if (watch.update(id, Object.keys(patch).length ? patch : null, { by: 'VMO', grade: 'A', what:`${TAG}: 마지막 기록 뒤 ${mins}분(시한 ${c.worklistDueMin}분). 담당(${OWNER_KO.selfdiag})에게 넘김. 진단 결과 ${String(text || '').slice(0, 300)}` })) n++; }
  return n;
}

/** 화면 표시용 요약(파일만 읽음) */
function summary() {
  const w = readJson(file(), null); if (!w) return null;
  const items = (w.items || []).filter(i => i.overdue || i.wait || i.stuck).slice(0, 30).map(i => ({ id: i.id, kind: i.kind, rule: i.rule, owner: i.owner, ownerKo: OWNER_KO[i.owner] || i.owner, due: dfmt.fmtDT(i.dueMs), wait: i.wait || '', stuck: i.stuck || '', overdue: !!i.overdue, title: i.title, next: i.next || '' }));
  return { at: w.at, ms: w.ms, dueMin: w.dueMin, counts: w.counts || {}, lastHand: w.lastHand || '', items };
}
function ready() { return !!getPaths; }
/** o = { paths: () => ({ root, vibeDir }), mods?: { 'orch-watch', 'orch-improve', 'orch-agent', 'orch-ledger' } } */
function init(o) { getPaths = o.paths; opts = o || {}; }
// 개선안 20261126162524_SELF: _initOpts = 반영 즉시 다시 읽은 뒤 같은 인자로 init(orch-selfcheck.js hotReload HOT_REINIT)
module.exports = { _initOpts: () => (getPaths ? opts : null), init, ready, build, tick, noteDiag, summary, ownerOfIncident, needUserContract, planItems, planTick, purposeTick, purposeSig, OWNER_KO, DEF, TAG, CONTRACT_NOTE };
