// 2026-12-08 VMO 역할 담당자(사용자 지시 2026-12-08, 플랜 Doc/VMO_ROLES_PLAN_20261208.md R1~R5, R8)
//   'vmo 의 전체 모니터링 및 보완 기능은 그대로 유지 · vmo 에 각각의 역할 부여(컨설턴트, DBA, Solution 엔지니어, FE 엔지니어, DB 엔지니어)
//    · 간단한 작업은 바로 진행 · 플랜 수립 및 Batch job 이 필요한 경우라면 batch job 으로 이관 · 담당자 수를 확장해 병렬 작업'
//   R1 역할 원장: ROLES 5개 + harness.json orch.roles { <역할>: { workers, skills, write } } 로 덮어씀. 원장 폴더 .vibe/orch/roles/
//   R2 작업 큐: .vibe/orch/roles/<역할>/tasks.json(최근 300건). 상태 wait → classify → run → done | fail | batch | hold
//   R3 담당자 풀: 역할마다 workers 명까지 동시에, 전체 orch.roleMaxTotal(기본 4)까지. 같은 파일을 고치는 작업은 동시에 실행하지 않음(wait-file)
//      AI 주간 한도, PC 메모리 부족(ai-gate.check)이면 새 작업 시작 안 함(D1 = 사람이 넣은 작업도 멈춤)
//   R4 작업 분류: 첫 실행 = 읽기 전용(Read, Glob, Grep, Skill) → JSON { size: small | batch, reason, files, plan, need_skills }. small = 같은 담당자가 바로 수행
//   R5 BATCH 이관: size batch = orch-batch.request({ role }) 로 넘기고 batch_history.jsonl 의 끝 기록으로 done, fail 갱신
//   R8 역할 배정: route(글, 경로) = 역할 키. 컨설턴트 결과 JSON 의 role_tasks 를 역할 큐에 넣음(addFromConsult)
//   감시, 사건 조치, 자가진단, 개선안 반영은 종전 orch-agent 가 맡음. 역할 작업은 orch-agent.runClaude 를 wave 실행으로 써서 에이전트 자리(busy)를 잡지 않음
'use strict';
const fs = require('fs'); const path = require('path');
let errlog = { note() { } }; try { errlog = require('./orch-errlog'); } catch { /* 없음 */ }

// 개선안 20261217230708_SELF_2: 역할 쓰기 범위, 맡는 일, 배정 정규식, 점검 문구의 경로와 DB 별칭 = 선택한 프로젝트 값
//   fe, be, asisSrc = vibe/project.json paths(harness.json project.feDir, beDir 먼저), dbAlias = harness project.dbAlias → project.json dbAlias → db.alias
//   값이 없으면 NSCM 값(nscm-fe, nscm-be, GSCM, ZIOUI1). NSCM 결과 글자는 종전과 같음
const PROJ_DEF = { fe: 'nscm-fe', be: 'nscm-be', asisSrc: 'GSCM', dbAlias: 'ZIOUI1' };
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
function relDir(v, root) {
  let s = String(v || '').trim(); if (!s) return '';
  if (root && path.isAbsolute(s)) { const rel = path.relative(root, s); if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) s = rel; }
  return s.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
}
/** 선택한 프로젝트의 fe, be, asisSrc, dbAlias. 프로젝트를 모르면(init 전) NSCM 값 */
function proj() {
  const isO = x => !!x && typeof x === 'object' && !Array.isArray(x); let root = ''; try { root = (getPaths && getPaths() || {}).root || ''; } catch { root = ''; }
  if (!root) return Object.assign({}, PROJ_DEF);
  let pj = {}, hp = {}; const vc = (() => { try { return require('./vibe-ctx'); } catch { return null; } })();
  try { const r = vc && vc.loadProject(root); if (r && !r.error && isO(r.data)) pj = r.data; } catch { pj = {}; }
  try { const h = vc && vc.readHarnessOf(getPaths()); if (h && isO(h.project)) hp = h.project; } catch { hp = {}; }
  const pp = isO(pj.paths) ? pj.paths : {};
  return { fe: relDir(hp.feDir || pp.fe, root) || PROJ_DEF.fe, be: relDir(hp.beDir || pp.be, root) || PROJ_DEF.be, asisSrc: relDir(pp.asisSrc, root) || PROJ_DEF.asisSrc,
    dbAlias: String(hp.dbAlias || pj.dbAlias || (isO(pj.db) ? pj.db.alias : '') || '').trim() || PROJ_DEF.dbAlias };
}
const mkRoles = ({ fe, be, asisSrc: as, dbAlias: db }) => [ // 2026-12-08 사용자 지시 화면 순서: 컨설턴트, DBA, DB 엔지니어, 보안전문가, Solution 엔지니어, FE 엔지니어
  // 2026-12-10 사용자 지시 'ROLE 의 순서를 PM 을 제일먼저': PM 을 맨 앞으로(종전 = 컨설턴트 다음)
  // 2026-12-08 사용자 'PM Role 을 추가하고 여러 Role 에 걸친 작업이면 PM이 먼저 읽고 Role 별로 나눠 넣게', '컨설턴트 다음에 배치'
  { k: 'pm', ko: 'PM', en: 'PM', duty: '여러 Role 에 걸친 작업을 먼저 읽고 Role 별 작업으로 나눔. 나눈 작업마다 맡을 Role, 할 일, 근거 파일, 끝난 기준, 앞 작업(선행 관계)을 정함. 나눈 작업의 진행을 모아 끝, 실패를 판정함. 직접 소스를 고치지 않음',
    write: ['Doc/VMO_ROLES/pm/'], skills: ['writing-plans'], scope: 'doc' },
  { k: 'consultant', ko: '컨설턴트', en: 'Consultant', duty: 'VM(VibeManager) 솔루션 컨설팅. VMO 와 VM 네 창(VMO, VMW, VMU, VMA)의 역할, 전체 그림, 컨셉, 방향을 VM 소스(tools/VibeManager, tools/Harness)와 VMO 기록(.vibe/orch)을 근거로 정함. VM 과 관계없는 일반론, 업계 동향, VM 밖 제안은 쓰지 않음. VM 솔루션 문서(플랜, 소개 자료, 매뉴얼, 구조도)를 작성함. 다른 역할이 할 과제를 나눔. 큰 그림 점검(orch-vision)은 2026-12-08 부터 이 역할이 맡음',
    write: ['Doc/VMO_ROLES/', 'Doc/'], skills: ['writing-plans', 'baoyu-diagram', 'drawio'], scope: 'doc' },
  { k: 'dba', ko: 'DBA', en: 'DBA', duty: `DB 개선, 튜닝, 보완. 실행 계획, 인덱스, 통계, 잠금과 대기, PKG, SP 구조, MSSQL → Oracle 변환 함정. 사내 ${db} 적용, 클라우드 이관 .sql 작성. ERD(도구 DA#) 생성 자료와 ERD 보완 점검(tools/Erd/erd_da.py)`,
    write: ['_apply_corporate/', 'Doc/_analysis/', 'Doc/PERF_점검/', 'Doc/VMO_ROLES/dba/'], skills: ['db', 'systematic-debugging'], scope: 'db' },
  { k: 'dbeng', ko: 'DB 엔지니어', en: 'DB Engineer', duty: 'DB 배치 프로그램(Oracle 스케줄러 JOB, 배치 PKG, 배치 SQL) 개발, 보완. 배치 실행 시각, 선후 관계, 실패 재처리, 소요 시간',
    write: ['_apply_corporate/', 'Doc/_batch/', 'Doc/VMO_ROLES/dbeng/'], skills: ['db'], scope: 'db' },
  // 2026-12-08 사용자 '보안전문가 role 도 추가': 점검과 조치 가이드만 씀. 소스, 설정, hook 수정은 해당 역할이나 개선안(승인)으로 넘김
  { k: 'security', ko: '보안전문가', en: 'Security Specialist', duty: 'VM 과 NSCM 보안 점검. 비밀값(비밀번호, 토큰, .env, 접속 정보)이 소스, 로그, 웹뷰, 문서, 커밋에 드러나는지, 권한 확인(메뉴 권한, URL 직접 접근, 저장 권한), SQL 주입, XSS, 입력 검증, 의존 패키지 취약점, Claude 실행 권한(permissionMode, 허용 도구), hook, settings 우회, git 에서 받는 스킬 파일 검사. 결과는 근거 파일:라인, 위험도, 조치 가이드로 Doc/VMO_ROLES/security/ 에 씀. 비밀값 원문은 결과에 옮기지 않음',
    write: ['Doc/VMO_ROLES/security/'], skills: ['security-review', 'systematic-debugging'], scope: 'doc' },
  { k: 'solution', ko: 'Solution 엔지니어', en: 'Solution Engineer', duty: `BE, FE 프레임워크 설계, 보완, 관리. ${fe} foundation, shared, 공통 컴포넌트, ${be} BaseService, 공통 규약, 계층 의존 방향`,
    write: [`${fe}/packages/foundation/`, `${fe}/packages/shared/`, `${be}/`, 'Doc/VMO_ROLES/solution/'], skills: ['java-springboot', 'vercel-react-best-practices'], scope: 'febe' }, // 2026-12-08 쓰기 범위 = 실제 폴더(nscm-fe/src 없음)
  { k: 'fe', ko: 'FE 엔지니어', en: 'FE Engineer', duty: `FE 화면 상세 개발, 보완. ${fe} features 화면, 조회 조건, 그리드, 팝업, 버튼 동작, AS-IS 대비 누락`,
    write: [`${fe}/features/`, `${fe}/apps/web/`, 'Doc/VMO_ROLES/fe/'], skills: ['vercel-react-best-practices', 'frontend-design', 'webapp-testing'], scope: 'febe' },
  // 2026-12-08 사용자 지시 '4GL Role 도 별도로 생성'. FE 엔지니어(웹)와 쓰기 폴더, 스킬, 점검 범위가 달라 따로 둠. AS-IS 원본 소스 직접 수정 여부는 사용자 결정 전 = 가이드만
  { k: '4gl', ko: '4GL 엔지니어', en: '4GL Engineer', duty: `4GL 개발, 보완. PowerBuilder, C#.NET WinForms(AS-IS ${as}), Visual Basic. AS-IS 빌드(MSBuild), 로컬 실행(IIS Express, 런처), 화면 동작 확인. AS-IS 원본 소스(${as} 01~06 폴더)는 직접 고치지 않고 가이드(파일:라인, 변경 전, 변경 후, 이유, 검증법)만 씀`,
    write: [`${as}/_asis_local/`, `${as}/tools/AsisLocal/`, `${as}/_build_logs/`, 'Doc/VMO_ROLES/4gl/'], skills: ['winforms-expert', 'csharp-expert', 'systematic-debugging'], scope: '4gl' },
];
const ROLES = mkRoles(PROJ_DEF); // 내보내기(이름, 순서, 키) 호환용 NSCM 값. 실행 중 값은 roles()
const KEYS = ROLES.map(r => r.k);
/** 쓸 Role 키(Set). 설정이 없거나 맞는 키가 없으면 null = 전부 */
function useSet(c) { const u = Array.isArray(c && c.roleUse) ? c.roleUse.map(String).filter(k => KEYS.includes(k)) : []; return u.length ? new Set(u) : null; }
const DEF = { roleEnabled: true, roleMaxTotal: 4, roleWorkerMax: 4, roleAutoDiscover: true }; // 실행 시간 상한 = orch-agent 의 agentTimeoutMin
const STATUS_KO = { split: '나눔', wait: '대기', 'wait-file': '파일 대기', classify: '분류', run: '진행', done: '완료', fail: '실패', batch: 'BATCH 이관', hold: '보류', stop: '중지' };
const RO_TOOLS = 'Skill,Read,Glob,Grep';

let getPaths = null; let opts = {}; let timer = null; let disposed = false;
const running = new Map(); // task id → { role, files, stage, t0 }
const listeners = new Set(); let holdWhy = ''; let holdAt = 0;
const P = () => getPaths();
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => { const d = new Date(ms || Date.now()); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.t', JSON.stringify(v, null, 1), 'utf8'); fs.renameSync(f + '.t', f); } catch (e) { errlog.note('orch-roles', 'write', e); } };
const rDir = () => path.join(P().vibeDir, 'orch', 'roles');
const taskF = k => path.join(rDir(), k, 'tasks.json');
const workF = () => path.join(rDir(), 'workers.json');
const mod = n => { if (opts.mods && opts.mods[n]) return opts.mods[n]; try { return require('./mod-load').load('orch-roles', n); } catch (e) { errlog.note('orch-roles', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
const slash = s => String(s || '').replace(/\\/g, '/');

function cfg() {
  let h = {}; try { h = require('./vibe-ctx').readHarnessOf(P()) || {}; } catch { h = {}; }
  return Object.assign({}, DEF, h.orch || {});
}
/** R1 역할 목록(설정 반영). workers = 담당자 수(workers.json → orch.roles.<k>.workers → 1) */
function roles() {
  // 2026-12-08 담당자 수는 자동(schedule). workers = 지금 일하는 담당자 수, workerMax = 역할별 상한. paused = harness orch.roles.<역할>.workers 0(그 역할 멈춤). workers.json(예전 ＋, － 단추)은 쓰지 않음
  const c = cfg(); const ov = (c.roles && typeof c.roles === 'object') ? c.roles : {}; const wm = Math.max(1, Number(c.roleWorkerMax) || 4);
  // 2026-12-08 사용자 지시 '설정에서 사용할 Role 을 멀티로 선택': harness orch.roleUse = 쓸 Role 키 목록(없으면 전부). 안 쓰는 Role = 화면, 점검, 배정, 실행에서 빠짐
  const us = useSet(c);
  return mkRoles(proj()).filter(r => !us || us.has(r.k)).map(r => { const o = ov[r.k] || {}; const paused = o.workers != null && Number(o.workers) === 0; const busy = [...running.values()].filter(x => x.role === r.k).length;
    return Object.assign({}, r, { workers: paused ? 0 : busy, workerMax: paused ? 0 : wm, paused, write: Array.isArray(o.write) && o.write.length ? o.write.map(String) : r.write, skills: Array.isArray(o.skills) && o.skills.length ? o.skills.map(String) : r.skills }); });
}
const roleOf = k => roles().find(r => r.k === k) || null;
/** 2026-12-08 담당자 수 자동으로 바뀜. 예전 ＋, － 단추 함수는 아무것도 바꾸지 않음(호출 호환) */
function setWorkers(k) { return KEYS.includes(k) ? null : null; }

// ── R2 작업 큐 ──
function tasks(k) { const a = readJson(taskF(k), []); return Array.isArray(a) ? a : []; }
function saveTasks(k, a) { writeJson(taskF(k), a.slice(-300)); }
function upd(k, id, patch) { const a = tasks(k); const t = a.find(x => x.id === id); if (!t) return null; Object.assign(t, patch, { updatedAt: nowLocal() }); saveTasks(k, a); changed(); return t; }
// 개선안 20261212130858_SELF(R557): 실패를 system(예외, 실행 실패, 결과 JSON 없음, BATCH JOB 이관 실패, 게이트 예외)과 normal(AI 가 done false)로 나눠 남김.
//   system 은 vm_errors.jsonl(orch-errlog)에 올려 VMO 자가진단(S5)이 원인 진단을 시작함
function failMark(k, id, kind, why) { const fk = kind === 'system' ? 'system' : 'normal'; const w = String(why || '').slice(0, 300); if (fk === 'system') errlog.note('orch-roles', `roleFail.${k}`, `Role 작업 시스템 오류: ${w}`, { role: k, task: id, failKind: fk }); return { status: 'fail', failKind: fk, failWhy: w }; }
function failTask(k, id, kind, why, patch) { return upd(k, id, Object.assign({}, patch || {}, failMark(k, id, kind, why))); }
/** 하위 작업, BATCH JOB 실패 원인 이어받기: 하위 중 system 이 1건이라도 있으면 system */
function inheritKind(kids) { return (kids || []).some(x => x && (x.failKind === 'system' || x.status === 'lost')) ? 'system' : 'normal'; }
// 개선안 20261214095615_SELF(R591): AI 실행 시간 초과 = 보류. 작업 기록의 걸린 초 합(spentSec)이 orch.batchSkipMin(기본 60분) 이상이면 SKIP. 기준값 = orch-slow limitSec, skipSec. 다시 = retry
function slowLim() { const sl = mod('orch-slow'); const c = cfg(); const mn = (v, d) => { const m = Number(v != null ? v : d); return m > 0 ? m * 60 : 0; };
  return { lim: sl && sl.limitSec ? sl.limitSec() : mn(c.batchSlowMin, 30), skip: sl && sl.skipSec ? sl.skipSec() : mn(c.batchSkipMin, 60) }; }
function timeoutMark(prevSpent, sec, lim) { const spent = (Number(prevSpent) || 0) + (Number(sec) || 0); const l = lim || slowLim(); const mm = s => `${Math.floor(s / 60)}분 ${s % 60}초`;
  const skip = !!(l.skip && spent >= l.skip); return { status: 'hold', holdKind: skip ? 'timeout-skip' : 'timeout', spentSec: spent, result: skip ? `시간 초과 SKIP(걸린 시간 합 ${mm(spent)}, 기준 ${Math.round(l.skip / 60)}분)` : `시간 초과 보류(걸린 시간 ${mm(Number(sec) || 0)}, 합 ${mm(spent)})` }; }
let seq = 0;
/** 작업 넣기. o = { role, title, text, from(user | consult | incident | proposal), ref } */
function add(o) {
  o = o || {}; let k = KEYS.includes(o.role) && roles().some(r => r.k === o.role) ? o.role : route(`${o.title || ''}\n${o.text || ''}`, o.files);
  // 개선안 20261212061704_SELF(R536): Role 이 정해져 들어와도 글, 파일이 실행 Role 2개 이상에 걸치면 PM 이 먼저 읽고 나눔. PM 이 나눈 작업(from pm)은 정해진 Role 그대로
  if (k !== 'pm' && String(o.from || '') !== 'pm') { const used = roles().map(r => r.k); if (used.includes('pm') && routeAll(`${o.title || ''}\n${o.text || ''}`, o.files).filter(x => used.includes(x)).length >= 2) k = 'pm'; }
  const text = String(o.text || o.title || '').trim(); if (!text) return { error: '작업 글이 비어 있음' };
  const d = new Date(); const id = `RT${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}_${k}_${++seq}`;
  const a = tasks(k); if (o.ref && a.some(t => t.ref === o.ref && !/^(done|fail|stop)$/.test(t.status))) return { dup: true };
  const t = { id, role: k, title: String(o.title || text.split('\n')[0]).slice(0, 100), text: text.slice(0, 12000), from: String(o.from || 'user'), ref: String(o.ref || ''), status: 'wait', at: nowLocal(), files: [], log: [] };
  if (o.parent) t.parent = String(o.parent); if (Array.isArray(o.after) && o.after.length) t.after = o.after.map(String); // 2026-12-08 PM 이 나눈 작업: 부모 PM 작업, 앞 작업
  a.push(t); saveTasks(k, a); changed(); if (!o.noKick) kick(); return t;
}
function stopTask(k, id) { const r = running.get(id); upd(k, id, { status: 'stop', endAt: nowLocal(), result: '사용자 중지' }); if (r && r.wave) { try { const ag = mod('orch-agent'); if (ag && ag.stopWave) ag.stopWave(r.wave, '역할 작업 중지'); } catch (e) { errlog.note('orch-roles', 'stop', e); } } running.delete(id); changed(); return true; }
const stopped = (k, id) => { const t = tasks(k).find(x => x.id === id); return !t || t.status === 'stop'; };
function retry(k, id) { return upd(k, id, { status: 'wait', result: '', endAt: '' }); }

// ── R8 역할 배정 ──
// 개선안 20261217230708_SELF_2: 경로, DB 별칭 낱말 = 선택한 프로젝트 값(mkRoute). ROUTE = NSCM 값(내보내기 호환)
const mkRoute = ({ fe: feP, be: beP, asisSrc: asP, dbAlias: dbP }) => { const fe = reEsc(feP), be = reEsc(beP), as = reEsc(asP), db = reEsc(dbP); return [
  ['security', /보안|취약|비밀번호|비밀값|password|secret|토큰|token|\.env(?![A-Za-z])|자격 ?증명|credential|인증|권한 ?우회|XSS|CSRF|SQL ?인젝션|SQL ?주입|injection|CVE-\d+|암호화|유출/i], // 2026-12-08 보안전문가. SQL 주입이 DBA 로 가지 않게 맨 앞
  ['dbeng', /배치 ?PKG|배치|스케줄러|(?<![A-Za-z])JOB(?![A-Za-z])|DBMS_SCHEDULER|BATCH_/i],
  ['dba', new RegExp(String.raw`(?<![A-Za-z0-9])(SQL|PL\/?SQL|SP|PKG|DDL|DML|Oracle|MSSQL|ORA-\d+|PLS-\d+|INDEX|GTT|ERD|DA#)(?![A-Za-z0-9])|오라클|엔터티|데이터 ?모델|프로시저|패키지|테이블|인덱스|쿼리|실행 ?계획|튜닝|잠금|통계|${db}|_apply_corporate`, 'i')],
  ['4gl', new RegExp(String.raw`${as}\/|_asis_local\/|AsisLocal\/|(?<![A-Za-z0-9])(4GL|PowerBuilder|WinForms|Windows ?Forms|VB6?|VB\.NET|C#|\.NET|csproj|sln|MSBuild|IIS ?Express|DevExpress|FarPoint)(?![A-Za-z0-9])(?: ?화면)?|Visual ?Basic|\.(?:pbl|srw|srd|pbt|cs|vb|frm|bas|resx)(?![A-Za-z0-9])|파워빌더|비주얼 ?베이직|AS-IS ?(?:소스|화면|빌드|런처)|런처`, 'i')], // 2026-12-08 4GL 엔지니어
  ['solution', new RegExp(String.raw`${be}\/|${fe}\/(?:src\/|packages\/)?(foundation|shared)\/|프레임워크|공통 ?컴포넌트|BaseService|@shared|@foundation|Spring|MyBatis|Controller|ServiceImpl|아키텍처|계층`, 'i')],
  ['fe', new RegExp(String.raw`${fe}\/|(?<![A-Za-z])(React|TSX|FE)(?![A-Za-z])|화면|그리드|조회 ?조건|팝업|버튼|컴포넌트`, 'i')],
  ['consultant', /컨셉|방향|로드맵|문서|플랜|소개 ?자료|매뉴얼|구조도|전체 ?그림|컨설팅/i],
]; };
const ROUTE = mkRoute(PROJ_DEF);
/** 웹 표지(FE 경로, React, TSX, FE, TO-BE). 4GL 과 FE 가 같이 걸릴 때 FE 를 남길지 봄 */
const webMark = fe => new RegExp(String.raw`${reEsc(fe)}\/|(?<![A-Za-z])(React|TSX|FE)(?![A-Za-z])|TO-BE`, 'i');
/** 글과 경로에 걸리는 실행 역할 목록(컨설턴트 제외, ROUTE 순서) */
//   ROUTE 순서대로 맞추고, 맞춘 낱말은 지운 뒤 다음 역할을 봄('SQL 인젝션' 은 보안만, 'nscm-fe/src/shared/' 는 Solution 만). 경로가 걸리면 경로만 봄
function routeAll(text, files) {
  const pv = proj(); const RT = mkRoute(pv);
  const one = src => { let s = String(src || ''); const out = []; for (const [k, re] of RT) { if (k === 'consultant') continue; const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); if (g.test(s)) { out.push(k); s = s.replace(new RegExp(re.source, g.flags), ' '); } } return out; };
  const byPath = []; for (const f of (Array.isArray(files) ? files : [])) { const k = one(slash(f))[0]; if (k && !byPath.includes(k)) byPath.push(k); } // 파일 하나 = 역할 하나(처음 맞는 역할)
  if (byPath.length) return RT.map(x => x[0]).filter(k => byPath.includes(k));
  // 2026-12-08 4GL: 화면, 버튼, 그리드, 팝업 같은 UI 낱말은 4GL 에도 씀. 4GL 이 걸렸고 웹 표지(nscm-fe/, React, TSX, FE, TO-BE)가 없으면 FE 는 뺌
  const ks = one(text); return ks.includes('4gl') && ks.includes('fe') && !webMark(pv.fe).test(String(text || '')) ? ks.filter(k => k !== 'fe') : ks;
}
/** 글과 경로로 역할 고르기. 실행 역할 2개 이상에 걸리면 PM(2026-12-08 사용자 지시), 1개면 그 역할, 없으면 컨설턴트 */
function route(text, files) {
  // 2026-12-08 쓸 Role(orch.roleUse)만 배정. PM 을 안 쓰면 첫 Role, 컨설턴트를 안 쓰면 쓰는 Role 첫째
  const used = roles().map(r => r.k); const ks = routeAll(text, files).filter(k => used.includes(k));
  if (ks.length >= 2) return used.includes('pm') ? 'pm' : ks[0]; if (ks.length === 1) return ks[0];
  return used.includes('consultant') || !used.length ? 'consultant' : used[0];
}
/** 컨설턴트 결과 JSON 의 role_tasks([{ role, title, text }]) 를 역할 큐에 넣음 */
function addFromConsult(out, ref) {
  const L = out && Array.isArray(out.role_tasks) ? out.role_tasks : []; const r = [];
  for (const [i, x] of L.slice(0, 20).entries()) { if (!x || !(x.text || x.title)) continue; const t = add({ role: x.role, title: x.title, text: x.text || x.title, from: 'consult', ref: `${ref || 'consult'}#${i}` }); if (t && t.id) r.push(t.id); }
  return r;
}

// ── 프롬프트 ──
function workMode() { try { const h = require('./vibe-ctx').readHarnessOf(P()) || {}; return String(h.repairScope || ''); } catch { return ''; } }
function modeNote(r) { const pv = proj(); return r.scope === 'febe' && workMode() === 'DB_ONLY' ? `작업 모드 = DB MODE. ${pv.fe}, ${pv.be}` + ' 파일은 고치지 않고 가이드(파일:라인, 변경 전, 변경 후, 이유, 검증법)만 Doc/VMO_ROLES/' + r.k + '/ 에 씀.' : ''; }
function skillLine(r) { let s = ''; try { const sk = mod('orch-skills'); if (sk && sk.promptNote) s = sk.promptNote(r.k, r.skills); } catch (e) { errlog.note('orch-roles', 'skillNote', e); } return s || (r.skills.length ? `쓸 수 있는 스킬: ${r.skills.join(', ')} (Skill 도구로 불러 씀)` : ''); }
// 2026-12-08 사용자 지시: DBA 역할에 ERD(DA#) 생성, 보완. DB 는 사전 뷰만 읽음. DA# 화면 가져오기, 내보내기는 사람이 함(DA# 명령줄, API 미확인)
const ERD_DIR = 'Doc/VMO_ROLES/dba/erd';
function erdNote(r) { return r.k !== 'dba' ? '' : [`ERD(DA#): 생성 자료 = python tools/Erd/erd_da.py export --conn tobe --owner SCM_MGR [--like TB_DM_%] --name <업무 영역> --out ${ERD_DIR}/<yyyymmdd> (DDL, 표 CSV, 스냅샷).`,
  `보완 점검 = python tools/Erd/erd_da.py diff --model <DA# 에서 내보낸 .sql/.csv/.xlsx> --out ${ERD_DIR}/diff. DA# 모델 파일 자리 = ${ERD_DIR}/model/. DB 에 쓰지 않음. DA# 반영은 사람이 하므로 결과에 반영할 파일과 순서를 적음.`].join('\n'); }
/** 개선안 20261216042709_INC: 역할 스킬 SKILL.md 경로 목록(tools/Role/<역할>/skills/role-<역할>-<주제>/SKILL.md). .claude/skills 로 복사하지 않고 Role 프롬프트에만 넣어 Read 로 읽게 함 */
function roleSkillFiles(k) { let ds = []; try { ds = fs.readdirSync(path.join(P().root, 'tools', 'Role', k, 'skills'), { withFileTypes: true }); } catch { return []; } return ds.filter(d => d.isDirectory() && d.name.toLowerCase().startsWith(`role-${k}-`) && fs.existsSync(path.join(P().root, 'tools', 'Role', k, 'skills', d.name, 'SKILL.md'))).map(d => `tools/Role/${k}/skills/${d.name}/SKILL.md`).sort(); }
function ownSkillLine(r) { const fl = roleSkillFiles(r.k); return fl.length ? `역할 스킬(Skill 도구 목록에 없음. 주제가 맞으면 Read 로 읽고 따름): ${fl.join(', ')}` : ''; }
// 개선안 20261218021158_SELF: persona 프로젝트 소개 줄 = 선택한 프로젝트 vibe/project.json name, root, packs(asisLang, tobeFe, tobeBe, tobeDb)
//   NSCM 프로젝트(이름에 NSCM 또는 이름 없음, 팩이 NSCM 팩과 같음)와 값이 없을 때 = 종전 글자
const PROJ_LINE_DEF = 'LG Energy Solution NSCM(C:\\Projects\\NSCM). AS-IS C#.NET WinForms → TO-BE React 18 + Spring Boot 3.5 + Oracle 19c';
const PACK_NSCM = { asisLang: 'csharp-winforms', tobeFe: 'react18-nscm', tobeBe: 'springboot35-mybatis', tobeDb: 'oracle19c' };
const PACK_LABEL = { 'csharp-winforms': 'C#.NET WinForms', powerbuilder: 'PowerBuilder', 'react18-nscm': 'React 18', 'springboot35-mybatis': 'Spring Boot 3.5', oracle19c: 'Oracle 19c', mssql: 'MSSQL' };
function projLine() {
  const isO = x => !!x && typeof x === 'object' && !Array.isArray(x); let root = ''; try { root = (getPaths && getPaths() || {}).root || ''; } catch { root = ''; }
  if (!root) return PROJ_LINE_DEF;
  let pj = {}; try { const r = require('./vibe-ctx').loadProject(root); if (r && !r.error && isO(r.data)) pj = r.data; } catch { pj = {}; }
  const pk = isO(pj.packs) ? pj.packs : {}; const name = String(pj.name || '').trim();
  const has = Object.keys(PACK_NSCM).some(k => pk[k]);
  if (!name && !has) return PROJ_LINE_DEF;
  if ((!name || /NSCM/.test(name)) && Object.keys(PACK_NSCM).every(k => !pk[k] || pk[k] === PACK_NSCM[k])) return PROJ_LINE_DEF;
  const lb = k => pk[k] ? (PACK_LABEL[pk[k]] || String(pk[k])) : '';
  const tobe = ['tobeFe', 'tobeBe', 'tobeDb'].map(lb).filter(Boolean).join(' + ');
  const head = `${name || pj.id || path.basename(root)}(${String(pj.root || root)})`;
  const as = lb('asisLang');
  return [head, as || tobe ? `${as ? `AS-IS ${as}` : ''}${as && tobe ? ' → ' : ''}${tobe ? `TO-BE ${tobe}` : ''}` : ''].filter(Boolean).join('. ');
}
function persona(r) { return [`역할: 너는 VibeManager VMO 의 ${r.ko}(${r.en})다. 맡는 일: ${r.duty}.`, `프로젝트: ${projLine()}. 규칙은 CLAUDE.md 를 따름.`, `쓰기 범위: ${r.write.join(', ')}, 역할 도구 tools/Role/${r.k}/, 역할 스킬 tools/Role/${r.k}/skills/role-${r.k}-<주제>/SKILL.md(.claude/ 는 Claude Code 가 쓰기를 막으므로 직접 쓰지 않음. .claude/skills/ 로 복사하지 않음). 범위 밖 파일은 고치지 않고 결과에 '범위 밖 필요'로 적음.`, modeNote(r), erdNote(r), skillLine(r), ownSkillLine(r)].filter(Boolean).join('\n'); }
function classifyPrompt(r, t) {
  return [persona(r), '', `[작업 ${t.id}] ${t.title}`, t.text, '',
    '이번 실행은 읽기 전용 분류임. 파일을 고치지 않음. Read, Glob, Grep, Skill 만 씀.',
    '판정 기준: 고칠 파일이 5개 이하이고, 한 번에 끝나며, 플랜이나 단계 나눔이 필요 없으면 small. 화면 2개 이상, 단계 2개 이상, DB 적용 순서, 플랜 수립 중 하나라도 필요하면 batch.',
    '마지막에 JSON 코드 블록 1개만 출력: {"size":"small|batch","reason":"한 줄","files":["저장소 기준 경로"],"plan":["단계"],"need_skills":["부족한 지식 또는 스킬 이름"]}'].join('\n');
}
// PM 나누기(읽기 전용). 나눈 작업은 역할 큐에 넣고 PM 작업은 '나눔' 상태로 하위 작업 끝을 기다림
function splitPrompt(r, t) {
  const rs = roles().filter(x => x.k !== 'pm').map(x => `${x.k} = ${x.ko}(${x.en}): ${x.duty}`);
  return [persona(r), '', `[작업 ${t.id}] ${t.title}`, t.text, '',
    '이번 실행은 읽기 전용 나누기임. 파일을 고치지 않음. Read, Glob, Grep, Skill 만 씀. 근거 파일을 읽고 나눔.',
    '맡길 수 있는 Role:', ...rs, '',
    '규칙: 한 Role 이 한 번에 끝낼 단위로 나눔. 같은 Role 일이 이어지면 1개로 합침. 앞 작업이 끝나야 시작할 수 있으면 after 에 앞 작업 번호(0부터)를 적음. 작업은 12개 이하.',
    '마지막에 JSON 코드 블록 1개만 출력: {"summary":"나눈 이유 한 줄","tasks":[{"role":"Role 키","title":"제목","text":"할 일, 근거 파일, 끝난 기준","after":[0]}]}'].join('\n');
}
function execPrompt(r, t, c) {
  return [persona(r), '', `[작업 ${t.id}] ${t.title}`, t.text, '', `[분류 결과] ${JSON.stringify({ reason: c.reason, files: c.files, plan: c.plan })}`, '',
    '바로 수행함. 고친 뒤 고친 파일을 다시 읽어 확인함. 시험이 있으면 돌림. 감, 예측으로 결과를 쓰지 않음.',
    '마지막에 JSON 코드 블록 1개만 출력: {"done":true|false,"summary":"한두 줄","files_changed":["경로"],"skills_used":["스킬 이름"],"need_skills":["부족했던 지식"],"lesson":"다음 작업에 남길 것 한 줄"}'].join('\n');
}

// ── R3 담당자 풀 ──
function overlap(files) { const f = new Set((files || []).map(x => slash(x).toLowerCase())); if (!f.size) return ''; for (const [id, r] of running) { if (r.stage !== 'run') continue; for (const x of r.files || []) if (f.has(slash(x).toLowerCase())) return `${id} 가 ${x} 를 고치는 중`; } return ''; }
function gate() {
  let L = null; try { const g = mod('ai-gate'); L = g ? g.check(P()) : null; } catch (e) { L = null; }
  if (L && L.stop) return L.why || 'AI 한도 또는 PC 메모리 부족';
  return '';
}
function runnerOf() { if (opts.runner) return opts.runner; const ag = mod('orch-agent'); return ag ? ag.runClaude : null; }
// 개선안 20261212091100_SELF: 역할 작업, 스스로 점검은 withLock 을 거치지 않아 ai.slot 기록이 없었음. 시작부터 끝(분류 전 준비, 결과 정리, 게이트 포함)까지 take, free 를 남김(U3 점유 장부). 에이전트 자리(busy)는 종전대로 잡지 않음
function slotEv(state, owner, t0) { try { const ev = mod('orch-events'); if (!ev || !getPaths) return; ev.init(P().vibeDir); ev.emit('ai.slot', Object.assign({ state, owner: String(owner).slice(0, 80), kind: 'other' }, state === 'free' ? { ms_run: Date.now() - t0 } : {})); } catch (e) { errlog.note('orch-roles', 'slotEv', e); } }
async function withSlot(owner, fn) { const t0 = Date.now(); slotEv('take', owner, t0); try { return await fn(); } finally { slotEv('free', owner, t0); } }
function allTasks() { const out = []; for (const k of KEYS) for (const t of tasks(k)) out.push(t); return out; }
/** 시작할 작업 고르기(역할별 담당자 수, 전체 상한). 반환 = 시작한 작업 id 목록 */
function schedule() {
  if (disposed || !getPaths) return [];
  const c = cfg(); if (c.roleEnabled === false) { holdWhy = '역할 작업 꺼짐(orch.roleEnabled false)'; return []; }
  const g = gate(); if (g) { holdWhy = g; holdAt = Date.now(); changed(); return []; } holdWhy = '';
  const started = []; const max = Math.max(1, Number(c.roleMaxTotal) || 4);
  const st = new Map(allTasks().map(x => [x.id, x.status])); // PM 이 나눈 작업의 앞 작업(after) 확인
  const afterWhy = t => { const a = Array.isArray(t.after) ? t.after : []; if (!a.length) return ''; const bad = a.find(id => /^(fail|stop|hold)$/.test(st.get(id) || '')); if (bad) return `hold:${bad}`; const w = a.find(id => st.get(id) !== 'done'); return w ? `wait:${w}` : ''; };
  for (const r of roles()) {
    let busyN = [...running.values()].filter(x => x.role === r.k).length;
    // 2026-12-08 사용자 '담당자가 스스로 찾은 업무의 사이즈에 따라서 자동으로 인원배정': 담당자 수 = 시작할 수 있는 작업 수만큼 자동(역할별 roleWorkerMax, 전체 roleMaxTotal 까지).
    //   큰 작업(batch)은 BATCH JOB 으로 넘어가 거기서 병렬. harness orch.roles.<역할>.workers 0 만 그 역할 멈춤
    const cap = r.paused ? 0 : r.workerMax;
    for (const t of tasks(r.k)) {
      if (running.size + scanning.size >= max || busyN >= cap) break;
      if (!/^(wait|wait-file)$/.test(t.status) || running.has(t.id)) continue;
      if (t.status === 'wait-file' && t.cls && overlap(t.cls.files)) continue;
      { const aw = afterWhy(t); if (aw.startsWith('hold:')) { upd(r.k, t.id, { status: 'hold', result: `앞 작업 ${aw.slice(5)} 이 끝나지 못해 보류(다시 = 앞 작업을 다시 돌린 뒤)`, endAt: nowLocal() }); continue; } if (aw) { if (t.result !== `앞 작업 대기: ${aw.slice(5)}`) upd(r.k, t.id, { result: `앞 작업 대기: ${aw.slice(5)}` }); continue; } }
      running.set(t.id, { role: r.k, files: [], stage: 'classify', t0: Date.now() }); busyN++; started.push(t.id);
      withSlot(`role_${t.id}`, () => work(r, t)).catch(e => { errlog.note('orch-roles', 'work', e); failTask(r.k, t.id, 'system', `예외: ${String((e && e.message) || e)}`, { result: String((e && e.message) || e).slice(0, 300), endAt: nowLocal() }); running.delete(t.id); changed(); });
    }
  }
  return started;
}
/** 2026-12-08 역할 스킬 게시. 개선안 20261216042709_INC: .claude/skills 로 복사하면 VMO, VMA, VMU 모든 세션 스킬 목록에 들어가므로 복사하지 않음. Role 프롬프트가 ownSkillLine 으로 tools/Role 경로를 넣음. 반환 = 빈 목록(호환용) */
function publishSkills(k) { void k; return []; }
function logAdd(t, s) { t.log = (t.log || []).concat([`${nowLocal()} ${s}`]).slice(-30); }

// ── 개선안 20261209071023_INC: Role 작업이 VM 코드(tools/VibeManager, Harness, E2E, Docs)를 고쳤을 때 ──
//   종전 = 작업 로그에 '범위 밖 수정'만 남고 설치본은 옛 코드로 돌아 S3 사건이 남음(RT20261209_030450_consultant_15, orch-roles.js 54938 대 54285)
//   지금 = 실행 전 분류 파일 중 VM 코드 사본(.vibe/orch/roles/<역할>/bak/<작업>/) → 실행 뒤 범위 밖 VM 코드가 있으면 자가진단 개선안 반영과 같은 게이트(orch-selfcheck.gate: 구문 검사, test/run_all.js, 정의 정합)
//   반영 전 상태 = 마지막 자가진단 결과(result.json)의 실패 항목. 새로 어긋난 항목 비교 = orch-improve.gateNewBad
//   통과 = tools/VibeManager 파일 설치 폴더 복사(syncInstalled), 다시 읽기(applySynced), CHANGELOG 절. 실패 = 사본으로 되돌리고 작업 fail. 끄기 orch.roleVmGate false
const VM_CODE_RE = /^tools\/(?:VibeManager|Harness|E2E|Docs)\/(?!.*\.bak_).+\.(?:js|cjs|mjs|py|ps1)$/i;
const vmCode = list => [...new Set((list || []).map(x => slash(x).replace(/^\.\//, '')).filter(x => VM_CODE_RE.test(x)))];
const bakDir = (k, id) => path.join(rDir(), k, 'bak', id);
/** 실행 전 사본. 반환 { <저장소 경로>: 'copy' | 'new' } */
function snapVm(k, id, files) {
  const out = {};
  for (const f of vmCode(files)) {
    const a = path.join(P().root, f);
    try { if (fs.existsSync(a)) { const b = path.join(bakDir(k, id), f); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); out[f] = 'copy'; } else out[f] = 'new'; } catch (e) { errlog.note('orch-roles', 'snapVm', e); }
  }
  return out;
}
/** 사본으로 되돌림. 사본이 없는 파일은 none(되돌리지 못함) */
function restoreVm(k, id, snap, files) {
  const done = [], none = [];
  for (const f of files) {
    const how = snap && snap[f]; const a = path.join(P().root, f);
    try { if (how === 'copy') { fs.copyFileSync(path.join(bakDir(k, id), f), a); done.push(f); } else if (how === 'new') { if (fs.existsSync(a)) fs.unlinkSync(a); done.push(f); } else none.push(f); } catch (e) { none.push(`${f}(${e.message})`); }
  }
  return { done, none };
}
/** 반영 전 상태 = 마지막 자가진단 결과의 S1, S2, S4 실패 항목(gate() 의 failItems 와 같은 키) */
function preFail(sc) {
  let c = {}; try { c = (sc.result && sc.result().checks) || {}; } catch { c = {}; }
  const detailKeys = [], keyText = [];
  for (const i of ['S1', 'S2', 'S4']) { const x = c[i]; if (!x || x.status !== 'fail') continue; for (const it of x.items || []) { if (it.level === 'warn') continue; const kk = String(it.key || it.what); detailKeys.push(kk.startsWith(`${i}|`) ? kk : `${i}|${kk}`); keyText.push(`${i} ${it.what}: ${it.detail}`.slice(0, 300)); } }
  return { detail: [], detailKeys, keyText };
}
function clRole(r, t, files, g, sy) {
  try {
    const f = path.join(P().root, 'tools', 'VibeManager', 'CHANGELOG.md'); if (!fs.existsSync(f)) return false;
    const now = nowLocal(); const dDT = now.slice(0, 16); const one = x => String(x || '').replace(/\s+/g, ' ').trim();
    const reload = (sy.copied || []).some(x => !/^test[\\/]/i.test(String(x))) || (sy.fail || []).length;
    const L = [`## (판 번호 없음, VM 저장소 + 설치 폴더) VMO Role 작업 반영: ${one(t.title).slice(0, 120)} (${dDT})`,
      `- VMO(${dDT}): ${r.ko} Role 작업 ${t.id} 이 쓰기 범위 밖 VM 코드를 고쳐 반영 게이트를 거침.`,
      `- 변경: 파일 ${files.join(', ')}. 설치 폴더 복사 ${(sy.copied || []).length}개${(sy.fail || []).length ? `, 복사 실패 ${sy.fail.length}개` : ''}.`,
      `- 확인(${now.slice(11, 16)} 실행): ${one(g.text).slice(0, 600)}.`,
      ...(reload ? ['- 미확인: VS Code 실화면(창 다시 로드 필요).'] : []),
      `- 되돌리기: ${path.relative(P().root, bakDir(r.k, t.id)).replace(/\\/g, '/')}/ 사본(설치 폴더는 같은 파일 .bak_ 사본).`];
    const old = fs.readFileSync(f, 'utf8'); const eol = old.includes('\r\n') ? '\r\n' : '\n';
    const txt = L.join(eol) + eol + eol + old;
    let fr = null; try { fr = require('./fs-retry'); } catch { fr = null; }
    if (fr && (fr.writeFileAtomic || fr.writeFileSyncRetry)) (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, txt, 'utf8'); else fs.writeFileSync(f, txt, 'utf8');
    return true;
  } catch (e) { errlog.note('orch-roles', 'clRole', e); return false; }
}
/** 반환 { ok, text, newBad, copied, reverted, none, why } */
async function vmGate(r, t, files, snap) {
  const sc = mod('orch-selfcheck'); const im = mod('orch-improve');
  const fail = why => { const rv = restoreVm(r.k, t.id, snap, files); return { ok: false, why, text: '', newBad: [], copied: [], reverted: rv.done, none: rv.none }; };
  if (!sc || typeof sc.gate !== 'function') return fail('게이트 함수 없음(orch-selfcheck.gate)');
  let g = null; try { g = await sc.gate({ targets: files, propId: t.id }); } catch (e) { return fail(`게이트 실행 실패: ${e.message}`); }
  const pre = preFail(sc);
  const newBad = im && typeof im.gateNewBad === 'function' ? im.gateNewBad(pre, g) : (g.detailKeys || []).filter(x => !pre.detailKeys.includes(x));
  const s2skip = !g.ok && !(g.bad || []).length; // gate() ok = !bad.length && S2 실행됨
  if (newBad.length || g.stale || s2skip) { const why = newBad.length ? `새로 어긋남 ${newBad.length}건: ${newBad.slice(0, 3).join(' / ')}` : g.stale ? '점검 도중 VM 파일이 계속 바뀜' : '시험 결과 없음'; return Object.assign(fail(why.slice(0, 500)), { text: g.text || '' }); }
  const vmRel = files.filter(f => /^tools\/VibeManager\//i.test(f)).map(f => f.slice('tools/VibeManager/'.length));
  let sy = { copied: [], fail: [] };
  if (vmRel.length && typeof sc.syncInstalled === 'function') { try { sy = sc.syncInstalled(`VMO Role ${r.ko}`, `role${nowLocal().slice(11, 16).replace(':', '')}`, vmRel) || sy; if ((sy.copied || []).length && typeof sc.applySynced === 'function') sc.applySynced(sy.copied); } catch (e) { errlog.note('orch-roles', 'syncInstalled', e); sy = { copied: [], fail: [String(e.message || e)] }; } }
  clRole(r, t, files, g, sy);
  return { ok: true, text: g.text || '', newBad: [], copied: sy.copied || [], syncFail: sy.fail || [], reverted: [], none: [] };
}
async function work(r, t0) {
  const run = runnerOf(); const ag = mod('orch-agent'); if (!run) throw new Error('runClaude 없음');
  const k = r.k;
  let t = upd(k, t0.id, { status: 'classify', startAt: nowLocal(), worker: [...running.values()].filter(x => x.role === k).length });
  if (k === 'pm') return pmSplit(r, t, run, ag);
  let c = t.cls || null;
  if (!c) {
    const wave = `role_${t.id}_c`; running.get(t.id).wave = wave;
    const cAt = Date.now();
    const res = await run(classifyPrompt(r, t), { wave, label: `${r.en} classify ${t.title}`.slice(0, 120), allowedTools: RO_TOOLS, permissionMode: 'default' });
    if (stopped(k, t.id)) { running.delete(t.id); changed(); return; }
    if (res && res.limited) { upd(k, t.id, { status: 'wait', result: `멈춤: ${res.why || 'AI 한도'}` }); running.delete(t.id); holdWhy = res.why || ''; changed(); return; }
    // 개선안 20261216113935_SELF: 분류 실행 시간 초과도 실행 단계와 같이 보류(합 기준 넘으면 SKIP). system 실패로 남기지 않음
    if (res && res.timedOut) { const cSec = Math.round((Date.now() - cAt) / 1000); const tm = timeoutMark(t.spentSec, cSec); t = tasks(k).find(x => x.id === t.id) || t; logAdd(t, `분류 ${tm.result}`); upd(k, t.id, Object.assign(tm, { endAt: nowLocal(), sec: cSec, log: t.log, logFile: res.log || '' })); running.delete(t.id); changed(); setTimeout(kick, 50); return; }
    let jo = { out: null }; try { jo = ag && ag.jsonOrRetry ? await ag.jsonOrRetry(res, { runner: run, wave: `${wave}r`, allowedTools: RO_TOOLS }) : { out: (ag && ag.lastJsonBlock ? ag.lastJsonBlock(res && res.text) : null) }; } catch (e) { jo = { out: null }; }
    c = jo.out; t = tasks(k).find(x => x.id === t.id) || t;
    if (!c || !/^(small|batch)$/.test(String(c.size))) { failTask(k, t.id, 'system', `분류 결과 JSON 없음(${res && res.ok ? '응답 있음' : '실행 실패'})`, { result: `분류 결과 JSON 없음(${res && res.ok ? '응답 있음' : '실행 실패'})`, endAt: nowLocal(), log: (t.log || []).concat([`${nowLocal()} 분류 실패`]) }); running.delete(t.id); changed(); return; }
    c = { size: c.size, reason: String(c.reason || '').slice(0, 300), files: (Array.isArray(c.files) ? c.files : []).map(String).slice(0, 40), plan: (Array.isArray(c.plan) ? c.plan : []).map(String).slice(0, 30), need_skills: (Array.isArray(c.need_skills) ? c.need_skills : []).map(String).slice(0, 10) };
    logAdd(t, `분류 ${c.size}: ${c.reason}`); upd(k, t.id, { cls: c, files: c.files, log: t.log });
    try { const sk = mod('orch-skills'); if (sk && sk.noteNeed && c.need_skills.length) sk.noteNeed(k, c.need_skills, t.id); } catch (e) { errlog.note('orch-roles', 'noteNeed', e); }
  }
  if (c.size === 'batch') {
    const b = mod('orch-batch'); let rq = null;
    try { rq = b && b.request ? b.request({ title: `[${r.en}] ${t.title}`.slice(0, 80), text: [`역할 ${r.ko} 작업 ${t.id}`, t.text, '', '[분류 결과]', c.reason, ...(c.plan || []).map((s, i) => `${i + 1}. ${s}`), ...(c.files.length ? ['[대상 파일]', ...c.files] : [])].join('\n'), role: k }) : null; } catch (e) { rq = { error: String(e.message || e) }; }
    if (!rq || rq.error) failTask(k, t.id, 'system', `BATCH JOB 이관 실패: ${(rq && rq.error) || '요청 함수 없음'}`, { result: `BATCH JOB 이관 실패: ${(rq && rq.error) || '요청 함수 없음'}`, endAt: nowLocal() });
    else { t = tasks(k).find(x => x.id === t.id) || t; logAdd(t, `BATCH JOB 요청 ${rq.id}`); upd(k, t.id, { status: 'batch', batchId: rq.id, result: `BATCH JOB 요청 ${rq.id}`, log: t.log }); }
    running.delete(t.id); changed(); setTimeout(kick, 50); return;
  }
  const ov = overlap(c.files); if (ov) { upd(k, t.id, { status: 'wait-file', result: `파일 대기: ${ov}` }); running.delete(t.id); changed(); return; }
  const g = gate(); if (g) { upd(k, t.id, { status: 'wait', result: `멈춤: ${g}` }); running.delete(t.id); holdWhy = g; changed(); return; }
  const rr = running.get(t.id); rr.stage = 'run'; rr.files = c.files; const wave = `role_${t.id}_x`; rr.wave = wave;
  upd(k, t.id, { status: 'run' });
  const snap = cfg().roleVmGate !== false ? snapVm(k, t.id, c.files) : {}; // 개선안 20261209071023_INC: VM 코드 실행 전 사본
  const res = await run(execPrompt(r, t, c), { wave, label: `${r.en} ${t.title}`.slice(0, 120) });
  if (stopped(k, t.id)) { running.delete(t.id); changed(); return; }
  if (res && res.limited) { upd(k, t.id, { status: 'wait', result: `멈춤: ${res.why || 'AI 한도'}` }); running.delete(t.id); holdWhy = res.why || ''; changed(); return; }
  let out = null; try { out = ag && ag.jsonOrRetry ? (await ag.jsonOrRetry(res, { runner: run, wave: `${wave}r` })).out : null; } catch { out = null; }
  const writes = [...new Set(((res && res.writes) || []).map(slash))]; const root = slash(P().root).toLowerCase();
  const rel = writes.map(w => { const l = w.toLowerCase(); return l.startsWith(root + '/') ? w.slice(root.length + 1) : w; });
  const own = [k].concat(t.from === 'pm' && t.parent ? ['pm'] : []); // 2026-12-08 PM 이 나눈 작업은 PM 도구, 스킬 자리도 범위 안(PM 은 나누기만 하고 직접 수행하지 않음)
  const outside = rel.filter(w => !r.write.some(p => w.toLowerCase().startsWith(slash(p).toLowerCase())) && !/^\.vibe\//i.test(w) && !own.some(o => w.toLowerCase().startsWith(`.claude/skills/role-${o}-`) || w.toLowerCase().startsWith(`tools/role/${o}/`))); // 역할 자체 스킬(R6), 역할 도구(기능 구현)는 범위 안
  let ok = !!(res && res.ok) && !!(out && out.done !== false);
  const vmOut = cfg().roleVmGate !== false ? vmCode(outside) : []; let vg = null; // 개선안 20261209071023_INC: 범위 밖 VM 코드 = 반영 게이트
  if (vmOut.length) { /* 게이트 동안 rr.stage 는 run 유지(같은 파일 작업 대기) */ try { vg = await vmGate(r, t, vmOut, snap); } catch (e) { vg = { ok: false, why: `게이트 예외: ${e.message}`, reverted: [], none: vmOut, copied: [] }; } if (!vg.ok) ok = false; }
  t = tasks(k).find(x => x.id === t.id) || t; logAdd(t, `${ok ? '완료' : '실패'}${outside.length ? ` · 범위 밖 수정 ${outside.join(', ')}` : ''}`);
  if (vg) logAdd(t, vg.ok ? `VM 코드 게이트 통과, 설치 폴더 복사 ${vg.copied.length}개: ${vg.text}`.slice(0, 600) : `VM 코드 게이트 실패(${vg.why}), 되돌림 ${vg.reverted.join(', ') || '없음'}${vg.none.length ? `, 사본 없어 되돌리지 못함 ${vg.none.join(', ')}` : ''}`.slice(0, 600));
  const vmNote = vg ? (vg.ok ? `[VM 코드 게이트 통과, 설치 폴더 복사 ${vg.copied.length}개] ` : `[VM 코드 게이트 실패: ${vg.why}. 되돌림 ${vg.reverted.length}개${vg.none.length ? `, 되돌리지 못함 ${vg.none.length}개` : ''}] `) : '';
  const secRun = Math.round((Date.now() - (running.get(t.id) || {}).t0) / 1000) || 0;
  if (!ok && res && res.timedOut) { const tm = timeoutMark(t.spentSec, secRun); logAdd(t, tm.result); upd(k, t.id, Object.assign(tm, { endAt: nowLocal(), sec: secRun, changed: rel.slice(0, 40), outside, log: t.log, logFile: res.log || '', ...(vg ? { vmGate: { ok: vg.ok, why: vg.why || '', text: String(vg.text || '').slice(0, 600), files: vmOut, copied: vg.copied || [], reverted: vg.reverted || [], none: vg.none || [] } } : {}) })); running.delete(t.id); changed(); setTimeout(kick, 50); return; }
  const fm = ok ? null : !(res && res.ok) ? failMark(k, t.id, 'system', '실행 실패') : !out ? failMark(k, t.id, 'system', '결과 JSON 없음') : (vg && !vg.ok && /^게이트 예외/.test(String(vg.why || ''))) ? failMark(k, t.id, 'system', String(vg.why)) : failMark(k, t.id, 'normal', vg && !vg.ok ? `VM 코드 게이트 실패: ${vg.why || ''}` : 'AI 결과 done false');
  upd(k, t.id, { status: ok ? 'done' : 'fail', ...(fm ? { failKind: fm.failKind, failWhy: fm.failWhy } : {}), endAt: nowLocal(), sec: Math.round((Date.now() - (running.get(t.id) || {}).t0) / 1000) || 0, result: (vmNote + String((out && out.summary) || (res && res.text) || '')).slice(0, 600), changed: rel.slice(0, 40), outside, log: t.log, logFile: (res && res.log) || '', ...(vg ? { vmGate: { ok: vg.ok, why: vg.why || '', text: String(vg.text || '').slice(0, 600), files: vmOut, copied: vg.copied || [], reverted: vg.reverted || [], none: vg.none || [] } } : {}) });
  if (ok && t.from === 'self-cap' && /^cap:/.test(t.ref)) { try { capAdd(k, { topic: t.ref.split(':').slice(2).join(':'), name: t.title.replace(/^\[기능\]\s*/, ''), files: rel.slice(0, 10), task: t.id, at: nowLocal(), use: String((out && out.summary) || '').slice(0, 300) }); } catch (e) { errlog.note('orch-roles', 'capAdd', e); } }
  try { const sk = mod('orch-skills'); if (sk && out) { if (sk.noteUse) sk.noteUse(k, out.skills_used || [], t.id); if (sk.noteNeed && Array.isArray(out.need_skills) && out.need_skills.length) sk.noteNeed(k, out.need_skills, t.id, out.lesson); } } catch (e) { errlog.note('orch-roles', 'skills', e); }
  running.delete(t.id); changed(); setTimeout(kick, 50);
  try { const sk = mod('orch-skills'); if (sk && sk.discover && !opts.noSkillFind) sk.discover(k).then(x => { if (x && (x.ok || x.approve)) changed(); }, e => errlog.note('orch-roles', 'discover', e)); } catch (e) { errlog.note('orch-roles', 'discover', e); } // R7 쌓인 부족 지식 → 스킬 찾기, 허용 출처 설치
}

// ── PM 나누기(2026-12-08) ──
async function pmSplit(r, t, run, ag) {
  const k = r.k; const wave = `role_${t.id}_c`; running.get(t.id).wave = wave;
  const res = await run(splitPrompt(r, t), { wave, label: `${r.en} split ${t.title}`.slice(0, 120), allowedTools: RO_TOOLS, permissionMode: 'default' });
  if (stopped(k, t.id)) { running.delete(t.id); changed(); return; }
  if (res && res.limited) { upd(k, t.id, { status: 'wait', result: `멈춤: ${res.why || 'AI 한도'}` }); running.delete(t.id); holdWhy = res.why || ''; changed(); return; }
  let out = null; try { out = ag && ag.jsonOrRetry ? (await ag.jsonOrRetry(res, { runner: run, wave: `${wave}r`, allowedTools: RO_TOOLS })).out : null; } catch { out = null; }
  const L = out && Array.isArray(out.tasks) ? out.tasks.filter(x => x && (x.text || x.title)).slice(0, 12) : [];
  t = tasks(k).find(x => x.id === t.id) || t;
  if (!L.length) { logAdd(t, '나누기 실패'); failTask(k, t.id, 'system', `나누기 결과 JSON 없음(${res && res.ok ? '응답 있음' : '실행 실패'})`, { result: `나누기 결과 JSON 없음(${res && res.ok ? '응답 있음' : '실행 실패'})`, endAt: nowLocal(), log: t.log, logFile: (res && res.log) || '' }); running.delete(t.id); changed(); return; }
  const ids = [];
  for (const [i, x] of L.entries()) {
    const rk = KEYS.includes(x.role) && x.role !== 'pm' ? x.role : (() => { const z = route(`${x.title || ''}\n${x.text || ''}`); return z === 'pm' ? 'consultant' : z; })();
    const after = (Array.isArray(x.after) ? x.after : []).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < i).map(n => ids[n]).filter(Boolean);
    const c = add({ role: rk, title: x.title, text: `${x.text || x.title}\n\n[PM ${t.id} 나눔 ${i + 1}/${L.length}] ${t.title}`, from: 'pm', ref: `${t.id}#${i}`, parent: t.id, after, noKick: true });
    ids.push(c && c.id ? c.id : null);
  }
  const kids = ids.filter(Boolean);
  logAdd(t, `나눔 ${kids.length}건: ${String(out.summary || '').slice(0, 200)}`);
  upd(k, t.id, { status: 'split', children: kids, result: `나눔 ${kids.length}건(${L.map(x => x.role).join(', ')}). ${String(out.summary || '').slice(0, 300)}`, log: t.log, logFile: (res && res.log) || '' });
  running.delete(t.id); changed(); setTimeout(kick, 50);
}
/** PM 작업 = 나눈 작업이 모두 끝나면 완료, 하나라도 실패, 중지, 보류로 끝나고 남은 일이 없으면 실패 */
function syncPm() {
  const all = new Map(allTasks().map(x => [x.id, x])); const a = tasks('pm'); let ch = false;
  for (const t of a) { if (t.status !== 'split' || !Array.isArray(t.children) || !t.children.length) continue;
    const ss = t.children.map(id => (all.get(id) || {}).status || 'lost'); const left = ss.filter(s => !/^(done|fail|stop|hold|lost)$/.test(s)).length; if (left) continue;
    const okN = ss.filter(s => s === 'done').length; t.status = okN === ss.length ? 'done' : 'fail'; t.endAt = nowLocal(); t.result = `나눈 작업 끝 ${okN}/${ss.length}${okN < ss.length ? ` · 끝나지 않음 ${ss.length - okN}건` : ''}`; ch = true;
    if (t.status === 'fail') { const bad = t.children.map(id => all.get(id) || { status: 'lost' }).filter(x => x.status !== 'done'); Object.assign(t, failMark('pm', t.id, inheritKind(bad), `하위 작업 끝나지 않음 ${bad.length}건${bad.some(x => x.failKind === 'system' || x.status === 'lost') ? '(하위 시스템 오류)' : ''}`)); }
    if (t.status === 'done' && t.from === 'self-cap' && /^cap:/.test(t.ref || '')) { // 2026-12-09 PM 기능 작업은 하위 작업이 만들므로 work() 대신 여기서 기록. 원장은 기능을 찾은 Role(ref 의 cap:<Role>)
      try { const kids = t.children.map(id => all.get(id)).filter(Boolean); const ck = t.ref.split(':')[1]; capAdd(KEYS.includes(ck) ? ck : 'pm', { topic: t.ref.split(':').slice(2).join(':'), name: String(t.title || '').replace(/^\[기능\]\s*/, ''), files: [...new Set(kids.flatMap(c => Array.isArray(c.changed) ? c.changed : []))].slice(0, 10), task: t.id, at: nowLocal(), use: kids.map(c => String(c.result || '')).filter(Boolean).join(' / ').slice(0, 300) }); } catch (e) { errlog.note('orch-roles', 'capAdd pm', e); } } }
  if (ch) { saveTasks('pm', a); changed(); } return ch;
}

// ── 스스로 점검(2026-12-08 사용자 '원래의 목적은 Role 별로 스스로 문제를 찾아 해결하는 기능') ──
//   역할마다 orch.roleScanMin(기본 240분)에 1번, 읽기 전용으로 자기 영역을 점검해 문제를 찾고 자기 큐에 넣음(from self).
//   찾은 문제는 같은 키(key)로 7일 안에 다시 넣지 않음. 큐에 열린 자기 작업이 roleScanSkipOpen(기본 3)건 이상이면 점검을 미룸.
//   VMO 가 이미 다루는 열린 사건, 승인 대기 개선안은 목록으로 주고 겹치면 넣지 않게 함(사건 조치는 종전대로 에이전트)
// 개선안 20261217230708_SELF_2: 점검 문구의 FE, BE, AS-IS 경로 = 선택한 프로젝트 값(mkScan). SCAN = NSCM 값(내보내기 호환)
const mkScan = ({ fe, be, asisSrc: as }) => ({
  consultant: 'VM(VibeManager) 목적, 방향 점검(종전 큰 그림 점검, 컨설팅을 맡음): 사용자 지시 메모리(~/.claude/projects/C--Projects-NSCM/memory/MEMORY.md), Doc/VM_*_PLAN_*.md 의 목적과 지금 동작이 어긋난 곳. VM(VibeManager) 기능과 문서 점검. tools/VibeManager/CHANGELOG.md 최근 절, Doc/VMO_ROLES_PLAN_*.md, .vibe/orch/consult/ 지난 컨설팅 보고서의 할 일 중 반영되지 않은 것, VM 기능끼리 겹치거나 끊긴 흐름, 문서와 코드가 다른 곳',
  pm: 'Role 작업 흐름 점검. .vibe/orch/roles/*/tasks.json 에서 실패(fail), 보류(hold), 24시간 넘게 대기한 작업, 같은 원인으로 여러 Role 이 실패한 작업. 여러 Role 로 다시 나눠야 할 일만 찾음',
  dba: 'DB 점검. Doc/PERF_점검/UI 조회 속도 결과, Doc/verify/<화면>/ CheckList 결과 중 DB 원인(ORA-, PLS-, Sql Error, TIMEOUT, 5분 넘는 조회), .vibe/logs 최근 BE 로그의 ORA- 오류, _apply_corporate 적용 대기 SQL, ERD(DA#) 모델과 DB 차이(아래 ERD 보완 점검 결과)',
  dbeng: 'DB 배치 점검. Doc/PERF_점검/BATCH, Doc/_batch 로그, .vibe/logs 의 배치, 스케줄러 JOB 실패와 오래 걸린 배치',
  security: `보안 점검. 소스, 설정, 문서(tools, ${fe}, ${be}, Doc, .claude)와 .vibe/logs 에 비밀값(비밀번호, 토큰, 접속 문자열) 원문, ${be} MyBatis ` + '${} 문자열 연결, ' + `${fe} dangerouslySetInnerHTML, 권한 확인 없는 저장 API, tools/VibeManager 의 Claude 실행 권한(bypassPermissions)과 허용 도구. 비밀값 원문은 결과에 쓰지 않고 파일:라인만 씀`,
  solution: `FE, BE 프레임워크 점검. ${fe}/packages/foundation, ${fe}/packages/shared, ${be} 에서 CLAUDE.md` + ' 절대 금지 11종(상대경로 import, feature 간 직접 import, console.log, any, inline style, Controller SQL, @Autowired 필드 주입, 하드코딩 SQL ID, ResponseEntity 직접, MSSQL 키워드) 위반과 계층 의존 방향 위반',
  '4gl': `4GL 점검. ${as}/_build_logs/build*.log 빌드 오류, ${as}/_asis_local 사본 WSL 설정,` + ' AS-IS 실측(런처) 실패 기록(.vibe/logs, Doc/verify/<화면>/ 의 AS-IS 측정 실패 행), FoxQuery 미정의(tools/AsisLocal/audit_foxquery.py 결과), Launcher ClientConfig.xml 주소가 localhost:8086 이 아닌 경우',
  fe: 'FE 화면 점검. Doc/UI_CHECKLIST 와 Doc/verify/<화면>/fixlist.csv 의 action_needed 행(TO-BE FAIL), 미검증 행, ' + `${fe}/features 화면의 AS-IS 대비 누락`,
});
const SCAN = mkScan(PROJ_DEF);
// 2026-12-10 사용자 지시 'ROLE 별 작업은 오류 보완에 더해 지금 기능 보완, 새 기능 추가, 새 기술 적용도': 감시, 자가진단은 오류 보완이 기본이고 그 밖은 Role 이 맡음
const ROLE_GROW = '오류 보완 밖 후보(kind 로 나눔): improve = 지금 기능의 느림, 반복 수작업, 빠진 경우를 보완, feature = 맡은 영역에 없는 기능 추가, tech = 지금 쓰는 도구보다 나은 기술, 라이브러리, Oracle, Claude 기능 적용. 후보마다 근거 파일:라인 또는 측정값, 기대 효과를 잴 방법, 끝난 기준을 적음. 근거 없는 일반론은 넣지 않음.';
const scanF = k => path.join(rDir(), k, 'scan.json');
function scanLed(k) { const l = readJson(scanF(k), {}) || {}; return { lastAt: l.lastAt || 0, lastEnd: l.lastEnd || '', lastN: l.lastN || 0, lastWhy: l.lastWhy || '', lastOk: l.lastOk !== false, lastCap: l.lastCap || 0, keys: (l.keys && typeof l.keys === 'object') ? l.keys : {} }; }
function vmoOpen() { // VMO 가 다루는 열린 사건, 승인 대기 개선안(최근 300개 파일 중)
  const out = []; const rd = (sub, re) => { let fs0 = []; try { fs0 = fs.readdirSync(path.join(P().vibeDir, 'orch', sub)).filter(f => f.endsWith('.json')).sort().slice(-300); } catch { return; } for (const f of fs0) { const j = readJson(path.join(P().vibeDir, 'orch', sub, f), null); if (j && re.test(String(j.status || ''))) out.push(`${sub === 'incidents' ? '사건' : '개선안'} ${j.id || f.replace(/\.json$/, '')}: ${String(j.title || '').slice(0, 120)}`); } };
  rd('incidents', /^(open|acting|need-user)$/); rd('proposals', /^(pending|applying)$/); return out.slice(-60);
}
// DBA 스스로 점검 앞 ERD 비교(2026-12-08). 모델 = harness orch.roles.dba.erd.model 또는 Doc/VMO_ROLES/dba/erd/model/ 의 가장 최근 파일. 끄기 orch.roles.dba.erd.enabled false
function erdCfg() { const c = cfg(); return (c.roles && c.roles.dba && c.roles.dba.erd && typeof c.roles.dba.erd === 'object') ? c.roles.dba.erd : {}; }
const absOf = f => path.isAbsolute(f) ? f : path.join(P().root, f);
function erdModel() {
  const o = erdCfg(); if (o.model) return absOf(String(o.model)); const d = path.join(P().root, ERD_DIR, 'model');
  let L = []; try { L = fs.readdirSync(d).filter(f => /\.(sql|ddl|csv|xlsx|xlsm|json)$/i.test(f)).map(f => ({ f: path.join(d, f), m: fs.statSync(path.join(d, f)).mtimeMs })).sort((a, b) => b.m - a.m); } catch { return ''; }
  return L.length ? L[0].f : '';
}
function erdExec(args) { return new Promise(res => { try { require('./proc-registry').cp('orch-roles').execFile(process.env.VM_PYTHON || 'python', args, { cwd: P().root, windowsHide: true, timeout: 330000, maxBuffer: 8388608, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }, (e, so) => res({ code: e ? (e.code || 1) : 0, out: String(so || '') })); } catch (e) { res({ code: -1, out: String(e.message || e) }); } }); }
async function erdScan() {
  const o = erdCfg(); if (o.enabled === false) return '';
  const m = erdModel(); if (!m || !fs.existsSync(m)) return `[ERD 보완 점검] DA# 모델 파일 없음. ${ERD_DIR}/model/ 에 DA# 에서 내보낸 .sql, .csv, .xlsx 를 두면 점검함. 이번에는 건너뜀(finding 으로 넣지 않음).`;
  const args = [path.join(P().root, 'tools', 'Erd', 'erd_da.py'), 'diff', '--model', m, '--out', path.join(P().root, ERD_DIR, 'diff'), '--conn', String(o.conn || 'tobe'), '--owner', String(o.owner || 'SCM_MGR')];
  if (o.like) args.push('--like', String(o.like)); if (o.dbSnapshot) args.push('--db-snapshot', absOf(String(o.dbSnapshot)));
  const r = await (opts.erdRun || erdExec)(args); let j = null; try { j = JSON.parse(String(r.out || '').trim().split(/\r?\n/).pop()); } catch { j = null; }
  const rel = slash(path.relative(P().root, m));
  if (!j || !j.ok) return `[ERD 보완 점검] ${nowLocal()} 실행 실패(${(j && j.error) || `종료 ${r.code}`}). 모델 ${rel}. 실패를 finding 1건(key erd:run-fail)으로 적음.`;
  const cnt = Object.entries(j.counts || {}).map(([k, v]) => `${k} ${v}`).join(', ');
  return `[ERD 보완 점검] ${nowLocal()} 실행. 모델 ${rel} 테이블 ${j.modelTables}, DB 테이블 ${j.dbTables}, 같은 테이블 ${j.bothTables}. 차이 ${j.total}건(${cnt || '없음'}). 전체 목록 = ${ERD_DIR}/diff/erd_diff.md, erd_diff.json. 차이가 있으면 종류별로 묶어 finding 으로 적음(key 예 erd:COL_ONLY_DB). 고칠 방향 = DB 적용 SQL 또는 DA# 반영 목록.`;
}
// 2026-12-08 사용자 지시: Role 이 맡는 일에 필요한 기능(도구, 스킬)을 스스로 확인하고, 없으면 만드는 작업을 자기 큐에 넣음(사용자 지시 없이).
// 만든 기능 원장 = roles/<역할>/caps.json. 새 도구 자리 = tools/Role/<역할>/, 역할 스킬 = tools/Role/<역할>/skills/role-<역할>-<주제>/
const CAPS_BUILTIN = { dba: [{ topic: 'erd', name: 'ERD(DA#) 생성 자료, ERD 보완 점검', files: ['tools/Erd/erd_da.py', 'tools/Erd/test_erd_da.py'], at: '2026-12-08' }] };
const capF = k => path.join(rDir(), k, 'caps.json');
function capsOf(k) { const l = readJson(capF(k), {}) || {}; const own = Array.isArray(l.items) ? l.items : []; const b = CAPS_BUILTIN[k] || []; return b.concat(own.filter(x => x && !b.some(y => y.topic === x.topic))); }
function capAdd(k, it) { const l = readJson(capF(k), {}) || {}; const a = Array.isArray(l.items) ? l.items : []; const i = a.findIndex(x => x.topic === it.topic); if (i >= 0) a[i] = Object.assign(a[i], it); else a.push(it); writeJson(capF(k), { items: a }); }
const capTopic = s => String(s || '').toLowerCase().replace(/[^a-z0-9가-힣_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'cap';
function capPrompt(r) {
  const have = capsOf(r.k).map(x => `- ${x.topic}: ${x.name}${x.files && x.files.length ? ` (${x.files.slice(0, 4).join(', ')})` : ''}`);
  return ['[Role 기능 점검] 맡는 일 항목마다 지금 쓸 수 있는 도구, 스크립트, 스킬, VM 기능이 있는지 Glob, Read 로 확인함(tools/, tools/Role/<역할>/skills/, 역할 스킬 목록).',
    `이미 만든 기능(다시 넣지 않음):\n${have.join('\n') || '- 없음'}`,
    `없거나 모자라서 맡은 일을 못 하는 항목만 capabilities 에 2건 이하로 적음. 만들 자리 = tools/Role/${r.k}/<도구> 또는 tools/Role/${r.k}/skills/role-${r.k}-<주제>/SKILL.md(.claude/skills/ 로 복사하지 않음. Role 프롬프트에 경로가 들어감). text 에 만들 것, 입력과 출력, 시험 방법, 끝난 기준을 적음. 외부 스킬이 필요하면 need_skills 에 이름을 적음.`].join('\n');
}
function scanPrompt(r, extra) {
  const open = tasks(r.k).filter(t => !/^(done|fail|stop)$/.test(t.status)).map(t => `- ${t.title}`).slice(-30);
  const recent = Object.entries(scanLed(r.k).keys).slice(-60).map(([key, v]) => `- ${key}: ${v.title || ''}`);
  return [persona(r), '', '[스스로 점검] 자기 영역에서 지금 고쳐야 할 오류, 결함을 찾고, 그에 더해 지금 기능 보완, 새 기능 추가, 새 기술 적용 후보를 찾음. 사용자가 넣은 작업이 아님.', `점검 범위: ${mkScan(proj())[r.k] || r.duty}`, ROLE_GROW, ...(extra ? [extra] : []), '',
    '이번 실행은 읽기 전용임. 파일을 고치지 않음. Read, Glob, Grep, Skill 만 씀. 근거 파일을 직접 읽고 파일:라인, 값으로 확인한 문제만 적음. 감, 예측으로 적지 않음.',
    `이미 자기 큐에 있는 작업(다시 넣지 않음):\n${open.join('\n') || '- 없음'}`, `최근 7일에 찾은 문제 키(다시 넣지 않음):\n${recent.join('\n') || '- 없음'}`,
    `VMO 가 이미 다루는 열린 사건, 승인 대기 개선안(겹치면 넣지 않음):\n${vmoOpen().map(x => `- ${x}`).join('\n') || '- 없음'}`, '',
    '오류, 결함(kind fix)은 3건 이하, 오류 밖 후보(improve, feature, tech)는 2건 이하. 같은 원인은 1건으로 묶음. 없으면 빈 배열.', '', capPrompt(r), '',
    '마지막에 JSON 코드 블록 1개만 출력: {"summary":"점검 결과 한 줄","findings":[{"key":"다시 찾아도 같은 고정 키(예 fixlist:SCP0104:12)","kind":"fix|improve|feature|tech","title":"제목","text":"문제 또는 후보, 근거 파일:라인, 고칠 방향, 끝난 기준","files":["저장소 기준 경로"],"severity":"high|mid|low"}],"capabilities":[{"topic":"영문 짧은 주제(예 erd)","title":"만들 기능","text":"만들 것, 자리, 입력과 출력, 시험 방법, 끝난 기준","files":["만들 경로"],"need_skills":["외부 스킬 이름"]}]}'].join('\n');
}
const scanning = new Set();
/** 점검할 역할 고르기. force = 지금 점검 단추(간격 무시). 반환 = 시작한 역할 키 */
function scanDue(o) {
  o = o || {}; if (disposed || !getPaths) return []; const c = cfg(); if (c.roleEnabled === false || c.roleSelfScan === false) return [];
  if (gate()) return []; const every = Math.max(10, Number(c.roleScanMin) || 240) * 60000; const skipOpen = Math.max(1, Number(c.roleScanSkipOpen) || 3); const max = Math.max(1, Number(c.roleMaxTotal) || 4); const now = Date.now(); const out = [];
  for (const r of roles()) {
    if (o.only && o.only !== r.k) continue; if (scanning.has(r.k)) continue; if (running.size + scanning.size >= max) break;
    const l = scanLed(r.k); if (!o.force && now - l.lastAt < every) continue;
    if (!o.force && tasks(r.k).filter(t => /^(wait|wait-file|classify|run|split)$/.test(t.status)).length >= skipOpen) continue;
    scanning.add(r.k); out.push(r.k); withSlot(`role_scan_${r.k}`, () => scanOne(r)).catch(e => { errlog.note('orch-roles', 'scan', e); }).then(() => { scanning.delete(r.k); changed(); setTimeout(kick, 50); });
  }
  if (out.length) changed(); return out;
}
async function scanOne(r) {
  const run = runnerOf(); const ag = mod('orch-agent'); if (!run) return;
  const k = r.k; const l0 = scanLed(k); writeJson(scanF(k), Object.assign({}, l0, { lastAt: Date.now(), lastWhy: '점검 중' }));
  const wave = `role_scan_${k}_${Date.now()}`; let extra = ''; if (k === 'dba') { try { extra = await erdScan(); } catch (e) { errlog.note('orch-roles', 'erdScan', e); extra = `[ERD 보완 점검] 실행 오류 ${String(e.message || e).slice(0, 200)}`; } }
  const res = await run(scanPrompt(r, extra), { wave, label: `${r.en} self check`.slice(0, 120), allowedTools: RO_TOOLS, permissionMode: 'default' });
  const l = scanLed(k); const save = p => writeJson(scanF(k), Object.assign(l, p, { lastEnd: nowLocal() }));
  if (res && res.limited) { save({ lastAt: l0.lastAt, lastOk: false, lastWhy: `멈춤: ${res.why || 'AI 한도'}` }); holdWhy = res.why || ''; return; }
  let out = null; try { out = ag && ag.jsonOrRetry ? (await ag.jsonOrRetry(res, { runner: run, wave: `${wave}r`, allowedTools: RO_TOOLS })).out : null; } catch { out = null; }
  if (!out || !Array.isArray(out.findings)) { save({ lastOk: false, lastN: 0, lastWhy: `점검 결과 JSON 없음(${res && res.ok ? '응답 있음' : '실행 실패'})`, logFile: (res && res.log) || '' }); return; }
  const wk = Date.now() - 7 * 86400000; for (const [key, v] of Object.entries(l.keys)) if (!v || v.ms < wk) delete l.keys[key];
  let n = 0;
  const KIND_KO = { fix: '오류 보완', improve: '기능 보완', feature: '새 기능', tech: '새 기술' }; // 2026-12-10 오류 3건 + 오류 밖 후보 2건까지
  const fixes = out.findings.filter(f => f && !/^(improve|feature|tech)$/.test(String(f.kind || ''))).slice(0, 3); const grow = out.findings.filter(f => f && /^(improve|feature|tech)$/.test(String(f.kind || ''))).slice(0, 2);
  for (const f of [...fixes, ...grow]) {
    if (!f || !(f.text || f.title)) continue; const key = String(f.key || f.title).slice(0, 160); if (l.keys[key]) continue;
    const t = add({ role: k, title: f.title, text: `${f.text || f.title}${f.severity || f.kind ? `\n\n[스스로 점검 ${k}${f.kind ? ` · ${KIND_KO[f.kind] || f.kind}` : ''}${f.severity ? ` · 위험도 ${f.severity}` : ''}]` : ''}`, files: f.files, from: 'self', ref: `scan:${k}:${key}`, noKick: true });
    if (t && t.id) { l.keys[key] = { ms: Date.now(), at: nowLocal(), title: String(f.title || '').slice(0, 100), task: t.id }; n++; }
  }
  const have = new Set(capsOf(k).map(x => x.topic)); let nc = 0;
  for (const f of (Array.isArray(out.capabilities) ? out.capabilities : []).slice(0, 2)) { // 기능 점검: 없는 기능 = 만드는 작업(from self-cap)
    if (!f || !(f.text || f.title)) continue; const topic = capTopic(f.topic || f.title); const key = `cap:${k}:${topic}`; if (have.has(topic) || l.keys[key]) continue;
    const t = add({ role: k, title: `[기능] ${f.title || topic}`.slice(0, 100), text: `${f.text || f.title}\n\n[Role 기능 구현 ${k} · 주제 ${topic}] 쓰기 범위에 tools/Role/${k}/ 포함. 스킬은 tools/Role/${k}/skills/role-${k}-${topic}/SKILL.md 에 씀(.claude/skills/ 로 복사하지 않음. Role 프롬프트에 경로가 들어감). 시험 파일을 같이 만들고 돌림. DB 는 읽기만 함. 끝나면 쓰는 법을 결과 summary 에 적음.`, files: f.files, from: 'self-cap', ref: key, noKick: true });
    if (t && t.id) { l.keys[key] = { ms: Date.now(), at: nowLocal(), title: String(f.title || topic).slice(0, 100), task: t.id }; nc++; n++; }
    try { const sk = mod('orch-skills'); if (sk && sk.noteNeed && Array.isArray(f.need_skills) && f.need_skills.length) sk.noteNeed(k, f.need_skills.map(String), (t && t.id) || key, `기능 ${topic}`); } catch (e) { errlog.note('orch-roles', 'capSkill', e); }
  }
  save({ lastOk: true, lastN: n, lastCap: nc, lastWhy: String(out.summary || '').slice(0, 300), logFile: (res && res.log) || '' });
}

// ── R5 BATCH 끝 반영 ──
function syncBatch() {
  let hist = []; try { hist = fs.readFileSync(path.join(P().vibeDir, 'orch', 'batch_history.jsonl'), 'utf8').trim().split('\n').map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { return 0; }
  let n = 0;
  for (const k of KEYS) { const a = tasks(k); let ch = false;
    for (const t of a) { if (t.status !== 'batch' || !t.batchId) continue; const bid = t.batchId.replace(/^BQ/, 'B'); const h = hist.find(x => x && x.id === bid);
      if (!h) continue; const okB = !(h.left || []).length; t.status = okB ? 'done' : 'fail'; t.endAt = h.end || nowLocal(); t.result = `BATCH JOB ${bid} 끝 ${h.ended || 0}/${h.n || 0}${(h.left || []).length ? ` · 끝나지 않음 ${h.left.length}건` : ''}`; ch = true; n++;
      if (!okB) { const kids = h.left.map(id => { const p = readJson(path.join(P().vibeDir, 'orch', 'proposals', `${id}.json`), null); return { failKind: p && /fail|error/i.test(String(p.status || '')) ? 'system' : 'normal' }; }); Object.assign(t, failMark(k, t.id, inheritKind(kids), `BATCH JOB ${bid} 끝나지 않은 항목 ${h.left.length}건`)); } }
    if (ch) saveTasks(k, a); }
  if (n) changed(); return n;
}

// ── 화면 자료(R9) ──
function view() {
  const rs = roles(); const c = cfg(); let sk = null; try { sk = mod('orch-skills'); } catch { sk = null; }
  return { on: c.roleEnabled !== false, max: Number(c.roleMaxTotal) || 4, workerMax: Number(c.roleWorkerMax) || 4, hold: holdWhy, holdAt: holdAt ? nowLocal(holdAt) : '', running: running.size,
    roles: rs.map(r => { const a = tasks(r.k); const cnt = s => a.filter(t => t.status === s).length;
      const sl = scanLed(r.k); const every = Math.max(10, Number(c.roleScanMin) || 240) * 60000;
      // 2026-12-08 세로 줄 화면: 진행, 대기 작업을 위에(최신 먼저), 끝난 작업을 아래에. 15건
      const act = a.filter(t => !/^(done|fail|stop|batch)$/.test(t.status)).reverse(); const fin = a.filter(t => /^(done|fail|stop|batch)$/.test(t.status)).reverse();
      return { k: r.k, ko: r.ko, en: r.en, duty: r.duty, workers: r.workers, workerMax: r.workerMax, paused: !!r.paused, busy: [...running.values()].filter(x => x.role === r.k).length,
        scan: { on: c.roleSelfScan !== false, running: scanning.has(r.k), lastEnd: sl.lastEnd, lastN: sl.lastN, lastOk: sl.lastOk, lastWhy: sl.lastWhy, lastCap: sl.lastCap, next: sl.lastAt ? nowLocal(sl.lastAt + every) : '곧', focus: SCAN[r.k] || '' },
        n: { wait: cnt('wait') + cnt('wait-file'), run: cnt('run') + cnt('classify') + cnt('split'), done: cnt('done'), fail: cnt('fail'), batch: cnt('batch'), timeout: a.filter(t => t.status === 'hold' && /^timeout/.test(t.holdKind || '')).length },
        timeoutHold: a.filter(t => t.status === 'hold' && /^timeout/.test(t.holdKind || '')).map(t => ({ id: t.id, title: t.title, kind: t.holdKind, spentSec: t.spentSec || 0, result: String(t.result || '').slice(0, 200) })),
        caps: capsOf(r.k).map(x => ({ topic: x.topic, name: x.name, at: x.at || '', files: (x.files || []).slice(0, 6) })), capOpen: a.filter(t => t.from === 'self-cap' && !/^(done|fail|stop)$/.test(t.status)).length,
        skills: sk && sk.list ? sk.list(r.k, r.skills).slice(0, 30) : r.skills.map(n => ({ name: n })), pending: sk && sk.pending ? sk.pending(r.k).map(p => ({ pkg: p.pkg, installs: p.installs || '', source: p.source || '' })) : [],
        recent: act.concat(fin).slice(0, 15).map(t => ({ id: t.id, title: t.title, status: t.status, statusKo: STATUS_KO[t.status] || t.status, at: t.at, endAt: t.endAt || '', from: t.from, result: String(t.result || '').slice(0, 200), batchId: t.batchId || '', logFile: t.logFile || '', parent: t.parent || '', after: (t.after || []).length, kids: (t.children || []).length })) }; }) };
}

function changed() { for (const fn of listeners) { try { fn(); } catch (e) { errlog.note('orch-roles', 'listener', e); } } }
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function kick() { if (!disposed && getPaths) setTimeout(() => { try { syncBatch(); syncPm(); schedule(); if (!opts.noScan) scanDue(); } catch (e) { errlog.note('orch-roles', 'kick', e); } }, 10); }
function init(o) { opts = o || {}; getPaths = o.paths; disposed = false; if (!(opts.mods && opts.mods['orch-skills'])) { try { require('./orch-skills').init({ paths: o.paths }); } catch (e) { errlog.note('orch-roles', 'skillsInit', e); } } for (const k of KEYS) { const a = tasks(k); let ch = false; for (const t of a) if (/^(classify|run)$/.test(t.status)) { t.status = 'wait'; t.result = '창 다시 로드로 끊김. 다시 대기'; ch = true; } if (ch) saveTasks(k, a); } if (timer) clearInterval(timer); if (o.tickMs !== 0) timer = setInterval(kick, o.tickMs || 30000); kick(); }
function dispose() { disposed = true; if (timer) clearInterval(timer); timer = null; listeners.clear(); }
module.exports = { publishSkills, roleSkillFiles, ownSkillLine, CAPS_BUILTIN, capsOf, capAdd, capTopic, erdScan, erdModel, ROLES, KEYS, STATUS_KO, roles, roleOf, setWorkers, tasks, add, stopTask, retry, route, routeAll, splitPrompt, syncPm, SCAN, scanDue, scanPrompt, scanLed, addFromConsult, schedule, syncBatch, view, on, kick, init, dispose, persona, classifyPrompt, execPrompt, _running: running, _cfg: cfg, vmCode, _preFail: preFail, failMark, inheritKind, timeoutMark };
