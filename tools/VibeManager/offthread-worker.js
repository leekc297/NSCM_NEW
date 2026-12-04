// 2026-12-03 offthread.js 의 worker 본체. 메인 스레드에서 받은 { id, module, fn, args, init, pre, events } 대로 이 폴더 모듈의 함수를 불러 결과를 돌려준다.
//   init = { paths(경로 값), opts } → 모듈 init({ ...opts, paths: () => paths }) 를 부를 때마다 다시 부름(모듈 init 은 값만 받아 둠)
//   pre = 먼저 init 할 다른 모듈(orch-usercheck 가 쓰는 orch-history.redact 의 계정 가림 등)
//   events = 모듈 on(fn) 구독을 메인으로 넘김(작업 이력 취합 진행 표시)
'use strict';
const { parentPort } = require('worker_threads');
const path = require('path');

const subscribed = new Set(); let curId = 0;
function load(name) { return require(path.join(__dirname, path.basename(String(name || '')))); }
function initMod(m, init) { if (!init || typeof m.init !== 'function') return; const pv = init.paths || {}; m.init(Object.assign({}, init.opts || {}, { paths: () => Object.assign({}, pv) })); }
function pick(m, fn) { let obj = m; let f = m; for (const k of String(fn || '').split('.')) { obj = f; f = f ? f[k] : undefined; } return { obj, f }; }

// 요청은 1건씩(앞 요청이 await 중이어도 다음 요청을 시작하지 않음. 진행 event 가 요청 id 를 바꿔 달지 않게)
let chain = Promise.resolve();
parentPort.on('message', msg => { chain = chain.then(() => handle(msg)); });
async function handle(msg) {
  const id = msg && msg.id; curId = id;
  try {
    for (const pr of msg.pre || []) initMod(load(pr.module), pr.init);
    const m = load(msg.module); initMod(m, msg.init);
    if (msg.events && typeof m.on === 'function' && !subscribed.has(msg.module)) { subscribed.add(msg.module); m.on(ev => { try { parentPort.postMessage({ id: curId, type: 'event', ev: JSON.parse(JSON.stringify(ev)) }); } catch { /* 넘길 수 없는 값 */ } }); }
    const { obj, f } = pick(m, msg.fn); if (typeof f !== 'function') throw new Error(`함수 없음 ${msg.module} ${msg.fn}`);
    const value = await f.apply(obj, msg.args || []);
    parentPort.postMessage({ id, ok: true, value });
  } catch (e) { parentPort.postMessage({ id, ok: false, error: String((e && e.stack) || e).slice(0, 2000) }); }
}
