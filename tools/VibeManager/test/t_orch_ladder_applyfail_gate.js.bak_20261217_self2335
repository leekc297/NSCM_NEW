// 진단 사다리 반영 실패 묶음 = 게이트 시험 실패는 실패한 시험 파일로 묶고, 고친 안이 반영 전이면 대기(개선안 20261212234951_SELF, 20261215005356_SELF) 시험
//   재현 입력 = 개선안 20261210133356_INC, 20261210192343_SELF, 20261211080113_INC, 20261210135828_INC 와 20261204230925~230927_SELF 의 history 반영 실패 줄(뒷부분 줄임)
//   사용: node test/t_orch_ladder_applyfail_gate.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const V = 'tools/VibeManager/';
const AGENT = inc => `반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_orch_agent.js 실패: exit 1 · PASS 63 · FAIL 3 · FAIL 자동 반영 기준 밖 개선안 = 승인 대기 · 사용자 확인 필요 Claude 조치 중단, 개선안 올림 · 원인 engine: sort_check.py:1 정렬 키 비교 결함 · 개선안 등록 ${inc}_INC(승인 대기) / FAIL 같은 제목 2번 = 1건, 사건은 해결 그대로`;
const PACKS = sec => `반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_packs.js 실패: exit 1 · PASS 20 · FAIL 6 · FAIL R1 팩 powerbuilder(asisLang) selftest 종료 코드 0 0.1s 오류 축 asisLang 팩 이름 csharp-winforms 과 다름(powerbuilder) / FAIL R1 팩 sp-first(devMode) selftest 종료 코드 0 ${sec}s 오류 축 devMode 팩 이름 db-first 과 다름(sp-first)`;
const VERIFY = '반영 실패. 검증 실패: 실행한 항목 실패 2건(v1, v2). 2026-12-12 21:14~21:15 실행.';
const P = (id, status, target, fails, ex) => Object.assign({ id, status, title: `안 ${id}`, targets: [target], history: fails.map(([at, what]) => ({ at: `${at}+09:00`, by: 'VMO', what })) }, ex || {});
const FIX = [['20261212210900_SELF', 'orch-agent.js'], ['20261212220032_SELF', 'orch-batch.js'], ['20261212221406_SELF', 'orch-batch.js']];
const agentProps = (st3) => [
  P('20261210133356_INC', 'superseded', `${V}orch-agent.js`, [['2026-12-12T21:05:57', AGENT('20261212210515')]], { supersededBy: FIX[0][0] }),
  P('20261210192343_SELF', 'superseded', `${V}orch-batch.js`, [['2026-12-12T21:25:25', AGENT('20261212212441')]], { supersededBy: FIX[1][0] }),
  P('20261211080113_INC', 'superseded', `${V}orch-batch.js`, [['2026-12-12T22:10:41', AGENT('20261212221002')]], { supersededBy: FIX[2][0] }),
  ...FIX.map(([id, f], i) => P(id, i === 2 && st3 ? st3 : 'pending', V + f, []))];

function run(props, now) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ladgate-')); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  W('tools/Harness/harness.json', { orch: {} }); W('.vibe/orch/selfcheck/result.json', { checks: {} });
  const file = path.join(dir, 'orch-ladder'); delete require.cache[require.resolve(file)]; const L = require(file);
  L.init({ paths: () => ({ root, vibeDir }), improve: { list: () => props, get: id => props.find(p => p.id === id) || null }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => ({ byFile: {} }) } });
  const real = Date.now; Date.now = () => Date.parse(now); let cands; let up;
  try { cands = L.scan().filter(x => x.kind === 'applyfail'); up = L.update(cands); } finally { Date.now = real; }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  return { cands, of: k => cands.find(x => x.key === k), fresh: up.fresh.map(x => x.key), bundles: up.ladder.bundles };
}
const show = r => JSON.stringify(r.cands.map(x => [x.key, x.evidence.length, x.waitLabel || '', x.title]));
const K = 'L3|applyfail|gate:t_orch_agent.js'; const N12 = '2026-12-12T23:40:36+09:00';

// ① 실제 실패 3건, 고친 안 3건 대기
{ const r = run(agentProps(), N12); const b = r.of(K);
  chk('① t_orch_agent.js 게이트 실패 3건 = 시험 이름 1묶음, 근거 3건', r.cands.length === 1 && !!b && b.evidence.length === 3, show(r));
  chk('① 제목에 시험 이름, 실패 건수, 개선안 수', !!b && b.title === 't_orch_agent.js 게이트 실패로 반영 실패 3건(7일), 개선안 3건', b && b.title);
  chk('① 고친 안 3건 pending = 대기, 진단 대상 아님', !!b && b.wait === true && b.waitLabel === `고친 안 반영 대기(${FIX.map(x => x[0]).join(', ')})` && !r.fresh.includes(K) && r.bundles[K].status === 'wait', JSON.stringify({ label: b && b.waitLabel, fresh: r.fresh }));
  chk('① orch-batch.js 파일 묶음 0건', !r.of('L3|applyfail|orch-batch.js')); }
// ② 고친 안 1건이 다시 실패, 반려, 또는 없음
for (const st of ['apply-failed', 'rejected', 'cancel']) { const r = run(agentProps(st), N12); const b = r.of(K);
  chk(`② 고친 안 1건 ${st} = 대기 없이 진단 대상`, !!b && !b.wait && b.evidence.length === 3 && r.fresh.includes(K), JSON.stringify(r.fresh)); }
{ const r = run(agentProps().filter(p => p.id !== FIX[2][0]), N12); chk('② 고친 안을 못 찾음 = 대기 없이 진단 대상', !!r.of(K) && !r.of(K).wait && r.fresh.includes(K)); }
// ③ 검증 실패 1건은 게이트 묶음에 섞이지 않음
{ const r = run(agentProps().concat(P('20261210135828_INC', 'superseded', `${V}orch-agent.js`, [['2026-12-12T21:15:59', VERIFY]], { supersededBy: '20261212211926_SELF' }), P('20261212211926_SELF', 'pending', `${V}orch-agent.js`, [])), N12);
  chk('③ 검증 실패 1건을 더함 = orch-agent.js 파일 묶음 0건, 게이트 묶음 근거 3건', !r.of('L3|applyfail|orch-agent.js') && !!r.of(K) && r.of(K).evidence.length === 3, show(r)); }
// ④ 대상이 다른 안 3건의 t_packs.js 실패 4건. 대상 이름 끝의 ' (신규)' 와 '/'
{ const FP = 'Doc/vm_multi_project/p7/factpack/ (신규)'; const N5 = '2026-12-05T13:00:00+09:00';
  const r = run([P('20261204230925_SELF', 'apply-failed', 'tools/packs/asis-lang/powerbuilder/selftest.js (신규)', [['2026-12-05T10:49:05', PACKS('1.7')]]),
    P('20261204230926_SELF', 'apply-failed', FP, [['2026-12-05T11:11:26', PACKS('1.9')], ['2026-12-05T11:24:36', PACKS('1.9')]]),
    P('20261204230927_SELF', 'apply-failed', 'Doc/vm_multi_project/p7/count_compare.md (신규)', [['2026-12-05T12:11:51', PACKS('1.8')]])], N5);
  const b = r.of('L3|applyfail|gate:t_packs.js'); chk('④ t_packs.js 실패 4건 = 1묶음, 근거 4건, 개선안 3건', r.cands.length === 1 && !!b && b.evidence.length === 4 && /개선안 3건$/.test(b.title), show(r));
  chk("④ 이름이 ' (신규)' 인 묶음 0건", !r.cands.some(x => /\|\s*\(신규\)$/.test(x.key)));
  const r2 = run([P('A', 'apply-failed', FP, [['2026-12-05T11:11:26', VERIFY], ['2026-12-05T11:24:36', VERIFY]])], N5); chk('④ 폴더 대상 검증 실패 2건 = 폴더 이름 묶음', r2.cands.length === 1 && !!r2.of('L3|applyfail|factpack'), show(r2)); }
// ⑤ 게이트 시험이 아닌 실패는 종전 파일 묶음
{ const two = w => run([P('A', 'apply-failed', `${V}orch-agent.js`, [['2026-12-12T21:15:59', w]]), P('B', 'apply-failed', `${V}orch-agent.js`, [['2026-12-12T21:20:59', w]])], N12);
  const r = two(VERIFY); const b = r.of('L3|applyfail|orch-agent.js'); chk('⑤ 검증 실패 2건 = 종전 파일 묶음', r.cands.length === 1 && !!b && b.evidence.length === 2 && b.title === 'orch-agent.js 대상 개선안 반영 실패 2건(7일)' && r.fresh.includes(b.key), show(r));
  const s = two('반영 실패. 게이트에서 새로 어긋난 항목 1건: S11 orch-agent.js 문장 규칙 위반 1건'); chk('⑤ S11 실패 2건 = 종전 파일 묶음', s.cands.length === 1 && !!s.of('L3|applyfail|orch-agent.js'), show(s)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
