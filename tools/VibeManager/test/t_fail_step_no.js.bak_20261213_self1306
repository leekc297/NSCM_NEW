// 실패 단계 번호 시험(개선안 20261202043221_VISION): FULLRUN.md 제목·다음 할 일, chain.end failPos·failName, 작업 뒤 컨설팅 주제 문장이 화면 표 번호와 단계 이름을 씀
//   건너뛴 조건부 단계(보드 밖)와 반복 2회차가 있는 체인에서 기록 번호(failNo)와 화면 번호(failPos)가 다를 때 확인
//   사용: node test/t_fail_step_no.js <VibeManager 폴더>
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
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'failno-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
W('.vibe/quick.json', JSON.stringify({ groups: [] }));
// 측정: 남은 수 n 을 tri.json 에 씀. 재측정: n 을 1 줄이고 tri.json 갱신. 보완: 아무것도 안 함. 실패: exit 6
const mJs = W('tools/t/m.js', "const fs=require('fs');fs.writeFileSync('n.txt',process.argv[2]);fs.writeFileSync('tri.json',JSON.stringify({continue:Number(process.argv[2])>0?1:0}));");
const fixJs = W('tools/t/fix.js', "process.exit(0);");
const reJs = W('tools/t/re.js', "const fs=require('fs');const n=Math.max(0,Number(fs.readFileSync('n.txt','utf8'))-1);fs.writeFileSync('n.txt',String(n));fs.writeFileSync('tri.json',JSON.stringify({continue:n>0?1:0}));");
const badJs = W('tools/t/bad.js', "console.log('[FAIL] 열린 행 남음');process.exit(6);");
const tasks = {
  'T.m': { id: 'T.m', title: '측정', kind: 'node', script: mJs, args: ['${input:n}'], cwd: root },
  'T.fix': { id: 'T.fix', title: '보완', kind: 'node', script: fixJs, args: [], cwd: root },
  'T.re': { id: 'T.re', title: '재측정', kind: 'node', script: reJs, args: [], cwd: root },
  'T.bad': { id: 'T.bad', title: '게이트', kind: 'node', script: badJs, args: [], cwd: root },
};
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { ChainRunner } = require(path.join(dir, 'chain-runner'));
// 1 측정(보드) / 2 조건(ifJsonGt 거짓, 보드 밖) / 3, 4 반복(1회차, 2회차 실행, 3회차 건너뜀) / 5 late 실패
const chain = { kind: 'chain', label: '실패 번호 시험', chainId: 'tfailno', loops: { fix: { while: { file: '${root}/tri.json', key: 'continue', gt: 0 } } }, steps: [
  { task: 'T.m', title: '1. 측정', args: ['2'] },
  { task: 'T.fix', title: '2. 조건', ifJsonGt: { file: '${root}/none.json', key: 'x', gt: 0 } },
  { task: 'T.fix', title: '3. 보완', loop: 'fix' }, { task: 'T.re', title: '4. 재측정', loop: 'fix' },
  { task: 'T.bad', title: '7. 미검증 해소 게이트', late: true }] };
const findMd = d => { if (!fs.existsSync(d)) return null; for (const n of fs.readdirSync(d)) { const f = path.join(d, n); if (fs.statSync(f).isDirectory()) { const r = findMd(f); if (r) return r; } else if (n === 'FULLRUN.md') return f; } return null; };
(async () => {
  const a = await new ChainRunner(api, { id: 'FN0001', jobId: '', autoAnswer: false, onLog: () => { }, onStep: () => { }, onNote: () => { } }).run(chain);
  const steps = a.steps || []; const failIdx = steps.findIndex(x => x.status === 'FAIL');
  chk('체인 실패, 실패 단계 = 마지막 late 단계', a.status === 'FAIL' && failIdx === steps.length - 1 && a.fail && a.fail.no === failIdx + 1 && a.fail.name === '7. 미검증 해소 게이트', a.status + ' ' + JSON.stringify(steps.map(x => x.status)) + ' ' + JSON.stringify(a.fail));
  const md = findMd(p.genDir); const txt = md ? fs.readFileSync(md, 'utf8') : '';
  const head = (txt.split('\n')[0] || ''); const rows = txt.split('\n').filter(l => /^\| \d+ \|/.test(l)); const failRow = rows.find(l => /\| FAIL \|/.test(l)) || '';
  const ran2 = rows.some(l => /2회차 \| OK \|/.test(l)); const skipN = steps.filter(x => x.status === 'SKIP').length;
  chk('2회차 실행, 건너뛴 조건부 단계 있음(기록 번호와 화면 번호가 다름)', ran2 && skipN >= 2, `steps ${steps.length} · skip ${skipN} · 표 ${rows.length}`);
  const rowNo = Number((/^\| (\d+) \|/.exec(failRow) || [])[1]); const failNo = failIdx + 1;
  chk('표 실패 행 번호 = 표 순번(보드에 올라간 단계 수)', rowNo === rows.length && rowNo < failNo, `표 ${rowNo} · 행 ${rows.length} · 기록 ${failNo}`);
  chk('제목 = 표 번호와 단계 이름', head.includes(`✖ ${rowNo}단계에서 중단 (7. 미검증 해소 게이트)`) && !head.includes(`${failNo}단계`), head);
  const next = txt.split('\n').find(l => /^다음 할 일:/.test(l)) || '';
  chk('다음 할 일 = 표 번호와 단계 이름', next.includes(`다음 할 일: ${rowNo}단계 '7. 미검증 해소 게이트'`) && !next.includes(`${failNo}단계`), next.slice(0, 120));
  let ev = []; try { ev = fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { }
  const end = ev.filter(e => e.type === 'chain.end').pop() || {};
  chk('chain.end: failNo 기록 번호 그대로, failPos 표 번호, failName 단계 이름', end.failNo === failNo && end.failPos === rowNo && end.failName === '7. 미검증 해소 게이트', JSON.stringify({ failNo: end.failNo, failPos: end.failPos, failName: end.failName }));
  const aw = require(path.join(dir, 'orch-afterwork'));
  const topic = aw.topicOf([Object.assign({}, end, { type: 'chain.end' })]);
  chk('작업 뒤 보고 = 실패(단계 이름)', topic.includes('실패(7. 미검증 해소 게이트)') && !topic.includes(`단계 ${failNo}`), topic.slice(0, 160));
  chk('옛 기록(failName 없음) = 종전 문구', aw.topicOf([{ type: 'chain.end', ok: false, failNo: 15 }]).includes('실패(단계 15)'));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
