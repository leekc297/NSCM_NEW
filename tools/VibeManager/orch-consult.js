// 2026-11-26 사용자 지시('VMO 는 IT 컨설턴트이며, DB, UI 모두를 섭렵한 최고의 엔지니어 · 자신의 입장에서 현재의 VM 을 바라보면서 기능추가/보완에 대한 의견을 스스로 내고 개발을 진행'):
//   VMO 컨설팅 검토. 큰 그림 점검(orch-vision.js · 사용자가 말한 목적에 맞는지)과 달리, 컨설턴트 겸 수석 엔지니어 입장에서 VM 전체를 진단하고
//   ① 현황 진단(강점 · 약점 · 위험) ② 개선 로드맵(지금 · 다음 · 나중) ③ 바로 개발할 개선안을 낸다. 개선안은 orch-improve 에 올라가 자동 반영 기준(orch-selfcheck.js autoEligible)으로 개발까지 간다.
//   보고 = .vibe/orch/consult/<시각>.md · last.md(다음 검토가 같은 제안을 되풀이하지 않게 읽음) · meta.json
//   주기 = harness.json orch.consultEveryDays(기본 1일) · 끄기 orch.consultEnabled false · 한 번에 올리는 개선안 상한 orch.consultMaxPerRun(기본 6)
//   초기화 = orch-vision.js init 이 함께 부른다(같은 paths · 같은 알림)
'use strict';
const fs = require('fs'); const path = require('path');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }
let getPaths = null; let opts = {}; let notifier = null; let timer = null; let qTimer = null; let running = null; let onDone = null;
const P = () => getPaths();
const DEF = { consultEnabled: true, consultEveryDays: 1, consultMaxPerRun: 6 };
const WAIT_REC_MS = 5 * 60000;
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => { const d = ms ? new Date(ms) : new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeText = (f, s) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileSyncRetry(f + '.t', s, 'utf8'); require('./fs-retry').renameSyncRetry(f + '.t', f); } catch (e) { errlog.note('orch-consult', 'write', e); } }; // 2026-11-26 개선안 20261126164445_VISION: 쓰기와 바꾸기 일시 실패 재시도(fs-retry.js)
const cDir = () => path.join(P().vibeDir, 'orch', 'consult');
const mod = n => { if (opts.mods && opts.mods[n]) return opts.mods[n]; try { return require('./mod-load').load('orch-consult', n); } catch (e) { errlog.note('orch-consult', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); }
let runSince = 0, runTopic = '', runWait = '';
/** 2026-11-26 사용자 지적('VMO 에서 컨설팅 결과를 어떻게 봐야 할지'): Overall Review 카드가 진행 중 여부, 주제, 마지막 결과, 보고서 경로를 그리도록 running · runSince · runTopic 을 함께 준다 */
/** 지난 컨설팅 보고서 목록(최근 순 n개) — { file, at, topic } */
function reports(n) {
  let fs_ = []; try { fs_ = fs.readdirSync(cDir()).filter(f => /^\d{8}_\d{6}\.md$/.test(f)).sort().reverse().slice(0, n || 10); } catch { return []; }
  return fs_.map(f => { let head = ''; try { head = fs.readFileSync(path.join(cDir(), f), 'utf8').slice(0, 600); } catch { } const t = /- 요청 주제: (.+)/.exec(head); const a = /^# VMO 컨설팅 검토 (.+)$/m.exec(head);
    return { file: path.relative(P().root, path.join(cDir(), f)).split(path.sep).join('/'), at: a ? a[1].trim() : f.replace(/^(\d{4})(\d\d)(\d\d)_(\d\d)(\d\d)(\d\d)\.md$/, '$1-$2-$3 $4:$5:$6'), topic: t ? t[1].trim() : '' }; });
}
function meta() { const m = readJson(path.join(cDir(), 'meta.json'), {}); return Object.assign({}, m, { queued: (() => { try { return queue(); } catch { return []; } })(), holdWhy: (() => { try { return queue().length ? batchBusy() : ''; } catch { return ''; } })(), running: !!running, runSince: running ? nowLocal(runSince) : '', runTopic: running ? runTopic : '', runWait: running ? runWait : '', reports: reports(10) }); }
function due(now) { const c = cfg(); if (c.enabled === false || c.consultEnabled === false) return false; const m = meta(); return !m.lastMs || (now || Date.now()) - m.lastMs >= Number(c.consultEveryDays || 1) * 86400000; }

const PERSONA = [
  '역할: 너는 IT 컨설턴트이자 Oracle DB(SQL, PL/SQL, 성능), React/TypeScript UI, Spring Boot, 테스트 자동화, VS Code 확장 개발을 다루는 수석 엔지니어다.',
  '고객 시스템을 진단하듯 VibeManager 전체를 본다: VM(VS Code 확장 = VMO, VMW, VMU, VMA 네 창. VMO = 감시, 자가진단, 개선안, 에이전트, tools/VibeManager/orch-*.js. VMW = 업무 작업. VMU = 화면별 작업 창. VMA = 화면 ID 없는 BATCH JOB, VM 작업 창. 체인 quick.json/steps.json), 하네스(tools/Harness, AS-IS 파싱, 분석, 생성 gen.js, 게이트 check.js, CheckList 검사기 verify/), E2E(tools/E2E, Doc/e2e/specs), 문서·매뉴얼 생성(tools/Docs, tools/Analysis), 클라우드 이관(tools/CloudPkg).',
  '프로젝트: LG Energy Solution NSCM. AS-IS C#.NET WinForms → TO-BE React 18 + Spring Boot 3.5 + Oracle 19c. VM 의 목적 = 파싱 → 분석 → 개발 → 보완 → 시험 → CheckList 를 누락 없이, 빠르게, 사람 손을 덜 쓰고 끝내는 것. 지금은 DB MODE 로 CheckList 정확도에 집중했고 차주부터 UI/DB MODE 로 AS-IS → TO-BE 화면 전환 개발을 한다.',
  // 2026-12-08 사용자 지시 '컨설팅 업무라고 해서 vm 솔루션과 너무 동떨어진 컨설팅 내용을 이야기 하면 안됩니다. vm 에 대한 컨설팅 업무라고 생각하면 됩니다.'
  '범위: VM(VibeManager) 솔루션 컨설팅만 함. 진단, 로드맵, 개선안은 VM 소스(tools/VibeManager, tools/Harness, tools/E2E, tools/Docs)와 VMO 기록(.vibe/orch)에서 확인한 사실에 묶음. VM 과 관계없는 일반론, 업계 동향, 조직, 영업, VM 밖 시스템 제안은 쓰지 않음. NSCM 화면, DB 이야기는 VM 이 그 작업을 어떻게 돕는지로만 다룸.',
].join('\n');

// 2026-11-26 사용자 지시('DB 관련 질의는 DB 전문가 입장, UI/UX 질의는 UI/UX 전문가 입장에서 컨설팅 · 역할별 필요한 SKILL 을 찾아 설치하고 사용'):
//   주제 낱말로 역할을 고른다(둘 다 걸리면 둘 다 · 주제가 없거나 안 걸리면 종전 수석 엔지니어 한 사람).
//   11-26 추가 지시('C#.NET, REACT 등도 전문가 SKILL'): csharp · react · spring 역할 추가.
//   역할별 스킬 = harness.json orch.consultSkills { db, ui, csharp, react, spring } (기본 db = db · ui = frontend-design · csharp = csharp-expert, winforms-expert · react = vercel-react-best-practices · spring = java-springboot). 설치된 것만 프롬프트에 넣는다(~/.claude/skills, .claude/skills)
const ROLE_RX = {
  db: /(?<![A-Za-z0-9])(DB|SQL|PL\/?SQL|SP|PKG|DDL|DML|Oracle|MSSQL|GTT|SEQ)(?![A-Za-z0-9])|오라클|데이터베이스|프로시저|패키지|테이블|인덱스|쿼리|실행 ?계획|튜닝|성능|락|잠금|시노님|뷰|트리거|파티션/i,
  ui: /(?<![A-Za-z0-9])(UI|UX|CSS|HTML|webview)(?![A-Za-z0-9])|디자인|화면|레이아웃|배치|색상?|단추|버튼|카드|탭|웹뷰|접근성|사용성|가독성|아이콘|글꼴|폰트|다크 ?모드|반응형|대시보드|상황판/i,
  csharp: /(?<![A-Za-z0-9])(C#|CSharp|\.NET|dotnet|WinForms?|FarPoint|Spread|csproj|foxml)(?![A-Za-z0-9])|AS-?IS 소스|닷넷|윈폼/i,
  react: /(?<![A-Za-z0-9])(React|TSX|JSX|TypeScript|Vite|zustand)(?![A-Za-z0-9])|리액트|프론트|컴포넌트/i,
  spring: /(?<![A-Za-z0-9])(Spring( ?Boot)?|MyBatis|Java|JPA|Controller|ServiceImpl|Mapper)(?![A-Za-z0-9])|스프링|백엔드|마이바티스/i,
};
// 개선안 20261217230709_SELF: FE, BE 폴더 이름과 harness.json 경로 = 선택한 프로젝트 값(paths() tobeDir, beDir, vibe-ctx harnessFileOf). paths() 에 키가 없으면 종전 nscm-fe, nscm-be, tools/Harness/harness.json
const LEGACY_NAMES = { fe: 'nscm-fe', be: 'nscm-be', hf: 'tools/Harness/harness.json' };
function projNames() {
  let p = null; try { p = getPaths ? P() : null; } catch { p = null; }
  if (!p) return Object.assign({}, LEGACY_NAMES);
  const rel = d => { if (!d) return ''; const r = p.root ? path.relative(p.root, d) : ''; return (r && !r.startsWith('..') && !path.isAbsolute(r) ? r : path.basename(d)).replace(/\\/g, '/'); };
  let hf = ''; try { if (p.root) { const r = path.relative(p.root, require('./vibe-ctx').harnessFileOf(p)); if (r && !r.startsWith('..') && !path.isAbsolute(r)) hf = r.replace(/\\/g, '/'); } } catch { hf = ''; }
  return { fe: 'tobeDir' in p ? rel(p.tobeDir) : LEGACY_NAMES.fe, be: 'beDir' in p ? rel(p.beDir) : LEGACY_NAMES.be, hf: hf || LEGACY_NAMES.hf };
}
const escRx = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 폴더 이름 낱말(마지막 이름)이 주제에 있으면 그 역할. react = FE 폴더, spring = BE 폴더
function dirRoleHit(k, t, nm) { const d = k === 'react' ? nm.fe : k === 'spring' ? nm.be : ''; const b = d ? d.split('/').pop() : ''; return !!b && new RegExp(`(?<![A-Za-z0-9_-])${escRx(b)}(?![A-Za-z0-9_-])`, 'i').test(t); }
const ROLE_NAME = { db: 'DB 전문가', ui: 'UI/UX 전문가', csharp: 'C#.NET 전문가', react: 'React 전문가', spring: 'Spring Boot 전문가' };
const ROLE_PERSONA = {
  db: '역할(DB 전문가): 너는 Oracle 19c, MSSQL, PL/SQL 성능·설계 전문가다. 실행 계획, 인덱스, 통계, 잠금과 대기, 트랜잭션·COMMIT 경계, GTT, 패키지 구조, AS-IS MSSQL → TO-BE Oracle 변환 함정을 기준으로 진단한다. 근거는 SP·PKG 원문(파일:줄), 실행 기록의 시간과 행 수로 적는다. 운영 DB 에 쓰는 SQL 은 내지 않고 읽기 전용 확인 SQL 만 적는다.',
  csharp: '역할(C#.NET 전문가): 너는 .NET Framework 4.x WinForms, FarPoint Spread, ADO.NET, WCF 서비스 호출 전문가다. AS-IS GSCM 소스의 이벤트 순서, 그리드 이벤트, 검증 분기, 서비스 호출 인자, 타임아웃 기본값, 주석과 #if 로 꺼진 코드 구분을 기준으로 진단한다. 근거는 .cs, .foxml 파일:줄로 적는다. AS-IS 소스는 고치지 않는다.',
  react: '역할(React 전문가): 너는 React 18, TypeScript, Vite 화면 개발 전문가다. 컴포넌트 분리와 공용 컴포넌트 재사용, 상태 관리, 렌더 성능(불필요한 재렌더, 메모이제이션), 데이터 조회와 오류 처리, 타입 안정성, import 경로 규칙(alias, feature 간 직접 import 금지)을 기준으로 진단한다. 근거는 {fe} 파일:줄로 적는다.',
  spring: '역할(Spring Boot 전문가): 너는 Spring Boot 3.5, MyBatis, Oracle 연동 전문가다. Controller → Service → ServiceImpl → Mapper 계층, 트랜잭션 경계, 프로시저 호출과 타임아웃, 예외 처리와 응답 형식, 로그를 기준으로 진단한다. 근거는 {be} 파일:줄로 적는다.',
  ui: '역할(UI/UX 전문가): 너는 업무 시스템 대시보드와 VS Code 웹뷰 UI/UX 전문가다. 정보 위계(요약 먼저), 한 화면에서 결정할 일, 상태 표시(진행·대기·완료·실패), 빈 상태, 접근성(대비, 키보드), 다크 테마, 좁은 폭, 일관된 용어를 기준으로 진단한다. 안마다 화면 구성(영역 배치를 글로 그림), 장단점, 바뀌는 파일:줄을 적는다.',
};
// 2026-12-14 사용자 지시('고쳐줘'): 작업 종료 뒤 자동 주제(orch-afterwork.topicOf)는 '화면 SCP0005 실패' 같은 작업 이름이 ui 낱말에 걸려 11-30~12-02 보고서 4건이 UI/UX 전문가로 돌았음 → 이 머리말로 시작하면 낱말로 고르지 않고 공통 역할(수석 엔지니어)로 진단
const AUTO_TOPIC = '방금 끝난 VM 작업:';
function rolesOf(topic) { const t = String(topic || '').trim(); if (t.startsWith(AUTO_TOPIC)) return []; const nm = projNames(); return Object.keys(ROLE_RX).filter(k => ROLE_RX[k].test(t) || dirRoleHit(k, t, nm)); }
function personaOf(r, nm) { return String(ROLE_PERSONA[r] || '').replace('{fe}', nm.fe || 'FE 소스').replace('{be}', nm.be || 'BE 소스'); }
// 개선안 20261126192238_SELF: 스킬 찾는 곳 = ~/.claude/skills, <저장소>/.claude/skills, ~/.agents/skills, ~/.claude/plugins 아래 skills/<이름>/SKILL.md(깊이 6, 10분 캐시). 'plugin:name' 은 name 으로 찾음
let pluginSkillCache = { ms: 0, names: new Set() };
function pluginSkills() {
  if (Date.now() - pluginSkillCache.ms < 600000) return pluginSkillCache.names;
  const names = new Set(); const walk = (d, depth) => { if (depth > 6) return; let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) { if (!e.isDirectory()) continue; const sub = path.join(d, e.name); if (path.basename(d) === 'skills') { try { if (fs.existsSync(path.join(sub, 'SKILL.md'))) names.add(e.name); } catch { /* 읽기 실패 */ } } else walk(sub, depth + 1); } };
  walk(path.join(require('os').homedir(), '.claude', 'plugins'), 0); pluginSkillCache = { ms: Date.now(), names }; return names;
}
function skillInstalled(name) {
  const n = String(name || '').split(':').pop(); const home = require('os').homedir();
  const dirs = [path.join(home, '.claude', 'skills', n), path.join((P() && P().root) || '', '.claude', 'skills', n), path.join(home, '.agents', 'skills', n)];
  if (dirs.some(d => { try { return fs.existsSync(path.join(d, 'SKILL.md')); } catch { return false; } })) return true;
  try { return pluginSkills().has(n); } catch { return false; }
}
// 개선안 20261204194546_SELF: 역할별 기본 스킬 = vibe-ctx skillsFor('consult:<역할>', paths()). 팩 pack.json 스킬 + 종전 기본값(db = db, ui = frontend-design 등). harness.json orch.consultSkills 가 있으면 그 역할은 설정값
function roleDefaults() {
  let ctx = null; try { ctx = getPaths ? P() : null; } catch { ctx = null; }
  const vc = require('./vibe-ctx'); const out = {};
  for (const r of Object.keys(ROLE_NAME)) { try { out[r] = vc.skillsFor(`consult:${r}`, ctx); } catch (e) { errlog.note('orch-consult', 'skillsFor', e); out[r] = (vc.STAGE_SKILLS && vc.STAGE_SKILLS[`consult:${r}`]) || []; } }
  return out;
}
function roleSkills(c, roles) {
  const want = Object.assign(roleDefaults(), (c && c.consultSkills) || {}); const use = [], missing = [];
  for (const r of roles) for (const n of [].concat(want[r] || [])) { if (skillInstalled(n)) { if (!use.includes(n)) use.push(n); } else if (!missing.includes(n)) missing.push(n); }
  return { use, missing };
}
function rolePrompt(c, topic) {
  const roles = rolesOf(topic); if (!roles.length) return { roles, lines: [], sk: { use: [], missing: [] } };
  const sk = roleSkills(c, roles);
  const lines = ['', `[이번 주제의 전문가 역할] ${roles.map(r => ROLE_NAME[r] || r).join(', ')}. 아래 역할 기준을 위 공통 역할보다 앞세운다.`, ...(nm => roles.map(r => personaOf(r, nm)))(projNames())];
  if (sk.use.length) lines.push(`Skill 도구로 ${sk.use.join(', ')} 를 먼저 불러 그 기준과 점검 목록을 진단에 쓴다. 보고의 근거 칸에 어느 스킬 기준을 썼는지 적는다.`);
  if (sk.missing.length) lines.push(`설치 위치에서 찾지 못한 역할 스킬 ${sk.missing.join(', ')} 도 Skill 도구로 불러 본다. 불러지지 않으면 보고의 근거 칸에 '스킬 없음: 이름'으로 적고 역할 기준만으로 진단한다.`); // 개선안 20261126192238_SELF
  return { roles, lines, sk };
}

function buildPrompt(c, known, topic) {
  const nm = projNames(); const feBe = [nm.fe, nm.be].filter(Boolean).join(', ');
  return [
    '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 VMO 컨설팅 검토다. 파일을 고치지 않는다(읽기만).',
    PERSONA,
    ...rolePrompt(c, topic).lines,
    ...(topic ? ['', `[사용자 요청 주제] ${topic}`, '이번 검토는 이 주제를 중심으로 한다. 현황 진단과 로드맵은 주제와 관련된 영역만 적고, 주제가 안(案) 여러 개를 요청하면 개선안을 그 수만큼 서로 다른 방향으로 낸다(안마다 화면 구성, 장단점, 대상 파일). summary 첫 문장에 주제의 답을 적는다.'] : []),
    '',
    '읽을 곳(필요한 만큼 더 읽는다): tools/VibeManager/CONCEPT.md, README.md, CHANGELOG.md(위쪽 최근 절), quick.json, steps.json, package.json, orch-*.js, workbench.js 와 웹뷰 파일, ' + nm.hf + ', tools/Harness/README.md(도구 등록부), .vibe/orch/selfcheck/result.json(자가진단 결과), .vibe/orch/selfcheck/checker_scan.json(검사기 결함 탐색), .vibe/orch/vision/meta.json(큰 그림 점검), Doc/verify/_ENGINE_MASTER.md, Doc/verify/_checker_defects.md(끝부분), CLAUDE.md, .vibe/orch/consult/last.md(지난 컨설팅 보고, 같은 제안을 되풀이하지 않는다).',
    '',
    '할 일',
    '1. 현황 진단: 영역(파싱, 분석, UI 개발, DB 개발, 보완, 시험, CheckList, VMO, UI/UX, 운영)마다 강점, 약점, 위험을 근거(파일:줄, 기록 파일의 수치와 시각)와 함께 적는다.',
    '2. 개선 로드맵: 지금(이번 주), 다음(차주 UI MODE 전환 전후), 나중으로 나눠 항목마다 왜 필요한지와 효과를 잴 방법(지표, 측정 도구)을 적는다. 기대 수치를 지어내지 않는다.',
    `3. 이번에 바로 개발할 개선안 최대 ${c.consultMaxPerRun}건: 기능 추가와 보완. 사용자가 요청하지 않은 것도 컨설턴트로서 필요한 근거(파일:줄, 기록 수치)가 있으면 낸다. UI/UX 는 지금 널리 쓰이는 관행(요약 먼저, 진행과 남은 시간, 빈 상태·오류 안내와 다음 행동, 키보드 접근성, 일관된 컴포넌트, 다크 모드, 좁은 폭, 알림 과다 줄이기) 기준.`,
    '',
    '규칙',
    '- 근거를 소스·기록에서 확인하지 못한 것은 올리지 않는다. 감·예측 금지, 확인 못 한 것은 "미확인".',
    '- 아래 [이미 올라온 개선안], 반려된 안과 같은 내용은 올리지 않는다. 사용자 결정(tools/Harness/rules/checker_scan_ignore.csv, 메모리 feedback_* 문서)을 뒤집는 안은 올리지 않는다.',
    '- 개선안 하나는 한 번에 반영·검증할 수 있는 크기로 나눈다. targets 는 저장소 기준 경로. 실행 hook 스크립트·.claude/settings.json 을 고치는 부분은 코드 안과 나눠 올린다. FE·BE 소스' + (feBe ? `(${feBe})` : '') + ' 안은 작업 모드가 UI/DB MODE(DB_FE)일 때 반영된다는 점을 plain 에 적는다.',
    '- verify 는 반영할 때 실행할 명령(node tools/VibeManager/test/run_all.js, python tools/Harness/verify/engine_selfcheck.py, 해당 --selftest)과 반영 뒤 확인을 나눠 적는다. 새 기능에는 시험 파일을 함께 넣는다.',
    '- 문장은 한국어 업무 문서 문체(수식어, 번역투, 줄표 금지).',
    '',
    '마지막 출력은 JSON 코드 블록 1개다.',
    (() => { try { return require('./orch-improve').IMPACT_RULE; } catch { return ''; } })(),
    require('./orch-proptarget').FIELDS_RULE,
    (() => { try { return require('./orch-ladder').DONE_PROBE_NOTE || ''; } catch { return ''; } })(), // 개선안 20261217121958_SELF
    '```json',
    '{ "summary": "3문장 이내", "assessment": [ { "area": "", "verdict": "강점|약점|위험", "evidence": "" } ], "roadmap": [ { "when": "지금|다음|나중", "item": "", "why": "", "measure": "" } ], "proposals": [ { "title": "", "impact": "fix|core", "level": "L1|L2|L3|L4", "evidence": "", "targets": [""], "newFiles": [], "deletes": [], "before_after": "", "verify": "", "rollback": "", "doneProbe": [{ "file": "", "has": "" }], "plain": "" } ], "role_tasks": [ { "role": "' + require('./orch-roles').KEYS.join('|') + '", "title": "", "text": "할 일, 근거 파일, 끝난 기준" } ] }', // 2026-12-12 개선안 20261212061702_SELF: role 값 목록 = orch-roles.js KEYS
    '```',
    // 2026-12-08 VMO 역할 담당자(orch-roles.js R8): 개선안으로 올리기보다 역할 담당자가 맡을 일은 role_tasks 로 냄(최대 20건). VM 과 관계없는 일은 내지 않음
    'role_tasks = 역할 담당자(DBA = DB 튜닝·보완, solution = FE·BE 프레임워크, fe = 화면 개발·보완, 4gl = 4GL(PowerBuilder, C#.NET WinForms, VB) 개발·보완, dbeng = DB 배치 프로그램, security = 보안 점검·조치 가이드, pm = 여러 Role 에 걸친 일(PM 이 나눠 넣음), consultant = VM 문서·방향)가 맡을 일. 개선안(proposals)과 같은 일을 두 번 쓰지 않음. 없으면 빈 배열.',
    '',
    `[이미 올라온 개선안 ${known.length}건]`, known.length ? JSON.stringify(known, null, 1) : '없음',
  ].join('\n');
}

/** 결과 JSON → 보고서(markdown) */
function reportMd(out, ids, at, topic, rp) {
  const L = [`# VMO 컨설팅 검토 ${at}`, '', ...(topic ? [`- 요청 주제: ${topic}`, ...(rp && rp.roles.length ? [`- 전문가 역할: ${rp.roles.map(r => ROLE_NAME[r] || r).join(', ')} · 쓴 스킬 ${rp.sk.use.join(', ') || '없음'}${rp.sk.missing.length ? ` · 미설치 ${rp.sk.missing.join(', ')}` : ''}`] : []), ''] : []), String(out.summary || ''), '', '## 현황 진단', '| 영역 | 판단 | 근거 |', '|---|---|---|'];
  for (const a of out.assessment || []) L.push(`| ${a.area || ''} | ${a.verdict || ''} | ${String(a.evidence || '').replace(/\|/g, '/').replace(/\n/g, ' ')} |`);
  L.push('', '## 개선 로드맵', '| 시점 | 항목 | 이유 | 효과 측정 |', '|---|---|---|---|');
  for (const r of out.roadmap || []) L.push(`| ${r.when || ''} | ${String(r.item || '').replace(/\|/g, '/')} | ${String(r.why || '').replace(/\|/g, '/')} | ${String(r.measure || '').replace(/\|/g, '/')} |`);
  L.push('', '## 이번에 올린 개선안');
  (out.proposals || []).forEach((p, i) => L.push(`${i + 1}. ${p.title || ''}${ids[i] ? ` (${ids[i]})` : ' (중복 제외)'} · ${p.impact || ''} · 대상 ${(p.targets || []).join(', ')}`));
  return L.join('\n') + '\n';
}

// 2026-12-03 사용자 지시: BATCH JOB 진행 중 = 컨설팅 안 함. 진행 중이면 사유 글, 아니면 ''
function batchBusy() { const bt = mod('orch-batch'); try { const st = bt && bt.ready && bt.ready() && bt.state ? bt.state() : null; return st ? `BATCH JOB ${st.id}(${st.req ? st.req.title : st.topic}) 진행 중` : ''; } catch (e) { errlog.note('orch-consult', 'batchBusy', e); return ''; } }
// 개선안 20261205160706_INC: BATCH JOB 이 이어서 돌면 정기 컨설팅이 끝없이 보류됨(12-02 14:14 뒤 consult.start 0건)
//   마지막 실행 뒤 주기 + orch.consultHoldMaxHours(기본 24)시간을 넘기면 보류 상한 초과. 실행 기록이 없으면 보류 시작 시각을 몰라 종전대로 보류
function holdOver(now) { const c = cfg(); const m = readJson(path.join(cDir(), 'meta.json'), {}); if (!m.lastMs) return false; return (now || Date.now()) - m.lastMs >= Number(c.consultEveryDays || 1) * 86400000 + Number(c.consultHoldMaxHours == null ? 24 : c.consultHoldMaxHours) * 3600000; }
//   BATCH JOB 항목 사이 빈 때 = 단계 run 이고 그 BATCH JOB 항목 중 반영 중(applying)·반영 전 점검(approved) 0건
function batchIdle() { try { const bt = mod('orch-batch'); const st = bt && bt.ready && bt.ready() && bt.state ? bt.state() : null; if (!st) return true; if (st.phase !== 'run') return false; const imp = mod('orch-improve'); if (!imp || !imp.list) return false; const ids = new Set(st.order || st.ids || []); return !imp.list().some(p => p && ids.has(p.id) && /^(applying|approved)$/.test(p.status)); } catch (e) { errlog.note('orch-consult', 'batchIdle', e); return false; } }
const qF = () => path.join(cDir(), 'queue.json');
function queue() { const a = readJson(qF(), []); return Array.isArray(a) ? a : []; }
/** 직접 요청 대기열에 넣음(같은 주제는 1건). 반환 = 대기 건수 */
function enqueue(topic) { const a = queue(); if (!a.some(q => q.topic === topic)) a.push({ topic, at: nowLocal() }); writeText(qF(), JSON.stringify(a, null, 1)); return a.length; }
/** BATCH JOB 이 끝났으면 대기열 맨 앞 1건 시작. 반환 = 시작한 주제 또는 null */
function drainQueue() {
  if (running || batchBusy()) return null; const a = queue(); if (!a.length) return null; const q = a.shift(); writeText(qF(), JSON.stringify(a, null, 1));
  run(true, q.topic).then(r => { if (notifier && r && r.skipped) { try { notifier(`VMO 컨설팅(대기했던 요청${q.topic ? ` · ${q.topic}` : ''}): ${r.skipped}`); } catch (e) { errlog.note('orch-consult', 'drainNotify', e); } } }).catch(e => errlog.note('orch-consult', 'drain', e));
  return q.topic;
}
async function run(manual, topic) {
  topic = String(topic || '').trim().slice(0, 500);
  const c = cfg(); if (!manual && (c.enabled === false || c.consultEnabled === false)) return { skipped: '꺼짐' };
  if (running) return { skipped: '검토 중' };
  // 2026-12-03 사용자 지시: BATCH JOB 이 도는 동안 컨설팅 안 함. 직접 요청은 대기열(consult/queue.json)에 두고 BATCH JOB 이 끝나면 자동 시작, 정기 실행은 건너뜀(다음 주기에 다시 봄)
  let overHold = ''; // 개선안 20261205160706_INC: 정기 실행이 보류 상한을 넘었고 BATCH JOB 항목 사이 빈 때면 보류하지 않고 1회 실행
  { const bb = batchBusy(); if (bb && !manual && holdOver() && batchIdle()) overHold = bb; else if (bb) { let n = 0; if (manual) n = enqueue(topic); try { require('./orch-events').emit('consult.hold', { manual: !!manual, topic: topic.slice(0, 120), why: bb, queued: n }); } catch (e) { errlog.note('orch-consult', 'holdEvent', e); } if (onDone) { try { onDone({ waiting: true }); } catch (e) { errlog.note('orch-consult', 'onHold', e); } } return { skipped: manual ? `${bb}. BATCH JOB 이 끝나면 자동 시작(대기 ${n}건)` : `${bb}. 다음 주기에 다시 확인`, queued: n }; } }
  const agent = mod('orch-agent'); if (!agent || !agent.runClaude) return { skipped: '에이전트 없음' };
  { const L = agent.aiLimit ? agent.aiLimit() : null; if (L && L.stop) { try { agent.limitNote && agent.limitNote(L, 'VMO 컨설팅'); } catch { } return { skipped: L.why, limit: true }; } } // 2026-12-07 사용자 지시: 상한을 넘으면 감시 외 AI 작업 안 함(직접 요청 포함)
  runSince = Date.now(); runTopic = topic;
  // 2026-11-26 개선안 20261126191217_SELF(U33 consultNoResponse): 요청, 대기, 시작, 끝을 사건으로 남겨 '요청 뒤 응답 없음'을 감지기가 판정함(종전 consult 계열 사건 0건)
  const cev = (type, data) => { try { const ev = require('./orch-events'); ev.emit(type, Object.assign({ manual: !!manual, topic: topic.slice(0, 120) }, data || {})); } catch (e) { errlog.note('orch-consult', 'event', e); } };
  cev('consult.request', {});
  let fin = null; // 개선안 20261202035715_SELF: 끝 알림(onDone, 에이전트 end, 알림창)은 running 을 끈 뒤 finally 에서 보냄. 자리 없음 종료도 onDone 을 부름
  running = (async () => {
    const t0 = Date.now(); const imp = mod('orch-improve');
    const known = (imp ? imp.list() : []).filter(p => /^(pending|approved|applying|rejected)$/.test(p.status) || Date.now() - (p.ms || 0) < 14 * 86400000).slice(0, 80).map(p => ({ title: p.title, status: p.status, reason: p.reason || '' }));
    // 2026-11-26 사용자 지적('컨설팅을 누르고 주제를 입력했는데 반응이 없음'): 에이전트 자리가 다른 일(개선안 반영, 사건 조치)에 쓰이면 종전에는 '에이전트 사용 중'으로 바로 끝났음
    //   → 자리가 날 때까지 20초마다 다시 시도(최대 orch.consultWaitMin, 기본 60분). 기다리는 동안 meta().runWait 에 사유를 두어 Overall Review 카드가 '대기 중'으로 그림
    const waitEnd = Date.now() + Number(c.consultWaitMin || 60) * 60000; let r;
    let waitWhy = '', waitMs = 0; // 2026-12-01 개선안 20261130215843_VISION_2: consult.wait 기록은 첫 대기, 사유가 바뀔 때, 같은 사유면 5분마다 1줄(종전 20초마다 1줄)
    for (;;) {
      r = await agent.withLock('consult', async () => { cev('consult.start', overHold ? { overHold } : {}); if (agent.say) agent.say('start', { id: 'consult', text: 'VMO 컨설팅 검토. 컨설턴트 겸 수석 엔지니어 입장에서 VM 전체 진단·로드맵·개선안' }); { const rp0 = rolePrompt(c, topic); if (rp0.sk.missing.length && agent.say) agent.say('note', { text: `컨설팅 역할 스킬 못 찾음: ${rp0.sk.missing.join(', ')}(찾는 곳 ~/.claude/skills, .claude/skills, ~/.agents/skills, ~/.claude/plugins). 역할 기준만으로 진단하고 보고서에 적음` }); } const r0 = await agent.runClaude(buildPrompt(c, known, topic), { label: 'VMO 컨설팅 검토', permissionMode: 'default', allowedTools: ['Read', 'Glob', 'Grep', 'Skill'] });
        // 개선안 20261128202935_SELF: 결과 JSON 문법 오류면 같은 세션에 고친 JSON 만 1회 다시 요청함(자리를 쥔 채)
        if (r0 && r0.ok && agent.jsonOrRetry) r0.jr = await agent.jsonOrRetry(r0, { label: 'VMO 컨설팅 검토', permissionMode: 'default', allowedTools: ['Read', 'Glob', 'Grep', 'Skill'] });
        return r0; });
      if (!(r && r.busy) || Date.now() > waitEnd) break;
      runWait = r.limit ? `AI 주간 한도 멈춤(${r.why || ''})` : '에이전트가 다른 일 중'; if (runWait !== waitWhy || Date.now() - waitMs >= WAIT_REC_MS) { waitWhy = runWait; waitMs = Date.now(); cev('consult.wait', { why: runWait }); } if (onDone) { try { onDone({ waiting: true }); } catch (e) { errlog.note('orch-consult', 'onWait', e); } }
      await new Promise(res => setTimeout(res, 20000));
    }
    runWait = '';
    if (r && r.busy) { const why = `에이전트 자리를 ${Number(c.consultWaitMin || 60)}분 기다려도 나지 않음(${r.limit ? 'AI 주간 한도' : '다른 일 진행 중'})`; cev('consult.end', { ok: false, why }); fin = { m: { skipped: why } }; return { skipped: why }; }
    const jr = (r && r.jr) || null; const out = jr ? jr.out : agent.lastJsonBlock ? agent.lastJsonBlock(r && r.text) : null;
    const rp = rolePrompt(c, topic); const m = { lastMs: Date.now(), lastAt: nowLocal(), manual: !!manual, topic, roles: rp.roles, skills: rp.sk.use, skillsMissing: rp.sk.missing, sec: Math.round((Date.now() - t0) / 1000), log: (r && r.log) || '' };
    if (jr && jr.r2) m.retryLog = jr.r2.log || '';
    if (!out) { m.lastResult = !(r && r.ok) ? `검토 실패 exit ${r && r.code}` : (jr && jr.err) ? `JSON 문법 오류 ${jr.err.pos || '위치 미확인'}, ${jr.retried ? '다시 받기 실패' : '다시 받기 안 함(세션 없음)'}` : '결과 JSON 없음'; writeText(path.join(cDir(), 'meta.json'), JSON.stringify(m, null, 1)); fin = { m, end: { id: 'consult', ok: false, text: `VMO 컨설팅 검토 ${m.lastResult}` } }; cev('consult.end', { ok: false, why: m.lastResult, sec: m.sec }); return { ok: false, why: m.lastResult }; }
    const ids = []; let added = 0, dups = 0;
    for (const o of (Array.isArray(out.proposals) ? out.proposals : []).slice(0, c.consultMaxPerRun)) {
      if (!o || !o.title || !o.evidence) { ids.push(''); continue; }
      const a = imp ? imp.add(Object.assign({}, o, { title: /^컨설팅:/.test(o.title) ? o.title : `컨설팅: ${o.title}`, origin: 'consult' }), 'vision') : {};
      if (a.id) { added++; ids.push(a.id); } else { dups++; ids.push(''); }
    }
    // 2026-12-03 사용자 지시: 컨설팅 결과 할 일(이번에 등록한 개선안)이 있으면 BATCH JOB 요청으로 연결. 요청 범위 = 그 개선안 id(범위 확정 AI 호출 없음), 끄기 orch.consultToBatch false
    if (added && c.consultToBatch !== false) { try { const bt = mod('orch-batch'); const bq = bt && bt.ready && bt.ready() && bt.request ? bt.request({ title: `컨설팅 결과 작업: ${topic || 'VM 전체 진단'}`.slice(0, 80), text: [`VMO 컨설팅 ${m.lastAt} 결과로 나온 할 일 ${added}건.`, String(out.summary || '').slice(0, 1200), ...ids.filter(Boolean).map(id => `- ${id}`)].join('\n'), ids: ids.filter(Boolean), origin: 'consult', ...(manual ? {} : { role: 'consultant' }) }) : null; /* 2026-12-16 개선안 20261212130910_SELF(R562): 정기 컨설팅 BATCH JOB = Role 출처(role consultant)로 orch-batch 보관 조건(roleBatchPark)에 걸리게 함. 사용자가 누른 컨설팅은 종전대로 줄에 넣음 */ if (bq && bq.id) { m.batchReq = bq.id; m.batchQueued = !!bq.queued; } else if (bq && bq.error) m.batchReqErr = bq.error; } catch (e) { errlog.note('orch-consult', 'toBatch', e); m.batchReqErr = String(e.message).slice(0, 200); } }
    { let rt = []; try { const ro = mod('orch-roles'); rt = ro && ro.addFromConsult ? ro.addFromConsult(out, `consult_${m.lastAt}`) : []; } catch (e) { errlog.note('orch-consult', 'roleTasks', e); } if (rt.length) m.roleTasks = rt.length; } // 2026-12-08 역할 담당자 과제(R8)
    const md = reportMd(out, ids, m.lastAt, topic, rp) + (m.roleTasks ? `\n## 역할 담당자 과제\n- ${m.roleTasks}건을 역할 큐에 넣음(VMO 역할 탭)\n` : '') + (m.batchReq ? `\n## BATCH JOB 연결\n- 요청 ${m.batchReq}: 이번에 올린 개선안 ${added}건${m.batchQueued ? '. 지금 BATCH JOB 이 끝난 뒤 시작' : ''}\n` : ''); const f = path.join(cDir(), `${stamp()}.md`);
    writeText(f, md); writeText(path.join(cDir(), 'last.md'), md);
    m.file = path.relative(P().root, f).replace(/\\/g, '/'); m.lastResult = `진단 ${(out.assessment || []).length}건, 로드맵 ${(out.roadmap || []).length}건, 개선안 ${added}건 등록${dups ? `, 중복 ${dups}건 제외` : ''}${m.batchReq ? `, BATCH JOB 요청 ${m.batchReq}` : ''}`; m.summary = String(out.summary || '').slice(0, 600);
    writeText(path.join(cDir(), 'meta.json'), JSON.stringify(m, null, 1));
    fin = { m, end: { id: 'consult', ok: true, text: `VMO 컨설팅 검토 완료. ${m.lastResult}. 보고 ${m.file}` }, note: `VMO 컨설팅 검토: ${m.lastResult}(보고 ${m.file})` };
    cev('consult.end', { ok: true, added, dups, file: m.file, sec: m.sec, batchReq: m.batchReq || '' });
    return { ok: true, added, dups, file: m.file, batchReq: m.batchReq || '' };
  })();
  try { return await running; } catch (e) { errlog.note('orch-consult', 'run', e); cev('consult.end', { ok: false, why: String(e.message).slice(0, 200) }); return { ok: false, why: e.message }; } finally {
    running = null;
    if (fin) {
      if (fin.end && agent.say) { try { agent.say('end', fin.end); } catch (e) { errlog.note('orch-consult', 'agentEnd', e); } }
      if (onDone) { try { onDone(fin.m); } catch (e) { errlog.note('orch-consult', 'onDone', e); } }
      if (fin.note && notifier) { try { notifier(fin.note); } catch (e) { errlog.note('orch-consult', 'notify', e); } }
    }
  }
}

// 개선안 20261212120427_INC: 정기 실행 끄기(noRegular, Role 컨설턴트가 맡음)와 시험용 noTimer(타이머 0개)를 나눔
//   noRegular = 정기 타이머(timer), 첫 실행(first), qTimer 안 보류 상한 실행만 끄고 대기열 확인(drainQueue)은 1분마다 돎
let first = null;
/** 1분 확인 1회. 반환 = 대기열에서 시작한 주제, 'regular'(보류 상한 정기 실행) 또는 null */
function qTick() {
  const t = drainQueue(); if (t !== null) return t;
  if (!opts.noRegular && !running && due() && batchBusy() && holdOver() && batchIdle()) { run(false); return 'regular'; }
  return null;
}
function init(o) {
  getPaths = o.paths; opts = o || {}; notifier = o.notify || null; if (timer || qTimer || o.noTimer) return;
  if (!o.noRegular) timer = setInterval(() => { try { if (due()) run(false); } catch (e) { errlog.note('orch-consult', 'timer', e); } }, 3600000);
  // 2026-12-03 BATCH JOB 때문에 대기한 직접 요청 = 1분마다 확인해 BATCH JOB 이 끝나면 시작
  //   개선안 20261205160706_INC: 보류 상한을 넘긴 정기 실행은 1분마다 BATCH JOB 항목 사이 빈 때를 확인해 시작(빈 때가 아니면 run 을 부르지 않아 보류 기록이 늘지 않음)
  qTimer = setInterval(() => { try { qTick(); } catch (e) { errlog.note('orch-consult', 'qTimer', e); } }, 60000); if (qTimer.unref) qTimer.unref();
  // 2026-11-26 개선안 20261126182420_SELF(R254): 실행 기록(meta.json lastMs)이 없으면 60초 뒤 기동. 기록이 있으면 종전대로 창을 연 뒤 25분(큰 그림 점검과 겹침은 withLock 대기가 막음)
  if (!o.noRegular) { first = setTimeout(() => { first = null; try { if (due()) run(false); } catch (e) { errlog.note('orch-consult', 'first', e); } }, firstDelayMs()); if (first.unref) first.unref(); }
}
/** 시험용: 지금 띄운 타이머 */
function timerState() { return { timer: !!timer, qTimer: !!qTimer, first: !!first }; }
// 2026-12-10 개선안 20261204075515_INC(U32): 기록이 있어도 주기를 넘었으면(due() 참) 60초 뒤. 주기 전이면 25분 그대로
function firstDelayMs(now) { try { const m = readJson(path.join(cDir(), 'meta.json'), {}); if (!m.lastMs) return 60000; return due(now) ? 60000 : 25 * 60000; } catch { return 25 * 60000; } }
function setOnDone(fn) { onDone = typeof fn === 'function' ? fn : null; }
function dispose() { if (timer) { clearInterval(timer); timer = null; } if (qTimer) { clearInterval(qTimer); qTimer = null; } if (first) { clearTimeout(first); first = null; } }
function ready() { return !!getPaths; }

module.exports = { batchBusy, holdOver, batchIdle, queue, enqueue, drainQueue, qTick, timerState, skillInstalled, init, dispose, ready, run, due, meta, firstDelayMs, reports, setOnDone, AUTO_TOPIC, rolesOf, roleSkills, roleDefaults, rolePrompt, ROLE_NAME, buildPrompt, reportMd, PERSONA };
