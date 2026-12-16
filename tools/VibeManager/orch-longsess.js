// 2026-12-07 사용자 승인 '토큰 보완 2 긴 대화 알림'
//   실측 12-07(지난 7일 ~/.claude/projects 세션 기록): 데스크톱, VS Code 사람 세션이 전체 10.18B 토큰 중 66%. 한 세션 3.61B, 응답 9,330번, 평균 맥락 386K
//   응답마다 앞 내용 전체를 다시 읽으므로 맥락이 큰 세션은 응답 1번 비용이 큼. 맥락이 기준(harness.json orch.longSessTokens, 기본 400000, 12-08 변경)을 넘은
//   사람 세션(entrypoint claude-desktop, claude-vscode)을 VMO 상단에 알림. '새 대화로 옮기기' 단추 1번 = 넘겨주기 문서 만들기 + 새 대화를 열고 이어받기 글 채우기(openLink)
//   새 대화에서 글을 보내는 것이 사람 승인. 이전 대화는 닫지 않음(앱 밖에서 닫을 수 없음)
//   맥락 = 마지막 응답 usage 의 input_tokens + cache_read_input_tokens + cache_creation_input_tokens
//   읽기 = 최근 activeMin(기본 120)분 안에 바뀐 기록 파일의 끝 TAIL 바이트만, 비동기(확장 호스트 멈춤 방지, 12-03 기록 3.4GB 스캔 멈춤 사고). 파일 크기, 수정 시각이 같으면 지난 값 재사용
//   넘겨주기 문서 = AI 호출 없이 기록에서 그대로 뽑음: 사용자 요청 전부, 마지막 압축 요약, 고친 파일, 마지막 작업 목록, 마지막 답변, 원문 기록 경로(빠진 내용은 원문에서 읽음)
'use strict';
const fs = require('fs'); const fsp = fs.promises; const path = require('path'); const os = require('os'); const readline = require('readline');

const TAIL = 1024 * 1024; const HUMAN = /^claude-(?:desktop|vscode)$/; const DEF_LIMIT = 400000; /* 2026-12-08 사용자 지시 '새대화로 옮기기 대상을 400,000 토큰을 기준'(종전 300000). VMA, VMU 는 그 전 90%(360,000)에서 자동 압축(workbench ctxLimits) */ const DEF_ACTIVE = 120; const DEF_IDLE = 30;
const memo = new Map(); // 파일 → { size, mtime, row }

function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } }
/** 기준 토큰. harness.json orch.longSessTokens(0 = 끔) */
function limitOf(root) { let h = {}; try { h = require('./vibe-ctx').readHarnessOf(root) || {}; } catch { h = {}; } const v = Number((h.orch || {}).longSessTokens); return Number.isFinite(v) && v >= 0 && (h.orch || {}).longSessTokens != null ? v : DEF_LIMIT; }
function sessionDirs(root, home) { try { return require('./orch-busy').sessionDirs(root, home); } catch { return []; } }

async function readTail(f, size) { const n = Math.min(size, TAIL); const fh = await fsp.open(f, 'r'); try { const b = Buffer.alloc(n); await fh.read(b, 0, n, size - n); return b.toString('utf8'); } finally { await fh.close(); } }

/** 기록 끝에서 마지막 사람 세션 응답의 맥락, 제목. 사람 세션이 아니면 null */
function parseTail(txt) {
  const lines = txt.split('\n'); let usage = null, ep = '', at = '', sid = '', title = '', prompt = '', cwd = '';
  // 2026-12-08 사용자 '작업 진행중인 세션은 새대화 옮기기 대상에 바로 올라가면 안됨, 작업이 완료된 후': 끝에서 처음 만난 본 대화 줄(user, assistant)로 응답이 끝났는지 봄.
  //   끝남 = assistant 이고 stop_reason end_turn(실측 12-08: 끝난 세션 end_turn, 진행 중 세션 tool_use 또는 마지막 줄이 user 의 tool_result). 작업 목록 = 끝에서 처음 만난 TodoWrite, update_plan 의 남은 항목(pending, in_progress)
  // 2026-12-08 사용자 '자체적으로 세션을 압축해서 대상에서 제외되는 경우 알림 스스로 해제': 마지막 응답 usage 보다 뒤에 압축 표시(system compact_boundary, isCompactSummary)가 있으면 compacted
  let lastMain = null, todoLeft = null, compacted = false;
  for (let i = lines.length - 1; i >= 0; i--) {
    const ln = lines[i]; if (!ln) continue;
    if (!usage && (ln.includes('"compact_boundary"') || ln.includes('"isCompactSummary":true'))) compacted = true;
    if (!lastMain && /"type":"(?:user|assistant)"/.test(ln)) { try { const j = JSON.parse(ln); if (!j.isSidechain && (j.type === 'user' || j.type === 'assistant') && !j.isMeta && !j.isCompactSummary) lastMain = { type: j.type, stop: (j.message && j.message.stop_reason) || '' }; } catch { } }
    if (todoLeft == null && /"name":"(?:TodoWrite|[^"]*update_plan)"/.test(ln)) { try { const j = JSON.parse(ln); if (!j.isSidechain) for (const c of (j.message && Array.isArray(j.message.content)) ? j.message.content : []) { if (c && c.type === 'tool_use' && /^(TodoWrite|.*update_plan)$/.test(c.name)) { const it = (c.input && (c.input.todos || c.input.items || c.input.plan)) || []; todoLeft = Array.isArray(it) ? it.filter(x => x && /^(pending|in_progress)$/.test(x.status)).length : 0; } } } catch { } }
    if (!usage && ln.includes('"type":"assistant"') && ln.includes('"usage"')) { let j; try { j = JSON.parse(ln); } catch { continue; } if (j.isSidechain) continue; const u = j.message && j.message.usage; if (!u) continue; usage = u; ep = String(j.entrypoint || ''); at = j.timestamp || ''; sid = j.sessionId || ''; cwd = j.cwd || ''; }
    if (!title && /"type":"(?:custom-title|ai-title)"/.test(ln)) { try { const j = JSON.parse(ln); title = j.customTitle || j.aiTitle || j.title || ''; } catch { } }
    if (!prompt && ln.includes('"type":"last-prompt"')) { try { prompt = JSON.parse(ln).lastPrompt || ''; } catch { } }
    if (usage && title && prompt && lastMain && todoLeft != null) break;
  }
  if (!usage) return null;
  const ctx = (Number(usage.input_tokens) || 0) + (Number(usage.cache_read_input_tokens) || 0) + (Number(usage.cache_creation_input_tokens) || 0);
  const turnOpen = !lastMain || lastMain.type === 'user' || lastMain.stop !== 'end_turn';
  return { ctx, entrypoint: ep, human: HUMAN.test(ep), at, sessionId: sid, title, prompt, cwd, turnOpen, todoLeft: todoLeft || 0, compacted };
}

/** 새 대화 열기 링크(2026-12-07 사용자: '새 대화 열기와 옮기기가 사람이 승인해야 하면 그 시점에 자동으로 할 수 있는 일과 옮기기가 동시에 진행')
 *   글은 새 대화 입력칸에 채우기만 함. 보내기 = 사람 승인. 앱이 자동으로 보내지 않음(설치본에서 확인, 12-07)
 *   데스크톱(Claude 18.35363) = claude://code/new?folder=<작업 폴더>&q=<글>(글 14,336자까지). VS Code(anthropic.claude-code 2.1.337) = <scheme>://anthropic.claude-code/open?prompt=<글>(새 탭) */
function openLink(o) {
  const q = encodeURIComponent(String(o.prompt || ''));
  if (o.entrypoint === 'claude-vscode') return `${o.scheme || 'vscode'}://anthropic.claude-code/open?prompt=${q}`;
  return `claude://code/new?${o.cwd ? 'folder=' + encodeURIComponent(o.cwd) + '&' : ''}q=${q}`;
}

/** 옮긴 세션 원장(2026-12-07 사용자: '새 대화로 옮겼는데 VMO 알림이 그대로 남음'). .vibe/orch/handover/moved.json = { 기록 파일: { size, at } }
 *   옮긴 뒤 기록 크기가 그대로면 알림에서 뺌. 이전 대화를 다시 써서 크기가 바뀌면 다시 알림. 7일 지난 줄, 없는 파일 줄은 지움 */
const MOVED_KEEP = 7 * 86400000;
function movedFile(vibeDir) { return path.join(vibeDir, 'orch', 'handover', 'moved.json'); }
function readMoved(vibeDir) { if (!vibeDir) return {}; const j = readJson(movedFile(vibeDir), {}); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; }
function markMoved(o) {
  const now = o.now || Date.now(); const mv = readMoved(o.vibeDir); const size = o.size != null ? Number(o.size) : fs.statSync(o.file).size;
  for (const k of Object.keys(mv)) if (!(now - Number((mv[k] || {}).at) < MOVED_KEEP) || !fs.existsSync(k)) delete mv[k];
  mv[o.file] = { size, at: now }; const f = movedFile(o.vibeDir); fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(mv, null, 1), 'utf8'); fs.renameSync(tmp, f); return mv[o.file];
}

/** 보류 원장(2026-12-08 사용자 '보류를 click 하면 alert 에서 제거하고 1시간 후에 다시 확인'). .vibe/orch/handover/snooze.json = { 기록 파일: { until, at } }. 지난 줄은 쓸 때 지움 */
const SNOOZE_MS = 3600000;
function snoozeFile(vibeDir) { return path.join(vibeDir, 'orch', 'handover', 'snooze.json'); }
function readSnooze(vibeDir) { if (!vibeDir) return {}; const j = readJson(snoozeFile(vibeDir), {}); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; }
function snooze(o) { const now = o.now || Date.now(); const sz = readSnooze(o.vibeDir); for (const k of Object.keys(sz)) if (!(Number((sz[k] || {}).until) > now)) delete sz[k];
  sz[o.file] = { until: now + (Number(o.ms) > 0 ? Number(o.ms) : SNOOZE_MS), at: now }; const f = snoozeFile(o.vibeDir); fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(sz, null, 1), 'utf8'); fs.renameSync(tmp, f); return sz[o.file]; }
/** 대상에서 뺄 사유, 없으면 ''. 압축함 = 맥락이 줄어 옮길 이유 없음. 응답이 안 끝남(turnOpen) 또는 작업 목록에 남은 항목이 있고 기록이 idleMin(기본 30분, harness orch.longSessIdleMin) 안에 바뀜 = 작업 진행 중.
 *  idleMin 동안 기록이 안 바뀌면 중지, 오류로 멈춘 세션으로 보고 끝난 것으로 셈(남은 목록이 있어도 영영 안 뜨는 일 방지) */
function busyWhy(row, mtimeMs, now, idleMin) { if (!row) return ''; if (row.compacted) return '압축함'; const fresh = now - mtimeMs < (Number(idleMin) > 0 ? Number(idleMin) : DEF_IDLE) * 60000; if (!fresh) return ''; if (row.turnOpen) return '응답 진행 중'; if (row.todoLeft > 0) return `작업 목록 ${row.todoLeft}건 남음`; return ''; }
function idleOf(root) { let h = {}; try { h = require('./vibe-ctx').readHarnessOf(root) || {}; } catch { h = {}; } const v = Number((h.orch || {}).longSessIdleMin); return v > 0 ? v : DEF_IDLE; }
/** 옮김 크기(base) 뒤에 user, assistant 대화 줄이 있는지. 개선안 20261214013314_SELF(12-14 실측: 세션 0af975be 옮김 318051444 → 318055570 바이트, 늘어난 8줄이 last-prompt, cost-state 등 부가 기록뿐인데 다시 알림)
 *   크기가 줄었거나(기록 다시 씀) 늘어난 양이 TAIL 을 넘으면 읽지 않고 대화로 봄. 결과는 memo(m)에 base, size 별로 둠 */
async function talkAfter(f, base, size, m) {
  if (!(base >= 0) || size < base || size - base > TAIL) return true;
  if (m && m.talk && m.talk.base === base && m.talk.size === size) return m.talk.v;
  let v = true;
  try { const fh = await fsp.open(f, 'r'); try { const b = Buffer.alloc(size - base); await fh.read(b, 0, b.length, base); v = b.toString('utf8').split('\n').some(ln => { if (!/"type":"(?:user|assistant)"/.test(ln)) return false; try { const j = JSON.parse(ln); return j.type === 'user' || j.type === 'assistant'; } catch { return false; } }); } finally { await fh.close(); } } catch { v = true; }
  if (m) m.talk = { base, size, v };
  return v;
}
/** [{ id, file, ctx, limit, entrypoint, at, title, prompt }] 기준을 넘은 사람 세션, 맥락 큰 순. o = { root, home, now, limit, activeMin, vibeDir(옮긴 세션 빼기) } */
async function scan(o) {
  o = o || {}; const limit = o.limit != null ? Number(o.limit) : limitOf(o.root); if (!(limit > 0)) return [];
  const now = o.now || Date.now(); const cut = now - (Number(o.activeMin) > 0 ? Number(o.activeMin) : DEF_ACTIVE) * 60000; const out = []; const mv = readMoved(o.vibeDir);
  const sz = readSnooze(o.vibeDir); const idle = o.idleMin != null ? Number(o.idleMin) : idleOf(o.root); const held = Array.isArray(o.held) ? o.held : null; // held = [] 를 주면 뺀 세션과 사유를 담아 돌려줌(시험, 기록용)
  const skip = (f, row, mt, vmBusy) => { const s0 = sz[f]; let why = s0 && Number(s0.until) > now ? '보류' : vmBusy ? '응답 진행 중' : busyWhy(row, mt, now, idle); if (why && held) held.push({ file: f, why, until: why === '보류' ? Number(s0.until) : undefined }); return !!why; };
  // 2026-12-07 사용자 'vma도 포함': 열린 VMA, VMU 창이 이어 쓰는 세션(o.vm = [{ session, win, title, wb }]). 다음 글이 그 맥락을 다시 읽으므로 기록이 오래돼도 봄. 12-07 실측 VMA 한 세션 응답 2,017번, 24시간 맥락 437.8M
  const vm = new Map((Array.isArray(o.vm) ? o.vm : []).filter(x => x && x.session).map(x => [String(x.session), x]));
  for (const d of sessionDirs(o.root, o.home)) {
    let ns = []; try { ns = (await fsp.readdir(d)).filter(n => n.endsWith('.jsonl')); } catch { continue; }
    for (const n of ns) {
      const f = path.join(d, n); let st; try { st = await fsp.stat(f); } catch { continue; } const v = vm.get(n.replace(/\.jsonl$/, '')); if (!v && st.mtimeMs < cut) continue;
      let m = memo.get(f); if (!m || m.size !== st.size || m.mtime !== st.mtimeMs) { let row = null; try { row = parseTail(await readTail(f, st.size)); } catch { row = null; } m = { size: st.size, mtime: st.mtimeMs, row }; memo.set(f, m); }
      if (v) { if (m.row && m.row.ctx >= limit && !skip(f, m.row, st.mtimeMs, !!v.busy)) out.push(Object.assign({ id: n.replace(/\.jsonl$/, ''), file: f, limit }, m.row, { entrypoint: 'vm', win: v.win || 'VMA', wb: v.wb, title: v.title || m.row.title || '' })); continue; }
      if (mv[f] && Number(mv[f].size) === st.size) continue; // 옮긴 뒤 더 쓰지 않은 세션
      if (mv[f] && !(await talkAfter(f, Number(mv[f].size), st.size, m))) continue; // 개선안 20261214013314_SELF: 옮긴 뒤 부가 기록(last-prompt 등)만 늘면 계속 뺌
      if (m.row && m.row.human && m.row.ctx >= limit && !skip(f, m.row, st.mtimeMs, false)) out.push(Object.assign({ id: m.row.sessionId || n.replace(/\.jsonl$/, ''), file: f, limit }, m.row));
    }
  }
  return out.sort((a, b) => b.ctx - a.ctx);
}

/** 작업 목록 진행 반영: items = 새 목록, advance = 진행 중 끝내고 다음 대기 시작, done/start = 번호(1부터) */
function planStep(plan, i) {
  if (Array.isArray(i.items)) return i.items.map(x => ({ content: x.content, status: x.status }));
  if (!plan) return plan; const p = plan.map(x => Object.assign({}, x));
  if (i.advance) { const k = p.findIndex(x => x.status === 'in_progress'); if (k >= 0) p[k].status = 'completed'; const n = p.findIndex(x => x.status === 'pending'); if (n >= 0) p[n].status = 'in_progress'; }
  for (const d of Array.isArray(i.done) ? i.done : []) if (p[d - 1]) p[d - 1].status = 'completed';
  if (Number(i.start) > 0 && p[i.start - 1]) { p.forEach(x => { if (x.status === 'in_progress') x.status = 'pending'; }); p[i.start - 1].status = 'in_progress'; }
  return p;
}
function userText(j) { const c = j.message && j.message.content; if (typeof c === 'string') return c; if (!Array.isArray(c)) return ''; if (c.some(x => x && x.type === 'tool_result')) return ''; return c.filter(x => x && x.type === 'text').map(x => x.text).join('\n'); }
/** 사람이 쓴 요청만. 작업 알림(task-notification), 명령 출력, hook 알림은 뺌 */
function human(j, t) { const k = j.origin && j.origin.kind; if (k && k !== 'human') return false; return !/^<(?:task-notification|command-name|command-message|local-command-stdout|local-command-stderr|bash-input|bash-stdout|bash-stderr|side-sessions-event|ci-monitor-event)\b/.test(t); }
function clean(t) { return String(t || '').replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim(); }

/** 작업 폴더를 Windows 경로로(git-bash 의 /c/x → C:\x). 2026-12-07 실측: 기록 cwd 에 '/c/Projects/NSCM/tools/VibeManager' 형태가 섞임 */
function winPath(p) { const s = String(p || ''); const m = /^\/([a-zA-Z])(\/.*)?$/.exec(s); return m ? `${m[1].toUpperCase()}:${(m[2] || '\\').replace(/\//g, '\\')}` : s; }

/** 넘겨주기 문서 작성. 반환 { file, prompt, requests, edits, model, folder }. o = { file(기록), outDir, ctx, now, keepModel(false = 모델 안내 뺌, VMA, VMU 는 창 모델이 그대로라 안 씀) }
 *   2026-12-07 사용자 '새로운 대화로 옮겨받기 했을 때 model 은 이전 Model 을 그대로 이어 받도록, 클로드 데스크탑은 프로젝트도 동일 프로젝트로 자동선택'
 *   folder = 세션 첫 cwd(대화 중 cd 로 바뀐 마지막 cwd 를 쓰면 하위 폴더가 프로젝트로 열림). model = 마지막 본 세션 응답의 message.model */
async function handover(o) {
  const src = o.file; const reqs = []; const edits = new Map(); let summary = '', cut = 0, plan = null, last = '', sid = '', title = '', folder = '', model = '';
  const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const ln of rl) {
    if (!ln) continue; let j; try { j = JSON.parse(ln); } catch { continue; } if (j.isSidechain) continue; if (j.sessionId) sid = j.sessionId; if (!folder && j.cwd) folder = winPath(j.cwd);
    if (j.type === 'custom-title' || j.type === 'ai-title') { title = j.customTitle || j.aiTitle || title; continue; }
    if (j.type === 'user') { const t = clean(userText(j)); if (!t) continue; if (j.isCompactSummary) { summary = t; cut = reqs.length; continue; } if (j.isMeta || !human(j, t)) continue; reqs.push({ at: j.timestamp || '', text: t }); continue; }
    if (j.type !== 'assistant') continue;
    { const md = j.message && j.message.model; if (md && /^claude-/.test(md)) model = md; } // '<synthetic>' 등 빼고 실제 모델만
    for (const c of (j.message && Array.isArray(j.message.content)) ? j.message.content : []) {
      if (!c) continue;
      if (c.type === 'text' && c.text && c.text.trim()) last = c.text.trim();
      if (c.type === 'tool_use') { const i = c.input || {}; if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(c.name)) { const p = i.file_path || i.notebook_path; if (p) edits.set(p, (edits.get(p) || 0) + 1); } if (/update_plan$/.test(c.name)) plan = planStep(plan, i); }
    }
  }
  const now = new Date(o.now || Date.now()); const pad = x => String(x).padStart(2, '0'); const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  fs.mkdirSync(o.outDir, { recursive: true }); const out = path.join(o.outDir, `${String(sid || path.basename(src, '.jsonl')).slice(0, 8)}_${stamp}.md`); const fwd = s => String(s).replace(/\\/g, '/');
  const L = [];
  const mNote = model && o.keepModel !== false ? ` 이전 대화 모델 ${model}. 이 세션 모델이 다르면 다른 일보다 먼저 mcp__ccd_session_mgmt__set_session_model(session_id "self", model "${model}") 로 바꿈(도구가 없으면 사용자에게 /model ${model} 입력을 요청)` : '';
  // 2026-12-08 사용자 '방금의 경우에도 vmo 에서 옮기기 클릭 시 samwon_partnerERP 가 나왔습니다': Claude 18.35363 code/new 링크가 넘기는 값은 q, folder, file, environment, runner_pool 뿐이고
  //   folder=C:\Projects\NSCM 을 넣어도 새 대화 프로젝트는 데스크톱이 고른 값(마지막 프리셋 SAMWON_PartnerERP)으로 열림. 새 세션이 먼저 작업 폴더를 옮기게 첫 줄에 적음(o.desktop)
  const fNote = folder && o.desktop ? ` 이 세션 작업 폴더가 ${folder} 가 아니면 다른 일보다 먼저 mcp__ccd_directory__change_directory(path "${folder}") 로 옮김(데스크톱 새 대화 링크로는 프로젝트를 고르지 못함)` : '';
  // 2026-12-08 사용자 '새롭게 생성된 대화의 명칭을 "새로운 대화이어가기" 가 아닌 기존 대화면에서 2, 3 과 같이 연속됨으로': 링크로 제목을 못 넘기므로 새 세션이 제목을 바꿈
  const nTitle = nextTitle(title); const tNote = nTitle && o.desktop ? ` 그다음 mcp__ccd_session_mgmt__set_session_title(session_id "self", title ${JSON.stringify(nTitle)}) 로 이 대화 제목을 바꿈(도구가 없으면 ToolSearch "select:mcp__ccd_session_mgmt__set_session_title" 로 불러서 씀)` : '';
  L.push(`이전 대화 이어받기. 이 문서와 원문 기록을 읽고 남은 항목부터 이어서 진행: ${fwd(out)}${mNote}${fNote}${tNote}`, '');
  L.push(`# 넘겨주기 ${title || String(sid).slice(0, 8)}`, '');
  L.push(`- 세션 ID: ${sid}`, `- 원문 기록: ${fwd(src)}`, `- 모델: ${model || '미확인'}`, `- 프로젝트 폴더: ${folder || '미확인'}`, `- 마지막 맥락: ${o.ctx != null ? Number(o.ctx).toLocaleString('en-US') + ' 토큰' : '미측정'}`, `- 작성: ${now.toISOString()}`, '- 요약은 기록에서 그대로 뽑음(AI 요약 없음). 여기 없는 내용은 원문 기록을 Grep, Read 로 확인', '');
  if (plan) { L.push('## 마지막 작업 목록', ''); plan.forEach((x, k) => L.push(`${k + 1}. [${x.status || ''}] ${x.content || ''}`)); L.push(''); }
  if (summary) { L.push('## 마지막 압축 요약(원문)', '', summary, ''); }
  const reqOut = (a, b) => { for (let k = a; k < b; k++) L.push(`### ${k + 1}. ${reqs[k].at}`, '', reqs[k].text, ''); };
  L.push(`## 사용자 요청 ${reqs.length - cut}건(${cut ? '마지막 압축 뒤, ' : ''}원문, 시간순)`, ''); reqOut(cut, reqs.length);
  L.push(`## 고친 파일 ${edits.size}개(Edit, Write 횟수)`, ''); [...edits.entries()].forEach(([p, c]) => L.push(`- ${fwd(p)} (${c})`)); L.push('');
  L.push('## 마지막 답변(원문)', '', last || '(없음)', '');
  if (cut) { L.push(`## 그 전 사용자 요청 ${cut}건(압축 요약에 반영된 것, 원문, 시간순)`, ''); reqOut(0, cut); }
  fs.writeFileSync(out, L.join('\n'), 'utf8');
  return { file: out, prompt: L[0], requests: reqs.length, edits: edits.size, summary: !!summary, plan: !!plan, model, folder, title, nextTitle: nTitle };
}
/** 넘겨받는 새 대화 제목 = 이전 제목 뒤 번호 +1. 'VM 작업' → 'VM 작업 2', 'VM 작업 2' → 'VM 작업 3', 'VM 기능개선3' → 'VM 기능개선4'(한글 바로 뒤 번호, 띄어쓰기 그대로).
 *  영문 바로 뒤 숫자(SCP0104)는 화면 ID 라 번호로 보지 않음 → 'SCP0104 2'. 제목 없으면 '' */
function nextTitle(t) { const s = String(t || '').trim(); if (!s) return ''; const m = /^(.*?)(\s+|(?<=[가-힣)\]]))(\d{1,3})$/.exec(s); return m && m[1] ? `${m[1]}${m[2]}${Number(m[3]) + 1}` : `${s} 2`; }

module.exports = { scan, handover, nextTitle, openLink, parseTail, limitOf, markMoved, readMoved, winPath, snooze, readSnooze, busyWhy, _memo: memo, DEF_LIMIT, SNOOZE_MS, DEF_IDLE };
