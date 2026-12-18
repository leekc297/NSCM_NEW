// 확장 멈춤 중 서버 응답 확인(2026-12-12 개선안 20261211215102_REVIEW)
//   · 이벤트 루프가 멈춰 늦게 처리된 시간 초과 = lag, 포트 상태와 since 유지 · 지연 없이 난 시간 초과 = listen
//   8080 연결을 시험 서버로 돌려 실제 포트는 건드리지 않음. 5초 주기 측정은 끄고 pollOnce 만 부름
//   사용: node test/t_server_probe_lag.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const net = require('net'); const http = require('http');
const vs = new Proxy({}, { get: (t, k) => k === 'window' ? { createStatusBarItem: () => ({ show() { }, hide() { }, dispose() { } }) } : k === 'StatusBarAlignment' ? { Left: 1, Right: 2 } : new Proxy(function () { }, { get: () => function () { } }) });
let testPort = 0; let deadPort = 0; const to = p => (Number(p) === 8080 ? testPort : deadPort);
// connLag: 연결 단계 시간 초과를 걸고 곧바로 이벤트 루프를 막아 시간 초과가 늦게 처리되게 함(2026-12-16 개선안 20261212143721_SELF)
let connLag = 0;
const fakeSock = () => { const EE = require('events'); const e = new EE(); e.setTimeout = (ms, cb) => { setTimeout(cb, ms); const b = connLag; connLag = 0; block(b); }; e.destroy = () => { }; return e; };
const netX = Object.assign({}, net, { connect: o => (connLag && Number(o.port) === 8080) ? fakeSock() : net.connect(Object.assign({}, o, { port: to(o.port) })) });
const httpX = Object.assign({}, http, { get: (o, cb) => http.get(Object.assign({}, o, { port: to(o.port), agent: false }), cb) });
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const svcFile = path.join(dir, 'server-service.js');
const orig = Module._load;
Module._load = function (r, parent, ...a) {
  if (r === 'vscode') return vs;
  if (parent && parent.filename === svcFile) { if (r === 'net') return netX; if (r === 'http') return httpX; }
  return orig.call(this, r, parent, ...a);
};
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'probelag-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const block = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));
let mode = 'ok'; let blockMs = 0;
const srv = http.createServer((q, r) => { if (mode === 'ok') { r.end('ok'); return; } if (blockMs) { const ms = blockMs; blockMs = 0; setTimeout(() => block(ms), 50); } });
(async () => {
  testPort = await listen(srv);
  const tmp = net.createServer(); deadPort = await listen(tmp); await new Promise(r => tmp.close(r));
  const ss = require(svcFile); let posts = 0; ss.subscribe(m => { if (m.type === 'serverState') posts++; });
  const st = () => ss.stateList().find(x => x.port === 8080) || {};
  const si = global.setInterval; global.setInterval = () => null; try { ss.init({ root, vibeDir }); } finally { global.setInterval = si; }
  // 2026-12-18 개선안 20261217012523_INC: 연결 단계 'lag' 로 요청이 시험 서버에 닿기 전에 끝난 회차(blockMs 가 6000 으로 남음)는 판정하지 않고 2번까지 다시 잼.
  //   미실행 회차도 state, since, posts 가 그대로인지 확인함. 2번 다 미실행이면 뒤 chk 의 blockMs === 0 조건이 FAIL 로 잡음
  const lagPoll = async () => { const b = st(); const p0 = posts; for (let i = 0; ; i++) { await ss.pollOnce(); if (blockMs !== 6000 || i >= 2) return; const s = st();
    console.log(`지연 장면 미실행, 다시 잼(${i + 1}/2) blockMs=${blockMs} posts +${posts - p0} since ${b.since} → ${s.since}`);
    if (!(s.state === b.state && s.since === b.since && posts === p0)) chk('미실행 회차 상태 유지', false, `state ${b.state} → ${s.state}`); } };
  const why = (since0, p0) => { const s = st(); return `blockMs=${blockMs} posts +${posts - p0} since ${since0} → ${s.since} ${JSON.stringify(s)}`; };
  await ss.pollOnce(); const up = st(); chk('응답 있음 = up', up.state === 'up', JSON.stringify(up));
  mode = 'hang'; blockMs = 6000; let n = posts; await lagPoll(); let s = st();
  chk('지연 시간 초과 = lag, 상태 유지', blockMs === 0 && s.state === 'up' && s.since === up.since && posts === n, why(up.since, n));
  n = posts; await ss.pollOnce(); const ls = st();
  chk('지연 없는 시간 초과 = listen', ls.state === 'listen' && posts === n + 1, JSON.stringify(ls));
  blockMs = 6000; n = posts; await lagPoll(); s = st();
  chk('listen 중 지연 시간 초과 = listen 과 since 유지', blockMs === 0 && s.state === 'listen' && s.since === ls.since, why(ls.since, n));
  mode = 'ok'; await ss.pollOnce(); const rc = st(); chk('응답 회복 = up', rc.state === 'up');
  connLag = 4000; n = posts; await ss.pollOnce(); s = st();
  chk('연결 단계 지연 시간 초과 = lag, 상태 유지', connLag === 0 && s.state === 'up' && s.since === rc.since && posts === n, JSON.stringify(s));
  srv.closeAllConnections(); srv.close();
  try { ss.dispose(false); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
