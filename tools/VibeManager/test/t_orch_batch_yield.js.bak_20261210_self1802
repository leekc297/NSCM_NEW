// 2026-12-02 사용자 지시 '자가진단이 BATCH JOB 을 막지 않게 우선순위 보완'. orch-selfcheck.js batchYield + orch-agent.js withLock 양보. 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'byield-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, needUserAuto: false } })); // 2026-12-04 사람 확인 권장안 자동 진행(t_need_rec.js)은 끔. 이 시험은 대기열 양보만 봄
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
ev.init(vibeDir); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); im.init({ notify: () => { } });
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
    fs.unlinkSync(BF); agent.kick(); await new Promise(r => setTimeout(r, 300));
    chk('BATCH JOB 없음 + kick = R12 대기열에서 꺼냄', agent.status().queued === 0, agent.status());
    agent.stop('시험'); }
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
