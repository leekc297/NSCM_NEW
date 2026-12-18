// 2026-12-10 사용자 지시 '오류가 없는 상태에서의 자가진단은 1시간 주기로' 시험
//   orch-selfcheck.js lightGapMin: 오류 없음 = orch.selfIdleMin(기본 60분), 오류 있음(앞 점검 새 사건, 실패 수 늘어남, 최근 사건 열림) = orch.selfLightMin(기본 10분)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck')); const watch = require(path.join(dir, 'orch-watch'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'scidle-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), '{"orch":{}}');
watch.init(p, { noReloadSweep: true });
const now = Date.now(); const c = { selfLightMin: 10, selfIdleMin: 60 };
chk('기록 없음, 사건 없음 = 60분', sc._lightGapMin(c, now) === 60, sc._lightGapMin(c, now));
sc._noteLight({ summary: { fail: 5 }, newIncidents: [] }); sc._noteLight({ summary: { fail: 5 }, newIncidents: [] });
chk('실패 수 그대로(5 → 5), 새 사건 0 = 60분', sc._lightGapMin(c, now) === 60);
sc._noteLight({ summary: { fail: 6 }, newIncidents: [] }); chk('실패 5 → 6 = 10분', sc._lightGapMin(c, now) === 10 && /5 → 6/.test(sc._lightErrWhy(now, c)), sc._lightErrWhy(now, c));
sc._noteLight({ summary: { fail: 6 }, newIncidents: ['x'] }); chk('새 사건 1건 = 10분', sc._lightGapMin(c, now) === 10 && /새 사건 1건/.test(sc._lightErrWhy(now, c)));
sc._noteLight({ summary: { fail: 4 }, newIncidents: [] }); chk('실패 줄어듦, 새 사건 0 = 60분', sc._lightGapMin(c, now) === 60, sc._lightErrWhy(now, c));
const inc = watch.raise('R1', { screen: 'SSP0005', sig: 'idle-gap-test', title: '시험 사건', detail: 'd' });
chk('최근 열린 사건 = 10분', sc._lightGapMin(c, Date.now()) === 10 && /열린 사건/.test(sc._lightErrWhy(Date.now(), c)), sc._lightErrWhy(Date.now(), c));
watch.update(inc.id, { handler: { by: 'autoapply', ref: 'P1', at: '' } }, null); chk('자동 반영 순서 대기 사건은 뺌 = 60분', sc._lightGapMin(c, Date.now()) === 60);
watch.update(inc.id, { status: 'resolved', handler: null }, null); chk('해결된 사건 = 60분', sc._lightGapMin(c, Date.now()) === 60);
chk('selfIdleMin 10 = 종전 10분', sc._lightGapMin({ selfLightMin: 10, selfIdleMin: 10 }, Date.now()) === 10);
chk('기본값 selfIdleMin 60', /selfLightMin: 10, selfIdleMin: 60/.test(fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8')));
try { watch.dispose && watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
