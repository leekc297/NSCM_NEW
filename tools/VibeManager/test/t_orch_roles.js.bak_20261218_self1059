'use strict';
// 2026-12-08 VMO 역할 담당자 시험(플랜 Doc/VMO_ROLES_PLAN_20261208.md R1~R5, R8). 임시 폴더, 가짜 Claude 실행, 실제 .vibe 에 쓰지 않음
//   사용: node test/t_orch_roles.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vm-roles-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const hj = o => fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify(Object.assign({ repairScope: 'DB_FE' }, o.top || {}, { orch: o.orch || {} })));
hj({});
const R = require(path.join(dir, 'orch-roles'));
const J = o => '```json\n' + JSON.stringify(o) + '\n```';
let gateL = { stop: false }; const reqs = []; const used = []; const need = [];
let plan = {}; const calls = []; const gates = {};
// 가짜 runClaude: 작업 글의 표지로 분류 결과, 실행 결과를 고름. gates[표지] = 끝나기 전까지 기다리는 Promise
let scanOut = { summary: '없음', findings: [] }; const scanCalls = [];
const labels = []; // R532: 실행 이름 = 영문 Role 이름
const runner = async (prompt, o) => {
  labels.push({ label: String(o.label || ''), wave: String(o.wave || '') });
  if (/\[스스로 점검\]/.test(prompt)) { scanCalls.push({ prompt, o }); return { ok: true, text: J(scanOut), log: 'scan.log' }; } // 2026-12-08 스스로 점검
  const m = /\[작업 (RT\S+)\] (.+)/.exec(prompt); const title = m ? m[2] : ''; const key = Object.keys(plan).find(k => title.includes(k)) || '';
  const p = plan[key] || {}; const cls = o.allowedTools === 'Skill,Read,Glob,Grep'; calls.push({ cls, key, wave: o.wave, prompt });
  if (gates[key] && !cls) await gates[key].p;
  if (!cls && typeof p.act === 'function') p.act(); // 실행 중 파일 쓰기 흉내
  if (cls && p.clsTimedOut) return { ok: false, timedOut: true, text: '', log: 'cto.log' }; // 20261216113935_SELF 분류 시간 초과 흉내
  if (cls) return { ok: true, text: J(p.cls || { size: 'small', reason: '한 파일', files: [], plan: [] }) };
  if (p.timedOut) return { ok: false, timedOut: true, text: '', log: 'to.log' }; // R591 시간 초과 흉내
  return { ok: p.ok !== false, text: J(p.out || { done: true, summary: '고침', skills_used: ['db'], need_skills: [] }), writes: (p.writes || []).map(w => path.join(root, w)), log: 'x.log' };
};
const ag = { jsonOrRetry: async r => { const mm = /```json\s*([\s\S]*?)```/.exec((r && r.text) || ''); return { out: mm ? JSON.parse(mm[1]) : null }; }, stopWave: w => { stoppedW.push(w); return true; } };
const stoppedW = [];
const mods = { 'ai-gate': { check: () => gateL }, 'orch-batch': { request: o => { reqs.push(o); return { id: `BQ20261208_0900${String(reqs.length).padStart(2, '0')}` }; } }, 'orch-agent': ag,
  'orch-skills': { noteUse: (k, n, id) => used.push([k, n, id]), noteNeed: (k, n, id) => need.push([k, n, id]), promptNote: (k, s) => `스킬(${k}): ${s.join(', ')}` } };
const gate = k => { let rel; const p = new Promise(r => { rel = r; }); gates[k] = { p, rel }; };
const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < (ms || 3000)) { if (fn()) return true; await wait(20); } return false; };
const T = (k, id) => R.tasks(k).find(x => x.id === id);

(async () => {
  R.init({ paths: () => ({ root, vibeDir }), runner, mods, tickMs: 0, noScan: true });
  // R1
  const rs = R.roles(); chk('R1 역할 8개, 화면 순서 PM, 컨설턴트, DBA, DB 엔지니어, 보안전문가, Solution, FE, 4GL(2026-12-08 사용자 지시, 12-10 PM 맨 앞), 담당자 자동(일 없으면 0, 역할별 상한 4)', rs.map(r => r.k).join() === 'pm,consultant,dba,dbeng,security,solution,fe,4gl' && R.view().roles.map(r => r.k).join() === 'pm,consultant,dba,dbeng,security,solution,fe,4gl' && rs.every(r => r.workers === 0 && r.workerMax === 4));
  { const sc = rs.find(r => r.k === 'security') || {}; chk('R1 보안전문가 = 쓰기 Doc/VMO_ROLES/security/ 만, 시작 스킬 security-review, 비밀값 원문 옮기지 않음', sc.en === 'Security Specialist' && sc.write.join() === 'Doc/VMO_ROLES/security/' && sc.skills.includes('security-review') && /비밀값 원문은 결과에 옮기지 않음/.test(sc.duty));
    chk('R8 배정: SQL 인젝션, .env 비밀번호 = security / PKG 튜닝 = dba / 배치 JOB = dbeng', R.route('SQL 인젝션 점검') === 'security' && R.route('.env 비밀번호 노출') === 'security' && R.route('PKG 튜닝') === 'dba' && R.route('배치 JOB 실패') === 'dbeng'); }
  chk('R1 컨설턴트 = VM 솔루션 컨설팅만(12-08 사용자), 큰 그림 점검 맡음', /VM\(VibeManager\) 솔루션 컨설팅/.test(rs.find(r => r.k === 'consultant').duty) && /관계없는 일반론/.test(rs.find(r => r.k === 'consultant').duty) && /큰 그림 점검/.test(rs.find(r => r.k === 'consultant').duty));
  chk('R1 DB 엔지니어 = DB 배치 프로그램(12-08 회신 D2)', /배치 프로그램/.test((rs.find(r => r.k === 'dbeng') || {}).duty));
  chk('R1 담당자 수 단추 없음(2026-12-08 자동 배정) = setWorkers 아무것도 안 바꿈', R.setWorkers('fe', 3) === null && R.roles().find(r => r.k === 'fe').workerMax === 4);
  hj({ orch: { roles: { dba: { workers: 0, skills: ['db', 'x-skill'] } } } });
  chk('R1 harness orch.roles 로 덮어씀(workers 0 = 그 역할 멈춤, 스킬)', R.roles().find(r => r.k === 'dba').paused === true && R.roles().find(r => r.k === 'dba').workerMax === 0 && R.roles().find(r => r.k === 'dba').skills.includes('x-skill'));
  hj({});
  // R8
  chk('R8 배정: 튜닝 = DBA', R.route('PKG_SSP0045 실행 계획 튜닝') === 'dba');
  chk('R8 배정: 배치 JOB = DB 엔지니어', R.route('야간 배치 JOB 실패 재처리') === 'dbeng');
  chk('R8 배정: shared 경로 = Solution', R.route('그리드 공통 수정', ['nscm-fe/src/shared/grid/Grid.tsx']) === 'solution');
  chk('R8 배정: 화면 조회 조건 = FE', R.route('SCP0104 조회 조건 누락') === 'fe');
  chk('R8 배정: 소개 자료 = 컨설턴트, 안 걸리면 컨설턴트', R.route('VM 소개 자료 개정') === 'consultant' && R.route('무엇인가') === 'consultant');
  const fc = R.addFromConsult({ role_tasks: [{ role: 'dba', title: 'IX 점검', text: 'SSP0045 인덱스 점검' }, { title: '배치 JOB 시각 정리' }] }, 'C1');
  chk('R8 컨설턴트 과제 → 역할 큐(역할 없으면 배정)', fc.length === 2 && R.tasks('dba').some(t => t.ref === 'C1#0') && R.tasks('dbeng').some(t => t.ref === 'C1#1'));
  chk('R8 같은 과제 두 번 = 중복 안 넣음', R.addFromConsult({ role_tasks: [{ role: 'dba', title: 'IX 점검', text: 'x' }] }, 'C1').length === 0);
  for (const k of R.KEYS) fs.rmSync(path.join(vibeDir, 'orch', 'roles', k), { recursive: true, force: true });
  // D1 한도 멈춤
  gateL = { stop: true, why: 'AI 주간 한도 94%(멈춤 기준 90%)' };
  const a0 = R.add({ role: 'fe', title: '한도 A', text: '화면 버튼 수정', from: 'user' });
  chk('D1 한도 넘음 = 사람이 넣은 작업도 시작 안 함', R.schedule().length === 0 && T('fe', a0.id).status === 'wait' && /94%/.test(R.view().hold));
  gateL = { stop: false };
  // R4 small 바로 수행
  plan['한도 A'] = { cls: { size: 'small', reason: '파일 1개', files: ['nscm-fe/features/a/A.tsx'], plan: ['고침'] }, writes: ['nscm-fe/features/a/A.tsx'] };
  R.schedule(); await until(() => /^(done|fail)$/.test(T('fe', a0.id).status));
  const t0 = T('fe', a0.id);
  chk('R4 분류 small = 같은 담당자가 바로 수행, 완료', t0.status === 'done' && t0.cls.size === 'small' && t0.changed.join() === 'nscm-fe/features/a/A.tsx' && !t0.outside.length, JSON.stringify(t0));
  chk('R4 분류 실행 = 읽기 전용 도구, 실행 = wave role_*', calls.filter(c => c.key === '한도 A')[0].cls && calls.filter(c => c.key === '한도 A').every(c => /^role_RT/.test(c.wave)));
  chk('R6 연결: 쓴 스킬 기록', used.some(u => u[0] === 'fe' && u[2] === a0.id));
  chk('R1 지시문 = 역할, 쓰기 범위, 스킬', /FE 엔지니어/.test(calls[0].prompt) && /쓰기 범위: nscm-fe\/features\//.test(calls[0].prompt) && /스킬\(fe\)/.test(calls[0].prompt));
  // 범위 밖 수정
  plan['범위 B'] = { writes: ['nscm-be/src/X.java'] }; const b0 = R.add({ role: 'fe', title: '범위 B', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('fe', b0.id).status));
  chk('범위 밖 수정 = outside 에 기록', T('fe', b0.id).outside.join() === 'nscm-be/src/X.java');
  // R5 BATCH 이관
  plan['큰 C'] = { cls: { size: 'batch', reason: '화면 5개', files: ['a', 'b'], plan: ['1단계', '2단계'] } };
  const c0 = R.add({ role: 'dba', title: '큰 C', text: 'PKG 5개 튜닝' }); R.schedule(); await until(() => T('dba', c0.id).status === 'batch');
  chk('R5 분류 batch = BATCH JOB 요청(role dba, 플랜 포함)', T('dba', c0.id).status === 'batch' && reqs.length === 1 && reqs[0].role === 'dba' && /1\. 1단계/.test(reqs[0].text) && /^\[DBA\] 큰 C/.test(reqs[0].title), JSON.stringify(reqs));
  fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  fs.appendFileSync(path.join(vibeDir, 'orch', 'batch_history.jsonl'), JSON.stringify({ id: 'B20261208_090001', end: '2026-12-08 10:00:00', n: 3, ended: 3, left: [] }) + '\n');
  chk('R5 BATCH JOB 끝 기록 = 역할 작업 완료', R.syncBatch() === 1 && T('dba', c0.id).status === 'done' && /끝 3\/3/.test(T('dba', c0.id).result));
  // R3 병렬, 상한, 파일 겹침
  hj({ orch: { roleWorkerMax: 2 } }); gate('병렬1'); gate('병렬2'); plan['병렬1'] = { cls: { size: 'small', files: ['f/1.ts'] } }; plan['병렬2'] = { cls: { size: 'small', files: ['f/2.ts'] } }; plan['병렬3'] = { cls: { size: 'small', files: ['f/3.ts'] } };
  const p1 = R.add({ role: 'fe', title: '병렬1', text: 'x' }), p2 = R.add({ role: 'fe', title: '병렬2', text: 'x' }), p3 = R.add({ role: 'fe', title: '병렬3', text: 'x' });
  R.schedule(); await until(() => T('fe', p1.id).status === 'run' && T('fe', p2.id).status === 'run');
  chk('R3 담당자 자동 = 시작할 수 있는 작업 수만큼, 역할별 상한 2 = 2건 동시 진행, 3번째는 대기', T('fe', p1.id).status === 'run' && T('fe', p2.id).status === 'run' && T('fe', p3.id).status === 'wait');
  hj({ orch: { roleMaxTotal: 3, roleWorkerMax: 2 } }); gate('DB1'); gate('DB2'); plan['DB1'] = { cls: { size: 'small', files: ['d/1.sql'] } }; plan['DB2'] = { cls: { size: 'small', files: ['d/2.sql'] } };
  const d1 = R.add({ role: 'dba', title: 'DB1', text: 'x' }), d2 = R.add({ role: 'dba', title: 'DB2', text: 'x' }); R.schedule(); await until(() => R._running.size >= 3);
  chk('R3 전체 상한 3 = DBA 작업 2건이어도 1건만 더 시작', R._running.size === 3 && [d1, d2].filter(d => /^(classify|run)$/.test(T('dba', d.id).status)).length === 1, String(R._running.size));
  gates['병렬1'].rel(); gates['병렬2'].rel(); gates['DB1'].rel(); gates['DB2'].rel(); hj({});
  await until(() => [p1, p2, p3].every(p => T('fe', p.id).status === 'done') && [d1, d2].every(d => T('dba', d.id).status === 'done'), 4000);
  chk('R3 자리 나면 대기 작업 이어서 진행', [p1, p2, p3].every(p => T('fe', p.id).status === 'done') && [d1, d2].every(d => T('dba', d.id).status === 'done'));
  gate('겹침1'); plan['겹침1'] = { cls: { size: 'small', files: ['same/S.ts'] } }; plan['겹침2'] = { cls: { size: 'small', files: ['same/S.ts'] } };
  const o1 = R.add({ role: 'fe', title: '겹침1', text: 'x' }); R.schedule(); await until(() => T('fe', o1.id).status === 'run');
  const o2 = R.add({ role: 'fe', title: '겹침2', text: 'x' }); R.schedule(); await until(() => T('fe', o2.id).status === 'wait-file');
  chk('R3 같은 파일 = 동시에 실행 안 함(파일 대기)', T('fe', o2.id).status === 'wait-file' && /겹침|same\/S\.ts/.test(T('fe', o2.id).result));
  gates['겹침1'].rel(); await until(() => T('fe', o1.id).status === 'done'); R.schedule(); await until(() => T('fe', o2.id).status === 'done');
  chk('R3 앞 작업 끝나면 파일 대기 작업 진행', T('fe', o2.id).status === 'done');
  // 중지
  gate('중지D'); plan['중지D'] = { cls: { size: 'small', files: ['z.ts'] } }; const s1 = R.add({ role: 'fe', title: '중지D', text: 'x' }); R.schedule(); await until(() => T('fe', s1.id).status === 'run');
  R.stopTask('fe', s1.id); gates['중지D'].rel(); await wait(100);
  chk('중지 = 그 실행만 끊음(stopWave), 결과가 와도 중지 유지', T('fe', s1.id).status === 'stop' && stoppedW.some(w => w === `role_${s1.id}_x`));
  // 작업 모드
  hj({ top: { repairScope: 'DB_ONLY' } });
  chk('D5 DB MODE = FE, Solution 은 가이드만', /DB MODE/.test(R.persona(R.roleOf('fe'))) && /DB MODE/.test(R.persona(R.roleOf('solution'))) && !/DB MODE/.test(R.persona(R.roleOf('dba'))));
  hj({});
  // 2026-12-08 PM: 여러 Role 에 걸친 작업 = PM 이 먼저 읽고 나눔, 앞 작업 끝난 뒤 다음 작업
  chk('PM 배정: 여러 Role 단어 = pm, SQL 인젝션 = security 만, 파일 하나는 역할 하나', R.route('PKG_SSP0045 튜닝 후 SSP0045 화면 조회 조건 반영') === 'pm' && R.route('SQL 인젝션 점검') === 'security' && R.route('그리드 공통', ['nscm-fe/src/shared/grid/Grid.tsx']) === 'solution' && R.route('x', ['nscm-fe/src/shared/a.tsx', 'nscm-fe/src/features/b/c.tsx']) === 'pm');
  { plan['PM묶음'] = { cls: { summary: 'DB 와 화면', tasks: [{ role: 'dba', title: 'PM자식1 PKG 고침', text: 'PKG 고침' }, { role: 'fe', title: 'PM자식2 화면 반영', text: '화면', after: [0] }, { role: 'pm', title: 'PM자식3 문서', text: '문서 정리', after: [1] }] } };
    plan['PM자식1'] = {}; gate('PM자식1');
    const p0 = R.add({ title: 'PM묶음 PKG 튜닝 후 화면 조회 조건 반영', text: 'PKG 튜닝 후 화면 조회 조건 반영' }); chk('PM 작업 넣기 = 자동 배정 pm', p0.role === 'pm');
    R.schedule(); await until(() => (T('pm', p0.id) || {}).status === 'split');
    const pm = T('pm', p0.id); const kids = (pm.children || []).map(id => R.KEYS.map(k => T(k, id)).find(Boolean));
    chk('PM 나누기 = 읽기 전용 실행, 하위 3건(dba, fe, 잘못 고른 pm → 글로 다시 배정), 부모, 앞 작업 연결', pm.status === 'split' && kids.length === 3 && kids[0].role === 'dba' && kids[1].role === 'fe' && kids[2].role !== 'pm' && kids.every(x => x.parent === p0.id && x.from === 'pm') && kids[1].after[0] === kids[0].id && kids[2].after[0] === kids[1].id && calls.some(c => c.cls && /읽기 전용 나누기/.test(c.prompt)), JSON.stringify(kids.map(x => [x.role, x.after])));
    R.schedule(); await until(() => (T('dba', kids[0].id) || {}).status === 'run'); R.schedule(); await wait(100);
    chk('PM 앞 작업 진행 중 = 다음 작업 시작 안 함(앞 작업 대기)', T('fe', kids[1].id).status === 'wait' && /앞 작업 대기/.test(T('fe', kids[1].id).result || ''), JSON.stringify(T('fe', kids[1].id)));
    gates['PM자식1'].rel(); await until(() => T('dba', kids[0].id).status === 'done');
    for (let i = 0; i < 30 && T(kids[2].role, kids[2].id).status !== 'done'; i++) { R.schedule(); await wait(50); }
    chk('PM 앞 작업 끝 = 차례로 수행', T('fe', kids[1].id).status === 'done' && T(kids[2].role, kids[2].id).status === 'done');
    R.syncPm(); chk('PM 하위 작업 모두 끝 = PM 작업 완료(끝 3/3)', T('pm', p0.id).status === 'done' && /3\/3/.test(T('pm', p0.id).result), T('pm', p0.id).result);
    // 앞 작업 실패 = 뒤 작업 보류, PM 실패
    plan['PM실패'] = { cls: { summary: 'x', tasks: [{ role: 'dba', title: 'PM실자1 PKG', text: 'PKG' }, { role: 'fe', title: 'PM실자2 화면', text: '화면', after: [0] }] } }; plan['PM실자1'] = { ok: false, out: { done: false, summary: '안 됨' } };
    const p1 = R.add({ role: 'pm', title: 'PM실패 묶음', text: 'x' }); R.schedule(); await until(() => (T('pm', p1.id) || {}).status === 'split');
    const k1 = T('pm', p1.id).children; await until(() => { R.schedule(); return (T('dba', k1[0]) || {}).status === 'fail'; }); R.schedule(); await wait(50);
    chk('PM 앞 작업 실패 = 뒤 작업 보류(다시 단추 대상), PM 실패', T('fe', k1[1]).status === 'hold' && (R.syncPm(), T('pm', p1.id).status === 'fail'), JSON.stringify([T('fe', k1[1]).status, T('pm', p1.id).status]));
    plan['PM빈'] = { cls: { summary: '없음', tasks: [] } }; const p2 = R.add({ role: 'pm', title: 'PM빈 작업', text: 'x' }); R.schedule(); await until(() => /^(fail|split)$/.test((T('pm', p2.id) || {}).status));
    chk('PM 나누기 결과 없음 = 실패', T('pm', p2.id).status === 'fail');
    // 개선안 20261212130858_SELF(R557): 실패 원인 구분 failKind, failWhy
    chk('R557 실행 실패 = system, PM 은 하위 system 이어받음, 나누기 JSON 없음 = system', T('dba', k1[0]).failKind === 'system' && T('pm', p1.id).failKind === 'system' && T('pm', p2.id).failKind === 'system' && !!T('pm', p2.id).failWhy, JSON.stringify([T('dba', k1[0]).failKind, T('pm', p1.id).failKind, T('pm', p2.id).failKind]));
    plan['정상실패N'] = { out: { done: false, summary: '조건 안 맞음' } }; const nf = R.add({ role: 'fe', title: '정상실패N', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test((T('fe', nf.id) || {}).status));
    chk('R557 AI 가 done false = normal', T('fe', nf.id).status === 'fail' && T('fe', nf.id).failKind === 'normal' && /done false/.test(T('fe', nf.id).failWhy || ''), JSON.stringify(T('fe', nf.id)).slice(0, 300));
    chk('R557 하위 이어받기 = system 1건 있으면 system, 없으면 normal', R.inheritKind([{ failKind: 'normal' }, { failKind: 'system' }]) === 'system' && R.inheritKind([{ failKind: 'normal' }, { status: 'hold' }]) === 'normal' && R.inheritKind([{ status: 'lost' }]) === 'system');
    chk('R557 failMark 결과 = status fail, failKind, failWhy', JSON.stringify(R.failMark('fe', 'RTZ', 'normal', 'x')) === JSON.stringify({ status: 'fail', failKind: 'normal', failWhy: 'x' })); }
  // 2026-12-08 스스로 점검: Role 이 자기 영역을 읽기 전용으로 점검해 찾은 문제를 자기 큐에 넣음
  { fs.mkdirSync(path.join(vibeDir, 'orch', 'incidents'), { recursive: true }); fs.writeFileSync(path.join(vibeDir, 'orch', 'incidents', '20261208_100000_R1.json'), JSON.stringify({ id: 'INC_OPEN1', status: 'open', title: '열린 사건 보기' }));
    fs.writeFileSync(path.join(vibeDir, 'orch', 'incidents', '20261208_090000_R1.json'), JSON.stringify({ id: 'INC_DONE', status: 'resolved', title: '닫힌 사건' }));
    const sp = R.scanPrompt(R.roleOf('security'));
    chk('점검 지시문 = 읽기 전용, 점검 범위, 3건 이하, 열린 사건만 겹침 목록, 비밀값 원문 금지', /\[스스로 점검\]/.test(sp) && /읽기 전용/.test(sp) && /Read, Glob, Grep, Skill 만/.test(sp) && /3건 이하/.test(sp) && /INC_OPEN1/.test(sp) && !/INC_DONE/.test(sp) && /비밀값 원문은 결과에 쓰지 않고/.test(sp) && R.KEYS.every(k => R.SCAN[k]));
    gateL = { stop: true, why: 'AI 주간 한도 95%' }; chk('점검 = 한도 넘으면 시작 안 함', R.scanDue({ force: true }).length === 0); gateL = { stop: false };
    hj({ orch: { roleMaxTotal: 7 } });
    scanOut = { summary: 'ORA 2건', findings: [{ key: 'log:ORA-01722:SSP0045', title: 'SSP0045 ORA-01722', text: '근거 .vibe/logs/x.log:12', files: ['_apply_corporate/a.sql'], severity: 'high' }, { key: 'perf:SCP0104', title: 'SCP0104 조회 6분', text: '근거 Doc/PERF_점검/UI/a.csv:3' }, { key: 'k3', title: '3' }, { key: 'k4', title: '넷째는 버림' }] };
    const s1 = R.scanDue({ force: true, only: 'dba' }); await until(() => !R.view().roles.find(r => r.k === 'dba').scan.running && R.scanLed('dba').lastEnd);
    const dt = R.tasks('dba').filter(t => t.from === 'self');
    chk('점검 = 찾은 문제 3건까지 자기 큐에 넣음(from self, 위험도 표시), 읽기 전용 실행, wave role_scan_*', s1.join() === 'dba' && dt.length === 3 && /위험도 high/.test(dt[0].text) && scanCalls[0].o.allowedTools === 'Skill,Read,Glob,Grep' && /^role_scan_dba_/.test(scanCalls[0].o.wave), JSON.stringify(dt.map(t => t.title)));
    chk('점검 원장 = 마지막 시각, 찾은 건수, 요약, 키', R.scanLed('dba').lastN === 3 && R.scanLed('dba').lastOk && /ORA 2건/.test(R.scanLed('dba').lastWhy) && !!R.scanLed('dba').keys['log:ORA-01722:SSP0045']);
    for (const t of R.tasks('dba')) if (t.from === 'self') R.stopTask('dba', t.id);
    R.scanDue({ force: true, only: 'dba' }); await until(() => !R.view().roles.find(r => r.k === 'dba').scan.running && scanCalls.length === 2); await wait(50);
    chk('같은 키 = 7일 안에 다시 넣지 않음', R.tasks('dba').filter(t => t.from === 'self').length === 3 && /log:ORA-01722:SSP0045/.test(scanCalls[1].prompt));
    chk('간격 안 = 점검 안 함(force 아님)', R.scanDue({ only: 'dba' }).length === 0);
    for (let i = 0; i < 3; i++) R.add({ role: 'fe', title: `열림${i}`, text: 'x', noKick: true });
    chk('열린 자기 작업 3건 이상 = 점검 미룸', !R.scanDue({ only: 'fe' }).length);
    for (const t of R.tasks('fe')) if (/^열림/.test(t.title)) R.stopTask('fe', t.id);
    scanOut = { summary: 'x' }; R.scanDue({ force: true, only: 'consultant' }); await until(() => !R.view().roles.find(r => r.k === 'consultant').scan.running && R.scanLed('consultant').lastEnd);
    chk('점검 결과 JSON 없음 = 실패 기록, 작업 안 넣음', R.scanLed('consultant').lastOk === false && /JSON 없음/.test(R.scanLed('consultant').lastWhy));
    hj({ orch: { roleSelfScan: false } }); chk('orch.roleSelfScan false = 점검 끔', R.scanDue({ force: true }).length === 0 && R.view().roles[0].scan.on === false); hj({});
    const vs = R.view().roles.find(r => r.k === 'dba').scan; chk('화면 자료 scan = 마지막, 다음, 건수, 점검 범위', !!vs.lastEnd && /^\d{4}-/.test(vs.next) && vs.lastN === 0 && !!vs.focus, JSON.stringify(vs)); }
  // 2026-12-08 사용자 지시: Role 기능 점검(없는 도구, 스킬을 스스로 찾아 만드는 작업), DBA ERD(DA#) 비교
  { const cp = R.scanPrompt(R.roleOf('dba'), '[ERD 보완 점검] 표지줄');
    chk('기능 점검 지시문 = 이미 만든 기능(dba erd), capabilities 2건 이하, 자리 tools/Role/dba/, ERD 결과 줄', /\[Role 기능 점검\]/.test(cp) && /- erd: ERD\(DA#\)/.test(cp) && /capabilities 에 2건 이하/.test(cp) && /tools\/Role\/dba\//.test(cp) && /\[ERD 보완 점검\] 표지줄/.test(cp) && /"capabilities":\[/.test(cp));
    chk('기능 점검 지시문 = 모든 Role 에 들어감, 역할 도구 쓰기 범위', R.KEYS.every(k => /\[Role 기능 점검\]/.test(R.scanPrompt(R.roleOf(k))) && new RegExp(`tools/Role/${k}/`).test(R.persona(R.roleOf(k)))));
    chk('DBA 맡는 일, 실행 지시문 = ERD(DA#) 사용법(다른 Role 에는 없음)', /ERD\(도구 DA#\)/.test(R.roleOf('dba').duty) && /erd_da\.py export/.test(R.persona(R.roleOf('dba'))) && /erd_da\.py diff/.test(R.persona(R.roleOf('dba'))) && !/erd_da/.test(R.persona(R.roleOf('fe'))));
    chk('ERD, DA# 말 = DBA 배정', R.route('ERD 컬럼 누락 보완') === 'dba' && R.route('DA# 모델 반영') === 'dba', [R.route('ERD 컬럼 누락 보완'), R.route('DA# 모델 반영')].join());
    let ea = null; let er = { code: 0, out: '' }; R.dispose(); R.init({ paths: () => ({ root, vibeDir }), runner, mods, tickMs: 0, noScan: true, erdRun: async a => { ea = a; return er; } });
    const n0 = await R.erdScan(); chk('ERD 모델 파일 없음 = 건너뜀 안내, 실행 안 함', /모델 파일 없음/.test(n0) && /Doc\/VMO_ROLES\/dba\/erd\/model\//.test(n0) && ea === null, n0);
    const md = path.join(root, 'Doc', 'VMO_ROLES', 'dba', 'erd', 'model'); fs.mkdirSync(md, { recursive: true }); fs.writeFileSync(path.join(md, 'old.csv'), 'x'); await wait(30); fs.writeFileSync(path.join(md, 'DA_export.sql'), 'x'); fs.writeFileSync(path.join(md, 'memo.txt'), 'x');
    er = { code: 0, out: 'log\n' + JSON.stringify({ ok: true, total: 3, counts: { COL_ONLY_DB: 2, TYPE_DIFF: 1 }, modelTables: 5, dbTables: 9, bothTables: 4 }) };
    const n1 = await R.erdScan();
    chk('ERD 비교 = 가장 최근 모델 파일(.sql), diff 인자, 결과 건수 줄', ea && ea[1] === 'diff' && /DA_export\.sql$/.test(ea[ea.indexOf('--model') + 1]) && ea.includes('--conn') && ea[ea.indexOf('--owner') + 1] === 'SCM_MGR' && /erd_da\.py$/.test(ea[0]) && /차이 3건\(COL_ONLY_DB 2, TYPE_DIFF 1\)/.test(n1) && /erd_diff\.md/.test(n1), JSON.stringify([ea, n1]));
    fs.mkdirSync(path.join(root, 'm'), { recursive: true }); fs.writeFileSync(path.join(root, 'm', 'x.xlsx'), 'x'); hj({ orch: { roles: { dba: { erd: { model: 'm/x.xlsx', like: 'TB_DM_%', dbSnapshot: 's.json' } } } } }); await R.erdScan();
    chk('ERD 설정 = 모델 경로, like, 스냅샷', ea[ea.indexOf('--model') + 1] === path.join(root, 'm/x.xlsx') && ea[ea.indexOf('--like') + 1] === 'TB_DM_%' && ea[ea.indexOf('--db-snapshot') + 1] === path.join(root, 's.json'));
    fs.writeFileSync(path.join(root, 'm.sql'), 'x'); hj({ orch: { roles: { dba: { erd: { model: 'm.sql' } } } } }); er = { code: 1, out: JSON.stringify({ ok: false, error: 'DPY-4011: timed out' }) };
    chk('ERD 실행 실패 = 실패 줄(finding 1건 지시)', /실행 실패\(DPY-4011: timed out\)/.test(await R.erdScan()) && /erd:run-fail/.test(await R.erdScan()));
    hj({ orch: { roles: { dba: { erd: { enabled: false } } } } }); ea = null; chk('ERD 끔 = 빈 줄, 실행 안 함', (await R.erdScan()) === '' && ea === null); hj({ orch: { roleMaxTotal: 7 } });
    for (const t of R.tasks('dba')) if (!/^(done|fail|stop)$/.test(t.status)) R.stopTask('dba', t.id);
    er = { code: 0, out: JSON.stringify({ ok: true, total: 0, counts: {}, modelTables: 1, dbTables: 1, bothTables: 1 }) }; fs.rmSync(md, { recursive: true, force: true });
    const nNeed = need.length; const sc0 = scanCalls.length;
    plan['실행 계획 보기'] = { writes: ['tools/Role/dba/plan.py', '.claude/skills/role-dba-plan-viewer/SKILL.md'], out: { done: true, summary: 'python tools/Role/dba/plan.py <SQL_ID>', skills_used: [], need_skills: [] } };
    gate('실행 계획 보기');
    scanOut = { summary: '기능 1건', findings: [], capabilities: [{ topic: 'Plan Viewer', title: '실행 계획 보기 도구', text: '만들 것 tools/Role/dba/plan.py', files: ['tools/Role/dba/plan.py'], need_skills: ['sql-plan'] }, { topic: 'erd', title: '이미 있음' }, { topic: 'c3', title: '셋째 버림' }] };
    R.scanDue({ force: true, only: 'dba' }); await until(() => scanCalls.length > sc0 && !R.view().roles.find(r => r.k === 'dba').scan.running && R.scanLed('dba').lastCap != null); await wait(50);
    const ct = R.tasks('dba').filter(t => t.from === 'self-cap');
    chk('기능 점검 = 없는 기능만 만드는 작업(from self-cap, [기능], 키 cap:dba:plan-viewer), 이미 있는 erd 와 3번째는 안 넣음, 필요 스킬 기록', ct.length === 1 && ct[0].title === '[기능] 실행 계획 보기 도구' && ct[0].ref === 'cap:dba:plan-viewer' && /tools\/Role\/dba\//.test(ct[0].text) && need.length === nNeed + 1 && need[need.length - 1][1].join() === 'sql-plan' && R.scanLed('dba').lastCap === 1, JSON.stringify([ct.map(t => [t.title, t.ref]), need.slice(nNeed), R.scanLed('dba').lastCap]));
    await until(() => R.view().roles.find(r => r.k === 'dba').capOpen === 1 && (T('dba', ct[0].id) || {}).status === 'run'); const v0 = R.view().roles.find(r => r.k === 'dba'); chk('화면 자료 = 기능 목록(erd), 만드는 중 1건', v0.caps.map(c => c.topic).join() === 'erd' && v0.capOpen === 1, JSON.stringify([v0.caps, v0.capOpen]));
    gates['실행 계획 보기'].rel();
    R.schedule(); await until(() => (T('dba', ct[0].id) || {}).status === 'done', 4000);
    const cd = T('dba', ct[0].id); const caps = R.capsOf('dba');
    chk('기능 작업 완료 = 기능 원장 caps.json 에 남음(주제, 파일, 쓰는 법), 역할 도구 자리는 범위 안', cd.status === 'done' && !(cd.outside || []).length && caps.some(c => c.topic === 'plan-viewer' && c.files.includes('tools/Role/dba/plan.py') && /plan\.py <SQL_ID>/.test(c.use)), JSON.stringify([cd.status, cd.outside, caps]));
    scanOut = { summary: '같은 기능', findings: [], capabilities: [{ topic: 'plan viewer', title: '실행 계획 보기 도구' }] }; const sc1 = scanCalls.length;
    R.scanDue({ force: true, only: 'dba' }); await until(() => scanCalls.length > sc1 && !R.view().roles.find(r => r.k === 'dba').scan.running); await wait(50);
    chk('만든 기능 = 다음 점검 지시문 목록에 보이고 다시 넣지 않음', R.tasks('dba').filter(t => t.from === 'self-cap').length === 1 && /- plan-viewer: 실행 계획 보기 도구/.test(scanCalls[scanCalls.length - 1].prompt));
    chk('capTopic = 영문 소문자, 공백은 -', R.capTopic('Plan Viewer') === 'plan-viewer' && R.capTopic('') === 'cap'); hj({}); }
  // 2026-12-08 사용자 지시: 4GL Role 따로, 설정에서 쓸 Role 여러 개 고름(orch.roleUse)
  { const g = R.roleOf('4gl'); chk('4GL Role = 영문 4GL Engineer, 스킬 winforms-expert, csharp-expert, 쓰기 = AS-IS 사본, 도구, 빌드 로그, Doc/VMO_ROLES/4gl/(원본 소스 없음), 원본은 가이드만', g && g.en === '4GL Engineer' && g.skills.includes('winforms-expert') && g.skills.includes('csharp-expert') && g.write.join() === 'GSCM/_asis_local/,GSCM/tools/AsisLocal/,GSCM/_build_logs/,Doc/VMO_ROLES/4gl/' && /가이드/.test(g.duty) && /PowerBuilder/.test(g.duty) && /Visual Basic/.test(g.duty) && !!R.SCAN['4gl']);
    chk('4GL 배정: PowerBuilder, WinForms 화면, .cs, GSCM 경로, VB.NET, 파워빌더 = 4gl / React 화면 = fe / PKG = dba', R.route('PowerBuilder 화면 보완') === '4gl' && R.route('WinForms 화면 버튼 오류') === '4gl' && R.route('x', ['GSCM/06.UIL/a/DMF0003.cs']) === '4gl' && R.route('VB.NET 모듈 수정') === '4gl' && R.route('파워빌더 윈도우') === '4gl' && R.route('React 화면 그리드') === 'fe' && R.route('PKG 튜닝') === 'dba', [R.route('PowerBuilder 화면 보완'), R.route('WinForms 화면 버튼 오류'), R.route('x', ['GSCM/06.UIL/a/DMF0003.cs']), R.route('VB.NET 모듈 수정'), R.route('파워빌더 윈도우'), R.route('React 화면 그리드')].join());
    { const py = path.resolve(dir, '..', 'Harness', 'verify', 'set_role_use.py'); const m = fs.existsSync(py) ? /KNOWN = \[([^\]]*)\]/.exec(fs.readFileSync(py, 'utf8')) : null; chk('set_role_use.py KNOWN = orch-roles ROLES 순서와 같음', !!m && m[1].replace(/['\s]/g, '') === R.KEYS.join(), m && m[1]); }
    hj({ orch: { roleUse: ['fe', 'dba', 'xx'] } });
    chk('roleUse = 고른 Role 만 화면, 목록(ROLES 순서), 모르는 키 무시', R.roles().map(r => r.k).join() === 'dba,fe' && R.view().roles.map(r => r.k).join() === 'dba,fe');
    chk('roleUse = 쓰는 Role 만 배정, 여러 Role 인데 PM 안 씀 = 첫 Role, 아무것도 안 걸림 + 컨설턴트 안 씀 = 쓰는 첫 Role', R.route('PKG 튜닝') === 'dba' && R.route('PKG 튜닝하고 React 화면 수정') === 'dba' && R.route('보안 취약점') === 'dba' && R.route('아무 말') === 'dba');
    const ux = R.add({ role: 'security', title: '안 쓰는 Role 지정', text: 'React 화면 수정', noKick: true }); chk('안 쓰는 Role 로 넣으면 = 글로 다시 배정', ux.role === 'fe', ux.role); R.stopTask('fe', ux.id);
    const sd = R.scanDue({ force: true }); chk('roleUse = 쓰는 Role 만 스스로 점검', sd.every(k => ['dba', 'fe'].includes(k)), sd.join()); await until(() => !R.view().roles.some(r => r.scan.running)); await wait(50);
    for (const k of ['dba', 'fe']) for (const t of R.tasks(k)) if (/^self/.test(t.from) && !/^(done|fail|stop)$/.test(t.status)) R.stopTask(k, t.id);
    hj({ orch: { roleUse: [] } }); chk('roleUse 빈 목록 = 전부', R.roles().length === 8); hj({}); }
  // 2026-12-08 실패 9건 점검 보완: 역할 스킬은 tools/Role/<역할>/skills/ 에 씀(acceptEdits 가 .claude/ 쓰기를 막음, 12-16 복사 중지), PM 이 나눈 작업은 PM 도구 자리도 범위 안
  { const sd = path.join(root, 'tools', 'Role', 'dbeng', 'skills', 'role-dbeng-runs'); fs.mkdirSync(sd, { recursive: true }); fs.writeFileSync(path.join(sd, 'SKILL.md'), '# runs'); fs.mkdirSync(path.join(root, 'tools', 'Role', 'dbeng', 'skills', 'other-x'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Role', 'dbeng', 'skills', 'other-x', 'SKILL.md'), 'x');
    plan['스킬 게시'] = { writes: ['tools/Role/dbeng/skills/role-dbeng-runs/SKILL.md'] }; const s0 = R.add({ role: 'dbeng', title: '스킬 게시', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('dbeng', s0.id).status));
    const st = T('dbeng', s0.id); const dst = path.join(root, '.claude', 'skills', 'role-dbeng-runs', 'SKILL.md');
    chk('역할 스킬 = .claude/skills/ 로 복사 안 함(개선안 20261216042709_INC), 다른 이름 폴더도 안 함, 범위 안', st.status === 'done' && !fs.existsSync(dst) && !fs.existsSync(path.join(root, '.claude', 'skills', 'other-x')) && !st.changed.some(c => /^\.claude\/skills\//.test(c)) && !(st.outside || []).length, JSON.stringify([st.status, st.changed, st.outside]));
    chk('publishSkills = 빈 목록', R.publishSkills('dbeng').length === 0);
    chk('역할 지시문 = 그 역할 SKILL.md 경로가 들어감, 다른 이름 폴더는 안 들어감', R.persona(R.roleOf('dbeng')).includes('tools/Role/dbeng/skills/role-dbeng-runs/SKILL.md') && !R.persona(R.roleOf('dbeng')).includes('other-x'));
    chk('역할 지시문 = 스킬은 tools/Role/<역할>/skills/ 에 씀, .claude/ 직접 쓰지 않음', /tools\/Role\/dbeng\/skills\/role-dbeng-/.test(R.persona(R.roleOf('dbeng'))) && /\.claude\/ 는 Claude Code 가 쓰기를 막으므로/.test(R.persona(R.roleOf('dbeng'))));
    plan['PM 도구'] = { writes: ['tools/Role/pm/scan.js', 'tools/Role/dba/x.py'] }; const p0 = R.add({ role: 'consultant', title: 'PM 도구', text: 'x', from: 'pm', parent: 'RTPM1' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('consultant', p0.id).status));
    const pt = T('consultant', p0.id); chk('PM 이 나눈 작업 = tools/Role/pm/ 는 범위 안, 다른 역할 도구는 범위 밖', pt.outside.join() === 'tools/Role/dba/x.py', JSON.stringify(pt.outside));
    plan['직접 PM'] = { writes: ['tools/Role/pm/scan.js'] }; const p1 = R.add({ role: 'consultant', title: '직접 PM', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('consultant', p1.id).status));
    chk('PM 이 나누지 않은 작업 = tools/Role/pm/ 는 범위 밖', T('consultant', p1.id).outside.join() === 'tools/Role/pm/scan.js'); }
  // 개선안 20261209071023_INC: Role 작업이 VM 코드를 고치면 자가진단 반영과 같은 게이트 → 통과 = 설치 폴더 복사, 실패 = 사본으로 되돌림, 작업 fail
  { const gCalls = [], syncs = [], hots = []; let gRes = null;
    const PRE = { checks: { S1: { status: 'fail', items: [{ key: 'S1|undef|workbench.js|cwd', what: 'workbench.js cwd', detail: '4949줄' }] } } };
    mods['orch-selfcheck'] = { gate: async o => { gCalls.push(o); return gRes; }, result: () => PRE, syncInstalled: (by, tag, files) => { syncs.push({ by, tag, files }); return { ok: true, copied: files, fail: [] }; }, applySynced: f => hots.push(f) };
    mods['orch-improve'] = { gateNewBad: (pre, post) => (post.detailKeys || []).filter(k => !pre.detailKeys.includes(k)) };
    const vf = path.join(root, 'tools', 'VibeManager', 'x.js'); fs.mkdirSync(path.dirname(vf), { recursive: true }); fs.writeFileSync(vf, 'old');
    const cl = path.join(root, 'tools', 'VibeManager', 'CHANGELOG.md'); fs.writeFileSync(cl, '# 기록\n');
    chk('vmCode = tools/VibeManager, Harness, E2E, Docs 코드만(.bak_, 문서, tools/Role 제외)', R.vmCode(['tools/VibeManager/x.js', 'tools\\Harness\\verify\\a.py', 'tools/E2E/b.ps1', 'tools/Docs/c.md', 'tools/VibeManager/x.js.bak_20261209_orch', 'tools/Role/pm/s.js', 'nscm-be/A.java']).join() === 'tools/VibeManager/x.js,tools/Harness/verify/a.py,tools/E2E/b.ps1');
    chk('반영 전 상태 = 자가진단 결과 실패 키', R._preFail(mods['orch-selfcheck']).detailKeys.join() === 'S1|undef|workbench.js|cwd');
    // 통과: 반영 전부터 있던 실패(S1 workbench.js cwd)만 남음
    gRes = { ok: false, bad: ['S1'], text: '구문 검사 1개 파일 실패 1, 시험 통과', detail: ['S1 workbench.js cwd: 4949줄'], detailKeys: ['S1|undef|workbench.js|cwd'], keyText: ['S1 workbench.js cwd: 4949줄'] };
    plan['VM통과'] = { cls: { size: 'small', reason: 'x', files: ['tools/VibeManager/x.js'] }, writes: ['tools/VibeManager/x.js'], act: () => fs.writeFileSync(vf, 'new1') };
    const g1 = R.add({ role: 'consultant', title: 'VM통과', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('consultant', g1.id).status), 4000);
    const a1 = T('consultant', g1.id);
    chk('VM 코드 게이트 통과 = 게이트 호출(대상, 작업 id), 반영 전부터 있던 실패는 새로 어긋남 아님, 설치 폴더 복사(x.js), 다시 읽기, CHANGELOG 절, 작업 done', a1.status === 'done' && gCalls.length === 1 && gCalls[0].targets.join() === 'tools/VibeManager/x.js' && gCalls[0].propId === g1.id && syncs.length === 1 && syncs[0].files.join() === 'x.js' && hots.length === 1 && fs.readFileSync(vf, 'utf8') === 'new1' && a1.vmGate.ok && /VMO Role 작업 반영: VM통과/.test(fs.readFileSync(cl, 'utf8')) && /게이트 통과/.test(a1.result), JSON.stringify([a1.status, a1.vmGate, syncs, a1.result]));
    // 실패: 새 시험 실패 → 사본으로 되돌림, 새 파일 삭제, 복사 안 함
    fs.writeFileSync(vf, 'old2'); const nf = path.join(root, 'tools', 'Harness', 'verify', 'n.py');
    gRes = { ok: false, bad: ['S1', 'S2'], text: '시험 실패', detail: [], detailKeys: ['S1|undef|workbench.js|cwd', 'S2|t_x.js'], keyText: ['S1 workbench.js cwd: 4949줄', 'S2 t_x.js 실패: exit 1'] };
    plan['VM실패'] = { cls: { size: 'small', reason: 'x', files: ['tools/VibeManager/x.js', 'tools/Harness/verify/n.py'] }, writes: ['tools/VibeManager/x.js', 'tools/Harness/verify/n.py', 'tools/E2E/z.js'], act: () => { fs.writeFileSync(vf, 'bad'); fs.mkdirSync(path.dirname(nf), { recursive: true }); fs.writeFileSync(nf, 'p'); } };
    const g2 = R.add({ role: 'consultant', title: 'VM실패', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('consultant', g2.id).status), 4000);
    const a2 = T('consultant', g2.id);
    chk('VM 코드 게이트 실패 = 사본으로 되돌림(x.js old2), 새 파일 삭제(n.py), 사본 없는 파일은 되돌리지 못함 기록, 복사 안 함, 작업 fail', a2.status === 'fail' && gCalls.length === 2 && fs.readFileSync(vf, 'utf8') === 'old2' && !fs.existsSync(nf) && syncs.length === 1 && !a2.vmGate.ok && /S2\|t_x\.js/.test(a2.vmGate.why) && a2.vmGate.none.join() === 'tools/E2E/z.js' && /게이트 실패/.test(a2.result), JSON.stringify([a2.status, a2.vmGate, a2.result]));
    hj({ orch: { roleVmGate: false } }); plan['VM끔'] = { writes: ['tools/VibeManager/x.js'] };
    const g3 = R.add({ role: 'consultant', title: 'VM끔', text: 'x' }); R.schedule(); await until(() => /^(done|fail)$/.test(T('consultant', g3.id).status));
    chk('orch.roleVmGate false = 게이트 안 부름(종전처럼 범위 밖 기록만)', gCalls.length === 2 && T('consultant', g3.id).status === 'done' && !T('consultant', g3.id).vmGate && T('consultant', g3.id).outside.join() === 'tools/VibeManager/x.js');
    hj({}); delete mods['orch-selfcheck']; delete mods['orch-improve']; }
  // 개선안 20261212061700_SELF(R532): 실행 이름, BATCH JOB 요청 이름의 Role 이름은 영문
  { const n0 = reqs.length; plan['영문이름'] = { cls: { size: 'batch', reason: 'x', files: [], plan: ['1단계'] } }; const e0 = R.add({ role: 'fe', title: '영문이름', text: 'x' }); R.schedule(); await until(() => T('fe', e0.id).status === 'batch');
    const ens = R.ROLES.map(r => r.en); const bad = labels.filter(x => !ens.some(n => x.label.startsWith(`${n} `))); const has = re => labels.some(x => re.test(x.label));
    chk('R532 실행 이름 = 영문 Role 이름(분류, 실행, PM 나누기, 점검)', !bad.length && has(/^FE Engineer classify /) && has(/^FE Engineer 병렬1/) && has(/^PM split /) && has(/ self check$/), JSON.stringify(bad.slice(0, 3)));
    chk('R532 BATCH JOB 요청 이름 = 영문 Role 이름', reqs.length === n0 + 1 && reqs[n0].title === '[FE Engineer] 영문이름', JSON.stringify(reqs.slice(n0).map(x => x.title))); }
  // 개선안 20261212061704_SELF(R536): Role 이 정해져 들어온 작업도 여러 Role 에 걸치면 PM 이 먼저 읽음
  { const mk = o => R.add(Object.assign({ noKick: true }, o)); const made = []; const put = o => { const t = mk(o); made.push(t); return t.role; }; const two = 'PKG 튜닝 후 React 화면 조회 조건 반영';
    const cs = R.addFromConsult({ role_tasks: [{ role: 'dba', title: 'R536 걸침', text: two }, { role: 'dba', title: 'R536 하나', text: 'PKG 튜닝' }] }, 'R536'); const at = id => R.KEYS.find(k => T(k, id)); cs.forEach(id => made.push(T(at(id), id)));
    chk('R536 컨설팅 과제 = 여러 Role 에 걸치면 pm, 하나면 정해진 Role', cs.map(at).join() === 'pm,dba', cs.map(at).join());
    const got = [put({ role: 'dba', title: 'R536 점검 글', text: two, from: 'self' }), put({ role: 'fe', title: 'R536 점검 파일', text: 'x', files: ['_apply_corporate/a.sql', 'nscm-fe/features/b.tsx'], from: 'self' }), put({ role: 'dba', title: 'R536 파일 하나', text: two, files: ['_apply_corporate/a.sql'], from: 'self' }), put({ role: 'dba', title: 'R536 PM 나눔', text: two, from: 'pm' })];
    chk('R536 스스로 점검 = 글, 파일이 걸치면 pm, 파일이 한 Role 이면 그대로, PM 이 나눈 작업은 정해진 Role', got.join() === 'pm,pm,dba,dba', got.join());
    hj({ orch: { roleUse: ['dba', 'fe'] } }); const np = put({ role: 'fe', title: 'R536 PM 안 씀', text: two, from: 'self' }); chk('R536 PM 을 안 쓰면 = 정해진 Role', np === 'fe', np);
    hj({ orch: { roleUse: ['pm', 'dba'] } }); const n1 = put({ role: 'dba', title: 'R536 쓰는 실행 Role 하나', text: two, from: 'self' }); chk('R536 쓰는 실행 Role 이 1개만 걸림 = 정해진 Role', n1 === 'dba', n1); hj({});
    for (const t of made) R.stopTask(t.role, t.id);
    const f = path.join(vibeDir, 'orch', 'roles', 'pm', 'tasks.json'); const a = R.tasks('pm'); const kid = T('dba', made.find(t => t.role === 'dba').id); const da = R.tasks('dba'); Object.assign(da.find(x => x.id === kid.id), { status: 'done', changed: ['tools/Role/dba/r536.py'] }); fs.writeFileSync(path.join(vibeDir, 'orch', 'roles', 'dba', 'tasks.json'), JSON.stringify(da));
    a.push({ id: 'RTR536', role: 'pm', title: '[기능] R536 도구', text: 'x', from: 'self-cap', ref: 'cap:dba:r536-tool', status: 'split', children: [kid.id], log: [] }); fs.writeFileSync(f, JSON.stringify(a)); R.syncPm();
    chk('R536 PM 으로 간 기능 작업 완료 = 기능을 찾은 Role(dba) 원장에 남음', R.capsOf('dba').some(c => c.topic === 'r536-tool') && !R.capsOf('pm').some(c => c.topic === 'r536-tool')); }
  // 개선안 20261212091100_SELF: withLock 밖 AI 실행(역할 작업, PM 나누기, 스스로 점검) = ai.slot take/free 짝
  { const ev = fs.readFileSync(path.join(vibeDir, 'orch', 'events.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => e.type === 'ai.slot');
    const n = (st, re) => ev.filter(e => e.state === st && re.test(e.owner)).length; const tk = /^role_RT/, sc = /^role_scan_/;
    const ran = [...new Set(calls.map(c => (/^role_(RT.+)_[cx]$/.exec(c.wave || '') || [])[1]).filter(Boolean))]; const miss = ran.filter(id => !ev.some(e => e.state === 'take' && e.owner === `role_${id}`));
    chk('실행한 역할 작업마다 ai.slot take 있음(빠진 작업 0건)', ran.length > 0 && miss.length === 0, JSON.stringify([ran.length, miss]));
    chk('스스로 점검 실행마다 ai.slot take, free 1건씩', scanCalls.length > 0 && n('take', sc) === scanCalls.length && n('free', sc) === scanCalls.length, JSON.stringify([scanCalls.length, n('take', sc), n('free', sc)]));
    const open = R._running.size; chk('역할 작업 free 수 = take 수에서 진행 중을 뺀 수, kind other, ms_run 있음', n('take', tk) - n('free', tk) === open && ev.every(e => e.kind === 'other' && (e.state !== 'free' || e.ms_run >= 0)), JSON.stringify([n('take', tk), n('free', tk), open])); }
  // 개선안 20261217230708_SELF_2: 시험 프로젝트(vibe/project.json paths fe web, be api, asisSrc LEGACY, dbAlias DEVDB) = 쓰기 범위, 맡는 일, 배정, 점검 문구가 그 프로젝트 값
  { const pjF = path.join(root, 'vibe', 'project.json'); fs.mkdirSync(path.dirname(pjF), { recursive: true });
    fs.writeFileSync(pjF, JSON.stringify({ id: 'TPRJ', kind: 'conversion', paths: { fe: 'web', be: 'api', asisSrc: path.join(root, 'LEGACY') }, dbAlias: 'DEVDB' }));
    const w = k => R.roleOf(k).write.join();
    chk('시험 프로젝트 쓰기 범위 = solution web/packages/foundation, shared, api / fe web/features, web/apps/web / 4gl LEGACY(절대 경로 → 상대)', w('solution') === 'web/packages/foundation/,web/packages/shared/,api/,Doc/VMO_ROLES/solution/' && w('fe') === 'web/features/,web/apps/web/,Doc/VMO_ROLES/fe/' && w('4gl') === 'LEGACY/_asis_local/,LEGACY/tools/AsisLocal/,LEGACY/_build_logs/,Doc/VMO_ROLES/4gl/' && !/nscm-|GSCM/.test(w('solution') + w('fe') + w('4gl')), [w('solution'), w('fe'), w('4gl')].join(' | '));
    chk('시험 프로젝트 맡는 일, 배정 = DEVDB, web/, api/, LEGACY/', /사내 DEVDB 적용/.test(R.roleOf('dba').duty) && /AS-IS LEGACY/.test(R.roleOf('4gl').duty) && R.route('DEVDB 적용 확인') === 'dba' && R.route('x', ['api/A.java']) === 'solution' && R.route('x', ['web/features/b.tsx']) === 'fe' && R.route('x', ['LEGACY/w_main.txt']) === '4gl' && R.route('x', ['GSCM/w_main.txt']) !== '4gl' && R.routeAll('WinForms 화면 web/ 반영').includes('fe') && !R.routeAll('WinForms 화면 src/ 반영').includes('fe'), [R.route('DEVDB 적용 확인'), R.route('x', ['api/A.java']), R.route('x', ['web/features/b.tsx']), R.route('x', ['LEGACY/w_main.txt'])].join());
    const sf = R.scanPrompt(R.roleOf('fe')), s4 = R.scanPrompt(R.roleOf('4gl')), ss = R.scanPrompt(R.roleOf('security'));
    chk('시험 프로젝트 점검 문구 = web/features, LEGACY/_build_logs, api MyBatis ${}', /점검 범위: .*web\/features 화면/.test(sf) && /LEGACY\/_build_logs/.test(s4) && ss.includes('api MyBatis ${} 문자열 연결') && !/nscm-fe|GSCM\//.test(sf + s4));
    hj({ top: { repairScope: 'DB_ONLY', project: { dbAlias: 'HDB' } } });
    chk('시험 프로젝트 DB MODE 문구 = web, api 파일, harness project.dbAlias 먼저', /작업 모드 = DB MODE\. web, api 파일은 고치지 않고/.test(R.persona(R.roleOf('fe'))) && /사내 HDB 적용/.test(R.roleOf('dba').duty));
    hj({}); fs.rmSync(pjF, { force: true });
    chk('프로젝트 값 없음 = NSCM 값(nscm-fe, GSCM, ZIOUI1)', w('fe') === 'nscm-fe/features/,nscm-fe/apps/web/,Doc/VMO_ROLES/fe/' && w('4gl').startsWith('GSCM/_asis_local/') && /사내 ZIOUI1 적용/.test(R.roleOf('dba').duty));
    // 개선안 20261218021158_SELF: persona 프로젝트 소개 줄 = project.json name, root, packs. NSCM, 값 없음 = 종전 글자
    const NS = '프로젝트: LG Energy Solution NSCM(C:\\Projects\\NSCM). AS-IS C#.NET WinForms → TO-BE React 18 + Spring Boot 3.5 + Oracle 19c. 규칙은 CLAUDE.md 를 따름.';
    const pNone = R.persona(R.roleOf('fe'));
    fs.writeFileSync(pjF, JSON.stringify({ name: 'LGES NSCM', packs: { asisLang: 'csharp-winforms', asisDb: 'mssql', tobeFe: 'react18-nscm', tobeBe: 'springboot35-mybatis', tobeDb: 'oracle19c' } })); const pNs = R.persona(R.roleOf('fe'));
    fs.writeFileSync(pjF, JSON.stringify({ name: 'PartnerERP_SAMWON', packs: { asisLang: 'powerbuilder', tobeFe: 'react18-nscm', tobeBe: 'express-mssql', tobeDb: 'mssql' } })); const pT = R.persona(R.roleOf('fe'));
    fs.rmSync(pjF, { force: true });
    chk('persona 프로젝트 줄 = NSCM, 값 없음 종전 글자 / 시험 프로젝트 = name, root, 팩 값이고 NSCM 없음', pNone.includes(NS) && pNs.includes(NS) && pT.includes(`프로젝트: PartnerERP_SAMWON(${root}). AS-IS PowerBuilder → TO-BE React 18 + express-mssql + MSSQL. 규칙은 CLAUDE.md 를 따름.`) && !/NSCM/.test(pT.split('\n')[1]), pT.split('\n')[1]); }
  // 화면 자료
  const v = R.view(); const fe = v.roles.find(r => r.k === 'fe');
  chk('R9 자료 = 역할 8개, 담당자 수, 건수, 최근 작업(최대 15건, 진행 중 먼저, 최신 먼저)', v.roles.length === 8 && fe.workerMax === 4 && fe.n.done >= 5 && fe.recent.length === Math.min(15, R.tasks('fe').length) && fe.recent[0].id === (R.tasks('fe').filter(t => !/^(done|fail|stop|batch)$/.test(t.status)).slice(-1)[0] || R.tasks('fe').slice(-1)[0]).id && !/^(done|fail|stop|batch)$/.test(fe.recent[0].status) && /^(done|fail|stop|batch)$/.test(fe.recent[1].status) && fe.recent[0].statusKo, JSON.stringify(fe.n) + ' ' + fe.recent.length + ' ' + fe.recent.map(x => x.status).join() + ' ' + R.tasks('fe').map(x => x.status).join());
  // R591(개선안 20261214095615_SELF) 시간 초과 = 보류, 합 60분 이상 = SKIP, 다시 = retry
  { const L = { lim: 1800, skip: 3600 }; const m1 = R.timeoutMark(0, 1810, L); const m2 = R.timeoutMark(1810, 1800, L);
    chk('R591 시간 초과 보류, 합 60분 이상 SKIP', m1.status === 'hold' && m1.holdKind === 'timeout' && /^시간 초과 보류/.test(m1.result) && m2.holdKind === 'timeout-skip' && m2.spentSec === 3610 && /^시간 초과 SKIP/.test(m2.result), JSON.stringify([m1, m2]));
    plan['초과 T'] = { timedOut: true }; const t0 = R.add({ role: 'fe', title: '초과 T', text: '화면 버튼 수정' }); R.schedule(); await until(() => T('fe', t0.id).status === 'hold');
    const tt = T('fe', t0.id); const vv = R.view().roles.find(r => r.k === 'fe');
    chk('R591 Role 작업 시간 초과 = fail 아닌 보류, 화면 자료 timeoutHold', tt.status === 'hold' && tt.holdKind === 'timeout' && /시간 초과 보류/.test(tt.result) && !tt.failKind && vv.n.timeout >= 1 && vv.timeoutHold.some(x => x.id === t0.id), JSON.stringify([tt.status, tt.result, vv.n]));
    R.retry('fe', t0.id); chk('R591 보류 풀기 = retry 로 대기', T('fe', t0.id).status === 'wait');
    R.stopTask('fe', t0.id); }
  // 개선안 20261216113935_SELF 분류 단계 시간 초과 = system 실패 아닌 보류
  { plan['분류지연 Q'] = { clsTimedOut: true }; const t1 = R.add({ role: 'fe', title: '분류지연 Q', text: '화면 버튼 수정' }); R.schedule(); await until(() => /^(hold|fail)$/.test(T('fe', t1.id).status));
    const tc = T('fe', t1.id);
    chk('분류 시간 초과 = fail 아닌 보류(holdKind timeout), 분류 로그', tc.status === 'hold' && /^timeout/.test(tc.holdKind) && /시간 초과/.test(tc.result) && !tc.failKind && tc.logFile === 'cto.log' && (tc.log || []).some(x => /분류 시간 초과/.test(x)), JSON.stringify([tc.status, tc.holdKind, tc.result, tc.failKind, tc.logFile, tc.log]));
    R.stopTask('fe', t1.id); }
  // 다시 로드
  const a = R.tasks('fe'); a.push({ id: 'RTX', role: 'fe', title: '끊김', text: 'x', status: 'run', log: [] }); fs.writeFileSync(path.join(vibeDir, 'orch', 'roles', 'fe', 'tasks.json'), JSON.stringify(a));
  R.dispose(); R.init({ paths: () => ({ root, vibeDir }), runner, mods, tickMs: 0, noScan: true });
  chk('창 다시 로드 = 진행 중이던 작업 다시 대기', /^(wait|classify|run|done)$/.test(T('fe', 'RTX').status) && /끊김/.test(T('fe', 'RTX').result || '끊김'));
  await wait(200); R.dispose();
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
