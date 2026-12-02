// VMO 20261129043433_SELF: 세션 작업 항목의 다시 진단 조건 = 진단 뒤 새 편집(lastEdit > seen.at) — 임시 폴더, Claude 호출 없음(가짜 agent)
//   ① 횟수가 줄어도 진단 뒤 새 편집이 있으면 새 항목 ② 진단 앞 편집만 있으면 새 항목 아님 ③ 편집 시각 없음 = 횟수 비교 ④ 영역 탐지기 묶음(diagArea)은 횟수 비교
//   사용: node test/t_orch_sessionwork.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sesswork-')); const sd = path.join(root, '.vibe', 'orch', 'selfcheck');
const W = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
const R = f => JSON.parse(fs.readFileSync(f, 'utf8'));
W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: {} });
W(path.join(root, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv'), 'area,name,path_regex,status,detector,scan_cmd,hint,note\nVERIFY,시험,x,uncovered,,,,\n');
const sw = require(path.join(dir, 'orch-sessionwork')); sw.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }) });
let calls = 0;
const o = { agent: { withLock: (k, fn) => fn(), runClaude: async () => { calls++; return { text: '', code: 0 }; }, lastJsonBlock: () => ({ summary: '', proposals: [] }) }, imp: { add: () => ({}) } };
const AT = '2026-11-27 13:12:00';
const swF = path.join(sd, 'session_work.json'), metaF = path.join(sd, 'session_work_diag.json');
const cl = (key, count, last) => Object.assign({ key, kind: key[0], what: '시험', count, area: key.slice(2) }, last === undefined ? {} : { last_edit: last });
const work = async (clusters, seen) => { W(swF, { at: AT, days: 7, sessions_human: 1, clusters, areas: [] }); W(metaF, { seen, lastMs: 0 }); calls = 0; return sw.diagWork(o); };
const V = 'S16|W|W|VERIFY';
(async () => {
  let r = await work([cl('W|VERIFY', 20, '2026-11-28 21:56:00')], { [V]: { rows: 140, at: AT } });
  chk('① rows 140 → 20, 진단 뒤 편집 = 새 항목(진단 1회)', r.ok === true && calls === 1, JSON.stringify(r));
  const m = R(metaF);
  chk('① 진단 뒤 seen 갱신(rows 20, at 새 시각)', m.seen[V].rows === 20 && m.seen[V].at > AT && m.seen[V].at === m.lastAt);
  chk('① 편집이 그대로면 다시 진단하지 않음', (await work([cl('W|VERIFY', 20, '2026-11-28 21:56:00')], { [V]: { rows: 20, at: '2026-11-28 22:00:00' } })).why === '새 항목 없음');
  r = await work([cl('W|VERIFY', 20, '2026-11-27 13:00:00')], { [V]: { rows: 140, at: AT } });
  chk('② 진단 앞 편집 = 새 항목 아님', r.skipped === true && calls === 0);
  r = await work([cl('W|VERIFY', 150, '2026-11-27 13:00:00')], { [V]: { rows: 140, at: AT } });
  chk('② 횟수가 늘어도 진단 앞 편집이면 새 항목 아님', r.skipped === true && calls === 0);
  r = await work([cl('W|VERIFY', 20)], { [V]: { rows: 140, at: AT } });
  chk('③ 편집 시각 없음, 횟수 줄어듦 = 새 항목 아님', r.skipped === true && calls === 0);
  r = await work([cl('W|VERIFY', 141, '')], { [V]: { rows: 140, at: AT } });
  chk('③ 편집 시각 없음, 횟수 늘어남 = 새 항목', r.ok === true && calls === 1);
  r = await work([cl('W|VERIFY', 1, '2026-11-01 00:00:00')], {});
  chk('처음 보는 항목 = 새 항목', r.ok === true && calls === 1);
  r = await work([cl('W|A', 9, '2026-11-28 01:00:00'), cl('W|B', 8, '2026-11-28 01:00:00'), cl('G|C', 7, '2026-11-28 01:00:00'), cl('G|D', 6, '2026-11-28 01:00:00')], {});
  chk('한 번에 W 1개, G 1개', Object.keys(R(metaF).seen).sort().join() === 'S16|W|G|C,S16|W|W|A');
  W(metaF, { seen: {}, lastMs: Date.now() }); calls = 0;
  chk('진단 간격 6시간 유지', (await sw.diagWork(o)).why === '진단 간격 전' && calls === 0);

  const a = { area: 'LOCKFACTS', name: '잠금', scan_cmd: 'x.py', hint: '', status: 'covered' };
  const aKey = sw.areaItems(a, { clusters: [cl('K1', 1)] })[0].key;
  const area = async count => { W(path.join(sd, 'work_LOCKFACTS.json'), { at: AT, clusters: [cl('K1', count, '2026-11-28 21:56:00')] }); W(path.join(sd, 'work_LOCKFACTS_diag.json'), { seen: { [aKey]: { rows: 5, at: AT } }, lastMs: 0 }); calls = 0; return sw.diagArea(a, o); };
  r = await area(3); chk('④ 영역 묶음: 횟수 줄어듦 = 진단 안 함(편집 시각을 보지 않음)', r.why === '새 항목 없음' && calls === 0);
  r = await area(6); chk('④ 영역 묶음: 횟수 늘어남 = 진단', r.ok === true && calls === 1);
  // ⑤ VMO 20261129170151_SELF: 탐지기가 전체 묶음을 내도 S16 표시는 앞 20개 · 진단은 전체 묶음에서 새 묶음 8개
  const many = Array.from({ length: 30 }, (_, i) => cl(`L2|k${String(i).padStart(2, '0')}`, 100 - i));
  W(path.join(root, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv'), 'area,name,path_regex,status,detector,scan_cmd,hint,note\nLOCKFACTS,잠금,x,covered,x.py,x.py,,\n');
  W(path.join(root, 'x.py'), '');
  W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: { sessionWorkEnabled: false } });
  W(path.join(sd, 'work_LOCKFACTS.json'), { at: AT, clusters: many, cluster_count: 30 });
  const ck = await sw.check();
  chk('⑤ 묶음 30개 = check 항목 20개(앞 20개)', ck.items.length === 20 && ck.items[0].key === 'S16|A|LOCKFACTS|L2|k00' && ck.items[19].key === 'S16|A|LOCKFACTS|L2|k19' && ck.info.areas.LOCKFACTS.clusters === 30, JSON.stringify(ck.info));
  const seen = {}; for (const it of sw.areaItems(a, { clusters: many }).slice(0, 20)) seen[it.key] = { rows: it.rows, at: AT };
  W(path.join(sd, 'work_LOCKFACTS_diag.json'), { seen, lastMs: 0 }); calls = 0; r = await sw.diagArea(a, o);
  const inItems = R(path.join(sd, 'work_LOCKFACTS_diag_in.json')).items;
  chk('⑤ 앞 20개 진단됨 = diagArea 입력에 21위 뒤 8개', r.ok === true && calls === 1 && inItems.map(x => x.key).join() === many.slice(20, 28).map(x => x.key).join(), inItems.map(x => x.key).join());
  fs.rmSync(root, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
