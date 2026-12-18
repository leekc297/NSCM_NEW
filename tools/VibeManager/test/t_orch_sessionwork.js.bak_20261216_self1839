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
// 개선안 20261201162150_SELF: 영역 진단, 세션 작업 진단 지시문에 verify 작성 규칙(결과 형식 줄 앞)
{ const VR = require(path.join(dir, 'orch-improve')).VERIFY_RULE;
  const ap = sw.areaPrompt({ area: 'VERIFY', name: '시험', scan_cmd: 'x' }, 'in.json'), wp = sw.workPrompt('in.json');
  chk('VERIFY_RULE 영역 진단 지시문에 포함(반영 전 N → 반영 뒤 기대 M)', ap.includes(`- ${VR}`) && ap.includes('반영 전 N → 반영 뒤 기대 M'));
  chk('VERIFY_RULE 세션 작업 진단 지시문에 포함(반영 전 N → 반영 뒤 기대 M)', wp.includes(`- ${VR}`) && wp.includes('반영 전 N → 반영 뒤 기대 M'));
  chk('VERIFY_RULE 은 결과 형식 줄 앞, 1회', [ap, wp].every(p => p.indexOf(VR) < p.indexOf('결과는 마지막에 JSON 블록') && p.split(VR).length === 2)); }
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
  // ⑥ VMO 20261130205030_SELF: 결과 remaining 묶음은 다음 진단 입력에 다시 오름(묶음마다 3번까지) · 영역은 탐지기 key, 세션 작업은 S16 key
  const mF = path.join(sd, 'work_LOCKFACTS_diag.json'), inF = path.join(sd, 'work_LOCKFACTS_diag_in.json');
  let remaining = []; const prompts = [];
  const o6 = { agent: { withLock: (k, fn) => fn(), runClaude: async p => { calls++; prompts.push(p); return { text: '', code: 0 }; }, lastJsonBlock: () => ({ summary: '', remaining, proposals: [] }) }, imp: { add: () => ({}) } };
  const next = async () => { const m6 = R(mF); m6.lastMs = 0; W(mF, m6); return sw.diagArea(a, o6); };
  W(path.join(sd, 'work_LOCKFACTS.json'), { at: AT, clusters: many.slice(0, 4) }); W(mF, { seen: {}, lastMs: 0 });
  remaining = ['L2|k03', '없는 key']; calls = 0; r = await sw.diagArea(a, o6);
  const K3 = 'S16|A|LOCKFACTS|L2|k03';
  chk('⑥ 진단 4묶음, remaining 1개 = seen 3개, 남은 묶음 기록', r.ok === true && Object.keys(R(mF).seen).length === 3 && !R(mF).seen[K3] && R(mF).remaining.join() === K3, JSON.stringify(R(mF)));
  chk('⑥ 호출 문구에 remaining 형식', prompts[0].includes('"remaining": ["입력 항목 key"]'));
  await next(); chk('⑥ 다음 진단 입력 = 남은 묶음 1개(건수 그대로)', calls === 2 && R(inF).items.map(x => x.key).join() === 'L2|k03');
  await next(); r = await next();
  chk('⑥ 3번 남긴 뒤에는 seen 에 기록', calls === 4 && R(mF).seen[K3].rows === 97 && !R(mF).left[K3] && R(mF).remaining.length === 0);
  r = await next(); chk('⑥ 상한 뒤 건수 그대로 = 진단 안 함', r.why === '새 항목 없음' && calls === 4);
  remaining = []; W(mF, { seen: {}, left: { [K3]: 1 }, lastMs: 0 }); await sw.diagArea(a, o6);
  chk('⑥ remaining 이 비면 전부 seen, 남긴 횟수 지움', Object.keys(R(mF).seen).length === 4 && !R(mF).left[K3]);
  remaining = [V]; W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: {} });
  W(swF, { at: AT, days: 7, sessions_human: 1, clusters: [cl('W|VERIFY', 20, '2026-11-28 21:56:00')], areas: [] }); W(metaF, { seen: { [V]: { rows: 140, at: AT } }, lastMs: 0 });
  await sw.diagWork(o6); chk('⑥ 세션 작업: remaining 이면 앞 seen 유지', R(metaF).seen[V].at === AT && R(metaF).left[V] === 1);
  const mw = R(metaF); mw.lastMs = 0; W(metaF, mw); r = await sw.diagWork(o6); chk('⑥ 세션 작업: 다음 진단에 다시 오름', r.ok === true && R(metaF).left[V] === 2);
  // ⑧ VMO 20261201062850_SELF: 결과 JSON 이 없으면(lastJsonBlock null) 입력 묶음 전부 남김(LEFT_MAX 번까지), 상한 뒤 seen
  const o8 = { agent: { withLock: (k, fn) => fn(), runClaude: async () => { calls++; return { text: '', code: 1 }; }, lastJsonBlock: () => null }, imp: { add: () => ({}) } };
  const next8 = async () => { const m8 = R(mF); m8.lastMs = 0; W(mF, m8); return sw.diagArea(a, o8); };
  W(path.join(sd, 'work_LOCKFACTS.json'), { at: AT, clusters: many.slice(0, 2) }); W(mF, { seen: {}, lastMs: 0 }); calls = 0;
  r = await sw.diagArea(a, o8); const K0 = 'S16|A|LOCKFACTS|L2|k00', K1 = 'S16|A|LOCKFACTS|L2|k01';
  chk('⑧ 결과 JSON 없음 = seen 0개, 입력 2묶음 남김', r.ok === false && Object.keys(R(mF).seen).length === 0 && R(mF).remaining.join() === `${K0},${K1}` && R(mF).left[K0] === 1 && /결과 JSON 없음\(exit 1\)/.test(R(mF).lastResult), JSON.stringify(R(mF)));
  await next8(); chk('⑧ 다음 진단 입력에 2묶음 다시 오름', calls === 2 && R(inF).items.map(x => x.key).join() === 'L2|k00,L2|k01');
  await next8(); await next8();
  chk('⑧ 3번 남긴 뒤 4번째 실패에서 seen 에 기록', calls === 4 && R(mF).seen[K0] && R(mF).seen[K1] && !R(mF).left[K0] && R(mF).remaining.length === 0, JSON.stringify(R(mF)));
  r = await next8(); chk('⑧ 상한 뒤 건수 그대로 = 진단 안 함', r.why === '새 항목 없음' && calls === 4);
  // ⑦ 개선안 20261205162004_SELF(플랜 3.8.3): kinds 열로 프로젝트 종류별 영역 거르기. 빈칸 = 모든 종류, 맥락 kind 없음 = conversion
  W(path.join(root, 'tools', 'Harness', 'rules', 'vmo_work_areas.csv'), 'area,name,path_regex,status,detector,scan_cmd,hint,note,since,kinds\nLOCKFACTS,잠금,x,covered,x.py,x.py,,,,conversion\nVM,vm,x,covered,,,,,,\nSPECGAP,불일치,x,uncovered,,,,,,greenfield\nBOTH,둘,x,uncovered,,,,,,conversion greenfield\n');
  const ids = kind => { sw.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe'), project: kind ? { kind } : undefined }) }); return sw.areas().map(x => x.area).join(); };
  chk('⑦ 맥락 kind 없음 = conversion 영역', ids(null) === 'LOCKFACTS,VM,BOTH', ids(null));
  chk('⑦ conversion = AS-IS 영역 켬, 요구 원장 영역 끔', ids('conversion') === 'LOCKFACTS,VM,BOTH', ids('conversion'));
  chk('⑦ greenfield = AS-IS 영역 끔, 요구 원장 영역 켬', ids('greenfield') === 'VM,SPECGAP,BOTH', ids('greenfield'));
  chk('⑦ 인자 kind 가 맥락보다 우선', sw.areas('greenfield').map(x => x.area).join() === 'VM,SPECGAP,BOTH');
  chk('⑦ kinds 열 없는 종전 표 = 전부 켬', sw.kindOk({ area: 'A' }, 'greenfield') && sw.kindOk({ area: 'A', kinds: '' }, 'conversion'));
  W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: { sessionWorkEnabled: false } });
  sw.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe'), project: { kind: 'greenfield' } }) });
  const ckg = await sw.check(); chk('⑦ greenfield check 에 LOCKFACTS 탐지기 안 돎', !ckg.info.areas.LOCKFACTS && ckg.items.length === 0, JSON.stringify(ckg.info));
  fs.rmSync(root, {recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
