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
