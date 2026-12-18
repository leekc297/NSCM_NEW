// 체인이 건너뛴 단계 표시 시험(개선안 20261130233510_VISION): 보드에 올라간 단계의 건너뜀 = step SKIP 1회와 이유, 보드 밖 조건부 단계 = 메시지 0회, 업무 작업 flow st skip 과 note, VMW 상세와 Workbench 카드의 이유 표시
//   사용: node test/t_chain_skip_post.js <VibeManager 폴더>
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
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skippost-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
const mJs = W('tools/t/m.js', "require('fs').writeFileSync('tri.json',JSON.stringify({continue:0}));");
const okJs = W('tools/t/ok.js', "console.log('ok');");
W('have.txt', 'x');
const tasks = { 'T.m': { id: 'T.m', title: '측정', kind: 'node', script: mJs, args: [], cwd: root }, 'T.ok': { id: 'T.ok', title: '문서', kind: 'node', script: okJs, args: [], cwd: root } };
const loops = { fix: { while: { file: '${root}/tri.json', key: 'continue', gt: 0 } } };
// 1 측정 / 2 반복(보드 밖) / 3 자료 없음(보드 안) / 4 late + ifLoopRan / 5 late + ifPrevRan / 6 ifJsonGt(보드 밖) / 7 ifPrevRan(보드 밖) / 8 ifLoopRan(보드 밖) / 9 askUser(보드 밖) / 10 late + ifMissing(자료 있음) / 11 late 실행
const chain = { label: '건너뜀 시험', kind: 'chain', chainId: 'tskip', batch: true, loops, steps: [
  { task: 'T.m', title: '1. 측정' }, { task: 'T.ok', title: '2. 보완', loop: 'fix' }, { task: 'T.ok', title: '3. 입력 필요', ifExists: ['${root}/none.txt'] },
  { task: 'T.ok', title: '4. 재검증', late: true, ifLoopRan: 'fix', skipNote: '열린 행 0' }, { task: 'T.ok', title: '5. 퇴행 확인', late: true, ifPrevRan: true },
  { task: 'T.ok', title: '6. 조건', ifJsonGt: { file: '${root}/tri.json', key: 'continue', gt: 0 } }, { task: 'T.ok', title: '7. 앞 단계', ifPrevRan: true },
  { task: 'T.ok', title: '8. 반복 뒤', ifLoopRan: 'fix' }, { task: 'T.ok', title: '9. 승인', askUser: '실행?', askYes: '실행' },
  { task: 'T.ok', title: '10. 선행 자료', late: true, ifMissing: ['${root}/have.txt'] }, { task: 'T.ok', title: '11. 문서', late: true }] };
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [chain] }] }));
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { ChainRunner } = require(path.join(dir, 'chain-runner')); const jr = require(path.join(dir, 'job-runner')); jr.init(api);
const sleep = t => new Promise(r => setTimeout(r, t));
(async () => {
  const ev = []; const a = await new ChainRunner(api, { id: 'SK0001', jobId: '', autoAnswer: false, onLog: () => { }, onStep: s => ev.push(s), onNote: () => { } }).run(chain);
  const of = no => ev.filter(e => e.kind === 'step' && e.no === no);
  const skip = (no, re) => of(no).length === 1 && of(no)[0].status === 'SKIP' && re.test(of(no)[0].note || '');
  chk('체인 완료 · 단계 결과 11건', a.status === 'OK' && (a.steps || []).length === 11, a.status + ' ' + JSON.stringify((a.steps || []).map(x => x.status)));
  chk('late + ifLoopRan 거짓 = SKIP 1회와 이유', skip(4, /^열린 행 0$/), JSON.stringify(of(4)));
  chk('late + ifPrevRan 거짓 = SKIP 1회와 이유', skip(5, /앞 단계 4 SKIP/), JSON.stringify(of(5)));
  chk('보드 안 ifExists = SKIP 1회와 이유', skip(3, /none\.txt/), JSON.stringify(of(3)));
  chk('late + ifMissing 자료 있음 = SKIP 1회와 이유', skip(10, /^자료 있음$/), JSON.stringify(of(10)));
  chk('보드 밖 단계(반복, ifJsonGt, ifPrevRan, ifLoopRan, askUser) = 메시지 0회', [2, 6, 7, 8, 9].every(n => !ev.some(e => e.no === n)), JSON.stringify(ev.filter(e => [2, 6, 7, 8, 9].includes(e.no))));
  chk('보드 밖 단계도 결과 기록에는 SKIP 과 이유', [2, 6, 7, 8, 9].every(n => a.steps[n - 1].status === 'SKIP' && a.steps[n - 1].note));
  chk('실행 단계 = RUN 뒤 OK, 이유 없음', [1, 11].every(n => of(n).map(e => e.status).join() === 'RUN,OK' && of(n).every(e => !e.note)));
  // 업무 작업(VMW)
  const j = jr.create({ itemLabel: chain.label, screens: ['SKP0002'], onFail: 'continue', autoAnswer: false }); jr.start(j.id);
  const t0 = Date.now(); let g = jr.get(j.id); while (Date.now() - t0 < 40000 && /^(running|pausing)$/.test(g.status)) { await sleep(100); g = jr.get(j.id); } await sleep(150);
  const s = JSON.parse(fs.readFileSync(path.join(vibeDir, 'jobs', j.id, 'job.json'), 'utf8')).screens[0]; const F = (s.flow || {}).steps || []; const f = no => F.find(x => x.no === no) || {};
  chk('flow: 화면 done · wait 단계 0', s.status === 'done' && F.length === 6 && !F.some(x => x.st === 'wait'), s.status + ' ' + F.map(x => x.no + ':' + x.st).join(' '));
  chk('flow: 건너뛴 단계 st skip 과 note', [3, 4, 5, 10].every(n => f(n).st === 'skip' && f(n).note) && f(4).note === '열린 행 0', JSON.stringify([3, 4, 5, 10].map(n => f(n).note)));
  chk('flow: 실행한 단계에 note 없음', [1, 11].every(n => f(n).st === 'ok' && f(n).note === undefined));
  // VMW 상세: 이유 줄
  const js = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const ln = (/if\(f\.st==='skip'&&f\.note\) h\+=.*?<\/div>';/.exec(js) || [''])[0];
  const draw = new Function('f', 'esc', "let h='';" + ln + 'return h;'); const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  chk('VMW 상세: skip 이유 줄 1개, 특수 문자 변환', /class="fsx"[^>]*>열린 행 &lt;0<\/div>$/.test(draw({ st: 'skip', note: '열린 행 <0' }, esc)), draw({ st: 'skip', note: '열린 행 <0' }, esc));
  chk('VMW 상세: 이유 없음, 다른 상태 = 줄 없음', draw({ st: 'skip' }, esc) === '' && draw({ st: 'ok', note: 'x' }, esc) === '');
  // Workbench 단계 카드
  const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const fn = wb.slice(wb.indexOf('function flowStep(m){'), wb.indexOf('// 1.9.17: E2E 단계 카드'));
  const nodes = {}; const st = { no: 4, name: '4. 재검증', status: 'WAIT', el: { className: '', open: false }, sum: { querySelector: q => (nodes[q] = nodes[q] || { textContent: '', title: '' }) } };
  const FLOW = { id: 1, steps: [st], clEnd: 0 };
  const run = new Function('FLOW', 'st', 'm', "const FST={},FSI={SKIP:'S',OK:'O'},UI_BD={fs:{SKIP:'건너뜀',OK:'완료'}};function flowStepEl(){return st}function subEnd(){}function flowHead(){}function fmtSec(x){return x+'s'}function kitClDocStep(){return false}" + fn + ';return flowStep(m);');
  run(FLOW, st, { id: 1, no: 4, status: 'SKIP', note: '열린 행 0' });
  chk('Workbench 카드: 건너뜀과 이유', nodes['.slast'].textContent === 'S 건너뜀 · 열린 행 0' && nodes['.slast'].title === '열린 행 0', JSON.stringify(nodes['.slast']));
  run(FLOW, st, { id: 1, no: 4, status: 'OK', sec: 1 });
  chk('Workbench 카드: 완료로 바뀌면 이유 없음', nodes['.slast'].textContent === 'O 완료' && nodes['.slast'].title === '', JSON.stringify(nodes['.slast']));
  // 개선안 20261205162000_SELF: AS-IS 없는 프로젝트 = 창 체인(workbench runChain)도 requiresAsis 단계를 뺌, 메뉴 실행은 해당없음
  {
    const cr = require(path.join(dir, 'chain-runner')); const pjf = W('vibe/project.json', JSON.stringify({ id: 'NEW', asis: false }));
    const logs = []; const r = new ChainRunner(api, { id: 'SK0003', onLog: t => logs.push(t) }); const wbr = r.wb;
    await wbr.runChain(p, { label: '섞인 창 체인', kind: 'chain', chainId: 'twmix', steps: [{ task: 'T.ok', title: 'AS-IS 대조', requiresAsis: true }, { task: 'T.ok', title: 'TO-BE 문서' }] }, 'SK0003', undefined);
    const lr = wbr.lastRun || {};
    chk('창 체인 AS-IS 없음: requiresAsis 단계만 빼고 실행', (lr.steps || []).length === 1 && logs.some(t => t.includes(cr.ASIS_NA) && t.includes('AS-IS 대조')), JSON.stringify({ n: (lr.steps || []).length, logs: logs.filter(t => t.includes('AS-IS')) }));
    wbr.lastRun = null; wbr.lastBlock = '';
    await wbr.runChain(p, { label: '전부 AS-IS 창 체인', kind: 'chain', chainId: 'twall', steps: [{ task: 'T.ok', title: 'AS-IS 파싱', requiresAsis: true }] }, 'SK0004', undefined);
    chk('창 체인 AS-IS 없음: 단계가 전부 AS-IS = 해당없음, 실행 안 함', !wbr.lastRun && wbr.lastBlock === cr.ASIS_NA, JSON.stringify({ lr: !!wbr.lastRun, b: wbr.lastBlock }));
    fs.writeFileSync(pjf, JSON.stringify({ id: 'C', asis: true })); wbr.lastRun = null;
    await wbr.runChain(p, { label: '섞인 창 체인', kind: 'chain', chainId: 'twmix2', steps: [{ task: 'T.ok', title: 'AS-IS 대조', requiresAsis: true }, { task: 'T.ok', title: 'TO-BE 문서' }] }, 'SK0005', undefined);
    chk('창 체인 AS-IS 있음: requiresAsis 단계도 실행', ((wbr.lastRun || {}).steps || []).length === 2, JSON.stringify(((wbr.lastRun || {}).steps || []).length));
    // 개선안 20261212180205_SELF: 창 체인은 api.findTask 로 작업 정의 표시를 봄. 표시가 api.findTask 에만 있는 작업(내장, .vibe/steps.json 에 없음)도 빠져야 함
    tasks['T.asisOnly'] = Object.assign({}, tasks['T.ok'], { id: 'T.asisOnly', title: 'AS-IS 실측', requiresAsis: true });
    fs.writeFileSync(pjf, JSON.stringify({ id: 'NEW', asis: false })); wbr.lastRun = null; logs.length = 0;
    await wbr.runChain(p, { label: '작업 정의 표시 창 체인', kind: 'chain', chainId: 'twfind', steps: [{ task: 'T.asisOnly', title: 'AS-IS 실측' }, { task: 'T.ok', title: 'TO-BE 문서' }] }, 'SK0006', undefined);
    chk('창 체인 AS-IS 없음: api.findTask 표시만 있는 단계도 뺌', ((wbr.lastRun || {}).steps || []).length === 1 && logs.some(t => t.includes(cr.ASIS_NA) && t.includes('AS-IS 실측')), JSON.stringify({ n: ((wbr.lastRun || {}).steps || []).length, logs: logs.filter(t => t.includes('AS-IS')) }));
    r.dispose(); try { fs.rmSync(pjf); } catch { }
    const ex = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const wsrc = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('메뉴: AS-IS 없는 프로젝트 requiresAsis 메뉴 숨김(menuSections, 단계 체인)', /function menuSections\(\)[\s\S]{0,600}projectHasAsis\(p\.root\)[\s\S]{0,200}needsAsis\(it\)/.test(ex) && /function stepChainItem[\s\S]{0,700}needsAsis\(q\) && !cr\.projectHasAsis/.test(ex));
    chk('메뉴 실행: AS-IS 없는 프로젝트 AS-IS 메뉴 = 해당없음', /case 'quick': \{\s*const item = m\.item;[\s\S]{0,400}cr\.needsAsis\(item\) && !cr\.projectHasAsis\(p\.root\)/.test(wsrc));
  }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
