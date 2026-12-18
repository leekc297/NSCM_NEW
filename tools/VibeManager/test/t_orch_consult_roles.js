// 2026-11-26 VMO 컨설팅 주제별 전문가 역할(DB · UI/UX · C#.NET · React · Spring Boot)과 역할별 스킬 선택 시험
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const cs = require(path.join(__dirname, '..', 'orch-consult.js'));
let fail = 0; const chk = (n, c, v) => { console.log(`${c ? 'PASS' : 'FAIL'} ${n}${v !== undefined ? ' ' + JSON.stringify(v) : ''}`); if (!c) fail++; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'csr'));
fs.mkdirSync(path.join(root, '.claude', 'skills', 'frontend-design'), { recursive: true }); fs.writeFileSync(path.join(root, '.claude', 'skills', 'frontend-design', 'SKILL.md'), '---\nname: frontend-design\n---\n');
cs.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }), noTimer: true });
const R = t => cs.rolesOf(t).join(',');
chk('UI 주제 = ui', R('VMO 화면 UI 디자인 안 3개') === 'ui', R('VMO 화면 UI 디자인 안 3개'));
chk('DB 주제 = db', R('DMF0082 PKG 실행 계획 튜닝') === 'db', R('DMF0082 PKG 실행 계획 튜닝'));
chk('C#.NET 주제 = csharp', R('AS-IS WinForms Spread 이벤트 순서') === 'csharp' && R('C#.NET 소스') === 'csharp');
chk('React 주제 = react', R('nscm-fe React 재렌더') === 'react');
chk('Spring 주제 = spring', R('nscm-be MyBatis 트랜잭션') === 'spring');
chk('여러 역할', R('SP 와 React 화면') === 'db,ui,react', R('SP 와 React 화면'));
chk('영문 낱말 일부는 안 걸림(HTMLX, SPA)', R('HTMLX 와 SPA') === '', R('HTMLX 와 SPA'));
chk('주제 없음 = 역할 없음', R('') === '' && cs.rolePrompt({}, '').lines.length === 0);
const rp = cs.rolePrompt({}, 'VMO 화면 UI 디자인');
chk('설치된 스킬만 사용(frontend-design 프로젝트 스킬)', rp.sk.use.includes('frontend-design'), rp.sk);
chk('프롬프트에 역할·스킬 지시', rp.lines.join('\n').includes('UI/UX 전문가') && rp.lines.join('\n').includes('Skill 도구로 frontend-design'));
const rp2 = cs.rolePrompt({ consultSkills: { db: ['없는스킬'] } }, 'SQL 튜닝');
chk('설정 스킬이 없으면 미설치로 기록', rp2.sk.use.length === 0 && rp2.sk.missing.includes('없는스킬'), rp2.sk);
chk('buildPrompt 에 역할 줄', cs.buildPrompt({ consultMaxPerRun: 3 }, [], 'Oracle 인덱스').includes('DB 전문가'));
const rk = (cs.buildPrompt({ consultMaxPerRun: 3 }, [], '').match(/"role_tasks": \[ \{ "role": "([^"]*)"/) || [])[1];
chk('role_tasks 양식의 role 값 = orch-roles KEYS(개선안 20261212061702_SELF)', rk === require(path.join(__dirname, '..', 'orch-roles.js')).KEYS.join('|'), rk);
// 2026-12-14: 작업 종료 뒤 자동 주제는 낱말로 역할을 고르지 않음. 아래 4건 = .vibe/orch/consult/<이름>.md 의 요청 주제 원문(종전 판단 ui)
const AUTO = {
  '20261130_215843': "방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SCP0005 실패(단계 1) · 1분 · 결과 Doc\\gen\\SCP0005\\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done · 실패 1). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.",
  '20261130_233511': "방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SCP0005 성공 · 66분 · 결과 Doc\\gen\\SCP0005\\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.",
  '20261202_043221': "방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SSP0014 성공 · 123분 · 결과 Doc\\gen\\SSP0014\\FULLRUN.md / 체인 🔎 CheckList 전체기능 재점검 화면 SCP0028 성공 · 166분 · 결과 Doc\\gen\\SCP0028\\FULLRUN.md / 체인 🔎 CheckList 전체기능 재점검 화면 SSP0005 실패(단계 15) · 492분 · 결과 Doc\\gen\\SSP0005\\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done · 실패 1). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.",
  '20261202_141411': "방금 끝난 VM 작업: 체인 🔎 CheckList 전체기능 재점검 화면 SSP0046 실패(단계 1) · 4분 · 결과 Doc\\gen\\SSP0046\\FULLRUN.md / 작업 목록 🔎 CheckList 전체기능 재점검 끝(done · 실패 1). 이 작업을 돌리며 드러난 VM·VMO·VMW 의 결함, 느린 단계, 사람이 손으로 한 일, 빠진 기능을 결과 파일·로그·events.jsonl 에서 찾아 바로 개발할 개선안으로 올린다.",
};
for (const [k, t] of Object.entries(AUTO)) { const p = cs.rolePrompt({}, t); chk(`자동 주제 ${k} = 역할 없음`, R(t) === '' && !p.lines.length && !p.sk.use.length, p.roles); }
const aw = require(path.join(__dirname, '..', 'orch-afterwork.js')).topicOf([{ type: 'chain.end', chainLabel: 'CheckList 전체기능 재점검', screen: 'SCP0005', ok: false, failNo: 1 }, { type: 'job.end', label: 'UI 화면 튜닝', status: 'done', counts: { fail: 1 } }]);
chk('orch-afterwork 주제 = 머리말로 시작, 역할 없음', aw.startsWith('방금 끝난 VM 작업: 체인') && R(aw) === '', aw.slice(0, 60));
chk('자동 주제 buildPrompt = 전문가 역할 줄 없음, 주제 있음', (b => !b.includes('[이번 주제의 전문가 역할]') && b.includes('CheckList 전체기능 재점검'))(cs.buildPrompt({ consultMaxPerRun: 3 }, [], aw)));
chk('머리말이 앞에 없는 직접 주제 = 낱말로 고름', R('UI 검토: 방금 끝난 VM 작업: 정리') === 'ui');
// 개선안 20261218021442_SELF: 다른 프로젝트 폴더 이름(paths() tobeDir=samwon-web, beDir=samwon-api)일 때 역할 판별과 문구, beDir 빈 값일 때 'FE·BE 소스(web)'
const root2 = fs.mkdtempSync(path.join(os.tmpdir(), 'csr2'));
cs.init({ paths: () => ({ root: root2, vibeDir: path.join(root2, '.vibe'), tobeDir: path.join(root2, 'samwon-web'), beDir: path.join(root2, 'samwon-api') }), noTimer: true });
chk('다른 프로젝트 FE 폴더 이름 = react', R('samwon-web 점검') === 'react', R('samwon-web 점검'));
chk('다른 프로젝트 BE 폴더 이름 = spring', R('samwon-api 점검') === 'spring', R('samwon-api 점검'));
chk('다른 프로젝트에서 nscm-fe, nscm-be 이름은 역할 없음', R('nscm-fe nscm-be 점검') === '', R('nscm-fe nscm-be 점검'));
chk('폴더 이름 경계(samwon-webx, xsamwon-api) = 역할 없음', R('samwon-webx xsamwon-api') === '', R('samwon-webx xsamwon-api'));
const rp3 = cs.rolePrompt({}, 'samwon-web samwon-api 점검').lines.join('\n');
chk('역할 문구 = samwon-web 파일:줄, samwon-api 파일:줄', rp3.includes('근거는 samwon-web 파일:줄') && rp3.includes('근거는 samwon-api 파일:줄') && !rp3.includes('nscm-'));
chk('buildPrompt FE·BE 소스(samwon-web, samwon-api)', cs.buildPrompt({ consultMaxPerRun: 3 }, [], '').includes('FE·BE 소스(samwon-web, samwon-api)'));
cs.init({ paths: () => ({ root: root2, vibeDir: path.join(root2, '.vibe'), tobeDir: path.join(root2, 'web'), beDir: '' }), noTimer: true });
chk('beDir 빈 값 = buildPrompt FE·BE 소스(web)', cs.buildPrompt({ consultMaxPerRun: 3 }, [], '').includes('FE·BE 소스(web) 안은'));
chk('beDir 빈 값 = BE 폴더 이름으로 spring 안 고름, web = react', R('samwon-api 점검') === '' && R('web 점검') === 'react', [R('samwon-api 점검'), R('web 점검')]);
chk('beDir 빈 값 = spring 역할 문구 BE 소스 파일:줄', cs.rolePrompt({}, 'Spring 점검').lines.join('\n').includes('근거는 BE 소스 파일:줄'));
console.log(fail ? 'SOME FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
