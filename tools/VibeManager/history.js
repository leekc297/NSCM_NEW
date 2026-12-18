'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
// VibeManager 1.3.1 — 작업 이력: 화면(ID) 단위 작업 전/후 스냅샷(.vibe/history/<ID>/<ts>_<task>/{before,after}) + 화면별/일자별 목록 + 파일 diff
//   대상(FE): 페이지 폴더(nscm-fe/features/<f>/src/pages/<dir>) 전체 · 대상(DB 객체): Doc/gen/<ID>/<ID>_PKG.sql, _registration.sql, _revert.sql
//   before = 작업 시작 직전 · after = 작업 종료 시(없으면 열람 시점의 현재 상태와 비교)
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const os = require('os');

const SNAP_TASKS = { 'S5.pipeline': 'both', 'S5.pipelinedesign': 'both', 'S5.pipelineregen': 'both', 'S5.repair': 'fe', 'S5.new': 'fe', 'S5.claude': 'fe', 'S5.pkgrepair': 'pkg', 'S5.pkg': 'pkg', 'S5.pkgdeploy': 'pkg', 'S5.regsql': 'pkg', 'S5.regcommit': 'pkg', 'S5.revertcommit': 'pkg', 'S4.one': 'both', 'S3.agent': 'docs', 'S3.docs': 'docs', 'S1.packone': 'docs' };
const ts = () => { const d = new Date(); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; };
// 1.8.2: 이력 시각 = 로컬 시간 (사용자 지적 2026-10-20 — toISOString() 은 UTC 라 9시간 이르게 보였다)
//   저장: nowLocal() = 'YYYY-MM-DDTHH:mm:ss+09:00' (오프셋 포함 → 정렬·파싱 모두 가능)
//   표시: fmtLocal(s) = 어떤 저장값이든(구 UTC 'Z' 포함) Date 로 파싱해 로컬 'YYYY-MM-DD HH:mm:ss' 로
const z2 = n => String(n).padStart(2, '0');
function nowLocal(d = new Date()) {
  const off = -d.getTimezoneOffset(); const sg = off >= 0 ? '+' : '-'; const a = Math.abs(off);
  return `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}T${z2(d.getHours())}:${z2(d.getMinutes())}:${z2(d.getSeconds())}${sg}${z2(Math.floor(a / 60))}:${z2(a % 60)}`;
}
function fmtLocal(s, len = 19) { // 2026-11-23 사용자: 화면 표시 일자 = Windows 일자 형식(date-fmt.js). len 10 = 일자, 16 = 시:분까지, 19 = 초까지
  if (!s) return ''; const d0 = new Date(s); if (isNaN(d0.getTime())) return String(s).replace('T', ' ').slice(0, len);
  return len <= 10 ? dfmt.fmtDate(d0) : dfmt.fmtDT(d0, len >= 19);
}
function fmtLocalOld(s, len = 19) {
  if (!s) return ''; const d = new Date(s); if (isNaN(d.getTime())) return String(s).replace('T', ' ').slice(0, len);
  return `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())} ${z2(d.getHours())}:${z2(d.getMinutes())}:${z2(d.getSeconds())}`.slice(0, len);
}
const fmtTime = s => { const d = new Date(s); return isNaN(d.getTime()) ? '' : `${z2(d.getHours())}:${z2(d.getMinutes())}:${z2(d.getSeconds())}`; };
const fmtDate = s => fmtLocal(s, 10);
const walk = (dir, base = dir, out = []) => { if (!fs.existsSync(dir)) return out; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) { if (!/node_modules|\.git/.test(e.name)) walk(f, base, out); } else out.push(path.relative(base, f)); } return out; };
const copyTree = (src, dst, rels) => { for (const r of rels) { const s = path.join(src, r), d = path.join(dst, r); fs.mkdirSync(path.dirname(d), { recursive: true }); try { fs.copyFileSync(s, d); } catch { } } };

function sources(p, id, scope) {
  const g = path.join(p.genDir, id); const out = [];
  if (scope === 'fe' || scope === 'both') { const pd = p.pageDirOf(id); if (pd && fs.existsSync(pd)) out.push({ name: 'fe', dir: pd, rels: walk(pd) }); }
  if (scope === 'pkg' || scope === 'both') { const rels = [`${id}_PKG.sql`, `${id}_registration.sql`, `${id}_revert.sql`, `${id}_PKG_NOTES.md`].filter(f => fs.existsSync(path.join(g, f))); out.push({ name: 'db', dir: g, rels }); }
  if (scope === 'docs' || scope === 'both') { const ad = path.join(p.outDir, 'agent', id); if (fs.existsSync(ad)) out.push({ name: 'docs', dir: ad, rels: walk(ad).filter(f => /\.md$/.test(f) && !/^_/.test(f)) }); const gp = path.join(p.gapDir, `${id}_gap.csv`); if (fs.existsSync(gp)) out.push({ name: 'gap', dir: p.gapDir, rels: [`${id}_gap.csv`] }); }
  return out;
}
// 1.8.0: scopeOverride — SNAP_TASKS 에 없는 작업(Claude 프롬프트·🛠️/🧯 보완 등)도 'both' 로 스냅샷을 남긴다
// 1.9.36(2026-10-30 사용자: VM 메뉴·프롬프트로 한 작업을 작업 이력에서 보기): 스냅샷 대상이 아니거나 화면 ID 가 없어도 '실행 기록'(scope none)을 남긴다.
//   extra = { source: 'menu'|'prompt'|'chain'|'task', label: 메뉴 이름, text: 프롬프트 원문 }
const NOID = '_공통';
// 2026-12-02 개선안 20261130173531_SELF(R311): 실행이 살아 있는 이력 구분. 이 VS Code 창이 시작해 끝 기록 전인 이력(LIVE) 또는 다른 창이 돌리는 체인 기록(chain_progress)의 실행.
//   창 다시 로드로 끊긴 이력은 LIVE 에 없고 chain_progress 에 interruptedAt 이 남거나 주인 프로세스가 없어 경과를 세지 않음
const LIVE = new Set();
const pidAlive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function otherRuns(p) {
  const d = path.join(p.vibeDir, 'orch', 'chain_progress'); let names = []; try { names = fs.readdirSync(d).filter(n => n.endsWith('.json')); } catch { return []; }
  return names.map(n => { try { return JSON.parse(fs.readFileSync(path.join(d, n), 'utf8')); } catch { return null; } }).filter(r => r && r.screen && !r.interruptedAt && r.ownerPid && r.ownerPid !== process.pid && pidAlive(r.ownerPid));
}
/** 반환 = 이력 1건이 지금 돌고 있는가를 답하는 함수. 화면을 1번 그릴 때 1번 만듦 */
function liveOf(p) {
  let runs = null; const host = os.hostname();
  return it => {
    if (it.end || it.exit != null) return false;
    if (LIVE.has(it.dir)) return true;
    const a = new Date(it.start).getTime(); if (isNaN(a) || (it.host && it.host !== host)) return false;
    if (!runs) runs = otherRuns(p);
    return runs.some(r => r.screen === it.id && (r.job || '') === (it.job || '') && a >= (Date.parse(r.startedAt) || r.t0 || Infinity) - 2000);
  };
}
function begin(p, id, taskId, note, scopeOverride, extra = {}) {
  let scope = scopeOverride || SNAP_TASKS[taskId] || 'none'; const sid = (id || '').toUpperCase();
  if (!sid) scope = 'none';
  const base = path.join(p.vibeDir, 'history', sid || NOID, `${ts()}_${String(taskId || 'run').replace(/[^\w.]/g, '_')}`);
  let dir = base; for (let k = 2; fs.existsSync(dir); k++) dir = `${base}_${k}`;
  fs.mkdirSync(dir, { recursive: true });
  const srcs = scope === 'none' ? [] : sources(p, sid, scope);
  if (scope !== 'none') { const before = path.join(dir, 'before'); fs.mkdirSync(before, { recursive: true }); for (const s of srcs) copyTree(s.dir, path.join(before, s.name), s.rels); }
  let user = ''; try { user = os.userInfo().username; } catch { }
  const meta = { id: sid || NOID, task: taskId, scope, note: note || '', start: nowLocal(), end: null, exit: null, sources: srcs.map(s => ({ name: s.name, dir: s.dir, files: s.rels.length })),
    source: extra.source || (taskId === 'claude' ? 'prompt' : 'task'), label: extra.label || '', text: String(extra.text || '').slice(0, 20000), user, host: os.hostname(), job: extra.job || '', win: extra.win || '' }; // job = 업무 작업 번호(업무 작업창에서 실행한 기록 · 2026-11-20)
  require('./fs-retry').writeFileSyncRetry(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8'); LIVE.add(dir); return dir;
}
// 즉시 끝나는 메뉴(터미널·서버·Git 등) — 실행 사실만 기록
function event(p, id, taskId, label, extra = {}) {
  try { const dir = begin(p, id, taskId, label, 'none', Object.assign({ source: 'menu', label }, extra)); LIVE.delete(dir); const m = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')); m.end = m.start; m.exit = 'event'; m.afterMode = 'end'; m.changed = []; require('./fs-retry').writeFileSyncRetry(path.join(dir, 'meta.json'), JSON.stringify(m, null, 2), 'utf8'); return dir; } catch { return null; }
}
// 1.8.0: afterMode — 'end'(작업 종료 시점 = 진짜 수정후) / 'view'(작업후 미기록이라 열람 시점의 현재 상태로 대체).
//   사용자 지적(2026-10-20): 열람 시점 스냅샷을 '작업후'처럼 보여주면 수정후가 아니라 '현재'와 비교하게 된다 → 모드를 기록하고 UI/diff 제목에 구분 표시.
//   'view' 로 기록된 뒤 실제 종료(finish 'end')가 오면 덮어쓴다. 이미 'end' 인 이력은 'view' 로 덮어쓰지 않는다.
function finish(p, dir, exit, afterMode) {
  if ((afterMode || 'end') === 'end') LIVE.delete(dir);
  if (!dir || !fs.existsSync(path.join(dir, 'meta.json'))) return;
  if ((afterMode || 'end') === 'end') recStop(dir, 1500); // 2026-11-24 Console 녹화 닫기(마지막 표시까지)
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  const mode = afterMode || 'end';
  if (mode === 'view' && meta.afterMode === 'end') return;
  if (meta.scope === 'none') { if (mode === 'end') { meta.end = nowLocal(); meta.exit = exit; } meta.afterMode = 'end'; meta.changed = []; require('./fs-retry').writeFileSyncRetry(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8'); return; }
  const after = path.join(dir, 'after'); fs.rmSync(after, { recursive: true, force: true }); fs.mkdirSync(after, { recursive: true });
  for (const s of sources(p, meta.id, meta.scope)) copyTree(s.dir, path.join(after, s.name), s.rels);
  if (mode === 'end') { meta.end = nowLocal(); meta.exit = exit; }
  meta.afterMode = mode; meta.afterAt = nowLocal(); meta.changed = changedFiles(dir);
  require('./fs-retry').writeFileSyncRetry(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');
}
const afterLabel = meta => meta && meta.afterMode === 'view' ? `열람시점 현재(${fmtLocal(meta.afterAt, 16)}) · 작업후 미기록` : '작업후';
function changedFiles(dir) {
  const b = path.join(dir, 'before'), a = path.join(dir, 'after'); const all = new Set([...walk(b), ...walk(a)]); const out = [];
  for (const r of all) { const fb = path.join(b, r), fa = path.join(a, r); const eb = fs.existsSync(fb), ea = fs.existsSync(fa); if (!eb) out.push({ file: r, kind: 'added' }); else if (!ea) out.push({ file: r, kind: 'deleted' }); else if (fs.readFileSync(fb).compare(fs.readFileSync(fa)) !== 0) out.push({ file: r, kind: 'modified' }); }
  return out;
}
// 2026-11-24 사용자: Task History = 그 실행의 Console 내용. 실행이 만든 Console 로그(.vibe/logs/*.log)를 이력에 연결(실행 중인 이력에만)
function addLog(dir, file) {
  try { if (!dir || !file) return; const f = path.join(dir, 'meta.json'); const m = JSON.parse(fs.readFileSync(f, 'utf8')); if (m.end && m.exit !== null) return; m.logs = Array.from(new Set([...(m.logs || []), file])); require('./fs-retry').writeFileSyncRetry(f, JSON.stringify(m, null, 2), 'utf8'); } catch { }
}
const LOG_TS = /^(\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d)/;
/** 이력의 Console 로그 = 연결된 로그. 연결 기록이 없는 예전 이력은 실행 시각(시작 3초 전 ~ 끝 3초 뒤)에 만들어진 로그 */
function consoleLogs(p, it) {
  const own = (it.logs || []).filter(f => { try { return fs.statSync(f).isFile(); } catch { return false; } });
  if (own.length) return { files: own, how: 'linked' };
  const a = new Date(it.start).getTime(); const b = new Date(it.end || it.start).getTime(); if (isNaN(a)) return { files: [], how: '' };
  const dir = path.join(p.vibeDir, 'logs'); let names = []; try { names = fs.readdirSync(dir); } catch { return { files: [], how: '' }; }
  const tsOf = n => { const m = LOG_TS.exec(n); return m ? new Date(m[1].replace(/T(\d\d)-(\d\d)-(\d\d)/, 'T$1:$2:$3')).getTime() : NaN; };
  const end = isNaN(b) ? a : b; const isClaude = it.task === 'claude';
  let files;
  if (String(it.task || '').startsWith('chain_')) files = names.filter(n => { const t = tsOf(n); return t >= a - 1000 && t <= end + 1000; }); // 체인 = 실행 구간의 단계 로그 전부
  else { // 단일 실행 = 시작 뒤 가장 가까운 로그 1개(AI 실행은 claude 로그 중에서). 다음 단계 로그가 붙지 않게
    const cand = names.map(n => ({ n, t: tsOf(n) })).filter(x => !isNaN(x.t) && x.t >= a - 1000 && x.t <= Math.max(end, a) + (it.exit === 'event' ? 10000 : 1000) && (isClaude ? /_claude_/.test(x.n) : !/_claude_|_ASIS_IIS|_NSCM_(BE|FE)/.test(x.n))).sort((x, y) => x.t - y.t);
    files = cand.length ? [cand[0].n] : [];
  }
  files = files.map(n => path.join(dir, n));
  return { files, how: files.length ? 'time' : '' };
}
function tailText(f, max = 40000) {
  try { const st = fs.statSync(f); const fd = fs.openSync(f, 'r'); const n = Math.min(st.size, max); const buf = Buffer.alloc(n); fs.readSync(fd, buf, 0, n, st.size - n); fs.closeSync(fd); let t = buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, ''); if (st.size > n) t = t.slice(t.indexOf('\n') + 1); return { text: t, cut: st.size > n, size: st.size }; } catch { return { text: '', cut: false, size: 0 }; }
}
/** 2026-11-24 사용자: Console 클릭 = Console 에 보였던 내용 그대로 다시 보기. 반환 [{ text, cls }]
 *   작업 로그 = 머리 줄(▶ 이름, $ 명령) + 원문 줄 + 끝 줄(■ 종료 exit N, 로그 경로) · AI 실행 로그(stream-json) = 답변, 도구 호출, 결과 줄 */
/** Claude Code 도구 머리 줄 = 이름(대상). Bash = 명령 첫 줄, 파일 도구 = 프로젝트 기준 경로, Grep, Glob = 패턴, Agent = 설명 */
function ccHead(name, inp, root) {
  const i = inp || {}; const n = String(name || 'Tool'); const cut = (s, k) => { s = String(s == null ? '' : s); return s.length > k ? s.slice(0, k) + '…' : s; };
  const rel = f => { const s = String(f || ''); try { const r = path.relative(root || '', s); return s && r && !r.startsWith('..') && !path.isAbsolute(r) ? r.split(path.sep).join('/') : s.replace(/\\/g, '/'); } catch { return s; } };
  let a;
  if (/^(Bash|PowerShell)$/.test(n)) a = cut(String(i.command || '').split(/\r?\n/)[0], 160) + (/\n/.test(String(i.command || '')) ? ' …' : '');
  else if (/^(Read|Write|Edit|MultiEdit)$/.test(n)) a = rel(i.file_path);
  else if (n === 'NotebookEdit') a = rel(i.notebook_path);
  else if (n === 'Grep') a = `pattern: "${cut(i.pattern, 120)}"${i.path ? `, path: "${rel(i.path)}"` : ''}${i.glob ? `, glob: "${i.glob}"` : ''}`;
  else if (n === 'Glob') a = `pattern: "${cut(i.pattern, 120)}"${i.path ? `, path: "${rel(i.path)}"` : ''}`;
  else if (n === 'Agent' || n === 'Task') a = cut(i.description, 160);
  else if (n === 'WebFetch') a = cut(i.url, 160);
  else if (n === 'WebSearch') a = cut(i.query, 160);
  else { let s = ''; try { s = JSON.stringify(i); } catch { } a = cut(s === '{}' ? '' : s, 160); }
  return `${n}(${a || ''})`;
}
/** Claude Code 결과 줄 = ⎿ 요약. 구조화 결과(tool_use_result)가 있으면 Read N lines, Found N files, Updated +N -M. 없으면 앞 3줄 + 남은 줄 수 */
function ccOut(text, tr, err) {
  const pre = '  ⎿  '; const pad = '     '; const t = tr && typeof tr === 'object' ? tr : null;
  if (!err && t) {
    if (t.file && typeof t.file.numLines === 'number') return `${pre}Read ${t.file.numLines} lines\n`;
    if (Array.isArray(t.structuredPatch)) { let add = 0, del = 0; for (const h of t.structuredPatch) for (const x of (Array.isArray(h.lines) ? h.lines : [])) { if (String(x)[0] === '+') add++; else if (String(x)[0] === '-') del++; } return `${pre}${t.type === 'create' ? 'Wrote' : 'Updated'} · ${add} additions, ${del} removals\n`; }
    if (typeof t.numFiles === 'number' && t.mode !== 'content') return `${pre}Found ${t.numFiles} file${t.numFiles === 1 ? '' : 's'}\n`;
  }
  const L = String(text || '').replace(/\r/g, '').split('\n').filter((x, k, a) => !(k === a.length - 1 && x === ''));
  if (!L.length) return `${pre}(No content)\n`;
  const show = L.slice(0, 3).map(x => (x.length > 300 ? x.slice(0, 300) + '…' : x));
  return pre + show.join('\n' + pad) + (L.length > 3 ? `\n${pad}… +${L.length - 3} lines` : '') + '\n';
}
function replayLines(p, it, file) {
  let raw = ''; try { raw = fs.readFileSync(file, 'utf8'); } catch { return [{ text: `로그 파일 없음: ${file}\n`, cls: 'bad' }]; }
  const out = []; const rel = path.relative(p.root, file).split(path.sep).join('/');
  const exitOf = it && it.exit; const endCls = exitOf === 0 || exitOf === 'event' ? 'ok' : (exitOf == null ? 'warn' : 'bad');
  if (/_claude_/.test(path.basename(file))) {
    const k = raw.indexOf('--- output ---'); const head = k >= 0 ? raw.slice(0, k) : ''; const body = k >= 0 ? raw.slice(k + 15) : raw;
    const cmd = (head.match(/^\$ .*$/m) || [''])[0]; const pr = (head.split('--- prompt ---')[1] || '').trim();
    out.push({ text: `▶ ${(it && (it.label || it.note)) || 'AI Agent'} \n`, cls: 'cmd' }); if (cmd) out.push({ text: `  ${cmd.slice(0, 300)}\n`, cls: 'cmd' });
    if (pr) out.push({ text: `> ${pr.slice(0, 2000)}\n`, cls: 'cmd' });
    // 2026-12-10 개선안 20261204092415_SELF(R402): 다시 보기도 Claude Code 화면 양식(● 답변, ● 도구(대상), ⎿ 결과)으로 그림.
    //   줄마다 원문 stream-json 줄(raw, 2만 자까지)을 함께 넘겨 Console 렌더(workbench ccTool, ccRes)가 원문으로 다시 그릴 수 있게 함
    const RAW_MAX = 20000; const raw1 = s => (s.length <= RAW_MAX ? s : undefined);
    for (const ln of body.split(/\r?\n/)) {
      const s = ln.trim(); if (!s) continue; let j = null; try { j = JSON.parse(s); } catch { out.push({ text: s + '\n', cls: '' }); continue; }
      const c = (j.message && Array.isArray(j.message.content) && j.message.content) || []; const r = raw1(s);
      if (j.type === 'assistant') for (const x of c) { if (x.type === 'text' && x.text) out.push({ text: `● ${x.text}\n`, cls: '', kind: 'text', raw: r }); else if (x.type === 'tool_use') out.push({ text: `● ${ccHead(x.name, x.input, p.root)}\n`, cls: 'cmd', kind: 'tool', id: x.id || '', raw: r }); }
      else if (j.type === 'user') for (const x of c) { if (x.type === 'tool_result') { const t = Array.isArray(x.content) ? x.content.map(y => y.text || '').join('\n') : String(x.content || ''); out.push({ text: ccOut(t, j.tool_use_result, x.is_error), cls: x.is_error ? 'bad' : '', kind: 'result', id: x.tool_use_id || '', raw: r }); } }
      else if (j.type === 'result') out.push({ text: `■ ${j.subtype === 'success' && !j.is_error ? '완료' : '실패'}${j.duration_ms ? ` · ${Math.round(j.duration_ms / 1000)}초` : ''}${j.num_turns ? ` · ${j.num_turns}턴` : ''}\n`, cls: j.is_error ? 'bad' : 'ok', kind: 'end', raw: r });
    }
  } else {
    out.push({ text: `▶ ${(it && it.label) || path.basename(file)} \n`, cls: 'cmd' }); if (it && it.note) out.push({ text: `  $ ${it.note}\n`, cls: 'cmd' });
    for (const ln of raw.split(/\r?\n/)) out.push({ text: ln.replace(/\x1b\[[0-9;]*m/g, '') + '\n', cls: '' });
    if (out.length && out[out.length - 1].text === '\n') out.pop();
  }
  out.push({ text: `■ 종료 ${exitOf === 'event' ? '실행' : `exit ${exitOf == null ? '(미종료)' : exitOf}`}, 로그 ${rel}\n`, cls: endCls });
  return out.length > 4000 ? [{ text: `(앞 ${out.length - 3999}줄 생략, Console 은 4,000줄까지 보임)\n`, cls: 'warn' }].concat(out.slice(-3999)) : out;
}
// 2026-11-24 사용자: History 의 Console = Console 창에 나왔던 결과 그대로. 실행 중 Workbench 가 화면에 보낸 표시 메시지(Task Log, AI 대화, 흐름 보드)를
//   이력 폴더 console.jsonl 에 녹화하고(줄 = { t, m }), 다시 볼 때 같은 Workbench 화면에 순서대로 다시 보낸다.
const REC = new Map(); const REC_MAX = 60000; const REC_MSG_MAX = 300000;
function recStart(dir) { if (dir && !REC.has(dir)) REC.set(dir, { buf: [], n: 0, timer: null }); }
function recFlush(dir) { const r = REC.get(dir); if (!r) return; if (r.timer) { clearTimeout(r.timer); r.timer = null; } if (r.buf.length) { try { fs.appendFileSync(path.join(dir, 'console.jsonl'), r.buf.join('\n') + '\n', 'utf8'); } catch { } r.buf = []; } }
/** 녹화 중이면 true. 반환 false = 녹화 끝(호출 쪽이 대상에서 뺌) */
function recAdd(dir, m) {
  const r = REC.get(dir); if (!r) return false; if (r.n >= REC_MAX) return true;
  let s = ''; try { s = JSON.stringify({ t: Date.now(), m }); } catch { return true; }
  if (s.length > REC_MSG_MAX) s = JSON.stringify({ t: Date.now(), m: { type: 'out', stream: 'task', text: `(표시 ${Math.round(s.length / 1024)}KB 는 녹화에서 뺌: ${m.type})\n`, cls: 'warn' } });
  r.buf.push(s); r.n++; if (!r.timer) { r.timer = setTimeout(() => recFlush(dir), 500); if (r.timer.unref) r.timer.unref(); }
  return true;
}
/** 녹화 끝. 실행 끝 뒤에 오는 마지막 표시(종료 줄, 실행 끝 표시)까지 담도록 ms 뒤에 닫음 */
function recStop(dir, ms) { if (!REC.has(dir)) return; const end = () => { recFlush(dir); REC.delete(dir); }; if (ms) { const t = setTimeout(end, ms); if (t.unref) t.unref(); } else end(); }
function recRead(dir) {
  try { return fs.readFileSync(path.join(dir, 'console.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l).m; } catch { return null; } }).filter(Boolean); } catch { return []; }
}
function hasRec(dir) { try { return fs.statSync(path.join(dir, 'console.jsonl')).size > 0; } catch { return false; } }
function list(p) {
  const root = path.join(p.vibeDir, 'history'); if (!fs.existsSync(root)) return [];
  const out = [];
  for (const id of fs.readdirSync(root)) { const d = path.join(root, id); if (!fs.statSync(d).isDirectory()) continue; for (const e of fs.readdirSync(d)) { const m = path.join(d, e, 'meta.json'); if (!fs.existsSync(m)) continue; try { const meta = JSON.parse(fs.readFileSync(m, 'utf8')); meta.dir = path.join(d, e); meta.date = fmtDate(meta.start); meta.startKey = isNaN(new Date(meta.start || '').getTime()) ? String(meta.start || '') : new Date(meta.start).toISOString(); if (!meta.afterMode && meta.end && meta.exit !== 'live') meta.afterMode = 'end'; if (meta.exit === 'live' && !meta.afterMode) meta.afterMode = 'view'; if (!meta.afterMode) meta.changed = null; out.push(meta); } catch { } } }
  return out.sort((a, b) => (b.startKey || '').localeCompare(a.startKey || '')); // 구(UTC Z)·신(로컬+오프셋) 혼재 정렬은 UTC 환산 키로
}
function currentSnapshot(p, meta) {
  // after 가 없으면(비동기 Claude 작업 등) 열람 시점 현재 상태로 비교하되 'view' 로 표시 — '작업후' 로 가장하지 않는다
  finish(p, meta.dir, meta.exit, 'view');
}

let panel = null;
function open(api) {
  const render = () => { const p = api.paths(); panel.webview.html = require('./tiptheme').inject(html(list(p).filter(it => it.scope !== 'none'), panel._mode || 'date', panel._sel || '', liveOf(p))); };
  if (panel) { panel.reveal(); render(); return; }
  panel = vscode.window.createWebviewPanel('vibeManager.history', 'Revision, VibeManager ' + require('./package.json').version, vscode.ViewColumn.One, { enableScripts: true, retainContextWhenHidden: true });
  panel.onDidDispose(() => { panel = null; });
  panel.webview.onDidReceiveMessage(async m => {
    const p = api.paths();
    if (m.type === 'mode') { panel._mode = m.mode; render(); }
    else if (m.type === 'select') { panel._sel = m.dir; const meta = list(p).find(x => x.dir === m.dir); if (meta && !meta.end) currentSnapshot(p, meta); render(); }
    else if (m.type === 'diff') { const b = path.join(m.dir, 'before', m.file), a = path.join(m.dir, 'after', m.file); const L = fs.existsSync(b) ? vscode.Uri.file(b) : vscode.Uri.parse('untitled:(없음)'); const R = fs.existsSync(a) ? vscode.Uri.file(a) : vscode.Uri.parse('untitled:(삭제됨)'); vscode.commands.executeCommand('vscode.diff', L, R, `${path.basename(m.dir)}: ${m.file} (작업전 ↔ 작업후)`); }
    else if (m.type === 'diffLive') { const b = path.join(m.dir, 'after', m.file); const meta = JSON.parse(fs.readFileSync(path.join(m.dir, 'meta.json'), 'utf8')); const src = (meta.sources || []).find(s => m.file.startsWith(s.name + path.sep) || m.file.startsWith(s.name + '/')); const live = src ? path.join(src.dir, m.file.slice(src.name.length + 1)) : ''; if (live && fs.existsSync(live)) vscode.commands.executeCommand('vscode.diff', vscode.Uri.file(b), vscode.Uri.file(live), `${m.file} (작업후 ↔ 현재)`); else vscode.window.showWarningMessage('현재 파일 없음'); }
    else if (m.type === 'openWb') require('./workbench').openForScreen(api, m.screen); // 2026-11-26 R151: 이력 행 ↗ = jobs.js:114 와 같은 경로
    else if (m.type === 'openDir') api.openPath(m.dir);
    else if (m.type === 'refresh') render();
    else if (m.type === 'delete') { const ok = await vscode.window.showWarningMessage(`이력 삭제: ${path.basename(m.dir)}`, { modal: true }, '삭제'); if (ok === '삭제') { fs.rmSync(m.dir, { recursive: true, force: true }); panel._sel = ''; render(); } }
  });
  render();
}
// 2026-11-26 R181: VM 웹뷰 공용 글래스모피즘 양식(orchestra.js:73~76 의 :root 변수, body 배경, .glass 규칙). Revision 창 목록(#l), 상세(#r) 상자에 씀
const GLASS_CSS = require('./webview-kit').glassCss(); // 2026-11-26 개선안 20261126164322_SELF: 공용 모듈로 옮김(글자 같음)
function html(items, mode, sel, isLive) {
  isLive = isLive || (() => false);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const groups = {}; for (const it of items) { const k = mode === 'date' ? it.date : it.id; (groups[k] = groups[k] || []).push(it); }
  const keys = Object.keys(groups).sort((a, b) => mode === 'date' ? b.localeCompare(a) : a.localeCompare(b));
  const row = it => `<div class="it${it.dir === sel ? ' sel' : ''}" tabindex="0" data-dir="${esc(it.dir)}"${isLive(it) ? ' data-live="1"' : ''}><div class="hl"><span class="lt" title="${esc(it.id)} ${esc(it.task)}"><b>${esc(it.id)}</b> <span class="task">${esc(it.task)}</span> <span class="when">${esc(fmtLocal(it.start))}</span> <span class="st ${it.exit === 0 ? 'ok' : it.end ? 'bad' : 'run'}">${it.exit === 0 ? '✓' : it.end ? `exit ${esc(it.exit)}` : isLive(it) ? '진행중' : '미종료'}</span>${isLive(it) ? ` <span class="n">${elSpan(it)}</span>` : ''} <span class="n">${it.changed ? `변경 ${it.changed.length}` : ''}</span></span>${it.id && it.id !== NOID ? `<a class="wb" tabindex="0" data-wb="${esc(it.id)}" title="이 화면의 VMU 열기">↗</a>` : ''}</div>${noteOf(it) ? `<div class="note">${esc(noteOf(it))}</div>` : ''}</div>`; // 2026-11-26 R151: 화면 ID 행 오른쪽 ↗ = 그 화면 VMU(jobs.js openWb 와 같은 경로)
  const left = keys.map(k => `<details open><summary>${esc(k)} <span class="n">(${groups[k].length})</span></summary>${groups[k].map(row).join('')}</details>`).join('');
  const cur = items.find(i => i.dir === sel); let right = '<div class="hint">왼쪽에서 이력을 선택하면 변경 파일 목록이 나옵니다. 파일 클릭 = 작업전 ↔ 작업후 diff.</div>';
  if (cur) {
    const ch = cur.changed || []; const by = { fe: [], db: [], docs: [], gap: [] }; for (const c of ch) (by[c.file.split(/[\\/]/)[0]] = by[c.file.split(/[\\/]/)[0]] || []).push(c);
    const sect = (name, label) => (by[name] || []).length ? `<h4>${label} (${by[name].length})</h4>${by[name].map(c => `<div class="f ${c.kind}" tabindex="0" data-file="${esc(c.file)}"><span class="k">${c.kind === 'added' ? '＋' : c.kind === 'deleted' ? '－' : '±'}</span><span class="fn" title="${esc(c.file)}">${esc(c.file.split(/[\\/]/).slice(1).join('/'))}</span><button class="sec live" data-file="${esc(c.file)}">현재와</button></div>`).join('')}` : '';
    right = `<h3>${esc(cur.id)} · ${esc(cur.task)} · ${esc(fmtLocal(cur.start))}${cur.end ? ` → ${esc(fmtTime(cur.end))}` : ''}</h3><div class="row"><button class="sec" id="od">폴더 열기</button><button class="sec" id="del">이력 삭제</button></div>${ch.length ? sect('fe', 'FE 페이지') + sect('db', 'DB 객체 (PKG, 등록, 되돌리기 SQL)') + sect('docs', '문서') + sect('gap', 'GAP') : '<div class="hint">변경 없음</div>'}`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${GLASS_CSS}
:root{--warn:var(--vscode-editorWarning-foreground,#d29922);--bad:var(--vscode-errorForeground,#f85149)}
.it:focus-visible,.f:focus-visible,a.wb:focus-visible{outline:1px solid var(--vscode-focusBorder);outline-offset:-1px}
body{font:12px var(--vscode-font-family);color:var(--vscode-foreground);margin:0;display:flex;height:100vh}
#l{width:46%;overflow:auto;padding:8px 10px;border-right:1px solid var(--vscode-editorWidget-border,#444)}#r{flex:1;overflow:auto;padding:8px 12px}
.it{padding:4px 6px;border-radius:3px;cursor:pointer;margin:2px 0}.it:hover{background:var(--vscode-list-hoverBackground)}.it.sel{background:var(--vscode-list-activeSelectionBackground);color:var(--vscode-list-activeSelectionForeground)}.wb{cursor:pointer;text-decoration:none;margin-left:4px;opacity:.8}.wb:hover{opacity:1}.it .hl{display:flex;align-items:center;gap:4px}.it .lt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.it .hl .wb{flex:none;margin-left:auto} /* R572: 줄 단추 = 줄 오른쪽 끝 같은 자리, 긴 글은 말줄임 */
.task{opacity:.8}.when{opacity:.6;font-size:11px}.n{opacity:.6;font-size:11px}.note{font-size:11px;opacity:.7}
.st.ok{color:var(--ok)}.st.bad{color:var(--bad)}.st.run{color:var(--warn)}
.f{padding:2px 4px;cursor:pointer;display:flex;align-items:center;gap:4px}.f .fn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.f .live{flex:none;margin-left:auto}.f:hover{background:var(--vscode-list-hoverBackground)}.f .k{display:inline-block;width:14px}.f.added .k{color:var(--ok)}.f.deleted .k{color:var(--bad)}.f.modified .k{color:var(--warn)}
button{background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:0;padding:2px 7px;margin:1px;cursor:pointer;border-radius:2px;font-size:11px}button.sec{background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground)}
.hq{background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,#555);padding:1px 5px;font-size:11px;width:150px;border-radius:2px}.tabs button.on{outline:1px solid var(--vscode-focusBorder)}summary{cursor:pointer;font-weight:600;margin-top:6px}.hint{opacity:.6}h3{margin:4px 0}h4{margin:10px 0 4px 0}
#ex{display:none;margin-bottom:6px}body.collapsed #l,body.collapsed .tabs,body.collapsed #sp{display:none}body.collapsed #ex{display:inline-block}
body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}
#l{flex:none;min-width:120px;box-sizing:border-box}#sp{flex:none;width:5px;cursor:col-resize;background:transparent}#sp:hover,#sp.drag{background:var(--vscode-focusBorder)}body.resizing{cursor:col-resize;user-select:none}
body{padding:8px;box-sizing:border-box}#l.glass{border-right:1px solid var(--gb)}#r.glass{min-width:0;box-sizing:border-box}
#r>*{zoom:var(--cz,1)}.cztip{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;padding:2px 10px;border-radius:10px;font-size:11px;background:var(--vscode-editorWidget-background,#252526);color:var(--vscode-foreground);border:1px solid rgba(128,128,128,.35);box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}.cztip[hidden]{display:none}
</style></head><body><div id="l" class="glass"><div class="tabs"><button class="sec${mode === 'screen' ? ' on' : ''}" data-m="screen">화면별</button><button class="sec${mode === 'date' ? ' on' : ''}" data-m="date">일자별</button><button class="sec" id="rf">새로고침</button><button class="sec" id="cl" title="왼쪽 목록을 숨깁니다">목록 접기</button> <input class="hq" id="hq" placeholder="검색(띄어쓰기로 단어를 나눔)" title="화면 ID, 작업, 일시, 메모에서 찾습니다. 대소문자 무시"> <span class="n" id="hn">${items.length}건 · .vibe/history</span></div>${left || '<div class="hint">이력 없음. 파이프라인/수선/PKG/등록 작업을 실행하면 작업 전·후 스냅샷이 쌓입니다.</div>'}</div><div id="sp" title="끌어서 왼쪽 목록 너비를 바꿉니다"></div><div id="r" class="glass"><button class="sec" id="ex" title="왼쪽 목록을 다시 보입니다">목록 펴기</button>${right}</div>
<script>const vscode=acquireVsCodeApi();${require('./webview-kit').script(['drag','zoom'])}
kitZoom(vscode,'#r','hist'); // 2026-12-14 개선안 20261210045803_SELF(R408): 오른쪽 상세 Ctrl+휠 글자 확대, 축소
const SEL=${JSON.stringify(sel)};
const setCol=c=>{document.body.classList.toggle('collapsed',c);vscode.setState(Object.assign({},vscode.getState()||{},{collapsed:c}));};setCol(!!(vscode.getState()||{}).collapsed);
document.getElementById('cl').onclick=()=>setCol(true);document.getElementById('ex').onclick=()=>setCol(false); // 2026-11-26 R178: Revision 창 왼쪽 목록(#l) 접기와 펴기, 접힘 상태는 setState 로 유지
(()=>{const L=document.getElementById('l'),S=document.getElementById('sp');const st=vscode.getState()||{};if(st.lw)L.style.width=st.lw+'px';S.addEventListener('pointerdown',e=>{document.body.classList.add('resizing');kitDrag(S,e,ev=>{const w=Math.max(120,Math.min(window.innerWidth-160,ev.clientX));L.style.width=w+'px';},ev=>{try{S.releasePointerCapture(ev.pointerId);}catch(_){}document.body.classList.remove('resizing');vscode.setState(Object.assign({},vscode.getState()||{},{lw:Math.round(L.getBoundingClientRect().width)}));});});})(); // 2026-11-26 R179: #l 과 #r 사이 경계 막대(#sp)를 끌어 #l 너비 조절, 너비는 setState 로 유지
/* 2026-11-26 R96(개선안 20261124021155_SELF_6): 단독 Revision 창 검색칸. 띄어쓰기로 나눈 단어가 모두 들어간 행만 보임(대소문자 무시), 검색어는 setState 로 render 뒤에도 유지 */
(()=>{const Q=document.getElementById('hq'),N=document.getElementById('hn');const tot=document.querySelectorAll('.it').length;const ap=()=>{const ws=Q.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;document.querySelectorAll('#l details').forEach(d=>{let k=0;d.querySelectorAll('.it').forEach(e=>{const t=(d.querySelector('summary').textContent+' '+e.textContent).toLowerCase();const ok=ws.every(w=>t.includes(w));e.style.display=ok?'':'none';if(ok)k++;});d.style.display=k?'':'none';n+=k;});N.textContent=ws.length?(n+'/'+tot+'건'):(tot+'건 · .vibe/history');vscode.setState(Object.assign({},vscode.getState()||{},{q:Q.value}));};Q.value=(vscode.getState()||{}).q||'';Q.addEventListener('input',ap);if(Q.value)ap();})();
document.querySelectorAll('.tabs button[data-m]').forEach(b=>b.onclick=()=>vscode.postMessage({type:'mode',mode:b.dataset.m}));
document.getElementById('rf').onclick=()=>vscode.postMessage({type:'refresh'});
document.querySelectorAll('.it').forEach(e=>e.onclick=ev=>{const w=ev.target.closest('a.wb');if(w){ev.stopPropagation();vscode.postMessage({type:'openWb',screen:w.dataset.wb});return;}vscode.postMessage({type:'select',dir:e.dataset.dir});});
document.querySelectorAll('.f').forEach(e=>e.onclick=ev=>{if(ev.target.classList.contains('live'))return;vscode.postMessage({type:'diff',dir:SEL,file:e.dataset.file});});
document.querySelectorAll('.live').forEach(b=>b.onclick=ev=>{ev.stopPropagation();vscode.postMessage({type:'diffLive',dir:SEL,file:b.dataset.file});});
document.querySelectorAll('.it,.f,a.wb').forEach(e=>e.addEventListener('keydown',ev=>{if(ev.target!==e||(ev.key!=='Enter'&&ev.key!==' '))return;ev.preventDefault();ev.stopPropagation();e.click();})); // 2026-11-28 개선안 20261128200412_VISION: Tab 으로 고른 행, 링크를 Enter, Space 로 엶(안의 단추는 단추 자체 동작)
const od=document.getElementById('od');if(od)od.onclick=()=>vscode.postMessage({type:'openDir',dir:SEL});
const del=document.getElementById('del');if(del)del.onclick=()=>vscode.postMessage({type:'delete',dir:SEL});
/* 2026-12-02 R311: 진행 중 행 경과 1초 갱신, 다시 그린 뒤 목록 위치. 초점 되돌림(fRestore) 뒤에 맞춤 */
${elText.toString()}
${histTick.toString()}
${histScroll.toString()}
setInterval(histTick,1000);const HS=Object.assign({top:{},seen:[]},(vscode.getState()||{}).hs||{});
setTimeout(()=>histScroll(document.getElementById('l'),${JSON.stringify(mode)},HS,()=>vscode.setState(Object.assign({},vscode.getState()||{},{hs:HS}))),0);
/* 2026-11-30 개선안 20261130104055_SELF_2(R282): 다시 그려도 초점이 있던 행, 링크, 파일, 단추에 초점을 다시 둠. 창에 초점이 없으면 초점이 돌아올 때 1번. 다른 setState 값(q, lw, collapsed)은 유지 */
const fKey=e=>!e||!e.matches?'':e.id?'#'+e.id:e.matches('.it')?'it|'+e.dataset.dir:e.matches('a.wb')?'wb|'+e.closest('.it').dataset.dir:e.matches('.f')?'f|'+SEL+'|'+e.dataset.file:e.matches('.live')?'live|'+SEL+'|'+e.dataset.file:e.matches('.tabs button[data-m]')?'m|'+e.dataset.m:'';
const fSaved=(vscode.getState()||{}).focus||'';
document.addEventListener('focusin',e=>vscode.setState(Object.assign({},vscode.getState()||{},{focus:fKey(e.target)})));
function fRestore(){if(!fSaved||(document.activeElement&&document.activeElement!==document.body))return;const t=[...document.querySelectorAll('.it,a.wb,.f,.live,button,input')].find(x=>fKey(x)===fSaved);if(t)t.focus();}
if(document.hasFocus())fRestore();else window.addEventListener('focus',fRestore,{once:true});
</script></body></html>`;
}
// 워크벤치 내부 탭용: 콘텐츠 영역만 반환 (events 는 workbench.js 에서 history:* 로 처리)
const SRC = { menu: ['📋', '메뉴'], prompt: ['💬', '프롬프트'], chain: ['🔗', '체인 단계'], task: ['⚙️', '작업'] };
const srcOf = it => it.source || (it.task === 'claude' ? 'prompt' : 'task');
const durOf = it => { const a = new Date(it.start).getTime(), b = new Date(it.end).getTime(); return isNaN(a) || isNaN(b) || b < a ? '' : elText(b - a); };
// 2026-12-02 개선안 20261130173531_SELF(R311): 아래 함수 4개(elText, histTick, histScroll, histBoot)는 웹뷰에서도 돎. 함수 원문을 단독 Revision 창 script 와 Workbench History 조각에 끼워 넣음
function elText(ms) { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? s + '초' : s < 3600 ? Math.floor(s / 60) + '분 ' + s % 60 + '초' : Math.floor(s / 3600) + '시간 ' + Math.floor(s % 3600 / 60) + '분'; }
function histTick() { document.querySelectorAll('.hist-root .el[data-t0],#l .el[data-t0]').forEach(e => { const t = elText(Date.now() - Number(e.dataset.t0)); if (e.textContent !== t) e.textContent = t; }); }
function histScroll(L, key, st, save) {
  if (!L) return;
  const go = () => {
    if (!L.isConnected) return true;
    if (!L.clientHeight) return false;
    const rows = [...L.querySelectorAll('[data-live]')];
    const row = rows.find(r => !st.seen.includes(r.dataset.dir) && r.getClientRects().length > 0);
    L.scrollTop = st.top[key] || 0;
    if (row) { const r = row.getBoundingClientRect(), b = L.getBoundingClientRect(); if (r.top < b.top) L.scrollTop += r.top - b.top; else if (r.bottom > b.bottom) L.scrollTop += r.bottom - b.bottom; }
    st.seen = rows.map(r => r.dataset.dir); st.top[key] = L.scrollTop; save();
    L.addEventListener('scroll', () => { if (!L.clientHeight) return; st.top[key] = L.scrollTop; save(); });
    return true;
  };
  if (!go()) { const t = setInterval(() => { if (go()) clearInterval(t); }, 300); }
}
const elSpan = it => { const t0 = new Date(it.start).getTime(); return `경과 <span class="el" data-t0="${t0}">${elText(Date.now() - t0)}</span>`; };
// Workbench 는 받은 HTML 을 innerHTML 로 넣어 script 가 돌지 않음. 빈 그림의 onerror 로 1번 실행. 목록 위치와 1초 갱신은 window.__vmHist 1벌(Revision, Task 상자별)
function histBoot(img) {
  const W = window.__vmHist || (window.__vmHist = { box: {}, timer: setInterval(histTick, 1000) });
  const R = img.closest('.hist-root'); if (!R) return;
  const k = img.dataset.k, v = k.split('|')[0];
  histScroll(R.querySelector('.hist-l'), k, W.box[v] || (W.box[v] = { top: {}, seen: [] }), () => {});
}
const BOOT = [elText, histTick, histScroll, histBoot].map(f => f.toString()).join('\n') + '\nhistBoot(this);';
// 2026-12-03 사용자 지시 'VMA 의 HISTORY 는 VMA 의 목록만': 실행한 창 종류(meta.win = 'vma' | 'vmu', 12-03 부터 기록).
//   그 전 기록은 VMA 프롬프트 머리말 '[화면 ID 없음 · VMA]' 로 가림(머리말 없는 화면 ID 없음 기록은 VMU 쪽)
const isVma = it => it.win === 'vma' || (!it.win && /^\[화면 ID 없음 · VMA\]/.test(String(it.note || it.text || '').trim()));
// 2026-12-16 개선안 20261213054342_SELF(R568): 표시 글에서 VM 머리말(첫 ' — 참고 후: ' 앞)을 걷어내고 앞쪽 @경로 줄은 남김(workbench.js bareQ 와 같은 기준). 저장 값(note, text)과 isVma 판정은 그대로
function bareQ(t) { t = String(t || ''); const K = ' — 참고 후: '; const m = /^((?:@\S+[ \t]*)+\n)/.exec(t); const at = m ? m[1] : ''; const b = t.slice(at.length); const i = b.indexOf(K); return i >= 0 ? at + b.slice(i + K.length) : t; }
// note 는 140자에서 잘려 구분자가 없을 수 있으므로 프롬프트 기록은 걷어낸 text 앞부분을 씀
const noteOf = it => srcOf(it) === 'prompt' && it.text ? bareQ(it.text).replace(/\s+/g, ' ').trim().slice(0, 140) : bareQ(it.note || '');
function innerHtml(p, mode, sel, src, view, win) {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const isLive = liveOf(p); mode = mode || 'date'; src = src || 'all'; view = view === 'task' ? 'task' : 'rev';
  const all = (view === 'rev' ? list(p).filter(it => it.scope !== 'none') : list(p)).filter(it => win !== 'vma' || isVma(it)); const items = view === 'rev' || src === 'all' ? all : all.filter(it => srcOf(it) === src);
  const groups = {}; for (const it of items) { const k = mode === 'date' ? it.date : it.id; (groups[k] = groups[k] || []).push(it); }
  const keys = Object.keys(groups).sort((a, b) => mode === 'date' ? b.localeCompare(a) : a.localeCompare(b));
  const stOf = it => it.exit === 'event' ? ['ok', '▶ 실행'] : it.exit === 0 ? ['ok', '✓'] : it.end ? ['bad', `exit ${it.exit}`] : ['run', isLive(it) ? '진행중' : '미종료'];
  const row = it => { const [ic] = SRC[srcOf(it)] || ['•']; const [sc, sl] = stOf(it); const title = it.label || (srcOf(it) === 'prompt' ? (it.text ? bareQ(it.text) : noteOf(it)).replace(/\s+/g, ' ').trim().slice(0, 70) : it.task);
    // 2026-11-17 사용자: 검색 — 행 검색 문자열(data-s) = 화면 ID · 메뉴 이름 · 작업 · 프롬프트 원문 · 메모 · 출처 · 시각 · 상태 · 변경 파일 경로 (소문자)
    const hs = [it.id === NOID ? '' : it.id, it.label, it.task, it.text, it.note, it.job ? `업무 작업 ${it.job}` : '', (SRC[srcOf(it)] || [, ''])[1], fmtLocal(it.start), sl, ...(it.changed || []).map(c => c.file)].filter(Boolean).join(' ').replace(/\s+/g, ' ').toLowerCase();
    return `<div class="hit${it.dir === sel ? ' hsel' : ''}" tabindex="0" data-dir="${esc(it.dir)}" data-id="${esc(it.id === NOID ? '' : String(it.id || '').toUpperCase())}" data-s="${esc(hs)}"${isLive(it) ? ' data-live="1"' : ''}><span title="${esc((SRC[srcOf(it)] || [, ''])[1])}">${ic}</span> <span class="when">${esc(mode === 'date' ? fmtTime(it.start) : fmtLocal(it.start))}</span> <b>${esc(it.id === NOID ? '' : it.id)}</b> <span class="task">${esc(title)}</span>${it.job ? ` <span class="n" title="업무 작업 ${esc(it.job)} 에서 실행">업무 작업</span>` : ''} <span class="st ${sc}">${esc(sl)}</span> <span class="n">${isLive(it) ? elSpan(it) : durOf(it)}${it.changed && it.changed.length ? ` · 변경 ${it.changed.length}` : ''}${it.afterMode === 'view' ? ' · 작업후 미기록(열람시점 비교)' : ''}</span>${it.id && it.id !== NOID ? ` <a class="lk hwb" tabindex="0" data-wb="${esc(it.id)}" title="이 화면의 VMU 열기" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();this.click();}" onclick="event.stopPropagation();vscode.postMessage({type:'orch:openWb',screen:this.dataset.wb})">↗</a>` : ''}</div>`; };
    // 2026-11-26 R151: Workbench History 탭 행 ↗ = workbench.js 'orch:openWb' → openForScreen(jobs.js:114 와 같은 함수). 행 선택(.hit 클릭)으로 번지지 않게 stopPropagation
  const left = keys.map(k => `<details open><summary>${mode === 'date' ? '📅' : '🎯'} ${esc(k === NOID ? '(화면 ID 없음)' : k)} <span class="n">(${groups[k].length})</span></summary>${groups[k].map(row).join('')}</details>`).join('');
  const cur = items.find(i => i.dir === sel);
  let right = view === 'task'
    ? '<div class="hint">VM 메뉴·체인 단계·작업·직접 입력한 프롬프트의 실행 내역입니다(1.9.36 이후 기록). 왼쪽에서 선택하면 메뉴 이름·프롬프트 원문·결과·소요 시간과 그 실행의 Console 내용이 나옵니다.</div>'
    : '<div class="hint">왼쪽에서 이력을 선택하면 변경 파일 목록이 나옵니다. 파일 클릭 = 수정전(작업 시작 직전) ↔ 수정후(작업 종료 시점) diff · "현재와" = 수정후 ↔ 지금 파일.</div>';
  if (cur) {
    const ch = cur.changed || []; const by = { fe: [], db: [], docs: [], gap: [] };
    for (const c of ch) { const k = c.file.split(/[\\/]/)[0]; (by[k] = by[k] || []).push(c); }
    const sect = (name, label) => (by[name] || []).length ? `<h4>${label} (${by[name].length})</h4>${by[name].map(c => `<div class="hf ${c.kind}" tabindex="0" data-file="${esc(c.file)}" data-dir="${esc(cur.dir)}" title="클릭 = 수정전 ↔ 수정후"><span class="k">${c.kind === 'added' ? '＋' : c.kind === 'deleted' ? '－' : '±'}</span> ${esc(c.file.split(/[\\/]/).slice(1).join('/'))} <button class="sec hlive" data-file="${esc(c.file)}" data-dir="${esc(cur.dir)}" title="수정후 ↔ 현재 파일">현재와</button></div>`).join('')}` : '';
    const afterInfo = cur.afterMode === 'view'
      ? `<div class="hint" style="color:var(--warn)">이 이력은 작업 종료 시점의 '수정후' 가 기록되지 않아 <b>열람 시점(${esc(fmtLocal(cur.afterAt, 16))}) 의 현재 상태</b>와 비교 중입니다. 그 사이 다른 작업의 변경이 섞여 있으면 구분하지 못합니다.</div>`
      : `<div class="hint">수정전 = ${esc(fmtLocal(cur.start))} 작업 시작 직전 · 수정후 = ${esc(fmtLocal(cur.end))} 작업 종료 시점 (로컬 시간)</div>`;
    const [sic, slb] = SRC[srcOf(cur)] || ['•', srcOf(cur)];
    const runInfo = `<table class="hkv"><tr><td>출처</td><td>${sic} ${esc(slb)}${cur.label ? ` · <b>${esc(cur.label)}</b>` : ''}</td></tr><tr><td>화면</td><td>${esc(cur.id === NOID ? '(없음)' : cur.id)}</td></tr><tr><td>작업</td><td>${esc(cur.task)}${noteOf(cur) && cur.note !== cur.label ? ` — ${esc(noteOf(cur))}` : ''}</td></tr><tr><td>시각</td><td>${esc(fmtLocal(cur.start))}${cur.end ? ` → ${esc(fmtTime(cur.end))} (${durOf(cur)})` : isLive(cur) ? ` (진행중, ${elSpan(cur)})` : ' (끝 기록 없음)'}</td></tr><tr><td>결과</td><td>${cur.exit === 'event' ? '실행(즉시 종료 메뉴)' : cur.exit === 0 ? '✓ 성공' : cur.end ? `✖ exit ${esc(cur.exit)}` : isLive(cur) ? '진행중' : '미종료'}</td></tr>${cur.user ? `<tr><td>사용자</td><td>${esc(cur.user)}${cur.host ? ' @ ' + esc(cur.host) : ''}</td></tr>` : ''}</table>${cur.text ? `<details${srcOf(cur) === 'prompt' ? ' open' : ''}><summary>${srcOf(cur) === 'prompt' ? '💬 프롬프트 원문' : '📝 전송 프롬프트'}</summary><pre class="hpre">${esc(srcOf(cur) === 'prompt' ? bareQ(cur.text) : cur.text)}</pre></details>` : ''}`;
    if (view === 'task') { // 2026-11-24 사용자: Task 이력 = 그 실행의 Console 내용(폴더 열기, 수정전/수정후는 Revision 에서만)
      // 2026-11-26 R198: 녹화(console.jsonl)가 있으면 녹화 다시 보기 단추만 둠. 로그 파일 목록과 hist-log 단추는 녹화 없는 예전 이력에만
      const recOn = hasRec(cur.dir); const cl = recOn ? { files: [], how: '' } : consoleLogs(p, cur); const lp = f => path.relative(p.root, f).split(path.sep).join('/');
      const box = cl.files.map(f => { const t = tailText(f); return `<div class="hlog"><div class="row"><b title="${esc(lp(f))}">🖥 ${esc(path.basename(f))}</b> <span class="n">${(t.size / 1024).toFixed(1)} KB${t.cut ? ' · 끝 40KB 표시' : ''}</span> <button class="sec hist-log" data-file="${esc(f)}" data-dir="${esc(cur.dir)}" title="Console 에 보였던 내용을 Log 탭의 다시 보기에 그대로 다시 그립니다">🖥 Console</button></div><pre class="hpre hcon">${esc(t.text) || '(내용 없음)'}</pre></div>`; }).join('');
      const rec = recOn ? `<div class="row"><button class="hist-rec" data-dir="${esc(cur.dir)}" title="이 실행 때 Console 창(AI Agent, Task Log)에 나왔던 결과를 같은 화면으로 다시 봅니다">🖥 Console 다시 보기</button> <span class="n">실행 때 Console 창 그대로</span></div>` : '<div class="hint">이 이력은 Console 녹화가 없습니다(2026-11-24 이전 실행). 아래 로그로 다시 봅니다.</div>';
      right = `<h3>🕒 ${esc(cur.label || cur.task)} · ${esc(fmtLocal(cur.start))}</h3>${runInfo}<h4>🖥 Console${cl.how === 'time' ? ' <span class="n">(연결 기록 없는 예전 이력 = 실행 시각에 만들어진 로그)</span>' : ''}</h4>${rec}${recOn ? '' : box || '<div class="hint">이 실행의 Console 로그 없음(즉시 끝나는 메뉴이거나 로그를 남기지 않는 실행)</div>'}<div class="row"><button class="sec" id="hist-del" data-dir="${esc(cur.dir)}">🗑️ 이력 삭제</button></div>`;
    } else right = `<h3>🕒 ${esc(cur.label || cur.task)} · ${esc(fmtLocal(cur.start))}</h3>${runInfo}${cur.scope === 'none' ? '<div class="hint">파일 스냅샷 대상이 아닌 실행이라 실행 기록만 남깁니다.</div>' : afterInfo}<div class="row"><button class="sec" id="hist-od" data-dir="${esc(cur.dir)}">📁 폴더 열기</button><button class="sec" id="hist-del" data-dir="${esc(cur.dir)}">🗑️ 이력 삭제</button></div>${cur.scope === 'none' ? '' : ch.length ? sect('fe', '🎨 FE 페이지') + sect('db', '🗄️ DB 객체 (PKG, 등록, 되돌리기 SQL)') + sect('docs', '📚 문서') + sect('gap', '🔍 GAP(폐지 전 기록)') : '<div class="hint">변경 없음</div>'}`;
  }
  // 2026-11-25 R103: 일자별, 화면별, 새로고침 단추 = Workbench History 상단(htabs) 한 벌 · 여기는 지금 모드(data-mode), Task 출처 필터, 검색칸만
  const sb = (k, l) => `<button class="sec${src === k ? ' on' : ''}" data-hsrc="${k}">${l}</button>`;
  return `<div class="hist-root">
    <div class="hist-top" data-mode="${mode === 'screen' ? 'screen' : 'date'}">${view === 'task' ? `${sb('all', '전체')}${sb('menu', '메뉴')}${sb('prompt', '프롬프트')}${sb('chain', '체인 단계')}${sb('task', '작업')} ` : ''}<span class="n">${items.length}건 · .vibe/history</span><span class="hqw"><input class="hq" type="search" autocomplete="off" spellcheck="false" placeholder="${view === 'task' ? '검색: 화면 ID, 메뉴, 프롬프트, 파일' : '검색: 화면 ID, 작업, 파일'}" aria-label="검색"><span class="hqn"></span></span></div>
    <div class="hist-cols"><div class="hist-l">${left || (view === 'task' ? '<div class="hint">실행 내역 없음. VM 메뉴를 실행하거나 프롬프트를 보내면 쌓입니다.</div>' : '<div class="hint">이력 없음. 파이프라인/수선/PKG/등록 작업을 실행하면 작업 전·후 스냅샷이 쌓입니다.</div>')}</div><div class="hist-r">${right}</div></div>
    <img hidden alt="" data-k="${esc(`${view}|${mode}|${src}`)}" src="data:," onerror="${esc(BOOT)}">
  </div>`;
}

module.exports = { isVma, bareQ, noteOf, begin, finish, event, list, open, SNAP_TASKS, GLASS_CSS, innerHtml, afterLabel, nowLocal, fmtLocal, addLog, consoleLogs, tailText, replayLines, ccHead, ccOut, recStart, recAdd, recStop, recRead, hasRec };
