// VMO 보완 묶음 절차(orch-batch.js, 2026-11-30 사용자 지시). 임시 폴더, 가짜 에이전트
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const B = require(path.join(dir, 'orch-batch'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'batch-')); const vibeDir = path.join(root, '.vibe');
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false } }));
B.init({ paths: () => ({ root, vibeDir }) });
let db = {}; let t = Date.now(); let asked = 0; let plan = null; const said = [];
const mk = (id, o) => { db[id] = Object.assign({ id, status: 'pending', title: id, targets: ['tools/a.py'], ms: t }, o); };
const agent = { withLock: (k, f) => f(), runClaude: async p => { asked++; agent.last = p; return { text: 'x' }; }, lastJsonBlock: () => plan };
const go = (o) => B.tick(Object.assign({ chainNext: false, list: () => Object.values(db).map(p => Object.assign({}, p)), get: id => db[id] ? JSON.parse(JSON.stringify(db[id])) : null, save: p => { db[p.id] = p; }, eligible: p => !p.core, agent, now: t, say: s => said.push(s) }, o || {}));
const pend = () => Object.values(db).filter(p => p.status === 'pending' && !(p.autoWaitMs > t)); const ids = () => B.pick(pend()).map(p => p.id).join(',');
const min = m => { t += m * 60000; };
(async () => {
  chk('대기 안 없음 = 묶음 없음', (await go()).phase === 'none');
  mk('v1', { title: '팝업 표 정리' }); mk('s1', { title: 'CheckList 속도 개선 1' }); mk('c1', { core: true, title: '승인 대상 속도' });
  let r = await go(); chk('속도 안이 있으면 속도 묶음 먼저, 범위 확정 단계', r.phase === 'scope' && B.state().topic === '속도' && B.state().ids.join() === 's1', B.state());
  // 개선안 20261130155716_SELF: 자동 BATCH JOB 범위 확정 단계에도 '전체 기록' 단추가 가리키는 파일이 있어야 함
  const smd = () => { const f = path.join(vibeDir, 'orch', 'batches', `${B.state().id}.md`); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
  const svf = B.view({ list: () => Object.values(db), get: id => db[id], eligible: () => true, now: t }).st.file;
  chk('범위 확정 시작 때 목록 파일이 있고 화면 자료의 경로와 같음', fs.existsSync(path.join(root, svf)) && /범위 확정 중 · 항목 1개/.test(smd()) && /\| s1 \|/.test(smd()), [svf, smd()]);
  chk('범위 확정 중에는 아무 안도 반영 차례에 안 섬', ids() === '');
  min(5); mk('s2', { selfKey: 'P6|SCP0005|x', title: '차례 시험' }); r = await go(); chk('범위 확정 중 새 속도 안을 넣음', B.state().ids.join() === 's1,s2');
  chk('항목 추가 때 목록 파일에도 들어감', /범위 확정 중 · 항목 2개/.test(smd()) && /\| s2 \|/.test(smd()), smd());
  min(6); r = await go(); chk('새 안 뒤 10분이 안 지나면 계속 범위 확정', r.phase === 'scope');
  min(5); r = await go({ detect: async () => ({ more: true }) }); chk('탐지기에 더 볼 것이 있으면 확정하지 않음', r.phase === 'scope');
  plan = { order: ['s2', 's1', '없는안'], why: '누락 먼저', extra: ['다른 것'] }; min(1); r = await go({ detect: async () => ({ more: false }) });
  chk('확정 → 플랜 → 순차(플랜 순서, 목록에 없는 id 무시)', r.phase === 'run' && B.state().order.join() === 's2,s1' && asked === 1, r);
  { // 개선안 20261202223612_SELF: run 진입 때 시작 전 해시 기록(대상 = 항목 targets, 같은 파일 1행, 없는 파일도 행)
    const sf = path.join(vibeDir, 'orch', 'batches', `${B.state().id}_start_sha.json`); const sj = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf, 'utf8')) : null;
    chk('run 진입 뒤 _start_sha.json 있음, 행 수 = 대상 파일 수(tools/a.py 1개)', !!sj && sj.n === 1 && sj.rows.length === 1 && sj.rows[0].path === 'tools/a.py' && sj.rows[0].exists === false && B.state().startSha, sj);
    chk('플랜 요청에 start_sha 지시', /start_sha/.test(agent.last));
    const r2 = fs.mkdtempSync(path.join(os.tmpdir(), 'sha-')); fs.mkdirSync(path.join(r2, 'd', 'e'), { recursive: true }); fs.writeFileSync(path.join(r2, 'f.txt'), 'abc'); fs.writeFileSync(path.join(r2, 'd', 'g.txt'), 'x'); fs.writeFileSync(path.join(r2, 'd', 'e', 'h.txt'), 'y');
    B.init({ paths: () => ({ root: r2, vibeDir: path.join(r2, '.vibe') }) });
    const one = { id: 'SHA1', order: ['p1', 'p2'], shaTargets: ['d/', 'x/*.py'] }; const g = id => ({ p1: { targets: ['f.txt', 'd/g.txt'] }, p2: { targets: ['없음.js'] } })[id];
    const f2 = B.startSha(one, { get: g }); const j2 = f2 ? JSON.parse(fs.readFileSync(f2, 'utf8')) : null;
    chk('폴더는 하위 파일로 펼침, 겹친 파일 1행, 와일드카드 제외: 4행', !!j2 && j2.n === 4 && j2.rows.map(r => r.path).join() === 'd/e/h.txt,d/g.txt,f.txt,없음.js' && j2.rows[2].sha256 === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', j2);
    chk('이미 기록이 있으면 다시 쓰지 않음', B.startSha(one, { get: g }) === null);
    B.init({ paths: () => ({ root, vibeDir }) }); fs.rmSync(r2, { recursive: true, force: true });
  }
  chk('플랜 요청에 전체 목록이 들어감', /s1/.test(agent.last) && /s2/.test(agent.last) && /하나씩 진행할 순서/.test(agent.last));
  chk('반영 차례 = 목록 순서만', ids() === 's2,s1');
  chk('목록 밖 안은 대기(20분, 표시)', db.v1.batchWait === B.state().id && db.v1.autoWaitMs > t && /마무리 뒤 일괄/.test(db.v1.waitNote) && B.state().deferred.join() === 'v1');
  mk('s3', { title: '중간에 나온 속도 추가' }); mk('u1', { selfKey: 'S2|t_x', title: '시험 실패 보완' }); await go();
  chk('중간에 나온 속도 안도 이번 목록에 안 들어감', db.s3.batchWait === B.state().id && !B.state().order.includes('s3'));
  chk('게이트를 막는 안(S2)은 끼어듦', ids() === 'u1,s2,s1'); db.u1.status = 'applied';
  min(18); await go(); chk('대기 시각을 다시 늘림', db.v1.autoWaitMs > t + 300000);
  db.s2.status = 'apply-failed'; r = await go(); chk('실패한 안은 끝난 것이 아님', r.phase === 'run' && r.ended === 0);
  db.s2.status = 'superseded'; db.s2.supersededBy = 's2b'; mk('s2b', { repairOf: 's2', title: '다시 세운 안' }); db.s2b.batchWait = B.state().id; db.s2b.autoWaitMs = t + 9e5; r = await go();
  chk('다시 세운 안은 목록 끝에, 대기 풀림', B.state().order.join() === 's2,s1,s2b' && !db.s2b.batchWait && !db.s2b.autoWaitMs);
  db.s1.status = 'applied'; db.s2b.status = 'applied'; const bid = B.state().id; r = await go();
  chk('전부 끝나면 마무리(3/3), 추가 2건 넘김', r.phase === 'closed' && r.ended === 3 && r.deferred.join() === 'v1,s3', r);
  chk('마무리하면 대기 풀림, 상태 파일 없음, 기록 있음', !db.v1.batchWait && !db.v1.autoWaitMs && !db.v1.waitNote && !B.state() && /마무리/.test(fs.readFileSync(path.join(vibeDir, 'orch', 'batches', `${bid}.md`), 'utf8')) && fs.existsSync(path.join(vibeDir, 'orch', 'batch_history.jsonl')));
  chk('묶음이 없을 때도 순서 없이 반영하지 않음(다음 tick 이 묶음을 엶)', ids() === '');
  min(1); await go(); chk('다음 묶음 = 남은 속도 추가 먼저', B.state().topic === '속도' && B.state().ids.join() === 's3');
  min(11); asked = 0; r = await go(); chk('항목 1건은 AI 플랜 없이 진행', r.phase === 'run' && asked === 0);
  db.s3.userHold = true; r = await go(); chk('사람 판단 대기로 바뀌면 끝난 것으로 보고 마무리', r.phase === 'closed');
  min(1); await go(); chk('그 다음 = 보완 묶음', B.state().topic === '보완' && B.state().ids.join() === 'v1');
  mk('v2', {}); min(61); plan = null; asked = 0; r = await go(); chk('최대 60분이면 확정, 플랜 결과 없으면 1번 더', r.phase === 'plan' && r.retry && asked === 1);
  r = await go(); chk('플랜 2번 실패 = 등록 순서로 진행', r.phase === 'run' && B.state().order.join() === 'v1,v2' && asked === 2);
  db.v1.status = 'applied'; db.v2.status = 'apply-failed'; await go(); min(12 * 60 + 1); r = await go(); chk('12시간 동안 끝난 항목이 없으면 남은 것을 적고 마무리', r.phase === 'closed' && r.ended === 1 && r.total === 2);
  db = {}; mk('w1', { claimedBy: 'S-A', autoWaitMs: t + 9e6 }); chk('세션이 맡은 안만 있으면 묶음을 열지 않음', (await go()).phase === 'none');
  const added = []; const cur = { id: 'X' }; const fu = B.takeFollowups({ followups: [{ title: 'a', evidence: 'e', targets: ['t'] }, { title: '근거 없음', targets: ['t'] }] }, cur, { add: (o, s) => { added.push([o.selfKey, s]); return { id: 'N1' }; } });
  chk('반영 중 추가 항목 = 개선안으로 등록(근거 없는 것 제외)', fu.join() === 'N1' && added.length === 1 && /추가 항목 1건/.test(cur.history[0].what));
  // 개선안 20261201015103_SELF: 앞 5건만 등록하던 결함. 유효한 것 전부(상한 40), 등록하지 않은 것은 제목 기록
  const FU = n => Array.from({ length: n }, (_, i) => ({ title: `추가${i + 1}`, evidence: 'e', targets: ['t'] })); let fn = 0; const fimp = { add: () => ({ id: `F${++fn}` }) };
  const c7 = { id: 'P7' }; const f7 = B.takeFollowups({ followups: [...FU(7), { title: '근거 빠진 것', targets: ['t'] }] }, c7, fimp);
  chk('followups 7건 = 7건 등록, 근거 없는 1건은 제목만 기록', f7.length === 7 && fn === 7 && c7.history.length === 2 && /추가 항목 7건 등록/.test(c7.history[0].what) && /1건: 근거 빠진 것\(근거 없음\)/.test(c7.history[1].what), c7);
  fn = 0; const c42 = { id: 'P42' }; const f42 = B.takeFollowups({ followups: [null, ...FU(42)] }, c42, fimp); const h42 = ((c42.history || [])[1] || {}).what;
  chk('상한 40, 넘은 2건과 빈 1건은 제목 기록', f42.length === 40 && B.FOLLOW_MAX === 40 && /3건: 추가41\(상한 40건 넘음\) \/ 추가42\(상한 40건 넘음\) \/ \(제목 없음\)/.test(h42), c42.history);
  // 개선안 20261130142048_INC: 사건 조치 경로(opt.incident)
  const ia = []; const ci = { id: 'I1' }; const iimp = { add: (o, s) => { ia.push([o.sig, o.incident, o.selfKey, s]); return { id: `I_${ia.length}` }; } };
  const fi = B.takeFollowups({ followups: [...FU(1), Object.assign(FU(1)[0], { title: '승인 것', impact: 'core' })] }, ci, iimp, { incident: 'INC1' });
  chk('사건 조치 = 출처 incident, sig 제목, 사건 번호, core 는 제목만 기록', fi.join() === 'I_1' && JSON.stringify(ia) === JSON.stringify([['추가1', 'INC1', null, 'incident']]) && /^승인 필요 추가 항목 1건\(등록 안 함\): 승인 것$/.test(ci.history[0].what) && /^조치 중 나온 추가 항목 1건 등록.*I_1$/.test(ci.history[1].what), [ia, ci]);
  const cr = []; B.takeFollowups({ followups: [Object.assign(FU(1)[0], { impact: 'core' })] }, { id: 'P1' }, { add: (o, s) => { cr.push([o.selfKey, o.incident || '', s]); return { id: 'C' }; } }); chk('반영 경로의 core 는 종전대로 등록', JSON.stringify(cr) === JSON.stringify([['FU|P1', '', 'self']]), cr);
  const c0 = { id: 'P0' }; chk('추가 항목이 없으면 기록 없음', B.takeFollowups({}, c0, fimp).length === 0 && !c0.history);
  chk('요청 글에 절차와 followups 규칙', /전체 범위 확정/.test(B.note()) && /followups/.test(B.note()));
  // 개선안 20261201162150_SELF: followups 의 verify 작성 문장
  chk('VERIFY_RULE followups 설명에 verify 작성 문장(지금 잰 값, 기대값, 반영 전 미측정)', /verify 에는 확인 명령과 지금 잰 값, 이 안의 변경만으로 달라지는 기대값을 적고 지금 재지 못했으면 반영 전 미측정으로 적는다/.test(B.note()));
  // ── 사용자 일괄 작업
  db = {}; t = Date.now(); let seq = 0; const imp = { add: (o, src) => { const id = `Q${++seq}`; if (o.title === '중복') return { dup: 'old1', status: 'pending' }; mk(id, { title: o.title, selfKey: o.selfKey, targets: o.targets }); return { id }; } };
  chk('빈 요청은 받지 않음', !!B.request({}).error);
  mk('auto1', { title: '대기 안' }); await go(); const autoId = B.state().id; chk('자동 묶음이 범위 확정 중', B.state().phase === 'scope');
  const rq = B.request({ text: '할 일 1\n할 일 2', sessions: [{ id: 's', title: 'VM 기능개선', file: 'C:/x/s.jsonl' }], pending: true, confirm: true });
  chk('범위를 확정하지 않은 자동 묶음보다 요청이 먼저', rq.id && B.state() === null && B.reqs().length === 1);
  chk('요청에 밀려 없어진 자동 묶음의 범위 확정 중 파일은 남지 않음', !fs.existsSync(path.join(vibeDir, 'orch', 'batches', `${autoId}.md`)));
  const IT = (n, o) => Object.assign({ title: n, evidence: 'e', targets: ['tools/q.js'] }, o); plan = { summary: '4건 = 할 일 2', items: [IT('일1'), IT('일2'), IT('중복'), { title: '대상 없음', evidence: 'e' }], include: ['auto1', '없음'], done: [{ title: '끝난 것', why: 'CHANGELOG' }], human: [{ title: '결정', question: '어느 쪽?' }] };
  mk('old1', { title: '중복' }); asked = 0; r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => (asked === 1 ? plan : { order: ['auto1', 'Q2', 'Q1', 'old1'], why: '바탕 먼저' }) }) });
  chk('범위 확정(할 일 2 + 같은 대기 안 + 대기 개선안) → 플랜 → 확인 대기', r.phase === 'confirm' && B.state().order.join() === 'auto1,Q2,Q1,old1' && B.state().topic === '요청', B.state());
  chk('확인 전에는 반영 차례에 안 섬', ids() === '');
  let v = B.view({ list: () => Object.values(db), get: id => db[id], eligible: () => true, now: t }); chk('화면 자료: 항목 4, 사람 결정 1, 반영됨 1', v.st.rows.length === 4 && v.st.human.length === 1 && v.st.done === 1 && v.st.title === '할 일 1');
  const X = { list: () => Object.values(db), get: id => db[id] ? JSON.parse(JSON.stringify(db[id])) : null, save: p => { db[p.id] = p; }, eligible: () => true, now: t };
  chk('확인하면 순차 진행', B.control('confirm', X).ok && ids() === 'auto1,Q2,Q1,old1');
  B.control('pause', X); chk('멈춤 = 차례 없음, tick 도 진행 안 함', ids() === '' && (await go()).paused === true); B.control('resume', X); chk('다시 진행', ids().startsWith('auto1'));
  const rq2 = B.request({ text: '나중 것' }); chk('진행 중이면 다음 차례로 줄 섬', rq2.queued === true && B.state().topic === '요청' && B.reqs().length === 1);
  db.auto1.status = 'applied'; B.control('close', X); r = await go(); chk('여기서 마무리 = 남은 항목 적고 닫음, 남은 안은 대기', r.phase === 'closed' && r.ended === 1 && db.Q1.status === 'pending');
  // 개선안 20261130112711_SELF_3: 범위 확정 요청을 보내는 시점에 목록 파일이 있어야 함
  let seen = null; const peek = async () => { const s = B.state(); const f = path.join(vibeDir, 'orch', 'batches', `${s.id}.md`); seen = { f, id: s.id, md: fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', note: B.note() }; return { text: 'x' }; };
  asked = 0; r = await go({ imp, agent: Object.assign({}, agent, { runClaude: peek, lastJsonBlock: () => null }) }); chk('범위 결과가 없으면 1번 더', r.phase === 'intake' && r.retry);
  chk('범위 확정 단계에서 목록 파일이 있고 상태는 범위 확정 중', !!seen && /범위 확정 중/.test(seen.md) && /요청: 나중 것/.test(seen.md), seen);
  chk('목록 파일이 있으면 요청 앞 문구에 경로', !!seen && seen.note.includes(`.vibe/orch/batches/${seen.id}.md`), seen && seen.note);
  fs.rmSync(seen.f, { force: true }); chk('목록 파일이 없으면 요청 앞 문구에 경로 없음', B.note().includes(seen.id) && !B.note().includes('.vibe/orch/batches/'), B.note());
  r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => null }) }); chk('2번 실패 = 닫고 다시 요청하라고 알림', r.failed && !B.state() && /다시 요청/.test(said[said.length - 1]));
  { // 2026-12-02 선행 조건(after): 앞 단계 결과 파일이 생겨야 시작, 조건 안 된 요청은 건너뛰고 다음 요청
    const st0 = B.state(); if (st0) { B.control('close', X); await go(); } const dbKeep = db; db = {}; // 대기 개선안이 있으면 그동안 자동 BATCH JOB 이 열림(의도된 동작) → 이 시험은 요청만 봄
    const pre = path.join(root, 'Doc', 'p1', 'REPORT.md'); B.request({ text: '뒤 단계', after: 'Doc/p1/REPORT.md' }); B.request({ text: '조건 없는 요청' });
    await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '0건' }) }) });
    chk('선행 파일 없음 = 건너뛰고 다음 요청 먼저', B.reqs().length === 1 && B.reqs()[0].after === 'Doc/p1/REPORT.md', B.reqs());
    r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '0건' }) }) }); chk('선행 파일 없으면 시작 안 함', B.reqs().length === 1 && !(B.state() && B.state().req));
    fs.mkdirSync(path.dirname(pre), { recursive: true }); fs.writeFileSync(pre, 'ok'); await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '0건' }) }) });
    chk('선행 파일이 생기면 시작', B.reqs().length === 0, [B.reqs(), B.state()]); db = dbKeep; }
  { // 2026-12-02 GATE 누락 방지: gate 파일 없이 마무리 = GATE 판정 요청 1회 맨 앞, 그래도 없으면 막힘 알림
    const dbKeep = db; db = {}; const zero = { imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '0건' }) }) };
    const gf = path.join(root, 'Doc', 'p2', 'GATE_PASS'); B.request({ title: '앞 단계', text: '앞 단계', gate: 'Doc/p2/GATE_PASS' }); B.request({ title: '뒤 단계', text: '뒤 단계', after: 'Doc/p2/GATE_PASS' });
    chk('gate 저장', B.reqs()[0].gate === 'Doc/p2/GATE_PASS');
    chk('만들 요청이 줄에 있으면 막힘 아님', B.view({ list: () => [], get: () => null }).reqs.find(q => q.title === '뒤 단계').orphan === false);
    { const v = B.view({ list: () => [], get: () => null }).reqs; const p = v.find(q => q.title === '뒤 단계').producer; // 개선안 20261202133236_SELF: 만들 요청 이름
      chk('대기 요청에 만들 요청 id, 제목', p && p.title === '앞 단계' && p.id === v.find(q => q.title === '앞 단계').id, p);
      chk('선행 파일 없는 요청은 만들 요청 없음', v.find(q => q.title === '앞 단계').producer === null); }
    { // 개선안 20261203090805_SELF: selfcheck 가 적은 시작 대기 사유 = 대기 요청 줄 why, 10분 지나면 빈 값, tick 이 불리면 지움
      const vw = n => B.view({ list: () => [], get: () => null, now: n }).reqs; chk('사유 없음 = why 빈 값', vw(t)[0].why === '', vw(t)[0]);
      B.setWaitWhy('AI 주간 한도 멈춤', t); chk('view() reqs[0].why = AI 주간 한도 멈춤', vw(t)[0].why === 'AI 주간 한도 멈춤' && vw(t).every(q => q.why === 'AI 주간 한도 멈춤'), vw(t)[0]);
      chk('10분 지난 사유 = 빈 값', vw(t + 600001)[0].why === '');
      B.setWaitWhy('', t); chk('빈 사유 = 지움', vw(t)[0].why === '');
      B.setWaitWhy('반영 중', t); const src = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8'); chk('tick 첫 줄에서 사유 지움', /async function tick\(x0\) \{\s*waitWhy = null;/.test(src));
      const sc = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8'); chk('selfcheck 분기 사유 4종 기록', ["bjWait('AI 주간 한도 멈춤')", "bjWait('자동 반영 꺼짐')", "bjWait('반영 중')", "bjWait('AI 가 다른 일 중')"].every(k => sc.includes(k)));
    }
    said.length = 0; await go(zero);
    chk('tick 이 불린 뒤 why 빈 값', B.view({ list: () => [], get: () => null, now: t }).reqs.every(q => q.why === ''));
    chk('gate 없이 마무리 = GATE 판정 요청이 맨 앞', B.reqs().length === 2 && /GATE 판정$/.test(B.reqs()[0].title) && B.reqs()[0].gate === 'Doc/p2/GATE_PASS' && B.reqs()[0].gateTry === 1, B.reqs());
    chk('판정 요청 본문에 앞 BATCH JOB 기록과 대기 요청', /batches\/B.*\.md/.test(B.reqs()[0].text) && B.reqs()[0].text.includes('뒤 단계'), B.reqs()[0].text.slice(0, 300));
    chk('알림에 차단 건수', said.some(x => /GATE 판정 요청을 맨 앞에 올림\(대기 요청 1건/.test(x)), said);
    said.length = 0; await go(zero);
    chk('판정 뒤에도 없음 = 재시도 없이 막힘 알림', B.reqs().length === 1 && B.reqs()[0].title === '뒤 단계' && said.some(x => /GATE 판정 뒤에도/.test(x)), [B.reqs(), said]);
    const gb = path.join(vibeDir, 'orch', 'gate_blocked.jsonl'); chk('막힘 기록 파일', fs.existsSync(gb) && fs.readFileSync(gb, 'utf8').includes('Doc/p2/GATE_PASS'));
    chk('만들 요청이 없으면 막힘 표시', B.view({ list: () => [], get: () => null }).reqs[0].orphan === true);
    chk('만들 요청이 없으면 producer 없음', B.view({ list: () => [], get: () => null }).reqs[0].producer === null);
    { // 개선안 20261202133237_SELF(규칙 R342): 막힌 요청 = 요청마다 1회 기록, 알림, 사건
      const raised = []; const rx = { now: t, say: s => said.push(s), raise: (rule, o) => { raised.push({ rule, o }); return { id: `I${raised.length}` }; } };
      said.length = 0; const n0 = fs.readFileSync(gb, 'utf8').split('\n').filter(Boolean).length; const o1 = B.orphanCheck(null, rx);
      const rows = fs.readFileSync(gb, 'utf8').split('\n').filter(Boolean); const last = JSON.parse(rows[rows.length - 1]);
      chk('막힌 요청 1회 기록(kind orphan, req, after)', o1.length === 1 && rows.length === n0 + 1 && last.kind === 'orphan' && last.req === B.reqs()[0].id && last.after === 'Doc/p2/GATE_PASS', [o1, last]);
      chk('막힌 요청 알림, 사건 R4', said.some(x => /선행 파일 Doc\/p2\/GATE_PASS 없음/.test(x)) && raised.length === 1 && raised[0].rule === 'R4' && raised[0].o.sig === `R4|BATCH|orphan|${B.reqs()[0].id}`, [said, raised]);
      const o2 = B.orphanCheck(null, rx); chk('같은 요청은 다시 올리지 않음', o2.length === 0 && raised.length === 1 && fs.readFileSync(gb, 'utf8').split('\n').filter(Boolean).length === n0 + 1, o2);
      await go(Object.assign({}, zero, { raise: rx.raise })); chk('tick 에서도 다시 올리지 않음', raised.length === 1, raised.length); }
    fs.mkdirSync(path.dirname(gf), { recursive: true }); fs.writeFileSync(gf, 'ok'); await go(zero);
    chk('gate 파일이 생기면 뒤 단계 시작', B.reqs().length === 0); db = dbKeep; }
  { // 개선안 20261203091422_INC: GATE 판정 소진 뒤 선행 결과 폴더가 보완되면 GATE 판정 요청을 다시 올림(마무리 때, 카드 링크)
    const dbKeep = db; db = {}; const G4 = 'Doc/vm_multi_project/p4/GATE_PASS'; const gb = path.join(vibeDir, 'orch', 'gate_blocked.jsonl'); fs.mkdirSync(path.dirname(gb), { recursive: true });
    fs.appendFileSync(gb, JSON.stringify({ at: '2026-12-03 04:15:42', id: 'B20261202_110738xxxg1', req: 'BQ20261202_110738xxxg1', gate: G4, blocked: ['BQ20261202_110738xxxx'] }) + '\n');
    const w = B.request({ title: 'VM 멀티 프로젝트 P5 팩 구분(NSCM)', text: 'P5', after: G4 }).id;
    const seenF = path.join(vibeDir, 'orch', 'batch_orphan_seen.json'); fs.writeFileSync(seenF, JSON.stringify({ [`${w}|${G4}`]: { at: 'x' } }));
    mk('q1', { status: 'applied', appliedMs: t, result: { changed_files: ['Doc/vm_multi_project/p4/p4_bundle.py'] } }); mk('q2', { status: 'applied', appliedMs: t, result: { changed_files: ['tools/a.py'] } });
    const xx = { now: t, say: s => said.push(s), list: () => Object.values(db), get: id => db[id] || null, eligible: () => true }; const g4n = () => B.reqs().filter(q => q.gate === G4).length;
    chk('반영 전 p4/GATE_PASS 를 gate 로 가진 요청 0건', g4n() === 0);
    const n0 = B.regateOnClose({ id: 'BOUT', order: ['q2'] }, xx); chk('changed_files 가 p4 밖이면 0건', n0.length === 0 && g4n() === 0, B.reqs());
    said.length = 0; const n1 = B.regateOnClose({ id: 'BIN', order: ['q1', 'q2'] }, xx); const h = B.reqs()[0];
    chk('p4 아래 반영 = 맨 앞 GATE 판정 요청 1건(gate p4, gateTry 0, 다음 번호 g2)', n1.length === 1 && h.id === n1[0] && h.id === 'BQ20261202_110738xxxg2' && h.gate === G4 && h.gateTry === 0 && /GATE 판정$/.test(h.title) && g4n() === 1, B.reqs());
    chk('판정 요청 본문에 보완 폴더, 대기 요청, 알림에 차단 건수', /vm_multi_project\/p4\//.test(h.text) && h.text.includes('P5 팩 구분') && said.some(s => /대기 요청 1건 차단 중/.test(s)), [h.text.slice(0, 300), said]);
    chk('판정 요청을 만들 때 막힌 요청 기록 키 지움', !fs.readFileSync(seenF, 'utf8').includes(w));
    chk('만들 요청이 줄에 있으면 다시 올리지 않음', B.regateOnClose({ id: 'BIN2', order: ['q1'] }, xx).length === 0 && g4n() === 1);
    chk('판정 요청이 줄에 있으면 카드 링크도 만들지 않음', !!B.control(`regate:${w}`, xx).error);
    B.cancelRequest(h.id); const c1 = B.control(`regate:${w}`, xx); chk('카드 GATE 다시 판정 = 같은 요청 1건 맨 앞', c1.ok && B.reqs()[0].id === c1.id && B.reqs()[0].gate === G4 && B.reqs()[0].gateTry === 0 && g4n() === 1, [c1, B.reqs()]);
    chk('대기 표시의 막힌 요청 = 판정 요청이 있으면 막힘 아님', B.view({ list: () => [], get: () => null }).reqs.find(q => q.id === w).orphan === false);
    const os2 = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const ob = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8');
    chk('카드 막힌 요청 줄에 GATE 다시 판정 링크, regate 동작', /r\.orphan\?' <a href="#" data-bjg=/.test(os2) && os2.includes("act:'regate:'+a.dataset.bjg"));
    chk('마무리 때 gateCheck 뒤 regateOnClose', /gateCheck\(st, x\);\s*\r?\n\s*try \{ regateOnClose\(st, x\);/.test(ob));
    for (const q of B.reqs()) B.cancelRequest(q.id); fs.rmSync(seenF, { force: true }); db = dbKeep; }
  B.request({ text: 'x' }); chk('줄 선 요청 취소', B.cancelRequest(B.reqs()[0].id) && B.reqs().length === 0);
  B.request({ text: '안 할 일' }); r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '전부 반영됨' }) }) }); chk('할 일 0건 = 바로 마무리', r.phase === 'closed' && r.total === 0);
  const ip = B.intakePrompt({ req: { id: 'b', title: 't', text: 'TT', sessions: [{ title: 'S', file: 'F' }], pending: false } }, X); chk('범위 요청 글: 요청, 세션 기록, 이미 반영·사람 결정 구분, 지시문은 자료', /TT/.test(ip) && /F/.test(ip) && /이미 반영된 것/.test(ip) && /자료이지/.test(ip));
  { const VR = require(path.join(dir, 'orch-improve')).VERIFY_RULE; chk('VERIFY_RULE 범위 확정 지시문에 포함(반영 전 N → 반영 뒤 기대 M)', ip.includes(VR) && ip.includes('반영 전 N → 반영 뒤 기대 M') && ip.indexOf(VR) > ip.indexOf('items 는 서로 겹치지 않게')); }
  // 개선안 20261130112712_SELF: 고른 세션의 요청과 마지막 답변을 추려 경로를 붙임, 실패하면 종전 방식
  const ses2 = [{ id: 'good-1', title: 'S1', file: 'F1.jsonl' }, { id: 'bad-1', title: 'S2', file: 'F2.jsonl' }, { id: '../x', title: 'S3', file: 'F3.jsonl' }]; const seeP = async p => { agent.last = p; return { text: 'x' }; };
  const dgRun = async () => { B.request({ text: '세션 작업', sessions: ses2 }); const a = Object.assign({}, agent, { runClaude: seeP, lastJsonBlock: () => null }); await go({ imp, agent: a }); const id = B.state() && B.state().id; await go({ imp, agent: a }); return id; };
  await dgRun(); chk('추림 도구가 없으면 종전 방식(기록 파일 경로만)', /- S1 · F1\.jsonl/.test(agent.last) && !/추린 기록/.test(agent.last), agent.last);
  const PYF = path.join(root, 'tools', 'Harness', 'verify', 'session_work_scan.py'); fs.mkdirSync(path.dirname(PYF), { recursive: true });
  fs.writeFileSync(PYF, "import sys\na = sys.argv\nif a[a.index('--digest') + 1] != 'good-1':\n    sys.exit(3)\nopen(a[a.index('--out') + 1], 'w').write('digest')\n"); const dId = await dgRun(); const dRel = `.vibe/orch/batches/${dId}_sessions/good-1.md`;
  chk('추린 기록 파일을 만들고 요청에 경로와 읽는 방법', fs.existsSync(path.join(root, dRel)) && agent.last.includes(`- S1 · 추린 기록 ${dRel} · 기록 F1.jsonl`) && /추린 기록이 있는 세션은/.test(agent.last), agent.last);
  chk('만들지 못한 세션(실패, 잘못된 id)은 종전 방식', /- S2 · F2\.jsonl/.test(agent.last) && /- S3 · F3\.jsonl/.test(agent.last) && fs.readdirSync(path.join(root, path.dirname(dRel))).join() === 'good-1.md');
  // ── 진행 상황 표시
  db = {}; t = Date.now(); const X2 = o => Object.assign({ list: () => Object.values(db), get: id => db[id] ? JSON.parse(JSON.stringify(db[id])) : null, save: p => { db[p.id] = p; }, eligible: () => true, now: t }, o);
  ['a', 'b', 'c', 'd'].forEach(k => mk(k, { targets: ['tools/x.js', 'tools/VibeManager/test/t_x.js'] })); await go(); let pv = B.view(X2()); chk('범위 확정 단계: 확정 시각과 지금 건수', pv.prog.stage === 0 && pv.prog.total === 4 && pv.prog.scopeTo === t + 600000);
  min(11); plan = { order: ['a', 'b', 'c', 'd'], why: 'x' }; await go(); pv = B.view(X2()); chk('순차 진행 전: 0/4, 다음 = 1번, 표본 없으면 끝 시각을 계산하지 않음', pv.prog.done === 0 && pv.prog.next.id === 'a' && !pv.prog.cur && /자료 부족/.test(pv.prog.eta.why), pv.prog);
  Object.assign(db.a, { status: 'applied', autoMs: t, appliedMs: t + 600000 }); min(10); Object.assign(db.b, { status: 'applying', autoMs: t, applyStartMs: t + 60000 }); min(4); pv = B.view(X2());
  chk('1/4 25%, 지금 2번 4분째, 다음 3번', pv.prog.done === 1 && pv.prog.pct === 25 && pv.prog.cur.id === 'b' && pv.prog.cur.sec === 240 && pv.prog.cur.step === 'AI 가 고치는 중' && pv.prog.next.id === 'c', pv.prog);
  chk('끝난 항목 걸린 시간 10분, 대상 파일은 시험 파일 빼고', pv.st.rows[0].sec === 600 && pv.st.rows[0].targets.join() === 'tools/x.js');
  for (let i = 0; i < 5; i++) db[`old${i}`] = { id: `old${i}`, auto: true, status: 'applied', autoMs: t - 9e6 + i, appliedMs: t - 9e6 + i + 900000 }; pv = B.view(X2());
  chk('끝 시각 = 남은 3건 x 최근 반영 중앙값 15분 - 지금 항목 4분', pv.prog.eta.med === 900 && pv.prog.eta.n === 3 && pv.prog.eta.rest === 2460 && pv.prog.eta.from === '최근 VMO 반영', pv.prog.eta);
  Object.assign(db.b, { status: 'applied', appliedMs: t }); Object.assign(db.c, { status: 'applied', autoMs: t, appliedMs: t + 300000 }); pv = B.view(X2()); chk('이 묶음에서 3건 끝나면 그 중앙값으로 계산', pv.prog.eta.from === '이 BATCH JOB 에서 끝난 항목' && pv.prog.eta.samples === 3 && pv.prog.eta.n === 1, pv.prog.eta);
  mk('e', { title: '추가' }); await go(); pv = B.view(X2()); chk('추가 항목 목록(제목)', pv.prog.deferredRows.length === 1 && pv.prog.deferredRows[0].title === '추가');
  B.takeFollowups({ followups: [{ title: '근거 빠진 것', targets: ['t'] }] }, { id: 'P9' }, fimp); await go(); pv = B.view(X2());
  chk('등록하지 않은 제목이 BATCH JOB 추가 항목 목록과 기록 문서에 있음', pv.prog.deferredRows.length === 2 && /^근거 빠진 것 /.test(pv.prog.deferredRows[1].title) && /- 근거 빠진 것\(근거 없음, P9\)/.test(fs.readFileSync(path.join(vibeDir, 'orch', 'batches', `${B.state().id}.md`), 'utf8')), pv.prog.deferredRows);
  db.d.status = 'rejected'; pv = B.view(X2()); chk('반려는 그 밖 끝으로 셈, 100%', pv.prog.applied === 3 && pv.prog.other === 1 && pv.prog.pct === 100); chk('기록 문서에 진행 건수', /진행 3\/4/.test(fs.readFileSync(path.join(vibeDir, 'orch', 'batches', `${B.state().id}.md`), 'utf8')));
  fs.writeFileSync(HJ, JSON.stringify({ orch: { batchMode: false } })); mk('z1', {}); chk('끄기(batchMode false) = 종전 순서 그대로', (await go()).off && B.pick([db.z1]).length === 1 && B.note() === '');
  fs.rmSync(root, { recursive: true, force: true }); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
