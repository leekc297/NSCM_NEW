// 2026-11-19 VMO P2: 서버 서비스 — BE·FE·AS-IS IIS 서버 프로세스를 창이 아닌 확장 호스트가 소유한다.
//   종전: 서버를 띄운 Workbench 창의 procs 에 들어가 그 창을 닫으면 서버도 종료됐고, BE/FE Log 는 그 창에만 나왔다.
//   지금: ① 서버 출력은 파이프 대신 로그 파일(.vibe/logs/<시각>_<이름>.log)로 보내고 그 파일을 이어 읽는다
//           → 창을 닫거나 VS Code 창을 다시 로드해도 서버가 죽지 않고(.vibe/orch/servers.json 으로 다시 붙는다) 로그가 이어진다
//         ② 로그는 최근 BUF_MAX 줄을 보관하고 구독한 창 전부에 보낸다(나중에 연 창도 보관분을 받는다)
//         ③ server_guard.py 가 띄운 서버 로그(Doc/e2e/logs/_server_<port>.log)도 같은 창에 보인다
//         ④ 포트 연결 + HTTP 응답으로 상태를 POLL_MS 마다 재고 상태 표시줄 항목(BE · FE)에 항상 표시한다
//   보호 프로세스(VPN 등 PROTECTED_PROC)는 종료하지 않는다 — 종전 규칙 그대로.
'use strict';
const vscode = require('vscode');
const cp = require('./proc-registry').cp('server-service', { keep: true });
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const net = require('net');
const http = require('http');
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const BUF_MAX = 5000;
const POLL_MS = 5000;
const TAIL_MS = 700;
const HEALTH = { 8080: '/user/login', 5173: '/' };          // tools/Harness/verify/server_guard.py URL 과 같은 경로
const LABEL = { 8080: 'BE', 5173: 'FE', 8086: 'AS-IS IIS' };
// 2026-12-12 개선안 20261204105007_SELF: BE, FE 포트 = 팩 계약 값(orch-dict.js pack.bePort, pack.fePort). 위 8080, 5173 은 팩이나 포트 값이 없을 때 쓰는 기본값, init 이 루트를 정한 뒤 applyPorts 가 바꿈
let BE_PORT = 8080, FE_PORT = 5173, portGen = 0;   // portGen = 포트가 바뀐 횟수. 예전 포트로 돌던 측정은 값이 달라지면 멈춤(pollNow)
const BAR_PORTS = [BE_PORT, FE_PORT];

const logs = {};                 // stream → [{text, cls}]
const subs = new Set();          // fn(msg)
const servers = new Map();       // name → { name, port, stream, child|null, pid, logF, t0, ready, attached, stopTail }
const states = {};               // port → { port, label, state('up'|'listen'|'down'), since, owner('vm'|'external'|''), name, bootSec }
const bars = {};                 // port → StatusBarItem
const guardTail = {};            // port → stop()
let root = '', vibeDir = '', pollTimer = null, started = false, polling = false;

const two = n => String(n).padStart(2, '0');
const stampFile = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`; };
const hhmmss = ms => { const d = new Date(ms || Date.now()); return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
function evt(type, data) { try { if (orchEv && vibeDir) { orchEv.init(vibeDir); orchEv.emit(type, data); } } catch { } }
function applyPorts(r) {
  const val = (k, d) => { try { const n = Number(require('./orch-dict').pack[k](r)); return Number.isInteger(n) && n > 0 && n < 65536 ? n : d; } catch (ex) { errlog.note('server-service', `pack ${k}`, ex); return d; } };
  const be = val('bePort', 8080), fe = val('fePort', 5173);
  if (be === BE_PORT && fe === FE_PORT) return;
  const beUrl = HEALTH[BE_PORT], feUrl = HEALTH[FE_PORT];
  for (const p of [BE_PORT, FE_PORT]) { delete HEALTH[p]; delete LABEL[p]; }
  for (const p of [BE_PORT, FE_PORT, be, fe]) delete states[p];   // 예전 프로젝트 포트는 상태 목록에서 뺌
  BE_PORT = be; FE_PORT = fe; portGen++;
  HEALTH[fe] = feUrl; LABEL[fe] = 'FE'; HEALTH[be] = beUrl; LABEL[be] = 'BE';
  BAR_PORTS.splice(0, BAR_PORTS.length, ...new Set([be, fe]));
}
const streamOf = (port, name) => (Number(port) === BE_PORT || /\bBE\b/i.test(name || '') ? 'be' : Number(port) === FE_PORT || /\bFE\b/i.test(name || '') ? 'fe' : 'svc');

// ── 포트 점유자 · 종료 (workbench.js 에서 옮김 — 1.7.9 · 1.8.1) ──
function portOwnerInfo(port) {
  try {
    if (process.platform === 'win32') {
      const ns = cp.execSync(`netstat -ano -p tcp | findstr /R /C:":${port} .*LISTENING"`, { encoding: 'utf8', windowsHide: true, timeout: 8000 });
      const m = /LISTENING\s+(\d+)\s*$/m.exec(ns); if (!m) return null;
      const pid = Number(m[1]); let name = '';
      try { const tl = cp.execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, { encoding: 'utf8', windowsHide: true, timeout: 8000 }); name = (tl.split(',')[0] || '').replace(/"/g, '').trim(); } catch { }
      return { pid, name: name || 'PID' };
    }
    const o = cp.execSync(`lsof -iTCP:${port} -sTCP:LISTEN -P -n | tail -n +2`, { encoding: 'utf8', timeout: 8000 }).trim();
    if (!o) return null; const f = o.split(/\s+/); return { pid: Number(f[1]), name: f[0] };
  } catch { return null; }
}
function portOwner(port) { const i = portOwnerInfo(port); return i ? `${i.name} ${i.pid}` : ''; }
// 종료 금지 프로세스 — VPN/보안 에이전트(종료 시 사내망 끊김: F5FltSrv) · 시스템
const PROTECTED_PROC = /^(F5FltSrv|f5fpclientW|BIGIPEdge|svchost|System|lsass|csrss|wininit|services|explorer|Code|vpnagent|vpnui|GlobalProtect|PanGPS|NordVPN|openvpn)/i;
function killTree(pid) {
  if (!pid) return false;
  try {
    if (process.platform === 'win32') {
      const r = cp.spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
      if (r.status === 0) return true;
      const ps = `Get-CimInstance Win32_Process | Where-Object { $_.ParentProcessId -eq ${pid} } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Stop-Process -Id ${pid} -Force -ErrorAction Stop`;
      const r2 = cp.spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', windowsHide: true, timeout: 20000 });
      return r2.status === 0;
    }
    try { process.kill(-pid, 'SIGTERM'); } catch { process.kill(pid, 'SIGTERM'); } return true;
  } catch { return false; }
}
function pidAlive(pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === 'EPERM'); } }

// ── 구독 · 로그 보관 ──
function post(m) { for (const fn of subs) { try { fn(m); } catch (ex) { errlog.note('server-service', 'post', ex); } } }
function out(stream, text, cls) {
  const b = logs[stream] || (logs[stream] = []);
  b.push({ text: String(text), cls: cls || '' }); if (b.length > BUF_MAX) b.splice(0, b.length - BUF_MAX);
  post({ type: 'out', stream, text: String(text), cls: cls || '' });
}
/** fn(msg) — msg: {type:'out',stream('be'|'fe'|'svc'),text,cls} | {type:'server',name,ok,sec,state} | {type:'serverState',states} */
function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function snapshot(stream) { return (logs[stream] || []).slice(); }
const portRank = p => { const i = BAR_PORTS.indexOf(p); return i >= 0 ? i : 100 + p; };   // BE · FE 먼저, 나머지는 포트 순
function stateList() { return Object.keys(states).map(Number).sort((a, b) => portRank(a) - portRank(b)).map(p => Object.assign({}, states[p])); }

// ── 파일 이어 읽기 ──
function tailFile(file, onLine, fromBytes, opt) {
  let pos = fromBytes == null ? 0 : fromBytes; let buf = ''; let stopped = false; let busy = false; const maxLag = opt && opt.maxLag ? opt.maxLag : 0; let dropFirst = !!(opt && opt.skipPartial && pos > 0); // 중간부터 읽으면 첫 줄은 잘린 줄
  const tick = () => {
    if (stopped || busy) return; busy = true;
    fs.stat(file, (e, st) => {
      if (e || stopped) { busy = false; return; }
      if (st.size < pos) {                                     // 파일이 새로 만들어짐
        // 2026-11-26 개선안 20261126164445_VISION_2: logpipe.js 가 상한에서 <로그>_partN.log 로 옮긴 경우 = 그 part 의 안 읽은 뒷부분을 마저 읽고 새 파일 처음부터
        let drained = false;
        try { const ps = require('./logpipe').partsOf(file); const last = ps[ps.length - 1]; if (last) { const fd = fs.openSync(last.f, 'r'); try { const sz = fs.fstatSync(fd).size; if (sz >= pos) { const b2 = Buffer.alloc(Math.min(sz - pos, 8 * 1048576)); const n2 = b2.length ? fs.readSync(fd, b2, 0, b2.length, pos) : 0; buf += b2.slice(0, n2).toString('utf8'); drained = true; } } finally { fs.closeSync(fd); } } } catch { /* part 없음 = 처음부터 */ }
        if (drained) { const lines = buf.split(/\r?\n/); buf = lines.pop(); for (const ln of lines) { try { onLine(ln); } catch (ex) { errlog.note('server-service', 'tailLine', ex); } } } else buf = '';
        pos = 0;
      }
      if (st.size === pos) { busy = false; return; }
      if (maxLag && st.size - pos > maxLag) { const skip = st.size - pos - Math.floor(maxLag / 4); try { onLine(`… 로그가 빠르게 쌓여 ${(skip / 1048576).toFixed(1)} MB 건너뜀(원문 ${path.basename(file)})`); } catch { /* 표시 실패 무시 */ } pos += skip; buf = ''; } // 2026-11-20: BE 파일 로그가 시간당 1GB 넘게 쌓일 때 화면이 밀리지 않게
      const len = Math.min(st.size - pos, 512 * 1024); const b = Buffer.alloc(len);
      fs.open(file, 'r', (e2, fd) => {
        if (e2) { busy = false; return; }
        fs.read(fd, b, 0, len, pos, (e3, n) => {
          fs.close(fd, () => { });
          if (!e3 && n > 0) { pos += n; buf += b.slice(0, n).toString('utf8'); if (dropFirst) { const k = buf.indexOf(String.fromCharCode(10)); if (k < 0) { busy = false; return; } buf = buf.slice(k + 1); dropFirst = false; } const lines = buf.split(/\r?\n/); buf = lines.pop(); for (const ln of lines) { try { onLine(ln); } catch (ex) { errlog.note('server-service', 'tailLine', ex); } } }
          busy = false;
        });
      });
    });
  };
  const timer = setInterval(tick, TAIL_MS); tick();
  return { stop: () => { stopped = true; clearInterval(timer); if (buf) { try { onLine(buf); } catch (ex) { errlog.note('server-service', 'tailLine', ex); } buf = ''; } }, flush: tick };
}

// ── 다시 붙기용 등록부 ──
const regFile = () => (vibeDir ? path.join(vibeDir, 'orch', 'servers.json') : '');
function saveReg() {
  try { const f = regFile(); if (!f) return; fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify([...servers.values()].map(s => ({ name: s.name, port: s.port, pid: s.pid, logF: s.logF, t0: s.t0, ready: !!s.ready })), null, 2), 'utf8'); } catch { }
}
function reattach() {
  let reg = []; try { reg = JSON.parse(fs.readFileSync(regFile(), 'utf8')); } catch { reg = []; }
  for (const r of reg) {
    if (!r || !r.name || servers.has(r.name) || !r.logF || !fs.existsSync(r.logF)) continue;
    const listening = r.port ? !!portOwnerInfo(r.port) : pidAlive(r.pid);
    if (!listening) continue;
    const stream = streamOf(r.port, r.name); let size = 0; try { size = fs.statSync(r.logF).size; } catch { }
    const from = Math.max(0, size - 64 * 1024); let first = from > 0;
    const s = { name: r.name, port: r.port, stream, child: null, pid: r.pid, logF: r.logF, t0: r.t0 || Date.now(), ready: true, attached: true };
    out(stream, `↺ ${r.name} 다시 붙음. 이 창을 다시 로드하기 전에 띄운 서버(로그 ${path.relative(root, r.logF)})\n`, 'cmd');
    const tl = tailFile(r.logF, ln => { if (first) { first = false; return; } out(stream, ln + '\n'); }, from);
    s.stopTail = tl.stop; servers.set(r.name, s);
  }
  saveReg();
}

// ── 상태 측정(포트 연결 + HTTP 응답) ──
// 2026-12-16 개선안 20261212143721_SELF: 연결 단계도 httpAlive 와 같이 늦게 처리된 시간 초과는 'lag'(확장 멈춤 중 5173 down 41건 중 34건이 멈춤 중이거나 멈춤 뒤 2초 안)
/** 반환 true(연결) | false(거절, 지연 없는 시간 초과) | 'lag'(이벤트 루프 지연으로 판정 못 함) */
function tcpOpen(port, host, ms) {
  return new Promise(res => { let done = false; const t0 = Date.now(); const fin = v => { if (done) return; done = true; try { sk.destroy(); } catch { } res(v); };
    const sk = net.connect({ port, host }); sk.setTimeout(ms, () => fin(Date.now() - t0 > ms + LAG_MS ? 'lag' : false)); sk.once('connect', () => fin(true)); sk.once('error', () => fin(false)); });
}
// 2026-12-12 개선안 20261211215102_REVIEW: 확장 호스트가 멈춘 동안 시간 제한이 지나면 서버가 응답했어도 시간 초과로 처리됨(12-04 ~ 12-11 8080 응답 없음 60초 초과 30건 중 29건이 멈춤 중 시작).
//   시간 초과를 처리한 시각이 시작 + ms + LAG_MS 를 넘으면 'lag' 를 돌려주고, pollNow 는 그 포트 상태와 since 를 그대로 두고 다음 회차에 다시 잼
const LAG_MS = 2000;
/** 반환 true(응답) | false(응답 없음) | 'lag'(이벤트 루프 지연으로 판정 못 함) */
function httpAlive(port, host, pth, ms) {
  return new Promise(res => { let done = false; const t0 = Date.now(); const fin = v => { if (done) return; done = true; res(v); };
    try { const rq = http.get({ host, port, path: pth, timeout: ms }, r => { r.resume(); fin(true); }); rq.on('timeout', () => { const late = Date.now() - t0 > ms + LAG_MS; try { rq.destroy(); } catch { } fin(late ? 'lag' : false); }); rq.on('error', () => fin(false)); } catch { fin(false); } });
}
async function probe(port) {
  for (const host of ['127.0.0.1', '::1']) {
    const op = await tcpOpen(port, host, 1500); if (op === 'lag') return 'lag'; if (!op) continue;
    if (!HEALTH[port]) return 'up';
    const r = await httpAlive(port, host, HEALTH[port], 3000); return r === 'lag' ? 'lag' : r ? 'up' : 'listen';
  }
  return 'down';
}
function ownerOf(port) { for (const s of servers.values()) if (Number(s.port) === Number(port)) return s; return null; }
function paintBar(port) {
  const b = bars[port]; const st = states[port]; if (!b || !st) return;
  const icon = st.state === 'up' ? '$(pass-filled)' : st.state === 'listen' ? '$(warning)' : '$(circle-slash)';
  b.text = `${icon} ${st.label} ${port}`;
  b.color = st.state === 'up' ? new vscode.ThemeColor('testing.iconPassed') : st.state === 'listen' ? new vscode.ThemeColor('editorWarning.foreground') : new vscode.ThemeColor('disabledForeground');
  const word = st.state === 'up' ? '응답 있음' : st.state === 'listen' ? '포트만 열림(HTTP 응답 없음)' : '꺼짐';
  b.tooltip = `${st.label} 포트 ${port}: ${word} · ${hhmmss(st.since)} 부터${st.owner ? ` · ${st.owner === 'vm' ? 'VM 이 띄움' : 'VM 밖에서 띄움'}` : ''}\n클릭 = VMO 창 ${st.label} Log`;
  b.show();
}
// 2026-11-19 23:5x 정정: 측정 중에 다시 부르면 바로 돌아가 옛 상태를 남겼다(서버 종료 직후 상태가 up 으로 남음 · 시험 t_server_service.js '종료 뒤 상태 down' 실패, 사건 20261119_235353_R12_ALL).
//   지금은 진행 중인 측정이 끝나기를 기다린 뒤 새로 한 번 잰다. 같은 때 기다린 호출은 그 한 번을 함께 쓴다
let pollP = null;
async function pollOnce() {
  if (pollP) { try { await pollP; } catch { } if (pollP) return pollP; }
  pollP = pollNow().finally(() => { pollP = null; }); return pollP;
}
async function pollNow() {
  polling = true;
  try {
    const ports = [...new Set([...BAR_PORTS, ...[...servers.values()].map(s => Number(s.port)).filter(Boolean), ...Object.keys(states).map(Number)])];
    let changed = false; const gen = portGen;
    for (const port of ports) {
      const now = await probe(port); if (gen !== portGen) return; if (now === 'lag') continue; const own = ownerOf(port);
      const prev = states[port];
      const owner = now === 'down' ? '' : own ? 'vm' : 'external';
      if (!prev || prev.state !== now || prev.owner !== owner) {
        states[port] = { port, label: LABEL[port] || `포트 ${port}`, state: now, since: Date.now(), owner, name: own ? own.name : '', bootSec: prev && prev.bootSec != null && now !== 'down' ? prev.bootSec : null };
        changed = true;
        if (prev) evt('server.state', { port, name: own ? own.name : '', state: now, prev: prev.state, owner, source: 'poll' });
      }
      paintBar(port);
    }
    if (changed) post({ type: 'serverState', states: stateList() });
  } catch (ex) { errlog.note('server-service', 'poll', ex); } finally { polling = false; }
}

// ── server_guard.py 가 띄운 서버 로그 ──
// 2026-11-20 사용자 지적 'NSCM 실행 후 조회를 하였는데 FE, BE LOG 에 아무것도 찍히지 않음': VM 밖(server_guard, 터미널)에서 띄운 BE 의 화면 출력은 _server_8080.log 에 오지 않았다
//   (실측 11:33: _server_8080.log = 기동 머리줄 1줄뿐 · BE 는 nscm-be/logs/nscm.log 에 같은 내용을 씀, logback-spring.xml local = CONSOLE + FILE) → VM 이 띄운 BE 가 아니면 BE 파일 로그를 지금 끝에서부터 따라 읽는다
// 2026-12-18 개선안 20261217230657_SELF: BE 파일 로그 = 팩 beLogDir(root)/팩 logFile(없으면 nscm.log). 팩 값을 못 읽으면 orch-dict 기본값(nscm-be/logs)
function beAppLog() {
  let dir = 'nscm-be/logs', file = 'nscm.log';
  try { const pk = require('./orch-dict').pack; dir = pk.beLogDir(root) || dir; const lf = typeof pk.beLogFile === 'function' ? pk.beLogFile(root) : null; if (typeof lf === 'string' && lf) file = lf; } catch (ex) { errlog.note('server-service', 'beLogDir', ex); }
  return path.resolve(root || '', dir, file);
}
const BE_APP_LOG = () => beAppLog();
// 2026-12-18 개선안 20261217230657_SELF: 서버 로그 폴더 = vibe-ctx resolve 의 e2eOutDir/logs. 해석 실패면 종전 Doc/e2e
const E2E_DEF = 'Doc/e2e'; // 해석 실패 때 쓰는 NSCM 기본값(orch-dict NSCM_VAL 과 같은 쓰임)
let e2eAt = { root: null, dir: '' };
function e2eOutDir() {
  if (e2eAt.root === root && e2eAt.dir) return e2eAt.dir;
  let d = ''; try { d = require('./vibe-ctx').resolve({ cfg: { projectRoot: root }, env: {} }).e2eOutDir || ''; } catch (ex) { errlog.note('server-service', 'e2eOutDir', ex); d = ''; }
  if (!d) d = path.join(root || '', E2E_DEF);
  e2eAt = { root, dir: d }; return d;
}
// 2026-11-20 사용자 지시 'BE LOG, FE LOG 는 켜고/꺼는 버턴 ... BE LOG 는 양이 많아서 필요할때만': 꺼 둔 로그는 VM 밖 서버 로그 파일을 읽지 않는다(자원 아낌).
//   켜면 최근 RECENT_BYTES 부터 다시 읽는다. 기본 BE · FE 모두 꺼짐(VMO 창이 저장한 값으로 setLogOn). VM 이 띄운 서버 출력은 VMO 창에 보낼 때 거른다(workbench.js)
const RECENT_BYTES = 256 * 1024;
const logOn = { be: false, fe: false }; // 2026-11-20 사용자 지시: FE 도 기본 꺼짐
function stopExt(port) { for (const k of [port, `${port}app`]) if (guardTail[k]) { try { guardTail[k](); } catch { /* 이미 멈춤 */ } delete guardTail[k]; } }
function setLogOn(stream, on) { if (!Object.prototype.hasOwnProperty.call(logOn, stream)) return false; logOn[stream] = !!on; const port = stream === 'be' ? BE_PORT : FE_PORT; stopExt(port); if (on && root) watchGuardLogs(true); return true; }
function watchGuardLogs(recent) {
  for (const port of BAR_PORTS) {
    if (guardTail[port]) continue;
    const stream = streamOf(port, ''); if (logOn[stream] === false) continue;
    const f = path.join(e2eOutDir(), 'logs', `_server_${port}.log`);
    const from = file => { let s = 0; try { s = fs.statSync(file).size; } catch { return 0; } return recent ? Math.max(0, s - RECENT_BYTES) : s; };
    const appLog = port === BE_PORT && fs.existsSync(BE_APP_LOG());
    const tl = tailFile(f, ln => { if (ownerOf(port)) return; if (appLog && !/^====/.test(ln)) return; out(stream, ln + '\n'); }, from(f), { skipPartial: !!recent });   // VM 이 띄운 서버가 있으면 그 로그만 보인다 · BE 파일 로그를 읽으면 server_guard 기동 머리줄(====)만
    guardTail[port] = tl.stop;
    if (appLog) {
      const at = tailFile(BE_APP_LOG(), ln => { if (ownerOf(port)) return; out(stream, ln + '\n'); }, from(BE_APP_LOG()), { maxLag: 8 * 1048576, skipPartial: !!recent });
      guardTail[`${port}app`] = at.stop;
    }
  }
}

// ── 2026-11-26 개선안 20261126164445_VISION_2: VM 이 띄운 서버(NSCM_BE, NSCM_FE) 출력 로그 크기 상한 ──
//   근거: .vibe/logs/2026-11-23T11-24-48_NSCM_BE.log 50,192,232,252바이트(11-26 17:0x 측정, 기동 1회 출력 전체가 1개 파일), 같은 원인 로그 삭제 개선안 4회.
//   종전: 서버가 로그 파일 핸들(append)을 직접 받아 씀. 변경: 중계기 logpipe.js 가 서버를 띄우고 출력을 받아 로그 파일에 씀.
//   쓴 바이트가 harness.json orch.serverLogMaxMB 를 넘으면 중계기가 파일을 닫고 <로그>_partN.log 로 이름을 바꾼 뒤 같은 이름으로 새로 엶(중계기만 파일을 쥐어 줄 빠짐 없음).
//   _part 파일은 orch.serverLogKeep 개만 남기고 오래된 것부터 지움. 중계기는 VM 과 따로 도는 프로세스라 창을 다시 로드해도 서버와 함께 남음(종전 cmd 자식과 같음).
//   serverLogMaxMB 0 이거나 logpipe.js 가 없으면 종전 방식. 새로 띄우는 서버부터 적용, 이미 있는 로그 파일은 건드리지 않음
//   (2026-11-26 처음 만든 '복사 뒤 비우기' 방식은 시험 t_spawn_logcap 6회 중 2회 1~3줄 누락으로 버림)
const LOGPIPE = path.join(__dirname, 'logpipe.js');
function logCapCfg() {
  let o = {}; try { o = (require('./vibe-ctx').readHarnessOf(root).orch) || {}; } catch { o = {}; }
  const mb = Number(o.serverLogMaxMB); const keep = Number(o.serverLogKeep); const kd = Number(o.logKeepDays); // 2026-12-02 사용자 지시 '날짜별로 나누고 오래된 건 지우기': 보관 일수(기본 7, 0 = 일수 기준 끔)
  return { maxBytes: (Number.isFinite(mb) && mb > 0 ? mb : 200) * 1048576, keep: Number.isFinite(keep) && keep >= 1 ? Math.floor(keep) : 5, keepDays: Number.isFinite(kd) && kd >= 0 ? kd : 7, off: mb === 0 };
}
/** 서버 기동 명령. 상한을 쓰면 { cmd: 실행 파일, args: [logpipe.js, 로그, 상한, 개수, '--', 'cmd /c <명령>'], env, pipe: true } */
function serverSpawnArgs(itCmd, logF, cfgOver) {
  const c = cfgOver || logCapCfg();
  if (c.off || !fs.existsSync(LOGPIPE)) return { cmd: 'cmd', args: ['/c', itCmd], pipe: false };
  return { cmd: process.execPath, args: [LOGPIPE, logF, String(c.maxBytes), String(c.keep), '--', `cmd /c ${itCmd}`], env: { ELECTRON_RUN_AS_NODE: '1', LOGPIPE_KEEP_DAYS: String(c.keepDays != null ? c.keepDays : 7) }, pipe: true }; // VS Code 안에서 process.execPath = Code.exe → node 로 실행
}

// ── 기동 ──
/** it = quick.json 서버 항목(cmd · ready · port · readyTimeoutSec · hint) · say(text, cls) = 요청한 창의 Task Log 출력(없어도 됨)
 *  반환 Promise<{ok, sec, msg, timeout?}> — 기동 완료·실패·시간 초과 때 한 번 */
function start(p, it, cwd, name, say) {
  init(p);
  say = typeof say === 'function' ? say : () => { };
  const stream = streamOf(it.port, name);
  const t0 = Date.now(); let ready = false; let timer = null; const tail = [];
  const re = it.ready ? new RegExp(it.ready) : null;
  let settle = null; const result = new Promise(r => { settle = r; });
  const logDir = path.join(p.vibeDir, 'logs'); fs.mkdirSync(logDir, { recursive: true });
  const logF = path.join(logDir, `${stampFile()}_${String(name || 'server').replace(/[^\w.-]/g, '_')}.log`);
  let fd = null; try { fd = fs.openSync(logF, 'a'); } catch (e) { say(`${name} 로그 파일을 열 수 없음: ${e.message}\n`, 'bad'); return Promise.resolve({ ok: false, sec: 0, msg: '로그 파일 열기 실패' }); }
  out(stream, `▶ ${name}\n  $ cmd /c ${it.cmd}\n`, 'cmd');
  let child;
  const sa = serverSpawnArgs(it.cmd, logF); // 2026-11-26 개선안 20261126164445_VISION_2: 로그 크기 상한 = 중계기 logpipe.js(출력은 중계기가 로그에 씀, 중계기 자신의 출력은 같은 로그 파일)
  try { child = sa.pipe ? cp.spawn(sa.cmd, sa.args, { cwd, shell: false, env: Object.assign({}, process.env, sa.env), stdio: ['ignore', 'ignore', fd], windowsHide: true })
    : cp.spawn('cmd', ['/c', it.cmd], { cwd, shell: process.platform === 'win32', env: Object.assign({}, process.env), stdio: ['ignore', fd, fd], windowsHide: true }); }
  catch (e) { try { fs.closeSync(fd); } catch { } out(stream, `${name} 실행 실패: ${e.message}\n`, 'bad'); return Promise.resolve({ ok: false, sec: 0, msg: e.message }); }
  try { fs.closeSync(fd); } catch { }
  const s = { name, port: it.port || null, stream, child, pid: child.pid, logF, t0, ready: false, attached: false };
  servers.set(name, s); saveReg();
  evt('proc.start', { screen: '', label: name, stream, childPid: child.pid || null, log: path.relative(p.root, logF), cmd: String(it.cmd).slice(0, 400), server: true });
  const done = (ok, msg) => {
    if (ready) return; ready = true; if (timer) clearTimeout(timer);
    const sec = Math.round((Date.now() - t0) / 1000); try { settle({ ok, sec, msg }); } catch (ex) { errlog.note('server-service', 'settle', ex); }
    out(stream, `${name} ${msg} (${sec}s)${it.hint ? ', ' + it.hint.split(' · ')[0] : ''}\n`, ok ? 'ok' : 'bad');
    post({ type: 'server', name, ok, sec });
    evt('server.state', { name, port: it.port || null, state: ok ? 'ready' : 'failed', ms_boot: Date.now() - t0, msg: String(msg || '').slice(0, 300), source: 'start' });
    if (ok) { s.ready = true; saveReg(); if (it.port) { const pv = states[it.port] || {}; states[it.port] = Object.assign({ port: it.port, label: LABEL[it.port] || `포트 ${it.port}`, state: 'listen', since: Date.now(), owner: 'vm', name }, pv, { bootSec: sec, owner: 'vm', name }); } pollOnce(); }
    // 기동 완료 알림 = 웹뷰 note(post type 'server') 한 경로만(R142). VS Code 알림은 실패 경고만 남김
    if (!ok) Promise.resolve(vscode.window.showWarningMessage(`VibeManager ${name} ${String(msg).split('\n')[0]}`, 'Log 보기')).then(a => { if (a) vscode.commands.executeCommand('vibeManager.openOrchestra', stream === 'be' ? 'belog' : stream === 'fe' ? 'felog' : 'board'); }, () => { });
  };
  const onLine = ln => {
    out(stream, ln + '\n');
    tail.push(ln); if (tail.length > 8) tail.shift();
    if (!ready && re && re.test(ln)) done(true, '기동 완료');
    if (!ready && /Port \d+ was already in use|Address already in use|EADDRINUSE/.test(ln)) done(false, `기동 실패: 포트 ${it.port || ''} 사용 중`);
    if (!ready && /is not recognized as an internal or external command|cannot find the path|could not find or load main class/i.test(ln)) done(false, `기동 실패, 명령 실행 불가: ${ln.trim().slice(0, 120)}`);
  };
  const tl = tailFile(logF, onLine, 0); s.stopTail = tl.stop;
  const to = Number(it.readyTimeoutSec || 0);
  if (to > 0 && re) timer = setTimeout(() => {
    if (ready) return;
    if (it.port && portOwner(it.port)) { done(true, `포트 ${it.port} LISTEN 확인(완료 로그는 미출력)`); return; }
    out(stream, `${name} ${to}초 안에 완료 로그('${it.ready}')가 보이지 않습니다\n`, 'warn');
    try { settle({ ok: false, sec: to, msg: '시간 초과(완료 로그·포트 미확인)', timeout: true }); } catch (ex) { errlog.note('server-service', 'settle', ex); }
  }, to * 1000);
  child.on('error', e => { out(stream, `spawn 실패: ${e.message}\n`, 'bad'); });
  child.on('close', code => {
    setTimeout(() => {                                            // 로그 파일의 남은 줄을 마저 읽은 뒤 정리
      try { tl.stop(); } catch { }
      servers.delete(name); saveReg();
      out(stream, `■ ${name} 종료 exit ${code}, 로그 ${path.relative(p.root, logF)}\n`, ready && s.ready ? 'warn' : 'bad');
      evt('proc.end', { screen: '', label: name, stream, childPid: s.pid || null, exit: code, ms_run: Date.now() - t0, server: true, log: path.relative(p.root, logF), why: '', sig: '' });
      if (!ready) done(false, `기동 실패: exit ${code}${tail.length ? '\n   ' + tail.filter(x => x.trim()).slice(-4).join('\n   ') : ''}`);
      else { post({ type: 'server', name, state: 'stopped', sec: Math.round((Date.now() - t0) / 1000) }); evt('server.state', { name, port: it.port || null, state: 'exited', exit: code, ms_up: Date.now() - t0, source: 'start' }); }
      pollOnce();
    }, TAIL_MS + 200);
  });
  return result;
}

// ── 종료(Finish) — ① 포트 점유 프로세스 트리 종료 ② VM 이 띄운 같은 이름 프로세스 트리 종료 ③ 포트 해제까지 최대 20초 ──
async function stop(p, it, name, say) {
  init(p);
  const stream = streamOf(it.port, name);
  const t0 = Date.now(); const expect = new RegExp(`^(${it.expectProc || 'java|node|cmd|powershell|pwsh'})(\\.exe)?$`, 'i');
  let acted = false;
  const occ = it.port ? portOwnerInfo(it.port) : null;
  if (occ) {
    if (PROTECTED_PROC.test(occ.name)) { out(stream, `${name} 종료 중단: 포트 ${it.port} 점유 프로세스 ${occ.name}(${occ.pid}) 는 보호 대상(VPN/시스템). 수동 확인 필요.\n`, 'bad'); vscode.window.showErrorMessage(`VibeManager ${name}: 포트 ${it.port} 점유자 ${occ.name} 는 종료 금지 대상입니다.`); return { ok: false, why: 'protected' }; }
    if (!expect.test(occ.name)) { out(stream, `${name} 종료 보류. 포트 ${it.port} 점유 프로세스가 예상(${it.expectProc || 'java|node'})과 다름: ${occ.name}(${occ.pid}). 직접 확인 후 종료하세요.\n`, 'warn'); vscode.window.showWarningMessage(`VibeManager ${name}: 포트 ${it.port} 점유자 ${occ.name}(${occ.pid}) 가 예상 프로세스와 달라 종료하지 않았습니다.`); return { ok: false, why: 'unexpected' }; }
    out(stream, `⏹ ${name} 종료: 포트 ${it.port} 점유 ${occ.name}(${occ.pid}) 트리 종료 ${killTree(occ.pid) ? '요청됨' : '실패(권한?)'}\n`, 'warn'); acted = true;
  }
  for (const s of [...servers.values()]) {
    const same = s.name === name || (it.port && Number(s.port) === Number(it.port));
    if (!same || !s.pid) continue;
    if (!pidAlive(s.pid)) { if (s.attached) { try { s.stopTail && s.stopTail(); } catch { } servers.delete(s.name); saveReg(); } continue; }
    const ok = killTree(s.pid); out(stream, `⏹ ${s.name} VM 프로세스(PID ${s.pid}) 트리 종료 ${ok ? '요청됨' : '실패, 권한 확인'}\n`, 'warn'); acted = true;
    if (s.attached) { try { s.stopTail && s.stopTail(); } catch { } servers.delete(s.name); saveReg(); }
  }
  if (!acted) { out(stream, `ℹ ${name} 실행 중 아님. 포트 ${it.port || '-'} 비어 있음\n`, 'ok'); post({ type: 'server', name, state: 'stopped', sec: 0 }); pollOnce(); return { ok: true, why: 'not-running' }; }
  let freed = !it.port;
  for (let i = 0; it.port && i < 20; i++) { await new Promise(r => setTimeout(r, 1000)); if (!portOwnerInfo(it.port)) { freed = true; break; } }
  const sec = Math.round((Date.now() - t0) / 1000);
  if (freed) { out(stream, `${name} 종료 완료 (${sec}s)${it.port ? `, 포트 ${it.port} 해제` : ''}\n`, 'ok'); post({ type: 'server', name, state: 'stopped', sec }); }   // 종료 완료 알림 = 웹뷰 note 한 경로만(R142)
  else { const still = portOwnerInfo(it.port); out(stream, `${name} 종료 요청 후 ${sec}s, 포트 ${it.port} 아직 점유: ${still ? still.name + ' ' + still.pid : '?'}\n`, 'bad'); vscode.window.showWarningMessage(`VibeManager ${name}: 포트 ${it.port} 가 아직 점유 중입니다 (${still ? still.name + ' ' + still.pid : '?'}).`); }
  evt('server.state', { name, port: it.port || null, state: freed ? 'stopped' : 'stop-failed', ms_stop: Date.now() - t0, source: 'stop' });
  pollOnce();
  return { ok: freed, sec };
}

/** E2E 선행 — ports 가 LISTEN 이 아니면 serverItems(quick.json kind terminal · port) 로 기동하고 기다린다. 반환 true = 전부 LISTEN */
async function ensure(p, ports, serverItems, resolveCwd, say) {
  init(p);
  say = typeof say === 'function' ? say : () => { };
  ports = ports && ports.length ? ports : [BE_PORT, FE_PORT];
  const label = pt => (LABEL[pt] ? `${LABEL[pt]} ${pt}` : `포트 ${pt}`);
  const need = ports.filter(pt => !portOwnerInfo(pt));
  if (!need.length) { say(`🔌 선행 확인: ${ports.map(label).join(' · ')} 기동 중(LISTEN)\n`, 'ok'); return true; }
  say(`🔌 선행 확인: ${need.map(label).join(' · ')} 미기동 → 먼저 기동합니다(완료까지 대기)\n`, 'warn');
  const waitPort = (pt, sec) => new Promise(res => { const t1 = Date.now(); const tick = () => { if (portOwnerInfo(pt)) return res(true); if (Date.now() - t1 > sec * 1000) return res(false); setTimeout(tick, 2000); }; tick(); });
  const jobs = need.map(pt => {
    const it = (serverItems || []).find(x => x.kind === 'terminal' && Number(x.port) === pt);
    if (!it) { say(`${label(pt)} 기동 항목(kind terminal · port ${pt})이 quick.json 에 없습니다\n`, 'bad'); return Promise.resolve(false); }
    const name = it.name || it.label; const cwd = resolveCwd(it);
    if (!fs.existsSync(cwd)) { say(`${name} 폴더 없음: ${cwd}\n`, 'bad'); return Promise.resolve(false); }
    if (servers.has(name)) { say(`⏳ ${name} 이미 기동 중. 포트 ${pt} 가 열릴 때까지 대기\n`, 'warn'); return waitPort(pt, Number(it.readyTimeoutSec || 300)); }
    return start(p, it, cwd, name, say).then(r => (r && r.ok) || !!portOwnerInfo(pt));
  });
  const rs = await Promise.all(jobs);
  for (const pt of need) if (!portOwnerInfo(pt)) await waitPort(pt, 10);
  const missing = ports.filter(pt => !portOwnerInfo(pt));
  if (rs.every(Boolean) && !missing.length) { say(`선행 완료: ${ports.map(label).join(' · ')} LISTEN\n`, 'ok'); return true; }
  say(`선행 실패: ${missing.map(label).join(' · ') || '기동 실패'} (VMO 창 BE Log / FE Log 확인) → E2E 를 실행하지 않습니다\n`, 'bad');
  try { vscode.window.showWarningMessage(`VibeManager E2E 선행 실패: ${missing.map(label).join(' · ') || '서버 기동 실패'} (VMO 창 BE/FE Log 확인)`); } catch { }
  return false;
}

function isRunning(name) { return servers.has(name); }

/** 확장 활성화 때 1회(여러 번 불러도 됨). p = paths() — root · vibeDir 필요. ctx = ExtensionContext(상태 표시줄 등록용, 없어도 됨) */
function init(p, ctx) {
  if (p && p.root && !root) { root = p.root; vibeDir = p.vibeDir || path.join(p.root, '.vibe'); }
  if (!root || started) return;
  started = true;
  applyPorts(root);
  try {
    let prio = 49;
    for (const port of BAR_PORTS) {
      const b = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, prio--);
      b.command = { command: 'vibeManager.openOrchestra', title: 'VibeManager VMO', arguments: [port === BE_PORT ? 'belog' : 'felog'] };
      b.text = `$(sync~spin) ${LABEL[port]} ${port}`; b.show(); bars[port] = b;
      if (ctx && ctx.subscriptions) ctx.subscriptions.push(b);
    }
  } catch (ex) { errlog.note('server-service', 'init', ex); }
  try { reattach(); } catch (ex) { errlog.note('server-service', 'reattach', ex); }
  try { watchGuardLogs(); } catch (ex) { errlog.note('server-service', 'watchGuardLogs', ex); }
  pollOnce(); pollTimer = setInterval(pollOnce, POLL_MS);
  if (ctx && ctx.subscriptions) ctx.subscriptions.push({ dispose: () => dispose(false) });
}
/** killServers = true 면 VM 이 띄운 서버도 종료(설정 vibeManager.orch.stopServersOnExit). 기본은 서버를 남긴다 */
function dispose(killServers) {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  for (const k of Object.keys(guardTail)) { try { guardTail[k](); } catch { } delete guardTail[k]; }
  for (const s of servers.values()) { try { s.stopTail && s.stopTail(); } catch { } if (killServers && s.pid) killTree(s.pid); }
  if (killServers) { servers.clear(); saveReg(); }
  // 다시 init 할 때 새 루트로 시작하고 상태 표시줄 항목이 쌓이지 않게 비움(2026-12-03 개선안 20261202190357_SELF)
  for (const k of Object.keys(bars)) { try { bars[k].dispose(); } catch { } delete bars[k]; }
  root = ''; vibeDir = '';
  started = false;
}

module.exports = { logCapCfg, serverSpawnArgs, _tailFile: tailFile, setLogOn, logOnState: () => Object.assign({}, logOn), init, dispose, start, stop, ensure, subscribe, snapshot, stateList, isRunning, pollOnce, portOwnerInfo, portOwner, killTree, PROTECTED_PROC, streamOf };
