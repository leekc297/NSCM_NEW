// role-pm-resplit 스킬 시험. 실행: node tools/Role/pm/skills/role-pm-resplit/resplit_check.test.js
// 1) SKILL.md 머리 2) orch-roles.js 줄 값 3) 근거 경로 존재 4) 2026-12-09 PM 점검 16건 배정 대조. DB 안 씀, 읽기만 함.
'use strict';
const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0; const bad = [];
function ok(name, cond, why) { if (cond) pass++; else { fail++; bad.push(`${name}${why ? ` : ${why}` : ''}`); } }

// 1) SKILL.md 머리
const SK = fs.readFileSync(path.join(__dirname, 'SKILL.md'), 'utf8');
const head = (SK.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
ok('머리 name', /^name: role-pm-resplit$/m.test(head));
ok('머리 description', /^description: \S/m.test(head));

// 2) orch-roles.js 줄 값
const SRC = 'tools/VibeManager/orch-roles.js'; const L = rd(SRC).split(/\r?\n/); const at = n => L[n - 1] || '';
ok(':16 ROLES 시작', at(16).includes('const ROLES = ['));
ok(':36 ROLES 끝', at(36).trim() === '];');
const WRITE = { consultant: [18, ['Doc/VMO_ROLES/', 'Doc/']], pm: [21, ['Doc/VMO_ROLES/pm/']],
  dba: [23, ['_apply_corporate/', 'Doc/_analysis/', 'Doc/PERF_점검/', 'Doc/VMO_ROLES/dba/']],
  dbeng: [25, ['_apply_corporate/', 'Doc/_batch/', 'Doc/VMO_ROLES/dbeng/']], security: [28, ['Doc/VMO_ROLES/security/']],
  solution: [30, ['nscm-fe/packages/foundation/', 'nscm-fe/packages/shared/', 'nscm-be/', 'Doc/VMO_ROLES/solution/']],
  fe: [32, ['nscm-fe/features/', 'nscm-fe/apps/web/', 'Doc/VMO_ROLES/fe/']],
  '4gl': [35, ['GSCM/_asis_local/', 'GSCM/tools/AsisLocal/', 'GSCM/_build_logs/', 'Doc/VMO_ROLES/4gl/']] };
for (const [k, [n, w]] of Object.entries(WRITE)) {
  const kl = L.findIndex(s => s.includes(`{ k: '${k}'`)) + 1;
  ok(`역할 ${k} 키 줄`, kl === n || kl === n - 1, `키 줄 ${kl}`);
  const m = at(n).match(/write: (\[[^\]]*\])/); let got = null; try { got = m ? JSON.parse(m[1].replace(/'/g, '"')) : null; } catch { got = null; }
  ok(`역할 ${k} :${n} write`, JSON.stringify(got) === JSON.stringify(w), JSON.stringify(got));
  const row = SK.split(/\r?\n/).find(s => s.startsWith(`| ${k} | :${n} |`));
  ok(`SKILL 표 ${k}`, !!row && row.split('|')[3].trim() === w.join(', '), row);
}
ok('역할 8개', L.slice(15, 36).filter(s => /\{ k: '/.test(s)).length === 8);
const LINE = [[190, '역할 스킬 게시'], [191, 'function publishSkills(k)'], [192, 'startsWith(`role-${k}-`)'], [195, "'SKILL.md'))) continue"],
  [196, '.equals(buf)'], [200, '}'], [237, "t.from === 'pm' && t.parent ? ['pm']"], [238, '/^\\.vibe\\//i'], [238, '`tools/role/${o}/`'],
  [238, '`.claude/skills/role-${o}-`'], [239, 'publishSkills(o)'], [240, 'const ok = !!(res && res.ok) && !!(out && out.done !== false);'],
  [242, "status: ok ? 'done' : 'fail'"], [243, "if (ok && t.from === 'self-cap' && /^cap:/.test(t.ref))"], [243, 'capAdd(k,'],
  [272, 'function syncPm()'], [275, '/^(done|fail|stop|hold|lost)$/'], [276, "okN === ss.length ? 'done' : 'fail'"],
  [277, "t.status === 'done' && t.from === 'self-cap'"], [278, "capAdd('pm',"], [325, "'caps.json'"], [327, 'function capAdd(k, it)']];
for (const [n, s] of LINE) ok(`:${n} ${s}`, at(n).includes(s), at(n).slice(0, 120));

// 3) SKILL.md 에 적힌 :줄 이 원문 범위 안, 근거 경로 존재
const refs = [...SK.matchAll(/:(\d+)(?:-(\d+))?/g)].map(m => [+m[1], +(m[2] || m[1])]).filter(([a]) => a > 0);
ok('SKILL 줄 참조 있음', refs.length >= 10, String(refs.length));
for (const [a, b] of refs) ok(`줄 ${a}-${b} 범위`, a <= b && b <= L.length);
const PATHS = [SRC, 'Doc/verify/_TWO_SCREENS_DECISIONS.md', 'tools/DbConn/golden.py', '.claude/settings.json', '.claude/hooks',
  'tools/Role/pm/role_tasks_scan.js', '.vibe/orch/roles/pm/tasks.json', '.vibe/orch/roles/pm/scan.json', 'tools/VibeManager/orch-improve.js',
  'tools/VibeManager/orch-selfcheck.js', 'tools/VibeManager/orch-vision.js', 'tools/VibeManager/orch-dict.js', 'Doc/verify/SCP0007/fixlist.csv'];
for (const p of PATHS) ok(`경로 ${p}`, fs.existsSync(path.join(ROOT, p)));
for (const p of [...SK.matchAll(/`((?:tools|Doc|\.claude|\.vibe)\/[^`<*]+?)`/g)].map(m => m[1].replace(/\(.*$/, ''))) ok(`SKILL 경로 ${p}`, fs.existsSync(path.join(ROOT, p)), '없음');

// 4) 16건 배정 = 스킬 규칙으로 계산 → PM findings 와 대조
const T = JSON.parse(rd('.vibe/orch/roles/pm/tasks.json')); const TA = Array.isArray(T) ? T : (T.tasks || Object.values(T));
const task = id => TA.find(x => x.id === `RT20261209_030232_${id}`) || { text: '', result: '' };
const scan = JSON.parse(rd('.vibe/orch/roles/pm/scan.json'));
ok('scan 묶음 3건', ['skill-write-denied:caps-missing', 'outside-scope-no-handoff', 'user-step-as-fail'].every(s => scan.keys[`pm:resplit:${s}`]));
ok('scan 10/3/3', /스킬 파일 쓰기 거부 10건, 쓰기 범위 밖 3건, 사용자 조치 필요 3건/.test(scan.lastWhy));
const wr = Object.fromEntries(Object.entries(WRITE).map(([k, v]) => [k, v[1]]));
const PERM = /bypassPermissions|permissionMode|allowSession|\.claude\/settings|\.claude\/hooks/;
function assign(it) {
  if (it.kind === 'skill') { const own = it.tool ? it.tool.split('/')[2] : it.role; return [`${own}:tools/Role/${own}/skills/role-${own}-${it.topic}/SKILL.md`]; }
  if (it.kind === 'outside') { if (PERM.test(it.evidence)) return ['사용자 승인'];
    return [...new Set(it.targets.map(p => { const k = Object.keys(wr).filter(r => r !== 'pm').find(r => wr[r].some(w => p.startsWith(w))); return k || 'VMO 개선안'; }))].sort(); }
  return [`${it.role}:역할 몫 done`, 'consultant:결정 목록'];
}
const sk = (id, role, topic, tool) => ({ src: 'pm_4', id, kind: 'skill', role, topic, tool });
const ITEMS = [sk('4gl_25', '4gl', 'asis-build'), sk('4gl_26', '4gl', 'asis-local'), sk('consultant_4', 'consultant', 'doc-drift'),
  sk('consultant_9', 'consultant', 'role-task-scan', 'tools/Role/pm/role_tasks_scan.js'), sk('dbeng_7', 'dbeng', 'batch-orphan'),
  sk('dbeng_8', 'dbeng', 'batch-log-runs'), sk('fe_21', 'fe', 'fe-backlog'), sk('fe_22', 'fe', 'fe-guide'), sk('security_18', 'security', 'api-authz'),
  sk('solution_14', 'solution', 'forbidden-scan'),
  { src: 'pm_5', id: 'consultant_3', kind: 'outside', targets: ['tools/VibeManager/orch-vision.js', 'tools/VibeManager/orch-dict.js'] },
  { src: 'pm_5', id: 'security_16', kind: 'outside', targets: ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/orch-selfcheck.js'] },
  { src: 'pm_5', id: 'dba_10', kind: 'outside', targets: ['tools/DbConn/golden.py', 'Doc/verify/SCP0007/fixlist.csv'] },
  { src: 'pm_6', id: '4gl_23', kind: 'user', role: '4gl' }, { src: 'pm_6', id: 'fe_19', kind: 'user', role: 'fe' }, { src: 'pm_6', id: 'solution_11', kind: 'user', role: 'solution' }];
// findings 쪽 배정: 각 PM 작업 문구의 '다시 나눌 일' 원문에서 읽음
const f4 = task('pm_4').text, f5 = task('pm_5').text, f6 = task('pm_6').text;
const dist = Object.fromEntries([...(f4.match(/역할별 1건씩 9건\(([^)]*)\)/) || ['', ''])[1].matchAll(/(\w+) (\d+)/g)].map(m => [m[1], +m[2]]));
ok('pm_4 나눌 일 분포 읽음', Object.keys(dist).length === 6, JSON.stringify(dist));
const pmSkill = /pm role-task-scan 스킬은 PM 쓰기 범위 tools\/Role\/pm\/skills\/ 에 씀/.test(f4);
function expected(it) {
  const t = it.src === 'pm_4' ? f4 : it.src === 'pm_5' ? f5 : f6; it.evidence = (t.match(new RegExp(`${it.id}\\([^)]*\\)[\\s\\S]*?(?=\\. |$)`)) || [''])[0];
  if (!t.includes(it.id)) return null;
  if (it.src === 'pm_4') { const own = it.topic === 'role-task-scan' ? (pmSkill ? 'pm' : null) : it.role; return own ? [`${own}:tools/Role/${own}/skills/role-${own}-${it.topic}/SKILL.md`] : null; }
  if (it.src === 'pm_5') {
    if (it.id === 'security_16') return /security_16 은 .*?사용자 승인 대상/.test(f5) ? ['사용자 승인'] : null;
    if (it.id === 'dba_10') return /fixlist\.csv 행은 Doc\/ 쓰기 범위가 있는 consultant[^.]*golden\.py 는 VMO 개선안/.test(f5) ? ['VMO 개선안', 'consultant'].sort() : null;
    return /3건을 VMO 개선안으로 넘김/.test(f5) ? ['VMO 개선안'] : null;
  }
  return /역할 몫\(완료\)과 사용자 몫\(결정 목록/.test(f6) && /결정 목록 Doc\/verify\/ 쓰기 권한은 consultant 만/.test(task('pm_6').result) ? [`${it.role}:역할 몫 done`, 'consultant:결정 목록'] : null;
}
let same = 0; const cnt = {};
for (const it of ITEMS) {
  const e = expected(it); const g = assign(it); const eq = !!e && JSON.stringify(e) === JSON.stringify(g); if (eq) same++;
  ok(`배정 ${it.src} ${it.id}`, eq, `스킬 ${JSON.stringify(g)} / findings ${JSON.stringify(e)}`);
  if (it.src === 'pm_4' && g[0].split(':')[0] !== 'pm') { const r = g[0].split(':')[0]; cnt[r] = (cnt[r] || 0) + 1; }
}
ok('pm_4 9건 분포 일치', JSON.stringify(Object.entries(cnt).sort()) === JSON.stringify(Object.entries(dist).sort()), JSON.stringify(cnt));
ok('16건', ITEMS.length === 16 && ITEMS.filter(x => x.src === 'pm_4').length === 10 && ITEMS.filter(x => x.src === 'pm_5').length === 3 && ITEMS.filter(x => x.src === 'pm_6').length === 3);

console.log(`배정 일치 ${same}/${ITEMS.length}`);
for (const b of bad) console.log(`FAIL ${b}`);
console.log(`${fail ? 'FAIL' : 'PASS'} ${pass}/${pass + fail}`);
process.exitCode = fail ? 1 : 0;
