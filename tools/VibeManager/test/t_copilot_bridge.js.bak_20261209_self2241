'use strict';
// 2026-12-07 사용자 '보안망에서 클로드코드는 실행이 안되고 vscode 채팅창 클로드는 사용 가능. 이 환경에서 vm 기동' + 'md 파일 확인, rule, hook, 하네스 따름'
//   ① copilot-agent: 문맥(CLAUDE.md, 메모리), hook(UserPromptSubmit, PreToolUse, PostToolUse, Stop) 판정, 읽기 도구, 범위, .env 가림, 도구 반복
//   ② copilot-bridge + copilot-claude.js(claude 자리 실행 파일): text, json, stream-json 출력, --version, auth status, 중계 없음 오류
//   ③ AI 접속 = copilot 이면 VM 의 claude 실행 파일 = 중계 실행 파일, Claude 로그인 감시 안 함
//   실제 ~/.claude, ~/.vibe-manager 대신 임시 폴더
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const cpm = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmcb-'));
process.env.VM_USER_SETTINGS = path.join(tmp, 'user-settings.json');
process.env.VM_CLAUDE_HOME = path.join(tmp, 'claude-home');
process.env.VM_COPILOT_BRIDGE = path.join(tmp, 'copilot_bridge.json');
const dir = path.join(__dirname, '..');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

// 임시 프로젝트
const root = path.join(tmp, 'proj'); fs.mkdirSync(path.join(root, '.claude'), { recursive: true }); fs.mkdirSync(path.join(root, 'Doc', 'rules'), { recursive: true });
fs.writeFileSync(path.join(root, 'CLAUDE.md'), '# 프로젝트 룰\n문장 규칙을 따른다', 'utf8');
fs.writeFileSync(path.join(root, 'Doc', 'rules', 'R1.md'), '# R1\n규칙 하나\nSELECT 금지', 'utf8');
fs.writeFileSync(path.join(root, '.env.asis'), 'ASIS_HOST=1.2.3.4\nASIS_PASSWORD=abc123\nAPI_KEY=zzz', 'utf8');
const ch = process.env.VM_CLAUDE_HOME; const mem = path.join(ch, 'projects', root.replace(/[:\\/]/g, '-'), 'memory'); fs.mkdirSync(mem, { recursive: true });
fs.writeFileSync(path.join(ch, 'CLAUDE.md'), '# 사용자 룰\n수식어 금지', 'utf8'); fs.writeFileSync(path.join(mem, 'MEMORY.md'), '- [기억](m1.md)', 'utf8');
const hk = n => path.join(tmp, n); const node = `"${process.execPath}"`;
fs.writeFileSync(hk('ups.js'), "let b='';process.stdin.on('data',d=>b+=d).on('end',()=>{const j=JSON.parse(b);process.stdout.write('룰 첨부: '+j.prompt.slice(0,6)+' VIBE='+(process.env.VIBE_HARNESS||'')+' DIR='+(process.env.CLAUDE_PROJECT_DIR?'Y':'N'));});", 'utf8');
fs.writeFileSync(hk('pre.js'), "let b='';process.stdin.on('data',d=>b+=d).on('end',()=>{const j=JSON.parse(b);if(String(j.tool_input.file_path||'').includes('BLOCK')){process.stderr.write('막힌 파일');process.exit(2);}});", 'utf8');
fs.writeFileSync(hk('post.js'), "let b='';process.stdin.on('data',d=>b+=d).on('end',()=>{process.stdout.write(JSON.stringify({hookSpecificOutput:{additionalContext:'읽은 뒤 점검 OK'}}));});", 'utf8');
fs.writeFileSync(hk('stop.js'), "let b='';process.stdin.on('data',d=>b+=d).on('end',()=>{const j=JSON.parse(b);if(!j.stop_hook_active)process.stdout.write(JSON.stringify({decision:'block',reason:'게이트: 남은 항목 적기'}));});", 'utf8');
fs.writeFileSync(path.join(root, '.claude', 'settings.json'), JSON.stringify({ hooks: {
  UserPromptSubmit: [{ matcher: '.*', hooks: [{ type: 'command', command: `${node} "${hk('ups.js')}"` }] }],
  PreToolUse: [{ matcher: 'Read|Grep', hooks: [{ type: 'command', command: `${node} "${hk('pre.js')}"` }] }, { matcher: 'Write|Edit', hooks: [{ type: 'command', command: 'exit 9' }] }],
  PostToolUse: [{ matcher: 'Read', hooks: [{ type: 'command', command: `${node} "${hk('post.js')}"` }] }] } }), 'utf8');
fs.writeFileSync(path.join(root, '.claude', 'settings.local.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: `${node} "${hk('stop.js')}"` }] }] } }), 'utf8');

// 가짜 vscode: 도구 부르기 지원. 각 모델 답 순서는 script 로 정함
class TextPart { constructor(v) { this.value = v; } }
class ToolCallPart { constructor(callId, name, input) { this.callId = callId; this.name = name; this.input = input; } }
class ToolResultPart { constructor(callId, content) { this.callId = callId; this.content = content; } }
const sent = []; let script = [];
const model = { id: 'claude-sonnet-4', family: 'claude-sonnet-4', name: 'Claude Sonnet 4', vendor: 'copilot', version: '1', maxInputTokens: 100000,
  sendRequest: async (msgs, opt, token) => { sent.push({ msgs: msgs.slice(), opt }); const parts = script.shift() || [new TextPart('끝')]; return { stream: (async function* () { for (const x of parts) yield x; })(), text: (async function* () { })() }; } };
const haiku = Object.assign({}, model, { id: 'claude-haiku-4.5', family: 'claude-haiku-4.5', name: 'Claude Haiku 4.5', sendRequest: async (msgs) => { sent.push({ msgs: msgs.slice(), haiku: true }); return { stream: (async function* () { yield new TextPart('하이쿠 답'); })() }; } });
class CTS { constructor() { this.token = { isCancellationRequested: false }; } cancel() { this.token.isCancellationRequested = true; } dispose() { } }
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'lm') return { selectChatModels: async sel => (sel && sel.vendor === 'copilot' ? [model, haiku] : []) };
  if (k === 'LanguageModelChatMessage') return { User: c => ({ role: 'user', c }), Assistant: c => ({ role: 'assistant', c }) };
  if (k === 'LanguageModelTextPart') return TextPart; if (k === 'LanguageModelToolCallPart') return ToolCallPart; if (k === 'LanguageModelToolResultPart') return ToolResultPart;
  if (k === 'CancellationTokenSource') return CTS;
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const ag = require(path.join(dir, 'copilot-agent')); const br = require(path.join(dir, 'copilot-bridge')); const vset = require(path.join(dir, 'vm-settings'));
const txt = m => (typeof m.c === 'string' ? m.c : (m.c || []).map(x => x.value || (x.content ? x.content.map(y => y.value).join('') : '')).join(''));
const runShim = (args, input, env) => new Promise(r => { const c = cpm.spawn(process.execPath, [path.join(dir, 'copilot-claude.js'), ...args], { cwd: root, env: Object.assign({}, process.env, env || {}) }); let o = ''; let e = ''; c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { e += d; }); c.on('close', code => r({ code, o, e })); c.stdin.end(input || ''); });

(async () => {
  // ① 문맥, 도구
  const bc = ag.baseContext(root);
  chk('① 문맥 = 사용자 CLAUDE.md + 프로젝트 CLAUDE.md + 메모리 색인', bc.text.includes('수식어 금지') && bc.text.includes('문장 규칙을 따른다') && bc.text.includes('[기억](m1.md)') && bc.memDir === mem);
  chk('① Read = 줄 번호', /^1\t# R1\n2\t규칙 하나/.test(ag.runTool(root, 'Read', { file_path: 'Doc/rules/R1.md' })));
  chk('① Read offset, limit', ag.runTool(root, 'Read', { file_path: 'Doc/rules/R1.md', offset: 2, limit: 1 }).startsWith('2\t규칙 하나\n(3줄 중 2~2줄'));
  const envR = ag.runTool(root, 'Read', { file_path: '.env.asis' });
  chk('① .env 읽기 = 비밀번호, 키 값 가림(호스트는 보임)', envR.includes('ASIS_HOST=1.2.3.4') && !envR.includes('abc123') && !envR.includes('zzz') && envR.includes('비밀 값 2개 가림'), envR);
  chk('① Grep .env = 가린 값으로 찾음', !/abc123/.test(ag.runTool(root, 'Grep', { pattern: 'PASSWORD', output_mode: 'content' })));
  chk('① Glob **/*.md = md 파일', /R1\.md/.test(ag.runTool(root, 'Glob', { pattern: '**/*.md' })) && /CLAUDE\.md/.test(ag.runTool(root, 'Glob', { pattern: '*.md' })));
  chk('① Grep content = 파일:줄:내용', /R1\.md:3:SELECT 금지/.test(ag.runTool(root, 'Grep', { pattern: 'SELECT', glob: '*.md', output_mode: 'content' })));
  chk('① LS', /\[D\] Doc/.test(ag.runTool(root, 'LS', { path: '.' })));
  chk('① ~/.claude 메모리도 읽음', ag.runTool(root, 'Read', { file_path: path.join(mem, 'MEMORY.md') }).includes('[기억]'));
  let er = ''; try { ag.runTool(root, 'Read', { file_path: path.join(os.tmpdir(), 'x.txt') }); } catch (e) { er = e.message; }
  chk('① 범위 밖 경로 = 거절', /범위 밖 경로/.test(er), er);
  er = ''; try { ag.runTool(root, 'Write', { file_path: 'a.txt' }); } catch (e) { er = e.message; }
  chk('① 쓰기 도구 없음 = Claude Code 안내', /없는 도구: Write/.test(er) && /Claude Code/.test(er));
  chk('① hook matcher = 도구 이름 일치분만', ag.hooksFor(root, 'PreToolUse', 'Read').length === 1 && ag.hooksFor(root, 'PreToolUse', 'Glob').length === 0 && ag.hooksFor(root, 'PreToolUse', 'Edit').length === 1 && ag.hooksFor(root, 'Stop').length === 1);
  const h2 = await ag.runHooks(root, 'PreToolUse', { tool_name: 'Read', tool_input: { file_path: 'BLOCK.md' } }, { tool: 'Read' });
  chk('① hook exit 2 = 막음(stderr 이유)', h2.block === '막힌 파일', JSON.stringify(h2));
  const h3 = await ag.runHooks(root, 'UserPromptSubmit', { prompt: '화면 점검 해줘' }, { env: { VIBE_HARNESS: '1' } });
  chk('① UserPromptSubmit = stdout 문맥, VM 이 준 env, CLAUDE_PROJECT_DIR', h3.context[0] === '룰 첨부: 화면 점검  VIBE=1 DIR=Y', JSON.stringify(h3.context));

  // ① 도구 반복 + hook 전체
  script = [[new TextPart('룰 먼저 읽음'), new ToolCallPart('c1', 'Read', { file_path: 'Doc/rules/R1.md' }), new ToolCallPart('c2', 'Read', { file_path: 'BLOCK.md' })], [new TextPart('답 1')], [new TextPart('남은 항목 없음')]];
  sent.length = 0; const tools = []; const results = []; const hooks = [];
  const r = await ag.run({ vscode: vs, root, prompt: '[머리글]\n질문', rawPrompt: '질문', hist: [], env: {}, onTool: (n, i, id) => tools.push(`${n}:${id}`), onResult: (id, t, e) => results.push({ id, t, e }), onHook: (ev, ran) => hooks.push(`${ev}:${ran.length}`) });
  const first = txt(sent[0].msgs[0]);
  chk('① 첫 메시지 = CLAUDE.md, 메모리, 실행 조건, hook 문맥, 프롬프트', first.includes('수식어 금지') && first.includes('문장 규칙을 따른다') && first.includes('메모리 폴더') && first.includes('VM Copilot 실행 조건') && first.includes('룰 첨부: 질문') && first.endsWith('[머리글]\n질문'));
  chk('① 모델에 도구 Read, Glob, Grep, LS 줌', (sent[0].opt.tools || []).map(x => x.name).join() === 'Read,Glob,Grep,LS');
  chk('① 도구 2번 부름, 결과 돌려줌', tools.join() === 'Read:c1,Read:c2' && results[0].t.includes('SELECT 금지') && results[0].t.includes('읽은 뒤 점검 OK') && results[1].e && /PreToolUse hook 이 막음: 막힌 파일/.test(results[1].t));
  chk('① 두 번째 요청 = 도구 결과 메시지 포함', sent[1].msgs.slice(-1)[0].c[0] instanceof ToolResultPart && sent[1].msgs.slice(-1)[0].c[0].callId === 'c1');
  chk('① Stop hook block = 이유 받아 1번 더 답함', sent.length === 3 && /\[Stop hook\] 게이트: 남은 항목 적기/.test(txt(sent[2].msgs.slice(-1)[0])) && r.text === '룰 먼저 읽음\n\n답 1\n\n남은 항목 없음', r.text);
  chk('① hook 실행 기록', hooks.includes('UserPromptSubmit:1') && hooks.includes('Stop:1'), hooks.join());
  script = [[new ToolCallPart('c9', 'Glob', { pattern: '*.md' })], [new TextPart('ok')]]; results.length = 0; sent.length = 0;
  await ag.run({ vscode: vs, root, prompt: 'q', hist: [{ role: 'user', text: 'a' }, { role: 'assistant', text: 'b' }], tools: ['Read'], onResult: (id, t, e) => results.push({ t, e }) });
  chk('① 이어지는 대화 = 문맥 다시 안 붙임', !txt(sent[0].msgs.slice(-1)[0]).includes('수식어 금지') && sent[0].msgs.length === 3);
  chk('① 허용 도구로 좁힘(--tools Read)', sent[0].opt.tools.map(x => x.name).join() === 'Read' && results[0].e && /허용하지 않은 도구: Glob/.test(results[0].t));

  fs.unlinkSync(path.join(root, '.claude', 'settings.local.json')); // 아래 ② 는 Stop hook 없이(답 1번)
  // ② 중계 서버 + 실행 파일
  const noBr = await runShim(['-p', '--output-format', 'json'], '질문');
  const nj = JSON.parse(noBr.o.trim());
  chk('② 중계 없음 = json 오류 결과(is_error), 종료 코드 1', noBr.code === 1 && nj.is_error === true && /접속 정보 없음/.test(nj.result));
  const st = await br.start(vs);
  const bf = JSON.parse(fs.readFileSync(process.env.VM_COPILOT_BRIDGE, 'utf8'));
  chk('② 서버 시작 = 접속 파일(port, token)', st.port > 0 && bf.port === st.port && bf.token.length === 48);
  const v = await runShim(['--version']); chk('② --version', v.code === 0 && /Copilot 중계/.test(v.o));
  const au = await runShim(['auth', 'status']); chk('② auth status = 로그인됨', JSON.parse(au.o).loggedIn === true);
  script = [[new TextPart('텍스트 답')]]; sent.length = 0;
  const t1 = await runShim(['-p', '--output-format', 'text'], '안녕', { VIBE_HARNESS: '1', SECRET_X: 's' });
  chk('② text 출력', t1.code === 0 && t1.o.trim() === '텍스트 답', t1.o + t1.e);
  chk('② VIBE_ env 만 넘김 → hook 에 전달', /VIBE=1/.test(txt(sent[0].msgs[0])));
  script = [[new TextPart('{"a":1}')]];
  const j1 = await runShim(['-p', '--output-format', 'json', '--permission-mode', 'default', '--tools', 'Read,Glob,Grep', '--disable-slash-commands'], '판정');
  const jj = JSON.parse(j1.o.trim());
  chk('② json 출력 = claude 모양(result, usage, total_cost_usd, modelUsage, num_turns)', j1.code === 0 && jj.type === 'result' && jj.result === '{"a":1}' && jj.total_cost_usd === 0 && jj.usage && jj.modelUsage && jj.is_error === false, j1.o);
  script = [[new ToolCallPart('c5', 'Read', { file_path: 'Doc/rules/R1.md' })], [new TextPart('스트림 답')]];
  const s1 = await runShim(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: 'VMO 진단' }] } }) + '\n');
  const ls = s1.o.trim().split('\n').map(x => JSON.parse(x));
  chk('② stream-json = init, tool_use, tool_result, hook, assistant, result', ls[0].subtype === 'init' && ls.some(x => x.type === 'assistant' && x.message.content[0].type === 'tool_use' && x.message.content[0].name === 'Read') && ls.some(x => x.type === 'user' && x.message.content[0].type === 'tool_result' && /SELECT 금지/.test(x.message.content[0].content)) && ls.some(x => x.subtype === 'hook_response') && ls.slice(-1)[0].type === 'result' && ls.slice(-1)[0].result === '스트림 답', s1.o.slice(0, 500));
  sent.length = 0; await runShim(['-p', '--model', 'haiku'], '제목');
  chk('② --model haiku = 이름 맞는 Copilot 모델', sent[0] && sent[0].haiku === true);
  sent.length = 0; script = [[new TextPart('가벼운 답')]]; fs.writeFileSync(path.join(root, '.claude', 'settings.local.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: `${node} "${hk('stop.js')}"` }] }] } }), 'utf8');
  const sm = await runShim(['-p', '--output-format', 'json', '--safe-mode'], '판정');
  chk('② --safe-mode = hook, CLAUDE.md 안 실음(claude 와 같음), 답 1번', JSON.parse(sm.o.trim()).result === '가벼운 답' && sent.length === 1 && !txt(sent[0].msgs[0]).includes('룰 첨부') && !txt(sent[0].msgs[0]).includes('수식어 금지') && txt(sent[0].msgs[0]).includes('VM Copilot 실행 조건'), sm.o);
  fs.unlinkSync(path.join(root, '.claude', 'settings.local.json'));
  const bad = await new Promise(rr => { const req = require('http').request({ host: '127.0.0.1', port: st.port, path: '/ask', method: 'POST', headers: { 'x-vm-token': 'x' } }, res => { res.resume(); rr(res.statusCode); }); req.end('{}'); });
  chk('② 토큰 틀림 = 401', bad === 401);

  // ③ VM 연결
  chk('③ claude 접속이면 claude 실행 파일 그대로', br.claudeFor('C:/x/claude.exe') === 'C:/x/claude.exe');
  vset.set('aiProvider', 'copilot');
  chk('③ copilot 이면 claude 자리 = copilot-claude.cmd', /copilot-claude\.(cmd|sh)$/.test(br.claudeFor('C:/x/claude.exe')) && fs.existsSync(br.shimPath()));
  const login = require(path.join(dir, 'claude-login'));
  chk('③ copilot 이면 Claude 로그인 감시 안 함', login.noteFail({ root }, 'Not logged in · Please run /login') === '' && login.start({}) === '');
  const cmd = fs.readFileSync(path.join(dir, 'copilot-claude.cmd'), 'utf8');
  chk('③ .cmd = CRLF, ASCII, node 로 copilot-claude.js', /\r\n/.test(cmd) && !/[^\x00-\x7f]/.test(cmd) && /node "%~dp0copilot-claude\.js" %\*/.test(cmd));
  const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const wbs = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('③ extension: paths().claude = claudeFor, 시작 때 중계 서버, 설정 바뀌면 CLAUDE_BIN 다시', /require\('\.\/copilot-bridge'\)\.claudeFor\(b\)/.test(ext) && /require\('\.\/copilot-bridge'\)\.start\(vscode\)/.test(ext) && /keys\.includes\('aiProvider'\)/.test(ext) && /copilot-bridge'\)\.stop\(\)/.test(ext));
  chk('③ VMU, VMA 채팅 = copilot-agent + 실행 룰 머리글', /require\('\.\/copilot-agent'\)\.run\(\{ vscode, root: p\.root/.test(wbs) && /workModePrefix\(p, \(s\.id \|\| ''\)\.toUpperCase\(\)\) \+ ruleNote \+ w\.text/.test(wbs));
  br.stop();
  chk('② 서버 멈춤 = 접속 파일 지움', !fs.existsSync(process.env.VM_COPILOT_BRIDGE));
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
