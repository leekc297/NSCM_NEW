// 역할 실패 작업 원인 분류(2026-12-09, RT20261209_030637_consultant_28)
// 사용: role_tasks_scan.js --causes 가 불러 씀. 단독: node tools/Role/pm/fail_cause.js [루트]
// 판정 순서(고정, 1건 1원인): skill-write-denied → outside-scope → user-step → other
//   skill-write-denied = changed, files, outside 에 .claude/skills/ 경로가 있고
//                        (result, log 에 쓰기 권한 거부, 승인 대기 문구 | outside 에 .claude/skills/ | self-cap 인데 caps.json 에 topic 없음)
//   outside-scope      = result, log 에 '범위 밖' | outside 비어 있지 않음 | files 중 어느 역할 write 에도 없는 파일
//   user-step          = result, log 에 승인, DB MODE, 미측정, 사용자 판정
//   other              = 나머지
// 근거: tools/VibeManager/orch-roles.js :16-36 ROLES write, :69 harness orch.roles.<역할>.write 덮어쓰기,
//       :238 outside 계산(.vibe/, tools/Role/<역할>/, .claude/skills/role-<역할>- 는 범위 안), :324-326 CAPS_BUILTIN, caps.json
'use strict';
const fs = require('fs');
const path = require('path');

const CAUSES = ['skill-write-denied', 'outside-scope', 'user-step', 'other'];
const RX = {
  skillPath: /(^|\/)\.claude\/skills\//i,
  deny: /쓰기 ?권한 ?거부|권한 ?거부|권한 ?승인 ?대기|쓰기 ?승인|복사 ?승인|permission ?denied/i,
  outside: /범위 ?밖/,
  user: /승인|DB ?MODE|미측정|사용자 ?(재)?판정|사람 ?확인/i,
  draftText: /(?:Doc|tools)\/[^\s,()'"`]+?\.md/g,
};
const slash = s => String(s || '').replace(/\\/g, '/').replace(/^\.\//, '');
const readJson = (f, d) => { try { const s = fs.readFileSync(f, 'utf8'); return JSON.parse(s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s); } catch { return d; } };
const arr = v => (Array.isArray(v) ? v.map(slash).filter(Boolean) : []);

/** 역할 정의. orch-roles.js ROLES(저장소 → 이 도구 옆 저장소 순서) + harness orch.roles.<k>.write 덮어쓰기(:69) */
function loadRoles(root) {
  let mod = null;
  for (const f of [path.join(root, 'tools', 'VibeManager', 'orch-roles.js'), path.join(__dirname, '..', '..', 'VibeManager', 'orch-roles.js')]) {
    if (!fs.existsSync(f)) continue; try { mod = require(f); break; } catch { mod = null; }
  }
  const base = mod && Array.isArray(mod.ROLES) ? mod.ROLES : [];
  const h = readJson(path.join(root, 'tools', 'Harness', 'harness.json'), {}) || {};
  const ov = h.orch && h.orch.roles && typeof h.orch.roles === 'object' ? h.orch.roles : {};
  const roles = base.map(r => { const o = ov[r.k] || {}; return { k: r.k, write: (Array.isArray(o.write) && o.write.length ? o.write : r.write || []).map(slash) }; });
  return { roles, capsBuiltin: (mod && mod.CAPS_BUILTIN) || {} };
}

/** 파일이 어느 역할 쓰기 범위에 드는지. 드는 역할 키 목록(.vibe/ 는 ['*']) */
function ownersOf(file, roles) {
  const l = slash(file).toLowerCase(); if (/^\.vibe\//.test(l)) return ['*'];
  return roles.filter(r => r.write.some(p => l.startsWith(slash(p).toLowerCase())) || l.startsWith(`tools/role/${r.k}/`) || l.startsWith(`.claude/skills/role-${r.k}-`)).map(r => r.k);
}

function capTopics(root, k, capsBuiltin) {
  const l = readJson(path.join(root, '.vibe', 'orch', 'roles', k, 'caps.json'), {}) || {};
  const own = Array.isArray(l.items) ? l.items : []; const b = capsBuiltin[k] || [];
  return new Set(b.concat(own).filter(x => x && x.topic).map(x => String(x.topic)));
}

/** 초안 경로: changed, files 중 .claude/ 밖 SKILL md + 글에 적힌 SKILL md(있는 파일만) + 역할 스킬 자리(있으면) */
function draftsOf(t, text, root, topic) {
  const out = new Set();
  for (const f of arr(t.changed).concat(arr(t.files))) if (/skill/i.test(f) && /\.md$/i.test(f) && !/^\.claude\//i.test(f)) out.add(f);
  for (const m of text.match(RX.draftText) || []) { const f = slash(m); if (/skill/i.test(f) && fs.existsSync(path.join(root, f))) out.add(f); }
  if (topic) { const f = `tools/Role/${t.role || t._role}/skills/role-${t.role || t._role}-${topic}/SKILL.md`; if (fs.existsSync(path.join(root, f))) out.add(f); }
  return [...out];
}

/** fail 1건 판정. 반환 { cause, target, why, draft } */
function judge(t, ctx) {
  const role = t.role || t._role || '';
  const log = Array.isArray(t.log) ? t.log.map(String).join('\n') : String(t.log || '');
  const text = `${t.result || ''}\n${log}`;
  const changed = arr(t.changed); const files = arr(t.files); const outside = arr(t.outside);
  const paths = [...new Set(changed.concat(files, outside))];
  const m = /^cap:[^:]+:(.+)$/.exec(String(t.ref || '')); const topic = t.from === 'self-cap' && m ? m[1] : '';
  // 1) skill-write-denied
  if (paths.some(p => RX.skillPath.test(p))) {
    const why = RX.deny.test(text) ? '쓰기 권한 거부 문구' : outside.some(p => RX.skillPath.test(p)) ? 'outside 에 .claude/skills' : (topic && !capTopics(ctx.root, role, ctx.capsBuiltin).has(topic)) ? `self-cap topic ${topic} caps.json 에 없음` : '';
    if (why) return { cause: 'skill-write-denied', target: 'vmo', why, draft: draftsOf(t, text, ctx.root, topic) };
  }
  // 2) outside-scope
  const noOwner = files.filter(f => !ownersOf(f, ctx.roles).length);
  const outWhy = RX.outside.test(text) ? "'범위 밖' 문구" : outside.length ? `outside ${outside.length}건` : noOwner.length ? `역할 write 밖 파일 ${noOwner.length}건` : '';
  if (outWhy) {
    const miss = outside.length ? outside : noOwner.length ? noOwner : files.filter(f => !ownersOf(f, ctx.roles).includes(role));
    // 맡을 곳: 고칠 파일 전부를 쓰기 범위로 가진 다른 역할(첫째) → 없으면 vmo(tools/VibeManager 등 VM 소스)
    const cand = ctx.roles.map(r => r.k).filter(k => k !== role && miss.length && miss.every(f => ownersOf(f, ctx.roles).includes(k)));
    return { cause: 'outside-scope', target: cand[0] || 'vmo', why: outWhy, draft: [] };
  }
  // 3) user-step
  const um = RX.user.exec(text);
  if (um) return { cause: 'user-step', target: 'user', why: `'${um[0]}' 문구`, draft: [] };
  // 4) other
  return { cause: 'other', target: role || 'vmo', why: '해당 문구, 경로 없음', draft: [] };
}

/** by = { 역할: tasks[] }. 반환 { causes:[{cause, ids, roles, draft, target, count}], items:[{id, role, cause, target, why}] } */
function classify(by, opt) {
  const root = (opt && opt.root) || process.cwd();
  const lr = opt && opt.roles ? { roles: opt.roles, capsBuiltin: opt.capsBuiltin || {} } : loadRoles(root);
  const ctx = { root, roles: lr.roles, capsBuiltin: lr.capsBuiltin };
  const items = []; const g = new Map();
  for (const [k, a] of Object.entries(by || {})) for (const t of (Array.isArray(a) ? a : [])) {
    if (!t || t.status !== 'fail') continue;
    const x = Object.assign({ _role: k }, t); const j = judge(x, ctx); const role = x.role || k;
    items.push({ id: x.id, role, cause: j.cause, target: j.target, why: j.why });
    const key = `${j.cause}\t${j.target}`;
    if (!g.has(key)) g.set(key, { cause: j.cause, ids: [], roles: [], draft: [], target: j.target, count: 0 });
    const e = g.get(key); e.ids.push(x.id); e.count++; if (!e.roles.includes(role)) e.roles.push(role); for (const d of j.draft) if (!e.draft.includes(d)) e.draft.push(d);
  }
  const causes = [...g.values()].sort((a, b) => CAUSES.indexOf(a.cause) - CAUSES.indexOf(b.cause) || a.target.localeCompare(b.target));
  const causeCount = Object.fromEntries(CAUSES.map(c => [c, items.filter(i => i.cause === c).length]));
  return { causes, causeCount, items };
}

if (require.main === module) {
  const root = path.resolve(process.argv[2] || process.cwd());
  let out;
  try { const scan = require('./role_tasks_scan'); out = classify(scan.loadAll(root), { root }); }
  catch (e) { out = { error: String((e && e.message) || e), causes: [], causeCount: {}, items: [] }; }
  process.stdout.write(JSON.stringify(out, null, 1) + '\n');
  process.exitCode = 0;
}
module.exports = { classify, judge, loadRoles, ownersOf, CAUSES, RX };
