// chain-runner.js 시험 — 임시 폴더에서 workbench.js 의 실제 체인 실행기(_runChain)를 창 없이 돌린다(가짜 vscode · 가짜 claude · node 작업).
//   사용: node test/t_chain_runner.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const toasts = [];
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: (t2, k2) => (...a) => { if (/^show/.test(String(k2))) toasts.push(`${String(k2)}: ${a[0]}`); return Promise.resolve(undefined); } });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  if (k === 'ViewColumn') return { Active: 1, Beside: 2 };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chain-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
W('.vibe/quick.json', JSON.stringify({ groups: [] }));
const okJs = W('tools/t/ok.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const d=path.join(process.cwd(),'out');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,id+'.txt'),'made');console.log('[INFO] made '+id);");
const badJs = W('tools/t/bad.js', "console.log('[FAIL] 선행 자료 없음: files.csv');process.exit(6);");
const fake = W('.vibe/fake_claude.js', `
const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const out=o=>console.log(JSON.stringify(o));fs.appendFileSync(path.join('.vibe','calls.txt'),'call\\n');fs.appendFileSync(path.join('.vibe','seq.txt'),'claude\\n');fs.appendFileSync(path.join('.vibe','prompts.txt'),inp);
 out({type:'system',subtype:'init',session_id:'s1'});out({type:'assistant',message:{content:[{type:'text',text:'보완 완료'}]}});
 out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0.01,session_id:'s1'});}
`);
const fakeCmd = W('.vibe/fake_claude.cmd', `@node "${fake}" %*\r\n`);
const gateJs = W('tools/t/gate.js', "const fs=require('fs'),path=require('path');const V=f=>path.join('.vibe',f);const rd=(f,d)=>{try{return fs.readFileSync(V(f),'utf8').trim();}catch{return d;}};fs.appendFileSync(V('seq.txt'),'gate\\n');const n=Number(rd('gate_n.txt','0'));fs.writeFileSync(V('gate_n.txt'),String(n+1));const bad=n<Number(rd('gate_block.txt','0'));const id=process.argv[3];const d=path.join('Doc','gen',id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'CHECK.result.json'),JSON.stringify({final:true,verdict:bad?'fail':'pass',issues:bad?[{id:'B99',msg:'막힘 시험 항목',where:'a.tsx:3'}]:[]}));process.exit(bad?2:fs.existsSync(process.argv[2])?0:9);");
const verJs = W('tools/t/verify.js', "require('fs').appendFileSync(require('path').join('.vibe','seq.txt'),'verify\\n');");
const tasks = {
  'S5.finalId': { id: 'S5.finalId', title: '화면 최종 게이트', kind: 'node', script: gateJs, args: ['${input:dir}', '${input:id}'], cwd: root },
  'S8.verify': { id: 'S8.verify', title: 'CheckList', kind: 'node', script: verJs, args: [], cwd: root },
  'T.ok': { id: 'T.ok', title: '산출물 만들기', kind: 'node', script: okJs, args: ['${input:id}'], cwd: root },
  'T.bad': { id: 'T.bad', title: '실패하는 작업', kind: 'node', script: badJs, args: [], cwd: root },
};
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: fakeCmd, claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const records = [];
const api = {
  ctx: { workspaceState: { get: () => { throw new Error('창 없는 실행기가 workspaceState 를 읽음'); }, update: () => { throw new Error('창 없는 실행기가 workspaceState 를 씀'); } }, extensionPath: dir },
  paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''),
  openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}),
  runTaskById: async () => 0, record: (k, note) => records.push(`${k}: ${note}`), afterTask: () => { },
};
const { ChainRunner } = require(path.join(dir, 'chain-runner'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const events = () => { try { return R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } };
const calls = () => { try { return R('.vibe/calls.txt').trim().split('\n').length; } catch { return 0; } };
(async () => {
  chk('지원 종류 판별', ChainRunner.supports({ kind: 'chain' }) && ChainRunner.supports({ kind: 'task' }) && ChainRunner.supports({ kind: 'claude', flow: [{}] }) && !ChainRunner.supports({ kind: 'claude' }) && !ChainRunner.supports({ kind: 'terminal' }));
  // 1) 체인: 스크립트 → Claude → 승인 필요 단계(답 없음 = 건너뜀) → 앞 단계가 건너뜀이면 실행 안 함
  const chain = { kind: 'chain', label: '시험 체인', chainId: 'tchain', steps: [
    { task: 'T.ok', title: '1. 산출물', verify: { type: 'fileExists', fresh: true, file: '${root}/out/${id}.txt' } },
    { claude: '화면 ${id} 보완', title: '2. Claude 보완' },
    { task: 'T.ok', title: '3. 승인 뒤 재수행', askUser: '다시 수행할까요?', askYes: '실행' },
    { task: 'T.ok', title: '4. 재분류', ifPrevRan: true },
  ] };
  const logs = [], steps = [], notes = [];
  const r1 = new ChainRunner(api, { id: 'tst0001', jobId: 'J1', autoAnswer: false, onLog: t => logs.push(t), onStep: s => steps.push(s), onNote: t => notes.push(t) });
  const a = await r1.run(chain);
  chk('체인 완료(OK)', a.ok && a.status === 'OK', JSON.stringify({ status: a.status, summary: a.summary }).slice(0, 200));
  chk('단계 결과 OK·OK·SKIP·SKIP', a.steps.map(s => s.status).join(',') === 'OK,OK,SKIP,SKIP', a.steps.map(s => s.status).join(','));
  chk('실행 주체 요약', /Script 1단계 · AI Agent 1회/.test(a.actorNote || ''), a.actorNote);
  chk('산출물 · FULLRUN.md', R('out/TST0001.txt') === 'made' && /시험 체인/.test(R('Doc/gen/TST0001/FULLRUN.md')) && a.md.replace(/\\/g, '/') === 'Doc/gen/TST0001/FULLRUN.md');
  chk('Claude 1회 호출', calls() === 1);
  chk('출력 대상으로 로그·단계 전달', logs.some(t => /made TST0001/.test(t)) && steps.some(s => s.kind === 'start' && s.steps.length === 2) && steps.filter(s => s.kind === 'step' && s.status === 'OK').length === 2 && steps.some(s => s.kind === 'end' && s.ok), `${logs.length}줄 · 단계 메시지 ${steps.length}`);
  chk('알림 창 없음(quiet)', toasts.length === 0, toasts.join(' | ').slice(0, 200));
  const ev = events();
  const cs = ev.find(e => e.type === 'chain.start'), ce = ev.find(e => e.type === 'chain.end');
  chk('사건 기록: 체인 시작·끝에 작업 번호·실행기 이름', cs && cs.job === 'J1' && /^job\d+$/.test(String(cs.wb)) && ce && ce.ok === true && ce.claudeRan === 1 && ce.scriptRan === 1, JSON.stringify(ce && { ok: ce.ok, claudeRan: ce.claudeRan, scriptRan: ce.scriptRan, job: ce.job, wb: ce.wb }));
  r1.dispose();
  // 2) 승인 답 = 예 → 3·4 단계도 실행
  const r2 = new ChainRunner(api, { id: 'TST0002', autoAnswer: true });
  const b = await r2.run(chain);
  chk('승인 답 예 = 4단계 모두 실행', b.ok && b.steps.map(s => s.status).join(',') === 'OK,OK,OK,OK', b.steps.map(s => s.status).join(','));
  r2.dispose();
  // 3) 실패 체인: 원인 줄이 결과에 남고 뒤 단계는 실행 안 함
  const r3 = new ChainRunner(api, { id: 'TST0003' });
  const c = await r3.run({ kind: 'chain', label: '실패 체인', chainId: 'tfail', steps: [{ task: 'T.bad', title: '1. 실패' }, { task: 'T.ok', title: '2. 뒤 단계' }] });
  chk('실패 체인 → FAIL · 원인 줄', !c.ok && c.status === 'FAIL' && c.fail.no === 1 && /선행 자료 없음/.test(c.fail.why) && c.steps[1].status === 'NOT_RUN' && !fs.existsSync(path.join(root, 'out', 'TST0003.txt')), JSON.stringify(c.fail).slice(0, 200));
  r3.dispose();
  // 4) 작업(task) 단독 · 5) flow 가 있는 Claude 메뉴 · 6) 지원하지 않는 종류
  const r4 = new ChainRunner(api, { id: 'TST0004' });
  const d = await r4.run({ kind: 'task', label: '작업 단독', task: 'T.ok' }); chk('작업 단독 실행', d.ok && d.status === 'OK' && d.code === 0 && fs.existsSync(path.join(root, 'out', 'TST0004.txt')));
  const e = await r4.run({ kind: 'task', label: '실패 작업', task: 'T.bad' }); chk('작업 실패 = FAIL · 원인', !e.ok && e.status === 'FAIL' && e.code === 6 && /선행 자료 없음/.test(e.summary), e.summary);
  const f = await r4.run({ kind: 'claude', label: 'flow 메뉴', flowId: 'tflow', flow: [{ task: 'T.ok', title: '분류' }] }); chk('flow 가 있는 Claude 메뉴 = 체인으로 실행', f.ok && f.steps.length === 1);
  const g = await r4.run({ kind: 'terminal', label: '서버' }); chk('지원하지 않는 종류', g.status === 'UNSUPPORTED');
  r4.dispose();
  // 7) 화면 2개 동시 실행(실행기 2개) — 서로 섞이지 않는다
  const r5 = new ChainRunner(api, { id: 'TST0005' }), r6 = new ChainRunner(api, { id: 'TST0006' });
  const [h, i] = await Promise.all([r5.run(chain), r6.run(chain)]);
  chk('실행기 2개 동시 실행', h.ok && i.ok && R('out/TST0005.txt') === 'made' && R('out/TST0006.txt') === 'made' && /TST0005/.test(R('Doc/gen/TST0005/FULLRUN.md')) && /TST0006/.test(R('Doc/gen/TST0006/FULLRUN.md')));
  r5.dispose(); r6.dispose();
  // 9) 개선안 20261129140132_VISION: 보완 단계 게이트(st.gate)
  const seq = () => { try { return R('.vibe/seq.txt').trim().split('\n'); } catch { return []; } };
  const prompts = () => { try { return R('.vibe/prompts.txt'); } catch { return ''; } };
  const resetG = () => { for (const f of ['.vibe/seq.txt', '.vibe/prompts.txt', '.vibe/gate_n.txt']) try { fs.unlinkSync(path.join(root, f)); } catch { } };
  const mode = s => W('tools/Harness/harness.json', JSON.stringify({ repairScope: s, llmReview: false }));
  const gateChain = { kind: 'chain', label: '게이트 체인', chainId: 'tgate', steps: [{ claude: '화면 ${id} 보완 지시', title: '오류분 자동 보완', gate: { task: 'S5.finalId', rounds: 2 } }, { task: 'S8.verify', title: 'CheckList 재판정' }] };
  const runG = async id => { resetG(); W(`nscm-fe/features/x/src/pages/${id.toLowerCase()}/__asis-mapping__.md`, `# ${id}\n`); const r = new ChainRunner(api, { id }); const o = await r.run(gateChain); r.dispose(); return o; };
  mode('DB_FE'); W('.vibe/gate_block.txt', '0');
  const g1 = await runG('TST0011');
  chk('자동 보완 뒤 게이트가 S8.verify 앞', g1.ok && seq().join(',') === 'claude,gate,verify' && g1.steps.map(s => s.status).join(',') === 'OK,OK' && /통과/.test(g1.steps[0].note), `${seq().join(',')} / ${g1.steps[0].note}`);
  mode('DB_ONLY');
  const g2 = await runG('TST0012');
  chk('DB_ONLY = 게이트 건너뜀, 건너뜀 기록, 재판정은 진행', g2.ok && seq().join(',') === 'claude,verify' && /게이트 건너뜀\(DB MODE\)/.test(g2.steps[0].note), `${seq().join(',')} / ${g2.steps[0].note}`);
  mode('DB_FE'); W('.vibe/gate_block.txt', '1');
  const g3 = await runG('TST0013');
  chk('게이트 실패 항목이 보완 입력으로 감(원래 보완 지시 포함), 다시 게이트 통과', g3.ok && seq().join(',') === 'claude,gate,claude,gate,verify' && /B99 막힘 시험 항목 @a\.tsx:3/.test(prompts()) && (prompts().match(/화면 TST0013 보완 지시/g) || []).length === 2 && g3.steps[0].status === 'OK', seq().join(','));
  W('.vibe/gate_block.txt', '9');
  const g4 = await runG('TST0014');
  chk('보완 2회 뒤에도 막히면 경고로 남기고 재판정 진행', seq().join(',') === 'claude,gate,claude,gate,claude,gate,verify' && g4.ok && g4.steps.map(s => s.status).join(',') === 'WARN,OK' && /막힘 1건/.test(g4.steps[0].note), `${seq().join(',')} / ${g4.steps[0].note}`);
  resetG(); const rn = new ChainRunner(api, { id: 'TST0015' }); const g5 = await rn.run(gateChain); rn.dispose();
  chk('페이지 폴더 없음 = 통과로 보지 않고 미판정 경고, 재판정 진행', seq().join(',') === 'claude,verify' && g5.steps[0].status === 'WARN' && /미판정\(페이지 폴더 없음\)/.test(g5.steps[0].note), `${seq().join(',')} / ${g5.steps[0].note}`);
  const qj = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8').replace(/^﻿/, '')); const af = qj.groups.flatMap(x => x.items).find(x => x.chainId === 'autofix-full'); const gi = af.steps.findIndex(s => s.gate && s.gate.task === 'S5.finalId');
  chk('quick.json 자동보완 체인: 게이트 있는 보완 단계 바로 뒤 = S8.verify', gi >= 0 && !!af.steps[gi].claudeOf && af.steps[gi + 1].task === 'S8.verify', `${gi}`);
  // 2026-12-03 R336: AS-IS 없는 프로젝트는 AS-IS 단계와 체인을 '해당없음, AS-IS 없음'으로 건너뜀
  {
    const cr = require(path.join(dir, 'chain-runner'));
    chk('AS-IS 유무: project.json 없음 = 있음(종전)', cr.projectHasAsis(root) === true);
    const pjf = W('vibe/project.json', JSON.stringify({ id: 'NEW', kind: 'new', paths: { fe: 'fe' } }));
    chk('AS-IS 유무: asisSrc, asisLang, conversion 없음 = 없음', cr.projectHasAsis(root) === false);
    W('vibe/project.json', JSON.stringify({ id: 'C', kind: 'conversion', asis: false, paths: { asisSrc: 'GSCM' } }));
    chk('AS-IS 유무: asis false 가 우선', cr.projectHasAsis(root) === false);
    W('vibe/project.json', JSON.stringify({ id: 'C', paths: { asisSrc: 'GSCM' } }));
    chk('AS-IS 유무: asisSrc 있음 = 있음', cr.projectHasAsis(root) === true);
    W('vibe/project.json', '{ 깨짐');
    chk('AS-IS 유무: project.json 구문 오류 = 있음(종전)', cr.projectHasAsis(root) === true);
    W('vibe/project.json', JSON.stringify({ id: 'NEW', asis: false }));
    const before = calls(); const notes = [];
    const rA = await new ChainRunner(api, { id: 'TST0020', onNote: t => notes.push(t) }).run({ kind: 'chain', label: '🎥 AS-IS 실측', chainId: 'asislive', steps: [{ task: 'T.bad', title: '런처 실측' }] });
    chk('AS-IS 없음: asislive 체인 = 해당없음, 실행 안 함', rA.status === 'BLOCKED' && rA.ok === true && rA.na === 'asis' && rA.summary === cr.ASIS_NA && calls() === before && notes.some(n => n.includes(cr.ASIS_NA)), JSON.stringify(rA));
    const rT = await new ChainRunner(api, { id: 'TST0021' }).run({ kind: 'task', label: 'AS-IS 파싱', task: 'T.bad', requiresAsis: true });
    chk('AS-IS 없음: requiresAsis 작업 = 해당없음', rT.status === 'BLOCKED' && rT.na === 'asis', JSON.stringify(rT));
    const notes2 = [];
    const rS = await new ChainRunner(api, { id: 'TST0022', onNote: t => notes2.push(t) }).run({ kind: 'chain', label: '섞인 체인', chainId: 'tmix', steps: [{ task: 'T.bad', title: 'AS-IS 대조', requiresAsis: true }, { task: 'T.ok', title: 'TO-BE 산출물' }] });
    chk('AS-IS 없음: requiresAsis 단계만 빼고 나머지 실행', rS.status === 'OK' && (rS.steps || []).length === 1 && fs.existsSync(path.join(root, 'out', 'TST0022.txt')) && notes2.some(n => n.includes('AS-IS 대조')), JSON.stringify({ status: rS.status, n: (rS.steps || []).length, notes2 }));
    const rO = await new ChainRunner(api, { id: 'TST0023' }).run({ kind: 'chain', label: '전부 AS-IS', chainId: 'tall', steps: [{ task: 'T.bad', title: 'AS-IS 파싱', requiresAsis: true }] });
    chk('AS-IS 없음: 단계가 전부 AS-IS = 해당없음', rO.status === 'BLOCKED' && rO.na === 'asis' && (rO.skipped || []).length === 1, JSON.stringify(rO));
    W('vibe/project.json', JSON.stringify({ id: 'C', asis: true }));
    const rY = await new ChainRunner(api, { id: 'TST0024' }).run({ kind: 'chain', label: '섞인 체인', chainId: 'tmix2', steps: [{ task: 'T.ok', title: 'AS-IS 대조', requiresAsis: true }, { task: 'T.ok', title: 'TO-BE 산출물' }] });
    chk('AS-IS 있음: requiresAsis 단계도 실행', rY.status === 'OK' && (rY.steps || []).length === 2, JSON.stringify({ status: rY.status, n: (rY.steps || []).length }));
    try { fs.rmSync(pjf); } catch { }
  }
  await new Promise(r => setTimeout(r, 700));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
