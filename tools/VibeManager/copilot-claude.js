#!/usr/bin/env node
'use strict';
// 2026-12-07 Copilot 중계 실행 파일(claude CLI 자리). copilot-bridge.js 설명 참고.
//   받는 인자: -p, --output-format text|json|stream-json, --input-format text|stream-json, --model, --tools, --allowedTools, --append-system-prompt, --resume(문맥 이어받기 없음)
//   stdin = 프롬프트(text) 또는 stream-json user 메시지 1개. 결과는 claude CLI 와 같은 모양으로 stdout 에 씀
//   VS Code 의 VM 확장이 켜져 있어야 함(중계 서버가 확장 안에 있음). 접속 정보 ~/.vibe-manager/copilot_bridge.json
const fs = require('fs'); const path = require('path'); const os = require('os'); const http = require('http'); const crypto = require('crypto');

const VAL = new Set(['--output-format', '--input-format', '--model', '--tools', '--allowedTools', '--allowed-tools', '--disallowedTools', '--disallowed-tools', '--permission-mode', '--append-system-prompt', '--system-prompt',
  '--resume', '-r', '--session-id', '--effort', '--max-turns', '--mcp-config', '--settings', '--add-dir', '--fallback-model', '--agents', '--setting-sources', '--max-budget-usd', '--betas', '--debug-file']);
const OUR_TOOLS = ['Read', 'Glob', 'Grep', 'LS'];

function parse(argv) {
  const o = { print: false, out: 'text', inp: 'text', pos: [], tools: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]; const eq = a.startsWith('--') && a.includes('=') ? a.indexOf('=') : -1;
    const k = eq > 0 ? a.slice(0, eq) : a; const take = () => (eq > 0 ? a.slice(eq + 1) : argv[++i]);
    if (k === '-p' || k === '--print') o.print = true;
    else if (k === '-v' || k === '--version') o.version = true;
    else if (VAL.has(k)) {
      const v0 = take(); const v = v0 == null ? '' : String(v0);
      if (k === '--output-format') o.out = v; else if (k === '--input-format') o.inp = v; else if (k === '--model') o.model = v;
      else if (k === '--tools') o.tools = v.split(/[,\s]+/).filter(Boolean);
      else if (k === '--allowedTools' || k === '--allowed-tools') o.allowed = v.split(/[,\s]+/).filter(Boolean);
      else if (k === '--append-system-prompt' || k === '--system-prompt') o.sys = v;
      else if (k === '--resume' || k === '-r' || k === '--session-id') o.session = v;
    }
    else if (k === '--safe-mode' || k === '--bare') o.bare = true; // claude 와 같게 hook, CLAUDE.md, 메모리를 싣지 않음(llm_call.py 가벼운 실행)
    else if (k.startsWith('-')) { /* 켜기 옵션(--verbose 등) = 무시 */ }
    else o.pos.push(a);
  }
  return o;
}
function toolsOf(o) {
  let t = OUR_TOOLS.slice();
  if (o.tools) t = t.filter(x => o.tools.some(y => y.replace(/\(.*$/, '') === x || (x === 'LS' && y === 'Glob')));
  return t;
}
function readStdinAll() { return new Promise(r => { let b = ''; if (process.stdin.isTTY) return r(''); process.stdin.setEncoding('utf8'); process.stdin.on('data', d => { b += d; }); process.stdin.on('end', () => r(b)); process.stdin.on('error', () => r(b)); }); }
/** stream-json 입력: 첫 user 메시지가 오면 바로 씀(입력이 닫히지 않아도) */
function readFirstUser() {
  return new Promise(r => {
    let b = ''; let done = false; const fin = v => { if (!done) { done = true; r(v); } };
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', d => { b += d; let k; while ((k = b.indexOf('\n')) >= 0) { const ln = b.slice(0, k).trim(); b = b.slice(k + 1); if (!ln) continue; try { const j = JSON.parse(ln); if (j && j.type === 'user' && j.message) { const c = j.message.content; fin(typeof c === 'string' ? c : Array.isArray(c) ? c.map(x => x && (x.text || '')).join('\n') : ''); return; } } catch { /* 다음 줄 */ } } });
    process.stdin.on('end', () => { try { const j = JSON.parse(b.trim()); const c = j.message && j.message.content; fin(typeof c === 'string' ? c : Array.isArray(c) ? c.map(x => x && (x.text || '')).join('\n') : ''); } catch { fin(''); } });
  });
}
function conn() {
  const f = process.env.VM_COPILOT_BRIDGE || path.join(os.homedir(), '.vibe-manager', 'copilot_bridge.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; }
}
const w = o => process.stdout.write(JSON.stringify(o) + '\n');

async function main() {
  const o = parse(process.argv.slice(2));
  if (o.version) { process.stdout.write('2.1.999 (Claude Code 대신 VS Code Copilot 중계, VibeManager)\n'); return 0; }
  if (o.pos[0] === 'auth' && o.pos[1] === 'status') { w({ loggedIn: true, authMethod: 'vscode-copilot-bridge' }); return 0; }
  if (!o.print) { process.stderr.write('Copilot 중계는 대화형 터미널을 지원하지 않습니다. VMA, VMU 창에서 프롬프트를 보내세요(VM 설정 AI 접속 = Copilot).\n'); return 1; }
  let prompt = o.inp === 'stream-json' ? await readFirstUser() : await readStdinAll();
  const posP = o.pos.join(' ').trim(); if (posP) prompt = prompt ? `${posP}\n\n${prompt}` : posP;
  if (o.sys) prompt = `[추가 시스템 지시]\n${o.sys}\n\n${prompt}`;
  const sid = o.session || crypto.randomUUID(); const t0 = Date.now(); const tools = toolsOf(o);
  if (o.out === 'stream-json') w({ type: 'system', subtype: 'init', session_id: sid, cwd: process.cwd(), model: o.model || 'copilot', tools, permissionMode: 'default', apiKeySource: 'vscode-copilot-bridge' });
  const c = conn();
  const fail = msg => {
    if (o.out === 'json' || o.out === 'stream-json') w({ type: 'result', subtype: 'error_during_execution', is_error: true, result: msg, session_id: sid, duration_ms: Date.now() - t0, num_turns: 0, total_cost_usd: 0, usage: { input_tokens: 0, output_tokens: 0 } });
    else process.stderr.write(msg + '\n');
    return 1;
  };
  if (!c || !c.port || !c.token) return fail('Copilot 중계 서버 접속 정보 없음(~/.vibe-manager/copilot_bridge.json). VS Code 에서 VibeManager 확장이 켜져 있고 VM 설정 AI 접속 = Copilot 인지 확인');
  const env = {}; for (const k of Object.keys(process.env)) if (/^(VIBE_|NSCM_|AUTO_IMPROVE|CLAUDE_CODE_ENTRYPOINT$)/.test(k)) env[k] = process.env[k];
  const body = JSON.stringify({ prompt, rawPrompt: prompt, cwd: process.cwd(), model: o.model || '', env, sessionId: sid, tools, bare: !!o.bare });
  return await new Promise(resolve => {
    const req = http.request({ host: '127.0.0.1', port: c.port, path: '/ask', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body), 'x-vm-token': c.token } }, res => {
      if (res.statusCode !== 200) { res.resume(); return resolve(fail(`Copilot 중계 서버 응답 ${res.statusCode}. VS Code 창을 다시 로드해 중계를 새로 띄움`)); }
      let b = ''; let last = null; let turns = 0; res.setEncoding('utf8');
      const line = ln => {
        let j; try { j = JSON.parse(ln); } catch { return; }
        if (j.ev === 'tool') { turns++; if (o.out === 'stream-json') w({ type: 'assistant', session_id: sid, message: { model: o.model || 'copilot', role: 'assistant', content: [{ type: 'tool_use', id: j.id, name: j.name, input: j.input || {} }] } }); }
        else if (j.ev === 'result') { if (o.out === 'stream-json') w({ type: 'user', session_id: sid, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: j.id, content: String(j.text || ''), is_error: !!j.err }] } }); }
        else if (j.ev === 'hook') { if (o.out === 'stream-json') for (const h of j.ran || []) w({ type: 'system', subtype: 'hook_response', session_id: sid, hook_event: j.event, hook_name: String(h.command || '').slice(0, 200), exit_code: h.code, stdout: h.out, stderr: h.err }); }
        else if (j.ev === 'done') last = j;
      };
      res.on('data', d => { b += d; let k; while ((k = b.indexOf('\n')) >= 0) { const ln = b.slice(0, k).trim(); b = b.slice(k + 1); if (ln) line(ln); } });
      res.on('end', () => {
        if (b.trim()) line(b.trim());
        if (!last) return resolve(fail('Copilot 중계 응답이 끝나지 않고 끊김'));
        if (!last.ok) return resolve(fail(String(last.err || last.text || 'Copilot 오류')));
        const model = `copilot:${last.model || ''}`;
        if (o.out === 'text') { process.stdout.write(String(last.text || '') + '\n'); return resolve(0); }
        if (o.out === 'stream-json') w({ type: 'assistant', session_id: sid, message: { model, role: 'assistant', content: [{ type: 'text', text: String(last.text || '') }] } });
        w({ type: 'result', subtype: 'success', is_error: false, result: String(last.text || ''), session_id: sid, duration_ms: last.ms || Date.now() - t0, num_turns: (last.rounds || turns || 1), total_cost_usd: 0,
          usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }, modelUsage: { [model]: {} }, provider: 'copilot' });
        resolve(0);
      });
      res.on('error', e => resolve(fail(`Copilot 중계 응답 오류: ${e.message}`)));
    });
    req.on('error', e => resolve(fail(`Copilot 중계 서버 접속 실패(${e.code || e.message}). VS Code 에서 VibeManager 확장이 켜져 있는지 확인`)));
    req.end(body);
  });
}
main().then(code => { process.exitCode = code; setTimeout(() => process.exit(code), 50); }, e => { process.stderr.write(String(e && e.stack || e) + '\n'); process.exit(1); });
