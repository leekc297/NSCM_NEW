'use strict';
// 개선안 20261216042709_INC 시험: 역할 스킬(tools/Role/<역할>/skills/role-<역할>-*)을 .claude/skills 로 복사하지 않고 Role 프롬프트에 SKILL.md 경로를 넣음
//   사용: node test/t_orch_roles_skills.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vm-roleskill-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', orch: {} }));
const sk = (k, name, body) => { const d = path.join(root, 'tools', 'Role', k, 'skills', name); fs.mkdirSync(d, { recursive: true }); if (body !== null) fs.writeFileSync(path.join(d, 'SKILL.md'), body); };
sk('dba', 'role-dba-b', '# b'); sk('dba', 'role-dba-a', '# a'); sk('dba', 'role-dba-empty', null); sk('dba', 'other-x', '# x'); sk('fe', 'role-fe-g', '# g');
const R = require(path.join(dir, 'orch-roles'));
const mods = { 'orch-skills': { promptNote: () => '', noteUse: () => 0, noteNeed: () => 0, list: () => [], pending: () => [] } };
R.init({ paths: () => ({ root, vibeDir }), runner: async () => ({ ok: true, text: '' }), mods, tickMs: 0, noScan: true });
try {
  const out = R.publishSkills('dba');
  chk('publishSkills = 빈 목록', Array.isArray(out) && out.length === 0, JSON.stringify(out));
  chk('publishSkills = .claude/skills 에 쓰지 않음', !fs.existsSync(path.join(root, '.claude', 'skills')));
  const fl = R.roleSkillFiles('dba');
  chk('roleSkillFiles = 그 역할 role-* 중 SKILL.md 있는 폴더만, 이름순', fl.join() === 'tools/Role/dba/skills/role-dba-a/SKILL.md,tools/Role/dba/skills/role-dba-b/SKILL.md', fl.join());
  chk('roleSkillFiles = 스킬 폴더 없으면 빈 목록', R.roleSkillFiles('security').length === 0);
  const p = R.persona(R.roleOf('dba'));
  chk('Role 프롬프트 = SKILL.md 경로가 들어감', p.includes('tools/Role/dba/skills/role-dba-a/SKILL.md') && p.includes('tools/Role/dba/skills/role-dba-b/SKILL.md'));
  chk('Role 프롬프트 = 다른 역할, 다른 이름 폴더 경로는 안 들어감', !p.includes('role-fe-g') && !p.includes('other-x') && !p.includes('role-dba-empty'));
  chk('Role 프롬프트 = .claude/skills 로 복사한다는 글 없음', !/VM 이 \.claude\/skills\/ 로 복사/.test(p));
  chk('스킬 없는 역할 = 역할 스킬 줄 없음', !/역할 스킬\(Skill 도구 목록에 없음/.test(R.persona(R.roleOf('security'))));
  const sp = R.scanPrompt(R.roleOf('dba'));
  chk('스스로 점검 프롬프트 = .claude/skills 로 복사한다는 글 없음', !/VM 이 \.claude\/skills\/ 로 복사/.test(sp) && sp.includes('tools/Role/dba/skills/role-dba-a/SKILL.md'));
} finally { R.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
