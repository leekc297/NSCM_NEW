// 개선안 20261213000000_SELF 시험: 반영 세션이 편집 전에 적은 [기대값 확인] 글을 코드가 조건으로 확인하고 바로잡은 값으로 판정함.
//   사례 원문 = 20261210135828_INC, 20261209030416_SELF, 20261209092211_SELF, 20261204230933_SELF 의 verify, before_after, targets(앞 1~3개)
//   실행: node tools/VibeManager/test/t_orch_verify_expect.js tools/VibeManager
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const V = require(path.join(dir, 'orch-verify.js'));
const U = require(path.join(dir, 'orch-undo.js'));
let pass = 0, fail = 0;
const chk = (name, ok, info) => { if (ok) { pass++; console.log(`PASS ${name}`); } else { fail++; console.log(`FAIL ${name} ${info === undefined ? '' : JSON.stringify(info)}`); } };

const CASES = {
  ga: { id: '20261210135828_INC', targets: ['tools/VibeManager/orch-agent.js', 'tools/VibeManager/test/t_orch_agent_outside.js', 'tools/VibeManager/test/t_agent_after_result.js'],
    verify: 'node tools/VibeManager/test/t_orch_agent_outside.js 통과(13:30 사건의 VMA2 기록과 파일 4개를 넣으면 mine 0, others 4). 지금 잰 값: 13:30 조치 mine 4. 이 변경만으로 기대하는 값: 같은 입력에서 mine 0, 사건 status 는 에이전트 결과 status(proposal)를 따름',
    before_after: "변경 전: otherChains 는 화면ID 있는 chain.start, step.start 만 모음. 변경 후: 조치 구간에 claude.start~claude.end 가 있는 다른 실행(win vma, vmu, runId 가 에이전트 자신과 다름)을 'VMA2 대화' 같은 이름으로 모으고 judgeOutside 가 화면ID 대신 그 실행 로그의 쓰기 도구 경로(.vibe/logs/<log>)와 맞는 파일을 others 로 나눔. 로그에서 경로를 확인하지 못한 파일은 종전대로 mine" },
  na: { id: '20261209030416_SELF', targets: ['tools/Harness/rules/vmo_work_areas.csv'],
    verify: 'python csv 로 34행 모두 kinds 키 값이 None 아님. conversion 켜지는 행 29 유지(지금 29)',
    before_after: 'GENCAND 행 열 9개 → 끝에 빈 kinds 칸을 더해 10개(동작 같음, 빈칸 = 모든 종류)' },
  da: { id: '20261209092211_SELF', targets: ['Doc/vm_multi_project/p12/changed_outside.md', 'Doc/vm_multi_project/p12/git_same.md'],
    verify: 'changed_outside.md 판정 절의 changed_files 건수 반영 전 123 → 반영 뒤 기대 123 + 82421 changed_files 수. 차이 건수 반영 전 2(만들지 않은 pack.json) → 반영 뒤 2 유지',
    before_after: '전: changed_files 123건 기준. 후: 82421 changed_files 를 더한 합과 git 시작 뒤 변경을 대조' },
  ra: { id: '20261204230933_SELF', targets: ['tools/packs/tobe-db/mssql/pack.json (신규)', 'tools/packs/tobe-db/mssql/contract.js (신규)', 'tools/packs/tobe-db/mssql/selftest.js (신규)'],
    verify: 'selftest_all --only mssql 두 축 구분 : 반영 전 asisDb mssql 1팩 → 반영 뒤 asisDb, tobeDb 각 1팩 ok',
    before_after: '팩 없음 → convert 원문 반환, rules []' },
};
const tpath = s => String(s).replace(/\s*\([^)]*\)\s*$/, '').trim();
const fixLine = o => `[기대값 확인] ${JSON.stringify(o)}`;
const applyOf = list => list.filter(x => x.when === 'apply');
/** info = readOps 모양. textAt = 글 줄, editAt = 대상 첫 편집 줄 */
const infoOf = (pr, fixes, textAt, editAt, extra) => Object.assign({ ok: true, ops: [{ file: tpath(pr.targets[0]).toLowerCase(), kind: 'edit', at: editAt }], shells: [], shellAt: [], texts: fixes.map(o => ({ at: textAt, text: fixLine(o) })) }, extra || {});
/** 사례 1건 판정. claims = [기대값 확인] 목록, res = n → { result, expect }, 반환 judge 결과 */
function run(pr, claims, res, o) {
  o = o || {};
  const list = V.items(pr.verify, { gated: true });
  const info = o.info || infoOf(pr, claims, o.textAt == null ? 10 : o.textAt, o.editAt == null ? 20 : o.editAt);
  const fx = V.expectFixes(pr, info, list, { changed: o.changed || [tpath(pr.targets[0])], enabled: o.enabled });
  const items = applyOf(list).map(x => Object.assign({ n: x.n, note: '' }, res(x)));
  const j = V.judge(list, { applied: true, verified: true, verify_items: items }, { gated: true, fixes: fx.fixes });
  return { j, fx, list };
}

// 가: mine 1, others 3 측정. 기대가 'mine 0' 인 항목 2개를 편집 전에 바로잡음
const ga = CASES.ga; const gaList = V.items(ga.verify, { gated: true });
const gaQuote = '로그에서 경로를 확인하지 못한 파일은 종전대로 mine';
const gaItems = applyOf(gaList).filter(x => x.text.includes('mine 0'));
chk('가 원문에서 기대 mine 0 항목 2개', gaItems.length === 2, gaList.map(x => [x.n, x.when, x.text.slice(0, 50)]));
const gaClaims = gaItems.map(x => x.text.includes('mine 0, others 4') ? { n: x.n, was: 'mine 0, others 4', now: 'mine 1, others 3', pre: '13:30 조치 mine 4', quote: gaQuote, why: 'orch-agent.js judgeOutside 경로 확인 못 한 1개 = mine(before_after 끝 문장)' } : { n: x.n, was: 'mine 0', now: 'mine 1', pre: 'mine 4', quote: gaQuote, why: '같은 입력 파일 1개 로그 경로 없음' });
const gaRes = x => { const c = gaClaims.find(c => c.n === x.n); return c ? { result: 'pass', expect: c.now } : { result: 'pass' }; };
{ const { j } = run(ga, gaClaims, gaRes); chk('가 편집 앞 글 = verified true, expectFixed 2건', j.verified === true && j.expectFixed.length === 2, j); }

// 나: None 0 → 25
const na = CASES.na; const naList = V.items(na.verify, { gated: true }); const naItem = applyOf(naList).find(x => x.text.includes('None 아님'));
const naClaim = { n: naItem && naItem.n, was: 'kinds 키 값이 None 아님', now: 'kinds 키 값 None 25행(빈칸)', pre: 'None 0', quote: '끝에 빈 kinds 칸을 더해 10개', why: 'vmo_work_areas.csv 빈 kinds 칸은 csv.DictReader 로 None 이 아닌 빈 문자열, 열 9개 행 25행은 None' };
const naRes = x => x.n === naClaim.n ? { result: 'pass', expect: naClaim.now } : { result: 'pass' };
{ const { j } = run(na, [naClaim], naRes); chk('나 None 0 → 25 = verified true', j.verified === true && j.expectFixed.length === 1, j); }

// 다: 124 → 123
const da = CASES.da; const daList = V.items(da.verify, { gated: true }); const daItem = applyOf(daList).find(x => x.text.includes('123 + 82421'));
const daClaim = { n: daItem && daItem.n, was: '123 + 82421 changed_files 수', now: '123', pre: '123', quote: '82421 changed_files 를 더한 합', why: '82421 changed_files 0건이라 합 123' };
const daRes = x => x.n === daClaim.n ? { result: 'pass', expect: daClaim.now } : { result: 'pass' };
{ const { j } = run(da, [daClaim], daRes); chk('다 124 → 123 = verified true', j.verified === true && j.expectFixed.length === 1, j); }

// 라: 대상 3파일만으로 통과할 수 없는 기대
const ra = CASES.ra; const raList = V.items(ra.verify, { gated: true }); const raItem = applyOf(raList).find(x => x.text.includes('tobeDb 각 1팩 ok'));
const raClaim = { n: raItem && raItem.n, was: 'asisDb, tobeDb 각 1팩 ok', now: 'tobeDb mssql 1팩 ok, asisDb 그대로', pre: 'asisDb mssql 1팩', quote: 'convert 원문 반환, rules []', why: 'asisDb 팩은 대상 3파일 밖' };
const raRes = x => x.n === raClaim.n ? { result: 'pass', expect: raClaim.now } : { result: 'pass' };
{ const { j } = run(ra, [raClaim], raRes); chk('라 바로잡은 글 = verified true', j.verified === true && j.expectFixed.length === 1, j); }

// 마: 가의 글이 대상 편집 뒤
{ const { j, fx } = run(ga, gaClaims, gaRes, { textAt: 30, editAt: 20 }); chk('마 편집 뒤 글 = verified false', j.verified === false && fx.fixes.size === 0 && fx.rejected.some(r => /편집 뒤/.test(r.why)), j); }
// 바: quote 가 before_after 에 없음
{ const bad = gaClaims.map(c => Object.assign({}, c, { quote: 'before_after 에 없는 문장입니다' })); const { j } = run(ga, bad, gaRes); chk('바 quote 없음 = verified false', j.verified === false, j); }
// 사: 측정이 바로잡은 값과 다름(결과 fail, 또는 pass 인데 expect 다름)
{ const r1 = x => { const c = gaClaims.find(c => c.n === x.n); return c ? { result: 'fail', expect: c.now } : { result: 'pass' }; }; const { j } = run(ga, gaClaims, r1); chk('사 측정이 바로잡은 값과 다름(fail) = verified false', j.verified === false, j); }
{ const r2 = x => { const c = gaClaims.find(c => c.n === x.n); return c ? { result: 'pass', expect: 'mine 2' } : { result: 'pass' }; }; const { j } = run(ga, gaClaims, r2); chk('사 expect 가 now 와 다름 = verified false', j.verified === false, j); }
// 아: 글이 없으면 네 사례의 원래 결과(기대와 다름) = verified false 유지
for (const [k, pr, claims] of [['가', ga, gaClaims], ['나', na, [naClaim]], ['다', da, [daClaim]], ['라', ra, [raClaim]]]) {
  const orig = x => claims.some(c => c.n === x.n) ? { result: 'fail' } : { result: 'pass' };
  const { j } = run(pr, [], orig); chk(`아 ${k} 글 없음 = verified false 유지`, j.verified === false, j);
  const sneak = x => { const c = claims.find(c => c.n === x.n); return c ? { result: 'pass', expect: c.now } : { result: 'pass' }; };
  const s2 = run(pr, [], sneak); chk(`아 ${k} 글 없이 expect 만 적은 pass = verified false`, s2.j.verified === false, s2.j);
}
// 자: 대상이 셸로 바뀌어 쓴 줄을 찾지 못함
{ const info = { ok: true, ops: [], shells: ['node gen.js'], shellAt: [{ at: 25, cmd: 'node gen.js' }], texts: gaClaims.map(c => ({ at: 10, text: fixLine(c) })) };
  const { j, fx } = run(ga, gaClaims, gaRes, { info }); chk('자 셸 변경, 쓴 줄 못 찾음 = verified false', j.verified === false && fx.rejected.some(r => /쓴 줄/.test(r.why)), fx.rejected); }
{ const info = { ok: true, ops: [], shells: [], shellAt: [{ at: 25, cmd: "sed -i 's/a/b/' tools/VibeManager/orch-agent.js" }], texts: gaClaims.map(c => ({ at: 10, text: fixLine(c) })) };
  const { j } = run(ga, gaClaims, gaRes, { info }); chk('자 셸 쓰기 줄을 찾으면 인정 = verified true', j.verified === true && j.expectFixed.length === 2, j); }
// 차: orch.expectFix false
{ const { j } = run(ga, gaClaims, gaRes, { enabled: false }); chk('차 expectFix false = verified false', j.verified === false, j); }
// 게이트 없는 안은 적용 안 함
{ const list = V.items(ga.verify, { gated: false }); const fx = V.expectFixes(ga, infoOf(ga, gaClaims, 10, 20), list, { changed: [] }); const items = applyOf(list).map(x => Object.assign({ n: x.n, note: '' }, gaRes(x)));
  const j = V.judge(list, { verified: true, verify_items: items }, { gated: false, fixes: fx.fixes }); chk('게이트 없는 안 = 바로잡음 적용 안 함', j.verified === false, j); }
// was 가 항목 글에 없음, now 가 was 와 같음
{ const bad = [Object.assign({}, naClaim, { was: '항목에 없는 글' })]; const { j } = run(na, bad, naRes); chk('was 가 항목 글에 없음 = verified false', j.verified === false, j); }
{ const bad = [Object.assign({}, naClaim, { now: naClaim.was })]; const { j } = run(na, bad, x => x.n === naClaim.n ? { result: 'pass', expect: naClaim.was } : { result: 'pass' }); chk('now 가 was 와 같음 = verified false', j.verified === false, j); }
// promptLines: 켜면 지시 2줄, 끄면 없음
{ const on = V.promptLines(gaList, { expectFix: true }).join('\n'); const off = V.promptLines(gaList).join('\n');
  chk('promptLines 켬 = [기대값 확인] 지시', on.includes('[기대값 확인] {"n":번호') && on.includes('편집 뒤에 잰 값에 맞춰 기대값을 바꾸지 않는다'), on.slice(-400));
  chk('promptLines 끔 = 지시 없음', !off.includes('[기대값 확인]')); }
chk('summary 에 바로잡음 건수', V.summary(run(ga, gaClaims, gaRes).j).includes('기대값 바로잡음 2건'));

// 개선안 20261217175658_INC: 항목 글이 반영 직전 실측값 기준 상대 기대값을 정했으면 expect 를 바로잡음으로 보지 않음
{ const rel = { id: '20261216073354_SELF', targets: ['tools/VibeManager/orch-batch.js'],
    verify: "node tools/VibeManager/test/t_orch_wave.js: PASS 줄 반영 전 68(2026-12-16 반영 세션 실측, 이번 진단에서는 실행 권한 거절로 재측정 못 함) → 반영 뒤 기대 70, 새 줄 2개 = '폴더 대상과 그 안 파일 대상 같은 묶음 아님', 'waveCtx others() 폴더 대상 아래 파일 겹침 true'. 반영 전 PASS 수가 68 이 아니면 그 실측값 + 2 를 기대값으로 봄",
    before_after: '폴더 대상과 그 안 파일 대상을 같은 묶음으로 보지 않음' };
  const res = x => x.n === 1 ? { result: 'pass', expect: '반영 전 실측 74 + 2 = 76', note: 'node tools/VibeManager/test/t_orch_wave.js: 반영 전 PASS 74 FAIL 0 → 반영 뒤 PASS 76 FAIL 0' } : { result: 'pass', note: '반영 전 PASS 수 74(68 아님) → 기대 76, 실측 76' };
  const { j } = run(rel, [], res);
  chk('상대 기대값 규칙 항목 원문 + expect = verified true, relExpect 1건', j.verified === true && j.relExpect.length === 1 && j.relExpect[0].n === 1, j);
  const { j: j2 } = run(na, [], x => x.n === naItem.n ? { result: 'pass', expect: 'kinds 키 값 None 25행' } : { result: 'pass' });
  chk('상대 규칙 없는 항목에 expect = 종전대로 verified false', j2.verified === false && j2.relExpect.length === 0, j2); }

// 개선안 20261217231132_INC: .vibe 상태 값 항목에 반영 뒤 확인 사유의 expect 가 붙은 pass = blocked(반영 뒤 확인), 절대 수 기대값 expect 는 종전대로 fail
{ const sv = "python 측정(.vibe/orch/proposals): 재발 서명 있는 pending L3·L4 안 중 park 가 slow 로 시작하는 안 반영 전 11건 → 반영 뒤 U3 묶음 key 안(20261209073902_INC, 20261204192319_INC)은 park 없음, BATCH JOB order 앞쪽에 있음. node tools/VibeManager/test/t_batch_slow.js 에 'L3 묶음 재열림' 시험을 더해 시험 수가 늘어남. 반영 전 시험 수 미측정";
  const sl = V.items(sv, { gated: true });
  const sr = { verify_items: sl.map(x => x.n === 1 ? { n: 1, result: 'pass', expect: '코드 반영만으로 live 개선안 파일은 바뀌지 않음(사다리 점검이 VM 다시 로드 뒤 돌 때 풀림). live 값은 반영 뒤 확인 항목', note: 'slow 보류 L3·L4 11건 → 11건' } : { n: x.n, result: 'pass', note: 'PASS' }) };
  const sj = V.judge(sl, sr, { gated: true, fixes: new Map() });
  chk('20261217224657_SELF v1 .vibe 상태 값 + VM 다시 로드 expect = verified true, blocked v1, post 에 v1', sj.verified === true && sj.blocked.length === 1 && sj.blocked[0].n === 1 && sj.post.some(p => p.n === 1), sj);
  const nv = '3) node tools/VibeManager/test/t_proc_registry.js tools/VibeManager : 반영 전 PASS 27 → 반영 뒤 기대 PASS 30, FAIL 0. 4) node tools/VibeManager/test/t_orch_afterwork.js tools/VibeManager : 반영 전 PASS 12 → 반영 뒤 기대 PASS 13, FAIL 0.';
  const nl = V.items(nv, { gated: true });
  const nj = V.judge(nl, { verify_items: [{ n: 1, result: 'pass', expect: '반영 전 PASS 36 → 반영 뒤 PASS 39(+3), FAIL 0', note: 'PASS 39' }, { n: 2, result: 'pass', note: 'PASS 13' }] }, { gated: true, fixes: new Map() });
  chk('20261216224924_SELF 모양 절대 수 expect = 종전대로 verified false, fail v1', nj.verified === false && nj.fails.length === 1 && nj.fails[0].n === 1 && !nj.blocked.length, nj);
  chk("items('VM 다시 로드 뒤 두 안 park 없음') = later", V.items('VM 다시 로드 뒤 두 안 park 없음', { gated: true })[0].when === 'later'); }

// 개선안 20261218025417_INC: 편집 전 [반영 전 측정] reach false 인 fail = 기대값 바로잡음 대상(blocked), 측정 없음, 편집 뒤 측정, reach true = 종전대로 fail.
//   fixClaims 는 n 이 숫자이고 was 또는 now 가 있는 객체만
{ const s2 = { id: '20261217230712_SELF_2', title: 'REPORT.md 작성과 GATE_PASS', targets: ['Doc/vm_multi_project/proj_cfg/REPORT.md (신규)', 'Doc/vm_multi_project/proj_cfg/GATE_PASS (신규)'],
    verify: "REPORT.md, GATE_PASS 있음. REPORT.md 에 '## 표', '## 시험 결과', '## 남은 NSCM 전용' 3절 있음. git status 로 SAMWON 저장소, nscm-fe, nscm-be 변경 0 줄 확인",
    before_after: '없음 → REPORT.md = 표 링크. SAMWON 저장소, nscm-fe, nscm-be 변경 0 과 hold/RESUME_SAMWON_PB 보류 유지 확인' };
  const preLine = (n, pre, reach) => `[반영 전 측정] ${JSON.stringify({ n, pre, reach })}`;
  const s2Run = (preAt, reach) => {
    const list = V.items(s2.verify, { gated: true });
    const info = { ok: true, ops: [{ file: 'doc/vm_multi_project/proj_cfg/report.md', kind: 'write', at: 182 }], shells: [], shellAt: [],
      texts: [{ at: preAt - 1, text: preLine(1, '파일 없음', true) }, { at: preAt - 1, text: preLine(2, '파일 없음', true) }, { at: preAt, text: preLine(3, 'nscm-fe 0줄, nscm-be 0줄, SAMWON 17줄(2026-12-02 수정분)', reach) }] };
    const fx = V.expectFixes(s2, info, list, { changed: ['Doc/vm_multi_project/proj_cfg/REPORT.md'] });
    const out = { verified: false, verify_items: [{ n: 1, result: 'pass', note: 'True' }, { n: 2, result: 'pass', note: '3절 True' }, { n: 3, result: 'fail', note: 'SAMWON 17줄' }] };
    return { j: V.judge(list, out, { gated: true, fixes: fx.fixes }), fx, list };
  };
  const a = s2Run(150, false);
  const fu = V.findingFollowups(a.j.findings, {}, s2);
  chk('20261217230712_SELF_2 편집 전 reach false 측정 = verified true, blocked v3, post, 기대값 바로잡기 추가 항목',
    a.j.verified === true && a.j.blocked.length === 1 && a.j.blocked[0].n === 3 && a.j.post.some(p => p.n === 3 && /반영 전부터 어긋남/.test(p.why)) && a.j.preMismatch.length === 1 && fu.length === 1 && /기대값 바로잡기 v3/.test(fu[0].title) && V.summary(a.j).includes('기대값 반영 전부터 어긋남 1건'), a.j);
  const b = s2Run(190, false); const c = s2Run(150, true);
  chk('같은 사례 측정 줄 편집 뒤(190 > 182) 또는 reach true = verified false, fails v3',
    b.j.verified === false && b.j.fails.length === 1 && b.j.fails[0].n === 3 && !b.j.preMismatch.length && b.fx.pre.size === 0 && c.j.verified === false && c.j.fails[0].n === 3, { b: b.j.why, c: c.j.why });
  const sv = "1) node tools/VibeManager/test/t_orch_selfapply.js tools/VibeManager : 반영 전 게이트(2026-12-16 22:35:39) 통과, PASS 건수는 반영 전 미측정. 앞 반영 뒤 22:45 = PASS 19 뒤 ENOENT exit 2 → 반영 뒤 기대 exit 0, ENOENT 없음, FAIL 0, PASS 건수는 반영 전과 같음. 2) node tools/VibeManager/test/t_orch_selfcheck.js tools/VibeManager : 반영 전 게이트 통과, PASS 건수는 반영 전 미측정. 앞 반영 뒤 22:45 = PASS 103 뒤 ENOENT exit 2 → 반영 뒤 기대 exit 0, 'sync_log deps 에 파일과 이름' PASS, FAIL 0. 3) node tools/VibeManager/test/t_proc_registry.js tools/VibeManager : 반영 전 PASS 27 → 반영 뒤 기대 PASS 30, FAIL 0. 4) node tools/VibeManager/test/t_orch_afterwork.js tools/VibeManager : 반영 전 PASS 12 → 반영 뒤 기대 PASS 13, FAIL 0. 5) node tools/VibeManager/test/t_orch_usercheck.js tools/VibeManager : 반영 전 PASS 1136 → 반영 뒤 기대 PASS 1139(날짜 파일에만 있는 procs, mem 줄 읽기와 끝 상한 확인 3건 추가), FAIL 0. 6) node tools/Role/consultant/noop_apply.js --selftest : 반영 전 ALL PASS 3 → 반영 뒤 기대 ALL PASS 4(날짜 파일에만 있는 기록 1건).";
  const sl = V.items(sv, { gated: true }); const sfx = V.expectFixes({ id: '20261216224924_SELF', targets: ['tools/VibeManager/proc-registry.js'], before_after: '' }, { ok: true, ops: [{ file: 'tools/vibemanager/proc-registry.js', at: 50 }], shells: [], shellAt: [], texts: [] }, sl, { changed: [] });
  const sj = V.judge(sl, { verify_items: applyOf(sl).map(x => x.n === 3 || x.n === 5 ? { n: x.n, result: 'fail', note: x.n === 3 ? 'PASS 39' : 'PASS 1380' } : { n: x.n, result: 'pass', note: 'PASS' }) }, { gated: true, fixes: sfx.fixes });
  chk('20261216224924_SELF 측정 없음 = 종전대로 verified false, fails v3, v5', applyOf(sl).length === 6 && sj.verified === false && sj.fails.map(f => f.n).join() === '3,5' && !sj.blocked.length, sj.why);
  const fuText = `REPORT.md 를 만들었습니다. [기대값 확인] 은 적지 않았습니다. "followups": [${JSON.stringify({ title: '결과 확인 v3 기대값 바로잡기', evidence: 'x', targets: ['a'], newFiles: [], deletes: [], before_after: 'y', verify: 'z', rollback: 'r', impact: 'fix' })}]`;
  const on = V.promptLines(V.items(s2.verify, { gated: true }), { expectFix: true }).join('\n');
  chk('fixClaims 에 n 없는 followups 객체 글 = 0건, n 문자열 숫자 + now 는 1건, promptLines 에 [반영 전 측정] 지시',
    V.fixClaims([{ at: 205, text: fuText }]).length === 0 && V.fixClaims([{ at: 1, text: fixLine({ n: '3', now: 'a' }) }]).length === 1 && on.includes('[반영 전 측정] {"n":번호,"pre":"측정값","reach":true|false}') && on.indexOf('[반영 전 측정]') < on.indexOf('[기대값 확인] 대상 파일을'), V.fixClaims([{ at: 205, text: fuText }])); }

// readOps: at, shellAt, texts
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vexp_')); const log = path.join(tmp, 'a.log');
  const L = [
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: fixLine(gaClaims[0]) }] } }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'node x.js' } }] } }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't2', name: 'Edit', input: { file_path: path.join(tmp, 'f.js'), old_string: 'a', new_string: 'b' } }] } }),
  ];
  fs.writeFileSync(log, L.join('\n'), 'utf8');
  const r = U.readOps(tmp, 'a.log');
  chk('readOps ops.at = 실행 기록 줄 번호', r.ok && r.ops.length === 1 && r.ops[0].at === 3, r.ops);
  chk('readOps shellAt, 종전 shells 유지', r.shellAt.length === 1 && r.shellAt[0].at === 2 && r.shells[0] === 'node x.js', r.shellAt);
  chk('readOps texts', r.texts.length === 1 && r.texts[0].at === 1 && r.texts[0].text.includes('[기대값 확인]'), r.texts);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }

console.log(`PASS ${pass} · FAIL ${fail}`);
process.exit(fail ? 1 : 0);
