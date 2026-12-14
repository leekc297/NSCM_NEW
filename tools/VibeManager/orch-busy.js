// orch-busy.js: 지금 다른 곳(VMO 반영, Claude Code 세션)이 고치는 파일 목록 (2026-11-30 사용자 지시 'VMO 나 다른 세션에서 작업중인 것 까지 확인하면서 보완 진행')
//   종전: 반영 전 준비 확인(orch-selfcheck.js preflight)이 '세션이 맡은 개선안'만 봄. 맡음 표시 없이 고치는 세션(0af975be 11-29~30 eg_chain.py 등)은 보이지 않음.
//   모으는 것 ① 세션이 맡은 개선안 대상(claimedBy, autoWaitMs 지금 뒤) ② VMO 반영 중(status applying) 개선안 대상
//            ③ 사람 세션 기록(~/.claude/projects, entrypoint claude-desktop, claude-vscode)과 VM, VMW 실행 기록(sdk-cli)에서 busyMin(기본 30)분 안의 Edit, Write, NotebookEdit 대상과
//               쓰는 명령(Bash, PowerShell, 저장소 밖에 쓴 패치 스크립트 글)에 적힌 저장소 파일
//   쓰는 곳: orch-agent.js runClaude(모든 VMO 요청 앞에 목록), orch-selfcheck.js preflight(대상이 겹치면 이번 차례 건너뜀), orch-batch.js(플랜)
//   끄기 = harness.json orch.busyCheck false
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }
const TAIL = 6 * 1024 * 1024; const HUMAN = /^claude-(?:desktop|vscode)$/;
const WRITE_HINT = /\bopen\([^)\n]*['"](?:w|a|r\+)|writeFile|\.write\(|\bsed\s+-i|\bcp\s|\bmv\s|\btee\s|Set-Content|Out-File|Copy-Item|shutil\.copy|os\.replace|>\s*['"]?(?:tools|Doc|\.claude)/i;
const FILE_RE = /(?:tools|Doc\/e2e|Doc\/verify|\.claude)\/[\w.\-/]+\.(?:py|js|ts|tsx|json|csv|md|ps1|cjs|mjs|css|cmd)\b/g;
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const fwd = s => String(s || '').split(String.fromCharCode(92)).join('/');
const norm = t => fwd(t).replace(/\s*\([^)]*\)\s*$/, '').trim().replace(/^\.\//, '');
function relTo(root, f) { const r = fwd(root).replace(/\/+$/, '').toLowerCase() + '/'; const x = fwd(f).replace(/^\/([a-z])\//i, '$1:/'); return x.toLowerCase().startsWith(r) ? x.slice(r.length) : ''; }
/** 명령·글 안의 저장소 파일(쓰는 명령일 때만) */
function filesInText(root, text) {
  const s = fwd(text).replace(/\/{2,}/g, '/'); if (!WRITE_HINT.test(String(text))) return [];
  const out = new Set(); let m; FILE_RE.lastIndex = 0; while ((m = FILE_RE.exec(s))) { const f = m[0]; if (/\.bak_|\/_engine_selfcheck\.json$/.test(f)) continue; try { if (fs.existsSync(path.join(root, f))) out.add(f); } catch { /* 경로 아님 */ } }
  return [...out];
}
function readTail(f, n) { const s = fs.statSync(f); const len = Math.min(s.size, n); const fd = fs.openSync(f, 'r'); try { const b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, s.size - len); return b.toString('utf8'); } finally { fs.closeSync(fd); } }
/** 기록을 남긴 실행 'vmo' | 'wb'(VM, VMW 실행) | ''(사람 세션). 첫 요청 글로 가림(VS Code 안에서 띄우면 entrypoint 가 사람 세션과 같음).
 *  2026-11-30 개선안 20261130104059_SELF_2(규칙 R285): 실행 룰 A-13 글은 workbench.js 도 붙이므로 VMO 표시로 쓰지 않음. VMO 표시 = vm-orchestra.md 지시 글, orch-batch.js 와 이 파일이 VMO 요청 앞에만 붙이는 글 */
const VMO_MARK = /\.claude\/agents\/vm-orchestra\.md (?:의 (?:조치 등급|지킬 것)|를 먼저 읽고)|\[보완 절차\(사용자 지시 |\[지금 다른 작업이 고치는 파일\(/;
function runKind(f) {
  try {
    const n = Math.min(fs.statSync(f).size, 262144); const fd = fs.openSync(f, 'r'); let t = ''; try { const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, 0); t = b.toString('utf8'); } finally { fs.closeSync(fd); }
    const i = t.indexOf('"type":"user"'); if (i < 0) return ''; const e = t.indexOf('\n', i); const s = t.slice(i, e < 0 ? t.length : e); // 첫 요청 줄 전체(목록이 길면 VMO 글이 6000자 뒤에 옴)
    return VMO_MARK.test(s) ? 'vmo' : /\[실행 룰 A-13/.test(s) ? 'wb' : '';
  } catch { return ''; }
}
/** 세션 기록 폴더. 저장소 경로를 Claude Code 폴더 이름으로 바꿈(대소문자만 다른 폴더는 하나로) */
function sessionDirs(root, home) { const key = fwd(root).replace(/[^A-Za-z0-9]/g, '-').toLowerCase(); const base = path.join(home || os.homedir(), '.claude', 'projects'); let ns = []; try { ns = fs.readdirSync(base); } catch { return []; } const seen = new Set(); return ns.filter(n => n.toLowerCase() === key && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase())).map(n => path.join(base, n)); }
/** [{ file, by, at, how }] 최근 세션 편집. excludeSession = 빼는 세션 ID(전체 또는 앞 8자, 2026-12-02 개선안 20261201001316_SELF). 같은 파일을 다른 세션도 고쳤으면 그 세션 것이 남음 */
function sessionEdits(root, o) {
  o = o || {}; const now = o.now || Date.now(); const min = Number(o.busyMin) > 0 ? Number(o.busyMin) : 30; const cut = now - min * 60000; const map = new Map(); const ex = String(o.excludeSession || '').slice(0, 8);
  for (const d of sessionDirs(root, o.home)) {
    let fs_ = []; try { fs_ = fs.readdirSync(d).filter(n => n.endsWith('.jsonl')); } catch { continue; }
    for (const n of fs_) {
      const f = path.join(d, n); let txt = '', kind = ''; try { if (fs.statSync(f).mtimeMs < cut) continue; kind = runKind(f); if (kind === 'vmo') continue; txt = readTail(f, TAIL); } catch { continue; }
      for (const ln of txt.split('\n')) {
        if (!ln.includes('"tool_use"')) continue; let j; try { j = JSON.parse(ln); } catch { continue; }
        if (kind !== 'wb' && !HUMAN.test(String(j.entrypoint || ''))) continue; const at = Date.parse(j.timestamp || ''); if (!(at >= cut)) continue; if (ex && String(j.sessionId || n).slice(0, 8) === ex) continue;
        for (const c of (j.message && Array.isArray(j.message.content)) ? j.message.content : []) {
          if (!c || c.type !== 'tool_use') continue; const i = c.input || {}; let fl = [];
          if (/^(Edit|Write|NotebookEdit|MultiEdit)$/.test(c.name)) { const r = relTo(root, i.file_path || i.notebook_path || ''); if (r) fl = [r]; else if (c.name === 'Write' && /\.(?:py|js|cjs|mjs|ps1|sh)$/i.test(String(i.file_path || ''))) fl = filesInText(root, i.content); }
          else if (/^(Bash|PowerShell)$/.test(c.name)) fl = filesInText(root, i.command);
          if (fl.length && !/^(Edit|MultiEdit|NotebookEdit)$/.test(c.name) && !(c.name === 'Write' && relTo(root, i.file_path || ''))) fl = fl.filter(x => { try { return fs.statSync(path.join(root, x)).mtimeMs >= cut; } catch { return false; } }); // 명령 글은 그 사이 실제로 바뀐 파일만
          for (const x of fl) { const k = x.toLowerCase(); const p = map.get(k); if (!p || p.at < at) map.set(k, { file: x, by: String(j.sessionId || n).slice(0, 8), at, how: 'session' }); }
        }
      }
    }
  }
  return [...map.values()].sort((a, b) => b.at - a.at);
}
function proposals(vibeDir) { const d = path.join(vibeDir, 'orch', 'proposals'); let ns = []; try { ns = fs.readdirSync(d).filter(n => /^\d{14}_[A-Z]+(_\d+)?\.json$/.test(n)); } catch { return []; } return ns.map(n => readJson(path.join(d, n), null)).filter(Boolean); }
/** 개선안에서 나온 것. excludeId = 지금 반영하려는 안 */
function propBusy(list, o) {
  o = o || {}; const now = o.now || Date.now(); const out = [];
  for (const q of list || []) {
    if (!q || q.id === o.excludeId) continue; const claimed = q.claimedBy && Number(q.autoWaitMs) > now && /^(pending|apply-failed|approved)$/.test(q.status) && !q.userHold;
    if (!claimed && q.status !== 'applying') continue;
    for (const t of q.targets || []) { const f = norm(t); if (f && !/(^|\/)test\//.test(f)) out.push({ file: f, by: claimed ? `${q.claimedBy} ${q.id}` : `VMO 반영 ${q.id}`, at: Number(q.applyStartMs || q.ms) || 0, how: claimed ? 'claim' : 'applying' }); }
  }
  return out;
}
const memo = new Map();
/** { files: [{file, by, at, how}] } 60초 기억(같은 저장소, 같은 excludeSession) */
function collect(x, o) {
  o = o || {}; let hf; try { hf = require('./vibe-ctx').harnessFileOf(x); } catch { hf = path.join(x.root, 'tools', 'Harness', 'harness.json'); } /* claim_proposal.js 와 둘만 복사해 쓰는 경우 vibe-ctx.js 없음 = 종전 경로 */
  const cfg = (readJson(hf, {}) || {}).orch || {}; if (cfg.busyCheck === false) return [];
  const now = o.now || Date.now(); let ses = null; const ex = String(o.excludeSession || '').slice(0, 8); const mk = ex ? `${x.root}|${ex}` : x.root; const m = memo.get(mk);
  if (!o.fresh && m && now - m.ms < 60000) ses = m.v; else { try { ses = sessionEdits(x.root, { now, busyMin: cfg.busyMin, home: o.home, excludeSession: ex }); } catch (e) { errlog.note('orch-busy', 'sessionEdits', e); ses = []; } memo.set(mk, { ms: now, v: ses }); }
  return [...propBusy(o.proposals || proposals(x.vibeDir), { now, excludeId: o.excludeId }), ...ses];
}
/** 대상 목록과 겹치는 것(시험 파일, 기록 문서 제외) */
const SHARED = /^Doc\/verify\/_(?:ENGINE_MASTER|checker_defects)\.md$|^tools\/VibeManager\/(?:CHANGELOG|WORKLOG|README)\.md$|^tools\/Harness\/README\.md$/i;
function overlap(targets, busy) { const t = new Set((targets || []).map(norm).filter(f => f && !/(^|\/)test\//.test(f) && !SHARED.test(f)).map(f => f.toLowerCase())); return (busy || []).filter(b => t.has(String(b.file).toLowerCase())); }
/** AI 요청 앞에 붙는 글. 목록이 없으면 빈 문자열. wb = VM, VMW 실행용 머리글(VMO_MARK 와 어순이 달라 그 실행의 편집이 목록에 남음), excludeSession = 자기 세션 ID */
function note(x, o) {
  let b = []; try { b = collect(x, o); } catch (e) { errlog.note('orch-busy', 'note', e); return ''; } if (!b.length) return '';
  const g = new Map(); for (const i of b) { const k = i.by; if (!g.has(k)) g.set(k, new Set()); g.get(k).add(i.file); }
  const L = [...g].slice(0, 12).map(([k, s]) => `- ${k}: ${[...s].slice(0, 10).join(', ')}${s.size > 10 ? ` 외 ${s.size - 10}개` : ''}`);
  return [`[${o && o.wb ? '다른 작업이 지금' : '지금 다른 작업이'} 고치는 파일(세션 기록, 맡은 개선안, 반영 중 개선안에서 읽음)]`, ...L,
    '이 파일에서 같은 내용을 다시 올리거나 되돌리지 않는다. 진단이면 이미 진행 중인 것은 개선안에서 빼고 summary 에 적는다. 반영이면 그 파일을 고치기 직전에 다시 읽고 이번 안의 부분만 고친다(지금 이 요청이 반영 중인 안의 대상이면 그 안은 해당 없음).', ''].join('\n');
}
/** 최근 사람 세션 [{ id, title, at, ask, file, editing }] 최근 days(7)일, 최근 순. VMO 일괄 작업의 '세션 작업 가져오기' 목록 */
function sessions(root, o) {
  o = o || {}; const now = o.now || Date.now(); const cut = now - (o.days || 7) * 86400000; const out = []; let ed = []; try { ed = sessionEdits(root, { now, home: o.home }); } catch { ed = []; }
  for (const d of sessionDirs(root, o.home)) for (const n of (() => { try { return fs.readdirSync(d); } catch { return []; } })()) {
    if (!n.endsWith('.jsonl')) continue; const f = path.join(d, n); let mt = 0, txt = ''; try { mt = fs.statSync(f).mtimeMs; if (mt < cut || runKind(f)) continue; txt = readTail(f, 1024 * 1024); } catch { continue; }
    let human = false, title = '', ask = '';
    for (const ln of txt.split('\n')) {
      if (!human && /"entrypoint":"claude-(?:desktop|vscode)"/.test(ln)) human = true;
      if (!/"(?:custom-title|ai-title|last-prompt)"/.test(ln)) continue; let j; try { j = JSON.parse(ln); } catch { continue; }
      if (j.type === 'custom-title' || j.type === 'ai-title') title = String(j.customTitle || j.aiTitle || title); else if (j.type === 'last-prompt') ask = String(j.lastPrompt || ask);
    }
    const id = n.slice(0, -6); if (human) out.push({ id, title: title.slice(0, 80) || '(제목 없음)', ask: ask.replace(/\s+/g, ' ').slice(0, 120), at: mt, file: f, editing: ed.filter(e => e.by === id.slice(0, 8)).length });
  }
  return out.sort((a, b) => b.at - a.at).slice(0, o.max || 20);
}
/** 2026-12-11 개선안 20261205202751_SELF(규칙 R415 'VM 확장의 큰 파일 읽기와 세션 기록 스캔은 확장 메인 스레드에서 하지 않고 worker 로 돌림')
 *  offthread.enabled()(확장 활성화 때 켬)이면 worker 'busy' 에서 이 모듈의 sessions, note 를 부름. 60초 memo 는 worker 안 모듈에 남음.
 *  꺼져 있거나(시험, claim_proposal.js 와 둘만 복사한 경우) offthread.js 가 없으면 종전 동기 호출. worker 가 실패하면 기록하고 동기 호출로 결과를 냄 */
function offCall(fn, args) {
  const sync = () => module.exports[fn](...args); let ot = null; try { ot = require('./offthread'); } catch { ot = null; }
  if (!ot || !ot.enabled()) return Promise.resolve().then(sync);
  return ot.call('busy', { module: 'orch-busy.js', fn, args: ot.plain(args) }, { timeoutMs: 120000 }).catch(e => { errlog.note('orch-busy', `offthread ${fn}`, e); return sync(); });
}
const sessionsAsync = (root, o) => offCall('sessions', [root, o || {}]);
const noteAsync = (x, o) => offCall('note', [x || {}, o || {}]); // x 의 harnessDir 도 vibe-ctx.harnessFileOf 가 씀(함수 값은 plain 이 뺌)
module.exports = { sessions, collect, overlap, note, sessionEdits, propBusy, filesInText, sessionDirs, relTo, sessionsAsync, noteAsync, _memo: memo };
