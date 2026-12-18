// 개선안 20261214230645_VISION: 반영 실패 진단 입력 blockers, retry + waitFor 대기와 풀림, 24시간 뒤 다시 시도, 자기 자신과 없는 id 무시, 서로 기다리는 두 안이 멈추지 않음
//   임시 폴더 + 가짜 진단 결과(agent.runClaude 바꿈). 실제 Claude 호출 없음. 사용: node test/t_repair_blocker.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rblocker-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s)); };
W('tools/Harness/harness.json', { repairScope: 'DB_FE', orch: { enabled: true, selfEnabled: true, selfAutoApply: true, selfRepairEnabled: true, autoApplyAll: true, coreAutoApply: true, agentEnabled: false, batchRetryMax: 5, selfRepairMaxDepth: 3 } });
for (const f of ['a', 'b', 'c', 'd']) W(`tools/VibeManager/${f}.js`, 'module.exports = 1;\n');
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck')); const B = require(path.join(dir, 'orch-batch'));
const p0 = { root, vibeDir, extDir: path.join(root, 'installed'), claude: '', claudeModel: '' }; fs.mkdirSync(vibeDir, { recursive: true });
ev.init(vibeDir); watch.init(p0, {}); agent.init({ paths: () => p0, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
sc.init({ paths: () => p0, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); B.init({ paths: () => p0 });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x).slice(0, 900))); if (!c) ok = false; };
let answer = null; let prompt = ''; agent.runClaude = async t => { prompt = t; return { ok: true, code: 0, text: '```json\n' + JSON.stringify(answer) + '\n```', ms: 1000, costUsd: 0.1, log: '' }; };
const pd = path.join(vibeDir, 'orch', 'proposals');
const clean = () => { fs.rmSync(pd, { recursive: true, force: true }); fs.mkdirSync(pd, { recursive: true }); fs.rmSync(path.join(vibeDir, 'orch', 'selfcheck', 'apply_order.json'), { force: true }); };
const bad = `S2 t_orch_agent.js 실패: exit 1 · PASS 63 · FAIL 1 · FAIL 같은 제목 2번 = 1건`;
const A = '20261213100000_SELF', FIX = '20261212192641_INC', OTHER = '20261212100000_SELF';
let ms = Date.now() - 3600000; const put = o => im.save(Object.assign({ at: '2026-12-13 10:00:00', ms: ms += 1000, source: 'self', self: true, status: 'pending', sig: o.id, title: `제목 ${o.id}`, evidence: '근거', before_after: '전 → 후', verify: '', rollback: '', impact: 'fix', history: [] }, o));
const failed = (id, o) => put(Object.assign({ id, targets: ['tools/VibeManager/a.js'], status: 'apply-failed', autoTried: true, autoTries: 1, autoMs: ms, result: { applied: true, verified: true }, gate: { ok: false, newBad: [bad] }, history: [{ at: '2026-12-13 16:09:37', by: 'VMO', what: `반영 실패. 게이트에서 새로 어긋난 항목 1건: ${bad}` }] }, o));
(async () => {
  try {
    // ① blockers 입력과 지시문, retry + waitFor 대기
    clean(); put({ id: FIX, targets: ['tools/VibeManager/c.js', 'tools/VibeManager/test/t_orch_agent.js'], evidence: '시험 실패 고침' }); put({ id: OTHER, targets: ['tools/VibeManager/d.js'], evidence: '관계없는 안' });
    put({ id: '20261211000000_SELF', status: 'applied', targets: ['tools/VibeManager/test/t_orch_agent.js'] }); failed(A);
    answer = { decision: 'retry', cause: '안의 편집 밖 시험 실패', waitFor: FIX }; let r = await sc.repairFailedNext(true);
    const inp = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', `repair_${A}.json`), 'utf8'));
    chk('① 진단 입력 blockers = 대상이나 근거에 시험 파일 이름이 있는 끝나지 않은 안만', Array.isArray(inp.blockers) && inp.blockers.map(q => q.id).join() === FIX && inp.blockers[0].status === 'pending' && !!inp.blockers[0].title, inp.blockers);
    chk('① 지시문에 blockers 설명과 waitFor 칸', /blockers = /.test(prompt) && /waitFor 에 그 id 를 적는다/.test(prompt) && /"waitFor": ""/.test(prompt));
    let a = im.get(A);
    chk('① retry + waitFor = pending, waitFor 기록, 대기 사유에 id', r.decision === 'retry' && a.status === 'pending' && a.waitFor && a.waitFor.id === FIX && /다른 안 반영 대기: 20261212192641_INC/.test(a.waitNote || ''), { r, a: { s: a.status, w: a.waitFor, n: a.waitNote } });
    chk('① 기다리는 동안 반영 차례에서 빠짐', sc._isBlocked(a, im.get) === true);
    // ② 원인 안 반영 → 풀림, 반려 → 풀림
    const f = im.get(FIX); f.status = 'applied'; im.save(f); chk('② 원인 안 반영 뒤 풀림', sc._isBlocked(im.get(A), im.get) === false && sc._waitForOf(im.get(A), im.get).s === 'free');
    f.status = 'rejected'; im.save(f); chk('② 원인 안 반려 뒤 풀림', sc._isBlocked(im.get(A), im.get) === false);
    f.status = 'pending'; im.save(f); chk('② 원인 안이 다시 열리면 기다림', sc._isBlocked(im.get(A), im.get) === true);
    // ③ 24시간 뒤 다시 시도
    a = im.get(A); chk('③ 24시간 전에는 기다림', sc._isBlocked(a, im.get, Date.now() + sc.WAIT_FOR_MS - 60000) === true || sc._waitForOf(a, im.get, Date.now() + sc.WAIT_FOR_MS - 60000).s === 'wait');
    chk('③ 24시간 지나면 풀림', sc._waitForOf(a, im.get, a.waitFor.ms + sc.WAIT_FOR_MS).s === 'free' && /24시간/.test(sc._waitForOf(a, im.get, a.waitFor.ms + sc.WAIT_FOR_MS).why));
    a.waitFor.ms = Date.now() - sc.WAIT_FOR_MS - 1000; im.save(a); chk('③ 24시간 지난 안은 반영 차례에 섬', sc._isBlocked(im.get(A), im.get) === false);
    // ④ 자기 자신, 없는 id 는 무시(종전 retry 와 같음)
    clean(); put({ id: FIX, targets: ['tools/VibeManager/test/t_orch_agent.js'] }); failed(A);
    answer = { decision: 'retry', cause: 'c', waitFor: A }; r = await sc.repairFailedNext(true); a = im.get(A);
    chk('④ waitFor 자기 자신 = 무시하고 종전 다시 시도', r.decision === 'retry' && a.status === 'pending' && !a.waitFor && sc._isBlocked(a, im.get) === false && /waitFor .* 무시: 자기 자신/.test(a.history.map(h => h.what).join('\n')), a);
    clean(); put({ id: FIX, targets: ['tools/VibeManager/test/t_orch_agent.js'] }); failed(A);
    answer = { decision: 'retry', cause: 'c', waitFor: '29991231000000_NONE' }; r = await sc.repairFailedNext(true); a = im.get(A);
    chk('④ 없는 id = 무시', a.status === 'pending' && !a.waitFor && sc._isBlocked(a, im.get) === false && /무시: 없는 안/.test(a.history.map(h => h.what).join('\n')), a);
    clean(); put({ id: FIX, targets: ['tools/VibeManager/test/t_orch_agent.js'] }); failed(A);
    answer = { decision: 'retry', cause: '환경' }; r = await sc.repairFailedNext(true); a = im.get(A);
    chk('④ waitFor 없음 = 종전과 같음', a.status === 'pending' && !a.waitFor && a.retryN === 1 && /환경 문제로 판단해 다시 시도/.test(a.history.map(h => h.what).join('\n')), a);
    // ⑤ 서로 기다리는 두 안: 먼저 올린 안은 멈추지 않음
    clean(); const now = Date.now(); const P1 = '20261213110000_SELF', P2 = '20261213120000_SELF';
    put({ id: P1, ms: now - 5000, targets: ['tools/VibeManager/a.js'], waitFor: { id: P2, ms: now } }); put({ id: P2, ms: now - 1000, targets: ['tools/VibeManager/b.js'], waitFor: { id: P1, ms: now } });
    const b1 = sc._isBlocked(im.get(P1), im.get), b2 = sc._isBlocked(im.get(P2), im.get);
    chk('⑤ 서로 기다림 = 먼저 올린 안은 반영 차례에 섬, 둘 다 멈추지 않음', b1 === false && b2 === true, { b1, b2 });
    // ⑥ blockers 가 비면 입력은 빈 배열
    clean(); failed(A); answer = { decision: 'retry', cause: '환경' }; await sc.repairFailedNext(true);
    const inp2 = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', `repair_${A}.json`), 'utf8'));
    chk('⑥ blockers 없음 = 빈 배열', Array.isArray(inp2.blockers) && inp2.blockers.length === 0, inp2.blockers);
  } catch (e) { chk('예외 없음', false, e && e.stack); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
