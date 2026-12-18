// proc-registry.js: VM 이 띄우는 하위 프로세스 원장과 공통 띄우기 (2026-12-02 사용자 지시 'VM 도 불필요한 메모리는 사용하지 않도록 구조', 플랜 Doc/VM_MEMORY_PLAN_20261202.md M2-1, M2-2, M2-4)
//   배경: 2026-12-02 14:58 측정에서 부모가 끝난 프로세스 88건(tail 83, db_orphan_sessions --watch 4 중복, fake.js 1, 사설 623MB)이 11-25 부터 남아 있었다.
//         VM 은 누가 무엇을 띄웠는지 기록이 없어 남은 프로세스가 VM 것인지 가릴 수 없었다.
//   쓰는 법: 각 파일의 require('child_process') 를 require('./proc-registry').cp('<파일 이름>') 로 바꾼다. 돌려주는 객체는 child_process 와 같은 함수를 가진다.
//            비동기(spawn, exec, execFile, fork)는 원장에 시작과 끝을 남긴다. 동기(spawnSync, execSync, execFileSync)는 끝난 뒤 돌아오므로 그대로 넘긴다.
//   원장: .vibe/orch/procs.jsonl. 줄 = { ev: start|end|kill, pid, ppid, mod, kind, cmd, keep, at, ms }. 4MB 넘으면 procs.1.jsonl 로 바꾸고 새로 씀
//   남겨 둘 프로세스(keep): 옵션 detached, 옵션 vmKeep, 또는 cp(mod, { keep: true }) 로 부른 모듈(서버, 장시간 재추출. 창을 다시 로드해도 이어 붙음)
//   정리: killAll() = keep 아닌 살아 있는 프로세스를 taskkill /T /F 로 끝냄. extension.js deactivate 맨 끝에서 sync 로 부름
//   예외: logpipe.js 는 확장 밖 별도 node 프로세스라 이 원장을 쓰지 않음(자기 자식을 신호 때 끝냄)
'use strict';
const raw = require('child_process');
const fs = require('fs');
const path = require('path');

const MAX_BYTES = 4 * 1024 * 1024;
const LIVE = new Map(); // pid → rec
let dir = '';

const two = n => String(n).padStart(2, '0');
function nowLocal(ms) { const d = new Date(ms == null ? Date.now() : ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; }
function init(vibeDir) { dir = vibeDir ? path.join(vibeDir, 'orch') : ''; return !!dir; }
function ledgerFile() { return dir ? path.join(dir, 'procs.jsonl') : ''; }
function write(o) {
  const f = ledgerFile(); if (!f) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
    try { if (fs.statSync(f).size > MAX_BYTES) fs.renameSync(f, path.join(dir, 'procs.1.jsonl')); } catch { /* 없음 */ }
    fs.appendFileSync(f, JSON.stringify(o) + '\n', 'utf8');
  } catch { /* 기록 실패는 본 작업을 멈추지 않음 */ }
}
const isOpts = x => x && typeof x === 'object' && !Array.isArray(x);
const optsOf = rest => rest.find(isOpts) || null;
function cmdText(c, rest) { const a = rest.find(Array.isArray); return (String(c) + (a ? ' ' + a.map(String).join(' ') : '')).replace(/\s+/g, ' ').slice(0, 300); }

function track(child, mod, kind, c, rest, modKeep) {
  if (!child || !child.pid) return child;
  const o = optsOf(rest); const keep = !!(modKeep || (o && (o.detached || o.vmKeep)));
  const run = (o && isOpts(o.vmRun)) ? o.vmRun : {}; // 개선안 20261214122329_SELF: 옵션 vmRun = { win, job, runId }(창 종류, 작업 ID, 실행 ID)
  const r = { pid: child.pid, ppid: process.pid, mod, kind, cmd: cmdText(c, rest), keep, ms: Date.now(), win: String(run.win || ''), job: String(run.job || ''), runId: String(run.runId || '') };
  LIVE.set(child.pid, r); write(Object.assign({ ev: 'start', at: nowLocal(r.ms) }, r));
  child.once('exit', (code, sig) => { LIVE.delete(child.pid); write({ ev: 'end', pid: child.pid, mod, at: nowLocal(), dur: Date.now() - r.ms, code, sig: sig || '', by: r.killedBy || '' }); });
  return child;
}

/** child_process 대신 쓰는 객체. mod = 부르는 파일 이름(원장 표시용), o.keep = 이 모듈 프로세스는 창 종료 때 남김 */
function cp(mod, o) {
  const keep = !!(o && o.keep); const w = Object.assign({}, raw);
  for (const k of ['spawn', 'exec', 'execFile', 'fork']) w[k] = (c, ...rest) => track(raw[k](c, ...rest), String(mod || '?'), k, c, rest, keep);
  return w;
}

function killTree(pid, sync) {
  const a = ['/pid', String(pid), '/T', '/F'];
  try {
    if (sync) return raw.spawnSync('taskkill', a, { windowsHide: true, timeout: 15000 }).status === 0;
    raw.spawn('taskkill', a, { windowsHide: true, stdio: 'ignore' }).on('error', () => { }); return true;
  } catch { return false; }
}
/** keep 아닌 살아 있는 프로세스를 끝냄. o.sync = 끝날 때까지 기다림(창 종료), o.why = 원장에 남길 사유, o.mod = 그 모듈 것만, o.job = 그 작업 ID 것만, o.runId = 그 실행 것만 */
function killAll(o) {
  o = o || {}; const done = [];
  for (const r of [...LIVE.values()]) {
    if (r.keep || (o.mod && r.mod !== o.mod) || (o.job && r.job !== String(o.job)) || (o.runId && r.runId !== String(o.runId))) continue;
    r.killedBy = o.why || 'killAll'; const ok = killTree(r.pid, !!o.sync);
    write({ ev: 'kill', pid: r.pid, mod: r.mod, at: nowLocal(), why: r.killedBy, ok, job: r.job, runId: r.runId }); done.push(r.pid);
    if (o.sync) LIVE.delete(r.pid);
  }
  return done;
}
const live = () => [...LIVE.values()].map(r => Object.assign({}, r));
/** 개선안 20261213222255_SELF: VM 이 띄우지 않은 자손(AI Agent 가 띄운 python, node, 외부 프로그램)을 원장에 start 줄로 남김.
 *   ds = [{ pid, ppid, name, cmd, ms }] (ms = 프로세스 시작 시각, 못 읽으면 0 → 지금 시각). o = { mod, why, runId, screen, root }
 *   끝 기록은 남기지 않음(VM 이 끝을 받지 못함). U74 stopChildLeak 이 ppid 사슬로 창 실행에 붙이고 PID 시작 시각으로 살아 있음을 가림. 돌려줌 = 남긴 줄 수 */
function noteDesc(ds, o) {
  o = o || {}; let n = 0; const now = Date.now();
  for (const d of ds || []) {
    if (!d || !(Number(d.pid) > 0)) continue; const ms = Number(d.ms) > 0 ? Number(d.ms) : now;
    write({ ev: 'start', pid: Number(d.pid), ppid: Number(d.ppid) || Number(o.root) || 0, mod: String(o.mod || 'desc'), kind: 'desc', cmd: String((d.name ? d.name + ' ' : '') + (d.cmd || '')).replace(/\s+/g, ' ').slice(0, 300), keep: false, at: nowLocal(ms), ms, why: String(o.why || ''), runId: String(o.runId || ''), screen: String(o.screen || ''), root: Number(o.root) || 0 }); n++;
  }
  return n;
}

/** 개선안 20261210040501_SELF: 원장 1개의 읽을 파일 목록(전체 경로). 순서 = <이름>.1.jsonl(크기 회전), <이름>.jsonl(원 파일), <이름>_<yyyymmdd>.jsonl(날짜순).
 *   날짜 파일은 그 날이 sinceMs 뒤에 끝나는 것만. sinceMs 없음 = 전부. 부르는 곳 = history, orch-improve.js activationText, orch-history.js recordsText */
function ledgerFiles(d, name, sinceMs) {
  let names = []; try { names = fs.readdirSync(d); } catch { return []; }
  const since = Number(sinceMs) || 0; const dayEnd = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8) + 1).getTime();
  const daily = names.filter(n => n.startsWith(name + '_') && /^\d{8}\.jsonl$/.test(n.slice(name.length + 1)) && dayEnd(n.slice(name.length + 1)) > since).sort();
  return [name + '.1.jsonl', name + '.jsonl'].filter(n => names.includes(n)).concat(daily).map(n => path.join(d, n));
}
/** 원장에서 pid 별 [시작 ms, 끝 ms|0] 목록. 부모가 끝난 프로세스가 VM 프로세스의 자손인지 가릴 때 씀(orch-mem.js) */
function history(sinceMs) {
  const m = new Map(); if (!dir) return m;
  for (const f of ledgerFiles(dir, 'procs', sinceMs)) {
    let t = ''; try { t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const ln of t.split('\n')) {
      if (!ln) continue; let j; try { j = JSON.parse(ln); } catch { continue; }
      if (j.ev === 'start' && !(sinceMs && j.ms < sinceMs)) m.set(j.pid, { start: j.ms, end: 0, mod: j.mod, cmd: j.cmd, keep: !!j.keep });
      else if (j.ev === 'end' && m.has(j.pid)) { const r = m.get(j.pid); if (!r.end) r.end = Date.parse(String(j.at).replace(' ', 'T')) || Date.now(); }
    }
  }
  return m;
}

module.exports = { init, cp, killAll, killTree, live, noteDesc, history, ledgerFile, ledgerFiles, raw };
