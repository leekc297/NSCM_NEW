// 2026-12-02 사용자 지시 '로그 날짜별로 나누고 오래된 건 지우기': log-retention.js(보관 일수 정리) + logpipe.js(날짜 바뀌면 분할, 날짜 붙은 part). 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const LR = require(path.join(dir, 'log-retention')); const LP = require(path.join(dir, 'logpipe'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'logret-')); const vibeDir = path.join(root, '.vibe');
const DAY = 86400000; const NOW = new Date(2026, 11, 2, 16, 0, 0).getTime();
const mk = (rel, ageDays) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, 'x'.repeat(10)); const t = new Date(NOW - ageDays * DAY); fs.utimesSync(f, t, t); return rel; };
const ex = rel => fs.existsSync(path.join(root, rel));
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
// BE 하루 로그: 11-24(9일 전 끝) = 지움, 11-25(보관 7일 경계 안: 11-25 끝 = 11-26 00:00, 6.7일 전) = 남김, nscm.log = 남김
const be24 = mk('nscm-be/logs/nscm.20261124.log', 8); const be25 = mk('nscm-be/logs/nscm.20261125.log', 7); const beNow = mk('nscm-be/logs/nscm.log', 30);
const beBak = mk('nscm-be/logs/nscm.20261201.log.bak_20261123_self1121', 9); const beBakNew = mk('nscm-be/logs/nscm.20261201.log.bak_20261202_self1000', 1);
const other = mk('nscm-be/logs/bootRun.out', 200);
// VM 서버 출력 로그
const sOld = mk('.vibe/logs/2026-11-19T15-06-52_NSCM_BE.log', 13); const sNew = mk('.vibe/logs/2026-11-30T10-00-00_NSCM_FE.log', 2);
const sAct = mk('.vibe/logs/2026-11-23T11-24-48_NSCM_BE.log', 9); const sActPart = mk('.vibe/logs/2026-11-23T11-24-48_NSCM_BE_part3_20261120.log', 12);
// 개선안 20261202174944_SELF(R350): Claude 실행 기록, CheckList 로그 = 수정 시각 기준. 31일 전 = 지움, 2일 전 = 남김
const cl = mk('.vibe/logs/2026-11-01T10-00-00_claude_orch.log', 31); const ckl = mk('.vibe/logs/2026-11-01T10-00-00_SSP0046_2_CheckList_run.log', 31);
const clSelf = mk('.vibe/logs/2026-11-02T10-00-00_20261102230921SELF_claude_orch.log', 30); const clNew = mk('.vibe/logs/2026-11-30T10-00-00_claude_wb1.log', 2);
const cklNew = mk('.vibe/logs/2026-11-30T10-00-00_SCP0028_1_CheckList_run.log', 2); const etc = mk('.vibe/logs/2026-11-01T10-00-00_GAP_분석_SCP0028.log', 31);
// .vibe/orch 회전 파일: procs.1.jsonl 10일 전 = 지움, mem.1.jsonl 2일 전 = 남김, 날짜 파일 11-20 = 지움, 오늘(12-02) = 남김, events_ 회전 = 남김(비용 집계가 읽음), 원 파일 = 남김
const oP1 = mk('.vibe/orch/procs.1.jsonl', 10); const oM1 = mk('.vibe/orch/mem.1.jsonl', 2); const oD20 = mk('.vibe/orch/worklog_20261120.jsonl', 12);
const oDNow = mk('.vibe/orch/worklog_20261202.jsonl', 0); const oEv = mk('.vibe/orch/events_20261101_000000.jsonl', 31); const oBase = mk('.vibe/orch/procs.jsonl', 30);
fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true }); fs.writeFileSync(path.join(vibeDir, 'orch', 'servers.json'), JSON.stringify([{ name: 'NSCM BE', logF: path.join(root, sAct) }]));
const dry = LR.prune({ root, vibeDir, now: NOW, dry: true }); const names = dry.removed.map(x => x.file).sort();
const want = [sActPart, sOld, beBak, be24, cl, ckl, clSelf, oP1, oD20].sort();
chk('dry = 지우지 않고 목록만', ex(be24) && ex(cl) && ex(oP1) && dry.removed.length === want.length, names);
chk('대상 = 11-24 하루 로그, 9일 전 사본, 13일 전 서버 로그, 실행 중 서버의 12일 전 part, 31·30일 전 Claude 기록, 31일 전 CheckList 로그, 회전 파일 2개', JSON.stringify(names) === JSON.stringify(want), names);
const r = LR.prune({ root, vibeDir, now: NOW });
chk(`지움 ${want.length}개`, r.removed.length === want.length && want.every(f => !ex(f)), r.removed.map(x => x.file));
chk('남김: 11-25 하루 로그, nscm.log, 1일 전 사본, bootRun.out', ex(be25) && ex(beNow) && ex(beBakNew) && ex(other));
chk('남김: 실행 중 서버 로그(9일 전 수정이어도), 2일 전 서버 로그', ex(sAct) && ex(sNew));
chk('남김: 2일 전 Claude 실행 기록, 2일 전 CheckList 로그, 다른 이름 모양 로그', ex(clNew) && ex(cklNew) && ex(etc));
chk('남김: 2일 전 mem.1.jsonl, 오늘 날짜 파일, events_ 회전 파일, 원 파일 procs.jsonl', ex(oM1) && ex(oDNow) && ex(oEv) && ex(oBase));
chk('why = 종류 표시', r.removed.some(x => /^Claude 실행 기록/.test(x.why)) && r.removed.some(x => /^CheckList 로그/.test(x.why)) && r.removed.some(x => /^회전 파일 날짜 20261120/.test(x.why)), r.removed.map(x => x.why));
const rec = fs.readFileSync(path.join(vibeDir, 'orch', 'log_retention.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
chk('기록 log_retention.jsonl 1줄(지운 파일, 바이트)', rec.length === 1 && rec[0].removed.length === want.length && rec[0].bytes === want.length * 10, rec);
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { logKeepDays: 0 } })); mk('nscm-be/logs/nscm.20261101.log', 31);
chk('logKeepDays 0 = 끔', LR.prune({ root, vibeDir, now: NOW }).removed.length === 0 && ex('nscm-be/logs/nscm.20261101.log'));
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { logRetention: false } }));
chk('logRetention false = 끔', LR.prune({ root, vibeDir, now: NOW }).off === true);
// 개선안 20261213140145_SELF: 창 로드 기록 날짜 파일 = 보관 일수가 지나면 창 로드 줄만 activations.jsonl 로 옮기고 지움
{ const r2 = path.join(root, 'act'); const od = path.join(r2, '.vibe', 'orch'); fs.mkdirSync(od, { recursive: true }); const F = n => path.join(od, n); const J = o => JSON.stringify(o);
  fs.writeFileSync(F('activations.jsonl'), J({ ms: 1, pid: 1 }) + '\n' + J({ ms: 2, pid: 2 })); // 끝 줄바꿈 없음
  fs.writeFileSync(F('activations_20261120.jsonl'), [J({ ms: 2, pid: 2 }), J({ ms: 3, pid: 3 }), J({ ms: 3, pid: 3 }), J({ at: 'x', kind: 'lock.stopclean' }), '{깨진 줄'].join('\n') + '\n');
  fs.writeFileSync(F('activations_20261201.jsonl'), J({ ms: 4, pid: 4 }) + '\n');
  const q = { root: r2, vibeDir: path.join(r2, '.vibe'), now: NOW, keepDays: 7, force: true }; const b0 = fs.readFileSync(F('activations.jsonl'), 'utf8');
  LR.prune(Object.assign({ dry: true }, q)); chk('창 로드 기록: dry = 원 파일과 날짜 파일 그대로', fs.readFileSync(F('activations.jsonl'), 'utf8') === b0 && fs.existsSync(F('activations_20261120.jsonl')));
  LR.prune(q); const ms = fs.readFileSync(F('activations.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l).ms);
  chk('창 로드 기록: 12일 전 날짜 파일 지움, 창 로드 줄만 원 파일에 남고 겹친 줄은 1번, 1일 전 파일 남김', JSON.stringify(ms) === '[1,2,3]' && !fs.existsSync(F('activations_20261120.jsonl')) && fs.existsSync(F('activations_20261201.jsonl')), ms);
}
// 개선안 20261217230656_SELF: BE 로그 폴더 = 프로젝트 팩 logDir(orch-dict pack.beLogDir). 시험 프로젝트 팩 logDir = app-be/logs
{ const r3 = path.join(root, 'pj'); const W = (rel, s) => { const f = path.join(r3, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
  W('vibe/project.json', JSON.stringify({ packs: { tobeBe: 'testpack' } }));
  W('tools/packs/tobe-be/testpack/contract.js', "module.exports = { tobeBe: { logDir: () => 'app-be/logs' } };");
  W('tools/Harness/harness.json', JSON.stringify({ orch: {} }));
  const t9 = new Date(NOW - 9 * DAY); for (const rel of ['app-be/logs/nscm.20261120.log', 'nscm-be/logs/nscm.20261120.log']) fs.utimesSync(W(rel, 'x'), t9, t9);
  const r4 = LR.prune({ root: r3, vibeDir: path.join(r3, '.vibe'), now: NOW, keepDays: 7, dry: true }).removed.map(x => x.file);
  chk('시험 프로젝트 beLogDir = app-be/logs 만 대상, nscm-be/logs 는 대상 아님', JSON.stringify(r4) === '["app-be/logs/nscm.20261120.log"]', r4);
}
// logpipe: 날짜가 바뀌면 분할, part 이름에 그 내용의 날짜
{ const d = path.join(root, 'lp'); fs.mkdirSync(d); const logF = path.join(d, '2026-12-01T09-00-00_NSCM_BE.log'); let t = new Date(2026, 11, 1, 23, 59, 0).getTime();
  const w = LP.rotatingWriter(logF, 1048576, 5, null, { keepDays: 7, now: () => t });
  w.write(Buffer.from('12-01 줄\n')); t = new Date(2026, 11, 2, 0, 0, 5).getTime(); w.write(Buffer.from('12-02 줄\n')); w.close();
  const ps = LP.partsOf(logF);
  chk('자정 뒤 첫 쓰기 = 분할, part 이름 _part1_20261201', ps.length === 1 && /_part1_20261201\.log$/.test(ps[0].f) && ps[0].day === '20261201', ps);
  chk('분할 뒤 내용: part = 12-01, 로그 = 12-02', fs.readFileSync(ps[0].f, 'utf8') === '12-01 줄\n' && fs.readFileSync(logF, 'utf8') === '12-02 줄\n');
  // 옛 이름 part 도 읽고, 보관 일수 지난 part 는 다음 분할 때 지움
  const oldP = logF.replace(/\.log$/, '_part0.log'); fs.writeFileSync(oldP, 'old'); const o9 = new Date(t - 9 * DAY); fs.utimesSync(oldP, o9, o9);
  const p10 = logF.replace(/\.log$/, '_part9_20261120.log'); fs.writeFileSync(p10, 'p');
  chk('partsOf = 옛 이름(_partN) 은 0번이라 빠짐, 날짜 이름 읽음', LP.partsOf(logF).some(x => x.n === 9 && x.day === '20261120'));
  fs.utimesSync(logF, new Date(t), new Date(t)); // 다시 연 writer 가 파일 수정 시각으로 날짜를 정하므로 가짜 시계(12-02 00:00:05)에 맞춤 → 실행 날짜와 관계없이 12-03 쓰기에서 분할
  const w2 = LP.rotatingWriter(logF, 1048576, 5, null, { keepDays: 7, now: () => t }); t = new Date(2026, 11, 3, 0, 1, 0).getTime(); w2.write(Buffer.from('12-03 줄\n')); w2.close();
  const ps2 = LP.partsOf(logF).map(x => path.basename(x.f));
  chk('다음 날 분할 = _part10_20261202 생김, 12일 지난 _part9_20261120 지움', ps2.some(n => /_part10_20261202\.log$/.test(n)) && !ps2.some(n => /_part9_/.test(n)), ps2);
  chk('크기 상한 분할도 그대로', (() => { const f2 = path.join(d, 'cap.log'); const w3 = LP.rotatingWriter(f2, 10, 5, null, { keepDays: 7, now: () => t }); w3.write(Buffer.from('0123456789')); w3.write(Buffer.from('ab')); w3.close(); return LP.partsOf(f2).length === 1; })());
}
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
