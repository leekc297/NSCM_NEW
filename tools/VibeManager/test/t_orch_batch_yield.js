// 2026-12-02 사용자 지시 '자가진단이 BATCH JOB 을 막지 않게 우선순위 보완'. orch-selfcheck.js batchYield + orch-agent.js withLock 양보. 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
// 개선안 20261216093158_SELF: 고정 300ms 대기 대신 조건이 맞을 때까지 20ms 간격 확인(최대 ms). 넘으면 뒤 단언이 종전처럼 실패함
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 20)); };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'byield-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false } })); // 2026-12-04 사람 확인 권장안 자동 진행(t_need_rec.js)은 끔. 이 시험은 대기열 양보만 봄
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
const QPORT = 18997; const svcMock = { pollOnce: async () => { }, stateList: () => [{ port: QPORT, state: 'up' }] }; // 개선안 20261204030244_SELF 시험용: 포트 QPORT = 응답(up)
ev.init(vibeDir); agent.init({ paths: () => p, serverSvc: svcMock, loadQuick: () => [] }); im.init({ notify: () => { } });
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
const BF = path.join(vibeDir, 'orch', 'batch.json');
const setBatch = o => fs.writeFileSync(BF, JSON.stringify(Object.assign({ id: 'B1', topic: '요청', phase: 'run', ms: Date.now(), ids: [], deferred: [], order: [], lastEndMs: Date.now() }, o)));
(async () => {
  const a = im.add({ title: '배치 항목 a', evidence: '시험', targets: ['tools/VibeManager/zz_a.js'], sig: 'byield-a', before_after: '없음 → 있음' }, 'self');
  const b = im.add({ title: '배치 항목 b', evidence: '시험', targets: ['tools/VibeManager/zz_b.js'], sig: 'byield-b', before_after: '없음 → 있음' }, 'self');
  chk('시험 안 2건 등록, 자동 반영 대상', !!(a && b) && sc.autoEligible(im.get(a.id)).ok, a && sc.autoEligible(im.get(a.id)));
  chk('BATCH JOB 없음 = 양보 안 함', sc.batchYield('selfdiag') === '');
  setBatch({ order: [a.id, b.id] });
  chk('진행 단계 + 반영 대기 2건 = 자가진단 양보', /BATCH JOB 반영 대기 2건/.test(sc.batchYield('selfdiag')), sc.batchYield('selfdiag'));
  for (const k of ['checkerdiag', 'consult', 'ladder_x', 'vision', 'userrule', 'usercheck', 'review', 'history:2026-W49']) chk(`${k} 도 양보`, sc.batchYield(k) !== '');
  for (const k of ['batchplan', 'batchintake', `prop_${a.id}`, 'prop_wave', `repair_${a.id}`]) chk(`${k} = BATCH JOB 일, 양보 안 함`, sc.batchYield(k) === '');
  let ran = 0; const r = await agent.withLock('selfdiag', async () => { ran++; return { ok: true }; });
  chk('withLock(selfdiag) = 실행 안 함, busy + yielded', ran === 0 && r && r.busy && r.yielded, r);
  const r2 = await agent.withLock(`prop_${a.id}`, async () => { ran++; return { ok: true }; });
  chk('withLock(prop_) = 실행', ran === 1 && r2 && r2.ok, r2);
  { const x = im.get(a.id); x.status = 'applied'; im.save(x); const y = im.get(b.id); y.userHold = true; im.save(y); }
  chk('남은 항목이 사람 판단 대기뿐 = 양보 안 함', sc.batchYield('selfdiag') === '', sc.batchYield('selfdiag'));
  { const y = im.get(b.id); delete y.userHold; y.autoTried = true; im.save(y); }
  chk('남은 항목이 시도 표시(autoTried)뿐 = 양보 안 함', sc.batchYield('selfdiag') === '');
  { const y = im.get(b.id); y.autoTried = false; y.status = 'applying'; im.save(y); }
  chk('반영 중인 항목 = 양보', sc.batchYield('selfdiag') !== '');
  setBatch({ order: [a.id, b.id], lastEndMs: Date.now() - 31 * 60000 });
  chk('끝난 항목 없이 30분 넘음 = 양보 안 함(막힘)', sc.batchYield('selfdiag') === '');
  // 개선안 20261204090822_INC: 30분 넘게 반영하다 실패한 뒤 다시 시도(pending)로 돌아온 항목 = 그 마지막 기록 시각부터 30분 양보
  { const x = im.get(a.id); x.status = 'applied'; im.save(x); const y = im.get(b.id); y.status = 'pending'; y.autoTried = false; y.retryN = 1; delete y.userHold;
    const t1 = new Date(Date.now() - 60000); const loc = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', ' ');
    y.history = (y.history || []).concat([{ at: loc(t1), what: '반영 실패 진단: 환경 문제로 판단해 다시 시도' }]); y.repair = { decision: 'retry', at: loc(t1) }; im.save(y);
    setBatch({ order: [a.id, b.id], lastEndMs: Date.now() - 32 * 60000 });
    chk('다시 시도로 돌아온 항목(1분 전 기록) = 양보(반영 대기 1건)', /BATCH JOB 반영 대기 1건 먼저/.test(sc.batchYield('inc_R12')), sc.batchYield('inc_R12'));
    y.history = y.history.slice(0, -1); y.repair = { decision: 'retry', at: loc(t1) }; im.save(y);
    chk('history 없이 repair.at 만 1분 전 = 양보', /BATCH JOB 반영 대기 1건 먼저/.test(sc.batchYield('inc_R12')), sc.batchYield('inc_R12'));
    y.status = 'applying'; delete y.repair; delete y.retryN; im.save(y); }
  // 개선안 20261216000303_INC 재현: run 시작 T, 목록 항목 기록 없음, 목록 밖 긴급 안 1건을 T+40분에 반영, 지금 T+45분 = 양보 유지
  { const c = im.add({ title: '배치 항목 y3', evidence: '시험', targets: ['tools/VibeManager/zz_y3.js'], sig: 'byield-y3', before_after: '없음 → 있음' }, 'self');
    const u = im.add({ title: '긴급 안 u', evidence: '시험', targets: ['tools/VibeManager/zz_u.js'], sig: 'byield-u', before_after: '없음 → 있음' }, 'self');
    const now = Date.now(); const T = now - 45 * 60000;
    { const x = im.get(c.id); x.status = 'pending'; x.history = []; x.autoTried = false; delete x.repair; delete x.applyStartMs; im.save(x); }
    { const x = im.get(u.id); x.status = 'applied'; x.applyStartMs = T + 38 * 60000; x.appliedMs = T + 40 * 60000; im.save(x); }
    setBatch({ order: [c.id], runMs: T, lastEndMs: T });
    chk('000303 전: 긴급 안 기록 없음 + 45분 = 양보 안 함', sc.batchYield('review_x') === '', sc.batchYield('review_x'));
    setBatch({ order: [c.id], runMs: T, lastEndMs: T, urgentIds: [u.id], urgentN: 1 });
    chk('000303 후: 긴급 안 T+40분 반영 = 양보(반영 대기 1건)', sc.batchYield('review_x') === 'BATCH JOB 반영 대기 1건 먼저', sc.batchYield('review_x'));
    { const x = im.get(u.id); x.appliedMs = T - 60000; x.applyStartMs = T - 120000; im.save(x); }
    chk('000303: run 시작 전 반영한 긴급 안은 안 셈', sc.batchYield('review_x') === '', sc.batchYield('review_x'));
    { const x = im.get(c.id); x.status = 'rejected'; im.save(x); const y = im.get(u.id); y.status = 'rejected'; im.save(y); } }
  setBatch({ order: [a.id, b.id], paused: true }); chk('일시 중지 = 양보 안 함', sc.batchYield('selfdiag') === '');
  setBatch({ order: [], phase: 'plan' }); chk('플랜 단계 = 양보', /플랜/.test(sc.batchYield('selfdiag')));
  setBatch({ order: [], phase: 'confirm' }); chk('사용자 확인 단계 = 양보 안 함', sc.batchYield('selfdiag') === '');
  setBatch({ order: [], phase: 'scope' }); chk('범위 확정(대기 모음) 단계 = 양보 안 함', sc.batchYield('selfdiag') === '');
  fs.unlinkSync(BF); let r3 = await agent.withLock('selfdiag', async () => ({ ok: true })); chk('BATCH JOB 끝 = 자가진단 실행', r3 && r3.ok, r3);
  // 2026-12-02 'BATCH JOB 사이 대기 없이': 상태 파일이 없어도 바로 시작할 요청이 있으면 양보, 선행 파일이 없는 요청뿐이면 양보 안 함
  const RQ = path.join(vibeDir, 'orch', 'batch_requests.json');
  fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ_t1', at: '2026-12-02 16:53:37', after: 'Doc/none/GATE_PASS', title: '선행 대기 요청', text: 'x' }]));
  chk('선행 파일 없는 요청뿐 = 양보 안 함', sc.batchYield('selfdiag') === '', sc.batchYield('selfdiag'));
  fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ_t2', at: '2026-12-02 16:53:37', after: '', title: 'GATE 판정 요청', text: 'x' }]));
  chk('바로 시작할 요청 있음 = 양보(다음 요청 시작 먼저)', /다음 요청 시작 먼저/.test(sc.batchYield('selfdiag')), sc.batchYield('selfdiag'));
  fs.writeFileSync(RQ, '[]');
  { const x = im.get(a.id); x.status = 'applied'; im.save(x); const y = im.get(b.id); y.status = 'applied'; delete y.userHold; im.save(y); }
  setBatch({ order: [a.id, b.id] }); chk('진행 단계, 항목 전부 반영 = 양보(마무리 먼저)', /마무리 먼저/.test(sc.batchYield('selfdiag')), sc.batchYield('selfdiag'));
  setBatch({ order: [], phase: 'intake', ms: Date.now() - 31 * 60000, newMs: Date.now() - 31 * 60000 }); chk('범위 확정 단계 30분 넘음 = 양보 안 함', sc.batchYield('selfdiag') === '');
  // orch-batch tick: 마무리한 호출 안에서 다음 요청 시작
  { const B = sc.batchM(); setBatch({ order: [a.id, b.id] }); fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ_t3', at: '2026-12-02 16:53:37', after: '', title: '다음 요청', text: 'x', sessions: [] }]));
    let asked = 0; const ag2 = { withLock: async (k, f) => f(), runClaude: async () => { asked++; return { text: '' }; }, lastJsonBlock: () => null };
    const r4 = await B.tick({ list: () => [im.get(a.id), im.get(b.id)], get: im.get, save: im.save, eligible: () => true, agent: ag2, imp: im, now: Date.now() });
    const st4 = B.state();
    chk('마무리 + 같은 호출에서 다음 요청 시작(범위 확정 단계)', r4 && r4.closedPrev && r4.closedPrev.phase === 'closed' && st4 && st4.req && st4.req.id === 'BQ_t3', { r4, st: st4 && { id: st4.id, phase: st4.phase } });
    try { fs.unlinkSync(BF); } catch { } fs.writeFileSync(RQ, '[]'); }
  // 사건 대기열: R12(VM 자가진단 결과)는 BATCH JOB 일이 남으면 대기열에 남김, R1 은 그대로 꺼냄
  { const watch = require(path.join(dir, 'orch-watch')); watch.init(p, {});
    const i12 = watch.raise('R12', { screen: '', sig: 'R12|S8|byield', title: 'VM 자가진단 S8 시험', evidence: {} });
    { const x = im.get(a.id); x.status = 'pending'; x.autoTried = false; im.save(x); } setBatch({ order: [a.id, b.id] });
    agent.enqueue(i12.id, false); // raise 가 이미 넣었으면 false await new Promise(r => setTimeout(r, 300));
    chk('BATCH JOB 반영 대기 중 = R12 자동 조치는 대기열에 남음', agent.status().queued === 1 && !agent.status().busy, agent.status());
    // 양보 경로(yieldInc)는 orch.incImmediate false 일 때만 탐(기본 true = 미루지 않음). 그 값으로 drain 을 한 번 돌리고 사건 파일을 봄. 뒤 시험을 위해 설정을 되돌림
    fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false, incImmediate: false } })); agent.loadCfg(); agent.kick(); await new Promise(r => setTimeout(r, 300));
    { const w = watch.get(i12.id) || {}; chk('개선안 20261204030245_SELF: 양보한 사건 waitWhy 에 BATCH JOB 문구, waitAt 있음, actions 늘지 않음', /BATCH JOB/.test(String(w.waitWhy || '')) && !!w.waitAt && !(w.actions || []).length, { waitWhy: w.waitWhy, waitAt: w.waitAt, actions: (w.actions || []).length, queued: agent.status().queued }); }
    // 개선안 20261211133933_SELF: BATCH JOB 자신의 막힘 사건(R4 BATCH orphan, S13 U41)은 양보하지 않음. 대기열에 넣지 않으려고 watch.get 만 바꿔 yieldInc 를 직접 부름
    { const og = watch.get; const fake = { zR4b: { id: 'zR4b', rule: 'R4', screen: '', sig: 'R4|BATCH|orphan|BQ20261202_110738xxxxxxx' }, zU41: { id: 'zU41', rule: 'R12', screen: '', sig: 'R12|S13|U41|byield' }, zR4: { id: 'zR4', rule: 'R4', screen: '', sig: 'R4|SCP0001|stall' } };
      watch.get = id => fake[id] || og(id);
      try {
        const prev = sc.batchYield('inc_R4') !== '';
        chk('R4 BATCH orphan = yieldInc false', agent.yieldInc({ id: 'zR4b' }) === false);
        chk('U41 = yieldInc false', agent.yieldInc({ id: 'zU41' }) === false);
        chk('BATCH 아닌 R4 = 종전대로', prev === true && agent.yieldInc({ id: 'zR4' }) === prev, { prev });
      } finally { watch.get = og; } }
    // 개선안 20261204191531_INC: 기다린 쪽별 대기 상한(orch.batchYieldMaxWaitMin 기본 60분). 사건은 첫 양보 시각 = waitAt. 반영 대기 1건, lastEndMs = 5분 전
    { const og = watch.get; const loc = ms => { const d = new Date(ms); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', ' '); }; const now = Date.now();
      { const x = im.get(a.id); x.status = 'pending'; x.autoTried = false; delete x.userHold; im.save(x); const y = im.get(b.id); y.status = 'applied'; im.save(y); } setBatch({ order: [a.id, b.id], lastEndMs: now - 5 * 60000 });
      const fake = { zR7: { id: 'zR7', rule: 'R7', screen: '', sig: 'R7|byield|cap', ms: now - 61 * 60000, waitWhy: 'BATCH JOB 반영 대기 1건 먼저', waitAt: loc(now - 61 * 60000) },
        z61: { id: 'z61', rule: 'R12', screen: '', sig: 'R12|byield|cap61', status: 'open', ms: now - 61 * 60000, waitWhy: 'BATCH JOB 반영 대기 1건 먼저', waitAt: loc(now - 61 * 60000) },
        z10: { id: 'z10', rule: 'R12', screen: '', sig: 'R12|byield|cap10', status: 'open', ms: now - 10 * 60000, waitWhy: 'BATCH JOB 반영 대기 1건 먼저', waitAt: loc(now - 10 * 60000) } };
      watch.get = id => fake[id] || og(id);
      try {
        chk('상한: 반영 대기 1건 사유 있음', /반영 대기 1건/.test(sc.batchYield('inc_R12')), sc.batchYield('inc_R12'));
        chk('상한: 사건 150234_R7 형태(R7, 61분 대기) = yieldInc false', agent.yieldInc({ id: 'zR7' }) === false);
        chk('상한: R12 첫 양보 61분 전 = yieldInc false(빈 자리 1번)', agent.yieldInc({ id: 'z61' }) === false);
        chk('상한: R12 첫 양보 10분 전 = yieldInc true 유지', agent.yieldInc({ id: 'z10' }) === true);
        chk('상한: 사건 밖 일(selfdiag) 첫 양보 = 양보', sc.batchYield('selfdiag_cap') !== '');
        setBatch({ order: [a.id, b.id], lastEndMs: now + 56 * 60000 }); // 61분 뒤 시점에서 끝난 항목 5분 전(30분 막힘 판정과 떼어 봄)
        const R = Date.now; Date.now = () => R() + 61 * 60000; let late, late0; try { late0 = sc.batchYield('selfdiag_cap0'); late = sc.batchYield('selfdiag_cap'); } finally { Date.now = R; }
        chk('상한: 61분 뒤 처음 기다린 일 = 양보(막힘 판정 아님)', late0 !== '', late0);
        setBatch({ order: [a.id, b.id], lastEndMs: now - 5 * 60000 });
        chk('상한: 사건 밖 일 61분 기다림 = 양보 안 함', late === '', late);
        chk('상한: 자리를 준 뒤 다시 첫 양보부터 셈', sc.batchYield('selfdiag_cap') !== '');
      } finally { watch.get = og; } }
    // 개선안 20261204191531_INC v2: 양보 기록은 사건에 1번(첫 양보 waitAt 유지, 두 번째 양보 때 바뀌지 않음, actions 늘지 않음 = 20261204030245_SELF 방식)
    { const i2 = watch.raise('R12', { screen: '', sig: 'R12|S8|byield2', title: 'VM 자가진단 양보 기록 시험', evidence: {} });
      { const x = im.get(a.id); x.status = 'pending'; x.autoTried = false; im.save(x); } setBatch({ order: [a.id, b.id], lastEndMs: Date.now() });
      agent.yieldInc({ id: i2.id }); const w1 = watch.get(i2.id) || {}; await new Promise(r => setTimeout(r, 1100)); agent.yieldInc({ id: i2.id }); const w2 = watch.get(i2.id) || {};
      chk('양보 기록: 첫 양보 waitWhy, waitAt 1건, 두 번째 양보 추가 0건', /BATCH JOB/.test(String(w1.waitWhy || '')) && !!w1.waitAt && w2.waitAt === w1.waitAt && (w2.actions || []).length === (w1.actions || []).length, { w1: [w1.waitWhy, w1.waitAt, (w1.actions || []).length], w2: [w2.waitAt, (w2.actions || []).length] });
      watch.update(i2.id, { status: 'closed' }, { by: 'VMO', what: '시험 정리' }); }
    fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false } })); agent.loadCfg();
    fs.unlinkSync(BF); agent.kick(); await waitFor(() => agent.status().queued === 0 && !agent.status().busy);
    chk('BATCH JOB 없음 + kick = R12 대기열에서 꺼냄', agent.status().queued === 0, agent.status());
    agent.stop('시험'); }
  // 개선안 20261204030244_SELF: AI 를 쓰지 않는 사건 처리(R6~R9 코드 조치, agentRules 밖 담당 기록)는 BATCH JOB 반영이 자리를 잡은 동안에도 바로. agentRules 안(R5)은 종전처럼 대기열
  { const watch = require(path.join(dir, 'orch-watch'));
    fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false, agentAllIncidents: false, incImmediate: false } }));
    { const x = im.get(a.id); x.status = 'pending'; x.autoTried = false; delete x.userHold; im.save(x); } setBatch({ order: [a.id, b.id] });
    const tok = agent.reserve(`prop_${a.id}`); chk('반영이 AI 자리를 잡음', !!tok && agent.status().busy, agent.status());
    const q0 = agent.status().queued;
    const i9 = watch.raise('R9', { screen: 'ZZQ0001', sig: 'R9|quick|byield', title: '잠금 시험', evidence: { file: 'Doc/e2e/_zz_quick_none.lock' } });
    const t6 = Date.now(); const i6 = watch.raise('R6', { screen: '', sig: 'R6|quick|byield', title: '포트 시험', evidence: { port: QPORT } });
    const i12q = watch.raise('R12', { screen: '', sig: 'R12|quick|byield', title: 'VM 자가진단 시험', evidence: {} });
    const i5 = watch.raise('R5', { screen: 'ZZQ0002', sig: 'R5|quick|byield', title: '지연 시험', evidence: {} });
    await new Promise(r => setTimeout(r, 300));
    const g9 = watch.get(i9.id), g6 = watch.get(i6.id), g12 = watch.get(i12q.id);
    chk('반영 중 R9(잠금 파일 없음) = 바로 resolved', g9 && g9.status === 'resolved', g9 && { s: g9.status, a: (g9.actions || []).map(x => x.what) });
    chk('반영 중 R6(포트 up) = 바로 resolved', g6 && g6.status === 'resolved', g6 && { s: g6.status, a: (g6.actions || []).map(x => x.what) });
    // 사례 개선안 20261205141940_INC: 사건 20261205_034841_R6_ALL(BATCH JOB 반영 중 R6, 8080 은 03:48:59 응답 회복)이 첫 VMO 기록 14:17:09 까지 628분 대기. 같은 조건에서 첫 기록까지 1분 안
    { const a6 = (g6 && g6.actions || [])[0]; const ms6 = a6 && a6.at ? Date.parse(a6.at) - t6 : NaN; chk('사례 20261205_034841_R6_ALL: 반영 중 R6(포트 up) 첫 VMO 기록까지 60초 안', g6 && g6.status === 'resolved' && ms6 < 60000, { ms6, at: a6 && a6.at }); }
    chk('반영 중 R12(agentRules 밖) = handler.by selfdiag, progressAt 기록', g12 && g12.handler && g12.handler.by === 'selfdiag' && !!g12.progressAt && g12.status === 'open', g12 && { h: g12.handler, p: g12.progressAt, s: g12.status });
    const ql = agent.status().queued;
    chk('R6, R9, R12 는 대기열에 안 들어감, R5 만 대기열 1건', ql === q0 + 1, { q0, ql });
    chk('agentRules 안 R5 = 대기열에 남음(조치 안 함)', watch.get(i5.id).status === 'open' && !(watch.get(i5.id).actions || []).length, watch.get(i5.id));
    watch.update(i5.id, { status: 'closed' }, { by: 'VMO', what: '시험 정리' }); // release 뒤 drain 이 열림 아님으로 넘김
    fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false } })); try { fs.unlinkSync(BF); } catch { } // BATCH JOB 을 먼저 끝내야 drain 이 R5 를 양보하지 않고 꺼냄
    agent.release(tok); await waitFor(() => agent.status().queued === 0 && !agent.status().busy);
    chk('자리 놓은 뒤 대기열 0건', agent.status().queued === 0, agent.status()); }
  // tick 순서: BATCH JOB 에 지금 반영할 항목이 있으면 정기 점검(run '정기', 'VM 파일 변경')보다 자동 반영 먼저
  fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, enabled: true, selfEnabled: true, selfAutoApply: true, selfRepairEnabled: false, worklistEnabled: false, checkerScanEnabled: false, historyEnabled: false, batchMode: true } }));
  { const zf = path.join(root, 'tools', 'VibeManager', 'zz_c.js'); fs.mkdirSync(path.dirname(zf), { recursive: true }); fs.writeFileSync(zf, '// 시험 대상\n'); } // 없으면 준비 확인에서 바로 반영 실패
  const c1 = im.add({ title: '배치 항목 c', evidence: '시험', targets: ['tools/VibeManager/zz_c.js'], sig: 'byield-c', before_after: '없음 → 있음' }, 'self');
  setBatch({ order: [c1.id] }); const HF = path.join(vibeDir, 'orch', 'selfcheck', 'history.jsonl'); const hist = () => { try { return fs.readFileSync(HF, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); } catch { return []; } };
  // 2026-12-08 전체 실행(동시 8)에서 앞 단계 kick 으로 꺼낸 R12 조치가 362~506ms 더 돌아 tick 이 'AI 가 다른 일 중'으로 반영을 건너뜀. 단독 실행은 0~1ms. 조치가 끝날 때까지(최대 20초) 기다린 뒤 tick
  { const t0 = Date.now(); while (agent.status().busy && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 20)); chk('tick 전 R12 조치 끝남(agent 한가)', !agent.status().busy, agent.status()); }
  const n0 = hist().length; await sc.tick(); const h1 = hist().slice(n0); const c1a = im.get(c1.id);
  chk('BATCH JOB 대기 항목 있음 = tick 이 정기 점검 없이 반영 시도', c1a.status !== 'pending' || c1a.autoTried === true || (c1a.history || []).some(x => /반영|게이트/.test(x.what)), { s: c1a.status, h: (c1a.history || []).map(x => x.what.slice(0, 60)) });
  chk('같은 tick 에 정기 점검 기록 없음', !h1.some(x => x.why === '정기' || x.why === 'VM 파일 변경'), h1.map(x => x.why));
  fs.unlinkSync(BF); const n1 = hist().length; await sc.tick(); chk('BATCH JOB 없음 = 정기 점검 진행', hist().slice(n1).some(x => x.why === '정기' || x.why === 'VM 파일 변경'), hist().slice(n1).map(x => x.why));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
