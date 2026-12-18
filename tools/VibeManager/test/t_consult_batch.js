// 2026-12-03 사용자 지시: BATCH JOB 진행 중 컨설팅 안 함(직접 요청 = 대기열, 끝나면 시작) · 컨설팅 결과 할 일 = BATCH JOB 요청(안 id 범위, 범위 확정 AI 호출 없음)
//   임시 폴더, 실제 Claude 호출 없음. 사용: node test/t_consult_batch.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c || x === undefined ? '' : JSON.stringify(x)); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'csbatch-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const paths = () => ({ root, vibeDir });
const cs = require(path.join(dir, 'orch-consult')); const ev = require(path.join(dir, 'orch-events')); const B = require(path.join(dir, 'orch-batch'));
const recs = []; ev.emit = (type, data) => { recs.push(Object.assign({ type }, data)); };
B.init({ paths });
let claudeN = 0; let out = { summary: '요약', assessment: [], roadmap: [], proposals: [{ title: 'A 보완', evidence: 'x.js:1', targets: ['x.js'] }, { title: 'B 보완', evidence: 'y.js:2', targets: ['y.js'] }] };
const agent = { runClaude: async () => { claudeN++; return { ok: true, text: 'x', log: 'l' }; }, lastJsonBlock: () => out, say: () => { }, withLock: async (id, fn) => fn() };
const props = new Map(); let seq = 0;
const imp = { list: () => [...props.values()], get: id => props.get(id), save: p => props.set(p.id, p), add: o => { const id = `P${++seq}`; props.set(id, Object.assign({ id, status: 'pending', ms: Date.now() }, o)); return { id }; } };
cs.init({ paths, noTimer: true, mods: { 'orch-agent': agent, 'orch-improve': imp } });
const stF = path.join(vibeDir, 'orch', 'batch.json'); const reqF = path.join(vibeDir, 'orch', 'batch_requests.json');
const putBatch = () => { fs.mkdirSync(path.dirname(stF), { recursive: true }); fs.writeFileSync(stF, JSON.stringify({ id: 'B20261203_100000', topic: '보완', phase: 'run', order: [], ids: [] })); };
(async () => {
  // 1) BATCH JOB 진행 중
  putBatch();
  chk('batchBusy = 진행 중 사유', /BATCH JOB B20261203_100000\(보완\) 진행 중/.test(cs.batchBusy()), cs.batchBusy());
  let r = await cs.run(true, 'DB 성능');
  chk('직접 요청 = 컨설팅 안 함(Claude 0회), 대기열 1건', claudeN === 0 && r.queued === 1 && /끝나면 자동 시작/.test(r.skipped), r);
  r = await cs.run(true, 'DB 성능'); chk('같은 주제 다시 = 대기열 그대로 1건', cs.queue().length === 1, cs.queue());
  r = await cs.run(false, ''); chk('정기 실행 = 건너뜀, 대기열에 안 넣음', claudeN === 0 && cs.queue().length === 1 && /다음 주기/.test(r.skipped), r);
  chk('consult.hold 기록 3건', recs.filter(e => e.type === 'consult.hold').length === 3);
  chk('meta = 대기 1건 + 사유', cs.meta().queued.length === 1 && /진행 중/.test(cs.meta().holdWhy));
  chk('BATCH JOB 진행 중 drainQueue = 시작 안 함', cs.drainQueue() === null && cs.queue().length === 1);
  // 2) BATCH JOB 끝 → 대기열 시작 → 결과 개선안 2건 = BATCH JOB 요청
  fs.unlinkSync(stF);
  chk('BATCH JOB 끝 drainQueue = 대기 주제 시작', cs.drainQueue() === 'DB 성능' && cs.queue().length === 0);
  await new Promise(res => setTimeout(res, 50));
  const q = JSON.parse(fs.readFileSync(reqF, 'utf8'));
  chk('컨설팅 1회 실행', claudeN === 1, claudeN);
  chk('BATCH JOB 요청 1건 = 제목 컨설팅 결과 작업, ids = 등록한 안 2건', q.length === 1 && q[0].title === '컨설팅 결과 작업: DB 성능' && JSON.stringify(q[0].ids) === '["P1","P2"]' && q[0].origin === 'consult', q);
  const m = cs.meta(); chk('meta.batchReq, lastResult 에 요청 id', m.batchReq === q[0].id && m.lastResult.includes(q[0].id), m);
  chk('보고서에 BATCH JOB 연결 절', fs.readFileSync(path.join(root, m.file), 'utf8').includes(`## BATCH JOB 연결\n- 요청 ${q[0].id}: 이번에 올린 개선안 2건`));
  // 3) 등록 0건 = 요청 안 만듦
  out = { summary: 's', assessment: [], roadmap: [], proposals: [] }; fs.writeFileSync(reqF, '[]');
  r = await cs.run(true, ''); chk('할 일 0건 = BATCH JOB 요청 없음', r.ok && !r.batchReq && JSON.parse(fs.readFileSync(reqF, 'utf8')).length === 0, r);
  // 4) 끄기
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { consultToBatch: false } }));
  out = { summary: 's', assessment: [], roadmap: [], proposals: [{ title: 'C', evidence: 'z.js:3', targets: ['z.js'] }] };
  r = await cs.run(true, ''); chk('consultToBatch false = 요청 없음', r.ok && r.added === 1 && !r.batchReq);
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
  // 4-1) 2026-12-16 R562: 정기 컨설팅 = role consultant 로 보관(roleBatchPark), 직접 요청 = 종전대로 줄
  { const parkF = path.join(vibeDir, 'orch', 'roles', 'batch_parked.json'); const rd = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return []; } };
    fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { roleBatchPark: true } })); fs.writeFileSync(reqF, '[]');
    out = { summary: 's', assessment: [], roadmap: [], proposals: [{ title: 'D', evidence: 'w.js:4', targets: ['w.js'] }] };
    r = await cs.run(false, ''); const pk = rd(parkF);
    chk('정기 컨설팅 = 줄에 안 넣고 보관 파일에 role consultant', r.ok && rd(reqF).length === 0 && pk.length === 1 && pk[0].role === 'consultant', { r, pk, q: rd(reqF) });
    out = { summary: 's', assessment: [], roadmap: [], proposals: [{ title: 'E', evidence: 'v.js:5', targets: ['v.js'] }] };
    r = await cs.run(true, 'UI'); const q2 = rd(reqF);
    chk('직접 요청 컨설팅 = 줄에 넣고 role 없음, 보관 그대로 1건', r.ok && q2.length === 1 && !q2[0].role && q2[0].origin === 'consult' && rd(parkF).length === 1, { q2, pk: rd(parkF) });
    try { fs.unlinkSync(parkF); } catch (e) { /* 없음 */ }
    fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} })); }
  // 4-2) 개선안 20261212120427_INC: 정기 실행 끔(noRegular, Role 컨설턴트가 맡음)이어도 직접 요청 대기열은 BATCH JOB 뒤 시작, 정기 실행은 0건
  { fs.writeFileSync(reqF, '[]'); out = { summary: 's', assessment: [], roadmap: [], proposals: [] };
    fs.writeFileSync(path.join(vibeDir, 'orch', 'consult', 'meta.json'), JSON.stringify({ lastMs: 1 })); // 주기, 보류 상한 모두 넘김 = 정기 실행 조건 참
    putBatch(); cs.init({ paths, noRegular: true, mods: { 'orch-agent': agent, 'orch-improve': imp } });
    const ts = cs.timerState(); chk('정기 실행 끔 = 정기 타이머, 첫 실행 없음, 대기열 확인 타이머 있음', !ts.timer && !ts.first && ts.qTimer, ts);
    const r0 = recs.length, c0 = claudeN;
    r = await cs.run(true, '정기끔'); chk('BATCH JOB 중 직접 요청 = 대기열 1건', cs.queue().length === 1 && r.queued === 1, r);
    chk('BATCH JOB 중 1분 확인 = 정기 실행 안 함(보류 상한 넘어도)', cs.qTick() === null && claudeN === c0, { claudeN, c0 });
    fs.unlinkSync(stF);
    chk('BATCH JOB 끝 1분 확인 = 대기 주제 시작, 대기열 0건', cs.qTick() === '정기끔' && cs.queue().length === 0);
    await new Promise(res => setTimeout(res, 50));
    chk('1분 확인 다시 = 할 일 없음', cs.qTick() === null);
    const reqs = recs.slice(r0).filter(e => e.type === 'consult.request');
    chk('직접 실행 1건, 정기 실행 0건', claudeN === c0 + 1 && reqs.filter(e => e.manual).length === 1 && reqs.filter(e => !e.manual).length === 0, { claudeN, c0, reqs });
    cs.dispose(); chk('dispose 뒤 타이머 0개', JSON.stringify(cs.timerState()) === '{"timer":false,"qTimer":false,"first":false}'); }
  // 5) orch-batch: ids 요청 = 범위 확정 AI 호출 없이 그 안으로 플랜
  fs.writeFileSync(reqF, '[]'); props.get('P2').status = 'applied';
  const rq = B.request({ title: '컨설팅 결과 작업: T', text: 't', ids: ['P1', 'P2', 'P9'], origin: 'consult' }); let intakeAi = 0;
  const x = { now: Date.now(), list: imp.list, get: imp.get, save: imp.save, eligible: () => true, imp, agent: { withLock: async (id, fn) => { if (id === 'batchintake') intakeAi++; return { busy: true }; }, runClaude: async () => ({}) }, chainNext: false };
  const t = await B.tick(x); const st = JSON.parse(fs.readFileSync(stF, 'utf8'));
  chk('요청 저장에 ids, origin', rq.id && st.req.ids.length === 3 && st.req.origin === 'consult', st.req);
  chk('범위 확정 AI 호출 0회, 범위 = 대기 안 P1 만(P2 반영 끝, P9 없음은 사유와 뺌)', intakeAi === 0 && JSON.stringify(st.ids) === '["P1"]' && /P2 반영/.test(st.scopeNote) && /P9 안 없음/.test(st.scopeNote), { intakeAi, ids: st.ids, note: st.scopeNote, t });
  chk('BATCH JOB 진행 중 표시가 바뀜(batchBusy)', /컨설팅 결과 작업: T/.test(cs.batchBusy()));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
