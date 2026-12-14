// 진단 사다리 L3 반영 실패 묶음 = 원인 진단(repair) 결과 반영(개선안 20261205140907_SELF) 시험
//   재현 입력 = 20261202163134_SELF(대상 C:/Users/LG/p1_scratch) history 반영 실패 3줄(12-03 11:59:46, 12-04 08:00:52, 12-04 09:44:21)
//   repair = { decision: 'retry', at: '2026-12-04T11:34:15+09:00' } · 기준 시각 = 원장 lastSeen 2026-12-05 13:58
//   사용: node test/t_orch_ladder_applyfail_repair.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-05T13:58:00+09:00');
const KEY = 'L3|applyfail|p1_scratch';
const FAILS = [
  { at: '2026-12-03T11:59:46+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: Bash 권한 설정이 rm -rf, rm -f 를 승인 필요로 막음.' },
  { at: '2026-12-04T08:00:52+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: 세션 권한이 저장소 밖 경로 삭제를 막음.' },
  { at: '2026-12-04T09:44:21+09:00', by: 'VMO', what: '반영 실패. 반영 안 됨: rm -r 실행이 권한 설정에 막힘.' },
];
const REPAIR_LINE = { at: '2026-12-04T11:34:15+09:00', by: 'VMO', what: '반영 실패 진단: 환경 문제로 판단해 다시 시도.' };
const prop = repair => Object.assign({ id: '20261202163134_SELF', status: 'pending', title: '저장소 밖 임시 파일 정리', targets: ['C:/Users/LG/p1_scratch', 'C:/Users/LG/p1_gs_end.txt'], history: FAILS.concat([REPAIR_LINE]) }, repair ? { repair } : {});

function run(tag, props, ladder) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `ladaf-${tag}-`)); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  W('tools/Harness/harness.json', { orch: {} });
  W('.vibe/orch/selfcheck/result.json', { checks: {} });
  if (ladder) W('.vibe/orch/ladder.json', ladder);
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))];
  const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props, get: id => props.find(p => p.id === id) || null }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => ({ byFile: {} }) } });
  const realNow = Date.now; Date.now = () => NOW; let cands; let up = null;
  try { cands = L.scan().filter(x => x.key === KEY); if (ladder) up = L.update(cands); } finally { Date.now = realNow; }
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
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
