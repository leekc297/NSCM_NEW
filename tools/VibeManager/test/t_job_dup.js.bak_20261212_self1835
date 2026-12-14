// VMW 중복 실행 막기(2026-12-01 사용자) 시험: 임시 폴더에서 업무 1개를 화면 여러 개에 순차 실행(가짜 vscode · node 작업). 실제 Claude·서버 불필요
//   사용: node test/t_job_dup.js <VibeManager 폴더>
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
// 작업: 화면 ID 가 fail.txt 에 있으면 실패(exit 6), 아니면 산출물 생성. slow.txt 에 있으면 1.5초 걸림
const docJs = W('tools/t/doc.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const has=f=>{try{return fs.readFileSync(path.join(process.cwd(),f),'utf8').split(/\\s+/).includes(id)}catch{return false}};fs.appendFileSync(path.join(process.cwd(),'order.txt'),id+'\\n');if(has('fail.txt')){console.log('[FAIL] 분석 자료 없음: '+id);process.exit(6);}const go=()=>{const d=path.join(process.cwd(),'out');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,id+'.xlsx'),'doc');console.log('[INFO] 설계서 생성 '+id);};if(has('slow.txt'))setTimeout(go,1500);else go();");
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
  W('slow.txt', 'TST0001 TST0002'); const mk = (screens, o) => jr.create(Object.assign({ dedupe: true, itemLabel: chain.label, screens }, o));
  const j1 = mk(['TST0001']); jr.start(j1.id);
  let err = null; try { mk(['tst0001']); } catch (e) { err = e; }
  chk('같은 업무, 같은 화면 = 만들지 않음', !!err && err.dup.join() === 'TST0001' && err.job === j1.id, err && err.message);
  const j2 = mk(['TST0001', 'TST0003']); chk('실행 중 화면만 빼고 나머지 실행', j2.screens.map(s => s.id).join() === 'TST0003' && j2.dup.join() === 'TST0001');
  chk('뺀 목록은 작업 기록에 저장 안 함', !/"dup"/.test(R(`.vibe/jobs/${j2.id}/job.json`)));
  chk('시작 전 작업은 실행 중으로 세지 않음', !jr.activeUnits(chain.label).has('TST0003'));
  chk('다른 업무는 막지 않음', jr.activeUnits('다른 업무').size === 0); chk('자기 작업 제외', jr.activeUnits(chain.label, j1.id).size === 0);
  await waitEnd(j1.id); chk('끝난 뒤 다시 실행 가능', jr.activeUnits(chain.label).size === 0 && mk(['TST0001']).screens.length === 1);
  const u = jr.openUnits({ unit: 'module', screens: [{ id: 'DM_SYSTEM', status: 'run' }, { id: 'SCP', status: 'done' }] }); chk('모듈 묶음은 모듈로 나눔, 끝난 것 제외', u.join() === 'DM,SYSTEM', u);
  // 창 스크립트: 단추 상태
  const src = require(path.join(dir, 'jobs')).html({ language: 'ko' }); const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
  const code = cut('let goPend=0;', 'function paintSel(){'); const el = { go: { disabled: false, textContent: '' }, selTxt: { textContent: '' }, item: { value: 'A' } };
  const t = new Function('el', 'JOBS', "const KO=true; const $=k=>el[k];" + code + ';return {paintGo, pend:v=>{goPend=v}};')(el, [{ itemLabel: 'A', units: ['X1'] }, { itemLabel: 'B', units: ['X2'] }]);
  t.paintGo(['X1']); chk('실행 중 화면만 고름 = 단추 막힘, 실행 중 표시', el.go.disabled === true && el.go.textContent === '실행 중', el.go.textContent);
  el.go.disabled = false; el.selTxt.textContent = ''; t.paintGo(['X1', 'X2']); chk('섞어 고름 = 누를 수 있고 제외 표시', el.go.disabled === false && /제외: X1$/.test(el.selTxt.textContent), el.selTxt.textContent);
  el.go.disabled = false; t.pend(1); t.paintGo(['X2']); chk('누른 뒤 응답 전 = 막힘', el.go.disabled === true && el.go.textContent === '시작하는 중');
  chk('누른 뒤 두 번째 누름 무시', /onclick=\(\)=>\{ if\(goPend\) return;/.test(src));
  // 2026-12-03 R319(개선안 20261201090238_SELF): VMO 다시 실행, 원인 해결 뒤 이어서 실행도 같은 업무로 실행 중인 화면은 다시 실행 안 함
  W('fail.txt', 'TST0005'); const j3 = mk(['TST0005']); jr.start(j3.id); await waitEnd(j3.id); chk('R319 준비: 실패로 끝난 화면', st(jr.get(j3.id)) === 'TST0005:fail', st(jr.get(j3.id)));
  fs.rmSync(path.join(root, 'fail.txt')); W('slow.txt', 'TST0006 TST0005');
  const j5 = mk(['TST0006', 'TST0005'], { dedupe: false }); jr.start(j5.id); jr.pauseAll('시험', 'INC1'); const p5 = await waitEnd(j5.id);
  chk('R319 준비: VMO 일시 중지 작업(TST0005 대기)', p5.status === 'paused' && p5.pausedBy === 'orch' && st(p5) === 'TST0006:done TST0005:wait', `${p5.status} ${st(p5)}`);
  const j4 = mk(['TST0005']); jr.start(j4.id);
  const rq = jr.requeueScreen('TST0005', '시험', 5); const s3 = jr.get(j3.id).screens[0];
  chk('R319 다시 실행: 다른 작업에서 실행 중 = 안 함, 실행 중 작업 번호', rq.none === '같은 업무로 실행 중' && rq.job === j4.id && rq.unit === 'TST0005', JSON.stringify(rq));
  chk('R319 다시 실행 막힘: 화면 상태, 재수행 횟수 그대로', s3.status === 'fail' && !s3.healed, `${s3.status} ${s3.healed}`);
  const n1 = jr.resumeOrch('INC1'); const g5 = jr.get(j5.id);
  chk('R319 이어서 실행: 겹치면 시작 안 함, pausedBy 유지, note 에 겹친 화면과 작업 번호', n1 === 0 && g5.status === 'paused' && g5.pausedBy === 'orch' && g5.note.includes(`TST0005(작업 ${j4.id})`), `${n1} ${g5.status} ${g5.note}`);
  const evs = () => R('.vibe/orch/events.jsonl').split(/\r?\n/).filter(x => /"job\.item\.dup"/.test(x)); const e1 = evs().length; jr.resumeOrch('INC1');
  chk('R319 알림 1번: 같은 겹침으로 다시 불러도 사건 추가 없음', e1 === 2 && evs().length === 2, `${e1} → ${evs().length}`);
  await waitEnd(j4.id); const n2 = jr.resumeOrch('INC1'); const d5 = await waitEnd(j5.id);
  chk('R319 겹친 작업이 끝난 뒤 이어서 실행 = 완료', n2 === 1 && d5.status === 'done' && st(d5) === 'TST0006:done TST0005:done', `${n2} ${d5.status} ${st(d5)}`);
  try { fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
