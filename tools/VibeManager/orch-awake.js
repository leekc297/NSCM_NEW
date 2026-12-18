// orch-awake.js — BATCH JOB, VMW 작업, 화면 체인 진행 중에만 Windows 깨어 있기 요청(VMW, 체인 = 개선안 20261213170859_SELF, R588)
// 2026-12-11 사용자 지시 'VMO 의 BATCH JOB 실행 부분에 진행 중에만 Windows 깨어 있기 요청을 걸고, 끝나거나 멈추면 해제'
//   배경(12-11 11:32 측정): 최근 24시간 중 PC 멈춤(절전) 59회 747분. 밤 23:39~07:24 반영이 끝날 때마다 30~35분씩 멈춤 11회(VMO 시계 기록 watch.suspend, Windows 시스템 기록 0건 구간 일치).
//   이 PC 는 S0 저전원 유휴 대기 모드라 화면이 꺼지면 데스크톱 프로그램이 멈춤. 전원 설정 '절전 안 함, 화면 끄기 안 함' 이어도 잠금 화면, 덮개 닫기로 들어감
//   방식: 진행 중이면 PowerShell 도우미 1개를 띄워 SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED)를 걸어 둠.
//   끝남, 멈춤, VMO 꺼짐, 창 닫힘이면 도우미를 끝냄(프로세스가 끝나면 Windows 가 요청을 풂). 도우미는 VS Code 확장 프로세스가 사라지면 스스로 끝남(30초마다 확인)
//   덮개를 닫는 동작은 이 요청으로 막지 못함(Windows 덮개 동작 설정을 따름)
//   끄기 = harness.json orch.batchKeepAwake false
// 2026-12-12 개선안 20261212084134_INC: 도우미가 떠 있는데도 PC 멈춤이 되풀이됨(12-12 07:35~08:37 4회, 회마다 369~431초). 원인 미확인.
//   도우미가 떠 있는 동안 난 멈춤(watch.suspend)을 세어 1시간에 2번 이상이면 상황판에 알림 사건 R19 를 올림(도우미 PID, 멈춤 횟수와 시간, 사용자 할 일).
//   6시간 안에 같은 알림이 있으면 새로 올리지 않고 그 알림의 횟수와 내용만 고침. powercfg /requests 는 관리자 권한이 필요해 VM 이 실행하지 않고 안내만 함
'use strict';
const cp = require('./proc-registry').cp('orch-awake'); // 프로세스 원장(proc-registry) 경유
let errlog; try { errlog = require('./orch-errlog'); } catch { errlog = { note() { } }; }

const CHECK_MS = 30000;
let helper = null; let timer = null; let getCfg = () => ({}); let getState = () => null; let aiStop = () => false; let onChange = null;
let last = { on: false, why: '', at: 0 };
const HOUR = 3600000; const NOTE_MIN = 2; const NOTE_GAP_MS = 6 * HOUR; const NOTE_SIG = 'R19|awake';
let spans = [];          // 도우미가 떠 있던 구간 { pid, from, to }. to 0 = 지금 떠 있음
let stalls = [];         // 도우미가 떠 있는 동안 난 PC 멈춤 { from, to }. 최근 24시간
let offEv = null; let getWatch = () => require('./orch-watch');
const TODO = [
  '할 일 1: 관리자 PowerShell 에서 powercfg /requests 실행. DISPLAY, SYSTEM 아래에 powershell.exe 줄이 없으면 깨어 있기 요청이 걸리지 않은 것',
  '할 일 2: Windows 설정의 화면 끄기 시간, 화면 보호기 대기 시간, 자동 잠금 시간 확인. 잠금 화면과 덮개 닫기는 깨어 있기 요청으로 막지 못함',
];

/** 도우미 PowerShell 글. 부모(확장 프로세스) pid 가 사라지면 끝남 */
function helperScript(parentPid) {
  return [
    "$ErrorActionPreference='SilentlyContinue'",
    "Add-Type -Namespace VibeManager -Name Power -MemberDefinition '[DllImport(\"kernel32.dll\")] public static extern uint SetThreadExecutionState(uint esFlags);'",
    '$f = [uint32]2147483651', // ES_CONTINUOUS 0x80000000 | ES_DISPLAY_REQUIRED 0x2 | ES_SYSTEM_REQUIRED 0x1
    '[void][VibeManager.Power]::SetThreadExecutionState($f)',
    "Write-Output 'AWAKE_ON'",
    `while ($true) { Start-Sleep -Seconds 30; if (-not (Get-Process -Id ${Number(parentPid) || 0} -ErrorAction SilentlyContinue)) { break }; [void][VibeManager.Power]::SetThreadExecutionState($f) }`,
    '[void][VibeManager.Power]::SetThreadExecutionState([uint32]2147483648)',
  ].join('; ');
}

const hm = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function endSpan(pid) { const s = spans.find(x => x.pid === pid && !x.to); if (s) s.to = Date.now(); }
/** 최근 1시간 멈춤 { n, sec, lastAt }. 도우미가 떠 있는 동안 난 것만 */
function stallStat(now) { const t = now || Date.now(); const a = stalls.filter(s => s.to > t - HOUR); return { n: a.length, sec: Math.round(a.reduce((x, s) => x + s.to - s.from, 0) / 1000), lastAt: a.length ? a[a.length - 1].to : 0 }; }
/** 상황판 알림 글. 상황판 알림 칸이 detail 앞 4줄만 보이므로 4줄로 만듦 */
function noteText(now) {
  const q = stallStat(now); const s = spans[spans.length - 1]; const rows = stalls.filter(x => x.to > now - HOUR);
  return {
    title: `깨어 있기 도우미가 떠 있는데 PC 멈춤. 1시간에 ${q.n}번, 합 ${q.sec}초`,
    detail: [`도우미 ${s && !s.to ? `떠 있음(PID ${s.pid}, ${hm(s.from)}부터)` : '꺼짐'}`, `멈춘 시각 ${rows.map(x => `${hm(x.from)}~${hm(x.to)}`).join(' / ')}`, ...TODO].join('\n'),
    evidence: { pid: s ? s.pid : 0, n: q.n, sec: q.sec, stalls: rows },
  };
}
/** watch.suspend 사건 1건을 받아 세고, 기준을 넘으면 알림. 반환 = 센 것인지 */
function onSuspend(ev) {
  const from = Number(ev && ev.from_ms), to = Number(ev && ev.to_ms); if (!(to > from)) return false;
  if (!spans.some(s => s.from <= from && (!s.to || s.to >= to))) return false; // 도우미가 없던 동안의 멈춤은 세지 않음
  stalls = stalls.filter(s => s.to > to - 24 * HOUR).concat([{ from, to }]); spans = spans.filter(s => !s.to || s.to > to - 24 * HOUR);
  if (stallStat(to).n < NOTE_MIN) return true;
  try {
    const w = getWatch(); const t = noteText(to);
    const old = w.list(200).find(x => x.sig === NOTE_SIG && to - (x.ms || 0) < NOTE_GAP_MS);
    if (old) w.update(old.id, Object.assign({ count: (old.count || 1) + 1, lastMs: to }, t));
    else w.raise('R19', Object.assign({ notice: true, dedupeNotice: true, ruleName: 'PC 멈춤', sig: NOTE_SIG }, t));
  } catch (e) { errlog.note('orch-awake', 'note', e); }
  return true;
}

/** 개선안 20261213170859_SELF(R588): VMW 여러 화면 작업, 화면 체인 실행 수. 반환 { jobs, chains }
 *  job-runner 는 이 프로세스에 이미 올라온 때만 읽음(엔진 프로세스에서 새로 올리지 않음). 체인 = orch-state snapshot().chains(사건 기록 기준, 두 프로세스 공통) */
function workNow() {
  let jobs = 0, chains = 0;
  try { const id = require.resolve('./job-runner'); const jr = require.cache[id] && require.cache[id].exports; if (jr && typeof jr.running === 'function') jobs = jr.running().filter(s => !s || !s.status || s.status === 'running' || s.status === 'pausing').length; } catch (e) { errlog.note('orch-awake', 'jobs', e); }
  try { const sn = require('./orch-state').snapshot(); chains = Array.isArray(sn && sn.chains) ? sn.chains.length : 0; } catch (e) { errlog.note('orch-awake', 'chains', e); }
  return { jobs, chains };
}
let getWork = workNow;

/** 지금 깨어 있기가 필요한지. 반환 { on, why } */
function wanted() {
  const c = getCfg() || {};
  if (process.platform !== 'win32') return { on: false, why: 'Windows 아님' };
  if (c.batchKeepAwake === false) return { on: false, why: '설정 꺼짐(orch.batchKeepAwake false)' };
  if (c.enabled === false) return { on: false, why: 'VMO 꺼짐' };
  // R588: 작업 실행 판정은 자동 반영 꺼짐, BATCH JOB 멈춤, AI 한도보다 앞. 끝남, 멈춤, 오류는 30초 sync 가 해제(job-runner 에 해제 코드 없음)
  let wk = { jobs: 0, chains: 0 }; try { wk = getWork() || wk; } catch (e) { errlog.note('orch-awake', 'work', e); }
  if (wk.jobs > 0 || wk.chains > 0) return { on: true, why: `작업 실행 중(VMW 작업 ${wk.jobs || 0}개, 화면 체인 ${wk.chains || 0}개)` };
  if (c.selfAutoApply === false) return { on: false, why: '자동 반영 꺼짐' };
  let st = null; try { st = getState(); } catch (e) { errlog.note('orch-awake', 'state', e); st = null; }
  if (!st || !st.phase) return { on: false, why: 'BATCH JOB 없음' };
  if (st.paused) return { on: false, why: 'BATCH JOB 멈춤' };
  if (st.phase === 'done' || st.phase === 'closed') return { on: false, why: 'BATCH JOB 끝남' };
  let lim = false; try { lim = !!aiStop(); } catch { lim = false; }
  if (lim) return { on: false, why: 'AI 한도 멈춤' };
  return { on: true, why: `BATCH JOB ${st.id || ''} ${st.phase} 진행 중`.replace(/\s+/g, ' ').trim() };
}

function start() {
  if (helper) return true;
  try {
    const enc = Buffer.from(helperScript(process.pid), 'utf16le').toString('base64');
    const ch = cp.spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-EncodedCommand', enc], { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore'] });
    ch.on('error', e => { errlog.note('orch-awake', 'spawn', e); if (helper === ch) helper = null; });
    ch.on('exit', () => { endSpan(ch.pid); if (helper === ch) helper = null; });
    helper = ch; if (ch.pid) spans.push({ pid: ch.pid, from: Date.now(), to: 0 }); return true;
  } catch (e) { errlog.note('orch-awake', 'start', e); helper = null; return false; }
}
function stop() {
  const ch = helper; helper = null; if (!ch) return; endSpan(ch.pid);
  try { cp.spawn('taskkill', ['/pid', String(ch.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); } catch (e) { errlog.note('orch-awake', 'stop', e); }
}
/** 상태를 맞춤. 반환 { on, why, pid } */
function sync() {
  const w = wanted();
  if (w.on) start(); else stop();
  if (w.on !== last.on || w.why !== last.why) { last = { on: w.on, why: w.why, at: Date.now() }; if (onChange) { try { onChange(w); } catch (e) { errlog.note('orch-awake', 'onChange', e); } } }
  return { on: w.on, why: w.why, pid: helper ? helper.pid : 0 };
}
/** o = { cfg: () => harness orch, state: () => BATCH JOB 상태, work?: () => { jobs, chains }, aiStop?: () => bool, onChange?: fn({on,why}), watch?: () => orch-watch, events?: orch-events, timer?: false } */
function init(o) {
  o = o || {}; if (typeof o.cfg === 'function') getCfg = o.cfg; if (typeof o.state === 'function') getState = o.state; if (typeof o.aiStop === 'function') aiStop = o.aiStop; onChange = o.onChange || null;
  if (typeof o.watch === 'function') getWatch = o.watch;
  getWork = typeof o.work === 'function' ? o.work : workNow; // 시험용 = { jobs, chains } 를 돌려주는 함수
  if (offEv) { offEv(); offEv = null; }
  if (o.events || o.timer !== false) { try { offEv = (o.events || require('./orch-events')).on(ev => { if (ev && ev.type === 'watch.suspend') onSuspend(ev); }); } catch (e) { errlog.note('orch-awake', 'events', e); } }
  if (timer) { clearInterval(timer); timer = null; }
  if (o.timer !== false) { timer = setInterval(sync, CHECK_MS); if (timer.unref) timer.unref(); setTimeout(sync, 5000); }
}
function dispose() { if (timer) { clearInterval(timer); timer = null; } if (offEv) { offEv(); offEv = null; } stop(); }
function status() { return { on: !!helper, pid: helper ? helper.pid : 0, why: last.why, since: last.at, stalls: stallStat() }; }

module.exports = { init, dispose, sync, status, wanted, workNow, helperScript, stallStat, _stop: stop };
