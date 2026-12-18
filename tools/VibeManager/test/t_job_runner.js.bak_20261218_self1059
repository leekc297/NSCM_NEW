// job-runner.js 시험 — 임시 폴더에서 업무 1개를 화면 여러 개에 순차 실행(가짜 vscode · node 작업). 실제 Claude·서버 불필요
//   사용: node test/t_job_runner.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'job-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
// 작업: 화면 ID 가 fail.txt 에 있으면 실패(exit 6), 아니면 산출물 생성. slow.txt 에 있으면 1.5초, slow2.txt 에 있으면 5초 걸림(R589 시간 상한 시험용)
const docJs = W('tools/t/doc.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const has=f=>{try{return fs.readFileSync(path.join(process.cwd(),f),'utf8').split(/\\s+/).includes(id)}catch{return false}};fs.appendFileSync(path.join(process.cwd(),'order.txt'),id+'\\n');if(has('fail.txt')){console.log('[FAIL] 분석 자료 없음: '+id);process.exit(6);}const go=()=>{const d=path.join(process.cwd(),'out');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,id+'.xlsx'),'doc');console.log('[INFO] 설계서 생성 '+id);};if(has('slow2.txt'))setTimeout(go,5000);else if(has('slow.txt'))setTimeout(go,1500);else go();");
const chain = { label: '📝 문서 생성 시험', kind: 'chain', chainId: 'docs', batch: true, steps: [{ task: 'T.doc', title: '1. 설계서', verify: { type: 'fileExists', fresh: true, file: '${root}/out/${id}.xlsx' } }, { task: 'T.doc', title: '2. 재수행', askUser: '다시?', askYes: '실행' }] };
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [chain, { label: '서버', kind: 'terminal', batch: true }, { label: '배치 아님', kind: 'chain', steps: [{ task: 'T.doc' }] }] }] }));
const tasks = { 'T.doc': { id: 'T.doc', title: '설계서 만들기', kind: 'node', script: docJs, args: ['${input:id}'], cwd: root } };
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
const jr = require(path.join(dir, 'job-runner')); jr.init(api);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8'); const sleep = t => new Promise(r => setTimeout(r, t));
const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr.get(id); if (!/^(running|pausing)$/.test(j.status)) { await sleep(150); return j; } await sleep(100); } return jr.get(id); };
const st = j => j.screens.map(s => `${s.id}:${s.status}`).join(' ');
const reload = () => { for (const k of Object.keys(require.cache)) if (/job-runner\.js$/.test(k)) delete require.cache[k]; const m = require(path.join(dir, 'job-runner')); m.init(api); return m; };
(async () => {
  const bi = jr.batchItems(); chk('고를 수 있는 업무 = batch 표시 + 창 없이 실행 가능한 것만', bi.length === 1 && bi[0].label === chain.label && bi[0].hasAsk === true && bi[0].steps === 2, JSON.stringify(bi.map(x => x.label)));
  chk('화면 ID 뽑기', JSON.stringify(jr.parseIds('scp0111, SSP0014\nSCP0111 x DMF0042A')) === '["SCP0111","SSP0014","DMF0042A"]');
  // 1) 순차 실행 · 실패 화면 표시 후 계속 · 승인 단계 답 없음
  W('fail.txt', 'TST0002');
  const j1 = jr.create({ itemLabel: chain.label, screens: ['tst0001', 'TST0002', 'TST0003', 'TST0001', 'bad id'], onFail: 'continue', autoAnswer: false });
  chk('작업 생성(중복·잘못된 ID 제외)', j1.screens.length === 3 && j1.status === 'idle' && fs.existsSync(path.join(vibeDir, 'jobs', j1.id, 'job.json')));
  const evs = []; jr.on((id, kind, d) => { if (kind === 'end') evs.push(d); });
  jr.start(j1.id); let a = await waitEnd(j1.id);
  chk('순차 실행 · 실패 뒤 계속', a.status === 'done' && st(a) === 'TST0001:done TST0002:fail TST0003:done', st(a));
  chk('실행 순서 = 선택 순서', R('order.txt').trim().split('\n').join(',') === 'TST0001,TST0002,TST0003', R('order.txt').trim().split('\n').join(','));
  chk('실패 원인 1줄 · 실행 주체 · 실행 기록 경로', /분석 자료 없음/.test(a.screens[1].why) && /Script 1단계/.test(a.screens[0].actorNote) && /FULLRUN\.md$/.test(a.screens[0].md), a.screens[1].why);
  const sm = R(`.vibe/jobs/${j1.id}/SUMMARY.md`); chk('SUMMARY.md 3행 · 결과 집계', (sm.match(/^\| \d+ \|/gm) || []).length === 3 && /완료 2 · 실패 1/.test(sm) && /분석 자료 없음/.test(sm));
  chk('화면별 로그 파일', /설계서 생성 TST0001/.test(R(`.vibe/jobs/${j1.id}/TST0001.log`)) && /설계서 생성 TST0001/.test(jr.logOf(j1.id, 'TST0001')));
  chk('끝 알림 1회', evs.length === 1 && evs[0].counts.done === 2 && evs[0].counts.fail === 1);
  // 2) 실패분만 다시(원인 해소 뒤) — 그 화면만 실행
  W('fail.txt', ''); fs.writeFileSync(path.join(root, 'order.txt'), '');
  chk('실패분만 다시 시작', jr.retryFailed(j1.id) === true); a = await waitEnd(j1.id);
  chk('실패분만 다시 = 그 화면만 실행 · 전부 완료', st(a) === 'TST0001:done TST0002:done TST0003:done' && R('order.txt').trim() === 'TST0002' && a.screens[1].tries === 2, R('order.txt').trim());
  chk('끝난 작업은 다시 시작 안 됨', jr.start(j1.id) === false && jr.retryFailed(j1.id) === false);
  // 3) 첫 실패에서 중단 · 승인 답 예
  W('fail.txt', 'TST0012'); fs.writeFileSync(path.join(root, 'order.txt'), '');
  const j2 = jr.create({ itemLabel: chain.label, screens: ['TST0011', 'TST0012', 'TST0013'], onFail: 'stop', autoAnswer: true });
  jr.start(j2.id); let b = await waitEnd(j2.id);
  chk('첫 실패에서 중단 · 뒤 화면 대기', b.status === 'stopped' && st(b) === 'TST0011:done TST0012:fail TST0013:wait' && /첫 실패에서 중단/.test(b.note), st(b) + ' ' + b.note);
  chk('승인 답 예 = 2단계도 실행(화면 1개에 작업 2회)', R('order.txt').trim().split('\n').filter(x => x === 'TST0011').length === 2);
  // 4) 일시 중지 → 이어서 실행
  W('fail.txt', ''); W('slow.txt', 'TST0021 TST0022 TST0023'); fs.writeFileSync(path.join(root, 'order.txt'), '');
  const j3 = jr.create({ itemLabel: chain.label, screens: ['TST0021', 'TST0022', 'TST0023'], onFail: 'continue' });
  jr.start(j3.id); await sleep(500); chk('일시 중지 요청', jr.pause(j3.id) === true && jr.get(j3.id).status === 'pausing');
  let c = await waitEnd(j3.id);
  chk('일시 중지 = 실행 중 화면은 끝까지 · 새 화면 시작 안 함', c.status === 'paused' && st(c) === 'TST0021:done TST0022:wait TST0023:wait', st(c));
  // 5) 창 다시 로드 흉내: 실행 중 상태로 남은 job.json 을 새로 읽으면 '중단됨' → 이어서 실행
  const jf = path.join(vibeDir, 'jobs', j3.id, 'job.json'); const raw = JSON.parse(fs.readFileSync(jf, 'utf8')); raw.status = 'running'; raw.screens[1].status = 'run'; fs.writeFileSync(jf, JSON.stringify(raw));
  const jr2 = reload(); const d0 = jr2.get(j3.id);
  chk('다시 읽으면 중단됨 · 실행 중이던 화면은 대기로', d0.status === 'interrupted' && st(d0) === 'TST0021:done TST0022:wait TST0023:wait', d0.status + ' ' + st(d0));
  // 11-27 S13|U13|nolog|J20261127_103949: 이전 호스트가 dispose 없이 끝난 작업을 새로 읽으면 job.cut 1줄(끊긴 화면 TST0022, 마지막 저장 시각)
  { const evc = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.type === 'job.cut' && e.job === j3.id);
    chk('창 다시 로드 흉내 = job.cut 1줄 · screens [TST0022] · was running · lastSaved', evc.length === 1 && JSON.stringify(evc[0].screens) === '["TST0022"]' && evc[0].was === 'running' && !!evc[0].lastSaved, JSON.stringify(evc));
    jr2.get(j3.id); jr2.list(); chk('같은 호스트에서 다시 읽어도 job.cut 추가 없음', R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.type === 'job.cut' && e.job === j3.id).length === 1); }
  chk('최근 작업 목록', jr2.list().length === 3 && jr2.list()[0].id === j3.id && jr2.list()[0].total === 3);
  fs.writeFileSync(path.join(root, 'order.txt'), ''); jr2.start(j3.id); await sleep(300);
  // 6) 중지: 실행 중 화면도 중지
  chk('중지 요청', jr2.stop(j3.id) === true);
  const t0 = Date.now(); let d; while (Date.now() - t0 < 20000) { d = jr2.get(j3.id); if (!jr2.running().length) break; await sleep(100); } await sleep(200); d = jr2.get(j3.id);
  chk('중지 = 실행 중 화면 중지 · 남은 화면 대기', d.status === 'stopped' && d.screens[0].status === 'done' && /^(cancel|fail)$/.test(d.screens[1].status) && d.screens[2].status === 'wait', d.status + ' ' + st(d));
  // 7) 이어서 실행 = 끝나지 않은 화면만
  W('slow.txt', ''); fs.writeFileSync(path.join(root, 'order.txt'), ''); jr2.start(j3.id);
  { const t1 = Date.now(); while (Date.now() - t1 < 20000 && jr2.running().length) await sleep(100); await sleep(200); }
  const e = jr2.get(j3.id); chk('이어서 실행 = 대기 화면만', e.status === 'done' && e.screens[2].status === 'done' && R('order.txt').trim() === 'TST0023', e.status + ' ' + st(e) + ' / ' + R('order.txt').trim());
  const ev = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l));
  chk('사건 기록 job.start·item·end', ev.filter(x => x.type === 'job.start').length >= 5 && ev.some(x => x.type === 'job.item.end' && x.status === 'fail' && x.screen === 'TST0002') && ev.filter(x => x.type === 'job.end').length >= 5 && ev.some(x => x.type === 'chain.start' && x.job === j1.id));
  let threw = false; try { jr2.create({ itemLabel: '없는 업무', screens: ['TST0001'] }); } catch { threw = true; } chk('없는 업무 = 오류', threw);
  // 8) VMO 자가 복구 뒤 다시 실행(2026-11-20 requeueScreen): 실행 중 화면 = 멈추고 같은 작업에서 다시 · 실패로 끝난 화면 = 대기로 돌려 작업 재시작 · 2번 넘으면 안 함
  { const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr2.get(id); if (!/^(running|pausing)$/.test(j.status)) { await sleep(150); return jr2.get(id); } await sleep(100); } return jr2.get(id); }; /* 여기서는 jr2 기준(위 waitEnd 는 jr 를 읽어 파일에서 다시 읽으면 '중단됨'으로 바꾼다) */
    W('slow.txt', 'TST0031'); W('fail.txt', ''); const j8 = jr2.create({ itemLabel: chain.label, screens: ['TST0031'], onFail: 'continue', autoAnswer: true }); jr2.start(j8.id);
    const t1 = Date.now(); while (Date.now() - t1 < 10000 && jr2.get(j8.id).screens[0].status !== 'run') await sleep(50); await sleep(300);
    W('slow.txt', ''); const rq = jr2.requeueScreen('TST0031', '시험 원인 해결'); const r8 = await waitEnd(j8.id);
    const ev8 = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l));
    chk('실행 중 화면 다시 실행: 멈춤 → 같은 작업에서 다시 → 완료 · user.stop 기록(실패 사건 방지) · 다시 실행 1회', rq.how === 'stop-requeue' && r8.status === 'done' && r8.screens[0].status === 'done' && r8.screens[0].healed === 1 && ev8.some(x => x.type === 'user.stop' && x.wb === `${j8.id}:TST0031` && x.by === 'VMO') && ev8.some(x => x.type === 'job.item.requeue' && x.screen === 'TST0031'), JSON.stringify([rq, r8.status, r8.screens[0]]));
    W('fail.txt', 'TST0032'); const j9 = jr2.create({ itemLabel: chain.label, screens: ['TST0032'], onFail: 'continue', autoAnswer: true }); jr2.start(j9.id); await waitEnd(j9.id);
    W('fail.txt', ''); const rq2 = jr2.requeueScreen('TST0032', '시험 원인 해결'); const r9 = await waitEnd(j9.id);
    chk('실패로 끝난 화면 다시 실행: 대기로 돌려 작업 재시작 → 완료', /^(restart|requeue)$/.test(rq2.how) && r9.status === 'done' && r9.screens[0].status === 'done', JSON.stringify([rq2, r9.status, st(r9)]));
    { const x = jr2.get(j9.id); x.screens[0].healed = 2; } const rq3 = jr2.requeueScreen('TST0032', '세 번째');
    chk('같은 작업에서 2번 넘게 다시 실행 안 함', !!rq3.none && /2번/.test(rq3.none), JSON.stringify(rq3));
    // 9) 요청 파일로 화면 하나 중지(2026-11-20): 다른 화면은 계속 · 중지 화면 = cancel · user.stop 기록 · 결과 .done.json
    W('slow.txt', 'TST0041 TST0042'); const j10 = jr2.create({ itemLabel: chain.label, screens: ['TST0041', 'TST0042'], onFail: 'continue', autoAnswer: true }); jr2.start(j10.id);
    { const t1 = Date.now(); while (Date.now() - t1 < 10000 && jr2.get(j10.id).screens[0].status !== 'run') await sleep(30); } await sleep(150);
    W('.vibe/orch/stop_requests/a1.json', JSON.stringify({ screen: 'tst0041', action: 'stop', by: '에이전트 대화', why: '사용자 지시' })); W('slow.txt', '');
    chk('요청 파일 처리 1건', jr2.pollRequests() === 1 && !fs.existsSync(path.join(vibeDir, 'orch', 'stop_requests', 'a1.json')));
    const r10 = await waitEnd(j10.id); const done = JSON.parse(R('.vibe/orch/stop_requests/a1.done.json')); const ev10 = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l));
    chk('요청 화면만 중지(cancel · 사유) · 다른 화면 완료 · user.stop · 결과 파일', r10.screens[0].status === 'cancel' && /에이전트 대화/.test(r10.screens[0].summary) && r10.screens[1].status === 'done' && done.job === j10.id && ev10.some(x => x.type === 'user.stop' && x.wb === `${j10.id}:TST0041`), JSON.stringify([st(r10), r10.screens[0].summary, done]));
    { const us = ev10.find(x => x.type === 'user.stop' && x.wb === `${j10.id}:TST0041`); let lr = null; try { lr = R('.vibe/orch/interventions.jsonl').trim().split('\n').map(l => JSON.parse(l)).find(x => x.kind === 'stop' && x.screen === 'TST0041'); } catch { lr = null; }
      chk('요청 중지 장부: 전제에 중지 요청 시각(stopMs), user.stop 앞', !!lr && lr.premise.key === 'agentRequest' && lr.premise.stopMs > 0 && lr.premise.stopMs <= us.ms && us.ms <= lr.ms, JSON.stringify(lr && lr.premise)); }
    W('.vibe/orch/stop_requests/a2.json', JSON.stringify({ screen: 'TST0099' })); jr2.pollRequests(); chk('실행 중 아닌 화면 = 안 함 사유', /실행 중인 VMW 작업 없음/.test(JSON.parse(R('.vibe/orch/stop_requests/a2.done.json')).none)); }
  // 개선안 20261209195750_SELF: 시작 주체(by, why)가 job.start 와 job.json startedBy 에 남음. 주체 없이 시작하면 by 빈 값(U48 대상)
  { const starts = id => R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)).filter(x => x.type === 'job.start' && x.job === id);
    const saved = id => JSON.parse(R(`.vibe/jobs/${id}/job.json`)).startedBy || {}; const last = id => starts(id).slice(-1)[0] || {};
    const end = async id => { const t = Date.now(); while (Date.now() - t < 20000 && jr2.running().some(x => x.id === id)) await sleep(50); await sleep(150); };
    W('slow.txt', ''); W('fail.txt', 'TST0071'); const jb = jr2.create({ itemLabel: chain.label, screens: ['TST0071'], onFail: 'continue', autoAnswer: true });
    jr2.start(jb.id, '사용자', 'VMW 실행 단추'); await end(jb.id);
    chk('시작 주체: 사용자 단추 = job.start by, why · job.json startedBy', last(jb.id).by === '사용자' && last(jb.id).why === 'VMW 실행 단추' && saved(jb.id).by === '사용자' && !!saved(jb.id).at, JSON.stringify([last(jb.id), saved(jb.id)]));
    jr2.retryFailed(jb.id, '사용자', 'VMW 다시 실행 단추'); await end(jb.id); chk('시작 주체: 실패분 다시 실행', starts(jb.id).length === 2 && last(jb.id).by === '사용자' && last(jb.id).why === 'VMW 다시 실행 단추', JSON.stringify(last(jb.id)));
    jr2.restartFailed(jb.id, 'TST0071', '사용자', 'VMW 처음부터 다시 단추'); await end(jb.id); chk('시작 주체: 처음부터 다시', starts(jb.id).length === 3 && last(jb.id).by === '사용자' && last(jb.id).why === 'VMW 처음부터 다시 단추', JSON.stringify(last(jb.id)));
    jr2.requeueScreen('TST0071', '시험 원인 해결'); await end(jb.id); chk('시작 주체: VMO 재수행(by 기본값)', starts(jb.id).length === 4 && last(jb.id).by === 'VMO 재수행' && last(jb.id).why === '시험 원인 해결', JSON.stringify(last(jb.id)));
    W('.vibe/orch/stop_requests/b1.json', JSON.stringify({ screen: 'TST0071', action: 'rerun', by: '에이전트 대화', why: '시험' })); jr2.pollRequests(); await end(jb.id);
    chk('시작 주체: 요청 파일 rerun = 요청한 by', starts(jb.id).length === 5 && last(jb.id).by === '에이전트 대화' && saved(jb.id).by === '에이전트 대화', JSON.stringify([last(jb.id), R('.vibe/orch/stop_requests/b1.done.json')]));
    { const h = jr2.get(jb.id); h.status = 'paused'; h.pausedBy = 'orch'; h.pausedInc = 'INC1'; h.screens[0].status = 'wait'; } const nr = jr2.resumeOrch('INC1'); await end(jb.id);
    chk('시작 주체: 사건 해결 뒤 재개 = VMO 재개, 사건 ID', nr === 1 && starts(jb.id).length === 6 && last(jb.id).by === 'VMO 재개' && /INC1/.test(last(jb.id).why), JSON.stringify([nr, last(jb.id)]));
    W('fail.txt', ''); const jx = jr2.create({ itemLabel: chain.label, screens: ['TST0072'], onFail: 'continue', autoAnswer: true }); jr2.start(jx.id); await end(jx.id); chk('시작 주체 없이 시작 = by 빈 값(U48 이 잡음)', last(jx.id).by === '' && saved(jx.id).by === '', JSON.stringify(last(jx.id)));
    const sj = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const sr = fs.readFileSync(path.join(dir, 'job-runner.js'), 'utf8');
    const calls = sj.match(/jr\.(start|retryFailed|restartFailed|resumeFailed)\([^\n]{0,80}/g) || []; chk('VMW 시작 단추 5곳이 주체를 넘김', calls.length === 5 && calls.every(c => /'사용자'/.test(c)), calls.join(' / '));
    chk('job-runner 에 주체 없는 begin(h) 호출 없음', !/begin\(h\)/.test(sr)); }
  // 2026-12-01 R307(개선안 20261130154218_SELF_2): 실행 중 화면 규칙이 바뀌면 실행 중 화면 중지 + 건너뜀, 대기 화면 건너뜀, alias 새 ID 추가, 전체 건수 다시 셈
  { const qf = path.join(vibeDir, 'quick.json'); const q0 = fs.readFileSync(qf, 'utf8'); const q = JSON.parse(q0); q.groups[0].items[0].subIds = true; fs.writeFileSync(qf, JSON.stringify(q));
    const h0 = JSON.parse(R('tools/Harness/harness.json')); W('tools/Harness/harness.json', JSON.stringify(Object.assign({}, h0, { orch: { jobPollMs: 200 } })));
    const rowsOf = a => ['id,rule,to,reason,decided_at,by', ...a, ''].join('\n');
    W('fail.txt', ''); W('slow.txt', 'TST0051'); fs.writeFileSync(path.join(root, 'order.txt'), '');
    const jr7 = jr2.create({ itemLabel: chain.label, screens: ['TST0051', 'TST0052', 'TST0053', 'TST0054'], onFail: 'continue', autoAnswer: false }); jr2.start(jr7.id);
    { const t1 = Date.now(); while (Date.now() - t1 < 10000 && jr2.get(jr7.id).screens[0].status !== 'run') await sleep(30); } await sleep(150);
    W('tools/Harness/rules/vmw_screen_rules.csv', rowsOf(['TST0051,exclude,,안 쓰는 메뉴,2026-12-01,사용자', 'TST0052,exclude,,안 쓰는 메뉴,2026-12-01,사용자', 'TST0053,alias,TST0055,바뀐 ID,2026-12-01,사용자']));
    { const t1 = Date.now(); while (Date.now() - t1 < 30000 && jr2.running().some(x => x.id === jr7.id)) await sleep(50); } await sleep(200);
    const z = jr2.get(jr7.id); const sz = jr2.summaryOf(z); const evz = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.job === jr7.id);
    chk('R307 실행 중 규칙 변경: 실행 중, 대기 화면 = 건너뜀, alias 새 ID 실행', st(z) === 'TST0051:skip TST0052:skip TST0053:skip TST0054:done TST0055:done' && R('order.txt').trim().split('\n').join() === 'TST0051,TST0054,TST0055', st(z) + ' / ' + R('order.txt').trim().split('\n').join());
    const sc = evz.filter(e => e.type === 'job.scope'); chk('R307 job.scope 1건(total 2, 뺀 화면 3, 추가 1) · summaryOf total 2, 제외 3', sc.length === 1 && sc[0].total === 2 && sc[0].removed.length === 3 && sc[0].added.join() === 'TST0055' && sz.total === 2 && sz.out === 3 && sz.counts.done === 2 && !sz.counts.skip, JSON.stringify([sc, sz]));
    chk('R307 실행 중 화면 끝 사건 out · 다시 실행 요청 = 안 함', evz.some(e => e.type === 'job.item.end' && e.screen === 'TST0051' && e.out === true && e.status === 'skip') && /대상에서 뺀 화면/.test(jr2.requeueScreen('TST0051', '시험').none || ''));
    fs.rmSync(path.join(root, 'tools/Harness/rules/vmw_screen_rules.csv')); W('slow.txt', ''); chk('R307 규칙이 사라져도 뺀 화면은 대기로 안 돌림', !!jr2.requeueScreen('TST0051', '시험').none && jr2.get(jr7.id).screens[0].status === 'skip');
    fs.writeFileSync(qf, q0); W('tools/Harness/harness.json', JSON.stringify(h0)); }
  // 2026-11-27 개선안 20261127114237_VISION: CheckList 1판 목표(checklistTargetMin) 대비 경과 표시 — 계산(webview-kit kitClTarget), VMW 카드(jobs.js clLine), Workbench 판(workbench.js paintCl)
  { const kit = require(path.join(dir, 'webview-kit.js')); const T0 = Date.parse('2026-11-27T10:00:00+09:00');
    const ov = kit.kitClTarget({ tgtMin: 30, startMs: T0, nowMs: T0 + 45 * 60000, steps: [{ name: 'CheckList 측정', sec: 1800 }, { name: '미검증 해소', sec: 600 }, { name: '문서 Excel', startMs: T0 + 40 * 60000 }] });
    chk('1판 목표: 45분 경과 / 목표 30분 = 넘음(over), 100%, 가장 오래 걸린 단계 = CheckList 측정 1800초', ov && ov.over === true && ov.min === 45 && ov.pct === 100 && ov.longest && ov.longest.name === 'CheckList 측정' && ov.longest.sec === 1800, JSON.stringify(ov));
    const ok1 = kit.kitClTarget({ tgtMin: 30, startMs: T0, nowMs: T0 + 50 * 60000, endMs: T0 + 20 * 60000, steps: [] });
    chk('1판 목표: 1판 끝(첫 문서 단계 끝) 20분 = 목표 안, 67%(뒤 경과는 1판에 넣지 않음)', ok1 && ok1.over === false && ok1.min === 20 && ok1.pct === 67, JSON.stringify(ok1));
    chk('1판 목표: 시작 시각 없음 = 표시 안 함(null)', kit.kitClTarget({ tgtMin: 30, startMs: 0 }) === null);
    chk('1판 끝 판정 단계 이름 = 문서, Excel, docs', kit.kitClDocStep('문서 Excel') && kit.kitClDocStep('S3.xlsx docs') && !kit.kitClDocStep('CheckList 재검증 1회'));
    const js = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('VMW 카드 clLine + 목표 = harness.json orch.checklistTargetMin(cfg clTargetMin) · Workbench 판 paintCl + CL_TGT', /function clLine\(s,j\)/.test(js) && /clTargetMin: clTargetMin\(p\)/.test(js) && /\+clLine\(s,j\)\+/.test(js) && /function paintCl\(f\)/.test(wb) && /const CL_TGT=\$\{clTargetMinWb\(p\)\}/.test(wb) && /checklistTargetMin/.test(js) && /checklistTargetMin/.test(wb));
    // VMW 카드 그림: 목표 넘은 CheckList 화면 카드 = 경고 클래스(over) + 가장 오래 걸린 단계 이름 · CheckList 아닌 업무 = 표시 없음
    const vm = require('vm'); const m = js.match(/function clLine\(s,j\)\{[\s\S]*?<\/div><\/div>'; \}/);
    const ctx = vm.createContext({ KO: true, CFG: { clTargetMin: 30 }, Date, String, Math, Number, esc: s => String(s), sec: n => Math.round(n) + '초' });
    vm.runInContext(kit.script(['cl']) + '\n' + (m ? m[0] : ''), ctx);
    const scr = { status: 'run', startedAt: new Date(Date.now() - 50 * 60000).toISOString(), flow: { steps: [{ name: 'CheckList 측정', st: 'ok', sec: 2400 }, { name: '미검증 해소', st: 'run', start: new Date(Date.now() - 5 * 60000).toISOString() }] } };
    const h1 = m ? vm.runInContext('clLine(S,J)', Object.assign(ctx, { S: scr, J: { itemLabel: '🔎 CheckList 전체기능 재점검' } })) : '';
    chk('VMW 카드: 목표 넘음 = class over, "1판 목표 30분 중 50분", 가장 오래 걸린 단계 CheckList 측정', /class="clt over"/.test(h1) && /1판 목표 30분 중 50분/.test(h1) && /가장 오래: CheckList 측정 2400초/.test(h1), h1.slice(0, 200));
    const h2 = m ? vm.runInContext('clLine(S,J)', Object.assign(ctx, { J: { itemLabel: '📘 사용자 매뉴얼' } })) : 'x';
    chk('VMW 카드: CheckList 아닌 업무 = 표시 없음', h2 === ''); }
  // R311(개선안 20261201212257_SELF): 입장 대기, 다른 곳에서 실행 중 시작 시각 waitAt 기록, 유지, 지우기
  // 개선안 20261217135729_SELF: workbench.js 의 jrm.start 호출마다 시작 주체(by) 인자를 넘김
  { const wbs = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const calls = wbs.match(/jrm\.start\([^)]*\)/g) || [];
    const noBy = calls.filter(c => !/^jrm\.start\([^,()]+,\s*\S/.test(c));
    chk('workbench.js jrm.start 호출 ' + calls.length + '곳 모두 주체 인자 있음', calls.length > 0 && noBy.length === 0, noBy.join(' | ')); }
  { const s = { id: 'TST0009', status: 'wait', summary: '' };
    jr.setWait(s, 'admit', '부하 기준 초과'); const w1 = s.waitAt;
    chk('waitAt 기록: wait → admit 때 시각을 남김', s.status === 'admit' && s.summary === '부하 기준 초과' && !!w1, JSON.stringify(s));
    await sleep(1100); jr.setWait(s, 'admit', '시작 간격 대기');
    chk('waitAt 유지: 사유만 바뀌면 처음 시각 그대로', s.waitAt === w1 && s.summary === '시작 간격 대기', JSON.stringify(s));
    jr.setWait(s, 'busy', '같은 화면이 다른 곳에서 실행 중. 끝나면 실행');
    chk('waitAt 새로 기록: admit → busy 로 바뀌면 그때 시각', s.status === 'busy' && !!s.waitAt && s.waitAt !== w1, JSON.stringify(s));
    jr.clearWait(s); chk('waitAt 지우기', !('waitAt' in s), JSON.stringify(s));
    const src = fs.readFileSync(path.join(dir, 'job-runner.js'), 'utf8');
    chk('waitAt 지우는 곳: 실행 시작, 대기 복귀, 다시 불러오기, 중지', /s\.status = 'run'; clearWait\(s\)/.test(src) && /s\.status = 'wait'; s\.summary = ''; clearWait\(s\); dirty = true/.test(src) && /next\.status = 'wait'; next\.summary = ''; clearWait\(next\)/.test(src) && /s\.status = 'wait'; s\.summary = ''; clearWait\(s\); \}/.test(src) && /s\.status = st \? 'cancel' : 'wait'; clearWait\(s\)/.test(src) && /s\.status = 'wait'; clearWait\(s\); s\.step = ''/.test(src));
    chk('waitAt 남기는 곳: busy, admit 전환은 setWait', /setWait\(s, 'busy'/.test(src) && /setWait\(next, 'admit', why\)/.test(src));
    chk('clearWait, setWait 가 Workbench 표시 갱신(wbRunChanged) 호출', /function setWait\(s, st, why\) \{[^\n]*wbRunChanged\(s\.id\)/.test(src) && /function clearWait\(s\) \{[^\n]*wbRunChanged\(s\.id\)/.test(src)); } // 개선안 20261204190219_SELF
  // 개선안 20261203133837_SELF: AS-IS 없는 프로젝트(vibe/project.json asis false)의 AS-IS 항목 = 건너뜀, 요약 '해당없음, AS-IS 없음', SUMMARY.md 결과 '해당없음'
  { const qf = path.join(vibeDir, 'quick.json'); const q0 = fs.readFileSync(qf, 'utf8'); const q = JSON.parse(q0);
    const asisItem = { label: '🧭 AS-IS 실측 시험', kind: 'chain', chainId: 'asislive', batch: true, steps: [{ task: 'T.doc', title: '1. 실측' }] }; q.groups[0].items.push(asisItem); fs.writeFileSync(qf, JSON.stringify(q));
    const pjf = W('vibe/project.json', JSON.stringify({ id: 'TST', layout: 'legacy-in-repo', kind: 'conversion', asis: false }));
    W('fail.txt', ''); W('slow.txt', ''); fs.writeFileSync(path.join(root, 'order.txt'), '');
    const jn = jr2.create({ itemLabel: asisItem.label, screens: ['TST0061', 'TST0062'], onFail: 'continue', autoAnswer: true }); jr2.start(jn.id);
    { const t1 = Date.now(); while (Date.now() - t1 < 20000 && /^(running|pausing)$/.test(jr2.get(jn.id).status)) await sleep(50); } await sleep(200);
    const n = jr2.get(jn.id); const sn = R(`.vibe/jobs/${jn.id}/SUMMARY.md`);
    chk('AS-IS 없음: 화면 = 건너뜀, 요약 해당없음, AS-IS 없음, 실행 안 함', st(n) === 'TST0061:skip TST0062:skip' && n.screens.every(s => s.na === 'asis' && s.summary === '해당없음, AS-IS 없음' && !s.why) && R('order.txt').trim() === '', st(n) + ' ' + JSON.stringify(n.screens.map(s => [s.na, s.summary, s.why])));
    chk('AS-IS 없음: SUMMARY.md 결과 열 = 해당없음 2행, 요약 해당없음, AS-IS 없음', (sn.match(/^\| \d+ \| TST006\d \| 해당없음 \| \d+ \| 해당없음, AS-IS 없음 \|/gm) || []).length === 2, sn.split('\n').filter(l => /TST006/.test(l)).join(' / '));
    fs.rmSync(pjf); fs.writeFileSync(qf, q0);
    chk('다시 실행 시작 때 해당없음 표시(s.na) 지움', /s\.verdict = null; delete s\.na;/.test(fs.readFileSync(path.join(dir, 'job-runner.js'), 'utf8')));
    const jr8 = jr2.create({ itemLabel: chain.label, screens: ['TST0063'], onFail: 'continue', autoAnswer: true }); jr2.start(jr8.id);
    { const t1 = Date.now(); while (Date.now() - t1 < 20000 && /^(running|pausing)$/.test(jr2.get(jr8.id).status)) await sleep(50); } await sleep(200);
    const m8 = jr2.get(jr8.id); chk('AS-IS 있는 프로젝트(project.json 없음) = 종전대로 실행, na 표시 없음', st(m8) === 'TST0063:done' && !('na' in m8.screens[0]), st(m8)); }
  // 개선안 20261213170901_SELF(R589): 화면 1개 실행 시간 상한. 보류(holdMin) 뒤 다음 화면 진행, SKIP(skipMin), 이어서 실행으로 품
  { const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr2.get(id); if (!/^(running|pausing)$/.test(j.status)) { await sleep(150); return jr2.get(id); } await sleep(100); } return jr2.get(id); };
    const h0 = JSON.parse(R('tools/Harness/harness.json'));
    chk('R589 기본 상한 = 보류 30분, SKIP 120분', jr2.loadCfg().holdMin === 30 && jr2.loadCfg().skipMin === 120, JSON.stringify({ h: jr2.loadCfg().holdMin, s: jr2.loadCfg().skipMin }));
    W('tools/Harness/harness.json', JSON.stringify(Object.assign({}, h0, { orch: { jobPollMs: 200, jobItemHoldMin: 0.05, jobItemSkipMin: 0 } })));
    W('fail.txt', ''); W('slow.txt', ''); W('slow2.txt', 'TST0081 TST0083'); fs.writeFileSync(path.join(root, 'order.txt'), '');
    const js = jr2.create({ itemLabel: chain.label, screens: ['TST0081', 'TST0082'], onFail: 'stop', autoAnswer: true }); jr2.start(js.id); const rs = await waitEnd(js.id);
    const s81 = rs.screens.find(s => s.id === 'TST0081'); const s82 = rs.screens.find(s => s.id === 'TST0082');
    chk('R589 상한 넘은 화면 = 보류(실패 아님), 다음 화면 계속 진행', s81.status === 'hold' && s81.slow && s81.slow.kind === 'hold' && s82.status === 'done' && rs.status === 'done', st(rs) + ' ' + JSON.stringify(s81.slow));
    chk('R589 요약 = 시간 초과 보류, 걸린 시간', /^시간 초과 보류: 이번 실행 \d+초, 누계 \d+초\(기준 0\.05분\)/.test(s81.summary), s81.summary);
    const sm = jr2.summaryOf(rs).counts; chk('R589 보류를 완료, 사람 확인으로 세지 않음(slowhold)', sm.slowhold === 1 && !sm.hold && sm.done === 1, JSON.stringify(sm));
    const md = R(`.vibe/jobs/${js.id}/SUMMARY.md`); chk('R589 SUMMARY.md 시간 초과 보류 목록 + 결과 열', /## 시간 초과 보류 목록\n- TST0081: 보류, 이번 실행 \d+초/.test(md) && /\| TST0081 \| 시간 초과 보류 \|/.test(md), md.slice(0, 400));
    const ev = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)); chk('R589 job.item.slow 사건 기록', ev.some(e => e.kind === 'job.item.slow' || e.type === 'job.item.slow' || JSON.stringify(e).includes('job.item.slow')));
    W('tools/Harness/harness.json', JSON.stringify(Object.assign({}, h0, { orch: { jobPollMs: 200, jobItemHoldMin: 0, jobItemSkipMin: 0 } })));
    const rr = jr2.resumeFailed('TST0081', { job: js.id, by: '사용자' }); const rs2 = await waitEnd(js.id); const t81 = rs2.screens.find(s => s.id === 'TST0081');
    chk('R589 이어서 실행으로 보류 화면을 품(상한 0 = 끔)', rr && rr.job === js.id && rr.slow === 'hold' && t81.status === 'done' && !t81.slow && t81.slowSec > 0, JSON.stringify(rr) + ' ' + st(rs2));
    W('tools/Harness/harness.json', JSON.stringify(Object.assign({}, h0, { orch: { jobPollMs: 200, jobItemHoldMin: 0, jobItemSkipMin: 0.05 } })));
    W('slow.txt', ''); const jk = jr2.create({ itemLabel: chain.label, screens: ['TST0083'], onFail: 'continue', autoAnswer: true }); jr2.start(jk.id); const rk = await waitEnd(jk.id); const s83 = rk.screens[0];
    chk('R589 누계가 SKIP 기준을 넘으면 SKIP', s83.status === 'skip' && s83.slow && s83.slow.kind === 'skip' && /^시간 초과 SKIP/.test(s83.summary) && jr2.summaryOf(rk).counts.slowskip === 1, st(rk) + ' ' + s83.summary);
    W('slow.txt', ''); W('slow2.txt', ''); W('tools/Harness/harness.json', JSON.stringify(h0)); }
  // 개선안 20261217064624_SELF: 작업 2개 중 1개 중지 = proc-registry killAll 을 그 작업 ID 로만 부름, 다른 작업은 끝까지
  { const pr = require(path.join(dir, 'proc-registry')); const kaOrig = pr.killAll; const calls = []; pr.killAll = o => { calls.push(o); return []; };
    try {
      W('slow.txt', 'TST0091 TST0092'); fs.writeFileSync(path.join(root, 'order.txt'), '');
      const ja = jr2.create({ itemLabel: chain.label, screens: ['TST0091'], onFail: 'continue', autoAnswer: true }); const jb2 = jr2.create({ itemLabel: chain.label, screens: ['TST0092'], onFail: 'continue', autoAnswer: true });
      jr2.start(ja.id, '사용자', '시험'); jr2.start(jb2.id, '사용자', '시험'); await sleep(500);
      chk('작업 2개 중 1개 중지 요청', jr2.stop(ja.id) === true);
      const wait2 = async id => { const t0 = Date.now(); while (Date.now() - t0 < 40000) { const j = jr2.get(id); if (!/^(running|pausing)$/.test(j.status)) return j; await sleep(100); } return jr2.get(id); }; // waitEnd 는 옛 모듈 jr 로 읽어 실행 중 작업을 중단으로 봄(job-runner.js:194)
      const ra = await wait2(ja.id); const rb = await wait2(jb2.id);
      chk('중지 = killAll({ job: 중지한 작업 ID, why: job.stop }) 1번, 다른 작업 ID 로는 부르지 않음', calls.length === 1 && calls[0].job === ja.id && calls[0].why === 'job.stop' && !calls.some(c => c.job === jb2.id || !c.job), JSON.stringify(calls));
      chk('중지한 작업만 stopped, 다른 작업 완료', ra.status === 'stopped' && rb.status === 'done' && rb.screens[0].status === 'done', st(ra) + ' ' + ra.status + ' / ' + st(rb) + ' ' + rb.status);
    } finally { pr.killAll = kaOrig; W('slow.txt', ''); } }
  await sleep(600); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
