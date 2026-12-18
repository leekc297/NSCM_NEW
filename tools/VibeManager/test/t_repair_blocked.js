// 개선안 20261214002819_SELF: 안의 편집과 무관한 공통 원인(시험 실패)에 막힌 안은 새 안을 만들지 않고 내용 그대로 원인 안 뒤에 기다림(blockedBy)
//   임시 폴더 + 가짜 진단 결과(agent.runClaude 바꿈), 가짜 반영(orch-improve approve 바꿈). 실제 Claude 호출 없음. 사용: node test/t_repair_blocked.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rblock-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s)); };
W('tools/Harness/harness.json', { repairScope: 'DB_FE', orch: { batchMode: true, enabled: true, selfEnabled: true, selfAutoApply: true, selfRepairEnabled: true, autoApplyAll: true, coreAutoApply: true, agentEnabled: false, batchRetryMax: 2, selfRepairMaxDepth: 3 } });
for (const f of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) W(`tools/VibeManager/${f}.js`, 'module.exports = 1;\n');
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const B = require(path.join(dir, 'orch-batch'));
const p0 = { root, vibeDir, extDir: path.join(root, 'installed'), claude: '', claudeModel: '' }; fs.mkdirSync(vibeDir, { recursive: true });
ev.init(vibeDir); watch.init(p0, {}); agent.init({ paths: () => p0, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
sc.init({ paths: () => p0, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); B.init({ paths: () => p0 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 900))); if (!c) ok = false; };
// 가짜 진단: answer 를 그대로 돌려주고 호출 수를 셈
let calls = 0; let answer = null; let prompt = ''; agent.runClaude = async t => { calls++; prompt = t; return { ok: true, code: 0, text: '```json\n' + JSON.stringify(answer) + '\n```', ms: 1000, costUsd: 0.5, log: '' }; };
// 가짜 반영: 부른 순서만 적고 반영 완료로 둠
const order = []; im.approve = async id => { order.push(id); const q = im.get(id); q.status = 'applied'; q.appliedMs = Date.now(); im.save(q); return { ok: true }; };
const pd = path.join(vibeDir, 'orch', 'proposals'); const bF = path.join(vibeDir, 'orch', 'batch.json');
const props = () => { try { return fs.readdirSync(pd).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(pd, f), 'utf8'))); } catch { return []; } };
const clean = () => { fs.rmSync(pd, { recursive: true, force: true }); fs.mkdirSync(pd, { recursive: true }); fs.rmSync(bF, { force: true }); fs.rmSync(path.join(vibeDir, 'orch', 'selfcheck', 'apply_order.json'), { force: true }); calls = 0; order.length = 0; };
// 실제 실패 줄(20261209193028_SELF 2026-12-13 16:09, 20261204034730_SELF 16:24). 개선안 번호만 다름
const bad = (no, o) => { o = o || {}; return `S2 ${o.file || 't_orch_agent.js'} 실패: exit 1 · PASS 63 · FAIL ${o.n || 3} · FAIL ${o.name || `자동 반영 기준 밖 개선안 = 승인 대기 · 사용자 확인 필요 Claude 조치 중단, 개선안 올림 · 원인 engine: sort_check.py:1 정렬 키 비교 결함 · 개선안 등록 ${no}_INC(승인 대기)`} / FAIL 같은 제목 2번 = 1건, 사건은 해결 그대로 Claude 조치 완료 · 원인 engine: c`; };
const A = '20261209193028_SELF', C = '20261204034730_SELF', FIX = '20261212192641_INC';
let ms = Date.now() - 86400000; const put = o => im.save(Object.assign({ at: '2026-12-13 10:00:00', ms: ms += 1000, source: 'self', self: true, status: 'pending', sig: o.id, title: `제목 ${o.id}`, evidence: '근거', before_after: '전 → 후', verify: '', rollback: '', impact: 'fix', history: [] }, o));
const failed = (id, file, newBad, o) => put(Object.assign({ id, targets: [`tools/VibeManager/${file}.js`], status: 'apply-failed', autoTried: true, autoTries: 1, autoMs: ms, retryN: 1, result: { applied: true, verified: true }, gate: { ok: false, text: '시험 304/305개 파일 통과', newBad }, history: [{ at: '2026-12-13 16:09:37', by: 'VMO', what: `반영 실패. 게이트에서 새로 어긋난 항목 ${newBad.length}건: ${newBad[0].slice(0, 100)}` }] }, o));
const fix = o => put(Object.assign({ id: FIX, source: 'agent', self: false, targets: ['tools/VibeManager/c.js'], title: 'linkIncidents 가 조치 중 사건은 selfKey 서명이 같을 때만 잇도록 조건 좁힘', evidence: 't_orch_agent.js 19:23 실행 FAIL 3건' }, o));
const blockedOut = o => ({ decision: 'blocked', cause: '안의 편집과 무관한 기존 시험 실패', blocker: Object.assign({ file: 'tools/VibeManager/test/t_orch_agent.js', fixId: FIX }, o) });
const rep = () => sc.repairFailedNext(true); const ready = () => sc.applyQueue(props().filter(p => p.status === 'pending'), { chainBusy: false }).ready.map(p => p.id);
const batch = o => W('.vibe/orch/batch.json', Object.assign({ id: 'B1', topic: '보완', phase: 'run', at: '2026-12-13 09:00:00', ms: Date.now(), newMs: Date.now(), runMs: Date.now(), lastEndMs: Date.now(), endedN: 0, ids: [], order: [], deferred: [], planTries: 1, deps: {} }, o));
(async () => {
  try {
    // ①② 진단이 blocked 로 정한 안과 같은 실패의 두 번째 안
    clean(); failed(A, 'a', [bad('20261213160847')]); failed(C, 'b', [bad('20261213162318')]); fix({ batchWait: 'B1', autoWaitMs: Date.now() + 1200000, waitNote: 'BATCH JOB B1 마무리 뒤 일괄 진행' }); put({ id: '20261210000001_SELF', targets: ['tools/VibeManager/d.js'], repairOf: 'X', evidence: 't_orch_agent.js 고침을 합침' });
    batch({ order: [C, A, '20261210000001_SELF'], deferred: [FIX] }); const n0 = props().length;
    answer = blockedOut(); let r = await rep(); const first = r.id; const a1 = im.get(first);
    const inp = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', `repair_${first}.json`), 'utf8'));
    chk('① 지시문에 blocked 조건, openFixes 설명, 합치지 말라는 문장', /- blocked: /.test(prompt) && /openFixes = /.test(prompt) && /공통 원인의 고침을 revise 안에 합치지 않는다/.test(prompt) && /revise\|retry\|blocked\|reject/.test(prompt));
    chk('① 진단 입력 openFixes = 시험 파일 이름이 있는 열린 안, 고친 안이 아닌 안 먼저', inp.openFixes.map(q => q.id).join() === `${FIX},20261210000001_SELF` && inp.openFixes[0].repairOf === false && inp.openFixes[1].repairOf === true && inp.openFixes[0].targets[0] === 'tools/VibeManager/c.js', inp.openFixes);
    chk('① blocked = 그 안은 pending, blockedBy 가 원인 안, retryN 그대로', r.decision === 'blocked' && r.next === FIX && a1.status === 'pending' && a1.blockedBy.id === FIX && a1.blockedBy.file === 't_orch_agent.js' && a1.retryN === 1 && !a1.batchRetryN && !a1.repairDepth && !a1.supersededBy && a1.autoTried === false, [r, a1]);
    r = await rep(); const two = [A, C].map(im.get);
    chk('② 두 번째 안 = AI 호출 없이 같은 원인 안에 이어짐', calls === 1 && r.none === true && (r.linked || []).length === 1 && two.every(p => p.status === 'pending' && p.blockedBy && p.blockedBy.id === FIX && p.retryN === 1 && p.repair.decision === 'blocked'), [calls, r, two.map(p => [p.status, p.blockedBy])]);
    chk('① 새 안 0건', props().length === n0, props().map(p => p.id));
    // ③ 원인 안이 먼저
    chk('③ 반영 줄에 막힌 안 없음', !ready().some(i => i === A || i === C), ready());
    await sc.autoApplyNext(false); const st = JSON.parse(fs.readFileSync(bF, 'utf8'));
    chk('③ 원인 안이 첫 막힌 안 앞에 서고 먼저 반영됨, 마무리 뒤 일괄 표시 풀림', order[0] === FIX && order.length === 1 && st.order.join() === [FIX, C, A, '20261210000001_SELF'].join() && !st.deferred.includes(FIX) && !im.get(FIX).batchWait, [order, st.order, st.deferred]);
    // ④ 원인 안 반영 뒤
    chk('④ 원인 안이 반영되면 두 안이 반영 줄에 다시 섬', [C, A].every(i => ready().includes(i)), ready());
    await sc.autoApplyNext(false); await sc.autoApplyNext(false); const done = [A, C].map(im.get);
    chk('④ 목록 순서대로 반영되고 blockedBy 지워짐, 진단 기록은 repairPrev 로 옮김', order.join() === [FIX, C, A].join() && done.every(p => !p.blockedBy && !p.repair && p.repairPrev.decision === 'blocked' && !p.waitNote), [order, done.map(p => [p.blockedBy, p.repair, p.waitNote])]);
    // ⑤ 원인 안 반려
    clean(); failed(A, 'a', [bad('20261213160847')]); failed(C, 'b', [bad('20261213162318')]); fix(); answer = blockedOut(); await rep(); await rep(); im.reject(FIX, '시험 반려', '사용자');
    calls = 0; answer = { decision: 'retry', cause: 'x' }; r = await rep(); const left = [A, C].find(i => i !== r.id);
    chk('⑤ 원인 안이 반려되면 apply-failed 로 돌아와 진단 대상이 됨', calls === 1 && r.decision === 'retry' && [A, C].includes(r.id) && im.get(left).status === 'apply-failed' && !im.get(left).blockedBy && !im.get(left).repair, [calls, r, im.get(left)]);
    r = await rep(); chk('⑤ 나머지 1건도 진단됨', calls === 2 && r.id === left, [calls, r]);
    // ⑤-2 원인 안 대체 = 마지막 안을 따라감
    clean(); failed(A, 'a', [bad('20261213160847')]); fix(); answer = blockedOut(); await rep(); fix({ status: 'superseded', supersededBy: 'N1' }); put({ id: 'N1', targets: ['tools/VibeManager/c.js'] }); await rep();
    chk('⑤-2 원인 안이 대체되면 마지막 안을 기다림', im.get(A).status === 'pending' && im.get(A).blockedBy.id === 'N1' && im.get(A).waitNote === '원인 안 대기: N1', im.get(A).blockedBy);
    // ⑥ 실패 모양이 다른 안은 AI 없이 잇지 않음
    for (const [n, list, o] of [['FAIL 건수 다름', [bad('20261213162318', { n: 4 })]], ['다른 시험도 실패', [bad('20261213162318'), bad('1', { file: 't_x.js' })]], ['첫 FAIL 글 다름', [bad('1', { name: '다른 실패' })]], ['마지막 실패가 게이트 실패 아님', [bad('20261213162318')], { history: [{ at: '2026-12-13 17:00:00', by: 'VMO', what: '반영 실패(준비 확인): 대상 파일 없음' }] }]]) {
      clean(); failed(A, 'a', [bad('20261213160847')]); fix(); answer = blockedOut(); await rep(); failed(C, 'b', list, o); calls = 0; answer = { decision: 'retry', cause: 'x' }; r = await rep();
      chk(`⑥ ${n} = AI 진단을 거침`, calls === 1 && r.id === C && !im.get(C).blockedBy, [calls, r]);
    }
    // ⑦ 받지 않는 원인 안
    const no = async (n, bl, prep) => { clean(); failed(A, 'a', [bad('20261213160847')]); if (prep) prep(); const k = props().length; answer = blockedOut(bl); r = await rep(); const q = im.get(A); chk(`⑦ ${n} = blocked 를 받지 않음`, r.decision === 'error' && q.status === 'apply-failed' && !q.blockedBy && !q.repair && q.history.some(h => /원인 안을 받지 않음/.test(h.what)) && props().length === k, [r, q.status, q.blockedBy, props().length]); };
    await no('자기 자신', { fixId: A });
    await no('자기를 기다리는 안', {}, () => fix({ blockedBy: { id: A, file: 't_orch_agent.js' } }));
    await no('플랜에서 자기 뒤 차례인 안', {}, () => { fix(); batch({ order: [A, FIX], deps: { [FIX]: [A] } }); });
    await no('이미 반영된 안', {}, () => fix({ status: 'applied' }));
    await no('게이트 기록에 없는 시험 파일', { file: 't_none.js' }, () => fix());
    // ⑦-2 fixId 없이 새 원인 안
    clean(); failed(A, 'a', [bad('20261213160847')]); answer = blockedOut({ fixId: '', proposal: { title: '담당 잇기 조건 좁힘', evidence: 'e', targets: ['tools/VibeManager/c.js'], before_after: 'b', verify: '', rollback: '' } }); r = await rep();
    { const nx = im.get(r.next); chk('⑦-2 열린 원인 안이 없으면 원인만 고치는 새 안 1건을 올려 기다림', r.decision === 'blocked' && nx && nx.status === 'pending' && !nx.repairOf && im.get(A).blockedBy.id === nx.id && props().length === 2 && !im.get(A).supersededBy, [r, nx]); }
    // ⑦-3 재취합 보류된 원인 안, 다시 보류하지 않음
    clean(); failed(A, 'a', [bad('20261213160847')]); fix({ park: { group: '보완', by: 'VMO(재취합 규칙)' }, autoWaitMs: Date.now() + 9e9 }); W('.vibe/orch/batch_requests.json', [{ id: 'RG', title: '보완', group: '보완', origin: 'regroup', unpark: true, after: 'none.txt', ids: [FIX] }]);
    batch({ order: [A] }); answer = blockedOut(); await rep(); await sc.autoApplyNext(false);
    chk('⑦-3 재취합 보류된 원인 안 = 보류를 풀고 먼저 반영', order[0] === FIX && !im.get(FIX).park && !JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'batch_requests.json'), 'utf8'))[0].ids.length, [order, im.get(FIX).park]); fs.rmSync(path.join(vibeDir, 'orch', 'batch_requests.json'), { force: true });
    // ⑧ 종전 결과
    clean(); failed(A, 'a', [bad('1')]); answer = { decision: 'retry', cause: 'x' }; await rep(); chk('⑧ retry = pending, retryN 1 늘어남', im.get(A).status === 'pending' && im.get(A).retryN === 2 && !im.get(A).blockedBy);
    clean(); failed(A, 'a', [bad('1')]); answer = { decision: 'reject', cause: 'x', reason: '할 일 없음' }; await rep(); chk('⑧ reject = rejected', im.get(A).status === 'rejected');
    clean(); failed(A, 'a', [bad('1')]); answer = { decision: 'revise', cause: 'x', proposal: { title: '고친 안', evidence: 'e', targets: ['tools/VibeManager/a.js'], before_after: 'b' } }; r = await rep(); chk('⑧ revise = 새 안 1건, 원래 안 superseded', im.get(A).status === 'superseded' && im.get(A).supersededBy === r.next && im.get(r.next).repairOf === A && im.get(r.next).repairDepth === 1, r);
    // ⑨ 개선안 20261217032908_INC: 깊이 한도에서 기대값 바로잡음만 실패한 안 = 반려 대신 새 원래 안으로 1회 다시 올림(사슬 20261213195723_SELF 3회차 모양)
    const expRes = (note2) => ({ applied: true, verified: false, verify_result: '반영 전 1569행 → 반영 뒤 1613행', verify_items: [{ n: 1, result: 'pass', note: note2 || '기대값 바로잡음 인정 안 됨. index.csv 1569 → 1613행', expect: '1613행' }, { n: 2, result: 'pass', note: 'node t.js PASS' }] });
    const deep = (o) => failed(A, 'a', [bad('1')],Object.assign({ repairDepth: 3, repairRoot: 'R0', gate: { ok: true, text: '', newBad: [] }, result: expRes() }, o));
    clean(); deep(); answer = { decision: 'revise', cause: '고정 숫자 기대값', proposal: { title: '상대 기대값으로 고친 안', evidence: 'e', targets: ['tools/VibeManager/a.js'], before_after: 'b', verify: '반영 직전 행 수 N → 반영 뒤 N+44' } }; calls = 0; r = await rep();
    { const nx = r.next && im.get(r.next); chk('⑨ v1 깊이 3, 기대값 바로잡음만 실패 = 반려 아님, 새 안 1건(새 원래 안, 깊이 0, 다시 시작 표시)', calls === 1 && r.decision === 'revise' && im.get(A).status === 'superseded' && nx && nx.repairRoot === nx.id && nx.repairDepth === 0 && nx.repairRestartOf === 'R0' && nx.repairRestarted === true && props().length === 2 && /반영 직전에 잰 값 기준 상대 기대값/.test(prompt), [calls, r, nx && [nx.repairRoot, nx.repairDepth, nx.repairRestartOf]]); }
    clean(); deep({ result: { applied: true, verified: false, verify_result: '반영 전 3 → 반영 뒤 2', verify_items: [{ n: 1, result: 'fail', note: '시험 FAIL 2건' }] } }); calls = 0; r = await rep();
    chk('⑨ v2 깊이 3, 다른 실패 = 반려', calls === 0 && r.decision === 'reject' && im.get(A).status === 'rejected' && props().length === 1, [calls, r]);
    clean(); deep({ repairRestarted: true }); calls = 0; r = await rep();
    chk('⑨ 이미 한 번 다시 시작한 사슬 = 깊이 한도에서 반려', calls === 0 && r.decision === 'reject' && im.get(A).status === 'rejected', [calls, r]);
    clean(); deep({ gate: { ok: false, text: '', newBad: [bad('1')] } }); calls = 0; r = await rep();
    chk('⑨ 게이트 새 실패가 있으면 반려', calls === 0 && r.decision === 'reject', [calls, r]);
    clean(); deep({ result: expRes('기대값 바로잡음 인정 안 됨. 값 없음') }); im.save(Object.assign(im.get(A), { result: Object.assign(expRes('기대값 바로잡음 인정 안 됨. 값 없음'), { verify_result: '' }) })); calls = 0; r = await rep();
    chk('⑨ 반영 전 값이 없으면 반려', calls === 0 && r.decision === 'reject', [calls, r]);
  } catch (e) { chk('예외 없음', false, String(e && e.stack)); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
