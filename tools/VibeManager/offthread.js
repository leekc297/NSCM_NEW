// 2026-12-03 사용자 지시 "Extension Host 멈춤 해소 2~4번 즉시 반영": 무거운 파일 읽기를 확장 실행 프로세스 메인 스레드 밖(worker_threads)으로 옮긴다.
//   근거 = VS Code 가 멈출 때 저장한 CPU 프로파일 4개(12-03 20:18, 20:45, 21:20, 21:36) 중 3개에서 VM 이 96~99%를 씀.
//   공통 함수 = orch-usercheck.js pendingPrompts, promptSerialize(세션 기록 1,867개 3.4GB 를 statSync, readSync, JSON.parse).
//   같은 날 renderer.log 응답 없음 548회 합계 5,888초(14시~22시). VM 과 Claude Code 확장이 메인 스레드 하나를 같이 써서 VMA, Claude Code 창이 같이 멈춤.
//   켜기 = extension.js 활성화 때 enable(). 시험(node test/*.js)은 켜지 않아 종전처럼 같은 스레드에서 돈다.
//   worker 는 이름별 1개를 두고 다시 쓴다(모듈 안 캐시, 읽은 위치가 worker 안에 남음). 요청은 worker 안에서 들어온 순서대로 1건씩 돈다.
'use strict';
const path = require('path');
let Worker = null; try { ({ Worker } = require('worker_threads')); } catch { Worker = null; }
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }

// 모듈을 다시 읽어도(hotReload) worker 를 두 벌 띄우지 않도록 프로세스 전역에 둔다
const REG = global.__vmOffthread || (global.__vmOffthread = { on: false, pools: {} });
const WORKER_FILE = path.join(__dirname, 'offthread-worker.js');

/** 켜기, 끄기. 반환 = 켜졌는지 */
function enable(on) { REG.on = on !== false && !!Worker; if (!REG.on) stopAll(); return REG.on; }
const enabled = () => !!(REG.on && Worker);
/** 경로 객체를 worker 로 보낼 수 있는 값만 남김(함수 값은 빠짐) */
const plain = o => JSON.parse(JSON.stringify(o || {}));

function failAll(p, why) { for (const w of p.wait.values()) { clearTimeout(w.t); w.reject(new Error(why)); } p.wait.clear(); }
// 기다리는 호출이 있으면 worker 가 프로세스를 붙잡음(ref), 없으면 놓음(unref). 놓아 두면 응답을 기다리는 중에 node 가 끝남(2026-12-03 시험에서 확인)
function idle(p) { try { if (p.wait.size) p.w.ref(); else p.w.unref(); } catch { /* 끝난 worker */ } }
function pool(name) {
  const old = REG.pools[name]; if (old && old.alive) return old;
  const w = new Worker(WORKER_FILE);
  const p = { name, w, alive: true, seq: 0, wait: new Map(), startedMs: Date.now(), calls: 0 };
  w.on('message', m => {
    if (!m) return; const q = p.wait.get(m.id); if (!q) return;
    if (m.type === 'event') { if (q.onEvent) { try { q.onEvent(m.ev); } catch (e) { errlog.note('offthread', `${name} onEvent`, e); } } return; }
    p.wait.delete(m.id); clearTimeout(q.t); idle(p);
    if (m.ok) q.resolve(m.value); else q.reject(new Error(m.error || 'worker 오류'));
  });
  w.on('error', e => { errlog.note('offthread', `${name} worker error`, e); p.alive = false; failAll(p, `worker 오류: ${e.message}`); });
  w.on('exit', code => { p.alive = false; failAll(p, `worker 종료 code ${code}`); if (REG.pools[name] === p) delete REG.pools[name]; });
  idle(p);
  REG.pools[name] = p; return p;
}
/**
 * worker 에서 모듈 함수를 부른다. spec = { module: 'orch-usercheck.js', fn: 'a' 또는 'A.b', args: [], init?: { paths, opts }, pre?: [{ module, init }], events?: true }
 * o = { timeoutMs(기본 600초), onEvent(m) }. 시간이 넘으면 worker 를 끝내고 거절한다(다음 호출이 새 worker 를 띄움)
 */
function call(name, spec, o) {
  o = o || {};
  if (!enabled()) return Promise.reject(new Error('offthread 꺼짐'));
  let p; try { p = pool(name); } catch (e) { return Promise.reject(e); }
  return new Promise((resolve, reject) => {
    const id = ++p.seq; p.calls++;
    const t = setTimeout(() => { p.wait.delete(id); idle(p); reject(new Error(`worker ${name} 시간 초과 ${Math.round((o.timeoutMs || 600000) / 1000)}초`)); try { p.w.terminate(); } catch { /* 이미 끝남 */ } }, o.timeoutMs || 600000);
    if (t.unref) t.unref();
    p.wait.set(id, { resolve, reject, t, onEvent: o.onEvent || null }); idle(p);
    try { p.w.postMessage(Object.assign({ id }, spec)); } catch (e) { p.wait.delete(id); clearTimeout(t); reject(e); }
  });
}
function stop(name) { const p = REG.pools[name]; if (!p) return; delete REG.pools[name]; failAll(p, 'worker 멈춤'); try { p.w.terminate(); } catch { /* 이미 끝남 */ } }
function stopAll() { for (const n of Object.keys(REG.pools)) stop(n); }
/** 상태(상황판, 시험용): 이름별 살아 있음, 시작 시각, 호출 수, 대기 수 */
function status() { const out = {}; for (const [n, p] of Object.entries(REG.pools)) out[n] = { alive: p.alive, startedMs: p.startedMs, calls: p.calls, waiting: p.wait.size }; return { on: enabled(), pools: out }; }

module.exports = { enable, enabled, call, stop, stopAll, status, plain };
