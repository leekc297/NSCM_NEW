// 2026-12-08 VMO 역할 담당자 스킬(사용자 지시 2026-12-08 '각각의 역할별 필요한 skill 을 자발적으로 축적 · 필요하면 git 에서 필요한 skill 을 다운받아서 사용')
//   플랜 Doc/VMO_ROLES_PLAN_20261208.md R6, R7
//   R6 축적: 역할별 원장 .vibe/orch/roles/<역할>/skills.json
//      have = { 이름: { source, at, uses, lastUse, tasks[] } } · need = [{ text, n, tasks[], lesson, at }] · cand = [{ name, pkg, source, installs, status, at, why }]
//      작업 결과의 skills_used → noteUse, need_skills → noteNeed. 같은 지식이 2번 이상 필요하면 담당자가 .claude/skills/role-<역할>-<주제>/SKILL.md 로 정리(promptNote 지시)
//   R7 git 받기: need 가 2번 이상 쌓인 항목을 'npx -y skills find <낱말>' 로 찾고(역할마다 1시간 1번), 허용 출처면 'npx -y skills add <출처>@<스킬> -g -y' 로 설치
//      허용 출처 = orch.roleSkillSources(기본 아래 SOURCES) + ~/.agents/.skill-lock.json 에 이미 있는 출처(사용자가 전에 설치한 출처). 그 밖 출처 = status approve(역할 창 승인 팝업)
//      설치 뒤 스킬 폴더의 스크립트 파일(.sh .ps1 .py .js .cmd .bat) 목록을 원장 files 에 남김
//   AI 호출 없음. 끄기 = harness.json orch.roleSkillAuto false(찾기, 설치만 멈춤, 원장 기록은 계속)
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }
const SOURCES = ['anthropics/skills', 'vercel-labs/agent-skills', 'vercel-labs/skills', 'obra/superpowers', 'dotnet/skills', 'microsoft/skills'];
const DEF = { roleSkillAuto: true, roleSkillNeedMin: 2, roleSkillFindMin: 60 };
let getPaths = null; let opts = {};
const P = () => getPaths();
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => { const d = new Date(ms || Date.now()); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.t', JSON.stringify(v, null, 1), 'utf8'); fs.renameSync(f + '.t', f); } catch (e) { errlog.note('orch-skills', 'write', e); } };
const home = () => opts.home || os.homedir();
const ledF = k => path.join(P().vibeDir, 'orch', 'roles', k, 'skills.json');
function cfg() { let h = {}; try { h = require('./vibe-ctx').readHarnessOf(P()) || {}; } catch { h = {}; } return Object.assign({}, DEF, h.orch || {}); }
function led(k) { const l = readJson(ledF(k), {}) || {}; return { have: l.have || {}, need: Array.isArray(l.need) ? l.need : [], cand: Array.isArray(l.cand) ? l.cand : [], lastFind: l.lastFind || 0 }; }
function save(k, l) { l.need = l.need.slice(-100); l.cand = l.cand.slice(-60); writeJson(ledF(k), l); }
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 120);

/** 설치 확인: ~/.claude/skills, <저장소>/.claude/skills, ~/.agents/skills, ~/.claude/plugins 아래 skills/<이름>/SKILL.md */
let plugC = { ms: 0, names: new Set() };
function pluginNames() {
  if (Date.now() - plugC.ms < 600000) return plugC.names; const names = new Set();
  const walk = (d, depth) => { if (depth > 6) return; let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { if (!e.isDirectory()) continue; const sub = path.join(d, e.name); if (path.basename(d) === 'skills') { if (fs.existsSync(path.join(sub, 'SKILL.md'))) names.add(e.name); } else walk(sub, depth + 1); } };
  walk(path.join(home(), '.claude', 'plugins'), 0); plugC = { ms: Date.now(), names }; return names;
}
function skillDir(name) {
  const n = String(name || '').split(':').pop(); if (!n || /[\\/]/.test(n)) return '';
  for (const d of [path.join(home(), '.claude', 'skills', n), path.join((P() && P().root) || '', '.claude', 'skills', n), path.join(home(), '.agents', 'skills', n)]) { try { if (fs.existsSync(path.join(d, 'SKILL.md'))) return d; } catch { /* 없음 */ } }
  return '';
}
// Claude Code 기본 제공 스킬(폴더 없음). 2026-12-08 Security Specialist 시작 스킬 security-review 가 '설치 안 됨' 으로 보이던 것
const BUILTIN = new Set(['security-review', 'code-review', 'simplify', 'init']);
// 2026-12-17 개선안 20261217071504_SELF: 역할 자체 스킬 위치 = tools/Role/<역할>/skills/role-<역할>-*(.claude/skills 로 복사하지 않음, 개선안 20261216042709_INC). 그 폴더에 SKILL.md 가 있으면 설치된 것으로 봄
const roleSkillsDir = k => path.join((P() && P().root) || '', 'tools', 'Role', String(k || ''), 'skills');
function roleSkillDir(name) { const m = /^role-([A-Za-z0-9_]+)-[A-Za-z0-9_.-]+/.exec(String(name || '')); if (!m) return ''; const n = m[0]; /* 원장 이름 뒤 덧붙인 글(예 'role-4gl-asis-local(SKILL.md Read)')은 빼고 스킬 이름만 봄 */ const d = path.join(roleSkillsDir(m[1]), n); try { return fs.existsSync(path.join(d, 'SKILL.md')) ? d : ''; } catch { return ''; } }
const installed = name => BUILTIN.has(String(name || '')) || !!skillDir(name) || !!roleSkillDir(name) || pluginNames().has(String(name || '').split(':').pop());
/** 저장소 안 역할 스킬(tools/Role/<역할>/skills/role-<역할>-*) */
function roleOwn(k) { const d = roleSkillsDir(k); let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } return es.filter(e => e.isDirectory() && e.name.startsWith(`role-${k}-`) && fs.existsSync(path.join(d, e.name, 'SKILL.md'))).map(e => e.name).sort(); }

/** 역할 스킬 목록(시작 스킬 + 원장 + 역할 자체 스킬). [{ name, installed, uses, lastUse, source, own }] */
function list(k, seed) {
  const l = led(k); const names = []; const add = n => { if (n && !names.includes(n)) names.push(n); };
  (seed || []).forEach(add); Object.keys(l.have).forEach(add); roleOwn(k).forEach(add);
  return names.map(n => { const h = l.have[n] || {}; return { name: n, installed: installed(n), uses: h.uses || 0, lastUse: h.lastUse || '', source: h.source || (n.startsWith(`role-${k}-`) ? 'project' : ''), own: n.startsWith(`role-${k}-`) }; });
}
function pending(k) { return led(k).cand.filter(c => c.status === 'approve'); }
/** 지시문 줄: 설치된 스킬, 역할 자체 스킬 정리 규칙 */
function promptNote(k, seed) {
  const L = list(k, seed); const ok = L.filter(x => x.installed).map(x => x.name); const miss = L.filter(x => !x.installed).map(x => x.name);
  return [`쓸 수 있는 스킬: ${ok.join(', ') || '없음'} (Skill 도구로 불러 씀)${miss.length ? ` · 설치 안 됨: ${miss.join(', ')}` : ''}`,
    `같은 지식이 이 역할 작업에서 2번 이상 필요했으면 tools/Role/${k}/skills/role-${k}-<주제>/SKILL.md 로 정리함(머리 name, description, 근거 파일 경로, 이 저장소에서 확인한 사실만). .claude/ 는 직접 쓰지 않음. 부족했던 지식은 결과 JSON need_skills 에 적음.`].join('\n');
}
function noteUse(k, names, taskId) {
  const l = led(k); let n = 0;
  for (const raw of (Array.isArray(names) ? names : []).slice(0, 20)) { const nm = String(raw || '').trim(); if (!nm || nm.length > 80) continue; const h = l.have[nm] || { source: installed(nm) ? 'installed' : '', at: nowLocal(), uses: 0, tasks: [] }; h.uses = (h.uses || 0) + 1; h.lastUse = nowLocal(); h.tasks = (h.tasks || []).concat([taskId]).slice(-10); l.have[nm] = h; n++; }
  if (n) save(k, l); return n;
}
function noteNeed(k, items, taskId, lesson) {
  const l = led(k); let n = 0;
  for (const raw of (Array.isArray(items) ? items : []).slice(0, 10)) { const t = String(raw || '').trim(); if (!t) continue; const key = norm(t); let x = l.need.find(z => norm(z.text) === key);
    if (!x) { x = { text: t.slice(0, 200), n: 0, tasks: [], at: nowLocal() }; l.need.push(x); } if (!x.tasks.includes(taskId)) { x.n++; x.tasks = x.tasks.concat([taskId]).slice(-10); } if (lesson) x.lesson = String(lesson).slice(0, 300); x.lastAt = nowLocal(); n++; }
  if (n) save(k, l); return n;
}

// ── R7 git 받기 ──
function lockSources() { const j = readJson(path.join(home(), '.agents', '.skill-lock.json'), {}) || {}; const out = new Set(); for (const v of Object.values(j.skills || {})) if (v && v.source) out.add(String(v.source).toLowerCase()); return [...out]; }
function allowed() { const c = cfg(); const base = Array.isArray(c.roleSkillSources) ? c.roleSkillSources : SOURCES; return [...new Set(base.map(s => String(s).toLowerCase()).concat(lockSources()))]; }
const isAllowed = src => allowed().includes(String(src || '').toLowerCase());
function execOf() {
  if (opts.exec) return opts.exec;
  return (args, ms) => new Promise(resolve => { const cp = require('./proc-registry').cp('orch-skills'); let out = ''; let child;
    try { child = cp.spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['-y', 'skills', ...args], { cwd: home(), shell: process.platform === 'win32', env: Object.assign({}, process.env, { NO_COLOR: '1', CI: '1' }) }); } catch (e) { return resolve({ code: -1, out: String(e.message || e) }); }
    const tm = setTimeout(() => { try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F']); } catch { } }, ms || 120000);
    child.stdout.on('data', d => { out += d.toString('utf8'); }); child.stderr.on('data', d => { out += d.toString('utf8'); }); child.on('error', e => { out += String(e.message || e); });
    child.on('close', code => { clearTimeout(tm); resolve({ code, out: out.replace(/\x1b\[[0-9;]*m/g, '').slice(-20000) }); }); });
}
/** npx skills find 출력에서 '<출처>@<스킬>' 과 설치 수를 뽑음 */
function parseFind(out) {
  const res = []; for (const ln of String(out || '').split(/\r?\n/)) { if (/[<>]|npx skills|owner\/repo@skill/i.test(ln)) continue; /* 안내 줄(npx skills add <owner/repo@skill>) 제외 */ const m =/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)@([A-Za-z0-9_.:-]+)/.exec(ln); if (!m) continue; const ins = /([\d.,]+\s*[KkMm]?)\s+installs?/.exec(ln);
    if (!res.some(r => r.pkg === `${m[1]}@${m[2]}`)) res.push({ source: m[1], name: m[2], pkg: `${m[1]}@${m[2]}`, installs: ins ? ins[1].replace(/\s/g, '') : '' }); }
  return res.slice(0, 10);
}
/** 낱말로 찾기. 반환 후보 목록(원장 cand 에 found 로 남김) */
async function search(k, query) {
  const q = String(query || '').replace(/[^\w\s가-힣.+#-]/g, ' ').trim().split(/\s+/).slice(0, 5).join(' '); if (!q) return [];
  const r = await execOf()(['find', ...q.split(' ')], 90000); const found = parseFind(r.out); const l = led(k); l.lastFind = Date.now();
  for (const f of found) { if (installed(f.name) || l.cand.some(c => c.pkg === f.pkg)) continue; l.cand.push(Object.assign({}, f, { status: 'found', at: nowLocal(), why: q })); }
  save(k, l); return found;
}
function scriptsOf(name) { const d = skillDir(name); if (!d) return []; const out = []; const walk = (x, depth) => { if (depth > 4 || out.length > 50) return; let es = []; try { es = fs.readdirSync(x, { withFileTypes: true }); } catch { return; } for (const e of es) { const f = path.join(x, e.name); if (e.isDirectory()) walk(f, depth + 1); else if (/\.(sh|ps1|py|js|cmd|bat|mjs|cjs)$/i.test(e.name)) out.push(path.relative(d, f).split(path.sep).join('/')); } }; walk(d, 0); return out; }
/** 설치. 허용 출처 또는 approved = 설치, 그 밖 = status approve 로 두고 false */
async function install(k, pkg, o) {
  o = o || {}; const l = led(k); let c = l.cand.find(x => x.pkg === pkg); const m = /^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)@([A-Za-z0-9_.:-]+)$/.exec(String(pkg || ''));
  if (!m) return { error: '형식 <출처>@<스킬> 아님' };
  if (!c) { c = { source: m[1], name: m[2], pkg, installs: '', status: 'found', at: nowLocal(), why: o.why || '' }; l.cand.push(c); }
  if (!isAllowed(c.source) && !o.approved) { c.status = 'approve'; c.why = c.why || '허용 출처 밖'; save(k, l); return { approve: true }; }
  c.status = 'installing'; save(k, l);
  const r = await execOf()(['add', pkg, '-g', '-y'], 180000); const l2 = led(k); const c2 = l2.cand.find(x => x.pkg === pkg) || c;
  const ok = installed(c.name); c2.status = ok ? 'installed' : 'fail'; c2.result = ok ? '' : String(r.out || '').trim().split(/\r?\n/).slice(-3).join(' ').slice(0, 300); c2.doneAt = nowLocal(); c2.by = o.approved ? '사용자 승인' : '허용 출처';
  if (ok) { c2.files = scriptsOf(c.name); l2.have[c.name] = Object.assign(l2.have[c.name] || { uses: 0, tasks: [] }, { source: c.source, at: nowLocal(), files: c2.files }); }
  save(k, l2); return { ok, out: c2.result };
}
function reject(k, pkg) { const l = led(k); const c = l.cand.find(x => x.pkg === pkg); if (!c) return false; c.status = 'rejected'; c.doneAt = nowLocal(); save(k, l); return true; }
/** 쌓인 부족 지식 → 찾기 → 허용 출처 자동 설치(역할마다 roleSkillFindMin 분에 1번) */
async function discover(k) {
  const c = cfg(); if (c.roleSkillAuto === false) return { skipped: '꺼짐' }; const l = led(k);
  if (Date.now() - (l.lastFind || 0) < Number(c.roleSkillFindMin || 60) * 60000) return { skipped: '주기 전' };
  const x = l.need.filter(z => z.n >= Number(c.roleSkillNeedMin || 2) && !z.searched).sort((a, b) => b.n - a.n)[0]; if (!x) return { skipped: '대상 없음' };
  x.searched = nowLocal(); save(k, l); const found = await search(k, x.text); const top = found.find(f => !installed(f.name) && isAllowed(f.source)) || found.find(f => !installed(f.name)); // 허용 출처 먼저
  if (!top) return { found: 0 }; const r = await install(k, top.pkg, { why: x.text }); return Object.assign({ found: found.length, pkg: top.pkg }, r);
}
function init(o) { opts = o || {}; getPaths = o.paths; }
module.exports = { SOURCES, init, list, pending, promptNote, noteUse, noteNeed, search, install, reject, discover, parseFind, allowed, isAllowed, installed, roleOwn, led };
