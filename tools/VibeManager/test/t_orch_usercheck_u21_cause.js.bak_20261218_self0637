// U21 반영 실패 반복을 원인 부류마다 판정(개선안 20261210025907_SELF, L4 원장 20261209043116_VISION 단계 6, 흡수 20261204035043_VISION)
//   ① 효력(2026-12-03 07:24) 뒤 반영 실패 10건 사본 → fail 은 S13|U21|실행 끊김 1건(2건) · 안내 글 3건 kind note · 반영 안 됨 4건 제외
//   ② 같은 사본으로 orch-ladder scan → L4|struct|usercheck|U21 미생성(L3 안이 고친 부류 = 게이트 시험)
//   ③ 게이트 시험 부류 2건 사본 → S13|U21|게이트 시험 fail
//   ④ 20261204031256_SELF, 20261202163134_SELF 사본 preflight → 반영 시작 0건(반영할 수 없는 안)
//   ⑤ 같은 안 2회 게이트 시험 실패 + 다른 안 2건(부류 4건, 20261202152255_INC 사본) → fail 은 원인 서명 1건, 제목 묶음은 warn(개선안 20261211083341_INC)
//   ⑥ 원인 판정 = VMO 가 붙인 꼬리 글을 뺀 본문, 할 일 없던 안(바뀐 파일 0건, resolved_by) = notApplicable 변경 없음(개선안 20261210202522_INC)
//   사용: node test/t_orch_usercheck_u21_cause.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-04T03:48:00+09:00'); const EFF = Date.parse('2026-12-03T07:24:58+09:00');
// 실제 개선안 history 중 '반영 실패'로 시작하는 줄(2026-12-04 03:48 까지, 글 앞 240자) 사본
const FIX = [
  {"id":"20261203020147_SELF","title":"B1 STOP 해제 뒤 게이트 1~5 다시 실행","history":[{"at":"2026-12-03T08:14:56+09:00","what":"반영 실패. 반영 안 됨: STOP 2개(B1/STOP, b1_verify/STOP)는 사람이 지우는 대상이라 그대로 둠. 실패 원인은 05:41 p4_bundle.py 에서 해소됨을 확인함. 사람이 STOP 2개를 지운 뒤 gates B1 을 실행하면 게이트 1~5 결과 파일과 summary.json pass 를 확인할 수 있음 · 대상 파일 1개 복원"},{"at":"2026-12-03T08:15:23+09:00","what":"반영 실패 진단: 자동으로 풀 수 없음. 묶음 1 정지 표시 파일 2개(B1/STOP, b1_verify/STOP)는 도구 규칙상 사람이 지워야 함. 사람이 지운 뒤 묶음 1 게이트 1~5를 다시 실행하면 됨 원인 Doc/vm_multi_project/p4/p4_bundle.py:21 'STOP 이 p4 아래 어느 묶음에든 있으면 ledger, gates 는 거절함. 해제는 사람이 STOP 파일을 지움', :104~120 거절"}]},
  {"id":"20261203024544_SELF","title":"new-screen.ps1 구문 검사 실행","history":[{"at":"2026-12-03T09:12:34+09:00","what":"반영 실패. 반영 안 됨: 구문 검사만 하는 안이라 대상 파일 변경 없음. 권한 확인이 PowerShell 파서 실행을 막아 applied=false. 저장소 밖 임시 파일 C:/Users/LG/AppData/Local/Temp/vmo_parse_check.ps1 생성, 지우지 않음. 남은 항목 1건 = ParseFile 구문 검사. 사람이 pwsh -NoProfile -File C · 대상 파일 1개 복원"},{"at":"2026-12-03T09:16:12+09:00","what":"반영 실패 진단: 안을 고쳐 20261203091611_SELF 로 다시 올림(자동 반영). 원인 안이 파일 변경 없이 PowerShell 구문 검사 실행만 요구함(.vibe/orch/proposals/20261203024544_SELF.json targets 1개, verify ParseFile 오류 0). 반영 세션의 PowerShell 한 줄 실행, 임시 스크립트 실행, Bash pwsh -File 4방식이 권한 확인에 "}]},
  {"id":"20261202163134_SELF","title":"저장소 밖 분석 스크립트 정리","history":[{"at":"2026-12-03T11:59:46+09:00","what":"반영 실패. 반영 안 됨: Bash 권한 설정이 rm -rf, rm -f 를 승인 필요로 막음. 비대화 세션이라 승인 불가. 사용자 상시 지시(2026-12-03, 실행 hook 이나 권한이 쓰기를 막은 대상만 applied false)에 따라 applied false. 다른 셸로 같은 삭제를 다시 하는 우회는 하지 않음. 처리하려면 사용자가 두 경로를 직접 지우거나 settings · 대상 파일 0개 복원"}]},
  {"id":"20261201182200_SELF","title":"Doc/asisfacts 판 맞춤: run.ps1 전체 실행을 VMO 재추출 대기열로 1회","history":[{"at":"2026-12-03T14:11:59+09:00","what":"반영 실패. 반영 안 됨: 코드 수정 없이 재추출만 필요한 안이라 applied false, longrun 요청. 지시에 따라 run.ps1 전체 실행과 전체 scan 은 이 세션에서 하지 않음. 대상 파일 tools/AsisFacts/run.ps1, Doc/asisfacts 는 고치지 않음 · 대상 파일 1개 복원"}]},
  {"id":"20261203080155_SELF","title":"changed_outside.md 83줄 Doc/recon 쓴 작업 정정 + 32줄 수식어 '모두' 삭제","history":[{"at":"2026-12-03 08:01:56","what":"반영 실패한 20261203041313_SELF 의 추가 항목 1건 포함됨: changed_outside.md 32줄 수식어 '모두' 삭제"}]},
  {"id":"20261203123302_SELF","title":"tools/Harness/prompts/examples 39개 분류표(부분표 rules_hooks.csv, ","history":[{"at":"2026-12-03 12:33:03","what":"반영 실패한 20261202223649_SELF 의 추가 항목 1건 포함됨: 분할본 rules_hooks.csv에 examples 39행 없음"}]},
  {"id":"20261203193349_SELF","title":"make_tpl_draft.py 기준 파일 개수가 rows/ 폴더, __pycache__, 반영 백업(.ba","history":[{"at":"2026-12-03 19:33:51","what":"반영 실패한 20261203090803_SELF 의 추가 항목 1건 포함됨: make_tpl_draft.py 기준 파일 개수가 VMO 백업(.bak_*) 파일까지 세어 RESULT FAIL"}]},
  {"id":"20261201083041_SELF","title":"EG H4 4행과 T-fd52bd41 판정 바뀜 원인 조사","history":[{"at":"2026-12-03T18:56:35+09:00","what":"반영 실패. Claude exit 1 · 대상 파일 1개 복원(eg_popup.spec.ts AI 편집 2건만 되돌림(반영 전과 같음)) · 대상 밖 변경 Doc/verify/SCP0005/_test_timing.jsonl, Doc/verify/SCP0005/calls/eg_popup__eg-popup_CORNERS_SCP0005_0_ExcelUploadForm2_BTN_btnEaxel_Up_0.json, Doc/verify/"},{"at":"2026-12-03T19:00:22+09:00","what":"반영 실패 진단: 안을 고쳐 20261203190021_SELF 로 다시 올림(자동 반영). 원인 반영 세션 3회 모두 SCP0005 행 재측정을 기다리다 끝남. 16:34 시도(.vibe/logs/2026-12-03T16-34-27_20261201083041SELF_claude_orch.log 마지막 줄 exit 1)와 18:51 시도(.vibe/logs/2026-12-03T18-51-14_claude_orch.log 206"}]},
  {"id":"20261204031256_SELF","title":"P4 GATE 다시 판정과 GATE 파일 작성(미실행 게이트 실행 포함)","history":[{"at":"2026-12-04T03:43:26+09:00","what":"반영 실패. Claude exit 1 (시간 초과) · 대상 파일 7개 복원(REPORT.md AI 편집 9건만 되돌림(반영 전과 같음) / gate6_assets.json 사본으로 복원(AI 실행 기록에 이 파일 편집 없음). 덮기 전 파일 Doc/vm_multi_project/p4/gate6_assets.json.bak_prerestore_20261204_034326 / changed_outside.md AI 편집 2건만 "}]},
  {"id":"20261202154632_SELF","title":"제자리 덮어쓰기로 남은 WORKLOG.md, interventions.jsonl, CHANGELOG.md 쓰","history":[{"at":"2026-12-04T01:19:11+09:00","what":"반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_orch_improve.js 실패: exit 1 · PASS 91 · FAIL 1 · FAIL CHANGELOG 쓰기 실패 → 대기 파일 1줄 → 다음 호출 뒤 0줄 · 두 절 모두 있음 ok1=true n1=0 ok2=true n2=0 / SOME FAIL · 구문 검사 75개 파일 통과, 시험 201/202개 파일 통과(PASS 4925, FAIL 1), 정의 정합 "},{"at":"2026-12-04T01:20:36+09:00","what":"반영 실패 진단: 안을 고쳐 20261204012035_SELF 로 다시 올림(자동 반영). 원인 tools/VibeManager/test/t_orch_improve.js:280 시험이 CHANGELOG.md 쓰기 실패를 fr.writeFileSyncRetry 하나만 바꿔치기해서 만든다. 반영 뒤 orch-improve.js:983 은 (fr.writeFileAtomic || fr.writeFileSyncRetry) 를 부른다"}]}
];
const tmps = [];
const mk = (tag, orch) => { const root = fs.mkdtempSync(path.join(os.tmpdir(), `u21c-${tag}-`)); tmps.push(root); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'vm');
  const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
  W('tools/Harness/harness.json', { orch: Object.assign({ selfDiagGapMin: 60, selfLightMin: 10 }, orch || {}) });
  W('vm/user_checks.json', { items: [{ id: 'U21', detector: 'applyFailRepeat', params: { byCause: true }, status: 'active', quote: '반영 실패 반복' }] });
  fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true }); return { root, vibeDir, vmd, W }; };
const props = () => FIX.map(o => Object.assign({ status: 'pending', targets: ['tools/VibeManager/a.js'] }, JSON.parse(JSON.stringify(o))));
function ucRun(env, list, now) {
  delete require.cache[require.resolve(path.join(dir, 'orch-usercheck'))]; const uc = require(path.join(dir, 'orch-usercheck'));
  const mods = { 'orch-watch': { list: () => [] }, 'orch-improve': { list: () => list, meta: () => null }, 'orch-state': { snapshot: () => ({ chains: [] }) }, 'orch-selfcheck': { autoEligible: () => ({ ok: false }), preflight: () => ({ ok: true }) }, 'orch-history': { redact: s => s } };
  uc.init({ paths: () => ({ root: env.root, vibeDir: env.vibeDir }), vmDir: env.vmd, mods, events: () => [], sessionDirs: [] });
  const realNow = Date.now; Date.now = () => now || NOW; let r; try { r = uc.check(); } finally { Date.now = realNow; }
  return { uc, items: r.items.filter(i => i.uid === 'U21') };
}
// ① 효력 뒤 10건
const e1 = mk('a'); const r1 = ucRun(e1, props()); const f1 = r1.items.filter(i => i.level === 'fail');
chk('① fail = S13|U21|실행 끊김 1건(24시간 2건)', f1.length === 1 && /^S13\|U21\|실행 끊김\|/.test(f1[0].key) && /실행 끊김 2건/.test(f1[0].what), JSON.stringify(r1.items.map(i => [i.level, i.key, i.what])));
const kinds = FIX.flatMap(o => o.history.map(h => r1.uc.applyFailKind(h)));
chk('① 안내 글 3건 kind note', kinds.filter(k => k.kind === 'note').length === 3, JSON.stringify(kinds.map(k => k.kind)));
chk('① 반영 안 됨 4건 kind notApplicable(제외)', kinds.filter(k => k.kind === 'notApplicable').length === 4 && /반영할 수 없는 안 .*4건 제외|반영할 수 없는 안 /.test(f1[0] ? f1[0].detail : ''), JSON.stringify(kinds.filter(k => k.kind === 'notApplicable').map(k => k.na)) + ' ' + (f1[0] ? f1[0].detail : ''));
chk('① 게이트 시험 1건 = 부류 2건 미만이라 fail 아님', !r1.items.some(i => /게이트 시험/.test(i.key)));
// ② 같은 사본으로 사다리 scan: L3 안 = 20261202201841_SELF(게이트 새 항목 판정, 부류 게이트 시험) 효력 07:24
function ladderRun(tag, items, l3) {
  const env = mk(tag); env.W('.vibe/orch/selfcheck/result.json', { at: '', ms: NOW, checks: { S13: { items: items.map(i => ({ level: i.level, what: `${i.uid} ${i.what}`, detail: i.detail, key: i.key, uid: i.uid, ms: i.ms })), ms: NOW } } });
  env.W('.vibe/orch/ladder.json', { bundles: { 'L3|usercheck|U21': { key: 'L3|usercheck|U21', level: 'L3', kind: 'usercheck', status: 'open', evidence: [], runs: [{ ms: EFF - 3600000, level: 'L3', proposal: l3.id }] } }, day: '', dayRuns: 0 });
  delete require.cache[require.resolve(path.join(dir, 'orch-ladder'))]; const L = require(path.join(dir, 'orch-ladder'));
  L.init({ paths: () => ({ root: env.root, vibeDir: env.vibeDir }), improve: { list: () => [l3] }, ledger: { ready: () => true, init() { }, stats: () => null }, history: { stats: () => null } });
  const realNow = Date.now; Date.now = () => NOW; try { return L.scan(); } finally { Date.now = realNow; }
}
const L3G = { id: '20261202201841_SELF', status: 'applied', level: 'L3', sig: 'sn|un|게이트 새 항목 판정 줄 번호 비교', selfKey: 'S13|U21|count', title: '반영 뒤 게이트 새 항목 판정을 줄 번호 없는 항목 고유 키로 비교', needsReload: false, appliedMs: EFF, history: [], targets: ['tools/VibeManager/orch-improve.js'] };
const c2 = ladderRun('b', r1.items, L3G); const k2 = c2.map(b => b.key); const b2 = c2.find(b => b.key === 'L3|usercheck|U21');
chk('② L4|struct|usercheck|U21 미생성, L3 유지(고친 부류 게이트 시험 밖 근거 제외)', !k2.includes('L4|struct|usercheck|U21') && !!b2 && /고친 부류 게이트 시험/.test(b2.why), `${k2.join(',')} · ${b2 && b2.why}`);
const L3R = Object.assign({}, L3G, { id: 'T_L3_RUN', sig: 'sn|un|반영 세션 시간 초과', title: '반영 세션 Claude 시간 초과(실행 끊김) 보완' });
const c2b = ladderRun('c', r1.items, L3R);
chk('② 대조: L3 안이 고친 부류 = 실행 끊김이면 L4|struct|usercheck|U21 생성', c2b.some(b => b.key === 'L4|struct|usercheck|U21'), c2b.map(b => b.key).join(','));
// ③ 게이트 시험 부류 2건
const G = FIX.find(o => o.id === '20261202154632_SELF'); const g2 = [JSON.parse(JSON.stringify(G)), Object.assign(JSON.parse(JSON.stringify(G)), { id: 'T_GATE_2', title: '다른 안(게이트 시험 실패)', history: [{ at: '2026-12-04T02:10:00+09:00', what: '반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_orch_wave.js 실패: exit 1 · 대상 파일 2개 복원' }] })].map(o => Object.assign({ status: 'pending', targets: ['tools/VibeManager/a.js'] }, o));
const r3 = ucRun(mk('d'), g2); const f3 = r3.items.filter(i => i.level === 'fail');
chk('③ S13|U21|게이트 시험 fail(2건)', f3.length === 1 && /^S13\|U21\|게이트 시험\|/.test(f3[0].key) && /게이트 시험 2건/.test(f3[0].what), JSON.stringify(r3.items.map(i => [i.level, i.key])));
// ④ preflight: 반영할 수 없는 안 = 반영 시작 0건
{ const env = mk('e'); env.W('tools/VibeManager/a.js', '');
  delete require.cache[require.resolve(path.join(dir, 'orch-selfcheck'))]; const sc = require(path.join(dir, 'orch-selfcheck'));
  sc.init({ paths: () => ({ root: env.root, vibeDir: env.vibeDir }), vmDir: dir, timer: false, incidents: false });
  const P31256 = { id: '20261204031256_SELF', status: 'pending', title: 'P4 GATE 다시 판정', targets: ['tools/VibeManager/a.js'], before_after: "전: GATE_PASS 없음. 후: (1) 묶음1 게이트 1~5 를 지금 파일 상태로 'p4_bundle.py gates B1 --check' 로 다시 잼", history: FIX.find(o => o.id === '20261204031256_SELF').history };
  const P63134 = { id: '20261202163134_SELF', status: 'pending', title: '임시 파일 삭제', targets: ['tools/VibeManager/a.js'], before_after: '파일 5개 남음 → 삭제', history: FIX.find(o => o.id === '20261202163134_SELF').history };
  const PV = { id: 'T_VERIFY', status: 'pending', title: '검증 실패 안', targets: ['tools/VibeManager/a.js'], history: [{ at: '2026-12-04T01:00:00+09:00', what: '반영 실패. 검증 실패: 항목 2 기대값 다름' }] };
  const pf = p => sc.preflight(p, { busyFiles: [], root: env.root });
  const a = pf(P31256), b = pf(P63134), c = pf(PV);
  chk('④ 20261204031256_SELF = 반영 시작 안 함(실행 작업)', a.ok === false && a.kind === 'cannot' && a.sub === '실행 작업', JSON.stringify(a));
  chk('④ 20261202163134_SELF = 반영 시작 안 함(권한 막힘)', b.ok === false && b.kind === 'cannot' && b.sub === '권한 막힘', JSON.stringify(b));
  chk('④ 반영 시작 0건(2건 모두 준비 확인에서 막힘)', [a, b].filter(x => x.ok).length === 0);
  chk('④ 대조: 검증 실패 안 = 준비 확인 통과', c.ok === true, JSON.stringify(c));
  chk('④ 반영 완료 뒤 이력은 보지 않음', pf(Object.assign({}, P63134, { history: P63134.history.concat([{ at: '2026-12-04T05:00:00+09:00', what: '반영 완료' }]) })).ok === true);
  const env2 = mk('f', { applyCannotPreflight: false }); env2.W('tools/VibeManager/a.js', '');
  delete require.cache[require.resolve(path.join(dir, 'orch-selfcheck'))]; const sc2 = require(path.join(dir, 'orch-selfcheck'));
  sc2.init({ paths: () => ({ root: env2.root, vibeDir: env2.vibeDir }), vmDir: dir, timer: false, incidents: false });
  chk('④ orch.applyCannotPreflight false = 종전(통과)', sc2.preflight(P63134, { busyFiles: [], root: env2.root }).ok === true);
  try { sc.dispose && sc.dispose(); sc2.dispose && sc2.dispose(); } catch { } }
// ⑤ 제목 묶음이 부류 묶음과 같은 실패를 다시 올리지 않음. 사본 = 사건 20261211_072818_R12_ALL
{ const N5 = Date.parse('2026-12-11T07:28:18+09:00'); const gw = '반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_offthread.js 실패: exit 1 · PASS 14 · FAIL 1 · FAIL ④ S1 worker = 같은 스레드 / SOME FAIL · 대상 파일 97개 복원';
  const T5 = "사용자 중지 뒤 '사용자 확인 필요' 사건이 다시 조치 중으로 바뀌어 Claude 가 또 불림";
  const mkP = (id, title, hs) => ({ id, title, status: 'pending', targets: ['tools/VibeManager/a.js'], history: hs.map(h => Array.isArray(h) ? { at: h[0], what: h[1] } : { at: h, what: gw }) });
  const two = ['2026-12-10T21:14:55+09:00', '2026-12-10T22:14:25+09:00'];
  const oth = [mkP('T_G1', '다른 안 1', ['2026-12-10T20:29:00+09:00']), mkP('20261210001840_INC', '다른 안 2', ['2026-12-11T06:50:00+09:00'])];
  const pick = r => ({ f: r.items.filter(i => i.level === 'fail'), t: r.items.find(i => /^S13\|U21\|title\|/.test(i.key)) }); const show = r => JSON.stringify(r.items.map(i => [i.level, i.key]));
  const a = ucRun(mk('h'), [mkP('20261202152255_INC', T5, two), ...oth], N5); const pa = pick(a);
  // 개선안 20261205140212_VISION: 4건이 같은 t_offthread.js FAIL 줄이라 원인 서명 1건. 종전 부류 4건은 orch.u21BySig false 대조
  chk('⑤ fail = 게이트 시험 같은 원인 서명 1건만(안 3개, 4회)', pa.f.length === 1 && /^S13\|U21\|sig\|게이트 시험\|t_offthread\.js\|/.test(pa.f[0].key) && /같은 원인 1건\(안 3개, 4회\)/.test(pa.f[0].what), show(a));
  const a0 = ucRun(mk('h0', { u21BySig: false }), [mkP('20261202152255_INC', T5, two), ...oth], N5); const pa0 = pick(a0);
  chk('⑤ 대조: u21BySig false, fail = 부류 게이트 시험 4건 1건만', pa0.f.length === 1 && /^S13\|U21\|게이트 시험\|20261210001840_INC\|/.test(pa0.f[0].key) && /게이트 시험 4건/.test(pa0.f[0].what), show(a0));
  chk('⑤ 제목 묶음 = warn, detail 에 부류 key', !!pa.t && pa.t.level === 'warn' && pa.f.length > 0 && pa.t.detail.includes(pa.f[0].key), pa.t && pa.t.detail);
  // 대조: 부류마다 1건이라 부류 묶음이 없음, 24시간 밖 실패가 섞임 → 제목 묶음 fail 유지
  const b = ucRun(mk('i'), [mkP('T_MIX', T5, [two[0], [two[1], '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 1개 복원']])], N5); const pb = pick(b);
  chk('⑤ 대조: 부류마다 1건이면 제목 묶음 fail 유지', pb.f.length === 1 && !!pb.t && pb.t.level === 'fail', show(b));
  const c = ucRun(mk('j'), [mkP('T_OLD', T5, ['2026-12-08T10:00:00+09:00', two[1]]), ...oth], N5); const pc = pick(c);
  chk('⑤ 대조: 24시간 밖 실패가 섞이면 제목 묶음 fail 유지', pc.f.length === 2 && !!pc.t && pc.t.level === 'fail', show(c));
  const d = ucRun(mk('k', { u21ByCause: false }), [mkP('20261202152255_INC', T5, two), ...oth], N5); const pd = pick(d);
  chk('⑤ 대조: orch.u21ByCause false = 제목 묶음 fail(종전)', !!pd.t && pd.t.level === 'fail', show(d)); }
// ⑥ 꼬리 글 제외, 할 일 없던 안. 사본 = 20261205201938_INC 12-10 20:16:49, 20261124012049_SELF_5 11-25 07:59:15
{ const uc = r1.uc; const im = require(path.join(dir, 'orch-improve')); const mark = im._noChangeMark || (() => null);
  const w1 = "반영 실패. 반영 안 됨: orch-agent.js:292 FG_TEST_NOTE('[시험 실행] ... 전경 실행으로 돌린다. 결과 JSON 은 그 출력을 받은 뒤 같은 턴에서 낸다')를 orch-agent.js:436 이 Bash 나 PowerShell 을 쓰면서 결과 JSON 을 요구하는 호출마다 붙임. orch-selfcheck.js 반영도 orch-agent 로 실행하므로  · 대상 파일 78개 복원";
  const w5 = '반영 실패. 반영 안 됨: 대상 파일 tools/VibeManager/CLAUDE.md 가 저장소에 없어 반영 불가. 근거 문구는 루트 CLAUDE.md §0 에 있으나 승인 범위 밖 · 대상 파일 0개 복원 · 대상 밖 변경 tools/Harness/verify/judge.py 는 AI 가 고치지 않아 그대로 남음';
  const k1 = uc.applyFailKind({ what: w1 }); chk('⑥ 꼬리 글만 대상 파일 = cause 반영 안 됨', k1.kind === 'fail' && k1.cause === '반영 안 됨', JSON.stringify(k1));
  const k1r = uc.applyFailKind({ what: w1, kind: 'fail', cause: '대상 어긋남' }); chk('⑥ 옛 판정이 기록된 줄도 본문으로 다시 판정', k1r.kind === 'fail' && k1r.cause === '반영 안 됨', JSON.stringify(k1r));
  const k5 = uc.applyFailKind({ what: w5 }); chk('⑥ 본문에 저장소에 없음 = 대상 어긋남 유지', k5.kind === 'fail' && k5.cause === '대상 어긋남', JSON.stringify(k5));
  const kt = uc.applyFailKind({ what: '반영 실패. 반영 안 됨: 근거 값이 다름 · 대상 파일 1개 복원 · 반영 뒤 다른 쪽이 고친 파일 a.js 는 되돌리지 않음(확인 필요) · 대상 밖 변경 권한_변경 없음.md 는 그대로 남음' }); chk('⑥ 반영할 수 없는 안 부류도 꼬리 글을 보지 않음', kt.kind === 'fail' && kt.na === '', JSON.stringify(kt));
  const out = { applied: false, already_applied: false, resolved_by: '20261204192004_INC', changed_files: [] };
  const h = { history: [Object.assign({ at: '2026-12-10T20:16:49+09:00', what: w1 }, mark(out))] }; const kn = uc.applyFailKind(h.history[0]);
  chk('⑥ resolved_by, 바뀐 파일 0건 = notApplicable 변경 없음', kn.kind === 'notApplicable' && kn.na === '변경 없음' && kn.cause === '반영 안 됨', JSON.stringify(kn));
  chk('⑥ already_applied, 바뀐 파일 0건 = notApplicable', (mark({ applied: false, already_applied: true, changed_files: [''] }) || {}).kind === 'notApplicable');
  chk('⑥ 대조: 바뀐 파일 있음, 근거 없음, applied true, 결과 없음 = 표시 안 함', [Object.assign({}, out, { changed_files: ['a.js'] }), { applied: false, changed_files: [] }, Object.assign({}, out, { applied: true }), null].every(o => mark(o) === null));
  const S = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); chk('⑥ 반영 실패 기록 줄이 표시를 씀', /log\(cur, 'VMO', `반영 실패\. \$\{!r\.ok.*Object\.assign\(\{\}, meta, r\.ok \? noChangeMark\(out\) : null\)\);/.test(S));
  try { im.dispose && im.dispose(); } catch { } }
// ⑦ 할 일 없음 반려 제외(개선안 20261212144520_INC). 사건 20261212_144213_R12_ALL key S13|U21|대상 어긋남|20261210203209_INC. 4건 중 3건은 재진단이 할 일 없음으로 반려
{ const N7 = Date.parse('2026-12-12T14:42:13+09:00'); const wt = '반영 실패. 반영 안 됨: 대상 파일 tools/VibeManager/CLAUDE.md 가 저장소에 없어 반영 불가 · 대상 파일 0개 복원';
  const mk7 = (id, at, o) => Object.assign({ id, title: `대상 어긋남 ${id}`, status: 'pending', targets: ['tools/VibeManager/a.js'], history: [{ at, what: wt }] }, o || {});
  const rj = (id, at, rAt, dec) => mk7(id, at, { status: 'rejected', repair: { decision: dec, at: rAt, cause: '할 일 없음' }, history: [{ at, what: wt }, { at: rAt, what: `반영 실패 진단: ${dec || '결과 없음'}` }, { at: rAt, what: '반려', by: 'VMO 권장안' }] });
  const base = [rj('20261204040426_SELF_2', '2026-12-12T09:10:00+09:00', '2026-12-12T09:12:00+09:00', 'reject'), mk7('20261205014838_SELF', '2026-12-12T11:20:00+09:00'),
    rj('20261205124736_SELF', '2026-12-12T12:30:00+09:00', '2026-12-12T12:33:00+09:00', 'reject'), rj('20261210203209_INC', '2026-12-12T14:40:00+09:00', '2026-12-12T14:42:00+09:00', 'reject')];
  const a7 = ucRun(mk('l'), base, N7); const f7 = a7.items.filter(i => i.level === 'fail');
  chk('⑦ 할 일 없음 반려 3건 제외, 세는 실패 1건 = U21 fail 0건', f7.length === 0, JSON.stringify(a7.items.map(i => [i.level, i.key, i.detail])));
  const ctl = [mk7('20261205014838_SELF', '2026-12-12T11:20:00+09:00'), rj('T_REJ_NODIAG', '2026-12-12T12:00:00+09:00', '2026-12-12T12:02:00+09:00', ''), rj('T_REJ_RETRY', '2026-12-12T13:00:00+09:00', '2026-12-12T13:02:00+09:00', 'retry')];
  const b7 = ucRun(mk('m'), ctl, N7); const g7 = b7.items.filter(i => i.level === 'fail');
  chk('⑦ 대조: repair.decision 이 reject 가 아닌 rejected 안 2건 = U21 fail 유지(3건)', g7.length === 1 && /^S13\|U21\|대상 어긋남\|/.test(g7[0].key) && /대상 어긋남 3건/.test(g7[0].what), JSON.stringify(b7.items.map(i => [i.level, i.key, i.what])));
  const c7 = ucRun(mk('n'), base.concat([mk7('T_OPEN_2', '2026-12-12T13:30:00+09:00')]), N7); const h7 = c7.items.filter(i => i.level === 'fail');
  chk('⑦ 세는 실패 2건이면 fail, detail 에 할 일 없음 반려 3건 제외', h7.length === 1 && /할 일 없음 반려 3건 제외/.test(h7[0].detail), JSON.stringify(c7.items.map(i => [i.level, i.detail]))); }
// 되돌리기: orch.u21ByCause false = 종전 합계 판정
const r5 = ucRun(mk('g', { u21ByCause: false }), props());
chk('되돌리기 orch.u21ByCause false = 합계 판정(key count)', r5.items.some(i => /^S13\|U21\|count\|/.test(i.key)) && !r5.items.some(i => /^S13\|U21\|실행 끊김\|/.test(i.key)), JSON.stringify(r5.items.map(i => i.key)));
for (const t of tmps) { try { fs.rmSync(t, { recursive: true, force: true }); } catch { } }
// ⑧ 개선안 20261212202800_SELF: 환경 대기 안 = 본문 로컬 포트가 열려 있으면 준비 확인 통과, 닫혀 있으면 kind cannot sub 환경 대기(실제 127.0.0.1 연결)
(async () => {
  const env = mk('h'); env.W('tools/VibeManager/a.js', '');
  delete require.cache[require.resolve(path.join(dir, 'orch-selfcheck'))]; const sc = require(path.join(dir, 'orch-selfcheck'));
  sc.init({ paths: () => ({ root: env.root, vibeDir: env.vibeDir }), vmDir: dir, timer: false, incidents: false });
  const net = require('net'); const srv = net.createServer(); await new Promise(r => srv.listen(0, '127.0.0.1', r)); const open = srv.address().port;
  const sp = net.createServer(); await new Promise(r => sp.listen(0, '127.0.0.1', r)); const shut = sp.address().port; await new Promise(r => sp.close(r));
  const PE = port => ({ id: 'T_ENV_' + port, status: 'pending', title: 'AS-IS 실측 실행 기록', targets: ['tools/VibeManager/a.js'], history: [{ at: '2026-12-03T09:20:00+09:00', what: `반영 실패. 반영 안 됨: 원인 분류 env. 로컬 AS-IS 서버(IIS Express ${port}) 미기동. 사용자 할 일: 서버 기동 · 대상 파일 0개 복원` }] });
  const pf = p => sc.preflight(p, { busyFiles: [], root: env.root });
  const eo = pf(PE(open)), ec = pf(PE(shut)); srv.close();
  chk('⑧ 환경 대기 + 로컬 포트 열림 = 준비 확인 통과', eo.ok === true, JSON.stringify(eo));
  chk('⑧ 환경 대기 + 로컬 포트 닫힘 = kind cannot, sub 환경 대기', ec.ok === false && ec.kind === 'cannot' && ec.sub === '환경 대기' && new RegExp(`포트 ${shut} 닫힘`).test(ec.why), JSON.stringify(ec));
  try { sc.dispose && sc.dispose(); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL ⑧ 예외', e && e.stack); process.exit(1); });
