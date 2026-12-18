// 2026-12-09 개선안 20261209222154_SELF(개념 문서 .vibe/orch/vision/concept_20261209_L4_useraxis_extHostBlock.md 단계 2): VMO 엔진 별도 프로세스.
//   배경 = 12-09 00:00~04:29 확장 실행 프로세스 멈춤 기록(host_block.jsonl) 중 '자가진단 S1' 68건, '자가진단 S2' 46건. 자가진단이 확장 메인 스레드 타이머에서 돎.
//   방법 = node 자식 프로세스 1개(이 파일을 --vmo-engine-child 로 fork)를 두고 IPC 로 이 폴더 모듈의 함수를 부름. 요청 형식은 offthread.js 와 같음.
//   켜기 = extension.js 가 설정 vibeManager.orch.engineProcess(기본 false)를 읽어 enable(). 꺼져 있으면 call 은 거절하고 부르는 쪽이 같은 프로세스에서 돌림.
//   엔진 안에서는 host-lag.js 를 proc 'engine' 으로 켜서 엔진 멈춤을 host_block_engine.jsonl 에 남김(확장 쪽 host_block.jsonl 과 나눔, 개선안 20261205150557_VISION).
//   개선안 20261205150557_VISION 단계 3: 엔진 대상 = 자가진단 S1~S17 중 확장 메모리 상태를 쓰는 S7, S8 을 뺀 15개(orch-selfcheck.js ENGINE_CHECKS), 작업 이력 취합(orch-history.js collect).
//   시간 초과, 엔진 종료 = 그 엔진에 걸린 호출만 거절(호출마다 엔진을 기록). 다음 호출이 새 엔진을 띄움.
'use strict';
const path = require('path');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }

const CHILD_FLAG = '--vmo-engine-child';
const IS_CHILD = require.main === module && process.argv.includes(CHILD_FLAG);

// ── 확장 쪽 ──
// 모듈을 다시 읽어도 엔진을 두 벌 띄우지 않도록 프로세스 전역에 둔다
const REG = global.__vmoEngine || (global.__vmoEngine = { on: false, eng: null, starts: 0, calls: 0, seq: 0, lastFail: '' });
// 개선안 20261217110854_SELF: 반영 세대. applySynced 가 .js 를 복사하면 올림. 시작 세대가 지금보다 작은 엔진은 일이 없을 때 새로 띄움(엔진 안 부분 다시 읽기 대신)
if (REG.gen == null) { REG.gen = 0; REG.genFiles = []; REG.swaps = 0; }
const plain = o => JSON.parse(JSON.stringify(o || {}));

/** 켜기, 끄기. 반환 = 켜졌는지. 끄면 엔진을 끝냄 */
function enable(on) { REG.on = on === true; if (!REG.on) stop(); return REG.on; }
const enabled = () => !!REG.on;

// 개선안 20261215235709_INC: code 가 있으면 거절 오류에 붙임(stop = 'ENGINE_STOPPED'). 부르는 쪽이 창 종료로 끝낸 거절을 VM 오류로 남기지 않음
const STOP_CODE = 'ENGINE_STOPPED';
function failAll(e, why, code) { for (const w of e.wait.values()) { clearTimeout(w.t); const err = new Error(why); if (code) err.code = code; w.reject(err); } e.wait.clear(); }
// 기다리는 호출이 있으면 자식과 IPC 가 프로세스를 붙잡음(ref), 없으면 놓음(unref). 시험 프로세스가 엔진 때문에 끝나지 않는 일을 막음
function idle(e) { try { if (e.wait.size) { e.child.ref(); if (e.child.channel) e.child.channel.ref(); } else { e.child.unref(); if (e.child.channel) e.child.channel.unref(); } } catch { /* 끝난 엔진 */ } }
function engine() {
  if (REG.eng && REG.eng.alive) return REG.eng;
  const cp = require('./proc-registry').cp('vmo-engine');
  const child = cp.fork(__filename, [CHILD_FLAG], { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const e = { child, pid: child.pid, alive: true, wait: new Map(), startedMs: Date.now(), gen: REG.gen, scan: false }; REG.starts++;
  child.on('message', m => {
    if (m && typeof m.scan === 'boolean') e.scan = m.scan; // 엔진 안 S16, S17 스캔 진행 여부(응답마다 갱신)
    if (!m || m.id == null) return; const q = e.wait.get(m.id); if (!q) return;
    e.wait.delete(m.id); clearTimeout(q.t); idle(e);
    if (m.ok) q.resolve(m.value); else q.reject(new Error(m.error || '엔진 오류'));
  });
  child.on('error', err => { errlog.note('vmo-engine', 'child error', err); e.alive = false; failAll(e, `엔진 오류: ${err.message}`); if (REG.eng === e) REG.eng = null; });
  child.on('exit', code => { e.alive = false; failAll(e, `엔진 종료 code ${code}`); if (REG.eng === e) REG.eng = null; });
  idle(e); REG.eng = e; return e;
}
/**
 * 엔진에서 모듈 함수를 부른다. spec = { module: 'orch-selfcheck.js', fn: '_runLocal', args: [], init?: { paths, opts } }
 * o = { timeoutMs(기본 600초) }. 시간이 넘으면 그 엔진을 끝내고 거절한다
 */
function call(spec, o) {
  o = o || {};
  if (!enabled()) return Promise.reject(new Error('VMO 엔진 꺼짐(vibeManager.orch.engineProcess false)'));
  swapIfOld();
  let e; try { e = engine(); } catch (err) { REG.lastFail = err.message; return Promise.reject(err); }
  return new Promise((resolve, reject) => {
    const id = ++REG.seq; REG.calls++; const ms = o.timeoutMs || 600000;
    const t = setTimeout(() => { e.wait.delete(id); idle(e); REG.lastFail = `시간 초과 ${Math.round(ms / 1000)}초`; reject(new Error(`VMO 엔진 시간 초과 ${Math.round(ms / 1000)}초`)); kill(e); }, ms);
    if (t.unref) t.unref();
    e.wait.set(id, { resolve, reject, t }); idle(e);
    try { e.child.send(Object.assign({ id }, plain(spec))); } catch (err) { e.wait.delete(id); clearTimeout(t); idle(e); reject(err); }
  });
}
function kill(e, why, code) {
  if (!e) return; e.alive = false; if (REG.eng === e) REG.eng = null; failAll(e, why || '엔진 멈춤', code);
  try { e.child.kill(); } catch { /* 이미 끝남 */ }
  try { if (e.pid) require('./proc-registry').killTree(e.pid, false); } catch { /* 이미 끝남 */ } // S2 시험 실행기 같은 손자 프로세스까지
}
/** 반영 세대를 올림. files = 복사한 .js. 반환 = { gen, oldGen } */
function bumpGen(files) {
  const js = [...new Set((files || []).map(x => path.basename(String(x))).filter(f => /\.js$/i.test(f)))];
  if (!js.length) return { gen: REG.gen, oldGen: REG.gen };
  const oldGen = REG.gen; REG.gen++; REG.genFiles = [...new Set([...(REG.genFiles || []), ...js])]; return { gen: REG.gen, oldGen };
}
/** 시작 세대가 지금 세대보다 작은 엔진을 끝냄. 기다리는 호출이 있거나 S16, S17 스캔 중이면 미룸. 반환 = 바꿨는지 */
function swapIfOld() {
  const e = REG.eng; if (!e || !e.alive || !(e.gen < REG.gen)) return false;
  if (e.wait.size || e.scan) return false;
  const ev = { gen: REG.gen, oldGen: e.gen, files: (REG.genFiles || []).slice(0, 50), pid: e.pid };
  REG.genFiles = []; REG.swaps++;
  kill(e, '엔진 세대 교체', STOP_CODE);
  try { require('./orch-events').emit('selfcheck.enginegen', ev); } catch (err) { errlog.note('vmo-engine', 'enginegen event', err); }
  return true;
}
/** 엔진을 끝냄(켜짐 상태는 그대로. 다음 호출이 새 엔진을 띄움) */
function stop() { kill(REG.eng, '엔진 끝냄(창 닫힘)', STOP_CODE); }
/** 엔진 pid 응답. 꺼져 있으면 거절 */
function ping() { return call({ module: 'vmo-engine.js', fn: '_childPing' }, { timeoutMs: 60000 }); }
/** 상태(상황판, 시험용) */
function status() { const e = REG.eng; return { on: enabled(), alive: !!(e && e.alive), pid: e && e.alive ? e.pid : 0, starts: REG.starts, calls: REG.calls, waiting: e ? e.wait.size : 0, startedMs: e ? e.startedMs : 0, lastFail: REG.lastFail, gen: REG.gen, engGen: e && e.alive ? e.gen : null, scan: !!(e && e.alive && e.scan), swaps: REG.swaps }; }

// ── 엔진 쪽 ──
let lagOn = false;
function _childPing() { return { pid: process.pid, ms: Date.now() }; }
function childMain() {
  // 개선안 20261217110854_SELF: 엔진은 시작 세대의 한 판 코드만 읽음. 반영 뒤에는 확장이 엔진을 새로 띄우므로 옛 판 검사(coldLoadWait)를 하지 않음
  const load = name => require(path.join(__dirname, path.basename(String(name || ''))));
  // S16, S17 스캔이 엔진 안에서 진행 중인지. 확장은 이 값이 참이면 세대 교체를 미룸
  const scanBusy = () => { const key = path.join(__dirname, 'orch-selfcheck.js'); const c = require.cache[key]; try { return !!(c && typeof c.exports._scanBusy === 'function' && c.exports._scanBusy()); } catch { return false; } };
  const pick = (m, fn) => { let obj = m; let f = m; for (const k of String(fn || '').split('.')) { obj = f; f = f ? f[k] : undefined; } return { obj, f }; };
  function initMod(m, init) { if (!init || typeof m.init !== 'function') return; const pv = init.paths || {}; m.init(Object.assign({}, init.opts || {}, { paths: () => Object.assign({}, pv) })); }
  function lag(init) {
    if (lagOn || !init || !init.paths || !init.paths.vibeDir) return; lagOn = true;
    // 단계 3: S5(오류 기록), 사건 기록 줄이 확장과 같은 파일을 쓰도록 오류 기록, 이벤트 모듈 폴더를 정함
    try { if (typeof errlog.init === 'function') errlog.init(init.paths.vibeDir); } catch (err) { errlog.note('vmo-engine', 'errlog init', err); }
    try { require('./orch-events').init(init.paths.vibeDir); } catch (err) { errlog.note('vmo-engine', 'events init', err); }
    // 자가진단이 읽는 모듈의 경로만 정함(타이머, 대기열 없음): S6, S9 = orch-history stats, S10 백업 정리, S15 = orch-improve(agent.paths() 로 개선안 폴더를 찾음)
    const pv = Object.assign({}, init.paths); const paths = () => Object.assign({}, pv);
    try { require('./orch-agent').setPaths(paths); } catch (err) { errlog.note('vmo-engine', 'agent paths', err); }
    // 개선안 20261217192806_INC: S13 감지기(시험 운영 판정)가 orch-watch.listAll() 로 사건 폴더를 읽음. 경로만 정함(감시 타이머 없음)
    try { require('./orch-watch').setPaths(init.paths); } catch (err) { errlog.note('vmo-engine', 'watch paths', err); }
    try { const h = require('./orch-history'); h.init({ paths, timer: false, inEngine: true }); } catch (err) { errlog.note('vmo-engine', 'history init', err); }
    try { require('./host-lag').start({ vibeDir: init.paths.vibeDir, proc: 'engine', emit: false }); } catch (err) { errlog.note('vmo-engine', 'host-lag', err); }
  }
  // 요청은 1건씩(앞 요청이 끝난 뒤 다음 요청)
  let chain = Promise.resolve();
  process.on('message', msg => { chain = chain.then(() => handle(msg)); });
  process.on('disconnect', () => process.exit(0)); // 확장 프로세스가 끝나면 엔진도 끝남
  async function handle(msg) {
    const id = msg && msg.id;
    try {
      lag(msg.init);
      const m = msg.module === 'vmo-engine.js' ? module.exports : load(msg.module); if (msg.module !== 'vmo-engine.js') initMod(m, msg.init);
      const { obj, f } = pick(m, msg.fn); if (typeof f !== 'function') throw new Error(`함수 없음 ${msg.module} ${msg.fn}`);
      const value = await f.apply(obj, msg.args || []);
      process.send({ id, ok: true, scan: scanBusy(), value: value === undefined ? null : JSON.parse(JSON.stringify(value)) });
    } catch (err) { try { process.send({ id, ok: false, scan: scanBusy(), error: String((err && err.stack) || err).slice(0, 2000) }); } catch { /* 연결 끊김 */ } }
  }
}

module.exports = { enable, enabled, call, ping, stop, status, plain, bumpGen, swapIfOld, _childPing, CHILD_FLAG, STOP_CODE };
if (IS_CHILD) childMain();
