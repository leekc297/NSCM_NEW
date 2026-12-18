// 2026-12-10 개선안 20261209221206_SELF 단계 1: 성능 카운터 수집(cpu-sampler.js) 줄 해석, 공용 읽기 함수(1초 값, 30초 평균, 미측정), orch-state load() 칸
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const S = require(path.join(dir, 'cpu-sampler'));

// ① typeperf 줄 해석
chk('① 값 줄 = 시각, 원문, 숫자', JSON.stringify(S.parseLine('"12/10/2026 10:00:01.123","42.678901"')) === JSON.stringify({ t: '12/10/2026 10:00:01.123', raw: '42.678901', val: 42.678901 }));
chk('① 머리줄 = null', S.parseLine('"(PDH-CSV 4.0)","\\\\PC\\Processor(_Total)\\% Processor Time"') === null);
chk('① 빈 값 = null', S.parseLine('"12/10/2026 10:00:01.123"," "') === null);
chk('① os.cpus 구간 비율', S.osPct({ idle: 100, total: 200 }, { idle: 150, total: 400 }) === 75);

// ② 읽기: 30초 평균, 1초 값, 같은 구간 os 값
const v = fs.mkdtempSync(path.join(os.tmpdir(), 'cpus-')); const f = S.files(v); fs.mkdirSync(f.dir, { recursive: true });
const t0 = Date.now() - 40000; const rows = [];
for (let i = 0; i <= 40; i++) rows.push({ ms: t0 + i * 1000, t: 'x', raw: String(i < 10 ? 90 : 20), ctr: i < 10 ? 90 : 20, os: 21, osWinMs: 1000 });
fs.writeFileSync(f.samples, rows.map(r => JSON.stringify(r)).join('\n') + '\n');
const r1 = S.read(v, { avgSec: 30, nowMs: t0 + 41000 });
chk('② 1초 값 = 마지막 줄 카운터', r1.now === 20, r1.now);
chk('② 30초 평균 = 마지막 30초 줄만', r1.avg === 20 && r1.n === 30, r1.avg + '/' + r1.n);
chk('② 같은 1초 os.cpus 값', r1.os === 21);
chk('② 새 값 = stale 아님', r1.stale === false);
const r2 = S.read(v, { avgSec: 30, nowMs: t0 + 40000 + 31000 });
chk('② 31초 지난 값 = stale(화면 미측정)', r2.stale === true);
const r3 = S.read(fs.mkdtempSync(path.join(os.tmpdir(), 'cpus0-')), {});
chk('② 기록 없음 = now null', r3.now === null && r3.stale === true);

// ③ orch-state: harness.json 없는 폴더 = 수집 프로세스 안 띄움, load().ctr = null, cpu 칸은 그대로
// %TEMP% 안 저장소 사본은 harness.json(cpuSampler true)이 있어도 안 띄움(2026-12-10 run_all 1회에 14개 뜬 결함)
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cpust-'));
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { cpuSampler: true } }));
const st = require(path.join(dir, 'orch-state')); st.init({ root, noUsageApi: true });
const L = st.snapshot().load; st.dispose();
chk('③ %TEMP% 사본 = 카운터 칸 null', L.ctr === null);
chk('③ 입장 판단 원천 = oscpus 그대로', L.cpuSource === 'oscpus' && 'cpu' in L);
chk('③ 수집 프로세스 안 띄움', !fs.existsSync(path.join(root, '.vibe', 'orch', 'cpu', 'sampler.json')));

// ④ 2026-12-10 개선안 20261210012218_SELF 단계 2: 화면 표시 값(cpuSource 'counter' = 카운터 지금(1초), 30초 평균, 측정 시각 · 입장 판단 값 os.cpus 그대로)
chk('④ oscpus = 종전 표시(null)', S.display({ cpu: 50, cpuSource: 'oscpus', ctr: r1 }) === null);
const d1 = S.display({ cpu: 77, cpuSource: 'counter', ctr: r1 }, { avgSec: 30 });
const p2 = n => String(n).padStart(2, '0'); const ta = new Date(r1.at); const hms = p2(ta.getHours()) + ':' + p2(ta.getMinutes()) + ':' + p2(ta.getSeconds());
chk('④ counter = 지금(1초), 30초 평균, 측정 시각', d1 && d1.pct === 20 && d1.avg === 20 && d1.avgSec === 30 && d1.hms === hms && d1.stale === false, JSON.stringify(d1));
chk('④ 입장 판단 값 = os.cpus 그대로', d1 && d1.admit === 77);
const d2 = S.display({ cpu: 77, cpuSource: 'counter', ctr: r2 });
chk('④ 30초 넘은 값 = 미측정(pct null) · 마지막 측정 시각 남김', d2 && d2.pct === null && d2.avg === null && d2.stale === true && d2.hms === hms, JSON.stringify(d2));
const d3 = S.display({ cpu: null, cpuSource: 'counter', ctr: null });
chk('④ 카운터 칸 없음 = 미측정', d3 && d3.pct === null && d3.stale === true && d3.admit === null);
const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'cpust2-'));
fs.mkdirSync(path.join(root2, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root2, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { cpuSampler: true, cpuSource: 'counter' } }));
delete require.cache[require.resolve(path.join(dir, 'orch-state'))];
const st2 = require(path.join(dir, 'orch-state')); st2.init({ root: root2, noUsageApi: true });
const L2 = st2.snapshot().load; st2.dispose();
chk('④ load() cpuShow 칸 = counter 이고 %TEMP% 사본이라 미측정, cpu 칸 그대로', L2.cpuSource === 'counter' && L2.cpuShow && L2.cpuShow.stale === true && 'cpu' in L2, JSON.stringify(L2.cpuShow));

// ⑤ 2026-12-13 개선안 20261210123618_INC(20261213180801_SELF 로 다시 반영): cpu_check.jsonl 짝짓기 = typeperf 시각과 같은 초의 samples.jsonl 행
const W0 = Date.parse('12/13/2026 17:54:05.500'); const sr = (t, ctr, ms) => ({ t, ctr, ms });
const sm = [sr('12/13/2026 17:54:03.862', 70, W0 - 600), sr('12/13/2026 17:54:04.876', 50, W0 + 400), sr('12/13/2026 17:54:05.890', 12.3, W0 + 1400)];
const cpuPair = require(path.join(dir, 'orch-state')).cpuPair;
chk('⑤ 시각 차이가 가장 작은 행(390ms)을 고름, 받은 시각 ms 로 고르지 않음', (cpuPair(sm, W0) || {}).ctr === 12.3);
chk('⑤ 1초 넘게 떨어진 행만 있으면 null', cpuPair(sm.slice(0, 1), W0) === null);
chk('⑤ t 를 읽지 못하면 ms 차이 1초 이하 행', (cpuPair([sr('x', 33, W0 + 900), sr('x', 44, W0 + 1900)], W0) || {}).ctr === 33);
chk('⑤ 행 없음, typeperf 시각 없음 = null', cpuPair([], W0) === null && cpuPair(sm, NaN) === null);

// ⑤ 2026-12-14 개선안 20261214061913_SELF: 기록 멈춤 30초 초과 = 다시 띄움, 60초 초과 = 입장 판단에 os.cpus 값
const v5 = fs.mkdtempSync(path.join(os.tmpdir(), 'cpus5-')); const f5 = S.files(v5); fs.mkdirSync(f5.dir, { recursive: true });
const put = (ageSec, atSec, pid) => {
  fs.writeFileSync(f5.samples, JSON.stringify({ ms: Date.now() - ageSec * 1000, ctr: 20, os: 20 }) + '\n');
  fs.writeFileSync(f5.pid, JSON.stringify({ pid, at: new Date(Date.now() - atSec * 1000).toISOString() }));
};
let spawned = 0; const fake = { spawn: () => { spawned++; return { pid: 999999, unref() {} }; } };
if (process.platform === 'win32') {
  put(5, 600, process.pid); const e1 = S.ensure(v5, fake);
  chk('⑤ PID 살아 있고 기록 5초 전 = 안 띄움', e1.started === false && spawned === 0, JSON.stringify(e1));
  put(1277, 10, process.pid); const e2 = S.ensure(v5, fake);
  chk('⑤ 띄운 지 10초 = 첫 기록을 기다림', e2.started === false && spawned === 0, JSON.stringify(e2));
  put(1277, 600, process.pid); const e3 = S.ensure(v5, fake);
  chk('⑤ PID 살아 있어도 기록 1277초 멈춤 = 다시 띄움', e3.started === true && spawned === 1, JSON.stringify(e3));
  chk('⑤ 다시 띄운 PID 를 sampler.json 에 적음', JSON.parse(fs.readFileSync(f5.pid, 'utf8')).pid === 999999);
}
const has = typeof S.forAdmit === 'function' && typeof S.replaced === 'function'; chk('⑤ forAdmit, replaced 있음', has);
if (has) {
  fs.writeFileSync(f5.pid, JSON.stringify({ pid: 999999 }));
  chk('⑤ sampler.json PID 가 자기 것이 아니면 교체됨', S.replaced(f5.pid, process.pid) === true && S.replaced(f5.pid, 999999) === false);
  chk('⑤ sampler.json 없음 = 교체 아님', S.replaced(path.join(v5, 'none.json'), process.pid) === false);
  const at = sec => S.forAdmit({ now: 20, avg: 20, ageSec: sec, stale: sec > 30 });
  chk('⑤ 60초까지 카운터 칸 그대로, 61초 = null', !!at(0) && !!at(60) && at(61) === null);
  chk('⑤ 기록 없음 = null', S.forAdmit(null) === null && S.forAdmit(r3) === null);
  const J = require(path.join(dir, 'job-runner')); const adm = sec => J.admitCpu({ cpu: 41, cpuSource: 'counter', ctr: at(sec) });
  chk('⑤ 입장 판단: 45초 = 미측정, 1277초 = os.cpus 값과 출처', adm(45).cpu === null && adm(1277).cpu === 41 && /os\.cpus/.test(adm(1277).src), JSON.stringify(adm(1277)));
}
chk('⑤ load() 의 ctr 칸 = cpuCtrAdmit', /L\.ctr = cpuCtrAdmit\(L\.ctr\)/.test(fs.readFileSync(path.join(dir, 'orch-state.js'), 'utf8')));

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
