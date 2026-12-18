// 진단 사다리 L3 사용자 지적 재발 = 반영 효력 뒤 생긴 항목만(개선안 20261120184003_SELF) 시험
//   2026-11-20 실제 기록으로 재현: ui.json miss 25건 · 개선안 20261120131343_SELF_2(U8, needsReload) · activations.jsonl · U21 recur 사건 2건 · 개선안 20261120172524_SELF(U21)
//   경로 = orch-usercheck check()(감지기 ms · 같은 key 최신 남김 · state.json itemMs) → 자가진단 결과처럼 ms 를 뺀 S13 항목 → orch-ladder scan()
//   사용: node test/t_orch_ladder_recur_time.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = 1795172198701; // 2026-11-20 19:56:38 자가진단 result.json ms
const T = s => Date.parse(s);
// 실제 기록(2026-11-20 .vibe/orch/usercheck/ui.json miss [ms, tab, gapMs, received, total])
const MISS = [[1795139029264, 'inc', 69091, 112, 114], [1795139029281, 'inc', 69091, 113, 114], [1795139029302, 'inc', 69091, 114, 114], [1795139758067, 'inc', 794664, 115, 115], [1795139840689, 'inc', 82128, 116, 117], [1795139840764, 'inc', 82128, 117, 117], [1795140707952, 'inc', 556732, 118, 119], [1795140707975, 'inc', 556732, 119, 119], [1795140960760, 'inc', 248888, 120, 120], [1795141579731, 'inc', 147195, 121, 123], [1795141579753, 'inc', 147195, 122, 123], [1795141579782, 'inc', 147195, 123, 123], [1795142484738, 'inc', 481533, 124, 126], [1795142484759, 'inc', 481533, 125, 126], [1795142484775, 'inc', 481533, 126, 126], [1795143357322, 'inc', 872618, 127, 127], [1795144226223, 'inc', 1742100, 128, 128], [1795144505221, 'inc', 2021094, 129, 129], [1795147052464, 'inc', 2446144, 130, 130], [1795147594542, 'inc', 3089205, 131, 131], [1795147837273, 'inc', 243138, 132, 132], [1795147880748, 'inc', 286398, 133, 133], [1795148440512, 'inc', 410394, 134, 134], [1795149292294, 'inc', 1267871, 135, 135], [1795149615889, 'inc', 1589000, 136, 136]];
// 실제 activations.jsonl(창 로드 ms) 일부 + 잠금 정리 줄(kind 있음 = 로드 아님)
const ACTS = [1795140527976, 1795142622914, 1795150528179, 1795151567000, 1795152243962, 1795154229226, 1795158694757, 1795160285160, 1795165099422, 1795165413194, 1795167272493, 1795167988810, 1795168613996, 1795169834991];
const U8_FIX = { id: '20261120131343_SELF_2', status: 'applied', title: 'U8 표시 누락 보완', selfKey: 'S13|U8|inc', check: 'S13', needsReload: true, appliedMs: 1795148842813, history: [], targets: ['tools/VibeManager/orchestra.js'] };
const U21_FIX = { id: '20261120172524_SELF', status: 'applied', title: 'U21 감지기 추가', selfKey: 'S13|U21', check: 'S13', needsReload: true, appliedMs: 1795163670380, history: [], targets: ['tools/VibeManager/orch-usercheck.js'] };
const U21_FAILED = { id: '20261119220749_SELF', status: 'apply-failed', title: 'S3 설치본 차이 보완', selfKey: 'S3|orch-selfcheck.js', history: [{ at: '2026-11-19T22:18:00+09:00', what: '반영 실패. 게이트' }], targets: ['tools/VibeManager/orch-selfcheck.js'] };
const EV = [
  { type: 'incident', id: '20261120_002620_R12_ALL_3', rule: 'R12', sig: 'R12|S3|orch-selfcheck.js', ms: T('2026-11-20T00:26:20+09:00'), title: 'VM 자가진단 S3 설치본 차이' },
  { type: 'incident', id: '20261120_114124_R12_ALL_2', rule: 'R12', sig: 'R12|S3|orch-selfcheck.js', ms: T('2026-11-20T11:41:24+09:00'), title: 'VM 자가진단 S3 설치본 차이' },
];

function setup(tag, miss, props, acts) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladrt-${tag}-`)); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'vm');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
  W('tools/Harness/harness.json', { orch: { selfDiagGapMin: 60, selfLightMin: 10 } });
  W('vm/user_checks.json', { items: [{ id: 'U8', detector: 'uiShown', params: { gapMin: 10 }, status: 'active', quote: 'VMO 화면 표시' }, { id: 'U21', detector: 'applyFailRepeat', params: {}, status: 'active', quote: '반영 실패 반복' }] });
  W('.vibe/orch/usercheck/ui.json', { miss: miss.map(([ms, tab, gapMs, received, total]) => ({ ms, tab, gapMs, received, total, shownAt: '', srcAt: '', srcId: '' })) });
  W('.vibe/orch/activations.jsonl', acts.map(ms => JSON.stringify({ at: '', ms, pid: 1 })).concat([JSON.stringify({ at: '', kind: 'lock.stopclean', what: '중지 뒤 잠금 정리' })]).join('\n') + '\n');
  // ① usercheck: 고정 시각으로 감지기 실행
  delete require.cache[require.resolve(path.join(dir, 'orch-usercheck'))];
  const uc = require(path.join(dir, 'orch-usercheck'));
  const mods = { 'orch-watch': { list: () => [] }, 'orch-improve': { list: () => props, meta: () => null }, 'orch-state': { snapshot: () => ({ chains: [] }) }, 'orch-selfcheck': { autoEligible: () => ({ ok: false }) }, 'orch-history': { redact: s => s } };
  uc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, mods, events: () => EV, sessionDirs: [] });
  const realNow = Date.now; Date.now = () => NOW; let r; try { r = uc.check(); } finally { Date.now = realNow; }
  // ② 자가진단 결과처럼 ms 를 뺀 항목(orch-selfcheck.js s13 이 uid, quote 만 붙임)
  const items = r.items.map(it => ({ level: it.level, what: `${it.uid} ${it.what}`, detail: it.detail, key: it.key, uid: it.uid, quote: it.quote }));
  W('.vibe/orch/selfcheck/result.json', { at: '', ms: NOW, checks: { S13: { items, ms: NOW } } });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))];
  const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props }, ledger: { ready: () => true, init() { }, stats: () => null } });
  const st = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'state.json'), 'utf8'));
  return { r, items, cands: L.scan(), st };
}
const keysOf = c => c.map(x => x.key);

// ① 실제 기록: U8 miss 마지막 13:40:15 = 반영 13:27 뒤, 창 로드 13:55:28 전 → 후보 0건
const a = setup('a', MISS, [U8_FIX, U21_FIX, U21_FAILED], ACTS);
const u8 = a.r.items.filter(it => it.key === 'S13|U8|inc');
chk('① U8 감지기 항목 1건(같은 key) · ms = 가장 최신 miss 1795149615889(13:40:15)', u8.length === 1 && u8[0].ms === 1795149615889, JSON.stringify(u8.map(x => x.ms)));
chk('① state.json itemMs[S13|U8|inc] = 1795149615889', a.st.itemMs && a.st.itemMs['S13|U8|inc'] === 1795149615889);
chk('① 반영 시각(appliedMs 1795148842813) 뒤 항목이라 종전 규칙이면 재발로 셈', 1795149615889 > U8_FIX.appliedMs);
chk('① L3|usercheck|U8 후보 0건(효력 = 창 로드 13:55:28 1795150528179)', !keysOf(a.cands).includes('L3|usercheck|U8'), keysOf(a.cands).join(','));
// ② U21 recur 2건(00:26, 11:41) · 반영 17:34 → 후보 0건
const u21 = a.r.items.filter(it => /^S13\|U21\|recur\|/.test(it.key));
chk('② U21 recur 항목 2건 · ms = 사건 ms(00:26, 11:41)', u21.length === 2 && u21.every(it => it.ms === T('2026-11-20T00:26:20+09:00') || it.ms === T('2026-11-20T11:41:24+09:00')), JSON.stringify(u21.map(x => x.ms)));
chk('② L3|usercheck|U21 후보 0건', !keysOf(a.cands).includes('L3|usercheck|U21'));
// ③ 효력 시각 뒤 miss 1건(14:03:20) → U8 후보 1건
const b = setup('b', MISS.concat([[1795151000000, 'inc', 700000, 137, 138]]), [U8_FIX, U21_FIX, U21_FAILED], ACTS);
const bc = b.cands.filter(x => x.key === 'L3|usercheck|U8');
chk('③ 효력 뒤 miss 1건 → L3|usercheck|U8 후보 1건', bc.length === 1, bc.map(x => x.why).join(' / '));
chk('③ 같은 key 묶기 = 최신 ms 1795151000000 남김', b.st.itemMs['S13|U8|inc'] === 1795151000000);
// ④ needsReload 인데 반영 뒤 창 로드 기록 없음 = 효력 전 → 제외
const c = setup('c', MISS.concat([[1795151000000, 'inc', 700000, 137, 138]]), [Object.assign({}, U8_FIX, { appliedMs: 1795150900000 })], ACTS.filter(m => m < 1795150900000));
chk('④ 창 로드 기록 없음 → U8 후보 0건', !keysOf(c.cands).includes('L3|usercheck|U8'));
// ⑤ needsReload 아님 = appliedMs 가 효력 시각
const d = setup('d', MISS, [Object.assign({}, U8_FIX, { needsReload: false })], ACTS);
chk('⑤ needsReload 아님 · 항목 13:40:15 > appliedMs 13:27 → U8 후보 1건', keysOf(d.cands).includes('L3|usercheck|U8'));
const e = setup('e', MISS, [Object.assign({}, U8_FIX, { needsReload: false, appliedMs: 1795149700000 })], ACTS);
chk('⑤ needsReload 아님 · 항목 13:40:15 < appliedMs 13:41:40 → U8 후보 0건', !keysOf(e.cands).includes('L3|usercheck|U8'));
// ⑥~⑧ 개선안 20261123112024_SELF: 감지기 추가 개선안은 '고친 뒤 재발' 근거가 아님 · 근거 로그가 지워진 항목은 resolved 아님
//   실사건 2026-11-20: 개선안 20261120151817_SELF_2(U18 감지기 추가, sig sn|newdet, 반영 16:07 · needsReload) → 19:17 이후 S13 항목 S13|U18|sub|J20261120_191752|SCP0028|710 → L3|usercheck|U18 이 생김
const U18_DET = { id: '20261120151817_SELF_2', status: 'applied', sig: 'sn|newdet|resumerestartfromstart', title: '사용자 지적 감지기 추가 U18 resumeRestartFromStart', selfKey: 'S13|U18', check: 'S13', needsReload: true, appliedMs: 1795158459535, history: [], targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/user_checks.json', 'tools/VibeManager/test/t_orch_usercheck.js'] };
const U18_KEY = 'S13|U18|sub|J20261120_191752|SCP0028|710';
const U18_MS = 1795170000000; // 2026-11-20 19:20:00 · 감지기 효력(반영 뒤 첫 창 로드 1795158694757 16:11) 뒤
function setupU18(tag, props, withLog) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladrt-${tag}-`)); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
  W('tools/Harness/harness.json', { orch: {} });
  W('tools/VibeManager/user_checks.json', { items: [] });
  W('.vibe/orch/activations.jsonl', ACTS.map(ms => JSON.stringify({ at: '', ms, pid: 1 })).join('\n') + '\n');
  if (withLog) W('.vibe/jobs/J20261120_191752/SCP0028.log', '↻ 작업 재개: 1/6단계\n');
  const it = { level: 'fail', what: 'U18 재개 단계를 세부 진행 처음부터 다시 돎 SCP0028', detail: '.vibe\\jobs\\J20261120_191752\\SCP0028.log 710줄', key: U18_KEY, uid: 'U18', quote: '' };
  W('.vibe/orch/selfcheck/result.json', { at: '', ms: NOW, checks: { S13: { items: [it], ms: NOW } } });
  W('.vibe/orch/usercheck/state.json', { itemMs: { [U18_KEY]: U18_MS } });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))];
  const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props }, ledger: { ready: () => true, init() { }, stats: () => null } });
  return { root, L, cands: L.scan() };
}
const f6 = setupU18('f', [U18_DET], true);
chk('⑥ 감지기 추가 개선안 20261120151817_SELF_2 + S13 항목 → L3|usercheck|U18 없음', !keysOf(f6.cands).includes('L3|usercheck|U18'), keysOf(f6.cands).join(','));
const f6l2 = f6.cands.find(x => x.key === 'L2|usercheck-first|U18');
chk('⑥ L2|usercheck-first|U18 첫 감지(동작 수정 없음) 1건', !!f6l2 && f6l2.level === 'L2' && /첫 감지\(동작 수정 없음\)/.test(f6l2.title || ''), f6l2 ? `${f6l2.key} ${f6l2.title}` : '없음');
// 개선안 20261213043228_SELF: 고친 안은 글(title, sig, evidence)이 지적을 가리켜야 세므로 가짜 안 3건(T_FAKE_BEH, T_FAKE_U21_FIX, T_U8_FIX0)에 근거 줄을 둠
const BEH_FIX = { id: 'T_FAKE_BEH', status: 'applied', sig: 'sn|fix|resume', title: '재개 단계 안 끊긴 지점부터 이어 돌기', evidence: 'S13 항목 U18', selfKey: 'S13|U18|sub', check: 'S13', needsReload: false, appliedMs: 1795160000000, history: [], targets: ['tools/VibeManager/job-runner.js', 'tools/VibeManager/test/t_job_runner.js'] };
const f7 = setupU18('g', [U18_DET, BEH_FIX], true);
const f7c = f7.cands.find(x => x.key === 'L3|usercheck|U18');
chk('⑦ 동작 파일(job-runner.js)을 고친 applied 개선안 추가 → L3|usercheck|U18 1건', !!f7c, keysOf(f7.cands).join(','));
chk('⑦ L3 근거에 감지기 추가 개선안은 빠지고 동작 수정 개선안만', !!f7c && f7c.evidence.filter(x => x.src === 'applied').map(x => x.proposal).join(',') === 'T_FAKE_BEH', f7c ? f7c.evidence.filter(x => x.src === 'applied').map(x => x.proposal).join(',') : '');
// ⑧ 묶음이 열린 뒤 항목이 사라짐: job 폴더 없음 = 근거 삭제(resolved 아님) · job 로그 있음 = resolved
const f8 = setupU18('h', [U18_DET, BEH_FIX], false);
f8.L.update(f8.cands); const r8 = f8.L.update([]).ladder.bundles['L3|usercheck|U18'];
chk('⑧ job 폴더 없음 → gone 근거 삭제(resolved 아님)', !!r8 && r8.status === 'gone' && r8.statusLabel === '근거 삭제', r8 ? `${r8.status} ${r8.statusLabel || ''}` : '묶음 없음');
const f9 = setupU18('i', [U18_DET, BEH_FIX], true);
f9.L.update(f9.cands); const r9 = f9.L.update([]).ladder.bundles['L3|usercheck|U18'];
chk('⑧ job 로그 있음 → resolved', !!r9 && r9.status === 'resolved' && !r9.statusLabel, r9 ? r9.status : '묶음 없음');
// ⑨~⑩ 개선안 20261123122722_SELF(검증 ⑥ ⑦): 감지기 개선안은 감시 시작점, kind fix 개선안이 나온 뒤부터 재발 판정
//   실기록 .vibe/orch/proposals/20261120114810_SELF.json(U13), 20261120172524_SELF.json(U21) · targets 감지기 파일 3개 · sig sn|newdet
const DET_T = ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/user_checks.json', 'tools/VibeManager/test/t_orch_usercheck.js'];
const U13_DET = { id: '20261120114810_SELF', status: 'applied', sig: 'sn|newdet|reloadresumemissing', title: '사용자 지적 감지기 추가 U13', selfKey: 'S13|U13', check: 'S13', needsReload: true, appliedMs: 1795143329854, history: [], targets: DET_T };
const U21_DET = { id: '20261120172524_SELF', status: 'applied', sig: 'sn|newdet|applyfailrepeat', title: '사용자 지적 감지기 추가 U21', selfKey: 'S13|U21', check: 'S13', needsReload: true, appliedMs: 1795163670380, history: [], targets: DET_T };
const KIND_MS = 1795170000000; // 두 감지기 효력(반영 뒤 첫 창 로드 13:40, 17:58) 뒤
function setupKind(tag, props) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladrt-${tag}-`)); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
  W('tools/Harness/harness.json', { orch: {} });
  W('tools/VibeManager/user_checks.json', { items: [] });
  W('.vibe/orch/activations.jsonl', ACTS.map(ms => JSON.stringify({ at: '', ms, pid: 1 })).join('\n') + '\n');
  const items = [{ level: 'fail', what: 'U13 다시 로드 뒤 재개 누락', detail: 'd', key: 'S13|U13|x', uid: 'U13', quote: '' }, { level: 'fail', what: 'U21 반영 실패 반복', detail: 'd', key: 'S13|U21|recur|x', uid: 'U21', quote: '' }];
  const rf = W('.vibe/orch/selfcheck/result.json', { at: '', ms: NOW, checks: { S13: { items, ms: NOW } } });
  W('.vibe/orch/usercheck/state.json', { itemMs: { 'S13|U13|x': KIND_MS, 'S13|U21|recur|x': KIND_MS } });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))];
  const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props }, ledger: { ready: () => true, init() { }, stats: () => null } });
  const cands = L.scan(); const s13n = ((JSON.parse(fs.readFileSync(rf, 'utf8')).checks.S13 || {}).items || []).length;
  return { root, L, cands, s13n };
}
const k9 = setupKind('k9', [U13_DET, U21_DET]);
chk('⑨(검증 ⑥) proposalKind: 감지기 개선안 2건 = detector', k9.L.proposalKind(U13_DET) === 'detector' && k9.L.proposalKind(U21_DET) === 'detector' && k9.L.proposalKind(Object.assign({}, U21_DET, { sig: '' })) === 'detector', `${k9.L.proposalKind(U13_DET)},${k9.L.proposalKind(U21_DET)}`);
const k9l3 = keysOf(k9.cands).filter(k => /^L3\|usercheck\|U(13|21)$/.test(k));
chk('⑨(검증 ⑥) 감지기 개선안 20261120114810_SELF, 20261120172524_SELF 만 반영 → U13, U21 L3 후보 0건', k9l3.length === 0, `L3 ${k9l3.length}건 · ${keysOf(k9.cands).join(',')}`);
chk('⑨(검증 ⑥) S13 항목 2건 그대로 · L2 첫 감지 2건', k9.s13n === 2 && keysOf(k9.cands).filter(k => /^L2\|usercheck-first\|U(13|21)$/.test(k)).length === 2, `S13 ${k9.s13n}건`);
const U21_FIXK = { id: 'T_FAKE_U21_FIX', status: 'applied', sig: 'sn|fix|applyfail', title: '반영 실패 반복 원인 보완', evidence: 'S13 항목 U21', selfKey: 'S13|U21|recur', check: 'S13', needsReload: false, appliedMs: 1795166000000, history: [], targets: ['tools/VibeManager/orch-improve.js'] };
const k10 = setupKind('k10', [U13_DET, U21_DET, U21_FIXK]);
const k10l3 = keysOf(k10.cands).filter(k => /^L3\|usercheck\|/.test(k));
chk('⑩(검증 ⑦) fix 개선안 효력(1795166000000) 뒤 항목 → L3 후보 1건(U21)', k10.L.proposalKind(U21_FIXK) === 'fix' && k10l3.length === 1 && k10l3[0] === 'L3|usercheck|U21', k10l3.join(','));
chk('⑩(검증 ⑦) kind 저장값 우선(kind fix 이면 targets 무시)', k10.L.proposalKind(Object.assign({}, U21_DET, { kind: 'fix' })) === 'fix');
// ⑪ 개선안 20261209165117_SELF(L4 원장 20261204025953_VISION 단계 1): 감지 조건 묶음(usercheck)은 효력 뒤 S13 fail 수로 L4 판정, 서명(R12 단독)은 why 에 표시만
//   표본 = 20261202091416_SELF recurSig rules ["R12"], events type incident · 효력 뒤 R12 사건 1건 · S13|U8 fail 효력 전 1건(12-03 14:54)
function setupSig(tag, afterN, orch) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladrt-${tag}-`)); const vibeDir = path.join(root, '.vibe'); const now = Date.now(); const EFF = now - 24 * 3600000;
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
  W('tools/Harness/harness.json', { orch: orch || {} }); W('tools/VibeManager/user_checks.json', { items: [] });
  const FIX0 = { id: 'T_U8_FIX0', status: 'applied', sig: 'sn|fix|u8', title: '첫 보완', evidence: 'S13 항목 U8', selfKey: 'S13|U8', check: 'S13', needsReload: false, appliedMs: EFF - 10 * 86400000, history: [], targets: ['tools/VibeManager/workbench.js'] };
  const ST = { id: 'T_U8_STRUCT', status: 'applied', level: 'L3', title: '구조 보완', needsReload: false, appliedMs: EFF, history: [], targets: ['tools/VibeManager/orch-viewlist.js'], recurSig: { rules: ['R12'], funcs: [], events: [{ type: 'incident', noRunId: false, running: false }] } };
  W('.vibe/orch/ladder.json', { bundles: { 'L3|usercheck|U8': { key: 'L3|usercheck|U8', level: 'L3', kind: 'usercheck', status: 'open', evidence: [], runs: [{ ms: EFF - 3600000, level: 'L3', proposal: 'T_U8_STRUCT' }] } }, day: '', dayRuns: 0 });
  W('.vibe/orch/incidents/T_R12_after.json', { id: 'T_R12_after', rule: 'R12', ms: EFF + 3600000, title: 'S5 실행 오류: orch-batch.writeOpen 오류 3회' });
  const items = [{ level: 'fail', what: 'U8 VMO prop 화면 표시 누락', detail: 'd', key: 'S13|U8|prop', uid: 'U8', ms: EFF - 4 * 3600000 }];
  for (let i = 0; i < afterN; i++) items.push({ level: 'fail', what: 'U8 VMO prop 화면 표시 누락', detail: `효력 뒤 ${i + 1}`, key: `S13|U8|a${i}`, uid: 'U8', ms: EFF + (i + 2) * 3600000 });
  W('.vibe/orch/selfcheck/result.json', { at: '', ms: now, checks: { S13: { items, ms: now } } });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))]; const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => [FIX0, ST] }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => null } });
  return { root, cands: L.scan() };
}
const g0 = setupSig('g0', 0); const g0k = keysOf(g0.cands); const g0b = g0.cands.find(b => b.key === 'L3|usercheck|U8');
// 개선안 20261210013334_SELF: R12 단독, type incident = 넓은 조건이라 서명 재발을 세지 않음(종전 1건 → 0건). 개선안 20261210015831_SELF: why 표시 = 재발 미측정(넓은 조건)
chk('⑪-1 효력 뒤 S13|U8 fail 0건, 서명 R12 단독(넓은 조건, 미측정) = L4|struct|usercheck|U8 미생성, L3 유지', !g0k.includes('L4|struct|usercheck|U8') && !!g0b && /효력 뒤 근거 0건 < 1/.test(g0b.why) && /재발 미측정\(넓은 조건 R12, incident\)\(표시만\)/.test(g0b.why) && !/서명 재발/.test(g0b.why), `${g0k.join(',')} · ${g0b && g0b.why}`);
const g2 = setupSig('g2', 2); const g2b = g2.cands.find(b => b.key === 'L4|struct|usercheck|U8');
chk('⑪-2 효력 뒤 S13|U8 fail 2건 = L4|struct|usercheck|U8 생성, 서명은 why 에 표시만', !!g2b && g2b.level === 'L4' && /효력 뒤 근거 1건 ≥ 1/.test(g2b.why) && /\(표시만\)/.test(g2b.why) && g2b.evidence.every(e => e.src !== 'recur'), g2b ? g2b.why : keysOf(g2.cands).join(','));
const g3 = setupSig('g3', 0, { l4ByFileEdits: true });
chk('⑪-3 l4ByFileEdits true(종전 동작) = 서명 안 봄, L4 미생성', !keysOf(g3.cands).includes('L4|struct|usercheck|U8') && !/서명/.test((g3.cands.find(b => b.key === 'L3|usercheck|U8') || {}).why || ''), keysOf(g3.cands).join(','));
// ⑫ 개선안 20261210015831_SELF: 반복 수정 묶음(edits)은 효력 뒤 건수가 효력 전 같은 길이 구간 건수보다 많을 때만 L4
function setupBase(tag, sig, before, after, evs) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladrt-${tag}-`)); const vibeDir = path.join(root, '.vibe'); const now = Date.now(); const EFF = now - 24 * 3600000;
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
  W('tools/Harness/harness.json', { orch: {} }); W('tools/VibeManager/user_checks.json', { items: [] });
  const ST = { id: 'T_STRUCT', status: 'applied', level: 'L3', title: '구조 보완', needsReload: false, appliedMs: EFF, history: [], targets: ['tools/VibeManager/workbench.js'], recurSig: sig };
  W('.vibe/orch/ladder.json', { bundles: { 'L3|edits|workbench.js': { key: 'L3|edits|workbench.js', level: 'L3', kind: 'edits', status: 'open', evidence: [], runs: [{ ms: EFF - 3600000, level: 'L3', proposal: 'T_STRUCT' }] } }, day: '', dayRuns: 0 });
  const rule = (sig.rules || [])[0]; const inc = (n, t0, k) => { for (let i = 0; i < n; i++) W(`.vibe/orch/incidents/T_${k}${i}.json`, { id: `T_${k}${i}`, rule, ms: t0 + i * 60000 }); };
  if (rule) { inc(before, EFF - 5 * 3600000, 'before'); inc(after, EFF + 5 * 3600000, 'after'); }
  if (evs) W('.vibe/orch/events.jsonl', evs(EFF).map(e => JSON.stringify(e)).join('\n') + '\n');
  W('.vibe/orch/selfcheck/result.json', { at: '', ms: now, checks: { S9: { items: [{ key: 'S9|file|workbench.js', what: 'workbench.js 7일 안 변경 기록 9건' }] } } });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))]; const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => [ST] }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => null } });
  const cands = L.scan(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  return { l3: cands.find(b => b.key === 'L3|edits|workbench.js'), l4: cands.find(b => b.key === 'L4|struct|edits|workbench.js') };
}
const wy = x => ((x.l4 || x.l3) || {}).why || ''; const R14 = { rules: ['R14'], funcs: [], events: [] };
const h1 = setupBase('h1', R14, 3, 2); chk('⑫-1 효력 전 3건, 효력 뒤 2건 = L4 미생성, why 에 두 건수', !h1.l4 && !!h1.l3 && /효력 뒤 2건 ≤ 효력 전 3건/.test(wy(h1)), wy(h1));
const h2 = setupBase('h2', R14, 2, 2); chk('⑫-2 효력 전 2건, 효력 뒤 2건(같음) = L4 미생성', !h2.l4 && !!h2.l3 && /효력 뒤 2건 ≤ 효력 전 2건/.test(wy(h2)), wy(h2));
const h3 = setupBase('h3', R14, 1, 2); chk('⑫-3 효력 전 1건, 효력 뒤 2건 = L4 생성, why 에 두 건수', !!h3.l4 && !h3.l3 && /서명 재발 2건\(R14 2\) · 효력 전 같은 길이 구간 1건/.test(wy(h3)), wy(h3));
const h4 = setupBase('h4', { rules: ['R12'], funcs: [], events: [] }, 0, 2); chk('⑫-4 넓은 조건 R12 단독 = 재발 미측정, L4 미생성', !h4.l4 && !!h4.l3 && /재발 미측정\(넓은 조건 R12\), L4 올림 보류/.test(wy(h4)), wy(h4));
const h5 = setupBase('h5', { rules: [], funcs: [], events: [{ type: 'chain.error' }] }, 0, 0, E => [{ type: 'chain.error', ms: E + 3600000 }]); chk('⑫-5 이벤트 기록이 기준 구간보다 늦게 시작 = 기준선 미확인 표시', !!h5.l4 && /기준선 미확인/.test(wy(h5)), wy(h5));
for (const t of [g0, g2, g3]) { try { fs.rmSync(t.root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
for (const t of [k9, k10]) { try { fs.rmSync(t.root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
for (const t of [f6, f7, f8, f9]) { try { fs.rmSync(t.root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
