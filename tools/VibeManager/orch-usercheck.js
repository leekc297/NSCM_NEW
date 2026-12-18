// vm-hot: reinit
// 2026-11-20 사용자 지적 점검(자가진단 S13) — 사용자 지시: "제가 VM 을 보완하기 위해서 입력한 프롬프트와 같이 상황을 보고 입력한 내용에 대해서는
//   모니터링을 통해서 자가진단하고 보완이 이루어 지도록 되어야 합니다"
//   ① 원장 user_checks.json: 지적 원문(U1~) + 감지기 이름 + 기준값. 감지기는 이 파일의 DETECTORS(코드, Claude 없음)
//   ② check(): 자가진단 가벼운 주기(selfLightMin)에 S13 으로 실행. fail = R12 사건 → Claude 진단 → 개선안 → 자동 반영(VM 코드, 게이트 통과 조건). warn = 표시만
//   ③ learn(): 사람이 입력한 프롬프트(세션 기록 entrypoint ≠ sdk-cli, 작업 중 끼운 메시지 queued_command origin human, runs.log 입력 줄과 짝이 맞는 워크벤치 sdk-cli 글)를 원장 coveredUntil 뒤로만 읽어
//      Claude(읽기 전용)가 분류. 기존 감지기로 잡히는 지적 = 원장에 인용 추가 · 새 감지기가 필요한 지적 = 개선안(source self, check S13) · 지적 아님 = 제외 기록
//   기록: .vibe/orch/usercheck/state.json(감지기 상태) · ui.json(VMO 화면 표시 보고) · learn.json(학습 결과, 제외 사유)
'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
const fs = require('fs');
const path = require('path');
const propState = require('./orch-propstate'); // 개선안 20261130090917_SELF: 개선안 처리 상태(반영 완료, 사람 판단 대기) 판정 하나로 모음
const EK = require('./orch-evkind'); // 개선안 20261213021353_SELF: 실행 끝 판정(userEnd) 공용 함수
const os = require('os');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

let getPaths = null; let opts = {}; let learning = null;
const P = () => getPaths();
const vmDir = () => opts.vmDir || path.join(P().root, 'tools', 'VibeManager');
const ucDir = () => path.join(P().vibeDir, 'orch', 'usercheck');
const ledgerFile = () => path.join(vmDir(), 'user_checks.json');
// 개선안 20261217230659_SELF: 검증, e2e 폴더 = 선택한 프로젝트 paths(verifyDir, e2eOutDir), 없으면 vibe-ctx 기본값과 같은 root/Doc/verify, root/Doc/e2e. FE 포트 = 팩 계약(orch-dict pack.fePort), 없으면 5173
const verifyDir = () => P().verifyDir || path.join(P().root, 'Doc/verify');
const e2eDir = () => P().e2eOutDir || path.join(P().root, 'Doc/e2e');
const fePort = () => { try { return Number(require('./orch-dict').pack.fePort(P().root)) || 5173; } catch (e) { errlog.note('orch-usercheck', 'fePort', e); return 5173; } };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', JSON.stringify(v, null, 1), 'utf8'); require('./fs-retry').renameSyncRetry(f + '.t', f); return true; } catch (e) { errlog.note('orch-usercheck', 'writeJson', e); return false; } }; // 2026-11-26 개선안 20261126164445_VISION: 쓰기와 바꾸기 일시 실패 재시도(fs-retry.js)
const lsDir = d => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const hm = ms => dfmt.fmtDT(ms);
const mod = n => { if (opts.mods && opts.mods[n]) return opts.mods[n]; try { return require('./mod-load').load('orch-usercheck', n); } catch (e) { errlog.note('orch-usercheck', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({ userCheckEnabled: true, userLearnGapMin: 60, checklistTargetMin: 30, selfLightMin: 10, selfDiagGapMin: 60, reviewEveryHours: 24, approvedStartMin: 30 }, (h && h.orch) || {}); }
const ledger = () => readJson(ledgerFile(), { items: [] });
// 개선안 20261202091416_SELF: 원본 = 전체 목록(listAll). 종전 사건 이름 역순 400건은 401번째 뒤 사건의 최신 조치를 놓침. listAll 없는 모듈(시험 대역)은 list()
const viewlist = require('./orch-viewlist');
const incidents = () => { const w = mod('orch-watch'); try { return w ? (w.listAll ? w.listAll() : w.list()) : []; } catch { return []; } };
const proposals = () => { const i = mod('orch-improve'); try { return i ? (i.listAll ? i.listAll() : i.list()) : []; } catch { return []; } };
const events = () => (opts.events ? opts.events() : (orchEv ? orchEv.tail(6 * 1024 * 1024) : []));
const DAY = 86400000;
const done = s => s === 'resolved' || s === 'closed';
const isCL = e => /^checklist/i.test(e.chain || '') || /CheckList/i.test(e.chainLabel || e.label || '');
/** 개선안 20261125000907_VISION 재개 원장: chain_progress 의 끊긴 기록(interruptedAt) 24시간 안. blank = 화면 ID 빈 기록(쓰기 거부 대상). U13, U16, U23 이 같은 원장으로 대조 */
function ledgerCuts(now) {
  const out = []; const pd = path.join(P().vibeDir, 'orch', 'chain_progress');
  for (const e of lsDir(pd)) {
    if (!e.isFile() || !e.name.endsWith('.json')) continue; const r = readJson(path.join(pd, e.name), null); if (!r || !r.runId || !r.interruptedAt) continue;
    const cutMs = Date.parse(r.interruptedAt) || Number(r.updatedMs) || 0; if (!cutMs || now - cutMs > DAY) continue;
    out.push(Object.assign({}, r, { cutMs, blank: !String(r.screen || '').trim(), screen: String(r.screen || '').toUpperCase() }));
  }
  return out;
}
// 개선안 20261210125021_VISION(L4 U3 개념 재정립, .vibe/orch/vision/concept_20261210_L4_struct_usercheck_U3.md): AI 자리 점유 장부.
//   점유 구간 = ai.slot(take, free, orch-agent.js) · claude.start, claude.end(source orch) · 반영 게이트(selfcheck why '개선안 반영 게이트' 의 sec).
//   VM 본체 pid 가 바뀌면(창 다시 로드) 열린 구간은 그 시각에 끊김. 반영 Claude 실행 뒤 selfcheck.autoapply 없이 창이 다시 로드되거나 자리가 다른 AI 일로 넘어가면 끊긴 반영
const HOST_EV = /^(ai\.slot|apply\.(start|cut)|selfcheck(\..+)?|incident|proposal|watch\.suspend|run\.cut|user\.stop)$/;
const SLOT_NAME = { apply: '개선안 반영', incident: '사건 에이전트', ask: '에이전트 대화', diag: '진단', other: '기타 AI 일' };
const slotKindOf = lb => { const s = String(lb || ''); return /^개선안 반영/.test(s) ? 'apply' : /사전 진단|^진단 |진단 사다리|^VM 자가진단|실패 원인 진단/.test(s) ? 'diag' : /^R\d+ /.test(s) ? 'incident' : /^에이전트 대화/.test(s) ? 'ask' : 'other'; };
/** events → { segs[{ kind, owner, from, to, cut, live, src }], runs{kind: { n, end, cut, live }}, applyCut, busy(지금 점유 구간), lastEnd, pid, reloads } */
function slotLedger(evs, now) {
  const list = (evs || []).filter(e => e && (e.ms || 0) >= now - DAY && (e.ms || 0) <= now).sort((a, b) => (a.ms || 0) - (b.ms || 0));
  const segs = []; const open = new Map(); let pid = null; let reloads = 0; const isOrchC = e => /^claude\.(start|end)$/.test(e.type) && e.source === 'orch';
  const close = (k, ms, cut) => { const o = open.get(k); if (!o) return; open.delete(k); segs.push(Object.assign(o, { to: ms, cut: !!cut, live: false })); };
  const pidAt = []; // [ms, pid] 본체 pid 가 바뀐 시각
  // 개선안 20261214050327_SELF: 다른 VM 창의 pid 이벤트가 섞여도 열린 구간을 끊지 않음. 구간마다 시작 pid(pid0)를 두고 그 pid 의 이벤트가 뒤에 더 없을 때만 끊김
  const isHost = e => (HOST_EV.test(e.type) || isOrchC(e)) && e.pid != null; const lastI = new Map(); list.forEach((e, i) => { if (isHost(e)) lastI.set(e.pid, i); });
  const pidDone = (p, i) => p == null || !((lastI.get(p) ?? -1) > i);
  list.forEach((e, i) => {
    if (isHost(e) && e.pid !== pid) { if (pid != null) { reloads++; for (const [k, o] of [...open]) if (pidDone(o.pid0, i)) close(k, e.ms, true); } pid = e.pid; pidAt.push([e.ms, pid]); }
    if (e.type === 'ai.slot') { const k = `s|${e.owner}`; if (e.state === 'take') { close(k, e.ms, false); open.set(k, { kind: e.kind || 'other', owner: String(e.owner || ''), from: e.ms, src: 'slot', pid0: e.pid != null ? e.pid : pid }); } else close(k, e.ms, false); }
    else if (isOrchC(e)) { const k = `c|${e.label}`; if (e.type === 'claude.start') { close(k, e.ms, true); open.set(k, { kind: slotKindOf(e.label), owner: String(e.label || '').slice(0, 60), from: e.ms, src: 'claude', i: list.indexOf(e), pid0: pid }); } else close(k, e.ms, false); }
    else if (e.type === 'selfcheck' && /^개선안 반영 게이트/.test(String(e.why || '')) && Number(e.sec) > 0) segs.push({ kind: 'apply', owner: '반영 게이트', from: e.ms - Number(e.sec) * 1000, to: e.ms, cut: false, live: false, src: 'gate' });
  });
  for (const [, o] of open) segs.push(Object.assign(o, { to: now, cut: false, live: true }));
  const runs = {}; let applyCut = 0; let applyLive = 0;
  for (const s of segs.filter(v => v.src === 'claude')) {
    const r = runs[s.kind] = runs[s.kind] || { n: 0, end: 0, cut: 0, live: 0 }; r.n++; if (s.cut) r.cut++; else if (s.live) r.live++; else r.end++;
    if (s.kind !== 'apply') continue;
    if (s.cut) { applyCut++; continue; } if (s.live) { applyLive++; continue; }
    let st = 'live'; // 끝난 반영 Claude 뒤 결과 이벤트(autoapply)가 먼저인지, 창 다시 로드나 다른 AI 일 시작이 먼저인지
    for (let j = s.i + 1; j < list.length && st === 'live'; j++) { const e = list[j]; if ((e.ms || 0) < s.to) continue;
      if (e.type === 'selfcheck.autoapply') st = 'done';
      else if (isHost(e) && s.pid0 != null && e.pid !== s.pid0 && pidDone(s.pid0, j)) st = 'cut';
      else if (isOrchC(e) && e.type === 'claude.start' && slotKindOf(e.label) !== 'apply' && !/사전 진단/.test(String(e.label || ''))) st = 'cut'; }
    if (st === 'cut') applyCut++; else if (st === 'live') applyLive++;
  }
  const busy = segs.filter(s => s.live); const lastEnd = Math.max(0, ...segs.filter(s => !s.live).map(s => s.to));
  return { segs, runs, applyCut, applyLive, busy, lastEnd, pid, reloads, pidAt, first: list.length ? list[0].ms || 0 : 0 };
}
// 개선안 20261214231121_SELF: 시간 기준 감지기의 경과 계산은 elapsed 하나로 함. 멈춤 = PC 절전(watch.suspend), 확장 멈춤(host_block.jsonl), 창이 닫혀 있던 시간
const CLOSED_GAP_MS = 120000; // 창 닫힘으로 보는 기록 공백(초과)
/** host_block.jsonl 줄. 점검 1회(x)에 1번만 읽음 */
function hbOf(x) { return x.hostBlocks || (x.hostBlocks = hbTail()); }
/** x.events 에서 뽑은 { susp 절전 구간, closed 창 닫힘 구간, sc 자가진단 기록 [ms, pid] }. 같은 x.events 는 1번만 계산
 *   창 닫힘 = 기록이 120초 넘게 없고 앞뒤 줄의 pid 가 다르며, 앞 pid 는 그 뒤에, 뒤 pid 는 그 앞에 기록이 없음. 확장과 엔진이 같이 떠서 번갈아 적는 공백은 창 닫힘이 아님 */
function pauseSrc(x) {
  const evs = x.events || []; const c = x.pauseSrc; if (c && c.evs === evs && c.n === evs.length) return c;
  const susp = []; const closed = []; const sc = []; const first = new Map(); const last = new Map();
  const list = evs.filter(e => e && Number(e.ms) > 0).sort((a, b) => a.ms - b.ms);
  for (const e of evs) if (e && e.type === 'watch.suspend' && Number(e.to_ms) > Number(e.from_ms)) susp.push([Number(e.from_ms), Number(e.to_ms)]);
  for (const e of list) { if (e.pid == null) continue; if (!first.has(e.pid)) first.set(e.pid, e.ms); last.set(e.pid, e.ms); if (e.type === 'selfcheck' || e.type === 'selfcheck.autoapply') sc.push([e.ms, e.pid]); }
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i]; if (b.ms - a.ms <= CLOSED_GAP_MS || a.pid == null || b.pid == null || a.pid === b.pid) continue;
    if (last.get(a.pid) <= a.ms && first.get(b.pid) >= b.ms) closed.push([a.ms, b.ms]);
  }
  return (x.pauseSrc = { evs, n: evs.length, susp, closed, sc });
}
/** from ~ to 안의 멈춤 구간 [[시작, 끝]]. 겹친 시간은 합쳐 1번만 셈. pids = 확장 멈춤을 볼 pid(1개 또는 배열), 주지 않으면 그 구간에 자가진단 기록을 남긴 pid */
function pauses(x, from, to, pids) {
  if (!(to > from)) return []; const c = pauseSrc(x);
  const own = new Set((pids === undefined ? c.sc.filter(v => v[0] >= from && v[0] <= to).map(v => v[1]) : [].concat(pids)).filter(Boolean));
  const blk = own.size ? hbOf(x).filter(b => own.has(b.pid)).map(b => [Date.parse(String(b.from || '')), Date.parse(String(b.to || ''))]) : [];
  const out = [];
  for (const [a, b] of c.susp.concat(c.closed, blk).filter(v => v[1] > from && v[0] < to).sort((p, q) => p[0] - q[0])) {
    const s = Math.max(a, from), e = Math.min(b, to); const l = out[out.length - 1];
    if (l && s <= l[1]) l[1] = Math.max(l[1], e); else if (e > s) out.push([s, e]);
  }
  return out;
}
/** from ~ to 의 경과 { ms: 멈춤을 뺀 시간, paused: 뺀 시간 } */
function elapsed(x, from, to, pids) { const paused = pauses(x, from, to, pids).reduce((n, [s, e]) => n + e - s, 0); return { ms: Math.max(0, to - from - paused), paused }; }
const pausedTxt = ms => (ms > 0 ? ` · 멈춤 ${ms >= 60000 ? Math.round(ms / 60000) : Math.ceil(ms / 6000) / 10}분 뺌` : '');
/** elapsed, pauses 를 쓰지 않는 감지기의 fail 항목 중 생긴 시각 ~ 지금의 절반 이상이 멈춤인 것을 usercheck.pauseMiss 로 key 마다 1번 남김. 판정은 바꾸지 않음 */
const usesElapsed = fn => /\b(?:elapsed|pauses)\(x,/.test(String(fn));
function notePauseMiss(rows, st, x) {
  const seen = Array.isArray(st.pauseMiss) ? st.pauseMiss : [];
  for (const it of rows) {
    const ms = Number(it.ms) || 0; if (it.level !== 'fail' || !ms || ms >= x.now || seen.includes(it.key)) continue;
    const { paused } = elapsed(x, ms, x.now); if (!paused || paused * 2 < x.now - ms) continue;
    seen.push(it.key); if (orchEv) { try { orchEv.init(P().vibeDir); orchEv.emit('usercheck.pauseMiss', { uid: it.uid, key: it.key, pausedMs: Math.round(paused) }); } catch (e) { errlog.note('orch-usercheck', 'pauseMiss', e); } }
  }
  st.pauseMiss = seen.slice(-500);
}
/** U3 전환 단계. 설정 orch.u3SlotIdleStage(2 또는 3)가 있으면 그 값. 없으면 첫 ai.slot 기록 뒤 24시간 동안 2(slotIdle warn, 종전 stuckProp 같이 돎), 그 뒤 3 */
function u3Stage(x) {
  const c = Number(x.cfg.u3SlotIdleStage); if (c === 2 || c === 3) return c;
  const f = (x.events || []).filter(e => e && e.type === 'ai.slot').reduce((m, e) => Math.min(m, e.ms || Infinity), Infinity);
  if (Number.isFinite(f)) x.state.u3SlotFirst = Math.min(Number(x.state.u3SlotFirst) || Infinity, f);
  return Number(x.state.u3SlotFirst) > 0 && x.now - x.state.u3SlotFirst >= DAY ? 3 : 2;
}
/** 실행 중인 orch-agent(시험 대역 또는 이미 불러온 모듈만. 새로 불러오지 않음) */
function liveAgent() { if (opts.mods && opts.mods['orch-agent']) return opts.mods['orch-agent']; try { const k = require.resolve('./orch-agent'); return require.cache[k] ? require.cache[k].exports : null; } catch { return null; } }
/** U3 slotIdle: AI 자리가 비었는데 지금 시작할 수 있는 일(반영 줄 ready, 에이전트 대기 사건)을 2주기(selfLightMin x 2) 넘게 시작하지 않으면 실패(단계 2 는 warn).
 *   자리를 다른 일이 차지했으면 slotUse warn 에 점유 주체를 적음. 할 일이 없으면 판정 없음. 멈춘 구간(pauses)은 빈 시간에서 뺌 */
function slotJudge(x, readyApply, stage) {
  const out = []; const ag = liveAgent(); let st = null; try { st = ag && typeof ag.status === 'function' ? ag.status() : null; } catch { st = null; }
  const waitInc = (x.incidents || []).filter(i => i.status === 'open' && !i.notice && String(i.waitWhy || '').trim());
  const incN = st && Number.isFinite(Number(st.queued)) ? Number(st.queued) : waitInc.length; const work = readyApply.length + incN;
  const L = slotLedger(x.events, x.now); const win = (x.cfg.selfLightMin || 10) * 2 * 60000; const mm = ms => Math.round(ms / 60000);
  // 반영은 Claude 끝 뒤 결과(selfcheck.autoapply)까지 봄: 결과 · 끊김(창 다시 로드, 결과 없이 다른 AI 일 시작) · 결과 기다림
  const runs = Object.entries(L.runs).map(([k, r]) => (k === 'apply' ? `${SLOT_NAME[k]} ${r.n}번(결과 ${r.n - L.applyCut - L.applyLive}, 끊김 ${L.applyCut}${L.applyLive ? `, 결과 기다림 ${L.applyLive}` : ''})` : `${SLOT_NAME[k] || k} ${r.n}번(끝 ${r.end}${r.cut ? `, 끊김 ${r.cut}` : ''}${r.live ? `, 진행 ${r.live}` : ''})`)).join(', ');
  const ap = L.runs.apply ? ` · 끊긴 반영 ${L.applyCut}건` : '';
  const sum = `24시간 AI 실행: ${runs || '기록 없음'}${ap}${L.reloads ? ` · 창 다시 로드 ${L.reloads}번` : ''}`;
  const todo = `지금 시작할 수 있는 일: 반영 ${readyApply.length}건${readyApply.length ? `(${readyApply.slice(0, 3).map(p => p.id).join(', ')})` : ''}, 사건 ${incN}건`;
  const liveOwner = st && st.busy ? String(st.current || '이름 없음') : ''; const segOwner = L.busy.length ? L.busy.map(s => `${SLOT_NAME[s.kind] || s.kind} ${s.owner} ${mm(x.now - s.from)}분째`).join(' / ') : '';
  if (!work) return out;
  if (liveOwner || segOwner) { out.push({ level: 'warn', what: `AI 자리 사용 중, 할 일 ${work}건 기다림`, detail: `점유 ${[liveOwner && `에이전트 ${liveOwner}`, segOwner].filter(Boolean).join(' / ')} · ${todo} · ${sum}`, key: 'S13|U3|slotUse' }); return out; }
  let lim = null; try { lim = ag && typeof ag.aiLimit === 'function' ? ag.aiLimit() : null; } catch { lim = null; }
  if (lim && lim.stop) { out.push({ level: 'warn', what: `AI 자리 비었지만 AI 한도 멈춤, 할 일 ${work}건 기다림`, detail: `${String(lim.why || '').slice(0, 120)} · ${todo} · ${sum}`, key: 'S13|U3|slotUse' }); return out; }
  const from = L.lastEnd || L.first || x.now - DAY; const { ms: idleMs, paused: slept } = elapsed(x, from, x.now);
  const head = `AI 자리 마지막 사용 끝 ${L.lastEnd ? hm(L.lastEnd) : `24시간 기록 없음(빈 시간 기준 ${hm(from)})`}${slept ? ` · 멈춘 구간 ${mm(slept)}분 뺌` : ''} · 기준 2주기 ${mm(win)}분`;
  if (idleMs > win) out.push({ level: stage >= 3 ? 'fail' : 'warn', what: `AI 자리가 ${mm(idleMs)}분 비었는데 할 일 ${work}건 시작 안 함`, detail: `${head} · ${todo} · ${sum}${stage >= 3 ? '' : ' · 전환 단계 2(종전 판정과 대조 중, warn)'}`, key: 'S13|U3|slotIdle' });
  else out.push({ level: 'warn', what: `AI 자리 빈 지 ${mm(idleMs)}분, 할 일 ${work}건`, detail: `${head} · ${todo} · ${sum}`, key: 'S13|U3|slotUse' });
  return out;
}

// ── 감지기(코드) ── 각 함수는 (항목 u, 문맥 x) → [{ level, what, detail, key }]
// 2026-11-26 S-Z: U22 promptSerialize 파일별 읽은 위치·찾은 줄 기억(f → { size, mtime, head, off, hits: Map(key → { f, item }) })
const PS_CACHE = new Map();
/** 새로 읽은 글(txt)에서 '[object Object]' 직렬화 실패 user 줄을 찾아 hits 에 넣음(키 = 세션 앞 8자|시각). item.ms = 줄 시각 */
function psScan(u, x, d, e, f, txt, pat, hits) {
  for (const ln of txt.split('\n')) {
    if (ln.indexOf('[object Object]') < 0 || ln.indexOf('"user"') < 0) continue; let r; try { r = JSON.parse(ln); } catch { continue; }
    if (r.type !== 'user' || r.isMeta || r.isCompactSummary) continue; const c = (r.message || {}).content;
    const t = typeof c === 'string' ? c : Array.isArray(c) ? c.filter(b => b && b.type === 'text').map(b => String(b.text || '')).join('\n') : '';
    if (!pat.test(t)) continue; const ms = Date.parse(r.timestamp || ''); if (!Number.isFinite(ms)) continue;
    const key = `S13|${u.id}|${e.name.slice(0, 8)}|${ms}`; if (hits.has(key)) continue;
    hits.set(key, { f, item: { level: 'fail', what: `VM 프롬프트 직렬화 실패 '[object Object]' ${hm(ms)}`, detail: `${path.relative(d, f)} ${nowLocal(ms)} type user, 입력 경로 ${r.entrypoint || '-'}, 내용 앞 '${t.replace(/\s+/g, ' ').trim().slice(0, 120)}', 객체 배열(첨부 이미지, 붙여넣기)을 문자열로 바꾸지 못함`, key, ms } });
  }
}
// 개선안 20261210025907_SELF(L4 원장 20261209043116_VISION 단계 6, 흡수 20261204035043_VISION): 개선안 history 글의 종류와 원인 부류.
//   U21(applyFailRepeat), orch-improve.js(반영 실패 기록 kind), orch-selfcheck.js preflight(반영할 수 없는 안), orch-ladder.js(U21 재발 부류)가 같이 씀
//   kind = fail(반영 실패) · note(안내 글 '반영 실패한 <id> 의 추가 항목') · diag(반영 실패 진단) · pre(반영 실패(준비 확인)) · notApplicable(반영할 수 없는 안) · ''(반영 실패 글 아님)
//   na = 반영할 수 없는 안 부류(권한 막힘, 사람 작업, 변경 없음, 환경 대기, 실행 작업) · cause = 원인 부류(문장 규칙, 게이트 시험, 실행 끊김, 검증, 대상 어긋남, 반영 안 됨, 기타)
const U21_CAUSES = ['게이트 시험', '문장 규칙', '검증', '실행 끊김', '대상 어긋남', '반영 안 됨', '기타'];
const U21_KINDS = ['fail', 'note', 'diag', 'pre', 'notApplicable'];
//   반영 안 됨 중 반영할 수 없는 안. 실례 20261202163134_SELF(rm 권한 막힘), 20261203020147_SELF(STOP 은 사람이 지움), 20261201182200_SELF(재추출만)
//   개선안 20261210202522_INC: 첫 ' · ' 앞 본문만 봄. VMO 가 붙이는 꼬리 글(대상 파일 N개 복원, 복원 실패, 대상 밖 변경)을 대상 어긋남으로 읽던 결함. 실례 20261205201938_INC
//   개선안 20261211183839_INC: 환경 대기 = 로컬 서버가 꺼져 실행하지 못한 안. 실례 20261203090809_SELF, 20261203090811_SELF(AS-IS 로컬 서버 8086 미기동). kind fail 로 기록된 옛 줄도 본문이 환경 대기면 notApplicable
const applyFailBody = w => String(w || '').split(' · ')[0];
const applyFailNa = w => { const t = applyFailBody(w); if (!/반영 안 됨/.test(t)) return ''; return /권한|needs approval|승인 필요|실행 hook/.test(t) ? '권한 막힘' : /사람이 (지우|지워|실행)|사용자가 [^.]{0,40}(회신|지워|직접|실행)|회신해야/.test(t) ? '사람 작업' : /변경 없음|코드 수정 없이|바뀌는 파일 0|고칠 것이 없/.test(t) ? '변경 없음' : /환경 문제|서버[^.]{0,30}미기동|서버[^.]{0,30}꺼져|원인 분류 env/.test(t) ? '환경 대기' : /실행만|longrun|재추출만|검사만/.test(t) ? '실행 작업' : ''; };
const applyFailCause = w => { const t = applyFailBody(w); return /S11 /.test(t) ? '문장 규칙' : /게이트에서 새로 어긋난 항목/.test(t) ? '게이트 시험' : /Claude exit|시간 초과|결과 JSON 없음/.test(t) ? '실행 끊김' : /검증 실패/.test(t) ? '검증' : /반영 안 됨/.test(t) ? (/대상 (파일|밖|어긋|이 틀)|저장소에 없/.test(t) ? '대상 어긋남' : '반영 안 됨') : '기타'; };
/** 개선안 20261205140212_VISION: 반영 실패 줄 → 원인 서명. 게이트 시험 = 시험 파일과 FAIL 첫 줄(시험 파일이 없으면 첫 어긋난 항목), 실행 끊김 = 끊김 종류. 그 밖의 부류는 ''(줄마다 1건).
 *  숫자는 # 로 바꿈(t_packs.js FAIL 줄에 소요 초가 들어 있어 같은 실패가 달라 보임). 반환 { sig, label } */
function applyFailSig(h) {
  const w = String((h && typeof h === 'object' ? h.what : h) || ''); const cause = applyFailKind(h).cause; const norm = s => s.replace(/\d+(?:\.\d+)?/g, '#').replace(/[\s|]+/g, ' ').trim().slice(0, 160);
  if (cause === '실행 끊김') { const k = /시간 초과/.test(w) ? '시간 초과' : /결과 JSON 없음/.test(w) ? '결과 JSON 없음' : 'Claude exit'; return { sig: `${cause}|${k}`, label: k }; }
  if (cause !== '게이트 시험') return { sig: '', label: '' };
  const t = (/\bt_\w+\.js/.exec(w) || [])[0] || ''; const m = t ? /(?:^|[·/]\s*)FAIL (?!\d+\s*(?:[·,/]|$))([\s\S]+?)(?= \/ | · |$)/.exec(w.slice(w.indexOf(t))) : /항목 \d+건:\s*([\s\S]+?)(?= \/ | · |$)/.exec(w);
  const line = norm(m ? m[1] : ''); if (!t && !line) return { sig: '', label: '' };
  return { sig: `${cause}|${t || '시험 밖'}|${require('crypto').createHash('sha1').update(line).digest('hex').slice(0, 8)}`, label: `${t}${t && line ? ' ' : ''}${line}`.slice(0, 120) };
}
/** history 줄(또는 글) → { kind, na, cause }. 줄에 kind 가 기록돼 있으면(orch-improve.js 반영 실패 기록) 그 값을 씀. 기록된 cause 대상 어긋남은 꼬리 글로 판정한 옛 기록이 섞여 있어 본문으로 다시 판정 */
function applyFailKind(h) {
  const isObj = h && typeof h === 'object'; const w = String((isObj ? h.what : h) || '').trim();
  if (isObj && h.kind === 'fail' && applyFailNa(w) === '환경 대기') return { kind: 'notApplicable', na: '환경 대기', cause: applyFailCause(w) };
  if (isObj && U21_KINDS.includes(h.kind)) return { kind: h.kind, na: h.kind === 'notApplicable' ? (h.na || applyFailNa(w)) : '', cause: (h.cause !== '대상 어긋남' && h.cause) || (h.kind === 'fail' || h.kind === 'notApplicable' ? applyFailCause(w) : '') };
  if (!/^반영 실패/.test(w)) return { kind: '', na: '', cause: '' };
  if (/^반영 실패한/.test(w)) return { kind: 'note', na: '', cause: '' };
  if (/^반영 실패 진단/.test(w)) return { kind: 'diag', na: '', cause: '' };
  if (/^반영 실패\(준비 확인\)/.test(w)) return { kind: 'pre', na: '', cause: '' };
  const na = applyFailNa(w); return { kind: na ? 'notApplicable' : 'fail', na, cause: applyFailCause(w) };
}
// 개선안 20261214225751_SELF: 여러 안을 함께 막은 시험 실패 중 자가진단 S2 에서 그 시험이 다시 통과한 것은 U21 과 진단 사다리가 반영 실패로 세지 않음
//   실례 2026-12-12 22:00 ~ 12-14 10:07 t_orch_agent.js 같은 실패 3건이 여러 안을 되돌림. 시험을 고친 뒤에도 사다리는 7일, U21 은 24시간 동안 셈
/** 반영 실패 글 → [{ file, s }]. 새로 어긋난 항목이 S2 시험뿐이고 읽은 시험 이름 수가 글의 건수와 같을 때만. 아니면 null. 문장 길이는 게이트의 300자 자름 판정에 쓰여 앞뒤 빈칸을 남김 */
function gateTestsOf(text) {
  const m = /게이트에서 새로 어긋난 항목 (\d+)건: ([\s\S]*)$/.exec(String(text || '')); if (!m) return null;
  const cut = m[2].indexOf(' · 구문 검사'); const body = cut < 0 ? m[2] : m[2].slice(0, cut);
  const out = body.split(/ \/ (?=S\d+ )/).map(s => ({ file: (/^S2 (t_[\w.-]+\.js) 실패: /.exec(s) || [])[1], s }));
  return out.every(x => x.file) && out.length === Number(m[1]) && new Set(out.map(x => x.file)).size === out.length ? out : null;
}
/** rows = [{ id, ms, text }](반영 실패 글), s2 = selfcheck/result.json 의 checks.S2. 반환 = 원인이 없어진 줄의 Set(rows 의 객체).
 *  줄의 시험마다 ① 같은 문장으로 막힌 다른 안이 있음 ② S2 를 잰 시각이 그 문장의 마지막 실패보다 뒤 ③ S2 에 그 시험의 실패, 흔들림 표시와 실행기 오류가 없음. 하나라도 어긋나거나 S2 결과를 못 읽으면 종전대로 셈
 *  문장 비교 = orch-improve.js gateNewBad(게이트와 같은 판정). FAIL 건수가 늘면 새 실패로 보므로 앞뒤를 바꿔 두 번 비교함 */
function gateCauseGone(rows, s2) {
  const gone = new Set(); const at = Date.parse((s2 && s2.at) || ''); const items = s2 && s2.items;
  if (!Number.isFinite(at) || !Array.isArray(items) || s2.status === 'skip' || Number(s2.count) > items.length) return gone; // skip = 시험 도중 멈춤. 저장 항목은 60개까지라 건수가 더 많으면 못 읽은 것으로 봄
  const keys = new Set(items.filter(i => i && (i.level !== 'warn' || /^S2\|flaky\|/.test(i.key || ''))).map(i => i.key)); if (keys.has('S2|runner')) return gone;
  try {
    let im = mod('orch-improve'); if (!im || typeof im.gateNewBad !== 'function') im = require('./orch-improve');
    const same = (a, b) => a === b || (!im.gateNewBad({ detail: [a] }, { detail: [b] }).length && !im.gateNewBad({ detail: [b] }, { detail: [a] }).length);
    const groups = []; const read = [];
    for (const r of rows || []) {
      const ts = gateTestsOf(r.text); if (!ts) continue; const gs = [];
      for (const t of ts) { let g = groups.find(x => x.file === t.file && same(x.s, t.s)); if (!g) groups.push(g = { file: t.file, s: t.s, ids: new Set(), last: 0 }); g.ids.add(r.id); g.last = Math.max(g.last, Number(r.ms) || Infinity); gs.push(g); }
      read.push({ r, gs });
    }
    const passed = g => g.ids.size >= 2 && at > g.last && !keys.has('S2|' + g.file) && !keys.has('S2|flaky|' + g.file);
    for (const { r, gs } of read) if (gs.every(passed)) gone.add(r);
  } catch (e) { errlog.note('orch-usercheck', 'gateCauseGone', e); return new Set(); }
  return gone;
}
/** 개선안이 고친 U21 원인 부류 목록. u21Causes 칸 → 없으면 제목과 sig 의 낱말. 못 정하면 [](사다리는 종전대로 전부 셈) */
function u21CausesOf(p) {
  if (!p) return []; if (Array.isArray(p.u21Causes) && p.u21Causes.length) return p.u21Causes.filter(c => U21_CAUSES.includes(c));
  const t = `${p.title || ''} ${p.sig || ''}`; const out = [];
  if (/게이트/.test(t)) out.push('게이트 시험'); if (/문장 규칙|S11|doc_style/.test(t)) out.push('문장 규칙');
  if (/시간 초과|Claude exit|결과 JSON 없음|끊김/.test(t)) out.push('실행 끊김'); if (/검증 (실패|판정|항목)/.test(t)) out.push('검증');
  if (/대상 (파일|밖|어긋)|준비 확인/.test(t)) out.push('대상 어긋남'); return out;
}
// 개선안 20261212072622_VISION: PULSE 실제 창 진단 표본(pulse_diag.json, jsonl 1행) 1개가 '회전 멈춤'인지.
//   멈춤 = 창이 보이고 회전을 막는 조건(끌기, 고른 칸, 마우스 올림 멈춤, 고른 메뉴, 고른 객체로 돌아가는 중, 선택 해제 뒤 대기)이 없는데 그리기 루프(raf)가 없음
//   근거 = .vibe/orch/pulse_diag.jsonl 2~18행(2026-12-08 06:13~06:14Z, reduce true, raf false) 멈춤, 19행부터 raf true 로 rotY 증가
function pulseStallSample(d) {
  if (!d || typeof d !== 'object') return false;
  const hold = !!d.drag || (Array.isArray(d.sels) && d.sels.length > 0) || !!d.skyHold || !!d.ringHold || Number(d.armed) >= 0 || d.tgY != null || Number(d.idleIn) > 0;
  return d.vis === 'visible' && !hold && d.raf === false;
}
// U77 표시 조건(개선안 20261213234928_SELF): 거르기 단추(groups) 없는 칸에서 종류, 모듈 첫 항목이 그리는 건수(TFMAX) 밖이면 실패
function routineShowFails(u, o, kinds, mods, key, ms) {
  const rw = readJson(path.join(vmDir(), 'routine_work.json'), null); if (!rw) return [];
  let max = Number((u.params || {}).tfmax) || 300; try { const m = fs.readFileSync(path.join(vmDir(), 'workbench.js'), 'utf8').match(/\bTFMAX\s*=\s*(\d+)/); if (m) max = Number(m[1]); } catch { /* workbench.js 없음 */ }
  const fields = []; const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if ((v.src === 'batch' || v.src === 'screens') && v.type !== 'checks') fields.push(v); for (const k of Object.keys(v)) walk(v[k]); } }; walk(rw);
  const first = (L, t) => { const i = L.findIndex(t); return i < 0 ? 0 : i + 1; }; const out = []; const seen = new Set();
  for (const f of fields) {
    if (f.groups) continue; const isB = f.src === 'batch'; const L = isB ? o.batch : o.screens;
    for (const [k, n] of (isB ? kinds : mods)) {
      if (!n) continue; const at = first(L, e => e && (isB ? e.kind === k : String(e.id || '').toUpperCase().startsWith(k))); const kk = `show|${f.src}|${f.key}|${k}`;
      if (at > max && !seen.has(kk)) { seen.add(kk); out.push({ level: 'fail', what: `정형 업무 POPUP '${f.label || f.key}' 칸에 ${k} 항목이 보이지 않음`, detail: `routine_work.json 칸 ${f.key}(src ${f.src})에 groups 없음 · ${k} 첫 항목 ${at}번째, 그리는 건수 TFMAX ${max} · 목록 ${L.length}건`, key: key(kk), ms }); }
    }
  }
  return out;
}
const DETECTORS = {
  // U96~U98 PULSE 회전이 보이지 않음: 실제 창 진단 기록(.vibe/orch/pulse_diag.json, 2초마다)이 freshMin(기본 10분) 안이고 멈춤 표본이면 실패
  pulseRotationStall(u, x) {
    const fresh = (Number(u.params.freshMin) || 10) * 60000; const f = path.join(P().vibeDir, 'orch', 'pulse_diag.json'); const d = readJson(f, null);
    if (!d) return []; const ms = Date.parse(d.at || ''); if (!Number.isFinite(ms) || ms > x.now + 60000 || x.now - ms > fresh) return [];
    if (!pulseStallSample(d)) return [];
    return [{ level: 'fail', what: 'PULSE 회전 멈춤', detail: `실제 창 기록 ${hm(ms)} · 창 보임, 회전 막는 조건 없음, 그리기 루프 없음(raf false) · 움직임 줄이기 ${d.reduce ? '켜짐' : '꺼짐'} · rotY ${d.rotY} · 2초 그리기 ${d.ticks}번 · 화면 orch-orbit.js tick, loop`, key: `S13|${u.id}|pulseStall` }];
  },
  // U1 업무 작업 카드 표시가 진행을 따라가지 않음: 스크립트 단계 화면의 로그는 늘었는데 단계, 세부 진행 글이 staleMin 넘게 그대로
  progressShown(u, x) {
    const out = []; const staleMs = (u.params.staleMin || 20) * 60000; const st = x.state.progress = x.state.progress || {}; const seen = new Set();
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(P().vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY) continue; const j = readJson(jf, null); if (!j || j.status !== 'running') continue;
      for (const s of j.screens || []) {
        if (s.status !== 'run' || s.actor !== 'script') continue; const k = `${j.id}:${s.id}`; seen.add(k);
        let size = 0; try { size = fs.statSync(path.join(P().vibeDir, 'jobs', j.id, `${s.id}.log`)).size; } catch { continue; }
        const sig = `${s.step || ''}|${s.prog || ''}`; const prev = st[k];
        if (!prev || prev.sig !== sig) { st[k] = { sig, since: x.now, size }; continue; }
        if (x.now - prev.since > staleMs && size > prev.size) out.push({ level: 'fail', what: `VMW 표시 멈춤 ${s.id}`, detail: `${j.id} ${s.id} 카드 '${s.step || '-'} · ${s.prog || '세부 없음'}' 이 ${Math.round((x.now - prev.since) / 60000)}분째 같음. 같은 동안 로그 ${Math.round((size - prev.size) / 1024)}KB 늘어남(job-runner parseProg 가 이 단계 로그 형식을 읽지 못함)`, key: `S13|U1|${j.id}|${s.id}|${prev.sig}` });
      }
    }
    for (const k of Object.keys(st)) if (!seen.has(k)) delete st[k];
    return out;
  },
  // U2 CheckList 화면 1개 소요가 목표를 넘음(표시만 · 속도 개선은 정합성이 같은 방법만이라 큰 그림 점검과 사용자 승인으로)
  // 개선안 20261123000419_VISION(L4): 30분 목표 = 측정 1회와 문서 1판까지. 보완 회차는 1판 뒤 같은 체인에서 이어 돌아 목표 밖이고 체인 전체 소요는 따로 표시한다.
  //   1판 = 같은 runId 의 첫 step.end 중 stepKey 에 ':--docs' 가 있는 단계(workbench.js stepKey). stepKey 없는 옛 기록 = S8.checklistRun 이면서 이름에 '문서'가 있는 단계
  //   1판이 없으면(문서 단계 전에 끝남, runId 없는 옛 체인) 체인 전체로 판정한다
  chainTarget(u, x) {
    const out = []; const tgt = (u.params.targetMin || x.cfg.checklistTargetMin) * 60000; const byScr = {}; const tm0 = Math.round(tgt / 60000);
    const isDoc = s => (s.stepKey ? /:--docs(:|$)/.test(s.stepKey) : (s.task === 'S8.checklistRun' && /문서/.test(s.name || '')));
    const firstDoc = e => { if (!e.runId) return null; const t0 = (e.ms || 0) - (e.ms_run || 0); let best = null; for (const s of x.events) if (s.type === 'step.end' && s.runId === e.runId && /^(OK|WARN)$/.test(s.status || '') && isDoc(s) && (best == null || s.ms < best)) best = s.ms; return best == null ? null : best - t0; };
    for (const e of x.events) {
      if (e.type !== 'chain.end' || !isCL(e) || x.now - (e.ms || 0) >= DAY) continue;
      const fd = firstDoc(e); if (fd != null ? fd > tgt : e.ms_run > tgt) byScr[e.screen] = { e, fd };
    }
    // 개선안 20261126083526_SELF: 소요 상위 구간 = 같은 runId 의 step.end, step.sub, claude.end 소요 + run_at 이 체인 구간 안인 run_timing.json 기록 전부(마지막 1건만 보던 것 정정)
    const T = s => { const v = String(s || '').trim(); return v ? Date.parse(/T/.test(v) ? v : v.replace(' ', 'T')) : NaN; };
    const mn = ms => Math.round(ms / 6000) / 10;
    for (const [scr, { e, fd }] of Object.entries(byScr)) {
      const t0 = (e.ms || 0) - (e.ms_run || 0); const segs = [];
      if (e.runId) for (const s of x.events) {
        if (s.runId !== e.runId || !(Number(s.ms_run) > 0)) continue;
        if (s.type === 'step.end' || s.type === 'step.sub') segs.push({ min: mn(s.ms_run), name: `${s.type === 'step.sub' ? '하위 ' : ''}단계 ${String(s.name || s.task || s.no || '').slice(0, 40)}` });
        else if (s.type === 'claude.end') segs.push({ min: mn(s.ms_run), name: `AI 세션 ${String(s.label || '').slice(0, 40)}` });
      }
      const tm = readJson(path.join(verifyDir(), scr, 'run_timing.json'), []); let nTm = 0;
      for (const r of Array.isArray(tm) ? tm : []) {
        const at = T(r && r.run_at); if (!Number.isFinite(at) || at < t0 || at > (e.ms || 0)) continue; nTm++;
        for (const t of Array.isArray(r.top) ? r.top : []) if (Number(t.min) > 0) segs.push({ min: Number(t.min), name: `${t.stage} ${t.tool}${t.start ? ` ${t.start}` : ''}` });
      }
      segs.sort((a, b) => b.min - a.min);
      const top = segs.length ? segs.slice(0, 3).map(t => `${t.name} ${t.min}분`).join(', ') : '미측정';
      const cm = Math.round(e.ms_run / 60000); const fm = fd != null ? Math.round(fd / 60000) : null;
      const what = fm != null ? `CheckList ${scr} 1판 ${fm}분(목표 ${tm0}분) · 체인 전체 ${cm}분` : `CheckList ${scr} 1판 없음 · 체인 전체 ${cm}분(목표 ${tm0}분)`;
      out.push({ level: u.level || 'warn', what, detail: `${hm(e.ms)} 끝 · ${e.chainLabel || ''} · 목표 구간 = 측정 1회와 문서 1판 · 소요 상위 구간(events.jsonl ${e.runId || 'runId 없음'}, Doc/verify/${scr}/run_timing.json 체인 구간 안 ${nTm}건): ${top}`, key: `S13|U2|${scr}`, firstDocMin: fm, chainMin: cm });
    }
    return out;
  },
  // U3 U5 U7 VMO 진단·반영 공백
  vmoCadence(u, x) {
    const out = []; const gap = (x.cfg.selfDiagGapMin || 60) * 2 * 60000;
    // 개선안 20261122230715_SELF: U3 자신이 올린 R12 사건은 제외(항목과 사건이 서로를 유지하던 순환 끊기)
    // 개선안 20261126103110_SELF(L4 단계 원장 20261124000718_VISION 단계 4): 진행 = 상태 전이 기록. '에이전트 담당 아님' 기록은 진행으로 세지 않음(종전 기록 1건이면 빠짐)
    const prog = i => (i.actions || []).filter(a => !/^에이전트 담당 아님/.test(String(a.what || '')));
    // 2026-11-26 S-Z(사건 20261126_130515_R12_ALL U21 277분 '조치 없음'): R12 사건은 에이전트가 맡지 않고 자가진단이 개선안으로 조치함. 사건 뒤 등록된 개선안이 그 사건 id(incident) 또는
    //   같은 사용자 지적 번호(sig R12|S13|U<n>| 의 U<n>, 근거·서명·selfKey 안의 낱말)를 가리키면 진행으로 셈(실례 163554_SELF, 163555_SELF 근거 '진단 사다리 묶음 L3|usercheck|U21')
    const propLinked = i => { const m = /^R12\|S13\|(U\d+)\|/.exec(String(i.sig || '')); const re = m ? new RegExp('(^|[| ,(])' + m[1] + '(?![0-9])') : null;
      return (x.proposals || []).some(p => (Number(p.ms) || 0) > (i.ms || 0) && (p.incident === i.id || (re && re.test(`${p.evidence || ''} ${p.sig || ''} ${p.selfKey || ''}`)))); };
    // 개선안 20261126183041_SELF: 처리 담당(handler)이 있는 사건은 그 필드만 읽음. handler.ref(개선안 id) 있음 = 개선안으로 처리 중(진행), ref 없음 = progressAt 이 gap 을 넘으면 공백.
    //   handler 없는 옛 사건만 종전 조건(actions 문구, 개선안 근거 낱말)으로 판정
    const pAt = i => Date.parse(String(i.progressAt || (i.handler && i.handler.at) || '')) || (i.ms || 0);
    const stalled = i => (i.handler ? !i.handler.ref && x.now - pAt(i) > gap : !prog(i).length && !propLinked(i));
    const idle0 = x.incidents.filter(i => i.status === 'open' && !i.notice && stalled(i) && x.now - (i.ms || 0) > gap && i.sig !== 'R12|S13|U3|idleInc');
    // 개선안 20261204030245_SELF: drain 이 사유를 적고 남긴 사건(waitWhy, waitAt)은 '조치 없음'에서 빼고 '사유 있는 대기'로 셈. waitAt 부터 gap 까지 warn, 넘으면 fail
    const idle = idle0.filter(i => !String(i.waitWhy || '').trim());
    const waits = idle0.filter(i => String(i.waitWhy || '').trim()).map(i => { const w = Date.parse(String(i.waitAt || '')); return { i, min: Math.round((x.now - (Number.isFinite(w) ? w : (i.ms || 0))) / 60000) }; });
    if (waits.length) {
      const over = waits.filter(w => w.min * 60000 > gap);
      if (over.length) out.push({ level: 'fail', what: `사유 있는 대기 ${gap / 60000}분 넘음 ${over.length}건`, detail: over.slice(0, 8).map(w => `${w.i.id} ${w.i.rule} 대기 ${w.min}분 사유 ${String(w.i.waitWhy).slice(0, 80)}`).join(' / '), key: 'S13|U3|idleWait' });
      else { const by = {}; for (const w of waits) { const k = String(w.i.waitWhy).slice(0, 80); by[k] = (by[k] || 0) + 1; }
        out.push({ level: 'warn', what: `사유 있는 대기 ${waits.length}건`, detail: Object.entries(by).map(([k, n]) => `${k} ${n}건`).join(' / '), key: 'S13|U3|idleWait' }); }
    }
    if (idle.length) out.push({ level: 'fail', what: `조치 기록 없는 열린 사건 ${idle.length}건`, detail: idle.slice(0, 8).map(i => `${i.id} ${i.rule} ${String(i.title).slice(0, 60)} (${Math.round((x.now - i.ms) / 60000)}분)`).join(' / '), key: 'S13|U3|idleInc' });
    //   need-user 계약: 사용자 행동 기록이 없거나 원인이 VM, VMO 코드인 need-user 사건(담당 VMO)이 마지막 기록 뒤 gap 넘게 그대로면 fail
    const wl = mod('orch-worklist');
    if (wl && typeof wl.needUserContract === 'function' && x.cfg.needUserContract !== false) {
      const lastMs = i => Math.max(i.ms || 0, ...(i.actions || []).map(a => Date.parse(String(a.at || '')) || 0));
      // 개선안 20261130225443_SELF_2(R316): VMO 창 사람 확인 줄에 보인 사건(shownAt)도 담당이 VMO 면 실패로 셈(종전 20261126164446_VISION 은 보이면 뺌). 사용자 담당 사건은 뒤의 owner 조건이 뺌
      const nu = x.incidents.filter(i => i.status === 'need-user' && !i.notice && i.sig !== 'R12|S13|U3|needUserVmo' && x.now - lastMs(i) > gap).map(i => ({ i, k: wl.needUserContract(i, id => { const im = mod('orch-improve'); return im && im.get ? im.get(id) : null; }) })).filter(r => r.k.owner === 'vmo' && !r.k.wait);
      if (nu.length) out.push({ level: 'fail', what: `사용자 행동 기록 없이 사용자 확인으로 멈춘 사건 ${nu.length}건(담당 VMO)`, detail: nu.slice(0, 8).map(r => `${r.i.id} ${r.i.rule} ${r.k.why} · 다음 행동 ${r.k.next} (마지막 기록 뒤 ${Math.round((x.now - lastMs(r.i)) / 60000)}분)`).join(' / '), key: 'S13|U3|needUserVmo' });
    }
    const sc = mod('orch-selfcheck'); const elig = p => { try { return sc && sc.autoEligible ? sc.autoEligible(p) : { ok: false }; } catch { return { ok: false }; } };
    // 개선안 20261126110058_VISION: 대기 시간 대신 반영 줄 진행으로 판정. 최근 selfcheck.autoapply, autoskip 기록이 (최근 24시간 간격 중앙값 x 2) 안에 있으면 warn(대기 순번),
    //   그 시간 안에 시도 기록이 없거나 같은 안이 줄 맨 앞에서 2주기 넘게 남으면 fail. 간격 기록이 2건 미만이면 주기 = selfLightMin x 6
    //   2026-11-26 묶음 S-D2: Claude Code 세션이 맡은 안(claim_proposal.js claimedBy, autoWaitMs 지금 뒤) = 세션 진행 중, 대상에서 뺌
    //   개선안 20261130104057_SELF: 사람 판단 대기 판정 = orch-propstate.stateOf(U11, U21 과 같음). needsApproval 문구는 보지 않음(세션 반영 필요, 작업 모드 대기 안은 문구가 다름)
    //   autoApplyAll 이면 userHold 안도 반영 줄에 들어가므로(orch-selfcheck autoApplyNext holdOk, 시도 전) 대기에서 빼지 않음. 준비 확인이 다시 막는 안(세션 반영 필요, 작업 모드)은 대기로 둠
    const claimed = p => !!p.claimedBy && Number(p.autoWaitMs) > x.now;
    const preHeld = p => { try { return ['sessionOnly', 'modeBlocked'].some(k => sc && typeof sc[k] === 'function' && sc[k](p).length > 0); } catch (e) { errlog.note('orch-usercheck', 'preHeld', e); return false; } };
    const holdOk = p => x.cfg.autoApplyAll === true && p.userHold && !p.autoTried && !claimed(p) && !preHeld(p);
    const held = p => propState.stateOf(p, id => x.proposals.find(q => q && q.id === id)) === 'hold' && !holdOk(p);
    // 개선안 20261209073902_INC: 보류(park) 안은 대기 수와 줄에서 빼고 건수만 적음(판정 = orch-propstate.isParked, applyQueue 와 같음)
    const pendOld = x.proposals.filter(p => p.status === 'pending' && x.now - (p.ms || 0) > (x.cfg.selfLightMin || 10) * 6 * 60000); const nPark = pendOld.filter(propState.isParked).length;
    const pendAll = pendOld.filter(p => !propState.isParked(p) && !held(p)).filter(p => { const e = elig(p); return e.ok && e.kind === 'code'; });
    const pend = pendAll.filter(p => !claimed(p)); const nClaim = pendAll.length - pend.length;
    const stage = u3Stage(x); let readyApply = []; // 개선안 20261210125021_VISION: 지금 시작할 수 있는 반영(반영 줄 ready). BATCH JOB 목록 밖, 보류, 준비 확인 안은 넣지 않음
    if (!pend.length) delete x.state.u3Head;
    else {
      // 개선안 20261130131200_INC: 줄 순서, 보류, 단계를 실제 반영 줄(orch-selfcheck.js applyQueue)에서 읽음. 줄에 설 수 있는 안이 없으면 사유와 함께 warn.
      //   범위 확정(intake, scope), 플랜(plan, 실행 중 체인 없음)이 batchScopeMaxMin 의 2배를 넘으면 fail. 사용자 확인(confirm)과 사용자가 멈춘 것은 warn.
      //   진행 중인 BATCH JOB 이 없는데 같은 안이 2주기 넘게 맨 앞이면 fail. applyQueue 가 없으면 종전 순서(applyOrder)
      const tries = x.events.filter(e => (e.type === 'selfcheck.autoapply' || e.type === 'selfcheck.autoskip') && x.now - (e.ms || 0) < DAY).map(e => e.ms || 0).sort((a, b) => a - b);
      const gaps = tries.slice(1).map((v, i) => v - tries[i]).filter(g => g >= 1000).sort((a, b) => a - b); // 1초 미만 = 병렬 반영이 함께 남긴 이벤트
      const med = gaps.length ? (gaps.length % 2 ? gaps[(gaps.length - 1) / 2] : (gaps[gaps.length / 2 - 1] + gaps[gaps.length / 2]) / 2) : 0;
      const cyc = med || (x.cfg.selfLightMin || 10) * 6 * 60000; const win = cyc * 2; const mm = ms => Math.round(ms / 60000);
      const busy = ((x.snap && x.snap.chains) || []).length > 0; let q = null;
      let order = pend.slice().sort((a, b) => (a.ms || 0) - (b.ms || 0));
      // 개선안 20261201174146_SELF: 창 다시 로드 전이면 실행 중 orch-selfcheck 에 applyQueue 가 없음. applyOrder 는 repairOf 안을 맨 앞에 둬 BATCH JOB 순서 뒤쪽 안을 정체로 셌음.
      //   orch-batch 가 준비됐고(ready, on) 상태(state)가 있으면 반영 차례와 같은 pick(applyOrder(pend))로 줄을 정함. 목록 밖 안은 줄에서 빼고 대기 수(pend)는 그대로
      let bLine = null;
      try {
        if (sc && typeof sc.applyQueue === 'function') q = x.applyQ = x.applyQ || sc.applyQueue(pend, { now: x.now, chainBusy: busy }); /* U3 U5 U7 이 같은 점검에서 같이 씀 */
        else if (sc && typeof sc.applyOrder === 'function') {
          order = sc.applyOrder(pend); const bt = mod('orch-batch');
          if (bt && ['ready', 'on', 'state', 'pick'].every(k => typeof bt[k] === 'function') && bt.ready() && bt.on() && bt.state()) { const pk = bt.pick(order); const inL = new Set(pk.map(p => p.id)); order = [...pk, ...order.filter(p => !inL.has(p.id))]; bLine = pk; }
        }
      } catch (e) { q = null; errlog.note('orch-usercheck', 'applyQueue', e); }
      const idle = !!q && q.phase === 'none' && !q.ready.length; // 진행 중인 BATCH JOB 없음: 다음 주기에 열림
      const line = !q ? (bLine || order) : idle ? q.outside : q.ready; if (q) order = [...q.ready, ...q.held, ...q.blocked, ...q.outside]; readyApply = idle ? [] : line;
      const autos = x.proposals.map(p => Number(p.autoMs) || 0).filter(v => v && v <= x.now && x.now - v < DAY);
      const lastTry = Math.max(0, tries.length ? tries[tries.length - 1] : 0, ...autos, q && q.phase === 'run' ? q.phaseMs : 0);
      // 개선안 20261202154631_SELF(사건 20261202_152237_R12_ALL): VM 창이 멈춘 구간(watch.suspend from_ms, to_ms)은 반영 시도도 멈추므로 대기 시간에서 뺌.
      //   이벤트 기록을 읽어 창을 다시 로드해도 값이 같음. 겹치는 구간은 한 번만 셈
      const tryEl = lastTry > 0 ? elapsed(x, lastTry, x.now) : { ms: 0, paused: 0 }; const sleptTry = tryEl.paused; let sleptHead = 0;
      const head = line[0] || null; let headAge = 0;
      if (!head) delete x.state.u3Head;
      else {
        const hs = x.state.u3Head; if (!hs || hs.id !== head.id) x.state.u3Head = { id: head.id, since: x.now }; let from = x.state.u3Head.since;
        if (q && q.phase === 'run') for (const p of x.proposals) if (p.status === 'applying') from = Math.max(from, Number(p.autoMs) || 0); // 앞 안을 반영하는 동안은 맨 앞 안의 대기로 세지 않음
        { const el = elapsed(x, from, x.now); sleptHead = el.paused; headAge = el.ms; }
      }
      const why = !q ? (bLine ? '창 다시 로드 전(applyQueue 없음), BATCH JOB 순서로 판정' : '') : [q.phase && q.phase !== 'none' ? `BATCH JOB 단계 ${q.phase}${q.phaseMs ? ` ${mm(x.now - q.phaseMs)}분째` : ''}${q.paused ? ', 사용자가 멈춤' : ''}` : q.phase === 'none' ? '진행 중인 BATCH JOB 없음' : '', q.held.length ? `체인 실행 중이라 보류 ${q.held.length}건` : '', q.blocked.length ? `준비 확인 ${q.blocked.length}건` : '', q.outside.length ? `${q.phase === 'run' && !q.paused ? 'BATCH JOB 목록 밖' : '줄에 서지 않은 안'} ${q.outside.length}건` : ''].filter(Boolean).join(', ');
      const scopeLim = (Number(x.cfg.batchScopeMaxMin) || 60) * 2 * 60000;
      const phaseOver = !!q && !q.paused && q.phaseMs > 0 && x.now - q.phaseMs > scopeLim && (/^(intake|scope)$/.test(q.phase) || (q.phase === 'plan' && !busy));
      const slMs = Math.max(sleptTry, sleptHead);
      const base = `최근 시도 ${lastTry ? hm(lastTry) : '없음(24시간)'}${slMs ? ` · 멈춘 구간 ${mm(slMs)}분 뺌` : ''} · 최근 간격 중앙값 ${med ? `${mm(med)}분(간격 ${gaps.length}개 실측)` : `없음, 주기 ${mm(cyc)}분 기준`} · ${head ? `줄 맨 앞 ${head.id} ${mm(headAge)}분째` : '줄에 설 수 있는 안 없음'}${why ? ` · ${why}` : ''}${nClaim ? ` · 세션이 맡은 안 ${nClaim}건 제외` : ''}${nPark ? ` · 보완 프로젝트 보류 ${nPark}건 제외` : ''}`;
      const list = order.slice(0, 8).map((p, i) => `${i + 1}. ${p.id} ${String(p.title).slice(0, 50)} (${mm(x.now - (p.ms || 0))}분${p.waitNote ? ` · ${p.waitNote}` : ''})`).join(' / ');
      const moving = lastTry > 0 && tryEl.ms <= win;
      const fine = !phaseOver && (!head || (headAge <= win && (moving || idle)));
      if (fine) out.push({ level: 'warn', what: `자동 반영 대기 ${pend.length}건(${head && !idle ? '반영 줄 진행 중' : idle ? 'BATCH JOB 시작 전' : '지금 줄에 설 수 있는 안 없음'})`, detail: `${base} · ${list}`, key: 'S13|U3|propQueue' });
      // 개선안 20261210125021_VISION 단계 3: 대기 수, 줄 정체는 표시만(propQueue warn). 실패는 slotIdle(AI 자리가 비었는데 할 일을 시작하지 않은 시간)이 냄. 단계 2 까지는 종전 판정
      else if (stage >= 3) out.push({ level: 'warn', what: `자동 반영 대기 ${pend.length}건(줄 정체 표시, 실패 판정은 AI 자리 빈 시간)`, detail: `${phaseOver ? `BATCH JOB ${q.phase} 단계 ${mm(x.now - q.phaseMs)}분째(기준${mm(scopeLim)}분 넘음)` : moving || (idle && headAge > win) ? `같은 안이 줄 맨 앞에서 ${mm(headAge)}분(2주기 ${mm(win)}분 넘음)` : `${mm(win)}분(최근 간격 x 2) 안에 반영 시도 기록 없음`} · ${base} · ${list}`, key: 'S13|U3|propQueue' });
      else out.push({ level: 'fail', what: `자동 반영 대상인데 반영 안 된 개선안 ${pend.length}건`, detail: `${phaseOver ? `BATCH JOB ${q.phase} 단계 ${mm(x.now - q.phaseMs)}분째(기준${mm(scopeLim)}분 넘음)` : moving || (idle && headAge > win) ? `같은 안이 줄 맨 앞에서 ${mm(headAge)}분(2주기 ${mm(win)}분 넘음)` : `${mm(win)}분(최근 간격 x 2) 안에 반영 시도 기록 없음`} · ${base} · ${list}`, key: 'S13|U3|stuckProp' });
    }
    out.push(...slotJudge(x, readyApply, stage));
    // 개선안 20261130154214_SELF(R305): 사용자가 승인한 안(approvedWait, pending · apply-failed)을 자동 반영 대상과 따로 셈(core, userHold 안 포함).
    //   승인 뒤 approvedStartMin(기본 30분)을 넘고 사유(approvedWait.why, waitNote)가 없거나 다음 시도 시각(nextMs)이 60초 넘게 지났으면 fail 1건, 사유가 있으면 warn
    const apLim = (Number(x.cfg.approvedStartMin) || 30) * 60000; const apEl = p => elapsed(x, Number(p.approvedWait.ms) || p.ms || 0, x.now); const apMin = p => Math.round(apEl(p).ms / 60000);
    const apWhy = p => String(p.approvedWait.why || p.waitNote || '').trim(); const AP_NEXT_GRACE_MS = 60000; // 승인 대기열 주기 15초의 4번
    const apOver = p => Number(p.approvedWait.nextMs) > 0 && elapsed(x, Number(p.approvedWait.nextMs), x.now).ms > AP_NEXT_GRACE_MS;
    // 개선안 20261210174431_INC: 작업 모드 사유는 시각 대신 지금도 참인지로 판정. DB_ONLY 이고 대상이 FE, BE 이면 대기, 작업 모드가 바뀌었는데 사유가 그대로면 fail. 나머지는 시각 판정
    const apScope = String((require('./vibe-ctx').readHarnessOf(P()) || {}).repairScope || 'DB_ONLY'); const apMode = p => /^반영 대기\(작업 모드\)/.test(apWhy(p));
    const apModeOff = p => apMode(p) && apScope !== 'DB_ONLY'; const apModeOn = p => apMode(p) && apScope === 'DB_ONLY' && (p.targets || []).some(t => /^(?:\.\/)?nscm-(?:fe|be)\//i.test(String(t || '').trim().replace(/\\/g, '/')));
    const apFail = p => !apWhy(p) || apModeOff(p) || (!apModeOn(p) && apOver(p));
    const apWait = x.proposals.filter(p => p.approvedWait && /^(pending|apply-failed)$/.test(p.status || '') && apEl(p).ms > apLim).sort((a, b) => apMin(b) - apMin(a));
    const apBad = apWait.filter(apFail); const apOk = apWait.filter(p => !apFail(p));
    const apRow = p => `${p.id} ${String(p.title || '').slice(0, 50)} (승인 뒤 ${apMin(p)}분${pausedTxt(apEl(p).paused)} · ${p.status} · ${apWhy(p) ? `사유 ${apWhy(p).slice(0, 80)}` : '사유 없음'}${Number(p.approvedWait.nextMs) > 0 ? ` · 다음 시도 ${hm(Number(p.approvedWait.nextMs))}${apOver(p) ? ' 지남' : ''}` : ''}${apModeOff(p) ? ` · 작업 모드 사유가 지금은 맞지 않음(repairScope ${apScope})` : ''})`;
    if (apBad.length) out.push({ level: 'fail', what: `승인했는데 반영 시작 안 된 개선안 ${apBad.length}건`, detail: `기준 ${Math.round(apLim / 60000)}분 · ${apBad.slice(0, 8).map(apRow).join(' / ')}`, key: 'S13|U3|approvedWait' });
    if (apOk.length) out.push({ level: 'warn', what: `승인 뒤 사유가 있어 기다리는 개선안 ${apOk.length}건`, detail: `기준 ${Math.round(apLim / 60000)}분 · ${apOk.slice(0, 8).map(apRow).join(' / ')}`, key: 'S13|U3|approvedQueue' });
    const imp = mod('orch-improve'); let rm = null; try { rm = imp && imp.meta ? imp.meta() : null; } catch { rm = null; }
    if (rm && rm.enabled && rm.lastMs && x.now - rm.lastMs > (x.cfg.reviewEveryHours || 24) * 2 * 3600000) out.push({ level: 'fail', what: '상시 분석 멈춤', detail: `마지막 상시 분석 ${hm(rm.lastMs)} · 주기 ${x.cfg.reviewEveryHours}시간의 2배 넘음`, key: 'S13|U3|review' });
    return out;
  },
  // U4 화면 진입 실패(R13) 미해결, 복구 뒤 재발
  openFail(u, x) {
    const out = []; const lim = (u.params.openMin || 30) * 60000; const r13 = x.incidents.filter(i => i.rule === 'R13' && !i.notice && x.now - (i.ms || 0) < DAY);
    for (const i of r13) if (!done(i.status) && x.now - (i.ms || 0) > lim) out.push({ level: 'fail', what: `화면 진입 실패 미해결 ${i.screen}`, detail: `${i.id} ${Math.round((x.now - i.ms) / 60000)}분째 ${i.status} · ${String(i.title).slice(0, 100)}`, key: `S13|U4|open|${i.id}` });
    const by = {}; for (const i of r13) (by[i.screen] = by[i.screen] || []).push(i);
    for (const [scr, arr] of Object.entries(by)) { arr.sort((a, b) => a.ms - b.ms); const k = arr.findIndex(i => done(i.status)); if (k >= 0 && arr.slice(k + 1).length) out.push({ level: 'fail', what: `화면 진입 실패 복구 뒤 재발 ${scr}`, detail: arr.map(i => `${i.id} ${i.status}`).join(' / '), key: `S13|U4|again|${scr}` }); }
    return out;
  },
  // U6 중지 뒤 거짓 실패 사건
  falseIncident(u, x) {
    const out = []; const win = (u.params.withinSec || 120) * 1000; const stops = x.events.filter(e => e.type === 'user.stop' && e.screen && x.now - (e.ms || 0) < DAY);
    for (const i of x.incidents) {
      if (!/^(R1|R2|R5|R11)$/.test(i.rule) || i.notice || i.reload || x.now - (i.ms || 0) > DAY || String(i.sig || '').startsWith('R2|R9')) continue;
      const s = stops.find(e => String(e.screen).toUpperCase() === String(i.screen || '').toUpperCase() && i.ms >= e.ms && i.ms - e.ms <= win);
      if (s) out.push({ level: 'fail', what: `중지 뒤 실패 사건 ${i.rule} ${i.screen}`, detail: `${i.id} 생성 ${hm(i.ms)} · 중지 ${hm(s.ms)}(${s.by || '사용자'}) 뒤 ${Math.round((i.ms - s.ms) / 1000)}초 · ${String(i.title).slice(0, 80)}`, key: `S13|U6|${i.id}` });
    }
    return out;
  },
  // U105 Claude 비정상 종료(R7)가 확인 필요로 남음(개선안 20261213022054_SELF, 2026-12-10 09:10 지적 '사람확인 대상이 아닌 자가보완 대상')
  //   대상 = 24시간 안 R7 사건(notice 제외). 같은 log 의 claude.end 끝 기록이 정상 결과(hasResult true, resultError 아님)를 받은 뒤 VMO 가 끊은 실행(afterResultKill)이면
  //   거짓 사건으로 따로 셈(닫히지 않은 것만). 나머지 중 status need-user 로 남은 사건은 실패(자가 보완 대상인데 사람 확인으로 넘김)
  crashNeedUser(u, x) {
    const out = []; const nl = s => String(s || '').replace(/\\/g, '/').toLowerCase();
    const ends = (x.events || []).filter(e => e && e.type === 'claude.end' && e.log);
    for (const i of x.incidents) {
      if (!i || i.rule !== 'R7' || i.notice || x.now - (i.ms || 0) > DAY) continue;
      const ev = i.evidence || {}; const lg = nl(ev.log);
      const end = lg ? ends.filter(e => nl(e.log) === lg).pop() : null;
      const fake = !!end && end.afterResultKill === true && end.hasResult === true && !end.resultError;
      if (fake && !done(i.status)) { out.push({ level: 'fail', what: `정상 결과 뒤 VMO 가 끊은 실행이 Claude 비정상 종료 사건으로 남음 ${i.id}`, detail: `${i.id} ${i.status} 생성 ${hm(i.ms)} · 끝 기록 exit ${end.exit} hasResult true afterResultKill true · log ${ev.log} · ${String(i.title || '').slice(0, 80)}`, key: `S13|${u.id}|fake|${i.id}`, ms: i.ms }); continue; }
      if (i.status === 'need-user') out.push({ level: 'fail', what: `Claude 비정상 종료 사건이 확인 필요로 남음 ${i.id}`, detail: `${i.id} 생성 ${hm(i.ms)} · ${String(i.title || '').slice(0, 80)} · 분류 ${ev.cls || '-'} · hasResult ${ev.hasResult == null ? '-' : ev.hasResult} · 마지막 ${ev.lastType || '-'} · log ${ev.log || '-'}`, key: `S13|${u.id}|need|${i.id}`, ms: i.ms });
    }
    return out;
  },
  // U8 VMO 화면이 받은 목록과 원본 최신 활동 어긋남(웹뷰 보고 = noteUi)
  uiShown(u, x) {
    const ui = readJson(path.join(ucDir(), 'ui.json'), { miss: [] }); const gapMs = (u.params.gapMin || 10) * 60000;
    // 개선안 20261120184003_SELF: 생긴 시각 ms 를 넣고 최신 먼저(같은 key 묶기에서 최신 항목이 남음)
    // 개선안 20261217191313_INC: 안 보인 시간(lagMs)이 lagSec(기본 60초, 0 = 종전 판정) 넘을 때만 실패. lagMs 없는 옛 기록 = 기록 시각 - 원본 최신 시각
    const lagLim = (u.params.lagSec != null && Number.isFinite(Number(u.params.lagSec)) ? Number(u.params.lagSec) : 60) * 1000;
    const lagOf = m => (typeof m.lagMs === 'number' ? m.lagMs : (m.ms || 0) - (Date.parse(m.srcAt) || 0));
    return (ui.miss || []).filter(m => x.now - m.ms < DAY && m.gapMs > gapMs && m.kind !== 'unsent' && (!lagLim || lagOf(m) > lagLim)).sort((a, b) => (b.ms || 0) - (a.ms || 0)).slice(0, 5).map(m => ({ level: 'fail', what: `VMO ${m.tab} 화면 표시 누락`, detail: `${hm(m.ms)} 화면이 받은 최신 활동 ${m.shownAt || '없음'} · 원본 최신 ${m.srcAt} (${m.srcId}) · 받은 ${m.received}건 / 원본 ${m.total}건 · 안 보인 시간 ${Math.round(lagOf(m) / 1000)}초${m.kind === 'cut' ? ' · 원인 종류 cut(보낸 목록 밖)' : m.kind === 'time' ? ' · 원인 종류 time(보냈지만 화면 시각 다름)' : ''}`, key: `S13|U8|${m.tab}`, ms: m.ms }));
  },
  // U9 중지 뒤 계속 실행(R14) · 업무 작업 기록과 실제 불일치
  stopLeak(u, x) {
    const out = [];
    for (const i of x.incidents) if (i.rule === 'R14' && !done(i.status) && x.now - (i.ms || 0) < DAY) out.push({ level: 'fail', what: `중지 뒤 계속 실행 미해결 ${i.screen}`, detail: `${i.id} ${i.status} · ${String(i.title).slice(0, 100)}`, key: `S13|U9|${i.id}` });
    const live = new Set((x.snap.chains || []).map(c => c.job).filter(Boolean));
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(P().vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY || x.now - m < 120000) continue; const j = readJson(jf, null); if (!j || !/^(stopped|done|interrupted)$/.test(j.status)) continue;
      const run = (j.screens || []).filter(s => s.status === 'run'); if (!run.length) continue;
      if (live.has(j.id)) continue; // 살아 있는 체인 = R14 가 맡음
      out.push({ level: 'fail', what: `VMW 기록 불일치 ${j.id}`, detail: `작업 상태 ${j.status}(${j.note || ''})인데 화면 ${run.map(s => s.id).join(', ')} 이 '실행 중'으로 남음. 실행 중 체인 없음`, key: `S13|U9|rec|${j.id}` });
    }
    return out;
  },
  // U10 Claude 를 쓰지 않은 CheckList 체인
  claudeUsed(u, x) {
    const out = [];
    for (const i of x.incidents) if (i.rule === 'R11' && i.status === 'open' && !(i.actions || []).length && x.now - (i.ms || 0) > 3600000 && x.now - (i.ms || 0) < DAY) out.push({ level: 'fail', what: `Claude 없이 끝난 체인 사건 미조치 ${i.screen}`, detail: `${i.id} ${String(i.title).slice(0, 100)}`, key: `S13|U10|${i.id}` });
    // 중지(사용자, VMO, 창 종료)로 끝난 체인은 뺀다(실측 11-20: 11건 중 중지·중단 체인이 섞임). 체인 시작~끝 사이 같은 창 user.stop 또는 aborted
    // 개선안 20261120131344_SELF: 끝 기록의 중지 표시(stopped)를 먼저 본다. 없는 옛 기록은 같은 업무 작업·화면의 job.item.end cancel(chain.end 뒤 2초 안), 종전 user.stop 창으로 본다
    const up = v => String(v || '').toUpperCase();
    const itemCancel = e => x.events.some(s => s.type === 'job.item.end' && s.status === 'cancel' && up(s.screen) === up(e.screen) && (!e.job || !s.job || s.job === e.job) && (s.ms || 0) >= (e.ms || 0) && (s.ms || 0) <= (e.ms || 0) + 2000);
    // 개선안 20261122000646_SELF: user.stop 에 runId 가 있으면 같은 runId 로 맞춤. runId 없는 옛 중지 기록만 같은 창, 체인 시작~끝 시각으로 추정
    const stopped = e => e.stopped === true || e.aborted || itemCancel(e) || x.events.some(s => s.type === 'user.stop' && (s.runId ? s.runId === e.runId : (s.wb === e.wb && s.ms >= (e.ms - (e.ms_run || 0)) && s.ms <= e.ms + 1000)));
    const failText = e => { const rows = e.rows || []; const f = rows.find(r => e.failNo != null && r.no === e.failNo) || rows.find(r => r.status === 'FAIL' || r.status === 'CANCEL'); const no = e.failNo != null ? e.failNo : (f ? f.no : '?'); return `${no}단계 ${(f && f.task) || '-'} ${(f && f.status) || 'FAIL'} 로 Claude 단계 ${e.claudeSkipped}개 미실행`; };
    for (const e of x.events) if (e.type === 'chain.end' && isCL(e) && e.ok === false && e.claudeRan === 0 && e.claudeSkipped > 0 && x.now - (e.ms || 0) < DAY && !stopped(e)) out.push({ level: 'warn', what: `Claude 단계 건너뛰고 끝난 CheckList ${e.screen}`, detail: `${hm(e.ms)} · ${failText(e)}`, key: `S13|U10|${e.screen}|${e.ms}` });
    return out;
  },
  // U11 반영 실패 개선안 방치
  repairRetry(u, x) {
    const lim = (u.params.hours || 6) * 3600000; const out = []; const human = []; const byId = id => (x.proposals || []).find(q => q && q.id === id);
    // 개선안 20261126110058_VISION_2: 실패 시각 = '반영 실패.'(옛 기록 '반영 실패 —', '반영 실패 exit') 줄만. '반영 실패 진단' 줄은 재진단 기록이라 빼고,
    //   repair.at 이 마지막 실패와 같은 시각이어도 재진단 있음으로 봄. repair.decision stop(사람 판단 필요) 안은 fail 대신 '사람 판단 대기' warn 1줄로 묶음
    for (const p of x.proposals) {
      if (p.status !== 'apply-failed') continue; const last = propState.lastFailMs(p); // 개선안 20261201180703_SELF: 실패 시각 = orch-propstate(병렬 묶음 실패 줄 포함)
      if (!Number.isFinite(last) || x.now - last < lim) continue; const st = propState.stateOf(p, byId); if (st === 'hold') { human.push(p); continue; } if (st === 'done') continue; // 2026-11-27 00:36 사용자 판단 대기(claim_proposal hold · userHold)로 돌린 안도 방치 fail 로 셈(20261126153056_SELF)
      if (propState.repairAfterFail(p)) continue;
      out.push({ level: 'fail', what: `반영 실패 개선안 ${Math.round((x.now - last) / 3600000)}시간 방치`, detail: `${p.id} ${String(p.title).slice(0, 80)} · 재진단 ${p.repair ? `${p.repair.decision || ''} ${p.repair.at || ''}` : '없음'}`, key: `S13|U11|${p.id}` });
    }
    if (human.length) out.push({ level: 'warn', what: `반영 실패 사람 판단 대기 ${human.length}건`, detail: human.slice(0, 8).map(p => `${p.id} ${String(p.title).slice(0, 60)} · ${p.userHold ? `사용자 판단 대기${p.reason ? ` ${String(p.reason).slice(0, 60)}` : ''}` : `재진단 stop ${p.repair.at}`}`).join(' / '), key: 'S13|U11|human' });
    return out;
  },
  // U13 창 다시 로드 뒤 VMW 작업 재개 누락(개선안 20261120184524_SELF: 원래 중단 사건 기준으로 다시 세움)
  //   ① 중단 = events.jsonl chain.end(aborted) 또는 user.stop(why vscode.dispose) 의 runId, job, screen, ms. runId 없는 user.stop 은 같은 창(wb)의 5초 안 chain.end(aborted) 와 묶음.
  //      + job.cut(11-27, 새 호스트 job-runner adopt 가 남기는 보충 줄: 이전 호스트가 응답 없음, 강제 종료로 dispose 를 못 돈 경우) 의 job, screens, ms
  //      24시간 창과 경과 시간은 이 ms 로만 셈. job.json 수정 시각, interruptedAt, R5 사건 시각은 판정에 쓰지 않음
  //   ② 재개 가능 = jobs.js 작업 재개 단추 조건(실행 중 아님, 남은 화면 있음). job-runner 에 canResume 이 있으면 그것을 씀.
  //      job.json 이 없으면(사용자가 작업을 지움) 판정 안 함. 업무 작업 밖 Workbench 체인은 재개 기록(chain_progress 같은 runId)이 없으면 판정 안 함
  //   ③ 재실행 = 중단 뒤 같은 화면 chain.start(작업 번호 무관), 같은 작업 job.start, 같은 실행 progress.drop(why resume).
  //      fail = 재개 단추 조건 거짓인데 중단 화면이 남음 · 재개 시도 뒤 같은 실행, 같은 작업이 다시 chain.end aborted, step.end FAIL · key S13|U13|<중단 runId>
  //      재개할 수 있는데 waitMin 넘게 재실행 없음 = warn 1건(key S13|U13|waiting, 개선안 20261204030538_SELF_2)
  //      중단 뒤 사용자 끝 기록(재개 기록 삭제, 작업 삭제)이 있는 실행, 작업은 ②③⑤ 판정에서 뺌(개선안 20261213021353_SELF)
  //   ④ 단계 재개 기록(chain_progress)은 fail 조건 아님. 없으면 detail 에 '단계 처음부터' 만 적음
  //   ⑤ 중단 사건 줄이 없는 중단 작업: 첫 중단 사건 줄 시각 앞에 시작 = 옛 기록 warn 1건 · 뒤에 시작 = 기록 빠짐 fail(key S13|U13|nolog|<작업ID>)
  //      개선안 20261128055552_SELF: interruptedAt(없으면 시작 시각)이 지금보다 24시간 넘게 앞이면 fail 대신 warn 1건(key S13|U13|nolog-late)으로 묶음
  reloadResumeMissing(u, x) {
    const out = []; const waitMs = (u.params.waitMin || 30) * 60000; const settleMs = 120000; const up = v => String(v || '').toUpperCase();
    const jr = mod('job-runner');
    const canResume = j => {
      if (jr && typeof jr.canResume === 'function') { try { return !!jr.canResume(j); } catch (e) { errlog.note('orch-usercheck', 'canResume', e); } }
      // jobs.js:247 bResume.disabled = run || !left · job-runner get() 이 읽을 때 interrupted, done 의 run/admit/busy 를 wait 로 되돌림(stopped 는 cancel)
      if (/^(running|pausing)$/.test(j.status)) return false;
      const back = /^(interrupted|done)$/.test(j.status);
      return (j.screens || []).some(s => s.status === 'wait' || s.status === 'busy' || (back && /^(run|admit)$/.test(s.status)));
    };
    const prog = new Map(); const pd = path.join(P().vibeDir, 'orch', 'chain_progress');
    for (const e of lsDir(pd)) { if (!e.isFile() || !e.name.endsWith('.json')) continue; const r = readJson(path.join(pd, e.name), null); if (r && r.runId) prog.set(r.runId, r); }
    // ① 중단 사건 묶기(chain.end aborted 먼저, 같은 창 5초 안 user.stop 은 같은 중단)
    const cuts = []; const ends = x.events.filter(e => e.type === 'chain.end' && e.aborted && e.runId);
    for (const e of ends) cuts.push({ id: e.runId, runId: e.runId, job: e.job || '', screen: up(e.screen), wb: e.wb || '', ms: e.ms || 0, label: e.chainLabel || '' });
    for (const s of x.events.filter(e => e.type === 'user.stop' && e.why === 'vscode.dispose')) {
      // 개선안 20261122000646_SELF: runId 가 있으면 시각 차이 없이 runId 로 묶음. runId 없는 옛 기록만 같은 창 5초 안
      const ms = s.ms || 0; const c = cuts.find(v => (s.runId ? v.runId === s.runId : (v.wb && v.wb === s.wb && Math.abs(v.ms - ms) <= 5000)));
      if (c) { if (ms < c.ms) c.ms = ms; continue; }
      cuts.push({ id: s.runId || `${s.wb || s.screen}@${ms}`, runId: s.runId || '', job: s.job || '', screen: up(s.screen), wb: s.wb || '', ms, label: '' });
    }
    // 11-27 S13|U13|nolog|J20261127_103949: 이전 호스트가 dispose 없이 끝나면 새 호스트 job-runner adopt 가 job.cut(job, screens) 을 남김 → 화면마다 중단 1건(시각 = 그 줄 ms)
    for (const e of x.events.filter(v => v.type === 'job.cut' && v.job)) for (const sc of (Array.isArray(e.screens) && e.screens.length ? e.screens : [''])) {
      const scr = up(sc); if (cuts.some(c => c.job === e.job && (!scr || c.screen === scr) && Math.abs(c.ms - (e.ms || 0)) <= DAY && c.ms <= (e.ms || 0))) continue;
      cuts.push({ id: `${e.job}:${scr || '-'}@cut`, runId: '', job: e.job, screen: scr, wb: '', ms: e.ms || 0, label: `job.cut 보충${e.lastSaved ? `, 마지막 저장 ${String(e.lastSaved).slice(11, 19)}` : ''}` });
    }
    const cutJobs = new Set(cuts.map(c => c.job).filter(Boolean));
    const seen = new Set();
    // 개선안 20261204030538_SELF_2: fail = (가) 재개 단추가 꺼졌는데 중단 화면이 남음 · (나) 재개 시도 뒤 같은 실행, 같은 작업이 다시 중단(chain.end aborted)이나 step FAIL 로 끝남.
    //   재개할 수 있는데 30분 넘게 재실행 없는 중단 = warn 1건(key S13|U13|waiting)으로 묶음(재개는 사용자 선택)
    const leftSt = /^(wait|busy|run|admit)$/; const waiting = [];
    const mine = (v, c) => (c.runId && v.runId === c.runId) || (c.job && v.job === c.job);
    // 개선안 20261213021353_SELF: 중단 뒤 끝 기록(EK.userEnd)이 있는 실행, 작업은 판정에서 뺌. 같은 runId = 사유 무관 · 같은 작업 = 작업 삭제, 또는 같은 화면의 userDrop
    //   같은 작업의 다른 화면 끝, 재개한 실행의 normalEnd(단계 FAIL 뒤에도 남음)로는 빼지 않음
    const userEnds = x.events.map(v => ({ u: EK.userEnd(v), ms: v.ms || 0, screen: up(v.screen), why: v.why })).filter(v => v.u);
    const endedJob = (v, job, screen) => !!job && v.u.job === job && (!v.u.runId || (v.why === 'userDrop' && v.screen === screen));
    const ended = c => userEnds.some(v => v.ms > c.ms && ((c.runId && v.u.runId === c.runId) || endedJob(v, c.job, c.screen)));
    for (const c of cuts) {
      if (seen.has(c.id) || !c.screen || x.now - c.ms > DAY || x.now - c.ms < settleMs) continue; seen.add(c.id);
      if (ended(c)) continue;
      let jobTxt = ''; let resumable = true;
      if (c.job) {
        const j = readJson(path.join(P().vibeDir, 'jobs', c.job, 'job.json'), null); if (!j) continue; // 사용자가 작업을 지움
        resumable = canResume(j);
        const sc = (j.screens || []).find(s => up(s.id) === c.screen);
        // (가) 중단 화면이 job.json 에 없거나 남은 상태인데 재개 단추 조건이 거짓(실행 중, 일시 정지 중은 다시 돌고 있으므로 뺌)
        if (!resumable && !/^(running|pausing)$/.test(j.status) && (!sc || leftSt.test(sc.status))) {
          out.push({ level: 'fail', what: `창 다시 로드 뒤 재개 불가 ${c.screen}`, detail: `중단 ${hm(c.ms)} ${c.runId || c.wb} · 작업 ${c.job} 상태 ${j.status} · 중단 화면 ${c.screen} ${sc ? `상태 ${sc.status}` : 'job.json screens 에 없음'} · 재개 단추 조건(canResume) 거짓`.slice(0, 600), key: `S13|U13|${c.id}`, ms: c.ms });
          continue;
        }
        if (!resumable) continue;
        jobTxt = ` · 작업 ${c.job} 상태 ${j.status}, 남은 화면 ${(j.screens || []).filter(s => leftSt.test(s.status)).map(s => s.id).join(', ')}`;
      } else if (!c.runId || !prog.has(c.runId)) continue; // VMU 체인: 재개 기록을 지움 또는 없음
      // (나) 재개 시도 = 중단 뒤 같은 작업 job.start, 같은 실행 progress.drop(why resume), 같은 화면 chain.start
      const tries = x.events.filter(v => (v.ms || 0) > c.ms && ((c.job && v.type === 'job.start' && v.job === c.job) || (v.type === 'progress.drop' && v.why === 'resume' && mine(v, c)) || (v.type === 'chain.start' && up(v.screen) === c.screen)));
      if (tries.length) {
        const t0 = tries[0].ms || 0;
        const bad = x.events.find(v => (v.ms || 0) > t0 && mine(v, c) && ((v.type === 'chain.end' && v.aborted) || (v.type === 'step.end' && up(v.status) === 'FAIL')));
        if (bad) out.push({ level: 'fail', what: `창 다시 로드 뒤 재개 실패 ${c.screen}`, detail: `중단 ${hm(c.ms)} ${c.runId || c.wb} · 재개 시도 ${hm(t0)} ${tries[0].type} · 다시 ${bad.type === 'chain.end' ? '중단(chain.end aborted)' : `단계 FAIL ${bad.no || ''} ${String(bad.name || '').slice(0, 40)}`} ${hm(bad.ms)}${jobTxt}`.slice(0, 600), key: `S13|U13|${c.id}`, ms: c.ms });
        continue;
      }
      if (x.now - c.ms <= waitMs) continue;
      const pr = c.runId ? prog.get(c.runId) : null;
      const stepTxt = pr && pr.interruptedAt ? `${Number(pr.resumeFrom) || ((Number(pr.cur) || 0) + 1)}/${pr.steps || '?'}단계부터` : '단계 처음부터';
      waiting.push({ c, min: Math.round((x.now - c.ms) / 60000), stepTxt });
    }
    if (waiting.length) {
      const scr = [...new Set(waiting.map(w => w.c.screen))];
      out.push({ level: 'warn', what: `창 다시 로드 뒤 재개 대기 ${waiting.length}건 ${scr.slice(0, 8).join(', ')}`, detail: waiting.slice(0, 10).map(w => `${w.c.screen} ${w.c.job || w.c.runId || w.c.wb} 중단 ${hm(w.c.ms)} 뒤 ${w.min}분째 재실행 없음, ${w.stepTxt}`).join(' / ').concat(waiting.length > 10 ? ` 외 ${waiting.length - 10}건` : '', ' · 재개 단추로 이어서 실행할 수 있음').slice(0, 600), key: 'S13|U13|waiting', ms: Math.min(...waiting.map(w => w.c.ms)) });
    }
    // ⑤ 중단 사건 줄이 없는 중단 작업(개선안 20261127190518_VISION_2: 기록 시각으로 나눔)
    //    기준 시각 = events.jsonl 첫 chain.end(aborted) 또는 user.stop(vscode.dispose) 줄 시각. 기준 앞에 시작한 작업 = 옛 기록 warn 1건으로 묶음.
    //    기준 뒤에 시작한 작업 = 창 다시 로드 중단 기록 빠짐 fail(작업마다) · 시작 시각 = 같은 작업 첫 job.start, 없으면 job.json startedAt, createdAt, 작업 ID 시각(KST)
    //    기준 줄이 없거나 시작 시각을 못 구하면 옛 기록으로 둠
    const base = x.events.reduce((m, e) => (((e.type === 'chain.end' && e.aborted) || (e.type === 'user.stop' && e.why === 'vscode.dispose') || e.type === 'job.cut') && e.ms && (!m || e.ms < m) ? e.ms : m), 0);
    const pms = v => { const t = Date.parse(String(v || '')); return isFinite(t) ? t : 0; };
    const idMs = id => { const m = /^J(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/.exec(String(id)); return m ? pms(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}+09:00`) : 0; };
    //    중단 시각(interruptedAt, 없으면 시작 시각)이 24시간 넘게 지난 작업 = 보충 기록을 남길 수 없으므로 warn 1건(S13|U13|nolog-late)으로 묶음
    const old = []; const late = [];
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const j = readJson(path.join(P().vibeDir, 'jobs', e.name, 'job.json'), null);
      if (!j || !j.id || j.status !== 'interrupted' || cutJobs.has(j.id) || !canResume(j)) continue;
      const mine = x.events.filter(v => v.job === j.id);
      const js = mine.find(v => v.type === 'job.start');
      const st = (js && js.ms) || pms(j.startedAt) || pms(j.createdAt) || idMs(j.id);
      if (!base || !st || st < base) { old.push(j.id); continue; }
      { const last = mine.reduce((m, v) => (v.type === 'job.start' && v.ms > m ? v.ms : m), 0); const ls = (j.screens || []).filter(s => leftSt.test(s.status)); // 마지막 시작 뒤 작업 삭제, 또는 남은 화면 전부 userDrop = 기록 빠짐 아님
        if (ls.length && ls.every(s => userEnds.some(v => v.ms > last && endedJob(v, j.id, up(s.id))))) continue; }
      if (x.now - (pms(j.interruptedAt) || st) > DAY) { late.push(j.id); continue; }
      const steps = mine.filter(v => /^step\./.test(v.type)); const ls = steps.length ? steps[steps.length - 1] : (mine.length ? mine[mine.length - 1] : null);
      const left = (j.screens || []).filter(s => /^(wait|busy|run|admit)$/.test(s.status)).map(s => s.id);
      const scr = left.length ? left : (j.screens || []).map(s => s.id);
      out.push({ level: 'fail', what: `창 다시 로드 중단 기록 빠짐 ${j.id}`, detail: `시작 ${hm(st)} · 기준 시각 ${hm(base)}(events.jsonl 첫 chain.end(aborted), user.stop(vscode.dispose)) 뒤 시작 · 마지막 단계 줄 ${ls ? `${hm(ls.ms)} ${ls.type}${ls.no ? ` ${ls.no}` : ''}${ls.name ? ` ${String(ls.name).slice(0, 40)}` : ''}` : '없음'} · interruptedAt ${j.interruptedAt || '없음'} · 화면 ${scr.join(', ') || '없음'} · 그 뒤 chain.end(aborted), user.stop(vscode.dispose) 줄 없음`.slice(0, 600), key: `S13|U13|nolog|${j.id}`, ms: st });
    }
    // ⑥ 재개 원장(개선안 20261125000907_VISION): 화면 ID 빈 끊긴 기록 = 어느 창 재개 단추에도 오르지 않음(2026-11-23 18:46 WB1_1795427182442_ai) → fail
    for (const r of ledgerCuts(x.now)) if (r.blank) out.push({ level: 'fail', what: `재개 원장에 화면 ID 빈 기록 ${r.runId}`, detail: `끊김 ${hm(r.cutMs)} ${String(r.label || '').slice(0, 60)} · .vibe/orch/chain_progress/${r.runId}.json screen '' · VMW, VMU 재개 단추에 오르지 않음`, key: `S13|U13|blank|${r.runId}`, ms: r.cutMs });
    if (late.length) out.push({ level: 'warn', what: 'U13 중단 기록 빠짐 24시간 지남(보충 기록 불가)', detail: `중단 작업 ${late.length}건 ${late.sort().slice(0, 10).join(', ')}${late.length > 10 ? ` 외 ${late.length - 10}건` : ''} · interruptedAt(없으면 시작 시각)이 24시간 넘게 지남 · events.jsonl 에 chain.end(aborted), user.stop(vscode.dispose), job.cut 줄 없음`, key: 'S13|U13|nolog-late' });
    if (old.length) out.push({ level: 'warn', what: 'U13 판정 근거 없음(중단 사건 줄 없음)', detail: `중단 작업 ${old.length}건 ${old.sort().slice(0, 10).join(', ')}${old.length > 10 ? ` 외 ${old.length - 10}건` : ''} · events.jsonl 에 chain.end(aborted), user.stop(vscode.dispose) 줄 없음(재개 기록 기능 이전 기록)`, key: 'S13|U13|old' });
    return out;
  },
  // U14 VMW 화면 목록에 화면 명칭 빠짐: VMW 목록에 올리는 화면(flow-panel targets = jobs.js screenList 원본) + 24시간 안 업무 작업 job.json screens[].id
  //   + 웹뷰 보고(ui.json scr.blank: 목록에 이름 없이 그린 ID) 가운데 TO-BE 메뉴(Doc/tobefacts/db/menu.csv mnu_id → mnu_desc)에 이름이 있는데
  //   목록 표시 이름이 비었거나 ID 와 같은 항목이 1건 이상이면 fail. 메뉴 파일이 없으면 판정 못 함(warn)
  screenNameMissing(u, x) {
    const p = P(); const mf = path.join(p.tobeOutDir || path.join(p.root, 'Doc', 'tobefacts'), 'db', 'menu.csv');
    let txt = ''; try { txt = fs.readFileSync(mf, 'utf8').replace(/^﻿/, ''); } catch { return [{ level: 'warn', what: 'VMW 화면 명칭 판정 못 함', detail: `메뉴 파일 없음 ${mf}`, key: 'S13|U14|nomenu' }]; }
    const menu = new Map(); const rows = csvRows(txt); const h = (rows.shift() || []).map(c => String(c).trim().toLowerCase()); const ci = h.indexOf('mnu_id'); const cd = h.indexOf('mnu_desc');
    if (ci < 0 || cd < 0) return [{ level: 'warn', what: 'VMW 화면 명칭 판정 못 함', detail: `${mf} 에 mnu_id, mnu_desc 열 없음`, key: 'S13|U14|nomenu' }];
    for (const r of rows) { const id = String(r[ci] || '').trim().toUpperCase(); const nm = String(r[cd] || '').trim(); if (id && nm && !menu.has(id)) menu.set(id, nm); }
    const shown = new Map(); // ID → 목록 표시 이름
    const fl = mod('flow-panel'); let tg = []; try { tg = fl && fl.targets ? fl.targets(p) || [] : []; } catch (e) { errlog.note('orch-usercheck', 'screenNameMissing targets', e); }
    for (const t of tg) if (t && t.id) shown.set(String(t.id).toUpperCase(), String(t.title || '').trim());
    for (const e of lsDir(path.join(p.vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(p.vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY) continue; const j = readJson(jf, null); if (!j) continue;
      for (const s of j.screens || []) { const id = String(s.id || '').toUpperCase(); if (id && !shown.has(id)) shown.set(id, String(s.title || s.name || '').trim()); }
    }
    const ui = readJson(path.join(ucDir(), 'ui.json'), {}); const rep = ui.scr && x.now - (ui.scr.ms || 0) < DAY ? ui.scr : null;
    if (rep) for (const id of rep.blank || []) shown.set(String(id).toUpperCase(), '');
    const miss = [...shown.entries()].filter(([id, nm]) => menu.has(id) && (!nm || nm.toUpperCase() === id)).map(([id]) => id).sort();
    if (!miss.length) return [];
    return [{ level: 'fail', what: `VMW 화면 목록 명칭 빠짐 ${miss.length}건`, detail: `메뉴(${path.relative(p.root, mf)} mnu_desc)에 이름이 있는데 목록 이름이 비었거나 ID 와 같음: ${miss.slice(0, 10).map(id => `${id} '${menu.get(id)}'`).join(', ')}${miss.length > 10 ? ` 외 ${miss.length - 10}건` : ''}${rep ? ` · 웹뷰 보고 ${hm(rep.ms)}` : ''}`, key: 'S13|U14|names' }];
  },
  // U15 VMO FE LOG 탭에 FE 서버 로그가 안 보임: FE LOG 켜짐 + 5173 up 동안 서버 로그 파일은 windowSec(60) 넘게 늘었는데 FE 스트림 송출 줄 수 0 = fail
  //   서버 로그 = server.state 마지막 사건이 VM 기동(owner vm 또는 source start)이면 .vibe/logs/<시각>_<서버 이름>.log, 아니면 <e2e 폴더>/logs/_server_<FE 포트>.log(e2e 폴더 = paths.e2eOutDir, FE 포트 = 팩 계약)
  //   송출 = events.jsonl log.out(stream fe · lines) · 켜짐 = log.toggle(stream fe · on) 또는 log.out on 필드. 두 기록이 없으면 판정 못 함(warn)
  logTabShown(u, x) {
    const port = Number(u.params.port || fePort()); const winMs = (u.params.windowSec || 60) * 1000; const st = x.state.logTab = x.state.logTab || {};
    const ss = x.events.filter(e => e.type === 'server.state' && Number(e.port) === port).sort((a, b) => (a.ms || 0) - (b.ms || 0)); const last = ss[ss.length - 1];
    const up = !!last && /^(up|ready|listen)$/.test(String(last.state || ''));
    if (!up) { delete st.fe; return []; }
    const vmOwned = last.owner === 'vm' || last.source === 'start';
    let f = path.join(e2eDir(), 'logs', `_server_${port}.log`);
    if (vmOwned) {
      const ld = path.join(P().vibeDir, 'logs'); const nm = String(last.name || '').replace(/[^\w.-]/g, '_');
      const cand = lsDir(ld).filter(e => e.isFile() && (nm ? e.name.endsWith(`_${nm}.log`) : /_[\w.-]*FE\.log$/i.test(e.name))).map(e => e.name).sort();
      if (cand.length) f = path.join(ld, cand[cand.length - 1]);
    }
    let size = 0; try { size = fs.statSync(f).size; } catch { delete st.fe; return []; }
    const fe = x.events.filter(e => (e.type === 'log.out' || e.type === 'log.toggle') && e.stream === 'fe');
    const tg = fe.filter(e => typeof e.on === 'boolean').sort((a, b) => (a.ms || 0) - (b.ms || 0)); const on = tg.length ? tg[tg.length - 1].on : null;
    const rel = path.relative(P().root, f);
    if (on === false) { delete st.fe; return []; }
    const prev = st.fe;
    if (!prev || prev.file !== f || size < prev.size) { st.fe = { file: f, size, ms: x.now }; return []; }
    if (x.now - prev.ms < winMs) return [];
    st.fe = { file: f, size, ms: x.now };
    if (size <= prev.size) return [];
    const grew = `${Math.round((size - prev.size) / 1024)}KB`; const sec = Math.round((x.now - prev.ms) / 1000);
    if (on === null) return [{ level: 'warn', what: 'FE LOG 표시 판정 못 함', detail: `${rel} ${sec}초 동안 ${grew} 늘어남 · events.jsonl 에 log.out, log.toggle(stream fe) 기록 없음(server-service.js out('fe') 송출 건수 기록 추가 필요)`, key: `S13|U15|norec` }];
    const lines = x.events.filter(e => e.type === 'log.out' && e.stream === 'fe' && (e.ms || 0) > prev.ms && (e.ms || 0) <= x.now).reduce((s, e) => s + (Number(e.lines) || 0), 0);
    if (lines > 0) return [];
    return [{ level: 'fail', what: `FE LOG 탭 송출 0줄(포트 ${port} up)`, detail: `${rel} ${sec}초 동안 ${grew} 늘어남, 같은 동안 log.out stream fe 0줄, ${port} ${last.state}(${vmOwned ? `VM 기동 ${last.name || ''}` : `owner ${last.owner || '-'}`}) ${hm(last.ms)}, FE LOG 켜짐 ${hm(tg[tg.length - 1].ms)}`, key: `S13|U15|${port}` }];
  },
  // U16 창 다시 로드 뒤 재개된 작업이 VMW 목록에 안 보임(개선안 20261120151817_SELF)
  //   중단 시각 = job.json status interrupted 면 interruptedAt(없으면 job.json 수정 시각), 다시 실행 중이면(begin 이 interruptedAt 을 지움) 같은 작업 user.stop why vscode.dispose 의 마지막 ms
  //   재개 = 중단 시각 뒤 같은 job 의 job.start 또는 chain.start(Workbench 재개는 chain.start 만 남김). 재개가 없으면 U13 이 맡음
  //   VMW 목록 = 웹뷰 보고 ui.json jobs { ms, received, jobIds }(noteUi tab 'job'). 재개 뒤 graceMin(2분) 넘어 받은 보고에 job id 가 없으면 fail · 그런 보고가 없으면 판정 못 함(warn)
  resumedJobShown(u, x) {
    const out = []; const graceMs = (u.params.graceMin || 2) * 60000;
    const ui = readJson(path.join(ucDir(), 'ui.json'), {}); const rep = ui.jobs && x.now - (ui.jobs.ms || 0) < DAY ? ui.jobs : null;
    const shown = new Set(((rep && rep.jobIds) || []).map(v => String(v)));
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(P().vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY) continue; const j = readJson(jf, null); if (!j || !j.id) continue;
      let cutMs = 0;
      if (j.status === 'interrupted') cutMs = Date.parse(j.interruptedAt || '') || m;
      else { const ds = x.events.filter(v => v.type === 'user.stop' && v.job === j.id && v.why === 'vscode.dispose' && x.now - (v.ms || 0) < DAY).map(v => v.ms || 0); if (ds.length) cutMs = Math.max(...ds); }
      if (!cutMs) continue;
      const rs = x.events.filter(v => (v.type === 'job.start' || v.type === 'chain.start') && v.job === j.id && (v.ms || 0) > cutMs).sort((a, b) => (a.ms || 0) - (b.ms || 0));
      if (!rs.length) continue; const r0 = rs[0];
      if (x.now - r0.ms <= graceMs) continue;
      const how = `${r0.type}${r0.screen ? ` ${r0.screen}` : ''} ${hm(r0.ms)}`;
      if (!rep || rep.ms < r0.ms + graceMs) { out.push({ level: 'warn', what: `VMW 재개 작업 표시 판정 못 함 ${j.id}`, detail: `중단 ${hm(cutMs)} 뒤 재개(${how}) · 재개 ${Math.round(graceMs / 60000)}분 뒤 받은 VMW 작업 목록 보고 없음(.vibe/orch/usercheck/ui.json jobs${rep ? ` 마지막 ${hm(rep.ms)}` : ' 없음'})`, key: `S13|U16|norep|${j.id}` }); continue; }
      if (shown.has(j.id)) continue;
      out.push({ level: 'fail', what: `VMW 목록에 재개 작업 없음 ${j.id}`, detail: `중단 ${hm(cutMs)} 뒤 재개(${how}) · 웹뷰 보고 ${hm(rep.ms)} VMW 목록 ${rep.received || 0}건에 ${j.id} 없음(재개 뒤 ${Math.round((rep.ms - r0.ms) / 60000)}분) · 작업 상태 ${j.status}`, key: `S13|U16|${j.id}` });
    }
    // 재개 원장(개선안 20261125000907_VISION): 작업의 끊긴 원장 기록 = 그 작업 카드를 그린 VMW 보고(끊긴 뒤 graceMin 지나 받음)에 같은 runId 가 있어야 함. 보고에 runIds 가 없는 옛 웹뷰는 판정 안 함
    if (rep && Array.isArray(rep.runIds)) {
      const drawn = new Set(rep.runIds.map(String));
      for (const r of ledgerCuts(x.now)) {
        if (r.blank || !r.job || !shown.has(r.job) || (rep.ms || 0) < r.cutMs + graceMs || drawn.has(r.runId)) continue;
        out.push({ level: 'fail', what: `VMW 카드에 재개 대기 없음 ${r.screen}`, detail: `원장 ${r.runId} 작업 ${r.job} 끊김 ${hm(r.cutMs)} ${r.resumeFrom || ((Number(r.cur) || 0) + 1)}/${r.steps || '?'}단계 · 웹뷰 보고 ${hm(rep.ms)} 카드 재개 runId ${rep.runIds.length}건에 없음`, key: `S13|U16|cut|${r.runId}`, ms: r.cutMs });
      }
    }
    return out;
  },
  // U34 먼저 돌던 작업이 VMW 화면에 없음(개선안 20261130113144_SELF)
  //   job.json status running 이 2개 이상일 때만 판정. 그 상태가 된 시각 = 작업별 시작(createdAt, startedAt, 마지막 job.start 중 늦은 것) 가운데 가장 늦은 것
  //   그 시각 + graceMin(2분) 뒤 받은 VMW 보고(ui.json jobs)의 카드 작업(jobIds)과 실행 중 작업 줄 작업(barIds)에 빠진 작업이 있으면 fail
  //   카드만으로 다 보이지 않고 줄 보고(barIds)가 없으면 판정 못 함(warn). 그 시각 뒤 보고가 없으면(VMW 창 닫힘) 판정 안 함
  runningJobShown(u, x) {
    const graceMs = (Number((u.params || {}).graceMin) || 2) * 60000;
    const rep = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).jobs; if (!rep || x.now - (rep.ms || 0) >= DAY) return [];
    const runs = [];
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(P().vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY) continue; const j = readJson(jf, null); if (!j || !j.id || j.status !== 'running') continue;
      const st = [j.createdAt, j.startedAt].map(v => Date.parse(v || '') || 0).concat(x.events.filter(v => v.type === 'job.start' && v.job === j.id).map(v => v.ms || 0));
      runs.push({ id: String(j.id), label: String(j.itemLabel || ''), ms: Math.max(...st) || m });
    }
    if (runs.length < 2) return [];
    const since = Math.max(...runs.map(r => r.ms)); if ((rep.ms || 0) < since + graceMs) return [];
    const cards = new Set((rep.jobIds || []).map(String)); const bars = Array.isArray(rep.barIds) ? new Set(rep.barIds.map(String)) : null;
    const miss = runs.filter(r => !cards.has(r.id) && !(bars && bars.has(r.id))); if (!miss.length) return [];
    const ids = miss.map(r => r.id).sort(); const names = miss.map(r => `${r.id} ${r.label}`.trim()).join(', ');
    const head = `실행 중 ${runs.length}건(마지막 시작 ${hm(since)}) · 웹뷰 보고 ${hm(rep.ms)} 카드 ${cards.size}건`;
    if (!bars) return [{ level: 'warn', what: `VMW 실행 중 작업 표시 판정 못 함 ${ids.join(', ')}`, detail: `${head} · 실행 중 작업 줄 보고 없음(.vibe/orch/usercheck/ui.json jobs.barIds) · 카드에 없는 작업 ${names}`, key: `S13|U34|nobar|${ids.join('+')}`, ms: since }];
    return [{ level: 'fail', what: `VMW 화면에 실행 중 작업 없음 ${ids.join(', ')}`, detail: `${head}, 실행 중 작업 줄 ${bars.size}건에 없음: ${names}`, key: `S13|U34|${ids.join('+')}`, ms: since }];
  },
  // U71 VMA, VMU 실행 중 VMO 상황판 프롬프트 칸이 '-' 로 보임(개선안 20261209073724_SELF · 2026-12-04 07:06 지적)
  //   읽을 기록 = orch-state.js snapshot().claudes(상황판 카드가 그리는 목록, orchestra.js 카드 = label 없으면 source 'prompt' 와 '-')
  //   대상 = 작업 창 실행(win vma, vmu 또는 wb 1 이상 숫자). VMO(wb 0), 업무 작업 체인(wb '작업:화면') 제외. 시작 뒤 graceSec(30초) 안은 판정 안 함
  //   판정 = label 이 비었거나 '-' 뿐이면 fail. detail 에 워크벤치 마지막 입력 기록(runs.log, 시작 10분 앞부터)의 첫 줄 앞부분을 붙임
  runningPromptShown(u, x) {
    const graceSec = Number((u.params || {}).graceSec) || 30; const cl = (x.snap && Array.isArray(x.snap.claudes)) ? x.snap.claudes : []; const out = [];
    const blank = s => { const t = String(s == null ? '' : s).trim(); return !t || /^-+$/.test(t); };
    for (const c of cl) {
      const win = String(c.win || '').toLowerCase(); const wbN = /^\d+$/.test(String(c.wb == null ? '' : c.wb)) ? Number(c.wb) : -1;
      if (win !== 'vma' && win !== 'vmu' && !(wbN > 0)) continue;
      if ((Number(c.sec) || 0) < graceSec || !blank(c.label)) continue;
      const kind = win === 'vmu' ? 'VMU' : (win === 'vma' || !String(c.screen || '').trim()) ? 'VMA' : 'VMU';
      const t0 = Number(c.t0) || (x.now - (Number(c.sec) || 0) * 1000);
      let last = ''; try { const ins = wbInputs(t0 - 600000).filter(i => i.ms <= x.now); const li = ins[ins.length - 1]; last = li ? `마지막 입력 ${hm(li.ms)} '${li.head}'` : '마지막 입력 기록 없음(runs.log)'; } catch (e) { last = `마지막 입력 읽기 실패 ${e.message}`; }
      out.push({ level: 'fail', what: `${kind}${wbN > 0 ? `#${wbN}` : ''} 실행 중 상황판 프롬프트 칸 '-'`, detail: `실행 ${Number(c.sec) || 0}초, 화면 ${c.screen || '-'}, source ${c.source || '-'}, PID ${c.pid || '-'}, label '${String(c.label || '').trim()}'(상황판 카드가 '-' 와 '${c.source || 'AI Agent'}' 표시), ${last}`, key: `S13|U71|${c.wb == null ? '' : c.wb}|${c.pid || t0}`, ms: t0 });
    }
    return out;
  },
  // U69 VMA 실행이 VMO 상황판에 VMU #1 로 표시됨(개선안 20261209073721_SELF · 2026-12-04 01:23 지적)
  //   읽을 기록 = orch-state.js snapshot() 의 claudes, procs(상황판 실행 목록) 항목의 wb, win, screen
  //   상황판 표시 = orchestra.js aWin(wb, win) 과 같은 규칙: wb 0 = VMO, win 'vma' = VMA, 그 밖 숫자 wb = VMU#n
  //   대상 = 작업 창 실행(wb 1 이상 숫자). VMO(wb 0), 업무 작업 체인(wb '작업:화면') 제외
  //   판정 = 화면 ID 가 없고(VMA 창 실행 기록, workbench.js evBase screen = titleId) win 이 'vmu' 가 아닌데 상황판 표시가 VMU 면 fail
  windowKindShown(u, x) {
    const s = x.snap || {}; const rows = [].concat((Array.isArray(s.claudes) ? s.claudes : []).map(c => ['Claude', c]), (Array.isArray(s.procs) ? s.procs : []).map(c => ['프로세스', c]));
    const shown = (wb, win) => wb === 0 ? 'VMO' : (win === 'vma' ? 'VMA' : `VMU#${wb}`);
    const out = [];
    for (const [what, c] of rows) {
      const wbN = /^\d+$/.test(String(c.wb == null ? '' : c.wb)) ? Number(c.wb) : -1; if (!(wbN > 0)) continue;
      const win = String(c.win || '').toLowerCase(); const scr = String(c.screen || '').trim();
      if (scr || win === 'vmu') continue; const label = shown(wbN, win); if (!/^VMU/.test(label)) continue;
      const t0 = Number(c.t0) || (x.now - (Number(c.sec) || 0) * 1000);
      out.push({ level: 'fail', what: `VMA 실행이 상황판에 ${label} 로 표시됨`, detail: `${what} 실행 ${Number(c.sec) || 0}초, 화면 ID 없음, win '${c.win || ''}'(VMA 창이면 'vma'), 제목 '${String(c.title || '').slice(0, 40)}', label '${String(c.label || '').slice(0, 40)}', PID ${c.pid || '-'}`, key: `S13|U69|${wbN}|${c.pid || t0}`, ms: t0 });
    }
    return out;
  },
  // U18 재개가 끊긴 단계를 처음부터 다시 돎(개선안 20261120151817_SELF_2 · UI 생성, UI 보완, CheckList 체인 공통)
  //   ① 단계 번호: 끊긴 체인 기록(chain_progress interruptedAt · resumeFrom 또는 cur+1)을 상태(state.json resumeRun)에 남김(재개하면 workbench 가 원본 기록을 지움).
  //      재개 실행 = 새 기록 resumedFrom 연결, 없으면 끊긴 뒤 같은 창(wb)·체인의 첫 chain.start. 그 runId 의 첫 step.start no 가 끊긴 단계보다 작으면 fail
  //   ② 세부 진행: 업무 작업 로그(.vibe/jobs/<job>/<화면>.log)의 단계 재개 줄 '↻ 작업 재개: n/m단계 … 단계 안 끊긴 지점부터(끊길 때 <세부 진행>)'
  //      = 그 단계가 재개(VM_RESUME 처리, steps.json resumeArg)를 지원한다고 VM 이 표시한 경우만 판정. 그 줄 뒤 첫 진행 줄이 끊길 때 값보다 slack(1) 넘게 작으면 fail
  //      ('[단계 n/m]', '[세부 n/m]', 'AI 판정 검토 묶음 n/m' 같은 분모 · 'Running N tests' N 이 끊길 때 시험 분모와 같으면 시험 전체 다시). '이 단계는 처음부터' 표시 단계는 판정 안 함
  resumeRestartFromStart(u, x) {
    const out = []; const slack = Number(u.params.slack != null ? u.params.slack : 1); const st = x.state.resumeRun = x.state.resumeRun || {};
    const pd = path.join(P().vibeDir, 'orch', 'chain_progress'); const links = {};
    for (const e of lsDir(pd)) {
      if (!e.isFile() || !e.name.endsWith('.json')) continue; const r = readJson(path.join(pd, e.name), null); if (!r || !r.runId) continue;
      if (r.interruptedAt) { const atMs = Date.parse(r.interruptedAt) || r.updatedMs || 0; st[r.runId] = Object.assign(st[r.runId] || {}, { screen: r.screen || '', job: r.job || '', wb: r.wb || '', chain: r.chainId || '', label: String(r.label || '').slice(0, 60), from: Number(r.resumeFrom) || ((Number(r.cur) || 0) + 1), steps: r.steps || 0, atMs, prog: String((r.sub || {}).prog || '').slice(0, 200) }); }
      if (r.resumedFrom) links[r.resumedFrom] = r.runId;
    }
    for (const [old, s] of Object.entries(st)) {
      if (x.now - (s.atMs || 0) > DAY) { delete st[old]; continue; }
      if (links[old]) s.next = links[old];
      if (!s.next) { const cs = x.events.filter(v => v.type === 'chain.start' && v.runId && v.runId !== old && (v.ms || 0) > (s.atMs || 0) && (s.wb ? v.wb === s.wb : String(v.screen || '').toUpperCase() === String(s.screen).toUpperCase() && (!s.job || v.job === s.job)) && (!s.chain || !v.chain || v.chain === s.chain)).sort((a, b) => (a.ms || 0) - (b.ms || 0)); if (cs.length) s.next = cs[0].runId; }
      if (!s.next) continue;
      const ss = x.events.filter(v => v.type === 'step.start' && v.runId === s.next).sort((a, b) => (a.ms || 0) - (b.ms || 0)); if (!ss.length) continue;
      const f = ss[0]; if (!(Number(f.no) < s.from)) continue;
      out.push({ level: 'fail', what: `재개가 앞 단계부터 다시 돎 ${s.screen}`, detail: `${old} 끊김 ${hm(s.atMs)} ${s.from}/${s.steps || '?'}단계${s.prog ? `(${s.prog})` : ''} · 재개 실행 ${s.next} 첫 단계 ${f.no} '${String(f.name || f.task || '').slice(0, 40)}' ${hm(f.ms)} · ${s.label}`, key: `S13|U18|step|${old}` });
    }
    // ② 세부 진행
    const pair = (t, re) => { const m = re.exec(t); return m ? { n: Number(m[1]), d: Number(m[2]) } : null; };
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jd = path.join(P().vibeDir, 'jobs', e.name);
      for (const lf of lsDir(jd)) {
        if (!lf.isFile() || !lf.name.endsWith('.log')) continue; const f = path.join(jd, lf.name); let m = 0; try { m = fs.statSync(f).mtimeMs; } catch { continue; }
        if (x.now - m > DAY) continue; let lines = []; try { lines = fs.readFileSync(f, 'utf8').split(/\r?\n/); } catch { continue; }
        for (let i = 0; i < lines.length; i++) {
          const rm = /^↻ 작업 재개: (\d+)\/(\d+|\?)단계.* · 단계 안 끊긴 지점부터\(끊길 때 (.+)\)\s*$/.exec(lines[i]); if (!rm) continue;
          const cut = rm[3]; const iv = { stage: pair(cut, /단계 (\d+)\/(\d+)/), sub: pair(cut, /세부 (\d+)\/(\d+)/), test: pair(cut, /시험 (\d+)\/(\d+)/), ai: pair(cut, /AI 묶음 (\d+)\/(\d+)/) };
          const ob = {};
          for (let k = i + 1; k < lines.length; k++) {
            const ln = lines[k]; if (/^── \[\d+\/\d+\] |^🚀 체인 시작|^↻ 작업 재개: /.test(ln)) break; let q;
            if (!ob.stage && (q = /^\[단계 (\d+)\/(\d+)\]/.exec(ln))) ob.stage = { n: Number(q[1]), d: Number(q[2]), ln: k + 1 };
            else if (!ob.sub && !ob.stage && (q = /^\[세부 (\d+)\/(\d+)\]/.exec(ln))) ob.sub = { n: Number(q[1]), d: Number(q[2]), ln: k + 1 };
            else if (!ob.test && (q = /^Running (\d+) tests? using/.exec(ln))) ob.test = { N: Number(q[1]), ln: k + 1 };
            else if (!ob.ai && (q = /AI 판정 검토 묶음 (\d+)\/(\d+)/.exec(ln))) ob.ai = { n: Number(q[1]), d: Number(q[2]), ln: k + 1 };
          }
          const back = (a, b) => a && b && a.d === b.d && b.n < a.n - slack;
          const why = [];
          if (back(iv.stage, ob.stage)) why.push(`단계 ${iv.stage.n}/${iv.stage.d} → ${ob.stage.n}/${ob.stage.d}(${ob.stage.ln}줄)`);
          if (back(iv.sub, ob.sub)) why.push(`세부 ${iv.sub.n}/${iv.sub.d} → ${ob.sub.n}/${ob.sub.d}(${ob.sub.ln}줄)`);
          if (iv.test && ob.test && ob.test.N === iv.test.d && iv.test.n > slack) why.push(`시험 ${iv.test.n}/${iv.test.d} → 전체 ${ob.test.N}건 다시(${ob.test.ln}줄)`);
          if (back(iv.ai, ob.ai)) why.push(`AI 묶음 ${iv.ai.n}/${iv.ai.d} → ${ob.ai.n}/${ob.ai.d}(${ob.ai.ln}줄)`);
          if (!why.length) continue;
          const scr = lf.name.replace(/\.log$/, '');
          out.push({ level: 'fail', what: `재개 단계를 세부 진행 처음부터 다시 돎 ${scr}`, detail: `${path.relative(P().root, f)} ${i + 1}줄 ${rm[1]}/${rm[2]}단계 재개(단계 안 재개 지원 표시) · ${why.join(', ')}`, key: `S13|U18|sub|${e.name}|${scr}|${i + 1}` });
        }
      }
    }
    return out;
  },
  // U19 단계 실패 뒤 체인이 다음 단계를 계속 띄움(개선안 20261120162317_SELF)
  //   ① 같은 runId 에서 step.end status FAIL(stopped 아님) 뒤 step.start(다른 단계), 같은 창(wb) proc.start, claude.start(source orch 제외)가 새로 기록되면 fail.
  //      범위 = 실패 기록 뒤 ~ 같은 창 다음 chain.start 전. 체인 정의상 실패 뒤 실행 단계(chain.start plan 의 onFail, afterFail)와 같은 단계 번호(보완 회차)는 뺀다
  //      (workbench.js 1068줄: 실패·취소 뒤 남은 단계는 NOT_RUN 으로 끝나야 함)
  //   ② 그 실패 뒤 VMW job.json 이 실행 중이 아니거나 화면이 목록에 없는데 orch-state 체인 스냅샷에 그 체인(runId 또는 wb)이 살아 있으면 fail
  //   ③ ①② 실패 건의 R1, R2 사건(evidence.runId 같음 또는 같은 화면·실패 뒤 생성)이 열린 채 selfDiagGapMin 넘게 VMO 조치 기록이 없으면 fail(vmoCadence U7 과 묶어 표시)
  // U20 VMO 가 정상 실행을 멈춤(2026-11-20 16:06 R14 오판): 개입 장부의 오판 판정, 또는 VMO 가 멈춘 화면을 사용자가 곧 다시 실행한 신호가 최근 24시간에 있으면 올림
  vmoFalseStop(u, x) {
    const out = []; let lg = null; try { lg = require('./orch-ledger'); if (!lg.ready()) lg.init({ paths: () => P() }); } catch { return out; }
    for (const r of lg.readAll()) {
      if (x.now - (r.ms || 0) > DAY || (r.kind !== 'stop' && r.kind !== 'kill' && r.kind !== 'requeue')) continue; const v = (r.check && r.check.verdict) || '';
      if (v === 'false') out.push({ level: lg.observing(r.rule) ? 'warn' : 'fail', what: `VMO 가 정상 실행을 잘못 멈춤 ${r.rule} ${r.screen}`, detail: `${dfmt.fmtDT(r.at)} ${r.check.why}${lg.observing(r.rule) ? ' · 그 규칙 관찰 모드' : ' · 관찰 모드 아님'}`, key: `S13|${u.id}|${r.id}` });
      else if (r.react && v !== 'false') out.push({ level: 'warn', what: `VMO 가 멈춘 화면을 사용자가 곧 다시 실행 ${r.rule} ${r.screen}`, detail: `${dfmt.fmtDT(r.at)} ${r.react.what} · 사후 검증 ${v || '대기'}`, key: `S13|${u.id}|react|${r.id}` });
    }
    return out;
  },
  chainAfterFail(u, x) {
    const out = []; const up = v => String(v || '').toUpperCase(); const gapMs = (x.cfg.selfDiagGapMin || 60) * 60000;
    const fails = x.events.filter(e => e.type === 'step.end' && e.status === 'FAIL' && e.stopped !== true && e.runId && x.now - (e.ms || 0) < DAY);
    const live = x.snap.chains || [];
    const jobOf = id => { if (!id) return null; return readJson(path.join(P().vibeDir, 'jobs', id, 'job.json'), null); };
    for (const f of fails) {
      const fms = f.ms || 0; const fno = Number(f.no);
      const cs = x.events.find(e => e.type === 'chain.start' && e.runId === f.runId); const plan = (cs && cs.plan) || [];
      const allowed = no => Number(no) === fno || plan.some(p => Number(p.no) === Number(no) && (p.onFail === true || p.afterFail === true));
      const nextRun = x.events.filter(e => e.type === 'chain.start' && e.runId !== f.runId && (e.ms || 0) > fms && (f.wb ? e.wb === f.wb : up(e.screen) === up(f.screen))).map(e => e.ms || 0);
      const endMs = nextRun.length ? Math.min(...nextRun) : Infinity;
      const inWin = e => (e.ms || 0) > fms && (e.ms || 0) < endMs;
      const leaks = x.events.filter(e => inWin(e) && (
        (e.type === 'step.start' && e.runId === f.runId && !allowed(e.no)) ||
        ((e.type === 'proc.start' || e.type === 'claude.start') && e.source !== 'orch' && (e.runId ? e.runId === f.runId : (f.wb && e.wb === f.wb)))
      )).sort((a, b) => (a.ms || 0) - (b.ms || 0));
      const tag = `${f.runId} ${fno}단계 '${String(f.name || f.task || '').slice(0, 40)}' FAIL ${hm(fms)}`;
      let hit = false;
      if (leaks.length) {
        hit = true;
        const desc = leaks.slice(0, 5).map(e => `${e.type}${e.no != null ? ` ${e.no}단계` : ''}${e.label || e.name ? ` '${String(e.label || e.name).slice(0, 40)}'` : ''} ${hm(e.ms)}`).join(', ');
        out.push({ level: 'fail', what: `단계 실패 뒤 체인 계속 실행 ${f.screen || ''}`, detail: `${tag} 뒤 ${leaks.length}건 새로 띄움: ${desc}${leaks.length > 5 ? ` 외 ${leaks.length - 5}건` : ''} · ${f.chainLabel || ''}`.slice(0, 600), key: `S13|U19|leak|${f.runId}|${fno}` });
      }
      const c = live.find(ch => ch.runId === f.runId || (f.wb && ch.wb === f.wb && (!ch.runId || ch.runId === f.runId)));
      if (c && x.now - fms > 60000) {
        const j = jobOf(f.job || c.job); const s = j ? (j.screens || []).find(v => up(v.id) === up(f.screen)) : null;
        const jobRun = j && j.status === 'running' && s && s.status === 'run';
        if (j && !jobRun) { hit = true; out.push({ level: 'fail', what: `VMW 에 없는 체인 살아 있음 ${f.screen || ''}`, detail: `${tag} · 체인 스냅샷 ${c.runId || '-'} ${c.step ? `${c.step.no}단계 진행 중` : '살아 있음'} · 업무 작업 ${j.id} 상태 ${j.status}${s ? `, 화면 ${s.status}` : ', 목록에 화면 없음'}`, key: `S13|U19|live|${f.runId}` }); }
      }
      if (!hit) continue;
      const inc = x.incidents.filter(i => /^(R1|R2)$/.test(i.rule) && !i.notice && !done(i.status) && (((i.evidence || {}).runId === f.runId) || (up(i.screen) === up(f.screen) && (i.ms || 0) >= fms - 5000)));
      for (const i of inc) {
        if ((i.actions || []).length || x.now - (i.ms || 0) <= gapMs) continue;
        out.push({ level: 'fail', what: `단계 실패 사건 VMO 진단·자가 보완 없음 ${i.screen || ''}`, detail: `${i.id} ${i.rule} ${Math.round((x.now - i.ms) / 60000)}분째 ${i.status} · 조치 기록 0건 · ${tag} · U7 vmoCadence 와 같은 공백`, key: `S13|U19|nodiag|${i.id}` });
      }
    }
    return out;
  },
  // U21 VMO 자가 보완, 개선안 반영 실패 반복(개선안 20261120172524_SELF)
  //   ① 최근 24시간 개선안 history[].what 이 '반영 실패'로 시작하는 기록(진단 기록 '반영 실패 진단' 제외)이 countMin(기본 2)건 이상이면 fail
  //   ② 같은 원인(title)으로 반영 실패가 7일 안 countMin 회 이상이고 마지막 실패가 24시간 안이면 fail
  //   ③ 반영 실패 뒤 같은 key 사건(events.jsonl incident sig = 개선안 selfKey 또는 원 사건 sig)이 다시 올라오면 fail
  //   repairRetry(U11)는 apply-failed 로 방치된 개선안만 봄. 이 감지기는 실패 발생 자체의 반복을 봄
  applyFailRepeat(u, x) {
    const out = []; const minN = u.params.countMin || 2; const winMs = (u.params.titleDays || 7) * DAY;
    // 개선안 20261126183411_SELF(L4 원장 20261124000718_VISION 단계 7): 준비 확인(orch-selfcheck preflight)을 통과한 뒤의 실패만 셈. '반영 실패(준비 확인)' 줄과 지금 준비 확인에서 막힐 안(대상 재진단)의 실패는 빼고, 원인 부류를 detail 에 적음
    // 개선안 20261204121911_INC(L4 원장 20261204035043_VISION): 안내 글('반영 실패한 <id> 의 추가 항목 … 포함됨')은 반영 실패가 아님. 셈에서 뺌
    //   '반영 안 됨' 중 반영할 수 없는 안(권한 막힘, 사람 작업, 변경 없음, 환경 대기, 실행 작업)은 반영 실패에서 빼고 detail 에 부류별 건수를 적음. 실례 20261202163134_SELF 3건(rm 권한 막힘)
    //   개선안 20261210025907_SELF: 글 종류 판정은 applyFailKind 하나로 모음(history 줄에 kind 가 기록돼 있으면 그 값). fail, notApplicable 만 이 감지기 대상
    //   원인 부류마다 따로 판정(harness.json orch.u21ByCause, user_checks.json U21 params.byCause, 둘 다 없으면 켬). false = 종전 합계 판정
    const byCauseOn = x.cfg.u21ByCause !== false && u.params.byCause !== false;
    // 개선안 20261205140212_VISION: 부류 안의 건수 = 원인 서명(applyFailSig) 수. 서명이 countMin 미만인데 같은 서명 줄이 countMin 이상이면 서명 1건을 따로 올림(key S13|U21|sig|<서명>, 실패가 늘어도 같은 key).
    //   byCause 가 켜졌을 때만 씀. 끄기 = harness.json orch.u21BySig false(줄마다 1건)
    const bySigOn = byCauseOn && x.cfg.u21BySig !== false && u.params.bySig !== false;
    const sigsOf = fs1 => { const m = new Map(); fs1.forEach((f, i) => { const k = (bySigOn && f.sig && f.sig.sig) || `#${i}`; if (!m.has(k)) m.set(k, []); m.get(k).push(f); }); return m; };
    const sc = mod('orch-selfcheck'); const pfMemo = new Map(); const blocked = p => { if (!sc || typeof sc.preflight !== 'function') return false; if (!pfMemo.has(p.id)) { let r = null; try { r = sc.preflight(p, { busyFiles: [] }); } catch { r = null; } pfMemo.set(p.id, !!(r && !r.ok && r.kind === 'retarget')); } return pfMemo.get(p.id); };
    // 개선안 20261126223020_SELF: 고친 안으로 대체(superseded)된 안은 supersededBy 를 따라간 마지막 안이 반영 완료면 그 실패를 빼고 셈(orch-ladder.js lastOf 와 같은 조건)
    const byId = new Map((x.proposals || []).map(p => [p.id, p]));
    // 2026-11-27 사건 20261127_104631_R12_ALL(key S13|U21|count|20261126172039_SELF|…): 실패 뒤 같은 안이 반영 완료(applied)된 경우도 뺌.
    //   실례 172039_SELF(10:24 hook 쓰기 막힘 → 11-27 10:28 세션 반영), 095034_SELF(10:06 창 다시 로드 끊김 → 10:19 세션 반영)
    // 개선안 20261130090917_SELF: 판정 = orch-propstate.stateOf. 사람 판단 대기(hold) 안의 실패도 빼고 건수를 detail 에 적음(그 안은 U11 '사람 판단 대기' 경고에 나옴)
    const stOf = p => propState.stateOf(p, id => byId.get(id));
    // 개선안 20261212144520_INC: 반영 실패 진단이 할 일 없음으로 반려한 안(status rejected, repair.decision reject, 마지막 실패 뒤 진단)의 실패는 빼고 24시간 건수를 detail 에 적음. 횟수 초과, 진단 결과 없음 반려는 decision 이 reject 가 아니라 계속 셈
    const noWork = p => { if (!p || p.status !== 'rejected') return false; let rp = p.repair; if (typeof rp === 'string') { try { rp = JSON.parse(rp); } catch { rp = null; } } return !!(rp && rp.decision === 'reject' && propState.repairAfterFail(Object.assign({}, p, { repair: rp }))); };
    let fails = []; let skippedPf = 0; let skippedDone = 0; let skippedHold = 0; let skippedNoWork = 0; const skippedNa = {};
    for (const p of x.proposals || []) for (const h of p.history || []) { const ms = Date.parse(h.at || ''); const fk = applyFailKind(h); if ((fk.kind === 'fail' || fk.kind === 'notApplicable') && ms && x.now - ms < winMs) { if (blocked(p)) { skippedPf++; continue; } const st = stOf(p); if (st === 'done') { skippedDone++; continue; } if (st === 'hold') { skippedHold++; continue; } if (noWork(p)) { if (x.now - ms < DAY) skippedNoWork++; continue; } if (fk.kind === 'notApplicable') { const na = fk.na || '기타'; if (x.now - ms < DAY) skippedNa[na] = (skippedNa[na] || 0) + 1; continue; } fails.push({ p, id: p.id, ms, what: String(h.what).slice(0, 80), text: h.what, cause: fk.cause, sig: applyFailSig(h) }); } }
    // 개선안 20261214225751_SELF: 여러 안을 함께 막았고 자가진단 S2 에서 다시 통과한 시험 실패는 뺌
    const gone = fails.some(f => f.cause === '게이트 시험') ? gateCauseGone(fails, ((readJson(path.join(P().vibeDir, 'orch', 'selfcheck', 'result.json'), null) || {}).checks || {}).S2) : new Set(); if (gone.size) fails = fails.filter(f => !gone.has(f));
    const naTxt = Object.keys(skippedNa).length ? ` · 반영할 수 없는 안 ${Object.entries(skippedNa).map(([k, n]) => `${k} ${n}`).join(', ')}건 제외` : '';
    const skipTxt = `${skippedPf ? ` · 준비 확인에서 막힐 안의 실패 ${skippedPf}건 제외` : ''}${skippedDone ? ` · 고친 안 반영 완료 ${skippedDone}건 제외` : ''}${skippedHold ? ` · 사람 판단 대기 ${skippedHold}건 제외` : ''}${skippedNoWork ? ` · 할 일 없음 반려 ${skippedNoWork}건 제외` : ''}${gone.size ? ` · 원인이 없어진 공통 시험 실패 ${gone.size}건 제외` : ''}${naTxt}`;
    const raisedBy = new Map(); // 실패 → 이번에 올린 부류 묶음 key(제목 묶음 중복 판정용)
    if (byCauseOn) {
      // 원인 부류별 판정. x.state.u21LastBy[부류] = 그 부류를 fail 로 올린 마지막 실패 ms. 건수가 countMin 아래로 내려간 부류는 지움
      delete x.state.u21Last; const lastBy = x.state.u21LastBy = Object.assign({}, x.state.u21LastBy || {});
      const dayAll = fails.filter(f => x.now - f.ms < DAY).sort((a, b) => a.ms - b.ms); const groups = {};
      for (const f of dayAll) (groups[f.cause] = groups[f.cause] || []).push(f);
      for (const k of Object.keys(lastBy)) if (!groups[k] || sigsOf(groups[k]).size < minN) delete lastBy[k];
      const others = c => Object.entries(groups).filter(([k]) => k !== c).map(([k, v]) => `${k} ${v.length}`).join(', ');
      for (const [cause, day] of Object.entries(groups)) {
        const sigs = sigsOf(day); const n = sigs.size;
        if (n < minN) {
          for (const [sg, ls] of sigs) { if (ls.length < minN) continue; const lf = ls[ls.length - 1]; const pn = new Set(ls.map(f => f.p.id)).size; const key = `S13|${u.id}|sig|${sg}`; for (const f of ls) raisedBy.set(f, key);
            out.push({ level: 'fail', what: `VMO 반영 실패 24시간 ${cause} 같은 원인 1건(안 ${pn}개, ${ls.length}회)`, detail: `원인 서명 ${lf.sig.label}${skipTxt} · 마지막 ${hm(lf.ms)} ${lf.p.id} '${lf.what}' · ${ls.slice(-5).map(f => `${f.p.id} ${hm(f.ms)}`).join(', ')}`.slice(0, 600), key, ms: lf.ms }); }
          continue;
        }
        const sigTxt = n < day.length ? ` · 원인 서명 ${n}건(실패 줄 ${day.length}건): ${[...sigs.values()].map(ls => `${(ls[0].sig && ls[0].sig.label.slice(0, 40)) || ls[0].p.id} 안 ${new Set(ls.map(f => f.p.id)).size}개`).join(', ')}` : '';
        const last = day[day.length - 1]; const prev = Number(lastBy[cause]) || 0; const old = prev > 0 && last.ms < prev;
        if (!old) lastBy[cause] = last.ms;
        const oth = others(cause); for (const f of day) raisedBy.set(f, `S13|${u.id}|${cause}|${last.p.id}|${last.ms}`);
        out.push({ level: old ? 'warn' : 'fail', what: `VMO 반영 실패 24시간 ${cause} ${n}건`, detail: `${old ? `이미 올린 실패, 뒤 실패는 처리됨(올린 마지막 실패 ${hm(prev)}) · ` : ''}원인 부류 ${cause} ${n}건${sigTxt}${oth ? ` · 다른 부류(부류마다 ${minN}건 미만이면 따로 올리지 않음) ${oth}` : ''}${skipTxt} · 개선안 ${new Set(day.map(f => f.p.id)).size}개 · 마지막 ${hm(last.ms)} ${last.p.id} '${last.what}' · ${day.slice(-5).map(f => `${f.p.id} ${hm(f.ms)}`).join(', ')}`.slice(0, 600), key: `S13|${u.id}|${cause}|${last.p.id}|${last.ms}`, ms: last.ms });
      }
      if (!Object.keys(lastBy).length) delete x.state.u21LastBy;
    }
    // 개선안 20261201174148_SELF(사건 20261201_164138_R12_ALL): x.state.u21Last = 건수 fail 로 올린 마지막 실패 ms. 건수가 countMin 아래로 내려가면 지움
    if (!fails.length) { delete x.state.u21Last; return out; }
    fails.sort((a, b) => a.ms - b.ms);
    const day = byCauseOn ? [] : fails.filter(f => x.now - f.ms < DAY);
    if (!byCauseOn && day.length < minN) delete x.state.u21Last;
    if (!byCauseOn && day.length >= minN) {
      const last = day[day.length - 1];
      const byCause = {}; for (const f of day) byCause[f.cause] = (byCause[f.cause] || 0) + 1;
      // 나중 실패가 집계에서 빠져(done, hold) 남은 마지막 실패가 이미 올린 실패보다 앞이면 옛 실패로 사건을 다시 만들지 않음(warn)
      const u21Last = Number(x.state.u21Last) || 0; const old = u21Last > 0 && last.ms < u21Last;
      if (!old) x.state.u21Last = last.ms;
      out.push({ level: old ? 'warn' : 'fail', what: `VMO 반영 실패 24시간 ${day.length}건`, detail: `${old ? `이미 올린 실패, 뒤 실패는 처리됨(올린 마지막 실패 ${hm(u21Last)}) · ` : ''}원인 부류 ${Object.entries(byCause).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}${skipTxt} · 개선안 ${new Set(day.map(f => f.p.id)).size}개 · 마지막 ${hm(last.ms)} ${last.p.id} '${last.what}' · ${day.slice(-5).map(f => `${f.p.id} ${hm(f.ms)}`).join(', ')}`.slice(0, 600), key: `S13|${u.id}|count|${last.p.id}|${last.ms}`, ms: last.ms });
    }
    const byTitle = {};
    for (const f of fails) { const t = String(f.p.title || '').trim(); if (t) (byTitle[t] = byTitle[t] || []).push(f); }
    for (const [t, fs2] of Object.entries(byTitle)) {
      const last = fs2[fs2.length - 1]; if (fs2.length < minN || x.now - last.ms >= DAY) continue;
      // 개선안 20261211083341_INC(사건 20261211_072818_R12_ALL): 제목 묶음의 실패가 하나도 빠짐없이 이번에 올린 부류 묶음에 들어 있으면 warn. 24시간 밖 실패나 안 올린 부류가 섞이면 종전대로 fail
      const dupKeys = fs2.every(f => raisedBy.has(f)) ? [...new Set(fs2.map(f => raisedBy.get(f)))] : [];
      out.push({ level: dupKeys.length ? 'warn' : 'fail', what: `같은 원인 반영 실패 ${fs2.length}회 ${t.slice(0, 40)}`, detail: `${dupKeys.length ? `부류 묶음으로 올림 ${dupKeys.join(', ')} · ` : ''}${fs2.map(f => `${f.p.id} ${hm(f.ms)}`).join(', ')} · 마지막 '${last.what}'`.slice(0, 600), key: `S13|${u.id}|title|${t.slice(0, 60)}|${fs2.length}`, ms: last.ms });
    }
    const incs = x.events.filter(e => e.type === 'incident' && e.sig);
    const sigOfInc = id => { const e = id && incs.find(v => v.id === id); return e ? e.sig : ''; };
    for (const p of x.proposals || []) {
      const pf = fails.filter(f => f.p === p); if (!pf.length) continue; const lastMs = pf[pf.length - 1].ms;
      const keys = [p.selfKey, sigOfInc(p.incident)].filter(Boolean).map(String);
      if (!keys.length) continue;
      const same = s => keys.some(k => s === k || s.endsWith(`|${k}`));
      // 반영 실패 뒤 다음 '반영 완료' 기록이 있으면 그 시각 전 사건만 셈. 반영 완료 뒤 재발은 S8 이 봄(개선안 20261120225006_SELF)
      const doneMs = (p.history || []).map(h => /반영 완료/.test(String(h.what || '')) ? Date.parse(h.at || '') : NaN).filter(ms => Number.isFinite(ms) && ms > lastMs).sort((a, b) => a - b)[0] || Infinity;
      const again = incs.filter(e => (e.ms || 0) > lastMs && (e.ms || 0) < doneMs && x.now - (e.ms || 0) < DAY && e.id !== p.incident && same(String(e.sig)));
      for (const e of again) out.push({ level: 'fail', what: `반영 실패 뒤 같은 사건 다시 올라옴 ${e.rule || ''} ${e.screen || ''}`.trim(), detail: `${p.id} 반영 실패 ${hm(lastMs)} 뒤 ${e.id} ${hm(e.ms)} sig '${String(e.sig).slice(0, 120)}'${e.title ? ` · ${String(e.title).slice(0, 80)}` : ''}`.slice(0, 600), key: `S13|${u.id}|recur|${e.id}`, ms: e.ms || lastMs });
    }
    return out;
  },
  // U22 VM 이 프롬프트를 '[object Object],[object Object]' 로 보냄(개선안 20261120172524_SELF_2)
  //   읽을 기록 = 세션 기록(~/.claude/projects/<프로젝트 경로 인코딩>/*.jsonl, sessionDirs) 중 최근 24시간 수정 파일의 type user 메시지 content(문자열 또는 text 블록, tool_result 제외)와 timestamp
  //   판정 = 줄 첫머리(앞 공백 허용)에 '[object Object]' 가 있으면 fail. 같은 시각 VM 이 보낸 첨부(이미지, 붙여넣기) 객체 배열을 문자열로 바꾸지 못한 것으로 봄
  //   따옴표 안 인용(개선안 제목, 근거, 학습 프롬프트 '1. (시각) …' 줄)은 줄 첫머리가 아니라 판정하지 않음
  promptSerialize(u, x) {
    // 2026-12-03 확장(offthread 켜짐) = worker 가 스캔한 SNAP.ps 를 지금 시각 기준 24시간으로 다시 거름. SNAP 없음 = 이번 회차 판정 안 함
    if (useWorker()) { const got = (SNAP && SNAP.ps && SNAP.ps[u.id]) || []; return got.filter(it => Number.isFinite(it.ms) && x.now - it.ms <= DAY); }
    const out = []; const pat = /(^|\n)[ \t]*\[object Object\]/; const sid = new Set();
    // 2026-11-26 S-Z(실측 usercheck.check 3.9초 중 이 감지기 1.6초): 세션 기록은 뒤에만 붙으므로 파일별로 읽은 위치(off)와 찾은 줄을 기억하고 새로 붙은 부분만 읽음.
    //   앞 256바이트가 바뀌었거나 크기가 줄면(덮어쓰기) 처음부터 다시 읽음. 마지막 줄이 끝나지 않았으면 그 줄은 다음에 다시 읽음
    const cache = PS_CACHE;
    for (const d of sessionDirs()) for (const e of lsDir(d)) {
      if (!e.isFile() || !e.name.endsWith('.jsonl')) continue; const f = path.join(d, e.name); let st = null; try { st = fs.statSync(f); } catch { continue; }
      if (x.now - st.mtimeMs > DAY) { cache.delete(f); continue; }
      let c = cache.get(f); let head = ''; let fd = null;
      try { fd = fs.openSync(f, 'r'); const hb = Buffer.alloc(Math.min(256, st.size)); fs.readSync(fd, hb, 0, hb.length, 0); head = hb.toString('latin1');
        if (c && (st.size < c.size || head !== c.head)) c = null;
        if (c && st.size === c.size && st.mtimeMs === c.mtime) { for (const h of c.hits.values()) h.f === f && out.push(h.item); continue; }
        const start = c ? c.off : 0; const n = st.size - start; const buf = Buffer.alloc(Math.max(0, n)); if (n > 0) fs.readSync(fd, buf, 0, n, start);
        const nl = buf.lastIndexOf(10); const off = nl >= 0 ? start + nl + 1 : start;
        if (!c) c = { hits: new Map() }; Object.assign(c, { size: st.size, mtime: st.mtimeMs, head, off }); cache.set(f, c);
        const txt = buf.toString('utf8');
        if (txt.indexOf('[object Object]') >= 0) psScan(u, x, d, e, f, txt, pat, c.hits);
        for (const h of c.hits.values()) out.push(h.item);
      } catch { /* 읽기 실패 = 이번 회차 건너뜀 */ } finally { if (fd != null) { try { fs.closeSync(fd); } catch { /* 닫기 실패 */ } } }
    }
    const seen = new Set(); return out.filter(it => { const ms = it.ms; if (!Number.isFinite(ms) || x.now - ms > DAY || seen.has(it.key)) return false; seen.add(it.key); return true; }).sort((a, b) => a.ms - b.ms).slice(-10);
  },
  // U23 VMW 작업 재개 뒤 WORKBENCH 에 진행 상태가 안 보임(개선안 20261120193704_SELF)
  //   대상 = .vibe/orch/chain_progress/*.json 중 resumedFrom 이 있고 interruptedAt 이 없는(실행 중) 재개 기록. 시작 = events.jsonl 같은 runId chain.start ms(없으면 기록 t0)
  //   ① 진행 기록 멈춤: cur, sub.prog, updatedMs 가 staleMin(5분) 넘게 같은데 같은 동안 같은 job 의 .vibe/jobs/<job>/<screen>.log 크기가 늘면 fail(첫 점검은 기준만 · 시작 뒤 staleMin 안은 판정 안 함)
  //   ② WORKBENCH 표시 보고: 웹뷰 보고 ui.json wb { ms, runIds }(noteUi tab 'wb'). 시작 뒤 graceMin(2분) 지났는데 그 뒤 받은 보고가 없거나 보고 runIds 에 재개 runId 가 없으면 fail
  workbenchResumeProgress(u, x) {
    const out = []; const staleMs = (u.params.staleMin || 5) * 60000; const graceMs = (u.params.graceMin || 2) * 60000; const st = x.state.wbResume = x.state.wbResume || {}; const seen = new Set();
    const ui = readJson(path.join(ucDir(), 'ui.json'), {}); const rep = ui.wb && x.now - (ui.wb.ms || 0) < DAY ? ui.wb : null; const drawn = new Set(((rep && rep.runIds) || []).map(v => String(v)));
    const pd = path.join(P().vibeDir, 'orch', 'chain_progress');
    for (const e of lsDir(pd)) {
      if (!e.isFile() || !e.name.endsWith('.json')) continue; const r = readJson(path.join(pd, e.name), null);
      if (!r || !r.runId || !r.resumedFrom || r.interruptedAt) continue;
      const cs = x.events.find(v => v.type === 'chain.start' && v.runId === r.runId); const startMs = (cs && cs.ms) || Number(r.t0) || 0;
      if (!startMs || x.now - startMs > DAY) continue; seen.add(r.runId);
      const tag = `${r.runId}(재개 원본 ${r.resumedFrom}) ${r.screen || ''}${r.job ? ` 작업 ${r.job}` : ''} 시작 ${hm(startMs)}`;
      // ① 진행 기록 멈춤
      const sig = `${r.cur}|${String((r.sub || {}).prog || '')}|${r.updatedMs || 0}`;
      let size = -1; if (r.job && r.screen) { try { size = fs.statSync(path.join(P().vibeDir, 'jobs', r.job, `${r.screen}.log`)).size; } catch { size = -1; } }
      const prev = st[r.runId];
      if (!prev || prev.sig !== sig || size < 0 || size < prev.size) st[r.runId] = { sig, since: x.now, size };
      else {
        // 로그 크기 기준은 점검마다 갱신(지난 점검 뒤 늘어난 경우만 실패) · 진행 기록 기준 시각(since)은 유지
        const grew = size - prev.size; prev.size = size;
        if (x.now - startMs > staleMs && x.now - prev.since > staleMs && grew > 0) out.push({ level: 'fail', what: `재개 진행 기록 멈춤 ${r.screen || r.runId}`, detail: `${tag} · 진행 기록(단계 ${(Number(r.cur) || 0) + 1}/${r.steps || '?'}, '${String((r.sub || {}).prog || '세부 없음').slice(0, 80)}', 갱신 ${r.updatedMs ? hm(r.updatedMs) : '-'})이 ${Math.round((x.now - prev.since) / 60000)}분째 같음. 지난 점검 뒤 .vibe/jobs/${r.job}/${r.screen}.log ${Math.round(grew / 1024)}KB 늘어남`, key: `S13|U23|stale|${r.runId}`, ms: prev.since });
      }
      // ② WORKBENCH 표시 보고
      if (x.now - startMs <= graceMs) continue;
      if (!rep || (rep.ms || 0) < startMs + graceMs) out.push({ level: 'fail', what: `WORKBENCH 재개 진행 표시 보고 없음 ${r.screen || r.runId}`, detail: `${tag} · 재개 ${Math.round(graceMs / 60000)}분 뒤 받은 WORKBENCH 표시 보고 없음(.vibe/orch/usercheck/ui.json wb${rep ? ` 마지막 ${hm(rep.ms)}` : ' 없음'} · 웹뷰 noteUi tab 'wb' 송출 필요)`, key: `S13|U23|wb|${r.runId}`, ms: startMs });
      else if (!drawn.has(r.runId)) out.push({ level: 'fail', what: `WORKBENCH 에 재개 진행 없음 ${r.screen || r.runId}`, detail: `${tag} · 웹뷰 보고 ${hm(rep.ms)} WORKBENCH 가 그린 체인 ${(rep.runIds || []).length}건에 ${r.runId} 없음(재개 뒤 ${Math.round((rep.ms - startMs) / 60000)}분)`, key: `S13|U23|wb|${r.runId}`, ms: startMs });
    }
    for (const k of Object.keys(st)) if (!seen.has(k)) delete st[k];
    // ③ 재개 원장(개선안 20261125000907_VISION): 끊긴 원장 기록 = 같은 화면 WORKBENCH 창의 재개 띠 보고(ui.json wbResume, 끊긴 뒤 graceMin 지나 받음)에 같은 runId 가 있어야 함. 그 화면 창 보고가 없으면 판정 안 함
    const wr = (ui.wbResume && ui.wbResume.by) || {};
    for (const r of ledgerCuts(x.now)) {
      const b = r.blank ? null : wr[r.screen]; if (!b || (Number(b.ms) || 0) < r.cutMs + graceMs || (b.runIds || []).includes(r.runId)) continue;
      out.push({ level: 'fail', what: `WORKBENCH 재개 띠에 원장 기록 없음 ${r.screen}`, detail: `원장 ${r.runId}${r.job ? ` 작업 ${r.job}` : ''} 끊김 ${hm(r.cutMs)} · ${r.screen} 창 보고 ${hm(b.ms)} 재개 띠 runId ${(b.runIds || []).length}건에 없음`, key: `S13|U23|cut|${r.runId}`, ms: r.cutMs });
    }
    return out;
  },
  // U24 CheckList 미검증 해소 단계가 처리 대상 미검증을 남김(개선안 20261121001845_SELF · 2026-11-20 SCP0028 1차 미검증 30 → 해소 뒤 재측정 12, 처리 대상 4)
  //   대상 = .vibe/history/<ID>/ 최근 24시간 *_chain_checklist 기록. 체인 구간 = 그 start 부터 다음 chain_checklist start 전까지
  //   해소 단계 = 같은 구간(같은 job) 기록 중 task claude 이고 label, note 에 '미검증' 또는 '검증 보완' 이 있고 end 가 있는 것
  //   재측정 = Doc/verify/<ID>/run_verify.result.json started 가 해소 단계 end 뒤이고 체인 구간 안. unverified_triage.json at 이 재측정 started 뒤(그 측정의 분류)
  //   판정 = 재측정 summary.미검증 > 0 이고 triage actionable > 0 이면 fail. 해소 전 건수는 unverified_history.csv 중 해소 시작 전 마지막 줄
  unverifiedResolveIncomplete(u, x) {
    const out = []; const T = s => { const v = String(s || '').trim(); if (!v) return NaN; return Date.parse(/[T]/.test(v) ? v : v.replace(' ', 'T')); };
    const num = v => (Array.isArray(v) ? v.length : Number(v) || 0);
    const hd = path.join(P().vibeDir, 'history');
    for (const sd of lsDir(hd)) {
      if (!sd.isDirectory()) continue; const scr = sd.name; const ents = lsDir(path.join(hd, scr)).filter(e => e.isDirectory()).map(e => e.name).sort();
      const metas = ents.map(n => ({ n, m: readJson(path.join(hd, scr, n, 'meta.json'), null) })).filter(v => v.m).map(v => Object.assign({ dir: v.n, s: T(v.m.start), e: T(v.m.end) }, v.m));
      const chains = metas.filter(m => /_chain_checklist$/.test(m.dir) && Number.isFinite(m.s)).sort((a, b) => a.s - b.s); if (!chains.length) continue;
      const ch = chains[chains.length - 1]; if (x.now - ch.s > DAY) continue;
      const res = readJson(path.join(verifyDir(), scr, 'run_verify.result.json'), null); const rs = res ? T(res.started) : NaN;
      if (!res || !res.summary || !Number.isFinite(rs) || rs < ch.s) continue;
      const resolves = metas.filter(m => m.task === 'claude' && /미검증|검증 보완/.test(`${m.label || ''} ${m.note || ''}`) && Number.isFinite(m.s) && Number.isFinite(m.e) && m.s >= ch.s && m.e <= rs && (!ch.job || !m.job || m.job === ch.job)).sort((a, b) => a.e - b.e);
      const rv = resolves[resolves.length - 1]; if (!rv) continue;
      const tri = readJson(path.join(verifyDir(), scr, 'unverified_triage.json'), null); const ta = tri ? T(tri.at) : NaN;
      if (!tri || !Number.isFinite(ta) || ta < rs) continue;
      const left = Number(res.summary['미검증']) || 0; const act = num(tri.actionable); if (left <= 0 || act <= 0) continue;
      let before = ''; try {
        const rows = csvRows(fs.readFileSync(path.join(verifyDir(), scr, 'unverified_history.csv'), 'utf8').replace(/^﻿/, '')); const h = rows[0] || []; const iAt = h.indexOf('at'), iB = h.indexOf('before'), iA = h.indexOf('actionable');
        const prev = rows.slice(1).filter(r => Number.isFinite(T(r[iAt])) && T(r[iAt]) <= rv.s + 60000).pop(); if (prev) before = `해소 전 미검증 ${prev[iB]}(처리 대상 ${prev[iA]}, ${dfmt.fmtDT(prev[iAt])})`;
      } catch { before = ''; }
      const bc = Object.entries(((tri.after || tri.before || {}).by_class) || {}).map(([k, v]) => `${k} ${v}`).join(', ');
      const ic = {}; for (const i of res.issues || []) ic[i.class] = (ic[i.class] || 0) + 1;
      const no = (/\[(\d+\/\d+)\]/.exec(rv.label || rv.note || '') || [])[1];
      out.push({ level: 'fail', what: `미검증 해소 뒤 처리 대상 남음 ${scr}`, detail: `${before || '해소 전 건수 기록 없음'} → 해소 단계${no ? ` ${no}` : ''} ${hm(rv.s)}~${hm(rv.e)}(${ch.job || ch.dir}) → 재측정 ${hm(rs)} 미검증 ${left} · 처리 대상(unverified_triage.json actionable) ${act}${bc ? ` · 분류 ${bc}` : ''}${Object.keys(ic).length ? ` · issues ${Object.entries(ic).map(([k, v]) => `${k} ${v}`).join(', ')}` : ''}`.slice(0, 600), key: `S13|${u.id}|${scr}|${rv.dir}`, ms: rs });
    }
    return out;
  },
  // U25 부분 재측정 소요가 1차 전체 측정 소요 이상(개선안 20261121001846_SELF · 2026-11-20 SCP0028 1차 20:46:20~21:52:13 65.9분, 부분 재측정 22:16:55~23:38:22 81.5분)
  //   대상 = .vibe/history/<ID>/ 최근 24시간 *_chain_checklist 기록. 체인 구간 = 그 start 부터 다음 chain_checklist start 전까지(같은 job)
  //   1차 = 구간 안 첫 S8.checklistRun(start, end) · 부분 재측정 = 1차 end 뒤 S8.checklistDelta(start, end)
  //   대상 행 수 = Doc/verify/<ID>/delta_scope.json(at 이 부분 재측정 start-2분~end 안, mode partial 일 때 rows_in / rows_in+rows_keep). 파일은 매 실행 덮어씀이라 시각이 안 맞으면 '기록 없음'
  //   mode full(기준선 없음, 넓은 변경 = 전체 재측정)은 판정 안 함. 판정 = 부분 재측정 소요 >= 1차 소요 x params.ratio(기본 1)이면 fail
  //   구간별 사유 = Doc/verify/<ID>/run_timing.json(run_at 이 각 단계 안) stage_min 비교, run_verify.result.json started~ts(재측정 run_verify 구간)
  partialRemeasureSlow(u, x) {
    const out = []; const ratio = Number(u.params.ratio) || 1; const T = s => { const v = String(s || '').trim(); if (!v) return NaN; return Date.parse(/[T]/.test(v) ? v : v.replace(' ', 'T')); };
    const mn = ms => Math.round(ms / 6000) / 10; const hd = path.join(P().vibeDir, 'history');
    const inStep = (ms, st) => Number.isFinite(ms) && ms >= st.s - 120000 && ms <= st.e;
    for (const sd of lsDir(hd)) {
      if (!sd.isDirectory()) continue; const scr = sd.name; const ents = lsDir(path.join(hd, scr)).filter(e => e.isDirectory()).map(e => e.name).sort();
      const metas = ents.map(n => ({ n, m: readJson(path.join(hd, scr, n, 'meta.json'), null) })).filter(v => v.m).map(v => Object.assign({ dir: v.n, s: T(v.m.start), e: T(v.m.end) }, v.m));
      const chains = metas.filter(m => /_chain_checklist$/.test(m.dir) && Number.isFinite(m.s)).sort((a, b) => a.s - b.s);
      const vd = path.join(verifyDir(), scr); const tm = readJson(path.join(vd, 'run_timing.json'), []); const timing = Array.isArray(tm) ? tm : [];
      const sc = readJson(path.join(vd, 'delta_scope.json'), null); const res = readJson(path.join(vd, 'run_verify.result.json'), null);
      chains.forEach((ch, ci) => {
        if (x.now - ch.s > DAY) return; const endB = ci + 1 < chains.length ? chains[ci + 1].s : Infinity;
        const inCh = m => Number.isFinite(m.s) && Number.isFinite(m.e) && m.e > m.s && m.s >= ch.s && m.s < endB && (!ch.job || !m.job || m.job === ch.job);
        const first = metas.filter(m => m.task === 'S8.checklistRun' && inCh(m)).sort((a, b) => a.s - b.s)[0]; if (!first) return;
        const fDur = first.e - first.s; const fT = timing.find(t => inStep(T(t.run_at), first));
        for (const d of metas.filter(m => m.task === 'S8.checklistDelta' && inCh(m) && m.s >= first.e).sort((a, b) => a.s - b.s)) {
          const dDur = d.e - d.s; const scOk = sc && inStep(T(sc.at), d) ? sc : null;
          if (scOk && scOk.mode && scOk.mode !== 'partial') continue;
          if (dDur < fDur * ratio) continue;
          const rIn = scOk ? Number(scOk.rows_in) || 0 : null; const rAll = scOk ? rIn + (Number(scOk.rows_keep) || 0) : null;
          const rows = scOk ? `대상 행 ${rIn}/${rAll}(delta_scope.json ${dfmt.fmtDT(scOk.at)}, 규칙 ${(scOk.rules || []).length}개, 추가 단계 ${(scOk.stages || []).join(',') || '없음'})` : '대상 행 수 기록 없음(delta_scope.json 시각 불일치, 다음 실행이 덮어씀)';
          const narrow = scOk && rIn < rAll ? ' · 행 수는 줄었는데 소요가 같거나 김 = 범위 축소가 측정 시간에 적용 안 됨' : '';
          const dT = timing.find(t => inStep(T(t.run_at), d));
          let st = 'run_timing.json 단계 소요 기록 없음';
          if (dT && dT.stage_min) {
            const fs1 = (fT && fT.stage_min) || {};
            const diff = Object.entries(dT.stage_min).map(([k, v]) => [k, Number(v) || 0, Number(fs1[k]) || 0]).filter(([, a, b]) => a > b).sort((p, q) => (q[1] - q[2]) - (p[1] - p[2])).slice(0, 4);
            st = diff.length ? `더 걸린 구간(run_timing.json 1차 → 재측정): ${diff.map(([k, a, b]) => `${k} ${b}→${a}분`).join(', ')}` : '구간별로 더 걸린 단계 없음';
            const top = (dT.top || []).slice(0, 2).map(t => `${t.stage} ${t.tool} ${t.min}분`).join(', '); if (top) st += ` · 재측정 상위 ${top}`;
          }
          const rs = res ? T(res.started) : NaN; const rv = res && inStep(rs, d) && Number.isFinite(T(res.ts)) ? ` · run_verify ${hm(rs)}~${hm(T(res.ts))} ${mn(T(res.ts) - rs)}분` : '';
          out.push({ level: 'fail', what: `부분 재측정이 1차보다 오래 걸림 ${scr} ${mn(dDur)}분 ≥ ${mn(fDur)}분`, detail: `1차 ${first.dir} ${hm(first.s)}~${hm(first.e)} ${mn(fDur)}분 · 부분 재측정 ${d.dir} ${hm(d.s)}~${hm(d.e)} ${mn(dDur)}분(${ch.job || ch.dir}) · ${rows}${narrow} · ${st}${rv}`.slice(0, 700), key: `S13|${u.id}|${scr}|${d.dir}`, ms: d.e });
        }
      });
    }
    return out;
  },
  // U30 미검증을 해소하지 않은 채 재측정만 되풀이(개선안 20261125031023_SELF · 사용자 지적 2026-11-25 02:53)
  //   대상 = .vibe/history/<ID>/ 최근 24시간 *_chain_checklist 기록. 체인 구간 = 그 start 부터 다음 chain_checklist start 전까지(같은 job)
  //   측정 = 구간 안 S8.checklistRun, S8.checklistRecheck, S8.checklistDelta 단계 start + Doc/verify/<ID>/run_verify.result.json started(단계 기록에 안 걸리는 것만 추가)
  //   해소 단계 = task claude 이고 label, note 에 '미검증' 또는 '검증 보완' 이 있고 end 가 있는 기록(U24 와 같은 기준)
  //   처리 행 = meta processed, rows_done, rows 숫자. 없으면 unverified_history.csv 중 해소 단계 안(start+1분~end+1분) 줄의 before-after 합. 둘 다 없으면 처리함으로 봄
  //   건수 = 측정 start~다음 측정 start 사이 unverified_history.csv 첫 줄 before. run_verify.result.json started 가 그 측정이면 summary.미검증 우선
  //   판정 = 측정 2회 이상이고 이웃한 두 측정 사이에 해소 단계가 없거나 처리 행 0건, 뒤 측정 미검증 건수 >= 앞 측정 건수면 fail. 건수를 모르면 판정 안 함
  remeasureWithoutResolve(u, x) {
    const out = []; const T = s => { const v = String(s || '').trim(); if (!v) return NaN; return Date.parse(/[T]/.test(v) ? v : v.replace(' ', 'T')); };
    const hd = path.join(P().vibeDir, 'history'); const MT = /^S8\.checklist(Run|Recheck|Delta)$/;
    for (const sd of lsDir(hd)) {
      if (!sd.isDirectory()) continue; const scr = sd.name; const ents = lsDir(path.join(hd, scr)).filter(e => e.isDirectory()).map(e => e.name).sort();
      const metas = ents.map(n => ({ n, m: readJson(path.join(hd, scr, n, 'meta.json'), null) })).filter(v => v.m).map(v => Object.assign({ dir: v.n, s: T(v.m.start), e: T(v.m.end) }, v.m));
      const chains = metas.filter(m => /_chain_checklist$/.test(m.dir) && Number.isFinite(m.s)).sort((a, b) => a.s - b.s); if (!chains.length) continue;
      const vd = path.join(verifyDir(), scr);
      const res = readJson(path.join(vd, 'run_verify.result.json'), null); const rs = res ? T(res.started) : NaN;
      const tri = readJson(path.join(vd, 'unverified_triage.json'), null); const ta = tri ? T(tri.at) : NaN;
      let hist = []; try {
        const rows = csvRows(fs.readFileSync(path.join(vd, 'unverified_history.csv'), 'utf8').replace(/^﻿/, '')); const h = (rows[0] || []).map(c => String(c).trim()); const iAt = h.indexOf('at'), iB = h.indexOf('before'), iA = h.indexOf('after');
        if (iAt >= 0 && iB >= 0) hist = rows.slice(1).map(r => ({ at: T(r[iAt]), b: Number(r[iB]), a: iA >= 0 ? Number(r[iA]) : NaN })).filter(r => Number.isFinite(r.at) && Number.isFinite(r.b)).sort((p, q) => p.at - q.at);
      } catch { hist = []; }
      chains.forEach((ch, ci) => {
        if (x.now - ch.s > DAY) return; const endB = ci + 1 < chains.length ? chains[ci + 1].s : Infinity;
        const sameJob = m => !ch.job || !m.job || m.job === ch.job;
        const inCh = ms => Number.isFinite(ms) && ms >= ch.s && ms < endB;
        // 11-27 S13|U30|SCP0005|20261127_123923_S8.checklistRun 오탐: 체인 '문서 1판' 단계(checklist_run.py --docs)는 측정 아님 → 뺌. --no-docs 는 측정
        const docsOnly = m => { const c = [m.note, Array.isArray(m.args) ? m.args.join(' ') : m.args, m.text].map(v => String(v || '')).join(' '); return /(^|\s)--docs(\s|$)/.test(c) && !/--no-docs/.test(c); };
        const ms = metas.filter(m => MT.test(String(m.task || '')) && inCh(m.s) && sameJob(m) && !docsOnly(m)).map(m => ({ dir: m.dir, s: m.s, e: m.e, task: m.task }));
        if (res && inCh(rs) && !ms.some(m => rs >= m.s - 120000 && (Number.isFinite(m.e) ? rs <= m.e : true))) ms.push({ dir: 'run_verify.result.json', s: rs, e: T(res.ts), task: 'run_verify' });
        ms.sort((a, b) => a.s - b.s); if (ms.length < 2) return;
        const resolves = metas.filter(m => m.task === 'claude' && /미검증|검증 보완/.test(`${m.label || ''} ${m.note || ''}`) && Number.isFinite(m.s) && Number.isFinite(m.e) && inCh(m.s) && sameJob(m));
        const processed = rv => {
          for (const k of ['processed', 'rows_done', 'rows']) { const v = rv[k]; if (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v))) return Number(v); }
          const hr = hist.filter(r => r.at > rv.s + 60000 && r.at <= rv.e + 60000 && Number.isFinite(r.a)); if (!hr.length) return null;
          return hr.reduce((s, r) => s + Math.max(0, r.b - r.a), 0);
        };
        const countAt = (m, nextS) => {
          if (res && res.summary && Number.isFinite(rs) && rs >= m.s - 120000 && rs < nextS && res.summary['미검증'] !== undefined && Number.isFinite(Number(res.summary['미검증']))) return { n: Number(res.summary['미검증']), src: `run_verify.result.json ${hm(rs)}` };
          const r = hist.find(v => v.at >= m.s && v.at < nextS); return r ? { n: r.b, src: `unverified_history.csv ${hm(r.at)}` } : null;
        };
        for (let i = 0; i + 1 < ms.length; i++) {
          const m1 = ms[i], m2 = ms[i + 1]; const n3 = i + 2 < ms.length ? ms[i + 2].s : endB;
          const between = resolves.filter(rv => rv.s >= m1.s && rv.e <= m2.s);
          const pr = between.map(rv => ({ rv, p: processed(rv) })); const worked = pr.filter(d => d.p === null || d.p > 0);
          if (worked.length) continue;
          const c1 = countAt(m1, m2.s), c2 = countAt(m2, n3); if (!c1 || !c2 || c2.n < c1.n) continue;
          const why = between.length ? `해소 단계 ${between.length}건 처리 행 0건(${pr.map(d => `${d.rv.dir} ${hm(d.rv.s)}~${hm(d.rv.e)}`).join(', ')})` : '두 측정 사이 미검증 해소 단계 기록 없음';
          const act = tri && Number.isFinite(ta) && ta >= m2.s && ta < n3 ? ` · 처리 대상(unverified_triage.json actionable) ${Array.isArray(tri.actionable) ? tri.actionable.length : Number(tri.actionable) || 0}` : '';
          out.push({ level: 'fail', what: `미검증 해소 없이 재측정 ${scr} 미검증 ${c1.n} → ${c2.n}`, detail: `${ch.job || ch.dir} 측정 ${i + 1} ${m1.dir} ${hm(m1.s)} 미검증 ${c1.n}(${c1.src}) → 측정 ${i + 2} ${m2.dir} ${hm(m2.s)} 미검증 ${c2.n}(${c2.src}) · ${why}${act} · 체인 구간 측정 ${ms.length}회`.slice(0, 700), key: `S13|${u.id}|${scr}|${m2.dir}`, ms: m2.s });
        }
      });
    }
    return out;
  },
  // U27 AI 주간 한도가 VM 기록 발생 때만 갱신되어 VMO 감시 중 오래된 값이 보임(개선안 20261124230634_SELF)
  //   읽을 기록 = .vibe/orch/ai_usage_state.json(claude-usage.js noteState: lastTry, lastOk, err, nextMs, pid)
  //   갱신 주기 = nextMs - lastTry(없거나 0 이하면 10분). 판정 = VMO 가동 중(이 점검이 돎 · 기록한 pid 살아 있음)이고
  //   ① now - lastOk > min(주기 x 2, 20분) 또는 ② lastTry > lastOk 이고 err 가 비어 있지 않음 → fail. 기록 파일 없음 = 경고(판정 못 함)
  aiUsageStale(u, x) {
    const f = path.join(P().vibeDir, 'orch', 'ai_usage_state.json'); const s = readJson(f, null);
    if (!s) return [{ level: 'warn', what: 'AI 주간 한도 갱신 기록 없음', detail: `${f} 없음 · 판정 못 함`, key: 'S13|U27|aiUsage|nofile' }];
    if (s.pid && s.pid !== process.pid) { try { process.kill(s.pid, 0); } catch (e) { if (e && e.code === 'ESRCH') return []; } }
    const lastTry = Number(s.lastTry) || 0, lastOk = Number(s.lastOk) || 0, nextMs = Number(s.nextMs) || 0; const err = String(s.err || '').trim();
    const per = nextMs > lastTry && lastTry > 0 ? nextMs - lastTry : 600000; const lim = Math.min(per * 2, 20 * 60000);
    const mm = ms => Math.round(ms / 60000); const tx = v => (v ? hm(v) : '없음'); const out = [];
    // 2026-11-27 S-Y: 감시 자신이 가벼운 점검 주기(selfLightMin)의 2배 넘게 돌지 않았으면(PC 절전, 창 닫힘) 이번 회차는 판정하지 않고 시각만 남김.
    //   근거 사건 20261126_214226_R12_ALL: 21:05 조회 뒤 21:42 까지 VM 기록 0건(events.jsonl), 깨어난 직후 자가진단이 10초 조회 타이머보다 먼저 돌아 '오래됨 37분' 으로 올리고 21:43 사라짐
    const seen = Number(x.state.u27Seen) || 0; x.state.u27Seen = x.now;
    //   2026-12-16 개선안 20261213024710_INC: 간격이 넘어도 그 사이 조회 시도 기록(lastTry > 앞 점검 시각)이 있으면 절전이 아니므로 판정함.
    //   근거 사건 20261213_000230_R12_ALL: 02:17 회차가 이 건너뛰기로 0건을 내 lastOk 236분 전인데 '항목 사라짐'으로 해결 처리됨
    if (seen && x.now - seen > (Number(x.cfg.selfLightMin) || 10) * 2 * 60000 && !(lastTry > seen)) return [];
    const base = `lastTry ${tx(lastTry)} · lastOk ${tx(lastOk)} · nextMs ${tx(nextMs)} · 갱신 주기 ${mm(per)}분`;
    // 2026-11-28 개선안 20261128055551_SELF: 로그인 토큰 만료(claude-usage.js:51)는 VM 결함 아님, Claude Code 를 쓰면 갱신 = 경고 1건만(사건 R12 안 올림).
    //   근거 사건 20261128_054143_R12_ALL · ai_usage_state.json fails 8건 중 7건 토큰 만료. 그 밖의 오류(HTTP 429)와 err 없는 오래됨은 종전대로 fail
    if (err && /토큰 만료/.test(err) && (!lastOk || x.now - lastOk > lim || lastTry > lastOk)) {
      out.push({ level: 'warn', what: 'AI 주간 한도 조회 멈춤(로그인 토큰 만료, Claude Code 를 쓰면 갱신)', detail: `${base}${lastOk ? ` · 마지막 정상 조회 ${mm(x.now - lastOk)}분 전` : ''} · 오류 ${err.slice(0, 120)}`, key: 'S13|U27|aiUsage|token', ms: lastTry || x.now });
      return out;
    }
    if (!lastOk || x.now - lastOk > lim) out.push({ level: 'fail', what: `AI 주간 한도 값 오래됨 ${lastOk ? mm(x.now - lastOk) + '분' : '정상 조회 없음'}`, detail: `${base} · 기준 ${mm(lim)}분(주기 2배, 최대 20분) 넘음${err ? ` · 마지막 오류 ${err.slice(0, 120)}` : ''}`, key: 'S13|U27|aiUsage|stale', ms: lastOk || lastTry || x.now });
    // 2026-12-12 개선안 20261211192853_INC: 연결 일시 오류이고 마지막 정상 조회가 기준 안이면 경고만(사건 R12 안 올림). 재시도는 claude-usage.js 가 60초 뒤 함. 기준을 넘으면 위 stale 실패
    //   근거 사건 20261211_192703_R12_ALL · ai_usage_state.json fails 20건 중 19건 연결 오류
    //   2026-12-16 개선안 20261216122918_SELF: 연결 오류 목록 = claude-usage.js:13 NET_ERR 와 같게(EAI_AGAIN 포함). 목록 일치는 test/t_usercheck_u17_u28.js 가 확인
    else if (lastTry > lastOk && /ECONNRESET|ECONNABORTED|ETIMEDOUT|EAI_AGAIN|시간 초과/.test(err)) out.push({ level: 'warn', what: 'AI 주간 한도 조회 연결 일시 오류(다시 조회함)', detail: `${base} · 오류 ${err.slice(0, 160)}`, key: 'S13|U27|aiUsage|net', ms: lastTry });
    else if (lastTry > lastOk && err) out.push({ level: 'fail', what: 'AI 주간 한도 마지막 조회 실패', detail: `${base} · 오류 ${err.slice(0, 160)}`, key: 'S13|U27|aiUsage|err', ms: lastTry });
    return out;
  },
  // U28 화면에 보이는 AI 주간 한도 값이 마지막 정상 조회보다 오래됨(2026-11-24 17:46 '리로드 때 최신을 읽었는데 지금은 15:04 데이터')
  //   U27 = 조회 자체가 오래됨(ai_usage_state.json lastOk). U28 = 조회는 됐는데 화면에 보낼 값이 그보다 오래됨(읽기 우선순위, 캐시 결함)
  //   화면 값 = claude-usage.read(vibeDir) (orch-state.js load().ai, VMO 상황판 aiWk 가 그리는 값) 의 기준 시각(checkedAt, 없으면 at)
  //   판정 = VMO 가동 중이고 lastOk 가 있는데 화면 값 기준 시각 < lastOk - toleranceMin(기본 2분) → fail. 화면 값 없음(null) = 정상 조회가 있으면 fail
  aiUsageShown(u, x) {
    const s = readJson(path.join(P().vibeDir, 'orch', 'ai_usage_state.json'), null); if (!s) return [];
    if (s.pid && s.pid !== process.pid) { try { process.kill(s.pid, 0); } catch (e) { if (e && e.code === 'ESRCH') return []; } }
    const lastOk = Number(s.lastOk) || 0; if (!lastOk) return [];
    const tol = (Number(u.params && u.params.toleranceMin) || 2) * 60000;
    const cu = mod('claude-usage'); let v = null; try { v = cu && cu.read ? cu.read(P().vibeDir) : null; } catch (e) { errlog.note('orch-usercheck', 'aiUsageShown read', e); return []; }
    const shownMs = v ? (Number(v.checkedAt) || Number(v.at) || 0) : 0;
    const mm = ms => Math.round(ms / 60000);
    // 2026-11-27 ② 웹뷰가 실제로 그린 값(orchestra.js aiShownReport → noteUi tab ai → ui.json ai). 마지막 정상 조회 뒤 graceSec(60초) 넘어 받은 보고가 lastOk - 허용보다 오래된 값이면 fail
    const out = []; const ui = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).ai; const grace = (Number(u.params && u.params.graceSec) || 60) * 1000;
    if (ui && Number(ui.ms) > lastOk + grace && Number(ui.shownAt) < lastOk - tol) out.push({ level: 'fail', what: `VMO 상황판이 그린 AI 주간 한도 값이 마지막 정상 조회보다 ${mm(lastOk - (Number(ui.shownAt) || 0))}분 오래됨`, detail: `웹뷰 보고 ${hm(ui.ms)} 기준 시각 ${ui.shownAt ? hm(ui.shownAt) : '없음'} ${ui.pct}%${ui.source ? ` (출처 ${ui.source})` : ''} · ai_usage_state.json lastOk ${hm(lastOk)} · 화면에 보낼 값 기준 ${shownMs ? hm(shownMs) : '없음'} · 허용 ${mm(tol)}분`, key: 'S13|U28|aiUsageShown|ui', ms: ui.ms });
    if (shownMs && shownMs >= lastOk - tol) return out;
    return out.concat([{ level: 'fail', what: v ? `화면 AI 주간 한도 값이 마지막 정상 조회보다 ${mm(lastOk - shownMs)}분 오래됨` : '화면에 보낼 AI 주간 한도 값 없음(정상 조회 있음)', detail: `claude-usage.read 기준 ${shownMs ? hm(shownMs) : '없음'}${v && v.source ? ` (출처 ${v.source})` : ''}${v && v.file ? ` · ${String(v.file).slice(-80)}` : ''} · ai_usage_state.json lastOk ${hm(lastOk)} · 허용 ${mm(tol)}분`, key: 'S13|U28|aiUsageShown', ms: lastOk }]);
  },
  // U17 VMW 작업 목록에 있어야 할 작업이 안 보임(2026-11-20 14:30 'VMW 에 J20261120_115055 목록은 보이지 않습니다')
  //   VMW 최근 작업 목록 = job-runner.list(30) (jobs.js 가 웹뷰에 보냄) = .vibe/jobs/J* 폴더 이름 최신 30개 중 job.json 을 읽은 것만.
  //   판정 ① 최신 30개 폴더 안인데 list 에 없음(job.json 없음, JSON 깨짐, id 다름) → fail
  //        ② 30개 밖인데 상태가 running, interrupted, paused(재개, 중지 대상) → fail(목록에서 고를 수 없음). U16(재개 작업 카드 표시)과 별개
  jobListShown(u, x) {
    const out = []; const lim = Number(u.params && u.params.limit) || 30; const dir = path.join(P().vibeDir, 'jobs');
    const names = lsDir(dir).filter(e => e.isDirectory() && /^J\d{8}_\d{6}/.test(e.name)).map(e => e.name).sort().reverse();
    if (!names.length) return [];
    // 개선안 20261214230648_VISION: 엔진 프로세스는 job-runner 를 초기화하지 않음 → 읽기 전용 listIds(같은 고르기 기준)로 판정. 초기화된 곳은 종전처럼 list
    const jr = mod('job-runner'); let listed = null; let how = 'list';
    try {
      if (jr && typeof jr.ready === 'function' && !jr.ready() && typeof jr.listIds === 'function') { how = 'listIds'; listed = new Set(jr.listIds(P().vibeDir, lim).map(String)); }
      else listed = jr && jr.list ? new Set(jr.list(lim).map(j => String(j.id))) : null;
    } catch (e) { errlog.note('orch-usercheck', `jobListShown ${how}`, e); listed = null; }
    // job-runner 가 초기화 전(VM 밖 실행, 경로 없음)이면 list 가 빈 결과 = 판정 못 함(경고 1건). 폴더 1개 이상인데 목록 0건이 같은 증상이라 함께 알림
    if (listed && !listed.size) { out.push({ level: 'warn', what: 'VMW 작업 목록 판정 못 함', detail: `.vibe/jobs 폴더 ${names.length}개인데 job-runner.${how}(${lim}) 0건(목록 함수 오류)`, key: 'S13|U17|emptyList' }); listed = null; }
    for (const [i, n] of names.entries()) {
      const jf = path.join(dir, n, 'job.json'); let raw = null; let why = '';
      try { raw = fs.readFileSync(jf, 'utf8'); } catch { why = 'job.json 없음'; }
      let j = null; if (raw != null) { try { j = JSON.parse(raw.replace(/^﻿/, '')); } catch { why = 'job.json JSON 깨짐'; } }
      if (j && j.id && j.id !== n) why = `job.json id ${j.id} ≠ 폴더 ${n}`;
      if (i < lim) {
        if (listed && !listed.has(n)) out.push({ level: 'fail', what: `VMW 최근 작업 목록에 없음 ${n}`, detail: `최신 ${lim}개 폴더 안(${i + 1}번째)인데 job-runner.list(${lim}) 결과에 없음 · ${why || '원인 미확인'}`, key: `S13|U17|${n}` });
      } else if (j && /^(running|interrupted|pausing|paused)$/.test(String(j.status || '')) && !(listed && listed.has(n))) { // 2026-11-27: job-runner list 가 limit 밖 실행 중 작업을 넣게 바뀜 → 목록에 있으면 통과
        out.push({ level: 'fail', what: `VMW 목록 밖 ${j.status} 작업 ${n}`, detail: `최신 ${lim}개 밖(${i + 1}번째)이라 VMW 최근 작업 목록에서 고를 수 없음 · 상태 ${j.status}`, key: `S13|U17|old|${n}` });
      }
    }
    return out;
  },
  // U29 AS-IS 실측 로그인 계정 오류(개선안 20261124230634_SELF_2 · 2026-11-24 18:45 WJDF = Guest, 메뉴 5개 → DMF0082 실측 대상 0개)
  //   읽을 기록 = Doc/asislive/<화면ID>/latest.json → run_dir/run.json(asis_live_run.py start_session: user_id, main.user, main.menu_count)
  //   기준 계정 = tools/Harness/harness.json asisLiveUser. 개선안 20261217230659_SELF(사람 결정 2 권장안): 값이 없는 프로젝트는 계정 비교를 건너뜀(NSCM 계정을 다른 프로젝트 기준으로 쓰지 않음). Guest, 메뉴 수 점검은 그대로
  //   판정 = 최근 lookbackH(24시간) 안 마지막 실측의 로그인 계정이 기준 계정과 다름, main.user 가 'Login : Guest', 메뉴 수 minMenu(50) 미만 → fail
  //   로그인 전 실패(user_id 없음) = 판정 안 함
  asisLiveLogin(u, x) {
    const out = []; const prm = u.params || {}; const minMenu = Number(prm.minMenu) || 50; const lbMs = (Number(prm.lookbackH) || 24) * 3600000;
    const h = require('./vibe-ctx').readHarnessOf(P()) || {}; const want = String(h.asisLiveUser || '').trim();
    const base = path.join(P().root, 'Doc', 'asislive');
    const tms = s => { const t = Date.parse(String(s || '').trim().replace(' ', 'T')); return Number.isFinite(t) ? t : 0; };
    for (const e of lsDir(base)) {
      if (!e.isDirectory()) continue; const lt = readJson(path.join(base, e.name, 'latest.json'), null); if (!lt || !lt.run_dir) continue;
      const at = tms(lt.at); if (!at || x.now - at > lbMs) continue;
      const rf = path.join(P().root, lt.run_dir, 'run.json'); const r = readJson(rf, null); if (!r || !r.user_id) continue;
      const uid = String(r.user_id).trim(); const m = r.main || {}; const who = String(m.user || ''); const n = m.menu_count;
      const why = [];
      if (want && uid.toLowerCase() !== want.toLowerCase()) why.push(`로그인 계정 ${uid} ≠ harness.json asisLiveUser ${want}${r.prev_user_id ? ` · 로그인 창 남은 ID ${r.prev_user_id}` : ''}`);
      if (/Login\s*:\s*Guest/i.test(who)) why.push(`AS-IS 사용자 표시 '${who.slice(0, 80)}' = Guest`);
      if (typeof n === 'number' && n < minMenu) why.push(`메뉴 ${n}개(기준 ${minMenu}개 이상)`);
      if (!why.length) continue;
      const sid = lt.id || e.name; const rn = path.basename(String(lt.run_dir));
      out.push({ level: 'fail', what: `AS-IS 실측 로그인 계정 오류 ${sid}`, detail: `${lt.run_dir}/run.json ${lt.at} 상태 ${lt.status || r.status || '-'} · ${why.join(' · ')}${r.why ? ` · 사유 ${String(r.why).slice(0, 120)}` : ''}`, key: `S13|U29|${sid}|${rn}`, ms: at });
    }
    return out;
  },
  // U31 계획한 구현 항목이 남은 채 측정, 통합 시험 시작(개선안 20261125205714_SELF · 사용자 지적 2026-11-25 20:30 'D2, D3, D4 가 남았는데 SCP0005 를 돌림')
  //   계획 기록 = tools/Harness/plan_state.json(plan_state.py: plan, at = 등록 시각, items[].name, status todo|done|dropped, at = 등록 또는 done, drop 시각)
  //   시험 시작 = 최근 lookbackH(24시간) events.jsonl 의 proc.start cmd 가 hook check-plan-before-test.ps1 과 같은 명령(run_verify, checklist_run, row_run, e2e_suite, eg_chain .py · run-e2e.cmd · playwright test)
  //     + chain.start chain checklist, unverifiedFix, asislive(VMW, Workbench 의 측정 체인) + step.start task S8.checklist*, S8.rowRegress, S8.e2e*(체인 없는 단계 실행)
  //   그 시각에 남은 항목 = 계획 at <= 시각 이고 status 가 done, dropped 아님 또는 done, drop 시각이 시험 시각 뒤. 1건 이상이면 fail
  //   plan_state.py clear 로 지운 계획은 항목 기록이 없어 판정 못 함(cleared 시각만 남음)
  testBeforePlanDone(u, x) {
    const out = []; const lbMs = (Number((u.params || {}).lookbackH) || 24) * 3600000;
    const s = readJson(path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'plan_state.json'), null); const items = s && Array.isArray(s.items) ? s.items : []; if (!items.length) return out;
    const T = v => { const t = Date.parse(String(v || '').trim().replace(' ', 'T')); return Number.isFinite(t) ? t : NaN; };
    const its = items.map(i => ({ name: String(i.name || ''), status: String(i.status || 'todo'), at: T(i.at) }));
    const planAt = Number.isFinite(T(s.at)) ? T(s.at) : Math.min(...its.filter(i => i.status !== 'done' && i.status !== 'dropped' && Number.isFinite(i.at)).map(i => i.at).concat([Infinity]));
    if (!Number.isFinite(planAt)) return out;
    const CMD = [/(?:^|[\s;&|('"])(?:python3?|py)(?:\.exe)?"?\s+(?:-\S+\s+)*"?\S*?(run_verify|checklist_run|row_run|e2e_suite|eg_chain)\.py/i, /\S*(run-e2e)\.cmd/i, /(@playwright[\\/]+test[\\/]+cli\.js)"?\s+test\b/i, /\b(?:npx|exec)\s+(playwright)\s+test\b/i];
    const STEP = /^S8\.(checklist|rowRegress|e2e)/; const CHAIN = /^(checklist|unverifiedFix|asislive)$/;
    const seenRun = new Set();
    const closed = i => i.status === 'done' || i.status === 'dropped';
    for (const e of x.events) {
      const ms = e.ms || 0; if (x.now - ms > lbMs) continue;
      let what = '';
      if (e.type === 'proc.start') { const cmd = String(e.cmd || ''); for (const re of CMD) { const m = cmd.match(re); if (m) { what = `명령 ${m[1]}${e.label ? ` (${String(e.label).slice(0, 40)})` : ''}`; break; } } }
      else if (e.type === 'chain.start' && CHAIN.test(String(e.chain || ''))) what = `체인 ${e.chain} ${String(e.chainLabel || '').slice(0, 40)}`;
      else if (e.type === 'step.start' && STEP.test(String(e.task || ''))) what = `단계 ${e.task} ${String(e.name || '').slice(0, 40)}`;
      if (!what) continue;
      // 같은 체인(runId)은 처음 시작 1번만 셈(체인 단계가 띄운 proc.start 포함). 계획 등록 전에 시작한 체인의 뒤 단계는 새 시험 시작이 아님
      if (e.runId) { if (seenRun.has(e.runId)) continue; seenRun.add(e.runId); }
      if (ms < planAt) continue;
      const left = its.filter(i => !closed(i) || (Number.isFinite(i.at) && i.at > ms)); if (!left.length) continue;
      const scr = String(e.screen || '').toUpperCase();
      out.push({ level: 'fail', what: `계획 항목 ${left.length}개 남은 채 시험 시작${scr ? ` ${scr}` : ''}`, detail: `${hm(ms)} ${what} · 계획 '${String(s.plan || '').slice(0, 60)}'(tools/Harness/plan_state.json 등록 ${hm(planAt)}) 남은 항목 ${left.map(i => `${i.name}(${i.status}${closed(i) && Number.isFinite(i.at) ? ` ${hm(i.at)}` : ''})`).join(', ')}`.slice(0, 700), key: `S13|U31|${e.type === 'proc.start' ? `p${e.procId || ''}@${ms}` : (e.runId || ms)}`, ms });
    }
    return out;
  },
  // U32 창 다시 로드 뒤 VMO 컨설팅이 바로 기동하지 않음(개선안 20261126180937_SELF)
  //   읽는 기록: .vibe/orch/activations.jsonl(창 로드 = VM 기동) 마지막 줄, .vibe/orch/consult/meta.json lastMs, harness.json orch.consultEveryDays · consultEnabled
  //   공백 = 마지막 컨설팅이 창 로드보다 앞이고 주기를 넘었는데(실행 기록 없음 포함) 새 실행 기록이 없음. 창 로드 때 이미 주기를 넘었으면 창 로드 뒤 첫 실행 대기 + graceMin(10)분부터 셈
  //   (첫 실행 대기 = orch-consult.js firstDelayMs(창 로드 시각). 읽지 못하면 graceMin 만 셈. 개선안 20261209191635_SELF). 창 로드 뒤에 주기가 찼으면 1시간 타이머 몫으로 60분 + graceMin 뒤부터 셈. 실행 중이면 판정 안 함
  // 2026-11-26 개선안 20261126191217_SELF(U33): 컨설팅 요청(consult.request) 뒤 waitMin(기본 3)분 안에 대기, 시작, 끝(consult.wait, consult.start, consult.end) 기록이 없으면 미응답. 24시간 안 요청만 봄
  consultNoResponse(u, x) {
    const waitMs = (Number((u.params || {}).waitMin) || 3) * 60000; const out = [];
    const reqs = x.events.filter(e => e.type === 'consult.request' && x.now - (e.ms || 0) < DAY && x.now - (e.ms || 0) >= waitMs);
    for (const r of reqs) {
      const resp = x.events.find(e => /^consult\.(wait|start|end)$/.test(e.type) && (e.ms || 0) >= (r.ms || 0) && (e.ms || 0) - (r.ms || 0) <= waitMs);
      if (!resp) out.push({ level: 'fail', what: `컨설팅 요청 뒤 ${Math.round(waitMs / 60000)}분 응답 없음`, detail: `요청 ${hm(r.ms)}${r.manual ? '(사용자 단추)' : '(주기)'}${r.topic ? ` · 주제 ${String(r.topic).slice(0, 60)}` : ''} · 대기, 시작, 끝 기록 없음(events.jsonl consult.*)`, key: `U33|${r.ms}` });
    }
    return out.slice(-3);
  },
  consultCadence(u, x) {
    const c = x.cfg; if (c.enabled === false || c.consultEnabled === false) return [];
    if (require('./orch-vision').byRole(c)) return []; // 개선안 20261210173840_INC: 정기 컨설팅을 Role 컨설턴트가 맡음(타이머 없음) = 판정 안 함. Role 이 멈춰 있으면 종전대로 판정
    const lines = require('./proc-registry').ledgerFiles(path.join(P().vibeDir, 'orch'), 'activations').flatMap(f => { try { return fs.readFileSync(f, 'utf8').split('\n'); } catch { return []; } }); // 개선안 20261213140145_SELF: 날짜 파일까지 읽음
    let A = 0; for (const ln of lines) { if (!ln.trim()) continue; try { const m = Number(JSON.parse(ln).ms) || 0; if (m <= x.now && m > A) A = m; } catch { /* 깨진 줄 */ } }
    if (!A) return [];
    const meta = readJson(path.join(P().vibeDir, 'orch', 'consult', 'meta.json'), {}); const L = Number(meta.lastMs) || 0;
    if (L >= A) return [];
    const cm = opts.mods && opts.mods['orch-consult'] ? opts.mods['orch-consult'] : null; // 실행 중 여부는 시험이나 init 된 모듈에서만 앎(파일 기록 없음)
    try { const live = cm || require('./orch-consult'); if (live && (!live.ready || live.ready()) && live.meta && live.meta().running) return []; } catch { /* 모듈 없음 */ }
    const per = Math.max(0.01, Number(c.consultEveryDays) || 1) * DAY; const grace = (Number((u.params || {}).graceMin) || 10) * 60000;
    // 개선안 20261204075517_INC: 첫 실행 대기는 25분 고정이 아님(orch-consult.js firstDelayMs). 모듈 값을 분으로 적고, 읽지 못하면 미확인
    const fdMs = (() => { try { const m = cm || require('./orch-consult'); if (m && typeof m.firstDelayMs === 'function' && (!m.ready || m.ready())) { const v = Number(m.firstDelayMs(A)); if (v >= 0) return v; } } catch { /* 모듈 없음 */ } return null; })();
    const dueAt = L ? L + per : 0; const dueAtLoad = !L || dueAt <= A; const waitMs = (dueAtLoad ? fdMs || 0 : 60 * 60000) + grace;
    if (elapsed(x, dueAtLoad ? A : dueAt, x.now).ms < waitMs) return []; const since = elapsed(x, A, x.now);
    const mm = ms => Math.round(ms / 60000);
    // 개선안 20261204044617_SELF, 20261212193025_INC: 창 로드 뒤 컨설팅 기록(orch-consult.js consult.hold, request, wait, start, end) 중 마지막 1건 S 로 판정. 엔진에서는 모듈 메모리(meta().running)를 못 보므로 기록으로 봄
    //   60분 + graceMin 안: start = 실행 중(판정 안 함), hold · request · wait · end(ok false) = 사유 있는 대기 warn. 넘으면 fail
    //   자리 대기가 이어져 가려지지 않게 첫 consult.wait 부터 orch.consultHoldMaxHours(기본 24)시간을 넘으면 S 가 wait, request, end(ok false)여도 fail
    const ce = (x.events || []).filter(e => e && /^consult\.(hold|request|wait|start|end)$/.test(e.type) && (e.ms || 0) >= A && (e.ms || 0) <= x.now);
    let S = null; let W1 = null; for (const e of ce) { if (!S || e.ms >= S.ms) S = e; if (e.type === 'consult.wait' && (!W1 || e.ms < W1.ms)) W1 = e; }
    // 개선안 20261214215803_SELF: events.jsonl 교체(events_<시각>.jsonl) 뒤 x.events 에 교체 앞 기록이 없음. 창 로드 시각별로 첫 wait, 마지막 기록을 x.state.u32 에 두고 합침(첫 wait 는 이른 값, 마지막은 늦은 값). 창 로드 시각이 바뀌면 비움
    { let st = x.state && x.state.u32; if (!st || st.A !== A) st = { A }; const pick = e => e ? { type: e.type, ms: e.ms, why: e.why, ok: e.ok } : null;
      if (st.w1 && st.w1.ms >= A && (!W1 || st.w1.ms < W1.ms)) W1 = st.w1; if (st.last && st.last.ms >= A && st.last.ms <= x.now && (!S || st.last.ms > S.ms)) S = st.last;
      if (x.state) x.state.u32 = { A, w1: pick(W1), last: pick(S) }; }
    const kind = S ? S.type.slice(8) : ''; const waiting = /^(hold|request|wait)$/.test(kind) || (kind === 'end' && S.ok === false); const fresh = !!S && elapsed(x, S.ms, x.now).ms <= 60 * 60000 + grace;
    if (kind === 'start' && fresh) return [];
    const label = { hold: '미룸', request: '요청', wait: '자리 대기', start: '시작', end: S && S.ok === false ? '끝(실패)' : '끝' }[kind]; const why = S ? String(S.why || (kind === 'request' ? '요청 뒤 대기, 시작 기록 전' : kind === 'hold' ? '미룸 사유 없음' : '사유 없음')) : '';
    const capH = Number(c.consultHoldMaxHours == null ? 24 : c.consultHoldMaxHours); const over = !!W1 && waiting && kind !== 'hold' && elapsed(x, W1.ms, x.now).ms > capH * 3600000;
    const base = `창 로드 ${hm(A)}(activations.jsonl) · 마지막 컨설팅 ${L ? `${hm(L)}(${String(meta.lastResult || '').slice(0, 60)})` : '기록 없음'} · 주기 ${Number(c.consultEveryDays) || 1}일 · ${dueAtLoad ? '창 로드 때 이미 주기 넘음' : `주기 찬 시각 ${hm(dueAt)}`}${pausedTxt(since.paused)}`;
    if (waiting && fresh && !over) return [{ level: 'warn', what: `컨설팅 대기(${why.slice(0, 80)}) ${mm(since.ms)}분, 마지막 ${label} ${hm(S.ms).slice(-5)}`, detail: `${base} · 창 로드 뒤 ${label} 기록 ${ce.filter(e => e.type === S.type).length}건(events.jsonl ${S.type}) · 마지막 ${label} 뒤 60분 + ${mm(grace)}분 넘게 새 기록이 없으면 fail`, key: `S13|U32|${A}`, ms: A }];
    const fd = fdMs == null ? '미확인' : `${Math.round(fdMs / 6000) / 10}분`;
    return [{ level: 'fail', what: `창 로드 뒤 컨설팅 미기동 ${mm(since.ms)}분`, detail: `${base} · 창 연 뒤 첫 실행 대기 ${fd}(orch-consult.js firstDelayMs) · ${over ? `첫 자리 대기 ${hm(W1.ms)} 뒤 ${mm(x.now - W1.ms)}분으로 상한 ${capH}시간 넘음 · ` : ''}${S ? `마지막 ${label} ${hm(S.ms)}${S.why ? `(${why.slice(0, 60)})` : ''} 뒤 ${mm(x.now - S.ms)}분${fresh ? '' : ' 새 기록 없음'} · ` : ''}지금까지 새 실행 기록 없음(.vibe/orch/consult/meta.json)`, key: `S13|U32|${A}`, ms: A }];
  },
  // U38 CheckList 측정이 엔진 변경 게이트에서 막힘(개선안 20261130222332_SELF · 2026-11-30 21:44, 21:52 SCP0005 exit 3)
  //   실패 = step.end FAIL 의 why '엔진 변경 게이트 실패' 또는 S8.checklistRun exit 3, 24시간 안. 사용자 중지(stopped)와 사용자가 닫은 사건의 실패는 뺌
  //   ① 같은 실패 2회째 또는 R1, R2 사건 뒤 handleMin(10)분 안에 처리 기록(그 실패를 다루는 개선안 반영 완료, engine_selfcheck.py 통과)이 없으면 fail. 감지기 개선안은 처리로 세지 않음
  //   ② 사건이 need-user 이고 마지막 VMO 기록이 'Claude 조치 실패'인데 뒤에 재진단 기록이 없으면 fail. shownAt 은 보지 않음
  //   Doc/verify/_engine_selfcheck.json 은 마지막 실행 1건만 남으므로 본 통과 시각을 state.engineGate 에 24시간 모아 둠
  engineGateBlocked(u, x) {
    const out = []; const limMs = (Number((u.params || {}).handleMin) || 10) * 60000; const up = v => String(v || '').toUpperCase(); const T = v => Date.parse(String(v || '').trim().replace(' ', 'T')) || 0;
    const GATE = /엔진 변경 게이트 실패/; const CL = 'S8.checklistRun';
    const kindF = f => (GATE.test(`${f.why || ''} ${f.sig || ''}`) ? 'gate' : f.task === CL && Number(f.exit) === 3 ? `exit3|${f.sig || ''}` : '');
    const kindI = i => (GATE.test(`${i.sig || ''} ${i.title || ''} ${i.detail || ''}`) ? 'gate' : (((i.evidence || {}).task === CL || String(i.sig || '').startsWith(CL)) && /\(exit 3\)/.test(i.title || '')) ? `exit3|${i.sig || ''}` : '');
    const closeMs = i => { // 사용자가 닫은 시각(사건 기록 actions, events.jsonl incident.update). 0 = 사용자가 닫지 않음
      if (!done(i.status)) return 0; const a = (i.actions || []).filter(v => v.by === '사용자' && /닫음/.test(v.what || '')).pop(); if (a) return T(a.at) || x.now;
      const e = x.events.filter(v => v.type === 'incident.update' && v.id === i.id && v.by === '사용자' && done(v.status)).pop(); return e ? e.ms || x.now : 0;
    };
    const all = x.incidents.filter(i => /^(R1|R2)$/.test(i.rule) && !i.notice && kindI(i) && x.now - Math.max(i.ms || 0, i.lastMs || 0) < DAY);
    const closed = all.map(i => ({ i, k: kindI(i), to: closeMs(i) })).filter(c => c.to); const incs = all.filter(i => !closed.some(c => c.i === i));
    const fails = x.events.filter(e => e.type === 'step.end' && e.status === 'FAIL' && e.stopped !== true && x.now - (e.ms || 0) < DAY && kindF(e))
      .filter(f => !closed.some(c => c.k === kindF(f) && up(c.i.screen) === up(f.screen) && f.ms <= c.to && f.ms >= (c.i.ms || 0) - 5000));
    const es = readJson(path.join(verifyDir(), '_engine_selfcheck.json'), null) || {}; const seen = (x.state.engineGate || []).filter(ms => x.now - ms < DAY);
    const esMs = es.result === 'PASS' ? T(es.at) : 0; if (esMs && x.now - esMs < DAY && !seen.includes(esMs)) seen.push(esMs); x.state.engineGate = seen;
    const about = p => all.some(i => p.incident === i.id) || /엔진 변경 게이트/.test(`${p.title || ''} ${p.evidence || ''} ${p.sig || ''}`);
    const doneOf = p => Math.max(Number(p.appliedMs) || 0, ...(p.history || []).filter(h => /반영 완료/.test(h.what || '')).map(h => T(h.at)));
    const handled = seen.concat(x.proposals.filter(p => p.status === 'applied' && about(p) && !isDetectorProposal(p)).map(doneOf).filter(Boolean)).sort((a, b) => a - b);
    const groups = {}; for (const f of fails) { const k = kindF(f); (groups[k] = groups[k] || []).push({ ms: f.ms || 0, f }); }
    for (const i of incs) { if (x.now - (i.ms || 0) >= DAY) continue; const k = kindI(i); (groups[k] = groups[k] || []).push({ ms: i.ms || 0, i }); }
    for (const [k, pts] of Object.entries(groups)) {
      pts.sort((a, b) => a.ms - b.ms); const eps = [];
      for (const p of pts) { const e = eps[eps.length - 1]; if (!e || handled.some(h => h > e[e.length - 1].ms && h < p.ms)) eps.push([p]); else e.push(p); } // 처리 기록 뒤 실패는 새 묶음
      for (const e of eps) {
        const ff = e.filter(p => p.f); const inc = e.find(p => p.i); const anchor = Math.min(ff.length > 1 ? ff[1].ms : Infinity, inc ? inc.ms : Infinity);
        if (!Number.isFinite(anchor) || x.now - anchor <= limMs) continue;
        const h = handled.find(v => v > e[e.length - 1].ms); if (h && h - anchor <= limMs) continue;
        const scr = [...new Set(e.map(p => up((p.f || p.i).screen)).filter(Boolean))]; const last = e[e.length - 1];
        out.push({ level: 'fail', what: `엔진 변경 게이트 실패로 CheckList 막힘 ${scr.join(', ')} ${ff.length}회`.replace(/ +/g, ' '), detail: `${ff.slice(-5).map(p => `${hm(p.ms)} ${p.f.screen || ''} ${p.f.task || ''} exit ${p.f.exit != null ? p.f.exit : '-'} ${p.f.runId || ''}`).join(' / ')}${inc ? ` · 사건 ${e.filter(p => p.i).map(p => `${p.i.id} ${p.i.status}`).join(', ')}` : ''} · ${hm(anchor)} 뒤 ${Math.round(limMs / 60000)}분 안에 개선안 반영, engine_selfcheck.py 통과 기록 없음${h ? `(첫 처리 ${hm(h)}, ${Math.round((h - anchor) / 60000)}분 뒤)` : ''} · ${String((last.f && last.f.why) || (last.i && last.i.detail) || '').slice(0, 120)}`.slice(0, 700), key: `S13|${u.id}|gate|${k === 'gate' ? k : 'exit3'}|${e[0].ms}`, ms: last.ms });
      }
    }
    for (const i of incs) {
      if (i.status !== 'need-user') continue; const acts = i.actions || []; let at = -1; acts.forEach((a, n) => { if (a.by === 'VMO') at = n; });
      if (at < 0 || !/^Claude 조치 실패/.test(acts[at].what || '') || acts.slice(at + 1).some(a => /재진단|조치 시작/.test(a.what || ''))) continue;
      out.push({ level: 'fail', what: `엔진 변경 게이트 사건 VMO 조치 실패 뒤 재진단 없음 ${i.screen || ''}`.trim(), detail: `${i.id} ${i.rule} need-user · ${acts[at].at || ''} ${String(acts[at].what).slice(0, 120)} · 뒤에 재진단 기록 없음${i.shownAt ? ` · 화면 표시 ${i.shownAt}` : ''}`, key: `S13|${u.id}|rediag|${i.id}`, ms: T(acts[at].at) || i.ms });
    }
    return out;
  },
  // U35 사용자가 승인한 개선안이 대기로 남음(개선안 20261130150111_SELF · 2026-11-30 13:40 지적). U3 approvedWait 판정은 지금 남은 승인 대기 표시만 보고, 여기는 승인 이력도 봄
  //   승인 = approvedWait(by 가 VMO 자동이 아님) 또는 이력의 사용자 승인, '승인 접수', '대기한 승인으로 반영 시작'(대기하던 승인을 이어받은 시각) 가운데 마지막 것
  //   그 뒤 반영 시작, 반영 완료, 반영 실패, 반려 이력 또는 events.jsonl claude.start(source orch, 같은 제목), selfcheck.autoapply(같은 id, pending 아님)가 있으면 대상 아님
  //   기준 30분(params.startMin, 없으면 orch.approvedStartMin)을 넘고 대기 사유 기록이 있으면 warn, 없으면 fail
  approvedNotApplied(u, x) {
    const out = []; const lim = (Number((u.params || {}).startMin) || Number(x.cfg.approvedStartMin) || 30) * 60000; const T = v => Date.parse(String(v || '').trim().replace(' ', 'T')) || 0;
    const human = by => !/^VMO/.test(String(by || ''));
    const isApprove = h => /^승인 접수/.test(h.what || '') || (human(h.by) && /^(승인(\(|\s|$)|대기한 승인으로 반영 시작)/.test(h.what || ''));
    const STARTED = /^(반영 시작$|반영 완료|반영 실패|반려)/;
    const WAIT = /^(승인 접수\.\s*\S|반영 대기|반영 보류|세션 반영 필요|창 다시 로드 대기|세션이 맡음|사용자 판단 대기)/;
    for (const p of x.proposals) {
      if (!/^(pending|approved|apply-failed)$/.test(p.status || '')) continue;
      const aw = p.approvedWait && human(p.approvedWait.by) ? p.approvedWait : null; const hist = p.history || [];
      let ai = -1; hist.forEach((h, n) => { if (isApprove(h)) ai = n; });
      const at = Math.max(aw ? Number(aw.ms) || 0 : 0, ai >= 0 ? T(hist[ai].at) : 0); if (!at || x.now - at <= lim) continue; const el = elapsed(x, at, x.now); if (el.ms <= lim) continue;
      const sec = Math.floor(at / 1000) * 1000; // 이력 시각은 초까지
      const later = hist.filter((h, n) => n >= ai && T(h.at) >= sec);
      if (later.some(h => STARTED.test(h.what || ''))) continue;
      const label = `개선안 반영 ${p.title}`.slice(0, 140);
      if (x.events.some(e => (e.ms || 0) >= sec && ((e.type === 'claude.start' && e.source === 'orch' && e.label === label) || (e.type === 'selfcheck.autoapply' && e.id === p.id && (e.ok === true || (e.status && e.status !== 'pending')))))) continue;
      const hw = later.filter(h => WAIT.test(h.what || '')).pop();
      const why = String((aw && aw.why) || p.waitNote || (p.userHold && p.needsApproval) || (hw && hw.what) || '').replace(/\s+/g, ' ').trim();
      const min = Math.round(el.ms / 60000); const by = (aw && aw.by) || (ai >= 0 && human(hist[ai].by) ? hist[ai].by : '사용자');
      out.push({ level: why ? 'warn' : 'fail', what: why ? `승인한 개선안 대기 ${min}분(사유 있음) ${p.id}` : `승인한 개선안이 ${min}분째 대기 ${p.id}`, detail: `${String(p.title || '').slice(0, 80)} · 상태 ${p.status} · ${by} 승인 ${hm(at)}${pausedTxt(el.paused)} · 기준 ${Math.round(lim / 60000)}분 · ${why ? `사유 ${why.slice(0, 160)}` : '승인 뒤 반영 시작, 반영 완료, 반려, 대기 사유 기록 없음'}`, key: `S13|${u.id}|${p.id}`, ms: at });
    }
    return out;
  },
  // U36 작업 시작 뒤 진도와 소요 시간의 원본 기록이 빠짐(개선안 20261130171411_SELF)
  //   대상 = job.json status running 작업의 status run 화면(actor script, claude). 아래 상태가 graceMin(3분) 넘으면 fail
  //   ① startedAt 없음 ② flow.steps 0건(kind task 작업은 단계 기록이 없어 뺌) ③ 실행 중 단계(st run, repair)의 start 없음
  //   기준 시각: ②는 startedAt. ①③은 처음 본 시각(state.jobCard.seen)
  //   AI 차례 대기(화면 또는 단계 진행 글에 '대기: AI Agent')는 ①②③을 보지 않음. 점검 때 본 대기 표시(state.jobCard.gate)를 24시간 두었다가
  //   claude.wait reason gate(대기가 끝날 때 남는 기록, 구간 = ms - ms_wait ~ ms) 안에서 대기 표시가 없던 점검이 있으면 fail
  //   ④ 화면 보고(jobs.js cardStat → noteUi tab card → ui.json card)가 repMin(3분) 안이고 이 작업, 이 화면이면 진도 글, 경과 글이 비었으면 fail,
  //      상태 변경 보고(changed)인데 실행 중 카드가 목록 범위 밖(runCardVisible false)이면 fail. 보고가 없거나 오래됐으면 판정 안 함(개선안 20261202054431_SELF)
  jobCardTimeShown(u, x) {
    const out = []; const graceMs = (Number((u.params || {}).graceMin) || 3) * 60000; const st = x.state.jobCard = x.state.jobCard || {}; const seen = st.seen || {}; const keep = {};
    const gate = (st.gate || []).filter(g => x.now - g.ms < DAY);
    const repMs = (Number((u.params || {}).repMin) || 3) * 60000; const card = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).card; const rep = card && x.now - (card.ms || 0) < repMs ? card : null;
    for (const e of lsDir(path.join(P().vibeDir, 'jobs'))) {
      if (!e.isDirectory()) continue; const jf = path.join(P().vibeDir, 'jobs', e.name, 'job.json'); let m = 0; try { m = fs.statSync(jf).mtimeMs; } catch { continue; }
      if (x.now - m > DAY) continue; const j = readJson(jf, null); if (!j || !j.id || j.status !== 'running') continue;
      for (const s of j.screens || []) {
        if (s.status !== 'run') continue; const steps = (s.flow && Array.isArray(s.flow.steps)) ? s.flow.steps : []; const cur = steps.find(f => f.st === 'run' || f.st === 'repair');
        const waiting = /대기: AI Agent/.test(`${s.prog || ''} ${(cur && cur.prog) || ''}`);
        if (s.actor === 'claude') gate.push({ job: j.id, screen: s.id, ms: x.now, shown: waiting });
        if (rep && rep.jobId === j.id && String(rep.screenId || '').toUpperCase() === String(s.id).toUpperCase()) {
          const where = `${j.id} ${j.itemLabel || ''} ${s.id} · 화면 보고 ${hm(rep.ms)}(.vibe/orch/usercheck/ui.json card)`;
          const empty = [!String(rep.pctText || '').trim() && '진도', !String(rep.elText || '').trim() && '경과'].filter(Boolean);
          if (empty.length) out.push({ level: 'fail', what: `VMW 실행 중 카드 ${empty.join(', ')} 글 없음 ${s.id}`, detail: `${where} · 진도 '${rep.pctText || ''}' 경과 '${rep.elText || ''}'`, key: `S13|${u.id}|${j.id}|${s.id}|cardText`, ms: rep.ms });
          if (rep.changed && !rep.runCardVisible) out.push({ level: 'fail', what: `VMW 상태 변경 뒤 실행 중 카드 안 보임 ${s.id}`, detail: `${where} · 화면 상태가 바뀐 그리기에서 실행 중 카드가 목록 범위 밖`, key: `S13|${u.id}|${j.id}|${s.id}|cardView`, ms: rep.ms });
        }
        if (waiting) continue;
        const t0 = Date.parse(s.startedAt || '') || 0; const tag = `${j.id}|${s.id}`;
        const hits = [];
        if (!t0) hits.push(['startedAt', '시작 시각 없음', 0]);
        if (!steps.length && j.kind !== 'task') hits.push(['steps', '단계 기록 0건', t0]);
        if (cur && !cur.start) hits.push([`start${cur.no}`, `실행 중 단계 ${cur.no} 시작 시각 없음`, 0]);
        for (const [k, what, base] of hits) {
          const key = `${tag}|${k}`; const from = base || seen[key] || x.now; keep[key] = from; const el = elapsed(x, from, x.now);
          if (el.ms > graceMs) out.push({ level: 'fail', what: `VMW 카드 ${what} ${s.id}`, detail: `${j.id} ${j.itemLabel || ''} ${s.id} 주체 ${s.actor || '-'} 단계 '${s.step || '-'}' · ${hm(from)} 부터 ${Math.round(el.ms / 60000)}분${pausedTxt(el.paused)} · 기준 ${Math.round(graceMs / 60000)}분(.vibe/jobs/${e.name}/job.json)`, key: `S13|${u.id}|${key}`, ms: from });
        }
      }
    }
    st.seen = keep; st.gate = gate.slice(-2000);
    for (const w of x.events) {
      if (w.type !== 'claude.wait' || w.reason !== 'gate' || x.now - (w.ms || 0) >= DAY) continue;
      const t0 = w.ms - (Number(w.ms_wait) || 0); const scr = String(w.screen || '').toUpperCase();
      const bad = st.gate.find(g => !g.shown && g.job === w.job && String(g.screen).toUpperCase() === scr && g.ms > t0 + graceMs && g.ms < w.ms);
      if (bad) out.push({ level: 'fail', what: `VMW 카드 AI 차례 대기 표시 없음 ${w.screen}`, detail: `${w.job} ${w.screen} ${w.label || ''} 대기 ${hm(t0)} ~ ${hm(w.ms)}(events.jsonl claude.wait) · ${hm(bad.ms)} 점검 때 진행 글에 대기 없음`, key: `S13|${u.id}|gate|${w.job}|${w.screen}|${w.ms}`, ms: w.ms });
    }
    return out;
  },
  // U37 VMO 상황판 '지금 실행 중'에 진행 중인 BATCH JOB 이 없음(개선안 20261130171412_SELF)
  //   대상 = .vibe/orch/batch.json(orch-batch.js state) phase intake, scope, plan, run 이고 멈춤이 아닐 때. 멈춤, 사용자 확인 대기, batchMode false 는 판정하지 않음
  //   ① 화면 보고(noteUi tab batch → ui.json batch)가 repMin(3분) 안이고 이 BATCH JOB 을 처음 본 점검 + graceMin(2분) 뒤인데 카드가 없거나 id 가 다르면 fail. 보고가 없으면(VMO 창 닫힘) 판정 안 함
  //   ② phase run 에서 카드 완료 수와 상태 파일 완료 수(shownN = 카드와 같은 셈, 없으면 endedN, 둘 다 없으면 batches/<id>.md 진행 n/N)가 diffMin(10분) 넘게 다르면 warn(개선안 20261213213047_SELF)
  //      상태 파일은 항목을 반영하는 동안 갱신되지 않으므로 카드가 많은 차이는 반영 중 항목이 없는 동안만 셈
  //   ③ phase run 에서 끝난 항목이 stallMin(60분) 넘게 늘지 않고 반영 중 항목도 대기 사유도 없으면 warn. 화면 보고와 관계없이 판정
  batchRunShown(u, x) {
    const pm = u.params || {}; const mn = (k, d) => (Number(pm[k]) || d) * 60000; const mm = ms => Math.round(ms / 60000); const out = [];
    const b = readJson(path.join(P().vibeDir, 'orch', 'batch.json'), null);
    if (x.cfg.batchMode === false || !b || !b.id || b.paused || !/^(intake|scope|plan|run)$/.test(b.phase || '')) { delete x.state.batchRun; return out; }
    let st = x.state.batchRun; if (!st || st.id !== b.id) st = x.state.batchRun = { id: b.id, since: x.now };
    const byId = id => x.proposals.find(p => p && p.id === id); const order = (Array.isArray(b.order) ? b.order : b.ids || []).map(String);
    const last = order.map(id => propState.lastOf(byId(id), byId, true)).filter(Boolean);
    const working = last.filter(p => /^(applying|approved)$/.test(p.status || '') || (p.status === 'pending' && p.autoTried));
    const name = `BATCH JOB ${b.id}${b.req && b.req.title ? ` ${String(b.req.title).slice(0, 60)}` : ''} 단계 ${b.phase}`;
    const ui = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).batch; const rep = ui && x.now - (ui.ms || 0) <= mn('repMin', 3) && ui.ms >= st.since + mn('graceMin', 2) ? ui : null;
    if (rep && rep.id !== b.id) out.push({ level: 'fail', what: `VMO 지금 실행 중에 BATCH JOB 없음 ${b.id}`, detail: `${name} · 화면 보고 ${hm(rep.ms)} ${rep.id ? `카드 ${rep.id}` : '카드 없음'}`, key: `S13|${u.id}|card|${b.id}`, ms: rep.ms });
    let diff = 0;
    if (b.phase === 'run' && rep && rep.id === b.id) {
      let n = Number.isFinite(b.shownN) ? b.shownN : Number.isFinite(b.endedN) ? b.endedN : NaN;
      if (!Number.isFinite(n)) { try { const g = /진행 (\d+)\/\d+/.exec(fs.readFileSync(path.join(P().vibeDir, 'orch', 'batches', `${b.id}.md`), 'utf8')); n = g ? Number(g[1]) : NaN; } catch { /* 기록 없음 */ } }
      diff = Number.isFinite(n) ? Math.sign(rep.done - n) : 0; if (diff > 0 && working.length) diff = 0;
      if (diff && (!st.diff || st.diff.sign !== diff)) st.diff = { sign: diff, since: x.now };
      const dEl = diff ? elapsed(x, st.diff.since, x.now) : null;
      if (diff && dEl.ms > mn('diffMin', 10)) out.push({ level: 'warn', what: `VMO BATCH JOB 카드 완료 수 다름 ${b.id}`, detail: `${name} · 카드 ${rep.done}/${rep.total}(보고 ${hm(rep.ms)}) · 상태 파일 ${n}/${order.length} · ${mm(dEl.ms)}분째(기준 ${mm(mn('diffMin', 10))}분)${pausedTxt(dEl.paused)}`, key: `S13|${u.id}|done|${b.id}`, ms: st.diff.since });
    }
    if (!diff) delete st.diff;
    if (b.phase === 'run') {
      const ids = new Set(order); const tries = x.events.filter(e => e.type === 'selfcheck.autoapply'); const okMs = tries.filter(e => e.ok === true && ids.has(String(e.id))).map(e => e.ms || 0);
      const endMs = Math.max(Number(b.lastEndMs) || 0, Number(b.runMs) || 0, ...okMs);
      // 대기 사유 = 남은 첫 항목의 사유(카드가 '다음'에 보이는 것) 또는 마지막 반영 시도 뒤의 건너뜀 기록
      const next = last.find(p => propState.stateOf(p, byId) === 'open' && !/^(rejected|superseded|planned)$/.test(p.status || ''));
      const why = next ? String(next.waitNote || (next.approvedWait && next.approvedWait.why) || (next.claimedBy && Number(next.autoWaitMs) > x.now ? `세션 ${next.claimedBy} 가 맡음` : '')).trim() : '';
      const tryMs = Math.max(endMs, ...tries.map(e => e.ms || 0)); const skip = x.events.some(e => e.type === 'selfcheck.autoskip' && (e.ms || 0) > tryMs);
      const eEl = elapsed(x, endMs, x.now);
      // 개선안 20261213200133_SELF: 자가진단이 적은 시작 대기 사유(orch-batch getWaitWhy, 10분 안)가 있으면 경고는 그대로 내고 detail 에 그 사유를 적음
      const bt = mod('orch-batch'); const ww = bt && bt.getWaitWhy ? String(bt.getWaitWhy(x.now) || '').trim().slice(0, 80) : '';
      if (endMs && eEl.ms > mn('stallMin', 60) && !working.length && !why && !skip) out.push({ level: 'warn', what: `BATCH JOB 진행 없음 ${mm(eEl.ms)}분 ${b.id}`, detail: `${name} · 완료 ${Number.isFinite(b.endedN) ? b.endedN : '미확인'}/${order.length} · 마지막 끝 ${hm(endMs)}${pausedTxt(eEl.paused)} · 반영 중 항목 0건, ${ww ? `대기 사유 ${ww}` : '대기 사유 기록 없음'}${next ? ` · 다음 ${next.id}` : ''}`, key: `S13|${u.id}|stall|${b.id}`, ms: endMs });
    }
    return out;
  },
  // U41 BATCH JOB 대기 요청이 선행 파일(GATE_PASS) 없음으로 막힘(개선안 20261203043317_SELF, 2026-12-02 13:17 지적)
  //   ① gate_blocked.jsonl 최근 24시간 줄(GATE 판정 뒤에도 없음 = gate, 막힌 요청 kind orphan = after)의 파일이 지금도 없고 그 파일을 after 로 기다리는 요청이 batch_requests.json 에 남음 → fail
  //   ② 선행 파일이 없고 만들 요청(진행 중 BATCH JOB req.gate, 대기 요청 gate)도 없는 요청(orch-batch.js orphanOf 와 같은 조건)을 처음 본 뒤 graceMin(10분) 넘음 → fail
  //   그 파일을 만들 요청이 줄에 있으면(GATE 판정 재시도 포함) 막힘 아님. 같은 파일은 1건(key S13|U41|<파일>)
  //   개선안 20261205201829_INC: 묶은 안이 그 파일을 만드는 보류 재개 요청도 만들 요청임. 그 요청이 hold/ 아래 파일을 기다리면 fail 대신 '사용자 보류 연쇄' 경고 1건(사건 없음). hold/ 파일은 사용자가 재개할 때 만들어 막힘으로 세지 않음
  batchGateBlocked(u, x) {
    const out = []; if (x.cfg.batchMode === false) { delete x.state.u41; return out; }
    const graceMs = (Number(u.params.graceMin) || 10) * 60000; const c = batchCtx(); const hit = new Map();
    const waitOn = f => c.reqs.filter(q => q && q.after && c.abs(q.after) === c.abs(f));
    const add = (f, src, at, batch) => { const k = c.abs(f); const h = hit.get(k) || { file: String(f).replace(/\\/g, '/'), src: [], at: 0, batch: '' }; h.src.push(src); h.at = Math.max(h.at, at || 0); if (batch && !h.batch) h.batch = batch; hit.set(k, h); };
    let lines = []; try { lines = fs.readFileSync(path.join(c.od, 'gate_blocked.jsonl'), 'utf8').split('\n'); } catch { /* 기록 없음 */ }
    for (const ln of lines) {
      if (!ln.trim()) continue; let g; try { g = JSON.parse(ln); } catch { continue; } const f = g && (g.gate || g.after); const ms = locMs(g && g.at);
      if (!f || !ms || x.now - ms > DAY || c.has(f) || c.held(f) || c.made(f) || !waitOn(f).length) continue;
      add(f, `gate_blocked.jsonl ${g.at} ${g.kind === 'orphan' ? '막힌 요청' : 'GATE 판정 뒤에도 없음'}`, ms, g.id);
    }
    const seen = x.state.u41 || {}; const keep = {};
    for (const q of c.reqs) {
      if (!q || !q.after || c.has(q.after) || c.held(q.after) || c.made(q.after)) continue; const since = Number(seen[q.id]) || x.now; keep[q.id] = since;
      const el = elapsed(x, since, x.now); if (el.ms > graceMs) add(q.after, `막힌 요청 ${q.id} ${Math.round(el.ms / 60000)}분(기준 ${Math.round(graceMs / 60000)}분)${pausedTxt(el.paused)}`, since, '');
    }
    x.state.u41 = keep; const shown = new Set(); const inChain = new Set();
    for (const q of c.reqs) {
      if (!q || !q.after || c.has(q.after) || shown.has(c.abs(q.after))) continue; const mk = c.maker(q.after); const h = mk && c.reqs.find(r => r && r.id === mk.id); if (!h || !c.held(h.after) || c.has(h.after)) continue;
      shown.add(c.abs(q.after)); inChain.add(c.abs(h.after)); const f =String(q.after).replace(/\\/g, '/'); const w = waitOn(f);
      out.push({ level: 'warn', what: `BATCH JOB 사용자 보류 연쇄 요청 ${w.length}건 ${f}`, detail: `만들 요청 ${h.id} ${String(h.title || '').slice(0, 40)} · 이 요청은 재개 파일 ${h.after} 대기 · 기다리는 요청 ${w.map(r => `${r.id} ${String(r.title || '').slice(0, 40)}`).join(', ').slice(0, 300)}`, key: `S13|U41|hold|${f}`, ms: locMs(h.at) });
    }
    // 개선안 20261205201418_INC: hold/ 파일을 기다리는 요청은 '사람 보류' 경고 1건(사건 없음). 위 보류 연쇄에 나온 파일은 다시 적지 않음
    for (const q of c.reqs) {
      if (!q || !c.held(q.after) || c.has(q.after) || inChain.has(c.abs(q.after))) continue;
      inChain.add(c.abs(q.after)); const f = String(q.after).replace(/\\/g, '/'); const w = waitOn(f);
      out.push({ level: 'warn', what: `BATCH JOB 사람 보류 요청 ${w.length}건 ${f}`, detail: `재개 파일은 사용자가 재개할 때 만듦 · 기다리는 요청 ${w.map(r => `${r.id} ${String(r.title || '').slice(0, 40)}`).join(', ').slice(0, 300)}`, key: `S13|U41|hold|${f}`, ms: locMs(q.at) });
    }
    for (const h of hit.values()) {
      const w = waitOn(h.file);
      out.push({ level: 'fail', what: `BATCH JOB 요청 ${w.length}건 선행 파일 없음 ${h.file}`, detail: `${h.src.join(' · ')} · 기다리는 요청 ${w.map(q => `${q.id} ${String(q.title || '').slice(0, 40)}`).join(', ').slice(0, 300)} · 만들 요청 없음 · 기록 ${h.batch ? `.vibe/orch/batches/${h.batch}.md` : '미확인'} · REPORT ${path.posix.dirname(h.file)}/REPORT.md`, key: `S13|U41|${h.file}`, ms: h.at });
    }
    return out;
  },
  // U43, U44 BATCH JOB 이 실행 중 다음 항목으로 넘어가지 않음(개선안 20261202165312_SELF, 2026-12-02 15:21, 15:40 지적)
  //   batch.json phase run, 멈춤 아님, 남은 항목 있음(endedN < 목록 길이), 목록 안 중 반영 중(applying) 없음
  //   기준 시각 = 마지막 항목 끝(lastEndMs, 없으면 runMs), 목록 안 반영 시작(applyStartMs), 목록 안 selfcheck.autoapply, selfcheck.repair(반영 실패 진단 끝) 중 늦은 것
  //   다음 항목 = 앞 차례 대기, 준비 확인이 아닌 첫 안, 없으면 첫 안(개선안 20261212193542_INC, 12-12 19:20 사례)
  //   기준 시각 뒤 stepMin(5분) 넘게 다음 항목 시작 기록 없음 → fail. 대기 사유 = 다음 항목 상태, waitNote(선행 파일, 부하), 시작 대기 사유(orch-batch.js getWaitWhy), 대기 시각, 사람 보류, 자가진단 실행 기록
  //   멈춤 구간(pauses)은 경과에서 뺌(개선안 20261212084130_INC, 12-12 08:37 사례 7분 → 46초)
  //   목록 다 끝남, batch.json 없음은 U46(batchStepStall) 이 봄. U43, U44 두 항목이 같은 key 를 써서 1건으로 묶음
  batchJobStall(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out;
    const stepMs = (Number(u.params.stepMin) || 5) * 60000; const mm = ms => Math.round(ms / 60000); const b = batchCtx().b;
    if (!b || !b.id || b.phase !== 'run' || b.paused) return out;
    const order = Array.isArray(b.order) ? b.order.map(String) : []; if (!order.length || Number(b.endedN) >= order.length) return out;
    // 개선안 20261210125021_VISION 단계 4: BATCH JOB 처리 속도(U3 에서 넘겨받음). run 시작 뒤 시간당 끝낸 항목과 남은 항목 수를 표시(warn)
    { const runMs = Number(b.runMs) || 0; const h = runMs ? (x.now - runMs) / 3600000 : 0; const n = Number(b.endedN) || 0;
      if (h >= 0.05) out.push({ level: 'warn', what: `BATCH JOB ${b.id} 처리 속도 시간당 ${Math.round(n / h * 10) / 10}건`, detail: `run 시작 ${hm(runMs)} 뒤 ${Math.round(h * 10) / 10}시간, 끝 ${n}/${order.length}, 남은 항목 ${order.length - n}건 · 기록 .vibe/orch/batches/${b.id}.md`, key: `S13|U43|rate|${b.id}` }); }
    const inOrder = new Set(order); const props = (x.proposals || []).filter(p => p && inOrder.has(String(p.id)));
    if (props.some(p => p.status === 'applying')) return out;
    let since = Number(b.lastEndMs) || Number(b.runMs) || 0; for (const p of props) since = Math.max(since, Number(p.applyStartMs) || 0);
    for (const e of x.events) if ((e.type === 'selfcheck.autoapply' || e.type === 'selfcheck.repair') && inOrder.has(String(e.id))) since = Math.max(since, e.ms || 0);
    if (!since) return out; const { ms: waitMs, paused: slept } = elapsed(x, since, x.now); if (waitMs <= stepMs) return out;
    const byId = new Map(props.map(p => [String(p.id), p])); const byGet = id => byId.get(String(id));
    const left = order.map(byGet).filter(p => p && !['applied', 'rejected', 'superseded', 'planned'].includes(p.status) && propState.stateOf(p, byGet) === 'open');
    const next = left.find(p => !/^(?:앞 차례 대기|준비 확인)/.test(String(p.waitNote || '').trim())) || left[0]; const noWhyN = left.filter(p => !String(p.waitNote || '').trim()).length;
    const sc = x.events.filter(e => e.type === 'selfcheck' && (e.ms || 0) > since).pop();
    // 개선안 20261204090824_INC: 안의 waitNote 와 자가진단이 orch-batch 메모리에 적은 시작 대기 사유(getWaitWhy, 10분 안, 예 'AI 가 다른 일 중')를 같이 적음. 판정(fail)은 그대로
    const bt = mod('orch-batch'); const notes = [next && next.waitNote, bt && bt.getWaitWhy ? bt.getWaitWhy(x.now) : ''].map(s => String(s || '').trim().slice(0, 80)).filter(Boolean);
    const why = next ? [`다음 항목 ${next.id} 상태 ${next.status || '미확인'}`, notes.length ? `대기 사유 ${notes.join(', ')}` : '대기 사유 기록 없음', Number(next.autoWaitMs) > x.now ? `대기 끝 ${hm(Number(next.autoWaitMs))}` : '', next.userHold ? '사람 보류' : '', next.claimedBy ? `세션 ${next.claimedBy} 가 맡음` : '', `남은 안 ${left.length}건 중 사유 없는 안 ${noWhyN}건`].filter(Boolean).join(' · ') : '남은 항목의 안을 찾지 못함';
    out.push({ level: 'fail', what: `BATCH JOB 다음 항목 시작 안 됨 ${mm(waitMs)}분 ${b.id}`, detail: `BATCH JOB ${b.id}${b.req && b.req.title ? ` ${String(b.req.title).slice(0, 60)}` : ''} 단계 run, 끝 ${Number(b.endedN) || 0}/${order.length}, 마지막 끝 또는 시작 ${hm(since)}${slept ? `, 멈춤 ${mm(slept)}분 뺌` : ''}, 기준 ${mm(stepMs)}분 · ${why} · 자가진단 ${sc ? `${hm(sc.ms || 0)} ${String(sc.why || '').slice(0, 40)}` : '기준 시각 뒤 기록 없음'} · 기록 .vibe/orch/batches/${b.id}.md`, key: `S13|U43|${b.id}`, ms: since });
    return out;
  },
  // U46 BATCH JOB 이 다음 단계로 넘어가지 않음(개선안 20261203043317_SELF, 2026-12-02 16:55 지적)
  //   ① batch.json 없음 + 시작 조건이 된 요청(after 없음 또는 after 파일 있음, orch-batch.js readyReq 와 같은 조건)이 stepMin(10분) 넘게 시작 안 됨
  //      기준 시각 = 요청 등록, after 파일 생성, 마지막 BATCH JOB 마무리(batch_history.jsonl end) 중 늦은 것
  //   ② phase run 에서 끝난 항목 수(endedN)가 목록 길이와 같은데 마무리(batch.json 지움)가 lastEndMs 뒤 stepMin 넘게 안 됨
  //   멈춤, batchMode false 는 판정하지 않음
  batchStepStall(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out;
    const stepMs = (Number(u.params.stepMin) || 10) * 60000; const mm = ms => Math.round(ms / 60000); const c = batchCtx(); const b = c.b;
    if (!b || !b.id) {
      const q = c.reqs.find(r => r && (!r.after || c.has(r.after))); if (!q) return out;
      let lastEnd = 0; try { for (const l of fs.readFileSync(path.join(c.od, 'batch_history.jsonl'), 'utf8').trim().split('\n').slice(-20)) { try { lastEnd = Math.max(lastEnd, locMs(JSON.parse(l).end)); } catch { /* 깨진 줄 */ } } } catch { /* 기록 없음 */ }
      let fm = 0; if (q.after) { try { fm = fs.statSync(c.abs(q.after)).mtimeMs; } catch { /* 없음 */ } }
      const since = Math.max(locMs(q.at), fm, lastEnd);
      const el = elapsed(x, since, x.now);
      if (since && el.ms > stepMs) out.push({ level: 'fail', what: `BATCH JOB 다음 요청 시작 안 됨 ${mm(el.ms)}분 ${q.id}`, detail: `진행 중 BATCH JOB 없음(batch.json 없음) · 시작 조건이 된 요청 ${q.id} ${String(q.title || '').slice(0, 60)} · 선행 파일 ${q.after || '없음'}${fm ? ` 생성 ${hm(fm)}` : ''} · 등록 ${q.at || '미확인'} · 마지막 마무리 ${lastEnd ? hm(lastEnd) : '기록 없음'} · 기준 ${mm(stepMs)}분${pausedTxt(el.paused)} · 대기 요청 ${c.reqs.length}건`, key: `S13|U46|${q.id}`, ms: since });
      return out;
    }
    if (b.phase !== 'run' || b.paused) return out;
    const order = Array.isArray(b.order) ? b.order : []; const since = Number(b.lastEndMs) || Number(b.runMs) || 0;
    const el = elapsed(x, since, x.now);
    if (order.length && Number(b.endedN) === order.length && since && el.ms > stepMs) out.push({ level: 'fail', what: `BATCH JOB 항목 다 끝났는데 마무리 안 됨 ${mm(el.ms)}분 ${b.id}`, detail: `BATCH JOB ${b.id}${b.req && b.req.title ? ` ${String(b.req.title).slice(0, 60)}` : ''} 단계 run, 끝 ${b.endedN}/${order.length}, 마지막 끝 ${hm(since)}${pausedTxt(el.paused)}, 기준 ${mm(stepMs)}분, 기록 .vibe/orch/batches/${b.id}.md`, key: `S13|U46|${b.id}`, ms: since });
    return out;
  },
  // U47 BATCH JOB 목록 안이 반영에서 되풀이 실패(개선안 20261203043317_SELF, 2026-12-02 20:16 지적: GATE_PASS 판정 안이 19:58, 20:11 두 번 되돌려짐)
  //   최근 24시간 selfcheck.autoapply ok false 가 같은 개선안 id 로 countMin(2)회 이상이고 그 id 가 진행 중 BATCH JOB order(없으면 ids)에 있음 → fail
  //   status pending(준비 확인에서 돌려보냄, 반영 시도 없음)은 세지 않음. 마지막 실패 뒤 같은 id 반영 성공, 지금 반영 완료, 사람 판단 대기면 뺌
  gatePassRepeatFail(u, x) {
    const out = []; const minN = Number(u.params.countMin) || 2; const b = batchCtx().b; if (!b || !b.id) return out;
    const ids = new Set((Array.isArray(b.order) && b.order.length ? b.order : b.ids || []).map(String)); const by = new Map();
    for (const e of x.events) {
      if (e.type !== 'selfcheck.autoapply' || !ids.has(String(e.id)) || x.now - (e.ms || 0) > DAY) continue; const r = by.get(String(e.id)) || { fail: [], okMs: 0, title: '' };
      if (e.ok === true) r.okMs = Math.max(r.okMs, e.ms || 0); else if (e.ok === false && e.status !== 'pending') { r.fail.push(e); r.title = String(e.title || r.title); } by.set(String(e.id), r);
    }
    const byId = id => x.proposals.find(p => p && p.id === id);
    for (const [id, r] of by) {
      if (r.fail.length < minN) continue; const lastF = Math.max(...r.fail.map(e => e.ms || 0)); if (r.okMs > lastF) continue;
      const p = byId(id); if (p && propState.stateOf(p, byId) !== 'open') continue;
      const ls = lineShiftFail(p);
      out.push({ level: 'fail', what: `BATCH JOB 항목 반영 ${r.fail.length}회 실패 ${id}`, detail: `BATCH JOB ${b.id} 목록 항목 ${id} ${r.title.slice(0, 80)} · 실패 ${r.fail.map(e => `${hm(e.ms || 0)} ${e.status || ''}`.trim()).join(', ')}(events.jsonl selfcheck.autoapply) · 실패 뒤 반영 성공 없음 · 지금 상태 ${p ? p.status : '안 없음'}${ls ? ` · 줄 이동 거짓 실패(새로 어긋난 항목 ${ls.n}건 = ${ls.direct ? '반영 전 항목 문장과 대조' : `반영 전 기준 ${ls.n}건`}, 파일:줄만 다름: ${ls.pos.slice(0, 3).join(', ')}${ls.same ? ` · 앞 실패 ${ls.same} 와 같은 항목, 위치만 다름` : ''})` : ''}`, key: `S13|U47|${id}`, ms: lastF, lineShift: !!ls });
    }
    return out;
  },
  // U59 BATCH JOB 요청을 항목이 남은 채 완료로 기록함(개선안 20261204091332_SELF, 2026-12-03 17:45 지적: P4 343건 중 212건 끝, 나머지 실행 중인데 완료로 판정)
  //   ① 최근 24시간 batch_history.jsonl 마무리 줄의 left(마무리 시각에 running, pending 이던 항목)가 1건 이상(left 칸이 없으면 n - ended) → fail
  //      기록 문서(batches/<id>.md)의 마무리 줄 사유가 '사용자 중단'이면 warn(사건 없음). 같은 id 가 여러 번 마무리되면 마지막 줄만 봄
  //   ② 마무리 줄이 있는데 같은 id 의 batch.json 이 남아 있고 끝나지 않은 항목이 1건 이상 → fail. 마무리 뒤 같은 id 로 다시 시작한 것(batch.json at 이 end 보다 늦음)은 뺌
  //   마무리 뒤 일괄로 넘긴 추가 항목(deferred)은 요청 항목이 아니라 세지 않음
  batchPrematureDone(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out; const c = batchCtx(); const b = c.b; const last = new Map();
    let lines = []; try { lines = fs.readFileSync(path.join(c.od, 'batch_history.jsonl'), 'utf8').split('\n'); } catch { /* 기록 없음 */ }
    for (const ln of lines) { if (!ln.trim()) continue; let h; try { h = JSON.parse(ln); } catch { continue; } if (h && h.id && locMs(h.end)) last.set(String(h.id), h); }
    const byId = new Map((x.proposals || []).filter(p => p && p.id).map(p => [String(p.id), p]));
    const states = ids => { const m = {}; for (const id of ids) { const p = byId.get(String(id)); const s = (p && p.status) || '안 없음'; m[s] = (m[s] || 0) + 1; } return Object.entries(m).map(([k, n]) => `${k} ${n}건`).join(', '); };
    for (const h of last.values()) {
      const id = String(h.id); const end = locMs(h.end); const name = `BATCH JOB ${id}${h.title ? ` ${String(h.title).slice(0, 60)}` : ''}`; const md = `.vibe/orch/batches/${id}.md`;
      if (b && String(b.id) === id && locMs(b.at) <= end) {
        const order = (Array.isArray(b.order) && b.order.length ? b.order : b.ids || []).map(String); const open = order.length - (Number(b.endedN) || 0);
        if (open > 0) { out.push({ level: 'fail', what: `BATCH JOB 완료 기록 뒤에도 남은 항목 ${open}건 ${id}`, detail: `${name} · 완료 기록 ${h.end} · batch.json 단계 ${b.phase || '미확인'}, 끝 ${Number(b.endedN) || 0}/${order.length} · 항목 상태 ${states(order)} · 기록 ${md}`, key: `S13|U59|${id}`, ms: end }); continue; }
      }
      if (x.now - end > DAY) continue;
      const left = Array.isArray(h.left) ? h.left.map(String) : []; const n = left.length || Math.max(0, (Number(h.n) || 0) - (Number(h.ended) || 0)); if (!n) continue;
      let why = ''; try { const t = fs.readFileSync(path.join(c.od, 'batches', `${id}.md`), 'utf8').split('\n').filter(l => l.startsWith('마무리 ')).pop() || ''; why = (t.match(/\((사용자 중단 [^)]*|[\d.]+시간 동안 끝난 항목 없음)\)/) || [])[1] || ''; } catch { /* 기록 문서 없음 */ }
      const user = why.startsWith('사용자 중단');
      out.push({ level: user ? 'warn' : 'fail', what: `BATCH JOB ${user ? '사용자 중단' : '완료 기록'} 때 남은 항목 ${n}건 ${id}`, detail: `${name} · 완료 기록 ${h.end}, 끝 ${Number(h.ended) || 0}/${Number(h.n) || 0} · 마무리 사유 ${why || '미확인'}${left.length ? ` · 남은 항목 ${left.slice(0, 5).join(', ')}${left.length > 5 ? ` 외 ${left.length - 5}건` : ''} · 지금 상태 ${states(left)}` : ''} · 기록 ${md}`, key: `S13|U59|${id}`, ms: end });
    }
    return out;
  },
  // U103 GATE 판정 BATCH JOB 이 상세 목록을 다시 만들어 작업을 되풀이함(개선안 20261212093025_SELF, 2026-12-09 10:42 지적: P9 VibeCore 분리 진행 중 상세 완료 → 게이트 → 상세 목록 생성 반복)
  //   기록 = batch_history.jsonl 줄(id, at, end, title, gate, n, left). 제목이 'GATE 판정' 으로 끝나는 줄이 상세 목록을 만든 GATE 판정 BATCH JOB 임
  //   같은 gate 파일의 GATE 판정 줄 중 상세 목록(n 1건 이상)을 다 끝낸(left 0건) 것이 maxRuns(2)번 넘고, 마지막 끝이 winH(24시간) 안이면 올림
  //   gate 파일이 지금도 없으면 fail(되풀이 중), 있으면 warn(되풀이 뒤 통과). 제목은 12-09 전 기록에 다른 단계 이름이 붙어 있어 gate 로 묶음(orch-batch.js gateOwnerTitle)
  batchDetailRegenLoop(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out; const c = batchCtx(); const maxRuns = Number(u.params.maxRuns) || 2; const winMs = (Number(u.params.winH) || 24) * 3600000;
    let lines = []; try { lines = fs.readFileSync(path.join(c.od, 'batch_history.jsonl'), 'utf8').split('\n'); } catch { return out; /* 기록 없음 */ }
    const by = new Map();
    for (const ln of lines) {
      if (!ln.trim()) continue; let h; try { h = JSON.parse(ln); } catch { continue; }
      const g = String((h && h.gate) || '').replace(/\\/g, '/').trim(); if (!g || !/GATE 판정\s*$/.test(String(h.title || ''))) continue;
      const n = Number(h.n) || 0; const left = Array.isArray(h.left) ? h.left.length : 0; const end = locMs(h.end); if (!n || left || !end) continue;
      const a = by.get(g) || []; a.push({ id: String(h.id || ''), at: String(h.at || ''), end, n, title: String(h.title || '') }); by.set(g, a);
    }
    for (const [g, runs] of by) {
      if (runs.length <= maxRuns) continue; runs.sort((a, d) => a.end - d.end); const last = runs[runs.length - 1]; if (x.now - last.end > winMs) continue;
      const has = fs.existsSync(path.join(P().root, g)); const items = runs.reduce((s, r) => s + r.n, 0);
      out.push({ level: has ? 'warn' : 'fail', what: `GATE 판정 BATCH JOB 이 상세 목록을 ${runs.length}번 다시 만들어 작업함(기준 ${maxRuns}번) ${g}`, detail: `${runs.slice(-5).map(r => `${r.at} ~ ${hm(r.end)} ${r.title.slice(0, 50)} 상세 ${r.n}건 끝`).join(' / ')}${runs.length > 5 ? ` 외 ${runs.length - 5}번` : ''}. 상세 합 ${items}건. GATE 파일 ${g} ${has ? '지금 있음' : '지금 없음'}. 기록.vibe/orch/batch_history.jsonl, .vibe/orch/batches/${last.id}.md`, key: `S13|U103|${g}`, ms: last.end });
    }
    return out;
  },
  // U81 BATCH JOB 이 끝난 항목을 다시 반복 수행함(개선안 20261211225900_SELF, 2026-12-05 15:58 지적)
  //   구간 = 지금 batch.json(runMs 또는 ms ~ 지금) + 최근 24시간 batch_history.jsonl 줄(at ~ end). batch_history 에는 항목별 기록이 없어 항목 시작, 끝은 events.jsonl 로 봄
  //   끝 = selfcheck.autoapply ok, status applied. 다시 시작 = 그 뒤 같은 id 의 selfcheck.autoapply, apply.cut
  //   사유 있음 = batch.json retryLog 의 같은 id 기록, 또는 개선안 history 의 되돌림, 재진단, 재시도, 다시 반영 기록이 끝과 다시 시작 사이에 있음 → 뺌
  batchItemRerun(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out; const c = batchCtx(); const b = c.b; const wins = [];
    if (b && b.id) { const ids = new Set([...(Array.isArray(b.order) ? b.order : []), ...(Array.isArray(b.ids) ? b.ids : [])].map(String)); wins.push({ id: String(b.id), from: Number(b.runMs) || Number(b.ms) || locMs(b.at), to: x.now, ids, retry: Array.isArray(b.retryLog) ? b.retryLog : [] }); }
    let lines = []; try { lines = fs.readFileSync(path.join(c.od, 'batch_history.jsonl'), 'utf8').split('\n'); } catch { /* 기록 없음 */ }
    for (const ln of lines) { if (!ln.trim()) continue; let h; try { h = JSON.parse(ln); } catch { continue; } const f = locMs(h && h.at); const t = locMs(h && h.end); if (!h || !h.id || !f || !t || x.now - t > DAY || wins.some(w => w.id === String(h.id))) continue; wins.push({ id: String(h.id), from: f, to: t, ids: null, retry: [] }); }
    const byId = new Map((x.proposals || []).filter(p => p && p.id).map(p => [String(p.id), p]));
    const WHY = /되돌|재진단|재시도|다시 반영|다시 시작/;
    for (const w of wins) {
      const evs = (x.events || []).filter(e => e && e.id && (e.type === 'selfcheck.autoapply' || e.type === 'apply.cut') && (e.ms || 0) >= w.from && (e.ms || 0) <= w.to && (!w.ids || w.ids.has(String(e.id)))).sort((a, d) => a.ms - d.ms);
      const done = new Map();
      for (const e of evs) {
        const id = String(e.id); const d = done.get(id); if (d === -1) continue;
        if (d == null) { if (e.type === 'selfcheck.autoapply' && e.ok && e.status === 'applied') done.set(id, e.ms); continue; }
        const r = w.retry.find(t => t && String(t.id) === id && locMs(t.at) >= d && locMs(t.at) <= e.ms);
        const p = byId.get(id); const hs = ((p && p.history) || []).find(h => h && WHY.test(String(h.what || '')) && locMs(h.at) >= d && locMs(h.at) <= e.ms);
        if (r || hs) { done.delete(id); continue; }
        out.push({ level: 'fail', what: `BATCH JOB 끝난 항목 다시 수행 ${id}`, detail: `BATCH JOB ${w.id} 항목 ${id}${p && p.title ? ` ${String(p.title).slice(0, 60)}` : ''} · 반영 끝 ${hm(d)} · 다시 수행 ${hm(e.ms)} ${e.type}${e.status ? ` ${e.status}` : ''} · 사유 기록 없음(batch.json retryLog, 개선안 history) · 기록 .vibe/orch/batches/${w.id}.md`, key: `S13|U81|${w.id}|${id}`, ms: e.ms });
        done.set(id, -1); // 항목마다 1건만 올림
      }
    }
    return out;
  },
  // U52 BATCH JOB 항목이 반영 전 점검에 오래 머묾(개선안 20261204042623_SELF_2, 2026-12-03 13:49 지적: 133, 160, 185, 191번이 28분 넘게 반영 전 점검)
  //   batch.json 항목에는 단계 칸이 없음. 화면 문구와 같은 조건(orch-batch.js stepOf)으로 개선안 기록을 봄: status approved, 또는 pending 이고 autoTried
  //   시작 시각 = autoMs. approved 는 마지막 승인 줄(history)이 더 늦으면 그 시각. 멈춤 구간(pauses)은 뺌
  //   한 묶음 = 앞 항목과 시작 차이 groupSec(60초) 이하. 1건이면 stepMin(10분), 2건 이상이면 groupMin(8분) 넘을 때 묶음마다 fail 1건
  //   기준 근거 = 개선안 1,871건의 autoMs ~ applyStartMs: 95% 가 421초 이하, 600초 초과 26건(2026-12-13 측정)
  //   검사별 소요 = selfcheck/result.json checks 중 시작 뒤에 잰 것(gate_blocked.jsonl 에는 검사별 소요 칸이 없음)
  preGateSlow(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out; const b = batchCtx().b; if (!b || !b.id || b.phase !== 'run') return out;
    const stepMs = (Number(u.params.stepMin) || 10) * 60000; const groupMs = (Number(u.params.groupMin) || 8) * 60000; const gap = (Number(u.params.groupSec) || 60) * 1000; const mm = ms => Math.floor(ms / 60000);
    const no = new Map(); for (const id of [...(Array.isArray(b.order) ? b.order : []), ...(Array.isArray(b.ids) ? b.ids : [])].map(String)) if (!no.has(id)) no.set(id, no.size + 1);
    const okMs = p => (p.history || []).filter(h => h && /^(승인|대기한 승인으로 반영 시작)$/.test(String(h.what || ''))).reduce((m, h) => Math.max(m, locMs(h.at)), 0);
    const rows = (x.proposals || []).filter(p => p && no.has(String(p.id)) && (p.status === 'approved' || (p.status === 'pending' && p.autoTried)))
      .map(p => ({ p, since: Math.max(Number(p.autoMs) || 0, p.status === 'approved' ? okMs(p) : 0) })).filter(r => r.since > 0).sort((a, c) => a.since - c.since);
    const groups = []; for (const r of rows) { const g = groups[groups.length - 1]; if (g && r.since - g[g.length - 1].since <= gap) g.push(r); else groups.push([r]); }
    for (const g of groups) {
      const since = g[0].since; const { ms: wait, paused: slept } = elapsed(x, since, x.now); const lim = g.length > 1 ? groupMs : stepMs; if (wait <= lim) continue;
      const rel = slotLedger(x.events, x.now).pidAt.slice(1).map(v => v[0]).filter(t => t > since);
      const runs = x.events.filter(e => e.type === 'selfcheck' && (e.ms || 0) > since).slice(-3).map(e => `${hm(e.ms)} ${String(e.why || '').slice(0, 30)} ${Number(e.sec) || 0}초`);
      const rj = readJson(path.join(P().vibeDir, 'orch', 'selfcheck', 'result.json'), null);
      const per = Object.entries((rj && rj.checks) || {}).map(([k, c]) => ({ k, ms: Number(c && c.ms) || 0, at: locMs(c && c.at) })).filter(c => c.ms > 0 && c.at >= since).sort((a, c) => c.ms - a.ms).slice(0, 3);
      out.push({ level: 'fail', what: `BATCH JOB 항목 ${g.length}건 반영 전 점검 ${mm(wait)}분째(기준 ${mm(lim)}분) ${b.id}`, detail: `시작 ${hm(since)}${slept ? `, 멈춤 ${mm(slept)}분 뺌` : ''} · 항목 ${g.slice(0, 5).map(r => `${no.get(String(r.p.id))}번 ${r.p.id}(${r.p.status}) ${String(r.p.title || '').slice(0, 40)}`).join(', ')}${g.length > 5 ? ` 외 ${g.length - 5}건` : ''} · 시작 뒤 창 다시 로드 ${rel.length ? rel.slice(-3).map(t => hm(t)).join(', ') : '기록 없음'} · 자가진단 ${runs.length ? runs.join(', ') : '시작 뒤 기록 없음'} · 검사별 소요 상위 ${per.length ? per.map(c => `${c.k} ${Math.round(c.ms / 100) / 10}초`).join(', ') : '시작 뒤 기록 없음'} · 기록 .vibe/orch/batches/${b.id}.md`, key: `S13|U52|${b.id}|${since}`, ms: since });
    }
    return out;
  },
  // U79, U80 BATCH JOB 에서 같은 작업이 되풀이 실행됨, 완료한 항목이 다시 대기에 보임(개선안 20261214000610_SELF, 2026-12-05 09:49, 10:25 지적: 팩 안 7건이 00:04 ~ 09:44 에 반영, 되돌림을 26~30번 되풀이)
  //   진행 중 BATCH JOB 목록(order, ids) 안에서 완료 기록(events.jsonl selfcheck.autoapply ok true, status applied)이 있는 항목 id 가 그 뒤에
  //     ① 다시 시작(apply.start 의 wave = 항목 id) 또는 다시 반영 끝(selfcheck.autoapply)으로 기록됨(최근 24시간) ② 지금 대기, 실행 상태(pending, approved, applying) → fail
  //   batch.json 에는 항목별 상태 칸이 없어 지금 상태는 개선안 기록으로 봄. BATCH JOB 시작 전 기록은 세지 않음. 묶음 끝 게이트 되돌림도 되풀이로 세고 사유를 적음
  //   묶음 되돌림 1번에 여러 항목이 같이 걸리므로 BATCH JOB 마다 1건. key 는 u.id 를 쓰지 않고 S13|U79|<BATCH JOB> 로 고정해 U79, U80 결과가 1건으로 합쳐짐(check() 같은 key 1건)
  //   U81 batchItemRerun 은 사유(되돌림, 재시도) 있는 다시 시작을 빼고, 이 감지기는 사유와 상관없이 완료 뒤 다시 시작, 대기를 셈
  batchItemRepeat(u, x) {
    const out = []; if (x.cfg.batchMode === false) return out; const b = batchCtx().b; if (!b || !b.id) return out;
    const no = new Map(); for (const id of [...(Array.isArray(b.order) ? b.order : []), ...(Array.isArray(b.ids) ? b.ids : [])].map(String)) if (!no.has(id)) no.set(id, no.size + 1);
    const t0 = Number(b.ms) || locMs(b.at); const by = new Map();
    for (const e of x.events) {
      const end = e.type === 'selfcheck.autoapply'; if (!end && e.type !== 'apply.start') continue;
      const id = String((end ? e.id : e.wave) || ''); const ms = Number(e.ms) || 0; if (!no.has(id) || ms < t0) continue;
      const r = by.get(id) || { done: 0, starts: [], ends: [] }; by.set(id, r);
      if (r.done && ms > r.done) (end ? r.ends : r.starts).push(ms); else if (!r.done && end && e.ok === true && e.status === 'applied') r.done = ms;
    }
    const rows = [];
    for (const [id, r] of by) {
      if (!r.done) continue; const p = (x.proposals || []).find(q => q && String(q.id) === id); const open = !!p && /^(pending|approved|applying)$/.test(p.status || '');
      const last = Math.max(0, ...r.starts, ...r.ends); if (!open && (!last || x.now - last > DAY)) continue;
      const back = ((p && p.history) || []).filter(h => h && locMs(h.at) >= r.done - 1000 && /되돌림|다시 대기|게이트에서 새로 어긋남/.test(String(h.what || '')));
      rows.push({ id, r, p, last: last || r.done, n: Math.max(r.starts.length, r.ends.length), back });
    }
    if (!rows.length) return out; rows.sort((a, c) => c.n - a.n || c.last - a.last);
    const line = w => `${no.get(w.id)}번 ${w.id} ${String((w.p && w.p.title) || '').slice(0, 40)} 첫 완료 ${hm(w.r.done)}, 뒤 시작 ${w.r.starts.length}번, 반영 끝 ${w.r.ends.length}번, 지금 ${w.p ? w.p.status : '안 없음'}, 사유 ${w.back.length ? `${w.back.length}번 ${String(w.back[w.back.length - 1].what).slice(0, 80)}` : '기록 없음'}`;
    out.push({ level: 'fail', what: `BATCH JOB 완료 항목 ${rows.length}건 다시 시작 또는 대기 ${b.id}`, detail: `${rows.slice(0, 5).map(line).join(' · ')}${rows.length > 5 ? ` 외 ${rows.length - 5}건` : ''} · 기록 .vibe/orch/batches/${b.id}.md, events.jsonl`, key: `S13|U79|${b.id}`, ms: Math.max(...rows.map(w => w.last)) });
    return out;
  },
  // U45 BATCH JOB 병렬 동시 수보다 적게 실행됨(개선안 20261202165313_SELF, 2026-12-02 15:55 지적: 리로드 뒤 병렬 3건이 바로 시작되지 않음)
  //   batch.json phase run, 멈춤, 마무리 요청 아님, batch_opts.json par = N(2 이상)
  //   같이 할 수 있는 수 = 반영 중(applying) 항목 + 남은 pending 항목 중 대상 파일이 겹치지 않고 앞 차례가 끝난 것(orch-batch.js group, joinable 과 같은 조건, N 까지)
  //   반영 중 1건 이상, 같이 할 수 있는 수가 2 이상이고 반영 중 수보다 큰 상태가 graceMin(2분) 넘게 이어짐 → fail. 반영 중 0건 정체는 U43 이 봄(2026-12-16 개선안 20261216000441_INC)
  //   막은 원인 = 그 사이 자가진단 기록(events.jsonl selfcheck, 끝 시각 - sec), 지금 CPU와 여유 메모리(orch-state load), 대기 사유(waitNote), 대기 요청 수(batch_requests.json)
  batchParallelUnderrun(u, x) {
    const out = []; const c = batchCtx(); const b = c.b; const graceMs = (Number(u.params.graceMin) || 2) * 60000; const mm = ms => Math.round(ms / 60000);
    if (x.cfg.batchMode === false || !b || !b.id || b.phase !== 'run' || b.paused || b.closeAsked) { delete x.state.u45; return out; }
    const N = (() => { const n = Number((readJson(path.join(c.od, 'batch_opts.json'), {}) || {}).par) || 1; return n >= 2 ? Math.min(10, Math.floor(n)) : 1; })();
    const order = (Array.isArray(b.order) ? b.order : []).map(String); if (N < 2 || !order.length || !b.deps) { delete x.state.u45; return out; }
    const bt = mod('orch-batch'); const byId = new Map((x.proposals || []).filter(p => p && p.id).map(p => [String(p.id), p])); const get = id => byId.get(String(id));
    const noPar = p => { if (bt && typeof bt.noPar === 'function') { try { return bt.noPar(p); } catch { /* 종전 판정 */ } } return (p && (p.targets || []).length) ? '' : '대상 없음'; };
    const done = id => { if (bt && typeof bt.depDone === 'function') { try { return bt.depDone(id, get); } catch { /* 종전 판정 */ } } const p = get(id); return !p || /^(applied|rejected|planned)$/.test(p.status || ''); };
    const SH = /^doc\/verify\/_(?:engine_master|checker_defects)\.md$|\/changelog\.md$|\/worklog\.md$/;
    const tg = p => { const add = new Set((p.testsAdded || []).map(String)); return (p.targets || []).filter(t => !add.has(String(t))).map(t => String(t).replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase()).filter(f => f && !SH.test(f)); };
    const ids = new Set(order); const dps = id => (b.deps && Array.isArray(b.deps[id]) ? b.deps[id].map(String) : []);
    // 2026-12-15 개선안 20261215024507_INC: 반영 차례 판정(orch-batch standable)을 같이 써서 park, userHold, 원인 안 대기 안을 세지 않음. 함수가 없으면(창 다시 로드 전) park, userHold, autoTried 만 거름
    const stand = p => { if (bt && typeof bt.standable === 'function') { try { return bt.standable(p, { get, now: x.now }); } catch (e) { errlog.note('orch-usercheck', 'u45stand', e); } } return !(p.park || p.userHold || p.autoTried); };
    const run = order.map(get).filter(p => p && p.status === 'applying');
    let can = run.length; const pick = [];
    if (!run.some(p => noPar(p))) {
      const used = new Set(run.flatMap(tg));
      for (const id of order) {
        const p = get(id); if (can >= N) break; if (!p || p.status !== 'pending' || !stand(p)) continue;
        if (dps(id).some(d => ids.has(d) && !done(d)) || [...run, ...pick].some(q => dps(String(q.id)).includes(id))) continue;
        if (noPar(p)) { if (!can) { can = 1; pick.push(p); break; } continue; }
        const t = tg(p); if (t.some(f => used.has(f))) continue; if (bt && typeof bt.coreClash === 'function' && bt.coreClash(p, [...run, ...pick])) continue; /* 2026-12-10 반영 경로, 공용 파일 안은 묶음에 1건 */ pick.push(p); can++; t.forEach(f => used.add(f));
      }
    }
    // 2026-12-16 개선안 20261216000441_INC: 반영 중 0건 정체는 U43 이 봄. U45 는 반영 중 1건 이상이면서 같이 할 수 있는 수보다 적을 때만 판정함
    if (run.length === 0 || can < 2 || run.length >= Math.min(N, can)) { delete x.state.u45; return out; }
    let st = x.state.u45; if (!st || st.id !== b.id) st = x.state.u45 = { id: b.id, since: x.now };
    const el = elapsed(x, st.since, x.now); if (el.ms <= graceMs) return out;
    const sc = x.events.filter(e => e.type === 'selfcheck' && (e.ms || 0) >= st.since).map(e => `${hm((e.ms || 0) - (Number(e.sec) || 0) * 1000)}~${hm(e.ms || 0)} ${String(e.why || '').slice(0, 30)}`);
    let load = ''; try { const s = mod('orch-state'); const l = s && typeof s.load === 'function' ? s.load() : null; if (l) load = `CPU ${l.cpu}%, 여유 메모리 ${l.memFreeMB}MB`; } catch (e) { errlog.note('orch-usercheck', 'u45load', e); }
    const waits = pick.map(p => String(p.waitNote || '').trim() ? `${p.id} ${String(p.waitNote).slice(0, 60)}` : '').filter(Boolean);
    out.push({ level: 'fail', what: `BATCH JOB 병렬 ${run.length}/${Math.min(N, can)}건 실행 ${mm(el.ms)}분 ${b.id}`, detail: `BATCH JOB ${b.id}${b.req && b.req.title ? ` ${String(b.req.title).slice(0, 60)}` : ''} 단계 run, 동시 수 ${N}, 반영 중 ${run.length}건${run.length ? `(${run.map(p => p.id).join(', ')})` : ''}, 시작할 수 있는 항목 ${pick.map(p => p.id).join(', ').slice(0, 200)} · ${mm(el.ms)}분째(기준 ${mm(graceMs)}분)${pausedTxt(el.paused)} · 자가진단 ${sc.length ? sc.slice(-3).join(', ') : '그 사이 기록 없음'} · 부하 ${load || '미확인'} · 대기 사유 ${waits.length ? waits.join(', ').slice(0, 200) : '기록 없음'} · 대기 요청 ${c.reqs.length}건 · 기록 .vibe/orch/batches/${b.id}.md`, key: `S13|U45|${b.id}`, ms: st.since });
    return out;
  },
  // U42 VMW 작업이 앞 단계 산출물 없이 시작돼 측정 뒤 실패(개선안 20261202145103_SELF, 2026-12-02 14:04 지적: SSP0046 CheckList 전체기능 재점검 J20261202_135855 이 원장 없이 213초 측정 뒤 exit 7)
  //   최근 24시간 job.item.end status fail 이고 why 또는 같은 화면 incident sig(작업 시작 ~ 끝 + 1분)에 앞 단계 산출물 부재 문구(PREREQ_RE)가 있음 → fail
  //   선행 확인 없이 쓴 시간 = 같은 작업, 화면의 step.sub.end ms_run 합(없으면 job.item.end ms_run). 같은 작업, 화면은 1건(key S13|U42|<작업>|<화면>)
  prereqMissingRun(u, x) {
    const out = []; const ev = x.events || []; const sm = s => String(s || '').toUpperCase(); const sec = ms => Math.round((Number(ms) || 0) / 1000);
    for (const e of ev) {
      if (e.type !== 'job.item.end' || e.status !== 'fail' || !e.job || x.now - (e.ms || 0) > DAY) continue;
      const scr = sm(e.screen); const mine = w => w.job === e.job && sm(w.screen) === scr;
      const st = ev.filter(w => w.type === 'job.item.start' && mine(w) && (w.ms || 0) <= (e.ms || 0)).pop(); const t0 = st ? st.ms || 0 : (e.ms || 0) - (Number(e.ms_run) || 0);
      const inc = ev.filter(w => w.type === 'incident' && sm(w.screen) === scr && (w.ms || 0) >= t0 && (w.ms || 0) <= (e.ms || 0) + 60000 && PREREQ_RE.test(String(w.sig || '')));
      const why = String(e.why || ''); if (!PREREQ_RE.test(why) && !inc.length) continue;
      const subs = ev.filter(w => w.type === 'step.sub.end' && mine(w) && (w.ms || 0) >= t0 && (w.ms || 0) <= (e.ms || 0));
      const used = subs.length ? subs.reduce((s, w) => s + (Number(w.ms_run) || 0), 0) : Number(e.ms_run) || 0;
      const msg = (PREREQ_RE.test(why) ? why : String(inc[0].sig)).replace(/\s+/g, ' ').slice(0, 160);
      out.push({ level: 'fail', what: `앞 단계 산출물 없이 시작한 작업 ${e.screen || '-'} ${sec(used)}초 뒤 실패`, detail: `${e.job} ${e.label || ''} ${e.screen || '-'} 시작 ${hm(t0)} 실패 ${hm(e.ms || 0)} · 사유 ${msg} · 선행 확인 없이 쓴 시간 ${sec(used)}초(${subs.length ? `step.sub.end ${subs.map(w => `${String(w.name || '').slice(0, 40)} ${sec(w.ms_run)}초`).join(', ')}` : 'job.item.end ms_run'}) · 사건 ${inc.length ? inc.map(w => w.id || '-').join(', ') : '없음'}(events.jsonl)`, key: `S13|${u.id}|${e.job}|${scr}`, ms: e.ms || 0 });
    }
    return out;
  },
  // U39 VMW 같은 업무, 같은 화면이 두 번 실행됨(개선안 20261201084318_SELF, 2026-12-01 07:38 지적: J20261201_065730 06:57:31, J20261201_065734 06:57:34)
  //   job.item.start 의 (label, screen)이 같고 job 이 다른 쌍에서 뒤 작업의 job.start 가 앞 작업 job.start 뒤이고 앞 작업 그 화면의 끝보다 앞 → fail
  //   앞 작업 그 화면의 끝 = job.item.end, 없으면 작업 종료(job.end), 중지(user.stop), 삭제(job.delete) 중 이른 시각, 다 없으면 실행 중(끝 없음)
  //   뒤 작업이 앞 작업을 기다렸다가 차례로 돈 때도 셈. 같은 job 의 재시도(try 2 이상)는 제외. 뒤 작업 시작이 24시간 안인 쌍만. 같은 작업 쌍은 1건(key S13|U39|<앞>|<뒤>)
  duplicateJobRun(u, x) {
    const out = []; const ev = x.events || []; const sm = s => String(s || '').toUpperCase();
    const jobs = new Map(); const J = id => { let j = jobs.get(id); if (!j) { j = { id, startMs: 0, endMs: 0, label: '', items: new Map() }; jobs.set(id, j); } return j; };
    for (const e of ev) {
      if (!e || !e.job) continue; const ms = Number(e.ms) || 0;
      if (e.type === 'job.start') { const j = J(e.job); if (!j.startMs || ms < j.startMs) j.startMs = ms; if (e.label) j.label = String(e.label); }
      else if (e.type === 'job.item.start') {
        if (Number(e.try) >= 2 || !e.screen) continue; const j = J(e.job); const s = sm(e.screen); const it = j.items.get(s);
        if (!it) j.items.set(s, { label: String(e.label || j.label || ''), startMs: ms, endMs: 0 }); else if (ms < it.startMs) it.startMs = ms;
      } else if (e.type === 'job.item.end') { const it = J(e.job).items.get(sm(e.screen)); if (it && ms >= it.startMs && (!it.endMs || ms < it.endMs)) it.endMs = ms; }
      else if (e.type === 'job.end' || e.type === 'user.stop' || e.type === 'job.delete') { const j = J(e.job); if (!j.endMs || ms < j.endMs) j.endMs = ms; }
    }
    const list = [...jobs.values()].filter(j => j.items.size).map(j => { if (!j.startMs) j.startMs = Math.min(...[...j.items.values()].map(i => i.startMs)); return j; }).sort((a, b) => a.startMs - b.startMs);
    for (let bi = 0; bi < list.length; bi++) {
      const b = list[bi]; if (x.now - b.startMs > DAY) continue; const hits = [];
      for (let ai = 0; ai < bi; ai++) {
        const a = list[ai]; if (a.id === b.id || !(b.startMs > a.startMs)) continue; hits.length = 0;
        for (const [s, bt] of b.items) {
          const at = a.items.get(s); if (!at || at.label !== bt.label) continue;
          const aEnd = at.endMs || a.endMs || Infinity; if (b.startMs >= aEnd) continue;
          hits.push(`${s}(앞 작업 ${hm(at.startMs)}~${Number.isFinite(aEnd) ? hm(aEnd) : '실행 중'}${at.endMs ? '' : a.endMs ? ' 작업 끝' : ''}, 뒤 작업 화면 시작 ${hm(bt.startMs)}${bt.startMs >= aEnd ? ' 차례 대기 뒤' : ''})`);
        }
        if (!hits.length) continue; const lb = b.items.values().next().value.label || b.label;
        out.push({ level: 'fail', what: `VMW 같은 업무, 같은 화면 두 번 실행 ${hits.length}화면 ${a.id}, ${b.id}`, detail: `업무 '${lb}' 앞 작업 ${a.id} 시작 ${hm(a.startMs)}, 뒤 작업 ${b.id} 시작 ${hm(b.startMs)}(${Math.round((b.startMs - a.startMs) / 1000)}초 뒤) · 겹친 화면 ${hits.join(', ').slice(0, 400)} · 기록 events.jsonl job.start, job.item.start, job.item.end`, key: `S13|${u.id}|${a.id}|${b.id}`, ms: b.startMs });
      }
    }
    return out;
  },
  // U48 사용자가 실행하지 않은 VMW CheckList 작업이 진행 중으로 보이고 누가 왜 띄웠는지 알 수 없음(개선안 20261203112018_SELF, 2026-12-03 08:52 지적)
  //   실행 중 작업 = 24시간 안 마지막 job.start 뒤 job.end, job.delete, job.autodelete, user.stop 없음. 시작 주체 근거(하나라도 있으면 통과):
  //   ① job.start 의 by, origin, startedBy, trigger 칸 ② 같은 작업 job.request(rerun, resume) 또는 job.item.requeue 가 시작 전 120초 안 ③ 같은 작업 chain.resume 이 시작 전 120초 안
  //   근거 없음 = fail. 작업 ID 없는 job.item.start(실행 중) = fail. procs.jsonl 의 시작 뒤 120초 안 workbench, job-runner, chain-runner 프로세스 PID 를 근거에 붙임
  jobOriginMissing(u, x) {
    const out = []; const ev = x.events || []; const win = (u.params.originWinSec || 120) * 1000;
    const ORIGIN = ['by', 'origin', 'startedBy', 'trigger']; const ENDS = new Set(['job.end', 'job.delete', 'job.autodelete', 'user.stop']);
    const last = new Map(); const ended = new Map();
    for (const e of ev) {
      if (!e) continue; const ms = Number(e.ms) || 0;
      if (e.type === 'job.start' && e.job) { const p = last.get(e.job); if (!p || ms >= (Number(p.ms) || 0)) last.set(e.job, e); }
      else if (ENDS.has(e.type) && e.job) { if (ms > (ended.get(e.job) || 0)) ended.set(e.job, ms); }
    }
    const procs = (() => { try { return opts.procs ? opts.procs() : procTail(); } catch (e) { errlog.note('orch-usercheck', 'procs', e); return []; } })();
    const pidsAfter = t => procs.filter(p => p && p.ev === 'start' && /^(workbench|job-runner|chain-runner)$/.test(String(p.mod || '')) && (Number(p.ms) || 0) >= t && (Number(p.ms) || 0) <= t + win).map(p => p.pid);
    for (const [id, s] of last) {
      const t = Number(s.ms) || 0; if (!t || x.now - t > DAY || (ended.get(id) || 0) >= t) continue;
      const own = ORIGIN.map(k => s[k]).find(v => String(v || '').trim()); if (own) continue;
      const near = ev.find(e => e && e.job === id && (Number(e.ms) || 0) <= t && t - (Number(e.ms) || 0) <= win && ((e.type === 'job.request' && /^(rerun|resume)$/.test(String(e.action || ''))) || e.type === 'job.item.requeue' || e.type === 'chain.resume'));
      if (near) continue;
      const pids = pidsAfter(t);
      out.push({ level: 'fail', what: `VMW 작업 ${id} 시작 주체 기록 없음(실행 중)`, detail: `업무 '${s.label || '-'}' 시작 ${hm(t)} · job.start 칸 ${ORIGIN.join(', ')} 없음 · 시작 전 ${win / 1000}초 안 같은 작업 job.request(rerun, resume), job.item.requeue, chain.resume 없음 · 시작 뒤 프로세스 ${pids.length ? `PID ${pids.join(', ')}` : '없음'}(procs.jsonl) · 기록 events.jsonl`, key: `S13|${u.id}|${id}|${t}`, ms: t });
    }
    const itemEnd = new Map(); for (const e of ev) if (e && e.type === 'job.item.end') itemEnd.set(String(e.screen || '').toUpperCase(), Math.max(itemEnd.get(String(e.screen || '').toUpperCase()) || 0, Number(e.ms) || 0));
    for (const e of ev) {
      if (!e || e.type !== 'job.item.start' || String(e.job || '').trim()) continue; const t = Number(e.ms) || 0; const scr = String(e.screen || '').toUpperCase();
      if (!t || x.now - t > DAY || (itemEnd.get(scr) || 0) >= t) continue;
      out.push({ level: 'fail', what: `작업 ID 없는 VMW 실행 ${scr || '-'}`, detail: `job.item.start ${hm(t)} 업무 '${e.label || '-'}' 작업 ID 빈 값. 같은 화면 job.item.end 없음(실행 중). 기록 events.jsonl`, key: `S13|${u.id}|nojob|${scr}|${t}`, ms: t });
    }
    return out;
  },
  // U49 개선안 반영 게이트 소요가 김(개선안 20261203112020_SELF, 2026-12-03 11:00 지적 '게이트 시간이 너무 길어요'. 그때 게이트 10:15~11:02 4회 572.7~632.4초, selfcheck/history.jsonl)
  //   기록 = events.jsonl type selfcheck, why '개선안 반영 게이트'로 시작(orch-selfcheck run() 끝 줄: ms 끝 시각, sec 소요, ran, propId, restaleNo, staleWhy)
  //   게이트 1회 = 같은 propId 회차 중 앞 회차 끝과 다음 회차 시작(ms - sec) 간격이 gapSec(기본 60) 이하인 묶음(S1, S4 → S1, S2, S4 → 다시 잼)
  //   이어짐 조건(개선안 20261213100521_INC) = restaleNo > 0, why 에 '다시 잼' 있음, 묶음 마지막 회차 ran 에 S2 없음 가운데 하나. 없으면 새 게이트로 셈
  //     실례 2026-12-13 08:47 반영 전 195초, 08:51 반영 뒤 187초(같은 propId, 간격 42초)가 425초 1회로 합쳐졌음
  //   판정 = 24시간 안 묶음의 첫 시작 ~ 마지막 끝이 maxSec(기본 300) 넘으면 fail. 검사별 소요 상위 3개 출처(개선안 20261213104817_SELF)
  //     ① 묶음 회차 events.jsonl selfcheck 줄의 msBy(그 회차에 잰 검사별 ms)를 검사별로 더함 ② msBy 가 하나도 없으면 selfcheck/result.json checks[id].ms 중 그 구간에 잰 것 ③ 둘 다 없으면 기록 없음 표시
  //   게이트 직전 waitIdle(실행 중 점검 기다림) 시간은 기록이 없어 묶음 소요에 들어가지 않음
  //   검사 밖 소요(개선안 20261217181131_INC) = msBy 있는 회차 sec 합 - msBy 합. 회차 줄 gapBy 가 있으면 사본, VM 밖 변경 시험, 보류 확인 초를 붙임
  gateDurationLong(u, x) {
    const out = []; const maxMs = (Number(u.params.maxSec) || 300) * 1000; const gap = (Number(u.params.gapSec) || 60) * 1000;
    const rows = (x.events || []).filter(e => e && e.type === 'selfcheck' && /^개선안 반영 게이트/.test(String(e.why || '')) && Number(e.ms) > 0 && x.now - Number(e.ms) <= DAY)
      .map(e => ({ e, end: Number(e.ms), start: Number(e.ms) - (Number(e.sec) || 0) * 1000, pid: String(e.propId || '') })).sort((a, b) => a.start - b.start);
    const groups = []; const open = new Map();
    const cont = (g, r) => Number(r.e.restaleNo) > 0 || /다시 잼/.test(String(r.e.why || '')) || !(g.rows[g.rows.length - 1].e.ran || []).includes('S2');
    for (const r of rows) { const g = open.get(r.pid); if (g && r.start - g.end <= gap && cont(g, r)) { g.rows.push(r); g.end = Math.max(g.end, r.end); } else { const n = { pid: r.pid, start: r.start, end: r.end, rows: [r] }; groups.push(n); open.set(r.pid, n); } }
    const T = s => Date.parse(/T/.test(String(s || '')) ? s : String(s || '').replace(' ', 'T'));
    const rj = readJson(path.join(P().vibeDir, 'orch', 'selfcheck', 'result.json'), null); const chks = (rj && rj.checks) || {};
    for (const g of groups) {
      const dur = g.end - g.start; if (dur <= maxMs) continue;
      const sum = {}; for (const r of g.rows) { const mb = r.e.msBy; if (mb && typeof mb === 'object') for (const [k, v] of Object.entries(mb)) { const n = Number(v); if (Number.isFinite(n) && n > 0) sum[k] = (sum[k] || 0) + n; } }
      const fromEv = Object.keys(sum).length > 0;
      const per = fromEv ? Object.entries(sum).map(([k, ms]) => ({ k, ms })).sort((a, b) => b.ms - a.ms).slice(0, 3)
        : Object.entries(chks).map(([k, c]) => ({ k, ms: Number(c && c.ms) || 0, at: T(c && c.at) })).filter(c => c.ms > 0 && Number.isFinite(c.at) && c.at >= g.start - 1000 && c.at <= g.end + 1000).sort((a, b) => b.ms - a.ms).slice(0, 3);
      const top = per.length ? `검사별 소요 상위 ${per.map(c => `${c.k} ${Math.round(c.ms / 100) / 10}초`).join(', ')}(${fromEv ? 'events.jsonl msBy' : 'selfcheck/result.json'})` : '검사별 소요 기록 없음(selfcheck/result.json 이 뒤 점검으로 바뀜, 회차 기록에 검사별 소요 칸 없음)';
      const runs = g.rows.map(r => `${hm(r.end)} ${(r.e.ran || []).join(',')} ${r.e.sec}초${r.e.restaleNo ? ` 다시 잼 ${r.e.restaleNo}` : ''}${r.e.staleWhy ? `(${String(r.e.staleWhy).slice(0, 80)})` : ''}`).join(' · ');
      // 개선안 20261217181131_INC: 검사 밖 N초 = msBy 있는 회차의 sec 합 - msBy 합. 구간은 회차 줄 gapBy(freeze 사본, extPatch VM 밖 변경 시험, holds 보류 확인) 합. gapBy 없는 옛 줄은 구간 기록 없음
      const sec1 = ms => Math.round(ms / 100) / 10; let gapTxt = '';
      if (fromEv) {
        const mr = g.rows.filter(r => r.e.msBy && typeof r.e.msBy === 'object'); const numSum = o => Object.values(o || {}).reduce((a, v) => a + (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0), 0);
        const outMs = Math.max(0, mr.reduce((a, r) => a + (Number(r.e.sec) || 0) * 1000 - numSum(r.e.msBy), 0));
        const gr = mr.filter(r => r.e.gapBy && typeof r.e.gapBy === 'object');
        if (!gr.length) gapTxt = `검사 밖 ${sec1(outMs)}초(구간 기록 없음)`;
        else { const gs = { freeze: 0, extPatch: 0, holds: 0 }; for (const r of gr) for (const k of Object.keys(gs)) { const n = Number(r.e.gapBy[k]); if (Number.isFinite(n) && n > 0) gs[k] += n; }
          const rest = outMs - gs.freeze - gs.extPatch - gs.holds;
          gapTxt = `검사 밖 ${sec1(outMs)}초(사본 ${sec1(gs.freeze)}초, VM 밖 변경 시험 ${sec1(gs.extPatch)}초, 보류 확인 ${sec1(gs.holds)}초${rest >= 5000 ? `, 구간 기록 밖 ${sec1(rest)}초` : ''})`; }
      }
      out.push({ level: 'fail', what: `개선안 반영 게이트 ${Math.round(dur / 1000)}초(기준 ${maxMs / 1000}초) ${g.pid || '안 id 없음'}`, detail: `${hm(g.start)}~${hm(g.end)} 회차 ${g.rows.length}개: ${runs} · ${top}${gapTxt ? ` · ${gapTxt}` : ''} · 기록 events.jsonl selfcheck`.slice(0, 700), key: `S13|${u.id}|${g.pid}|${Math.round(g.start)}`, ms: g.end });
    }
    return out;
  },
  // U111 BATCH JOB 소요가 김(개선안 20261213094940_SELF, 2026-12-11 11:31 지적 'batch job 시간이 너무 많이 소요됩니다')
  //   대상 = batch.json order 의 항목. 걸린 시간 = batch_slow_state.json spent(초) + 지금 시도 중(approved, applying)이고 아직 안 센 시도면 autoMs 부터 지금까지(orch-slow.js spentSec 와 같은 계산)
  //   기준 = params.limitMin, 없으면 orch.batchSlowMin(기본 30분). 0 이면 끔
  //   걸린 시간이 기준을 넘었는데 보류 목록(batch_slow.json 의 released 아닌 행)에도 없고 park group slow* 도 아니면 fail
  //   구간 = 게이트(events.jsonl selfcheck why '개선안 반영 게이트', propId 같은 회차 sec 합), 대기(propId 같은 type *wait* 줄의 sec 또는 ms_run 합),
  //     PC 절전(지금 시도 구간의 멈춤, elapsed), AI(걸린 시간 - 나머지, 0 미만이면 0). 가장 긴 구간을 사유로 적음. 같은 BATCH JOB, 같은 항목은 1건(key S13|U111|<묶음>|<안>)
  batchItemLong(u, x) {
    const out = []; const c = batchCtx(); const b = c.b; if (!b || !b.id) return out;
    const lim = Number(u.params.limitMin != null ? u.params.limitMin : (x.cfg.batchSlowMin != null ? x.cfg.batchSlowMin : 30)) * 60; if (!(lim > 0)) return out;
    const st = readJson(path.join(c.od, 'batch_slow_state.json'), {}) || {}; const sl = readJson(path.join(c.od, 'batch_slow.json'), []);
    const parked = new Set((Array.isArray(sl) ? sl : []).filter(r => r && r.id && !r.released).map(r => String(r.id)));
    const byId = new Map((x.proposals || []).filter(p => p && p.id).map(p => [String(p.id), p])); const ev = x.events || [];
    const mn = s => `${Math.floor(s / 60)}분 ${Math.round(s % 60)}초`;
    for (const id of (Array.isArray(b.order) ? b.order : []).map(String)) {
      const p = byId.get(id); if (!p || /^(rejected|planned)$/.test(p.status || '')) continue;
      if (parked.has(id) || (p.park && /^slow/.test(String(p.park.group || '')))) continue;
      const r = st[id] || {}; const act = /^(approved|applying)$/.test(p.status || '') && Number(p.autoMs) > 0 && r.counted !== Number(p.autoMs);
      const spent = (Number(r.spent) || 0) + (act ? Math.max(0, (x.now - Number(p.autoMs)) / 1000) : 0); if (spent <= lim) continue;
      const gate = ev.filter(e => e && e.type === 'selfcheck' && String(e.propId || '') === id && /^개선안 반영 게이트/.test(String(e.why || ''))).reduce((n, e) => n + (Number(e.sec) || 0), 0);
      const wait = ev.filter(e => e && String(e.propId || '') === id && /wait/i.test(String(e.type || ''))).reduce((n, e) => n + (Number(e.sec) || (Number(e.ms_run) || 0) / 1000), 0);
      const sleep = act ? elapsed(x, Number(p.autoMs), x.now).paused / 1000 : 0;
      const seg = [['게이트', gate], ['대기', wait], ['PC 절전', sleep]]; seg.unshift(['AI', Math.max(0, spent - gate - wait - sleep)]);
      const top = seg.slice().sort((a, z) => z[1] - a[1])[0];
      out.push({ level: 'fail', what: `BATCH JOB 항목 ${id} 반영 시도 ${mn(spent)}(기준 ${Math.round(lim / 60)}분) 보류 목록 없음`, detail: `BATCH JOB ${b.id} 항목 ${id} ${String(p.title || '').slice(0, 60)} 상태 ${p.status || '-'} · 구간 ${seg.map(([k, s]) => `${k} ${mn(s)}`).join(', ')} · 가장 긴 구간 ${top[0]} ${mn(top[1])} · 보류 목록 .vibe/orch/batch_slow.json 에 없음 · 기록 batch_slow_state.json spent ${Math.round(Number(r.spent) || 0)}초${act ? `, 지금 시도 ${hm(Number(p.autoMs))}부터` : ''}`.slice(0, 700), key: `S13|${u.id}|${b.id}|${id}`, ms: x.now });
    }
    return out;
  },
  // U112 Source Download & Merge 실패(개선안 20261216052536_SELF, 2026-12-15 13:27 지적 'source down & merge 실패 사유 확인해서 보완해주세요.')
  //   기록 = workbench.js git-common-sync 가 common_sync.py --summary 로 받는 .vibe/common_sync/last_summary.json(FE), last_summary_be.json(BE)
  //     workbench.js 는 실행 전 이 파일을 지우고, common_sync.py finish() 가 ok, mode, stamp, error 를 씀. 0 아닌 종료 = ok false
  //   대상 = 파일 수정 시각이 params.winHours(기본 24시간) 안. fail 조건 = ok 가 true 아님(error 칸 사유), 결정 대기(pending, 병합 충돌 등) 1건 이상,
  //     verify 줄의 '충돌 마커 잔존 N건', '불일치 N건', '잔존 N' 이 0 아님. 같은 영역 같은 회차(stamp)는 1건(key S13|U112|<fe|be>|<stamp>)
  sourceSyncFail(u, x) {
    const out = []; const win = (Number(u.params.winHours) || 24) * 3600000; const dir = path.join(P().root, '.vibe', 'common_sync');
    for (const [area, nm] of [['fe', 'last_summary.json'], ['be', 'last_summary_be.json']]) {
      const f = path.join(dir, nm); let mt = 0; try { mt = fs.statSync(f).mtimeMs; } catch { continue; }
      if (!(x.now - mt <= win)) continue;
      const s = readJson(f, null); const why = [];
      if (!s || typeof s !== 'object') why.push('요약 파일을 읽지 못함');
      else {
        if (s.ok !== true) why.push(`실패 종료${s.error ? `(${s.error})` : ''}`);
        if (Number(s.pending) > 0) why.push(`결정 대기 ${s.pending}건(병합 충돌 등)`);
        for (const v of (Array.isArray(s.verify) ? s.verify : []).map(String)) {
          const m = v.match(/(충돌 마커 잔존|불일치|잔존)\s*(\d+)/); if (m && Number(m[2]) > 0) why.push(v.slice(0, 120));
        }
      }
      if (!why.length) continue;
      const stamp = String((s && s.stamp) || Math.round(mt)); const mode = (s && s.mode) || '-';
      out.push({ level: 'fail', what: `Source Download & Merge${area === 'be' ? '(BE)' : ''} ${mode === 'apply' ? '적용' : mode === 'dry-run' ? '미리보기' : mode} 실패: ${why[0]}`, detail: `${hm(mt)} 회차 ${stamp} · 사유 ${why.join(', ')}${s && s.tip_info ? ` · 공통 ${String(s.tip_info).slice(0, 80)}` : ''}${s && s.detail ? ` · ${String(s.detail).slice(0, 120)}` : ''} · 기록 .vibe/common_sync/${nm}, VMU Task Log`.slice(0, 700), key: `S13|${u.id}|${area}|${stamp}`, ms: mt });
    }
    return out;
  },
  // U50 사람 판단 대기, 반려로 분류했는데 처리할 수 있던 개선안(개선안 20261204042622_SELF · 사용자 지적 2026-12-03 11:44 '3건 중 2건은 처리 가능')
  //   대상 = winHours(24시간) 안에 분류된 안: 사람 판단 대기(orch-propstate.stateOf hold) 또는 VMO 가 반려(history '반려' 줄 by VMO…)
  //   승인 예외 = 저장소 밖 경로, .claude/settings*.json, 실행 hook 스크립트(.claude/hooks, tools/Harness/hooks), 작업 모드(harness.json 의 repairScope 변경),
  //     DB MODE(harness.json repairScope ≠ DB_FE)의 nscm-fe·nscm-be, GSCM/(AS-IS 소스). orch-selfcheck.js NO_HUMAN_EXCEPT, autoEligible 과 같은 목록
  //   예외 밖 대상이 1개 이상이고 before_after 가 있으면 오판으로 셈(사용자 지시 2026-12-03 '처리 가능한 부분은 최대한 권장안으로'). 사용자가 반려한 안, 반영 완료로 끝난 안은 뺌
  //   반영 실패 진단이 할 일 없음으로 반려한 안(p.repair decision reject, cause 있음 · orch-selfcheck.js repairPrompt)도 뺌. 포기로 끝난 반려(같은 원래 안 반복 실패, 진단 결과 없음 2번, 고친 안 내용 빔)는 셈(개선안 20261210122129_INC)
  humanWaitOverReject(u, x) {
    const out = []; const win = (Number(u.params.winHours) || 24) * 3600000; const T = v => Date.parse(String(v || '').trim().replace(' ', 'T')) || 0;
    const h = require('./vibe-ctx').readHarnessOf(P()) || {}; const scope = String(h.repairScope || 'DB_ONLY');
    const byId = id => x.proposals.find(q => q && q.id === id) || null;
    const asisOf = n => { try { return require('./orch-selfcheck').isAsisPath(n, { ci: true, root: P().root }); } catch { return /^GSCM\//i.test(n); } };
    const exceptOf = (t, p) => {
      const n = String(t || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
      if (/(^|\/)\.\.(\/|$)/.test(n) || /^[A-Za-z]:|^\/|^%/.test(n)) return '저장소 밖';
      if (/^\.claude\/settings(?:\.local)?\.json$/i.test(n)) return '.claude 설정';
      if (/^(?:\.claude|tools\/Harness)\/hooks\//i.test(n)) return '실행 hook';
      if (/^tools\/Harness\/harness\.json$/i.test(n) && /repairScope|작업 모드/.test(String(p.before_after || ''))) return '작업 모드';
      if (asisOf(n)) return 'AS-IS 소스'; // 개선안 20261217230705_SELF: 선택한 프로젝트 paths.asisSrc(없으면 GSCM)
      if (scope !== 'DB_FE' && /^nscm-(?:fe|be)\//i.test(n)) return 'DB MODE FE·BE';
      return '';
    };
    const rows = [];
    for (const p of x.proposals) {
      if (!p || !p.id) continue; const hist = Array.isArray(p.history) ? p.history : []; let kind = ''; let at = 0;
      if (p.status === 'rejected') {
        const r = hist.filter(e => /^반려/.test(String(e.what || '').trim())).pop(); if (!r || !/^VMO/.test(String(r.by || ''))) continue;
        let rp = p.repair; if (typeof rp === 'string') { try { rp = JSON.parse(rp); } catch { rp = null; } }
        if (rp && rp.decision === 'reject' && String(rp.cause || '').trim()) continue;
        kind = '반려'; at = T(r.at);
      } else if (propState.stateOf(p, byId) === 'hold') {
        kind = '사람 판단 대기'; at = hist.length ? T(hist[hist.length - 1].at) : Number(p.ms) || 0;
      } else continue;
      if (!at || x.now - at > win) continue;
      if (!String(p.before_after || '').trim()) continue;
      const ts = (p.targets || []).map(String).filter(t => t.trim()); if (!ts.length) continue;
      const ok = ts.filter(t => !exceptOf(t, p)); if (!ok.length) continue;
      const ex = ts.filter(t => exceptOf(t, p)).map(t => `${t}(${exceptOf(t, p)})`);
      rows.push({ p, kind, at, ok, ex });
    }
    if (!rows.length) return out;
    rows.sort((a, b) => a.at - b.at); const last = rows[rows.length - 1];
    out.push({ level: 'fail', what: `처리할 수 있는 개선안을 사람 판단 대기, 반려로 분류 ${rows.length}건`, detail: `${Math.round(win / 3600000)}시간 안 · 작업 모드 ${scope} · ${rows.slice(-8).map(r => `${r.p.id} ${r.kind} ${hm(r.at)} · 처리 가능 대상 ${r.ok.slice(0, 3).join(', ')}${r.ok.length > 3 ? ` 외 ${r.ok.length - 3}개` : ''}${r.ex.length ? ` · 예외 ${r.ex.slice(0, 2).join(', ')}` : ''}`).join(' / ')}`.slice(0, 900), key: `S13|${u.id}|${last.p.id}`, ms: last.at });
    return out;
  },
  // U60 프로젝트 도입 BATCH JOB 안에서 목적과 맞지 않는 실제 실행(E2E, 화면 측정, CheckList)이 돎(개선안 20261204091335_SELF, 2026-12-03 18:18 지적 '실제 E2E을 왜 실행하나요?')
  //   요청 분류 = batch.json req.group(재취합 요청 '기능 추가', '보완'). group 없으면 제목, 선행 파일(after), 본문의 멀티 프로젝트 문구로 '프로젝트 도입'
  //   실제 실행을 하지 않는 요청 = 프로젝트 도입, 또는 본문에 '재측정(row_run, CheckList, E2E)이 필요한 항목은 사람 결정으로 넘김' 문구가 있는 요청(REGROUP_F, REGROUP_R)
  //   실행 기록 = events.jsonl proc.start(cmd), job.start(label), procs.jsonl start(cmd) 중 BATCH JOB 실행 구간(runMs ~ 지금, run 단계가 아니면 lastEndMs)에 시작한 것. 24시간 안만
  //   작업 종류 = CheckList(checklist_run), 화면 측정(run_verify, row_run), E2E(run-e2e, playwright, e2e_suite, e2e_shard, eg_chain). --selftest, --help, --dry-run 은 뺌. 시작 주체 칸(by, origin, startedBy, trigger)이 사용자면 뺌
  //   항목 연결 = procs.jsonl ppid 가 '개선안 반영 <제목>' claude.start childPid 와 같으면 그 제목. BATCH JOB 1개에 1건(key S13|U60|<BATCH JOB id>)
  batchOffPurposeItem(u, x) {
    const out = []; const b = batchCtx().b; if (!b || !b.id || !b.req) return out; const r = b.req;
    const purpose = String(r.group || '').trim() || (U60_PROJ_RE.test([r.title, r.after, r.text].map(s => String(s || '')).join(' ')) ? '프로젝트 도입' : '');
    const noRun = U60_NORUN_RE.test(String(r.text || '')); if (purpose !== '프로젝트 도입' && !noRun) return out;
    const t0 = Number(b.runMs) || Number(b.ms) || 0; const t1 = b.phase === 'run' ? x.now : (Number(b.lastEndMs) || x.now); if (!t0) return out;
    const inWin = ms => ms >= t0 && ms <= t1 && x.now - ms <= DAY; const byUser = e => ['by', 'origin', 'startedBy', 'trigger'].some(k => /사용자|^user$/i.test(String(e[k] || '').trim()));
    const ev = x.events || []; const items = new Map();
    for (const e of ev) if (e && e.type === 'claude.start' && e.childPid && /^개선안 반영 /.test(String(e.label || ''))) items.set(Number(e.childPid), String(e.label).replace(/^개선안 반영 /, ''));
    const hits = []; const seen = new Set();
    const add = (ms, kind, what, scr, item) => { const k = `${kind}|${scr}|${Math.floor(ms / 60000)}`; if (seen.has(k)) return; seen.add(k); hits.push({ ms, kind, what, scr, item }); };
    for (const e of ev) {
      if (!e || (e.type !== 'proc.start' && e.type !== 'job.start')) continue; const ms = Number(e.ms) || 0; if (!inWin(ms) || byUser(e)) continue;
      const s = String(e.type === 'proc.start' ? e.cmd || '' : e.label || ''); if (U60_SKIP_RE.test(s)) continue; const kind = u60Kind(s, e.type === 'job.start'); if (!kind) continue;
      add(ms, kind, s, String(e.screen || e.job || ''), '');
    }
    const procs = (() => { try { return opts.procs ? opts.procs() : procTail(); } catch (e) { errlog.note('orch-usercheck', 'procs', e); return []; } })();
    for (const p of procs) {
      if (!p || p.ev !== 'start') continue; const ms = Number(p.ms) || 0; const s = String(p.cmd || ''); if (!inWin(ms) || U60_SKIP_RE.test(s)) continue;
      const kind = u60Kind(s, false); if (!kind) continue; add(ms, kind, s, '', items.get(Number(p.ppid)) || '');
    }
    if (!hits.length) return out; hits.sort((a, c) => a.ms - c.ms); const kinds = [...new Set(hits.map(h => h.kind))];
    out.push({ level: 'fail', what: `BATCH JOB ${b.id} 목적(${purpose || r.group || '-'})과 다른 실행 ${kinds.join(', ')} ${hits.length}건`, detail: `요청 '${String(r.title || '').slice(0, 60)}' 분류 ${purpose || '-'}${noRun ? ', 본문 재측정 사람 결정으로 넘김' : ''} · 실행 구간 ${hm(t0)}~${b.phase === 'run' ? '실행 중' : hm(t1)} · ${hits.slice(-5).map(h => `${hm(h.ms)} ${h.kind}${h.scr ? ` ${h.scr}` : ''} ${h.what.replace(/\s+/g, ' ').slice(0, 80)}${h.item ? ` 항목 '${h.item.slice(0, 60)}'` : ''}`).join(' / ')} · 기록 events.jsonl proc.start, job.start, procs.jsonl`.slice(0, 900), key: `S13|${u.id}|${b.id}`, ms: hits[hits.length - 1].ms });
    return out;
  },
  // U70 웹뷰 단추를 눌러도 반응 없음(개선안 20261209073723_SELF · 2026-12-04 02:14 '작업 고르기 를 눌러도 아무 반응이 없습니다.')
  //   읽을 기록 = noteWv(dir, win, type) 가 남긴 웹뷰 메시지 수신(in), 송신(out) 기록(메모리 WV, 최근 WV_MAX 건)
  //   대상 단추 = params.cmds { 받은 명령: [응답 type, ...] }. 없으면 WV_ACK_DEFAULT(VMA 작업 고르기 pickTask → pickData)
  //   판정 = 대상 명령을 받은 뒤 ackSec(5초) 안에 같은 창으로 응답 type 송신이 없으면 fail. 받은 지 ackSec 이 안 지난 것은 판정 안 함. 기록이 없으면 판정 안 함
  webviewActionNoAck(u, x) {
    const ackMs = (Number(u.params.ackSec) || 5) * 1000; const cmds = (u.params.cmds && typeof u.params.cmds === 'object' && Object.keys(u.params.cmds).length) ? u.params.cmds : WV_ACK_DEFAULT;
    const out = []; const recs = WV.filter(r => x.now - r.ms < DAY);
    for (const r of recs) {
      if (r.dir !== 'in' || !Object.prototype.hasOwnProperty.call(cmds, r.type) || x.now - r.ms < ackMs) continue;
      const acks = [].concat(cmds[r.type] || []).map(String);
      const ack = recs.find(o => o.dir === 'out' && o.win === r.win && o.ms >= r.ms && o.ms - r.ms <= ackMs && (!acks.length || acks.includes(o.type)));
      if (ack) continue;
      const late = recs.find(o => o.dir === 'out' && o.win === r.win && o.ms > r.ms + ackMs && (!acks.length || acks.includes(o.type)));
      out.push({ level: 'fail', what: `웹뷰 단추 ${r.type} 를 받은 뒤 ${Math.round(ackMs / 1000)}초 안에 응답 없음`, detail: `창 ${r.win || '-'} · 받은 시각 ${hm(r.ms)} · 기다린 응답 ${acks.join(', ') || '아무 송신'} · ${late ? `늦은 응답 ${late.type} ${Math.round((late.ms - r.ms) / 1000)}초 뒤` : '응답 송신 기록 없음'}`, key: `S13|${u.id}|${r.win || '-'}|${r.type}|${r.ms}`, ms: r.ms });
    }
    return out.slice(-3);
  },
  // U73 작업 중 추가 프롬프트를 넣어도 작업 순서 목록이 보이지 않음(개선안 20261209102725_SELF · 2026-12-04 11:48 지적)
  //   읽을 기록 = VMA, VMU Console 녹화 .vibe/history/<화면 또는 _공통>/<시각>_claude/console.jsonl(history.js 줄 = { t, m }) 중 24시간 안에 바뀐 파일
  //   작업 중 입력 = m.type chat, role meta, inject 칸 있음. 뒤 5줄 안에 '➕ 진행 중인 작업에 추가' 안내(workbench.js FREE_MERGE_PRE 경로, 순서 먼저 지시)가 있는 입력만 판정
  //   통과 = 입력 뒤 첫 AI 글(assistant, 글 있는 thinking)에 번호 줄 2개 이상, 또는 그 앞에 '📋' 카드나 '[작업 목록]' 도구 출력(workbench.js ORDER_MARK)
  //   실패 = 번호 목록 없는 첫 assistant 글 · 목록 없이 턴 끝남 · waitSec(기본 120초) 지나도 목록 없음. 번호 없는 thinking 은 다음 출력까지 판정을 미룸
  //   입력 graceSec(기본 15초) 안에 나온 assistant 글 바로 뒤에 턴이 끝나면(run done) 앞 턴 결론으로 보고 다음 글로 판정. 판정 전에 다른 입력이 오면 그 입력으로 넘김
  midTurnOrderShown(u, x) {
    const waitMs = (Number(u.params.waitSec) || 120) * 1000; const graceMs = (Number(u.params.graceSec) || 15) * 1000; const out = [];
    const hd = path.join(P().vibeDir, 'history');
    for (const s of lsDir(hd)) {
      if (!s.isDirectory()) continue;
      for (const r of lsDir(path.join(hd, s.name))) {
        if (!r.isDirectory()) continue; const f = path.join(hd, s.name, r.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
        if (x.now - stt.mtimeMs > DAY) continue;
        let c = MT_CACHE.get(f);
        if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: mtRecs(f) }; MT_CACHE.set(f, c); }
        for (const it of mtJudge(c.recs, x.now, waitMs, graceMs)) out.push({ level: 'fail', what: `작업 중 추가 입력 뒤 작업 순서 목록 안 보임 ${hm(it.ms)}`, detail: `${path.join(s.name, r.name)} console.jsonl · 입력 '${it.ask}' · ${it.why}`, key: `S13|${u.id}|${r.name}|${it.ms}`, ms: it.ms });
      }
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U74 중지 뒤에도 PowerBuilder 오류창이 계속 뜸(개선안 20261210000559_SELF · 2026-12-04 13:44 지적)
  //   읽을 기록 = events.jsonl 의 user.stop, proc.start, claude.start, proc.end, claude.end + procs.jsonl 끝 2MB(start, end, kill)
  //   procs.jsonl 에 작업 ID 칸이 없어 중지 기록의 확장 pid + 창 번호(wb)가 같은 시작 기록의 childPid 로 작업을 잇고, 그 PID 를 ppid 로 가진 원장 줄을 자식으로 봄(scRuns)
  //   대상 = 창 번호 1 이상인 중지(VMA, VMU), VMU 창에서 멈춘 VMW 화면. 상황판(wb 0), keep 프로세스(서버) = 판정 안 함. VMW 작업 중지는 U9 stopLeak 이 봄
  //   실패 = 중지 전에 시작한 프로세스나 자식이 중지 graceSec(기본 60초) 뒤까지 살아 있음 · 중지 graceSec 뒤 같은 runId(빈 값 제외)나 자식으로 새 프로세스 등록. 중지 뒤 새 프롬프트 실행은 runId 가 달라 뺌
  //   끝 기록이 없으면 PID 가 살아 있는지 보고, 살아 있으면 프로세스 시작 시각을 1번 읽어 PID 재사용을 가림. 시작 시각을 못 읽으면 warn
  //   원장에 없는 프로그램(AI Agent 의 Bash 가 띄운 exe)은 이 기록으로 볼 수 없음
  stopChildLeak(u, x) {
    const graceMs = (Number(u.params.graceSec) || 60) * 1000; const out = []; const evs = x.events || [];
    const stops = evs.filter(e => e.type === 'user.stop' && x.now - (e.ms || 0) < DAY && x.now - (e.ms || 0) >= graceMs && (Number(e.wb) > 0 || /(VMU|Workbench) 창에서 중지/.test(String(e.why || '')))).sort((a, b) => a.ms - b.ms);
    if (!stops.length) return out;
    const runs = scRuns(evs, procTail()); const seen = new Set();
    for (const s of stops) {
      const lim = s.ms + graceMs; const mine = new Set(); // runs 는 부모가 자식보다 앞
      for (const r of runs) {
        const same = !r.parent && r.host === s.pid && String(r.wb) === String(s.wb); const sameRun = same && !!s.runId && r.runId === s.runId;
        if (!(r.parent ? mine.has(r.parent) : sameRun || (same && r.ms <= s.ms))) continue;
        mine.add(r); if ((r.end && r.end <= s.ms) || r.keep || seen.has(r)) continue;
        let why = ''; let level = 'fail';
        if (r.ms > lim) why = `중지 ${Math.round((r.ms - s.ms) / 1000)}초 뒤 새로 등록됨`;
        else if (r.end) { if (r.end > lim) why = `중지 ${Math.round((r.end - s.ms) / 1000)}초 뒤 끝남(${hm(r.end)})`; }
        else { const a = scAlive(r, x); if (a) why = `중지 ${Math.round((x.now - s.ms) / 1000)}초째 살아 있음${a === 'unknown' ? '(PID 시작 시각 미확인)' : ''}`; if (a === 'unknown') level = 'warn'; }
        if (!why) continue; seen.add(r);
        out.push({ level, what: `중지 뒤 프로세스 남음 ${r.parent ? '자식 ' : ''}PID ${r.pid}, 중지 ${hm(s.ms)}`, detail: `창 ${s.wb}${s.screen ? ` ${s.screen}` : ''} · 중지 주체 ${s.by || '-'} · ${why} · 시작 ${hm(r.ms)}${r.parent ? ` · 부모 PID ${r.parent.pid}` : ''} · 명령 ${String(r.cmd || '-').slice(0, 160)}`, key: `S13|${u.id}|${r.pid}|${r.ms}`, ms: s.ms });
      }
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U82 VM Source Backup 실행 때 화면과 상관없는 VMU 창이 뜸(개선안 20261211225902_SELF · 2026-12-07 10:03 지적)
  //   읽을 기록 = 공통 작업: events.jsonl 의 quick.route(to VMO) + .vibe/history/_공통/<시각>_menu_<종류>/meta.json 의 start, label(화면 ID 없는 기록만)
  //             VMU 창 열림: .vibe/orch/vma/<창 키>.json, .jsonl. 창 키 앞 8자 = 창을 만든 시각(vma-restore.js newKey, 36진수 ms). 다시 로드로 되살린 창은 예전 키를 써서 열림으로 세지 않음
  //   events.jsonl 에는 창 열림 기록이 없음. VMA 창도 같은 폴더를 쓰므로 창 이름, Console 첫머리의 'VMA' 글로 뺌. 화면 ID 도 VMA 표시도 없으면 창 종류 미확인 warn
  //   실패 = 공통 작업 시각 앞뒤 windowSec(기본 10초) 안에 VMU 창이 만들어짐. 창 1개 = 1건(가장 가까운 공통 작업)
  commonTaskOpensVmu(u, x) {
    const winMs = (Number(u.params.windowSec) || 10) * 1000; const out = []; const wins = vmuOpens(x.now); if (!wins.length) return out;
    const acts = (x.events || []).filter(e => e.type === 'quick.route' && e.to === 'VMO' && x.now - (e.ms || 0) < DAY).map(e => ({ ms: e.ms, label: String(e.label || e.kind || ''), src: 'events.jsonl quick.route' }));
    const hd = path.join(P().vibeDir, 'history', '_공통');
    for (const r of lsDir(hd)) {
      const k = /^(\d{4})(\d\d)(\d\d)_(\d\d)(\d\d)(\d\d)_menu_(?!browser|git_upload_ui)/.exec(r.name); if (!k || !r.isDirectory()) continue;
      const ms = new Date(+k[1], k[2] - 1, +k[3], +k[4], +k[5], +k[6]).getTime(); if (x.now - ms >= DAY || !wins.some(w => Math.abs(w.ms - ms) <= winMs + 1000)) continue;
      const m = readJson(path.join(hd, r.name, 'meta.json'), null); acts.push({ ms: (m && Date.parse(m.start)) || ms, label: String((m && m.label) || r.name), src: `history ${r.name}` });
    }
    for (const w of wins) {
      const a = acts.filter(o => Math.abs(o.ms - w.ms) <= winMs).sort((p, q) => Math.abs(p.ms - w.ms) - Math.abs(q.ms - w.ms))[0]; if (!a) continue;
      const gap = Math.round(Math.abs(a.ms - w.ms) / 1000);
      out.push({ level: w.kind === 'vmu' ? 'fail' : 'warn', what: `공통 작업 '${a.label}' 실행 때 ${w.kind === 'vmu' ? 'VMU 창' : '창(종류 미확인)'} 열림 ${hm(w.ms)}`, detail: `작업 ${hm(a.ms)}(${a.src}) · 창 열림이 ${gap}초 ${w.ms <= a.ms ? '앞' : '뒤'} · 창 키 ${w.key} · 창 화면 ID ${w.id || '없음'}${w.routed ? " · 창 Console 에 'VMO 창에서 실행' 넘김 글 있음" : ''}`, key: `S13|${u.id}|${w.key}`, ms: w.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U84 AI 주간 사용률이 상한(orch.aiWeeklyStopPct) 이상인데 감시 외 AI 작업이 실행됨(개선안 20261212010052_SELF · 2026-12-07 16:03 지적)
  //   읽을 기록 = 사용률: .vibe/logs/*claude*.log 첫머리의 rate_limit_event(주간 사용률, 재설정 시각, written_at) + ai_usage.json(최근 값 1개뿐이라 점검 때마다 state.aiCap.hist 에 쌓음)
  //             실행 시작: events.jsonl claude.start + Doc/verify/_llm_usage.csv(CheckList AI 검토. 시작 = at - ms). activations.jsonl 은 창 로드 기록이라 쓰지 않음
  //   대상 = VMO 실행(source orch), 창 없는 화면 작업(wb 가 작업 ID J...), CheckList AI 검토. VMA, VMU 창에서 시작한 실행은 상한을 넘어도 실행함(사용자 지시 2026-12-08)이라 뺌
  //   실패 = 실행 직전 사용률이 상한 이상, 재설정 전, 상한을 넘은 지 graceMin(기본 15분, 사용률 조회 주기 10분) 지남. 재설정 시각 1개 = 1건
  //   기준값을 처음 보거나 바뀐 것을 안 시각(state.aiCap.since) 앞 실행 = 그때 기준을 몰라 판정 안 함. 5시간 한도는 보지 않음
  aiCapBypassRun(u, x) {
    const graceMs = (Number(u.params.graceMin) || 15) * 60000; const lim = require('./ai-gate').caps(P()).weekly;
    const st = x.state || (x.state = {}); let ac = st.aiCap; if (!ac || ac.lim !== lim) ac = st.aiCap = { lim, since: x.now, hist: (ac && ac.hist) || [] };
    acNote(ac, x.now); if (!(lim > 0)) return [];
    const from = Math.max(ac.since, x.now - DAY);
    const runs = (x.events || []).filter(e => e.type === 'claude.start' && e.ms >= from && e.ms <= x.now && (e.source === 'orch' || /^J\d{8}_/.test(String(e.wb || '')))).map(e => ({ ms: e.ms, label: `${e.source === 'orch' ? 'VMO' : 'VMW'} ${[e.screen, e.label].filter(Boolean).join(' ') || '이름 없음'}`.replace(/^VMO VMO /, 'VMO ') })).concat(acReviews(from, x.now));
    if (!runs.length) return []; const sm = ac.hist.concat(acLogs(x.now)).sort((a, b) => a.at - b.at); const groups = new Map();
    for (const r of runs.sort((a, b) => a.ms - b.ms)) {
      let i = sm.length - 1; while (i >= 0 && sm[i].at > r.ms) i--;
      const last = sm[i]; if (!last || last.pct < lim || (last.reset && last.reset <= r.ms)) continue;
      const own = sm[i + 1]; if (own && own.at - r.ms <= 60000 && own.pct < lim) continue; // 실행 직후 값이 상한 아래 = 계정을 바꿈
      let k = i; while (k > 0 && sm[k - 1].pct >= lim && acWin(sm[k - 1]) === acWin(last)) k--;
      if (r.ms - sm[k].at < graceMs) continue;
      const g = groups.get(acWin(last)) || { n: 0, names: [] }; g.n++; g.names.push(`${hm(r.ms)} ${r.label.slice(0, 60)}`); Object.assign(g, { ms: r.ms, pct: last.pct, over: sm[k].at, reset: last.reset }); groups.set(acWin(last), g);
    }
    return [...groups].map(([w, g]) => ({ level: 'fail', what: `AI 주간 한도 ${g.pct}%(멈춤 기준 ${lim}%)에서 감시 외 AI 실행 ${g.n}건`, detail: `상한 넘은 값 첫 기록 ${hm(g.over)} · 재설정 ${g.reset ? hm(g.reset) : '시각 없음'} · 실행 ${g.names.slice(-3).join(' / ')}`, key: `S13|${u.id}|${w}`, ms: g.ms })).sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U87 VMO 에서 새 대화로 옮긴 뒤에도 원래 대화가 남음(개선안 20261212032012_SELF · 2026-12-07 20:06 지적)
  //   읽을 기록 = .vibe/orch/handover/moved.json({ 기록 파일: { size, at } }, 데스크톱과 VS Code 대화) + 넘겨주기 문서(<세션 앞 8자>_<시각>.md) + 원래 세션 기록의 옮김 뒤 줄 + .vibe/orch/vma/<창 키>.json(VMA, VMU 창이 쓰는 세션)
  //   옮김 = moved.json 줄 앞 30분 안에 넘겨주기 문서가 있음. 지우기, 새 세션 단추도 moved.json 을 쓰므로 events.jsonl longsess.clear, longsess.new 와 시각이 같은 줄은 뺌
  //   실패 = 옮김 graceSec(기본 60초) 뒤에 ① 사람 글 없이 원래 대화의 응답이 이어짐 ② 대화 줄 없이 부가 기록만 늘어 옮긴 대화가 긴 대화 알림에 다시 오름 ③ VMA, VMU 창이 원래 세션을 그대로 씀
  //   옮긴 뒤 사람이 원래 대화에 글을 보냄 = 다시 쓰는 것이라 판정 안 함. 문서만 있고 옮김 기록이 없는 데스크톱, VS Code 대화 = 새 대화를 열지 못한 것과 구분되지 않아 warn
  handoverOldSessionLeft(u, x) {
    const grace = (Number(u.params.graceSec) || 60) * 1000; const out = []; const LS = require('./orch-longsess'); const docs = hoDocs(x.now); const moved = LS.readMoved(P().vibeDir); const wins = hoWins();
    const push = (level, sid, ms, what, detail) => out.push({ level, what: `${what} ${hm(ms)}`, detail: `세션 ${sid.slice(0, 8)} · ${detail}`, key: `S13|${u.id}|${sid.slice(0, 8)}|${ms}`, ms });
    for (const [file, v] of Object.entries(moved)) {
      const at = Number((v || {}).at) || 0; const size = Number((v || {}).size); if (!at || x.now - at >= DAY || x.now - at <= grace) continue;
      const base = path.basename(file); const sid = base.replace(/\.jsonl$/, '');
      if (!docs.some(d => d.sid8 === sid.slice(0, 8) && d.ms <= at + 5000 && at - d.ms <= 30 * 60000)) continue;
      if ((x.events || []).some(e => /^longsess\.(clear|new)$/.test(e.type) && e.file === base && Math.abs((e.ms || 0) - at) <= 10000)) continue;
      const w = wins.find(o => o.session === sid && o.at > at + grace); if (w) { push('fail', sid, at, '새 대화로 옮긴 뒤 원래 세션을 쓰는 창이 남음', `창 키 ${w.key}${w.title ? ` '${w.title}'` : ''} · 창 기록 ${hm(w.at)}`); continue; }
      let st; try { st = fs.statSync(file); } catch { continue; } if (!(st.size > size)) continue;
      const a = hoAfter(file, size, st.size, at + grace); if (a.human) continue;
      if (a.run) { push('fail', sid, at, '새 대화로 옮긴 뒤 원래 대화가 계속 실행됨', `옮긴 뒤 사람 글 없이 응답 기록 ${hm(a.run)} · 기록 ${size} → ${st.size} 바이트`); continue; }
      const sn = LS.readSnooze(P().vibeDir)[file]; if (a.talk || (sn && Number(sn.until) > x.now)) continue;
      const lim = LS.limitOf(P().root); const row = hoTail(file, st.size); if (!(lim > 0) || !row || !row.human || row.compacted || row.ctx < lim) continue;
      push('fail', sid, at, '새 대화로 옮긴 대화가 긴 대화 알림에 다시 오름', `옮긴 뒤 대화 줄 없이 부가 기록만 늘어 크기가 달라짐 ${size} → ${st.size} 바이트, 맥락 ${row.ctx}(기준 ${lim}), 마지막 기록${hm(st.mtimeMs)}`);
    }
    for (const d of docs) {
      if (x.now - d.ms <= grace || docs.some(o => o.sid8 === d.sid8 && o.ms > d.ms)) continue; // 같은 세션은 마지막 문서만
      if (d.app) { if (!Object.entries(moved).some(([k, v]) => path.basename(k).startsWith(d.sid8) && Number((v || {}).at) >= d.ms - 1000)) push('warn', d.sid8, d.ms, '넘겨주기 문서만 있고 옮김 기록이 없음', `문서 ${d.name} · 새 대화를 열지 못했거나 옮김 기록을 쓰지 못함. 원래 대화가 VMO 알림에 남음`); continue; }
      const w = wins.find(o => o.session.startsWith(d.sid8) && o.at > d.ms + grace && hoSwapped(o.key, d.name)); if (w) push('fail', w.session, d.ms, '새 세션으로 바꾼 창이 원래 세션을 다시 씀', `창 키 ${w.key}${w.title ? ` '${w.title}'` : ''} · 창 기록 ${hm(w.at)} · 문서 ${d.name}`);
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U88 새 대화로 옮길 때 Claude 데스크톱 프로젝트가 원래 프로젝트와 다름(개선안 20261212032014_SELF · 2026-12-08 07:16 지적)
  //   moved.json 은 { size, at } 만 있고 프로젝트 필드가 없음(2026-12-14 확인). 원래 프로젝트 = 넘겨주기 문서 '- 프로젝트 폴더:' 줄, 그 줄이 없는 옛 문서는 '- 원문 기록:' 세션의 첫 cwd
  //   새 대화 = ~/.claude/projects 의 프로젝트 폴더 전부에서 첫 사람 글이 '이전 대화 이어받기'로 시작하고 그 문서 이름이 든 데스크톱, VS Code 세션. 새 대화 프로젝트 = 첫 cwd(.claude/worktrees 아래는 원래 폴더로 봄)
  //   실패 = 두 폴더가 다르고 graceSec(기본 120초)이 지나도 원래 폴더로 옮긴 기록이 없음. 새 대화가 첫 줄 안내대로 작업 폴더를 옮겼으면 통과. 새 대화 기록이 없거나 폴더를 모르면 판정 안 함
  handoverProjectMismatch(u, x) {
    const grace = (Number(u.params.graceSec) || 120) * 1000; const out = []; const docs = hoDocs(x.now); if (!docs.length) return out;
    const news = hoNews(Math.min(...docs.map(d => d.ms)));
    for (const d of docs) {
      const mine = news.filter(n => n.text.includes(d.name)); if (!mine.length) continue; const from = hoProject(d.name); if (!from) continue;
      if (mine.some(n => hoSame(n.cwd, from) || hoMoved(n.file, n.size, from))) continue;
      const n = mine[mine.length - 1]; if (x.now - n.ms <= grace) continue;
      out.push({ level: 'fail', what: `새 대화 프로젝트가 원래 프로젝트와 다름 ${hm(n.ms)}`, detail: `원래 ${from} · 새 대화 ${n.cwd} · 새 세션 ${path.basename(n.file).slice(0, 8)} · 문서 ${d.name}`, key: `S13|${u.id}|${d.sid8}|${d.ms}`, ms: n.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U89 VMO 에서 새 대화 옮기기를 누르면 VM 에서 고른 프로젝트 대신 다른 프로젝트로 열림(개선안 20261212051539_SELF, 20261214022255_SELF · 2026-12-08 07:35 지적)
  //   VM 에서 고른 프로젝트 = 이 VM 이 열고 있는 루트 폴더(paths().root). 넘겨주기 문서는 그 루트의 .vibe/orch/handover 에 쌓임
  //   새 대화, 원래 프로젝트 자료는 U88 과 같음(moved.json 에 프로젝트 필드 없음). VM 루트 아래 폴더로 열린 대화는 같은 프로젝트로 봄
  //   실패 = graceSec(기본 120초)이 지나도 새 대화가 VM 루트나 원래 프로젝트로 옮긴 기록이 없음. 원래 프로젝트를 모르면 VM 루트만 비교함
  //   원래 프로젝트와도 다르면 U88 과 같은 사건이라 key 를 같게 써서 1건으로 셈
  sessionMoveProject(u, x) {
    const grace = (Number(u.params.graceSec) || 120) * 1000; const out = []; const docs = hoDocs(x.now); if (!docs.length) return out;
    const root = hoDir(P().root); const news = hoNews(Math.min(...docs.map(d => d.ms)));
    for (const d of docs) {
      const mine = news.filter(n => n.text.includes(d.name)); if (!mine.length) continue; const n = mine[mine.length - 1]; if (x.now - n.ms <= grace) continue;
      const from = hoProject(d.name); const badVm = !mine.some(o => hoInside(o.cwd, root) || hoEntered(o.file, o.size, root)); const badFrom = !!from && !mine.some(o => hoSame(o.cwd, from) || hoMoved(o.file, o.size, from));
      if (!badVm && !badFrom) continue;
      out.push({ level: 'fail', what: `옮긴 새 대화가 ${badVm ? 'VM 에서 고른 프로젝트' : '원래 프로젝트'}와 다른 프로젝트로 열림 ${hm(n.ms)}`, detail: `VM 프로젝트 ${root} · 원래 ${from || '미확인'} · 새 대화 ${n.cwd} · 새 세션 ${path.basename(n.file).slice(0, 8)} · 문서 ${d.name}`, key: `S13|${badFrom ? 'U88' : u.id}|${d.sid8}|${d.ms}`, ms: n.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U90 VMA 가 실행 중으로 보이는데 멈춰 있고 경과 시간만 올라감(개선안 20261212051540_SELF · 2026-12-08 07:44 지적)
  //   대상 = chain_progress 의 VMA 단독 실행 기록(free, single) 중 interruptedAt, failedAt 이 없고 주인 VM(ownerPid)이 살아 있는 것. 정상 종료와 중지는 기록을 지우므로 남은 기록 = 실행 중 표시
  //   Claude PID = events.jsonl 의 같은 창(pid, wb) 마지막 claude.start childPid. 없으면 procs.jsonl 에서 ownerPid 가 시작 60초 안에 띄운 claude. 생존 = scAlive(PID 재사용은 시작 시각으로 구분)
  //   실패 = ① claude.end 가 있거나 PID 가 없는데 graceSec(기본 60초) 넘게 실행 중 ② console.jsonl 이 stallMin(기본 10분) 넘게 늘지 않음(2026-12-14 VMA 실행 228건의 줄 간격 최대 494초)
  //   PC 절전(watch.suspend)과 주인 VM 멈춤(host_block.jsonl) 시간은 뺌. 창 안의 입력(claude.label)도 움직임으로 봄
  vmaRunStall(u, x) {
    const graceMs = (Number(u.params.graceSec) || 60) * 1000; const stallMs = (Number(u.params.stallMin) || 10) * 60000; const out = [];
    for (const r of vsRuns(x)) {
      const evs = (x.events || []).filter(e => e && e.win === 'vma' && e.pid === r.ownerPid && e.wb === r.wb && /^claude\./.test(String(e.type)) && e.ms >= r.t0 - 1000);
      const st = evs.filter(e => e.type === 'claude.start').pop(); const p = st ? { pid: st.childPid, ms: st.ms } : vsProc(r);
      const end = st ? evs.find(e => e.type === 'claude.end' && e.childPid === st.childPid && e.ms >= st.ms) : null; const con = vsConsole(r);
      const last = Math.max(r.t0, con ? con.mtime : 0, ...evs.map(e => Number(e.ms) || 0));
      const dead = end ? 'claude.end 기록 있음' : p && !scAlive(p, x) ? 'Claude 프로세스 없음' : ''; const from = end ? end.ms : last;
      const { ms: gap } = elapsed(x, from, x.now, r.ownerPid);
      if (gap <= (dead ? graceMs : stallMs)) continue; const dur = gap >= 120000 ? `${Math.round(gap / 60000)}분` : `${Math.round(gap / 1000)}초`;
      out.push({ level: 'fail', what: `VMA 실행 중 표시인데 ${dead ? `Claude 끝남 ${dur}째` : `${dur} 동안 기록 없음`} ${hm(r.t0)}`, detail: `${r.runId} '${String(r.label || '').slice(0, 60)}' · 경과 표시 ${Math.round((x.now - r.t0) / 60000)}분 · Claude PID ${p ? p.pid : '기록 없음'}${dead ? `, ${dead}` : p ? ', 살아 있음' : ''} · 마지막 움직임 ${hm(from)} · ${con ? `${con.rel} 마지막 줄 ${con.tail()}` : 'console.jsonl 없음'}`, key: `S13|${u.id}|${r.runId}`, ms: from });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U92 같은 사건이 하루에 되풀이해 올라왔다가 해결됨(개선안 20261212051546_SELF · 2026-12-08 10:50 지적)
  //   읽을 기록 = events.jsonl incident(rule, sig, title, id), incident.update(status resolved, closed) + 사건 파일 incidents/<id>.json(evidence.pids, status). 알림 사건은 해결 이벤트가 없어 사건 파일의 status 로 봄
  //   대상 규칙 = params.rules(기본 R18). 같은 사건 = 같은 날, 같은 서명 + 같은 PID 묶음. PID 가 없는 사건은 제목 문구로 비교. PID 묶음이 바뀐 알림은 새 프로세스라 따로 셈
  //   실패 = 해결된 사건이 하루 max(기본 3)번을 넘음. 실측 2026-12-08 PID 35992 13번 = 실패, 2026-12-09 6번은 PID 묶음이 매번 달라 통과
  incidentFlapRepeat(u, x) {
    const max = Number(u.params.max) || 3; const rules = Array.isArray(u.params.rules) && u.params.rules.length ? u.params.rules : ['R18']; const groups = new Map();
    const isDone = s => s === 'resolved' || s === 'closed'; const files = new Map((x.incidents || []).map(i => [i.id, i]));
    const done = new Set((x.events || []).filter(e => e.type === 'incident.update' && isDone(e.status)).map(e => e.id));
    for (const e of x.events || []) {
      if (e.type !== 'incident' || !rules.includes(e.rule) || !(e.ms <= x.now && x.now - e.ms < DAY)) continue;
      const inc = files.get(e.id) || readJson(path.join(P().vibeDir, 'orch', 'incidents', `${e.id}.json`), null); if (!done.has(e.id) && !(inc && isDone(inc.status))) continue;
      const pids = inc && inc.evidence && Array.isArray(inc.evidence.pids) ? inc.evidence.pids.map(Number).sort((a, b) => a - b).join(',') : '';
      const day = dfmt.fmtDate(e.ms); const k = [e.sig || e.rule, day, pids || String(e.title || '')].join('|'); const g = groups.get(k) || { rule: e.rule, title: String(e.title || ''), day, pids, at: [] }; g.at.push(e.ms); groups.set(k, g);
    }
    return [...groups].filter(([, g]) => g.at.length > max).map(([k, g]) => {
      const from = Math.min(...g.at); const ms = Math.max(...g.at);
      return { level: 'fail', what: `같은 사건이 올라왔다 해결되기를 ${g.at.length}번 되풀이 ${g.rule} ${g.day}`, detail: `${g.title.slice(0, 100)}${g.pids ? ` · PID ${g.pids.slice(0, 80)}` : ''} · 첫 사건 ${hm(from)}, 마지막 ${hm(ms)} · 기준 하루 ${max}번`, key: `S13|${u.id}|${k}`, ms };
    }).sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U93 AI 답변이 한글 대신 영문으로 나옴(개선안 20261212072301_SELF · 2026-12-08 11:37 지적)
  //   읽을 기록 = .vibe/history/<화면 또는 _공통>/<시각>_claude/console.jsonl 중 24시간 안에 바뀐 파일의 assistant 줄(m.type chat, role assistant) text
  //   한글 비율 = 한글 글자 ÷ (한글 + 영문 글자). 코드, 경로, 주소, 식별자, 숫자 섞인 낱말, 대문자 약어는 빼고 셈(alText)
  //   실패 = 남은 글자가 minChars(기본 40) 이상이고 비율이 minPct(기본 30)% 미만인 답변. 실행마다 1건으로 묶음
  //   기준 근거 = 2026-12-14 실측: 40자 이상 답변의 비율 30% 미만 419건, 30~60% 11건. 30% 이상은 한글 답변 머리의 룰 이름 표기가 섞임
  //   정정 장치(개선안 20261217180426_INC) = 워크벤치가 첫 영문 진행 문장에 '한국어 정정 지시 1번 넣음' meta 줄을 씀(workbench.js koFixGate)
  //   실행별 실패 = 정정 시각 뒤 영문 답변, 정정 meta 없는 영문 답변, 영문 답변 2건 이상. 정정 전 1건뿐인 실행은 24시간 실행 수 대비 비율이 maxFixedRunPct(기본 20)% 초과일 때 rate 1건
  //   기준 근거 = 12-17 18:03 실측: 정정 반영 전 34건 중 8건(23.5%), 반영 뒤 29건 중 4건(13.8%)
  answerLangKo(u, x) {
    const min = Number(u.params.minChars) || 40; const pct = Number(u.params.minPct) || 30; const out = [];
    const maxFix = u.params.maxFixedRunPct != null && u.params.maxFixedRunPct !== '' ? Number(u.params.maxFixedRunPct) : 20; let runs = 0; const fixed = [];
    const hd = path.join(P().vibeDir, 'history');
    for (const s of lsDir(hd)) {
      if (!s.isDirectory()) continue;
      for (const r of lsDir(path.join(hd, s.name))) {
        if (!r.isDirectory()) continue; const f = path.join(hd, s.name, r.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
        if (x.now - stt.mtimeMs > DAY) continue;
        let c = AL_CACHE.get(f);
        if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: alRecs(f) }; AL_CACHE.set(f, c); }
        const day = c.recs.filter(o => x.now - o.t < DAY && !o.fix); if (day.length) runs++;
        const bad = day.filter(o => o.ko + o.en >= min && o.ko * 100 < pct * (o.ko + o.en)); if (!bad.length) continue;
        const b = bad[bad.length - 1]; const fx = c.recs.find(o => o.fix);
        if (bad.length === 1 && fx && fx.t >= b.t) { fixed.push({ run: path.join(s.name, r.name), t: b.t }); continue; } // 정정 전 첫 1건만 = 비율로 판정
        out.push({ level: 'fail', what: `AI 답변 ${bad.length}건이 영문 ${hm(b.t)}`, detail: `${path.join(s.name, r.name)} console.jsonl, 답변 ${day.length}건 중 ${bad.length}건, 마지막 '${b.head}' 한글 ${b.ko}자, 영문 ${b.en}자. 기준 한글 ${pct}% 미만`, key: `S13|${u.id}|${s.name}|${r.name}`, ms: b.t });
      }
    }
    const res = out.sort((a, b) => a.ms - b.ms).slice(-3);
    if (fixed.length && runs && fixed.length * 100 > maxFix * runs) {
      const lt = fixed.reduce((m, o) => Math.max(m, o.t), 0); const d = new Date(x.now); const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      res.push({ level: 'fail', what: `정정 뒤 한글로 돌아온 영문 답변 실행 ${fixed.length}건(${(fixed.length * 100 / runs).toFixed(1)}%) ${hm(lt)}`, detail: `24시간 실행 ${runs}건 중 ${fixed.length}건이 첫 답변 1건 영문 뒤 한국어 정정 지시를 받음. 기준 ${maxFix}% 초과. 실행 ${fixed.slice(-5).map(o => o.run).join(', ')}`, key: `S13|${u.id}|rate|${ymd}`, ms: lt });
    }
    return res;
  },
  // U95 자가진단 카드가 움직임 없이 실행 중으로 보임(개선안 20261212072305_SELF · 2026-12-08 12:58 지적)
  //   카드가 보인 구간 = events.jsonl selfcheck 의 끝 시각 - sec ~ 끝 시각(24시간), 지금 실행 중이면 orch-selfcheck status().runSince ~ 지금. 반영 게이트 회차는 카드를 띄우지 않아 뺌
  //   움직임 = 그 VM(pid)의 selfcheck 이벤트, 원장(procs.jsonl)의 orch-selfcheck, vmo-engine 프로세스가 살아 있던 시간. PC 절전(watch.suspend)과 VM 멈춤(host_block.jsonl)은 뺌
  //   실패 = 움직임 없는 시간이 staleMin(기본 2분)을 넘음. 원장 첫 줄보다 앞선 구간은 판정 안 함
  //   기준 근거 = 2026-12-14 실측: 2026-12-09 ~ 12-14 게이트 아닌 자가진단 146회의 움직임 없는 시간 최대 45초
  //   끝난 뒤 웹뷰에만 남은 카드(개선안 20261214035619_SELF) = 웹뷰 보고 ui.json self { ms, shown, since, pid }(noteUi tab 'self', repMin 기본 5분 안).
  //   카드가 보이는데 카드 시작(since) 뒤 같은 VM 의 자가진단 끝 이벤트(반영 게이트 회차 제외)가 있고, 그 끝에서 보고까지 staleMin 을 넘으면 실패
  selfcheckCardStale(u, x) {
    const card = scCardLeft(u, x);
    const staleMs = (Number(u.params.staleMin) || 2) * 60000; const out = []; const runs = [];
    const evs = (x.events || []).filter(e => e && e.type === 'selfcheck' && Number(e.ms));
    for (const e of evs) if (x.now - e.ms < DAY && e.ms <= x.now && !/^개선안 반영 게이트/.test(String(e.why || ''))) runs.push({ from: e.ms - (Number(e.sec) || 0) * 1000, to: e.ms, pid: e.pid, why: e.why, ran: e.ran, key: e.ms });
    const sc = mod('orch-selfcheck'); let s = null; try { s = sc && typeof sc.status === 'function' ? sc.status() : null; } catch (e) { errlog.note('orch-usercheck', 'selfcheckCardStale', e); }
    const since = s && s.running && !s.gateRun ? locMs(s.runSince) : 0; if (since) runs.push({ from: since, to: x.now, pid: process.pid, why: s.runWhy, live: true, key: since });
    if (card) out.push(card);
    const long = runs.filter(r => r.to - r.from > staleMs); if (!long.length) return out;
    const L = csProcs(Math.min(...long.map(r => r.from)), x);
    for (const r of long) {
      if (!L.first || L.first > r.from) continue; const mine = v => r.pid == null || v == null || v === r.pid;
      const act = L.procs.filter(p => mine(p.ppid)).map(p => [p.ms, p.end]).concat(evs.filter(e => mine(e.pid)).map(e => [e.ms, e.ms]), pauses(x, r.from, r.to, r.pid == null ? undefined : r.pid));
      const g = csGap(act, r.from, r.to); if (g.ms <= staleMs) continue;
      out.push({ level: 'fail', what: `자가진단 카드가 움직임 없이 ${Math.round(g.ms / 60000)}분 실행 중 ${hm(r.from)}`, detail: `${hm(r.from)} ~ ${r.live ? '지금' : hm(r.to)} 실행 중 표시 ${Math.round((r.to - r.from) / 60000)}분 · ${hm(g.from)} ~ ${hm(g.to)} 자가진단 이벤트, 원장 프로세스 없음 · 이유 ${String(r.why || '기록 없음').slice(0, 40)}${Array.isArray(r.ran) ? ` · 점검 ${r.ran.join(', ')}` : ''} · 기준 ${staleMs / 60000}분`, key: `S13|${u.id}|${r.key}`, ms: g.to });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U110 창 다시 로드 뒤에도 자가진단이 계속 발생함(개선안 20261213094935_SELF · 2026-12-10 16:52 지적)
  //   읽을 기록 = events.jsonl selfcheck 중 why '정기'(반영 게이트, VM 파일 변경, 하루 1회, 토큰 감시는 뺌) 시작 시각(ms - sec), pid, newIncidents, fail + activations.jsonl(창 활성) + 사건 생성 시각
  //   오류 있음 = orch-selfcheck.js lightErrWhy 와 같은 기준: 같은 VM 의 앞 정기 점검이 새 사건을 올림, 앞 정기 점검보다 실패 수 늘어남, 시작 전 selfIdleMin 안에 생긴 사건(자동 반영 순서 사건 뺌)
  //   실패 = 오류 없는데 앞 정기 점검 시작에서 간격이 selfIdleMin(기본 60분) - graceSec(기본 120초)보다 짧음. pid 가 바뀌었거나 사이에 창 활성 기록이 있으면 '다시 로드 직후'로 적음
  //   판정 구간 = 최근 hours(기본 24시간)
  selfcheckTooOften(u, x) {
    const c = x.cfg || {}; const idle = Number(u.params.idleMin) || (c.selfIdleMin != null ? Number(c.selfIdleMin) || 0 : 60); const lm = c.selfLightMin != null ? Number(c.selfLightMin) || 0 : 10;
    const idleMs = Math.max(lm, idle) * 60000; const grace = (u.params.graceSec != null ? Number(u.params.graceSec) : 120) * 1000; const hours = Number(u.params.hours) || 24;
    const runs = (x.events || []).filter(e => e && e.type === 'selfcheck' && e.why === '정기' && Number(e.ms) && e.ms <= x.now && x.now - e.ms < hours * 3600000 + idleMs * 2)
      .map(e => ({ st: e.ms - (Number(e.sec) || 0) * 1000, ms: e.ms, pid: e.pid, nInc: Number(e.newIncidents) || 0, fail: Number(e.fail) || 0 })).sort((a, b) => a.st - b.st);
    if (runs.length < 2) return [];
    const acts = (x.activations || laJsonl('activations.jsonl')).map(a => Number(a && typeof a === 'object' ? a.ms : a) || 0).filter(Boolean);
    const incMs = (x.incidents || []).filter(i => i && !(i.handler && i.handler.by === 'autoapply')).map(i => Number(i.ms) || locMs(i.at)).filter(Boolean);
    const out = [];
    for (let i = 1; i < runs.length; i++) {
      const cur = runs[i]; const prev = runs[i - 1]; if (x.now - cur.st >= hours * 3600000) continue;
      const gap = cur.st - prev.st; if (gap >= idleMs - grace) continue;
      const reload = (cur.pid != null && prev.pid != null && cur.pid !== prev.pid) || acts.some(m => m > prev.ms && m <= cur.st);
      let err = '';
      if (!reload) { const pp = runs[i - 2]; if (prev.nInc) err = `앞 점검 새 사건 ${prev.nInc}건`; else if (pp && pp.pid === prev.pid && prev.fail > pp.fail) err = `실패 ${pp.fail} → ${prev.fail}`; }
      if (!err) { const hit = incMs.find(m => m <= cur.st && cur.st - m < idleMs); if (hit) err = `사건 ${hm(hit)}`; }
      if (err) continue;
      out.push({ level: 'fail', what: `오류 없는데 정기 자가진단 ${Math.round(gap / 60000)}분 만에 다시 실행 ${hm(cur.st)}${reload ? ' 다시 로드 직후' : ''}`, detail: `앞 정기 점검 ${hm(prev.st)}(pid ${prev.pid}) → ${hm(cur.st)}(pid ${cur.pid}) · 새 사건 0, 실패 수 늘지 않음, 앞 ${Math.round(idleMs / 60000)}분 안 사건 없음 · 기준 ${Math.round(idleMs / 60000)}분(orch.selfIdleMin)${reload ? ' · 다시 로드 뒤 앞 점검 시각을 이어받지 않음' : ''}`, key: `S13|${u.id}|${cur.st}`, ms: cur.st });
    }
    return out.slice(-3);
  },
  // U100 VMO Role 작업 실패가 시스템 오류 때문인지 확인 요청(개선안 20261212093021_SELF · 2026-12-08 23:11 지적)
  //   읽을 기록 = .vibe/orch/roles/<역할>/tasks.json 의 status fail, result, endAt, logFile + vm_errors.jsonl 의 orch-roles 줄
  //   시스템 오류 = result 가 예외, 결과 JSON 없음, BATCH JOB 이관 실패, 시간 초과 문구이거나, logFile 끝 종료 코드가 0 이 아니고 결과 JSON 이 없음(rtSysCause)
  //   업무 판단 실패(쓰기 범위 밖, 권한, 사용자 단계, 끝난 기준 미달)와 하위 작업, BATCH JOB 결과를 옮겨 적은 실패는 세지 않음
  //   실패 = 최근 days(기본 7일) 안 시스템 오류 min(기본 2건) 이상
  //   기준 근거 = 2026-12-14 실측: 실패 29건 중 종료 코드 0 아님 1건(RT20261209_072157_security_54), 28건은 업무 판단
  roleTaskFailCause(u, x) {
    const min = Number(u.params.min) || 2; const days = Number(u.params.days) || 7; const from = x.now - days * DAY; const bad = []; let fails = 0;
    const errs = rtErrs(from, x.now); const rd = path.join(P().vibeDir, 'orch', 'roles');
    for (const d of lsDir(rd)) {
      if (!d.isDirectory()) continue; const a = readJson(path.join(rd, d.name, 'tasks.json'), []); if (!Array.isArray(a)) continue;
      for (const t of a) {
        if (!t || t.status !== 'fail') continue; const ms = locMs(t.endAt || t.updatedAt || t.at); if (!ms || ms < from || ms > x.now) continue;
        fails++; const why = rtSysCause(t, errs); if (why) bad.push({ ms, id: String(t.id || ''), role: d.name, why, head: flat(t.result).slice(0, 60) });
      }
    }
    if (bad.length < min) return []; bad.sort((p, q) => p.ms - q.ms); const last = errs[errs.length - 1];
    return [{ level: 'fail', what: `VMO Role 작업 시스템 오류 실패 ${bad.length}건`, detail: `최근 ${days}일 Role 실패 ${fails}건 중 ${bad.length}건 · ${bad.slice(-3).map(b => `${b.id}(${b.role}) ${hm(b.ms)} ${b.why} '${b.head}'`).join(' / ')} · orch-roles 오류 기록 ${errs.length}건${last ? `, 마지막 ${last.fn} '${flat(last.msg).slice(0, 80)}'` : ''} · 기준 ${min}건`, key: `S13|${u.id}|roleSysFail`, ms: bad[bad.length - 1].ms }];
  },
  // U101 전체 실행에서만 실패하는 VM 시험(개선안 20261212093023_SELF · 2026-12-08 23:36 지적)
  //   읽을 기록 = .vibe/orch/selfcheck/flaky_tests.jsonl(자가진단 S2, 반영 게이트가 적은 '전체 실행 실패, 단독 실행 통과' 시험) + 손으로 돌린 run_all.js 결과 파일(%TEMP%)의 parRerun
  //   gate_blocked.jsonl 은 BATCH JOB 선행 파일 기록이고 시험 결과가 없어 읽지 않음
  //   실패 = 최근 hours(기본 24시간) 안 같은 시험 min(기본 1번) 이상
  //   단독 실행도 실패한 시험(S2 실패로 올라감)과 도는 중 소스가 바뀐 실패(rerun)는 세지 않음
  selfTestFail(u, x) {
    const min = Number(u.params.min) || 1; const hours = Number(u.params.hours) || 24; const by = new Map(); const fixMs = new Map();
    // 개선안 20261218073638_INC: 시험 파일을 고친 뒤 기록만 셈(보완 반영 뒤 같은 사건 재발 차단)
    const stfFixMs = f => { if (!fixMs.has(f)) { let m = 0; try { m = fs.statSync(path.join(vmDir(), 'test', f)).mtimeMs; } catch { /* 파일 없음 */ } fixMs.set(f, m); } return fixMs.get(f); };
    for (const r of stfRows()) { if (r.ms > x.now || x.now - r.ms >= hours * 3600000 || r.ms < stfFixMs(r.file)) continue; if (!by.has(r.file)) by.set(r.file, []); by.get(r.file).push(r); }
    const out = [];
    for (const [file, a] of by) {
      if (a.length < min) continue; a.sort((p, q) => p.ms - q.ms);
      out.push({ level: 'fail', what: `VM 시험 ${file} 전체 실행에서만 실패 ${a.length}번`, detail: `최근 ${hours}시간 · ${a.slice(-3).map(r => `${hm(r.ms)} ${r.from} '${flat(r.first).slice(0, 100)}'`).join(' / ')} · 단독 실행은 통과 · 기준 ${min}번(시험 수정 뒤 기록만)`, key: `S13|${u.id}|${file}`, ms: a[a.length - 1].ms });
    }
    return out.sort((p, q) => p.ms - q.ms);
  },
  // U91 긴 대화 알림에서 새 세션, 옮기기를 눌렀는데 새 세션이 만들어지지 않음(개선안 20261212051543_SELF, 20261214025011_SELF · 2026-12-08 10:08 지적)
  //   누른 기록 = noteWv 수신 기록(메모리 WV)의 orch:longNew, orch:handover(events.jsonl 에는 누른 기록이 없음). 이어 누른 것은 한 번으로 봄. 창을 다시 로드하면 이 기록은 사라짐
  //   결과 기록 = events.jsonl longsess.new · .vibe/orch/vma/<창 키>.json(창 키 앞 8자 = 창을 만든 시각) · 넘겨주기 문서 · moved.json(action, 결과 필드 없음, { size, at } 만 있음. 2026-12-14 확인)
  //   실패 = withinSec(기본 120초) 안에 ① 누른 뒤 결과 기록 없음 ② longsess.new 는 있는데 새 창이 없음(2026-12-08 10:04:51 기록이 이 경우) ③ VMA, VMU 문서만 있고 창이 원래 세션 그대로 ④ 데스크톱, VS Code 문서만 있고 옮김 기록, 이어받은 대화가 없음
  //   응답 중인 창이 있을 때 누른 ①은 거절 안내와 구분되지 않아 warn. 지우기 단추는 새 창을 만들지 않아 대상 아님
  longSessActionDone(u, x) {
    const within = (Number(u.params.withinSec) || 120) * 1000; const out = []; const evs = x.events || []; const docs = hoDocs(x.now); const due = ms => ms > 0 && x.now - ms > within && x.now - ms < DAY;
    const push = (level, id, ms, what, detail) => out.push({ level, what: `${what} ${hm(ms)}`, detail, key: `S13|${u.id}|${id}|${ms}`, ms });
    const made = evs.filter(e => e && e.type === 'longsess.new'); const first = evs.length ? Number(evs[0].ms) || 0 : 0;
    for (const c of laClicks()) {
      if (!due(c.last) || c.ms < first) continue; const isNew = c.type === 'orch:longNew';
      if ((isNew ? made : docs).some(o => o.ms >= c.ms - 1000 && o.ms <= c.last + within)) continue;
      const busy = evs.some(e => e && e.type === 'claude.start' && Number(e.wb) > 0 && e.ms <= c.last && !evs.some(o => o && o.type === 'claude.end' && o.pid === e.pid && o.childPid === e.childPid && o.ms >= e.ms && o.ms < c.ms));
      push(busy ? 'warn' : 'fail', c.type, c.ms, `긴 대화 알림의 ${isNew ? '새 세션' : '옮기기'} 단추를 누른 뒤 결과 기록 없음`, `창 ${c.win || '-'} · 누른 횟수 ${c.n} · ${Math.round(within / 1000)}초 안에 ${isNew ? 'events.jsonl longsess.new' : '넘겨주기 문서'} 없음${busy ? ' · 누른 때 응답 중인 창이 있어 거절 안내와 구분하지 못함' : ''}`);
    }
    const born = laBorn();
    for (const e of made) {
      if (e.app || !e.win || !due(e.ms) || born.some(b => b >= e.ms - 10000 && b <= e.ms + within)) continue;
      push('fail', String(e.file || '').slice(0, 8), e.ms, '새 세션 단추를 눌렀는데 새 VMA 창이 만들어지지 않음', `원래 창 ${e.win} · 세션 ${String(e.file || '-').slice(0, 8)} · longsess.new 기록은 있고 그 시각에 만든 창 키가 .vibe/orch/vma 에 없음`);
    }
    const moved = docs.length ? require('./orch-longsess').readMoved(P().vibeDir) : {}; let news = null;
    for (const d of docs) {
      if (!due(d.ms) || docs.some(o => o.sid8 === d.sid8 && o.ms > d.ms)) continue; // 같은 세션은 마지막 문서만
      if (d.app) {
        if (Object.entries(moved).some(([k, v]) => path.basename(k).startsWith(d.sid8) && Number((v || {}).at) >= d.ms - 1000)) continue;
        news = news || hoNews(Math.min(...docs.map(o => o.ms))); if (news.some(n => n.text.includes(d.name))) continue;
        push('fail', d.sid8, d.ms, '옮기기를 눌렀는데 새 대화가 만들어지지 않음', `세션 ${d.sid8} · 문서 ${d.name} 만 있고 moved.json 옮김 기록과 이어받은 대화가 없음`); continue;
      }
      const w = hoWins().find(o => o.session.startsWith(d.sid8)); if (!w || laSwapped(d)) continue;
      push('fail', d.sid8, d.ms, '옮기기를 눌렀는데 창이 새 세션으로 바뀌지 않음', `세션 ${d.sid8} · 창 키 ${w.key}${w.title ? ` '${w.title}'` : ''} 가 원래 세션 그대로 · 문서 ${d.name}`);
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U94 다시 로드 직후 컨텍스트 사용률이 0% 로 보임(개선안 20261214034751_SELF · 2026-12-08 11:37 지적)
  //   읽을 기록 = 웹뷰 첫 표시값 보고 ui.json ctx.list { ms, win, sess, pct, winTok }(noteUi tab 'ctx', 24시간 안)와 세션 jsonl 의 마지막 usage(ctxUsageAt)
  //   실패 = 첫 표시값 0 이고 그 시각까지 세션 기록의 사용 토큰이 기준(winTok, 없으면 400000)의 1% 이상(반올림). 반올림해 0% 인 토큰은 화면 값이 맞아 판정 안 함
  //   세션 ID 없는 보고, 세션 기록이나 그 시각 앞 usage 가 없는 보고 = 판정 안 함
  ctxPctInitShown(u, x) {
    const rep = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).ctx; const out = [];
    for (const r of (rep && Array.isArray(rep.list) ? rep.list : [])) {
      if (!r || !r.sess || r.pct !== 0 || x.now - (Number(r.ms) || 0) >= DAY) continue;
      const g = ctxUsageAt(r.sess, r.ms); if (!g) continue;
      const base = Number(r.winTok) > 0 ? Number(r.winTok) : 400000; const real = Math.min(100, Math.round(g.ctx * 100 / base)); if (real < 1) continue;
      out.push({ level: 'fail', what: `컨텍스트 사용률 첫 표시 0%, 세션 기록 ${real}% ${r.win || ''}`.trim(), detail: `창 ${r.win || '-'} · 첫 표시 ${hm(r.ms)} · 세션 ${String(r.sess).slice(0, 8)} 마지막 응답 ${hm(g.at)} 사용 토큰 ${g.ctx} / 기준 ${base}`, key: `S13|${u.id}|${r.win || '-'}|${r.sess}|${r.ms}`, ms: r.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U86 새 대화 옮기기 안내가 VMO 상단에 뜨지 않음(개선안 20261212032011_SELF, 20261214012206_SELF · 2026-12-07 18:40 지적)
  //   events.jsonl 에 긴 대화 안내 발생, 표시 사건이 없어 아래 기록(메모리 LN, 24시간)으로 판정함
  //   안내 대상 = orch-longsess.js scan(VMO 상단 안내와 같은 조건. handover/ 의 moved.json, snooze.json 에 적힌 세션은 뺌). 점검 때 비동기로 읽고 다음 점검이 그 결과를 씀
  //   안내 송신 = noteWv out longSess(VMO 창, 보이는 동안 1분마다). VMO 창이 보임 = noteUi tab ai, batch 보고(가려진 창의 보고는 뺌)
  //   실패 = 대상을 처음 안 시각 뒤 VMO 창이 이어서 보이는 구간에서 안내 송신이 graceSec(기본 180초) 넘게 없음. 보고 간격이 visGapSec(기본 150초)를 넘으면 구간을 나눔
  //   표시(개선안 20261217035720_SELF) = orchestra.js longShownReport 보고(LN.disp). 받은 건수가 1건 이상인데 상단 bLong, ORBIT 팝업 둘 다 안 보인 구간이 graceSec 를 넘으면 실패(키 S13|U86|disp|시각). 보고 간격이 visGapSec 를 넘으면 구간을 나눔
  longSessNoticeShown(u, x) {
    const graceMs = (Number(u.params.graceSec) || 180) * 1000; const visGap = (Number(u.params.visGapSec) || 150) * 1000; const out = [];
    const dsp = LN.disp.filter(d => x.now - d.ms < DAY && d.ms <= x.now); let bad = null; let last = 0;
    const closeBad = end => { if (bad && end - bad.ms > graceMs) out.push({ level: 'fail', what: `긴 대화 옮기기 안내를 받았는데 VMO 창에 ${Math.round((end - bad.ms) / 1000)}초 동안 안 보임 ${hm(bad.ms)}`, detail: `받은 안내 ${bad.received}건 · 상단 안내 칸, ORBIT 팝업 둘 다 안 보인 구간 ${hm(bad.ms)} ~ ${hm(end)}`, key: `S13|${u.id}|disp|${bad.ms}`, ms: end }); bad = null; };
    for (const d of dsp) {
      if (bad && d.ms - last > visGap) closeBad(last);
      const miss = d.received > 0 && !d.shown && !d.popup;
      if (miss) { if (!bad) bad = { ms: d.ms, received: d.received }; } else closeBad(d.ms);
      last = d.ms;
    }
    closeBad(last);
    const rows = LN.rows; if (LN.vis.length) lnScan(x.now); if (!rows.length) return out.slice(-3);
    const since = Math.min(...rows.map(r => r.first)); const vis = LN.vis.filter(t => x.now - t < DAY && t <= x.now); const names = rows.map(r => `${r.ep} ${r.title} ${Math.round(r.ctx / 1000)}K`).slice(0, 3).join(' / ');
    for (let i = 0; i < vis.length;) {
      let k = i; while (k + 1 < vis.length && vis[k + 1] - vis[k] <= visGap) k++;
      const a = Math.max(vis[i], since); const b = vis[k]; i = k + 1; if (b <= a) continue;
      const pts = [a, ...LN.sent.filter(t => t > a && t < b), b];
      for (let n = 1; n < pts.length; n++) {
        const gap = pts[n] - pts[n - 1]; if (gap <= graceMs) continue;
        out.push({ level: 'fail', what: `긴 대화 옮기기 안내가 VMO 창에 ${Math.round(gap / 1000)}초 동안 안 나감 ${hm(pts[n - 1])}`, detail: `안내 대상 ${rows.length}건(${names}) · 대상 처음 안 시각 ${hm(since)} · VMO 창 보인 구간 ${hm(a)} ~ ${hm(b)} · 안내 송신(longSess) 없는 구간 ${hm(pts[n - 1])} ~ ${hm(pts[n])}`, key: `S13|${u.id}|${pts[n - 1]}`, ms: pts[n] });
      }
    }
    return out.slice(-3);
  },
  // U83 VM 설정에서 JSON 파일을 열면 VMU 를 띄운 뒤 파일을 보임(개선안 20261214005029_SELF · 2026-12-07 14:47 지적)
  //   읽을 기록 = events.jsonl 의 vmu.open { ms, wb, key, id, from, file }. from = 창을 연 곳: 'settings.file'(VM 설정 파일 열기), 'menu.file'(메뉴 파일 열기)
  //   vmu.open 을 쓰는 코드는 2026-12-17 현재 없음(workbench.js 는 이 안의 대상 밖). 기록이 없거나 from 이 없으면 판정 안 함
  //   실패 = from 이 파일 열기이고 앞뒤 windowSec(기본 10초) 안에 화면 ID 가 있는 업무 실행 시작 기록이 없음. 창 1개 = 1건
  fileOpenSpawnsVmu(u, x) {
    const winMs = (Number(u.params.windowSec) || 10) * 1000; const out = []; const seen = new Set(); const evs = x.events || [];
    for (const e of evs) {
      const src = e.type === 'vmu.open' ? FILE_OPEN_FROM.get(e.from) : ''; if (!src || !e.ms || e.ms > x.now || x.now - e.ms >= DAY) continue;
      const key = String(e.key || `${e.wb || 0}_${e.ms}`); if (seen.has(key)) continue; seen.add(key);
      if (evs.some(r => SCREEN_RUN_TYPES.has(r.type) && r.screen && Math.abs((r.ms || 0) - e.ms) <= winMs)) continue;
      out.push({ level: 'fail', what: `${src} 파일 열기 때 VMU 창 열림 ${hm(e.ms)}`, detail: `출처 ${e.from} · 창 키 ${key} · 창 화면 ID ${e.id || '없음'}${e.file ? ` · 파일 ${String(e.file).slice(0, 160)}` : ''} · 앞뒤 ${winMs / 1000}초 안 화면 업무 실행 기록 없음`, key: `S13|${u.id}|${key}`, ms: e.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U109 프롬프트를 보낸 뒤 응답이 없는데 Console 에 'VM 대기' 가 나오지 않음(개선안 20261213094929_SELF · 2026-12-10 14:29 지적)
  //   전송, 첫 응답, 칩 표시 시각을 남기는 기록이 2026-12-17 현재 없음(workbench.js 는 이 안의 대상 밖). 그래서 웹뷰 칩 코드를 가짜 화면에서 돌려 판정함
  //   읽을 원문 = vmDir()/workbench.js 의 'let HB=Date.now(),FZ=false,PEND=null;' 줄부터 visibilitychange 줄 앞까지. 파일이 없으면 판정 안 함
  //   실패 = 보내는 중 칩 뒤 살아 있음 신호(hb)만 오고 waitSec(기본 2초) 지났는데 칩이 지워졌거나 'VM 대기 N초' 글이 없음
  //        또는 전송, 첨부, 이미지 붙여넣기 중 칩을 붙이지 않는 곳이 있음, 메시지 받는 곳이 vmAlive 를 부르지 않음
  pendingWaitShown(u, x) {
    const f = path.join(vmDir(), 'workbench.js'); let src, ms; try { src = fs.readFileSync(f, 'utf8'); ms = fs.statSync(f).mtimeMs; } catch { return []; }
    const waitMs = (Number((u.params || {}).waitSec) || 2) * 1000; const key = k => `S13|${u.id}|${k}`; const out = []; const at = `workbench.js ${hm(ms)}`;
    const L = src.split(/\r?\n/); const a = L.findIndex(l => l.startsWith('let HB=Date.now(),FZ=false,PEND=null;')); const b = L.findIndex((l, i) => i > a && l.startsWith("document.addEventListener('visibilitychange'"));
    if (a < 0 || b < 0) return [{ level: 'fail', what: 'Console 대기 칩 코드를 찾지 못함', detail: `${at} · PEND 선언 줄 ${a + 1}, visibilitychange 줄 ${b + 1}`, key: key('code'), ms }];
    const mk = c => ({ cls: c, textContent: '', removed: false, remove() { this.removed = true; } }); const chat = { kids: [], scrollTop: 0, scrollHeight: 0, lastChild: null, appendChild(d) { this.kids.push(d); this.lastChild = d; } };
    const doc = { visibilityState: 'visible', body: { classList: { add() { }, remove() { } } } }; const $ = id => (id === 'chat' ? chat : id === 'vmfz' ? mk('vmfz') : null); const el = (t, c, s) => Object.assign(mk(c), { textContent: s || '' });
    let chip = null, txt = '';
    try {
      const api = new Function('$', 'el', 'document', L.slice(a, b).join('\n').replace(/\\\\/g, '\\') + '\nreturn { vmAlive, vmPend, vmFzTick, get: () => PEND };')($, el, doc);
      api.vmPend('보내는 중'); chip = chat.kids[chat.kids.length - 1]; const p = api.get(); const t0 = p ? p.t0 : Date.now();
      api.vmAlive({ type: 'hb' }); api.vmFzTick(t0 + waitMs / 2); api.vmAlive({ type: 'hb' }); api.vmFzTick(t0 + waitMs); txt = chip ? chip.textContent : '';
    } catch (e) { return [{ level: 'fail', what: 'Console 대기 칩 코드 실행 오류', detail: `${at} 줄 ${a + 1}~${b} · ${String(e && e.message || e).slice(0, 200)}`, key: key('run'), ms }]; }
    if (!chip || chip.removed || !/VM 대기 \d+초/.test(txt)) out.push({ level: 'fail', what: `프롬프트 전송 뒤 ${waitMs / 1000}초 응답 없음에 'VM 대기' 표시 안 됨`, detail: `${at} 줄 ${a + 1}~${b} 칩 재생 · 살아 있음 신호(hb) 2번 뒤 칩 ${!chip ? '없음' : chip.removed ? '지워짐' : `글 '${txt}'`}`, key: key('chip'), ms });
    const miss = [['보내는 중', '전송'], ['첨부 창 여는 중', '첨부'], ['이미지 붙이는 중', '이미지 붙여넣기']].filter(([k]) => !src.includes(`vmPend('${k}')`)).map(([, n]) => n);
    if (miss.length) out.push({ level: 'fail', what: `${miss.join(', ')} 때 대기 칩을 붙이지 않음`, detail: `${at} 에 vmPend 호출 없음: ${miss.join(', ')}`, key: key('pend'), ms });
    if (!/vmAlive\(m\)/.test(src)) out.push({ level: 'fail', what: 'VM 메시지를 받아도 대기 칩 판정을 부르지 않음', detail: `${at} 에 vmAlive(m) 호출 없음`, key: key('alive'), ms });
    return out;
  },
  // U114 VMA 에서 프롬프트 입력 뒤 실제 실행될 때까지 대기 메시지와 대기 시간이 보이지 않음(개선안 20261217042940_SELF · 2026-12-15 17:01 지적)
  //   칩 표시 기록은 2026-12-18 현재 남지 않음(workbench.js 는 이 안의 대상 밖). 그래서 실행 기록의 메시지를 웹뷰 칩 코드에 같은 순서, 같은 간격으로 다시 넣어 판정함
  //   읽을 기록 = P().vibeDir/history/<화면 또는 _공통>/<실행>/console.jsonl(최근 params.hours 시간, 기본 24)의 chat user 줄부터 AI 첫 출력(thinking, assistant, tool, result) 줄 앞까지
  //   칩 코드 = vmDir()/workbench.js 의 'let HB=Date.now(),FZ=false,PEND=null;' 줄부터 visibilitychange 줄 앞까지(U109 와 같은 범위). 파일이 없으면 판정 안 함
  //   첫 출력 전에 다음 user 줄이 오면 그 줄부터 새 턴. claude start 가 아닌 claude 줄(실행 끝)이 먼저 오면 출력 없는 턴이라 뺌
  //   실패 = 전송부터 첫 출력까지 params.minGapSec(기본 30초) 넘는 턴에서 첫 출력 직전에 칩이 없거나 지워졌거나 '대기 N초' 글이 없음. 턴마다 1건, 최대 params.maxItems(기본 10)건
  sendWaitChipLost(u, x) {
    const f = path.join(vmDir(), 'workbench.js'); let src, wms; try { src = fs.readFileSync(f, 'utf8'); wms = fs.statSync(f).mtimeMs; } catch { return []; }
    const pr = u.params || {}; const now = (x && x.now) || Date.now(); const hours = Number(pr.hours) || 24; const since = now - hours * 3600000;
    const gapMs = (Number(pr.minGapSec) || 30) * 1000; const maxN = Number(pr.maxItems) || 10; const key = k => `S13|${u.id}|${k}`; const at = `workbench.js ${hm(wms)}`;
    const L = src.split(/\r?\n/); const a = L.findIndex(l => l.startsWith('let HB=Date.now(),FZ=false,PEND=null;')); const b = L.findIndex((l, i) => i > a && l.startsWith("document.addEventListener('visibilitychange'"));
    if (a < 0 || b < 0) return [{ level: 'fail', what: 'Console 대기 칩 코드를 찾지 못함', detail: `${at} · PEND 선언 줄 ${a + 1}, visibilitychange 줄 ${b + 1}`, key: key('code'), ms: wms }];
    let fac; try { fac = new Function('$', 'el', 'document', 'setTimeout', L.slice(a, b).join('\n').replace(/\\\\/g, '\\') + '\nreturn { vmAlive, vmPend, vmFzTick, get: () => PEND };'); }
    catch (e) { return [{ level: 'fail', what: 'Console 대기 칩 코드 실행 오류', detail: `${at} 줄 ${a + 1}~${b} · ${String(e && e.message || e).slice(0, 200)}`, key: key('run'), ms: wms }]; }
    const OUT = new Set(['thinking', 'assistant', 'tool', 'result']);
    // 턴 1개 재생: 보낸 시각 t0 에 칩을 붙이고 사이 메시지를 같은 간격으로 넣은 뒤 첫 출력 1ms 전 칩 상태를 돌려줌
    const replay = (msgs, t0, tOut) => {
      const mk = c => ({ cls: c, textContent: '', removed: false, remove() { this.removed = true; } }); const chat = { kids: [], scrollTop: 0, scrollHeight: 0, lastChild: null, appendChild(d) { this.kids.push(d); this.lastChild = d; } };
      const doc = { visibilityState: 'visible', body: { classList: { add() { }, remove() { } } } }; const $ = id => (id === 'chat' ? chat : id === 'vmfz' ? mk('vmfz') : null); const el = (t, c, s) => Object.assign(mk(c), { textContent: s || '' });
      const api = fac($, el, doc, () => 0); api.vmPend('보내는 중'); const chip = chat.kids[chat.kids.length - 1]; const p = api.get(); const base = p ? p.t0 : Date.now();
      for (const d of msgs) { api.vmFzTick(base + (d.t - t0)); api.vmAlive(d.m); }
      api.vmFzTick(base + (tOut - t0) - 1); const cur = api.get();
      return { chip, gone: !chip || chip.removed || !cur || cur.el !== chip, txt: chip ? String(chip.textContent || '') : '' };
    };
    const hist = path.join(P().vibeDir, 'history'); const bad = []; let turns = 0, long = 0;
    try {
      for (const da of lsDir(hist)) {
        if (!da.isDirectory()) continue;
        for (const db of lsDir(path.join(hist, da.name))) {
          if (!db.isDirectory()) continue;
          const cf = path.join(hist, da.name, db.name, 'console.jsonl'); let st, txt; try { st = fs.statSync(cf); if (st.mtimeMs < since) continue; txt = fs.readFileSync(cf, 'utf8'); } catch { continue; }
          const rows = []; txt.split(/\r?\n/).forEach((l, i) => { if (!l) return; let d; try { d = JSON.parse(l); } catch { return; } if (d && d.m && typeof d.m === 'object') rows.push({ t: Number(d.t) || 0, m: d.m, n: i + 1 }); });
          let cur = null;
          for (const r of rows) {
            const m = r.m;
            if (m.type === 'chat' && m.role === 'user') { cur = { t0: r.t, n: r.n, msgs: [r] }; continue; }
            if (!cur) continue;
            if (m.type === 'chat' && OUT.has(m.role)) {
              const t0 = cur.t0, gap = r.t - t0; const turn = cur; cur = null; if (t0 < since) continue; turns++;
              if (!(gap > gapMs)) continue; long++;
              const v = replay(turn.msgs, t0, r.t);
              if (v.gone || !/대기 \d+초/.test(v.txt)) bad.push({ at: `${da.name}/${db.name}/console.jsonl:${turn.n}`, gap, why: v.gone ? '칩 지워짐' : `칩 글 '${v.txt.slice(0, 30)}'`, t: t0 });
              continue;
            }
            if (m.type === 'claude' && m.state !== 'start') { cur = null; continue; }
            cur.msgs.push(r);
          }
        }
      }
    } catch (e) { return [{ level: 'fail', what: 'Console 대기 칩 재생 오류', detail: `${at} 줄 ${a + 1}~${b} · ${String(e && e.message || e).slice(0, 200)}`, key: key('run'), ms: wms }]; }
    return bad.slice(0, maxN).map(v => ({ level: 'fail', what: `프롬프트 전송 뒤 첫 출력까지 ${Math.round(v.gap / 1000)}초 동안 대기 칩이 보이지 않음`, detail: `${v.at} · ${v.why} · 최근 ${hours}시간 턴 ${turns}개 중 ${Math.round(gapMs / 1000)}초 넘는 턴 ${long}개, 실패 ${bad.length}개 · ${at} 줄 ${a + 1}~${b} 재생`, key: key(v.at), ms: v.t }));
  },
  // U108 방금 입력한 프롬프트가 추천 프롬프트로 다시 보임(개선안 20261213094924_SELF · 2026-12-10 14:28 지적)
  //   추천 글은 웹뷰로만 가고(workbench.js sugg:rec) 실행 기록(console.jsonl, meta.json)에 남지 않음(2026-12-17 확인). 기록 추가는 workbench.js 수정이라 이 안의 대상 밖
  //   그래서 걸러내는 코드를 판정함. 읽을 원문 = vmDir()/next-prompt.js(없으면 판정 안 함), vmDir()/workbench.js(없으면 3번 판정 안 함)
  //   실패 1 = next-prompt.js 의 similar(), ECHO_MIN 을 못 읽음 또는 실행 오류
  //   실패 2 = 보낸 글 표본(params.samples, 기본 지적 원문)에 VM 머리말(WB_REF)을 붙이거나 기호, 띄어쓰기만 바꾼 추천이 similar() < ECHO_MIN
  //   실패 3 = make() 가 보낸 글(ask, o.recent)과 비슷한 추천을 버리지 않음, workbench.js 가 최근 보낸 글(recent)을 넘기지 않음
  nextPromptEcho(u, x) {
    const f = path.join(vmDir(), 'next-prompt.js'); let src, ms; try { src = fs.readFileSync(f, 'utf8'); ms = fs.statSync(f).mtimeMs; } catch { return []; }
    const key = k => `S13|${u.id}|${k}`; const at = `next-prompt.js ${hm(ms)}`; const out = []; let np;
    try { const m = { exports: {} }; new Function('module', 'exports', 'require', src)(m, m.exports, () => ({})); np = m.exports; } catch (e) { return [{ level: 'fail', what: '추천 프롬프트 걸러내기 코드 실행 오류', detail: `${at} · ${String(e && e.message || e).slice(0, 200)}`, key: key('code'), ms }]; }
    const min = Number(np && np.ECHO_MIN);
    if (!np || typeof np.similar !== 'function' || !(min > 0)) return [{ level: 'fail', what: '추천 프롬프트 걸러내기 코드를 찾지 못함', detail: `${at} · similar ${typeof (np && np.similar)}, ECHO_MIN ${np && np.ECHO_MIN}`, key: key('code'), ms }];
    const samples = (Array.isArray((u.params || {}).samples) && u.params.samples.length ? u.params.samples : [u.quote || '방금 입력했던 프롬프트가 추천 프롬프트로 보이고 있습니다. 보완해주세요.']).map(String).filter(s => s.trim().length >= 8);
    const miss = [];
    for (const s of samples) {
      const pairs = [[`[화면 SCP0001] 룰 확인${WB_REF}${s}`, s], [s, `${s.replace(/[.,!?。]/g, '').replace(/\s+/g, '  ')} `]];
      for (const [sent, rec] of pairs) { let v; try { v = np.similar(rec, sent); } catch (e) { v = NaN; } if (!(v >= min)) miss.push(`'${s.slice(0, 30)}' ${Number.isFinite(v) ? v.toFixed(2) : '오류'}`); }
    }
    if (miss.length) out.push({ level: 'fail', what: `보낸 글과 같은 추천을 비슷하다고 보지 않음(기준 ${min})`, detail: `${at} · similar 값 ${miss.slice(0, 3).join(', ')}`, key: key('similar'), ms });
    const mk = (src.match(/function make\([\s\S]*?\n\}/) || [''])[0];
    if (!/o\.recent/.test(mk) || !/similar\(c,\s*a\)\s*>=\s*ECHO_MIN/.test(mk)) out.push({ level: 'fail', what: '추천 글이 보낸 글과 비슷해도 버리지 않음', detail: `${at} make() 에 ${/o\.recent/.test(mk) ? '' : 'o.recent 읽기 없음 '}${/similar\(c,\s*a\)\s*>=\s*ECHO_MIN/.test(mk) ? '' : 'similar(c, a) >= ECHO_MIN 비교 없음'}`.trim(), key: key('filter'), ms });
    const wf = path.join(vmDir(), 'workbench.js'); let wsrc = null; try { wsrc = fs.readFileSync(wf, 'utf8'); } catch { /* workbench.js 없음 = 3번 판정 안 함 */ }
    if (wsrc !== null) {
      const sendRecent = /type:'sugg:ask'[^\n]*recent:/.test(wsrc); const hostRecent = /case 'sugg:ask'[^\n]*\brecent:/.test(wsrc);
      if (!sendRecent || !hostRecent) out.push({ level: 'fail', what: '최근 보낸 글을 추천 걸러내기에 넘기지 않음', detail: `workbench.js ${!sendRecent ? '웹뷰 sugg:ask 에 recent 없음 ' : ''}${!hostRecent ? "case 'sugg:ask' 의 make() 에 recent 없음" : ''}`.trim(), key: key('recent'), ms });
    }
    return out;
  },
  // U106 CONSOLE 에 사용자가 입력하지 않은 프롬프트 글(VM 머리말)이 보임(개선안 20261213022103_SELF · 2026-12-10 10:23 지적)
  //   읽을 기록 = P().vibeDir/history/<화면 또는 _공통>/<실행>/console.jsonl 의 m.type chat, m.role user 줄(최근 params.hours 시간, 기본 24)
  //   걷어내기 = vmDir()/workbench.js 의 bareQ 원문을 그대로 실행(workbench.js 없으면 판정 안 함, bareQ 를 못 읽으면 실패 code)
  //   실패 shown = 걷어낸 글의 첫 줄(@경로 줄 다음)에 VM 머리말('[화면 …] 대상 = ', '[화면 …] 룰: ', ' — 참고 후: ')이 남은 줄이 params.minCount(기본 1)건 이상
  injectedPromptShown(u, x) {
    const pr = u.params || {}; const now = (x && x.now) || Date.now(); const hours = Number(pr.hours) || 24; const since = now - hours * 3600000; const minN = Number(pr.minCount) || 1;
    const key = k => `S13|${u.id}|${k}`;
    const wf = path.join(vmDir(), 'workbench.js'); let src, wms; try { src = fs.readFileSync(wf, 'utf8'); wms = fs.statSync(wf).mtimeMs; } catch { return []; }
    const line = src.split(/\r?\n/).find(l => l.startsWith('function bareQ(')); let bareQ;
    try { if (!line) throw new Error('function bareQ( 줄 없음'); bareQ = new Function(line.replace(/\\\\/g, '\\') + '\nreturn bareQ;')(); if (typeof bareQ !== 'function') throw new Error('bareQ 함수 아님'); }
    catch (e) { return [{ level: 'fail', what: 'CONSOLE 질문 줄 머리말 걷어내기 코드를 찾지 못함', detail: `workbench.js ${hm(wms)} · ${String(e && e.message || e).slice(0, 200)}`, key: key('code'), ms: wms }]; }
    const HEAD = /^\[화면 [^\]\n]*\][^\n]{0,400}?(?:대상 = |룰: )| — 참고 후: /;
    const first = s => (String(s).replace(/^(?:@\S+[ \t]*)+\r?\n/, '').replace(/^\s+/, '').split(/\r?\n/)[0] || '');
    const hist = path.join(P().vibeDir, 'history'); const bad = []; let seen = 0;
    for (const a of lsDir(hist)) {
      if (!a.isDirectory()) continue;
      for (const b of lsDir(path.join(hist, a.name))) {
        if (!b.isDirectory()) continue;
        const f = path.join(hist, a.name, b.name, 'console.jsonl'); let st, txt; try { st = fs.statSync(f); if (st.mtimeMs < since) continue; txt = fs.readFileSync(f, 'utf8'); } catch { continue; }
        txt.split(/\r?\n/).forEach((l, i) => {
          if (!l.includes('"user"')) return; let d; try { d = JSON.parse(l); } catch { return; }
          const m = d && d.m; if (!m || m.type !== 'chat' || m.role !== 'user') return; const t = Number(d.t) || st.mtimeMs; if (t < since) return; seen++;
          let q; try { q = bareQ(m.text); } catch { q = String(m.text || ''); }
          const h = first(q); if (HEAD.test(h)) bad.push({ at: `${a.name}/${b.name}/console.jsonl:${i + 1}`, h: h.slice(0, 60), t });
        });
      }
    }
    if (bad.length < minN) return [];
    return [{ level: 'fail', what: `CONSOLE 질문 줄에 입력하지 않은 VM 머리말이 남음 ${bad.length}건`, detail: `최근 ${hours}시간 사용자 글 ${seen}건 중 ${bad.length}건 · workbench.js ${hm(wms)} bareQ 적용 뒤 · ${bad.slice(0, 3).map(b => `${b.at} '${b.h}'`).join(', ')}`, key: key('shown'), ms: Math.max(...bad.map(b => b.t)) }];
  },
  // U107 방금 조치한 것과 같거나 비슷한 건이 확인 필요 알림으로 다시 올라옴(개선안 20261213094917_SELF · 2026-12-10 14:03 지적)
  //   앞 처리 = .vibe/orch/need_handled.json 의 확인, 제거 기록(kind snooze 는 1시간 보류라 뺌) + 사용자가 조치를 지시하고(userAsked) 해결, 닫힘이 된 사건
  //   알림 = 사건 파일 status need-user 이고 VMO 창 확인 필요 줄에 보인 시각(shownMs, orch-watch markShown)이 있는 사건. 보이지 않은 사건은 알림 아님
  //   같은 건 = orch-watch simKey(규칙 + 숫자, 일자 뺀 제목)가 같거나 사건 서명(sig)이 같음. 다른 사건 id 만 셈
  //   실패 = 보인 시각이 앞 처리 시각 뒤 hours(harness needSimilarHours, 없으면 params.hours, 기본 24시간) 안. 사건마다 1건
  needUserRepeat(u, x) {
    const w = mod('orch-watch'); const sk = (w && typeof w.simKey === 'function') ? w.simKey : (i => `${String((i && i.rule) || '')}|${String((i && i.title) || '').replace(/\bU\d+\b/g, '').replace(/\d{4}-\d{2}-\d{2}(?:[ T][\d:]+)?/g, '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()}`);
    const c = (x && x.cfg) || {}; const hrs = c.needSimilarHours != null ? Number(c.needSimilarHours) || 0 : (Number((u.params || {}).hours) || 24); if (!(hrs > 0)) return [];
    const win = hrs * 3600000; const incs = (x && x.incidents) || [];
    const hd = readJson(path.join(P().vibeDir, 'orch', 'need_handled.json'), []);
    const prior = (Array.isArray(hd) ? hd : []).filter(h => h && h.kind !== 'snooze' && Number(h.at) > 0).map(h => ({ id: String(h.id || ''), key: String(h.key || ''), sig: '', at: Number(h.at), how: h.kind === 'remove' ? '제거' : '확인' }))
      .concat(incs.filter(i => i && i.userAsked && done(i.status)).map(i => ({ id: i.id, key: sk(i), sig: String(i.sig || ''), at: Number(i.lastMs) || Number(i.ms) || 0, how: '조치' })).filter(p => p.at > 0));
    if (!prior.length) return [];
    const out = [];
    for (const i of incs) {
      if (!i || i.status !== 'need-user' || i.notice || i.reload) continue; const t = Number(i.shownMs) || 0; if (!t || x.now - t > DAY) continue;
      const k = sk(i); const sg = String(i.sig || '');
      const p = prior.filter(q => q.id !== i.id && (q.key === k || (sg && q.sig === sg)) && t > q.at && t - q.at <= win).sort((a, b) => b.at - a.at)[0]; if (!p) continue;
      out.push({ level: 'fail', what: `${p.how}한 건과 같은 확인 필요 알림 다시 보임 ${i.id}`, detail: `${i.id} 보인 시각 ${hm(t)} · 앞 ${p.how} ${p.id} ${hm(p.at)}(${Math.round((t - p.at) / 60000)}분 뒤, 기준 ${hrs}시간) · ${String(i.title || '').slice(0, 100)}`, key: `S13|${u.id}|${i.id}`, ms: t });
    }
    return out;
  },
  // U77 정형 업무 입력 POPUP 선택 목록에 PKG, SSP 화면이 빠짐(개선안 20261213234926_SELF · 2026-12-04 14:57 지적)
  //   읽을 기록 = .vibe/prompt_catalog/routine_options.json(scripts/routine_options.py 출력) batch[].kind, screens[].id 앞 글자
  //   실패 = 객체 종류 params.kinds(기본 PKG, SP, JOB)나 화면 모듈 params.modules(기본 SCP, SSP, DM)의 건수 0. DM 은 DMF0004 처럼 이름이 DM 으로 시작하는 화면
  //   FP 는 메뉴 마스터(SCM_ADM_MNU_M)에 FP 로 시작하는 화면이 0건(2026-12-10 10:16 목록)이라 실패로 세지 않고 params.noteModules(기본 FP) 건수만 detail 에 적음
  //   파일이 없으면 판정 안 함(POPUP 을 연 적 없음)
  //   개선안 20261213234928_SELF: 표시 조건도 봄. routine_work.json fields 중 src batch, screens 칸에 groups(거르기 단추)가 없고
  //   그 종류(batch kind)나 모듈(screens id 앞 영문)의 첫 항목 순번(목록 파일 순서, 1부터)이 workbench.js TFMAX(그리는 건수)를 넘으면 실패
  //   TFMAX = vmDir()/workbench.js 의 'TFMAX=숫자', 못 읽으면 params.tfmax(기본 300). routine_work.json 이 없으면 표시 조건 판정 안 함
  routineOptionCoverage(u, x) {
    const p = u.params || {}; const f = path.join(P().vibeDir, 'prompt_catalog', 'routine_options.json'); let ms; try { ms = fs.statSync(f).mtimeMs; } catch { return []; }
    const arr = (v, d) => (Array.isArray(v) && v.length ? v.map(String) : d); const key = k => `S13|${u.id}|${k}`; const o = readJson(f, null);
    if (!o || !Array.isArray(o.batch) || !Array.isArray(o.screens)) return [{ level: 'fail', what: '정형 업무 선택 목록 파일을 읽지 못함', detail: `routine_options.json(${hm(ms)})에 batch, screens 목록이 없음`, key: key('read'), ms }];
    const nk = k => o.batch.filter(b => b && b.kind === k).length; const nm = m => o.screens.filter(s => s && String(s.id || '').toUpperCase().startsWith(m)).length;
    const kinds = arr(p.kinds, ['PKG', 'SP', 'JOB']).map(k => [k, nk(k)]); const mods = arr(p.modules, ['SCP', 'SSP', 'DM']).map(m => [m, nm(m)]); const notes = arr(p.noteModules, ['FP']).map(m => [m, nm(m)]);
    const txt = a => a.map(([k, n]) => `${k} ${n}건`).join(', '); const detail = `routine_options.json ${o.at || hm(ms)} · 객체 ${txt(kinds)} · 화면 ${txt(mods.concat(notes))}`;
    const bad = (a, nmT, pre) => a.filter(([, n]) => !n).map(([k]) => ({ level: 'fail', what: `정형 업무 선택 목록에 ${k} ${nmT} 0건`, detail, key: key(`${pre}|${k}`), ms }));
    return [...bad(kinds, '객체', 'kind'), ...bad(mods, '화면', 'module'), ...routineShowFails(u, o, kinds, mods, key, ms)];
  },
  // U75 VM 답변이 영어로 나옴(개선안 20261210000602_SELF · 2026-12-04 13:51 지적 '갑자기 영문으로 나오네요')
  //   읽을 기록 = .vibe/history/<화면 또는 _공통>/<시각>_claude/console.jsonl 중 24시간 안에 바뀐 파일의 답변 줄(m.type chat, role assistant). thinking, 도구 줄 = 판정 안 함
  //   비율 = 한글 글자 / (한글 + 영문 글자). 코드, 링크, 경로, 파일 이름, 식별자, 인용은 빼고 셈(arlBody)
  //   실패 = 비율이 minPct(기본 30%) 미만인 답변이 있음(실행마다 1건). 뺀 뒤 글자 수가 minChars(기본 40자) 미만, Claude CLI 고정 오류 글(ARL_CLI_RE) = 판정 안 함
  //   체인 기록과 claude 기록에 같은 답변이 두 번 남으므로 시각, 글이 같으면 1번만 셈
  aiReplyLanguage(u, x) {
    const minPct = Number(u.params.minPct) || 30; const minChars = Number(u.params.minChars) || 40; const out = []; const seen = new Set();
    const hd = path.join(P().vibeDir, 'history');
    for (const s of lsDir(hd)) {
      if (!s.isDirectory()) continue;
      for (const r of lsDir(path.join(hd, s.name))) {
        if (!r.isDirectory()) continue; const f = path.join(hd, s.name, r.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
        if (x.now - stt.mtimeMs > DAY) continue;
        let c = MT_CACHE.get(f);
        if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: mtRecs(f) }; MT_CACHE.set(f, c); }
        const bad = []; let n = 0;
        for (const o of c.recs) {
          if (o.type !== 'chat' || o.role !== 'assistant' || x.now - o.t > DAY || ARL_CLI_RE.test(o.text)) continue;
          const k = `${o.t}|${o.text}`; if (seen.has(k)) continue; seen.add(k);
          const b = arlBody(o.text); const ko = (b.match(/[가-힣]/g) || []).length; const all = ko + (b.match(/[A-Za-z]/g) || []).length;
          if (all < minChars) continue; n++;
          if (ko * 100 < minPct * all) bad.push({ t: o.t, pct: Math.floor(ko * 100 / all), head: o.text.replace(/\s+/g, ' ').trim().slice(0, 80) });
        }
        if (!bad.length) continue; const last = bad[bad.length - 1];
        out.push({ level: 'fail', what: `AI 답변 영어 ${bad.length}건 ${hm(last.t)}`, detail: `${path.join(s.name, r.name)} console.jsonl, 판정한 답변 ${n}건 중 한글 ${minPct}% 미만 ${bad.length}건 · 마지막 ${hm(last.t)} 한글 ${last.pct}% '${last.head}'`, key: `S13|${u.id}|${r.name}`, ms: last.t });
      }
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U66 VMA 보고 완료 뒤 후속 작업이 오래 걸림(개선안 20261205150228_SELF · 2026-12-03 23:39 지적)
  //   읽을 기록 = .vibe/history/<화면 또는 _공통>/<시각>_claude/console.jsonl 중 24시간 안에 바뀐 파일
  //   턴 = 앞 턴 끝(run done, claude end) 뒤 ~ 이번 턴 끝. 최종 보고 = 턴 끝 앞 마지막 assistant 글
  //   실패 = 최종 보고 시각 → 턴 끝 시각이 tailSec(기본 60초) 넘음. 그 사이 도구 호출 수, 다른 작업 ID 대기 글이 있으면 detail 에 적음
  //   Stop hook 실행 시각은 기록 파일이 없어 읽지 않음(auto-improve-on-stop.js 기록 없음). 끝나지 않은 턴 = 판정 안 함
  postReportTail(u, x) {
    const tailMs = (Number(u.params.tailSec) || 60) * 1000; const out = [];
    const hd = path.join(P().vibeDir, 'history');
    for (const s of lsDir(hd)) {
      if (!s.isDirectory()) continue;
      for (const r of lsDir(path.join(hd, s.name))) {
        if (!r.isDirectory()) continue; const f = path.join(hd, s.name, r.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
        if (x.now - stt.mtimeMs > DAY) continue;
        let c = PT_CACHE.get(f);
        if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: ptRecs(f) }; PT_CACHE.set(f, c); }
        for (const it of ptJudge(c.recs, x.now, tailMs)) out.push({ level: 'fail', what: `보고 완료 뒤 턴 종료까지 ${Math.round(it.tail / 1000)}초 ${hm(it.ms)}`, detail: `${path.join(s.name, r.name)} console.jsonl, 최종 보고 ${hm(it.at)} '${it.head}', 턴 끝 ${hm(it.ms)}(${it.end}), 보고 뒤 도구 ${it.tools}건${it.toolNames ? `(${it.toolNames})` : ''}${it.wait ? `, 다른 작업 대기 ${it.wait}` : ''}`, key: `S13|${u.id}|${r.name}|${it.ms}`, ms: it.ms });
      }
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U67, U68 VMA 가 보고 뒤 사용자 입력 없이 결과를 다시 내거나 다른 작업 감시 때문에 실행이 이어짐(개선안 20261205150853_VISION · 2026-12-03 23:54, 23:55 지적)
  //   읽을 기록 = .vibe/orch/events.jsonl 끝 4MB 중 win vma 의 claude.start, claude.label, claude.result, claude.end. 실행 = wb + childPid
  //   보고 = claude.result(중간 보고 claude.midResult 는 보고로 세지 않음). 실패 = 첫 보고 뒤 claude.label 없이 나온 claude.result 1회 이상, 또는 마지막 보고 → claude.end 가 tailSec(기본 60초) 넘음
  //   끝나지 않은 실행, 24시간 지난 실행 = 판정 안 함. 오류 아닌 0턴 결과(resume 시작 때 CLI 가 내는 빈 결과) = 보고로 세지 않음(개선안 20261210024501_INC)
  //   마지막 보고 → claude.end 시간에서 같은 pid 의 확장 멈춤 구간(host_block.jsonl)과 겹친 시간을 뺌(개선안 20261211172330_INC). 절전, 창 닫힘도 뺌(elapsed)
  postReportNoInput(u, x) {
    const tailMs = (Number(u.params.tailSec) || 60) * 1000; const out = []; const runs = new Map();
    for (const e of prniTail()) {
      if (!e || e.win !== 'vma' || typeof e.type !== 'string' || !e.type.startsWith('claude.')) continue;
      const k = `${e.wb}|${e.childPid}`; const ms = Number(e.ms) || 0;
      if (e.type === 'claude.start') { runs.set(k, { start: ms, first: 0, last: 0, noInput: 0, label: false, head: String(e.label || '').slice(0, 60), mid: 0 }); continue; }
      const r = runs.get(k); if (!r) continue;
      if (e.type === 'claude.label') { if (r.first) r.label = true; }
      else if (e.type === 'claude.midResult') r.mid++;
      else if (e.type === 'claude.result' && e.turns === 0 && !e.isError) continue;
      else if (e.type === 'claude.result') { if (!r.first) r.first = ms; else if (!r.label) r.noInput++; r.last = ms; r.label = false; }
      else if (e.type === 'claude.end') {
        runs.delete(k); if (!r.first || x.now - ms > DAY) continue; let tail = ms - r.last; let blk = 0;
        if (tail > tailMs) { const el = elapsed(x, r.last, ms, [e.pid]); tail = el.ms; blk = el.paused; }
        if (!r.noInput && tail <= tailMs) continue;
        // 개선안 20261216021142_INC: params.needWait(U68) = 그 실행 console.jsonl 첫 보고 → 끝 구간 assistant, meta 글에 대기 낱말 + 작업 ID 가 있을 때만 실패
        let wait = ''; if (u.params.needWait) { wait = prniWait(r.start, r.first, ms); if (!wait) continue; }
        const why = [r.noInput ? `보고 뒤 사용자 입력 없는 결과 ${r.noInput}회` : '', tail > tailMs ? `마지막 보고 뒤 ${Math.round(tail / 1000)}초 실행` : ''].filter(Boolean).join(', ');
        out.push({ level: 'fail', what: `VMA ${why} ${hm(ms)}`, detail: `events.jsonl 창 ${e.wb} 실행 '${r.head}' 첫 보고 ${hm(r.first)}, 마지막 보고 ${hm(r.last)}, 끝 ${hm(ms)}(종료 ${e.exit}${e.stoppedBy ? `, ${e.stoppedBy}` : ''}), 중간 보고 ${r.mid}회${blk ? `, 확장 멈춤 ${Math.round(blk / 1000)}초 제외` : ''}${wait ? `, 다른 작업 대기 ${wait}` : ''}`, key: `S13|${u.id}|${e.wb}|${ms}`, ms });
      }
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U62 VMA 에서 보낸 프롬프트가 CONSOLE 에 보이지 않음(개선안 20261205150224_SELF · 2026-12-03 22:42 지적)
  //   읽을 기록 = .vibe/orch/host_block.jsonl(host-lag.js 줄 = { from, to, ms }) 끝 2MB 중 24시간 안, ms >= minSec(기본 10초)
  //             + .vibe/history/<화면 또는 _공통>/<시각>_claude/console.jsonl 의 user 줄(m.type chat, role user) 시각 t
  //   멈춤 중에는 확장이 웹뷰 입력을 받지 못하고 CONSOLE 기록도 쓰지 못함. user 줄 t 가 멈춤 시작 ~ 끝 + graceSec(기본 5초) 안 = 멈춤 구간에 보낸 프롬프트가 그동안 CONSOLE 에 없었음 → 실패
  //   멈춤 밖에 기록된 user 줄, 10초 미만 멈춤 = 판정 안 함
  extHostBlock(u, x) {
    const minMs = (Number(u.params.minSec) || 10) * 1000; const graceMs = (Number(u.params.graceSec) || 5) * 1000; const out = [];
    const blocks = hbOf(x).map(r => ({ from: Date.parse(String(r.from || '')), to: Date.parse(String(r.to || '')), ms: Number(r.ms) || 0 }))
      .filter(b => Number.isFinite(b.from) && Number.isFinite(b.to) && b.ms >= minMs && x.now - b.to < DAY);
    if (!blocks.length) return out;
    const hd = path.join(P().vibeDir, 'history'); const users = [];
    for (const s of lsDir(hd)) {
      if (!s.isDirectory()) continue;
      for (const r of lsDir(path.join(hd, s.name))) {
        if (!r.isDirectory()) continue; const f = path.join(hd, s.name, r.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
        if (x.now - stt.mtimeMs > DAY) continue;
        let c = HB_CACHE.get(f);
        if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: mtRecs(f).filter(o => o.type === 'chat' && o.role === 'user') }; HB_CACHE.set(f, c); }
        for (const o of c.recs) users.push({ t: o.t, text: o.text, rel: path.join(s.name, r.name) });
      }
    }
    for (const b of blocks) {
      const hit = users.filter(o => o.t >= b.from && o.t <= b.to + graceMs); if (!hit.length) continue;
      const head = String(hit[0].text || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      out.push({ level: 'fail', what: `확장 멈춤 ${Math.round(b.ms / 1000)}초 동안 보낸 프롬프트가 CONSOLE 에 안 보임 ${hm(b.from)}`, detail: `멈춤 ${hm(b.from)}~${hm(b.to)} · 멈춤 뒤 CONSOLE 기록 ${hit.length}건 · 첫 기록 ${hm(hit[0].t)} ${hit[0].rel} '${head}'`, key: `S13|${u.id}|${b.from}`, ms: b.from });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U65 VMU, VMW CheckList 가 부하로 작업자 1개로 줄어 진행되지 않음(개선안 20261205150226_SELF · 2026-12-03 23:16 지적)
  //   읽을 기록 = 작업 로그 .vibe/jobs/<작업>/<화면>.log, .vibe/logs/*.log 중 24시간 안에 바뀐 파일 끝 tailKB(기본 1024KB)의
  //             '[부하 기록] HH:MM:SS <단계> 작업자 N · CPU x% · 여유 메모리 yMB · claude a개 bMB · node c개 ...' 줄(e2e_shard.py LoadSampler)
  //   판정 = 마지막 표본부터 거꾸로 작업자 workers(기본 1) 이하 표본이 이어지고 그 사이와 마지막 표본 뒤에 [부하 기록] 아닌 로그 줄이 없는 구간이 stallMin(기본 10분) 이상 = fail
  //   근거 = 구간 CPU 최대, claude, node 수 최대 + procs.jsonl 원장에 구간 끝 시각 살아 있는 claude, node 수(원장 밖 = 표본 수 - 원장 수) + mem.jsonl, cpu_check.jsonl 구간 끝 10분 안 가장 가까운 기록
  loadAdmitStall(u, x) {
    const maxW = Number(u.params.workers) || 1; const stallMs = (Number(u.params.stallMin) || 10) * 60000; const tailB = (Number(u.params.tailKB) || 1024) * 1024; const out = [];
    for (const f of laLogFiles(x.now)) {
      let stt; try { stt = fs.statSync(f); } catch { continue; } if (x.now - stt.mtimeMs > DAY) continue;
      let c = LA_CACHE.get(f);
      if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, st: laStall(laTail(f, tailB), stt.mtimeMs, maxW) }; LA_CACHE.set(f, c); }
      const s = c.st; if (!s || s.last.ms - s.first.ms < stallMs) continue;
      const reg = laRegistered(s.last.ms); const offC = Math.max(0, s.claudeN - reg.claude); const offN = Math.max(0, s.nodeN - reg.node);
      const near = (rows, k) => rows.map(r => ({ r, d: Math.abs(k(r) - s.last.ms) })).filter(o => Number.isFinite(o.d) && o.d <= 600000).sort((a, b) => a.d - b.d).map(o => o.r)[0];
      const mm = near(laJsonl('mem.jsonl'), r => locMs(r.at)); const cc = near(laJsonl('cpu_check.jsonl'), r => Date.parse(String(r.at || '')));
      const rel = path.relative(P().root, f); const mins = Math.round((s.last.ms - s.first.ms) / 60000);
      out.push({ level: 'fail', what: `CheckList 작업자 ${s.maxWorkers}개로 ${mins}분 동안 진행 없음(부하) ${hm(s.first.ms)}`,
        detail: `${rel} ${s.first.ln}~${s.last.ln}줄 표본 ${s.n}개, 단계 '${s.phase}', 그 사이 [부하 기록] 밖 로그 줄 0, CPU 최대 ${s.cpuMax}%, 여유 메모리 최소 ${s.memMin == null ? '미측정' : `${s.memMin}MB`}. claude 최대 ${s.claudeN}개 ${s.claudeMB}MB(원장 ${reg.claude}개, 원장 밖 ${offC}개), node 최대 ${s.nodeN}개(원장 ${reg.node}개, 원장 밖 ${offN}개), 원장 = procs.jsonl 끝 2MB`
          + `${mm ? `. mem.jsonl ${mm.at} 여유 ${mm.freeMB}MB, 상위 ${String(mm.top || '').slice(0, 120)}` : '. mem.jsonl 10분 안 기록 없음'}${cc && cc.vmoCpu != null ? `. cpu_check.jsonl VMO CPU ${cc.vmoCpu}%` : ''}`.slice(0, 900),
        key: `S13|${u.id}|${rel}|${s.first.ms}`, ms: s.first.ms });
    }
    return out.sort((a, b) => a.ms - b.ms).slice(-3);
  },
  // U51 작업관리자 CPU 50% 미만인데 VMO 는 90% 이상, 100% 로 표시함(개선안 20261204042623_SELF · 2026-12-03 12:04 지적)
  //   읽을 기록 = .vibe/orch/cpu_check.jsonl 끝 1MB(orch-state.js cpuCheck 가 5분에 1번 같은 시각 typeperf 로 잰 표본, 12-10 부터 80% 조건 없음, 칸 src · vmoCpu, taskMgr, winTime, winUtility)
  //   mem.jsonl 에는 CPU 값 칸 없음, fe_cpu.json 은 'FE 5173 CPU 코어 90% 미만' 글뿐이라 비교 표본으로 쓰지 않음
  //   비교 값 = taskMgr(orch-state.js 14:23 실측으로 작업관리자 값 = % Processor Time 으로 정정한 칸). 없으면 winTime, 그것도 없으면 winUtility(100 상한)
  //   판정(2026-12-10 개선안 20261210025217_SELF) = 24시간 안 표본에서 |vmoCpu - 비교 값| 이 diffPct(기본 15)%p 이상인 표본이 첫 표본부터 끝 표본까지 runMin(기본 10)분 이상 이어지면 fail
  //   cpu_check.jsonl 은 5분에 1번 기록하므로 3행 = 10분. 표본 사이가 gapMin(기본 15)분을 넘으면 끊긴 것으로 봄(VM 꺼짐)
  //   2026-12-13 개선안 20261210123618_INC(20261213180801_SELF 로 다시 반영): 두 값을 같은 초에 잰 행(src 'counter' 이고 pair 'same-second', pair 칸이 없으면 vmoAt 과 winAt 차이 1500ms 이하)만 비교함. 나머지 행은 건너뛰고 연속 판정을 끊지 않음
  cpuMetricMismatch(u, x) {
    const paired = r => r.src === 'counter' && r.vmoCpu != null && (r.pair ? r.pair === 'same-second' : Math.abs(Date.parse(String(r.vmoAt || '')) - Date.parse(String(r.winAt || ''))) <= 1500);
    const lim = Number(u.params.diffPct) || 15; const runMin = Number(u.params.runMin) || 10; const gapMs = (Number(u.params.gapMin) || 15) * 60000; const out = [];
    const win = r => { for (const k of ['taskMgr', 'winTime']) if (r[k] != null && Number.isFinite(Number(r[k]))) return { v: Number(r[k]), k }; return r.winUtility != null && Number.isFinite(Number(r.winUtility)) ? { v: Math.min(100, Number(r.winUtility)), k: 'winUtility' } : null; };
    const rows = laJsonl('cpu_check.jsonl').filter(paired).map(r => ({ r, ms: Date.parse(String(r.at || '')), w: win(r), vmo: Number(r.vmoCpu) }))
      .filter(o => Number.isFinite(o.ms) && x.now - o.ms < DAY && o.w && Number.isFinite(o.vmo)).sort((a, b) => a.ms - b.ms);
    let run = [];
    const flush = () => {
      const mins = run.length ? Math.round((run[run.length - 1].ms - run[0].ms) / 60000) : 0;
      if (run.length && mins >= runMin) {
        const s = run.map(o => `${hm(o.ms)} VMO ${o.vmo}% · ${o.w.k} ${o.w.v}%`).slice(-5).join(' / ');
        out.push({ level: 'fail', what: `VMO CPU 값이 작업관리자 값과 ${lim}%p 이상 다름 ${mins}분 연속 ${hm(run[0].ms)}`, detail: `cpu_check.jsonl ${hm(run[0].ms)}~${hm(run[run.length - 1].ms)} 표본 ${run.length}개 · 차이 최대 ${Math.max(...run.map(o => Math.abs(o.vmo - o.w.v)))}%p · ${s}`.slice(0, 900), key: `S13|${u.id}|${run[0].ms}`, ms: run[0].ms, lastMs: run[run.length - 1].ms }); // 개선안 20261211184040_INC: lastMs = 구간 마지막 표본 시각. 사용자가 지운 같은 key 는 이 값이 늘 때만 다시 올림(orch-selfcheck.js userGone)
      }
      run = [];
    };
    for (const o of rows) {
      if (Math.abs(o.vmo - o.w.v) >= lim) { if (run.length && o.ms - run[run.length - 1].ms > gapMs) flush(); run.push(o); } else flush();
    }
    flush();
    return out.slice(-3);
  },
  // U61 36번 반영 뒤에도 Console 글자색이 초록 계열이고 스크롤하면 입력 프롬프트가 사라짐(개선안 20261204091338_SELF · 2026-12-03 20:40 지적 'font color 가 아직도 green 계열이네요')
  //   읽을 기록 = VM 폴더 웹뷰 소스 params.files(기본 workbench.js, orchestra.js)의 CSS 규칙 '선택자{선언}'. 파일 크기, 수정 시각이 같으면 다시 읽지 않음
  //   대상 규칙 = 선택자가 Console 줄(params.selRe 기본 .cc 로 시작하는 클래스, #cc 로 시작하는 id, #log, .logbody, .console)인 규칙의 color 선언(background-color, border-color 는 뺌)
  //   고정색 = var(...) 를 지운 값에 남은 #hex, rgb(), rgba(). 색상(hue)이 hueMin(기본 90)~hueMax(기본 150)도면 초록 계열 = fail(파일마다 1건)
  //   프롬프트 고정 = pinFile(기본 workbench.js)에 pinSel(기본 .ccpin) 규칙 중 position:sticky 가 1건도 없으면 fail. 소스 파일이 없으면 판정 안 함
  greenTextColor(u, x) {
    const p = u.params || {}; const files = Array.isArray(p.files) && p.files.length ? p.files.map(String) : ['workbench.js', 'orchestra.js'];
    const selRe = p.selRe ? new RegExp(String(p.selRe)) : GT_SEL_RE; const hMin = Number(p.hueMin) || 90; const hMax = Number(p.hueMax) || 150;
    const pinFile = String(p.pinFile || 'workbench.js'); const pinSel = String(p.pinSel || '.ccpin'); const out = [];
    for (const name of files) {
      const r = gtRules(path.join(vmDir(), name)); if (!r) continue;
      const hits = [];
      for (const it of r.rules) {
        if (!selRe.test(it.sel)) continue;
        for (const c of gtTextColors(it.decl)) { const h = gtHue(c); if (h != null && h >= hMin && h <= hMax) hits.push({ ln: it.ln, sel: it.sel, c, h }); }
      }
      if (hits.length) out.push({ level: 'fail', what: `Console 글자색 초록 계열 고정색 ${hits.length}건 ${name}`, detail: `${hits.slice(0, 5).map(o => `${name}:${o.ln} ${o.sel.slice(-60)} color ${o.c}(색상 ${o.h}도)`).join(' / ')} · 테마 색(var(--vscode-...))으로 바꿀 대상 · 기준 색상 ${hMin}~${hMax}도`.slice(0, 900), key: `S13|${u.id}|green|${name}`, ms: r.mtime });
      if (name === pinFile) {
        const pins = r.rules.filter(it => it.sel.split(',').some(s => s.includes(pinSel)));
        if (!pins.some(it => /position\s*:\s*sticky/i.test(it.decl))) out.push({ level: 'fail', what: `Console 마지막 프롬프트 고정 없음 ${name}`, detail: `${name} ${pinSel} 규칙 ${pins.length}건 중 position:sticky 0건 · 스크롤하면 입력 프롬프트가 안 보임`, key: `S13|${u.id}|pin|${name}`, ms: r.mtime });
      }
    }
    return out;
  },
  // 개선안 20261205144956_VISION: 웹뷰 표시 보고(noteUi tab look → ui.json look.by.<vmo|wb>)로 화면 표시 지적을 판정. 보고가 repMin(기본 60분) 안에 없으면 판정 안 함
  // U40 VMO 상단에 내용 없는 노란 상자 2개. 보고 empty(보이는 알림 상자 중 글자 없는 것)가 1개 이상이면 fail(창마다 1건)
  uiEmptyBox(u, x) {
    return lookReps(u, x).filter(r => Array.isArray(r.empty) && r.empty.length).map(r => ({ level: 'fail', what: `내용 없는 알림 상자 ${r.empty.length}개 ${LOOK_SRC[r.src] || r.src}`, detail: `${r.empty.slice(0, 5).join(', ')} · 보고 ${hm(r.ms)}(.vibe/orch/usercheck/ui.json look) · 글자 없는 상자는 숨겨야 함`, key: `S13|${u.id}|empty|${r.src}`, ms: r.ms }));
  },
  // U12 어두운 테마에서 History 영역, 기간, 찾기 칸 배경이 흰색 · U61 글자색이 테마와 다름(초록 계열)
  //   글자색 = 보고 diff(본문, Console, 로그 글자색과 VS Code 테마 글자색 --vscode-foreground 의 RGB 칸별 차이 중 최대)가 maxDiff(기본 60) 넘으면 fail
  //   배경 = 어두운 테마 보고의 bright(배경 밝기 평균 200 넘는 보이는 입력칸)가 1개 이상이면 fail
  uiTextColor(u, x) {
    const maxDiff = Number((u.params || {}).maxDiff) || 60; const out = [];
    for (const r of lookReps(u, x)) {
      const at = `보고 ${hm(r.ms)}(.vibe/orch/usercheck/ui.json look) · 테마 ${r.theme || '미확인'}`; const nm = LOOK_SRC[r.src] || r.src;
      if (Number(r.diff) > maxDiff) out.push({ level: 'fail', what: `글자색 테마와 다름 ${nm} ${r.worst || ''}`.trim(), detail: `${r.worst || ''} 글자 rgb(${r.fg || ''}) · 테마 글자 rgb(${r.themeFg || ''}) · 차이 ${r.diff}(기준 ${maxDiff}) · ${at}`, key: `S13|${u.id}|fg|${r.src}`, ms: r.ms });
      if (r.theme === 'dark' && Array.isArray(r.bright) && r.bright.length) out.push({ level: 'fail', what: `어두운 테마에 밝은 입력칸 배경 ${r.bright.length}개 ${nm}`, detail: `${r.bright.slice(0, 5).join(', ')} · ${at}`, key: `S13|${u.id}|bg|${r.src}`, ms: r.ms });
    }
    return out;
  },
  // U26 WORKBENCH 파일 탭을 연 상태(편집 모드 아님)에서 Ctrl+A 하면 Console 부터 프롬프트 입력창까지 선택됨
  //   파일 탭을 연 때 보낸 sel { file, target }: 보이는 파일 탭이 있는데 Ctrl+A 대상(target)이 비면 fail
  uiSelectScope(u, x) {
    return lookReps(u, x).filter(r => r.sel && r.sel.file === true && !String(r.sel.target || '')).map(r => ({ level: 'fail', what: `Ctrl+A 대상 없음 ${LOOK_SRC[r.src] || r.src} 파일 탭`, detail: `파일 탭이 보이는데 Ctrl+A 대상이 비어 창 전체가 선택됨 · 보고 ${hm(r.selMs || r.ms)}(.vibe/orch/usercheck/ui.json look sel)`, key: `S13|${u.id}|sel|${r.src}`, ms: r.selMs || r.ms }));
  },
};
// 개선안 20261205144956_VISION look 보고 자료. 창 이름, repMin 안 보고 목록
const LOOK_SRC = { vmo: 'VMO', wb: 'WORKBENCH' };
function lookReps(u, x) {
  const by = ((readJson(path.join(ucDir(), 'ui.json'), {}) || {}).look || {}).by || {}; const lim = (Number((u.params || {}).repMin) || 60) * 60000;
  return Object.keys(by).map(k => Object.assign({ src: k }, by[k])).filter(r => x.now - (Number(r.ms) || 0) < lim);
}
// U61 greenTextColor 자료. Console 선택자, 파일별 CSS 규칙 캐시(크기, 수정 시각이 같으면 다시 읽지 않음)
const GT_SEL_RE = /\.cc[a-zA-Z]|#cc[A-Z]|#log\b|\.logbody\b|\.console\b/;
const GT_CACHE = new Map();
/** 소스 파일의 CSS 규칙 목록 { mtime, rules: [{ sel, decl, ln }] }. 파일 없으면 null */
function gtRules(f) {
  let st; try { st = fs.statSync(f); } catch { return null; }
  const c = GT_CACHE.get(f); if (c && c.size === st.size && c.mtime === st.mtimeMs) return c;
  let t; try { t = fs.readFileSync(f, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'gtRules', e); return null; }
  const rules = []; const re = /([^{}\n`'"]{1,300})\{([^{}]{0,2000})\}/g; let m; let ln = 1; let at = 0;
  while ((m = re.exec(t))) {
    if (!/(^|[;\s{])color\s*:/.test(m[2]) && !/position\s*:/.test(m[2])) continue;
    for (let i = at; i < m.index; i++) if (t.charCodeAt(i) === 10) ln++; at = m.index;
    rules.push({ sel: m[1].trim(), decl: m[2], ln });
  }
  const o = { size: st.size, mtime: st.mtimeMs, rules }; GT_CACHE.set(f, o); return o;
}
/** 선언 문자열에서 글자색(color) 값의 고정색. var(...) 안 값은 테마 색이라 뺌 */
function gtTextColors(decl) {
  const out = []; const re = /(^|[;\s{])color\s*:\s*([^;}]+)/g; let d;
  while ((d = re.exec(decl))) {
    let v = d[2]; for (let k = 0; k < 3; k++) v = v.replace(/var\([^()]*(\([^()]*\))*[^()]*\)/g, '');
    const cm = v.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g); if (cm) out.push(...cm);
  }
  return out;
}
/** #hex, rgb(), rgba() 의 색상(0~359도). 무채색, 읽지 못한 값은 null */
function gtHue(c) {
  let r, g, b; let m; c = String(c).trim().toLowerCase();
  if ((m = /^#([0-9a-f]{3,8})$/.exec(c))) { let h = m[1]; if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map(s => s + s).join(''); else if (h.length === 6 || h.length === 8) h = h.slice(0, 6); else return null; r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
  else if ((m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(c))) { r = +m[1]; g = +m[2]; b = +m[3]; } else return null;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; if (!d) return null;
  let h; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  h = Math.round(h * 60); return h < 0 ? h + 360 : h;
}
// U65 loadAdmitStall 자료. 파일별 크기, 수정 시각이 같으면 다시 읽지 않음
const LA_CACHE = new Map();
const LA_RE = /\[부하 기록\] (\d\d):(\d\d):(\d\d) (.*?)\s*작업자 (\d+)(.*)$/;
/** 판정 대상 작업 로그 경로. .vibe/logs 는 이름 앞 날짜(YYYY-MM-DD)가 2일 안인 것, 날짜 없는 이름은 모두 */
function laLogFiles(now) {
  const out = []; const ld = path.join(P().vibeDir, 'logs'); const since = new Date(now - 2 * DAY).toISOString().slice(0, 10);
  for (const e of lsDir(ld)) { if (!e.isFile() || !e.name.endsWith('.log')) continue; const d = /^(\d{4}-\d\d-\d\d)/.exec(e.name); if (d && d[1] < since) continue; out.push(path.join(ld, e.name)); }
  const jd = path.join(P().vibeDir, 'jobs');
  for (const e of lsDir(jd)) { if (!e.isDirectory()) continue; for (const lf of lsDir(path.join(jd, e.name))) if (lf.isFile() && lf.name.endsWith('.log')) out.push(path.join(jd, e.name, lf.name)); }
  return out;
}
/** 파일 끝 n 바이트를 줄 배열로. 첫 줄 번호 base(파일 전체 기준) 같이 반환 */
function laTail(f, n) {
  let fd = null;
  try {
    const sz = fs.statSync(f).size; const k = Math.min(sz, n); const b = Buffer.alloc(k); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, k, sz - k);
    let lines = b.toString('utf8').split(/\r?\n/); let base = 1;
    if (k < sz) { lines = lines.slice(1); base = null; }   // 잘린 첫 줄 버림. 앞쪽 줄 수 모름 = 끝에서 센 번호
    return { lines, base };
  } catch { return { lines: [], base: 1 }; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
/** 끝에서 이어진 작업자 maxW 이하, 진행 줄 없는 표본 구간. 없으면 null. 표본 시각 = 파일 수정 날짜 + HH:MM:SS(수정 시각보다 1분 넘게 뒤면 전날) */
function laStall(tl, mtime, maxW) {
  const lines = tl.lines; const smp = []; const d0 = new Date(mtime);
  for (let i = 0; i < lines.length; i++) {
    const m = LA_RE.exec(lines[i]); if (!m) continue;
    let ms = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), +m[1], +m[2], +m[3]).getTime(); if (ms > mtime + 60000) ms -= DAY;
    const rest = m[6]; const num = re => { const q = re.exec(rest); return q ? Number(q[1]) : null; };
    smp.push({ i, ms, phase: m[4], workers: Number(m[5]), cpu: num(/CPU ([\d.]+)%/), mem: num(/여유 메모리 (\d+)MB/), claudeN: num(/claude (\d+)개/), claudeMB: num(/claude \d+개 (\d+)MB/), nodeN: num(/node (\d+)개/) });
  }
  if (!smp.length) return null;
  const prog = (a, b) => { for (let k = a + 1; k < b; k++) { const t = lines[k].trim(); if (t && !t.includes('[부하 기록')) return true; } return false; };
  const last = smp[smp.length - 1]; if (last.workers > maxW || prog(last.i, lines.length)) return null;
  let j = smp.length - 1; while (j > 0 && smp[j - 1].workers <= maxW && !prog(smp[j - 1].i, smp[j].i)) j--;
  const run = smp.slice(j); const mx = k => Math.max(0, ...run.map(r => r[k] || 0)); const mems = run.map(r => r.mem).filter(v => v != null);
  const ln = i => (tl.base ? tl.base + i : `끝에서 ${lines.length - i}`);
  return { first: { ms: run[0].ms, ln: ln(run[0].i) }, last: { ms: last.ms, ln: ln(last.i) }, n: run.length, phase: last.phase, maxWorkers: mx('workers'), cpuMax: mx('cpu'), memMin: mems.length ? Math.min(...mems) : null, claudeN: mx('claudeN'), claudeMB: mx('claudeMB'), nodeN: mx('nodeN') };
}
/** procs.jsonl 원장에 t 시각 살아 있는 claude, node 프로세스 수(시작 기록 있고 그 시각 전 종료 기록 없음) */
function laRegistered(t) {
  const live = new Map();
  for (const r of procTail()) {
    const pid = r && r.pid; if (pid == null) continue; const ms = r.ev === 'start' ? (Number(r.ms) || locMs(r.at)) : locMs(r.at); if (!ms || ms > t) continue;
    if (r.ev === 'start') { const cmd = String(r.cmd || ''); const kind = /claude/i.test(cmd) ? 'claude' : /(^|[\\/\s"])node(\.exe)?(["\s]|$)/i.test(cmd) ? 'node' : ''; if (kind) live.set(pid, kind); else live.delete(pid); }
    else live.delete(pid);
  }
  const n = { claude: 0, node: 0 }; for (const k of live.values()) n[k]++; return n;
}
/** .vibe/orch/<name> jsonl 끝 1MB 줄 배열 */
function laJsonl(name) {
  const f = path.join(P().vibeDir, 'orch', name); let fd = null;
  try { const sz = fs.statSync(f).size; const n = Math.min(sz, 1024 * 1024); const b = Buffer.alloc(n); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, sz - n); return b.toString('utf8').split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); }
  catch { return []; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
// U62 extHostBlock 자료. console.jsonl user 줄만 보관(파일별 크기, 수정 시각이 같으면 다시 읽지 않음)
const HB_CACHE = new Map();
/** host_block.jsonl 끝 2MB 줄 배열 */
function hbTail() {
  const f = path.join(P().vibeDir, 'orch', 'host_block.jsonl'); let fd = null;
  try { const sz = fs.statSync(f).size; const n = Math.min(sz, 2 * 1024 * 1024); const b = Buffer.alloc(n); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, sz - n); return b.toString('utf8').split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); }
  catch { return []; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
// U73 midTurnOrderShown 자료. 파일별 크기, 수정 시각이 같으면 다시 읽지 않음
const MT_CACHE = new Map();
const MT_ORDER_RE = /\[작업 목록\]/;
const mtNumbered = s => (String(s || '').match(/^\s*\d+[.)]\s+\S/gm) || []).length >= 2;
/** console.jsonl 을 { t, type, role, text, inject } 배열로 읽음 */
function mtRecs(f) {
  const recs = []; let txt = ''; try { txt = fs.readFileSync(f, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'mtRecs', e); return recs; }
  for (const ln of txt.split(/\r?\n/)) {
    if (!ln) continue; let r; try { r = JSON.parse(ln); } catch { continue; } const m = (r && r.m) || {};
    recs.push({ t: Number(r.t) || 0, type: String(m.type || ''), role: String(m.role || ''), state: String(m.state || ''), text: typeof m.text === 'string' ? m.text : '', inject: typeof m.inject === 'string' ? m.inject : null });
  }
  return recs;
}
/** 작업 중 입력마다 판정. 반환 = 실패한 입력 [{ ms, ask, why }] */
function mtJudge(recs, now, waitMs, graceMs) {
  const fails = []; const head = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  for (let i = 0; i < recs.length; i++) {
    const q = recs[i]; if (q.type !== 'chat' || q.role !== 'meta' || q.inject == null || now - q.t > DAY) continue;
    if (!recs.slice(i + 1, i + 6).some(o => o.type === 'chat' && o.role === 'meta' && o.text.startsWith('➕ 진행 중인 작업에 추가'))) continue;
    let verdict = ''; let why = '';
    for (let j = i + 1; j < recs.length && !verdict; j++) {
      const o = recs[j];
      if (o.type === 'chat' && o.role === 'meta' && o.inject != null) { verdict = 'next'; break; }
      if (o.type === 'chat' && o.role === 'meta' && (o.text.startsWith('📋') || MT_ORDER_RE.test(o.text))) { verdict = 'pass'; break; }
      if (o.type === 'chat' && o.role === 'result' && o.text.trimStart().startsWith('[작업 목록]')) { verdict = 'pass'; break; }
      if (o.type === 'chat' && (o.role === 'assistant' || o.role === 'thinking') && o.text.trim()) {
        if (mtNumbered(o.text) || MT_ORDER_RE.test(o.text)) { verdict = 'pass'; break; }
        if (o.role === 'thinking') continue;
        const nx = recs.slice(j + 1).find(k => !(k.type === 'chat' && k.role === 'thinking' && !k.text.trim()));
        if (o.t - q.t <= graceMs && nx && nx.type === 'run') continue;
        verdict = 'fail'; why = `첫 AI 글 ${hm(o.t)}(입력 뒤 ${Math.round((o.t - q.t) / 1000)}초) '${head(o.text)}' 에 번호 목록 없음`; break;
      }
      if (o.t - q.t > waitMs && !verdict) { verdict = 'fail'; why = `입력 뒤 ${Math.round(waitMs / 1000)}초 안에 번호 목록, 작업 목록 카드 없음`; break; }
    }
    if (!verdict) {
      const last = recs[recs.length - 1]; const ended = recs.slice(i + 1).some(o => o.type === 'claude' && o.state === 'end');
      if (ended) { verdict = 'fail'; why = '번호 목록 없이 실행 끝남'; } else if (now - q.t >= waitMs) { verdict = 'fail'; why = `입력 뒤 ${Math.round((now - q.t) / 1000)}초째 번호 목록, 작업 목록 카드 없음(마지막 기록 ${hm(last.t)})`; }
    }
    if (verdict === 'fail') fails.push({ ms: q.t, ask: head(q.inject), why });
  }
  return fails;
}
// U75 aiReplyLanguage 자료(기록 파일 캐시는 MT_CACHE 를 같이 씀). ARL_CLI_RE = Claude CLI 가 답변 자리에 내는 영문 고정 오류 글
const ARL_CLI_RE = /^\s*(?:Failed to authenticate|API Error)\b/;
/** 답변 글에서 코드, 링크, 주소, 인용, 경로, 파일 이름, 식별자(밑줄, 숫자, 대소문자 섞임, 대문자만)를 뺀 글 */
function arlBody(t) {
  return String(t || '')
    .replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/`[^`\n]*`/g, ' ')
    .replace(/!?\[[^\]\n]*\]\([^)\n]*\)/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/^\s*>.*$/gm, ' ')
    .replace(/"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’/g, ' ').replace(/(^|[^A-Za-z])'[^'\n]{2,}'(?![A-Za-z])/gm, '$1 ')
    .replace(/\S*[\\/]\S*/g, ' ').replace(/\b[\w-]+\.[A-Za-z]\w*/g, ' ')
    .replace(/[A-Za-z0-9]*(?:_[A-Za-z0-9]*)+|\b[A-Za-z]*\d\w*|\b[a-z]+[A-Z]\w*|\b[A-Z]{2,}\b/g, ' ');
}
// U74 stopChildLeak 자료. PID 시작 시각 확인 결과(프로세스마다 1번)
const SC_SEEN = new Map();
/** 창이 띄운 프로세스와 원장 자식 목록 [{ pid, ms, end, host, wb, runId, cmd, keep, parent }]. end 0 = 끝 기록 없음. 부모가 자식보다 앞 */
function scRuns(evs, led) {
  const recs = []; const lastOf = new Map(); // pid → 원장 시작 줄(같은 PID 가 다시 시작하면 앞 줄은 그때 끝난 것으로 봄)
  for (const j of led) {
    if (!j || j.pid == null) continue; const ms = Number(j.ms) || locMs(j.at); const o = lastOf.get(j.pid);
    if (j.ev === 'start') { if (o && !o.end) o.end = ms; const r = { pid: j.pid, ppid: j.ppid, ms, end: 0, cmd: j.cmd, keep: !!j.keep }; recs.push(r); lastOf.set(j.pid, r); }
    else if (o && !o.end && (j.ev === 'end' || (j.ev === 'kill' && j.ok))) o.end = Math.max(o.ms, ms);
  }
  const runs = []; const open = new Map();
  for (const e of evs) {
    if (!e || e.childPid == null || !/^(proc|claude)\.(start|end)$/.test(String(e.type))) continue; const k = `${e.pid}|${e.childPid}`;
    if (/\.start$/.test(e.type)) {
      const l = recs.find(r => r.pid === e.childPid && Math.abs(r.ms - e.ms) < 5000);
      const r = { pid: e.childPid, ms: e.ms, end: l ? l.end : 0, host: e.pid, wb: e.wb, runId: e.runId || '', cmd: e.cmd || (l && l.cmd) || e.label, keep: !!(l && l.keep), parent: null }; runs.push(r); open.set(k, r);
    } else { const r = open.get(k); if (r) { r.end = r.end ? Math.min(r.end, e.ms) : e.ms; open.delete(k); } }
  }
  const byPpid = new Map(); for (const c of recs) { if (!byPpid.has(c.ppid)) byPpid.set(c.ppid, []); byPpid.get(c.ppid).push(c); }
  const used = new Set();
  for (let i = 0; i < runs.length; i++) { // 자식이 뒤에 붙어 손자까지 이어짐
    const p = runs[i];
    for (const c of byPpid.get(p.pid) || []) if (c.ms >= p.ms && (!p.end || c.ms <= p.end) && !used.has(c)) { used.add(c); runs.push(Object.assign({}, c, { host: p.host, wb: p.wb, runId: p.runId, parent: p })); }
  }
  return runs;
}
/** 끝 기록 없는 프로세스: '' = 없음(또는 PID 재사용), 'live' = 같은 프로세스가 살아 있음, 'unknown' = PID 는 있으나 시작 시각을 못 읽음 */
function scAlive(r, x) {
  const alive = x.pidAlive || (pid => { try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === 'EPERM'); } });
  if (!alive(r.pid)) return ''; const k = `${r.pid}|${r.ms}`; if (SC_SEEN.has(k)) return SC_SEEN.get(k);
  const t = (x.procStart || scStartMs)(r.pid); const v = !t ? 'unknown' : Math.abs(t - r.ms) < 10000 ? 'live' : ''; SC_SEEN.set(k, v); return v;
}
/** PID 의 시작 시각(ms). 못 읽으면 0 */
function scStartMs(pid) {
  try { const t = require('./proc-registry').cp('orch-usercheck').execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Process -Id ${Number(pid)}).StartTime.ToUniversalTime().ToString('o')`], { encoding: 'utf8', timeout: 5000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }); return Date.parse(t.trim()) || 0; }
  catch (e) { errlog.note('orch-usercheck', 'scStartMs', e); return 0; }
}
// U83 창을 연 곳(vmu.open 의 from) 중 파일 열기, 화면 업무 실행 시작 이벤트
const FILE_OPEN_FROM = new Map([['settings.file', 'VM 설정'], ['menu.file', '메뉴']]);
const SCREEN_RUN_TYPES = new Set(['job.item.start', 'chain.start', 'step.start', 'proc.start', 'claude.start']);
/** U82 24시간 안에 만든 창 [{ key, ms, id, kind: 'vmu' | 'unknown', routed }]. VMA 창은 뺌 */
function vmuOpens(now) {
  const dir = path.join(P().vibeDir, 'orch', 'vma'); const keys = new Set(); const out = [];
  for (const e of lsDir(dir)) { const k = /^([a-z0-9]{8})[a-f0-9]{6}\.jsonl?$/.exec(e.name); if (k && e.isFile()) { const ms = parseInt(k[1], 36); if (ms <= now && now - ms < DAY) keys.add(e.name.replace(/\.jsonl?$/, '')); } }
  for (const key of keys) {
    const m = readJson(path.join(dir, key + '.json'), {}) || {}; let head = ''; let fd = null; const f = path.join(dir, key + '.jsonl');
    if (fs.existsSync(f)) try { fd = fs.openSync(f, 'r'); const b = Buffer.alloc(65536); head = b.toString('utf8', 0, fs.readSync(fd, b, 0, b.length, 0)); } catch (e) { errlog.note('orch-usercheck', 'vmuOpens', e); } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
    const id = String(m.id || ''); if (!id && (m.title || /\[화면 ID 없음 · VMA\]/.test(head))) continue;
    out.push({ key, ms: parseInt(key.slice(0, 8), 36), id, kind: id || /VMU#\d+ 열림/.test(head) ? 'vmu' : 'unknown', routed: /↪ 기능 [^\n]*VMO 창에서 실행/.test(head) });
  }
  return out.sort((a, b) => a.ms - b.ms);
}
// U84 aiCapBypassRun 자료. 사용률 표본 = { at, pct, reset }
const AC_LOG = new Map(); // 실행 기록 파일 이름 → 표본 또는 null(없음)
/** 같은 주간 한도인지 가르는 값 = 재설정 시각(분). 조회 값과 실행 기록 값의 ms 차이를 없앰 */
const acWin = s => Math.round((s.reset || 0) / 60000);
/** ai_usage.json 의 지금 값을 이력에 더함. 값이 그대로면 마지막 시각만 옮김. 재설정 뒤 하루 지난 값은 지움 */
function acNote(ac, now) {
  const j = readJson(path.join(P().vibeDir, 'orch', 'ai_usage.json'), null); const w = j && j.weekly; const h = ac.hist = (ac.hist || []).filter(s => !s.reset || now - s.reset < DAY); if (!w || typeof w.pct !== 'number') return;
  const s = { at: Number(j.checkedAt) || Number(j.at) || 0, pct: w.pct, reset: Number(w.resetsAt) || 0 }; const n = h.length; if (!s.at || (n && s.at <= h[n - 1].at)) return;
  const same = o => !!o && o.pct === s.pct && acWin(o) === acWin(s);
  if (same(h[n - 1]) && same(h[n - 2])) h[n - 1].at = s.at; else h.push(s);
}
/** 최근 24시간 안에 시작한 Claude 실행 기록의 주간 사용률 표본. 파일마다 첫머리만 1번 읽음 */
function acLogs(now) {
  const dir = path.join(P().vibeDir, 'logs'); const out = []; const seen = new Set();
  for (const e of lsDir(dir)) {
    const k = /^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)_.*claude.*\.log$/i.exec(e.name); if (!k) continue;
    const t = locMs(`${k[1]} ${k[2]}:${k[3]}:${k[4]}`); if (!t || now - t >= DAY + 3600000) continue; seen.add(e.name);
    if (!AC_LOG.has(e.name)) { const s = acHead(path.join(dir, e.name), t); if (!s && now - t < 600000) continue; AC_LOG.set(e.name, s); } // 방금 시작한 실행은 다음 점검 때 다시 읽음
    if (AC_LOG.get(e.name)) out.push(AC_LOG.get(e.name));
  }
  for (const n of AC_LOG.keys()) if (!seen.has(n)) AC_LOG.delete(n);
  return out;
}
/** 실행 기록 첫머리(64KB, 없으면 512KB)의 첫 rate_limit_event 줄 → 표본. 주간 값이 없으면 null */
function acHead(f, t) {
  let fd = null;
  try {
    fd = fs.openSync(f, 'r');
    for (const n of [65536, 524288]) {
      const b = Buffer.alloc(n); const got = fs.readSync(fd, b, 0, n, 0); const ls = b.toString('utf8', 0, got).split('\n'); if (got === n) ls.pop();
      for (const l of ls) {
        if (!l.startsWith('{"type":"rate_limit_event"')) continue; let j; try { j = JSON.parse(l); } catch { continue; }
        const w = ((j.rate_limit_info || {}).unifiedWindows || {}).seven_day; if (w && typeof w.utilization === 'number') return { at: Date.parse(j.written_at || '') || t, pct: Math.round(w.utilization * 100), reset: (Number(w.resetsAt) || 0) * 1000 };
      }
      if (got < n) break;
    }
  } catch (e) { errlog.note('orch-usercheck', 'acHead', e); } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
  return null;
}
/** CheckList AI 검토 호출(_llm_usage.csv)의 시작 시각. 캐시 답, 호출하지 않은 줄(rc 음수: 상한 멈춤, 실행 실패)은 뺌 */
function acReviews(from, now) {
  const f = path.join(verifyDir(), '_llm_usage.csv'); let txt = ''; try { if (fs.statSync(f).mtimeMs < from) return []; txt = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); } catch { return []; }
  const rows = csvRows(txt); const ix = n => (rows[0] || []).indexOf(n); const [a, m, k, d, r, c] = ['at', 'menu_id', 'kind', 'ms', 'rc', 'cached'].map(ix); if ([a, d, r, c].some(i => i < 0)) return [];
  return rows.slice(1).filter(o => o[c] !== 'Y' && !(Number(o[r]) < -1)).map(o => ({ ms: locMs(o[a]) - (Number(o[d]) || 0), label: `CheckList AI 검토 ${o[m] || ''} ${o[k] || ''}`.trim() })).filter(o => o.ms >= from && o.ms <= now);
}
// U87 handoverOldSessionLeft 자료
/** 24시간 안 넘겨주기 문서 [{ name, sid8, ms, app }]. app = 데스크톱, VS Code 대화(첫 줄에 이전 대화 모델 안내가 있음. VMA, VMU 창 문서에는 없음) */
function hoDocs(now) {
  const dir = path.join(P().vibeDir, 'orch', 'handover'); const out = [];
  for (const e of lsDir(dir)) {
    const k = /^([0-9a-zA-Z]{8})_(\d{4})(\d\d)(\d\d)_(\d\d)(\d\d)(\d\d)\.md$/.exec(e.name); if (!k || !e.isFile()) continue;
    const ms = new Date(+k[2], k[3] - 1, +k[4], +k[5], +k[6], +k[7]).getTime(); if (ms > now || now - ms >= DAY) continue;
    out.push({ name: e.name, sid8: k[1], ms, app: /이전 대화 모델 /.test(hoRead(path.join(dir, e.name), 0, 4096).split('\n')[0]) });
  }
  return out;
}
/** 창 기록 [{ key, session, title, at }]. 닫은 창의 파일도 남으므로 at(마지막 저장 시각)이 옮김 뒤인지로 봄 */
function hoWins() {
  const dir = path.join(P().vibeDir, 'orch', 'vma'); const out = [];
  for (const e of lsDir(dir)) { if (!e.isFile() || !e.name.endsWith('.json')) continue; const m = readJson(path.join(dir, e.name), null); if (m && m.session) out.push({ key: e.name.slice(0, -5), session: String(m.session), title: String(m.title || ''), at: Date.parse(m.at || '') || 0 }); }
  return out;
}
/** 창 Console 기록에 이 문서로 새 세션을 연 줄이 있는지 */
function hoSwapped(key, doc) { let t = ''; try { t = fs.readFileSync(path.join(P().vibeDir, 'orch', 'vma', key + '.jsonl'), 'utf8'); } catch { return false; } return t.split('\n').some(l => l.includes('긴 대화 넘겨주기: 새 세션으로 바꿈') && l.includes(doc)); }
/** 파일의 from 부터 n 바이트 */
function hoRead(f, from, n) { let fd = null; try { fd = fs.openSync(f, 'r'); const b = Buffer.alloc(n); return b.toString('utf8', 0, fs.readSync(fd, b, 0, n, from)); } catch (e) { errlog.note('orch-usercheck', 'hoRead', e); return ''; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } } }
function hoTail(f, size) { const n = Math.min(size, 1024 * 1024); return require('./orch-longsess').parseTail(hoRead(f, size - n, n)); }
/** 옮김 뒤 늘어난 기록(앞 4MB). human = 사람 글이 응답보다 먼저 나옴, run = 사람 글 없이 after 뒤에 나온 첫 응답 시각, talk = 대화 줄 있음 */
function hoAfter(f, from, size, after) {
  const r = { human: false, run: 0, talk: false };
  for (const l of hoRead(f, from, Math.min(size - from, 4 * 1024 * 1024)).split('\n')) {
    if (!/"type":"(?:user|assistant)"/.test(l)) continue; let j; try { j = JSON.parse(l); } catch { continue; } if (j.isSidechain || j.isMeta || j.isCompactSummary || !/^(user|assistant)$/.test(j.type)) continue;
    const c = j.message && j.message.content; const k = j.origin && j.origin.kind; const txt = typeof c === 'string' ? c : Array.isArray(c) ? c.filter(o => o && o.type === 'text').map(o => o.text).join('\n') : '';
    if (j.type === 'user' && !(Array.isArray(c) && c.some(o => o && o.type === 'tool_result')) && (!k || k === 'human') && !/^\s*<(?:task-notification|local-command|command-|bash-)/.test(txt)) { r.human = true; return r; }
    r.talk = true; const t = Date.parse(j.timestamp || '') || 0; if (j.type === 'assistant' && t > after) { r.run = t; return r; }
  }
  return r;
}
// U88 handoverProjectMismatch 자료
const HO_HEAD = 256 * 1024;
function hoDir(p) { return require('./orch-longsess').winPath(p).replace(/\//g, '\\').replace(/\\\.claude\\worktrees\\.*$/i, '').replace(/\\+$/, ''); }
function hoSame(a, b) { return hoDir(a).toLowerCase() === hoDir(b).toLowerCase(); }
/** 기록 앞 n 바이트의 줄을 JSON 으로. 잘린 끝 줄은 뺌 */
function hoLines(f, size, n) { return hoRead(f, 0, Math.min(size, n)).split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(j => j && !j.isSidechain); }
/** 넘겨주기 문서의 원래 프로젝트 폴더. 모르면 '' */
function hoProject(name) {
  const t = hoRead(path.join(P().vibeDir, 'orch', 'handover', name), 0, 8192); const g = re => ((re.exec(t) || [])[1] || '').trim();
  const p = g(/^- 프로젝트 폴더: (.+)$/m); if (p && p !== '미확인') return hoDir(p);
  const src = g(/^- 원문 기록: (.+)$/m); let st; try { st = fs.statSync(src); } catch { return ''; } const j = hoLines(src, st.size, HO_HEAD).find(o => o.cwd); return j ? hoDir(j.cwd) : '';
}
/** from 뒤에 쓴 이어받기 대화 [{ file, size, cwd, ms, text }], 시작 시각순. 다른 프로젝트로 열린 대화를 찾으므로 프로젝트 폴더 전부를 봄 */
function hoNews(from) {
  const bases = opts.sessionDirs ? [...new Set(opts.sessionDirs.map(d => path.dirname(d)))] : [path.join(os.homedir(), '.claude', 'projects')]; const out = [];
  for (const b of bases) for (const d of lsDir(b)) {
    if (!d.isDirectory()) continue;
    for (const e of lsDir(path.join(b, d.name))) {
      if (!e.isFile() || !e.name.endsWith('.jsonl')) continue; const file = path.join(b, d.name, e.name); let st; try { st = fs.statSync(file); } catch { continue; } if (st.mtimeMs < from) continue;
      const j = hoLines(file, st.size, HO_HEAD).find(o => o.type === 'user' && !o.isMeta); if (!j || !j.cwd || !/^claude-(?:desktop|vscode)$/.test(j.entrypoint || '')) continue;
      const c = j.message && j.message.content; const text = (typeof c === 'string' ? c : Array.isArray(c) ? c.filter(o => o && o.type === 'text').map(o => o.text).join('\n') : '').replace(/^\s*<pasted_content[^>]*>\s*/, '').split('\n')[0];
      const ms = Date.parse(j.timestamp || '') || 0; if (ms >= from && text.startsWith('이전 대화 이어받기')) out.push({ file, size: st.size, cwd: hoDir(j.cwd), ms, text });
    }
  }
  return out.sort((a, b) => a.ms - b.ms);
}
/** 새 대화가 원래 폴더로 옮겼는지(앞 4MB 의 cwd) */
function hoMoved(f, size, to) { return hoLines(f, size, 4 * 1024 * 1024).some(j => j.cwd && hoSame(j.cwd, to)); }
// U89 sessionMoveProject 자료
/** p 가 root 이거나 그 아래 폴더 */
function hoInside(p, root) { return (hoDir(p) + '\\').toLowerCase().startsWith((hoDir(root) + '\\').toLowerCase()); }
/** 새 대화가 root 나 그 아래 폴더로 옮겼는지(앞 4MB 의 cwd) */
function hoEntered(f, size, root) { return hoLines(f, size, 4 * 1024 * 1024).some(j => j.cwd && hoInside(j.cwd, root)); }
// U90 vmaRunStall 자료
/** 실행 중 표시인 VMA 단독 실행 기록. 주인 VM 이 끝난 기록은 화면에 경과가 없어 뺌 */
function vsRuns(x) {
  const pd = path.join(P().vibeDir, 'orch', 'chain_progress'); const alive = x.pidAlive || (pid => { try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === 'EPERM'); } });
  return lsDir(pd).filter(e => e.isFile() && e.name.endsWith('.json')).map(e => readJson(path.join(pd, e.name), null))
    .filter(r => r && r.runId && r.free && r.single && Number(r.t0) && !r.interruptedAt && !r.failedAt && r.ownerPid && alive(r.ownerPid));
}
/** events 에 시작 줄이 없을 때 procs.jsonl 에서 찾은 claude { pid, ms }. 없으면 null */
function vsProc(r) {
  const c = procTail().find(j => j.ev === 'start' && j.ppid === r.ownerPid && /claude/i.test(String(j.cmd || '')) && Number(j.ms) >= r.t0 - 1000 && Number(j.ms) - r.t0 <= 60000); return c ? { pid: c.pid, ms: Number(c.ms) } : null;
}
/** 실행의 console.jsonl { rel, mtime, tail() }. 시작 시각이 t0 와 가장 가까운 VMA 이력(60초 안), 로그 이름에 창 번호가 있으면 같은 창만. 없으면 null */
function vsConsole(r) {
  const base = path.join(P().vibeDir, 'history', '_공통'); let best = null;
  for (const e of lsDir(base)) {
    const n = /^(\d{4})(\d\d)(\d\d)_(\d\d)(\d\d)(\d\d)_claude/.exec(e.name); if (!e.isDirectory() || !n) continue;
    const at = new Date(+n[1], n[2] - 1, +n[3], +n[4], +n[5], +n[6]).getTime(); const d = at - r.t0; if (d < -2000 || d > 60000 || (best && Math.abs(d) >= best.d)) continue;
    const m = readJson(path.join(base, e.name, 'meta.json'), null); if (!m || m.win !== 'vma') continue;
    const wb = (m.logs || []).map(l => /_wb(\d+)\.log$/.exec(String(l))).filter(Boolean).pop(); if (wb && Number(wb[1]) !== Number(r.wb)) continue;
    const f = path.join(base, e.name, 'console.jsonl'); let st; try { st = fs.statSync(f); } catch { continue; }
    best = { d: Math.abs(d), rel: path.join('_공통', e.name), mtime: st.mtimeMs, tail: () => { const L = laTail(f, 256 * 1024).lines.filter(Boolean); try { const q = JSON.parse(L[L.length - 1]).m || {}; return [q.type, q.role || q.state, q.name].filter(Boolean).join(' '); } catch { return '읽지 못함'; } } };
  }
  return best;
}
// U91 longSessActionDone 자료
const LA_REPEAT_MS = 30000;
/** 새 세션, 옮기기를 누른 기록 [{ type, win, ms, last, n }]. 같은 단추를 30초 안에 이어 누르면 한 번 */
function laClicks() {
  const out = [];
  for (const r of WV) {
    if (r.dir !== 'in' || !/^orch:(?:longNew|handover)$/.test(r.type)) continue;
    const p = out.filter(o => o.type === r.type && o.win === r.win).pop(); if (p && r.ms - p.last <= LA_REPEAT_MS) { p.last = r.ms; p.n++; } else out.push({ type: r.type, win: r.win, ms: r.ms, last: r.ms, n: 1 });
  }
  return out;
}
/** VMA, VMU 창을 만든 시각 목록. 창 키 = 시각(36진수 8자) + 임의 6자(vma-restore.js newKey). 다시 로드로 되살린 창은 키가 그대로라 새 창으로 세지 않음 */
function laBorn() { return lsDir(path.join(P().vibeDir, 'orch', 'vma')).map(e => /^([0-9a-z]{8})[0-9a-f]{6}\.json$/.exec(e.name)).filter(Boolean).map(k => parseInt(k[1], 36)); }
/** 이 문서로 새 세션을 연 창이 있는지. 문서 뒤에 바뀐 창 기록만 읽음 */
function laSwapped(d) {
  const dir = path.join(P().vibeDir, 'orch', 'vma');
  return lsDir(dir).some(e => { if (!e.isFile() || !e.name.endsWith('.jsonl')) return false; try { if (fs.statSync(path.join(dir, e.name)).mtimeMs < d.ms) return false; } catch { return false; } return hoSwapped(e.name.slice(0, -6), d.name); });
}
// U86 longSessNoticeShown 자료. sent = VMO 창으로 안내를 보낸 시각, vis = VMO 창이 보이는 동안 받은 보고 시각, rows = 마지막으로 읽은 안내 대상(first = 처음 안 시각)
//   disp = VMO 웹뷰가 그린 결과 보고(noteUi tab long, 가려진 창 제외) { ms, received, shown, popup }(개선안 20261217035720_SELF)
const LN = { sent: [], vis: [], rows: [], disp: [], busy: null };
function lnPush(k, ms) { const a = LN[k]; const t = Number(ms) || Date.now(); a.push(t); while (a.length && t - a[0] > DAY) a.shift(); }
/** 안내 대상 다시 읽기(비동기, 겹쳐 돌지 않음). 실패하면 앞 결과를 비워 판정하지 않음 */
function lnScan(now) {
  if (LN.busy) return LN.busy;
  const scan = opts.longScan || (o => require('./orch-longsess').scan(o));
  LN.busy = Promise.resolve().then(() => scan({ root: P().root, vibeDir: P().vibeDir })).then(v => {
    const old = new Map(LN.rows.map(r => [r.id, r.first])); LN.rows = (v || []).map(r => ({ id: String(r.id), first: old.get(String(r.id)) || now, ctx: Number(r.ctx) || 0, ep: r.entrypoint === 'claude-vscode' ? 'VS Code' : '데스크톱', title: String(r.title || r.id).slice(0, 40) }));
  }).catch(e => { LN.rows = []; errlog.note('orch-usercheck', 'lnScan', e); }).then(() => { LN.busy = null; });
  return LN.busy;
}
// U66 postReportTail 자료. 파일별 크기, 수정 시각이 같으면 다시 읽지 않음
const PT_CACHE = new Map();
/** U67, U68 postReportNoInput 자료 = events.jsonl 끝 4MB 의 claude.* 줄(크기, 수정 시각이 같으면 다시 읽지 않음) */
let PRNI = { size: -1, mtime: -1, recs: [] };
function prniTail() {
  const f = path.join(P().vibeDir, 'orch', 'events.jsonl'); let fd = null; let stt;
  try { stt = fs.statSync(f); } catch { return []; }
  if (PRNI.size === stt.size && PRNI.mtime === stt.mtimeMs) return PRNI.recs;
  try {
    const n = Math.min(stt.size, 4 * 1024 * 1024); const b = Buffer.alloc(n); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, stt.size - n);
    const recs = b.toString('utf8').split('\n').filter(l => l.includes('"claude.') && l.includes('"vma"')).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
    PRNI = { size: stt.size, mtime: stt.mtimeMs, recs }; return recs;
  } catch (e) { errlog.note('orch-usercheck', 'prniTail', e); return []; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
/** U94 자료. 세션 jsonl 끝 4MB 에서 ms 까지 나온 마지막 본 대화 응답의 사용 토큰 { ctx, at }. 없으면 null */
function ctxUsageAt(sess, ms) {
  if (!/^[\w-]{8,64}$/.test(String(sess || ''))) return null; let f = '';
  for (const d of sessionDirs()) { const c = path.join(d, sess + '.jsonl'); if (fs.existsSync(c)) { f = c; break; } }
  if (!f) return null; let fd = null;
  try {
    const sz = fs.statSync(f).size; const n = Math.min(sz, 4 * 1024 * 1024); const b = Buffer.alloc(n); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, sz - n);
    const lines = b.toString('utf8').split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!lines[i].includes('"usage"')) continue; let j; try { j = JSON.parse(lines[i]); } catch { continue; }
      if (!j || j.type !== 'assistant' || j.isSidechain) continue; const at = Date.parse(j.timestamp || ''); if (!(at <= ms)) continue;
      const q = (j.message && j.message.usage) || {}; const ctx = (Number(q.input_tokens) || 0) + (Number(q.cache_read_input_tokens) || 0) + (Number(q.cache_creation_input_tokens) || 0);
      if (ctx > 0) return { ctx, at };
    }
  } catch (e) { errlog.note('orch-usercheck', 'ctxUsageAt', e); } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
  return null;
}
// 다른 작업 대기 글: 대기 낱말 + 작업 ID(업무 작업 J, BATCH JOB B, 화면 ID)
const PT_WAIT_RE = /대기|기다|wait/i;
const PT_ID_RE = /\b(J\d{8}_\d{6}|B\d{8}_[A-Za-z0-9_]+|(?:DMF|SCP|SSP|SCM|FP[A-Z]?)\d{4})\b/;
/** U68 needWait 자료. VMA 실행(events claude.start 시각 startMs)의 console.jsonl = meta.json win vma 이고 claude start 줄이 startMs ±5초 안인 파일.
 *  그 파일의 from ~ to 구간 assistant, meta 글 중 대기 낱말과 작업 ID 가 함께 있는 첫 글의 ID. 없으면 '' */
function prniWait(startMs, from, to) {
  const hd = path.join(P().vibeDir, 'history');
  for (const s of lsDir(hd)) {
    if (!s.isDirectory()) continue;
    for (const d of lsDir(path.join(hd, s.name))) {
      if (!d.isDirectory()) continue; const f = path.join(hd, s.name, d.name, 'console.jsonl'); let stt; try { stt = fs.statSync(f); } catch { continue; }
      if (stt.mtimeMs < startMs - 5000) continue;
      const mj = readJson(path.join(hd, s.name, d.name, 'meta.json'), null); if (mj && mj.win && mj.win !== 'vma') continue;
      let c = PT_CACHE.get(f);
      if (!c || c.size !== stt.size || c.mtime !== stt.mtimeMs) { c = { size: stt.size, mtime: stt.mtimeMs, recs: ptRecs(f) }; PT_CACHE.set(f, c); }
      if (!c.recs.some(o => o.type === 'claude' && o.state === 'start' && Math.abs(o.t - startMs) <= 5000)) continue;
      for (const o of c.recs) {
        if (o.t < from || o.t > to || o.type !== 'chat' || (o.role !== 'assistant' && o.role !== 'meta') || !o.text || !PT_WAIT_RE.test(o.text)) continue;
        const m = o.text.match(PT_ID_RE); if (m) return m[1];
      }
    }
  }
  return '';
}
// U93 answerLangKo 자료. 파일별 크기, 수정 시각이 같으면 다시 읽지 않음
const AL_CACHE = new Map();
/** 답변 글에서 코드 블록, 인라인 코드, 링크 주소, 경로, 식별자, 숫자 섞인 낱말, 대문자 약어를 뺀 글 */
function alText(s) {
  return String(s || '').replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/`[^`\n]*`/g, ' ').replace(/\]\([^)\s]*\)/g, ' ')
    .replace(/[^\s가-힣]*[\\/_.:=<>{}][^\s가-힣]*[A-Za-z0-9][^\s가-힣]*/g, ' ').replace(/[A-Za-z]*\d[A-Za-z\d]*/g, ' ').replace(/\b[A-Z]{2,}\b/g, ' ');
}
/** console.jsonl 의 assistant 답변마다 { t, ko, en, head }. ko, en = alText 뒤 한글, 영문 글자 수 */
function alRecs(f) {
  const recs = []; let txt = ''; try { txt = fs.readFileSync(f, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'alRecs', e); return recs; }
  for (const ln of txt.split(/\r?\n/)) {
    const isFix = ln.includes('"meta"') && ln.includes('한국어 정정 지시'); if (!isFix && !ln.includes('"assistant"')) continue; let r; try { r = JSON.parse(ln); } catch { continue; } const m = (r && r.m) || {};
    if (isFix && m.type === 'chat' && m.role === 'meta' && /한국어 정정 지시/.test(String(m.text || ''))) { recs.push({ t: Number(r.t) || 0, fix: true }); continue; } // 개선안 20261217180426_INC
    if (m.type !== 'chat' || m.role !== 'assistant' || typeof m.text !== 'string') continue; const t = alText(m.text);
    recs.push({ t: Number(r.t) || 0, ko: (t.match(/[가-힣]/g) || []).length, en: (t.match(/[A-Za-z]/g) || []).length, head: m.text.replace(/\s+/g, ' ').trim().slice(0, 60) });
  }
  return recs;
}
// U95 selfcheckCardStale 자료
/** 웹뷰 보고(ui.json self)로 끝난 뒤 남은 자가진단 카드 1건. 보고가 repMin(기본 5분) 밖이거나 카드가 없으면 null */
function scCardLeft(u, x) {
  const p = u.params || {}; const staleMs = (Number(p.staleMin) || 2) * 60000; const repMs = (Number(p.repMin) || 5) * 60000;
  const rep = (readJson(path.join(ucDir(), 'ui.json'), {}) || {}).self;
  if (!rep || rep.shown !== true || !(rep.ms <= x.now) || x.now - rep.ms > repMs) return null;
  const since = Number(rep.since) || 0; const mine = e => rep.pid == null || e.pid == null || e.pid === rep.pid;
  const ends = (x.events || []).filter(e => e && e.type === 'selfcheck' && Number(e.ms) && e.ms <= rep.ms && e.ms >= since && mine(e) && !/^개선안 반영 게이트/.test(String(e.why || ''))).sort((a, b) => a.ms - b.ms);
  if (!since || !ends.length) return null; const e = ends[ends.length - 1]; const gap = rep.ms - e.ms; if (gap <= staleMs) return null;
  return { level: 'fail', what: `자가진단 카드가 끝난 뒤 ${Math.round(gap / 60000)}분 남음 ${hm(e.ms)}`, detail: `카드 시작 ${hm(since)} · 자가진단 끝 ${hm(e.ms)}(events.jsonl selfcheck sec ${Number(e.sec) || 0}) · 화면 보고 ${hm(rep.ms)}(.vibe/orch/usercheck/ui.json self) 카드 표시 중 · 기준 ${staleMs / 60000}분`, key: `S13|${u.id}|card|${e.ms}`, ms: rep.ms };
}
/** 원장(procs.1.jsonl, procs.jsonl)의 자가진단 프로세스 { first: 원장 첫 줄 시각, procs: [{ pid, ppid, mod, ms, end }] }. 끝 기록이 없으면 살아 있는 것은 지금까지, 아니면 같은 모듈의 다음 시작까지 */
function csProcs(sinceMs, x) {
  const procs = []; const open = new Map(); let first = 0;
  for (const f of require('./proc-registry').ledgerFiles(path.join(P().vibeDir, 'orch'), 'procs', sinceMs)) {
    let t = ''; try { t = fs.readFileSync(f, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'csProcs', e); continue; }
    for (const ln of t.split('\n')) {
      if (!ln || (first && !ln.includes('"orch-selfcheck"') && !ln.includes('"vmo-engine"'))) continue; let j; try { j = JSON.parse(ln); } catch { continue; }
      if (!first) first = Number(j.ms) || locMs(j.at); if (j.mod !== 'orch-selfcheck' && j.mod !== 'vmo-engine') continue;
      if (j.ev === 'start') { const p = { pid: j.pid, ppid: j.ppid, mod: j.mod, ms: Number(j.ms) || locMs(j.at), end: 0 }; procs.push(p); open.set(j.pid, p); }
      else if (open.has(j.pid)) { open.get(j.pid).end = locMs(j.at) + 999; open.delete(j.pid); }
    }
  }
  for (const p of procs) { if (p.end) continue; const nx = procs.find(q => q.mod === p.mod && q.ms > p.ms); p.end = scAlive(p, x) ? x.now : nx ? nx.ms : p.ms; }
  return { first, procs };
}
/** from ~ to 에서 구간 목록 act([시작, 끝])가 덮지 않은 가장 긴 시간 { ms, from, to } */
function csGap(act, from, to) {
  let cur = from; let g = { ms: 0, from, to: from }; const put = t => { if (t - cur > g.ms) g = { ms: t - cur, from: cur, to: t }; };
  for (const [s, e] of act.filter(v => v[1] >= from && v[0] <= to).sort((a, b) => a[0] - b[0])) { put(s); cur = Math.max(cur, e); }
  put(to); return g;
}
// U100 roleTaskFailCause 자료. result 문구는 첫머리만 봄(업무 요약 안의 '종료 코드 0', 'FAIL' 글은 세지 않음)
const RT_DERIVED = /^(?:나눈 작업 끝|BATCH JOB \S+ 끝) /;
const RT_RESULT = [
  [/^(?:분류|나누기) 결과 JSON 없음/, '결과 JSON 없음'], [/^BATCH JOB 이관 실패/, 'BATCH JOB 이관 실패'],
  [/^(?:Claude )?exit (?:code )?-?[1-9]/i, '종료 코드 오류'], [/^시간 초과/, '시간 초과'],
  [/^\[VM 코드 게이트 실패: 게이트 예외/, '예외'],
  [/^(?:API Error\b|[A-Za-z]*Error: |E[A-Z]{3,}: |runClaude 없음|spawn |Cannot (?:read|access|find|set) |\S+ is not (?:defined|a function|iterable))/, '예외'],
];
/** vm_errors.jsonl 의 orch-roles 줄(from ~ to) */
function rtErrs(from, to) {
  const f = path.join(P().vibeDir, 'orch', 'vm_errors.jsonl'); let t = ''; try { t = fs.readFileSync(f, 'utf8'); } catch { return []; }
  const out = []; for (const ln of t.split(/\r?\n/)) { if (!ln.includes('"orch-roles"')) continue; let r; try { r = JSON.parse(ln); } catch { continue; } if (r.mod === 'orch-roles' && r.ms >= from && r.ms <= to) out.push(r); }
  return out;
}
/** 실패한 Role 작업의 시스템 오류 이름. 업무 판단 실패 = '' */
function rtSysCause(t, errs) {
  const s = String(t.result || '').trim(); if (RT_DERIVED.test(s)) return '';
  const hit = RT_RESULT.find(([re]) => re.test(s)); if (hit) return hit[1];
  if (s && errs.some(e => e.fn === 'work' && String(e.msg || '').slice(0, 300).trim() === s)) return '예외';
  if (!t.logFile) return ''; const f = path.resolve(P().root, String(t.logFile).replace(/\\/g, '/')); let fd = null; let tail = '';
  try { fd = fs.openSync(f, 'r'); const size = fs.fstatSync(fd).size; const n = Math.min(size, 65536); const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, size - n); tail = b.toString('utf8'); } catch { return ''; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
  const m = /--- exit (\S+) ---\s*$/.exec(tail); if (!m || m[1] === '0') return '';
  return /\\"done\\"\s*:/.test(tail) ? '' : `Claude exit ${m[1]}, 결과 JSON 없음`; // 결과 JSON 을 낸 뒤 프로세스만 끊긴 실행은 그 JSON 대로 업무 판단
}
// U101 selfTestFail 자료
/** run_all.js 가 사람용 실행 결과를 남기는 파일. 이름 규칙은 run_all.js 의 RESULT_FILE 과 같음 */
const stfManual = () => path.join(os.tmpdir(), `vm_run_all_result_${require('crypto').createHash('md5').update(path.resolve(vmDir()).toLowerCase()).digest('hex').slice(0, 12)}.json`);
/** 전체 실행 실패, 단독 실행 통과 기록 [{ ms, file, first, from }] */
function stfRows() {
  const out = []; const put = (ms, file, first, from) => { if (ms > 0 && /^t_[\w.-]+\.js$/.test(String(file || ''))) out.push({ ms, file, first: String(first || '첫 실패 기록 없음'), from }); };
  let t = ''; try { t = fs.readFileSync(path.join(P().vibeDir, 'orch', 'selfcheck', 'flaky_tests.jsonl'), 'utf8'); } catch { /* 기록 없음 */ }
  for (const ln of t.split(/\r?\n/)) { if (!ln.trim()) continue; let r; try { r = JSON.parse(ln); } catch { continue; } if (r) put(Number(r.ms) || 0, r.file, r.first, r.src === 'gate' ? '반영 게이트' : '자가진단'); }
  const j = readJson(stfManual(), null); const ms = j ? Date.parse(j.at) || 0 : 0;
  for (const p of (j && Array.isArray(j.parRerun) ? j.parRerun : [])) { const f = (p && p.first) || {}; put(ms, p && p.file, (f.failLines || [])[0] || `종료 코드 ${f.code}`, '직접 실행'); }
  return out;
}
/** console.jsonl 을 { t, type, role, state, text, name } 배열로 읽음. 도구 줄은 text 에 입력(cc.in)을 넣음 */
function ptRecs(f) {
  const recs = []; let txt = ''; try { txt = fs.readFileSync(f, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'ptRecs', e); return recs; }
  for (const ln of txt.split(/\r?\n/)) {
    if (!ln) continue; let r; try { r = JSON.parse(ln); } catch { continue; } const m = (r && r.m) || {}; const cc = (m.cc && typeof m.cc === 'object') ? m.cc : {};
    const text = typeof m.text === 'string' ? m.text : (typeof cc.in === 'string' ? cc.in : '');
    recs.push({ t: Number(r.t) || 0, type: String(m.type || ''), role: String(m.role || ''), state: String(m.state || ''), text, name: String(m.name || cc.name || '') });
  }
  return recs;
}
/** 끝난 턴마다 최종 보고 → 턴 끝 시간 판정. 반환 = 실패한 턴 [{ ms, at, tail, end, head, tools, toolNames, wait }] */
function ptJudge(recs, now, tailMs) {
  const fails = []; const head = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); let from = 0;
  for (let k = 0; k < recs.length; k++) {
    const e = recs[k]; const isRun = e.type === 'run' && e.state === 'done'; const isEnd = e.type === 'claude' && e.state === 'end';
    if (!isRun && !isEnd) continue;
    const seg = recs.slice(from, k); from = k + 1;
    if (now - e.t > DAY) continue;
    let ai = -1; for (let i = seg.length - 1; i >= 0; i--) if (seg[i].type === 'chat' && seg[i].role === 'assistant' && seg[i].text.trim()) { ai = i; break; }
    if (ai < 0) continue; const a = seg[ai]; const tail = e.t - a.t; if (tail <= tailMs) continue;
    const after = seg.slice(ai + 1); const tl = after.filter(o => o.type === 'chat' && o.role === 'tool');
    let wait = ''; for (const o of after) { if (!o.text || !PT_WAIT_RE.test(o.text)) continue; const m = o.text.match(PT_ID_RE); if (m) { wait = m[1]; break; } }
    fails.push({ ms: e.t, at: a.t, tail, end: isRun ? 'run done' : 'claude end', head: head(a.text), tools: tl.length, toolNames: [...new Set(tl.map(o => o.name).filter(Boolean))].slice(0, 5).join(', '), wait });
  }
  return fails;
}
// 개선안 20261209073723_SELF: 웹뷰 메시지 수신, 송신 기록(U70 webviewActionNoAck 판정 자료). 보내는 쪽(workbench.js onDidReceiveMessage, postMessage)이 noteWv 를 부름
const WV = []; const WV_MAX = 400;
const WV_ACK_DEFAULT = { pickTask: ['pickData'] };
/** 웹뷰 메시지 기록. dir = 'in'(웹뷰 → VM, type = 명령 이름) | 'out'(VM → 웹뷰, type = 메시지 type). win = 창 구분 문자열 */
function noteWv(dir, win, type, ms) {
  try {
    if (dir !== 'in' && dir !== 'out') return; const t = String(type || ''); if (!t) return;
    if (dir === 'out' && t === 'longSess' && /^VMO/.test(String(win || ''))) lnPush('sent', ms); // U86
    WV.push({ dir, win: String(win || ''), type: t, ms: Number(ms) || Date.now() }); if (WV.length > WV_MAX) WV.splice(0, WV.length - WV_MAX);
  } catch (e) { errlog.note('orch-usercheck', 'noteWv', e); }
}
/** U60 요청 분류, 실행 종류 */
const U60_PROJ_RE = /멀티 프로젝트|vm_multi_project|VM_MULTI_PROJECT|프로젝트 (?:개념|도입)/;
const U60_NORUN_RE = /재측정[^.]*(?:E2E|CheckList|row_run)[^.]*사람 결정으로 넘김/;
const U60_SKIP_RE = /--selftest|--self-test|--help|--dry-run|py_compile/i;
function u60Kind(s, isLabel) {
  if (/checklist_run\.py/i.test(s) || (isLabel && /CheckList/.test(s))) return 'CheckList';
  if (/run_verify\.py|row_run\.py/i.test(s)) return '화면 측정';
  if (/run-e2e|playwright|e2e_suite\.py|e2e_shard\.py|eg_chain/i.test(s) || (isLabel && /\bE2E\b/.test(s))) return 'E2E';
  return '';
}
/** procs.jsonl 끝 2MB(U48 시작 뒤 프로세스 PID 근거). 줄 = { ev, pid, mod, ms } */
function procTail() {
  const f = path.join(P().vibeDir, 'orch', 'procs.jsonl'); let fd = null;
  try { const sz = fs.statSync(f).size; const n = Math.min(sz, 2 * 1024 * 1024); const b = Buffer.alloc(n); fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, sz - n); return b.toString('utf8').split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); }
  catch { return []; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
/** U47 줄 이동 거짓 실패(개선안 20261203093532_SELF, 20261202233533_SELF before_after 판정).
 *  개선안 history 의 마지막 '반영 실패. 게이트에서 새로 어긋난 항목 M건: a / b' 줄과 그 앞 '반영 전 게이트: ... 반영 전부터 어긋난 항목 N건' 줄(orch-improve.js 858, 955줄이 씀)을 읽음.
 *  개선안 20261213161121_SELF: gate.pre(반영 전 항목 문장)가 있고 gate.newBad 가 마지막 실패와 같은 건수면, 새 항목마다 위치 숫자만 뺀 문장이 같은 반영 전 항목을 1건씩 짝지음. 짝 없는 항목이 있으면 줄 이동 아님(direct).
 *  gate.pre 가 없는 종전 기록은 건수로 대조함: M = N(0 아님)이고 새 항목 전부에 위치(파일:줄 또는 'N줄')가 있으면 줄 이동 거짓 실패.
 *  앞 실패 줄의 항목과 위치 숫자만 빼고 같으면 same = 그 시각 */
const POS_RE = /[\w.-]+\.(?:js|ts|tsx|jsx|py|json|md|csv|ps1|sql):\d+(?:-\d+)?|\d+(?:, \d+)*줄/g;
const GATE_TEXT_MAX = 300; // 게이트 항목 문장이 잘리는 길이(orch-selfcheck gate). 위치 숫자 자릿수가 바뀌면 잘린 끝이 밀려 끝 20자를 빼고 비교
function lineShiftFail(p) {
  const h = (p && Array.isArray(p.history)) ? p.history : []; const FAIL = /^반영 실패\. 게이트에서 새로 어긋난 항목 (\d+)건: (.*?)(?: · 구문 검사|$)/; const PRE = /^반영 전 게이트: /;
  const norm = s => String(s).replace(POS_RE, m => m.replace(/\d+/g, 'N'));
  const fails = []; let preN = null;
  for (const e of h) {
    const w = String((e && e.what) || '');
    if (PRE.test(w)) { const m = w.match(/반영 전부터 어긋난 항목 (\d+)건/); preN = m ? Number(m[1]) : 0; continue; }
    const m = w.match(FAIL); if (m) fails.push({ at: String(e.at || ''), n: Number(m[1]), preN, items: m[2].split(' / ').map(s => s.trim()).filter(Boolean) });
  }
  const last = fails[fails.length - 1]; if (!last || !last.n || !last.items.length) return null;
  const g = p.gate; const direct = !!(g && g.ok === false && Array.isArray(g.pre) && Array.isArray(g.newBad) && g.newBad.length === last.n);
  if (direct) {
    const left = g.pre.map(String); const eq = (a, b) => { const x = norm(a), y = norm(b); if (a.length < GATE_TEXT_MAX || b.length < GATE_TEXT_MAX) return x === y; const k = Math.min(x.length, y.length) - 20; return x.slice(0, k) === y.slice(0, k); };
    for (const it of g.newBad.map(String)) { const i = left.findIndex(y => eq(it, y)); if (i < 0) return null; left.splice(i, 1); }
  } else if (last.preN !== last.n) return null;
  const pos = []; for (const it of direct ? g.newBad.map(String) : last.items) { const m = it.match(POS_RE); if (!m) return null; pos.push(...m); }
  const key = last.items.map(norm).join('\n'); const prev = fails.slice(0, -1).reverse().find(f => f.items.map(norm).join('\n') === key && f.items.join('\n') !== last.items.join('\n'));
  return { n: last.n, direct, pos, same: prev ? (prev.at.slice(11, 16) || prev.at) : '' };
}
/** U42 앞 단계 산출물 부재 문구(checklist_run.py '원장 없음 ... CheckList 먼저 실행', 사전 작업 미충족 등) */
const PREREQ_RE = /원장 없음|먼저 실행|사전 작업 미충족|선행 (?:파일|산출물) 없음/;
/** 사람 보류 재개 파일 폴더. orch-batch.js HOLD_DIR 과 같은 값(isHold 가 없을 때 씀) */
const HOLD_RE = /(?:^|\/)Doc\/vm_multi_project\/hold\//i;
/** BATCH JOB 상태 파일 묶음(U41, U46, U47). 선행 파일 판정은 orch-batch.js orphanOf, readyReq 와 같은 조건(같은 batch.json, batch_requests.json 을 읽음) */
function batchCtx() {
  const od = path.join(P().vibeDir, 'orch'); const b = readJson(path.join(od, 'batch.json'), null); const rq = readJson(path.join(od, 'batch_requests.json'), []); const reqs = Array.isArray(rq) ? rq : [];
  const abs = f => path.resolve(P().root, String(f || '')); const has = f => { try { return fs.existsSync(abs(f)); } catch { return false; } };
  const bt = mod('orch-batch'); const get = id => readJson(path.join(od, 'proposals', `${id}.json`), null);
  const byGate = f => [b && b.req, ...reqs].find(q => q && q.gate && abs(q.gate) === abs(f)) || null; // 이 파일만 다시 읽혀(HOT_REINIT) 예전 orch-batch.js 에 makerOf 가 없을 때 씀
  const maker = f => (bt && bt.makerOf ? bt.makerOf(f, b, { root: P().root, reqs: reqs.filter(Boolean), get }) : byGate(f)); const made = f => !!maker(f); // 개선안 20261205201829_INC: 만들 요청 판정 = orch-batch.js makerOf
  const held = f => !!f && (bt && bt.isHold ? !!bt.isHold({ after: f }) : HOLD_RE.test(String(f).replace(/\\/g, '/'))); // 개선안 20261205201418_INC: 예전 orch-batch.js(창 다시 로드 전)에 isHold 가 없어도 hold/ 파일을 사람 보류로 봄
  return { od, b, reqs, abs, has, made, maker, held };
}
/** 'YYYY-MM-DD HH:MM:SS'(지역 시각) → ms. 못 읽으면 0 */
function locMs(s) { const v = Date.parse(String(s || '').replace(' ', 'T')); return Number.isFinite(v) ? v : 0; }
/** CSV 텍스트 → 행 배열(따옴표, 줄바꿈 포함 칸 처리) */
function csvRows(t) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

// 개선안 20261213000637_SELF: 새 감지기 시험 운영. 실제 기록으로 1번 판정받기 전에는 걸린 항목을 경고로만 남기고 감지기마다 판정 사건 1건(key S13|<uid>|trial)으로 묶음
//   상태 = state.json trial[감지기 이름] { born, since, stage: trial | wait-fix | done, hits, uid, firstAt, askedAt, seen, incident, proposal, noFixAt }
//   trialSeed 가 없는 첫 실행에서는 그때 active 인 감지기를 done 으로 넣음(기존 감지기 판정 그대로)
//   판정 = 사건 agent.detectorVerdict(orch-agent.js 가 저장). real → done · false → wait-fix, 그 사건 개선안이 반영되면 trial 다시 시작
const TRIAL_KEYS = 3; const TRIAL_HITS = 20;
const verdictOf = i => { const r = i && i.agent && i.agent.detectorVerdict; const v = String(r == null ? '' : r).trim().toLowerCase(); return v === 'real' || v === 'false' ? v : ''; };
const incKeyOf = i => String((i && i.evidence && i.evidence.key) || '') || String((i && i.sig) || '').replace(/^R12\|/, '');
/** 감지기 1개의 판정 사건을 읽어 단계를 바꿈. 반환 = 판정 없는 마지막 판정 사건(없으면 null) */
function trialJudge(t, x) {
  const key = `S13|${t.uid}|trial`; let last = null;
  if (t.stage === 'trial' && t.askedAt) {
    const cand = (x.incidents || []).filter(i => incKeyOf(i) === key && (Number(i.ms) || 0) >= t.born && !(t.seen || []).includes(i.id)).sort((a, b) => (Number(b.ms) || 0) - (Number(a.ms) || 0));
    const hit = cand.find(i => verdictOf(i)); last = cand[0] || null;
    if (hit) { t.seen = (t.seen || []).concat([hit.id]).slice(-20); t.incident = hit.id; t.verdict = verdictOf(hit); t.verdictAt = x.now; t.stage = t.verdict === 'real' ? 'done' : 'wait-fix'; t.proposal = hit.proposal || ''; delete t.noFixAt; if (t.stage === 'done') t.hits = []; }
  }
  if (t.stage !== 'wait-fix') return last;
  const inc = (x.incidents || []).find(i => i.id === t.incident); if (inc && inc.proposal) t.proposal = inc.proposal;
  const byId = id => (x.proposals || []).find(p => p.id === id) || null; const p = t.proposal ? propState.lastOf(byId(t.proposal), byId) : null;
  const apMs = p && p.status === 'applied' ? Number(p.appliedMs) || x.now : 0;
  if (apMs && apMs > ((inc && Number(inc.ms)) || 0)) { Object.assign(t, { stage: 'trial', since: apMs, hits: [], firstAt: 0, askedAt: 0, uid: '' }); delete t.noFixAt; return null; }
  // 고칠 안이 없음(개선안 없음, 반려, 사건보다 먼저 반영된 안) = 24시간 뒤 판정 사건을 다시 냄
  if (!p || apMs || /^(rejected|superseded)$/.test(String(p.status || ''))) { if (!t.noFixAt) t.noFixAt = x.now; if (x.now - t.noFixAt >= DAY) { t.stage = 'trial'; t.askedAt = x.now; delete t.noFixAt; } } else delete t.noFixAt;
  return null;
}
/** check() 항목에 시험 운영을 적용. 반환 = 바꾼 항목 목록. st.trial, st.trialSeed, st.trialMiss 를 고침 */
function trialStage(uniq, st, L, x) {
  const act = (L.items || []).filter(u => u.status === 'active' && u.detector); const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  // 원장을 읽지 못한 회차(active 0개)에는 넣지 않음
  if (!st.trialSeed || !isObj(st.trial)) { if (!act.length) return uniq; st.trial = {}; for (const u of act) st.trial[u.detector] = { born: x.now, since: x.now, stage: 'done', hits: [] }; st.trialSeed = nowLocal(x.now); }
  const detOf = new Map(act.map(u => [u.id, u.detector])); const dets = [...new Set(detOf.values())]; const last = {};
  for (const det of dets) { if (!isObj(st.trial[det])) st.trial[det] = { born: x.now, since: x.now, stage: 'trial', hits: [] }; last[det] = trialJudge(st.trial[det], x); }
  const out = uniq.map(it => {
    const t = st.trial[detOf.get(it.uid)]; if (!t || t.stage === 'done' || it.level === 'warn') return it;
    const h = { key: it.key, what: String(it.what || '').slice(0, 200), detail: String(it.detail || '').slice(0, 300), ms: Number(it.ms) || 0, before: !!Number(it.ms) && Number(it.ms) < t.since };
    const k = t.hits.findIndex(o => o.key === it.key); if (k >= 0) t.hits[k] = h; else t.hits = t.hits.concat([h]).slice(-TRIAL_HITS);
    if (!t.firstAt) t.firstAt = x.now; if (!t.uid) t.uid = it.uid;
    return Object.assign({}, it, { level: 'warn', detail: `시험 운영${t.stage === 'wait-fix' ? '(오판, 감지기 수정 대기)' : ''}${h.before ? ' · 감지기 추가 전 일' : ''} · ${it.detail || ''}` });
  });
  for (const det of dets) {
    const t = st.trial[det]; if (t.stage !== 'trial' || !t.hits.length || !t.uid) continue;
    if (!t.askedAt) { if (t.hits.length < TRIAL_KEYS && x.now - t.firstAt < DAY) continue; t.askedAt = x.now; }
    // 판정 없이 끝난 판정 사건 = 물은 지 24시간 뒤 다시 냄. 그 전에는 내지 않음
    const li = last[det]; const ended = li && (Number(li.ms) || 0) >= t.askedAt && (done(li.status) || (li.status === 'need-user' && li.agent));
    if (ended) { if (x.now - t.askedAt < DAY) continue; t.askedAt = x.now; }
    const u = act.find(o => o.id === t.uid) || {}; const quote = String(u.quote || '').slice(0, 120);
    const sm = t.hits.slice(-5).map((h, i) => `${i + 1}) ${h.before ? '[감지기 추가 전 일] ' : ''}${h.what}${h.detail ? ': ' + h.detail.slice(0, 160) : ''} (${h.key})`).join(' / ');
    out.push({ uid: t.uid, quote, level: 'fail', what: `새 감지기 ${det} 판정 필요(시험 운영 ${t.hits.length}건)`, detail: `표본이 사용자 지적과 같은 현상인지 원본 기록과 대조하고 결과 JSON 에 detectorVerdict 를 real 또는 false 로 적음. 지적 원문: ${quote} · 표본 ${sm}`, key: `S13|${t.uid}|trial`, ms: t.askedAt });
  }
  // 판정을 마친 감지기의 뒤 사건이 오판으로 끝남 = usercheck.trialMiss 를 사건마다 1번 남김
  const missed = Array.isArray(st.trialMiss) ? st.trialMiss : [];
  for (const i of x.incidents || []) {
    const key = incKeyOf(i); const uid = /^S13\|/.test(key) && !/\|trial$/.test(key) ? key.split('|')[1] : ''; const det = detOf.get(uid); const t = det && st.trial[det];
    if (!t || t.stage !== 'done' || (Number(i.ms) || 0) < t.born || !done(i.status) || verdictOf(i) !== 'false' || missed.includes(i.id)) continue;
    missed.push(i.id); if (orchEv) { try { orchEv.init(P().vibeDir); orchEv.emit('usercheck.trialMiss', { uid, detector: det, incident: i.id }); } catch (e) { errlog.note('orch-usercheck', 'trialMiss', e); } }
  }
  st.trialMiss = missed.slice(-500);
  return out;
}

/** 자가진단 S13: 원장 항목의 감지기를 모두 실행. 반환 { items, info } */
function check() {
  const c = cfg(); const L = ledger(); const st = readJson(path.join(ucDir(), 'state.json'), {});
  // 개선안 20261217181132_INC: 점검 시각은 init 의 now(시험이 고정 시각을 줌)가 있으면 그 값. 없으면 지금 시각
  const x = { now: typeof opts.now === 'function' ? Number(opts.now()) || Date.now() : Date.now(), cfg: c, state: st, events: [], incidents: [], proposals: [], snap: { chains: [] } };
  if (c.userCheckEnabled === false) return { items: [], info: { off: true } };
  try { x.events = events(); } catch (e) { errlog.note('orch-usercheck', 'events', e); }
  x.incidents = incidents(); x.proposals = proposals(); try { const s = mod('orch-state'); x.snap = s ? s.snapshot() : x.snap; } catch { /* 상태 없음 */ }
  const items = []; const per = {}; const unknown = []; const noEl = new Set();
  for (const u of L.items || []) {
    if (u.status !== 'active') continue; const fn = DETECTORS[u.detector]; if (!fn) { unknown.push({ id: u.id, det: String(u.detector || '') }); continue; }
    const uu = Object.assign({ params: {} }, u, { params: u.params || {} });
    let r = []; try { r = fn(uu, x) || []; } catch (e) { errlog.note('orch-usercheck', u.detector, e); r = [{ level: 'warn', what: `감지기 오류 ${u.detector}`, detail: e.message, key: `S13|${u.id}|err` }]; }
    if (!usesElapsed(fn)) noEl.add(u.id);
    per[u.id] = r.length; for (const it of r) items.push(Object.assign({ uid: u.id, quote: String(u.quote || '').slice(0, 120) }, it));
  }
  // 같은 key 는 1건(여러 지적이 같은 감지기를 씀: U3 U5 U7). 개선안 20261120184003_SELF: 생긴 시각 ms 가장 큰 항목을 남김
  const best = new Map(); for (const it of items) { const b = best.get(it.key); if (!b || (Number(it.ms) || 0) > (Number(b.ms) || 0)) best.set(it.key, it); }
  let uniq = items.filter(it => best.get(it.key) === it);
  try { notePauseMiss(uniq.filter(it => noEl.has(it.uid)), st, x); } catch (e) { errlog.note('orch-usercheck', 'notePauseMiss', e); }
  try { uniq = trialStage(uniq, st, L, x); } catch (e) { errlog.note('orch-usercheck', 'trialStage', e); } // 개선안 20261213000637_SELF: 시험 운영 감지기
  // 파일에는 정의가 있고 실행 중 모듈(require 캐시)에만 없음 = 반영 직후 창 다시 로드 전 → 경고
  let src = ''; if (unknown.length) { try { src = fs.readFileSync(__filename, 'utf8'); } catch (e) { errlog.note('orch-usercheck', 'readSelf', e); } }
  for (const { id, det } of unknown) {
    const inFile = !!det && /^[A-Za-z_$][\w$]*$/.test(det) && new RegExp(`^\\s*${det}\\(u, x\\)`, 'm').test(src);
    if (inFile) uniq.push({ uid: id, level: 'warn', what: `감지기 ${id} 파일 반영됨, 창 다시 로드 뒤 실행`, detail: `원장 detector ${det} 정의가 orch-usercheck.js 파일에 있고 실행 중 DETECTORS 에 없음`, key: `S13|${id}|reload` });
    else uniq.push({ uid: id, level: 'fail', what: `감지기 없는 지적 ${id}`, detail: '원장 detector 이름이 orch-usercheck.js DETECTORS 에 없음', key: `S13|${id}|nodet` });
  }
  // 개선안 20261130183519_SELF: 24시간 안 워크벤치 입력 가운데 세션 기록과 짝이 없는 것(학습이 읽지 못함) = warn 1줄, 사건 없음
  let wb = { n: 0, matched: 0, miss: [] }; try { wb = wbStat(x.now - DAY, x.now); } catch (e) { errlog.note('orch-usercheck', 'wbStat', e); }
  if (wb.miss.length) uniq.push({ uid: 'WB', level: 'warn', what: `VMU 입력 ${wb.miss.length}건 학습이 읽지 못함`, detail: `24시간 안 runs.log 입력 ${wb.n}건 중 세션 기록 짝 없음 ${wb.miss.length}건: ${wb.miss.slice(-5).map(i => `${hm(i.ms)} ${i.head.slice(0, 30)}`).join(' / ')}`, key: 'S13|WB|unread', ms: wb.miss[wb.miss.length - 1].ms });
  // 진단 사다리(orch-ladder L3 사용자 지적 재발)가 읽는 항목별 생긴 시각. 자가진단 결과(result.json S13)에는 ms 가 실리지 않음. 시각 없는 감지기 = 이번 점검 시각(지금 상태 판정)
  st.itemMs = {}; for (const it of uniq) st.itemMs[it.key] = Number(it.ms) || x.now;
  writeJson(path.join(ucDir(), 'state.json'), st);
  const lj = readJson(path.join(ucDir(), 'learn.json'), {});
  return { items: uniq, info: { ledger: (L.items || []).length, active: (L.items || []).filter(u => u.status === 'active').length, per, coveredUntil: L.coveredUntil || '', lastLearnAt: lj.lastAt || '', lastLearn: lj.lastResult || '', newPrompts: pendingPrompts().length, wbInputs: wb.n, wbUnread: wb.miss.length, scan: useWorker() ? (SNAP ? `worker ${nowLocal(SNAP.at)} ${SNAP.ms}ms` : 'worker 결과 대기') : '같은 스레드' } };
}

// 개선안 20261121001943_SELF: 웹뷰 보고(noteUi tab)를 판정 자료로 읽는 감지기 → 그 tab 을 보내는 쪽. 시험(t_orch_usercheck.js)이 웹뷰 소스에 송출 줄이 있는지 정적 검사함
//   job = VMW(jobs.js) 작업 카드 · scr = VMW(jobs.js) 화면 목록 · wb = WORKBENCH(workbench.js) 체인 진행 보드
const UI_SOURCES = { resumedJobShown: 'job', runningJobShown: 'job',screenNameMissing: 'scr', workbenchResumeProgress: 'wb', aiUsageShown: 'ai', batchRunShown: 'batch', jobCardTimeShown: 'card', uiEmptyBox: 'look', uiTextColor: 'look', uiSelectScope: 'look', ctxPctInitShown: 'ctx', selfcheckCardStale: 'self', longSessNoticeShown: 'long' }; // look = orchestra.js, workbench.js lookReport(개선안 20261205144956_VISION) · ai =orchestra.js aiShownReport(2026-11-27 U28) · batch = orchestra.js bjShownReport(개선안 20261202060314_SELF)
// ctx = workbench.js ctxPie(U94)
// 보내는 웹뷰 코드가 아직 없는 tab. 보내는 줄을 넣을 때 UI_SOURCES 로 옮김
const UI_PENDING = {};
const WB_SEEN_MS = 3 * 60000;
// 개선안 20261202091417_SELF: workbench.js postIncidents, postProposals 가 웹뷰로 보낸 id 목록(tab = inc, prop). U8 누락 행의 kind 판정용
//   cut = 원본 최신 id 가 보낸 목록 밖(잘려서 안 보냄) · time = 보냈지만 화면이 보고한 최신 시각이 다름 · unsent = 마지막 송출 뒤 생긴 활동(uiShown 이 실패로 세지 않음)
const SENT = {};
/** 웹뷰로 보낸 목록의 id 를 남김. 같은 tab 은 마지막 송출로 덮어씀 */
function noteSent(tab, ids) { try { SENT[String(tab || '')] = { ms: Date.now(), ids: new Set((Array.isArray(ids) ? ids : []).map(v => String(v))) }; } catch (e) { errlog.note('orch-usercheck', 'noteSent', e); } }
/** VMO 웹뷰 보고: 받은 목록 수와 최신 활동 시각(ms) → 원본과 비교해 어긋나면 기록 */
function noteUi(m) {
  try {
    const tab = String(m.tab || ''); let src = [];
    if ((tab === 'ai' || tab === 'batch') && m.visible !== false) lnPush('vis'); // U86: VMO 창이 보임
    // U86 표시(개선안 20261217035720_SELF): orchestra.js longShownReport 가 그린 긴 대화 안내 보고. 가려진 창 보고는 기록하지 않음
    if (tab === 'long') { if (m.visible === false) return { long: 0, hidden: true }; const t = Date.now(); LN.disp.push({ ms: t, received: Number(m.received) || 0, shown: m.shown === true, popup: m.popup === true }); while (LN.disp.length && t - LN.disp[0].ms > DAY) LN.disp.shift(); return { long: LN.disp.length }; }
    // U14 VMW 화면 목록 보고: 받은 화면 수 + 이름 없이 그린 ID(blank) → ui.json scr 에 덮어씀(screenNameMissing 이 읽음)
    if (tab === 'scr') { const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const blank = (Array.isArray(m.blank) ? m.blank : []).map(v => String(v).toUpperCase()).filter(v => /^[A-Z]{2,4}\d{4}[A-Z]?$/.test(v)).slice(0, 500); ui.scr = { ms: Date.now(), received: Number(m.received) || 0, blank }; writeJson(f, ui); return { blank: blank.length }; }
    // U16 VMW 작업 목록 보고: 받은 작업 수 + 목록에 그린 job id → ui.json jobs 에 덮어씀(resumedJobShown 이 읽음)
    // U28 VMO 상황판이 그린 AI 주간 한도 값의 기준 시각 → ui.json ai 에 덮어씀(aiUsageShown 이 읽음, 2026-11-27)
    if (tab === 'ai') { if (m.visible === false) return { ai: 0, hidden: true }; /* 개선안 20261130212731_SELF: 가려진 창은 마지막 board 값을 다시 그려 보고함 → 기록하지 않음 */ const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); ui.ai = { ms: Date.now(), shownAt: Number(m.shownAt) || 0, pct: Number(m.pct), source: String(m.source || '').slice(0, 20), stale: !!m.stale }; writeJson(f, ui); return { ai: ui.ai.shownAt }; }
    if (tab === 'job') { const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const jobIds = (Array.isArray(m.jobIds) ? m.jobIds : []).map(v => String(v)).filter(v => /^J\d{8}_\d{6}\w*$/.test(v)).slice(0, 500); const runIds = (Array.isArray(m.runIds) ? m.runIds : []).map(v => String(v)).filter(v => /^[\w.-]+_\d{10,}/.test(v)).slice(0, 500); ui.jobs = { ms: Date.now(), received: Number(m.received) || jobIds.length, jobIds, runIds }; if (Array.isArray(m.barIds)) ui.jobs.barIds = m.barIds.map(v => String(v)).filter(v => /^J\d{8}_\d{6}\w*$/.test(v)).slice(0, 500); /* U34: 실행 중 작업 줄에 그린 작업(옛 웹뷰 = 없음) */ writeJson(f, ui); return { jobs: jobIds.length, bars: (ui.jobs.barIds || []).length }; } // 재개 원장: 카드에 그린 재개 runId
    // U36 VMW 실행 중 카드 보고(진도 글, 경과 글, 보이는 범위) → ui.json card 에 덮어씀(개선안 20261130171411_SELF)
    if (tab === 'card') { const jobId = String(m.jobId || ''); if (!/^J\d{8}_\d{6}\w*$/.test(jobId)) return { card: '' }; const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); ui.card = { ms: Date.now(), jobId, screenId: String(m.screenId || '').slice(0, 40), pctText: String(m.pctText || '').slice(0, 40), elText: String(m.elText || '').slice(0, 40), runCardVisible: m.runCardVisible === true, changed: m.changed === true }; writeJson(f, ui); return { card: jobId }; }
    // U94 창을 연 뒤 처음 보인 컨텍스트 사용률 보고(창마다 1번) → ui.json ctx.list 끝 50건(ctxPctInitShown 이 읽음)
    if (tab === 'ctx') {
      if (typeof m.pct !== 'number' || !Number.isFinite(m.pct)) return { ctx: 0 };
      const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const t = Date.now(); const prev = ui.ctx && Array.isArray(ui.ctx.list) ? ui.ctx.list : [];
      const list = prev.concat([{ ms: t, win: String(m.win || '').slice(0, 20), sess: String(m.sess || '').slice(0, 64), pct: m.pct, winTok: Number(m.winTok) || 0 }]).slice(-50);
      ui.ctx = { ms: t, list }; writeJson(f, ui); return { ctx: list.length };
    }
    // U95 VMO 상황판 자가진단 카드 보고(표시 여부, 카드 시작 시각, 받은 VM pid) → ui.json self 에 덮어씀(selfcheckCardStale 이 읽음, 개선안 20261214035619_SELF). 가려진 창 보고는 기록하지 않음
    if (tab === 'self') { if (m.visible === false) return { self: false, hidden: true }; const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); ui.self = { ms: Date.now(), shown: m.shown === true, since: Number(m.since) || 0, pid: process.pid }; writeJson(f, ui); return { self: ui.self.shown }; }
    // U37 VMO 상황판 '지금 실행 중' BATCH JOB 카드 보고(id 빈 값 = 카드 없음) → ui.json batch 에 덮어씀(batchRunShown 이 읽음)
    if (tab === 'batch') { if (m.visible === false) return { batch: '', hidden: true }; const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const id = String(m.id || ''); ui.batch = { ms: Date.now(), id: /^B\d{8}_\w{1,60}$/.test(id) ? id : '', phase: String(m.phase || '').slice(0, 20), done: Number(m.done) || 0, total: Number(m.total) || 0 }; writeJson(f, ui); return { batch: ui.batch.id }; }
    // 개선안 20261205144956_VISION: 표시 상태 보고(orchestra.js, workbench.js lookReport) → ui.json look.by.<vmo|wb>(uiEmptyBox, uiTextColor, uiSelectScope 가 읽음). sel 없는 보고는 앞 sel 을 남김
    if (tab === 'look') {
      const src = m.src === 'wb' ? 'wb' : 'vmo'; const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const t = Date.now();
      const by = (ui.look && ui.look.by && typeof ui.look.by === 'object') ? ui.look.by : {}; const prev = by[src] || {};
      const names = v => (Array.isArray(v) ? v : []).map(s => String(s).slice(0, 80)).slice(0, 20);
      const r = { ms: t, theme: m.theme === 'light' ? 'light' : 'dark', empty: names(m.empty), fg: String(m.fg || '').slice(0, 20), themeFg: String(m.themeFg || '').slice(0, 20), diff: Number.isFinite(Number(m.diff)) ? Number(m.diff) : -1, worst: String(m.worst || '').slice(0, 80), bright: names(m.bright) };
      if (m.sel && typeof m.sel === 'object') { r.sel = { file: m.sel.file === true, target: String(m.sel.target || '').slice(0, 80) }; r.selMs = t; } else if (prev.sel) { r.sel = prev.sel; r.selMs = prev.selMs; }
      by[src] = r; ui.look = { ms: t, by }; writeJson(f, ui); return { look: src, empty: r.empty.length, diff: r.diff };
    }
    // 개선안 20261125000907_VISION 재개 원장: WORKBENCH 재개 띠 보고(창의 화면 ID, 띠에 올린 원장 runId) → ui.json wbResume(화면별 마지막 보고)
    if (tab === 'wbResume') {
      const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const scr = String(m.screen || '').toUpperCase(); if (!scr) return { runs: 0 };
      const got = (Array.isArray(m.runIds) ? m.runIds : []).map(v => String(v)).filter(v => /^[\w.-]+_\d{10,}/.test(v)).slice(0, 50);
      const by = (ui.wbResume && ui.wbResume.by && typeof ui.wbResume.by === 'object') ? ui.wbResume.by : {}; by[scr] = { ms: Date.now(), runIds: got };
      for (const k of Object.keys(by)) if (Date.now() - (Number(by[k].ms) || 0) > DAY) delete by[k];
      ui.wbResume = { ms: Date.now(), by }; writeJson(f, ui); return { runs: got.length };
    }
    // U23 WORKBENCH 체인 표시 보고: 화면에 진행을 그린 runId → ui.json wb(workbenchResumeProgress 가 읽음)
    //   개선안 20261121001943_SELF: WORKBENCH 창이 여러 개라 창별 덮어쓰기 대신 WB_SEEN_MS(3분) 안 보고의 runId 를 합침(seen = runId → 마지막 보고 ms)
    if (tab === 'wb') {
      const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); const t = Date.now();
      const got = (Array.isArray(m.runIds) ? m.runIds : []).map(v => String(v)).filter(v => /^[\w.-]+_\d{10,}$/.test(v)).slice(0, 500);
      const seen = {}; const prev = (ui.wb && ui.wb.seen && typeof ui.wb.seen === 'object') ? ui.wb.seen : {};
      for (const [k, v] of Object.entries(prev)) if (t - (Number(v) || 0) <= WB_SEEN_MS) seen[k] = Number(v);
      for (const k of got) seen[k] = t;
      const runIds = Object.keys(seen).slice(-500);
      ui.wb = { ms: t, received: Number(m.received) || got.length, runIds, seen }; writeJson(f, ui); return { runs: runIds.length };
    }
    // 개선안 20261202091416_SELF: 화면(workbench.js viewMs)과 같은 시각 계산(orch-viewlist.js lastMsOf)
    if (tab === 'prop') src = proposals().map(p => ({ id: p.id, ms: viewlist.lastMsOf('prop', p) }));
    else if (tab === 'inc') src = incidents().map(i => ({ id: i.id, ms: viewlist.lastMsOf('inc', i) }));
    else return null;
    // 개선안 20261210165322_INC: 지금보다 5분 넘게 뒤인 시각은 기록 오류라 그 행을 빼고 다음 최신과 비교
    const top = src.filter(r => r.ms <= Date.now() + 5 * 60000).sort((a, b) => b.ms - a.ms)[0]; if (!top) return null;
    // 마지막 송출 뒤 생긴 활동 = 아직 보내지 않은 것(unsent). 다음 송출 뒤에도 늦으면 cut, time 으로 남음
    const sent = SENT[tab]; const kind = sent && top.ms > sent.ms ? 'unsent' : sent && sent.ids.has(String(top.id)) ? 'time' : 'cut';
    const shown = Number(m.newestMs) || 0; const gapMs = top.ms - shown;
    // 개선안 20261217191313_INC: 화면이 받은 최신 뒤 생긴 활동 중 가장 이른 시각 → 안 보인 채 지난 시간(lagMs). 보고 순서 차이로 생긴 몇 초 지연을 가림
    const firstUnshown = src.filter(r => r.ms > shown && r.ms <= Date.now() + 5 * 60000).reduce((a, r) => Math.min(a, r.ms), top.ms); const lagMs = Math.max(0, Date.now() - firstUnshown);
    const f = path.join(ucDir(), 'ui.json'); const ui = readJson(f, { miss: [] }); ui.last = ui.last || {}; ui.last[tab] = { ms: Date.now(), received: m.received, total: src.length, gapMs };
    if (gapMs > 60000) { ui.miss = (ui.miss || []).concat([{ ms: Date.now(), tab, received: Number(m.received) || 0, total: src.length, gapMs, lagMs, shownAt: shown ? nowLocal(shown) : '', srcAt: nowLocal(top.ms), srcId: top.id, kind }]).slice(-50); }
    writeJson(f, ui); return { gapMs };
  } catch (e) { errlog.note('orch-usercheck', 'noteUi', e); return null; }
}

// ── 학습: 사람이 입력한 프롬프트 ──
function sessionDirs() {
  if (opts.sessionDirs) return opts.sessionDirs;
  const base = path.join(os.homedir(), '.claude', 'projects'); const enc = String(P().root).replace(/[^A-Za-z0-9]/g, '-').toLowerCase();
  return lsDir(base).filter(e => e.isDirectory() && e.name.toLowerCase().startsWith(enc)).map(e => path.join(base, e.name));
}
const SKIP = /^(?:<task-notification>|This session is being continued|\[Request interrupted|Caveat:|\[SYSTEM NOTIFICATION|Base directory for this skill|<command-|<local-command|<system-reminder)/;
/** 원장 coveredUntil 뒤 사람 입력 프롬프트 [{ at, ms, text, session }] */
/** 2026-11-24: Claude Code 도구 호출 1개 → 고친 VM 관련 파일(저장소 기준 경로 또는 파일 이름). Edit, MultiEdit, Write, NotebookEdit 의 file_path. 쓰기 명령(orch-undo SHELL_WRITE)과 패치 스크립트 글 안의 VM 파일 이름 */
const VM_FILE_RE = /(?:tools\/(?:VibeManager|Harness|E2E|Docs|CloudPkg|AsisLive)\/[\w./-]+\.(?:js|py|json|md|ts|ps1|cs)|\btools\/[\w./-]+\.cs\b|\b(?:orch-[\w-]+|workbench|jobs|orchestra|job-runner|chain-runner|extension|prompt-panel|flow-panel|menu-view|tabview|history|date-fmt|id-input|prompt-relate|run-rule)\.js\b|\bquick\.json\b|\bsteps\.json\b|\buser_rules\.json\b)/g;
/** 패치 스크립트, 셸 명령 글 → 쓰는 대상 파일(rep('a.js', open('a.js','w'), p='a.js', cp x a.js, sed -i … a.js). 글 안 문자열 값으로만 나온 경로는 뺌 */
/** 개선안 20261130112709_SELF: 셸 글에서 나온 이름이 저장소 파일인지 확인. tools, Doc 경로 = 저장소 기준, 이름만 = tools/VibeManager */
function repoFile(f) { try { return fs.statSync(/^(tools|Doc)\//.test(f) ? path.join(P().root, f) : path.join(vmDir(), f)).isFile(); } catch { return false; } }
function writeTargets(txt) { const s = String(txt || ''); const out = []; const add = f => { const r = String(f || '').replace(/\\/g, '/').replace(/["'`$]/g, '').replace(/^\.\//, ''); const r2 = /(^|\/)(tools|Doc)\//.test(r) ? r.slice(r.search(/(tools|Doc)\//)) : r.split('/').pop(); /* 설치 폴더, 임시 폴더 경로 = 파일 이름 */ VM_FILE_RE.lastIndex = 0; if (VM_FILE_RE.test(r2) && !out.includes(r2) && repoFile(r2)) out.push(r2); VM_FILE_RE.lastIndex = 0; };
  for (const re of [/\b(?:rep|patch|io\.open|open)\(\s*['"]([^'"]+)['"]/g, /\bp\s*=\s*['"]([^'"]+)['"]/g, /\b(?:cp|mv)\s+(?:-\w+\s+)*\S+\s+([^\s;&|]+)/g, /\bsed\s+-i\S*\s+(?:'[^']*'|"[^"]*"|\S+)\s+([^\s;&|]+)/g]) for (const m of s.matchAll(re)) add(m[1]);
  return out; }
function editedFiles(c) {
  const inp = c.input || {}; const out = new Set(); const rel = f => { const s = String(f || '').replace(/\\/g, '/'); const m = /(tools\/[^\s'"]+|Doc\/[^\s'"]+|\.vibe\/orch\/[^\s'"]+)$/.exec(s); return m ? m[1] : s.split('/').pop(); };
  if (/^(Edit|MultiEdit|Write|NotebookEdit)$/.test(c.name) && inp.file_path) { const r0 = rel(inp.file_path); if (/^(tools|Doc|\.vibe\/orch)\//.test(r0) || VM_FILE_RE.test(r0)) out.add(r0); VM_FILE_RE.lastIndex = 0; if (/scratchpad|\.py$/.test(String(inp.file_path)) && inp.content) for (const f of writeTargets(inp.content)) out.add(f); }
  else if (/^(Bash|PowerShell)$/.test(c.name) && inp.command) { let sw = null; try { sw = require('./orch-undo').SHELL_WRITE; } catch { sw = null; } if (sw && sw.test(String(inp.command))) for (const f of writeTargets(inp.command)) out.add(f); }
  VM_FILE_RE.lastIndex = 0; return [...out].filter(f => !/\.bak_|^test\/|\/test\//.test(f)).slice(0, 20);
}
// 개선안 20261202071654_SELF_2: 정규식(writeTargets)은 변수로 모은 경로, E['a.js'] 꼴 패치 스크립트를 못 읽어 학습 [고친 파일], 규칙 fixedIn 이 빈 값(R311, R312, R318, R319).
//   session_work_scan.py 가 세션마다 남긴 편집 기록(session_work_state.json rec.edlog = [[시각 UTC, 경로, 'cmd'?]])을 같은 세션 프롬프트 edits 에 더함. 읽기만 함
const STATE_EDIT_SKIP = /\.bak|(^|\/)test\//;
let swCache = null;
const sessionWorkFile = () => opts.sessionWorkState || path.join(P().vibeDir, 'orch', 'selfcheck', 'session_work_state.json');
/** 상태 파일 → { 세션 파일 이름 앞 8자: [[ms, 경로]] }. 파일이 없거나 JSON, 형식이 어긋나면 null(종전 결과 그대로). 크기, 수정 시각이 같으면 앞 결과 */
function sessionEdlogs() {
  const f = sessionWorkFile(); let st; try { st = fs.statSync(f); } catch { return null; }
  if (swCache && swCache.f === f && swCache.size === st.size && swCache.mtime === st.mtimeMs) return swCache.map;
  let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { errlog.note('orch-usercheck', 'sessionEdlogs', e); return null; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  const map = {};
  for (const [k, v] of Object.entries(j)) {
    const log = v && v.rec && v.rec.edlog; if (!Array.isArray(log)) continue; const rows = [];
    for (const e of log) { if (!Array.isArray(e)) continue; const ts = String(e[0] || ''); const ms = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(ts) ? ts : `${ts}Z`); const rp = String(e[1] || '').replace(/\\/g, '/'); if (Number.isFinite(ms) && rp && !STATE_EDIT_SKIP.test(rp)) rows.push([ms, rp]); }
    if (rows.length) { const s = k.slice(0, 8); map[s] = (map[s] || []).concat(rows); }
  }
  swCache = { f, size: st.size, mtime: st.mtimeMs, map }; return map;
}
/** 프롬프트 목록의 edits 에 같은 세션 편집 기록을 더함. 범위 = 프롬프트 시각(초 단위)부터 같은 세션 다음 프롬프트 앞까지, 프롬프트마다 20개 상한. 반환 = 같은 배열 */
function addStateEdits(prompts) {
  const list = Array.isArray(prompts) ? prompts : []; let map = null; try { map = sessionEdlogs(); } catch (e) { errlog.note('orch-usercheck', 'addStateEdits', e); map = null; } if (!map) return list;
  const bySess = {}; for (const p of list) if (p && p.session) (bySess[p.session] || (bySess[p.session] = [])).push(p);
  for (const [s, ps] of Object.entries(bySess)) {
    const rows = map[s]; if (!rows) continue; ps.sort((a, b) => a.ms - b.ms);
    ps.forEach((p, i) => { const start = Math.floor(p.ms / 1000) * 1000; const end = i + 1 < ps.length ? ps[i + 1].ms : Infinity; p.edits = Array.isArray(p.edits) ? p.edits : [];
      for (const [ms, rp] of rows) if (ms >= start && ms < end && !p.edits.includes(rp) && p.edits.length < 20) p.edits.push(rp); });
  }
  return list;
}
/** 상태 파일이 편집보다 늦게 갱신된 경우: 7일 안 규칙 중 fixedIn 빈 값이고 at, quote 앞 40자가 같은 프롬프트에 편집이 있으면 채움. 값 있는 규칙은 바꾸지 않음. 반환 { want, filled } */
const FILL_DAYS = 7;
const ruleAtMs = s => { const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : NaN; };
async function fillFixedIn(o) {
  o = o || {}; const now = o.now || Date.now(); const f = path.join(vmDir(), 'user_rules.json');
  const L = readJson(f, null); if (!L || !Array.isArray(L.items)) return { want: 0, filled: 0, skipped: '원장 없음' };
  const want = L.items.filter(r => { const t = ruleAtMs(r && r.at); return r && !String(r.fixedIn || '').trim() && Number.isFinite(t) && now - t <= FILL_DAYS * DAY && now - t >= 0; });
  if (!want.length) return { want: 0, filled: 0 };
  const from = Math.min(...want.map(r => ruleAtMs(r.at))) - 60000;
  const ps = addStateEdits(await pendingPromptsAsync(from)); const fills = {};
  for (const r of want) { const q = String(r.quote || '').slice(0, 40); const p = ps.find(x => String(x.at || '').slice(0, 16).replace('T', ' ') === r.at && String(x.text || '').slice(0, 40) === q && (x.edits || []).length); if (p) fills[r.id] = `Claude Code ${p.at.slice(0, 16)} ${p.edits.slice(0, 10).join(', ')}`.slice(0, 300); }
  if (!Object.keys(fills).length) return { want: want.length, filled: 0 };
  const L2 = readJson(f, null); if (!L2 || !Array.isArray(L2.items)) return { want: want.length, filled: 0, skipped: '원장 다시 읽기 실패' }; // 쓰기 직전 다시 읽고 빈 값만 채움
  let filled = 0; for (const r of L2.items) if (r && fills[r.id] && !String(r.fixedIn || '').trim()) { r.fixedIn = fills[r.id]; filled++; }
  if (filled) writeJson(f, L2);
  return { want: want.length, filled, ids: Object.keys(fills) };
}
// 2026-11-26 S-Z(실측 프로파일 check() 2회 중 pendingPrompts 자체 1.5초 + 파일 읽기 2.4초): 세션 기록은 뒤에만 붙으므로 파일별로 읽은 위치(off), 찾은 프롬프트, 마지막 프롬프트(편집 파일을 붙일 대상)를 기억하고 새로 붙은 줄만 읽음.
//   앞 256바이트가 바뀌었거나 크기가 줄면(덮어쓰기) 처음부터 다시 읽음. 마지막 줄이 끝나지 않았으면(쓰는 중) 그 줄은 다음에 읽음. from(이미 학습한 시각) 거름은 꺼낼 때 함
const PP_CACHE = new Map();
// 개선안 20261130183519_SELF: 워크벤치 입력창 글은 세션 기록에 sdk-cli 로 남아 사람 프롬프트에서 빠짐. .vibe/runs.log 의 workbench 'prompt: ', 'prompt:inject: ' 줄(workbench.js api.record)과 짝이 맞는 sdk-cli 글만 받음
//   체인, 메뉴, VMO 실행, VMW 단계는 runs.log prompt 줄이 없어 종전대로 뺌. 끼워 넣은 글은 응답 중이면 queued_command 첨부 줄(origin 없음)로 남음
const WB_REF = ' — 참고 후: '; const WB_VQ = ' [검증 쿼리 자동 회신 결과 '; const WB_MATCH_MS = 600000; const WB_FROM = '2026-11-23T00:00:00+09:00';
const WB_LINE = /^(\d{4}-\d\d-\d\dT\S+)\tworkbench\tstart\t[^\t]*\tprompt(?::inject)?: (.*)$/;
const flat = s => String(s || '').replace(/\s+/g, ' ').trim();
let wbCache = null;
/** 실행 기록의 워크벤치 사람 입력 [{ ms, head(첫 줄 앞 60자), key }]. 첫 줄 6자 미만은 뺌
 *  2026-12-04 개선안 20261204152707_SELF: 옛 .vibe/runs.log + 날짜 파일 runs_<yyyymmdd>.log 중 sinceMs(짝 시한 600초 앞) 뒤 날짜만 읽음. 캐시 키 = 파일별 크기, 수정 시각 묶음 */
function wbInputs(sinceMs) {
  const rl = require('./runs-log'); const vd = P().vibeDir; const since = Math.max(0, (Number(sinceMs) || 0) - WB_MATCH_MS);
  const key = `${vd}|${rl.stamp(vd, since)}`; if (key.endsWith('|')) return [];
  if (wbCache && wbCache.key === key) return wbCache.list;
  const list = []; let txt = ''; try { txt = rl.readSince(vd, since); } catch (e) { errlog.note('orch-usercheck', 'wbInputs', e); return []; }
  for (const ln of txt.split(/\r?\n/)) { const m = WB_LINE.exec(ln); if (!m) continue; const ms = Date.parse(m[1]); const head = flat(m[2]).slice(0, 60).trim(); if (!Number.isFinite(ms) || head.length < 6) continue; list.push({ ms, head, key: `${ms}|${head}` }); }
  wbCache = { key, list }; return list;
}
/** sdk-cli 글 1개 → 짝이 맞는 입력 { key, text(사람 글만) } 또는 null. 사람 글 = '— 참고 후: ' 뒤, 없으면 글의 줄 첫머리 */
function wbMatch(text, ms, inputs) {
  const near = inputs.filter(i => ms >= i.ms && ms - i.ms <= WB_MATCH_MS).sort((a, b) => b.ms - a.ms); if (!near.length) return null;
  const s = String(text || ''); const starts = [];
  for (let k = s.indexOf(WB_REF); k >= 0; k = s.indexOf(WB_REF, k + 1)) starts.push(k + WB_REF.length);
  if (!starts.length) { starts.push(0); for (let k = s.indexOf('\n'); k >= 0; k = s.indexOf('\n', k + 1)) starts.push(k + 1); }
  for (const i of near) for (const p of starts) { // 앞 600자만 이어 붙여 비교(글이 길어도 줄마다 전체를 다시 훑지 않음)
    if (!flat(s.slice(p, p + 600)).startsWith(i.head)) continue;
    let t = s.slice(p); const v = t.lastIndexOf(WB_VQ); if (v >= 0) t = t.slice(0, v); // vq-route.js 가 뒤에 붙인 글
    return { key: i.key, text: t.trim() };
  }
  return null;
}
/** sinceMs 뒤 워크벤치 입력 수, 세션 기록과 짝을 찾은 수, 못 찾은 입력. 짝 시한(600초) 안 입력은 세지 않음 */
function wbStat(sinceMs, now) {
  // 2026-12-03 worker 스냅샷: SNAP 범위 밖이면 판정 안 함(wait). 짝 시한은 SNAP 을 잰 시각 기준(스냅샷 뒤 입력을 '못 읽음'으로 세지 않음)
  if (useWorker()) { if (!snapCovers(sinceMs)) return { n: 0, matched: 0, miss: [], wait: true }; now = Math.min(now || Date.now(), SNAP.at); }
  const list = wbInputs(sinceMs).filter(i => i.ms > sinceMs && (now || Date.now()) - i.ms > WB_MATCH_MS); if (!list.length) return { n: 0, matched: 0, miss: [] };
  const got = new Set(pendingPrompts(sinceMs).map(p => p.wb).filter(Boolean)); const miss = list.filter(i => !got.has(i.key));
  return { n: list.length, matched: list.length - miss.length, miss };
}
/** 학습 시작 시각: sinceMs 가 있으면 그 값, 없으면 원장 coveredUntil 과 learn.json untilMs 중 늦은 값 */
function promptsFrom(sinceMs) { if (sinceMs != null) return sinceMs; const L = ledger(); const lj = readJson(path.join(ucDir(), 'learn.json'), {}); return Math.max(Date.parse(L.coveredUntil || '') || 0, lj.untilMs || 0); }
// 2026-12-03 사용자 지시(Extension Host 멈춤 해소): 세션 기록 스캔(collectPrompts)과 거르기(finishPrompts)를 나눔. 확장에서는 스캔을 worker(offthread.js)가 하고
//   메인 스레드는 worker 가 돌려준 목록(SNAP)을 거르기만 함. 시험(node)은 종전처럼 같은 스레드에서 둘 다 함. 결과는 종전 pendingPrompts 와 같음(같은 from 이면 같은 목록, 같은 순서)
function pendingPrompts(sinceMs) {
  const from = promptsFrom(sinceMs);
  if (useWorker()) return snapPrompts(from);
  return finishPrompts(collectPrompts(from), from);
}
/** 모은 프롬프트 → from 뒤만, 워크벤치 입력 1건 = 글 1건(이어받은 세션의 사본은 시각, 세션 id 가 앞선 것만), 시각 순 */
function finishPrompts(list, from) {
  const out = []; const wbBest = new Map();
  for (const p of list || []) {
    if (!(p.ms > from)) continue;
    if (p.wb) { const b = wbBest.get(p.wb); if (!b || p.ms < b.ms || (p.ms === b.ms && p.session < b.session)) wbBest.set(p.wb, p); continue; }
    out.push(Object.assign({}, p, { edits: (p.edits || []).slice() }));
  }
  for (const p of wbBest.values()) out.push(Object.assign({}, p, { edits: (p.edits || []).slice() }));
  return out.sort((a, b) => a.ms - b.ms);
}
/** 세션 기록에서 from 뒤 사람 프롬프트를 모음(워크벤치 사본 거르기 전). 파일별 읽은 위치는 PP_CACHE */
function collectPrompts(from) {
  const wbIn = wbInputs(from);
  const out = []; const hist = mod('orch-history'); const red = s => (hist && hist.redact ? hist.redact(s) : s);
  for (const d of sessionDirs()) for (const e of lsDir(d)) {
    if (!e.isFile() || !e.name.endsWith('.jsonl')) continue; const f = path.join(d, e.name); let st; try { st = fs.statSync(f); } catch { continue; }
    if (st.mtimeMs <= from) { if (Date.now() - st.mtimeMs > 25 * 3600000) PP_CACHE.delete(f); continue; } // 24시간 안 파일은 check() 의 VMU 짝 확인이 다시 씀
    let c = PP_CACHE.get(f); let fd = null;
    try {
      fd = fs.openSync(f, 'r'); const hb = Buffer.alloc(Math.min(256, st.size)); fs.readSync(fd, hb, 0, hb.length, 0); const head = hb.toString('latin1');
      if (c && (st.size < c.size || head !== c.head)) c = null;
      if (!c || st.size !== c.size || st.mtimeMs !== c.mtime) {
        const start = c ? c.off : 0; const n = Math.max(0, st.size - start); const buf = Buffer.alloc(n); if (n > 0) fs.readSync(fd, buf, 0, n, start);
        const nl = buf.lastIndexOf(10); const done = nl >= 0 ? buf.subarray(0, nl + 1) : Buffer.alloc(0);
        if (!c) c = { prompts: [], lastP: null }; Object.assign(c, { size: st.size, mtime: st.mtimeMs, head, off: start + done.length }); PP_CACHE.set(f, c);
        // 2026-11-24 사용자 지시('VM 관련 Claude Code 작업 이력도 VMO 사용자 수정사항으로 관리'): 프롬프트 뒤 다음 프롬프트까지 Claude Code 가 고친 VM 파일(편집 도구, 쓰기 명령)을 그 프롬프트의 edits 로 붙임
        for (const ln of done.toString('utf8').split('\n')) {
          const lastP = c.lastP;
          if (lastP && ln && ln.indexOf('"tool_use"') >= 0) { let a; try { a = JSON.parse(ln); } catch { a = null; } for (const cc of (a && a.type === 'assistant' && a.message && Array.isArray(a.message.content) ? a.message.content : [])) if (cc && cc.type === 'tool_use') for (const ef of editedFiles(cc)) if (!lastP.edits.includes(ef) && lastP.edits.length < 20) lastP.edits.push(ef); }
          if (!ln || (ln.indexOf('"user"') < 0 && ln.indexOf('queued_command') < 0)) continue; let r; try { r = JSON.parse(ln); } catch { continue; }
          let t = '', ts = ''; let rem = false, wb = '';
          // 2026-11-23: 그림을 붙인 프롬프트는 content 가 배열(text + image) → 글 부분만 이어 읽음(종전 문자열만 읽어 캡처 붙인 지시가 빠짐)
          // 개선안 20261128153338_SELF: 데스크톱 앱 연결 세션은 첫 text 블록에 '<system-reminder>' 안내를 넣고 사람 글은 다음 블록에 둠. 안내 블록을 빼고 이음(남은 글이 없으면 종전대로 SKIP 에 걸려 건너뜀). 살린 프롬프트 = rem true
          const ct = (r.message || {}).content; let ctext = '';
          if (typeof ct === 'string') ctext = ct;
          else if (Array.isArray(ct) && !ct.some(x => x && x.type === 'tool_result')) { const tb = ct.filter(x => x && x.type === 'text'); const keep = tb.filter(x => !/^\s*<system-reminder>/.test(String(x.text || ''))); const kt = keep.map(x => x.text).join(String.fromCharCode(10)); rem = keep.length < tb.length && !!kt.trim(); ctext = rem ? kt : tb.map(x => x.text).join(String.fromCharCode(10)); }
          if (r.type === 'user' && r.entrypoint && r.entrypoint !== 'sdk-cli' && !r.isMeta && !r.isCompactSummary && ctext) { t = ctext; ts = r.timestamp; }
          else if (r.type === 'attachment' && r.attachment && r.attachment.type === 'queued_command' && (r.attachment.origin || {}).kind === 'human') { const qp = r.attachment.prompt; t = typeof qp === 'string' ? qp : Array.isArray(qp) ? qp.filter(x => x && x.type === 'text').map(x => x.text).join(String.fromCharCode(10)) : (qp && qp.text) || ''; ts = r.attachment.timestamp || r.timestamp; } /* 2026-11-24 작업 중 보낸 프롬프트가 배열이면 '[object Object]' 로 읽히던 것 */
          else if (r.entrypoint === 'sdk-cli' && !r.isMeta && !r.isCompactSummary && !r.isSidechain) {
            let s = ''; let sts = r.timestamp;
            if (r.type === 'user') s = ctext;
            else if (r.type === 'attachment' && r.attachment && r.attachment.type === 'queued_command') { const qp = r.attachment.prompt; s = typeof qp === 'string' ? qp : Array.isArray(qp) ? qp.filter(x => x && x.type === 'text').map(x => x.text).join('\n') : (qp && qp.text) || ''; sts = r.attachment.timestamp || r.timestamp; }
            s = String(s || '').trim(); const sms = Date.parse(sts || ''); if (!s || !Number.isFinite(sms) || SKIP.test(s)) continue;
            const w = wbMatch(s, sms, wbIn); if (!w) { if (c.lastP && c.lastP.wb && r.type === 'user') c.lastP = null; continue; } // 짝 없는 글(체인 단계 등) 뒤 편집은 앞 입력에 붙이지 않음
            t = w.text; ts = sts; wb = w.key;
          }
          else continue;
          t = String(t || '').trim(); const ms = Date.parse(ts || ''); if (!t || !Number.isFinite(ms) || SKIP.test(t) || t.length < 6) continue;
          c.lastP = Object.assign({ at: nowLocal(ms), ms, text: red(t).slice(0, 1200), session: e.name.slice(0, 8), edits: [] }, rem && r.type === 'user' && !wb ? { rem: true } : {}, wb ? { wb } : {}); c.prompts.push(c.lastP);
        }
      }
    } catch { /* 읽기 실패 = 이번 회차 건너뜀 */ } finally { if (fd != null) { try { fs.closeSync(fd); } catch { /* 닫기 실패 */ } } }
    for (const p of (c && c.prompts) || []) if (p.ms > from) out.push(Object.assign({}, p, { edits: p.edits.slice() }));
  }
  return out;
}
// ── 2026-12-03 worker 스냅샷: 확장(offthread 켜짐)에서 세션 기록 스캔 결과를 메인 스레드가 들고 있는 값 ──
//   SNAP = { at, from, raw(collectPrompts 결과), ps(감지기 promptSerialize 결과, 원장 항목 id → 항목) }. from = 원장 학습 시작 시각과 24시간 15분 전 중 이른 값
//   동기 호출(pendingPrompts, wbStat, 감지기)은 SNAP 만 읽고, SNAP 이 10분 넘었거나 없으면 새로 고침을 띄우고 기다리지 않음.
//   S13(checkAsync)과 학습(learn)은 새 결과를 기다려서 씀. 학습은 마지막으로 처리한 프롬프트 시각까지만 coveredUntil 을 옮기므로 늦게 들어온 프롬프트를 잃지 않음
const SNAP_MAX_MS = 10 * 60000; const SNAP_MARGIN_MS = 15 * 60000;
let SNAP = null; let snapJob = null;
const offthread = (() => { try { return require('./offthread'); } catch { return null; } })();
// 시험 폴더(opts.sessionDirs)는 같은 스레드. opts.workerInTest = 시험이 worker 경로를 같은 폴더로 돌림(test/t_offthread.js)
const useWorker = () => (!opts.sessionDirs || opts.workerInTest === true) && !opts.inWorker && !!offthread && offthread.enabled();
function workerSpec(fn, args) {
  const pv = offthread.plain(P()); const o = Object.assign({ vmDir: vmDir(), inWorker: true }, opts.sessionDirs ? { sessionDirs: opts.sessionDirs } : {});
  return { module: 'orch-usercheck.js', fn, args, init: { paths: pv, opts: o }, pre: [{ module: 'orch-history.js', init: { paths: pv, opts: { timer: false, writeMd: false } } }] };
}
/** worker 안에서 부르는 스캔 1회: 프롬프트 모음과 직렬화 실패 감지기 결과 */
function scanAll(from, now, us) { const raw = collectPrompts(from); const ps = {}; for (const u of us || []) ps[u.id] = DETECTORS.promptSerialize(Object.assign({ params: {} }, u), { now }); return { raw, ps }; }
/** SNAP 새로 고침. 반환 = Promise(SNAP 또는 null). 이미 도는 중이면 그 Promise */
function refreshSnap() {
  if (!useWorker()) return Promise.resolve(null);
  if (snapJob) return snapJob;
  const now = Date.now(); const from = Math.min(promptsFrom(), now - DAY - SNAP_MARGIN_MS);
  const us = (ledger().items || []).filter(u => u.status === 'active' && u.detector === 'promptSerialize').map(u => ({ id: u.id, params: u.params || {} }));
  snapJob = offthread.call('usercheck', workerSpec('scanAll', [from, now, us]), { timeoutMs: 300000 })
    .then(r => { SNAP = { at: now, from, raw: (r && r.raw) || [], ps: (r && r.ps) || {}, ms: Date.now() - now }; return SNAP; })
    .catch(e => { errlog.note('orch-usercheck', 'refreshSnap', e); return null; })
    .finally(() => { snapJob = null; });
  return snapJob;
}
const snapFresh = maxMs => !!SNAP && Date.now() - SNAP.at <= (maxMs || SNAP_MAX_MS);
/** 동기 호출용: SNAP 에서 from 뒤 프롬프트. SNAP 이 없거나 from 이 SNAP 범위 밖이면 빈 목록(snapCovers 로 구분) */
function snapPrompts(from) { if (!snapFresh()) refreshSnap(); return snapCovers(from) ? finishPrompts(SNAP.raw, from) : []; }
const snapCovers = from => !!SNAP && from >= SNAP.from;
/** 학습용: 새로 스캔한 from 뒤 프롬프트(worker). offthread 꺼짐 = 같은 스레드 스캔 */
async function pendingPromptsAsync(sinceMs) {
  const from = promptsFrom(sinceMs);
  if (!useWorker()) return finishPrompts(collectPrompts(from), from);
  const raw = await offthread.call('usercheck', workerSpec('collectPrompts', [from]), { timeoutMs: 600000 });
  return finishPrompts(raw, from);
}
/** S13 용: worker 스캔 결과를 새로(60초 안) 맞춘 뒤 check() */
async function checkAsync() { if (useWorker() && !snapFresh(60000)) await refreshSnap(); return check(); }
const LEARN_TOOLS = 'Read,Glob,Grep';
// 개선안 20261121120359_VISION_3: 목적 키(purpose). 진단 사다리 L4(orch-ladder.js) 가 같은 목적 키 지적을 묶음. 목적 키 없는 항목 = 감지기 이름이 목적 키
/** 원장 항목의 목적 키: purpose → 없으면 감지기 이름 → 둘 다 없으면 빈 값 */
const purposeOf = u => String((u && (u.purpose || u.detector)) || '').trim();
/** 원장에 적힌 목적 키(purpose 필드) → 그 키를 쓰는 항목 [{ id, symptom }] */
function purposeGroups(L) { const g = {}; for (const u of (L && L.items) || []) { const k = String(u.purpose || '').trim(); if (k) (g[k] || (g[k] = [])).push(u); } return g; }
/** 새 원장 항목에 넣을 목적 키: 학습 결과의 purpose 가 원장에 있는 키면 그 키 → 같은 감지기 항목의 purpose → 없음(빈 값 = 필드 생략) */
function purposeFor(L, it, detector) { const g = purposeGroups(L); const want = String((it && it.purpose) || '').trim(); if (want && g[want]) return want; const same = detector ? ((L && L.items) || []).find(u => u.detector === detector && String(u.purpose || '').trim()) : null; return same ? String(same.purpose).trim() : ''; }
// 개선안 20261126180324_SELF(L4 원장 20261126001222_VISION 단계 5): 사용자 세션 개념 변경 등록. 그 지시로 고친 파일에 체인 정의(quick.json, steps.json) 또는 플랜 파일이 있고
//   학습 결과의 목적 키가 목적 원장(.vibe/orch/purpose_ledger.json)의 키나 aliases 에 있으면 원장 갱신안(출처 추가)을 낸다. 반영은 개선안 절차(원장 파일은 자동 반영 범위 밖이면 승인)
const CONCEPT_FILE_RE = /(^|\/)(quick|steps)\.json$|(^|\/)plans?\/[^/]+\.md$|plan_state\.(py|json)$/;
/** p = 프롬프트({ at, ms, text, session, edits }), it = 학습 결과 항목, led = purpose_ledger.json 내용. 반환 = 개선안 입력 또는 null */
function ledgerUpdateFor(p, it, led) {
  const edits = ((p && p.edits) || []).map(String); const hit = edits.filter(f => CONCEPT_FILE_RE.test(f.split(String.fromCharCode(92)).join('/'))); if (!hit.length) return null;
  const want = String((it && it.purpose) || '').trim(); const ps = (led && led.purposes) || {}; if (!want) return null;
  const np = s => String(s || '').replace(/\s+/g, '').toLowerCase();
  const key = ps[want] ? want : Object.keys(ps).find(k => (ps[k].aliases || []).some(a => np(a) === np(want))) || ''; if (!key) return null;
  const at = String(p.at || ''); const reload = edits.some(f => /\.js$/.test(f) || /(^|\/)(quick|steps)\.json$/.test(f));
  const src = { kind: 'session', ref: `Claude Code 세션 ${p.session || ''} ${at.slice(0, 16)} '${String(p.text || '').replace(/\s+/g, ' ').slice(0, 80)}'`, at, reload, files: edits.slice(0, 10) };
  return { title: `목적 원장 갱신: ${key} 개념 변경 출처 추가(${at.slice(0, 16).replace('T', ' ')} 사용자 세션)`, impact: 'fix', level: 'L2', sig: `ln|purposeledger|${key}|${at.slice(0, 16)}`,
    evidence: `사용자 지시(${at}) "${String(p.text || '').replace(/\s+/g, ' ').slice(0, 200)}" · 고친 파일 ${edits.slice(0, 8).join(', ')} · 목적 키 ${key}(학습 결과 ${want})`,
    targets: ['.vibe/orch/purpose_ledger.json'], before_after: `purposes.${key}.sources 에 ${JSON.stringify(src)} 추가. 그 지시로 남은 구현 항목이 생겼으면 items 에 status open 으로 추가(지시문과 고친 파일로 확인)`,
    verify: `node -e 로 orch-ladder.js purposeLedger() 의 ${key} sources 수가 반영 전보다 1 늘고 효력 시각이 ${at.slice(0, 16)} 이후(reload ${reload ? '참 = 그 뒤 첫 창 로드' : '거짓'})`,
    rollback: '.vibe/orch/purpose_ledger.json 에서 추가한 출처 줄 삭제', plain: { what: `CheckList 시간 같은 목적의 판정 기준 시각을 사용자가 바꾼 개념(${at.slice(0, 16)}) 뒤로 옮김`, risk: '다른 목적의 지시를 잘못 붙이면 그 목적의 판정이 늦어짐', undo: '원장 파일에서 그 출처 줄을 지움' } };
}
// 개선안 20261130104103_SELF_3(규칙 R288): U 번호 = 최대값 + 1(건수 + 1 은 항목이 빠지거나 겹칠 때 번호가 중복됨). 쓰기 직전 다시 읽은 원장에 새 항목과 인용만 더함
/** 원장의 다음 U 번호 */
function nextUid(L) { return `U${((L && L.items) || []).reduce((m, u) => { const k = /^U(\d+)$/.exec(String((u && u.id) || '')); return k ? Math.max(m, Number(k[1])) : m; }, 0) + 1}`; }
/** cur = 방금 다시 읽은 원장. news = 새 항목(번호가 cur 에 이미 있으면 다음 번호로 바꿈), alsos = [{ id, detector, text }] 기존 항목 인용. 반환 cur */
function mergeLedger(cur, news, alsos) {
  cur.items = cur.items || [];
  for (const a of alsos || []) { const u = cur.items.find(x => x.id === a.id && x.detector === a.detector); if (u) u.also = (u.also || []).concat([a.text]).slice(-10); }
  for (const n of news || []) { if (cur.items.some(x => x.id === n.id)) n.id = nextUid(cur); cur.items.push(n); }
  return cur;
}
/** 새 프롬프트 분류(Claude, 읽기 전용) → 원장 인용 추가 · 새 감지기 개선안 · 제외 기록. 반환 { ok, mapped, added, excluded } | { skipped } */
// 2026-11-23 사용자 지시: 프롬프트 패턴에서 보완 지시(fix-request)를 뽑아 규칙(user_rules.json)으로 모으고 자가진단이 같은 문제를 찾게 함(orch-userrule.js)
//   o.sinceMs = 그 시각 뒤 프롬프트(소급) · o.rulesOnly = 규칙만 뽑음(지적 원장 U, coveredUntil, 제외 기록을 건드리지 않음)
/** 2026-12-09 개선안 20261201052848_SELF: 지난 학습에서 원장을 못 읽어 넣지 못한 규칙(learn.json ruleRetry)을 다시 넣음. 반환 null(할 일 없음) 또는 { rules, ruleDup, ruleFail } */
function retryRules() {
  const lf = path.join(ucDir(), 'learn.json'); const q = readJson(lf, {}).ruleRetry; if (!Array.isArray(q) || !q.length) return null;
  const ur = mod('orch-userrule'); if (!ur) return null; if (!ur.ready()) ur.init({ paths: getPaths, vmDir: vmDir() });
  let rules = 0, ruleDup = 0; const left = [];
  for (const x of q) { let a; try { a = ur.addRule(x); } catch (e) { a = { error: e.message }; } if (a && a.id) { if (a.dup) ruleDup++; else rules++; } else left.push(Object.assign({}, x, { lastError: String((a && a.error) || '결과 없음').slice(0, 200), tries: (x.tries || 0) + 1 })); }
  const lj = readJson(lf, {}); lj.ruleRetry = left; lj.lastRetryAt = nowLocal(); writeJson(lf, lj);
  return { rules, ruleDup, ruleFail: left.length };
}
async function learn(manual, o) {
  o = o || {}; const c = cfg(); if (!manual && (c.enabled === false || c.userCheckEnabled === false)) return { skipped: '꺼짐' };
  if (learning) return { skipped: '학습 중' };
  const retried = retryRules(); // 2026-12-09 개선안 20261201052848_SELF: 지난 학습에서 넣지 못한 규칙 먼저
  let all; try { all = addStateEdits(await pendingPromptsAsync(o.sinceMs)); /* 개선안 20261202071654_SELF_2: 상태 파일 편집 기록을 더함 */ } catch (e) { errlog.note('orch-usercheck', 'learn pendingPromptsAsync', e); return { skipped: `세션 기록 읽기 실패 ${String(e.message).slice(0, 80)}` }; } // 2026-12-03 확장 = worker 스캔
  const ps = all.filter(p => (!o.onlyRem || p.rem) && (!o.onlyWb || p.wb)); if (!ps.length) return { skipped: '새 프롬프트 없음' }; // o.onlyRem = 안내 블록 뒤에서 살린 프롬프트만(개선안 20261128153338_SELF 소급)
  const lf = path.join(ucDir(), 'learn.json'); const lj = readJson(lf, {});
  if (!manual && !o.rulesOnly && lj.lastMs && Date.now() - lj.lastMs < c.userLearnGapMin * 60000) return { skipped: '학습 간격 전' };
  const ur = mod('orch-userrule'); if (ur && !ur.ready()) ur.init({ paths: getPaths, vmDir: vmDir() }); const RL = ur ? ur.ledger() : { items: [], categories: [] };
  const agent = mod('orch-agent'); if (!agent || !agent.runClaude) return { skipped: '에이전트 없음' };
  learning = (async () => {
    const L = ledger(); const batch = ps.slice(0, o.limit || 40);
    const prompt = [
      '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 사용자 지적 학습이다. 파일을 고치지 않는다(읽기만).',
      '아래 [새 프롬프트] 는 사용자가 VM(VibeManager), VMO, VMW 를 쓰다가, 또는 Claude Code 세션에서 VM 을 고치라고 직접 입력한 글이다. 글마다 판단한다.',
      '- 글 뒤 [고친 파일] 은 그 지시로 Claude Code 가 고친 파일이다. 고친 파일이 있으면 사용자가 직접 고친 수정사항이다. 같은 문제가 다른 화면, 기능에서 생기면 VMO 가 조치할 수 있게 rule, scope, check 를 적는다(scope 에 고친 파일과 같은 종류의 다른 파일 포함).',
      '- issue: VM, VMO 의 동작을 보고 잘못을 지적한 글(멈춤, 표시 안 됨, 조치 안 함, 중지 안 됨, 오래 걸림, 오류 등).',
      '- fix-request: VM, VMO, VMW(사용자가 쓰는 도구) 의 화면이나 동작을 고치거나 바꾸라고 한 지시. 표시, 색, 잘림, 배치, 단추, 입력 조작, 키보드, 대기열, 속도, 누락, 문장 표현, 산출물 형식 포함. 기능 추가 요청도 그 안에 다른 곳에 적용할 원칙이 있으면 fix-request.',
      '  fix-request 이면 rule = 사용자가 지정하지 않은 다른 화면, 기능에도 적용할 규칙 1줄("~함" 끝), category = [규칙 유형] 키 하나, scope = 적용 범위(파일, 화면), check = 같은 문제를 소스에서 찾는 방법. 이미 [사용자 지시 규칙] 에 같은 규칙이 있으면 rule 에 그 문장을 그대로 씀.',
      '- not-issue: 화면 개발(NSCM 업무 화면, SP, DB) 작업 지시, 승인, 진행 지시, 질문만 있는 글, 도구 동작과 관계없는 업무 요청.',
      'issue 이면 [감지기] 중 이 현상을 실행 기록으로 잡을 수 있는 것을 고른다. 맞는 감지기가 없으면 newDetector 에 무엇을 어떤 기록(파일, 사건 기록 type, 필드)으로 판정할지 적는다. 기록으로 판정할 수 없는 지적이면 detector 와 newDetector 를 비우고 why 에 이유를 적는다.',
      'issue 이고 [목적 키] 중 같은 목적(사용자가 바란 결과가 같음)이 있으면 purpose 에 그 키를 적는다. 없으면 purpose 를 비운다. 새 키를 만들지 않는다.',
      '필요하면 tools/VibeManager/orch-usercheck.js, orch-watch.js, .vibe/orch/events.jsonl 을 읽어 확인한다.',
      '마지막 출력은 JSON 코드 블록 1개다.',
      '```json',
      '{ "items": [ { "n": 1, "kind": "issue|fix-request|not-issue", "symptom": "현상 한 줄", "detector": "감지기 이름 또는 빈 값", "purpose": "목적 키 또는 빈 값", "newDetector": { "name": "영문 낙타 표기", "judge": "판정 기준", "data": "읽을 기록" }, "category": "규칙 유형 키", "rule": "일반화한 규칙", "scope": "적용 범위", "check": "찾는 방법", "why": "판단 근거" } ] }',
      'issue 이면서 다른 곳에도 적용할 원칙이 있으면 rule, category, scope, check 도 적는다.',
      '```',
      '', '[감지기]', ...Object.keys(DETECTORS).map(k => `- ${k}: ${(L.items || []).filter(u => u.detector === k).map(u => `${u.id} ${u.symptom}`).join(' / ') || '원장 항목 없음'}`),
      '', '[목적 키]', ...(Object.entries(purposeGroups(L)).map(([k, us]) => `- ${k}: ${us.map(u => `${u.id} ${u.symptom || ''}`).join(' / ')}`).concat(Object.keys(purposeGroups(L)).length ? [] : ['- 없음'])),
      '', '[규칙 유형]', ...((RL.categories || []).map(k => `- ${k.key}: ${k.name} · 점검 범위 ${k.scope}`)),
      '', '[사용자 지시 규칙]', ...((RL.items || []).filter(r => r.status === 'active').map(r => `- ${r.id} (${r.category || '-'}) ${r.rule}`)),
      '', `[새 프롬프트 ${batch.length}건]`, ...batch.map((p, i) => `${i + 1}. (${p.at}) ${p.text.replace(/\s+/g, ' ').slice(0, 800)}${p.edits && p.edits.length ? ` [고친 파일] ${p.edits.slice(0, 12).join(', ')}` : ''}`),
    ].join('\n');
    const r = await agent.withLock('usercheck', async () => { agent.say('start', { id: 'usercheck', text: `사용자 지적 학습. 새 프롬프트 ${batch.length}건` }); return agent.runClaude(prompt, { label: '사용자 지적 학습', permissionMode: 'default', allowedTools: LEARN_TOOLS }); });
    if (r && r.busy) return { skipped: '에이전트 사용 중' };
    const out = agent.lastJsonBlock(r.text);
    const meta = Object.assign(lj, { lastMs: Date.now(), lastAt: nowLocal(), log: r.log, sec: Math.round((r.ms || 0) / 1000) });
    if (!r.ok || !out || !Array.isArray(out.items)) { meta.lastResult = !r.ok ? `학습 실패 exit ${r.code}` : '결과 JSON 없음'; writeJson(lf, meta); agent.say('end', { id: 'usercheck', ok: false, text: meta.lastResult }); return { ok: false, why: meta.lastResult }; }
    const L2 = ledger(); L2.items = L2.items || []; const news = [], alsos = [], detProps = []; let mapped = 0, added = 0, excluded = 0, rules = 0, ruleDup = 0, ruleFail = 0, ledgerProps = 0; meta.excluded = meta.excluded || []; const failRules = [];
    const addNew = u => { L2.items.push(u); news.push(u); return u; };
    for (const it of out.items) {
      const p = batch[(Number(it.n) || 0) - 1]; if (!p) continue;
      if ((it.kind === 'fix-request' || it.kind === 'issue') && it.rule && ur) { // 2026-12-09 개선안 20261201052848_SELF: id 가 있을 때만 규칙으로 셈. error 면 실패로 세고 다시 넣을 목록에 남김
        const ro = { at: p.at, quote: p.text, rule: it.rule, category: it.category, scope: it.scope, check: it.check, fixedIn: (p.edits || []).length ? `Claude Code ${p.at.slice(0, 16)} ${p.edits.slice(0, 10).join(', ')}` : '' };
        let a; try { a = ur.addRule(ro); } catch (e) { a = { error: e.message }; }
        if (a && a.id) { if (a.dup) ruleDup++; else rules++; } else { ruleFail++; failRules.push(Object.assign(ro, { ms: p.ms, lastError: String((a && a.error) || '결과 없음').slice(0, 200) })); } }
      if (o.rulesOnly) continue;
      { let lu = null; try { lu = ledgerUpdateFor(p, it, readJson(path.join(P().vibeDir, 'orch', 'purpose_ledger.json'), null)); } catch (e) { errlog.note('orch-usercheck', 'ledgerUpdateFor', e); } // 개선안 20261126180324_SELF
        if (lu) { const imp = mod('orch-improve'); if (imp) { const a = imp.add(lu, 'self'); if (a && a.id) ledgerProps++; } } }
      if (it.kind === 'fix-request') continue;
      if (it.kind !== 'issue') { excluded++; meta.excluded.push({ at: p.at, text: p.text.slice(0, 200), why: String(it.why || '').slice(0, 200) }); continue; }
      if (it.detector && DETECTORS[it.detector]) {
        const ex = (L2.items || []).find(u => u.detector === it.detector && u.status === 'active');
        if (ex) { const text = `${p.at.slice(0, 16).replace('T', ' ')} ${p.text.replace(/\s+/g, ' ').slice(0, 200)}`; if (news.includes(ex)) ex.also = (ex.also || []).concat([text]).slice(-10); else alsos.push({ id: ex.id, detector: ex.detector, text }); }
        else { const pk = purposeFor(L2, it, it.detector); addNew(Object.assign({ id: nextUid(L2), at: p.at.slice(0, 16).replace('T', ' '), quote: p.text.slice(0, 400), symptom: String(it.symptom || ''), detector: it.detector }, pk ? { purpose: pk } : {}, { params: {}, status: 'active' })); }
        mapped++; continue;
      }
      const nd = it.newDetector && it.newDetector.name ? it.newDetector : null;
      const pk = purposeFor(L2, it, nd ? nd.name : '');
      const nu = addNew(Object.assign({ id: nextUid(L2), at: p.at.slice(0, 16).replace('T', ' '), quote: p.text.slice(0, 400), symptom: String(it.symptom || ''), detector: nd ? nd.name : '' }, pk ? { purpose: pk } : {}, { params: {}, status: nd ? 'pending-detector' : 'no-detector', why: String(it.why || '').slice(0, 300) }));
      if (nd) { // 개선안은 원장을 쓴 뒤에 올림(합칠 때 번호가 바뀔 수 있음)
        const imp = mod('orch-improve');
        if (imp) detProps.push(() => { const id = nu.id; const a = imp.add({ title: `사용자 지적 감지기 추가 ${id} ${nd.name}: ${String(it.symptom || '').slice(0, 80)}`, evidence: `사용자 지적(${p.at}) "${p.text.replace(/\s+/g, ' ').slice(0, 300)}"`, targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/user_checks.json', 'tools/VibeManager/test/t_orch_usercheck.js'], before_after: `DETECTORS 에 ${nd.name} 없음 → 추가. 판정: ${nd.judge || ''} · 읽을 기록: ${nd.data || ''}. user_checks.json ${id} status pending-detector → active`, verify: 'node tools/VibeManager/test/t_orch_usercheck.js tools/VibeManager → ALL PASS(새 감지기 통과/실패 표본 포함)', rollback: '두 파일을 반영 전 스냅샷으로 되돌림', sig: `S13|newdet|${nd.name}`, check: 'S13', selfKey: `S13|${id}` }, 'self'); if (a.id) added++; });
      }
    }
    if (o.rulesOnly) { // 소급: 넣기 실패가 있으면 ok false = 호출한 쪽이 untilMs 를 넘기지 않음(같은 프롬프트를 다시 읽음)
      meta.lastRuleResult = `소급 ${batch.length}건: 새 규칙 ${rules} · 같은 규칙 ${ruleDup}${ruleFail ? ` · 넣기 실패 ${ruleFail}(${failRules[0].lastError})` : ''}`; writeJson(lf, meta); agent.say('end', { id: 'usercheck', ok: !ruleFail, text: `사용자 지시 규칙 소급. ${meta.lastRuleResult}` });
      if (ruleFail) return { ok: false, why: `규칙 넣기 실패 ${ruleFail}건: ${failRules[0].lastError}`, rules, ruleDup, ruleFail, n: batch.length };
      return { ok: true, rules, ruleDup, ruleFail, lastMs: batch[batch.length - 1].ms, n: batch.length }; }
    if (failRules.length) meta.ruleRetry = (Array.isArray(meta.ruleRetry) ? meta.ruleRetry : []).concat(failRules).slice(-200); // 지적 원장 coveredUntil 은 넘기되 규칙은 다음 학습 때 retryRules 가 다시 넣음
    const now2 = readJson(ledgerFile(), null); const L3 = now2 && Array.isArray(now2.items) ? mergeLedger(now2, news, alsos) : mergeLedger(Object.assign({}, L2, { items: L2.items.filter(u => !news.includes(u)) }), news, alsos); // 다시 읽기 실패 = 앞에서 읽은 사본에 더함
    L3.coveredUntil = nowLocal(batch[batch.length - 1].ms); writeJson(ledgerFile(), L3); for (const f of detProps) f();
    meta.untilMs = batch[batch.length - 1].ms; meta.excluded = meta.excluded.slice(-200); meta.lastResult = `새 프롬프트 ${batch.length}건: 기존 감지기 ${mapped} · 새 감지기 개선안 ${added} · 사용자 지시 규칙 ${rules}(같은 규칙 ${ruleDup}${ruleFail ? ` · 넣기 실패 ${ruleFail}, 다음 학습 때 다시 넣음` : ''}) · 지적 아님 ${excluded}${ledgerProps ? ` · 목적 원장 갱신안 ${ledgerProps}` : ''}${retried ? ` · 지난 실패 규칙 다시 넣음 ${retried.rules + retried.ruleDup}, 남음 ${retried.ruleFail}` : ''}`; writeJson(lf, meta);
    agent.say('end', { id: 'usercheck', ok: !ruleFail, text: `사용자 지적 학습 완료. ${meta.lastResult}` });
    return { ok: true, mapped, added, excluded, rules, ruleDup, ruleFail, retried };
  })();
  try { return await learning; } catch (e) { errlog.note('orch-usercheck', 'learn', e); return { ok: false, why: e.message }; } finally { learning = null; }
}
/** 2026-11-23 소급 학습: 지난 프롬프트 전부(learn.json backfill.untilMs 뒤)에서 규칙만 뽑음. 40건씩, 한 번 끝나면 backfill.done. 반환 진행 정보 */
async function backfill(manual) {
  const lf = path.join(ucDir(), 'learn.json'); const lj = readJson(lf, {}); const bf = lj.backfill || { untilMs: 0, done: false, n: 0, rules: 0 };
  if (bf.done && !manual) return { skipped: '소급 끝남' };
  const r = await learn(true, { sinceMs: bf.untilMs || 0, rulesOnly: true, limit: 40 });
  const lj2 = readJson(lf, {}); const b2 = lj2.backfill || bf;
  if (r && r.skipped === '새 프롬프트 없음') { b2.done = true; b2.at = nowLocal(); }
  else if (r && r.ok) { b2.untilMs = r.lastMs; b2.n = (b2.n || 0) + r.n; b2.rules = (b2.rules || 0) + r.rules; b2.at = nowLocal(); }
  lj2.backfill = b2; writeJson(lf, lj2); return Object.assign({}, r, { backfill: b2 });
}
/** 개선안 20261128153338_SELF 소급: 데스크톱 앱 안내 블록 뒤라 빠졌던 사람 프롬프트(rem)만 규칙으로 뽑음. 40건씩 끝까지 1회. 진행 = learn.json remBackfill(untilMs, n, rules, ruleDup, done, at). 지적 원장 coveredUntil 은 건드리지 않음 */
async function remBackfill(manual) { return ruleBackfill('remBackfill', { onlyRem: true }, 0, manual); }
/** 개선안 20261130183519_SELF 소급: 2026-11-23 뒤 워크벤치 입력(wb)만 규칙으로 뽑음. 절차는 remBackfill 과 같음. 진행 = learn.json wbBackfill */
async function wbBackfill(manual) { return ruleBackfill('wbBackfill', { onlyWb: true }, Date.parse(WB_FROM), manual); }
/** 소급 공통. key = learn.json 진행 키, pick = learn 거름 조건, from = 처음 시각 */
async function ruleBackfill(key, pick, from, manual) {
  const lf = path.join(ucDir(), 'learn.json'); const start = readJson(lf, {})[key] || { untilMs: from, done: false, n: 0, rules: 0, ruleDup: 0 };
  if (start.done && !manual) return { skipped: '소급 끝남', [key]: start };
  let last = null;
  for (let i = 0; i < 200; i++) {
    const b = readJson(lf, {})[key] || start;
    const r = await learn(true, Object.assign({ sinceMs: b.untilMs || from, rulesOnly: true, limit: 40 }, pick)); last = r;
    const lj2 = readJson(lf, {}); const b2 = Object.assign({ untilMs: from, n: 0, rules: 0, ruleDup: 0 }, lj2[key] || b);
    if (r && r.skipped === '새 프롬프트 없음') { b2.done = true; b2.at = nowLocal(); lj2[key] = b2; writeJson(lf, lj2); break; }
    if (!r || !r.ok) { b2.lastError = (r && (r.why || r.skipped)) || '결과 없음'; b2.at = nowLocal(); lj2[key] = b2; writeJson(lf, lj2); break; }
    Object.assign(b2, { untilMs: r.lastMs, n: b2.n + r.n, rules: b2.rules + r.rules, ruleDup: b2.ruleDup + r.ruleDup, at: nowLocal(), done: false }); delete b2.lastError; lj2[key] = b2; writeJson(lf, lj2);
  }
  return Object.assign({}, last, { [key]: readJson(lf, {})[key] });
}
/** 가벼운 점검 때 호출: 새 프롬프트가 있고 간격이 지났으면 학습을 띄운다(기다리지 않음) */
function maybeLearn() { if (learning) return false; const c = cfg(); if (c.enabled === false || c.userCheckEnabled === false) return false; const lj = readJson(path.join(ucDir(), 'learn.json'), {});
  // 평소 학습(새 프롬프트, 간격 userLearnGapMin)이 먼저. 할 일이 없을 때 지난 프롬프트 소급(규칙만, 40건씩, 앞 학습 뒤 5분 이상)
  const lastRun = Math.max(lj.lastMs || 0, (lj.backfill && Date.parse(lj.backfill.at || '')) || 0);
  if (!(lj.lastMs && Date.now() - lj.lastMs < c.userLearnGapMin * 60000) && pendingPrompts().length) { learn(false).catch(e => errlog.note('orch-usercheck', 'maybeLearn', e)); return true; }
  if (!(lj.backfill && lj.backfill.done) && !(lastRun && Date.now() - lastRun < 5 * 60000)) { backfill(false).catch(e => errlog.note('orch-usercheck', 'backfill', e)); return true; }
  const lastRem = Math.max(lastRun, (lj.remBackfill && Date.parse(lj.remBackfill.at || '')) || 0);
  if (!(lj.remBackfill && lj.remBackfill.done) && !(lastRem && Date.now() - lastRem < 5 * 60000)) { remBackfill(false).catch(e => errlog.note('orch-usercheck', 'remBackfill', e)); return true; }
  const lastWb = Math.max(lastRem, (lj.wbBackfill && Date.parse(lj.wbBackfill.at || '')) || 0);
  if (!(lj.wbBackfill && lj.wbBackfill.done) && !(lastWb && Date.now() - lastWb < 5 * 60000)) { wbBackfill(false).catch(e => errlog.note('orch-usercheck', 'wbBackfill', e)); return true; }
  // 개선안 20261202071654_SELF_2: 할 일이 없을 때 60분마다 7일 안 규칙의 빈 fixedIn 채움(기다리지 않음). 결과 = learn.json fillFixed
  const lastFill = (lj.fillFixed && Date.parse(lj.fillFixed.at || '')) || 0;
  if (!(lastFill && Date.now() - lastFill < 60 * 60000)) { const lf = path.join(ucDir(), 'learn.json'); const mark = r => { const l = readJson(lf, {}); l.fillFixed = Object.assign({ at: nowLocal() }, r); writeJson(lf, l); }; mark({ running: true }); fillFixedIn().then(r => mark(r)).catch(e => { errlog.note('orch-usercheck', 'fillFixedIn', e); mark({ error: String(e.message).slice(0, 200) }); }); }
  return false; }

// 2026-12-03: 메인 스레드에서 init(활성화, 다시 읽기) = 옛 코드를 쥔 스캔 worker 를 끝냄(다음 스캔이 새 코드로 worker 를 띄움). worker 안 init(inWorker) 은 건드리지 않음
function init(o) { getPaths = o.paths; opts = o || {}; if (!opts.inWorker && offthread) { try { offthread.stop('usercheck'); } catch { /* worker 없음 */ } } }
const ready = () => !!getPaths;
// 개선안 20261123112024_SELF: 진단 사다리(orch-ladder L3 사용자 지적 재발)가 쓰는 판별 2종
//   ① 감지기 개선안 = sig 가 sn|newdet 이거나 targets 가 감지기 파일(orch-usercheck.js, user_checks.json, test/)뿐. 동작을 고치지 않았으므로 '고친 뒤 재발' 근거가 아님
const DETECTOR_FILE = t => { const s = String(t || '').replace(/\\/g, '/'); return /(^|\/)orch-usercheck\.js$/.test(s) || /(^|\/)user_checks\.json$/.test(s) || /(^|\/)test\//.test(s); };
function isDetectorProposal(p) { // 2026-11-26 개선안 20261126183040_SELF: 판정은 orch-ladder.proposalKind 하나(감지기 파일 판정이 두 곳에 따로 있던 것). 불러오지 못하면 종전 판정
  try { const lad = require('./orch-ladder'); if (lad && typeof lad.proposalKind === 'function') return lad.proposalKind(p) === 'detector'; } catch { /* 아래 종전 판정 */ }
  if (!p) return false; if (/^sn\|newdet(\||$)/.test(String(p.sig || ''))) return true; const t = (p.targets || []).filter(Boolean); return t.length > 0 && t.every(DETECTOR_FILE); }
//   ② S13 항목 key 의 근거 파일. 업무 작업 로그 key(S13|<uid>|...|J<날짜>_<시각>|<화면>|...) = .vibe/jobs/<job>/<화면>.log · 그 밖 = null(판정 안 함)
function evidenceFile(key, vibeDir) {
  const parts = String(key || '').split('|'); const i = parts.findIndex(s => /^J\d{8}_\d{6}\w*$/.test(s)); if (i < 0) return null;
  const scr = parts[i + 1]; const vd = vibeDir || (getPaths ? P().vibeDir : ''); if (!vd) return null;
  return scr && /^[A-Za-z]{2,}\d+\w*$/.test(scr) ? path.join(vd, 'jobs', parts[i], `${scr}.log`) : path.join(vd, 'jobs', parts[i]);
}
/** 근거 파일이 지워졌는지. 근거 파일을 정할 수 없는 key = false */
function evidenceGone(key, vibeDir) { const f = evidenceFile(key, vibeDir); return !!f && !fs.existsSync(f); }

// 개선안 20261126162524_SELF(L4 단계 원장 20261124000718_VISION 단계 6): 반영 즉시 다시 읽기(orch-selfcheck.js hotReload HOT_REINIT). _initOpts = 다시 읽은 뒤 같은 인자로 init, busy = 학습 중이면 다시 읽지 않음
module.exports = { pauses, elapsed, slotLedger, slotJudge, u3Stage, addStateEdits, sessionEdlogs, fillFixedIn, nextUid, mergeLedger, ledgerUpdateFor, CONCEPT_FILE_RE, _initOpts: () => (getPaths ? opts : null), busy: () => !!learning, ready, init, check, checkAsync, noteUi, noteSent, noteWv, wvClear: () => { WV.length = 0; LN.sent.length = LN.vis.length = LN.disp.length = 0; LN.rows = []; }, _ln: LN, learn, backfill, remBackfill, wbBackfill, maybeLearn, pendingPrompts, pendingPromptsAsync, collectPrompts, finishPrompts, scanAll, refreshSnap, snapState: () => (SNAP ? { at: SNAP.at, from: SNAP.from, raw: SNAP.raw.length, ms: SNAP.ms } : null), wbInputs, wbStat, ledger, DETECTORS, UI_SOURCES, UI_PENDING, purposeOf, purposeFor, purposeGroups, isDetectorProposal, evidenceFile, evidenceGone, applyFailKind, applyFailSig, gateCauseGone, u21CausesOf, U21_CAUSES, pulseStallSample };
