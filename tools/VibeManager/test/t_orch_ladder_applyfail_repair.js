// 진단 사다리 L3 반영 실패 묶음 = 원인 진단(repair) 결과 반영(개선안 20261205140907_SELF) 시험
//   재현 입력 = 20261202163134_SELF(대상 C:/Users/LG/p1_scratch) history 반영 실패 3줄(12-03 11:59:46, 12-04 08:00:52, 12-04 09:44:21)
//   repair = { decision: 'retry', at: '2026-12-04T11:34:15+09:00' } · 기준 시각 = 원장 lastSeen 2026-12-05 13:58
//   사용: node test/t_orch_ladder_applyfail_repair.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-05T13:58:00+09:00');
const KEY = 'L3|applyfail|p1_scratch';
// 개선안 20261212213337_SELF: 권한 막힘 글은 반영할 수 없는 안이라 세지 않음. ①~④ 는 시각을 그대로 두고 글을 검증 실패로 바꾼 줄을 씀
const FAILS = ['2026-12-03T11:59:46+09:00', '2026-12-04T08:00:52+09:00', '2026-12-04T09:44:21+09:00'].map((at, i) => ({ at, by: 'VMO', what: `반영 실패. 검증 실패: 시험 ${i + 1}번 기대값이 다름` }));
const PERM = [
  { at: '2026-12-03T11:59:46+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: Bash 권한 설정이 rm -rf, rm -f 를 승인 필요로 막음.' },
  { at: '2026-12-04T08:00:52+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: 세션 권한이 저장소 밖 경로 삭제를 막음.' },
  { at: '2026-12-04T09:44:21+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: rm -r 실행이 권한 설정에 막힘.' },
];
const REPAIR_LINE = { at: '2026-12-04T11:34:15+09:00', by: 'VMO', what: '반영 실패 진단: 환경 문제로 판단해 다시 시도.' };
const prop = repair => Object.assign({ id: '20261202163134_SELF', status: 'pending', title: '저장소 밖 임시 파일 정리', targets: ['C:/Users/LG/p1_scratch', 'C:/Users/LG/p1_gs_end.txt'], history: FAILS.concat([REPAIR_LINE]) }, repair ? { repair } : {});

function run(tag, props, ladder, o) {
  const key = (o && o.key) || KEY; const at = (o && o.now) || NOW;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladaf-${tag}-`)); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  W('tools/Harness/harness.json', { orch: {} });
  W('.vibe/orch/selfcheck/result.json', { checks: {} });
  if (ladder) W('.vibe/orch/ladder.json', ladder);
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))];
  const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props, get: id => props.find(p => p.id === id) || null }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => ({ byFile: {} }) } });
  const realNow = Date.now; Date.now = () => at; let cands; let up = null;
  try { cands = L.scan().filter(x => x.key === key); if (ladder) up = L.update(cands); } finally { Date.now = realNow; }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  return { cands, up };
}

// ① repair retry(12-04 11:34:15) = 그 앞 실패 3줄 빼고 후보 0건
{ const r = run('retry', [prop({ decision: 'retry', at: '2026-12-04T11:34:15+09:00', cause: '권한 막힘' })]);
  chk('① repair retry 앞 실패 3줄 제외 = L3|applyfail|p1_scratch 후보 0건', r.cands.length === 0, JSON.stringify(r.cands.map(x => x.why))); }
// ② repair 없음 = 종전대로 후보 1건(근거 3건)
{ const r = run('none', [prop(null)]);
  chk('② repair 없음 = 후보 1건, 근거 3건', r.cands.length === 1 && r.cands[0].evidence.length === 3, JSON.stringify(r.cands.map(x => x.evidence.length))); }
// ③ repair revise = 종전대로 셈
{ const r = run('revise', [prop({ decision: 'revise', at: '2026-12-04T11:34:15+09:00' })]);
  chk('③ repair revise = 후보 1건, 근거 3건', r.cands.length === 1 && r.cands[0].evidence.length === 3, JSON.stringify(r.cands.map(x => x.evidence.length))); }
// ④ 앞 진단(12-04 09:05:38) 뒤 새 실패 1건(09:44:21) = status wait, 다시 진단 안 함
{ const runMs = Date.parse('2026-12-04T09:05:38+09:00');
  const ladder = { bundles: { [KEY]: { key: KEY, runs: [{ ms: runMs, at: '2026-12-04T09:05:38+09:00' }], status: 'open' } }, day: '', dayRuns: 0 };
  const r = run('wait', [prop(null)], ladder); const b = r.up && r.up.ladder.bundles[KEY];
  chk('④ 앞 진단 뒤 새 실패 1건 = status wait, 진단 대상 아님', !!b && b.status === 'wait' && /앞 진단 뒤 새 실패 1건\(기준 2\)/.test(b.statusLabel || '') && !r.up.fresh.some(x => x.key === KEY), JSON.stringify(b && { status: b.status, label: b.statusLabel, fresh: r.up.fresh.map(x => x.key) })); }
// 개선안 20261212213337_SELF: 묶음 L3|applyfail|orch-improve.js(firstAt 2026-12-12 13:58:12)의 실제 history 줄
const IMP = ['tools/VibeManager/orch-improve.js']; const at12 = { key: 'L3|applyfail|orch-improve.js', now: Date.parse('2026-12-12T21:29:42+09:00') };
const show = r => JSON.stringify(r.cands.map(x => ({ n: x.evidence.length, why: x.why })));
const NA1 = { at: '2026-12-12T13:52:05+09:00', by: 'VMO', what: "반영 실패. 반영 안 됨: before_after 가 '새 변경 없음'이고 두 원인은 먼저 반영된 안 2건으로 해결됨. · 대상 파일 103개 복원", kind: 'notApplicable', cause: '대상 어긋남', na: '변경 없음' };
const NA2 = { at: '2026-12-12T13:57:59+09:00', by: 'VMO', what: "반영 실패. 반영 안 됨: 개선안 before_after 가 '새 변경 없음'이고 원인 2건이 소스에서 해결돼 고치지 않음. · 대상 파일 103개 복원", kind: 'notApplicable', cause: '대상 어긋남', na: '변경 없음' };
const OUT = { at: '2026-12-12T20:42:46+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: 대상 밖 파일 orch-usercheck.js 를 고쳐야 기대값이 나옴. · 대상 파일 102개 복원', kind: 'fail', cause: '대상 어긋남' };
const DONE = { at: '2026-12-12T13:46:27+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: 20261210164625_INC 로 해결됨. 근거 orch-selfcheck.js:927, 932 · 대상 파일 80개 복원', kind: 'fail', cause: '대상 어긋남' };
const P3 = (id, status, h, repair) => ({ id, status, title: id, targets: IMP, history: [h], repair });
// ⑤ 실제 묶음 3건: 반영할 수 없는 안 2건 빠짐, 남은 실패 1건은 기준 2 미만
{ const r = run('real', [
  P3('20261210173950_INC', 'rejected', NA1, { decision: 'reject', at: '2026-12-12T13:53:48+09:00' }),
  P3('20261210174116_INC', 'rejected', NA2, { decision: 'reject', at: '2026-12-12T13:59:16+09:00' }),
  P3('20261211184855_SELF', 'superseded', OUT, { decision: 'revise', at: '2026-12-12T20:44:49+09:00' })], null, at12);
  chk('⑤ 실제 묶음 3건 = L3|applyfail|orch-improve.js 후보 0건', r.cands.length === 0, show(r)); }
// ⑥ 권한 막힘 글 3줄(kind 칸 없는 옛 줄) = 후보 0건
{ const r = run('perm', [Object.assign(prop(null), { history: PERM })]);
  chk('⑥ 권한 막힘 글 3줄 = 후보 0건', r.cands.length === 0, show(r)); }
// ⑦ 할 일 없음 반려(kind fail, repair reject) 2건 = 후보 0건. 재진단 뒤 새 실패가 있는 안, 사람이 반려한 안(repair 없음)은 종전대로 셈
{ const rj = { decision: 'reject', at: '2026-12-12T13:48:07+09:00' };
  const r = run('noop', [P3('20261210203209_INC', 'rejected', DONE, rj), P3('N2', 'rejected', DONE, rj)], null, at12);
  chk('⑦ 할 일 없음 반려 2건 = 후보 0건', r.cands.length === 0, show(r));
  const old = { decision: 'reject', at: '2026-12-12T13:00:00+09:00' };
  const r2 = run('noop2', [P3('N3', 'rejected', DONE, old), P3('N4', 'rejected', DONE, undefined)], null, at12);
  chk('⑦-2 대조: 실패 앞 재진단, repair 없는 반려 = 후보 1건, 근거 2건', r2.cands.length === 1 && r2.cands[0].evidence.length === 2, show(r2)); }
// ⑧ kind fail 2건, notApplicable 1건, 할 일 없음 반려 1건 = 근거 2건, why 에 제외 건수
{ const F = [P3('F1', 'apply-failed', OUT), P3('F2', 'apply-failed', OUT), P3('F3', 'apply-failed', NA1)];
  const r = run('mix', F, null, at12);
  chk('⑧ fail 2건, notApplicable 1건 = 후보 1건, 근거 2건, why 제외 1건', r.cands.length === 1 && r.cands[0].evidence.length === 2 && /≥ 2 · 반영할 수 없는 안 1건 제외$/.test(r.cands[0].why), show(r));
  const r2 = run('mix2', F.concat([P3('F4', 'rejected', DONE, { decision: 'reject', at: '2026-12-12T13:48:07+09:00' })]), null, at12);
  chk('⑧-2 할 일 없음 반려 1건을 더함 = why 에 두 건수', r2.cands.length === 1 && r2.cands[0].evidence.length === 2 && /반영할 수 없는 안 1건, 할 일 없음 반려 1건 제외$/.test(r2.cands[0].why), show(r2)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
