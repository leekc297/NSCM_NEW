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
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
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
const fake = W('.vibe/fake_claude.js', `(${fakeMain.toString()})();\n`);
const fakeCmd = W('.vibe/fake_claude.cmd', `@node "${fake}" %*\r\n`);
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), node: 'node', python: 'python', claude: fakeCmd, claudeModel: '', permissionMode: 'bypassPermissions', language: 'ko' };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : String(x).slice(0, 600))); if (!c) ok = false; };
require(path.join(dir, 'orch-events')).init(vibeDir);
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
  // 웹뷰 표시
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('웹뷰 busy = bg 표시 문구', src.includes("if(m.bg)parts.push('AI 백그라운드 작업 계속(프롬프트 바로 입력 가능)')") && src.includes('m.claude||!!m.bg||'));
  chk('프롬프트 안내 = 다른 세션 감시는 Start-Process 분리 실행(H22)', /Start-Process 로 분리 실행한 뒤 PID 와 로그 경로를 보고한다\(10_RULES_KEEP\.md H22\)/.test(src));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
