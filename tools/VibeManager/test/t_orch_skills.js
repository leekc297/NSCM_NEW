'use strict';
// 2026-12-08 VMO 역할 스킬 축적, git 받기 시험(플랜 R6, R7). 임시 폴더와 가짜 home, 가짜 npx 실행. 실제 ~/.claude, 네트워크 안 씀
//   사용: node test/t_orch_skills.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vm-rsk-')); const home = path.join(root, 'home'); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const mk = (d, n) => { fs.mkdirSync(path.join(d, n), { recursive: true }); fs.writeFileSync(path.join(d, n, 'SKILL.md'), `---\nname: ${n}\n---\n`); };
mk(path.join(home, '.claude', 'skills'), 'db'); mk(path.join(root, 'tools', 'Role', 'dba', 'skills'), 'role-dba-ix-check'); mk(path.join(root, '.claude', 'skills'), 'role-dba-old-copy'); // 2026-12-17 역할 스킬 위치 = tools/Role/<역할>/skills(개선안 20261217071504_SELF). .claude/skills 의 role-* 는 역할 자체 스킬로 세지 않음
fs.mkdirSync(path.join(home, '.agents'), { recursive: true }); fs.writeFileSync(path.join(home, '.agents', '.skill-lock.json'), JSON.stringify({ skills: { x: { source: 'obra/superpowers' }, y: { source: 'Someone/LockedRepo' } } }));
const calls = [];
const exec = async (args) => { calls.push(args.join(' ')); if (args[0] === 'find') return { code: 0, out: 'Install with npx skills add <owner/repo@skill>\n\nanthropics/skills@oracle-tuning 12.3K installs\n└ https://skills.sh/anthropics/skills/oracle-tuning\nrandom-dev/stuff@sql-magic 40 installs\n' };
  if (args[0] === 'add') { const nm = args[1].split('@')[1]; mk(path.join(home, '.claude', 'skills'), nm); fs.writeFileSync(path.join(home, '.claude', 'skills', nm, 'run.sh'), 'echo'); return { code: 0, out: 'Installed' }; } return { code: 1, out: '' }; };
const S = require(path.join(dir, 'orch-skills')); S.init({ paths: () => ({ root, vibeDir }), home, exec });
(async () => {
  const L = S.list('dba', ['db', 'none-skill']);
  chk('R6 목록 = 시작 스킬(설치 여부) + 역할 자체 스킬', L.find(x => x.name === 'db').installed && !L.find(x => x.name === 'none-skill').installed && L.find(x => x.name === 'role-dba-ix-check').own);
  const pn = S.promptNote('dba', ['db', 'none-skill']);
  chk('R6 지시문 = 설치된 스킬, 설치 안 됨, role-dba-<주제> 정리 규칙', /쓸 수 있는 스킬: db, role-dba-ix-check/.test(pn) && /설치 안 됨: none-skill/.test(pn) && /tools\/Role\/dba\/skills\/role-dba-<주제>\/SKILL\.md/.test(pn) && !/VM 이 \.claude\/skills\/ 로 복사/.test(pn), pn); // 2026-12-17 역할 스킬은 tools/Role 에 두고 복사하지 않음(개선안 20261216042709_INC, 20261217071504_SELF)
  chk('R6 역할 자체 스킬 = tools/Role/dba/skills 만, .claude/skills 의 role-* 는 안 셈', S.roleOwn('dba').join() === 'role-dba-ix-check' && !L.some(x => x.name === 'role-dba-old-copy'), S.roleOwn('dba').join());
  S.noteUse('fe', ['role-dba-ix-check'], 'T0');
  chk('R6 원장에 있는 다른 역할 role-* 도 tools/Role 에 있으면 설치된 것으로 봄', S.installed('role-dba-ix-check') && !/설치 안 됨: [^\n]*role-dba-ix-check/.test(S.promptNote('fe', [])) && !S.installed('role-dba-nothing'));
  chk('R6 원장 이름 뒤 덧붙인 글이 있어도 tools/Role 스킬 이름으로 설치 확인', S.installed('role-dba-ix-check(SKILL.md Read)') && !S.installed('role-dba-nothing(x)'));
  chk('R6 쓴 스킬 누적', S.noteUse('dba', ['db'], 'T1') === 1 && S.noteUse('dba', ['db'], 'T2') === 1 && S.led('dba').have.db.uses === 2);
  S.noteNeed('dba', ['Oracle tuning hints'], 'T1'); S.noteNeed('dba', ['oracle  TUNING hints'], 'T1');
  chk('R6 같은 작업의 같은 부족 지식 = 1번', S.led('dba').need[0].n === 1);
  S.noteNeed('dba', ['Oracle tuning hints'], 'T2', '힌트 문법 확인 필요');
  chk('R6 다른 작업에서 또 필요 = 2번, 교훈 기록', S.led('dba').need[0].n === 2 && /힌트/.test(S.led('dba').need[0].lesson));
  chk('R7 허용 출처 = 기본 + 전에 설치한 출처(skill-lock)', S.isAllowed('anthropics/skills') && S.isAllowed('someone/lockedrepo') && !S.isAllowed('random-dev/stuff'));
  const p = S.parseFind('anthropics/skills@oracle-tuning 12.3K installs\nrandom-dev/stuff@sql-magic 40 installs');
  chk('R7 찾기 출력 해석(출처@스킬, 설치 수)', p.length === 2 && p[0].pkg === 'anthropics/skills@oracle-tuning' && p[0].installs === '12.3K');
  const d = await S.discover('dba');
  chk('R7 2번 쌓인 부족 지식 → 찾기 → 허용 출처 자동 설치', d.ok && d.pkg === 'anthropics/skills@oracle-tuning' && calls[0] === 'find Oracle tuning hints' && calls[1] === 'add anthropics/skills@oracle-tuning -g -y', JSON.stringify([d, calls]));
  chk('R7 설치 뒤 원장 have + 스크립트 목록', S.led('dba').have['oracle-tuning'].source === 'anthropics/skills' && S.led('dba').have['oracle-tuning'].files.join() === 'run.sh');
  chk('R7 주기 안 = 다시 찾지 않음', (await S.discover('dba')).skipped === '주기 전');
  const a = await S.install('dba', 'random-dev/stuff@sql-magic');
  chk('R7 허용 출처 밖 = 설치 안 하고 승인 대기', a.approve && S.pending('dba').length === 1 && !calls.some(c => /sql-magic -g/.test(c)));
  const b = await S.install('dba', 'random-dev/stuff@sql-magic', { approved: true });
  chk('R7 사용자 승인 = 설치', b.ok && S.pending('dba').length === 0 && S.led('dba').cand.find(c => c.name === 'sql-magic').by === '사용자 승인');
  await S.install('dba', 'bad/one@x'); chk('R7 거절', S.reject('dba', 'bad/one@x') && S.led('dba').cand.find(c => c.pkg === 'bad/one@x').status === 'rejected');
  chk('R7 형식 오류 = 설치 안 함', !!(await S.install('dba', 'not a pkg')).error);
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { roleSkillAuto: false } }));
  chk('R7 roleSkillAuto false = 찾기, 설치 멈춤', (await S.discover('fe')).skipped === '꺼짐');
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
