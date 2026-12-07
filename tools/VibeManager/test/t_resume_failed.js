// 개선안 20261202043220_VISION 시험: 스크립트 단계 실패로 끝난 체인 = 진행 기록 failed 로 남김 · 이어서 실행 = 실패 단계부터(앞 단계 결과 사용)
//   반복 2회차 실패 포함 · 체인 정의(sig)가 다르면 거절 · 사용자 중지 = 기록 없음 · 자동 재개 목록 제외 · 재수행 한도 · VMW 이어서 실행(resumeFailed, stop_requests action resume)
//   사용: node test/t_resume_failed.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  if (k === 'ViewColumn') return { Active: 1, Beside: 2 };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rfail-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
const cntJs = W('tools/t/cnt.js', "const fs=require('fs'),path=require('path');const k=process.argv[2];const f=path.join(process.cwd(),'out','cnt_'+k+'.txt');fs.mkdirSync(path.dirname(f),{recursive:true});fs.appendFileSync(f,'x');");
// 실패 단계: ok.flag 가 없으면 [FAIL] 후 exit 6
const gateJs = W('tools/t/gate.js', "const fs=require('fs'),path=require('path');const f=path.join(process.cwd(),'out','cnt_g.txt');fs.mkdirSync(path.dirname(f),{recursive:true});fs.appendFileSync(f,'x');if(!fs.existsSync(path.join(process.cwd(),'ok.flag'))){console.log('[FAIL] 미검증 해소 게이트 미통과: 남은 행 3건');process.exit(6);}");
// 반복 시작 자료: loop.json { n: 2 }
const initJs = W('tools/t/init.js', "const fs=require('fs'),path=require('path');const d=path.join(process.cwd(),'out');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'loop.json'),JSON.stringify({n:2}));fs.appendFileSync(path.join(d,'cnt_i.txt'),'x');");
// 반복 단계: n 이 1 일 때 ok.flag 가 없으면 쓰지 않고 실패(2회차 실패), 아니면 n-1 로 씀
const decJs = W('tools/t/dec.js', "const fs=require('fs'),path=require('path');const d=path.join(process.cwd(),'out');const f=path.join(d,'loop.json');const j=JSON.parse(fs.readFileSync(f,'utf8'));fs.appendFileSync(path.join(d,'cnt_d.txt'),'x');if(j.n===1&&!fs.existsSync(path.join(process.cwd(),'ok.flag'))){console.log('[FAIL] 2회차 실패');process.exit(7);}const t=Date.now();while(Date.now()-t<30){}fs.writeFileSync(f,JSON.stringify({n:j.n-1}));");
const slowJs = W('tools/t/slow.js', "setTimeout(()=>process.exit(0),8000);");
const tasks = {
  'T.c1': { id: 'T.c1', title: '1단계', kind: 'node', script: cntJs, args: ['a'], cwd: root },
  'T.gate': { id: 'T.gate', title: '게이트', kind: 'node', script: gateJs, args: [], cwd: root },
  'T.c3': { id: 'T.c3', title: '끝', kind: 'node', script: cntJs, args: ['c'], cwd: root },
  'T.init': { id: 'T.init', title: '반복 준비', kind: 'node', script: initJs, args: [], cwd: root },
  'T.dec': { id: 'T.dec', title: '반복', kind: 'node', script: decJs, args: [], cwd: root },
  'T.end': { id: 'T.end', title: '끝', kind: 'node', script: cntJs, args: ['e'], cwd: root },
  'T.slow': { id: 'T.slow', title: '오래 걸림', kind: 'node', script: slowJs, args: [], cwd: root },
};
const chain = { kind: 'chain', label: '실패 재개 시험', chainId: 'rfail', batch: true, steps: [{ task: 'T.c1', title: '1. 첫 단계' }, { task: 'T.gate', title: '2. 미검증 해소 게이트' }, { task: 'T.c3', title: '3. 끝 단계' }] };
const lchain = { kind: 'chain', label: '반복 실패 재개 시험', chainId: 'rloop', batch: true, loops: { g: { while: { file: '${root}/out/loop.json', key: 'n', gt: 0 }, max: 0 } }, steps: [{ task: 'T.init', title: '1. 준비' }, { task: 'T.dec', title: '2. 반복', loop: 'g' }, { task: 'T.end', title: '3. 끝' }] };
const schain = { kind: 'chain', label: '중지 시험', chainId: 'rstop', batch: true, steps: [{ task: 'T.c1', title: '1. 첫 단계' }, { task: 'T.slow', title: '2. 오래 걸림' }] };
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [chain, lchain, schain] }] }));
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
const { ChainRunner } = require(path.join(dir, 'chain-runner'));
const wbm = require(path.join(dir, 'workbench'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const events = () => { try { return R('.vibe/orch/events.jsonl').trim().split(/\r?\n/).map(l => JSON.parse(l)); } catch { return []; } };
const cnt = k => { try { return fs.readFileSync(path.join(root, 'out', `cnt_${k}.txt`), 'utf8').length; } catch { return 0; } };
const pd = path.join(vibeDir, 'orch', 'chain_progress');
const progOf = scr => { try { return fs.readdirSync(pd).filter(n => n.startsWith(scr.toUpperCase() + '_')); } catch { return []; } };
const run = (id, jobId, item, opts) => { const r = new ChainRunner(api, { id, jobId, autoAnswer: false, onLog: () => { }, onStep: () => { }, onNote: () => { } }); return { r, pr: r.run(item, opts) }; };
const clr = () => { try { fs.unlinkSync(path.join(root, 'ok.flag')); } catch { } };
(async () => {
  // ① 실패 → 기록 남음
  clr(); const a = run('rf0001', 'JF1', chain); const ra = await a.pr;
  chk('스크립트 단계 실패로 체인 끝(FAIL)', ra.status === 'FAIL', JSON.stringify({ s: ra.status, sum: ra.summary }));
  const fl = wbm.ledgerView(p, 'failed', 'JF1');
  chk('실패 → 기록 남음: failed 1건 · 2단계부터 · 1단계 결과 OK 보관 · state failed', fl.length === 1 && fl[0].resumeFrom === 2 && fl[0].state === 'failed' && !!fl[0].failedAt && fl[0].res.length === 1 && fl[0].res[0].status === 'OK' && fl[0].curName === '2. 미검증 해소 게이트', JSON.stringify(fl.map(x => ({ f: x.resumeFrom, s: x.state, res: x.res, n: x.curName }))));
  chk('실패 기록 = 주인 없음(ownerPid 0) · resumedFrom 빈 값 · 실패 원인 1줄', fl[0] && fl[0].ownerPid === 0 && fl[0].resumedFrom === '' && /게이트 미통과/.test(fl[0].failWhy || ''), JSON.stringify(fl[0] && { o: fl[0].ownerPid, w: fl[0].failWhy }));
  chk('자동 재개 목록 제외: resumable 기본 · vmw · wb · vmo 조회에 없음', !wbm.resumable(p).some(x => x.runId === fl[0].runId) && wbm.ledgerView(p, 'vmw', 'JF1').length === 0 && wbm.ledgerView(p, 'wb', 'RF0001').length === 0 && !wbm.ledgerView(p, 'vmo').some(x => x.runId === fl[0].runId));
  { const e = events().filter(x => x.type === 'progress.failed' && x.runId === fl[0].runId); chk('progress.failed 사건 1줄(2단계부터)', e.length === 1 && e[0].resumeFrom === 2 && e[0].job === 'JF1', JSON.stringify(e)); }
  chk('FULLRUN.md 다음 할 일 = 이어서 실행 버튼 안내', /이어서 실행\] 버튼으로 이 단계부터/.test(R('Doc/gen/RF0001/FULLRUN.md')));
  // ② sig 다름 = 거절
  { const ch2 = Object.assign({}, chain, { steps: chain.steps.concat([{ task: 'T.c3', title: '4. 새 단계' }]) }); const b = run('rf0001', 'JF1', ch2, { resume: fl[0] }); const rb = await b.pr;
    chk('sig 다름 = 거절(BLOCKED · 체인 정의 사유) · 기록 남음', rb.status === 'BLOCKED' && /체인 정의/.test(rb.summary || '') && wbm.ledgerView(p, 'failed', 'JF1').length === 1, JSON.stringify({ s: rb.status, sum: rb.summary })); }
  // ③ 재수행 한도
  { const b = run('rf0001', 'JF1', chain, { resume: Object.assign({}, fl[0], { resumeN: 2 }) }); const rb = await b.pr;
    chk('이어서 실행 횟수 2 = 재수행 한도 2 도달 → 거절', rb.status === 'BLOCKED' && /재수행 한도 2번/.test(rb.summary || ''), JSON.stringify({ s: rb.status, sum: rb.summary })); }
  // ④ 이어서 = 실패 단계부터, 앞 단계 결과 사용
  W('ok.flag', '1'); const gc0 = cnt('g');
  { const b = run('rf0001', 'JF1', chain, { resume: fl[0] }); const rb = await b.pr;
    chk('이어서 실행 완료(OK)', rb.status === 'OK', JSON.stringify({ s: rb.status, sum: rb.summary }));
    chk('이어서 = 실패 단계부터: 1단계 다시 안 돎(1회) · 게이트 1회 더 · 3단계 1회', cnt('a') === 1 && cnt('g') === gc0 + 1 && cnt('c') === 1, `a=${cnt('a')} g=${cnt('g')} c=${cnt('c')}`);
    chk('앞 단계 결과 사용: 1단계 = 이전 실행 결과(재개)', (rb.steps || [])[0] && rb.steps[0].status === 'OK' && /이전 실행 결과\(재개\)/.test(rb.steps[0].note || ''), JSON.stringify((rb.steps || [])[0]));
    const rs = events().filter(e => e.type === 'chain.resume' && e.resumedFrom === fl[0].runId).pop();
    chk('chain.resume 사건: 2단계부터 · 1단계 carried OK', rs && rs.resumeFrom === 2 && rs.carried.length === 1 && rs.carried[0].status === 'OK', JSON.stringify(rs && { f: rs.resumeFrom, c: rs.carried }));
    chk('이어서 실행 정상 종료 = 기록 없음', progOf('rf0001').length === 0, progOf('rf0001').join(',')); }
  // ⑤ 2회차 반복 포함
  clr();
  { const b = run('rf0002', 'JF2', lchain); const rb = await b.pr;
    const f2 = wbm.ledgerView(p, 'failed', 'JF2')[0];
    chk('반복 2회차 실패 → 기록: 3단계 위치(준비, 1회차 다음) · loopRounds g 3 · 앞 2단계 결과 OK', rb.status === 'FAIL' && f2 && f2.resumeFrom === 3 && f2.loopRounds && f2.loopRounds.g === 3 && f2.res.length === 2 && f2.res.every(x => x.status === 'OK'), JSON.stringify({ s: rb.status, f: f2 && f2.resumeFrom, lr: f2 && f2.loopRounds, res: f2 && f2.res }));
    W('ok.flag', '1'); const d0 = cnt('d');
    const c = run('rf0002', 'JF2', lchain, { resume: f2 }); const rc = await c.pr;
    chk('반복 2회차부터 이어서: 준비 다시 안 돎(1회) · 반복 단계 1회 더(2회차) · 3회차 반복 끝 · 끝 단계 1회 · OK', rc.status === 'OK' && cnt('i') === 1 && cnt('d') === d0 + 1 && cnt('e') === 1 && JSON.parse(R('out/loop.json')).n === 0, JSON.stringify({ s: rc.status, sum: rc.summary, i: cnt('i'), d: cnt('d'), e: cnt('e') }));
    const rs = events().filter(e => e.type === 'chain.resume' && e.resumedFrom === (f2 && f2.runId)).pop();
    chk('반복 재개 사건: 회차를 다시 펼쳐 전체 4단계 이상 · 3단계부터', rs && rs.steps >= 4 && rs.resumeFrom === 3, JSON.stringify(rs && { st: rs.steps, f: rs.resumeFrom })); }
  // ⑥ 사용자 중지 = 기록 없음
  { const b = run('rf0003', 'JF3', schain); setTimeout(() => b.r.stop(), 1500); await b.pr;
    chk('사용자 중지 = 기록 없음(failed, cut 모두 없음)', progOf('rf0003').length === 0 && wbm.ledgerView(p, 'failed', 'JF3').length === 0 && wbm.resumable(p, { screen: 'rf0003' }).length === 0, progOf('rf0003').join(',')); }
  // ⑦ VMW 업무 작업: 실패 화면 카드 표시 → resumeFailed(버튼) · stop_requests action resume
  clr();
  const jr = require(path.join(dir, 'job-runner')); jr.init(api);
  const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr.get(id); if (!/^(running|pausing)$/.test(j.status) && !j.screens.some(s => /^(run|admit)$/.test(s.status))) { await sleep(200); return jr.get(id); } await sleep(100); } return jr.get(id); };
  const ac0 = cnt('a');
  const j = jr.create({ itemLabel: chain.label, screens: ['RF0010'], onFail: 'continue' }); jr.start(j.id); let g = await waitEnd(j.id);
  const s0 = g.screens[0];
  chk('VMW: 화면 실패 · 카드 이어서 실행 정보(2단계 · 단계 이름 · 기록 시각 · 원인)', s0.status === 'fail' && s0.failResume && s0.failResume.from === 2 && s0.failResume.name === '2. 미검증 해소 게이트' && !!s0.failResume.at && /게이트 미통과/.test(s0.failResume.why) && s0.failResume.max === 2 && !s0.resume, JSON.stringify(s0.failResume));
  chk('VMW: job.json 에 failResume 저장 없음', JSON.parse(R(`.vibe/jobs/${j.id}/job.json`)).screens.every(s => !('failResume' in s)));
  W('ok.flag', '1');
  const rr = jr.resumeFailed('RF0010', { job: j.id, by: '시험' });
  chk('VMW [이어서 실행] = 시작', !rr.none && rr.from === 2, JSON.stringify(rr));
  g = await waitEnd(j.id);
  chk('VMW 이어서 실행 끝 = 완료 · 1단계 다시 안 돎 · 재수행 횟수 1', g.screens[0].status === 'done' && cnt('a') === ac0 + 1 && g.screens[0].healed === 1 && !g.screens[0].failResume, JSON.stringify({ st: g.screens[0].status, a: cnt('a') - ac0, h: g.screens[0].healed }));
  chk('VMW 로그에 실패 단계부터 이어서 실행 줄', /실패 단계부터 이어서 실행: 2\/3단계/.test(R(`.vibe/jobs/${j.id}/RF0010.log`)));
  // stop_requests action resume
  clr();
  const j2 = jr.create({ itemLabel: chain.label, screens: ['RF0011'], onFail: 'continue' }); jr.start(j2.id); await waitEnd(j2.id);
  W('ok.flag', '1');
  W('.vibe/orch/stop_requests/q1.json', JSON.stringify({ screen: 'RF0011', action: 'resume', by: '시험', why: '이어서 실행 요청' }));
  chk('stop_requests resume 요청 처리 1건', jr.pollRequests() === 1);
  const done = JSON.parse(R('.vibe/orch/stop_requests/q1.done.json'));
  chk('요청 결과 = 이어서 실행 시작(2단계부터)', !done.none && done.from === 2 && done.job === j2.id, JSON.stringify(done));
  g = await waitEnd(j2.id);
  chk('요청 이어서 실행 끝 = 완료', g.screens[0].status === 'done', g.screens[0].status + ' ' + g.screens[0].summary);
  W('.vibe/orch/stop_requests/q2.json', JSON.stringify({ screen: 'RF0099', action: 'resume', by: '시험' }));
  jr.pollRequests(); chk('실패 작업 없는 화면 resume = 안 함 사유', !!JSON.parse(R('.vibe/orch/stop_requests/q2.done.json')).none);
  // ⑧ VMW 카드 버튼(웹뷰 원문): 단계 이름이 든 이어서 버튼, 처음부터 다시, 기록 시각 설명, 처리기
  { const src = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
    chk('VMW 카드 버튼: 부터 이어서 · 처음부터 다시 · 기록 시각 설명 · button(키보드 초점)', /function frBox/.test(src) && /부터 이어서/.test(src) && /처음부터 다시/.test(src) && /실패 기록 '\+\(f\.at/.test(src) && /<button class="frb pri" data-fr="resume"/.test(src));
    chk("VMW 처리기: case 'resumeFail' → jr.resumeFailed · case 'restartFail' → jr.restartFailed", /case 'resumeFail':[^\n]*jr\.resumeFailed\(/.test(src) && /case 'restartFail':[^\n]*jr\.restartFailed\(/.test(src)); }
  jr.dispose();
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
