// 2026-12-03 사용자 지시 "Extension Host 멈춤 해소 4번": 확장 메인 스레드 멈춤을 기록하고, 멈춘 동안 돌던 VM 작업 이름을 같이 남긴다.
//   배경 = 12-03 22:30:19~22:41:09 VM 30초 타이머가 650초 돌지 못했는데 VS Code 가 그 구간 CPU 프로파일을 남기지 않아 어느 작업이 막았는지 가르지 못함.
//   방법 = 1초 타이머 지연. 지연이 blockMs(기본 2,000ms) 이상이면 1건. 작업 이름 = begin/end 로 표시한 VM 작업 중 그 구간에 돌던 것(시작, 끝 시각 포함)
//   + 같은 시각 VS Code 가 저장한 exthost-*.cpuprofile(임시 폴더, 멈춘 뒤 60초 안 저장분) 경로.
//   기록 = .vibe/orch/host_block.jsonl(한 줄 1건, VMO 엔진 쪽은 host_block_engine.jsonl) + events.jsonl type host.block. 기록은 멈춤이 끝나고 30초 뒤 1번(프로파일 저장을 기다림)
//   2026-12-12 개선안 20261212192224_VISION: 프로파일이 있으면 worker 가 host-lag-prof.js 로 상위 함수 5개를 읽어 top 칸에 넣은 뒤 기록함
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }

const REG = global.__vmHostLag || (global.__vmHostLag = { timer: null, seq: 0, active: new Map(), recent: [], last: 0, opts: {}, blocks: 0 });
const TICK_MS = 1000; const KEEP_MS = 15 * 60000;

/** 작업 시작 표시. 반환 = 끝낼 때 넘길 번호 */
function begin(name) { const id = ++REG.seq; REG.active.set(id, { name: String(name || '').slice(0, 120), t0: Date.now() }); return id; }
/** 작업 끝 표시 */
function end(id) {
  const a = REG.active.get(id); if (!a) return; REG.active.delete(id);
  const t1 = Date.now(); REG.recent.push({ name: a.name, t0: a.t0, t1 });
  const cut = t1 - KEEP_MS; while (REG.recent.length && (REG.recent[0].t1 < cut || REG.recent.length > 400)) REG.recent.shift();
}
/** fn 을 작업 이름으로 감싸 실행(동기, Promise 모두) */
function wrap(name, fn) {
  const id = begin(name); let r;
  try { r = fn(); } catch (e) { end(id); throw e; }
  if (r && typeof r.then === 'function') return r.then(v => { end(id); return v; }, e => { end(id); throw e; });
  end(id); return r;
}
/** from~to 구간에 돌던 작업(끝난 것 + 아직 도는 것) */
function tasksIn(from, to) {
  const out = [];
  for (const r of REG.recent) if (r.t1 >= from && r.t0 <= to) out.push({ name: r.name, t0: r.t0, t1: r.t1, ms: r.t1 - r.t0 });
  for (const a of REG.active.values()) if (a.t0 <= to) out.push({ name: a.name, t0: a.t0, t1: 0, ms: to - a.t0, running: true });
  return out.sort((a, b) => b.ms - a.ms).slice(0, 20);
}
/** VS Code 가 멈춘 확장 프로세스를 프로파일해 임시 폴더에 둔 파일 중 from 뒤 to+60초 안 저장분 */
function profilesNear(from, to) {
  const dir = REG.opts.tmpDir || os.tmpdir(); const out = [];
  let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents) { if (!e.isFile() || !/^exthost-.*\.cpuprofile$/.test(e.name)) continue; try { const m = fs.statSync(path.join(dir, e.name)).mtimeMs; if (m >= from && m <= to + 60000) out.push({ file: path.join(dir, e.name), mtimeMs: m }); } catch { /* 지워짐 */ } }
  return out.sort((a, b) => a.mtimeMs - b.mtimeMs).slice(0, 5);
}
/** 멈춤 기록 파일 이름. 확장 = host_block.jsonl, 엔진 = host_block_engine.jsonl */
const fileOf = proc => (proc === 'engine' ? 'host_block_engine.jsonl' : 'host_block.jsonl');
const loc = ms => (orchEv && orchEv.nowLocal ? orchEv.nowLocal(ms) : new Date(ms).toISOString());
// 개선안 20261212192224_VISION: 프로파일 상위 함수 5개(top)를 worker(offthread.js 'hostlag')에서 읽어 기록에 넣음.
//   worker 꺼짐, 시간 초과, 50MB 넘음 = top 빈 배열 + topWhy 사유로 종전대로 기록. 같은 프로파일 묶음은 1번만 요청(REG.topCache)
const PROF_MAX_MB = 50; const PROF_TIMEOUT_MS = 60000;
/** worker 로 읽을 수 없는 사유(없으면 '') */
function profOff() {
  if (REG.opts.profTop === false) return '끔(profTop false)';
  let ot = null; try { ot = require('./offthread'); } catch { ot = null; }
  return ot && ot.enabled() ? '' : 'worker 꺼짐';
}
function profTop(files) {
  const ot = require('./offthread');
  const ck = files.join('|'); REG.topCache = REG.topCache || new Map();
  if (REG.topCache.has(ck)) return REG.topCache.get(ck);
  const pr = ot.call('hostlag', { module: 'host-lag-prof.js', fn: 'topOf', args: [files, { n: 5, maxMB: PROF_MAX_MB }] }, { timeoutMs: PROF_TIMEOUT_MS })
    .then(r => ({ top: (r && r.top) || [], why: (r && r.why) || '' }), e => { REG.topCache.delete(ck); return { top: [], why: `worker 실패 ${String(e.message || e).slice(0, 80)}` }; });
  if (REG.topCache.size >= 50) REG.topCache.delete(REG.topCache.keys().next().value);
  REG.topCache.set(ck, pr); return pr;
}
/** 기다리는 기록(top 읽는 중)이 끝날 때까지(시험용) */
const flush = () => Promise.resolve(REG.pending || null);
function record(b) {
  REG.blocks++;
  // 개선안 20261209222154_SELF: proc = 'ext'(확장 실행 프로세스) 또는 'engine'(vmo-engine.js). exthost 프로파일은 확장 쪽 멈춤만 해당
  const proc = REG.opts.proc || 'ext';
  const rec = { at: loc(b.from), from: loc(b.from), to: loc(b.to), ms: b.ms, tasks: b.tasks.map(t => ({ name: t.name, ms: t.ms, start: loc(t.t0).slice(11, 19), end: t.t1 ? loc(t.t1).slice(11, 19) : '', running: !!t.running })), profiles: proc === 'ext' ? profilesNear(b.from, b.to).map(p => p.file) : [], pid: process.pid, proc };
  if (!rec.profiles.length) return write(rec);
  // worker 꺼짐 = 종전처럼 바로(동기) 기록
  const off = profOff(); if (off) { rec.top = []; rec.topWhy = off; return write(rec); }
  const opts = REG.opts;
  const pr = profTop(rec.profiles).then(r => { rec.top = r.top; if (!r.top.length) rec.topWhy = r.why || '확장 소스 함수 표본 없음'; return write(rec, opts); });
  REG.pending = pr; return rec;
}
function write(rec, opts) {
  const O = opts || REG.opts;
  // 개선안 20261205150557_VISION: 엔진 멈춤은 별도 파일(host_block_engine.jsonl). host_block.jsonl 은 확장 쪽 멈춤만 남아 일별 집계가 확장 응답만 셈
  try { const vd = O.vibeDir || (O.paths ? O.paths().vibeDir : ''); if (vd) { const f = path.join(vd, 'orch', fileOf(rec.proc)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify(rec) + '\n', 'utf8'); } } catch (e) { errlog.note('host-lag', 'record', e); }
  const t0 = rec.top && rec.top[0];
  try { if (orchEv && O.emit !== false) orchEv.emit('host.block', Object.assign({ blockMs: rec.ms, from: rec.from, to: rec.to, tasks: rec.tasks.slice(0, 5).map(t => `${t.name} ${t.ms}ms`), profiles: rec.profiles.length }, t0 ? { topFn: `${t0.fn} ${t0.file}:${t0.line} ${t0.pct}%` } : {}, rec.topWhy ? { topWhy: rec.topWhy } : {})); } catch { /* 기록 실패는 판정에 영향 없음 */ }
  if (O.onBlock) { try { O.onBlock(rec); } catch { /* 구독자 오류 무시 */ } }
  return rec;
}
function tick() {
  const now = Date.now(); const gap = now - REG.last - TICK_MS; const from = REG.last + TICK_MS; REG.last = now;
  if (gap < (REG.opts.blockMs || 2000)) return null;
  const b = { from, to: now, ms: gap, tasks: tasksIn(from, now) };
  const t = setTimeout(() => record(b), REG.opts.recordDelayMs != null ? REG.opts.recordDelayMs : 30000); if (t.unref) t.unref();
  return b;
}
/** o = { paths() 또는 vibeDir, blockMs, recordDelayMs, tmpDir, emit, onBlock, proc('ext' 기본, 'engine') } */
function start(o) { stop(); REG.opts = o || {}; REG.last = Date.now(); REG.timer = setInterval(tick, TICK_MS); if (REG.timer.unref) REG.timer.unref(); return true; }
function stop() { if (REG.timer) { clearInterval(REG.timer); REG.timer = null; } }
function status() { return { on: !!REG.timer, active: REG.active.size, recent: REG.recent.length, blocks: REG.blocks }; }
module.exports = { begin, end, wrap, start, stop, status, tasksIn, profilesNear, fileOf, _tick: tick, _record: record, _flush: flush };
