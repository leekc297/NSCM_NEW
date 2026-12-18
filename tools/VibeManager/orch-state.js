// 2026-11-19 VMO P2·P3: 실행 상태 모음 — 사건(.vibe/orch/events.jsonl)을 받아 '지금 돌고 있는 것'을 유지한다.
//   VM 안 사건은 orch-events.js 구독으로, VM 밖 사건(run_verify.py · runlock.js · 다른 VS Code 창)은 파일을 이어 읽어 받는다.
//   상황판(VMO 창)과 감시기(orch-watch.js)가 이 모듈의 snapshot()·on() 을 쓴다. Claude 를 부르지 않는다.
'use strict';
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const os = require('os');
const cp = require('./proc-registry').cp('orch-state');
const EK = require('./orch-evkind'); // 2026-11-27 개선안 20261127104156_SELF: 실행 기록 짝 맞춤 공용 함수
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const procs = new Map();    // key → { label, screen, wb, stream, pid, t0, log, server }
const chains = new Map();   // runId → { screen, chain, label, wb, t0, shown, step:{no,name,actor,t0}|null, done:[{no,status,actor}] }
const claudes = new Map();  // key → { screen, wb, label, source, pid, t0 }
const waits = new Map();    // key → { kind, screen, why, pid, t0, max_sec, blocker_pid }
const jobs = new Map();     // jobId → { label, total, done, running, t0 }
const recent = [];          // 최근 사건(상황판 하단 · 최대 200)
const listeners = new Set();
let root = '', vibeDir = '', started = false, tailTimer = null, tailPos = 0, tailBuf = '', tailFile = '', tailId = '';
let cpuPrev = null, cpuPct = null, tcpN = null, tcpAt = 0, tcpBusy = false;

function pidAlive(pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === 'EPERM'); } }
const kProc = ev => `${ev.src}:${ev.pid}:${ev.procId != null ? ev.procId : (ev.childPid || ev.label)}`;
const kWait = ev => `${ev.src}:${ev.pid}:${ev.kind}:${ev.screen || ''}`;
const kClaude = ev => `${ev.pid}:${ev.wb != null ? ev.wb : ''}:${ev.job || ''}:${ev.screen || ''}`;

// 개선안 20261120005532_INC: proc.start 의 screen 이 비어 있으면 명령 끝의 화면 ID(예: checklist_run.py SSP0005)를 쓴다
//   (실측: events.jsonl:49 screen "" · cmd '... checklist_run.py SSP0005'). 화면·label 별 마지막 proc.start 시각은 감시기가 지난 실행 판정에 쓴다(laterStart)
const screenFromCmd = cmd => { const m = /(?:^|\s)["']?([A-Z]{2,4}\d{4}[A-Z]?)["']?\s*$/.exec(String(cmd || '').trim()); return m ? m[1] : ''; };
const lastStart = new Map(); // `${screen}|${label}` → 가장 늦은 proc.start ms
function laterStart(screen, label, ms) { const v = lastStart.get(`${String(screen || '').toUpperCase()}|${label || ''}`) || 0; return v > (ms || 0) ? v : 0; }
let lastApplyMs = 0; // 개선안 20261203082747_INC: 이 VM 이 받은 사건 중 가장 늦은 ms(다시 읽기 때 이보다 이른 줄은 이미 받은 줄)
function apply(ev, quiet) { // quiet = 시작 때 기록 재생(상태만 넣고 최근 사건, 구독자 알림 없음)
  if (!ev || !ev.type) return;
  if (ev.ms > lastApplyMs) lastApplyMs = ev.ms;
  const t = ev.type;
  if (t === 'proc.start' && !ev.screen) { const s = screenFromCmd(ev.cmd); if (s) ev.screen = s; }
  if (t === 'proc.start' && ev.screen && ev.ms) { const k = `${String(ev.screen).toUpperCase()}|${ev.label || ''}`; if ((lastStart.get(k) || 0) < ev.ms) lastStart.set(k, ev.ms); }
  if (t === 'proc.start') procs.set(kProc(ev), { label: ev.label, screen: ev.screen || '', wb: ev.wb, win: ev.win || '', title: ev.title || '', stream: ev.stream, pid: ev.childPid, owner: ev.pid, t0: ev.ms, log: ev.log || '', server: !!ev.server });
  else if (t === 'proc.end') procs.delete(kProc(ev));
  else if (t === 'chain.start') chains.set(ev.runId, { screen: ev.screen, chain: ev.chain, label: ev.chainLabel, wb: ev.wb, win: ev.win || '', title: ev.title || '', job: ev.job || '', owner: ev.pid, t0: ev.ms, shown: ev.shown, total: ev.shown != null ? (Number(ev.shown) || 0) : (ev.steps || 0), plan: Array.isArray(ev.plan) ? ev.plan.map(x => ({ no: x.no, task: x.task, actor: x.actor, cond: !!x.cond })) : [], step: null, done: [] }); // total · plan = 상황판 단계 막대(2026-11-20)
  // 개선안 20261124040951_SELF_3(규칙 R110): 단계 총수 = 실행이 정해진 단계(ev.shown). 조건부 단계(미검증 보완·재수행)는 chain.add 사건이 올 때 1씩(또는 ev.n) 늘린다.
  //   종전 = ev.steps(조건부 단계까지 넣은 정의 전체)라 CheckList 만 도는 체인도 3단계 보완까지 총수에 들어감. shown 이 없는 옛 사건은 steps 그대로
  else if (t === 'chain.add') { const c = chains.get(ev.runId); if (c) { c.total = (c.total || 0) + (Number(ev.n) > 0 ? Number(ev.n) : 1); if (ev.no != null && !c.plan.some(x => x.no === ev.no)) c.plan.push({ no: ev.no, task: ev.task || '', actor: ev.actor || '', cond: true }); } }
  else if (t === 'step.start') { const c = chains.get(ev.runId); if (c) c.step = { no: ev.no, name: ev.name, actor: ev.actor, task: ev.task, t0: ev.ms }; }
  else if (t === 'chain.resume') { const c = chains.get(ev.runId); if (c) { if (ev.shown != null) c.total = Number(ev.shown) || c.total; c.resumeFrom = ev.resumeFrom || 0; c.resumedFrom = ev.resumedFrom || ''; c.done = (Array.isArray(ev.carried) ? ev.carried : []).map(x => ({ no: x.no, status: x.status, actor: x.actor, carried: true })).concat(c.done.filter(x => !x.carried)); } } // 2026-11-20 재개: 앞 단계 = 이전 실행 결과
  else if (t === 'chain.unv') { const c = chains.get(ev.runId); if (c) c.unv = { round: ev.round || 1, go: !!ev.go, total: ev.total || 0, actionable: ev.actionable || 0, human: ev.human || 0, at: ev.unvAt || ev.at || '' }; if (c && typeof ev.decide === 'number') c.unv.decide = ev.decide; if (c && typeof ev.aggregate === 'number') c.unv.aggregate = ev.aggregate; if (c) c.unv.added = ev.added && typeof ev.added === 'object' ? ev.added : null; if (c && ev.wl && typeof ev.wl === 'object') c.unv.wl = { open: Number(ev.wl.open) || 0, closed: Number(ev.wl.closed) || 0, total: Number(ev.wl.total) || 0 }; } // 2026-11-20 미검증 건수(VMO 카드) · 개선안 20261210182823_SELF 결정, 집계, 늘어남 보존 · 개선안 20261214045538_SELF 해소 원장 열린 행, 닫힘, 전체(wl 없는 다음 사건이면 지워짐)
  else if (t === 'step.end') { const c = chains.get(ev.runId); if (c) { c.step = null; c.done.push({ no: ev.no, status: ev.status, actor: ev.actor }); } }
  else if (t === 'chain.end') chains.delete(ev.runId);
  else if (t === 'claude.start') claudes.set(kClaude(ev), { screen: ev.screen || '', wb: ev.wb, win: ev.win || '', title: ev.title || '', label: ev.label || '', source: ev.source || '', pid: ev.childPid, owner: ev.pid, t0: ev.ms });
  else if (t === 'claude.label') { const c = claudes.get(kClaude(ev)); if (c && ev.label) c.label = String(ev.label); } // 2026-12-04 VMA 진행 중 추가 프롬프트 = VMO 카드 요약을 마지막 글로
  else if (t === 'claude.end') claudes.delete(kClaude(ev));
  else if (t === 'vma.title') { for (const m of [claudes, procs, chains]) for (const v of m.values()) if (v.win === 'vma' && v.wb === ev.wb && v.owner === ev.pid) v.title = ev.title || ''; } // 2026-12-04 사용자 지시 'VMO 실행 중 목록에서 VMA 도 VMO 처럼 상단에 VMA - 제목(예 VMA - 마지막 세션 프롬프트 조회)'
  else if (t === 'wait.start') waits.set(kWait(ev), { kind: ev.kind, screen: ev.screen || '', why: ev.why || '', why_last: ev.why || '', why_changes: 0, pid: ev.pid, t0: ev.ms, max_sec: ev.max_sec || null, blocker_pid: ev.blocker_pid || null });
  else if (t === 'wait.update') { const w = waits.get(kWait(ev)); if (w && ev.why && ev.why !== w.why_last) { w.why_last = ev.why; w.why_changes = (w.why_changes || 0) + 1; } } // 개선안 20261214055503_SELF: 기록 재생(quiet)에서도 마지막 대기 사유를 남김. 첫 사유(why), 시작 시각은 그대로
  else if (t === 'wait.end') waits.delete(kWait(ev));
  // 개선안 20261121100244_REVIEW: 기록을 다시 읽을 때 wait.gone(kind, screen, waiter_pid 일치 대기) · proc.gone(screen, start_ms 일치 실행)을 목록에서 지운다.
  //   종전 = 지우지 않아 새 VM 의 sweep 이 같은 죽은 대기·실행을 다시 꺼내 같은 기록을 또 씀(실측: events.jsonl wait.gone 21줄 중 고유 4개 · proc.gone 37줄 중 고유 7개)
  // 개선안 20261127104156_SELF: 짝 맞춤 규칙은 orch-evkind.js 공용 함수(orch-improve.js digest 와 같은 규칙)
  else if (t === 'wait.gone') { for (const [k, v] of waits) if (EK.waitGoneMatch(v, ev)) waits.delete(k); }
  else if (t === 'proc.gone') { for (const [k, v] of procs) if (EK.procGoneMatch(v, ev)) procs.delete(k); }
  // 개선안 20261126214604_REVIEW: 창 다시 로드로 끊긴 실행 기록(run.cut)을 받으면 같은 주인(owner)·시작 시각(t0) 항목을 지운다.
  //   종전 = 지우는 기록이 proc.gone 뿐이라 기록을 다시 읽을 때 체인, Claude 가 되살아나 같은 알림이 VM 시작마다 다시 남(사건 8건 · 주인 36504)
  else if (t === 'run.cut') { for (const r of EK.cutRuns(ev)) { const m = v => EK.cutMatch(v, r, ev); const map = r.what === 'chain' ? chains : r.what === 'claude' ? claudes : r.what === 'proc' ? procs : null; if (!map) continue; if (r.what === 'chain' && r.runId && map.has(r.runId) && m(map.get(r.runId))) { map.delete(r.runId); continue; } for (const [k, v] of map) if (m(v)) map.delete(k); } }
  else if (t === 'job.start') jobs.set(ev.job, { label: ev.label || '', total: ev.total || 0, done: 0, hold: 0, skip: 0, fail: 0, running: 0, t0: ev.ms, owner: ev.pid });
  else if (t === 'job.item.start') { const j = jobs.get(ev.job); if (j) j.running++; }
  else if (t === 'job.item.end') { const j = jobs.get(ev.job); if (j) { j.running = Math.max(0, j.running - 1); if (!ev.out) { j.done++; const k = ev.status === 'hold' ? 'hold' : ev.status === 'skip' ? 'skip' : (ev.status === 'fail' || ev.status === 'cancel') ? 'fail' : ''; if (k) j[k] = (j[k] || 0) + 1; } } } // 2026-12-03 뺀 화면(out)은 done 에 더하지 않음. 개선안 20261214095608_SELF(R590): done = 끝난 화면 수(진행률용) 유지, 보류(hold), 건너뜀(skip), 실패(fail, cancel)를 따로 셈
  else if (t === 'job.scope') { const j = jobs.get(ev.job); if (j && Number.isFinite(ev.total)) j.total = ev.total; } // 2026-12-03 실행 중 규칙 변경으로 바뀐 total 반영
  else if (t === 'job.end') jobs.delete(ev.job);
  // 2026-12-03 사용자 지시 '사용자가 중지하고 삭제한 실행은 종료 기록이 없어도 원천 삭제, 다시 종료 없는 실행으로 인식 안 함':
  //   job.delete(사용자 삭제), job.autodelete(중단 작업 자동 삭제) = 그 VMW 작업, 체인, 프로세스의 끝 기록. progress.drop(userDrop 재개 기록 삭제, jobRemove, ttl, normalEnd) = 그 실행의 끝 기록.
  //   창 다시 로드로 끊긴 실행(run.cut)은 그대로 재개 대기로 남김. progress.drop why=resume(재개해 새 실행으로 이어감)은 끝으로 보지 않음
  //   사고: J20261120_003352 SCP0028(11-21 job.autodelete), J20261125_005600 SCP0005(11-25 userDrop, 11-26 job.delete)이 12-03 VMO '지금 실행 중'에 다시 보임
  //   개선안 20261213021353_SELF: 끝 판정은 orch-evkind.js userEnd(runId 가 비면 작업 전체)
  else {
    const ue = EK.userEnd(ev);
    if (ue && ue.runId) chains.delete(ue.runId);
    else if (ue) { const j = ue.job; jobs.delete(j); for (const [k, v] of chains) if (v.job === j) chains.delete(k); for (const [k, v] of procs) if (String(v.wb || '').startsWith(j + ':')) procs.delete(k); }
  }
  if (quiet === true) return;
  recent.push(ev); if (recent.length > 200) recent.shift();
  for (const fn of listeners) { try { fn(ev); } catch (ex) { errlog.note('orch-state', 'listener', ex); } }
}

// 2026-12-03 사용자 지시 'VMO 지금 실행 중에 VMW CheckList 가 보임, 누가 왜 실행했는지': 실행한 VM 은 이미 끝났는데 Windows 가 같은 PID 를 다른 프로세스에 다시 줌.
//   J20261120_003352(주인 23528 → 12-02 12:13 RuntimeBroker.exe), J20261125_005600(주인 12548 → 12-02 15:17 copilotapp.exe) 가 320시간, 197시간째 '실행 중'으로 남음.
//   주인 PID 가 살아 있어도 그 프로세스 시작 시각이 항목 시작(t0)보다 뒤면 다른 프로세스 = 주인 없음. 시작 시각은 PowerShell 1회 조회를 비동기로 받아 PID 별로 30분 보관
const pStart = new Map(); // pid → { s: 시작 ms(0 = 모름), at }
let pAsk = false;
function askStarts(pids) {
  if (process.platform !== 'win32' || pAsk || !pids.length) return; pAsk = true;
  const ids = pids.slice(0, 40); const f = ids.map(p => `ProcessId=${Number(p)}`).join(' OR ');
  const ps = `Get-CimInstance Win32_Process -Filter '${f}' | ForEach-Object { '' + $_.ProcessId + ' ' + ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds() }`;
  try {
    cp.execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, timeout: 90000 }, (e, so) => {
      pAsk = false; if (e) { errlog.note('orch-state', 'askStarts', e); return; } const now = Date.now(); const got = new Map(); // 2026-12-03 10:08 실측 CIM 조회 72초(부하 때). 실패·시간 초과는 보관하지 않고 다음 sweep 에서 다시 물음
      for (const ln of String(so || '').split(/\r?\n/)) { const m = /^(\d+) (\d+)$/.exec(ln.trim()); if (m) got.set(Number(m[1]), Number(m[2])); }
      for (const p of ids) pStart.set(p, { s: got.get(p) || 0, at: now });
    });
  } catch (e) { pAsk = false; errlog.note('orch-state', 'askStarts', e); }
}
/** 주인 PID 가 끝났거나, 같은 번호의 다른 프로세스(항목 시작 뒤에 생김)면 true. 시작 시각을 아직 모르면 살아 있는 것으로 보고 조회를 건다 */
function ownerGone(owner, t0, need) {
  if (!pidAlive(owner)) { pStart.delete(owner); return true; }
  if (owner === process.pid || !t0) return false;
  const c = pStart.get(owner); if (!c || Date.now() - c.at > 30 * 60000) { need.add(owner); return false; }
  return c.s > 0 && c.s > t0;
}
/** 개선안 20261203100141_INC: 주인 PID 가 살아 있지만 항목 시작(t0) 뒤에 생긴 다른 프로세스면 true(재사용). 시작 시각을 모르면 false 를 내고 조회를 건다 */
function ownerReused(owner, t0) {
  if (!owner || !t0 || owner === process.pid || !pidAlive(owner)) return false;
  const c = pStart.get(owner); if (!c || Date.now() - c.at > 30 * 60000) { askStarts([owner]); return false; }
  return c.s > 0 && c.s > t0;
}
const goneOf = (base, v) => Object.assign(base, v, v.owner && v.owner !== process.pid && pidAlive(v.owner) ? { ownerReused: true } : {}); // ownerGone 참인데 PID 가 살아 있음 = 재사용

// 주인 프로세스가 없어진 항목 정리(중지·창 다시 로드·스크립트 강제 종료로 끝 사건이 안 남은 경우). 반환 = 정리한 항목(감시기가 '종료 기록 없음' 사건으로 쓴다)
function sweep() {
  const gone = []; const need = new Set();
  // 개선안 20261120095113_INC: 하위 PID 소멸은 처음 본 시각(deadAt)부터 10초 유예. 그 사이 proc.end 가 오면 procs 에서 지워져 사건 없음
  //   (실측: events.jsonl:681 R5 09:47:34.645 · 682 proc.end exit 0 09:47:34.689). 주인 PID 소멸은 종전대로 바로 gone
  for (const [k, v] of procs) {
    const og = ownerGone(v.owner, v.t0, need); let dead = og;
    if (!dead && v.pid && !pidAlive(v.pid)) { if (!v.deadAt) v.deadAt = Date.now(); dead = Date.now() - v.deadAt > 10000; }
    if (dead) { procs.delete(k); gone.push(og ? goneOf({ what: 'proc' }, v) : Object.assign({ what: 'proc' }, v)); }
  }
  for (const [k, v] of chains) if (ownerGone(v.owner, v.t0, need)) { chains.delete(k); gone.push(goneOf({ what: 'chain', runId: k }, v)); }
  // 개선안 20261214053337_SELF(규칙 R523): Claude 하위 PID 소멸도 procs 와 같은 10초 유예. 종전 = 주인이 살아 있으면 claude.end 없는 항목이 '실행 중'으로 남음
  for (const [k, v] of claudes) {
    const og = ownerGone(v.owner, v.t0, need); let dead = og;
    if (!dead && v.pid && !pidAlive(v.pid)) { if (!v.deadAt) v.deadAt = Date.now(); dead = Date.now() - v.deadAt > 10000; }
    if (dead) { claudes.delete(k); gone.push(og ? goneOf({ what: 'claude' }, v) : Object.assign({ what: 'claude' }, v)); }
  }
  // 개선안 20261120103659_SELF: 살아 있는 대기는 seenMs(마지막 생존 확인 시각)를 갱신. 사라진 대기의 대기 시간 = seenMs - t0(이번 VM 에서 한 번도 못 봤으면 seenMs 없음)
  for (const [k, v] of waits) { if (pidAlive(v.pid)) v.seenMs = Date.now(); else { waits.delete(k); gone.push(Object.assign({ what: 'wait' }, v)); } }
  for (const [k, v] of jobs) if (ownerGone(v.owner, v.t0, need)) { jobs.delete(k); }
  askStarts([...need]);
  return gone;
}

// 2초마다 살아 있는 대기의 seenMs 갱신(감시기 tick 이 sweep 을 부르지 않는 동안에도 마지막 생존 확인 시각을 남긴다)
function touchWaits() { const now = Date.now(); for (const v of waits.values()) if (pidAlive(v.pid)) v.seenMs = now; }

// ── VM 밖 사건: 파일 이어 읽기(이 프로세스가 쓴 줄은 구독으로 이미 받았으므로 건너뛴다) ──
// 2026-12-03 사용자 지시 'VMO 에 VMW 와 CheckList 2개가 다시 보임, 근본 해결': 이어 읽기가 11-20, 11-25 기록(끝 기록 없는 체인·작업)을 다시 넣음.
//   ① 읽을 파일 = init 때 고정(tailFile). 종전 = 매번 orchEv.file()(다른 모듈 orchEv.init 이 폴더를 바꾸면 다른 파일 크기로 위치가 어긋나 처음부터 읽음)
//   ② 파일이 바뀌면(크기 줄어듦, 생성 시각 다름 = 순환·복원) 처음부터 읽되 ③ 24시간(REPLAY_MS)보다 오래된 기록은 넣지 않음(replayRecent 와 같은 기준)
// 개선안 20261203082747_INC: 처음부터 다시 읽을 때(rereadCut) 이 VM 이 마지막으로 받은 사건 ms 보다 이른 줄은 건너뜀. 파일 끝까지 읽으면 풂.
//   사고: events.jsonl:4774 proc.start(11-25, 주인 12548, proc.end 없음) 가 다시 읽기로 들어가 :16857 R5 사건이 남(주인 PID 를 copilotapp.exe 가 다시 씀)
let rereadCut = 0;
function tailTick() {
  const f = tailFile || (orchEv ? orchEv.file() : ''); if (!f) return;
  fs.stat(f, (e, st) => {
    if (e) return;
    const id = `${st.dev}|${st.ino}|${Math.round(st.birthtimeMs)}`; if (tailId && id !== tailId) { tailPos = 0; tailBuf = ''; rereadCut = lastApplyMs; } tailId = id;
    if (st.size < tailPos) { tailPos = 0; tailBuf = ''; rereadCut = lastApplyMs; }
    if (st.size === tailPos) return;
    const len = Math.min(st.size - tailPos, 1024 * 1024); const b = Buffer.alloc(len);
    fs.open(f, 'r', (e2, fd) => {
      if (e2) return;
      fs.read(fd, b, 0, len, tailPos, (e3, n) => {
        fs.close(fd, () => { });
        if (e3 || n <= 0) return;
        tailPos += n; tailBuf += b.slice(0, n).toString('utf8');
        const lines = tailBuf.split(/\r?\n/); tailBuf = lines.pop();
        const from = Math.max(Date.now() - REPLAY_MS, rereadCut); if (tailPos >= st.size) rereadCut = 0;
        for (const ln of lines) { if (!ln.trim()) continue; let ev; try { ev = JSON.parse(ln); } catch { continue; } if (ev.src === 'vm' && ev.pid === process.pid) continue; if (!ev || !(ev.ms >= from)) continue; apply(ev); }
      });
    });
  });
}

// ── 잠금 파일 · 부하 ──
// 개선안 20261120143326_SELF: 잠금 파일 at 형식이 쓰는 쪽마다 다르다(server_guard.py:92 = 'YYYY-MM-DD HH:MM:SS' 글자 · langlock.ts:22 · langacct.ts:42 = Date.now() 밀리초 · 그 밖 = 초).
//   숫자 1e11 이상 = 밀리초, 미만 = 초, 글자 = 그대로, 유효 날짜가 아니면 ''(toISOString 예외 없음)
function lockAt(at) {
  if (at == null || at === '') return '';
  const n = typeof at === 'number' ? at : (/^\s*\d+(\.\d+)?\s*$/.test(String(at)) ? Number(at) : NaN);
  if (!Number.isFinite(n)) return typeof at === 'string' && Number.isFinite(Date.parse(at.trim().replace(' ', 'T'))) ? at : '';
  const d = new Date(n >= 1e11 ? n : n * 1000);
  return Number.isFinite(d.getTime()) ? d.toISOString() : '';
}
// 2026-12-18 개선안 20261217230653_SELF: e2e 출력 폴더 = vibe-ctx resolve 의 e2eOutDir(프로젝트 layout 따름). 루트마다 1번 계산해 기억함
let e2eAt = { root: null, dir: '' };
function e2eOut() {
  if (e2eAt.root === root && e2eAt.dir) return e2eAt.dir;
  let d = ''; try { d = require('./vibe-ctx').resolve({ cfg: { projectRoot: root }, env: {} }).e2eOutDir || ''; } catch (ex) { errlog.note('orch-state', 'e2eOut', ex); d = ''; }
  if (!d) d = path.join(root || '', 'Doc', 'e2e');
  e2eAt = { root, dir: d }; return d;
}
function locks() {
  const out = []; const d = e2eOut();
  let names = []; try { names = fs.readdirSync(d).filter(f => /^_run(\.[\w.-]+)?\.lock$/.test(f) || /^_server_\d+\.lock$/.test(f)); } catch { }
  for (const n of names) {
    let j = null; try { j = JSON.parse(fs.readFileSync(path.join(d, n), 'utf8')); } catch { j = null; }
    const pid = j && Number(j.pid) || 0;
    out.push({ file: n, pid, started: (j && (j.started || lockAt(j.at))) || '', args: (j && (j.args || j.tag || j.id)) || '', alive: pid ? pidAlive(pid) : null, ppid: (j && j.ppid) || null, parent: (j && j.parent) || '', chain: (j && j.chain) || '' });
  }
  return out;
}
function sampleCpu() {
  const cs = os.cpus(); let idle = 0, total = 0;
  for (const c of cs) { for (const k of Object.keys(c.times)) total += c.times[k]; idle += c.times.idle; }
  const now = Date.now(); const winMs = cpuPrev ? now - cpuPrev.ms : 0;
  if (cpuPrev && total > cpuPrev.total) { cpuPct = Math.round(100 * (1 - (idle - cpuPrev.idle) / (total - cpuPrev.total))); cpuAt = now; cpuWin = winMs; }
  cpuPrev = { idle, total, ms: now };
  cpuCheck(cpuPct, winMs, cs.length);
}
// 2026-12-03 사용자 지적 '작업관리자 CPU 50% 미만인데 VMO 는 90% 이상, 100%': 12:13 실측 os.cpus 67~75%, Windows % Processor Time 65.8% 로 같았고 90% 이상 재현 안 됨(원인 미확인).
//   (12-10 80% 조건 뺌, cpuCheck 주석) VMO 값이 cpuCheckPct(기본 80) 이상이면 5분에 1번 같은 시각의 Windows 값(% Processor Time, 작업관리자 값인 % Processor Utility)을 재서 .vibe/orch/cpu_check.jsonl 에 남김. 끄기 = 환경변수 VM_CPU_CHECK=0
// 14:00 사용자 화면 VMO 71%, 작업관리자 42% 같은 때 실측: VMO 방식 20~45% = Windows % Processor Time 19~48%, 작업관리자 값(% Processor Utility) 37~105%.
//   새로 잰 VMO 값은 작업관리자보다 낮음. 화면의 71% 는 VM 프로세스(확장 호스트)가 바빠 2초 측정, 3초 화면 갱신이 밀린 동안 남은 앞 값.
//   cpu_check.jsonl 측정 구간 2,557~16,343ms(기준 2,000ms) 5/7건. cpuAt, cpuWin = 화면에 측정 시각과 구간을 같이 보임
// 14:23 작업관리자 다시 연 뒤 실측: 작업관리자 이용률 40%, 36% = % Processor Time 33~43 범위(Utility 71~87 아님). taskMgr 칸 = Time 값으로 정정
// 14:35~14:36 90초 같은 초 비교: os.cpus 1초 값 - Time 평균 0.0, 초마다 -22~+31(1초 경계 어긋남). 2초 값이 앞뒤 Time 1초 값 전부보다 높은 경우 3/89건
let cpuAt = 0, cpuWin = 0;
let cpuChkAt = 0, cpuChkBusy = false;
// 2026-12-10 개선안 20261210025217_SELF(L4 원장 20261209043116_VISION 단계 4 첫 조각): 80% 조건을 빼고 값과 관계없이 5분에 1번 기록함.
//   vmoCpu = 화면에 보이는 값. cpuSource 'counter' 이고 카운터 값이 있으면 cpu-sampler 1초 값(vmoAt = 그 측정 시각), 아니면 os.cpus 값. 칸 src 로 출처를 남김
// 2026-12-13 개선안 20261210123618_INC(20261213180801_SELF 로 다시 반영): typeperf 전에 읽은 카운터 값은 win 값과 다른 초라 15%p 이상 차이가 났음. typeperf 시각(winAt)과 같은 초의 samples.jsonl 행을 vmoCpu 로 적음.
//   vmoAt = 그 행을 받은 시각 ms(typeperf 시각보다 약 1초 뒤), pair = 'same-second' 또는 'none'(짝 없음, vmoCpu null). os.cpus 값은 짝을 짓지 않아 'none'
//   수집 프로세스는 typeperf 줄을 약 1초 늦게 받으므로 CPU_PAIR_WAIT_MS 뒤에 읽음(2026-12-12 실측 종료 직후 짝 0/8, 2초 뒤 8/8)
const CPU_PAIR_WAIT_MS = 2000;
/** samples.jsonl 끝 32KB(약 4분) 줄 목록. 없으면 [] */
function cpuTail() {
  let fd = null;
  try {
    const f = path.join(vibeDir, 'orch', 'cpu', 'samples.jsonl'); const size = fs.statSync(f).size; const n = Math.min(size, 32768); const b = Buffer.alloc(n);
    fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, n, size - n);
    return b.toString('utf8').split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; } finally { if (fd != null) try { fs.closeSync(fd); } catch { /* 닫기 실패 무시 */ } }
}
/** typeperf 시각 winMs 와 차이가 가장 작고 1초 이하인 행. 행 시각 = t(typeperf 시각), 읽지 못하면 ms. 없으면 null */
function cpuPair(rows, winMs) {
  let best = null, bd = 1001; if (!Number.isFinite(winMs)) return null;
  for (const r of rows || []) {
    if (!r || !Number.isFinite(r.ctr)) continue;
    const t = Date.parse(String(r.t || '')); const d = Math.abs((Number.isFinite(t) ? t : Number(r.ms)) - winMs);
    if (d < bd) { best = r; bd = d; }
  }
  return best;
}
function cpuCheck(pct, winMs, cores) {
  if (process.platform !== 'win32' || process.env.VM_CPU_CHECK === '0' || cpuChkBusy || Date.now() - cpuChkAt < 300000 || !vibeDir) return;
  const ctr = samplerCfg().source === 'counter' ? cpuCtrAdmit(cpuCtr()) : null; const useCtr = !!ctr && ctr.now != null;
  if (!useCtr && pct == null) return;
  cpuChkBusy = true; cpuChkAt = Date.now(); const t0 = Date.now();
  cp.exec('typeperf "\\Processor(_Total)\\% Processor Time" "\\Processor Information(_Total)\\% Processor Utility" -sc 1', { windowsHide: true, timeout: 20000 }, (e, so) => {
    const m = /"([^"]+)","([\d.]+)","([\d.]+)"/.exec(String(so || '')); const winMs0 = m ? Date.parse(m[1]) : NaN;
    const save = () => {
      cpuChkBusy = false; const hit = useCtr ? cpuPair(cpuTail(), winMs0) : null;
      const row = { at: new Date(t0).toISOString(), vmoCpu: useCtr ? (hit ? hit.ctr : null) : pct, src: useCtr ? 'counter' : 'oscpus', vmoAt: hit && hit.ms > 0 ? new Date(hit.ms).toISOString() : null, winAt: Number.isFinite(winMs0) ? new Date(winMs0).toISOString() : null, pair: hit ? 'same-second' : 'none', vmoWindowMs: useCtr ? 1000 : winMs, cores, winTime: m ? Math.round(Number(m[2])) : null, winUtility: m ? Math.round(Number(m[3])) : null, taskMgr: m ? Math.round(Number(m[2])) : null, note: useCtr ? 'vmo 값은 win 값(winAt)과 같은 초의 카운터 1초 값, pair none 은 짝 없음' : 'win 값은 VMO 구간 다음 1초', err: e ? String(e.message).slice(0, 120) : '' };
      try { fs.appendFileSync(path.join(vibeDir, 'orch', 'cpu_check.jsonl'), JSON.stringify(row) + '\n'); } catch (ex) { errlog.note('orch-state', 'cpuCheck', ex); }
    };
    if (!useCtr || !m) return save();
    const tm = setTimeout(save, CPU_PAIR_WAIT_MS); if (tm.unref) tm.unref();
  });
}
function sampleTcp() {
  if (process.platform !== 'win32' || tcpBusy || Date.now() - tcpAt < 30000) return;
  tcpBusy = true;
  cp.exec('netstat -ano -p tcp | find /c "TCP"', { windowsHide: true, timeout: 15000 }, (e, so) => { tcpBusy = false; tcpAt = Date.now(); const n = parseInt(String(so || '').trim(), 10); tcpN = Number.isFinite(n) ? n : null; });
}
function aiUsage() { try { return vibeDir ? require('./claude-usage').read(vibeDir) : null; } catch { return null; } } // 2026-11-20 AI 주간 한도(최근 AI 실행 기록의 rate_limit_event)
// 2026-12-10 개선안 20261209221206_SELF 단계 1: 성능 카운터 수집 프로세스(cpu-sampler.js) 값을 같이 보임. cpu(입장 판단 값)는 os.cpus 그대로.
//   harness.json orch.cpuSampler(기본 true, 저장소에 harness.json 이 없으면 띄우지 않음) · cpuAvgSec(기본 30) · cpuSource('oscpus' = 종전 표시, 단계 2 'counter' = 화면 값만 카운터)
let smpCfg = null, smpAt = 0;
function samplerCfg() {
  if (smpCfg) return smpCfg;
  // 2026-12-18 개선안 20261217230653_SELF: harness.json 을 vibe-ctx readHarnessOf 로 읽음(프로젝트 harness 위치 따름). 읽은 값이 빈 객체면 종전처럼 harness.json 없음으로 봄
  let o = null; try { const h = root ? require('./vibe-ctx').readHarnessOf(root) : null; o = h && Object.keys(h).length ? (h.orch || {}) : null; } catch { o = null; }
  // 시험이 %TEMP% 에 만든 저장소 사본(harness.json 복사본 있음)은 띄우지 않음. 2026-12-10 run_all 1회에 수집 프로세스 14개가 뜬 것을 확인함. 끄기 = 환경변수 VM_CPU_SAMPLER=0
  const tmp = path.resolve(os.tmpdir()).toLowerCase(); const inTmp = !!root && path.resolve(root).toLowerCase().startsWith(tmp + path.sep);
  smpCfg = { on: !!o && o.cpuSampler !== false && !inTmp && process.env.VM_CPU_SAMPLER !== '0', avgSec: (o && Number(o.cpuAvgSec)) || 30, source: (o && o.cpuSource) || 'oscpus' };
  return smpCfg;
}
function samplerTick() {
  const c = samplerCfg(); if (!c.on || !vibeDir || Date.now() - smpAt < 30000) return; smpAt = Date.now();
  try { require('./cpu-sampler').ensure(vibeDir, cp); } catch (ex) { errlog.note('orch-state', 'cpuSampler', ex); }
}
function cpuCtr() { const c = samplerCfg(); if (!c.on || !vibeDir) return null; try { return require('./cpu-sampler').read(vibeDir, { avgSec: c.avgSec }); } catch { return null; } }
// 2026-12-10 개선안 20261210012218_SELF 단계 2: cpuSource 'counter' 이면 cpuShow(화면 값 = 카운터 지금(1초), 30초 평균, 측정 시각). cpu(입장 판단 값)는 단계 3 전까지 os.cpus 그대로
function cpuShow(L) { try { return require('./cpu-sampler').display(L, { avgSec: samplerCfg().avgSec }); } catch { return null; } }
// 2026-12-14 개선안 20261214061913_SELF: 수집 기록이 60초 넘게 멈추면 ctr 칸을 비움. 입장 판단(admitCpu)은 os.cpus 2초 값과 그 출처를 씀. cpuShow 는 비우기 전 값으로 만들어 마지막 측정 시각을 보임
function cpuCtrAdmit(c) { try { return require('./cpu-sampler').forAdmit(c); } catch { return null; } }
function load() { const L = { cpu: cpuPct, cpuAt, cpuWin, cpuSource: samplerCfg().source, ctr: cpuCtr() }; L.cpuShow = cpuShow(L); L.ctr = cpuCtrAdmit(L.ctr); return Object.assign(L, { memFreeMB: Math.round(os.freemem() / 1048576), memTotalMB: Math.round(os.totalmem() / 1048576), tcp: tcpN, tcpAt, ai: aiUsage(), at: Date.now() }); }

/** 상황판용 현재 상태 */
function snapshot() {
  const now = Date.now(); const age = t0 => Math.max(0, Math.round((now - t0) / 1000));
  return {
    at: now,
    chains: [...chains.entries()].map(([id, c]) => ({ runId: id, screen: c.screen, label: c.label, wb: c.wb, win: c.win || '', title: c.title || '', job: c.job, sec: age(c.t0), t0: c.t0 || null, shown: c.shown, doneN: c.done.length, total: c.total || 0, plan: c.plan || [], done: c.done.map(x => ({ no: x.no, status: x.status, carried: !!x.carried })), doneNew: c.done.filter(x => !x.carried).length, resumeFrom: c.resumeFrom || 0, unv: c.unv || null, step: c.step ? { no: c.step.no, name: c.step.name, actor: c.step.actor, sec: age(c.step.t0), t0: c.step.t0 || null } : null })), // t0 = 시작 시각(ms) · 화면이 at - sec 로 계산하면 반올림 0.5초 오차(개선안 20261201195837_SELF)
    procs: [...procs.values()].filter(v => !v.server).map(v => ({ label: v.label, screen: v.screen, wb: v.wb, win: v.win || '', title: v.title || '', pid: v.pid, sec: age(v.t0), t0: v.t0 || null, log: v.log, dead: !!v.deadAt || (!!v.pid && !pidAlive(v.pid)) })), // dead = 하위 PID 없음(개선안 20261203082747_INC · 감시기 진행 없음 검사 제외, 정리는 sweep)
    claudes: [...claudes.values()].map(v => ({ screen: v.screen, wb: v.wb, win: v.win || '', title: v.title || '', label: v.label, source: v.source, pid: v.pid, sec: age(v.t0), t0: v.t0 || null })),
    waits: [...waits.values()].filter(v => pidAlive(v.pid)).map(v => ({ kind: v.kind, screen: v.screen, why: v.why, why_last: v.why_last || v.why, why_changes: v.why_changes || 0, sec: age(v.t0), max_sec: v.max_sec, blocker_pid: v.blocker_pid })),
    jobs: [...jobs.entries()].map(([id, j]) => ({ job: id, label: j.label, total: j.total, done: j.done, hold: j.hold || 0, skip: j.skip || 0, fail: j.fail || 0, running: j.running, sec: age(j.t0), t0: j.t0 || null })),
    locks: root ? locks() : [],
    load: load(),
  };
}

/** 사건 구독(VM 안팎 전부). 반환 = 해제 함수 */
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function recentEvents(n) { return recent.slice(-(n || 50)); }

// 개선안 20261127201413_SELF: 새 VM 시작 때 사건 기록 끝(8MB) 중 24시간 안 줄을 구독자 알림 없이 상태에만 넣는다.
//   종전 = tailPos 를 파일 크기로 시작해 이전 창이 끝 기록 없이 남긴 체인, Claude 호출, 프로세스가 상태에 없어 sweep 이 못 봄
//   (실측: 체인 SCP0005_1795743589336 주인 22584 · chain.end, run.cut 없음 · events.jsonl run.cut 0줄).
//   다음 sweep 이 주인 PID 없는 항목을 gone 으로 내면 orch-watch 가 알림 1건과 run.cut 1줄을 쓴다. 이미 run.cut 이 있는 항목은 apply 의 run.cut 이 지운다.
//   24시간 넘은 줄은 넣지 않는다(11-20 주인 36504 체인 등 옛 열린 체인 12건이 첫 시작 때 한꺼번에 알림으로 나오지 않게 함)
const REPLAY_BYTES = 8 * 1024 * 1024, REPLAY_MS = 24 * 3600 * 1000;
function replayRecent(f, size) {
  if (!f || !size) return 0;
  const n = Math.min(size, REPLAY_BYTES); const buf = Buffer.alloc(n);
  try { const fd = fs.openSync(f, 'r'); try { fs.readSync(fd, buf, 0, n, size - n); } finally { fs.closeSync(fd); } } catch (ex) { errlog.note('orch-state', 'replay', ex); return 0; }
  const lines = buf.toString('utf8').split(/\r?\n/); if (n < size) lines.shift();
  const from = Date.now() - REPLAY_MS; let k = 0;
  for (const ln of lines) { if (!ln.trim()) continue; let ev; try { ev = JSON.parse(ln); } catch { continue; } if (!ev || !(ev.ms >= from)) continue; apply(ev, true); k++; }
  return k;
}

function init(p) {
  if (started || !p || !p.root) return;
  started = true; root = p.root; vibeDir = p.vibeDir || path.join(p.root, '.vibe');
  if (orchEv) { orchEv.init(vibeDir); tailFile = orchEv.file(); try { const st0 = fs.statSync(tailFile); tailPos = st0.size; tailId = `${st0.dev}|${st0.ino}|${Math.round(st0.birthtimeMs)}`; } catch { tailPos = 0; tailId = ''; } replayRecent(orchEv.file(), tailPos); orchEv.on(apply); }
  sampleCpu();
  samplerTick();
  tailTimer = setInterval(() => { tailTick(); sampleCpu(); sampleTcp(); touchWaits(); samplerTick(); if (smpCfg && smpCfg.on) require('./cpu-sampler').touchLease(vibeDir); }, 2000);
  try { if (!p.noUsageApi) require('./claude-usage').start(vibeDir); } catch { } // 2026-11-24 사용자(B): AI 주간 한도 = 사용량 조회(1분 주기는 429 → 10분 주기)
}
function dispose() { if (tailTimer) { clearInterval(tailTimer); tailTimer = null; } try { require('./claude-usage').stop(); } catch { } started = false; }


// ── 2026-11-20 상황판 하단 '시간별 흐름' 차트 자료: 최근 minutes 분 동안 화면(줄)마다 무엇이 언제 돌았는지 ──
//   원천 = .vibe/orch/events.jsonl(파일 끝 2MB). 단계(step.start/end) · 대기(wait.start/end/gone) · Claude 호출(claude.start/end) · 체인 밖 프로세스(proc.start/end)
//   막대 종류 k: s 스크립트 · c Claude · w 대기 · f 실패. 끝 사건이 아직 없으면 지금까지(open)로 그린다. 같은 자료를 10초 동안 다시 쓴다
let tlCache = null;
function timeline(minutes) {
  const min = Math.max(10, Math.min(24 * 60, minutes || 60)); const now = Date.now();
  if (tlCache && tlCache.min === min && now - tlCache.at < 10000) return tlCache.data;
  const from = now - min * 60000; const evs = orchEv ? orchEv.tail(2 * 1024 * 1024) : [];
  const lanes = new Map(); const open = new Map();
  const laneOf = (e, fallback) => { const key = String(e.screen || '').toUpperCase() || (e.wb === 0 || e.source === 'orch' ? 'VMO' : fallback || '공통'); let l = lanes.get(key); if (!l) { l = { key, sub: '', segs: [], last: 0 }; lanes.set(key, l); } return l; };
  const add = (l, a, b, k, t, isOpen) => { if (b < from || a > now) return; l.segs.push({ a: Math.max(a, from), b: Math.min(b, now), k, t: String(t || '').slice(0, 80), open: !!isOpen, cut: a < from }); l.last = Math.max(l.last, b); };
  const inChain = new Set(); // 체인 단계가 있는 줄 = 같은 줄의 프로세스 막대는 그리지 않는다(겹침)
  for (const e of evs) {
    const t = e.type; if (!e.ms) continue;
    if (t === 'chain.start') { const l = laneOf(e); l.sub = e.chainLabel || e.chain || l.sub; inChain.add(`${e.wb}|${l.key}`); }
    else if (t === 'step.start') open.set(`step|${e.runId}|${e.no}`, e);
    else if (t === 'step.end') { const s = open.get(`step|${e.runId}|${e.no}`); open.delete(`step|${e.runId}|${e.no}`); const a = s ? s.ms : e.ms - (e.ms_run || 0); add(laneOf(e), a, e.ms, e.status === 'FAIL' ? 'f' : (e.actor === 'claude' ? 'c' : 's'), `${e.no}. ${e.name || e.task || ''}`); }
    else if (t === 'wait.start') open.set(`wait|${e.src}|${e.pid}|${e.kind}|${e.screen || ''}`, e);
    else if (t === 'wait.end') { const k = `wait|${e.src}|${e.pid}|${e.kind}|${e.screen || ''}`; const s = open.get(k); open.delete(k); add(laneOf(e), s ? s.ms : e.ms - (e.sec_wait || 0) * 1000, e.ms, 'w', e.kind); }
    else if (t === 'wait.gone') { for (const [k, s] of open) if (k.startsWith('wait|') && s.pid === e.waiter_pid && s.kind === e.kind) { open.delete(k); add(laneOf(s), s.ms, e.ms, 'w', `${e.kind}(끝 기록 없음)`); break; } }
    else if (t === 'claude.start') { const k = `claude|${e.src}|${e.pid}|${e.wb}|${e.label || ''}`; open.set(k, e); }
    else if (t === 'claude.end') { const k = `claude|${e.src}|${e.pid}|${e.wb}|${e.label || ''}`; const s = open.get(k); open.delete(k); const l = laneOf(s || e); if (!inChain.has(`${e.wb}|${l.key}`) || l.key === 'VMO') add(l, s ? s.ms : e.ms - (e.ms_run || 0), e.ms, e.exit && e.exit !== 0 ? 'f' : 'c', e.label || 'Claude'); }
    else if (t === 'proc.start' && !e.server) open.set(`proc|${e.src}|${e.pid}|${e.procId}`, e);
    else if (t === 'proc.end' && !e.server) { const k = `proc|${e.src}|${e.pid}|${e.procId}`; const s = open.get(k); open.delete(k); const l = laneOf(s || e); if (!inChain.has(`${e.wb}|${l.key}`)) add(l, s ? s.ms : e.ms - (e.ms_run || 0), e.ms, e.exit !== 0 && e.exit != null ? 'f' : 's', e.label); }
  }
  // 끝 기록이 아직 없는 것 = 지금 진행 중(주인 프로세스가 살아 있을 때만)
  for (const [k, s] of open) {
    // 끝 기록 없는 대기가 그 대기의 최대 시간(max_sec, 없으면 1시간)을 넘었으면 거기서 끝난 것으로 그린다. 주인 PID 가 다른 프로세스에 재사용되면 몇 시간짜리 대기로 보였다(2026-11-20 실측: DMF0042 dbwin 18:47 시작 · 끝 기록 없음 · 19,822초)
    if (k.startsWith('wait|')) { const lim = Math.max(60, Number(s.max_sec) || 3600) * 1000; const nxt = [...open.values()].filter(x => x !== s && x.type === 'wait.start' && x.kind === s.kind && (x.screen || '') === (s.screen || '') && x.ms > s.ms).reduce((m, x) => Math.min(m, x.ms), Infinity); const end = Math.min(s.ms + lim, nxt); if (end < now) { add(laneOf(s), s.ms, end, 'w', `${s.kind}(끝 기록 없음)`); continue; } } // 끝 = 최대 시간과 같은 화면 · 종류의 다음 대기 시작 중 이른 쪽
    if (!pidAlive(s.pid)) continue;
    const kind = k.startsWith('wait|') ? 'w' : k.startsWith('claude|') ? 'c' : k.startsWith('step|') ? (s.actor === 'claude' ? 'c' : 's') : 's';
    const l = laneOf(s); if (k.startsWith('proc|') && inChain.has(`${s.wb}|${l.key}`)) continue;
    add(l, s.ms, now, kind, k.startsWith('step|') ? `${s.no}. ${s.name || s.task || ''}` : k.startsWith('wait|') ? s.kind : (s.label || ''), true);
  }
  const list = [...lanes.values()].filter(l => l.segs.length).sort((a, b) => b.last - a.last).slice(0, 12)
    .map(l => ({ key: l.key, sub: l.sub, segs: l.segs.sort((x, y) => x.a - y.a), busySec: Math.round(l.segs.filter(s => s.k !== 'w').reduce((n, s) => n + (s.b - s.a), 0) / 1000), waitSec: Math.round(l.segs.filter(s => s.k === 'w').reduce((n, s) => n + (s.b - s.a), 0) / 1000) }));
  const data = { from, to: now, min, lanes: list, total: lanes.size };
  tlCache = { at: now, min, data }; return data;
}

module.exports = { init, dispose, snapshot, timeline, on, sweep, recentEvents, locks, load, apply, pidAlive, ownerReused, laterStart, screenFromCmd, cpuPair };
