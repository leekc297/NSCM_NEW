// t_skills.js : 스킬 표 vm-skills.js 시험 (플랜 5.4, 개선안 20261204194544_SELF, 2026-12-04)
//   사용: node test/t_skills.js [VibeManager 폴더]
//   실제 ~/.claude/skills, 저장소 팩은 읽지 않음(임시 HOME, 임시 루트, 임시 팩 폴더). 임시 폴더는 끝에 지움
//   사례
//     K1 임시 HOME 에 스킬 2개, 필요 3개(팩 필수 2 + project.json 필수 1) → 설치됨 2, 없음 1
//     K2 판 = SKILL.md 머리 version, 머리에 version 없으면 ''
//     K3 단계별 연결 = pack.json skills.steps + project.json skills.steps
//     K4 필수 스킬이 없는 팩 축만 BATCH JOB 초안
//     K5 프로젝트 .claude/skills 설치 = 설치됨, 위치 2곳 표시
//     K6 팩 없음, project.json skills 없음 = 빈 표
//     K7 승인 기록 없는 install 거부, 실제 ~/.claude/skills 폴더 목록은 읽기만(sha256 전후 비교)
//     K8 vibe-ctx skillsFor 단계별 스킬: 맥락 없음 = 종전 기본값, 팩과 project.json 단계 선언이 앞에 붙음
//     K9 팩 없는 축 초안 1건씩, project.json 필수 스킬 없음 초안 1건(팩 초안과 겹치는 이름 제외)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let sk;
try { sk = require(path.join(VM, 'vm-skills.js')); } catch (e) { console.log('LOAD_FAIL vm-skills.js ' + e.message); process.exit(1); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_t_skills_'));
const HOME = path.join(TMP, 'home'); const ROOT = path.join(TMP, 'proj'); const PACKS = path.join(TMP, 'packs');
const put = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const skill = (base, name, ver) => put(path.join(base, '.claude', 'skills', name, 'SKILL.md'), `---\nname: ${name}\ndescription: x\n${ver ? `version: ${ver}\n` : ''}---\n\n# ${name}\n`);

try {
  // 임시 HOME 에 스킬 2개
  skill(HOME, 'csharp-expert', '1.2.0');
  skill(HOME, 'db', '');
  put(path.join(HOME, '.claude', 'skills', 'not-a-skill', 'README.md'), 'x'); // SKILL.md 없음 = 스킬 아님
  // 팩 2축(vibe-ctx packList 실제 경로로 읽음)
  put(path.join(PACKS, 'asis-lang', 'csharp-winforms', 'pack.json'), JSON.stringify({ name: 'csharp-winforms', skills: { required: ['csharp-expert', 'winforms-expert'], recommended: [], steps: { 'AS-IS 분석': ['csharp-expert', 'winforms-expert'] } } }));
  put(path.join(PACKS, 'tobe-db', 'oracle19c', 'pack.json'), JSON.stringify({ name: 'oracle19c', skills: { required: ['db'] } }));
  const ctx = { root: ROOT, project: { id: 'T', layout: 'legacy-in-repo', packs: { asisLang: 'csharp-winforms', tobeDb: 'oracle19c' }, skills: { required: ['db'], recommended: [], steps: { 'TO-BE 개발': ['db'] } } } };
  const t = sk.table(ctx, { home: HOME, packsDir: PACKS });

  // K1
  ok(t.counts.need === 3 && t.counts.installed === 2 && t.counts.missing === 1, `K1 필요 3, 설치됨 2, 없음 1 (실제 필요 ${t.counts.need}, 설치됨 ${t.counts.installed}, 없음 ${t.counts.missing})`);
  const row = n => t.rows.find(r => r.name === n) || {};
  ok(row('winforms-expert').status === '없음' && row('csharp-expert').status === '설치됨' && row('db').status === '설치됨', 'K1 없음 = winforms-expert');
  ok(row('db').from.length === 2 && row('db').from.some(f => f.kind === 'project') && row('db').from.some(f => f.kind === 'pack' && f.axis === 'tobeDb'), 'K1 db 필요 출처 = 팩 tobeDb + project.json');
  ok(!t.installed.some(i => i.name === 'not-a-skill') && t.installed.length === 2, `K1 SKILL.md 없는 폴더 제외 (설치 목록 ${t.installed.length})`);
  // K2
  ok(row('csharp-expert').version === '1.2.0' && row('db').version === '', `K2 판 csharp-expert=${row('csharp-expert').version}, db='${row('db').version}'`);
  ok(sk.skillVersion('---\nname: a\nmetadata:\n  version: "2.0"\n---\n') === '2.0' && sk.skillVersion('# 머리 없음\nversion: 9') === '', 'K2 metadata 아래 version 읽음, 머리 없으면 빈 값');
  // K3
  ok(JSON.stringify(row('csharp-expert').steps) === '["AS-IS 분석"]' && JSON.stringify(row('db').steps) === '["TO-BE 개발"]', 'K3 단계별 연결');
  // K4
  ok(t.drafts.length === 1 && t.drafts[0].axis === 'asisLang' && t.drafts[0].missing.join() === 'winforms-expert' && /BATCH JOB 초안/.test(t.drafts[0].title), `K4 초안 ${t.drafts.length}건 ${t.drafts.map(d => d.axis).join()}`);
  // K5
  skill(ROOT, 'winforms-expert', '0.1');
  const t5 = sk.table(ctx, { home: HOME, packsDir: PACKS });
  const w = t5.rows.find(r => r.name === 'winforms-expert');
  ok(t5.counts.missing === 0 && w.status === '설치됨' && w.places[0].where === '프로젝트' && w.version === '0.1' && t5.drafts.length === 0, 'K5 프로젝트 설치 = 설치됨, 초안 0');
  skill(ROOT, 'db', '3.0');
  const d5 = sk.table(ctx, { home: HOME, packsDir: PACKS }).rows.find(r => r.name === 'db');
  ok(d5.places.length === 2 && d5.places[0].where === '프로젝트' && d5.version === '3.0', 'K5 위치 2곳, 판은 프로젝트 것');
  // K6
  const t6 = sk.table({ root: ROOT, project: { packs: {} } }, { home: HOME, packs: [] });
  ok(t6.rows.length === 0 && t6.drafts.length === 0 && t6.installed.length === 4, `K6 빈 표 (설치 목록 ${t6.installed.length})`);
  // K9 팩 없는 축, project.json 필수 스킬 없음 초안(개선안 20261204215826_SELF)
  const pj9 = (packs, skills) => sk.table({ root: ROOT, project: { layout: 'legacy-in-repo', packs, skills } }, { home: HOME, packsDir: PACKS }).drafts;
  const a9 = pj9({ asisLang: 'pb-none', tobeDb: 'oracle19c' }, { required: ['pb-datawindow', 'db'], recommended: ['rec-none'] });
  const n9 = a9.find(d => d.kind === 'nopack') || {}; const p9 = a9.find(d => d.kind === 'project') || {};
  ok(a9.length === 2 && n9.axis === 'asisLang' && n9.pack === 'pb-none' && /팩 없음/.test(n9.title) && p9.missing && p9.missing.join() === 'pb-datawindow' && a9.every(d => d.materials.join() === '프로젝트 분석 산출물'), `K9 팩 없는 축 1건 + 프로젝트 필수 1건, 권장은 제외 (${a9.map(d => d.title).join(' | ')})`);
  ok(pj9({ tobeDb: 'oracle19c' }, { required: ['db'] }).length === 0, 'K9 팩 있음, 프로젝트 필수 설치됨 = 초안 0');
  put(path.join(PACKS, 'asis-lang', 'dup', 'pack.json'), JSON.stringify({ name: 'dup', skills: { required: ['dup-x'] } }));
  const b9 = pj9({ asisLang: 'dup' }, { required: ['dup-x'] });
  ok(b9.length === 1 && b9[0].kind === 'pack', `K9 팩과 project.json 이 같은 스킬 선언 = 팩 초안 1건 (${b9.length})`);
  // K7 승인 기록 없는 install 거부(개선안 20261204194545_SELF). 실제 ~/.claude/skills 폴더 목록 sha256 전후 같음
  const crypto = require('crypto');
  const realSkills = path.join(os.homedir(), '.claude', 'skills');
  const listHash = () => { let l = []; try { l = fs.readdirSync(realSkills).sort(); } catch { l = []; } return crypto.createHash('sha256').update(l.join('\n')).digest('hex'); };
  const h0 = listHash();
  let called = 0;
  const run = () => { called++; return 'x'; };
  const r7 = sk.install('find-skills', undefined, { run });
  const bad = [sk.install('find-skills', {}, { run }), sk.install('find-skills', { approvedBy: 'u' }, { run }), sk.install('find-skills', { approvedBy: '', at: '2026-12-04T20:00:00' }, { run }), sk.install('find-skills', { approvedBy: 'u', at: '날짜 아님' }, { run })];
  ok(r7.ok === false && /승인 기록 없음/.test(r7.reason) && bad.every(b => b.ok === false) && called === 0, `K7 승인 기록 없는 install 거부 ${1 + bad.filter(b => !b.ok).length}건, 받기 호출 ${called}`);
  const h1 = listHash();
  ok(h0 === h1, `K7 ~/.claude/skills 폴더 목록 sha256 전후 같음 (${h0.slice(0, 12)} → ${h1.slice(0, 12)})`);
  // K8 단계별 스킬 skillsFor(개선안 20261204194546_SELF)
  const vc = require(path.join(VM, 'vibe-ctx.js'));
  ok(vc.skillsFor('vmo-diagnose', null).join() === 'vmo-diagnosis-ladder,systematic-debugging,verification-before-completion' && vc.skillsFor('consult:ui', { root: path.join(TMP, 'none') }).join() === 'frontend-design', 'K8 맥락 없음 = 종전 기본값');
  put(path.join(PACKS, 'asis-lang', 'pb', 'pack.json'), JSON.stringify({ name: 'pb', skills: { required: ['pb-expert'], steps: { 'vmo-diagnose': ['pb-debug'] } } }));
  const c8 = { root: ROOT, project: { layout: 'legacy-in-repo', packs: { asisLang: 'pb', tobeDb: 'oracle19c' }, skills: { steps: { 'consult:ui': ['ui-x'] } } } };
  const cs8 = vc.skillsFor('consult:csharp', c8, { packsDir: PACKS }).join(); const db8 = vc.skillsFor('consult:db', c8, { packsDir: PACKS }).join();
  const dg8 = vc.skillsFor('vmo-diagnose', c8, { packsDir: PACKS }).join(); const ui8 = vc.skillsFor('consult:ui', c8, { packsDir: PACKS }).join();
  ok(cs8 === 'pb-expert,csharp-expert,winforms-expert' && db8 === 'db' && dg8 === 'pb-debug,vmo-diagnosis-ladder,systematic-debugging,verification-before-completion' && ui8 === 'ui-x,frontend-design', `K8 팩, project.json 단계 선언 반영 (${cs8} | ${db8} | ${dg8} | ${ui8})`);
} catch (e) {
  fails++; console.log('FAIL 예외 ' + (e && e.stack || e));
} finally {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
}
console.log(fails ? `SOME FAIL  PASS ${passes} FAIL ${fails}` : `ALL PASS  PASS ${passes}`);
process.exit(fails ? 1 : 0);
