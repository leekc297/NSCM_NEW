'use strict';
// 2026-12-07 사용자 지시 'vm 의 모든 기능(파일생성/수정 등을 제외)이 가능해야 한다' + 'vm 의 모든 md 파일을 확인할 수 있고, rule, hook, 하네스 등을 따라줄 것'
//   Copilot(vscode.lm) 대화를 Claude Code 실행과 같은 조건으로 돌림.
//   1) 문맥: Claude Code 가 자동으로 싣는 ~/.claude/CLAUDE.md, <프로젝트>/CLAUDE.md, 메모리 MEMORY.md 를 첫 메시지에 붙임
//   2) hook: 프로젝트 .claude/settings.json, settings.local.json, ~/.claude/settings.json 의 hook 을 Claude Code 와 같은 입력(stdin JSON), 같은 판정(exit 2, decision block)으로 실행
//      UserPromptSubmit = 출력 문맥 첨부 · PreToolUse/PostToolUse = 도구 이름 matcher 일치분 · Stop = block 이면 이유를 받아 이어서 답함(1번)
//   3) 읽기 도구: Read, Glob, Grep, LS 를 Copilot 모델 도구(tool calling)로 줌. md, 룰, hook, 하네스 파일을 모델이 직접 읽음
//      범위 = 프로젝트 폴더, ~/.claude. .env 계열은 비밀번호, 토큰 값을 가림. 쓰기, 명령 실행 도구는 주지 않음(파일 생성, 수정은 Claude Code)
const fs = require('fs'); const path = require('path'); const os = require('os');

const ROUNDS_MAX = 40; const READ_LINES = 2000; const OUT_MAX = 60000; const GLOB_MAX = 300; const GREP_MAX = 250; const FILE_SCAN_MAX = 2 * 1024 * 1024;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'target', '.gradle', '.idea', '.vs', 'bin', 'obj', '__pycache__', '.venv', 'venv']);
const SECRET_FILE_RE = /(^|[\\/])\.env[^\\/]*$/i;
const SECRET_KEY_RE = /^(\s*[A-Za-z0-9_.]*(PASS|PWD|SECRET|TOKEN|API_?KEY|PRIVATE)[A-Za-z0-9_.]*\s*[=:]\s*)(.+)$/i;
const home = () => process.env.VM_CLAUDE_HOME || path.join(os.homedir(), '.claude');

/** ~/.claude/projects 폴더 이름(Claude Code 규칙: 드라이브 콜론, 역슬래시, 슬래시 = '-') */
function projSlug(root) { return String(root || '').replace(/[:\\/]/g, '-'); }
function readSafe(f, max) { try { const t = fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); return max && t.length > max ? t.slice(0, max) : t; } catch { return ''; } }
function memDir(root) {
  const base = path.join(home(), 'projects'); const want = projSlug(root).toLowerCase();
  try { const d = fs.readdirSync(base).find(x => x.toLowerCase() === want); if (d) return path.join(base, d, 'memory'); } catch { /* 폴더 없음 */ }
  return path.join(base, projSlug(root), 'memory');
}

/** Claude Code 가 세션 시작 때 싣는 문맥(사용자 CLAUDE.md, 프로젝트 CLAUDE.md, 메모리 색인) */
function baseContext(root) {
  const parts = [];
  const add = (label, f) => { const t = readSafe(f, 200000); if (t.trim()) parts.push(`Contents of ${f} (${label}):\n\n${t.trim()}`); };
  add("user's private global instructions for all projects", path.join(home(), 'CLAUDE.md'));
  add('project instructions, checked into the codebase', path.join(root, 'CLAUDE.md'));
  add('project local instructions', path.join(root, 'CLAUDE.local.md'));
  const md = memDir(root); add("user's auto-memory, persists across conversations", path.join(md, 'MEMORY.md'));
  return { text: parts.join('\n\n'), memDir: md };
}

// ── hook ─────────────────────────────────────────────────────────────────────
function settingsFiles(root) { return [path.join(home(), 'settings.json'), path.join(root, '.claude', 'settings.json'), path.join(root, '.claude', 'settings.local.json')]; }
/** event 에 걸린 hook 명령 목록. tool 을 주면 matcher 가 맞는 것만 */
function hooksFor(root, event, tool) {
  const out = [];
  for (const f of settingsFiles(root)) {
    let j; try { j = JSON.parse(readSafe(f)); } catch { continue; }
    const arr = j && j.hooks && Array.isArray(j.hooks[event]) ? j.hooks[event] : [];
    for (const m of arr) {
      const mt = m && m.matcher != null ? String(m.matcher) : '';
      if (tool != null && mt && mt !== '*') { let ok = false; try { ok = new RegExp(`^(?:${mt})$`).test(tool); } catch { ok = mt === tool; } if (!ok) continue; }
      for (const h of (m && m.hooks) || []) if (h && h.type === 'command' && h.command) out.push({ command: String(h.command), timeout: Number(h.timeout) || 60, file: f });
    }
  }
  return out;
}
function runOne(h, input, o) {
  return new Promise(resolve => {
    const cp = o.cp || require('./proc-registry').cp('copilot-agent');
    let child; let so = ''; let se = ''; let done = false;
    const fin = r => { if (done) return; done = true; clearTimeout(t); resolve(r); };
    try { child = cp.spawn(h.command, { cwd: o.root, shell: true, windowsHide: true, env: Object.assign({}, process.env, o.env || {}, { CLAUDE_PROJECT_DIR: o.root }) }); } catch (e) { return resolve({ code: -2, out: '', err: String(e && e.message || e) }); }
    const t = setTimeout(() => { try { require('./proc-registry').killTree(child.pid); } catch { /* 이미 끝남 */ } fin({ code: -1, out: so, err: `시간 초과 ${h.timeout}s` }); }, h.timeout * 1000);
    child.stdout.on('data', d => { if (so.length < 400000) so += d; });
    child.stderr.on('data', d => { if (se.length < 100000) se += d; });
    child.on('error', e => fin({ code: -2, out: so, err: String(e && e.message || e) }));
    child.on('close', code => fin({ code, out: so, err: se }));
    try { child.stdin.on('error', () => { }); child.stdin.end(JSON.stringify(input)); } catch { /* 입력 안 받는 hook */ }
  });
}
/**
 * Claude Code hook 판정과 같게: exit 2 = 막음(stderr 가 이유) · stdout JSON decision 'block' = 막음(reason)
 * stdout JSON hookSpecificOutput.additionalContext 또는 일반 stdout = 문맥(UserPromptSubmit, SessionStart). 반환 { block, context[], ran[] }
 */
async function runHooks(root, event, input, o = {}) {
  const hs = hooksFor(root, event, o.tool);
  const res = { block: '', context: [], ran: [] };
  for (const h of hs) {
    const r = await runOne(h, Object.assign({ session_id: o.sessionId || '', transcript_path: '', cwd: root, hook_event_name: event }, input), { root, env: o.env, cp: o.cp });
    const out = String(r.out || '').trim(); let j = null;
    if (out.startsWith('{')) try { j = JSON.parse(out); } catch { j = null; }
    res.ran.push({ command: h.command, code: r.code, out: out.slice(0, 1500), err: String(r.err || '').trim().slice(0, 1500) });
    if (r.code === 2) { res.block = String(r.err || out || 'hook 이 막음').trim(); break; }
    if (j && (j.decision === 'block' || j.continue === false)) { res.block = String(j.reason || j.stopReason || 'hook 이 막음'); break; }
    if (j && j.hookSpecificOutput && j.hookSpecificOutput.permissionDecision === 'deny') { res.block = String(j.hookSpecificOutput.permissionDecisionReason || 'hook 이 막음'); break; }
    const ctx = j ? (j.hookSpecificOutput && j.hookSpecificOutput.additionalContext) || j.systemMessage || '' : out;
    if (ctx) res.context.push(String(ctx));
  }
  return res;
}

// ── 읽기 도구 ────────────────────────────────────────────────────────────────
function maskSecrets(text) { let n = 0; const t = String(text).split('\n').map(l => { const m = SECRET_KEY_RE.exec(l); if (m && m[3].trim()) { n++; return m[1] + '••••••'; } return l; }).join('\n'); return { text: t, n }; }
function allowedRoots(root) { return [path.resolve(root), path.resolve(home())]; }
function resolveIn(root, p) {
  const f = path.resolve(root, String(p || '.'));
  const lo = f.toLowerCase();
  if (!allowedRoots(root).some(r => lo === r.toLowerCase() || lo.startsWith(r.toLowerCase() + path.sep))) throw new Error(`범위 밖 경로: ${f}. 읽기 범위 = ${allowedRoots(root).join(', ')}`);
  return f;
}
function globRe(g) {
  let s = ''; const p = String(g).replace(/\\/g, '/');
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*') { if (p[i + 1] === '*') { s += p[i + 2] === '/' ? '(?:.*/)?' : '.*'; i += p[i + 2] === '/' ? 2 : 1; } else s += '[^/]*'; }
    else if (c === '?') s += '[^/]';
    else if (c === '{') { const k = p.indexOf('}', i); if (k > i) { s += '(?:' + p.slice(i + 1, k).split(',').map(x => x.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('|') + ')'; i = k; } else s += '\\{'; }
    else s += /[.+^$()|[\]\\]/.test(c) ? '\\' + c : c;
  }
  return new RegExp('^' + s + '$', 'i');
}
function walk(dir, cb, st) {
  st = st || { n: 0 }; let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (st.stop) return; const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(f, cb, st); }
    else if (e.isFile()) { st.n++; if (st.n > 200000) { st.stop = true; return; } if (cb(f) === false) { st.stop = true; return; } }
  }
}
function toolRead(root, a) {
  const f = resolveIn(root, a.file_path);
  const st = fs.statSync(f); if (st.isDirectory()) return toolLs(root, { path: f });
  if (st.size > 30 * 1024 * 1024) throw new Error(`파일이 큼(${st.size} byte). offset, limit 로 나눠 읽거나 Grep 사용`);
  let t = fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
  let masked = 0; if (SECRET_FILE_RE.test(f)) { const m = maskSecrets(t); t = m.text; masked = m.n; }
  const lines = t.split(/\r?\n/); const off = Math.max(1, Number(a.offset) || 1); const lim = Math.max(1, Math.min(Number(a.limit) || READ_LINES, 5000));
  const body = lines.slice(off - 1, off - 1 + lim).map((l, i) => `${off + i}\t${l.length > 2000 ? l.slice(0, 2000) + '…' : l}`).join('\n');
  const more = off - 1 + lim < lines.length ? `\n(${lines.length}줄 중 ${off}~${off - 1 + lim}줄. 이어 읽기 offset=${off + lim})` : '';
  return (masked ? `(비밀 값 ${masked}개 가림)\n` : '') + body + more;
}
function toolLs(root, a) {
  const d = resolveIn(root, a.path || '.');
  const ents = fs.readdirSync(d, { withFileTypes: true }).slice(0, 1000);
  return `${d}\n` + ents.map(e => `${e.isDirectory() ? '[D] ' : '    '}${e.name}`).join('\n');
}
function toolGlob(root, a) {
  const base = resolveIn(root, a.path || '.'); const re = globRe(a.pattern || '**/*'); const hit = [];
  walk(base, f => { const rel = path.relative(base, f).replace(/\\/g, '/'); if (re.test(rel) || (!String(a.pattern).includes('/') && re.test(path.basename(f)))) { hit.push(f); if (hit.length >= GLOB_MAX) return false; } return true; });
  hit.sort((x, y) => { try { return fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs; } catch { return 0; } });
  return hit.length ? hit.join('\n') + (hit.length >= GLOB_MAX ? `\n(${GLOB_MAX}개에서 멈춤. 경로를 좁힘)` : '') : '일치 파일 없음';
}
function toolGrep(root, a) {
  let re; try { re = new RegExp(String(a.pattern || ''), a['-i'] || a.ignore_case ? 'i' : ''); } catch (e) { throw new Error(`정규식 오류: ${e.message}`); }
  const base = resolveIn(root, a.path || '.'); const gre = a.glob ? globRe(String(a.glob).includes('/') ? a.glob : '**/' + a.glob) : null;
  const mode = a.output_mode === 'content' ? 'content' : a.output_mode === 'count' ? 'count' : 'files_with_matches';
  const out = []; let n = 0;
  const scan = f => {
    if (gre && !gre.test(path.relative(base, f).replace(/\\/g, '/')) && !gre.test(path.basename(f))) return true;
    let st; try { st = fs.statSync(f); } catch { return true; } if (st.size > FILE_SCAN_MAX) return true;
    let t; try { t = fs.readFileSync(f, 'utf8'); } catch { return true; } if (t.indexOf('\u0000') >= 0) return true;
    if (SECRET_FILE_RE.test(f)) t = maskSecrets(t).text;
    const ls = t.split(/\r?\n/); let c = 0;
    for (let i = 0; i < ls.length; i++) if (re.test(ls[i])) { c++; if (mode === 'content') { out.push(`${f}:${i + 1}:${ls[i].slice(0, 400)}`); if (++n >= GREP_MAX) return false; } }
    if (c && mode === 'files_with_matches') { out.push(f); if (++n >= GREP_MAX) return false; }
    if (c && mode === 'count') { out.push(`${f}:${c}`); if (++n >= GREP_MAX) return false; }
    return true;
  };
  let st0; try { st0 = fs.statSync(base); } catch (e) { throw new Error(`경로 없음: ${base}`); }
  if (st0.isFile()) scan(base); else walk(base, scan);
  return out.length ? out.join('\n') + (n >= GREP_MAX ? `\n(${GREP_MAX}건에서 멈춤. 경로, glob 으로 좁힘)` : '') : '일치 없음';
}
const TOOLS = [
  { name: 'Read', description: '파일 읽기(줄 번호 붙음). 프로젝트 폴더와 ~/.claude 안만. .env 계열은 비밀 값을 가림', inputSchema: { type: 'object', properties: { file_path: { type: 'string', description: '절대 경로 또는 프로젝트 루트 기준 경로' }, offset: { type: 'number', description: '시작 줄(1부터)' }, limit: { type: 'number', description: '읽을 줄 수(기본 2000)' } }, required: ['file_path'] } },
  { name: 'Glob', description: '파일 이름 패턴 찾기(예: **/*.md, Doc/_rules_v2/hooks/*.md). 최근 수정 순', inputSchema: { type: 'object', properties: { pattern: { type: 'string' }, path: { type: 'string', description: '찾을 폴더(기본 프로젝트 루트)' } }, required: ['pattern'] } },
  { name: 'Grep', description: '파일 내용 정규식 찾기', inputSchema: { type: 'object', properties: { pattern: { type: 'string' }, path: { type: 'string' }, glob: { type: 'string', description: '파일 거르기(예: *.md)' }, output_mode: { type: 'string', enum: ['files_with_matches', 'content', 'count'] }, '-i': { type: 'boolean' } }, required: ['pattern'] } },
  { name: 'LS', description: '폴더 목록', inputSchema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] } },
];
function runTool(root, name, input) {
  const a = input || {};
  let r;
  if (name === 'Read') r = toolRead(root, a); else if (name === 'Glob') r = toolGlob(root, a); else if (name === 'Grep') r = toolGrep(root, a); else if (name === 'LS') r = toolLs(root, a);
  else throw new Error(`없는 도구: ${name}. 쓸 수 있는 도구 = Read, Glob, Grep, LS. 파일 생성, 수정, 명령 실행은 Claude Code 에서만 됨`);
  return r.length > OUT_MAX ? r.slice(0, OUT_MAX) + `\n…(출력 ${r.length}자 중 앞 ${OUT_MAX}자)` : r;
}

const GUIDE = '[VM Copilot 실행 조건] 이 대화는 Claude Code 와 같은 규칙으로 진행한다. 위 CLAUDE.md, 메모리, hook 문맥의 지시를 따른다. '
  + '룰, hook, 하네스 문서(Doc/_rules_v2, Doc/_rules_consolidation, tools/VibeManager/rules, tools/Harness, .claude/rules, 메모리 파일)는 Read, Glob, Grep, LS 도구로 직접 열어 읽고 따른다. 읽어야 한다고 지시된 파일은 읽은 뒤 답한다. '
  + '파일 생성, 수정, 명령 실행, DB 조회 도구는 없다. 고쳐야 하면 고칠 파일:줄, 변경 전/후, 이유, 검증 방법을 적고 Claude Code 로 진행해야 한다고 쓴다. 확인하지 못한 것은 미확인이라고 쓴다.';

/**
 * 1회 질의(도구 반복 포함). o = { vscode, root, prompt, hist, token, env, sessionId, model, onTool(name,input,id), onResult(id,text,err), onHook(event,ran), onText }
 * 반환 { text, model, rounds, tools, hookCtx, blocked }
 */
async function run(o) {
  const vscode = o.vscode; const cl = require('./copilot-lm'); const root = o.root;
  const m = await cl.pickModel(vscode, o.model);
  const M = vscode.LanguageModelChatMessage;
  const noHooks = !!o.bare; const hk = (ev, input, x) => (noHooks ? Promise.resolve({ block: '', context: [], ran: [] }) : runHooks(root, ev, input, x)); // bare = claude --safe-mode 와 같게 hook, 문맥 없음
  const ups = await hk('UserPromptSubmit', { prompt: String(o.rawPrompt || o.prompt || '') }, { env: o.env, sessionId: o.sessionId, cp: o.cp });
  if (o.onHook) try { o.onHook('UserPromptSubmit', ups.ran); } catch { /* 표시만 */ }
  if (ups.block) return { text: `UserPromptSubmit hook 이 프롬프트를 막음: ${ups.block}`, model: m, rounds: 0, tools: 0, hookCtx: 0, blocked: true };
  const ctx = (o.bare || (o.hist && o.hist.length)) ? null : baseContext(root);
  const head = [];
  if (ctx && ctx.text) head.push(ctx.text, `메모리 폴더: ${ctx.memDir} (색인 MEMORY.md 의 링크 파일은 Read 로 연다)`);
  head.push(GUIDE);
  if (ups.context.length) head.push(ups.context.join('\n\n'));
  const msgs = [];
  for (const h of (o.hist || []).slice(-cl.HIST_MAX)) msgs.push(h.role === 'assistant' ? M.Assistant(String(h.text || '')) : M.User(String(h.text || '')));
  msgs.push(M.User(head.join('\n\n') + '\n\n' + String(o.prompt || '')));
  const canTools = !!(vscode.LanguageModelToolCallPart && vscode.LanguageModelToolResultPart && vscode.LanguageModelTextPart);
  const opts = { justification: 'VibeManager VMU, VMA 채팅 프롬프트를 Copilot 모델에 보냄(읽기 도구 Read, Glob, Grep, LS)' };
  const allow = Array.isArray(o.tools) ? TOOLS.filter(x => o.tools.includes(x.name)) : TOOLS; // claude 인자 --tools 로 좁힌 경우(llm_call.py = Read, Glob, Grep)
  if (canTools && allow.length) opts.tools = allow;
  let text = ''; let rounds = 0; let nTools = 0; let stopTried = false;
  for (;;) {
    if (++rounds > ROUNDS_MAX) { text += `\n\n(도구 반복 ${ROUNDS_MAX}번에서 멈춤)`; break; }
    const res = await m.sendRequest(msgs, opts, o.token);
    const calls = []; let part = '';
    if (canTools && res.stream) {
      for await (const c of res.stream) {
        if (c instanceof vscode.LanguageModelTextPart) { part += c.value; if (o.onText) try { o.onText(c.value, part); } catch { } }
        else if (c instanceof vscode.LanguageModelToolCallPart) calls.push(c);
      }
    } else { for await (const ch of res.text) { part += ch; if (o.onText) try { o.onText(ch, part); } catch { } } }
    if (part) text += (text ? '\n\n' : '') + part;
    if (!calls.length) {
      const stp = await hk('Stop', { stop_hook_active: stopTried }, { env: o.env, sessionId: o.sessionId, cp: o.cp });
      if (o.onHook) try { o.onHook('Stop', stp.ran); } catch { }
      if (stp.block && !stopTried) { stopTried = true; msgs.push(M.Assistant(part || '(빈 답)'), M.User(`[Stop hook] ${stp.block}`)); continue; }
      break;
    }
    const aParts = []; if (part) aParts.push(new vscode.LanguageModelTextPart(part)); aParts.push(...calls);
    msgs.push(M.Assistant(aParts));
    const rParts = [];
    for (const c of calls) {
      nTools++; if (o.onTool) try { o.onTool(c.name, c.input, c.callId); } catch { }
      let out = ''; let err = false;
      const pre = await hk('PreToolUse', { tool_name: c.name, tool_input: c.input || {} }, { tool: c.name, env: o.env, sessionId: o.sessionId, cp: o.cp });
      if (pre.block) { out = `PreToolUse hook 이 막음: ${pre.block}`; err = true; }
      else {
        try { if (!allow.some(x => x.name === c.name)) throw new Error(`이 실행에서 허용하지 않은 도구: ${c.name}`); out = runTool(root, c.name, c.input); } catch (e) { out = String(e && e.message || e); err = true; }
        const post = await hk('PostToolUse', { tool_name: c.name, tool_input: c.input || {}, tool_response: { ok: !err } }, { tool: c.name, env: o.env, sessionId: o.sessionId, cp: o.cp });
        if (post.block) out += `\n[PostToolUse hook] ${post.block}`; else if (post.context.length) out += `\n[PostToolUse hook]\n${post.context.join('\n')}`;
      }
      if (o.onResult) try { o.onResult(c.callId, out, err); } catch { }
      rParts.push(new vscode.LanguageModelToolResultPart(c.callId, [new vscode.LanguageModelTextPart(out)]));
    }
    msgs.push(M.User(rParts));
  }
  return { text, model: m, rounds, tools: nTools, hookCtx: ups.context.length, blocked: false };
}

module.exports = { run, runHooks, hooksFor, runTool, baseContext, memDir, projSlug, maskSecrets, globRe, TOOLS, GUIDE, ROUNDS_MAX };
