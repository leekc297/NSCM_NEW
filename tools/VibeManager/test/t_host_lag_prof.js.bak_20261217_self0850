// 개선안 20261212192224_VISION 시험: 멈춤 기록 CPU 프로파일 상위 함수(host-lag-prof.js) + host-lag.js 기록의 top 칸. 임시 폴더만 씀, Claude 호출 없음
//   ① 작은 프로파일 표본 = 확장 소스 함수만, 자식 포함 표본 수, 비율, 재귀 1번만 셈, 줄 번호 1부터
//   ② 깨진 JSON, 없는 파일, maxMB 넘는 파일 = top 없이 사유
//   ③ 같은 파일 2번 요청 = 1번만 읽음
//   ④ host-lag 기록: worker 켜짐 = top 칸과 host.block topFn, worker 꺼짐 = top 빈 배열 + topWhy, 같은 프로파일 묶음 1번만 요청
//   사용: node test/t_host_lag_prof.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hlprof-'));
const EXT = 'file:///C:/Users/LG/.vscode/extensions/marisoft.vibe-manager-1.0.0/workbench.js';
const cf = (functionName, url, lineNumber) => ({ functionName, url, lineNumber, columnNumber: 0, scriptId: '1' });
const prof = {
  nodes: [
    { id: 1, callFrame: cf('(root)', '', -1), children: [2, 5] },
    { id: 2, callFrame: cf('outer', EXT, 9), children: [3] },
    { id: 3, callFrame: cf('gitDirty', EXT, 99), children: [4, 6] },
    { id: 4, callFrame: cf('readFileSync', 'node:fs', 10), children: [] },
    { id: 5, callFrame: cf('(idle)', '', -1), children: [] },
    { id: 6, callFrame: cf('outer', EXT, 9), children: [] },
  ],
  samples: [2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 6], startTime: 0, endTime: 12000, timeDeltas: new Array(12).fill(1000),
};
const good = path.join(root, 'exthost-a.cpuprofile'); fs.writeFileSync(good, JSON.stringify(prof));
const bad = path.join(root, 'exthost-b.cpuprofile'); fs.writeFileSync(bad, '{ "nodes": [');
const none = path.join(root, 'exthost-none.cpuprofile');

(async () => {
  const hp = require(path.join(dir, 'host-lag-prof'));
  // ①
  const r1 = hp.topOf([good]);
  const t = r1.top.map(e => `${e.fn}:${e.line}:${e.samples}:${e.pct}`).join(',');
  chk('① 확장 소스 함수 2개(outer 7, gitDirty 6 · 전체 12 · 재귀 1번)', t === 'outer:10:7:58.3,gitDirty:100:6:50' && r1.samples === 12, `${t} · ${r1.samples}`);
  chk('① 파일 = extensions 뒤 경로', r1.top[0] && r1.top[0].file === 'marisoft.vibe-manager-1.0.0/workbench.js', r1.top[0] && r1.top[0].file);
  chk('① 확장 밖(node:fs, idle) 빠짐', !r1.top.some(e => /readFileSync|idle/.test(e.fn)));
  // ②
  const r2 = hp.topOf([bad]); chk('② 깨진 JSON = top 없음 + 읽기 실패 사유', r2.top.length === 0 && /읽기 실패/.test(r2.why), r2.why);
  const r3 = hp.topOf([none]); chk('② 없는 파일 = top 없음 + 파일 없음', r3.top.length === 0 && /파일 없음/.test(r3.why), r3.why);
  const r4 = hp.topOf([good], { maxMB: 0.0001 }); chk('② maxMB 넘음 = 읽지 않고 사유', r4.top.length === 0 && /넘음/.test(r4.why), r4.why);
  const r5 = hp.topOf([bad, good]); chk('② 깨진 파일 + 정상 파일 = 정상 파일 top, 깨진 파일 사유', r5.top.length === 2 && r5.files.some(f => f.file === bad && f.why), JSON.stringify(r5.files.map(f => f.why || 'ok')));
  // ③
  const n0 = hp._stat.reads; const r6 = hp.topOf([good]); const r7 = hp.topOf([good]);
  chk('③ 같은 파일 2번 요청 = 읽기 0번 더(앞 결과)', hp._stat.reads === n0 && r6.files[0].cached && JSON.stringify(r6.top) === JSON.stringify(r7.top), `reads ${n0}→${hp._stat.reads}`);
  // ④ host-lag 기록
  const ot = require(path.join(dir, 'offthread')); const hl = require(path.join(dir, 'host-lag'));
  const hv = path.join(root, 'vibe'); require(path.join(dir, 'orch-events')).init(hv);
  const rows = () => { const f = path.join(hv, 'orch', 'host_block.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(x => JSON.parse(x)) : []; };
  const from = fs.statSync(good).mtimeMs - 1000;
  ot.enable(true);
  const calls = []; const orig = ot.call; ot.call = (n, spec, o) => { calls.push(spec.fn); return orig(n, spec, o); };
  hl.start({ vibeDir: hv, recordDelayMs: 0, tmpDir: root });
  hl._record({ from, to: from + 3000, ms: 3000, tasks: [] }); await hl._flush();
  hl._record({ from, to: from + 3000, ms: 3000, tasks: [] }); await hl._flush();
  hl.stop(); ot.call = orig;
  const R = rows();
  chk('④ worker 켜짐 = 기록 2건 모두 top 칸(첫 함수 outer)', R.length === 2 && R.every(r => r.top && r.top[0] && r.top[0].fn === 'outer' && r.top[0].pct === 58.3), JSON.stringify(R.map(r => r.top && r.top[0])));
  chk('④ 같은 프로파일 묶음 = worker 요청 1번', calls.length === 1, calls.join(','));
  const ef = path.join(hv, 'orch', 'events.jsonl'); const ev = fs.existsSync(ef) ? fs.readFileSync(ef, 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(x => x.type === 'host.block') : [];
  chk('④ host.block 사건에 첫 함수 이름(topFn)', ev.length === 2 && /^outer marisoft\.vibe-manager-1\.0\.0\/workbench\.js:10 58\.3%$/.test(ev[0].topFn || ''), ev[0] && ev[0].topFn);
  ot.stopAll(); ot.enable(false);
  hl.start({ vibeDir: hv, recordDelayMs: 0, tmpDir: root }); hl._record({ from, to: from + 3000, ms: 3000, tasks: [] }); hl.stop();
  const R2 = rows();
  chk('④ worker 꺼짐 = 바로(동기) 기록, top 빈 배열 + topWhy, 프로파일 경로는 종전대로', R2.length === 3 && R2[2].top.length === 0 && /worker 꺼짐/.test(R2[2].topWhy) && R2[2].profiles.length === 2, JSON.stringify(R2[2] && { top: R2[2].top, why: R2[2].topWhy, p: R2[2].profiles.length }));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
