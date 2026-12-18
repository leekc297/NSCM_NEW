// 2026-12-10 개선안 20261209221206_SELF 단계 1(문서 .vibe/orch/vision/concept_20261209_L4_useraxis_cpuMetricMismatch.md 전환 절)
//   CPU 측정 원천을 Windows 성능 카운터 \Processor(_Total)\% Processor Time 하나로 모으는 수집 프로세스와 공용 읽기 함수.
//   수집 프로세스 = 확장 호스트와 떨어진 node 1개. typeperf -si 1 의 줄이 올 때마다 같은 1초 구간의 os.cpus 값을 같이 잼.
//   기록 = .vibe/orch/cpu/samples.jsonl(줄마다 ms, t = typeperf 시각 원문, raw = 카운터 값 원문, ctr = raw 소수 1자리, os = os.cpus 값, osWinMs)
//   단계 1 은 기록과 표시만 함. 입장 판단은 orch-state.js os.cpus 값 그대로(harness.json orch.cpuSource 'oscpus').
//   정지 = 읽는 쪽이 lease 파일을 leaseSec(기본 120초) 넘게 갱신하지 않으면 수집 프로세스가 스스로 끝남. 끄기 = harness.json orch.cpuSampler false
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const COUNTER = '\\Processor(_Total)\\% Processor Time';
const MAX_BYTES = 5 * 1024 * 1024; // 1초 1줄 약 130바이트, 5MB = 약 10시간. 넘으면 samples.1.jsonl 로 돌림
const dirOf = vibeDir => path.join(vibeDir, 'orch', 'cpu');
const files = vibeDir => { const d = dirOf(vibeDir); return { dir: d, samples: path.join(d, 'samples.jsonl'), pid: path.join(d, 'sampler.json'), lease: path.join(d, 'lease') }; };
function pidAlive(pid) { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return !!(e && e.code === 'EPERM'); } }

/** typeperf CSV 줄 1개 → { t, raw, val } · 머리줄, 빈 값은 null */
function parseLine(ln) {
  const m = /^"([^"]+)","\s*([-\d.]+)\s*"\s*$/.exec(String(ln || '').trim());
  if (!m) return null; const val = Number(m[2]); if (!Number.isFinite(val)) return null;
  return { t: m[1], raw: m[2], val };
}
function cpuTimes() { let idle = 0, total = 0; for (const c of os.cpus()) { for (const k of Object.keys(c.times)) total += c.times[k]; idle += c.times.idle; } return { idle, total, ms: Date.now() }; }
function osPct(a, b) { if (!a || !b || b.total <= a.total) return null; return Math.round(1000 * (1 - (b.idle - a.idle) / (b.total - a.total))) / 10; }

/** 파일 끝 bytes 만 읽어 줄 목록으로 */
function tailRows(f, bytes) {
  let fd; try { fd = fs.openSync(f, 'r'); } catch { return []; }
  try {
    const size = fs.fstatSync(fd).size; const n = Math.min(size, bytes); if (!n) return [];
    const buf = Buffer.alloc(n); fs.readSync(fd, buf, 0, n, size - n);
    const lines = buf.toString('utf8').split(/\r?\n/); if (n < size) lines.shift();
    const out = []; for (const ln of lines) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { /* 쓰는 중인 줄 */ } }
    return out;
  } finally { fs.closeSync(fd); }
}

/** 공용 읽기 함수. 반환 = { now: 마지막 1초 카운터 값, avg: avgSec 초 평균, n, at, os: 같은 1초 os.cpus 값, ageSec, stale, src } · 기록 없으면 now null */
function read(vibeDir, o) {
  o = o || {}; const avgSec = o.avgSec || 30; const staleSec = o.staleSec || 30; const nowMs = o.nowMs || Date.now();
  const empty = { now: null, avg: null, n: 0, at: 0, os: null, ageSec: null, stale: true, src: 'counter' };
  if (!vibeDir) return empty;
  const rows = tailRows(files(vibeDir).samples, Math.max(8192, avgSec * 200)).filter(r => r && Number.isFinite(r.ctr) && r.ms > 0);
  if (!rows.length) return empty;
  const last = rows[rows.length - 1]; const from = last.ms - avgSec * 1000;
  const win = rows.filter(r => r.ms > from); const avg = Math.round(10 * win.reduce((s, r) => s + r.ctr, 0) / win.length) / 10;
  const ageSec = Math.max(0, Math.round((nowMs - last.ms) / 1000));
  return { now: last.ctr, avg, n: win.length, at: last.ms, os: last.os == null ? null : last.os, ageSec, stale: ageSec > staleSec, src: 'counter' };
}

/** 2026-12-10 개선안 20261210012218_SELF 단계 2: 화면 표시 값. load() 칸(cpu, cpuSource, ctr) → null(cpuSource 'oscpus' = 종전 표시)
 *  또는 { pct: 지금(1초) 반올림, avg: 30초 평균 반올림, avgSec, hms: 측정 시각 HH:MM:SS, ageSec, stale, admit: 입장 판단 값(os.cpus, 단계 3 전까지) }
 *  stale(측정 시각이 staleSec 넘게 지남, 기록 없음) = pct, avg null(화면 '미측정') */
function display(L, o) {
  if (!L || L.cpuSource !== 'counter') return null;
  o = o || {}; const c = L.ctr; const admit = L.cpu == null ? null : L.cpu;
  const p2 = n => String(n).padStart(2, '0');
  const hms = ms => { if (!ms) return ''; const t = new Date(ms); return p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()); };
  const base = { avgSec: o.avgSec || 30, hms: c ? hms(c.at) : '', ageSec: c ? c.ageSec : null, admit };
  if (!c || c.now == null || c.stale) return Object.assign(base, { pct: null, avg: null, stale: true });
  return Object.assign(base, { pct: Math.round(c.now), avg: c.avg == null ? null : Math.round(c.avg), stale: false });
}

/** 읽는 쪽이 살아 있다는 표시. 수집 프로세스는 이 파일 수정 시각으로 끝낼지 정함 */
function touchLease(vibeDir) { try { const f = files(vibeDir); fs.mkdirSync(f.dir, { recursive: true }); const t = new Date(); try { fs.utimesSync(f.lease, t, t); } catch { fs.writeFileSync(f.lease, String(process.pid)); } return true; } catch { return false; } }

// 2026-12-14 개선안 20261214061913_SELF: 기록이 STALL_SEC 넘게 멈추면 PID 가 살아 있어도 다시 띄움(typeperf 멈춤, PID 가 다른 프로그램에 재배정된 때).
//   앞 프로세스는 여기서 끝내지 않음(재배정된 PID 면 다른 프로그램이 끝남). sampler.json 의 PID 가 자기 것이 아니면 스스로 끝남(replaced)
//   FALLBACK_SEC 넘게 새 기록이 없으면 forAdmit 이 null 을 돌려주고 입장 판단은 os.cpus 값을 씀(job-runner.js admitCpu 의 ctr null 처리)
const STALL_SEC = 30, FALLBACK_SEC = 60;
function forAdmit(c) { return c && c.now != null && c.ageSec != null && c.ageSec <= FALLBACK_SEC ? c : null; }
function replaced(pidFile, pid) { try { const cur = JSON.parse(fs.readFileSync(pidFile, 'utf8')); return !!cur.pid && Number(cur.pid) !== pid; } catch { return false; } }

/** 수집 프로세스가 없거나 기록이 멈췄으면 띄움(창 여러 개가 불러도 1개만). cpMod = proc-registry cp(원장 procs.jsonl 기록, keep) */
function ensure(vibeDir, cpMod, o) {
  o = o || {}; if (process.platform !== 'win32' || !vibeDir) return { started: false, why: 'win32 아님 또는 폴더 없음' };
  const f = files(vibeDir); touchLease(vibeDir);
  let cur = null; try { cur = JSON.parse(fs.readFileSync(f.pid, 'utf8')); } catch { cur = null; }
  let stalled = false;
  if (cur && pidAlive(Number(cur.pid))) {
    const age = read(vibeDir).ageSec; const upMs = Date.now() - (Date.parse(cur.at) || 0);
    stalled = (age == null || age > STALL_SEC) && upMs > STALL_SEC * 1000; // 띄운 지 30초 안이면 첫 기록을 기다림
    if (!stalled) return { started: false, pid: Number(cur.pid), why: '이미 실행 중' };
    try { fs.appendFileSync(path.join(f.dir, 'sampler_log.jsonl'), JSON.stringify({ at: new Date().toISOString(), pid: Number(cur.pid), ev: 'stall', ageSec: age, by: process.pid }) + '\n'); } catch { /* 기록 실패 무시 */ }
  }
  const cpx = cpMod || require('./proc-registry').cp('cpu-sampler', { keep: true });
  const ch = cpx.spawn(process.execPath, [__filename, 'run', vibeDir, String(o.leaseSec || 120)], { detached: true, windowsHide: true, stdio: 'ignore', vmKeep: true });
  ch.unref && ch.unref();
  try { fs.writeFileSync(f.pid, JSON.stringify({ pid: ch.pid, by: process.pid, at: new Date().toISOString() })); } catch { /* 다음 ensure 가 다시 확인 */ }
  return { started: true, pid: ch.pid, stalled };
}

/** 수집 프로세스 본체(node cpu-sampler.js run <vibeDir> [leaseSec]) */
function run(vibeDir, leaseSec) {
  const f = files(vibeDir); fs.mkdirSync(f.dir, { recursive: true });
  try { require('./proc-registry').init(vibeDir); } catch { /* 원장 기록 없이 수집 */ } // typeperf 시작, 끝을 .vibe/orch/procs.jsonl 에 남김
  fs.writeFileSync(f.pid, JSON.stringify({ pid: process.pid, by: process.pid, at: new Date().toISOString(), self: true }));
  const leaseMs = (leaseSec || 120) * 1000; let tp = null; let prev = null; let buf = ''; let restarts = 0; let quitting = false;
  const leaseOld = () => { try { return Date.now() - fs.statSync(f.lease).mtimeMs > leaseMs; } catch { return true; } };
  const quit = why => {
    if (quitting) return; quitting = true;
    try { fs.appendFileSync(path.join(f.dir, 'sampler_log.jsonl'), JSON.stringify({ at: new Date().toISOString(), pid: process.pid, ev: 'end', why }) + '\n'); } catch { /* 기록 실패 무시 */ }
    try { if (tp) tp.kill(); } catch { /* 이미 끝남 */ }
    try { const cur = JSON.parse(fs.readFileSync(f.pid, 'utf8')); if (Number(cur.pid) === process.pid) fs.unlinkSync(f.pid); } catch { /* 없음 */ }
    process.exit(0);
  };
  const write = row => {
    try { if (fs.statSync(f.samples).size > MAX_BYTES) fs.renameSync(f.samples, path.join(f.dir, 'samples.1.jsonl')); } catch { /* 없음 */ }
    try { fs.appendFileSync(f.samples, JSON.stringify(row) + '\n'); } catch { /* 다음 줄에서 다시 */ }
  };
  const start = () => {
    prev = cpuTimes();
    tp = require('./proc-registry').cp('cpu-sampler').spawn('typeperf', [COUNTER, '-si', '1'], { windowsHide: true });
    tp.stdout.on('data', d => {
      buf += d.toString('utf8'); const lines = buf.split(/\r?\n/); buf = lines.pop();
      for (const ln of lines) {
        const p = parseLine(ln); if (!p) continue;
        const cur = cpuTimes(); const osv = osPct(prev, cur); const osWinMs = prev ? cur.ms - prev.ms : 0; prev = cur;
        write({ ms: cur.ms, t: p.t, raw: p.raw, ctr: Math.round(p.val * 10) / 10, os: osv, osWinMs });
      }
    });
    tp.on('exit', code => {
      if (quitting) return; restarts++;
      try { fs.appendFileSync(path.join(f.dir, 'sampler_log.jsonl'), JSON.stringify({ at: new Date().toISOString(), pid: process.pid, ev: 'typeperf-exit', code, restarts }) + '\n'); } catch { /* 무시 */ }
      if (restarts > 5) return quit('typeperf 6번 끝남');
      setTimeout(start, 5000);
    });
    tp.on('error', e => quit('typeperf 실행 실패 ' + String(e && e.message).slice(0, 80)));
  };
  try { fs.appendFileSync(path.join(f.dir, 'sampler_log.jsonl'), JSON.stringify({ at: new Date().toISOString(), pid: process.pid, ev: 'start', leaseSec: leaseMs / 1000 }) + '\n'); } catch { /* 무시 */ }
  start();
  setInterval(() => { if (replaced(f.pid, process.pid)) return quit('새 수집 프로세스로 바뀜'); if (leaseOld()) quit('lease ' + leaseMs / 1000 + '초 넘게 갱신 없음'); }, 10000);
  process.on('SIGTERM', () => quit('SIGTERM'));
}

if (require.main === module) {
  if (process.argv[2] === 'run' && process.argv[3]) run(path.resolve(process.argv[3]), Number(process.argv[4]) || 120);
  else if (process.argv[2] === 'read' && process.argv[3]) console.log(JSON.stringify(read(path.resolve(process.argv[3]), { avgSec: Number(process.argv[4]) || 30 })));
  else { console.log('사용: node cpu-sampler.js run <.vibe 폴더> [leaseSec] | read <.vibe 폴더> [avgSec]'); process.exit(2); }
}

module.exports = { COUNTER, parseLine, osPct, read, display, ensure, touchLease, files, run, forAdmit, replaced };
