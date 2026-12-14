// job-runner.js 동시 실행 시험(P9·P10) — 최대 동시 수 · 부하 기준 초과 시 순차 · 입장 간격 · Claude 세션 상한 · VMO 일시 중지/재개 · DB MODE 의 생성 업무 차단
//   사용: node test/t_job_par.js <VibeManager 폴더>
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
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jobpar-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const setCfg = (scope, orch) => W('tools/Harness/harness.json', JSON.stringify({ repairScope: scope, llmReview: false, orch: Object.assign({ jobPollMs: 200, jobBusyPollMs: 300, jobMaxPar: 3, memReserveMB: 0, jobWorkerMemMB: 0 }, orch) })); // 사용자 몫 예약, 화면 1개 몫은 0(시험 PC 여유 메모리와 무관하게). 2-1) 에서 따로 확인
W('tools/E2E/e2e.config.json', JSON.stringify({ verifyLoadCpuMax: 80, verifyLoadMemFreeMinMB: 3072, verifyAdmitRampSec: 120 }));
// 작업: 시작·끝 시각을 times.txt 에 남기고 1.2초 걸린다
const slowJs = W('tools/t/slow.js', "const fs=require('fs'),path=require('path');const id=process.argv[2];const f=path.join(process.cwd(),'times.txt');fs.appendFileSync(f,'S '+id+' '+Date.now()+'\\n');setTimeout(()=>{fs.appendFileSync(f,'E '+id+' '+Date.now()+'\\n');console.log('[INFO] done '+id);},1200);");
const fake = W('.vibe/fake_claude.js', `
const fs=require('fs'),path=require('path');let inp='';let done=false;process.stdin.on('data',d=>{inp+=d;if(inp.includes('\\n'))go();});
function go(){if(done)return;done=true;const out=o=>console.log(JSON.stringify(o));const f=path.join('.vibe','ctimes.txt');fs.appendFileSync(f,'S '+Date.now()+'\\n');let ms=900;try{ms=Number(fs.readFileSync(path.join('.vibe','cms.txt'),'utf8'))||900;}catch{}
 setTimeout(()=>{fs.appendFileSync(f,'E '+Date.now()+'\\n');out({type:'system',subtype:'init',session_id:'s'});out({type:'assistant',message:{content:[{type:'text',text:'ok'}]}});out({type:'result',is_error:false,num_turns:1,duration_ms:5,total_cost_usd:0.01,session_id:'s'});},ms);}
`);
const fakeCmd = W('.vibe/fake_claude.cmd', `@node "${fake}" %*\r\n`);
const items = [
  { label: '느린 업무', kind: 'chain', chainId: 'slow', batch: true, steps: [{ task: 'T.slow', title: '1. 실행' }] },
  { label: '단순 문서', kind: 'chain', chainId: 'doc', batch: true, maxPar: 6, steps: [{ task: 'T.slow', title: '1. 실행' }] },
  { label: '단순 AI', kind: 'chain', chainId: 'docai', batch: true, maxPar: 4, maxClaude: 4, steps: [{ claude: '화면 ${id}', title: '1. Claude' }] },
  { label: 'Claude 업무', kind: 'chain', chainId: 'cl', batch: true, steps: [{ claude: '화면 ${id}', title: '1. Claude' }] },
  { label: 'CheckList 형태', kind: 'chain', chainId: 'checklist', batch: true, steps: [{ task: 'S8.checklistRun', title: '1. CheckList' }] },
  { label: '새 화면 생성', kind: 'chain', chainId: 'full', batch: true, newScreen: true, steps: [{ task: 'T.slow', title: '1. 생성' }] },
];
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items }] }));
const tasks = { 'T.slow': { id: 'T.slow', title: '느린 작업', kind: 'node', script: slowJs, args: ['${input:id}'], cwd: root }, 'S8.checklistRun': { id: 'S8.checklistRun', title: 'CheckList', kind: 'node', script: slowJs, args: ['${input:id}'], cwd: root } };
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: fakeCmd, claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
setCfg('DB_FE', {});
const st = require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch')); const jr = require(path.join(dir, 'job-runner')); jr.init(api);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
const waitEnd = async (id, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr.get(id); if (!/^(running|pausing)$/.test(j.status) && !jr.running().some(x => x.id === id)) { await sleep(150); return jr.get(id); } await sleep(100); } return jr.get(id); };
const maxOverlap = f => { let cur = 0, mx = 0; let lines = []; try { lines = fs.readFileSync(path.join(root, f), 'utf8').trim().split('\n').map(l => l.split(' ')).map(a => ({ k: a[0], t: Number(a[a.length - 1]) })).sort((a, b) => a.t - b.t || (a.k === 'E' ? -1 : 1)); } catch { } for (const l of lines) { cur += l.k === 'S' ? 1 : -1; mx = Math.max(mx, cur); } return mx; };
const reset = f => { try { fs.unlinkSync(path.join(root, f)); } catch { } };
const stt = j => j.screens.map(s => `${s.id}:${s.status}`).join(' ');
(async () => {
  st.init(p); await sleep(4600);                                  // CPU 측정값이 생길 때까지(2초 간격 표본 2개)
  chk('부하 측정값 준비', st.load().cpu != null, JSON.stringify(st.load()));
  // 1) 동시 2 · 부하 기준 통과 · 입장 간격 0
  setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0 });
  let t0 = Date.now(); let j = jr.create({ itemLabel: '느린 업무', screens: ['TST0001', 'TST0002', 'TST0003', 'TST0004'], mode: 'par', maxPar: 2 }); jr.start(j.id); let a = await waitEnd(j.id); const parMs = Date.now() - t0;
  chk('동시 실행 최대 2 · 전부 완료', a.status === 'done' && a.screens.every(s => s.status === 'done') && maxOverlap('times.txt') === 2, `겹침 ${maxOverlap('times.txt')} · ${parMs}ms · ${stt(a)}`);
  // 2) 부하 기준 초과 → 순차로 내려감
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 0, jobLoadMemFreeMinMB: 0, jobRampSec: 0 });
  let sawAdmit = ''; const un = jr.on((id, kind, d) => { if (kind === 'job') { const s = d.screens.find(x => x.status === 'admit'); if (s) sawAdmit = s.summary; } });
  t0 = Date.now(); j = jr.create({ itemLabel: '느린 업무', screens: ['TST0011', 'TST0012', 'TST0013'], mode: 'par', maxPar: 3 }); jr.start(j.id); a = await waitEnd(j.id); const seqMs = Date.now() - t0; un();
  chk('부하 기준 초과 = 순차(겹침 1) · 입장 대기 사유 표시', a.status === 'done' && maxOverlap('times.txt') === 1 && /부하 기준 초과: CPU/.test(sawAdmit), `겹침 ${maxOverlap('times.txt')} · ${seqMs}ms · ${sawAdmit}`);
  // 2-1) 개선안 20261202174938_SELF(R346): 메모리 기준 = max(입장 기준, 사용자 몫 orch.memReserveMB) + 화면 1개 몫(orch.jobWorkerMemMB). CPU 통과여도 화면 1개 몫이 모자라면 순차
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, memReserveMB: 0, jobWorkerMemMB: 99000000 });
  let sawMem = ''; const unM = jr.on((id, kind, d) => { if (kind === 'job') { const s = d.screens.find(x => x.status === 'admit'); if (s) sawMem = s.summary; } });
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0014', 'TST0015'], mode: 'par', maxPar: 2 }); jr.start(j.id); a = await waitEnd(j.id); unM();
  chk('화면 1개 몫 메모리 부족 = 순차(겹침 1) · 사유에 기준값', a.status === 'done' && maxOverlap('times.txt') === 1 && /기준 ≥ 99000000 = max\(입장 0, 사용자 몫 0\) \+ 화면 1개 몫 99000000/.test(sawMem), `겹침 ${maxOverlap('times.txt')} · ${sawMem}`);
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, memReserveMB: 99000000, jobWorkerMemMB: 0 });
  sawMem = ''; const unR = jr.on((id, kind, d) => { if (kind === 'job') { const s = d.screens.find(x => x.status === 'admit'); if (s) sawMem = s.summary; } });
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0016', 'TST0017'], mode: 'par', maxPar: 2 }); jr.start(j.id); a = await waitEnd(j.id); unR();
  chk('사용자 몫 예약 부족 = 순차(겹침 1) · 사유에 예약값', a.status === 'done' && maxOverlap('times.txt') === 1 && /사용자 몫 99000000/.test(sawMem), `겹침 ${maxOverlap('times.txt')} · ${sawMem}`);
  // 3) 입장 간격: 방금 시작한 화면이 있으면 그 간격 동안 다음 화면을 들이지 않는다
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 60 });
  let sawRamp = ''; const un2 = jr.on((id, kind, d) => { if (kind === 'job') { const s = d.screens.find(x => x.status === 'admit'); if (s) sawRamp = s.summary; } });
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0021', 'TST0022'], mode: 'par', maxPar: 2 }); jr.start(j.id); a = await waitEnd(j.id); un2();
  chk('입장 간격 안에는 동시 시작 안 함', a.status === 'done' && maxOverlap('times.txt') === 1 && /입장 간격 60초/.test(sawRamp), sawRamp);
  // 2026-11-30 업무별 상한: 공용 상한 3(세션 1) 이어도 maxPar 6, maxClaude 4 업무는 그 값까지. 없는 업무는 공용 상한
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, jobMaxPar: 3, jobMaxClaude: 1 });
  const D6 = ['TST0061', 'TST0062', 'TST0063', 'TST0064', 'TST0065', 'TST0066', 'TST0067'];
  j = jr.create({ itemLabel: '단순 문서', screens: D6, mode: 'par', maxPar: 10 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('업무별 동시 상한 6', a.status === 'done' && maxOverlap('times.txt') === 6, `겹침 ${maxOverlap('times.txt')}`);
  reset('times.txt'); j = jr.create({ itemLabel: '느린 업무', screens: D6.slice(0, 5), mode: 'par', maxPar: 10 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('상한 없는 업무는 공용 상한 3', a.status === 'done' && maxOverlap('times.txt') === 3, `겹침 ${maxOverlap('times.txt')}`);
  reset('.vibe/ctimes.txt'); j = jr.create({ itemLabel: '단순 AI', screens: D6.slice(0, 4), mode: 'par', maxPar: 4 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('업무별 AI 세션 상한(공용 1 이어도 2개 이상 겹침)', a.status === 'done' && maxOverlap('.vibe/ctimes.txt') >= 2, `겹침 ${maxOverlap('.vibe/ctimes.txt')} ${stt(a)}`);
  chk('업무 목록에 상한이 실림', jr.batchItems().find(x => x.label === '단순 AI').maxClaude === 4 && jr.batchItems().find(x => x.label === '느린 업무').maxPar === 0);
  reset('.vibe/ctimes.txt'); reset('times.txt');
  // 4) CheckList 형태(스스로 부하 입장) = 부하 기준과 무관하게 최대 동시 수만 적용
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 0, jobRampSec: 60 });
  chk('CheckList 형태 판별', jr.batchItems().find(x => x.label === 'CheckList 형태').selfAdmit === true && jr.batchItems().find(x => x.label === '느린 업무').selfAdmit === false);
  j = jr.create({ itemLabel: 'CheckList 형태', screens: ['TST0031', 'TST0032', 'TST0033'], mode: 'par', maxPar: 2 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('CheckList 형태 = 부하 판정을 겹쳐 하지 않음(겹침 2)', a.status === 'done' && maxOverlap('times.txt') === 2, `겹침 ${maxOverlap('times.txt')}`);
  // 5) 동시 Claude 세션 상한 1 — 화면 3개가 동시에 돌아도 Claude 는 1개씩
  setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, jobMaxClaude: 1 });
  j = jr.create({ itemLabel: 'Claude 업무', screens: ['TST0041', 'TST0042', 'TST0043'], mode: 'par', maxPar: 3 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('Claude 세션 상한 1 = Claude 겹침 1 · 전부 완료', a.status === 'done' && a.screens.every(s => s.status === 'done') && maxOverlap('.vibe/ctimes.txt') === 1, `Claude 겹침 ${maxOverlap('.vibe/ctimes.txt')}`);
  reset('.vibe/ctimes.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, jobMaxClaude: 2 });
  j = jr.create({ itemLabel: 'Claude 업무', screens: ['TST0051', 'TST0052', 'TST0053'], mode: 'par', maxPar: 3 }); jr.start(j.id); a = await waitEnd(j.id);
  chk('Claude 세션 상한 2 = Claude 겹침 2', a.status === 'done' && maxOverlap('.vibe/ctimes.txt') === 2, `Claude 겹침 ${maxOverlap('.vibe/ctimes.txt')}`);
  const ev = fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  chk('세션 자리 대기 사건 기록', ev.some(e => e.type === 'claude.wait' && e.reason === 'gate' && e.ms_wait > 500));
  { // 개선안 20261201065648_REVIEW: 자리 대기를 그 단계 끝 기록 ms_wait 에 남김(ms_run 은 대기 포함 그대로)
    const sw = ev.filter(e => e.type === 'step.end' && e.ms_wait > 500);
    chk('자리 대기한 단계 끝 기록 ms_wait > 500, ms_run ≥ ms_wait', sw.length >= 1 && sw.every(e => e.ms_run >= e.ms_wait), sw.map(e => `${e.screen} ${e.name} run ${e.ms_run} wait ${e.ms_wait}`).join(' | ')); }
  { // 5-1) 개선안 20261210040847_SELF(R320): 자리를 기다리는 중 orch.jobMaxClaude 1 → 2 = 앞 화면이 끝나기 전에 다음 화면 Claude 시작, 계속 기다리는 화면의 카드 대기 글은 새 상한
    //   자리를 얻은 화면은 대기 글이 없어지므로 대기 글 확인용으로 화면 3개를 씀(1 실행, 2 대기 → 상한 2 → 2 실행, 1 대기)
    reset('.vibe/ctimes.txt'); W('.vibe/cms.txt', '9000'); const lim = n => setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0, jobMaxClaude: n }); lim(1);
    const ct = k => { try { return fs.readFileSync(path.join(root, '.vibe/ctimes.txt'), 'utf8').trim().split('\n').map(l => l.split(' ')).filter(x => x[0] === k).map(x => Number(x[1])); } catch { return []; } };
    const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await sleep(50); } return !!fn(); };
    const cards = n => jr.get(j.id).screens.filter(s => s.status === 'run' && String(s.prog || '').includes(`대기: AI Agent 세션 자리(상한 ${n}개 사용 중)`)).map(s => s.id);
    const got = []; let tCh = 0; const unG = jr.on((id, kind, d) => { if (kind === 'log' && tCh && /AI Agent 세션 자리 확보/.test(d.text)) got.push({ id: d.screen, ms: Date.now() - tCh }); });
    j = jr.create({ itemLabel: 'Claude 업무', screens: ['TST0054', 'TST0055', 'TST0056'], mode: 'par', maxPar: 3 }); jr.start(j.id);
    const pre = await until(() => ct('S').length === 1 && cards(1).length === 2, 8000); const before = cards(1);
    chk('상한 1 = 1개 실행, 2개 카드 대기 글 상한 1개', pre, `시작 ${ct('S').length} · 대기 ${before.join(' ')}`);
    tCh = Date.now(); lim(2); await until(() => got.length >= 1 && ct('S').length >= 2 && cards(2).length === 1, 8000);
    const S = ct('S'); const E = ct('E'); const card2 = cards(2); const card1 = cards(1); W('.vibe/cms.txt', '900'); // 세 번째 화면은 짧게
    chk('대기 중 상한 1 → 2 = 5초 안에 두 번째 화면 자리 확보 · 앞 화면 끝나기 전 Claude 시작', got.length === 1 && got[0].ms <= 5500 && before.includes(got[0].id) && S.length === 2 && E.length === 0, `자리 ${JSON.stringify(got)} · Claude 시작 ${S.length >= 2 ? S[1] - tCh : '-'}ms · 끝 ${E.length}`); // 다시 읽기 주기 5초 + 이벤트 지연 0.5초
    chk('계속 기다리는 화면 카드 대기 글 = 상한 2개', card2.length === 1 && got.length === 1 && card2[0] !== got[0].id && before.includes(card2[0]) && card1.length === 0, `상한 2개 ${card2.join(' ')} · 상한 1개 ${card1.length}건`);
    a = await waitEnd(j.id); unG(); reset('.vibe/cms.txt');
    chk('상한 1 → 2 뒤 전부 완료 · Claude 겹침 2', a.status === 'done' && a.screens.every(s => s.status === 'done') && maxOverlap('.vibe/ctimes.txt') === 2, `Claude 겹침 ${maxOverlap('.vibe/ctimes.txt')} · ${stt(a)}`);
  }
  // 6) VMO 일시 중지(서버 이상 사건) → 사건 해결 → 다시 진행
  reset('times.txt'); watch.init(p, {}); jr.attachWatch(watch);
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0061', 'TST0062', 'TST0063'], mode: 'seq' }); jr.start(j.id); await sleep(400);
  const inc = watch.raise('R6', { sig: 'R6|listen|8080', title: '서버 응답 없음 — BE 포트 8080', evidence: { port: 8080 } });
  await sleep(200); const mid = jr.get(j.id);
  chk('서버 이상 사건 → 작업 일시 중지 요청', mid.status === 'pausing' && mid.pausedBy === 'orch' && /VMO 일시 중지/.test(mid.note) && (watch.get(inc.id).actions || []).some(x => /VMW 작업 1건 일시 중지/.test(x.what)), mid.status + ' ' + mid.note);
  a = await waitEnd(j.id); chk('실행 중 화면은 끝까지 · 새 화면 시작 안 함', a.status === 'paused' && stt(a) === 'TST0061:done TST0062:wait TST0063:wait', stt(a));
  watch.update(inc.id, { status: 'resolved' }, { by: 'VMO', what: '서버 재기동 완료' });
  await sleep(300); chk('사건 해결 → 작업 다시 진행', jr.get(j.id).status === 'running', jr.get(j.id).status);
  a = await waitEnd(j.id); chk('다시 진행 뒤 전부 완료', a.status === 'done' && a.screens.every(s => s.status === 'done'), stt(a));
  // 6-1) 개선안 20261201104233_SELF(R320): 실행 중에 순차·동시와 최대 화면 수를 바꾸면 바로 적용
  const tl = () => { try { return fs.readFileSync(path.join(root, 'times.txt'), 'utf8').trim().split('\n').map(l => l.split(' ')).map(x => ({ k: x[0], id: x[1], t: Number(x[2]) })); } catch { return []; } };
  const startAfterAll = (id, ids) => { const L = tl(); const s = (L.find(x => x.k === 'S' && x.id === id) || {}).t; const e = Math.max(...L.filter(x => x.k === 'E' && ids.includes(x.id)).map(x => x.t)); return s >= e; };
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 101, jobLoadMemFreeMinMB: 0, jobRampSec: 0 });
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0081', 'TST0082', 'TST0083', 'TST0084'], mode: 'par', maxPar: 1 }); jr.start(j.id); await sleep(300);
  let r = await jr.setPar(j.id, { maxPar: 3 });
  chk('실행 중 늘림 = 대기 화면 2개 바로 시작', r.ok && r.started === 2 && r.running === 3 && /대기 화면 2개 바로 시작/.test(r.text) && jr.get(j.id).parNote.text === r.text, JSON.stringify(r));
  a = await waitEnd(j.id); chk('늘린 뒤 겹침 3 · 전부 완료', a.status === 'done' && maxOverlap('times.txt') === 3, `겹침 ${maxOverlap('times.txt')} · ${stt(a)}`);
  reset('times.txt'); j = jr.create({ itemLabel: '느린 업무', screens: ['TST0085', 'TST0086', 'TST0087', 'TST0088'], mode: 'par', maxPar: 3 }); jr.start(j.id); await sleep(300);
  r = await jr.setPar(j.id, { maxPar: 1 }); a = await waitEnd(j.id);
  chk('실행 중 줄임 = 실행 중 3개는 끝까지, 4번째는 3개가 끝난 뒤 시작', r.ok && r.started === 0 && /실행 중 3개는 끝까지 둠/.test(r.text) && a.status === 'done' && startAfterAll('TST0088', ['TST0085', 'TST0086', 'TST0087']), `${r.text} · ${stt(a)}`);
  reset('times.txt'); j = jr.create({ itemLabel: '느린 업무', screens: ['TST0089', 'TST0090', 'TST0091'], mode: 'par', maxPar: 2 }); jr.start(j.id); await sleep(300);
  r = await jr.setPar(j.id, { mode: 'seq' }); a = await waitEnd(j.id);
  chk('실행 중 순차 전환 = 3번째는 앞 2개가 끝난 뒤 시작', r.ok && r.eff === 1 && /^순차로 바꿈/.test(r.text) && a.mode === 'seq' && a.status === 'done' && startAfterAll('TST0091', ['TST0089', 'TST0090']), `${r.text} · ${stt(a)}`);
  reset('times.txt'); setCfg('DB_FE', { jobLoadCpuMax: 0, jobLoadMemFreeMinMB: 0, jobRampSec: 0 });
  j = jr.create({ itemLabel: '느린 업무', screens: ['TST0092', 'TST0093'], mode: 'par', maxPar: 1 }); jr.start(j.id); await sleep(300);
  r = await jr.setPar(j.id, { maxPar: 2 }); a = await waitEnd(j.id);
  chk('부하 기준 초과에서 늘림 = 바로 시작 0개 · 사유 표시', r.ok && r.started === 0 && /부하 기준 초과/.test(r.why) && /나머지는 부하 기준 초과/.test(r.text) && maxOverlap('times.txt') === 1, r.text);
  r = await jr.setPar(a.id, { mode: 'par', maxPar: 99 }); const saved = JSON.parse(fs.readFileSync(path.join(vibeDir, 'jobs', a.id, 'job.json'), 'utf8'));
  chk('끝난 작업 = 상한으로 자르고 값만 저장', r.ok && r.maxPar === 3 && /상한 3개로 줄임/.test(r.text) && /끝나 적용할 화면 없음/.test(r.text) && saved.maxPar === 3 && saved.parNote.text === r.text, r.text);
  chk('없는 작업 = 거부', (await jr.setPar('J00000000_000000', { maxPar: 2 })).ok === false);
  // 7) 화면을 만들거나 고치는 업무 = UI/DB MODE 에서만
  let bi = jr.batchItems().find(x => x.label === '새 화면 생성'); chk('UI/DB MODE = 생성 업무 고를 수 있음', bi.gen === true && bi.disabled === false);
  setCfg('DB_ONLY', {}); bi = jr.batchItems().find(x => x.label === '새 화면 생성');
  chk('DB MODE = 생성 업무 비활성 + 사유', bi.disabled === true && /UI\/DB MODE 에서만/.test(bi.why) && jr.batchItems().find(x => x.label === '느린 업무').disabled === false);
  let threw = ''; try { jr.create({ itemLabel: '새 화면 생성', screens: ['TST0071'] }); } catch (e) { threw = e.message; } chk('DB MODE 에서 생성 업무 작업 만들기 = 거부', /DB MODE/.test(threw), threw);
  watch.dispose(); st.dispose(); await sleep(600); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
