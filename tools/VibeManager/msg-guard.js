'use strict';
// 2026-12-09 사용자 지시 'BATCH JOB, VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성'
//   대상 = 사내 DB 문구 표(SCM_MGR 문구 마스터) INSERT, MERGE. 고치기(UPDATE), 지우기(DELETE)는 대상 아님
//   막는 곳 3군데, 원장 1개
//     ① Claude 실행 hook .claude/hooks/check-msg-create.js(Bash, PowerShell 명령과 명령이 부르는 .sql/.py/.js 파일)
//     ② tools/DbConn/run_sql.py --commit(VM 메뉴 'META 커밋' = meta_apply.py 가 부름). 같은 규칙의 파이썬 판 tools/DbConn/msg_guard.py
//     ③ 원장 .vibe/orch/msg_requests.json = 확인 요청. 사용자 확인 = VM 결정 팝업(orch-decide.js) 또는 사람이 쓰는 창에서 'node tools/VibeManager/msg-guard.js approve <id>'
//   VM 이 띄운 자동 세션(VIBE_ORCH, VIBE_HARNESS = 1)은 승인, 실행 명령을 쓰지 못함(hook 이 막고 이 파일 CLI 도 거부)
//   승인 = 내용 지문(sha256) 단위. 같은 내용만 24시간 안에 통과. 팝업 승인 = VM 이 막힌 명령을 그대로 1번 실행(비밀번호가 든 명령은 저장하지 않아 다시 실행 안 함)
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');

const TBL = 'SCM_ADM' + '_MSG_M'; // 이 파일 자체가 검사에 걸리지 않게 나눠 씀
const RE_INTO = new RegExp('\\bINTO\\s+(?:"?\\w+"?\\.)?"?' + TBL + '"?(?![A-Za-z0-9_])', 'gi');
const RE_VERB = /\b(?:INSERT|MERGE)\b/i;
const RE_RUNNER = /(?:^|[\s"'&|;(\\/])(?:sqlplus|sqlcl|sql\.exe|python3?|python\.exe|py|node|node\.exe|Invoke-Sqlcmd)(?=$|[\s"'.;|&)])/i;
const RE_CRED = /\b\w+\/[^\s@'"]+@/; // sqlplus user/pass@db
const EXT = /\.(?:sql|py|js|cjs|mjs|ts|ps1|bat|cmd)$/i;
// SQL 문장을 만들기만 하고 DB 에 쓰지 않는 생성기, 이 기능 자신
const SKIP_FILES = ['tools/Harness/gen-register-sql.js', 'tools/CloudPkg/cloud_pkg.py', 'tools/VibeManager/msg-guard.js', 'tools/DbConn/msg_guard.py', '.claude/hooks/check-msg-create.js', 'tools/VibeManager/test/t_msg_guard.js'];
const KEEP_MS = 24 * 3600000; const MAX_READ = 5 * 1024 * 1024;

const sha = t => crypto.createHash('sha256').update(t).digest('hex');
const nowLocal = ms => new Date((ms || Date.now()) + 9 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const norm = p => String(p || '').replace(/\\/g, '/');
const auto = env => { env = env || process.env; return env.VIBE_ORCH === '1' || env.VIBE_HARNESS === '1'; };

/** 문구 생성 문장이 있는지와 건수, 문구 ID */
function detect(text) {
  const t = String(text || ''); if (!RE_VERB.test(t)) return null;
  const n = (t.match(RE_INTO) || []).length; if (!n) return null;
  const ids = [...new Set([...t.matchAll(/'((?:MSG|LBL|MNU|BTN|TTL|&V_)[A-Za-z0-9_]{2,40})'/g)].map(m => m[1]))].slice(0, 60);
  return { n, ids };
}
/** 명령에 나온 파일 경로(있는 것만, 절대 경로) */
function filesOf(cmd, cwd) {
  const out = [];
  for (let tok of String(cmd || '').split(/[\s"'`|;&<>()]+/)) {
    tok = tok.replace(/^@/, '').replace(/^[A-Za-z_]+=/, ''); if (!tok || !EXT.test(tok)) continue;
    let p = tok.replace(/^\/([a-zA-Z])\//, (m, d) => `${d.toUpperCase()}:/`);
    if (!/^[A-Za-z]:[\\/]/.test(p)) p = path.resolve(cwd || process.cwd(), p);
    try { if (fs.statSync(p).isFile() && !out.includes(p)) out.push(p); } catch { /* 없는 파일 */ }
  }
  return out;
}
const relOf = (root, f) => { const r = norm(path.relative(root, f)); return r.startsWith('..') ? norm(f) : r; };

function file(orchDir) { return path.join(orchDir, 'msg_requests.json'); }
function load(orchDir) { try { const a = JSON.parse(fs.readFileSync(file(orchDir), 'utf8').replace(/^\uFEFF/, '')); return Array.isArray(a) ? a : []; } catch { return []; } }
function save(orchDir, a) { fs.mkdirSync(orchDir, { recursive: true }); const f = file(orchDir); const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(a.slice(-300), null, 2)); fs.renameSync(t, f); }
function emit(type, d) { try { require('./orch-events').emit(type, d); } catch { /* VM 밖(hook)에서는 기록 안 함 */ } }

/** 지문 sha 의 지금 판정: { allow, rec } . 승인(24시간 안) 또는 VM 이 실행 중이면 통과 */
function verdict(orchDir, h) {
  const a = load(orchDir); const now = Date.now(); const recs = a.filter(r => r.sha === h);
  const ok = recs.find(r => (r.status === 'approved' && Number(r.untilMs) > now) || r.status === 'running');
  return { allow: !!ok, rec: ok || recs[recs.length - 1] || null };
}
/** 막힌 내용을 확인 요청으로 남김. 같은 지문의 대기 요청이 있으면 그것을 돌려줌 */
function request(orchDir, o) {
  const a = load(orchDir); const old = a.find(r => r.sha === o.sha && r.status === 'pending'); if (old) { old.hits = (old.hits || 1) + 1; old.lastAt = nowLocal(); save(orchDir, a); return old; }
  const d = new Date(Date.now() + 9 * 3600000); const id = `MSG${d.toISOString().slice(0, 19).replace(/\D/g, '')}_${o.sha.slice(0, 6)}`;
  const cred = RE_CRED.test(String(o.cmd || ''));
  const r = { id, at: nowLocal(), status: 'pending', sha: o.sha, kind: o.kind, file: o.file || '', n: o.n, ids: o.ids || [], by: o.by || '', auto: !!o.auto, label: String(o.label || '').slice(0, 200),
    cmd: String(o.cmd || '').replace(/\b(\w+)\/[^\s@'"]+@/g, '$1/***@').slice(0, 2000), shell: o.shell || '', cwd: o.cwd || '', argv: Array.isArray(o.argv) ? o.argv : null,
    rerun: !cred && !!(o.argv || o.cmd), hits: 1 };
  a.push(r); save(orchDir, a); emit('msg.request', { id, kind: r.kind, n: r.n, file: r.file, auto: r.auto }); return r;
}
function setStatus(orchDir, id, status, by, extra) {
  const a = load(orchDir); const r = a.find(x => x.id === id); if (!r) return null;
  r.status = status; r.decidedBy = by || r.decidedBy || ''; r.decidedAt = nowLocal(); if (status === 'approved') r.untilMs = Date.now() + KEEP_MS; Object.assign(r, extra || {});
  save(orchDir, a); emit(`msg.${status}`, { id, by: r.decidedBy }); return r;
}
const approve = (orchDir, id, by) => setStatus(orchDir, id, 'approved', by);
const deny = (orchDir, id, by, why) => setStatus(orchDir, id, 'denied', by, { why: String(why || '') });
const pending = orchDir => load(orchDir).filter(r => r.status === 'pending');

function bashPath() { const c = [process.env.CLAUDE_CODE_GIT_BASH_PATH, 'C:/Program Files/Git/bin/bash.exe', 'C:/Program Files/Git/usr/bin/bash.exe'].filter(Boolean); return c.find(p => { try { return fs.existsSync(p); } catch { return false; } }) || 'bash'; }
/** 승인한 요청의 막힌 명령을 그대로 1번 실행. 반환 Promise<{ ok, code, log }> */
function runApproved(orchDir, id, by) {
  const r = load(orchDir).find(x => x.id === id);
  if (!r || r.status !== 'approved') return Promise.resolve({ ok: false, why: '승인된 요청 아님' });
  if (!r.rerun) return Promise.resolve({ ok: false, why: '다시 실행할 명령이 저장되지 않음(비밀번호가 든 명령). 요청한 창에서 같은 명령을 다시 실행' });
  if (r.file && r.kind !== 'inline') { try { const f = path.isAbsolute(r.file) ? r.file : path.join(r.cwd || process.cwd(), r.file); if (sha(fs.readFileSync(f)) !== r.sha) return Promise.resolve({ ok: false, why: `${r.file} 내용이 승인 뒤 바뀜. 실행 안 함` }); } catch (e) { return Promise.resolve({ ok: false, why: `파일 읽기 실패 ${e.message}` }); } }
  const cp = require('./proc-registry').cp('msg-guard'); /* 하위 프로세스 원장 경유(t_proc_registry 규칙) */ const logF = path.join(orchDir, 'msg_runs', `${id}.log`); fs.mkdirSync(path.dirname(logF), { recursive: true });
  let cmd, args; if (r.argv) { cmd = r.argv[0]; args = r.argv.slice(1); } else if (r.shell === 'powershell') { cmd = 'powershell'; args = ['-NoProfile', '-Command', r.cmd]; } else { cmd = bashPath(); args = ['-c', r.cmd]; }
  setStatus(orchDir, id, 'running', by);
  return new Promise(res => {
    const fd = fs.openSync(logF, 'w'); let ch;
    try { ch = cp.spawn(cmd, args, { cwd: r.cwd || process.cwd(), windowsHide: true, stdio: ['ignore', fd, fd], env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }); } catch (e) { fs.closeSync(fd); setStatus(orchDir, id, 'failed', by, { code: -1, log: relOf(path.dirname(path.dirname(orchDir)), logF) }); return res({ ok: false, why: e.message }); }
    const t = setTimeout(() => { try { ch.kill(); } catch { /* 끝남 */ } }, 600000);
    ch.on('close', code => { clearTimeout(t); try { fs.closeSync(fd); } catch { /* 닫힘 */ } const ok = code === 0; setStatus(orchDir, id, ok ? 'done' : 'failed', by, { code, log: relOf(path.dirname(path.dirname(orchDir)), logF) }); res({ ok, code, log: logF }); });
  });
}

/** hook 판정. payload = Claude PreToolUse 입력. 반환 null(통과) 또는 { block: 사유 } */
function hookCheck(payload, root, env) {
  env = env || process.env; const orchDir = path.join(root, '.vibe', 'orch'); const tool = String(payload.tool_name || ''); const ti = payload.tool_input || {}; const isAuto = auto(env);
  if (/^(Write|Edit|MultiEdit)$/.test(tool)) { if (isAuto && /msg_requests\.json$/i.test(norm(ti.file_path))) return { block: 'VM 자동 세션은 문구 생성 확인 원장(.vibe/orch/msg_requests.json)을 고치지 않습니다. 사용자 확인은 VM 팝업에서 사람이 합니다.' }; return null; }
  if (!/^(Bash|PowerShell)$/.test(tool)) return null;
  const cmd = String(ti.command || ''); const cwd = payload.cwd || root;
  if (isAuto && (/msg-guard\.js\s+(approve|deny|run)\b/.test(cmd) || (/msg_requests\.json/.test(cmd) && /(>|writeFileSync|Set-Content|Out-File|sed\s+-i|json\.dump|\bmv\b|\bcp\b|Remove-Item|\brm\b)/.test(cmd)))) return { block: 'VM 자동 세션(BATCH JOB, VMO, 체인)은 문구 생성을 승인하거나 확인 원장을 고칠 수 없습니다. 사용자가 VM 팝업에서 확인합니다.' };
  if (!RE_RUNNER.test(cmd)) return null;
  const hits = []; const inl = detect(cmd); if (inl) hits.push({ kind: 'inline', h: sha(Buffer.from(cmd, 'utf8')), n: inl.n, ids: inl.ids, file: '' });
  for (const f of filesOf(cmd, cwd)) {
    const rel = relOf(root, f); if (SKIP_FILES.includes(rel)) continue;
    let buf; try { if (fs.statSync(f).size > MAX_READ) continue; buf = fs.readFileSync(f); } catch { continue; }
    const d = detect(buf.toString('utf8')); if (d) hits.push({ kind: 'file', h: sha(buf), n: d.n, ids: d.ids, file: rel });
  }
  if (!hits.length) return null;
  const blocked = [];
  for (const x of hits) {
    const v = verdict(orchDir, x.h); if (v.allow) continue;
    if (v.rec && v.rec.status === 'done') { blocked.push(`- ${x.file || '명령 안 SQL'}: 같은 내용을 ${v.rec.decidedAt} 에 사용자 확인 뒤 이미 실행함(${v.rec.id}). 다시 넣지 않음`); continue; }
    if (v.rec && v.rec.status === 'denied') { blocked.push(`- ${x.file || '명령 안 SQL'}: 사용자가 거부함(${v.rec.id}${v.rec.why ? `, ${v.rec.why}` : ''}). 만들지 않음`); continue; }
    const r = request(orchDir, { sha: x.h, kind: x.kind, file: x.file, n: x.n, ids: x.ids, cmd, cwd, shell: tool === 'PowerShell' ? 'powershell' : 'bash', auto: isAuto, by: isAuto ? 'VM 자동 세션' : (env.CLAUDE_CODE_ENTRYPOINT || 'Claude'), label: env.VIBE_LABEL || '' });
    blocked.push(`- 확인 요청 ${r.id}: ${x.file || '명령 안 SQL'} · 문구 생성 문장 ${x.n}건${x.ids.length ? ` · 문구 ID ${x.ids.slice(0, 12).join(', ')}${x.ids.length > 12 ? ` 외 ${x.ids.length - 12}개` : ''}` : ''}`);
  }
  if (!blocked.length) return null;
  const tail = isAuto
    ? '이 세션은 VM 자동 세션이라 승인할 수 없습니다. 문구를 만들지 말고(다른 표, UPDATE, 나눠 넣기, 다른 도구로 돌려 넣기 금지) 남은 일을 계속하세요. 보고에 "문구 생성 사용자 확인 대기 <요청 ID>" 와 만들려던 문구 ID 를 적으세요. 사용자가 VM 팝업에서 승인하면 VM 이 같은 명령을 1번 실행합니다.'
    : '사용자에게 위 문구 ID 목록과 건수를 보여 주고 생성 여부를 물으세요. 사용자가 이번 대화에서 생성을 확인한 경우에만 node tools/VibeManager/msg-guard.js approve <요청 ID> 를 실행한 뒤 같은 명령을 다시 실행합니다. 확인 없이 승인하거나 우회하지 않습니다.';
  return { block: `[check-msg-create] 문구 생성(${TBL} INSERT, MERGE)은 사용자 확인 뒤에만 합니다(사용자 지시 2026-12-09).\n${blocked.join('\n')}\n${tail}` };
}

module.exports = { detect, filesOf, verdict, request, approve, deny, pending, load, file, runApproved, hookCheck, sha, auto, TBL };

if (require.main === module) {
  const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, '..', '..'); const orchDir = path.join(root, '.vibe', 'orch');
  const [cmd, id, ...rest] = process.argv.slice(2);
  const show = r => `${r.id} · ${r.status} · ${r.at} · ${r.file || '명령 안 SQL'} · 문장 ${r.n}건 · ${r.ids.slice(0, 10).join(', ')}${r.by ? ` · 요청 ${r.by}` : ''}`;
  if (!cmd || cmd === 'list') { const a = load(orchDir).filter(r => cmd === 'list' && id === 'all' ? true : r.status === 'pending'); console.log(a.length ? a.map(show).join('\n') : '확인 대기 0건'); process.exit(0); }
  if (['approve', 'deny', 'run'].includes(cmd) && auto()) { console.error('VM 자동 세션(VIBE_ORCH, VIBE_HARNESS)에서는 승인, 거부, 실행을 하지 않습니다. 사용자가 VM 팝업 또는 사람이 쓰는 창에서 합니다.'); process.exit(3); }
  const r0 = load(orchDir).find(r => r.id === id); if (!r0) { console.error(`요청 ${id || '(ID 없음)'} 없음`); process.exit(2); }
  if (cmd === 'show') { console.log(JSON.stringify(r0, null, 2)); process.exit(0); }
  if (cmd === 'approve') { const r = approve(orchDir, id, rest.join(' ') || '사용자(명령)'); console.log(`승인 ${show(r)} · 24시간 안 같은 내용만 통과`); process.exit(0); }
  if (cmd === 'deny') { const r = deny(orchDir, id, '사용자(명령)', rest.join(' ')); console.log(`거부 ${show(r)}`); process.exit(0); }
  if (cmd === 'run') { (r0.status === 'pending' ? Promise.resolve(approve(orchDir, id, '사용자(명령)')) : Promise.resolve()).then(() => runApproved(orchDir, id, '사용자(명령)')).then(x => { console.log(x.ok ? `실행 끝 exit 0 · 기록 ${x.log}` : `실행 안 됨 또는 실패: ${x.why || `exit ${x.code} · 기록 ${x.log}`}`); process.exit(x.ok ? 0 : 1); }); }
  else { console.error('사용법: node msg-guard.js [list [all] | show <id> | approve <id> | deny <id> [이유] | run <id>]'); process.exit(2); }
}
