// 2026-12-03 사용자 'SSP0046 CHECKLIST 는 다른 세션의 작업. VMA 가 그 작업 종료 여부에 영향을 받으면 안 됨'
//   23:20 VMA 실행이 cap_watch.py 를 run_in_background 로 띄워 23:34:45 보고 뒤에도 실행이 '후속 작업 진행 중'으로 묶임.
//   ① VMA 창: 보고(result) 때 백그라운드 작업(is_backgrounded)만 남음 = 완료 마감(run done), claudeBgOnly, busy 표시 bg(claude 아님), 사건 claude.bgOnly
//   ② keep_alive 줄이 와도 입력이 열린 채 유지(다음 프롬프트를 같은 프로세스에 넣음) · 넣은 글에 합침 지시(pre)를 붙이지 않음 · 두 번째 보고도 완료 마감
//   ③ 마지막 백그라운드 작업 알림(task_notification) 뒤 새 턴 보고 = 입력을 닫고 프로세스 정상 종료(claude.end exit 0)
//   ④ VMU 창(free 아님): 종전처럼 보고 뒤 입력을 닫음. keep_alive 가 와도 닫힘 타이머가 취소되지 않음(종전 결함)
//   사용: node test/t_wb_vma_bgonly.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
process.env.VM_TEST_CLAUDE_IDLE_MS = '300'; process.env.VM_TEST_CLAUDE_BGEND_MS = '800'; process.env.VM_TEST_NO_DESC = '1';
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmabg-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(vibeDir, { recursive: true });
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
// ①~④ = 종전 bgOnly(harness.json vma.ownerSplit false). ⑤ ⑥ = 2026-12-09 개선안 20261205150853_VISION 소유 구분(ownerSplit 기본 true)
const HJ = split => W('tools/Harness/harness.json', JSON.stringify(Object.assign({ repairScope: 'DB_FE', llmReview: false }, split === undefined ? {} : { vma: { ownerSplit: split } })));
HJ(false);
// 가짜 claude: 입력 1줄마다 한 턴. 1번째 = 백그라운드 작업 시작 + 보고 + keep_alive. 2번째 = 보고 뒤 0.3초에 작업 알림 + 알림 턴 보고. 입력이 닫히면 종료
function fakeMain() {
  const fs = require('fs'), path = require('path'); let buf = ''; let n = 0; let ka = null;
  const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  const res = t => out({ type: 'result', subtype: 'success', is_error: false, num_turns: t, duration_ms: 5, session_id: 's1' });
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(ln); } });
  process.stdin.on('end', () => { fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), '<END>\n'); if (ka) clearInterval(ka); setTimeout(() => process.exit(0), 30); });
  function turn(ln) {
    n++; fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), ln + '\n');
    if (n === 1) {
      out({ type: 'system', subtype: 'init', session_id: 's1' });
      out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'tu1', name: 'Bash', input: { command: 'python cap_watch.py 17740', run_in_background: true } }] } });
      out({ type: 'system', subtype: 'task_started', task_id: 'bgA', tool_use_id: 'tu1', description: 'Watch SSP0046 CheckList queries', task_type: 'local_bash', is_backgrounded: true });
      out({ type: 'system', subtype: 'task_started', task_id: 'fgB', tool_use_id: 'tu2', description: 'foreground', task_type: 'local_bash', is_backgrounded: false });
      out({ type: 'system', subtype: 'task_notification', task_id: 'fgB', status: 'completed', summary: 'foreground' });
      out({ type: 'assistant', message: { content: [{ type: 'text', text: '보고 1' }] } }); res(10);
      ka = setInterval(() => out({ type: 'keep_alive' }), 100);
    } else if (n === 2) {
      out({ type: 'assistant', message: { content: [{ type: 'text', text: '보고 2' }] } }); res(2);
      setTimeout(() => {
        clearInterval(ka); ka = null;
        out({ type: 'system', subtype: 'task_notification', task_id: 'bgA', status: 'failed', summary: 'Background command failed with exit code 127' });
        out({ type: 'assistant', message: { content: [{ type: 'text', text: '알림 턴' }] } }); res(1);
      }, 1500);
    }
  }
}
// ⑤ 가짜 claude: 다른 작업 감시(cap_watch.py J20261203_231500)를 백그라운드로 띄우고 보고. 입력이 닫히지 않으면 2초 뒤 감시 알림 턴을 냄(실행기가 막아야 함)
function fakeWatch() {
  const fs = require('fs'), path = require('path'); let buf = ''; let t = null;
  const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(ln); } });
  process.stdin.on('end', () => { fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), '<END>\n'); if (t) clearTimeout(t); setTimeout(() => process.exit(0), 30); });
  function turn(ln) {
    fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), ln + '\n');
    out({ type: 'system', subtype: 'init', session_id: 'sw' });
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'tw1', name: 'Bash', input: { command: 'python cap_watch.py J20261203_231500', run_in_background: true } }] } });
    out({ type: 'system', subtype: 'task_started', task_id: 'bgW', tool_use_id: 'tw1', description: 'Monitor SSP0046 CheckList', task_type: 'local_bash', is_backgrounded: true });
    out({ type: 'assistant', message: { content: [{ type: 'text', text: '감시 띄움 보고' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 3, duration_ms: 5, session_id: 'sw' });
    t = setTimeout(() => { out({ type: 'system', subtype: 'task_notification', task_id: 'bgW', status: 'completed' }); out({ type: 'assistant', message: { content: [{ type: 'text', text: '감시 알림 턴' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, duration_ms: 5, session_id: 'sw' }); }, 2000);
  }
}
// ⑥ 가짜 claude: 이 요청 측정(measure.py)을 백그라운드로 띄우고 중간 보고. 1초 뒤 작업 끝 알림 + 최종 보고 턴. 입력이 닫히면 종료
function fakeOwn() {
  const fs = require('fs'), path = require('path'); let buf = '';
  const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(ln); } });
  process.stdin.on('end', () => { fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), '<END>\n'); setTimeout(() => process.exit(0), 30); });
  function turn(ln) {
    fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), ln + '\n');
    out({ type: 'system', subtype: 'init', session_id: 'so' });
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'to1', name: 'Bash', input: { command: 'python measure.py SMALL 40', run_in_background: true } }] } });
    out({ type: 'system', subtype: 'task_started', task_id: 'bgO', tool_use_id: 'to1', description: 'Run SMALL 40 MA measure', task_type: 'local_bash', is_backgrounded: true });
    out({ type: 'assistant', message: { content: [{ type: 'text', text: '측정 시작, 끝나면 보고' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 3, duration_ms: 5, session_id: 'so' });
    setTimeout(() => { out({ type: 'system', subtype: 'task_notification', task_id: 'bgO', status: 'completed' }); out({ type: 'assistant', message: { content: [{ type: 'text', text: '측정 최종 보고' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, duration_ms: 5, session_id: 'so' }); }, 1000);
  }
}
// ⑧ 가짜 claude: 개선안 20261210024501_INC. resume 시작 순서(task_notification → init → 0턴 빈 결과 → init → 보고). 글이 /compact 이면 0턴 빈 결과 1건으로 끝남
function fakePre() {
  let buf = ''; const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  const res = (t, r) => out({ type: 'result', subtype: 'success', is_error: false, num_turns: t, duration_ms: 5, result: r, session_id: 'sp' });
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(ln); } });
  process.stdin.on('end', () => setTimeout(() => process.exit(0), 30));
  function turn(ln) {
    if (ln.includes('"/compact"')) { out({ type: 'system', subtype: 'init', session_id: 'sp' }); res(0, ''); return; }
    out({ type: 'system', subtype: 'task_notification', task_id: 'old', status: 'stopped', reason: 'unfinished_at_resume', session_id: 'sp' });
    out({ type: 'system', subtype: 'init', session_id: 'sp' }); res(0, ''); out({ type: 'system', subtype: 'init', session_id: 'sp' });
    setTimeout(() => { out({ type: 'assistant', message: { content: [{ type: 'text', text: '재개 보고' }] } }); res(3, '재개 보고'); }, 600);
  }
}
// ⑩ 가짜 claude: 개선안 20261216001003_INC. 전경으로 띄운 Bash 가 120초를 넘겨 자동으로 배경에 넘어감(task_started is_backgrounded false → task_updated patch is_backgrounded true).
//   보고 뒤 1초에 작업 멈춤 알림(stopped) + 2턴 보고. 입력이 닫히면 종료
function fakeAuto() {
  const fs = require('fs'), path = require('path'); let buf = '';
  const out = o => process.stdout.write(JSON.stringify(o) + '\n');
  process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (ln.trim()) turn(ln); } });
  process.stdin.on('end', () => { fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), '<END>\n'); setTimeout(() => process.exit(0), 30); });
  function turn(ln) {
    fs.appendFileSync(path.join('.vibe', 'fake_in.txt'), ln + '\n');
    out({ type: 'system', subtype: 'init', session_id: 'sa' });
    out({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'ta1', name: 'Bash', input: { command: 'python measure.py SMALL 40', timeout: 600000 } }] } });
    out({ type: 'system', subtype: 'task_started', task_id: 'bgT', tool_use_id: 'ta1', description: 'Run SMALL 40 MA measure', task_type: 'local_bash', is_backgrounded: false });
    out({ type: 'system', subtype: 'task_updated', task_id: 'bgT', patch: { is_backgrounded: true } });
    out({ type: 'assistant', message: { content: [{ type: 'text', text: '측정 배경 전환 보고' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 3, duration_ms: 5, session_id: 'sa' });
    setTimeout(() => { out({ type: 'system', subtype: 'task_notification', task_id: 'bgT', status: 'stopped' }); out({ type: 'assistant', message: { content: [{ type: 'text', text: '자동 배경 최종 보고' }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: 2, duration_ms: 5, session_id: 'sa' }); }, 1000);
  }
}
const fake = W('.vibe/fake_claude.js', `(${fakeMain.toString()})();\n`);
const fakeCmd = W('.vibe/fake_claude.cmd', `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), node: 'node', python: 'python', claude: fakeCmd, claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : String(x).slice(0, 600))); if (!c) ok = false; };
require(path.join(dir, 'orch-events')).init(vibeDir);
// ⑨ 동기 조회 감시: proc-registry.js cp() 가 로드 때 spawnSync 를 복사하므로 workbench 로드 전에 건다. syncHook 이 null 이면 종전 함수 그대로
let syncHook = null; { const cp = require('child_process'); const os0 = cp.spawnSync; cp.spawnSync = function (...a) { return (syncHook && syncHook(os0, a)) || os0.apply(cp, a); }; }
const WB = require(path.join(dir, 'workbench'))._WB;
const mk = (inst, free) => { const posts = []; return Object.assign(Object.create(WB.prototype), { inst, titleId: '', headless: true, orch: false, quiet: true, claudeProc: null, claudeSession: null, free, posts, post: m => posts.push(m), attached: [], procs: new Map(), pq: [], getState: () => ({ id: '' }), api: { paths: () => p, findTask: () => null, pageDirOf: () => '' } }); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(50); } return !!f(); };
const evs = () => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } };
const inLines = () => { try { return fs.readFileSync(path.join(vibeDir, 'fake_in.txt'), 'utf8').trim().split('\n'); } catch { return []; } };
(async () => {
  // ① VMA 창
  const v = mk(1, true); const pr = v.askClaudeCore(p, 'SSP0046 감시 띄우고 보고', false, { source: 'prompt' });
  const runs = () => v.posts.filter(m => m.type === 'run');
  const got1 = await until(() => runs().some(m => m.state === 'done'), 8000);
  chk('① 보고 때 백그라운드 작업만 남음 = 완료 마감(run done)', got1 && runs()[0].state === 'done' && /백그라운드 작업 1개 계속 실행/.test(runs()[0].text), JSON.stringify(runs()));
  chk('① 후속 작업 진행 중(run pending) 표시 없음', !runs().some(m => m.state === 'pending'), JSON.stringify(runs()));
  chk('① claudeBgOnly = true, 프로세스 살아 있음', v.claudeBgOnly === true && !!v.claudeProc);
  const lastBusy = () => [...v.posts].reverse().find(m => m.type === 'busy') || {};
  chk('① busy 표시 = bg(AI 응답 중 아님)', lastBusy().bg === true && lastBusy().claude === false, JSON.stringify(lastBusy()));
  const meta = v.posts.find(m => m.type === 'chat' && m.role === 'meta' && /보고 완료\. AI 가 띄운 백그라운드 작업 1개/.test(m.text || ''));
  chk('① 안내 줄 = 작업 설명 포함, 다음 프롬프트 바로 넣음', !!meta && meta.text.includes('Watch SSP0046 CheckList queries') && meta.text.includes('바로 넣습니다'), meta && meta.text);
  const bgEv = evs().find(e => e.type === 'claude.bgOnly');
  chk('① 사건 claude.bgOnly = 백그라운드 작업 1건(bgA, 전경 작업 fgB 제외)', !!bgEv && bgEv.tasks.length === 1 && bgEv.tasks[0].id === 'bgA', JSON.stringify(bgEv));
  // ② keep_alive 가 오가는 동안 입력이 열려 있는지(IDLE 300ms 의 3배 넘게 기다림)
  await sleep(1000);
  chk('② keep_alive 1초 뒤에도 입력 열림(닫힘 안내 <END> 없음)', !inLines().includes('<END>'), inLines().join('|'));
  const injected = v.claudeInject && v.claudeInject('두 번째 질문', { pre: 'PRE_MERGE ' });
  chk('② 다음 프롬프트 = 같은 프로세스에 넣음', injected === true);
  chk('② 넣는 순간 claudeBgOnly 해제', v.claudeBgOnly === false);
  await until(() => inLines().length >= 2, 3000);
  const l2 = inLines()[1] || '';
  chk('② 보고 뒤 넣은 글에 합침 지시(pre) 없음', l2.includes('두 번째 질문') && !l2.includes('PRE_MERGE'), l2);
  const got2 = await until(() => runs().filter(m => m.state === 'done').length >= 2, 5000);
  chk('② 두 번째 보고도 백그라운드 작업 남음 = 완료 마감', got2 && /백그라운드 작업 1개 계속 실행/.test(runs().filter(m => m.state === 'done')[1].text), JSON.stringify(runs()));
  // ③ 알림 턴 뒤 종료
  const r = await Promise.race([pr, sleep(9000).then(() => null)]);
  chk('③ 마지막 작업 알림 + 알림 턴 보고 뒤 프로세스 정상 종료', !!r && r.code === 0 && inLines().includes('<END>'), JSON.stringify(r) + ' ' + inLines().join('|'));
  chk('③ 알림 턴 출력이 창에 표시됨', v.posts.some(m => m.type === 'chat' && m.role === 'assistant' && m.text === '알림 턴'));
  chk('③ 종료 뒤 claudeProc 비움, claudeBgOnly false', v.claudeProc === null && v.claudeBgOnly === false);
  chk('③ claude.end exit 0 기록', evs().some(e => e.type === 'claude.end' && e.wb === 1 && e.exit === 0));
  // ④ VMU 창: 종전 동작(보고 뒤 입력 닫음). keep_alive 가 와도 닫힘
  fs.rmSync(path.join(vibeDir, 'fake_in.txt'), { force: true });
  const u = mk(2, false); const pu = u.askClaudeCore(p, 'VMU 지시', false, { source: 'prompt' });
  await until(() => inLines().includes('<END>'), 4000);
  chk('④ VMU 창 = 보고 뒤 keep_alive 가 와도 입력 닫음', inLines().includes('<END>'), inLines().join('|'));
  chk('④ VMU 창 = bgOnly 마감 안 씀', !u.posts.some(m => m.type === 'run' && /백그라운드 작업 1개 계속 실행/.test(m.text || '')) && !evs().some(e => e.type === 'claude.bgOnly' && e.wb === 2));
  await Promise.race([pu, sleep(3000)]);
  // ⑤ 소유 구분 켬(harness.json 에 vma 키 없음 = 기본 켬): 감시(cap_watch, 다른 작업 ID)만 남은 보고 = 감시 원장에 넘기고 실행 종료, AI 를 깨우지 않음
  HJ(undefined); fs.rmSync(path.join(vibeDir, 'fake_in.txt'), { force: true });
  const fw = W('.vibe/fake_watch.js', `(${fakeWatch.toString()})();\n`); const pw = Object.assign({}, p, { claude: W('.vibe/fake_watch.cmd', `@node "${fw}" %*\r\n`) });
  const w = mk(5, true); const t5 = Date.now(); const pwr = w.askClaudeCore(pw, '다른 세션 CheckList 감시 띄우고 보고', false, { source: 'prompt' });
  const r5 = await Promise.race([pwr, sleep(8000).then(() => null)]); const e5 = evs().filter(e => e.wb === 5);
  const rs5 = e5.find(e => e.type === 'claude.result'); const end5 = e5.find(e => e.type === 'claude.end');
  chk('⑤ 감시만 남음 = 보고 뒤 입력 닫고 프로세스 종료(감시 알림 턴 없음)', !!r5 && inLines().includes('<END>') && !w.posts.some(m => m.type === 'chat' && m.role === 'assistant' && m.text === '감시 알림 턴'), JSON.stringify(r5) + ' ' + inLines().join('|'));
  chk('⑤ 사용자 입력 없는 결과 0회(claude.result 1건), 보고 뒤 지속 3초 미만', e5.filter(e => e.type === 'claude.result').length === 1 && !!rs5 && !!end5 && end5.ms - rs5.ms < 3000, JSON.stringify(e5.map(e => [e.type, e.ms - t5])));
  chk('⑤ 완료 마감(run done) 문구 = VMO 감시 원장으로 넘기고 종료, 진행 중 표시 없음', w.posts.some(m => m.type === 'run' && m.state === 'done' && /다른 작업 감시 1개는 VMO 감시 원장으로 넘기고 종료/.test(m.text || '')) && !w.posts.some(m => m.type === 'run' && m.state === 'pending') && w.claudeBgOnly === false, JSON.stringify(w.posts.filter(m => m.type === 'run')));
  const wl = (() => { try { return fs.readFileSync(path.join(vibeDir, 'orch', 'vma_watch.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)); } catch { return []; } })();
  chk('⑤ 감시 원장 vma_watch.jsonl 1줄(작업 bgW, 명령 cap_watch.py)', wl.length === 1 && wl[0].wb === 5 && wl[0].tasks.length === 1 && wl[0].tasks[0].id === 'bgW' && /cap_watch\.py/.test(wl[0].tasks[0].cmd), JSON.stringify(wl));
  chk('⑤ 사건 claude.watchHandoff 기록, claude.bgOnly 없음', e5.some(e => e.type === 'claude.watchHandoff') && !e5.some(e => e.type === 'claude.bgOnly'));
  // ⑥ 이 요청 작업(측정)이 남은 보고 = 중간 보고(claude.midResult, run pending). 작업 끝 알림 턴 보고 = 최종 보고 1회(claude.result) 뒤 종료
  fs.rmSync(path.join(vibeDir, 'fake_in.txt'), { force: true });
  const fo = W('.vibe/fake_own.js', `(${fakeOwn.toString()})();\n`); const po = Object.assign({}, p, { claude: W('.vibe/fake_own.cmd', `@node "${fo}" %*\r\n`) });
  const o = mk(6, true); const por = o.askClaudeCore(po, 'SMALL 40 MA 사내 측정 2회', false, { source: 'prompt' });
  await until(() => evs().some(e => e.wb === 6 && e.type === 'claude.midResult'), 5000);
  chk('⑥ 첫 보고 = 중간 보고(claude.midResult), run done 없음, run pending 중간 보고 표시', !o.posts.some(m => m.type === 'run' && m.state === 'done') && o.posts.some(m => m.type === 'run' && m.state === 'pending' && /중간 보고\. 이 요청 작업 1개 진행 중/.test(m.text || '')) && o.claudeBgOnly === false, JSON.stringify(o.posts.filter(m => m.type === 'run')));
  const r6 = await Promise.race([por, sleep(9000).then(() => null)]); const e6 = evs().filter(e => e.wb === 6);
  chk('⑥ 최종 보고 1회(claude.result 1건, claude.midResult 1건), 최종 보고 = 측정 결과', e6.filter(e => e.type === 'claude.result').length === 1 && e6.filter(e => e.type === 'claude.midResult').length === 1 && o.posts.some(m => m.type === 'chat' && m.role === 'assistant' && m.text === '측정 최종 보고'), JSON.stringify(e6.map(e => e.type)));
  chk('⑥ 최종 보고 뒤 완료(run done 1회), 프로세스 정상 종료', !!r6 && r6.code === 0 && o.posts.filter(m => m.type === 'run' && m.state === 'done').length === 1, JSON.stringify(r6) + JSON.stringify(o.posts.filter(m => m.type === 'run')));
  chk('⑥ 측정 작업은 감시 원장에 넘기지 않음', !e6.some(e => e.type === 'claude.watchHandoff'));
  // ⑧ 0턴 빈 결과 = claude.preResult 사건만, 완료 마감은 다음 보고에서 1회. /compact 의 0턴 결과는 종전대로 완료 마감
  const fp = W('.vibe/fake_pre.js', `(${fakePre.toString()})();\n`); const pp = Object.assign({}, p, { claude: W('.vibe/fake_pre.cmd', `@node "${fp}" %*\r\n`) });
  const q = mk(8, true); const r8 = await Promise.race([q.askClaudeCore(pp, '이어서 진행', false, { source: 'prompt' }), sleep(9000).then(() => null)]);
  const cnt = (a, t) => a.filter(e => e.type === t).length; const dones = b => b.posts.filter(m => m.type === 'run' && m.state === 'done');
  const e8 = evs().filter(e => e.wb === 8);
  chk('⑧ 재개 시작 0턴 빈 결과 = claude.preResult 1건, claude.result 1건(3턴)', !!r8 && r8.code === 0 && cnt(e8, 'claude.preResult') === 1 && cnt(e8, 'claude.result') === 1 && e8.find(e => e.type === 'claude.result').turns === 3, JSON.stringify(e8.map(e => [e.type, e.turns])));
  chk('⑧ 완료 마감 1회 = 3턴 보고', dones(q).length === 1 && /3턴/.test(dones(q)[0].text), JSON.stringify(dones(q)));
  const c9 = mk(9, true); const r9 = await Promise.race([c9.askClaudeCore(pp, '/compact', false, { source: 'autocompact', noCompact: true }), sleep(9000).then(() => null)]);
  const e9 = evs().filter(e => e.wb === 9);
  chk('⑧ /compact 0턴 빈 결과 = 종전대로 claude.result 1건, 완료 마감 1회', !!r9 && cnt(e9, 'claude.preResult') === 0 && cnt(e9, 'claude.result') === 1 && dones(c9).length === 1, JSON.stringify(e9.map(e => e.type)) + JSON.stringify(dones(c9)));
  // ⑩ 개선안 20261216001003_INC: 자동 배경 전환(task_updated patch is_backgrounded true) 작업도 배경 작업으로 등록. 첫 보고 = 중간 보고, 알림 턴 보고 = 최종 보고 1회
  {
    fs.rmSync(path.join(vibeDir, 'fake_in.txt'), { force: true });
    const fa = W('.vibe/fake_auto.js', `(${fakeAuto.toString()})();\n`); const pa = Object.assign({}, p, { claude: W('.vibe/fake_auto.cmd', `@node "${fa}" %*\r\n`) });
    const a = mk(13, true); const ra = await Promise.race([a.askClaudeCore(pa, 'SMALL 40 MA 측정', false, { source: 'prompt' }), sleep(9000).then(() => null)]);
    const ea = evs().filter(e => e.wb === 13); const seqA = ea.map(e => e.type).filter(t => /^claude\.(result|midResult|label)$/.test(t));
    let first = false, lab = false, noInput = 0; for (const t of seqA) { if (t === 'claude.label') { if (first) lab = true; } else if (t === 'claude.result') { if (first && !lab) noInput++; first = true; lab = false; } } // orch-usercheck.js postReportNoInput 와 같은 셈
    chk('⑩ 자동 배경 전환 작업 = 첫 보고 claude.midResult 1건, 둘째 보고 claude.result 1건', cnt(ea, 'claude.midResult') === 1 && cnt(ea, 'claude.result') === 1 && a.posts.some(m => m.type === 'chat' && m.role === 'assistant' && m.text === '자동 배경 최종 보고'), JSON.stringify(ea.map(e => e.type)));
    chk('⑩ 보고 뒤 사용자 입력 없는 결과 0회(postReportNoInput 셈), 완료 마감 1회, 프로세스 정상 종료', noInput === 0 && dones(a).length === 1 && !!ra && ra.code === 0, `noInput ${noInput} ` + JSON.stringify(ra) + JSON.stringify(dones(a)));
  }
  // ⑨ 개선안 20261210164852_INC: 보고 뒤 후속 프로세스 조회 = 비동기, 시간 초과면 1번 다시 조회한 뒤 '확인 불가'. 그동안 이벤트 루프가 멈추지 않음
  //   조회 명령(powershell)만 가짜로 바꿈: slow = 60초 자는 node(시한 초과), none = 자식 없음. 시한은 시험용 1초(VM_TEST_DESC_FULL=1 이면 코드 값 8초 그대로)
  {
    const cp = require('child_process'); const oe = cp.execFile; const full = process.env.VM_TEST_DESC_FULL === '1'; const isQ = (f, a) => f === 'powershell' && /Win32_Process/.test((a || []).join(' '));
    const SLEEP = ['-e', 'setTimeout(()=>{},60000)']; let plan = [], asked = [], sync = 0;
    const tmo = o => Object.assign({}, o, { timeout: full ? o.timeout : 1000 });
    cp.execFile = function (f, a, o, cb) { if (!isQ(f, a)) return oe.apply(cp, arguments); asked.push(o.timeout); return oe.call(cp, process.execPath, (plan.shift() || 'slow') === 'slow' ? SLEEP : ['-e', ''], tmo(o), cb); };
    syncHook = (os0, [f, a, o]) => { if (!isQ(f, a)) return null; sync++; return os0.call(cp, process.execPath, SLEEP, tmo(o)); };
    const fl = W('.vibe/fake_plain.js', `(${(function () { // 입력 1줄마다 보고 1건, 턴 수 = 입력 번호
      let buf = '', n = 0; const out = o => process.stdout.write(JSON.stringify(o) + '\n');
      process.stdin.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const ln = buf.slice(0, i); buf = buf.slice(i + 1); if (!ln.trim()) continue; n++; out({ type: 'system', subtype: 'init', session_id: 'sd' }); out({ type: 'assistant', message: { content: [{ type: 'text', text: `보고 ${n}` }] } }); out({ type: 'result', subtype: 'success', is_error: false, num_turns: n, duration_ms: 5, result: 'ok', session_id: 'sd' }); } });
      process.stdin.on('end', () => setTimeout(() => process.exit(0), 30));
    }).toString()})();\n`); const pd = Object.assign({}, p, { claude: W('.vibe/fake_plain.cmd', `@node "${fl}" %*\r\n`) });
    process.env.VM_TEST_NO_DESC = '0';
    const go = async (inst, pl, onResult) => { // 보고(claude.result)부터 완료 마감(run done)까지 시간, 그동안 50ms 틱 수와 가장 긴 틈
      plan = pl; asked = []; sync = 0; const b = mk(inst, true); const seq = []; let tR = 0, tD = 0, last = 0, ticks = 0, gap = 0;
      b.post = m => { b.posts.push(m); if (m.type === 'run') { seq.push(`run ${m.state}`); if (m.state === 'done') { tD = Date.now(); gap = Math.max(gap, tD - last); } } if (m.type === 'claude' && m.state === 'end') seq.push('claude end'); };
      const oa = b.autoStatusHtml; b.autoStatusHtml = function () { if (!tR) { tR = last = Date.now(); if (onResult) setTimeout(() => onResult(b), 50); } return oa && oa.apply(this, arguments); }; // 결과 처리에서 조회 바로 앞에 불림
      const iv = setInterval(() => { if (tR && !tD) { const t = Date.now(); ticks++; gap = Math.max(gap, t - last); last = t; } }, 50);
      const r = await Promise.race([b.askClaudeCore(pd, '짧은 질문', false, { source: 'prompt' }), sleep(full ? 45000 : 15000).then(() => null)]); clearInterval(iv);
      return { b, r, seq, ms: tD - tR, ticks, gap, asked: asked.slice(), sync, done: dones(b) };
    };
    const lim = full ? 8000 : 1000; let x = await go(10, ['slow', 'slow']); const inf = y => JSON.stringify({ ms: y.ms, ticks: y.ticks, gap: y.gap, asked: y.asked, sync: y.sync, seq: y.seq, done: y.done });
    console.log(`     ⑨ 시한 ${lim}ms: 보고 → 완료 ${x.ms}ms, 틱 ${x.ticks}, 가장 긴 틈 ${x.gap}ms, 조회 시한 ${x.asked.join('/')}, 동기 조회 ${x.sync}`);
    chk('⑨ 두 번 시간 초과 = 조회 2번(시한 8000ms), 완료 1회, 문구 확인 불가', !!x.r && x.asked.join() === '8000,8000' && x.done.length === 1 && /후속 작업 확인 불가/.test(x.done[0].text), inf(x));
    chk('⑨ 보고 → 완료 = 시한 2번 이상, 시한 2번 + 1.5초 이하', x.ms >= lim * 2 - 100 && x.ms <= lim * 2 + 1500, inf(x));
    chk('⑨ 조회 동안 이벤트 루프 계속 돎(동기 조회 0, 가장 긴 틈 700ms 미만, 틱 수 = 기대의 절반 이상)', x.sync === 0 && x.gap < 700 && x.ticks >= lim * 2 / 50 / 2, inf(x));
    chk('⑨ 순서 = run done 뒤 claude end 1회', x.seq.join() === 'run done,claude end' && x.b.claudeProc === null, inf(x));
    x = await go(11, ['slow', 'none']);
    chk('⑨ 첫 조회만 시간 초과, 다시 조회 성공 = 확인 불가 없이 완료 1회', !!x.r && x.asked.length === 2 && x.done.length === 1 && !/확인 불가/.test(x.done[0].text), inf(x));
    let inj = null; x = await go(12, ['slow', 'none', 'none'], b => { inj = b.claudeInject('조회 중 새 질문'); });
    chk('⑨ 조회 중 새 입력 = 앞 조회 결과 버림, 완료는 새 보고(2턴) 1회', inj === true && !!x.r && x.done.length === 1 && /2턴/.test(x.done[0].text), inf(x));
    cp.execFile = oe; syncHook = null; process.env.VM_TEST_NO_DESC = '1';
  }
  // ⑦ 규칙 문장
  const NOTE = require(path.join(dir, 'run-rule')).NOTE;
  chk('⑦ 실행 룰 16) 이 요청 작업 끝난 뒤 보고 1회, 감시는 Start-Process', NOTE.includes('16) 보고는 이 요청에 필요한 작업') && NOTE.includes('PowerShell Start-Process 로 따로 띄운 뒤'));
  chk('⑦ 실행 룰 5) find -prune, timeout, 백그라운드로 넘어간 명령 보고 전 종료', NOTE.includes('find 는 -prune 으로 node_modules 를 빼고 timeout 을 검') && NOTE.includes('보고 전에 끝내거나 TaskStop 으로 멈춤'));
  // 웹뷰 표시
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('웹뷰 busy = bg 표시 문구', src.includes("if(m.bg)parts.push('AI 백그라운드 작업 계속(프롬프트 바로 입력 가능)')") && src.includes('m.claude||!!m.bg||'));
  chk('프롬프트 안내 = 다른 세션 감시는 Start-Process 분리 실행(H22)', /Start-Process 로 분리 실행한 뒤 PID 와 로그 경로를 보고한다\(10_RULES_KEEP\.md H22\)/.test(src));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
