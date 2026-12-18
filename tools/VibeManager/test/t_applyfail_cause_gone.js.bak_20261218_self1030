// 여러 안을 함께 막은 시험 실패가 자가진단 S2 에서 다시 통과하면 진단 사다리와 U21 이 세지 않음(개선안 20261214225751_SELF)
//   재현 입력 = 2026-12-13 ~ 12-14 개선안 history 의 반영 실패 줄(묶음 L3|applyfail|orch-usercheck.js 11건, orch-selfcheck.js 4건). 글은 시험 문장과 꼬리 첫 부분 사본
//   사용: node test/t_applyfail_cause_gone.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-14T22:57:00+09:00'); const S2AT = '2026-12-14T22:00:00+09:00'; const tmps = [];
// 실제 글: 개선안 번호와 잘린 끝 숫자만 줄마다 다름
const agentWhat = (inc, cut, n) => `반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_orch_agent.js 실패: exit 1 · PASS 63 · FAIL ${n || 3} · FAIL 자동 반영 기준 밖 개선안 = 승인 대기 · 사용자 확인 필요 Claude 조치 중단, 개선안 올림 · 원인 engine: sort_check.py:1 정렬 키 비교 결함 · 개선안 등록 ${inc}_INC(승인 대기) / FAIL 같은 제목 2번 = 1건, 사건은 해결 그대로 Claude 조치 완료 · 원인 engine: c · 조치 중 나온 추가 항목 1건 등록(BATCH JOB 마무리 뒤 일괄): ${cut} · 구문 검사 112개 파일 통과, 시험 304/306개 파일 통과(PASS 8845, FAIL 5), 정의 정합 통과, 문장 규칙 위반 0 → 0 · 대상 파일 25개 복원`;
const UC = [
  ['20261212072307_SELF', '2026-12-14T04:13:04+09:00', '20261214041031', '202612140'], ['20261212072303_SELF', '2026-12-14T03:39:54+09:00', '20261214033721', '202612140'],
  ['20261212051543_SELF', '2026-12-14T02:48:02+09:00', '20261214024546', '202612140'], ['20261212051539_SELF', '2026-12-14T02:15:30+09:00', '20261214021259', '202612140'],
  ['20261212032011_SELF', '2026-12-14T01:20:33+09:00', '20261214011812', '202612140'], ['20261212010051_SELF', '2026-12-14T00:48:29+09:00', '20261214004602', '202612140'],
  ['20261211210347_SELF', '2026-12-13T23:59:54+09:00', '20261213235730', '202612132'], ['20261211090657_INC', '2026-12-13T16:39:14+09:00', '20261213163819', '202612131'],
  ['20261210000604_SELF', '2026-12-13T23:43:45+09:00', '20261213234121', '202612132'], ['20261210000602_SELF', '2026-12-13T23:30:24+09:00', '20261213232801', '202612132'],
  ['20261204191841_INC', '2026-12-13T21:28:30+09:00', '20261213212617', '202612132'],
];
const P = (id, file, at, what, o) => Object.assign({ id, title: `안 ${id}`, status: 'apply-failed', targets: [`tools/VibeManager/${file}`], history: [{ at, by: 'VMO', what, kind: 'fail' }] }, o || {});
const ucProps = n => UC.map(([id, at, inc, cut]) => P(id, 'orch-usercheck.js', at, agentWhat(inc, cut, n)));
const scProps = () => [P('20261212213649_SELF', 'orch-selfcheck.js', '2026-12-14T22:51:27+09:00', '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 84개 복원'),
  ...[['20261210040458_SELF', '2026-12-13T13:18:24+09:00', '20261213131705', '202612131'], ['20261204193039_REVIEW', '2026-12-14T06:49:04+09:00', '20261214064733', '202612140'], ['20261203215442_SELF', '2026-12-13T08:52:21+09:00', '20261213085042', '202612130']].map(([id, at, inc, cut]) => P(id, 'orch-selfcheck.js', at, agentWhat(inc, cut)))];
const PACKS = { level: 'fail', what: 't_packs.js 실패', detail: 'exit 1 · PASS 31 · FAIL 2', key: 'S2|t_packs.js', file: 't_packs.js' };
const S2 = (o, items) => Object.assign({ id: 'S2', status: 'fail', at: S2AT, items: [PACKS, ...(items || [])] }, o || {});
const FAIL = f => ({ level: 'fail', what: `${f} 실패`, detail: 'exit 1', key: `S2|${f}`, file: f }); const FLAKY = f => ({ level: 'warn', what: `S2 ${f} 동시 실행에서 흔들림 2회`, key: `S2|flaky|${f}`, file: f, flaky: true });

const mk = s2 => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'afgone-')); tmps.push(root); const vibeDir = path.join(root, '.vibe');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  W('tools/Harness/harness.json', { orch: {} }); W('.vibe/orch/selfcheck/result.json', { checks: s2 ? { S2: s2 } : {} });
  W('vm/user_checks.json', { items: [{ id: 'U21', detector: 'applyFailRepeat', params: { byCause: true }, status: 'active', quote: '반영 실패 반복' }] }); return { root, vibeDir }; };
const fresh = n => { const f = path.join(dir, n); delete require.cache[require.resolve(f)]; return require(f); };
const at = (ms, fn) => { const real = Date.now; Date.now = () => ms; try { return fn(); } finally { Date.now = real; } };
/** 사다리 scan 의 묶음 1개. old = 함수가 없는 종전 판정 */
function lad(props, s2, file, old) {
  const e = mk(s2); const L = fresh('orch-ladder'); const D = { paths: () => e, improve: { list: () => props, get: id => props.find(p => p.id === id) || null }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => ({ byFile: {} }) } };
  const uc = require(path.join(dir, 'orch-usercheck')); const keep = uc.gateCauseGone; if (old) uc.gateCauseGone = undefined;
  L.init(D); let r; try { r = at(NOW, () => L.scan()); } finally { uc.gateCauseGone = keep; } const b = r.find(x => x.key === `L3|applyfail|${file || 'orch-usercheck.js'}`) || r.find(x => /^L3\|applyfail\|gate:/.test(x.key)); return { n: b ? b.evidence.length : 0, why: b ? b.why : '' };
}
/** U21 결과 항목 */
function u21(props, s2, now) {
  const e = mk(s2); const uc = fresh('orch-usercheck');
  uc.init({ paths: () => e, vmDir: path.join(e.root, 'vm'), mods: { 'orch-watch': { list: () => [] }, 'orch-improve': { list: () => props, meta: () => null }, 'orch-state': { snapshot: () => ({ chains: [] }) }, 'orch-selfcheck': { autoEligible: () => ({ ok: false }), preflight: () => ({ ok: true }) }, 'orch-history': { redact: s => s } }, events: () => [], sessionDirs: [] });
  return at(now || NOW, () => uc.check()).items.filter(i => i.uid === 'U21');
}
// 개선안 20261213071018_SELF: 원인 서명 묶음 key S13|U21|sig|게이트 시험|… 도 게이트 시험
const gate = r => r.filter(i => /^S13\|U21\|(?:sig\|)?게이트 시험\|/.test(i.key)); const N14 = Date.parse('2026-12-14T09:00:00+09:00'); const js = JSON.stringify;

// ① 실제 묶음
{ const a = lad(ucProps(), S2()); chk('① 실제 실패 11건, S2 는 t_packs.js 만 실패 = 묶음 후보 0건', a.n === 0, js(a));
  const b = lad(ucProps(), S2(), null, true); chk('① 대조: 함수가 없는 종전 판정 = 근거 11건', b.n === 11, js(b)); }
// ② U21. 24시간 안에 들도록 기준 시각을 2026-12-14 09:00, S2 를 08:00 으로 둠
{ const s = S2({ at: '2026-12-14T08:00:00+09:00' }); const cl = ['2026-12-14T05:00:00+09:00', '2026-12-14T05:30:00+09:00'].map((t, i) => P(`T_CL${i}`, 'a.js', t, '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 1개 복원'));
  const a = u21(ucProps(), s, N14); chk("② U21 '게이트 시험' fail 0건", gate(a).length === 0, js(a.map(i => [i.level, i.key])));
  const b = u21(ucProps().concat(cl), s, N14); const x = b.find(i => /실행 끊김/.test(i.key)); chk('② 제외 건수 11 을 detail 에 적음, 실행 끊김은 원인 서명 1건(안 2개, 2회)', gate(b).length === 0 && !!x && /원인이 없어진 공통 시험 실패 11건 제외/.test(x.detail) && /실행 끊김 같은 원인 1건\(안 2개, 2회\)/.test(x.what), x && x.detail);
  const c = gate(u21(ucProps(), null, N14)); chk('② 대조: S2 결과 없음 = 게이트 시험 같은 원인 1건(안 11개, 11회) fail', c.length === 1 && c[0].level === 'fail' && /게이트 시험 같은 원인 1건\(안 11개, 11회\)/.test(c[0].what), js(c.map(i => i.what))); }
// ③ 지금도 실패하는 시험
{ const s = S2({}, [FAIL('t_orch_agent.js')]); const a = lad(ucProps(), s); chk('③ S2 에 t_orch_agent.js fail = 11건 그대로', a.n === 11, js(a));
  const r = lad(ucProps(), S2({}, [{ level: 'fail', what: '시험 실행기 결과 없음', key: 'S2|runner' }])); chk('③ S2 실행기 오류(S2|runner) = 11건 그대로', r.n === 11, js(r)); }
// ④ S2 를 잰 시각이 마지막 실패(04:13:04)보다 앞
{ const a = lad(ucProps(), S2({ at: '2026-12-14T04:13:00+09:00' })); chk('④ S2 시각이 마지막 실패보다 앞 = 11건 그대로', a.n === 11, js(a)); }
// ⑤ 안 1건만 막은 실패
const one = (id, t) => P(id, 'orch-usercheck.js', t, '반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_offthread.js 실패: exit 1 · PASS 14 · FAIL 1 · FAIL ④ S1 worker = 같은 스레드 / SOME FAIL · 구문 검사 110개 파일 통과');
{ const p = one('T_ONE', '2026-12-13T21:14:55+09:00'); p.history.push(Object.assign({}, p.history[0], { at: '2026-12-13T22:14:25+09:00' }));
  const a = lad([p], S2()); chk('⑤ 같은 안만 2번 막은 시험 실패 = 2건 셈', a.n === 2, js(a));
  const b = lad([p, one('T_TWO', '2026-12-13T23:00:00+09:00')], S2()); chk('⑤ 대조: 다른 안도 막았으면 0건', b.n === 0, js(b));
  const d = one('T_DONE', '2026-12-13T23:00:00+09:00'); d.status = 'applied'; const c = lad([p, d], S2()); chk('⑤ 다른 안이 그 뒤 반영 완료됐어도 같은 실패로 봄 = 0건', c.n === 0, js(c)); }
// ⑥ FAIL 건수가 다른 문장. 순서를 바꿔도 같음
{ const u = ucProps(); const a3 = u[0]; const a4 = P('T_F4', 'orch-usercheck.js', '2026-12-14T05:00:00+09:00', agentWhat('20261214045900', '202612140', 4));
  const a = lad([a3, a4], S2()), b = lad([a4, a3], S2()); chk('⑥ FAIL 3 과 FAIL 4 는 다른 실패 = 2건 셈(순서 무관)', a.n === 2 && b.n === 2, js([a, b])); }
// ⑦ 흔들리는 시험
{ const a = lad(ucProps(), S2({}, [FLAKY('t_orch_agent.js')])); chk('⑦ 흔들림 표시가 있는 시험 = 11건 그대로', a.n === 11, js(a));
  const b = lad(ucProps(), S2({}, [FLAKY('t_orch_batch_yield.js')])); chk('⑦ 대조: 다른 시험의 흔들림 = 0건', b.n === 0, js(b)); }
// ⑧ orch-selfcheck.js 묶음 4건
{ const a = lad(scProps(), S2(), 'orch-selfcheck.js'); chk('⑧ 시간 초과 1건, 게이트 시험 3건 = 1건만 남아 후보 없음', a.n === 0, js(a));
  const b = lad(scProps().concat(P('T_TO2', 'orch-selfcheck.js', '2026-12-14T21:00:00+09:00', '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 1개 복원')), S2(), 'orch-selfcheck.js');
  chk('⑧ 시간 초과를 1건 더하면 근거 2건, why 에 제외 3건', b.n === 2 && /≥ 2 · 원인이 없어진 공통 시험 실패 3건 제외/.test(b.why), js(b));
  const c = lad(scProps(), S2(), 'orch-selfcheck.js', true); chk('⑧ 대조: 종전 판정 = 게이트 묶음 근거 3건(시간 초과 1건은 파일 묶음)', c.n === 3, js(c)); }
// ⑨ S2 결과를 못 읽음
{ const r = [null, S2({ at: '' }), S2({ status: 'skip', items: [] }), S2({ items: undefined }), S2({ count: 70 })].map(s => lad(ucProps(), s).n); chk('⑨ S2 없음, 시각 없음, 도중 멈춤, 항목 없음, 항목 일부만 저장 = 11건 그대로', r.every(n => n === 11), js(r)); }
// ⑩ 시험 밖 항목이 섞이거나 건수가 안 맞는 글은 종전대로 셈. 시험 2개 글은 둘 다 맞을 때만 뺌
{ const two = (id, x) => P(id, 'orch-usercheck.js', '2026-12-13T10:00:00+09:00', `반영 실패. 게이트에서 새로 어긋난 항목 2건: S2 t_a.js 실패: exit 1 · PASS 1 · FAIL 1 · FAIL 가 / SOME FAIL / ${x} · 구문 검사 1개 파일 통과`); const B = 'S2 t_b.js 실패: exit 1 · PASS 1 · FAIL 1 · FAIL 나';
  const a = lad([two('A1', 'S11 a.js 문장 규칙'), two('A2', 'S11 a.js 문장 규칙')], S2(), null); const b = lad([two('A1', 'S1 a.js 구문 오류'), two('A2', 'S1 a.js 구문 오류')], S2()); chk('⑩ S1 항목이 섞인 글 = 2건 셈', b.n === 2, js([a, b]));
  const c = lad([two('A1', B), two('A2', B)], S2()); chk('⑩ 시험 2개가 다 통과 = 0건', c.n === 0, js(c));
  const d = lad([two('A1', B), two('A2', B)], S2({}, [FAIL('t_b.js')])); chk('⑩ 시험 2개 중 1개가 실패 중 = 2건 셈', d.n === 2, js(d)); }
for (const t of tmps) { try { fs.rmSync(t, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
