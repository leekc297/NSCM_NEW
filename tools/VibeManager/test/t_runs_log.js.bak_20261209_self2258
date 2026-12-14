// 2026-12-04 개선안 20261204152707_SELF(R350): 실행 기록 .vibe/runs.log → 날짜별 runs_<yyyymmdd>.log. runs-log.js 쓰기, 이어 읽기, orch-history runsLogByDay, log-retention 대상 3. 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const RL = require(path.join(dir, 'runs-log')); const LR = require(path.join(dir, 'log-retention')); const H = require(path.join(dir, 'orch-history'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'runslog-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const pad = n => String(n).padStart(2, '0');
const loc = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}+09:00`; };
const line = (ms, id, ev) => `${loc(ms)}\t${id}\t${ev}\t\t\n`;
try {
  // ① 날짜 두 개 걸친 기록 = 파일 2개
  const d1 = new Date(2026, 11, 3, 23, 50).getTime(); const d2 = new Date(2026, 11, 4, 0, 10).getTime();
  RL.append(vibeDir, line(d1, 'a', 'start'), d1); RL.append(vibeDir, line(d1 + 60000, 'a', 'end'), d1 + 60000);
  RL.append(vibeDir, line(d2, 'b', 'start'), d2); RL.append(vibeDir, line(d2 + 60000, 'c', 'start'), d2 + 60000);
  const names = fs.readdirSync(vibeDir).filter(n => /^runs/.test(n)).sort();
  chk('① 날짜 두 개 = runs_20261203.log, runs_20261204.log', JSON.stringify(names) === JSON.stringify(['runs_20261203.log', 'runs_20261204.log']), names);
  chk('① 12-03 파일 2줄, 12-04 파일 2줄', fs.readFileSync(path.join(vibeDir, 'runs_20261203.log'), 'utf8').split('\n').filter(Boolean).length === 2 && fs.readFileSync(path.join(vibeDir, 'runs_20261204.log'), 'utf8').split('\n').filter(Boolean).length === 2);
  // ② runsLogByDay 하루별 수 = 한 파일에 쓴 경우와 같음
  H.init({ paths: () => ({ root, vibeDir, extDir: dir }), sessionDirs: [], timer: false });
  const by = H.runsLogByDay(); chk('② runsLogByDay 12-03 1, 12-04 2', by['2026-12-03'] === 1 && by['2026-12-04'] === 2, by);
  const one = path.join(root, 'one'); fs.mkdirSync(one); fs.writeFileSync(path.join(one, 'runs.log'), line(d1, 'a', 'start') + line(d1 + 60000, 'a', 'end') + line(d2, 'b', 'start') + line(d2 + 60000, 'c', 'start'));
  H.init({ paths: () => ({ root, vibeDir: one, extDir: dir }), sessionDirs: [], timer: false }); const byOne = H.runsLogByDay();
  chk('② 날짜 파일 결과 = 옛 한 파일 결과', JSON.stringify(by) === JSON.stringify(byOne), [by, byOne]);
  // ③ 옛 runs.log(끝 줄바꿈 없음) + 새 파일 이어 읽기, 옛 파일 앞
  const d0 = new Date(2026, 11, 1, 10, 0).getTime(); fs.writeFileSync(RL.legacyFile(vibeDir), line(d0, 'old', 'start').trimEnd());
  const all = RL.readSince(vibeDir, 0).split('\n').filter(Boolean);
  chk('③ 이어 읽기 5줄, 첫 줄 옛 runs.log', all.length === 5 && all[0].includes('\told\t'), all);
  H.init({ paths: () => ({ root, vibeDir, extDir: dir }), sessionDirs: [], timer: false }); const by2 = H.runsLogByDay();
  chk('③ runsLogByDay 12-01 1(옛 파일), 12-03 1, 12-04 2', by2['2026-12-01'] === 1 && by2['2026-12-03'] === 1 && by2['2026-12-04'] === 2, by2);
  const fsince = RL.files(vibeDir, new Date(2026, 11, 4, 0, 0).getTime()).map(f => path.basename(f));
  chk('③ files(12-04 00:00 뒤) = 옛 runs.log + 12-04 파일', JSON.stringify(fsince) === JSON.stringify(['runs.log', 'runs_20261204.log']), fsince);
  const s1 = RL.stamp(vibeDir, 0); RL.append(vibeDir, line(d2 + 120000, 'd', 'start'), d2 + 120000);
  chk('③ stamp(캐시 키) = 덧붙이면 바뀜', s1 !== RL.stamp(vibeDir, 0));
  // ④ 정리: 보관 7일, 지금 12-11 12:00 → 8일 지난 12-03 파일만 대상. 7일 지난 12-04, 오늘 파일, 옛 runs.log 는 대상 아님
  const now = new Date(2026, 11, 11, 12, 0).getTime(); fs.writeFileSync(path.join(vibeDir, 'runs_20261212.log'), 'x');
  const c = LR.candidates({ root, vibeDir, keepDays: 7, now, active: new Set() }).map(x => x.file);
  chk('④ 정리 대상 = .vibe/runs_20261203.log 1개', JSON.stringify(c) === JSON.stringify(['.vibe/runs_20261203.log']), c);
  const c0 = LR.candidates({ root, vibeDir, keepDays: 1, now: new Date(2026, 11, 12, 23, 59).getTime(), active: new Set() }).map(x => x.file);
  chk('④ 오늘 파일 runs_20261212.log 제외, 옛 runs.log 제외', !c0.includes('.vibe/runs_20261212.log') && !c0.includes('.vibe/runs.log') && c0.includes('.vibe/runs_20261204.log'), c0);
  // ⑤ current = 오늘 파일 없으면 가장 늦은 날짜 파일
  chk('⑤ current = 오늘 파일 또는 마지막 날짜 파일', /runs_\d{8}\.log$/.test(RL.current(vibeDir) || ''), RL.current(vibeDir));
} catch (e) { chk('예외 없음', false, e.stack); }
finally { try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
