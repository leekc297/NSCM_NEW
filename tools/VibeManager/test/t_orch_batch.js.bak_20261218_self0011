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
  { const sv = []; const old = db.v1.autoWaitMs; min(18); await go({ save: p => { sv.push(p.id); db[p.id] = p; } }); min(10); await go({ save: p => { sv.push(p.id); db[p.id] = p; } });
    chk('이미 대기로 적은 안은 다시 저장하지 않음(2026-12-14 창 멈춤)', !sv.includes('v1') && !sv.includes('s3') && db.v1.autoWaitMs === old, sv); chk('대기 시각이 지나도 목록 밖 안은 반영 차례에 없음', db.v1.autoWaitMs < t && ids() === 's2,s1', ids()); }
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
  // 개선안 20261212110135_SELF: followups 작성 안내에 새 파일, 지울 파일 칸(없으면 반영 준비 확인이 '대상 파일 없음'으로 멈춤)
  chk('followups 안내에 newFiles, deletes 칸과 뜻 문장', /"followups": \[\{[^}]*"newFiles","deletes"[^}]*\}\]/.test(B.note()) && B.note().includes(require(path.join(dir, 'orch-proptarget')).FIELDS_RULE), B.note());
  const nf = []; B.takeFollowups({ followups: [Object.assign(FU(1)[0], { targets: ['tools/new.js'], newFiles: ['tools/new.js'] })] }, { id: 'P2' }, { add: o => { nf.push(o.newFiles); return { id: 'NF' }; } });
  chk('추가 항목의 newFiles 를 imp.add 로 그대로 넘김', JSON.stringify(nf) === '[["tools/new.js"]]', JSON.stringify(nf));
  // ── 사용자 일괄 작업
  db = {}; t = Date.now(); let seq = 0; const imp = { add: (o, src) => { const id = `Q${++seq}`; if (o.title === '중복') return { dup: 'old1', status: 'pending' }; mk(id, { title: o.title, selfKey: o.selfKey, targets: o.targets, work: o.work }); return { id }; } };
  chk('빈 요청은 받지 않음', !!B.request({}).error);
  mk('auto1', { title: '대기 안' }); await go(); const autoId = B.state().id; chk('자동 묶음이 범위 확정 중', B.state().phase === 'scope');
  const rq = B.request({ text: '할 일 1\n할 일 2', sessions: [{ id: 's', title: 'VM 기능개선', file: 'C:/x/s.jsonl' }], pending: true, confirm: true });
  chk('범위를 확정하지 않은 자동 묶음보다 요청이 먼저', rq.id && B.state() === null && B.reqs().length === 1);
  chk('요청에 밀려 없어진 자동 묶음의 범위 확정 중 파일은 남지 않음', !fs.existsSync(path.join(vibeDir, 'orch', 'batches', `${autoId}.md`)));
  const IT = (n, o) => Object.assign({ title: n, evidence: 'e', targets: ['tools/q.js'] }, o); plan = { summary: '4건 = 할 일 2', items: [IT('일1', { work: true }), IT('일2', { work: 'x' }), IT('중복'), { title: '대상 없음', evidence: 'e' }], include: ['auto1', '없음'], done: [{ title: '끝난 것', why: 'CHANGELOG' }], human: [{ title: '결정', question: '어느 쪽?' }] };
  mk('old1', { title: '중복' }); asked = 0; r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => (asked === 1 ? plan : { order: ['auto1', 'Q2', 'Q1', 'old1'], why: '바탕 먼저' }) }) });
  chk('범위 확정(할 일 2 + 같은 대기 안 + 대기 개선안) → 플랜 → 확인 대기', r.phase === 'confirm' && B.state().order.join() === 'auto1,Q2,Q1,old1' && B.state().topic === '요청', B.state());
  chk('범위 확정 결과의 work 를 true, false 로 넘김(개선안 20261205140646_SELF)', db.Q1.work === true && db.Q2.work === false, [db.Q1, db.Q2]);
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
      const sc = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8'); chk('selfcheck 분기 사유 4종 기록', ["bjWait('AI 주간 한도 멈춤')", "bjWait('자동 반영 꺼짐')", "bjWait('반영 중')", "bjWait(applyWaitWhy())", "return 'AI 가 다른 일 중'", 'AI 가 다른 일 중, 부하 기준 넘음'].every(k => sc.includes(k))); // 2026-12-10 사건 조치 중이어도 부하 기준 안이면 반영(applyIdle), 대기 사유 = applyWaitWhy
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
      chk('막힌 요청 알림, 사건 R4', said.some(x => /선행 파일 Doc\/p2\/GATE_PASS 없음/.test(x)) && raised.length === 1 && raised[0].rule === 'R4' && raised[0].o.sig === 'R4|BATCH|orphan|Doc/p2/GATE_PASS', [said, raised]);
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
    chk('카드 대기 줄에 만들 요청 표시', os2.includes('!r.orphan&&r.producer&&r.producer.title') && os2.includes('만들 요청: '));
    // 2026-12-16 개선안 20261213185645_SELF: 사람 보류(producer.hold) = '(<title>: <파일>)', '만들 요청' 괄호 없음
    chk('카드 대기 줄 사람 보류 = 제목 앞에 두고 만들 요청 괄호 뺌', os2.includes("r.producer&&r.producer.hold&&r.producer.title?esc(r.producer.title)+': '") && os2.includes('r.producer.title&&!r.producer.hold?'));
    // 2026-12-13 개선안 20261209074722_SELF(R443): 짧은 값 열은 좁게, 상태 열은 줄바꿈, 남는 폭은 항목 열
    const bw = n => Number((new RegExp('\\}\\.bj-t th:nth-child\\(' + n + '\\)\\{width:(\\d+)px\\}').exec(os2) || [])[1] || 0); const bs = [1, 3, 4, 5, 6].map(bw);
    chk('전체 목록 표 고정 열 5개 합 260px 이하, 항목 열은 너비 없음', bs.every(v => v > 0) && bs.reduce((a, v) => a + v, 0) <= 260 && bw(2) === 0, bs);
    chk('전체 목록 표 상태 열 줄바꿈 허용(nowrap 규칙 뒤)', os2.indexOf('.bj-t td:nth-child(4){white-space:normal') > os2.indexOf('.bj-t td:nth-child(n+3){white-space:nowrap}') && os2.includes('.bj-t td:nth-child(n+3){white-space:nowrap}') && os2.includes('}.bj-t td:nth-child(2){overflow-wrap:anywhere}'));
    chk('마무리 때 gateCheck 뒤 regateOnClose', /gateCheck\(st, x\);\s*\r?\n\s*try \{ regateOnClose\(st, x\);/.test(ob));
    for (const q of B.reqs()) B.cancelRequest(q.id); fs.rmSync(seenF, { force: true }); db = dbKeep; }
  { // 개선안 20261204025619_INC: 같은 선행 파일에 걸린 요청 2건 = 사건 1건, 만들 요청이나 파일이 생기면 사건 닫음
    const W = require(path.join(dir, 'orch-watch')); const r2 = fs.mkdtempSync(path.join(os.tmpdir(), 'orphan-')); const od = path.join(r2, '.vibe', 'orch'); fs.mkdirSync(od, { recursive: true });
    const store = {}; const G4 = 'Doc/vm_multi_project/p4/GATE_PASS'; const SF = path.join(od, 'batch_orphan_seen.json'); const RF = path.join(od, 'batch_requests.json');
    const put = a => fs.writeFileSync(RF, JSON.stringify(a)); const seen = () => JSON.parse(fs.readFileSync(SF, 'utf8')); let n = 0;
    const x = { now: t, say() { }, get: () => null, raise: (rule, o) => { const i = Object.assign({ id: 'I' + (++n), rule, status: 'open', actions: [] }, o); store[i.id] = i; return i; }, incGet: id => store[id] || null, incUpdate: (id, p, a) => { Object.assign(store[id], p); store[id].actions.push(a); return store[id]; } };
    const open = () => Object.values(store).filter(i => i.status !== 'resolved');
    const A = { id: 'BQA', title: 'P5 팩 구분', after: G4 }, C = { id: 'BQC', title: 'VM 전환 연결', after: G4 }, D = { id: 'BQD', title: 'P6', after: './' + G4 }, MK = { id: 'BQG2', title: 'P4 GATE 판정', gate: G4 };
    B.init({ paths: () => ({ root: r2, vibeDir: path.join(r2, '.vibe') }) });
    try {
      put([A, C]); const o = B.orphanCheck(null, x);
      chk('같은 after 대기 요청 2건 = raise 1회, 서명 = 선행 파일, detail 에 제목 2개', n === 1 && store.I1.sig === 'R4|BATCH|orphan|Doc/vm_multi_project/p4/GATE_PASS' && o.join() === 'BQA,BQC' && store.I1.detail.includes(A.title) && store.I1.detail.includes(C.title), [o, store]);
      B.orphanCheck(null, x); chk('다시 점검해도 사건 1건, 기록 키 = 선행 파일', n === 1 && Object.keys(seen()).join() === G4, seen());
      put([A, C, D]); B.orphanCheck(null, x); B.orphanCheck(null, x); chk('뒤에 걸린 요청 = 사건을 새로 만들지 않고 detail 에 1회 더함', n === 1 && store.I1.actions.length === 1 && store.I1.detail.includes('P6'), store.I1);
      put([MK, A, C]); B.orphanCheck(null, x); chk('gate 가 같은 요청이 줄에 들어옴 = 사건 resolved, 만들 요청 id 기록, 기록 키 삭제', open().length === 0 && /만들 요청 BQG2 생김/.test(store.I1.actions[store.I1.actions.length - 1].what) && Object.keys(seen()).length === 0, [store, seen()]);
      put([A, C]); B.orphanCheck(null, x); chk('만들 요청이 없어져 다시 막히면 새 사건 1건', n === 2 && open().length === 1);
      const rg = B.control('regate:BQA', x); chk('카드 GATE 다시 판정 = 막힘 사건 닫음, 기록 키 삭제', rg.ok && open().length === 0 && Object.keys(seen()).length === 0, [rg, store]);
      put([A, C]); for (const i of ['O1', 'O2']) store[i] = { id: i, status: 'open', actions: [] }; fs.writeFileSync(SF, JSON.stringify({ ['BQA|' + G4]: { at: 'x', inc: 'O1' }, ['BQC|' + G4]: { at: 'x', inc: 'O2' } }));
      B.orphanCheck(null, x); chk('옛 키(요청 id|파일)가 있으면 다시 올리지 않음', n === 2 && open().length === 2, store);
      fs.mkdirSync(path.dirname(path.join(r2, G4)), { recursive: true }); fs.writeFileSync(path.join(r2, G4), 'ok'); B.orphanCheck(null, x); chk('선행 파일이 생김 = 옛 키의 사건 2건 닫음', open().length === 0 && /선행 파일 .*GATE_PASS 생김/.test(store.O2.actions[0].what) && Object.keys(seen()).length === 0, store);
      chk('사건 조회, 갱신 함수가 orch-watch 에 있음', typeof W.get === 'function' && typeof W.update === 'function');
    } finally { B.init({ paths: () => ({ root, vibeDir }) }); fs.rmSync(r2, { recursive: true, force: true }); } }
  { // 개선안 20261205201416_INC: 사람 보류 재개 요청을 선행 GATE 파일의 만들 요청으로 봄(2026-12-05 batch_requests.json 의 P8, P13, SAMWON_PB 모양)
    const RF = path.join(vibeDir, 'orch', 'batch_requests.json'); const keep = fs.existsSync(RF) ? fs.readFileSync(RF, 'utf8') : '[]'; const G7 = 'Doc/vm_multi_project/p7/GATE_PASS';
    const P8 = { id: 'BQ20261202_110738xxxxxxx', after: G7, gate: 'Doc/vm_multi_project/p8/GATE_PASS', title: 'P8' }, P13 = { id: 'BQ20261202_110738xxxxxxxx', after: G7, gate: 'Doc/vm_multi_project/p13/GATE_PASS', title: 'P13' };
    const PB = { id: 'BQ20261205_SAMWON_PB', after: 'Doc/vm_multi_project/hold/RESUME_SAMWON_PB', title: '재개', origin: 'regroup', group: 'SAMWON·PB 상세', unpark: true, ids: ['h1', 'h2'] };
    const put = a => fs.writeFileSync(RF, JSON.stringify(a)); const hp = { h1: { id: 'h1', status: 'pending', targets: ['tools/x.py'] }, h2: { id: 'h2', status: 'pending', park: { group: 'SAMWON·PB 상세' }, targets: [G7 + ' (신규)', 'Doc/vm_multi_project/p7/REPORT.md'] } }; const hg = id => hp[id] || null;
    put([P8, P13, PB]); const pr = B.producerOf(P8, null, hg);
    chk('보류 재개 요청이 선행 GATE 를 만들면 막힘 아님, 만들 요청 = 재개 요청', B.orphanOf(P8, null, hg) === false && B.orphanOf(P13, null, hg) === false && !!pr && pr.id === PB.id && pr.hold === true, pr);
    const vw = B.view({ list: () => [], get: hg, now: t }).reqs; chk('카드 = 선행 단계 사람 보류(재개 요청 id), 재개 요청은 재개 대기, 막힘 링크 없음', vw[0].producer.title === `선행 단계 사람 보류(재개 요청 ${PB.id})` && vw[2].producer.title === '재개 대기' && vw.every(q => q.orphan === false), vw);
    const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true }); fs.writeFileSync(path.join(pd, 'h2.json'), JSON.stringify(hp.h2)); chk('조회 함수를 안 주면 개선안 파일을 읽음', B.orphanOf(P8, null) === false);
    const rs = []; const rx = { now: t, say() { }, get: hg, raise: (r0, o) => { rs.push(o.sig); return { id: 'I' }; } }; chk('hold 아래 파일을 기다리는 요청, 그 뒤 단계 = 사건 0회', B.orphanCheck(null, rx).length === 0 && rs.length === 0, rs);
    hp.h2.status = 'rejected'; chk('반려된 안은 선행 파일을 만들지 않음 = 종전대로 막힘', B.orphanOf(P8, null, hg) === true && B.producerOf(P8, null, hg) === null); hp.h2.status = 'pending';
    put([P8, Object.assign({}, PB, { after: G7 })]); chk('같은 파일을 기다리는 재취합 요청은 만들 요청이 아님', B.orphanOf(P8, null, hg) === true);
    put([P8]); const rp = B.producerOf(P8, { req: PB }, hg); chk('재개 요청이 진행 중이면 만들 요청, 보류 표시 없음', !!rp && rp.id === PB.id && rp.hold === false, rp);
    const c1 = B.request({ text: '보류 1', after: 'Doc/vm_multi_project/hold/RESUME_X', ids: ['h2'], origin: 'regroup' }), c2 = B.request({ text: '보류 아님', after: 'Doc/p9/REPORT.md', ids: ['h2'] }); const gOf = id => B.reqs().find(q => q.id === id).gate;
    chk('보류 요청을 만들 때 gate 칸 = 묶은 안의 GATE 파일, 보류가 아니면 빈 값', gOf(c1.id) === G7 && gOf(c2.id) === '', B.reqs());
    fs.rmSync(path.join(pd, 'h2.json'), { force: true }); fs.writeFileSync(RF, keep); }
  { // 개선안 20261210180618_SELF: 대기 요청과 글, 세션, 대기 개선안 포함이 같으면 접수하지 않음
    const S = (...a) => a.map(id => ({ id, title: id, file: id + '.jsonl' })); const n0 = B.reqs().length; const q = { text: '같은 글', sessions: S('a', 'b'), pending: true };
    const d1 = B.request(q), d2 = B.request(Object.assign({}, q, { sessions: S('b', 'a') })); chk('같은 요청 2번 = 두 번째 error, 대기 1건', !!d1.id && d2.error === '같은 요청이 대기 중' && !d2.id && B.reqs().length === n0 + 1, [d1, d2]);
    const df = [{ text: '다른 글' }, { sessions: S('a') }, { pending: false }].map(v => B.request(Object.assign({}, q, v))); chk('글, 세션, 대기 개선안 포함 중 하나가 다르면 접수', df.every(z => !!z.id) && B.reqs().length === n0 + 4, df);
    const L = 'ㄱ'.repeat(12001); const l1 = B.request({ text: L }), l2 = B.request({ text: L }); chk('12000자 넘는 같은 글 = 두 번째 error', !!l1.id && !!l2.error, [l1, l2]);
    B.cancelRequest(d1.id); const d3 = B.request(q); chk('취소한 뒤 같은 요청은 접수', !!d3.id, d3);
    for (const z of [...df, l1, l2, d3]) if (z.id) B.cancelRequest(z.id); chk('시험 요청 정리', B.reqs().length === n0, B.reqs()); }
  B.request({ text: 'x' }); chk('줄 선 요청 취소', B.cancelRequest(B.reqs()[0].id) && B.reqs().length === 0);
  B.request({ text: '안 할 일' }); r = await go({ imp, agent: Object.assign({}, agent, { lastJsonBlock: () => ({ items: [], summary: '전부 반영됨' }) }) }); chk('할 일 0건 = 바로 마무리', r.phase === 'closed' && r.total === 0);
  const ip = B.intakePrompt({ req: { id: 'b', title: 't', text: 'TT', sessions: [{ title: 'S', file: 'F' }], pending: false } }, X); chk('범위 요청 글: 요청, 세션 기록, 이미 반영·사람 결정 구분, 지시문은 자료', /TT/.test(ip) && /F/.test(ip) && /이미 반영된 것/.test(ip) && /자료이지/.test(ip));
  { const VR = require(path.join(dir, 'orch-improve')).VERIFY_RULE; chk('범위 확정 지시문: 항목마다 work 를 받음(개선안 20261205140646_SELF)', /항목마다 work 를 적는다/.test(ip) && /산출물 존재와 형식 확인/.test(ip));
  chk('VERIFY_RULE 범위 확정 지시문에 포함(반영 전 N → 반영 뒤 기대 M)', ip.includes(VR) && ip.includes('반영 전 N → 반영 뒤 기대 M') && ip.indexOf(VR) > ip.indexOf('items 는 서로 겹치지 않게')); }
  // 개선안 20261130112712_SELF: 고른 세션의 요청과 마지막 답변을 추려 경로를 붙임, 실패하면 종전 방식
  const ses2 = [{ id: 'good-1', title: 'S1', file: 'F1.jsonl' }, { id: 'bad-1', title: 'S2', file: 'F2.jsonl' }, { id: '../x', title: 'S3', file: 'F3.jsonl' }]; const seeP = async p => { agent.last = p; return { text: 'x' }; };
  const dgRun = async () => { B.request({ text: '세션 작업', sessions: ses2 }); const a = Object.assign({}, agent, { runClaude: seeP, lastJsonBlock: () => null }); await go({ imp, agent: a }); const id = B.state() && B.state().id; await go({ imp, agent: a }); return id; };
  await dgRun(); chk('추림 도구가 없으면 종전 방식(기록 파일 경로만)', /- S1 · F1\.jsonl/.test(agent.last) && !/추린 기록/.test(agent.last), agent.last);
  const PYF = path.join(root, 'tools', 'Harness', 'verify', 'session_work_scan.py'); fs.mkdirSync(path.dirname(PYF), { recursive: true });
  fs.writeFileSync(PYF, "import sys\na = sys.argv\nif a[a.index('--digest') + 1] != 'good-1':\n    sys.exit(3)\nopen(a[a.index('--out') + 1], 'w').write('digest')\n"); const dId = await dgRun(); const dRel = `.vibe/orch/batches/${dId}_sessions/good-1.md`;
  chk('추린 기록 파일을 만들고 요청에 경로와 읽는 방법', fs.existsSync(path.join(root, dRel)) && agent.last.includes(`- S1 · 추린 기록 ${dRel} · 기록 F1.jsonl`) && /추린 기록이 있는 세션은/.test(agent.last), agent.last);
  chk('만들지 못한 세션(실패, 잘못된 id)은 종전 방식', /- S2 · F2\.jsonl/.test(agent.last) && /- S3 · F3\.jsonl/.test(agent.last) && fs.readdirSync(path.join(root, path.dirname(dRel))).join() === 'good-1.md');
  { // 개선안 20261212000041_SELF(사용자 지시 R485): AI 호출을 기다리는 동안 사람이 멈춤, 마무리를 누르면 처음 읽은 상태로 덮어쓰지 않음
    db = {}; t = Date.now(); const xc = { list: () => Object.values(db), get: id => db[id] || null, save: p => { db[p.id] = p; }, eligible: () => true, now: t };
    const ag = act => Object.assign({}, agent, { runClaude: async () => { B.control(act, xc); return { text: 'x' }; } });
    mk('w1', {}); mk('w2', {}); await go(); min(11); plan = { order: ['w2', 'w1'], why: 'x' };
    r = await go({ agent: ag('close') }); chk('플랜 AI 대기 중 마무리 = 상태 파일을 다시 쓰지 않고 끝냄', r.gone === true && r.phase === 'closed' && !B.state(), [r, B.state()]);
    await go(); min(11); r = await go({ agent: ag('pause') }); const sp = B.state();
    chk('플랜 AI 대기 중 멈춤 = 멈춤 표시 유지, 플랜 결과는 씀, 진행은 멈춤', r.paused === true && sp && sp.paused === true && sp.phase === 'run' && sp.order.join() === 'w2,w1', [r, sp]);
    B.control('resume', xc); B.control('close', xc); r = await go(); chk('풀고 마무리하면 닫힘', r.phase === 'closed' && !B.state(), r);
    db = {}; mk('s9', { title: 'CheckList 속도 개선 9' }); await go(); min(11); r = await go({ detect: async () => { B.control('pause', xc); return { more: false }; } }); const sd = B.state();
    chk('속도 탐지 대기 중 멈춤 = 멈춤 표시 유지, 범위 확정에 머묾', r.paused === true && sd && sd.paused === true && sd.phase === 'scope', [r, sd]);
    B.control('close', xc); chk('범위 확정 단계 마무리 = 상태 파일 지움', !B.state());
    db = {}; let adds = 0; const imp2 = { add: () => { adds++; return { id: 'n1', status: 'pending' }; } };
    B.request({ text: '범위 AI 대기 중 마무리' }); r = await go({ imp: imp2, agent: Object.assign(ag('close'), { lastJsonBlock: () => ({ items: [{ title: 'a', evidence: 'e', targets: ['t'] }] }) }) });
    chk('범위 확정 AI 대기 중 마무리 = 안을 등록하지 않고 상태 파일을 다시 쓰지 않음', r.gone === true && adds === 0 && !B.state(), [r, adds, B.state()]);
    const src = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8'); chk('AI 대기 뒤 쓰기 전 다시 읽기 3곳(범위, 속도 탐지, 플랜)', (src.match(/if \(!afterWait\(st\)\) return goneRes\(st\);/g) || []).length === 3);
  }
  { // 개선안 20261210031714_SELF: runStage 안(실행 작업)을 BATCH JOB 실행 단계가 실행하고 결과로 종결하거나 재진단으로 넘김
    const r3 = fs.mkdtempSync(path.join(os.tmpdir(), 'runs-')); const v3 = path.join(r3, '.vibe'); B.init({ paths: () => ({ root: r3, vibeDir: v3 }) });
    const sf = path.join(v3, 'orch', 'batch.json'); let ans = null, n = 0, opt = null, ask = '', res = { ok: true, text: 'x', code: 0 };
    const ag3 = { withLock: (k, f) => f(), runClaude: async (p, o) => { n++; ask = p; opt = o; return res; }, lastJsonBlock: () => ans };
    const set = (o, deps) => { db = {}; n = 0; mk('r1', Object.assign({ title: 'P4 게이트 다시 잼', targets: ['Doc/x.md'], runStage: { at: 'x', why: '실행 작업' } }, o)); mk('k1', {}); fs.mkdirSync(path.dirname(sf), { recursive: true }); fs.writeFileSync(sf, JSON.stringify({ id: 'BR', topic: '보완', phase: 'run', at: 'x', ms: t, lastEndMs: t, endedN: 0, ids: ['k1', 'r1'], order: ['k1', 'r1'], deps: deps || {}, deferred: [] })); };
    const g3 = o => go(Object.assign({ agent: ag3, chainBusy: () => false }, o || {})); const kind = p => require(path.join(dir, 'orch-usercheck')).applyFailKind(p.history[p.history.length - 1]);
    set(); ans = { state: 'done', result: '위반 0건', evidence: 'node x.js 출력 0', files: [] }; let q3 = await g3(); const it3 = B.state().runItems || [];
    chk('runStage 안 1건 = 실행 항목 1건 생성, AI 호출 1번, 일반 안은 실행하지 않음', it3.length === 1 && it3[0].id === 'r1' && it3[0].state === 'done' && n === 1 && db.k1.status === 'pending', [it3, n]);
    chk('실행 결과로 종결(applied), 표시 지움, 기록 문서에 항목', db.r1.status === 'applied' && !db.r1.runStage && !db.r1.runItem && db.r1.result.result === '위반 0건' && q3.ran.id === 'r1' && /실행 단계 항목 1건/.test(fs.readFileSync(path.join(v3, 'orch', 'batches', 'BR.md'), 'utf8')), db.r1);
    chk('수정 도구를 주지 않고 요청에 항목이 들어감', !/Edit|Write/.test(opt.allowedTools) && opt.permissionMode === 'default' && /P4 게이트 다시 잼/.test(ask)); await g3(); chk('끝난 항목은 다시 실행하지 않음', n === 1);
    set(); ans = { state: 'fail', reason: '서버 없음' }; await g3(); chk('실패 = apply-failed(재진단 대상), 다시 시도 때 실행 작업으로 판정', db.r1.status === 'apply-failed' && !db.r1.runStage && !db.r1.needsUser && kind(db.r1).na === '실행 작업', db.r1);
    set(); ans = null; res = { ok: false, text: '', timedOut: true, stoppedBy: '시간 초과' }; await g3(); chk('결과 JSON 없음 = 재진단', db.r1.status === 'apply-failed' && /시간 초과/.test(db.r1.history[db.r1.history.length - 1].what)); res = { ok: true, text: 'x', code: 0 };
    set(); ans = { state: 'done', result: '1', evidence: 'e', files: ['Doc/no.md'] }; await g3(); chk('적은 결과 파일이 없으면 종결하지 않음', db.r1.status === 'apply-failed' && /Doc\/no\.md/.test(db.r1.history[db.r1.history.length - 1].what));
    set(); ans = { state: 'wait', waitFile: 'Doc/end.txt' }; await g3(); await g3(); chk('끝 파일 대기 = 파일이 생길 때까지 AI 호출 없음', n === 1 && db.r1.status === 'pending' && db.r1.runItem.state === 'wait', [n, db.r1]);
    fs.mkdirSync(path.join(r3, 'Doc'), { recursive: true }); fs.writeFileSync(path.join(r3, 'Doc', 'end.txt'), '0'); ans = { state: 'done', result: '1', evidence: 'e', files: ['Doc/end.txt'] }; await g3(); chk('끝 파일이 생기면 판정하고 종결', n === 2 && db.r1.status === 'applied' && /Doc\/end\.txt/.test(ask));
    set(); ans = { state: 'wait', waitFile: '../밖.txt' }; await g3(); chk('저장소 밖 끝 파일은 받지 않음', db.r1.status === 'apply-failed');
    set(); res = { stoppedBy: 'VS Code 종료', text: '' }; await g3(); await g3(); await g3(); chk('창 종료로 끊김 = 실패로 세지 않고 이어서', n === 3 && db.r1.status === 'pending' && db.r1.runItem.calls === 3); await g3(); chk('AI 호출 3번 상한 뒤 재진단', n === 3 && db.r1.status === 'apply-failed');
    set(); res = { limited: true, text: '' }; await g3(); chk('AI 한도 = 실행 항목 그대로, 호출 수에 넣지 않음', db.r1.status === 'pending' && db.r1.runStage && !db.r1.runItem); res = { ok: true, text: 'x', code: 0 }; ans = { state: 'done', result: '1', evidence: 'e' };
    set(); await g3({ chainBusy: () => true }); await g3({ agent: null }); chk('화면 작업 실행 중, AI 자리 없는 점검 = 실행하지 않음', n === 0 && db.r1.status === 'pending');
    set({}, { r1: ['k1'] }); await g3(); chk('앞 차례가 끝나기 전에는 실행하지 않음', n === 0); db.k1.status = 'applied'; await g3(); chk('앞 차례가 끝나면 실행', n === 1 && db.r1.status === 'applied');
    set(); await g3({ agent: Object.assign({}, ag3, { runClaude: async () => { B.control('pause'); return res; } }) }); chk('실행 중 사람이 누른 멈춤이 지워지지 않음', B.state().paused === true && db.r1.status === 'applied');
    set(); chk('병렬 묶음에 넣지 않음', B.noPar(db.r1) === '실행 단계 항목' && B.noPar(db.k1) === '');
    B.init({ paths: () => ({ root, vibeDir }) }); fs.rmSync(r3, { recursive: true, force: true }); db = {}; plan = null;
  }
  { // 개선안 20261205143003_INC: 재발 서명의 사건이 등록 뒤 다시 난 안은 마무리 뒤로 미루지 않음. 실제 사건 2건의 id, sig, ms 로 재현
    const r4 = fs.mkdtempSync(path.join(os.tmpdir(), 'recur-')); const v4 = path.join(r4, '.vibe'); const o4 = path.join(v4, 'orch'); const i4 = path.join(o4, 'incidents'); fs.mkdirSync(i4, { recursive: true });
    B.init({ paths: () => ({ root: r4, vibeDir: v4 }) }); const t0 = t; t = 1796445700000; const RID = '20261204192319_INC'; const SIG = 'R12|S13|U3|stuckProp'; const RMS = 1796379799091;
    const inc = (id, ms, sig) => fs.writeFileSync(path.join(i4, `${id}.json`), JSON.stringify({ id, ms, rule: 'R12', sig: sig || SIG }));
    const set4 = o => { db = {}; mk('w1', { targets: ['tools/w.py'] }); mk(RID, Object.assign({ ms: RMS, recurSig: { rules: [SIG], funcs: [], events: [] } }, o)); mk('n1', { ms: RMS });
      fs.writeFileSync(path.join(o4, 'batch.json'), JSON.stringify({ id: 'B4', topic: '보완', phase: 'run', at: '2026-12-05 10:00:00', ids: ['w1'], order: ['w1'], deferred: [], runMs: t, lastEndMs: t, endedN: 0 })); };
    const put4 = () => B.state().deferred.includes(RID); const waits = () => db[RID].batchWait === 'B4' && db[RID].autoWaitMs > t && /마무리 뒤 일괄/.test(db[RID].waitNote);
    inc('20261204_150322_R12_ALL', RMS - 15597000); inc('20261205_120000_R12_ALL', RMS + 60000000, 'R12|S13|U4|x');
    set4(); await go(); chk('재발 (2) 등록 뒤 같은 서명 사건 0건(등록 전 1건, 다른 서명 1건) = 종전대로 미룸', !B.urgent(db[RID]) && put4() && waits() && ids() === 'w1', db[RID]);
    inc('20261205_112542_R12_ALL', 1796437542571); inc('20261205_134058_R12_ALL_2', 1796445658925);
    chk('재발: 사건 목록은 tick 에서만 다시 읽음', !B.urgent(db[RID])); await go();
    chk('재발 (1) 이미 미룬 안도 다음 tick 에서 풀리고 deferred 에서 빠짐', B.urgent(db[RID]) && !put4() && !db[RID].batchWait && !db[RID].autoWaitMs && !db[RID].waitNote, [db[RID], B.state().deferred]);
    chk('재발 (1) 반영 차례 맨 앞', ids() === `${RID},w1`, ids());
    set4(); await go(); chk('재발 (1) 처음부터 미루지 않음', B.urgent(db[RID]) && !put4() && !db[RID].batchWait && ids() === `${RID},w1`, db[RID]);
    chk('재발 (3) 서명 없는 안 = 종전처럼 미룸', !B.urgent(db.n1) && db.n1.batchWait === 'B4' && B.state().deferred.join() === 'n1', db.n1);
    set4({ recurSig: { rules: ['R12', 'R12|S13'], funcs: [], events: [] } }); await go(); chk('재발: 넓은 조건뿐인 서명은 세지 않음', !B.urgent(db[RID]) && put4());
    set4({ batchWait: 'B4', autoWaitMs: t + 9e6, waitNote: '시간 초과 보류', park: { group: 'slow-dep' } }); await go(); chk('재발: 보류(park)된 안의 보류는 풀지 않음', db[RID].autoWaitMs === t + 9e6 && !!db[RID].park, db[RID]);
    t = t0; B.init({ paths: () => ({ root, vibeDir }) }); fs.rmSync(r4, { recursive: true, force: true }); db = {}; plan = null;
  }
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
  { const h = B.heldCount(['반영', '시간 초과 보류(30분)', '시간 초과 SKIP', '앞 차례 시간 초과 보류', '보완 프로젝트로 보류', '', null]); chk('R590 보류 건수 집계: 보류 4종 각 1건, 반영은 보류로 세지 않음', h.slow === 1 && h.skip === 1 && h.dep === 1 && h.proj === 1 && h.n === 4, h); chk('R590 보류 표시: 보류 있으면 " · 보류 4(SKIP 1)", 없으면 빈 글', B.heldText(h) === ' · 보류 4(SKIP 1)' && B.heldText(B.heldCount(['반영'])) === '' && B.heldText(null) === ''); }
  { // 개선안 20261217162624_SELF: VMO 카드 완료 수에서 보류 빼기(orchestra.js bjShow)
    const os = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..'), 'orchestra.js'), 'utf8'); const oi = os.indexOf('function bjShow('); const vmm = require('vm'); const k = { KO: true }; vmm.createContext(k); vmm.runInContext(oi < 0 ? '' : os.slice(oi, os.indexOf('function bjIdle(', oi)), k);
    const sh = p => { k.P = p; try { return vmm.runInContext('bjShow(P)', k); } catch (e) { return { err: e.message }; } };
    const a = sh({ done: 6, total: 10, other: 4, held: { n: 3, skip: 1, slow: 1, dep: 1, proj: 0 } });
    chk('R590 카드 표시: 보류 3건이면 완료 3/10 30%, 그 밖 끝 1, " · 보류 3(SKIP 1)"', a.done === 3 && a.pct === 30 && a.other === 1 && a.held === ' · 보류 3(SKIP 1)', a);
    const b2 = sh({ done: 6, total: 10, other: 4 }); chk('R590 카드 표시: 보류 없으면 완료 수 그대로 6/10 60%, 빈 글', b2.done === 6 && b2.pct === 60 && b2.other === 4 && b2.held === '', b2);
    const idl = os.slice(os.indexOf('function bjIdle('), os.indexOf('\n', os.indexOf('function bjIdle('))); const sr = os.slice(os.indexOf('function bjShownReport('), os.indexOf('function bjShownReport(') + 600);
    chk('R590 카드 숨김(bjIdle)과 U37 보고(bjShownReport)는 종전 p.done', /p\.done>=p\.total/.test(idl) && !/bjShow\(/.test(idl) && /bjdone:p\.done/.test(sr) && !/bjShow\(/.test(sr), idl); }
  { // 개선안 20261213214132_SELF: 마무리된 요청이 넘긴 추가 항목이 다음 BATCH JOB 에 남아 있으면 요청 진척에 함께 표시
    const H = [{ id: 'B20261202_110738', topic: '요청', deferred: [] }, { id: 'B20261202_110738xxx', topic: '요청', deferred: ['dA', 'dB', 'dC'] }, { id: 'B20261202_110738xxxg1', topic: '요청', deferred: ['dG'] }, { id: 'B20261203_045209', topic: '보완', deferred: ['dS'] }];
    const Q = [{ id: 'BQ20261202_110738xxxx', title: 'VM 멀티 프로젝트 P5 팩 구분' }];
    const pd = { dA: { id: 'dA', status: 'pending' }, dB: { id: 'dB', status: 'applied' }, dC: { id: 'dC', status: 'pending' }, dG: { id: 'dG', status: 'pending' }, dS: { id: 'dS', status: 'pending' } };
    const XP = { get: id => pd[id] ? JSON.parse(JSON.stringify(pd[id])) : null, now: t };
    let j = B.projOf(null, Q, H, XP);
    chk('넘긴 항목이 남은 표본: 끝 안 된 2건 표시(반영 1건, GATE 판정, 다른 바탕 뺌)', j && j.deferLeft === 2 && j.deferIds.join() === 'dA,dC' && j.deferNote === '요청 항목 끝, 넘긴 항목 2건 진행 중', j);
    pd.dA.status = 'applied'; pd.dC.status = 'rejected'; j = B.projOf(null, Q, H, XP);
    chk('넘긴 항목이 다 끝나면 0건, 표시 없음', j && j.deferLeft === 0 && j.deferNote === '', j);
    j = B.projOf(null, Q, H); chk('x 없이 부르면 0건(종전 호출 그대로)', j && j.deferLeft === 0 && j.done === 2, j);
  }
  { // 개선안 20261212143510_SELF: BATCH JOB 카드에 깨어 있기 도우미 상태, 1시간 멈춤 횟수 1줄
    const W = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'), O = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
    chk('postBatch 가 orch-awake status 를 awake 로 보냄', /wb\.postBatch = [^\n]*require\('\.\/orch-awake'\)\.status\(\)[^\n]*\{ agent, awake \}/.test(W));
    const m = /function bjAwake\(d\)\{[^\n]*\n/.exec(O); let f = null; try { f = new Function('esc', 'KO', m[0] + 'return bjAwake;')(s => String(s), true); } catch { f = null; }
    chk('카드 줄: 켬(PID n) · 1시간 멈춤 n번', !!f && /깨어 있기<\/span><span>켬\(PID 4321\) · 1시간 멈춤 1번/.test(f({ awake: { on: true, pid: 4321, why: 'x', n: 1, sec: 30 } })) && /꺼짐/.test(f({ awake: { on: false, pid: 0, why: 'BATCH JOB 없음', n: 0, sec: 0 } })) && f({}) === '');
    chk('진행 중, 없음 두 경우 모두 카드에 붙임', (O.match(/bjAwake\(d\)/g) || []).length >= 3);
  }
  fs.rmSync(root, { recursive: true, force: true }); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
