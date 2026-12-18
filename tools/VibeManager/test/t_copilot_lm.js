'use strict';
// 2026-12-07 사용자 지시 'claude 에 연결할지? copilot 에 연결할지? 에 대한 설정' → '지금 만들기'
//   ① copilot-lm.js(모델 고르기, 첨부, 질의, 오류 글) ② VM 설정 aiProvider, copilotModel ③ VMU, VMA 채팅이 Copilot 으로 가는지(가짜 vscode.lm), 체인, VMW, VMO 는 Claude Code
//   실제 ~/.vibe-manager/user-settings.json 대신 임시 파일
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmcp-'));
process.env.VM_USER_SETTINGS = path.join(tmp, 'user-settings.json');
process.env.VM_CLAUDE_HOME = path.join(tmp, 'claude-home'); // 2026-12-07 실제 ~/.claude 의 CLAUDE.md, hook 을 싣지 않음
const dir = path.join(__dirname, '..');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

// 가짜 vscode: lm 모델 3개(gpt, claude-sonnet, claude-opus). sendRequest 는 조각 2개로 답
const sent = []; let failNext = null;
const mk = (id, family, name) => ({ id, family, name, vendor: 'copilot', version: '1', maxInputTokens: 100000,
  sendRequest: async (msgs, opt, token) => { sent.push({ id, msgs, opt, token }); if (failNext) { const e = failNext; failNext = null; throw e; } return { text: (async function* () { yield '안녕'; yield '하세요'; })() }; } });
const MODELS = [mk('gpt-4o', 'gpt-4o', 'GPT-4o'), mk('claude-sonnet-4', 'claude-sonnet-4', 'Claude Sonnet 4'), mk('claude-opus-4', 'claude-opus-4', 'Claude Opus 4')];
let lmModels = MODELS;
class CTS { constructor() { this.token = { isCancellationRequested: false }; } cancel() { this.token.isCancellationRequested = true; } dispose() { } }
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'lm') return { selectChatModels: async sel => (sel && sel.vendor === 'copilot' ? lmModels : []) };
  if (k === 'LanguageModelChatMessage') return { User: t => ({ role: 'user', t }), Assistant: t => ({ role: 'assistant', t }) };
  if (k === 'CancellationTokenSource') return CTS;
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const cl = require(path.join(dir, 'copilot-lm')); const vset = require(path.join(dir, 'vm-settings'));

(async () => {
  // ① 모듈
  chk('① 기본 접속 = claude', cl.provider() === 'claude');
  chk('① 설정 목록에 aiProvider(claude, copilot), copilotModel', vset.schema().aiProvider.enum.join() === 'claude,copilot' && vset.schema().aiProvider.group === 'AI 접속' && vset.schema().copilotModel.type === 'string');
  chk('① 모델 자동 = 이름에 claude 든 첫 모델', (await cl.pickModel(vs, '')).id === 'claude-sonnet-4');
  chk('① 모델 지정(family) = 그 모델', (await cl.pickModel(vs, 'claude-opus-4')).id === 'claude-opus-4');
  let er = ''; try { await cl.pickModel(vs, 'none-x'); } catch (e) { er = e.message; }
  chk('① 없는 모델 지정 = 오류, 고를 수 있는 목록 표시', /설정한 Copilot 모델 없음/.test(er) && /gpt-4o, claude-sonnet-4, claude-opus-4/.test(er), er);
  lmModels = []; er = ''; try { await cl.pickModel(vs, ''); } catch (e) { er = e.message; } lmModels = MODELS;
  chk('① 모델 0개 = Copilot 설치, 로그인 안내', /Copilot 채팅 모델 없음/.test(er));
  er = ''; try { await cl.listModels({}); } catch (e) { er = e.message; }
  chk('① vscode.lm 없음 = VS Code 1.90 이상 안내', /1\.90/.test(er));
  chk('① 모델 목록 = id, family, name', (await cl.listModels(vs)).map(m => m.id).join() === 'gpt-4o,claude-sonnet-4,claude-opus-4');
  const f1 = path.join(tmp, 'a.sql'); fs.writeFileSync(f1, 'SELECT 1 FROM DUAL;', 'utf8'); const f2 = path.join(tmp, 'big.txt'); fs.writeFileSync(f2, 'x'.repeat(150 * 1024), 'utf8');
  const w = cl.withFiles('질문', [{ path: f1 }, { path: f2 }, { path: path.join(tmp, '없음.txt') }]);
  chk('① 첨부 = 내용 붙임, 100KB 자름, 없는 파일 표시', w.n === 2 && w.text.includes('SELECT 1 FROM DUAL;') && w.text.includes('앞 100KB') && w.text.includes('[첨부 읽기 실패]') && w.text.endsWith('질문'));
  const pieces = []; const r = await cl.ask(vs, { prompt: 'Q', hist: [{ role: 'user', text: 'q0' }, { role: 'assistant', text: 'a0' }], onText: c => pieces.push(c) });
  chk('① 질의 = 조각 받아 합침, 앞 대화 + 이번 글', r.text === '안녕하세요' && pieces.join('|') === '안녕|하세요' && sent[0].msgs.map(m => m.role + ':' + m.t).join(',') === 'user:q0,assistant:a0,user:Q' && /VibeManager/.test(sent[0].opt.justification));
  chk('① 오류 글 우리말', /사용 동의/.test(cl.errText({ code: 'NoPermissions', message: 'x' })) && /차단/.test(cl.errText({ code: 'Blocked', message: 'x' })));

  // ③ VMU, VMA 채팅 경로
  require(path.join(dir, 'orch-events')).init(path.join(tmp, '.vibe'));
  const WB = require(path.join(dir, 'workbench'))._WB;
  const p = { root: tmp, vibeDir: path.join(tmp, '.vibe'), extDir: dir, claude: 'claude-NOT-RUN', language: 'ko' };
  const fake = o => { const posts = []; return Object.assign(Object.create(WB.prototype), { inst: o.inst || 1, titleId: '', headless: !!o.headless, orch: !!o.orch, claudeProc: null, claudeSession: null, free: !!o.free, attached: o.attached || [], posts, post: m => posts.push(m), updateBusy() { }, drainQueue() { }, getState: () => ({ id: '' }), api: { paths: () => p, pageDirOf: () => '' } }); };
  chk('③ 대상 = VMU, VMA 채팅만(체인, VMW, VMO 아님)', fake({}).copilotEligible({ source: 'prompt' }) && !fake({}).copilotEligible({ source: 'chain' }) && !fake({ headless: true }).copilotEligible({}) && !fake({ orch: true }).copilotEligible({}));
  vset.set('aiProvider', 'copilot'); vset.set('copilotModel', 'claude-opus-4');
  chk('③ 설정 바꾸면 provider = copilot', cl.provider() === 'copilot');
  const a = fake({ free: true, attached: [{ path: f1 }] }); sent.length = 0;
  const res = await a.askClaudeCore(p, '이 SQL 설명해 줘', false, { source: 'prompt', text: '이 SQL 설명해 줘' });
  const asst = a.posts.filter(m => m.type === 'chat' && m.role === 'assistant').map(m => m.text);
  chk('③ VMA 채팅 = Copilot 지정 모델로 보냄, claude.exe 안 띄움', res && res.ok && sent.length === 1 && sent[0].id === 'claude-opus-4' && asst.join() === '안녕하세요' && a.claudeProc === null, JSON.stringify(res));
  chk('③ 보낸 글 = 실행 조건 + 실행 룰 + 첨부 내용 + 프롬프트', /VM Copilot 실행 조건/.test(sent[0].msgs.slice(-1)[0].t) && /실행 룰 A-13/.test(sent[0].msgs.slice(-1)[0].t) && sent[0].msgs.slice(-1)[0].t.includes('SELECT 1 FROM DUAL;') && sent[0].msgs.slice(-1)[0].t.endsWith('이 SQL 설명해 줘'));
  chk('③ 화면 표시 = 시작, 모델, 완료(Copilot), 끝', a.posts.some(m => m.type === 'claude' && m.state === 'start') && a.posts.some(m => m.type === 'model' && m.name === 'copilot:claude-opus-4') && a.posts.some(m => m.type === 'run' && m.ok && /Copilot claude-opus-4/.test(m.text)) && a.posts.some(m => m.type === 'claude' && m.state === 'end' && m.code === 0));
  await a.askClaudeCore(p, '다음', false, { source: 'prompt' });
  chk('③ 같은 창 다음 질문 = 앞 대화 2개 같이 보냄', sent[1].msgs.length === 3 && sent[1].msgs[1].role === 'assistant');
  failNext = Object.assign(new Error('denied'), { code: 'NoPermissions' });
  const rf = await a.askClaudeCore(p, '실패', false, { source: 'prompt' });
  chk('③ 오류 = 오류 띠(우리말), ok false, 창 잠김 풀림', rf && !rf.ok && a.posts.some(m => m.role === 'cc' && m.k === 'err' && /사용 동의/.test(m.text)) && a.claudeProc === null);
  // 중지 = 요청 취소
  const b = fake({}); let release; const gate = new Promise(r => { release = r; });
  MODELS[2].sendRequest = async (msgs, opt, token) => { sent.push({ token }); await gate; if (token.isCancellationRequested) throw new Error('cancelled'); return { text: (async function* () { yield 'x'; })() }; };
  const pr = b.askClaudeCore(p, '긴 질문', false, { source: 'prompt' });
  await new Promise(r => setTimeout(r, 20));
  chk('③ 응답 중 = Copilot 표시 객체(프로세스 아님)', b.claudeProc && b.claudeProc.vmCopilot === true);
  b.stopBy = 'user'; b.procs = new Map(); try { WB.prototype.stopAll.call(b); } catch (e) { console.log('stopAll 예외', e.message); }
  release(); const rs = await pr;
  chk('③ 중지 = 요청 취소, 중지 글', rs && !rs.ok && b.posts.some(m => m.role === 'cc' && /중지/.test(m.text)) && b.claudeProc === null, JSON.stringify(rs));
  // 체인 = Claude Code 경로(여기서는 실행 파일 없음 → Copilot 은 안 부름)
  const sBefore = sent.length; const c = fake({});
  const prc = c.askClaudeCore(p, '체인 단계', false, { source: 'chain' });
  chk('③ 체인 단계 = Copilot 안 부름(Claude Code 경로)', sent.length === sBefore && !(c.claudeProc && c.claudeProc.vmCopilot));
  try { if (c.claudeProc) c.claudeProc.kill(); } catch { } prc.catch(() => { });
  vset.set('aiProvider', 'claude');

  // ⑤ 2026-12-08 사용자 지시 'vma, vmu 에서 사용자가 프롬프트를 입력해서 요청할때는 진행': 상한 넘어도 창에서 사람이 입력한 글은 실행, 나머지는 멈춤
  {
    const gate = require(path.join(dir, 'ai-gate')); const gc0 = gate.check;
    const evs = []; const oe = require(path.join(dir, 'orch-events')); const ev0 = oe.evt; if (typeof ev0 === 'function') oe.evt = (...a) => { evs.push(a); return ev0.apply(oe, a); };
    const tryAsk = async (o, meta, L) => { gate.check = () => L; const w = fake(o); let reached = false; w.copilotEligible = () => { reached = true; throw new Error('REACHED'); }; let r = null; try { r = await w.askClaudeCore(p, 'x', false, meta); } catch (e) { if (!/REACHED/.test(e.message)) throw e; } finally { gate.check = gc0; } return { r, reached, posts: w.posts }; };
    const OVER = { stop: true, pct: 92, lim: 90, why: 'AI 주간 한도 92%(멈춤 기준 90%)' }; const MEM = { stop: true, mem: true, why: 'PC 메모리 부족' };
    const a1 = await tryAsk({ free: true }, { source: 'prompt' }, OVER);
    chk('⑤ VMA 사람 입력 + 상한 넘음 = 실행(안내 글 1줄)', a1.reached && a1.posts.some(m => m.role === 'meta' && /VMA 창에서 요청한 작업이라 실행/.test(m.text)), JSON.stringify(a1.posts));
    const a2 = await tryAsk({}, { source: 'prompt' }, OVER);
    chk('⑤ VMU 사람 입력 + 상한 넘음 = 실행', a2.reached);
    const a3 = await tryAsk({ free: true }, { source: 'prompt' }, MEM);
    // 2026-12-15 사용자 지시 '부하의 영향을 받아서 멈추는 것은 vmo 의 작업들. vma, vmu, vmw 등 사용자가 지시한 작업은 계속 진행', 'vma 는 ai 주간 사용량이 100%가 아니면 진행'
    chk('⑤ VMA 사람 입력 + PC 메모리 부족 = 실행(안내 글, 끝 신호 없음)', a3.reached && a3.posts.some(m => m.role === 'meta' && /사용자가 지시한 작업이라 실행/.test(m.text)) && !a3.posts.some(m => m.type === 'claude' && m.state === 'end'), JSON.stringify(a3.posts));
    const a3u = await tryAsk({}, { source: 'chain' }, MEM); chk('⑤ VMU 체인 단계 + PC 메모리 부족 = 실행', a3u.reached);
    const a3w = await tryAsk({ headless: true }, { source: 'chain' }, MEM); chk('⑤ 창 없는 실행(VMW) + PC 메모리 부족 = 실행', a3w.reached, JSON.stringify(a3w.r));
    const a3o = await tryAsk({ orch: true }, { source: 'prompt' }, MEM); chk('⑤ VMO + PC 메모리 부족 = 멈춤, 화면 끝 신호', !a3o.reached && a3o.r && a3o.r.limited && a3o.posts.some(m => m.type === 'claude' && m.state === 'end'));
    const FULL = { stop: true, pct: 100, lim: 90, why: 'AI 주간 한도 100%(멈춤 기준 90%)' };
    const a5 = await tryAsk({ free: true }, { source: 'prompt' }, FULL); chk('⑤ VMA 사람 입력 + AI 한도 100% = 멈춤, 화면 끝 신호', !a5.reached && a5.r && a5.r.limited && a5.posts.some(m => m.type === 'claude' && m.state === 'end' && m.by === 'limit'), JSON.stringify(a5.r));
    const a6 = await tryAsk({ free: true }, { source: 'prompt' }, { stop: true, pct: 99, lim: 90, why: 'AI 주간 한도 99%(멈춤 기준 90%)' }); chk('⑤ VMA 사람 입력 + AI 한도 99% = 실행', a6.reached);
    chk('⑤ 실행 허용 = 끝 신호를 미리 보내지 않음(실행 칸은 실제 실행이 끝낼 때까지 유지)', !a1.posts.some(m => m.type === 'claude' && m.state === 'end'));
    for (const [nm, o, meta] of [['VMU 체인 단계', {}, { source: 'chain' }], ['VMA 메뉴', { free: true }, { source: 'menu' }], ['VMU 이어하기', {}, { source: 'resume' }], ['VMA 재로그인 재전송', { free: true }, { source: 'relogin' }]]) {
      const a = await tryAsk(o, meta, OVER); chk(`⑤ ${nm} + 상한 넘음 = 실행(12-08 '체인 단계, 메뉴 실행, 이어하기 - 실행')`, a.reached, JSON.stringify(a.r));
    }
    for (const [nm, o, meta] of [['창 없는 실행(VMW, BATCH JOB 러너) 체인', { headless: true }, { source: 'chain' }], ['창 없는 실행 입력', { headless: true }, { source: 'prompt' }], ['VMO', { orch: true }, { source: 'prompt' }]]) {
      const a = await tryAsk(o, meta, OVER); chk(`⑤ ${nm} + 상한 넘음 = 멈춤`, !a.reached && a.r && a.r.limited === true, JSON.stringify(a.r));
      chk(`⑤ ${nm} 멈춤 = 화면 실행 칸 끝 신호(claude end, code 없음 = 중지 표시, 12-08 '멈춰있으면 그대로 중지')`, a.posts.some(m => m.type === 'claude' && m.state === 'end' && m.code === undefined && m.by === 'limit') && a.posts.findIndex(m => m.type === 'claude' && m.state === 'end') > a.posts.findIndex(m => m.type === 'chat' && m.role === 'user'));
    }
    const a4 = await tryAsk({ free: true }, { source: 'chain' }, { stop: false });
    chk('⑤ 상한 안 넘음 = 체인도 실행', a4.reached);
    if (typeof ev0 === 'function') oe.evt = ev0;
  }
  // 소스 검사
  const wbs =fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  // 2026-12-09 개선안 20261209160405_SELF: 선언 다음 줄 고정 대신 선언부터 Copilot 갈림(+200자) 범위에서 주석 2줄, humanIn, 상한 검사 2줄, Copilot 갈림 순서 검사
  const acr = require('./_src_range').fnBody(wbs, '  askClaudeCore(p, prompt, harness, hmeta = {}) {', 'this.copilotEligible(hmeta)', 200);
  chk('④ askClaudeCore 상한 검사 다음 줄(12-07 AI 사용률 상한 검사, 12-08 사람 입력 예외 다음) = 설정 copilot 이면 askCopilotCore', acr !== '' && /\n    \/\/ [^\n]*\n    \/\/ [^\n]*\n    \/\/ 2026-12-15 [^\n]*\n    const humanIn = !this\.headless && !this\.orch;[^\n]*\n    let L = null; try \{ L = require\('\.\/ai-gate'\)\.check\(p\);[^\n]*\n    if \(L && L\.stop && L\.mem && !this\.orch\) \{[^\n]*\n    const full100 = [^\n]*\n    if \(humanIn && L && L\.stop && !full100\) \{[^\n]*\n    else if \(L && L\.stop\) \{[^\n]*limited: true[^\n]*\n    if \(this\.copilotEligible\(hmeta\) && require\('\.\/copilot-lm'\)\.provider\(\) === 'copilot'\) return this\.askCopilotCore/.test(acr));
  chk('④ 새 세션 = Copilot 앞 대화도 비움', /case 'newSession': wb\.claudeSession = null; wb\._cpHist = \[\];/.test(wbs));
  const pn = fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8');
  chk('④ 설정 화면 = AI 접속 묶음, Copilot 모델 목록 단추', /'입력', 'AI 접속'/.test(pn) && /id="cpList">Copilot 모델 목록/.test(pn) && /m\.type === 'cpModels'/.test(pn));
  setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); }, 50);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
