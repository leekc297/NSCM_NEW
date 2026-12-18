// 재개 때 끊긴 실행의 남은 프로세스 정리 시험(2026-11-20 19:08 실측: 다시 로드 뒤 run_verify·Playwright 고아가 남아 재개 실행이 잠금 대기)
//   사용: node test/t_reap_orphans.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reap-')); const p = { root, vibeDir: path.join(root, '.vibe') };
const wb = require(path.join(dir, 'workbench'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const sleep = t => new Promise(r => setTimeout(r, t));
(async () => {
  if (process.platform !== 'win32') { console.log('SKIP win32 전용'); process.exit(0); }
  // 단계 프로세스(cmd) → node 자식 → node 손자. cmd 를 먼저 끝내 고아를 만든다(다시 로드로 VM·cmd 가 사라진 상태)
  const gpid = path.join(root, 'g.pid');
  const kid = `const cp=require('child_process');const g=cp.spawn(process.execPath,['-e','setTimeout(()=>{},60000)'],{stdio:'ignore'});require('fs').writeFileSync(${JSON.stringify(gpid)},String(process.pid)+' '+g.pid);setTimeout(()=>{},60000);`;
  const t0 = Date.now(); const c = cp.spawn(`"${process.execPath}" -e "${kid.replace(/"/g, '\\"')}"`, { shell: true, stdio: 'ignore' });
  for (let i = 0; i < 50 && !fs.existsSync(gpid); i++) await sleep(100);
  const [kpid, gp] = fs.readFileSync(gpid, 'utf8').trim().split(' ').map(Number);
  chk('준비: 자식·손자 실행 중', alive(kpid) && alive(gp), `${kpid} ${gp}`);
  cp.spawnSync('taskkill', ['/PID', String(c.pid), '/F']); await sleep(500); // cmd 만 끝냄(트리 아님)
  chk('준비: cmd 없음 · 자식 고아로 남음', !alive(c.pid) && alive(kpid) && alive(gp));
  // 기록 주인 VM 이 살아 있으면(다른 창이 돌리는 중) 건드리지 않음
  const live = await wb._reapOrphans(p, { runId: 'T_1', screen: 'TST0001', ownerPid: process.ppid || 4, pids: [{ pid: c.pid, ms: t0 }] });
  chk('주인 VM 살아 있음 = 정리 안 함', live.length === 0 && alive(kpid));
  const r = await wb._reapOrphans(p, { runId: 'T_1', screen: 'TST0001', ownerPid: 999999, pids: [{ pid: c.pid, ms: t0 }] });
  await sleep(500);
  chk('주인 VM 없음 = 남은 자식·손자 종료', !alive(kpid) && !alive(gp), JSON.stringify(r));
  chk('정리 결과 2개 이상(node)', r.length >= 2 && r.every(x => /node/i.test(x.name)), JSON.stringify(r));
  // 개선안 20261211154309_INC: 사건 파일이 없어도 예외로 끝내지 않고 FAIL 로 판정, 목록 조회 실패 사유를 같이 냄
  const evs = () => { try { return fs.readFileSync(path.join(p.vibeDir, 'orch', 'events.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)); } catch { return []; } };
  const fails = id => evs().filter(e => e.type === 'proc.reap.fail' && e.runId === id); const whys = id => fails(id).map(e => `목록 조회 실패 ${e.why} ${e.dur}ms`).join(' / ');
  chk('사건 proc.reap 기록', evs().some(e => e.type === 'proc.reap' && e.runId === 'T_1'), whys('T_1'));
  // 기록 시각보다 먼저 생긴 프로세스(PID 재사용)는 건드리지 않음
  const old = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{},20000)'], { stdio: 'ignore' }); await sleep(300);
  const r2 = await wb._reapOrphans(p, { runId: 'T_2', ownerPid: 999999, pids: [{ pid: old.pid, ms: Date.now() + 60000 }] });
  chk('생성 시각이 다르면(PID 재사용) 정리 안 함', r2.length === 0 && alive(old.pid));
  try { old.kill(); } catch { }
  chk('pids 없는 기록 = 정리 안 함', (await wb._reapOrphans(p, { runId: 'T_3', ownerPid: 999999 })).length === 0);
  // 목록 조회 실패(PATH 를 비워 powershell 을 못 찾음) = [] 와 proc.reap.fail 사건 1건, 오류 기록 1건
  const errs = []; const off = require(path.join(dir, 'orch-errlog')).on(e => errs.push(e)); const PATH0 = process.env.PATH; let r4 = null;
  process.env.PATH = ''; try { r4 = await wb._reapOrphans(p, { runId: 'T_4', screen: 'TST0001', ownerPid: 999999, pids: [{ pid: 999998, ms: Date.now() }] }); } finally { process.env.PATH = PATH0; off(); }
  const f4 = fails('T_4');
  chk('목록 조회 실패 = [] 와 사건 proc.reap.fail 1건', Array.isArray(r4) && r4.length === 0 && f4.length === 1 && !!f4[0].why && f4[0].screen === 'TST0001' && typeof f4[0].dur === 'number', JSON.stringify(f4));
  chk('목록 조회 실패 = 오류 기록 reapOrphans.list 1건', errs.filter(e => e.fn === 'reapOrphans.list').length === 1, errs.map(e => e.msg).join(' / '));
  // 개선안 20261210001447_SELF(R463): 실행 중 중지 = 부모(cmd)가 먼저 끝난 프로그램도 종료, 다음 단계는 띄우지 않음
  const pick = (rows, pids) => [...wb._leftoverSet(rows.join('\r\n'), pids).keys()].join();
  chk('끝난 단계 PID 를 다시 받은 다른 프로그램의 자식은 고르지 않음', pick(['700|50|5000|a.exe', '701|50|90000|b.exe', '702|700|6000|c.exe'], [{ pid: 50, ms: 4000, end: 8000 }]) === '700,702', pick(['700|50|5000|a.exe', '701|50|90000|b.exe', '702|700|6000|c.exe'], [{ pid: 50, ms: 4000, end: 8000 }]));
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
  const longJs = path.join(root, 'left.js'); const lpid = path.join(root, 'left.pid'); fs.writeFileSync(longJs, `require('fs').writeFileSync(${JSON.stringify(lpid)}, String(process.pid)); setTimeout(() => { }, 60000);`);
  const markJs = path.join(root, 'mark.js'); const mark = path.join(root, 'mark.txt'); fs.writeFileSync(markJs, `require('fs').writeFileSync(${JSON.stringify(mark)}, 'run');`);
  // node 자리에 'start "" /b node' = 단계 프로세스(cmd)는 바로 끝나고 띄운 프로그램만 남음
  const p2 = Object.assign({}, p, { extDir: dir, genDir: path.join(root, 'gen'), outDir: path.join(root, 'facts'), tobeDir: path.join(root, 'fe'), promptsDir: path.join(root, 'prompts'), node: 'start "" /b node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' });
  const tasks = { 'T.left': { id: 'T.left', title: '외부 프로그램 띄움', kind: 'node', script: longJs, args: [], cwd: root }, 'T.mark': { id: 'T.mark', title: '다음 단계', kind: 'node', script: markJs, args: [], cwd: root } };
  const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p2, loadSteps: () => ({}), findTask: id => tasks[id] || null, collectInputs: async (t, preset) => Object.assign({}, p2, { inputs: Object.assign({}, preset || {}) }),
    subst: t => String(t == null ? '' : t), buildArgs: t => t.args || [], openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
  const { ChainRunner } = require(path.join(dir, 'chain-runner')); const run = new ChainRunner(api, { id: 'TST0002', jobId: '', autoAnswer: false, onLog: () => { }, onStep: () => { }, onNote: () => { } });
  const other = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { stdio: 'ignore' }); // 이 실행이 띄우지 않은 프로그램
  const fin = run.run({ kind: 'chain', label: '중지 정리 시험', chainId: 'tstop', steps: [{ task: 'T.left', title: '1. 외부 프로그램' }, { task: 'T.mark', title: '2. 다음 단계' }] });
  for (let i = 0; i < 100 && !(fs.existsSync(lpid) && fs.readFileSync(lpid, 'utf8')); i++) await sleep(100);
  await sleep(800); const left = Number(fs.existsSync(lpid) ? fs.readFileSync(lpid, 'utf8') : 0); const st = evs().find(e => e.type === 'proc.start' && e.screen === 'TST0002') || {};
  chk('준비: 단계 프로세스(cmd)는 끝나고 띄운 프로그램만 실행 중', !!left && alive(left) && !!st.childPid && !alive(st.childPid), `cmd ${st.childPid} · 프로그램 ${left}`);
  run.stop({ by: '중지 단추', why: '시험' });
  const ended = await Promise.race([fin.then(() => true), sleep(25000).then(() => false)]); await sleep(500);
  chk('중지 = 남은 프로그램 종료', !!left && !alive(left), String(left));
  chk('중지 = 체인이 끝남', ended === true);
  const rp = evs().filter(e => e.type === 'proc.reap' && e.by === 'stop');
  chk('사건 proc.reap 1건(by stop, runId, 화면)', rp.length === 1 && rp[0].screen === 'TST0002' && /^TST0002_\d+$/.test(rp[0].runId) && rp[0].pids.includes(left), JSON.stringify(rp));
  chk('중지 뒤 다음 단계를 띄우지 않음', !fs.existsSync(mark) && evs().filter(e => e.type === 'proc.start' && e.screen === 'TST0002').length === 1);
  chk('이 실행이 띄우지 않은 프로그램은 그대로', alive(other.pid)); try { other.kill(); } catch { }
  if (left && alive(left)) try { process.kill(left); } catch { }
  // 개선안 20261214122329_SELF: cmd → node(중간, 실행 중) → node(먼저 끝남) → 프로그램(detached = node 작업 개체에 묶이지 않는 외부 프로그램). 실행 중 자손 기록으로 부모가 끝난 프로그램도 중지 때 종료
  { const mid = path.join(root, 'mid.js'); const ppid = path.join(root, 'prog.pid'); const bJs = path.join(root, 'b.js');
    fs.writeFileSync(bJs, `const g=require('child_process').spawn(process.execPath,['-e','setTimeout(()=>{},60000)'],{stdio:'ignore',detached:true,windowsHide:true});require('fs').writeFileSync(${JSON.stringify(ppid)},String(g.pid));setTimeout(()=>process.exit(0),9000);`);
    fs.writeFileSync(mid, `require('child_process').spawn(process.execPath,[${JSON.stringify(bJs)}],{stdio:'ignore'});setTimeout(()=>{},60000);`);
    const p3 = Object.assign({}, p2, { node: 'node' }); const tasks3 = { 'T.mid': { id: 'T.mid', title: '중간 프로세스', kind: 'node', script: mid, args: [], cwd: root }, 'T.mark': tasks['T.mark'] };
    const api3 = Object.assign({}, api, { paths: () => p3, findTask: id => tasks3[id] || null, collectInputs: async (t, preset) => Object.assign({}, p3, { inputs: Object.assign({}, preset || {}) }) });
    const ENV0 = process.env.VM_DESC_POLL_MS; process.env.VM_DESC_POLL_MS = '700';
    const run3 = new ChainRunner(api3, { id: 'TST0003', jobId: '', autoAnswer: false, onLog: () => { }, onStep: () => { }, onNote: () => { } });
    const fin3 = run3.run({ kind: 'chain', label: '중간 프로세스 정리 시험', chainId: 'tstop3', steps: [{ task: 'T.mid', title: '1. 중간' }, { task: 'T.mark', title: '2. 다음 단계' }] });
    for (let i = 0; i < 100 && !(fs.existsSync(ppid) && fs.readFileSync(ppid, 'utf8')); i++) await sleep(100);
    const prog = Number(fs.existsSync(ppid) ? fs.readFileSync(ppid, 'utf8') : 0);
    await sleep(10000); // 중간 node(b.js) 가 끝날 때까지(자손 조회 1번 = powershell 2~5초)
    chk('준비: 프로그램 실행 중, 부모 node 끝남', !!prog && alive(prog), String(prog));
    run3.stop({ by: '중지 단추', why: '시험' });
    await Promise.race([fin3, sleep(25000)]);
    for (let i = 0; i < 100 && !evs().some(e => e.type === 'proc.reap' && e.screen === 'TST0003') && alive(prog); i++) await sleep(100); await sleep(300); // 정리는 중지 1초 뒤 목록 조회로 비동기 진행
    if (ENV0 == null) delete process.env.VM_DESC_POLL_MS; else process.env.VM_DESC_POLL_MS = ENV0;
    chk('중지 = 부모가 먼저 끝난 프로그램 종료', !!prog && !alive(prog), String(prog));
    const rp3 = evs().filter(e => e.type === 'proc.reap' && e.by === 'stop' && e.screen === 'TST0003');
    chk('사건 proc.reap 1건(TST0003, 프로그램 PID 포함)', rp3.length === 1 && rp3[0].pids.includes(prog), JSON.stringify(rp3));
    if (prog && alive(prog)) try { process.kill(prog); } catch { } }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
