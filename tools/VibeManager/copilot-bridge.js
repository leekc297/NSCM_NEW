'use strict';
// 2026-12-07 사용자 지시 '보안망에서 클로드코드는 실행이 안되고, vscode 채팅창에 클로드는 사용이 가능. 이 환경에서 vm 을 기동하기 위한 방법을 지금 구현'
//   VM 설정 aiProvider = copilot 이면 VM 이 claude 대신 copilot-claude.cmd(중계 실행 파일)를 씀.
//   중계 실행 파일은 claude CLI 와 같은 인자(-p, --output-format text|json|stream-json, --input-format stream-json, --model)를 받아
//   이 확장 안의 중계 서버(127.0.0.1, 임의 포트, 임의 토큰)로 보냄 → 서버가 copilot-agent.run(vscode.lm Copilot 모델 + 읽기 도구 + hook)으로 답함.
//   그래서 claude 를 부르는 Python(llm_call.py, CLAUDE_BIN), VMO 에이전트, 제목 생성, 작업(Task) 스크립트가 고치지 않고 Copilot 으로 감.
//   접속 정보 = ~/.vibe-manager/copilot_bridge.json { port, token, pid, at } (이 PC 사용자 폴더. 토큰은 로그, 화면에 쓰지 않음)
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os'); const crypto = require('crypto');

let server = null; let info = null; let vsc = null; let active = 0; let served = 0;
function infoFile() { return process.env.VM_COPILOT_BRIDGE || path.join(os.homedir(), '.vibe-manager', 'copilot_bridge.json'); }
function shimPath() { return path.join(__dirname, process.platform === 'win32' ? 'copilot-claude.cmd' : 'copilot-claude.sh'); }

/** 모델 고르기: claude 인자 --model(haiku, sonnet, opus, 전체 id)과 이름이 맞는 Copilot 모델 → 없으면 VM 설정 copilotModel 순서 */
async function pickFor(vscode, hint) {
  const cl = require('./copilot-lm'); const h = String(hint || '').trim().toLowerCase();
  if (h && !cl.wantModel()) {
    try {
      const ms = (await vscode.lm.selectChatModels({ vendor: 'copilot' })) || [];
      const key = /haiku|sonnet|opus|fable/.exec(h); const k = key ? key[0] : h;
      const m = ms.find(x => String(x.id).toLowerCase() === h) || ms.find(x => `${x.id} ${x.family} ${x.name}`.toLowerCase().includes(k));
      if (m) return m.id;
    } catch { /* 아래 기본 고르기 */ }
  }
  return undefined; // copilot-lm.pickModel 기본(설정 copilotModel → claude 든 모델 → 첫 모델)
}

async function handle(req, res, body) {
  let j; try { j = JSON.parse(body || '{}'); } catch { res.writeHead(400); return res.end('{"ok":false,"err":"JSON 아님"}'); }
  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8' });
  const send = o => { try { res.write(JSON.stringify(o) + '\n'); } catch { /* 끊김 */ } };
  const vscode = vsc; const cts = new vscode.CancellationTokenSource(); let closed = false;
  res.on('close', () => { if (!res.writableEnded) { closed = true; try { cts.cancel(); } catch { } } });
  active++; served++; const t0 = Date.now();
  try {
    const ag = require('./copilot-agent');
    const root = j.cwd && fs.existsSync(j.cwd) ? path.resolve(j.cwd) : os.tmpdir();
    // 2026-12-07 사용자 지시 '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록': 중계로 오는 AI 호출(하네스 python 등)도 같은 상한에서 멈춤
    { let L = null; try { L = require('./ai-gate').check({ root, vibeDir: path.join(root, '.vibe') }); } catch { L = null; } if (L && L.stop) { send({ ev: 'done', ok: false, err: 'AI 사용률 상한: ' + L.why, limited: true, ms: Date.now() - t0 }); return; } }
    const r = await ag.run({ vscode, root, prompt: j.prompt, rawPrompt: j.rawPrompt || j.prompt, model: await pickFor(vscode, j.model), token: cts.token, env: j.env || {}, sessionId: j.sessionId || '', tools: j.tools, bare: !!j.bare,
      onTool: (name, input, id) => send({ ev: 'tool', name, input, id }), onResult: (id, text, err) => send({ ev: 'result', id, text: String(text).slice(0, 20000), err }),
      onHook: (event, ran) => { if (ran && ran.length) send({ ev: 'hook', event, ran }); } });
    send({ ev: 'done', ok: !r.blocked, text: r.text, model: r.model ? r.model.id : '', rounds: r.rounds, tools: r.tools, ms: Date.now() - t0 });
  } catch (e) {
    const cl = require('./copilot-lm'); send({ ev: 'done', ok: false, err: closed ? '중지(요청 끊김)' : cl.errText(e), ms: Date.now() - t0 });
  } finally { active--; try { cts.dispose(); } catch { } try { res.end(); } catch { } }
}

/** 서버 시작(이미 돌면 그대로). 반환 { port, file } */
function start(vscode, o = {}) {
  vsc = vscode;
  if (server && info) return Promise.resolve({ port: info.port, file: infoFile() });
  const token = crypto.randomBytes(24).toString('hex');
  return new Promise((resolve, reject) => {
    const s = http.createServer((req, res) => {
      if (req.socket.remoteAddress && !/^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(req.socket.remoteAddress)) { res.writeHead(403); return res.end(); }
      if (req.headers['x-vm-token'] !== token) { res.writeHead(401); return res.end('{"ok":false,"err":"토큰 불일치"}'); }
      if (req.method === 'GET' && req.url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true, active, served, provider: require('./copilot-lm').provider() })); }
      if (req.method !== 'POST' || req.url !== '/ask') { res.writeHead(404); return res.end(); }
      let b = ''; req.setEncoding('utf8'); req.on('data', d => { b += d; if (b.length > 20 * 1024 * 1024) req.destroy(); }); req.on('end', () => { handle(req, res, b); });
    });
    s.on('error', reject);
    s.listen(o.port || 0, '127.0.0.1', () => {
      server = s; info = { port: s.address().port, token, pid: process.pid, at: new Date().toISOString() };
      try { const f = infoFile(); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(info), { encoding: 'utf8', mode: 0o600 }); } catch (e) { s.close(); server = null; info = null; return reject(e); }
      resolve({ port: info.port, file: infoFile() });
    });
  });
}
function stop() {
  if (!server) return;
  try { server.close(); } catch { }
  try { const f = infoFile(); const cur = JSON.parse(fs.readFileSync(f, 'utf8')); if (cur && info && cur.token === info.token) fs.unlinkSync(f); } catch { /* 다른 창이 쓴 파일이면 둠 */ }
  server = null; info = null;
}
function state() { return { on: !!server, port: info ? info.port : 0, active, served }; }

/** VM 이 쓸 claude 실행 파일: copilot 이면 중계 실행 파일, 아니면 그대로 */
function claudeFor(claude) { try { return require('./copilot-lm').provider() === 'copilot' ? shimPath() : claude; } catch { return claude; } }

module.exports = { start, stop, state, claudeFor, shimPath, infoFile, pickFor, _handle: handle };
