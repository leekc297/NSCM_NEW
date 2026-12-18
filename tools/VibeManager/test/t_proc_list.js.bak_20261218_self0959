// 프로세스 목록 조회 1곳(procList) 시험(개선안 20261214160357_SELF)
//   사례 3건 재현: 보고 뒤 조회가 확장 메인 스레드를 막음, 재개 정리 조회 실패가 빈 목록으로 보임, git 쓰기 작업 조회 실패 때 index.lock 을 치움
//   조회 명령(powershell)만 가짜로 바꿈: slow = 60초 자는 node(시한 초과), 그 밖의 문자열 = 그 줄을 출력하고 종료코드 0, fail = 종료코드 3.
//   시한은 시험용 1초(VM_TEST_DESC_FULL=1 이면 코드 값 8초 그대로). taskkill 은 부르지 않고 기록만 함
//   사용: node test/t_proc_list.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
if (process.platform !== 'win32') { console.log('SKIP win32 전용'); process.exit(0); }
process.env.VM_TEST_CLAUDE_IDLE_MS = '300'; process.env.VM_TEST_CLAUDE_BGEND_MS = '800'; process.env.VM_TEST_NO_DESC = '0';
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'proclist-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(vibeDir, { recursive: true });
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : String(x).slice(0, 600))); if (!c) ok = false; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(20); } return !!f(); };

// ── 가짜 powershell, taskkill. workbench 로드 전에 건다(proc-registry 가 로드 때 동기 함수를 복사함) ──
const full = process.env.VM_TEST_DESC_FULL === '1'; const LIM = full ? 8000 : 1000;
let plan = ['slow'], asked = [], syncQ = 0, kills = [];
const isQ = (f, a) => f === 'powershell' && /Win32_Process/.test((a || []).join(' '));
const argv = v => v === 'slow' ? ['-e', 'setTimeout(()=>{},60000)'] : v === 'fail' ? ['-e', 'process.exit(3)'] : ['-e', `process.stdout.write(${JSON.stringify(v)})`];
const next = () => (plan.length > 1 ? plan.shift() : plan[0]); const tmo = o => Object.assign({}, o, { timeout: full ? o.timeout : 1000 });
const raw = { execFile: cp.execFile, spawnSync: cp.spawnSync, spawn: cp.spawn };
cp.execFile = function (f, a, o, cb) { if (!isQ(f, a)) return raw.execFile.apply(cp, arguments); asked.push({ at: Date.now(), timeout: o.timeout }); return raw.execFile.call(cp, process.execPath, argv(next()), tmo(o), cb); };
cp.spawnSync = function (f, a, o) {
  if (isQ(f, a)) { syncQ++; return raw.spawnSync.call(cp, process.execPath, argv(next()), tmo(o)); }
  if (f === 'taskkill') { kills.push({ at: Date.now(), pid: Number(a[1]), sync: true }); return { status: 0 }; }
  return raw.spawnSync.apply(cp, arguments);
};
cp.spawn = function (f, a) { if (f === 'taskkill') { kills.push({ at: Date.now(), pid: Number(a[1]), sync: false }); return raw.spawn.call(cp, process.execPath, ['-e', ''], { windowsHide: true, stdio: 'ignore' }); } return raw.spawn.apply(cp, arguments); };
const reset = (...v) => { plan = v; asked = []; syncQ = 0; kills = []; };

const wbm = require(path.join(dir, 'workbench')); const WB = wbm._WB;
const errs = []; require(path.join(dir, 'orch-errlog')).on(e => errs.push(e));
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), node: 'node', python: 'python', claude: 'claude', claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
const evs = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } };
const mk = (inst, free) => { const posts = []; return Object.assign(Object.create(WB.prototype), { inst, titleId: '', headless: true, orch: false, quiet: true, claudeProc: null, claudeSession: null, free, posts, post: m => posts.push(Object.assign({ _at: Date.now() }, m)), attached: [], procs: new Map(), pq: [], getState: () => ({ id: '' }), api: { paths: () => p, findTask: () => null, pageDirOf: () => '' } }); };
// 이벤트 루프 틈: 50ms 틱 사이의 가장 긴 간격
const gapMeter = () => { let last = Date.now(), gap = 0; const iv = setInterval(() => { const t = Date.now(); gap = Math.max(gap, t - last); last = t; }, 50); return () => { clearInterval(iv); return Math.max(gap, Date.now() - last); }; };
const HJ = split => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false, vma: { ownerSplit: split } }));
// 가짜 claude: 백그라운드 작업 1건을 띄우고 보고. 입력이 닫히면 종료
function fakeBg() {
  let buf = ''; const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(); } });
  process.stdin.on('end', () => setTimeout(() => process.exit(0), 30));
  function turn() {
    out({ type: 'system', subtype: 'init', session_id: 's1' });
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'tu1', name: 'Bash', input: { command: 'python cap_watch.py J20261203_231500', run_in_background: true } }] } });
    out({ type: 'system', subtype: 'task_started', task_id: 'bgA', tool_use_id: 'tu1', description: 'Watch CheckList', task_type: 'local_bash', is_backgrounded: true });
    out({ type: 'assistant', message: { content: [{ type: 'text', text: '보고' }] } });
    out({ type: 'result', subtype: 'success', is_error: false, num_turns: 2, duration_ms: 5, result: 'ok', session_id: 's1' });
  }
}
const fb = W('.vibe/fake_bg.js', `(${fakeBg.toString()})();\n`); const pc = Object.assign({}, p, { claude: W('.vibe/fake_bg.cmd', `@node "${fb}" %*\r\n`) });

(async () => {
  // ── procList 반환 값 ──
  reset('slow', '7|a.exe|x'); let r = await wbm._procList('Get-CimInstance Win32_Process', { p, by: 'T_ok' });
  chk('1 첫 조회 시간 초과, 다시 조회 성공 = ok true, 출력 그대로, 조회 2번(시한 8000ms)', r.ok === true && r.out === '7|a.exe|x' && asked.map(x => x.timeout).join() === '8000,8000', JSON.stringify([r, asked]));
  chk('1 성공 = proc.list.fail 없음', !evs().some(e => e.type === 'proc.list.fail'));
  reset('slow'); r = await wbm._procList('Get-CimInstance Win32_Process', { p, by: 'T_late', runId: 'R1', screen: 'TST0001' }); let f = evs().filter(e => e.type === 'proc.list.fail' && e.by === 'T_late');
  chk('1 두 번 시간 초과 = ok false, why ETIMEDOUT, 사건 1건(by, why, dur, runId), 오류 기록 1건', r.ok === false && r.why === 'ETIMEDOUT' && asked.length === 2 && f.length === 1 && f[0].why === 'ETIMEDOUT' && f[0].dur >= LIM * 2 - 100 && f[0].runId === 'R1' && errs.filter(e => e.fn === 'T_late.list').length === 1, JSON.stringify([r, f]));
  reset('fail'); r = await wbm._procList('Get-CimInstance Win32_Process', { p, by: 'T_code' });
  chk('1 종료코드 3 = ok false, 다시 조회 안 함', r.ok === false && /종료코드 3/.test(r.why) && asked.length === 1, JSON.stringify(r));
  reset(''); r = await wbm._procList('Get-CimInstance Win32_Process', { p, by: 'T_empty' });
  chk('1 빈 목록 = ok true(실패와 구분)', r.ok === true && r.out === '', JSON.stringify(r));
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk("1 workbench.js 동기 powershell 조회 0건", (src.match(/cp\.spawnSync\('powershell'/g) || []).length === 0);

  // ── (가) 보고 뒤 조회 ──
  for (const [nm, split, ev] of [['bgOnly', false, 'claude.bgOnly'], ['감시 인계', true, 'claude.watchHandoff']]) {
    HJ(split); reset('slow'); const b = mk(split ? 2 : 1, true); const stopGap = gapMeter(); const pr = b.askClaudeCore(pc, '감시 띄우고 보고', false, { source: 'prompt' });
    const mine = () => evs().find(e => e.type === ev && e.wb === b.inst); const got = await until(mine, full ? 40000 : 12000); const gap = stopGap(); const e = mine() || {};
    const done = b.posts.find(m => m.type === 'run' && m.state === 'done'); const note = b.posts.find(m => m.type === 'chat' && m.role === 'meta' && /^보고 완료/.test(m.text || ''));
    chk(`(가) ${nm}: 조회 중 이벤트 루프 틈 1초 미만, 동기 조회 0`, got && gap < 1000 && syncQ === 0 && asked.length === 2, JSON.stringify({ got, gap, syncQ, asked }));
    chk(`(가) ${nm}: 마감이 먼저, 안내 글은 조회 뒤`, !!done && !!note && note._at - done._at >= LIM * 2 - 300, JSON.stringify([done, note]));
    chk(`(가) ${nm}: 조회 실패 = 안내 글과 사건에 '후속 작업 확인 불가'`, !!note && /후속 작업 확인 불가/.test(note.text) && e.note === '후속 작업 확인 불가' && e.tasks.length === 1 && e.pids.length === 0, JSON.stringify([note, e]));
    if (split) {
      const end = await Promise.race([pr, sleep(8000).then(() => null)]); const ce = evs().find(x => x.type === 'claude.end' && x.wb === b.inst);
      const wl = fs.readFileSync(path.join(vibeDir, 'orch', 'vma_watch.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
      chk('(가) 감시 인계: 입력 닫기는 조회를 2초까지만 기다림, 원장 1줄', !!end && end.code === 0 && !!ce && ce.ms - done._at < 3500 && wl.length === 1 && wl[0].note === '후속 작업 확인 불가', JSON.stringify([end, ce && ce.ms - done._at, wl]));
    } else { b.claudeProc.stdin.end(); reset(''); await Promise.race([pr, sleep(8000)]); }
  }

  // ── (나) 재개 정리 ──
  const rec = { runId: 'T_R', screen: 'TST0001', ownerPid: 999999, pids: [{ pid: 999998, ms: Date.now() }] };
  reset('slow'); let sg = gapMeter(); r = await wbm._reapOrphans(p, rec); let gap = sg(); const mineR = t => evs().filter(e => e.type === t && e.runId === 'T_R');
  chk('(나) reapOrphans 조회 실패 = [], 사건 proc.list.fail 1건과 proc.reap.fail 1건', Array.isArray(r) && !r.length && mineR('proc.list.fail').length === 1 && mineR('proc.list.fail')[0].by === 'reapOrphans' && mineR('proc.reap.fail').length === 1 && mineR('proc.reap.fail')[0].why === 'ETIMEDOUT', JSON.stringify(evs().filter(e => e.runId === 'T_R')));
  chk('(나) 조회 중 이벤트 루프 틈 1초 미만, 동기 조회 0', gap < 1000 && syncQ === 0, `${gap}ms ${syncQ}`);

  // ── (다) git 쓰기 작업 조회 실패 ──
  const g = path.join(root, 'repo'); fs.mkdirSync(g); const gi = raw.spawnSync.call(cp, 'git', ['init', '-q'], { cwd: g, encoding: 'utf8', windowsHide: true }); if (gi.status !== 0) throw new Error(`git init 실패 ${gi.stderr || gi.error}`);
  const lock = path.join(g, '.git', 'index.lock'); const stales = () => fs.readdirSync(path.join(g, '.git')).filter(n => n.startsWith('index.lock.stale_')); fs.writeFileSync(lock, 'x');
  const gate = async opt => { const out = []; return { ret: await wbm._gitLockGate({ out: (c, t) => out.push(t), api: { paths: () => p } }, g, '시험', Object.assign({ pollMs: 20 }, opt)), text: out.join('') }; };
  reset('slow'); r = await gate({ maxWaitMs: 300 });
  chk('(다) gitWriters 조회 실패 = index.lock 그대로, 상한 뒤 중단', r.ret === false && fs.existsSync(lock) && !stales().length && /조회.*실패.*시간 초과/.test(r.text) && evs().some(e => e.type === 'proc.list.fail' && e.by === 'gitWriters'), JSON.stringify(r));
  reset('slow', 'slow', '12\t"git.exe" commit -q -m x\r\n', '12\t"git.exe" status\r\n'); r = await gate({});
  chk('(다) 실패 → 쓰기 작업 1개 → 없음 = 4번 조회 뒤에만 이름 변경', r.ret === true && asked.length === 4 && !fs.existsSync(lock) && stales().length === 1 && /다른 git 작업 1개/.test(r.text), JSON.stringify([r, asked.length]));

  // ── (라) (마) 중지 ──
  const stopWb = inst => { const b = mk(inst, true); b.claudeProc = { pid: 999990 + inst, exitCode: null, vmStopBy: '', vmPidRec: null }; b.procs.set('t', { child: { pid: 888880 + inst }, pidRec: null }); return b; };
  let b = stopWb(3); reset('slow'); b.stopAll({ sync: true }); await sleep(200);
  chk('(라) VS Code 종료(sync) 중지 = 조회 0번, 단계와 AI Agent 를 바로 종료', asked.length === 0 && syncQ === 0 && kills.filter(k => k.sync).map(k => k.pid).sort().join() === '888883,999993', JSON.stringify([asked, kills]));
  b = stopWb(4); reset('slow'); sg = gapMeter(); const t0 = Date.now(); b.stopAll(); const t1 = Date.now() - t0; const marked = !!b.stopReq && b.procs.get('t').stopped === true; const kNow = kills.map(k => k.pid).join();
  chk('(마) 중지 표시와 단계 프로세스 종료는 기다리지 않음', t1 < LIM && marked && kNow === '888884', JSON.stringify([t1, kNow])); // 개선안 20261217124020_INC: 전체 실행 부하에서 프로세스 생성 지연 654ms(2026-12-17 11:17), 기다림 판정은 조회 시한으로
  b.stopAll(); await until(() => kills.some(k => k.pid === 999994), 6000); gap = sg(); const ka = kills.filter(k => k.pid === 999994);
  await sleep(300); chk('(마) 조회가 늦어도 중지 뒤 2초대에 AI Agent 종료 1번(두 번 눌러도 1번), 틈 1초 미만', ka.length === 1 && kills.filter(k => k.pid === 999994).length === 1 && ka[0].at - t0 >= 1900 && ka[0].at - t0 < 3000 && gap < 1000 && syncQ === 0, JSON.stringify([ka.map(k => k.at - t0), gap]));
  b = stopWb(5); reset('41|python.exe|python measure.py'); b.stopAll(); await until(() => b.posts.some(m => /함께 종료되는 후속 작업/.test(m.text || '')), 2500);
  chk('(마) 목록을 받으면 AI Agent 종료와 안내 글(후속 작업 1개)', kills.some(k => k.pid === 999995) && b.posts.some(m => /함께 종료되는 후속 작업 1개/.test(m.text || '')), JSON.stringify([kills, b.posts]));
})().catch(e => { chk('예외', false, e.stack); }).then(() => {
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
