// 개선안 20261130215842_VISION: 엔진 점검 차단 문구에 검사 이름과 첫 신규 실패가 들어가는지, FULLRUN.md 가 원인 줄을 1번만 적는지
//   사용: node test/t_gate_why.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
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
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatewhy-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const count = (s, t) => s.split(t).length - 1;

// 1) run_verify.py main() 을 가짜 엔진 점검 결과로 돌린 실제 출력. 저장소 run_verify.py 를 쓴다(설치 폴더에서 돌리면 이 부분은 cwd 의 저장소 파일)
const repo = [path.resolve(__dirname, '..', '..', '..'), process.cwd()].find(d => fs.existsSync(path.join(d, 'tools', 'Harness', 'verify', 'run_verify.py')));
const py = W('gate.py', `import sys, os, subprocess
sys.path.insert(0, sys.argv[1]); root = sys.argv[2]; new = sys.argv[3]
import run_verify as rv
rv.ROOT = root; os.environ.pop('VERIFY_SKIP_SELFCHECK', None)
class Bad: returncode = 1; stdout = new.replace('@@', chr(10)); stderr = ''
subprocess.run = lambda *a, **k: Bad
sys.argv = ['run_verify.py', 'ZZZ0001']
rc = rv.engine_gate(); sys.stdout.flush(); os._exit(rc)
`);  // 개선안 20261204164535_SELF: run_verify main() 순서가 소스 받기 → 진입 확인 → 엔진 점검으로 바뀌어 점검 전 시험 데이터 구간 잠금(Doc/e2e)이 먼저 돌므로 점검 함수 engine_gate() 를 직접 부름
const gateOut = text => { const r = cp.spawnSync('python', [py, path.join(repo, 'tools', 'Harness', 'verify'), root, text], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }), timeout: 60000, windowsHide: true }); return { rc: r.status, out: r.stdout || '', err: r.stderr || '' }; };
const failOf = o => o.out.split(/\r?\n/).filter(s => s.startsWith('[FAIL]'));
const G1 = gateOut('[selfcheck] full · GEN_SMOKE 2(신규 2)@@  [신규 실패] GEN_SMOKE: MS1 기준 화면 DMF0004 이 바뀜@@  [신규 실패] GEN_SMOKE: MS2');
const G2 = gateOut('[selfcheck] full · PY_UNDEF 1(신규 1)@@  [신규 실패] PY_UNDEF: judge.py order');
const F1 = failOf(G1), F2 = failOf(G2);
chk('차단 문구 1줄에 GEN_SMOKE 와 첫 신규 실패, 건수, 종료 코드 13', G1.rc === 13 && F1.length === 1 && F1[0] === '[FAIL] 엔진 점검 차단: GEN_SMOKE MS1 기준 화면 DMF0004 이 바뀜(2건)', JSON.stringify([G1.rc, F1, G1.err.slice(-300)]));
const orchEv = require(path.join(dir, 'orch-events'));
chk('원인이 다르면 사건 서명이 다름', F1[0] && F2[0] && orchEv.signature('CheckList', F1[0]) !== orchEv.signature('CheckList', F2[0]), JSON.stringify([F1, F2]));

// 2) 그 출력을 찍는 작업으로 체인을 돌려 FULLRUN.md, 요약, 사건 기록을 본다
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false })); W('.vibe/quick.json', JSON.stringify({ groups: [] }));
const gateJs = W('tools/t/gate.js', `process.stdout.write(${JSON.stringify(G1.out)});process.exitCode=13;`);
const etcJs = W('tools/t/etc.js', "console.log('[FAIL] 선행 자료 없음: files.csv | pages.csv');process.exitCode=6;");
const tasks = {
  'T.gate': { id: 'T.gate', title: 'CheckList', kind: 'node', script: gateJs, args: [], cwd: root },
  'T.etc': { id: 'T.etc', title: '다른 실패', kind: 'node', script: etcJs, args: [], cwd: root },
};
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = {
  ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir },
  paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: t => String(t == null ? '' : t), buildArgs: task => task.args || [],
  openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { },
};
const { ChainRunner } = require(path.join(dir, 'chain-runner'));
(async () => {
  const run = async (id, task, title) => { const r = new ChainRunner(api, { id }); const a = await r.run({ kind: 'chain', label: '시험', chainId: 'tgate', steps: [{ task, title }] }); r.dispose(); return { a, md: R(`Doc/gen/${id}/FULLRUN.md`) }; };
  const x = await run('TST0001', 'T.gate', '1. CheckList 측정'); const ln = x.md.split('\n');
  chk('FULLRUN 원인 1번(원인 줄은 표에만)', count(x.md, F1[0] || '없음') === 1 && ln.some(s => /^\| 1 \| 1\. CheckList 측정 — 원인: \[FAIL\] 엔진 점검 차단: GEN_SMOKE/.test(s)), x.md);
  chk('FULLRUN 제목 = 상태와 단계명만', /1단계에서 중단 \(1\. CheckList 측정\)$/.test(ln[0]), ln[0]);
  const next = ln.filter(s => s.startsWith('다음 할 일:'));
  chk('다음 할 일 = 엔진 점검 검사 이름과 원인 1줄', next.length === 1 && /^다음 할 일: 엔진 점검 GEN_SMOKE: MS1 기준 화면 DMF0004 이 바뀜\(2건\)$/.test(next[0]), next.join(' / '));
  chk('실패 단계 이름에 원인 없음, 원인은 why', x.a.fail.name === '1. CheckList 측정' && x.a.fail.why.split('\n')[0] === F1[0], JSON.stringify(x.a.fail));
  chk('요약에 원인 1번', count(x.a.summary, '엔진 점검 차단') === 1, x.a.summary);
  const ev = R('.vibe/orch/events.jsonl').trim().split('\n').map(l => JSON.parse(l)).find(e => e.type === 'step.end' && e.screen === 'TST0001');
  chk('사건 기록 원인에 GEN_SMOKE', ev && /GEN_SMOKE MS1/.test(ev.why) && /GEN_SMOKE/.test(ev.sig), JSON.stringify(ev));
  const y = await run('TST0002', 'T.etc', '1. 다른 실패'); const yl = y.md.split('\n');
  chk('엔진 점검 밖 실패: 원인 1번, 종전 다음 할 일에 단계명만', count(y.md, '선행 자료 없음') === 1 && yl.some(s => /^다음 할 일: 1단계 '1\. 다른 실패' 의 원인을 Task Log/.test(s)), y.md);
  chk('표 칸 구분자가 원인 안에 없음(5칸)', yl.filter(s => /^\| 1 \|/.test(s)).every(s => s.split('|').length === 7), y.md);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
