// 사용자 지적 점검(orch-usercheck.js · 자가진단 S13, 2026-11-20) 시험
//   감지기 19종 통과/실패 표본(U31 testBeforePlanDone, U13 reloadResumeMissing, U14 screenNameMissing, U15 logTabShown, U16 resumedJobShown, U18 resumeRestartFromStart, U19 chainAfterFail, U21 applyFailRepeat, U22 promptSerialize, U23 workbenchResumeProgress, U24 unverifiedResolveIncomplete, U25 partialRemeasureSlow, U27 aiUsageStale, U29 asisLiveLogin, U30 remeasureWithoutResolve 포함) · 원장에 없는 감지기 · VMO 화면 표시 보고(noteUi) · 사람 프롬프트 수집(sdk-cli 제외, 작업 중 끼운 메시지 포함) · 학습(가짜 Claude)
//   사용: node test/t_orch_usercheck.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ucheck-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'vm'); const sess = path.join(root, 'sess');
for (const d of [path.join(vibeDir, 'orch'), path.join(root, 'tools', 'Harness'), vmd, sess]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } }));
fs.copyFileSync(path.join(dir, 'user_checks.json'), path.join(vmd, 'user_checks.json'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const now = Date.now(); const M = 60000;
const pad2 = n => String(n).padStart(2, '0'); const locT = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`; };
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
let INC = [], PROP = [], EV = [], CH = [], FT = [], CL = []; let review = { enabled: true, lastMs: now - 3600000 };
const proposalsAdded = [];
const mods = {
  'orch-watch': { list: () => INC },
  'orch-improve': { list: () => PROP, meta: () => review, add: (o, src) => { proposalsAdded.push({ o, src }); return { id: 'P' + proposalsAdded.length }; } },
  'orch-state': { snapshot: () => ({ chains: CH, claudes: CL }) },
  'orch-selfcheck': { autoEligible: p => ((p.targets || []).every(t => t.startsWith('tools/VibeManager/')) ? { ok: true, kind: 'code' } : { ok: false }) },
  'orch-history': { redact: s => String(s).replace(/[\w.]+@[\w.]+/g, '<메일>') },
  'flow-panel': { targets: () => FT },
};
const uc = require(path.join(dir, 'orch-usercheck'));
// 개선안 20261217181132_INC: CLOCK 이 0 이 아니면 감지기 점검 시각을 그 값으로 고정(동시 실행으로 시험이 늦게 돌아도 분 단위 기대값 유지)
// 개선안 20261218034111_SELF: 분 단위 기대값은 시험 시작 시각 now 기준이므로 전 구간 CLOCK = now 로 고정
let CLOCK = now;
uc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, mods, events: () => EV, sessionDirs: [sess], now: () => CLOCK || Date.now() });
const run = () => uc.check().items; const has = (items, uid, re) => items.some(i => i.uid === uid && (!re || re.test(i.what)));
(async () => {
  chk('표본 없음 = 실패 0', run().filter(i => i.level === 'fail').length === 0, JSON.stringify(run()));
  // U1 표시 멈춤: 첫 점검은 기준만, staleMin 지난 뒤 로그가 늘었으면 실패
  W('.vibe/jobs/J1/job.json', { id: 'J1', status: 'running', screens: [{ id: 'SCP0005', status: 'run', actor: 'script', step: '[1] 1. CheckList 수행', prog: '' }] }); W('.vibe/jobs/J1/SCP0005.log', 'a');
  run(); const stF = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const st = JSON.parse(fs.readFileSync(stF, 'utf8')); st.progress['J1:SCP0005'].since = now - 25 * M; fs.writeFileSync(stF, JSON.stringify(st));
  W('.vibe/jobs/J1/SCP0005.log', 'a'.repeat(5000));
  chk('U1 표시 25분 그대로 + 로그 늘어남 = 실패', has(run(), 'U1'));
  W('.vibe/jobs/J1/job.json', { id: 'J1', status: 'running', screens: [{ id: 'SCP0005', status: 'run', actor: 'claude', step: '[2] 2. 검증 보완' }] });
  chk('U1 Claude 단계 = 대상 아님', !has(run(), 'U1'));
  // U2 목표 시간
  EV = [{ type: 'chain.end', ms: now - 10 * M, ms_run: 184 * M, screen: 'SCP0028', chain: 'checklist', chainLabel: 'CheckList', ok: true }, { type: 'chain.end', ms: now - 9 * M, ms_run: 20 * M, screen: 'SSP0005', chain: 'checklist', ok: true }];
  W('Doc/verify/SCP0028/run_timing.json', [{ run_at: '2026-11-20 08:28:54', top: [{ stage: 'old', tool: 'outside.py', min: 99 }] }, { run_at: locT(now - 100 * M), top: [{ stage: 'e2e', tool: 'playwright', min: 46.2 }] }]);
  let r = run(); chk('U2 184분 = 경고(표시만), 20분 = 없음', r.some(i => i.uid === 'U2' && i.level === 'warn' && /SCP0028/.test(i.what) && /e2e playwright 46.2분/.test(i.detail)) && !r.some(i => i.uid === 'U2' && /SSP0005/.test(i.what)));
  chk('U2 체인 구간 밖 run_timing 기록(99분)은 상위 구간에서 뺌', r.some(i => i.uid === 'U2' && /SCP0028/.test(i.what) && !/outside\.py/.test(i.detail) && /체인 구간 안 1건/.test(i.detail)));
  chk('U2 1판 기록 없는 체인 = 체인 전체로 판정 · 1판 없음 표시', r.some(i => i.uid === 'U2' && /SCP0028 1판 없음 · 체인 전체 184분\(목표 30분\)/.test(i.what)));
  // 개선안 20261123000419_VISION: 30분 목표 = 문서 1판까지. events.jsonl:2001 재현(SCP0028_1795175178967 ms_run 18571542, 문서 단계 step.end 1795193750488, stepKey 없는 옛 기록 = 문서가 끝에 1회)
  { const end = now - 10 * M; const R = 'SCP0028_1795175178967'; const base = { screen: 'SCP0028', wb: 'J20261120_191752:SCP0028', runId: R, chain: 'checklist', chainLabel: '🔎 CheckList 전체기능 재점검' };
    EV = [Object.assign({ type: 'step.end', ms: end - 18571542 + 3954000, no: 1, task: 'S8.checklistRun', name: '1. CheckList 측정 (E2E 4종 포함)', status: 'OK' }, base),
      Object.assign({ type: 'step.end', ms: end - 21, no: 18, task: 'S8.checklistRun', name: '6. 문서 생성 (CheckList · ActionItemList · UI 테스트 · 회귀 점검 1회)', status: 'OK', ms_run: 200915 }, base),
      Object.assign({ type: 'chain.end', ms: end, ms_run: 18571542, ok: true }, base)];
    r = run(); const it = r.find(i => i.uid === 'U2' && /SCP0028/.test(i.what));
    chk('U2 events.jsonl:2001 = 1판 310분 · 체인 전체 310분 따로 표시', !!it && /1판 310분\(목표 30분\) · 체인 전체 310분/.test(it.what), it && it.what); }
  // 새 구조: 1판 40분, 체인 전체 200분(보완 회차 포함) → 1판으로 판정, 전체는 따로 표시
  { const end = now - 10 * M; const base = { screen: 'SCP0028', runId: 'N1', chain: 'checklist', chainLabel: 'CheckList' };
    EV = [Object.assign({ type: 'step.end', ms: end - 200 * M + 40 * M, no: 2, task: 'S8.checklistRun', stepKey: 'S8.checklistRun:--docs', name: '2. 문서 1판', status: 'OK' }, base),
      Object.assign({ type: 'step.end', ms: end - 5 * M, no: 7, task: 'S8.checklistRun', stepKey: 'S8.checklistRun:--docs', name: '7. 문서 갱신 · 2회차', status: 'OK' }, base),
      Object.assign({ type: 'chain.end', ms: end, ms_run: 200 * M, ok: true }, base)];
    r = run(); const it = r.find(i => i.uid === 'U2'); chk('U2 새 구조 1판 40분 = 경고 · 체인 전체 200분 따로 표시', !!it && /1판 40분\(목표 30분\) · 체인 전체 200분/.test(it.what) && it.firstDocMin === 40 && it.chainMin === 200, it && it.what);
    EV[0].ms = end - 200 * M + 25 * M;
    r = run(); chk('U2 1판 25분 · 체인 전체 200분 = 판정 없음(보완 회차는 목표 밖)', !r.some(i => i.uid === 'U2'), JSON.stringify(r.filter(i => i.uid === 'U2').map(i => i.what)));
    EV = [Object.assign({ type: 'step.end', ms: end - 200 * M + 10 * M, no: 1, task: 'S8.checklistRun', stepKey: 'S8.checklistRun:--no-docs', name: '1. CheckList 측정', status: 'OK' }, base), Object.assign({ type: 'chain.end', ms: end, ms_run: 200 * M, ok: false }, base)];
    r = run(); chk('U2 측정 단계(--no-docs)는 1판 아님 = 1판 없음, 전체 200분 판정', r.some(i => i.uid === 'U2' && /1판 없음 · 체인 전체 200분/.test(i.what)));
    // 개선안 20261126083526_SELF: 같은 runId 의 step.end, claude.end 소요를 상위 구간으로 · 다른 runId 는 뺌 · 구간 없음 = 미측정
    EV = [Object.assign({ type: 'step.end', ms: end - 100 * M, no: 1, task: 'S8.checklistRun', name: '1. CheckList 측정', status: 'OK', ms_run: 95 * M }, base), Object.assign({ type: 'claude.end', ms: end - 50 * M, label: '검증 보완', ms_run: 40 * M }, base), Object.assign({ type: 'step.end', ms: end - 40 * M, no: 1, task: 'S8.checklistRun', name: '다른 체인', status: 'OK', ms_run: 150 * M }, base, { runId: 'N2' }), Object.assign({ type: 'chain.end', ms: end, ms_run: 200 * M, ok: true }, base)];
    r = run(); { const it = r.find(i => i.uid === 'U2'); chk('U2 상위 구간 = 같은 runId 단계 95분, AI 세션 40분 · 다른 runId 150분 제외', !!it && /: 단계 1\. CheckList 측정 95분, /.test(it.detail) && /AI 세션 검증 보완 40분/.test(it.detail) && !/다른 체인/.test(it.detail), it && it.detail); }
    EV = [Object.assign({ type: 'chain.end', ms: end, ms_run: 200 * M, ok: true }, base, { screen: 'SSP0099' })];
    r = run(); chk('U2 구간 기록 없음 = 미측정', r.some(i => i.uid === 'U2' && /SSP0099/.test(i.what) && /: 미측정$/.test(i.detail))); }
  EV = [];
  // U3 진단·반영 공백
  INC = [{ id: 'I1', rule: 'R1', status: 'open', ms: now - 150 * M, title: 'x', actions: [] }];
  PROP = [{ id: 'P1', status: 'pending', ms: now - 90 * M, title: 'VM 코드', targets: ['tools/VibeManager/a.js'] }, { id: 'P2', status: 'pending', ms: now - 90 * M, title: 'FE', targets: ['nscm-fe/x.tsx'] }];
  review = { enabled: true, lastMs: now - 60 * 3600000 };
  r = run(); chk('U3 조치 없는 열린 사건 150분 = 실패', has(r, 'U3', /열린 사건 1건/));
  chk('U3 자동 반영 대상 개선안 90분 미반영 = 실패(승인 대상 FE 는 제외)', r.some(i => i.uid === 'U3' && /개선안 1건/.test(i.what) && /P1/.test(i.detail) && !/P2/.test(i.detail)));
  chk('U3 상시 분석 48시간 넘게 멈춤 = 실패', has(r, 'U3', /상시 분석 멈춤/));
  chk('U3 U5 U7 같은 감지기 = 같은 key 1건', r.filter(i => /열린 사건/.test(i.what)).length === 1);
  // 개선안 20261122230715_SELF: U3 자신이 올린 R12 사건은 열린 사건 판정에서 제외
  PROP = []; review = { enabled: true, lastMs: now };
  INC = [{ id: 'I3', rule: 'R12', sig: 'R12|S13|U3|idleInc', status: 'open', ms: now - 180 * M, title: 'U3 사건', actions: [] }];
  chk('U3 자기 sig R12 사건 3시간 = S13|U3|idleInc 항목 0건', run().filter(i => i.key === 'S13|U3|idleInc' || (i.uid === 'U3' && /열린 사건/.test(i.what))).length === 0);
  INC = [{ id: 'I4', rule: 'R12', sig: 'R12|S13|U1|x', status: 'open', ms: now - 180 * M, title: '다른 R12 사건', actions: [] }];
  chk('U3 다른 sig R12 사건 3시간 = 항목 1건', run().filter(i => i.uid === 'U3' && /열린 사건 1건/.test(i.what)).length === 1);
  // 2026-11-26 S-Z: R12 사건 뒤 그 지적 번호(U<n>)나 사건 id 를 가리키는 개선안 = 진행(자가진단이 개선안으로 조치). 실례 20261126_130515_R12_ALL(U21) ↔ 163554_SELF 근거 '진단 사다리 묶음 L3|usercheck|U21'
  INC = [{ id: '20261126_130515_R12_ALL', rule: 'R12', sig: 'R12|S13|U21|count|20261125005937_SELF|1795665875000', status: 'open', ms: now - 277 * M, title: 'U21 VMO 반영 실패 24시간 6건', actions: [{ at: locT(now - 270 * M), by: 'VMO', what: '에이전트 담당 아님: 규칙 R12 은 agentRules 밖' }] }];
  PROP = [{ id: '20261126163554_SELF', status: 'applied', ms: now - 200 * M, title: '반영 지시문', evidence: 'orch-improve.js:366 고정 문구 · 진단 사다리 묶음 L3|usercheck|U21', targets: ['tools/VibeManager/orch-improve.js'] }];
  chk('U3 R12 사건 뒤 같은 지적 번호(U21) 근거 개선안 = 진행(idleInc 없음)', !run().some(i => i.key === 'S13|U3|idleInc'));
  PROP = [{ id: 'X1', status: 'applied', ms: now - 200 * M, title: '다른 지적', evidence: '진단 사다리 묶음 L3|usercheck|U210', targets: ['tools/VibeManager/a.js'] }, { id: 'X0', status: 'applied', ms: now - 300 * M, title: '사건 전 안', evidence: 'L3|usercheck|U21', targets: ['tools/VibeManager/a.js'] }];
  chk('U3 다른 번호(U210)·사건 전 개선안 = 진행 아님(idleInc 1건)', run().some(i => i.key === 'S13|U3|idleInc' && /열린 사건 1건/.test(i.what)));
  PROP = [{ id: 'X2', status: 'pending', ms: now - 100 * M, title: '사건 연결', incident: '20261126_130515_R12_ALL', evidence: 'x', targets: ['tools/VibeManager/a.js'] }];
  chk('U3 사건 id 를 incident 로 가진 개선안 = 진행', !run().some(i => i.key === 'S13|U3|idleInc'));
  // 개선안 20261126183041_SELF: 처리 담당(handler)과 progressAt 만 읽음. 개선안 근거 낱말이 없어도 handler.ref 있으면 진행, ref 없고 progressAt 이 gap(120분) 넘으면 공백
  PROP = [];
  INC = [{ id: '20261126_130515_R12_ALL', rule: 'R12', sig: 'R12|S13|U21|count|20261125005937_SELF|1795665875000', status: 'open', ms: now - 277 * M, title: 'U21', actions: [], handler: { by: 'selfdiag', ref: '20261126163554_SELF', at: locT(now - 200 * M) }, progressAt: locT(now - 200 * M) }];
  chk('U3 handler.ref 있음(개선안으로 처리 중) = idleInc 0건', !run().some(i => i.key === 'S13|U3|idleInc'));
  INC[0].handler = { by: 'selfdiag', ref: '', at: locT(now - 200 * M) }; INC[0].progressAt = locT(now - 200 * M);
  chk('U3 handler ref 없음 + progressAt 200분 전(gap 넘음) = idleInc 1건', run().some(i => i.key === 'S13|U3|idleInc' && /20261126_130515_R12_ALL/.test(i.detail)));
  INC[0].progressAt = locT(now - 30 * M);
  chk('U3 handler ref 없음 + progressAt 30분 전 = idleInc 0건', !run().some(i => i.key === 'S13|U3|idleInc'));
  INC[0].progressAt = locT(now - 200 * M); INC[0].actions = [{ at: locT(now - 10 * M), by: 'VMO', what: '조치 기록' }];
  chk('U3 handler 있으면 actions 문구 대신 progressAt 으로 판정 = idleInc 1건', run().some(i => i.key === 'S13|U3|idleInc'));
  INC = [{ id: '20261120_132034_R12_ALL', rule: 'R12', sig: 'R12|S13|U3|idleInc', status: 'open', ms: now - 300 * M, title: 'U3 사건', actions: [], handler: { by: 'selfdiag', ref: '', at: locT(now - 300 * M) }, progressAt: locT(now - 300 * M) }];
  chk('U3 자기 사건(20261120_132034_R12_ALL) = handler 있어도 제외', !run().some(i => i.key === 'S13|U3|idleInc'));
  PROP = [];
  // 개선안 20261204030245_SELF: drain 이 적은 대기 사유(waitWhy, waitAt) 있는 사건 = idleInc 에서 빼고 idleWait(gap 120분까지 warn, 넘으면 fail)
  { const INC0 = INC; const mk = wa => [{ id: '20261203_190051_R12_ALL_2', rule: 'R12', sig: 'R12|S13|U21|count|x', status: 'open', ms: now - 900 * M, title: 'U21 VMO 반영 실패', actions: [] },
      { id: '20261203_185814_R9_SCP0005', rule: 'R9', sig: 'R9|SCP0005', status: 'open', ms: now - 478 * M, screen: 'SCP0005', title: '선행 자료 없음 SCP0005', actions: [] }].map(i => wa == null ? i : Object.assign(i, { waitWhy: 'BATCH JOB 반영 대기 3건 먼저', waitAt: locT(now - wa * M) }));
    INC = mk(30); let r = run();
    chk('U3 waitWhy + waitAt 30분 전 = idleInc 0건, idleWait warn 2건', !r.some(i => i.key === 'S13|U3|idleInc') && r.some(i => i.key === 'S13|U3|idleWait' && i.level === 'warn' && /사유 있는 대기 2건/.test(i.what) && /BATCH JOB 반영 대기 3건 먼저 2건/.test(i.detail)), r.filter(i => i.uid === 'U3'));
    INC = mk(130); r = run(); const f = r.find(i => i.key === 'S13|U3|idleWait');
    chk('U3 waitAt 130분 전 = idleWait fail 2건, 상세에 사유', !!f && f.level === 'fail' && /2건/.test(f.what) && /20261203_190051_R12_ALL_2/.test(f.detail) && /20261203_185814_R9_SCP0005/.test(f.detail) && /BATCH JOB 반영 대기 3건 먼저/.test(f.detail) && !r.some(i => i.key === 'S13|U3|idleInc'), f);
    INC = mk(null); r = run();
    chk('U3 waitWhy 없음 = idleInc 2건(종전과 같음), idleWait 없음', r.some(i => i.key === 'S13|U3|idleInc' && /열린 사건 2건/.test(i.what)) && !r.some(i => i.key === 'S13|U3|idleWait'), r.filter(i => i.uid === 'U3'));
    INC = INC0; }
  // 개선안 20261126110058_VISION: 반영 줄 진행 판정 · 세션이 맡은 안(claimedBy) 제외
  INC = []; review = { enabled: true, lastMs: now };
  PROP = Array.from({ length: 40 }, (_, i) => ({ id: `Q${i}`, status: 'pending', ms: now - (150 + i) * M, title: `대기 ${i}`, targets: ['tools/VibeManager/a.js'] }));
  EV = [0, 1, 2, 3].map(k => ({ type: k % 2 ? 'selfcheck.autoskip' : 'selfcheck.autoapply', ms: now - (5 + 20 * k) * M }));
  r = run(); chk('U3 반영 진행 중 대기 40건 = stuckProp 없음 · 대기 warn 1건(중앙값 20분)', !r.some(i => i.key === 'S13|U3|stuckProp') && r.some(i => i.key === 'S13|U3|propQueue' && i.level === 'warn' && /40건/.test(i.what) && /중앙값 20분/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U3').map(i => i.what)));
  EV = [0, 1, 2].map(k => ({ type: 'selfcheck.autoapply', ms: now - (120 + 20 * k) * M }));
  r = run(); chk('U3 시도 기록 2시간 없음 + 대기 = stuckProp fail', r.some(i => i.key === 'S13|U3|stuckProp' && i.level === 'fail' && /시도 기록 없음/.test(i.detail)));
  EV = [0, 1, 2].map(k => ({ type: 'selfcheck.autoapply', ms: now - (5 + 20 * k) * M }));
  { const stF2 = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); run(); const s2 = JSON.parse(fs.readFileSync(stF2, 'utf8')); s2.u3Head.since = now - 90 * M; fs.writeFileSync(stF2, JSON.stringify(s2));
    r = run(); chk('U3 같은 안이 줄 맨 앞 90분(2주기 40분 넘음) = stuckProp fail', r.some(i => i.key === 'S13|U3|stuckProp' && /줄 맨 앞에서 90분/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U3').map(i => i.detail.slice(0, 80)))); }
  PROP = [{ id: 'C1', status: 'pending', ms: now - 300 * M, title: '세션이 맡음', targets: ['tools/VibeManager/a.js'], claimedBy: 'S-D2', autoWaitMs: now + 3600000, waitNote: 'Claude Code 세션 S-D2 가 직접 보완 중' }]; EV = [];
  chk('U3 세션이 맡은 안(claimedBy, autoWaitMs 지금 뒤) = stuckProp 없음', !run().some(i => i.uid === 'U3' && /개선안|대기/.test(i.what)));
  PROP[0].autoWaitMs = now - M; chk('U3 맡음 기한 지난 안 = 다시 대상(fail)', run().some(i => i.key === 'S13|U3|stuckProp'));
  // 개선안 20261202154631_SELF: 사건 20261202_152237_R12_ALL 재현. 최근 시도 14:41:43, 점검 15:22:37(40분 54초 뒤), 간격 중앙값 17분(2주기 34분),
  //   그 사이 VM 창 멈춤(watch.suspend) 6건 합 1952초(14:47:37 97초, 14:51:05 178초, 14:54:17 162초, 14:58:56 249초, 15:04:42 316초, 15:21:02 950초). 뺀 경과 8.4분 = 2주기 안
  { const T0 = now - 2454 * 1000; const tries = [0, 1, 2].map(k => ({ type: 'selfcheck.autoapply', ms: T0 - 17 * k * M }));
    const SUS = [[2100, 97], [1892, 178], [1700, 162], [1421, 249], [1075, 316], [95, 950]].map(([ago, sec]) => ({ type: 'watch.suspend', ms: now - ago * 1000, from_ms: now - (ago + sec) * 1000, to_ms: now - ago * 1000, sec }));
    PROP = [{ id: 'S1', status: 'pending', ms: now - 90 * M, title: '15:22 재현',targets: ['tools/VibeManager/a.js'] }]; EV = tries.concat(SUS);
    const stF3 = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); run(); const s3 = JSON.parse(fs.readFileSync(stF3, 'utf8')); s3.u3Head = { id: 'S1', since: T0 }; fs.writeFileSync(stF3, JSON.stringify(s3));
    const pick = (a, k) => a.filter(i => i.key === k); const show3 = a => JSON.stringify(a.filter(i => i.uid === 'U3').map(i => [i.key, i.level, i.detail.slice(0, 160)]));
    chk('U3 멈춘 구간 합 1952초 합계 확인', SUS.reduce((n, e) => n + e.sec, 0) === 1952);
    r = run(); chk('U3 15:22 재현(멈춤 6건 1952초) = propQueue warn 1건, stuckProp 0건, 멈춘 구간 33분 뺌, 중앙값 17분', pick(r, 'S13|U3|stuckProp').length === 0 && pick(r, 'S13|U3|propQueue').length === 1 && pick(r, 'S13|U3|propQueue')[0].level === 'warn' && /멈춘 구간 33분 뺌/.test(pick(r, 'S13|U3|propQueue')[0].detail) && /중앙값 17분/.test(pick(r, 'S13|U3|propQueue')[0].detail), show3(r));
    EV = SUS.concat(SUS, tries); r = run(); chk('U3 같은 멈춤 기록 2번(창 2개) = 한 번만 뺌(33분)', /멈춘 구간 33분 뺌/.test((pick(r, 'S13|U3|propQueue')[0] || {}).detail || ''), show3(r));
    EV = tries.slice(); r = run(); chk('U3 같은 입력에서 멈춤 기록 뺌 = stuckProp 1건(종전 판정), 멈춘 구간 문구 없음', pick(r, 'S13|U3|stuckProp').length === 1 && /시도 기록 없음/.test(pick(r, 'S13|U3|stuckProp')[0].detail) && !/멈춘 구간/.test(pick(r, 'S13|U3|stuckProp')[0].detail), show3(r));
    EV = []; PROP = [{ id: 'C1', status: 'pending', ms: now - 300 * M, title: '세션이 맡음', targets: ['tools/VibeManager/a.js'], claimedBy: 'S-D2', autoWaitMs: now - M }]; }
  // 개선안 20261130104057_SELF: 사람 판단 대기 = propState.stateOf hold. needsApproval 문구는 보지 않음
  { const hp = (o) => [Object.assign({ id: 'H1', status: 'pending', ms: now - 300 * M, title: '사람 판단 보류', impact: 'core', userHold: true, needsApproval: '사람 판단 필요: 대상 밖 파일 수정', autoWaitMs: now + 3650 * 86400000, targets: ['tools/VibeManager/a.js'] }, o)];
    const u3 = () => run().some(i => i.uid === 'U3' && /개선안|대기/.test(i.what)); const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8');
    const all = v => { const h = JSON.parse(hj0); h.orch.autoApplyAll = v; fs.writeFileSync(hj, JSON.stringify(h)); };
    PROP = hp({}); chk('U3 hold 안(userHold) = 대상 아님', !u3());
    PROP = hp({ needsApproval: '세션 반영 필요(사용자 승인): x.js 는 Claude 반영 세션이 쓸 수 없음' }); chk('U3 문구가 다른 userHold 안 = 대상 아님', !u3());
    PROP = hp({ userHold: undefined, needsApproval: '', autoWaitMs: 0, repair: { decision: 'stop', at: locT(now - 10 * M) } }); chk('U3 재진단 stop 안 = 대상 아님', !u3());
    PROP = hp({ userHold: undefined, autoWaitMs: 0 }); chk('U3 문구만 있고 userHold 아닌 안 = 대상(fail)', u3());
    all(true); PROP = hp({}); chk('U3 autoApplyAll + userHold 안(반영 줄에 들어감) = 대상(fail)', u3());
    PROP = hp({ autoTried: true }); chk('U3 autoApplyAll + 이미 시도한 userHold 안 = 대상 아님', !u3());
    PROP = hp({ claimedBy: 'S', autoWaitMs: now + 3600000 }); chk('U3 autoApplyAll + 세션이 맡은 userHold 안 = 대상 아님', !u3());
    mods['orch-selfcheck'].sessionOnly = () => ['.claude/hooks/a.js']; PROP = hp({}); chk('U3 autoApplyAll + 준비 확인이 막는 세션 반영 필요 안 = 대상 아님', !u3()); delete mods['orch-selfcheck'].sessionOnly;
    mods['orch-selfcheck'].modeBlocked = () => ['nscm-fe/a.tsx']; chk('U3 autoApplyAll + 준비 확인이 막는 작업 모드 안 = 대상 아님', !u3()); delete mods['orch-selfcheck'].modeBlocked;
    fs.writeFileSync(hj, hj0); }
  // 개선안 20261130131200_INC: 반영 줄 판정 = 실제 반영 줄(orch-selfcheck.js applyQueue, BATCH JOB 순서, 보류, 단계). 실제 orch-selfcheck, orch-batch 를 임시 폴더로 연결
  { const mock = mods['orch-selfcheck']; const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, timer: false, incidents: false, autoSync: false }); mods['orch-selfcheck'] = sc;
    const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8'); const stF2 = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const bF = path.join(vibeDir, 'orch', 'batch.json');
    const orchCfg = o => { const h = JSON.parse(hj0); Object.assign(h.orch, { autoApplyAll: true, busyCheck: false }, o); fs.writeFileSync(hj, JSON.stringify(h)); };
    W('tools/VibeManager/a.js', '//'); W('tools/Harness/h.py', '#');
    const P1 = (id, o) => Object.assign({ id, status: 'pending', ms: now - 150 * M, title: `안 ${id}`, targets: ['tools/VibeManager/a.js'] }, o);
    const head = (id, min) => { const s = JSON.parse(fs.readFileSync(stF2, 'utf8')); if (id) s.u3Head = { id, since: now - min * M }; else delete s.u3Head; fs.writeFileSync(stF2, JSON.stringify(s)); };
    const bat = o => { if (!o) { try { fs.unlinkSync(bF); } catch { /* 없음 */ } return; } W('.vibe/orch/batch.json', Object.assign({ id: 'B1', topic: '요청', phase: 'run', at: locT(now - 200 * M), ms: now - 200 * M, newMs: now - 200 * M, ids: o.order || [], deferred: [], planTries: 1, runMs: now - 190 * M, lastEndMs: now - 10 * M }, o)); };
    const ev = (...mins) => mins.map(m => ({ type: 'selfcheck.autoapply', ms: now - m * M }));
    const u3 = () => run().filter(i => i.uid === 'U3'); const stuck = a => a.filter(i => i.key === 'S13|U3|stuckProp'); const queue = a => a.filter(i => i.key === 'S13|U3|propQueue'); const show = a => JSON.stringify(a.map(i => [i.key, i.what, i.detail.slice(0, 200)]));
    INC = []; review = { enabled: true, lastMs: now }; CH = []; orchCfg({});
    const ids40 = Array.from({ length: 40 }, (_, i) => `Z${i}`);
    // (가) 사건 20261130_124536
    PROP = ids40.map((id, i) => P1(id, { ms: now - (i === 37 ? 400 : 150) * M })); bat({ order: ids40 }); EV = ev(2, 12, 22, 32, 42); head('Z37', 58);
    r = u3(); chk('U3 (가) 등록 순 맨 앞이 BATCH JOB 순서 38번째, 최근 시도 있음 = stuckProp 0건, propQueue warn 1건(줄 맨 앞 Z0)', stuck(r).length === 0 && queue(r).length === 1 && queue(r)[0].level === 'warn' && /줄 맨 앞 Z0 /.test(queue(r)[0].detail), show(r));
    // (나) 순서 맨 앞이 검증 도구 대상 + 체인 실행 중
    CH = [{ job: 'J9', screen: 'SCP0001' }]; PROP = [P1('T1', { targets: ['tools/Harness/h.py'] })]; bat({ order: ['T1'] }); EV = []; head('T1', 90);
    r = u3(); chk('U3 (나) 순서 맨 앞이 검증 도구 대상 + 체인 실행 중 = stuckProp 0건, 사유에 보류 1건', stuck(r).length === 0 && queue(r).length === 1 && /보류 1건/.test(queue(r)[0].detail) && /단계 run/.test(queue(r)[0].detail), show(r));
    PROP = [P1('T1', { targets: ['tools/Harness/h.py'] }), P1('T2')]; bat({ order: ['T1', 'T2'] }); EV = ev(2, 12, 22); head('T1', 90);
    r = u3(); chk('U3 (나) 보류 안 다음 안이 줄 맨 앞 = stuckProp 0건, 줄 맨 앞 T2, 보류 1건', stuck(r).length === 0 && queue(r).length === 1 && /줄 맨 앞 T2 /.test(queue(r)[0].detail) && /보류 1건/.test(queue(r)[0].detail), show(r));
    CH = [];
    // (다) 사건 20261130_114710: confirm 11:20~11:35 뒤 run 11:35:52, 시각 11:47, 마지막 시도 10:37
    PROP = [P1('D1'), P1('D2')]; EV = ev(70, 80, 90); head('', 0); bat({ phase: 'confirm', order: ['D1', 'D2'], fixedAt: locT(now - 27 * M), runMs: undefined });
    r = u3(); chk('U3 (다) 사용자 확인 대기(confirm) = stuckProp 0건, propQueue warn', stuck(r).length === 0 && queue(r).length === 1 && /단계 confirm/.test(queue(r)[0].detail), show(r));
    bat({ order: ['D1', 'D2'], fixedAt: locT(now - 27 * M), confirmedAt: locT(now - 11 * M), runMs: now - 11 * M });
    r = u3(); chk('U3 (다) run 시작 11분, 마지막 시도 70분 전 = stuckProp 0건', stuck(r).length === 0 && queue(r).length === 1, show(r));
    // (라) 11-26 18:02: 대기 1건이 tools/Harness 대상. BATCH JOB 이 없던 때(batchMode false)와 run 단계 둘 다
    for (const [nm, set] of [['batchMode false', () => { orchCfg({ batchMode: false }); bat(null); }], ['run 단계', () => { orchCfg({}); bat({ order: ['H1'] }); }]]) {
      set(); PROP = [P1('H1', { targets: ['tools/Harness/h.py'] })]; EV = ev(125, 140); head('', 0); CH = [{ job: 'J9', screen: 'SCP0001' }];
      r = u3(); chk(`U3 (라) ${nm}: 대기 1건이 tools/Harness 대상 + 체인 실행 중 = stuckProp 0건, 보류 1건`, stuck(r).length === 0 && queue(r).length === 1 && /보류 1건/.test(queue(r)[0].detail), show(r));
      CH = []; r = u3(); chk(`U3 (라) ${nm}: 체인 없음 = stuckProp fail`, stuck(r).length === 1 && stuck(r)[0].level === 'fail', show(r)); }
    // (마) 실제 순서 맨 앞 정체, 시도 없음 = fail 유지
    orchCfg({}); PROP = [P1('K1'), P1('K2')]; bat({ order: ['K2', 'K1'] }); EV = ev(5, 25, 45); head('K2', 90);
    r = u3(); chk('U3 (마) 실제 순서 맨 앞 90분 그대로 = stuckProp fail', stuck(r).length === 1 && /줄 맨 앞에서 90분/.test(stuck(r)[0].detail), show(r));
    PROP.push(P1('K0', { status: 'applying', autoMs: now - 5 * M })); head('K2', 90); r = u3(); chk('U3 (마) 반영 중인 안이 5분 전 시작 = 맨 앞 시간 5분, stuckProp 0건', stuck(r).length === 0 && /줄 맨 앞 K2 5분째/.test((queue(r)[0] || {}).detail || ''), show(r)); PROP.pop();
    EV = ev(120, 140, 160); head('', 0); r = u3(); chk('U3 (마) 시도 2시간 없음 = stuckProp fail', stuck(r).length === 1 && /시도 기록 없음/.test(stuck(r)[0].detail), show(r));
    PROP.push(P1('K9', { status: 'applied', autoMs: now - 3 * M })); r = u3(); chk('U3 반영 시작 시각(autoMs 3분 전)도 시도로 셈 = stuckProp 0건', stuck(r).length === 0, show(r)); PROP.pop();
    // (바) 단계 정체
    const phase = (p, min, o) => { bat(Object.assign({ phase: p, ids: ['K1', 'K2'], ms: now - min * M, fixedAt: locT(now - min * M), runMs: undefined }, o)); EV = ev(5, 25, 45); head('', 0); return u3(); };
    r = phase('scope', 130); chk('U3 (바) scope 130분 = stuckProp fail', stuck(r).length === 1 && /scope/.test(stuck(r)[0].detail) && /130분/.test(stuck(r)[0].detail), show(r));
    r = phase('scope', 100); chk('U3 (바) scope 100분 = warn', stuck(r).length === 0 && queue(r).length === 1, show(r));
    r = phase('intake', 130); chk('U3 (바) intake 130분 = fail', stuck(r).length === 1, show(r));
    r = phase('plan', 130); chk('U3 (바) plan 130분, 체인 없음 = fail', stuck(r).length === 1, show(r));
    CH = [{ job: 'J9' }]; r = phase('plan', 130); chk('U3 (바) plan 130분, 체인 실행 중 = warn', stuck(r).length === 0 && queue(r).length === 1, show(r)); CH = [];
    r = phase('confirm', 130); chk('U3 (바) confirm 130분 = warn', stuck(r).length === 0 && queue(r).length === 1, show(r));
    r = phase('scope', 130, { paused: true }); chk('U3 (바) 사용자가 멈춘(paused) scope 130분 = warn', stuck(r).length === 0 && queue(r).length === 1 && /멈춤/.test(queue(r)[0].detail), show(r));
    r = phase('run', 130, { order: ['X'], runMs: now - 130 * M }); chk('U3 목록 밖 안만 대기 = warn, 사유에 목록 밖 2건', stuck(r).length === 0 && /목록 밖 2건/.test((queue(r)[0] || {}).detail || ''), show(r));
    PROP = [P1('M1', { targets: ['tools/VibeManager/none.js'] })]; bat({ order: ['M1'] }); EV = []; head('', 0); r = u3(); chk('U3 준비 확인이 막는 안만 대기 = warn, 사유에 준비 확인 1건', stuck(r).length === 0 && /준비 확인 1건/.test((queue(r)[0] || {}).detail || ''), show(r));
    // BATCH JOB 을 여는 주기가 멈춤: 상태 없음 + 대기 안이 2주기 넘게 그대로 = fail, 처음 본 때 = warn
    PROP = [P1('N1')]; bat(null); EV = ev(120, 140, 160); head('', 0); r = u3(); chk('U3 BATCH JOB 없음, 처음 본 대기 안 = warn', stuck(r).length === 0 && queue(r).length === 1, show(r));
    head('N1', 90); r = u3(); chk('U3 BATCH JOB 없음 90분째 = stuckProp fail', stuck(r).length === 1, show(r));
    // (사) 병렬 반영 이벤트 1ms 간격
    PROP = [P1('S1')]; bat({ order: ['S1'] }); head('', 0); EV = [...ev(5, 25, 45), ...[0, 1, 2, 3].map(k => ({ type: 'selfcheck.autoapply', ms: now - 65 * M + k }))];
    r = u3(); chk('U3 (사) 1ms 간격 3건은 중앙값에 들지 않음(간격 3개, 중앙값 20분)', queue(r).length === 1 && /중앙값 20분\(간격 3개 실측\)/.test(queue(r)[0].detail), show(r));
    // 개선안 20261209073902_INC(사건 20261209_072505_R12_ALL): 묶음에 남은 1건이 보류(park) 안, 다른 대기 544건 중 보류 363건
    { const pk = { group: 'SAMWON·PB 상세', at: '2026-12-05 15:20:00', by: 'VMO' }; const far = Date.parse('2027-02-03T07:02:00+09:00');
      PROP = [P1('PK0', { park: pk, autoWaitMs: far }), ...Array.from({ length: 544 }, (_, i) => P1(`W${i}`, i < 363 ? { park: pk, autoWaitMs: far } : {}))]; bat({ order: ['PK0'] }); EV = ev(2, 12, 22); head('PK0', 90);
      r = u3(); chk('U3 (아) 묶음에 남은 1건이 보류 안 = stuckProp 0건, 대기 181건(보류 364건 뺌), 보류 건수 문구', stuck(r).length === 0 && queue(r).length === 1 && /대기 181건/.test(queue(r)[0].what) && /보완 프로젝트 보류 364건 제외/.test(queue(r)[0].detail), show(r));
      const aq = sc.applyQueue([PROP[0], PROP[400]], { now, chainBusy: false }); chk('applyQueue 보류 안 = ready 아님, outside', !aq.ready.some(p => p.id === 'PK0') && aq.outside.some(p => p.id === 'PK0'), JSON.stringify({ ready: aq.ready.map(p => p.id), outside: aq.outside.map(p => p.id) }));
      orchCfg({ autoApplyAll: true }); PROP = [P1('PK1', { park: pk, userHold: true })]; bat({ order: ['PK1'] }); head('PK1', 90); r = u3(); chk('U3 (아) 보류와 사람 판단 대기가 같이 있는 안(autoApplyAll) = 대기에서 뺌', stuck(r).length === 0 && queue(r).length === 0 && !sc.applyQueue(PROP, { now, chainBusy: false }).ready.length, show(r));
      PROP = [P1('PK2', { park: undefined })]; bat({ order: ['PK2'] }); head('PK2', 90); r = u3(); chk('U3 (아) 보류가 풀린 안 90분 = stuckProp fail', stuck(r).length === 1, show(r)); orchCfg({}); }
    // 개선안 20261217224654_SELF(사건 20261217_223914_R12_ALL 22:39): 앞 차례 QA 를 다시 세운 마지막 안 QA2 가 목록 밖. 반영 루프는 건너뛰는데 applyQueue 가 ready 로 돌려줘 slotIdle 할 일로 셌음
    { const ri = require(path.join(dir, 'orch-improve')); const g0 = ri.get; ri.get = id => PROP.find(p => p.id === id) || null; // applyQueue 는 실제 orch-improve.get 으로 앞 차례를 읽음. 이 표본 동안만 표본 조회로 바꿈
      try {
      PROP = [P1('QA', { status: 'superseded', supersededBy: 'QA2' }), P1('QA2'), P1('QR')]; bat({ order: ['QA', 'QR'], deps: { QR: ['QA'] } }); EV = ev(2, 12, 22); head('QR', 90);
      const aq = sc.applyQueue(PROP.filter(p => p.status === 'pending'), { now, chainBusy: false }); const w = aq.waits.QR || {};
      chk('applyQueue 앞 차례 마지막 안이 목록 밖 = ready 아님, 사유 nextBatch', !aq.ready.some(p => p.id === 'QR') && aq.blocked.some(p => p.id === 'QR') && w.wait === 'nextBatch', JSON.stringify({ ready: aq.ready.map(p => p.id), w }));
      const bm = require(path.join(dir, 'orch-batch')); const sb = sc.startable(PROP[2], { bst: JSON.parse(fs.readFileSync(bF, 'utf8')), get: id => PROP.find(p => p.id === id) || null });
      chk('반영 루프 진입 판정(startable)과 applyQueue 사유 같음, depNext = QA2', sb.wait === w.wait && bm.depNext(JSON.parse(fs.readFileSync(bF, 'utf8')), 'QR', id => PROP.find(p => p.id === id) || null) === 'QA2', JSON.stringify(sb));
      r = run().filter(i => i.uid === 'U3'); chk('U3 slotIdle, stuckProp 이 QR 을 할 일로 세지 않음', !r.some(i => /slotIdle|stuckProp/.test(i.key) && /QR/.test(i.detail)), show(r));
      } finally { ri.get = g0; } }
    PROP = [P1('S1')]; bat({ order: ['S1'] }); head('', 0);
    // applyQueue 읽기만: 개선안 저장 없음, batch.json 과 반영 차례 장부 그대로
    if (sc.applyQueue) { const b0 = fs.readFileSync(bF, 'utf8'); const p0 = JSON.stringify(PROP); const of = path.join(vibeDir, 'orch', 'selfcheck', 'apply_order.json'); const ex = fs.existsSync(of); const aq = sc.applyQueue(PROP, { now, chainBusy: false });
      chk('applyQueue 반환 칸, 읽기만', Object.keys(aq).sort().join() === 'blocked,held,outside,paused,phase,phaseMs,ready,waits' && fs.readFileSync(bF, 'utf8') === b0 && JSON.stringify(PROP) === p0 && fs.existsSync(of) === ex, JSON.stringify(Object.keys(aq))); } else chk('applyQueue 있음', false);
    // 개선안 20261201174146_SELF: 창 다시 로드 전이라 실행 중 orch-selfcheck 에 applyQueue 가 없음. applyOrder(repairOf 안 맨 앞) 대신 BATCH JOB 순서로 줄을 정함
    { const noQ = Object.assign({}, sc); delete noQ.applyQueue; mods['orch-selfcheck'] = noQ;
      const bt = require(path.join(dir, 'orch-batch')); if (!bt.ready()) bt.init({ paths: () => ({ root, vibeDir }) });
      const RO = ['R0', 'R1', 'R2', 'RP']; const RQ = () => [P1('R0'), P1('R1'), P1('R2'), P1('RP', { repairOf: 'X0' })];
      PROP = RQ(); bat({ order: RO }); EV = ev(2, 12, 22, 32); head('RP', 90);
      r = u3(); chk('U3 ① applyQueue 없음 + run 단계, order 뒤쪽 repairOf 안이 맨 앞 90분 = stuckProp 0건, propQueue warn 1건, 줄 맨 앞 R0', stuck(r).length === 0 && queue(r).length === 1 && queue(r)[0].level === 'warn' && /줄 맨 앞 R0 /.test(queue(r)[0].detail) && /창 다시 로드 전\(applyQueue 없음\), BATCH JOB 순서로 판정/.test(queue(r)[0].detail), show(r));
      PROP = RQ(); bat({ order: RO }); EV = ev(2, 12, 22, 32); head('R0', 90);
      r = u3(); chk('U3 ② applyQueue 없음 + order 첫 안 90분 그대로 = stuckProp fail', stuck(r).length === 1 && stuck(r)[0].level === 'fail' && /줄 맨 앞에서 90분/.test(stuck(r)[0].detail) && /줄 맨 앞 R0 /.test(stuck(r)[0].detail), show(r));
      PROP = RQ(); bat(null); EV = ev(2, 12, 22, 32); head('RP', 90);
      r = u3(); chk('U3 ③ applyQueue 없음 + batch.json 없음 = 종전 applyOrder 판정(repairOf 안 맨 앞 90분 fail)', stuck(r).length === 1 && /줄 맨 앞 RP 90분째/.test(stuck(r)[0].detail) && !/창 다시 로드 전/.test(stuck(r)[0].detail), show(r));
      mods['orch-selfcheck'] = sc; }
    bat(null); fs.writeFileSync(hj, hj0); mods['orch-selfcheck'] = mock; CH = []; head('', 0); }
  // 개선안 20261130154214_SELF(R305): 승인한 안이 기준 시간을 넘게 시작 못 함
  { INC = []; EV = []; review = { enabled: true, lastMs: now };
    const A = (id, o, aw) => Object.assign({ id, status: 'pending', ms: now - 300 * M, title: `승인 ${id}`, impact: 'core', targets: ['.claude/settings.json'], approvedWait: Object.assign({ by: '사용자', ms: now - 45 * M }, aw) }, o);
    const g = () => { const a = run().filter(i => i.uid === 'U3'); return { f: a.filter(i => i.key === 'S13|U3|approvedWait'), w: a.filter(i => i.key === 'S13|U3|approvedQueue') }; };
    PROP = [A('AW1')]; let a = g(); chk('U3 승인 core 안 45분, 사유 없음 = fail 1건(안 id, 경과 분)', a.f.length === 1 && a.f[0].level === 'fail' && /AW1 .*승인 뒤 45분/.test(a.f[0].detail) && a.w.length === 0, JSON.stringify(a));
    PROP = [A('AW2', { userHold: true }), A('AW3', { status: 'apply-failed', userHold: true, repair: { decision: 'stop', at: locT(now) } })]; a = g(); chk('U3 승인 뒤 userHold, apply-failed 안 사유 없음 = fail 1건에 2건', a.f.length === 1 && /2건/.test(a.f[0].what) && /AW2/.test(a.f[0].detail) && /AW3/.test(a.f[0].detail), JSON.stringify(a));
    PROP = [A('AW4', {}, { why: '에이전트가 다른 조치 중', nextMs: Date.now() + 10 * M })]; a = g(); chk('U3 사유 있고 다음 시도 전 = warn', a.f.length === 0 && a.w.length === 1 && a.w[0].level === 'warn' && /에이전트가 다른 조치 중/.test(a.w[0].detail), JSON.stringify(a));
    PROP = [A('AW5', { waitNote: '승인됨. Claude Code 세션에서 반영' })]; a = g(); chk('U3 waitNote 만 있음(nextMs 없음) = warn', a.f.length === 0 && a.w.length === 1, JSON.stringify(a));
    PROP = [A('AW6', {}, { why: '에이전트가 다른 조치 중', nextMs: now - 5 * M })]; a = g(); chk('U3 다음 시도 시각 지남 = fail', a.f.length === 1 && a.w.length === 0 && / 지남/.test(a.f[0].detail), JSON.stringify(a));
    PROP = [A('AW7', {}, { ms: now - 20 * M }), A('AW8', { status: 'applied' }), A('AW9', { status: 'applying' })]; a = g(); chk('U3 승인 뒤 20분, 반영 완료, 반영 중 = 항목 없음', a.f.length === 0 && a.w.length === 0, JSON.stringify(a));
    PROP = [A('AWA'), A('AWB', {}, { why: 'x', nextMs: Date.now() + 10 * M })]; a = g(); chk('U3 fail 과 warn 을 함께 냄', a.f.length === 1 && a.w.length === 1, JSON.stringify(a));
    const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(hj0);
    // 개선안 20261210174431_INC: 사건 20261210_173646 형태(작업 모드 사유, 다음 시도 시각 29초 지남)
    { const scope = v => { const c = JSON.parse(hj0); c.repairScope = v; fs.writeFileSync(hj, JSON.stringify(c)); }; const md = '반영 대기(작업 모드): DB MODE 라 FE·BE 파일은 실행 hook 이 막음';
      const M3 = ms => ['AM1', 'AM2', 'AM3'].map((id, i) => A(id, { targets: [i ? 'nscm-fe/src/a.tsx' : 'nscm-be/src/B.java'] }, { why: md, nextMs: now - ms }));
      scope('DB_ONLY'); PROP = M3(29000); a = g(); chk('U3 작업 모드 대기 3건, 29초 지남, DB_ONLY = fail 0건, warn 3건', a.f.length === 0 && a.w.length === 1 && /3건/.test(a.w[0].what), JSON.stringify(a));
      PROP = M3(61 * M); a = g(); chk('U3 작업 모드 대기 61분 지남, DB_ONLY = fail 0건(시각과 상관없음)', a.f.length === 0 && a.w.length === 1 && /3건/.test(a.w[0].what), JSON.stringify(a));
      PROP = [A('AM4', {}, { why: md, nextMs: now - 61 * M })]; a = g(); chk('U3 작업 모드 사유인데 FE, BE 대상 없음 = 시각 판정(61분 지남 fail)', a.f.length === 1 && a.w.length === 0, JSON.stringify(a));
      scope('DB_FE'); PROP = M3(29000).slice(0, 1); a = g(); chk('U3 작업 모드 사유인데 DB_FE 로 바뀜 = fail 1건', a.f.length === 1 && /1건/.test(a.f[0].what) && a.w.length === 0 && /작업 모드 사유가 지금은 맞지 않음/.test(a.f[0].detail), JSON.stringify(a)); fs.writeFileSync(hj, hj0);
      PROP = [A('AM5', {}, { why: '반영 차례 대기', nextMs: now - 30000 })]; a = g(); chk('U3 사유 있음, 30초 지남 = fail 0건', a.f.length === 0 && a.w.length === 1, JSON.stringify(a));
      PROP = [A('AM6', {}, { why: '반영 차례 대기', nextMs: now - 61 * M })]; a = g(); chk('U3 사유 있음, 61분 지남 = fail 1건', a.f.length === 1 && a.w.length === 0 && / 지남/.test(a.f[0].detail), JSON.stringify(a));
      PROP = [A('AM7', {}, { nextMs: now + 5 * M })]; a = g(); chk('U3 사유 없음 = 다음 시도 전이어도 fail', a.f.length === 1 && a.w.length === 0, JSON.stringify(a)); }
    h.orch.approvedStartMin = 60; fs.writeFileSync(hj, JSON.stringify(h));
    PROP = [A('AWC')]; a = g(); chk('U3 orch.approvedStartMin 60 = 45분 항목 없음', a.f.length === 0 && a.w.length === 0, JSON.stringify(a)); fs.writeFileSync(hj, hj0); }
  // 개선안 20261126103110_SELF(L4 단계 원장 20261124000718_VISION 단계 4): 진행 = 상태 전이 · need-user 계약
  PROP = []; EV = [];
  INC = [{ id: '20261123_171236_R12_ALL', rule: 'R12', sig: 'R12|S13|U1|x', status: 'open', ms: now - 180 * M, title: 'R12 담당 아님만', actions: [{ at: locT(now - 170 * M), by: 'VMO', what: '에이전트 담당 아님: 규칙 R12 은 agentRules 밖' }] }];
  chk('U3 담당 아님 기록만 있는 열린 사건 180분 = idleInc 실패(종전 기록 1건이면 빠짐)', run().some(i => i.key === 'S13|U3|idleInc' && /열린 사건 1건/.test(i.what)));
  INC = [{ id: '20261120_094237_R3_SSP0005', rule: 'R3', status: 'need-user', ms: now - 300 * M, title: 'R3', actions: [{ at: locT(now - 290 * M), by: 'VMO', what: 'Claude 조치 중단, 사용자 확인 필요 · 원인 engine: tools/VibeManager/orch-watch.js:108' }], agent: { cause_class: 'engine', cause: 'tools/VibeManager/orch-watch.js:108 key = ev.task', next_for_user: '' } },
    { id: '20261120_201206_R5_SCP0028', rule: 'R5', status: 'need-user', ms: now - 300 * M, title: 'R5', actions: [{ at: locT(now - 290 * M), by: 'VMO', what: 'Claude 조치 중단 · 원인 engine: diff_verify.py' }], agent: { cause_class: 'engine', cause: 'tools/Harness/verify/diff_verify.py 상한 없음', next_for_user: 'CheckList 를 다시 실행할지 결정' } }];
  r = run(); { const it = r.find(i => i.key === 'S13|U3|needUserVmo');
    chk('U3 need-user 계약: 원인 VM 코드 사건 = needUserVmo 실패 1건 · 사용자 행동 기록 있는 사건은 빠짐', !!it && /1건/.test(it.what) && /094237_R3/.test(it.detail) && !/201206_R5/.test(it.detail), JSON.stringify(r.filter(i => i.uid === 'U3').map(i => i.what))); }
  // 개선안 20261130225443_SELF_2(R316): 화면에 보인 사건(shownAt)도 담당이 VMO 면 실패, 담당이 사용자면 제외(종전 20261126164446_VISION = 보이면 실패 없음)
  INC[0].shownAt = INC[1].shownAt = locT(now - 60 * M); r = run(); { const it = r.find(i => i.key === 'S13|U3|needUserVmo');
    chk('U3 need-user 계약: 보인 사건(shownAt)도 담당 VMO = 실패 1건', !!it && it.level === 'fail' && /1건/.test(it.what) && /094237_R3/.test(it.detail), JSON.stringify(r.filter(i => i.uid === 'U3').map(i => i.what)));
    chk('U3 need-user 계약: 보인 사건(shownAt) 담당 사용자 = 제외', !!it && !/201206_R5/.test(it.detail)); }
  INC[0].agent.cause_class = 'env'; INC[0].agent.next_for_user = 'VPN 연결'; chk('U3 need-user 계약: 보인 사건이 사용자 담당뿐 = 실패 없음', !run().some(i => i.key === 'S13|U3|needUserVmo')); INC[0].agent.cause_class = 'engine'; INC[0].agent.next_for_user = ''; delete INC[0].shownAt; delete INC[1].shownAt;
  INC[0].actions.push({ at: locT(now - 5 * M), by: 'VMO', what: '열린 일 장부: 다시 넘김' });
  chk('U3 need-user 계약: 마지막 기록 5분 전 = 시한 안, 실패 없음', !run().some(i => i.key === 'S13|U3|needUserVmo'));
  INC = []; PROP = []; EV = []; review = { enabled: true, lastMs: now };
  // 2026-11-23 VMO 반영 실패 보완: 12:11 되돌린 개선안 20261120183740_VISION 의 장부(U3 worklist) 시험 9줄을 뺌. 감지 코드는 되돌려져 없음. 장부 순환은 개선안 20261123121302_SELF 다음 조각에서 다시 넣음
  // U4 R13 미해결 · 재발
  INC = [{ id: 'A', rule: 'R13', screen: 'SSP0014', status: 'resolved', ms: now - 100 * M }, { id: 'B', rule: 'R13', screen: 'SSP0014', status: 'open', ms: now - 40 * M }];
  r = run(); chk('U4 R13 40분 미해결 = 실패', has(r, 'U4', /미해결 SSP0014/)); chk('U4 복구 뒤 재발 = 실패', has(r, 'U4', /재발 SSP0014/));
  INC = [];
  // U6 중지 뒤 거짓 사건
  EV = [{ type: 'user.stop', ms: now - 30 * M, screen: 'SCP0028', wb: 'J:SCP0028', by: '에이전트' }];
  INC = [{ id: 'F1', rule: 'R1', screen: 'SCP0028', status: 'open', ms: now - 30 * M + 20000, title: '실패' }, { id: 'F2', rule: 'R1', screen: 'SCP0028', status: 'open', ms: now - 20 * M, title: '나중 실패' }];
  r = run(); chk('U6 중지 20초 뒤 R1 = 실패, 10분 뒤 R1 = 아님', has(r, 'U6') && r.filter(i => i.uid === 'U6').length === 1 && /F1/.test(r.find(i => i.uid === 'U6').detail));
  INC = []; EV = [];
  // U8 화면 표시
  PROP = [{ id: 'P9', status: 'applied', ms: now - 200 * M, history: [{ at: new Date(now - 5 * M).toISOString(), what: '반영' }] }];
  chk('noteUi 받은 최신 활동이 원본보다 3시간 앞 = 기록', (uc.noteUi({ tab: 'prop', received: 1, newestMs: now - 200 * M }) || {}).gapMs > 60000);
  chk('U8 화면 표시 누락 = 실패', has(run(), 'U8'));
  fs.rmSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json')); chk('noteUi 최신까지 받음 = 기록 없음', (uc.noteUi({ tab: 'prop', received: 1, newestMs: now - 4 * M }) || {}).gapMs <= 60000 && !has(run(), 'U8'));
  // 개선안 20261202091417_SELF: 누락 종류 kind(cut = 보낸 목록 밖, time = 보냈지만 화면 시각 다름)
  { const uiF = path.join(vibeDir, 'orch', 'usercheck', 'ui.json'); const lastMiss = () => { const u = JSON.parse(fs.readFileSync(uiF, 'utf8')); return (u.miss || []).slice(-1)[0] || {}; };
    fs.rmSync(uiF, { force: true }); uc.noteSent('prop', ['P1']); uc.noteUi({ tab: 'prop', received: 1, newestMs: now - 200 * M });
    const m1 = lastMiss(); chk('U8 ① noteSent 에 없는 id 가 원본 최신 = miss.kind cut', m1.kind === 'cut' && m1.srcId === 'P9' && run().some(i => i.uid === 'U8' && /원인 종류 cut/.test(i.detail)), JSON.stringify(m1));
    fs.rmSync(uiF, { force: true }); uc.noteSent('prop', ['P1', 'P9']); uc.noteUi({ tab: 'prop', received: 2, newestMs: now - 20 * M });
    const m2 = lastMiss(); chk('U8 ② noteSent 에 있는 id, 화면 시각 10분 이상 늦음 = miss.kind time', m2.kind === 'time' && m2.gapMs >= 10 * M && run().some(i => i.uid === 'U8' && /원인 종류 time/.test(i.detail)), JSON.stringify(m2));
    fs.rmSync(uiF, { force: true });
    // 개선안 20261210165322_INC: 날짜만 있는 시각 = 로컬 자정, 5분 넘는 미래 시각 행 제외, 마지막 송출 뒤 활동 = kind unsent(U8 실패로 세지 않음)
    const realNow = Date.now; const T = (h, m) => new Date(2026, 11, 10, h, m, 0).getTime(); const at = (ms, fn) => { Date.now = () => ms; try { return fn(); } finally { Date.now = realNow; } };
    const u8At = ms => uc.DETECTORS.uiShown({ params: { gapMin: 10 } }, { now: ms });
    PROP = [{ id: 'P9', status: 'applied', ms: T(3, 38), history: [{ at: '2026-12-10', by: 'VMO 반영' }] }];
    const d1 = at(T(3, 41), () => { uc.noteSent('prop', ['P9']); return uc.noteUi({ tab: 'prop', received: 1, newestMs: T(3, 38) }); });
    chk('U8 ③ 이력 시각이 날짜만(2026-12-10), 지금 03:41 = 차이 0, 실패 없음', !!d1 && d1.gapMs === 0 && !lastMiss().kind && u8At(T(3, 41)).length === 0, JSON.stringify([d1, lastMiss()]));
    PROP = [{ id: 'P8', status: 'applied', ms: T(9, 0) }, { id: 'P9', status: 'applied', ms: T(3, 38) }]; fs.rmSync(uiF, { force: true });
    const d2 = at(T(3, 41), () => uc.noteUi({ tab: 'prop', received: 1, newestMs: T(3, 10) }));
    chk('U8 ③ 5분 넘는 미래 시각 행은 빼고 다음 최신과 비교, 남은 행의 누락은 그대로 실패', !!d2 && d2.gapMs === 28 * M && lastMiss().srcId === 'P9' && u8At(T(3, 41)).length === 1, JSON.stringify([d2, lastMiss()]));
    PROP = [{ id: 'P9', status: 'applied', ms: T(3, 20) }]; fs.rmSync(uiF, { force: true }); at(T(3, 0), () => uc.noteSent('prop', ['P9']));
    const d3 = at(T(3, 21), () => uc.noteUi({ tab: 'prop', received: 1, newestMs: T(2, 55) }));
    chk('U8 ④ 마지막 송출 뒤 생긴 활동 = miss.kind unsent, 실패 없음', !!d3 && d3.gapMs === 25 * M && lastMiss().kind === 'unsent' && u8At(T(3, 21)).length === 0, JSON.stringify([d3, lastMiss()]));
    fs.rmSync(uiF, { force: true }); at(T(3, 21), () => uc.noteSent('prop', ['P9'])); at(T(3, 22), () => uc.noteUi({ tab: 'prop', received: 1, newestMs: T(2, 55) }));
    chk('U8 ④ 다시 송출한 뒤에도 화면 시각이 늦음 = time, 실패', lastMiss().kind === 'time' && u8At(T(3, 22)).length === 1, JSON.stringify(lastMiss()));
    // 개선안 20261217191313_INC: 안 보인 시간(lagMs) 기준. 사건 20261217_185823_R5_ALL(누락 기록 2초 전 생긴 사건) 표본
    PROP = [{ id: 'P9', status: 'applied', ms: T(4, 0) - 5000 }]; fs.rmSync(uiF, { force: true }); at(T(4, 0) - 2000, () => uc.noteSent('prop', ['P9']));
    at(T(4, 0), () => uc.noteUi({ tab: 'prop', received: 1, newestMs: T(3, 20) }));
    chk('U8 ⑤ 화면 최신 40분 전, 원본 최신 5초 전(보낸 목록에 있음) = 안 보인 시간 5초, 실패 없음', lastMiss().kind === 'time' && lastMiss().lagMs === 5000 && u8At(T(4, 0)).length === 0, JSON.stringify(lastMiss()));
    PROP = [{ id: 'P9', status: 'applied', ms: T(3, 45) }]; fs.rmSync(uiF, { force: true }); at(T(3, 50), () => uc.noteSent('prop', ['P9']));
    at(T(4, 0), () => uc.noteUi({ tab: 'prop', received: 1, newestMs: T(3, 20) })); const u8f = u8At(T(4, 0));
    chk('U8 ⑥ 화면 최신 40분 전, 원본 최신 15분 전 = 실패, 안 보인 시간 900초 표시', lastMiss().lagMs === 15 * M && u8f.length === 1 && /안 보인 시간 900초/.test(u8f[0].detail), JSON.stringify([lastMiss(), u8f]));
    // lagMs 없는 옛 기록 = 기록 시각 - 원본 최신 시각, lagSec 0 = 종전 판정
    fs.writeFileSync(uiF, JSON.stringify({ miss: [{ ms: T(4, 0), tab: 'inc', received: 1, total: 1, gapMs: 38 * M, shownAt: '2026-12-10T03:20:00+09:00', srcAt: '2026-12-10T03:59:58+09:00', srcId: 'I1', kind: 'time' }] }));
    chk('U8 ⑦ lagMs 없는 옛 기록(원본 최신 2초 뒤 기록) = 실패 없음, lagSec 0 = 실패', u8At(T(4, 0)).length === 0 && uc.DETECTORS.uiShown({ params: { gapMin: 10, lagSec: 0 } }, { now: T(4, 0) }).length === 1);
    fs.rmSync(uiF, { force: true }); }
  PROP = [];
  // U9 R14 미해결 · 기록 불일치
  INC = [{ id: 'S1', rule: 'R14', screen: 'SCP0005', status: 'acting', ms: now - 5 * M, title: '중지 뒤 계속 실행' }];
  const jf = W('.vibe/jobs/J9/job.json', { id: 'J9', status: 'interrupted', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SSP0014', status: 'run' }] }); fs.utimesSync(jf, new Date(now - 10 * M), new Date(now - 10 * M));
  r = run(); chk('U9 R14 미해결 = 실패', has(r, 'U9', /미해결 SCP0005/)); chk('U9 작업 중단인데 화면 실행 중 = 실패', has(r, 'U9', /기록 불일치 J9/));
  CH = [{ job: 'J9', runId: 'x' }]; chk('U9 체인이 살아 있으면 R14 가 맡음(기록 불일치 아님)', !has(run(), 'U9', /J9/)); CH = []; INC = [];
  fs.rmSync(path.join(vibeDir, 'jobs', 'J9'), { recursive: true });
  // U13 창 다시 로드 뒤 재개 누락(개선안 20261120184524_SELF: 원래 중단 사건 기준)
  const age = (f, mn) => fs.utimesSync(f, new Date(now - mn * M), new Date(now - mn * M));
  //   ① 실제 기록 재현(2026-11-20 묶음): .vibe/jobs 4건 job.json(판정에 쓰는 필드), events.jsonl 861-864, 970-976 과 J20261120_140047 job.start(993), chain.start(995), R5 사건 3건.
  //      ms 는 2026-11-20 19:20:00(1795170000000)을 지금으로 옮김. 기대: fail 0건, 옛 기록 warn 1건(003352, 054831, 060728 · 115055 는 중단 줄 있고 14:00:47 같은 화면 chain.start 있음)
  const REAL_JOBS = [{ id: 'J20261120_003352', status: 'interrupted', interruptedAt: '2026-11-20T14:24:27+09:00', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SCP0005', status: 'cancel' }, { id: 'SCP0014', status: 'fail' }, { id: 'SCP0028', status: 'wait' }, { id: 'SSP0005', status: 'cancel' }] }, { id: 'J20261120_054831', status: 'interrupted', interruptedAt: '2026-11-20T14:24:27+09:00', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SCP0005', status: 'cancel' }, { id: 'SCP0028', status: 'cancel' }, { id: 'SSP0005', status: 'cancel' }, { id: 'SSP0014', status: 'wait' }] }, { id: 'J20261120_060728', status: 'interrupted', interruptedAt: '2026-11-20T14:24:27+09:00', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SCP0005', status: 'wait' }, { id: 'SCP0028', status: 'wait' }, { id: 'SSP0005', status: 'wait' }, { id: 'SSP0014', status: 'wait' }] }, { id: 'J20261120_115055', status: 'interrupted', interruptedAt: '2026-11-20T14:24:27+09:00', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SCP0028', status: 'wait' }] }];
  const REAL_EV = [{ ln: 861, type: 'job.start', ms: 1795143055364, job: 'J20261120_115055' }, { ln: 862, type: 'job.item.start', ms: 1795143055368, job: 'J20261120_115055', screen: 'SCP0028' }, { ln: 863, type: 'chain.start', ms: 1795143055376, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', runId: 'SCP0028_1795143055371', chain: 'checklist' }, { ln: 864, type: 'step.start', ms: 1795143055378, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', runId: 'SCP0028_1795143055371', chain: 'checklist' }, { ln: 970, type: 'user.stop', ms: 1795150492246, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', why: 'vscode.dispose', by: 'VS Code 종료' }, { ln: 971, type: 'user.stop', ms: 1795150493033, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', why: 'vscode.dispose', by: 'VM' }, { ln: 972, type: 'chain.end', ms: 1795150493034, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', runId: 'SCP0028_1795143055371', why: 'VM 창 종료로 중단', aborted: true, ok: false, chain: 'checklist' }, { ln: 973, type: 'claude.end', ms: 1795150493375, screen: 'SCP0028', wb: 'J20261120_115055:SCP0028' }, { ln: 974, type: 'step.end', ms: 1795150493566, job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', runId: 'SCP0028_1795143055371', why: '', chain: 'checklist', status: 'CANCEL' }, { ln: 975, type: 'job.item.end', ms: 1795150493571, job: 'J20261120_115055', screen: 'SCP0028', why: '', status: 'wait' }, { ln: 976, type: 'job.end', ms: 1795150493574, job: 'J20261120_115055', status: 'interrupted' }, { ln: 993, type: 'job.start', ms: 1795150847766, job: 'J20261120_140047' }, { ln: 995, type: 'chain.start', ms: 1795150847779, job: 'J20261120_140047', screen: 'SCP0028', wb: 'J20261120_140047:SCP0028', runId: 'SCP0028_1795150847773', chain: 'checklist' }];
  const r5runs = scr => scr.map(s => ({ what: 'chain', screen: s }));
  const R5SCR = ['SCP0005', 'SSP0014', 'SCP0028', 'SSP0005', 'SCP0028', 'SSP0014', 'SCP0005', 'SCP0028', 'SSP0005', 'SSP0014'];
  const REAL_INC = [{ id: '20261120_142504_R5_ALL', rule: 'R5', sig: 'R5|reloadcut|36504', ms: 1795152304042, notice: true, status: 'resolved', title: '창 다시 로드로 끊긴 실행 14건(알림)', evidence: { runs: r5runs(R5SCR) } }, { id: '20261120_145830_R5_ALL', rule: 'R5', sig: 'R5|reloadcut|36504', ms: 1795154310210, notice: true, status: 'resolved', title: '창 다시 로드로 끊긴 실행 13건(알림)', evidence: { runs: r5runs(R5SCR) } }, { id: '20261120_180433_R5_ALL', rule: 'R5', sig: 'R5|reloadcut|36504', ms: 1795165473516, notice: true, status: 'resolved', title: '창 다시 로드로 끊긴 실행 14건(알림)', evidence: { runs: r5runs(R5SCR) } }];
  const shift = now - 1795170000000; const mv = o => Object.assign({}, o, { ms: o.ms + shift });
  mods['job-runner'] = {}; // 실제 job-runner 를 읽지 않음(재개 단추 조건은 감지기 안 같은 조건으로)
  for (const j of REAL_JOBS) age(W(`.vibe/jobs/${j.id}/job.json`, j), 2); // 수정 시각이 최근이어도 판정에 쓰지 않음
  EV = REAL_EV.map(mv); INC = REAL_INC.map(mv);
  r = run(); const u13r = r.filter(i => i.uid === 'U13');
  chk('U13 실제 기록(11-20 묶음) = fail 0건, 옛 기록 warn 1건(003352, 054831, 060728)', u13r.length === 1 && u13r[0].level === 'warn' && /3건/.test(u13r[0].detail) && /J20261120_003352/.test(u13r[0].detail) && !/J20261120_115055/.test(u13r[0].detail), JSON.stringify(u13r));
  EV = REAL_EV.filter(e => e.ln < 993).map(mv);
  { const v = run().filter(i => i.uid === 'U13'); const w = v.filter(i => i.key === 'S13|U13|waiting'); chk('U13 실제 기록에서 14:00:47 재실행 줄 빼면 J20261120_115055 중단 = fail 0건, 재개 대기 warn 1건(개선안 20261204030538_SELF_2)', !v.some(i => i.level === 'fail') && w.length === 1 && w[0].level === 'warn' && /J20261120_115055/.test(w[0].detail), JSON.stringify(v)); }
  //   ①-2 개선안 20261127190518_VISION_2: 중단 사건 줄 없는 중단 작업을 기준 시각(events 첫 chain.end aborted, user.stop vscode.dispose = 970 줄)으로 나눔
  //        기준 앞 시작 J20261120_013000 = 옛 기록 warn · 기준 뒤 시작 J20261127_103949(11-27 실제 형태: 마지막 줄 step.start 4 미검증 보완, interruptedAt 13:03:41) = fail+작업ID
  {
    const b13 = REAL_EV.find(e => e.ln === 970).ms + shift;
    W('.vibe/jobs/J20261120_013000/job.json', { id: 'J20261120_013000', status: 'interrupted', screens: [{ id: 'SSP0005', status: 'wait' }] });
    // interruptedAt 은 지금 기준 상대 시각(KST 표기). 고정 시각이면 24시간 지난 뒤 warn 으로 바뀜(개선안 20261128055552_SELF)
    const kst = ms => `${new Date(ms + 9 * 3600000).toISOString().slice(0, 19)}+09:00`; const ia3 = kst(now - 180 * M);
    const J49 = ia => W('.vibe/jobs/J20261127_103949/job.json', { id: 'J20261127_103949', status: 'interrupted', interruptedAt: ia, screens: [{ id: 'SCP0005', status: 'wait' }] });
    J49(ia3);
    EV = REAL_EV.map(mv).concat([{ type: 'job.start', job: 'J20261120_013000', ms: b13 - 60 * M }, { type: 'job.start', job: 'J20261127_103949', ms: b13 + 60 * M }, { type: 'step.start', job: 'J20261127_103949', screen: 'SCP0005', no: 4, name: '4. 미검증 보완', ms: b13 + 120 * M }]);
    const u = run().filter(i => i.uid === 'U13');
    const w = u.filter(i => i.level === 'warn'); const f = u.filter(i => i.level === 'fail');
    chk('U13 기준 시각 앞에 시작한 중단 작업 = 옛 기록 warn(4건, 기준 뒤 작업 제외)', w.length === 1 && w[0].key === 'S13|U13|old' && /4건/.test(w[0].detail) && /J20261120_013000/.test(w[0].detail) && !/J20261127_103949/.test(w[0].detail), JSON.stringify(w));
    chk('U13 기준 시각 뒤에 시작한 중단 작업 = fail+작업ID · 마지막 단계 줄, interruptedAt, 화면ID', f.length === 1 && f[0].key === 'S13|U13|nolog|J20261127_103949' && /J20261127_103949/.test(f[0].what) && /step\.start 4 4\. 미검증 보완/.test(f[0].detail) && f[0].detail.includes(ia3) && /화면 SCP0005/.test(f[0].detail), JSON.stringify(f));
    // 개선안 20261128055552_SELF: interruptedAt 25시간 전 = nolog fail 없음, nolog-late warn 1건 · 2시간 전 = fail 유지
    J49(kst(now - 25 * 60 * M));
    { const v = run().filter(i => i.uid === 'U13'); const lw = v.filter(i => i.key === 'S13|U13|nolog-late');
      chk('U13 중단 기록 빠짐 interruptedAt 25시간 전 = fail 없음, nolog-late warn 1건(작업ID)', v.filter(i => i.level === 'fail').length === 0 && lw.length === 1 && lw[0].level === 'warn' && /24시간 지남/.test(lw[0].what) && /J20261127_103949/.test(lw[0].detail), JSON.stringify(v)); }
    J49(kst(now - 2 * 60 * M));
    { const v = run().filter(i => i.uid === 'U13'); const f2 = v.filter(i => i.level === 'fail');
      chk('U13 중단 기록 빠짐 interruptedAt 2시간 전 = fail 유지(key nolog), nolog-late 없음', f2.length === 1 && f2[0].key === 'S13|U13|nolog|J20261127_103949' && !v.some(i => i.key === 'S13|U13|nolog-late'), JSON.stringify(v)); }
    J49(ia3);
    // 11-27 보완: 새 호스트 job-runner adopt 가 남긴 job.cut(13:03:41 형태) 이 있으면 nolog fail 없음 · 30분 넘게 재실행 없으면 '재실행 없음' fail(key 작업:화면@cut) · 재실행 있으면 없음
    { const base0 = EV.slice(); const cutMs = now - 40 * M;
      EV = base0.concat([{ type: 'job.cut', job: 'J20261127_103949', screens: ['SCP0005'], was: 'running', lastSaved: '2026-11-27T12:41:23+09:00', ms: cutMs }]);
      let v = run().filter(i => i.uid === 'U13');
      chk('U13 job.cut 있음 = nolog fail 없음 · 40분 재실행 없음 재개 대기 warn 1건(SCP0005, J20261127_103949)', !v.some(i => i.level === 'fail') && v.filter(i => i.key === 'S13|U13|waiting').length === 1 && /재개 대기 1건 SCP0005/.test(v.find(i => i.key === 'S13|U13|waiting').what) && /J20261127_103949/.test(v.find(i => i.key === 'S13|U13|waiting').detail), JSON.stringify(v));
      EV = base0.concat([{ type: 'job.cut', job: 'J20261127_103949', screens: ['SCP0005'], ms: cutMs }, { type: 'job.start', job: 'J20261127_103949', ms: cutMs + 5 * M }]);
      chk('U13 job.cut 뒤 같은 작업 job.start = fail 없음', run().filter(i => i.uid === 'U13' && i.level === 'fail').length === 0);
      EV = base0.concat([{ type: 'job.cut', job: 'J20261127_103949', screens: ['SCP0005'], ms: now - 10 * M }]);
      chk('U13 job.cut 10분(30분 안) = fail 없음', run().filter(i => i.uid === 'U13' && i.level === 'fail').length === 0);
      EV = base0; }
    EV = []; chk('U13 중단 사건 줄이 하나도 없음 = 기준 없음, 전부 옛 기록 warn', (() => { const v = run().filter(i => i.uid === 'U13'); return v.length === 1 && v[0].level === 'warn' && /J20261127_103949/.test(v[0].detail); })());
    for (const id of ['J20261120_013000', 'J20261127_103949']) fs.rmSync(path.join(vibeDir, 'jobs', id), { recursive: true });
  }
  for (const j of REAL_JOBS) fs.rmSync(path.join(vibeDir, 'jobs', j.id), { recursive: true });
  //   ② 양성 표본: chain.end aborted + 남은 화면 + 40분째 같은 화면 실행 없음 = fail 1건 · 같은 중단 R5 사건 2건이어도 key 1개
  const j13 = W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'interrupted', note: 'VS Code 종료로 중단됨', screens: [{ id: 'SSP0014', status: 'wait' }, { id: 'SCP0005', status: 'done' }] }); age(j13, 1);
  const cut13 = now - 40 * M;
  const EV13 = [{ type: 'user.stop', job: 'J13', screen: 'SSP0014', wb: 'J13:SSP0014', why: 'vscode.dispose', ms: cut13 - 800 }, { type: 'user.stop', job: 'J13', screen: 'SSP0014', wb: 'J13:SSP0014', why: 'vscode.dispose', ms: cut13 }, { type: 'chain.end', aborted: true, ok: false, job: 'J13', screen: 'SSP0014', wb: 'J13:SSP0014', runId: 'SSP0014_13', chainLabel: 'CheckList', ms: cut13 + 1 }];
  EV = EV13.slice(); INC = [{ id: 'R5A', rule: 'R5', notice: true, sig: 'R5|reloadcut|111', status: 'open', ms: now - 38 * M, evidence: { runs: r5runs(['SSP0014']) } }, { id: 'R5B', rule: 'R5', notice: true, sig: 'R5|reloadcut|111', status: 'open', ms: now - 35 * M, evidence: { runs: r5runs(['SSP0014']) } }];
  r = run(); let f13 = r.filter(i => i.uid === 'U13');
  chk('U13 중단 40분째 같은 화면 실행 없음(재개 가능) = warn 1건(개선안 20261204030538_SELF_2) · R5 2건이어도 key S13|U13|waiting 1개 · 단계 처음부터 표시', f13.length === 1 && f13[0].level === 'warn' && f13[0].key === 'S13|U13|waiting' && /SSP0014/.test(f13[0].what) && /단계 처음부터/.test(f13[0].detail) && f13[0].ms === cut13 - 800, JSON.stringify(f13));
  W('.vibe/orch/chain_progress/SSP0014_13.json', { runId: 'SSP0014_13', screen: 'SSP0014', job: 'J13', interruptedAt: '2026-11-20T11:00:00+09:00', updatedMs: now - 40 * M, cur: 2, steps: 7 });
  f13 = run().filter(i => i.uid === 'U13'); chk('U13 단계 재개 기록 있음 = 재개 대기 warn, detail 3/7단계', f13.length === 1 && f13[0].level === 'warn' && /3\/7단계/.test(f13[0].detail));
  fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true });
  EV = EV13.map(e => Object.assign({}, e, { ms: now - 10 * M })); chk('U13 중단 10분(30분 안) = 아님', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'chain.start', job: 'J99', screen: 'SSP0014', runId: 'x', ms: now - 20 * M }]); chk('U13 중단 뒤 다른 작업의 같은 화면 chain.start = 재실행 인정', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'job.start', job: 'J13', ms: now - 20 * M }]); chk('U13 중단 뒤 같은 작업 job.start = 아님', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'chain.start', screen: 'SCP0005', ms: now - 20 * M }]); chk('U13 다른 화면 chain.start = 재실행 아님(재개 대기)', has(run(), 'U13', /재개 대기 1건 SSP0014/));
  // 개선안 20261204030538_SELF_2: 재개 시도 뒤 같은 실행이 다시 중단, 단계 FAIL = fail
  EV = EV13.concat([{ type: 'job.start', job: 'J13', ms: now - 20 * M }, { type: 'step.end', job: 'J13', screen: 'SSP0014', runId: 'SSP0014_14', status: 'FAIL', no: 1, name: '1. CheckList 측정', ms: now - 15 * M }]);
  { const v = run().filter(i => i.uid === 'U13'); chk('U13 재개 시도 뒤 같은 작업 step.end FAIL = fail 1건(재개 실패)', v.length === 1 && v[0].level === 'fail' && /재개 실패 SSP0014/.test(v[0].what) && /단계 FAIL/.test(v[0].detail), JSON.stringify(v)); }
  EV = EV13.slice(); W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'running', screens: [{ id: 'SSP0014', status: 'run' }] }); chk('U13 작업 실행 중 = 재개 단추 조건 아님', !has(run(), 'U13'));
  W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'stopped', screens: [{ id: 'SSP0014', status: 'cancel' }] }); chk('U13 남은 화면 없음(중지) = 아님', !has(run(), 'U13'));
  W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'interrupted', screens: [{ id: 'SSP0014', status: 'wait' }] });
  mods['job-runner'] = { canResume: () => false }; chk('U13 job-runner canResume 거짓 + 중단 화면 wait = 재개 불가 fail(개선안 20261204030538_SELF_2)', run().filter(i => i.uid === 'U13' && i.level === 'fail' && /재개 불가 SSP0014/.test(i.what)).length === 1); mods['job-runner'] = {};
  fs.rmSync(path.join(vibeDir, 'jobs', 'J13'), { recursive: true }); chk('U13 사용자가 작업을 지움 = 판정 안 함', !has(run(), 'U13'));
  //   ③ 업무 작업 밖 Workbench 체인: 재개 기록(chain_progress)이 있을 때만 판정
  EV = [{ type: 'chain.end', aborted: true, screen: 'SCP0011', wb: 'wb1', runId: 'SCP0011_9', ms: now - 40 * M }]; chk('U13 Workbench 체인 재개 기록 없음 = 판정 안 함', !has(run(), 'U13'));
  W('.vibe/orch/chain_progress/SCP0011_9.json', { runId: 'SCP0011_9', screen: 'SCP0011', wb: 'wb1', interruptedAt: '2026-11-20T11:00:00+09:00', updatedMs: now - 40 * M, cur: 0, steps: 5 });
  chk('U13 Workbench 체인 재개 기록 있음 + 40분 재실행 없음 = 재개 대기 warn', has(run(), 'U13', /재개 대기 1건 SCP0011/));
  fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true });
  //   ④ 개선안 20261204030538_SELF_2 실데이터: events.jsonl:19400~19406(2026-12-03 23:58:51 SSP0046 중단) + job.json 사본(J20261203_212735 interrupted, SSP0046 wait · job.json 은 그 뒤 지워져 job.end counts wait 1 로 다시 만듦)
  {
    const NOW0 = Date.parse('2026-12-04T01:06:00+09:00'); const sh = now - NOW0; const JID = 'J20261203_212735'; const RID = 'SSP0046_1796300856111'; const WB = `${JID}:SSP0046`;
    const E46 = [{ type: 'user.stop', ms: 1796309931129, wb: WB, screen: 'SSP0046', job: JID, runId: RID, by: 'VS Code 종료', why: 'vscode.dispose' }, { type: 'progress.cut', ms: 1796309931546, runId: RID, screen: 'SSP0046', job: JID, resumeFrom: 1 }, { type: 'chain.end', ms: 1796309931900, ok: false, aborted: true, why: 'VM 창 종료로 중단', wb: WB, screen: 'SSP0046', job: JID, runId: RID }, { type: 'proc.end', ms: 1796309932402, exit: 1, stopped: true, wb: WB, screen: 'SSP0046', runId: RID }, { type: 'step.end', ms: 1796309932531, no: 1, name: '1. CheckList 측정', status: 'CANCEL', stopped: true, wb: WB, screen: 'SSP0046', job: JID, runId: RID }, { type: 'job.item.end', ms: 1796309932544, job: JID, screen: 'SSP0046', status: 'wait' }, { type: 'job.end', ms: 1796309932547, job: JID, status: 'interrupted', counts: { wait: 1 } }].map(e => Object.assign({}, e, { ms: e.ms + sh }));
    const J46 = scr => W(`.vibe/jobs/${JID}/job.json`, { id: JID, status: 'interrupted', interruptedAt: '2026-12-03T23:58:52+09:00', screens: scr });
    J46([{ id: 'SSP0046', status: 'wait' }]); EV = E46.slice(); INC = [];
    { const v = run().filter(i => i.uid === 'U13'); const w = v.filter(i => i.key === 'S13|U13|waiting');
      chk('U13 실데이터 ① 12-03 23:58 SSP0046 중단, 01:06 재실행 없음 = fail 0건, 재개 대기 warn 1건', !v.some(i => i.level === 'fail') && w.length === 1 && /SSP0046/.test(w[0].what) && /J20261203_212735/.test(w[0].detail) && /67분째/.test(w[0].detail), JSON.stringify(v)); }
    J46([]);
    { const v = run().filter(i => i.uid === 'U13'); const f = v.filter(i => i.level === 'fail');
      chk('U13 실데이터 ② job.json screens 비움(canResume 거짓) = fail 1건(재개 불가)', f.length === 1 && f[0].key === `S13|U13|${RID}` && /재개 불가 SSP0046/.test(f[0].what) && /screens 에 없음/.test(f[0].detail), JSON.stringify(v)); }
    J46([{ id: 'SSP0046', status: 'wait' }]);
    EV = E46.concat([{ type: 'job.start', job: JID, ms: NOW0 + sh - 30 * M }, { type: 'chain.end', aborted: true, ok: false, job: JID, screen: 'SSP0046', wb: WB, runId: RID, ms: NOW0 + sh - 20 * M }]);
    { const v = run().filter(i => i.uid === 'U13'); const f = v.filter(i => i.level === 'fail');
      chk('U13 실데이터 ③ job.start 뒤 같은 runId chain.end aborted 재발 = fail 1건(재개 실패)', f.length === 1 && f[0].key === `S13|U13|${RID}` && /재개 실패 SSP0046/.test(f[0].what) && /다시 중단/.test(f[0].detail) && !v.some(i => i.key === 'S13|U13|waiting'), JSON.stringify(v)); }
    // 개선안 20261213021353_SELF: events.jsonl:19634(12-04 01:21:55 progress.drop userDrop) 이 있으면 지금 = 02:57 에서 판정 제외, 그 줄을 빼면 종전 판정 그대로
    { const sh2 = now - Date.parse('2026-12-04T02:57:00+09:00'); const E57 = E46.map(e => Object.assign({}, e, { ms: e.ms - sh + sh2 }));
      const DROP = { type: 'progress.drop', ms: 1796314915066 + sh2, runId: RID, screen: 'SSP0046', job: JID, why: 'userDrop' };
      const u13 = ev => { EV = ev; return run().filter(i => i.uid === 'U13'); }; const K = `S13|U13|${RID}`; const WK = 'S13|U13|waiting';
      J46([]); const a = u13(E57.concat([DROP])); const b = u13(E57);
      J46([{ id: 'SSP0046', status: 'wait' }]); const a2 = u13(E57.concat([DROP])); const b2 = u13(E57);
      chk('U13 실데이터 ④ 중단 뒤 userDrop(19634) 있음, 02:57 = fail 0건, 재개 대기 0건', a.length === 0 && a2.length === 0, JSON.stringify([a, a2]));
      chk('U13 실데이터 ⑤ 19634 줄을 빼면 재개 불가 fail 1건, 남은 화면 wait 이면 재개 대기 warn 1건', b.length === 1 && b[0].level === 'fail' && b[0].key === K && b2.length === 1 && b2[0].key === WK, JSON.stringify([b, b2]));
      const t = DROP.ms; const oth = (o) => u13(E57.concat([Object.assign({}, DROP, o)])).filter(i => i.key === WK).length;
      chk('U13 끝 기록이 중단보다 앞, 다른 화면의 userDrop, 다른 실행의 normalEnd = 재개 대기 그대로', oth({ ms: E57[0].ms - M }) === 1 && oth({ runId: 'SCP0005_1', screen: 'SCP0005' }) === 1 && oth({ runId: 'SSP0046_2', why: 'normalEnd' }) === 1);
      chk('U13 중단 뒤 같은 작업 job.delete = 재개 대기 0건', u13(E57.concat([{ type: 'job.delete', job: JID, ms: t }])).length === 0);
      { const v = u13(E57.concat([{ type: 'job.start', job: JID, ms: t }, { type: 'step.end', job: JID, screen: 'SSP0046', runId: 'SSP0046_2', status: 'FAIL', no: 1, name: '1. CheckList 측정', ms: t + M }, { type: 'progress.drop', job: JID, screen: 'SSP0046', runId: 'SSP0046_2', why: 'normalEnd', ms: t + M }]));
        chk('U13 재개한 실행이 단계 FAIL 뒤 normalEnd = 재개 실패 fail 1건 유지', v.length === 1 && v[0].key === K && /재개 실패/.test(v[0].what), JSON.stringify(v)); }
      // ⑤ 기록 빠짐: 다른 작업의 중단 줄이 기준 시각, JN 은 중단 줄 없음
      const JN = 'J20261204_003000'; const st = now - 120 * M; const BASE = [{ type: 'user.stop', why: 'vscode.dispose', screen: 'SCP0011', wb: 'w', ms: now - 200 * M }, { type: 'job.start', job: JN, ms: st }];
      fs.rmSync(path.join(vibeDir, 'jobs', JID), { recursive: true });
      W(`.vibe/jobs/${JN}/job.json`, { id: JN, status: 'interrupted', interruptedAt: new Date(now - 100 * M).toISOString(), screens: [{ id: 'SCP0005', status: 'wait' }, { id: 'SCP0014', status: 'wait' }] });
      const nolog = ev => u13(BASE.concat(ev)).filter(i => i.key === `S13|U13|nolog|${JN}`).length; const dr = (screen, why) => ({ type: 'progress.drop', job: JN, screen, runId: `${screen}_1`, why, ms: now - 90 * M });
      chk('U13 기록 빠짐 = 끝 기록 없음 1건, 한 화면만 userDrop 1건, normalEnd 1건, 남은 화면 전부 userDrop 0건, job.delete 0건', nolog([]) === 1 && nolog([dr('SCP0005', 'userDrop')]) === 1 && nolog([dr('SCP0005', 'normalEnd'), dr('SCP0014', 'normalEnd')]) === 1 && nolog([dr('SCP0005', 'userDrop'), dr('SCP0014', 'userDrop')]) === 0 && nolog([{ type: 'job.delete', job: JN, ms: now - 90 * M }]) === 0);
      fs.rmSync(path.join(vibeDir, 'jobs', JN), { recursive: true }); }
  }
  EV = []; INC = [];
  // U10 · U11
  EV = [{ type: 'chain.end', ms: now - 5 * M, ms_run: 10 * M, screen: 'SCP0005', wb: 'W1', chain: 'checklist', ok: false, claudeRan: 0, claudeSkipped: 3 }, { type: 'chain.end', ms: now - 5 * M, ms_run: 10 * M, screen: 'SSP0005', wb: 'W2', chain: 'checklist', ok: false, claudeRan: 0, claudeSkipped: 3 }, { type: 'user.stop', wb: 'W2', ms: now - 7 * M }];
  r = run(); chk('U10 Claude 건너뛰고 끝남 = 경고, 중지된 체인은 제외', r.some(i => i.uid === 'U10' && /SCP0005/.test(i.what)) && !r.some(i => i.uid === 'U10' && /SSP0005/.test(i.what)));
  // 개선안 20261120131344_SELF: chain.end 뒤 2초 안 같은 작업·화면 job.item.end cancel = U10 없음 · fail = U10 경고 + detail '1단계' · stopped:true = U10 없음
  const ce = (scr, ms, x) => Object.assign({ type: 'chain.end', ms, ms_run: 10 * M, screen: scr, wb: `J20:${scr}`, job: 'J20', chain: 'checklist', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 3, scriptRan: 1, rows: [{ no: 1, task: 'S8.checklistRun', actor: 'script', status: 'FAIL', exit: 1 }, { no: 2, task: '', actor: 'claude', status: 'NOT_RUN' }] }, x || {});
  const tC = now - 4 * M, tF = now - 3 * M;
  EV = [ce('SCP0005', tC), { type: 'job.item.end', job: 'J20', screen: 'SCP0005', status: 'cancel', ms: tC + 500 }, ce('SSP0005', tF), { type: 'job.item.end', job: 'J20', screen: 'SSP0005', status: 'fail', ms: tF + 500 }, ce('SCP0014', tF, { stopped: true })];
  r = run(); const u10 = r.filter(i => i.uid === 'U10');
  chk('U10 job.item.end cancel = 없음 · fail = 경고(1단계 S8.checklistRun) · stopped:true = 없음', !u10.some(i => /SCP0005|SCP0014/.test(i.what)) && u10.some(i => i.level === 'warn' && /SSP0005/.test(i.what) && /1단계 S8\.checklistRun FAIL 로 Claude 단계 3개 미실행/.test(i.detail)), JSON.stringify(u10.map(i => `${i.what} | ${i.detail}`)));
  EV = [];
  PROP = [{ id: 'R1', status: 'apply-failed', ms: now - 10 * 3600000, title: '실패 안', history: [{ at: new Date(now - 8 * 3600000).toISOString(), what: '반영 실패 exit 1' }] }];
  chk('U11 반영 실패 8시간 재진단 없음 = 실패', has(run(), 'U11'));
  PROP[0].repair = { at: new Date(now - 1 * 3600000).toISOString(), decision: 'retry' }; chk('U11 실패 뒤 재진단 있음 = 아님', !has(run(), 'U11')); PROP = [];
  // 개선안 20261126110058_VISION_2: '반영 실패 진단' 줄 = 실패 시각 아님 · repair.at 같은 시각 = 재진단 있음 · decision stop = 사람 판단 대기 warn 1줄
  { const tF = new Date(now - 9 * 3600000).toISOString(), tD = new Date(now - 8 * 3600000).toISOString();
    PROP = [{ id: 'R2', status: 'apply-failed', ms: now - 10 * 3600000, title: '진단 같은 시각', history: [{ at: tF, what: '반영 실패. 게이트에서 새로 어긋난 항목 1건' }, { at: tD, what: '반영 실패 진단: 다시 시도' }], repair: { at: tD, decision: 'retry' } }];
    chk('U11 진단 줄과 repair.at 같은 시각 = U11 아님', !has(run(), 'U11'));
    PROP = ['R3', 'R4'].map(id => ({ id, status: 'apply-failed', ms: now - 10 * 3600000, title: `stop 안 ${id}`, history: [{ at: tF, what: '반영 실패. 검증 실패' }, { at: tD, what: '반영 실패 진단: 자동으로 풀 수 없음' }], repair: { at: tD, decision: 'stop' } }));
    r = run(); chk('U11 stop 안 2건 = fail 0 · 사람 판단 대기 warn 1줄(2건)', r.filter(i => i.uid === 'U11' && i.level === 'fail').length === 0 && r.filter(i => i.uid === 'U11' && i.level === 'warn' && /사람 판단 대기 2건/.test(i.what)).length === 1, JSON.stringify(r.filter(i => i.uid === 'U11').map(i => i.what)));
    // 2026-11-27: 사용자 판단 대기(userHold, claim_proposal hold)로 돌린 안 = fail 아님 · 사람 판단 대기 warn 에 사유
    PROP = [{ id: 'R5', status: 'apply-failed', userHold: true, reason: '사람 판단 필요: 페이지 조건 평가 먼저', ms: now - 10 * 3600000, title: '보류 안', history: [{ at: tF, what: '반영 실패. Claude exit 1' }] }];
    r = run(); chk('U11 userHold 안 = fail 0 · 사람 판단 대기 warn(사유 포함)', r.filter(i => i.uid === 'U11' && i.level === 'fail').length === 0 && r.some(i => i.uid === 'U11' && i.level === 'warn' && /사람 판단 대기 1건/.test(i.what) && /사용자 판단 대기 사람 판단 필요/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U11')));
    PROP = []; }
  // U14 VMW 화면 목록 명칭 빠짐: 메뉴 이름 있는데 목록 이름 빔 · ID 와 같음 · 웹뷰 보고 · 메뉴 없음
  const mnu = W('Doc/tobefacts/db/menu.csv', '﻿mnu_id,uppr_mnu_id,mnu_desc\nSCP0028,SCP,"Supply Plan, Detail"\nSSP0014,SSP,Order Plan\nSCP0005,SCP,Plan View\n');
  FT = [{ id: 'SCP0028', title: 'Supply Plan, Detail' }, { id: 'SSP0014', title: '' }, { id: 'DMF9999', title: '' }];
  r = run(); const u14 = r.find(i => i.uid === 'U14' && i.level === 'fail');
  chk('U14 메뉴 이름 있는데 목록 이름 빔(대상 SSP0014 + 업무 작업 J1 SCP0005) = 실패, 메뉴에 없는 DMF9999·이름 있는 SCP0028 제외', !!u14 && /2건/.test(u14.what) && /SSP0014 'Order Plan'/.test(u14.detail) && /SCP0005 'Plan View'/.test(u14.detail) && !/DMF9999|SCP0028/.test(u14.detail), u14 && u14.detail);
  FT[1].title = 'Order Plan'; fs.rmSync(path.join(vibeDir, 'jobs', 'J1'), { recursive: true });
  chk('U14 목록 이름 모두 채움 = 아님', !has(run(), 'U14'));
  FT[1].title = 'SSP0014'; chk('U14 목록 이름이 ID 와 같음 = 실패', has(run(), 'U14', /1건/)); FT[1].title = 'Order Plan';
  chk('noteUi scr 보고 기록', (uc.noteUi({ tab: 'scr', received: 3, blank: ['scp0028', 'x'] }) || {}).blank === 1);
  r = run(); chk('U14 웹뷰가 이름 없이 그린 SCP0028 = 실패', r.some(i => i.uid === 'U14' && i.level === 'fail' && /SCP0028 'Supply Plan, Detail'/.test(i.detail)));
  uc.noteUi({ tab: 'scr', received: 3, blank: [] }); chk('U14 웹뷰 보고 이름 빠짐 0 = 아님', !has(run(), 'U14'));
  fs.rmSync(mnu); FT[1].title = ''; r = run(); chk('U14 메뉴 파일 없음 = 경고(판정 못 함), 실패 아님', r.some(i => i.uid === 'U14' && i.level === 'warn') && !r.some(i => i.uid === 'U14' && i.level === 'fail'));
  FT = [];
  // U15 FE LOG 탭 송출 0줄: 기준 → 60초 뒤 파일 늘어남 + 송출 0 = 실패 · 송출 있음 = 아님 · 꺼짐 = 아님 · 기록 없음 = 경고 · VM 기동 로그 파일
  const ageFe = sec => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); s.logTab.fe.ms = now - sec * 1000; fs.writeFileSync(stF, JSON.stringify(s)); };
  const extLog = W('Doc/e2e/logs/_server_5173.log', 'a\n');
  EV = [{ type: 'server.state', port: 5173, state: 'up', owner: 'external', source: 'poll', ms: now - 30 * M }, { type: 'log.toggle', stream: 'fe', on: true, ms: now - 20 * M }];
  chk('U15 첫 점검 = 기준만', !has(run(), 'U15')); ageFe(120); fs.appendFileSync(extLog, 'x'.repeat(3000));
  r = run(); chk('U15 FE 켜짐 + 5173 up + 120초 동안 _server_5173.log 늘어남 + 송출 0줄 = 실패', r.some(i => i.uid === 'U15' && i.level === 'fail' && /_server_5173\.log/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U15')));
  ageFe(120); fs.appendFileSync(extLog, 'y'.repeat(3000)); EV.push({ type: 'log.out', stream: 'fe', lines: 12, ms: now - 30000 });
  chk('U15 같은 동안 log.out fe 12줄 = 아님', !has(run(), 'U15'));
  ageFe(30); fs.appendFileSync(extLog, 'z'.repeat(3000)); EV = EV.filter(e => e.type !== 'log.out');
  chk('U15 60초 안 = 판정 보류', !has(run(), 'U15'));
  ageFe(120); fs.appendFileSync(extLog, 'w'.repeat(10)); EV.push({ type: 'log.toggle', stream: 'fe', on: false, ms: now - 1 * M });
  chk('U15 FE LOG 꺼짐 = 아님', !has(run(), 'U15'));
  EV = [{ type: 'server.state', port: 5173, state: 'up', owner: 'external', source: 'poll', ms: now - 30 * M }]; run(); ageFe(120); fs.appendFileSync(extLog, 'v'.repeat(3000));
  r = run(); chk('U15 log.out, log.toggle 기록 없음 = 경고(판정 못 함), 실패 아님', r.some(i => i.uid === 'U15' && i.level === 'warn') && !r.some(i => i.uid === 'U15' && i.level === 'fail'));
  const vmLog = W('.vibe/logs/2026-11-20T11-00-00_NSCM_FE.log', 'a\n'); W('.vibe/logs/2026-11-20T09-00-00_NSCM_BE.log', 'b\n');
  EV = [{ type: 'server.state', port: 5173, name: 'NSCM FE', state: 'ready', source: 'start', ms: now - 10 * M }, { type: 'log.toggle', stream: 'fe', on: true, ms: now - 9 * M }];
  run(); ageFe(120); fs.appendFileSync(vmLog, 'x'.repeat(3000));
  r = run(); chk('U15 VM 이 띄운 FE = .vibe/logs/*_NSCM_FE.log 증가분으로 실패', r.some(i => i.uid === 'U15' && i.level === 'fail' && /NSCM_FE\.log/.test(i.detail)));
  EV.push({ type: 'server.state', port: 5173, state: 'down', owner: 'vm', source: 'poll', ms: now - 1000 }); chk('U15 5173 down = 아님', !has(run(), 'U15'));
  EV = [];
  // U16 재개 작업 VMW 목록 표시(개선안 20261120151817_SELF): 중단(interrupted) 뒤 chain.start · 다시 실행 중(user.stop vscode.dispose 뒤 job.start) · 보고 없음 = 경고 · 보고에 있음 = 아님 · 2분 안 = 보류 · 재개 없음 = 아님
  const ucF = path.join(vibeDir, 'orch', 'usercheck', 'ui.json');
  const j16 = W('.vibe/jobs/J20261120_115055/job.json', { id: 'J20261120_115055', status: 'interrupted', interruptedAt: new Date(now - 20 * M).toISOString(), screens: [{ id: 'SCP0028', status: 'wait' }] }); age(j16, 20);
  const j17 = W('.vibe/jobs/J20261120_140047/job.json', { id: 'J20261120_140047', status: 'running', screens: [{ id: 'SSP0014', status: 'run' }] }); age(j17, 1);
  EV = [{ type: 'chain.start', job: 'J20261120_115055', screen: 'SCP0028', wb: 'J20261120_115055:SCP0028', ms: now - 15 * M },
    { type: 'user.stop', job: 'J20261120_140047', screen: 'SSP0014', why: 'vscode.dispose', ms: now - 12 * M }, { type: 'job.start', job: 'J20261120_140047', ms: now - 10 * M }];
  r = run(); chk('U16 재개 2건 + 보고 없음 = 경고 2건(판정 못 함), 실패 아님', r.filter(i => i.uid === 'U16' && i.level === 'warn').length === 2 && !r.some(i => i.uid === 'U16' && i.level === 'fail'), JSON.stringify(r.filter(i => i.uid === 'U16')));
  chk('noteUi job 보고 기록(형식 아닌 id 제외)', (uc.noteUi({ tab: 'job', received: 2, jobIds: ['J20261120_140047', 'x'] }) || {}).jobs === 1);
  r = run(); const u16 = r.filter(i => i.uid === 'U16');
  chk('U16 재개 뒤 보고에 J20261120_115055 없음 = 실패 · 있는 J20261120_140047 = 아님', u16.length === 1 && u16[0].level === 'fail' && /J20261120_115055/.test(u16[0].what) && /chain\.start SCP0028/.test(u16[0].detail), JSON.stringify(u16));
  uc.noteUi({ tab: 'job', received: 2, jobIds: ['J20261120_140047', 'J20261120_115055'] }); chk('U16 보고에 두 작업 모두 있음 = 아님', !has(run(), 'U16'));
  EV[0].ms = now - 1 * M; EV[2].ms = now - 1 * M; fs.rmSync(ucF); uc.noteUi({ tab: 'job', received: 0, jobIds: [] });
  chk('U16 재개 1분 = 보류(2분 안)', !has(run(), 'U16'));
  EV = [{ type: 'user.stop', job: 'J20261120_140047', screen: 'SSP0014', why: 'vscode.dispose', ms: now - 12 * M }];
  chk('U16 재개 기록 없음 = 대상 아님(U13 이 맡음)', !has(run(), 'U16'));
  EV = []; fs.rmSync(path.join(vibeDir, 'jobs', 'J20261120_115055'), { recursive: true }); fs.rmSync(path.join(vibeDir, 'jobs', 'J20261120_140047'), { recursive: true }); fs.rmSync(ucF);
  // U18 재개가 끊긴 단계를 처음부터 다시 돎(개선안 20261120151817_SELF_2)
  //   ① 단계 번호: 끊긴 기록 4/8단계 → (원본 기록 지워짐) 재개 실행 resumedFrom 연결 · 첫 step.start 1 = 실패, 4 = 아님 · 연결 없이 같은 창 chain.start 로 찾음
  const cpd = path.join(vibeDir, 'orch', 'chain_progress'); const tCut = now - 30 * M;
  const o18 = W('.vibe/orch/chain_progress/SCP0011_1.json', { runId: 'SCP0011_1', screen: 'SCP0011', chainId: 'uigen', label: 'UI 생성', wb: 'J18:SCP0011', job: 'J18', steps: 8, cur: 3, resumeFrom: 4, interruptedAt: new Date(tCut).toISOString(), updatedMs: tCut, sub: { prog: '단계 4/8 x · 시험 50/81' } });
  chk('U18 끊긴 기록만 있음 = 아님(상태에 기록)', !has(run(), 'U18')); fs.rmSync(o18);
  W('.vibe/orch/chain_progress/SCP0011_2.json', { runId: 'SCP0011_2', screen: 'SCP0011', wb: 'J18:SCP0011', job: 'J18', steps: 8, cur: 0, updatedMs: now - 5 * M, resumedFrom: 'SCP0011_1' });
  EV = [{ type: 'step.start', runId: 'SCP0011_2', no: 1, name: 'FE 골격', ms: now - 5 * M }];
  r = run(); chk('U18 재개 실행 첫 단계 1 < 끊긴 4 = 실패', r.some(i => i.uid === 'U18' && i.level === 'fail' && /SCP0011_1/.test(i.detail) && /첫 단계 1/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U18')));
  EV = [{ type: 'step.start', runId: 'SCP0011_2', no: 4, name: 'E2E', ms: now - 5 * M }]; chk('U18 재개 실행 첫 단계 4 = 아님', !has(run(), 'U18'));
  fs.rmSync(cpd, { recursive: true });
  EV = [{ type: 'chain.start', runId: 'SCP0011_3', wb: 'J18:SCP0011', screen: 'SCP0011', chain: 'uigen', ms: now - 4 * M }, { type: 'step.start', runId: 'SCP0011_3', no: 2, name: 'x', ms: now - 4 * M }];
  { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); delete s.resumeRun.SCP0011_1.next; fs.writeFileSync(stF, JSON.stringify(s)); }
  chk('U18 연결 기록 없음 = 끊긴 뒤 같은 창 chain.start 로 찾아 첫 단계 2 < 4 = 실패', has(run(), 'U18', /앞 단계부터/));
  EV = []; { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); s.resumeRun = {}; fs.writeFileSync(stF, JSON.stringify(s)); }
  //   ② 세부 진행: 업무 작업 로그의 단계 재개 줄(단계 안 재개 지원 표시) 뒤 첫 진행 줄
  const lg18 = '.vibe/jobs/J18/SCP0011.log'; const head18 = "── [4/8] E2E\n↻ 작업 재개: 4/8단계 'S7.e2e' · 단계 안 끊긴 지점부터(끊길 때 단계 4/8 x · 시험 50/81)\n";
  W(lg18, head18 + '[단계 1/8] 처음\n');
  r = run(); chk('U18 지원 표시 단계 재개 뒤 [단계 1/8] (끊길 때 4/8) = 실패', r.some(i => i.uid === 'U18' && /세부 진행 처음부터 다시 돎 SCP0011/.test(i.what) && /단계 4\/8 → 1\/8/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U18')));
  W(lg18, head18 + '[단계 3/8] 바로 앞\nRunning 31 tests using 1 worker\n'); chk('U18 바로 앞 단계 3/8 · 남은 시험 31건 = 아님', !has(run(), 'U18'));
  W(lg18, head18 + '[단계 4/8] 같음\nRunning 81 tests using 1 worker\n'); chk('U18 시험 전체 81건 다시(끊길 때 50/81) = 실패', has(run(), 'U18', /세부 진행 처음부터/));
  W(lg18, "── [4/8] E2E\n↻ 작업 재개: 4/8단계 'S5.pipeline' · 이 단계는 처음부터(phase 2: 단계 안 재개 없음) · 끊길 때 단계 4/8 x\n[단계 1/8] 처음\n");
  chk('U18 재개 미지원 표시 단계 = 판정 안 함', !has(run(), 'U18'));
  fs.rmSync(path.join(vibeDir, 'jobs', 'J18'), { recursive: true });
  // U19 단계 실패 뒤 체인 계속 실행(개선안 20261120162317_SELF)
  const wb19 = 'J19:SCP0028'; const t19 = now - 90 * M;
  const cs19 = { type: 'chain.start', runId: 'R19', wb: wb19, screen: 'SCP0028', job: 'J19', ms: t19 - 10 * M, plan: [{ no: 1 }, { no: 2 }, { no: 3 }] };
  const fe19 = { type: 'step.end', runId: 'R19', wb: wb19, screen: 'SCP0028', job: 'J19', no: 2, name: '2. 검사기 보완 준비', status: 'FAIL', stopped: false, ms: t19 };
  EV = [cs19, fe19, { type: 'step.start', runId: 'R19', wb: wb19, no: 3, name: '3. 검증 보완', ms: t19 + 1000 }, { type: 'claude.start', wb: wb19, screen: 'SCP0028', source: 'chain', label: '[3/3] 3. 검증 보완', ms: t19 + 2000 }];
  r = run(); const u19 = r.filter(i => i.uid === 'U19');
  chk('U19 FAIL 뒤 다음 단계 step.start + claude.start = 실패', u19.some(i => i.level === 'fail' && /계속 실행 SCP0028/.test(i.what) && /2건/.test(i.detail)), JSON.stringify(u19));
  EV = [cs19, Object.assign({}, fe19, { stopped: true }), EV[2], EV[3]]; chk('U19 중지(stopped) 실패 = 아님(R14 가 맡음)', !has(run(), 'U19'));
  EV = [cs19, fe19, { type: 'step.start', runId: 'R19', wb: wb19, no: 2, ms: t19 + 1000 }, { type: 'claude.start', wb: 0, screen: '', source: 'orch', ms: t19 + 2000 }];
  chk('U19 같은 단계 번호(보완 회차) · VMO(source orch) 호출 = 아님', !has(run(), 'U19'));
  EV = [Object.assign({}, cs19, { plan: [{ no: 1 }, { no: 2 }, { no: 3, onFail: true }] }), fe19, { type: 'step.start', runId: 'R19', wb: wb19, no: 3, ms: t19 + 1000 }];
  chk('U19 정의상 실패 뒤 실행 단계(onFail) = 아님', !has(run(), 'U19'));
  EV = [cs19, fe19, { type: 'chain.start', runId: 'R19b', wb: wb19, screen: 'SCP0028', ms: t19 + 5 * M }, { type: 'step.start', runId: 'R19b', wb: wb19, no: 1, ms: t19 + 5 * M }, { type: 'proc.start', wb: wb19, ms: t19 + 5 * M + 1000 }];
  chk('U19 다시 실행(새 chain.start) 뒤 기록 = 아님', !has(run(), 'U19'));
  // ② VMW 작업 기록은 끝났는데 체인 스냅샷이 살아 있음
  EV = [cs19, fe19]; const j19 = W('.vibe/jobs/J19/job.json', { id: 'J19', status: 'done', screens: [{ id: 'SCP0028', status: 'fail' }] });
  CH = [{ runId: 'R19', wb: wb19, job: 'J19', screen: 'SCP0028', step: { no: 3 } }];
  chk('U19 VMW 작업 끝 + 체인 살아 있음 = 실패', has(run(), 'U19', /VMW 에 없는 체인 살아 있음/));
  W('.vibe/jobs/J19/job.json', { id: 'J19', status: 'running', screens: [{ id: 'SCP0028', status: 'run' }] }); chk('U19 VMW 실행 중 표시 = 아님', !has(run(), 'U19'));
  CH = []; fs.rmSync(path.dirname(j19), { recursive: true });
  // ③ 그 실패 사건(R1)에 VMO 조치 기록 없음
  EV = [cs19, fe19, { type: 'step.start', runId: 'R19', wb: wb19, no: 3, ms: t19 + 1000 }];
  INC = [{ id: 'I19', rule: 'R1', screen: 'SCP0028', status: 'open', ms: t19 + 500, title: '2. 검사기 보완 준비 실패', evidence: { runId: 'R19' }, actions: [] }];
  r = run(); chk('U19 실패 사건 90분 조치 없음 = 실패(U7 묶음)', r.some(i => i.uid === 'U19' && /자가 보완 없음/.test(i.what) && /U7/.test(i.detail)));
  INC[0].actions = [{ at: '2026-11-20T16:00:00+09:00', by: 'VMO', what: '진단' }]; chk('U19 사건 조치 있음 = 진단 공백 아님', !has(run(), 'U19', /자가 보완 없음/));
  EV = []; INC = [];
  // U21 반영 실패 반복(개선안 20261120172524_SELF)
  //   개선안 20261204121911_INC: 아래 종전 표본(합계 판정)은 orch.u21ByCause false 로 돌림. 원인 부류별 판정 표본은 이 절 끝에 있음
  const hjU21 = path.join(root, 'tools', 'Harness', 'harness.json'); const hjU21a = fs.readFileSync(hjU21, 'utf8'); { const h = JSON.parse(hjU21a); h.orch.u21ByCause = false; fs.writeFileSync(hjU21, JSON.stringify(h)); }
  const at = mn => new Date(now - mn * M).toISOString();
  PROP = [{ id: 'A21', title: '원인 가', history: [{ at: at(120), what: '반영 실패. 게이트 실패' }, { at: at(100), what: '반영 실패 진단: 환경 문제' }] }];
  chk('U21 24시간 반영 실패 1건(진단 기록 제외) = 아님', !has(run(), 'U21'));
  PROP.push({ id: 'B21', title: '원인 나', history: [{ at: at(60), what: '반영 실패 — 검증 실패' }] });
  r = run(); chk('U21 24시간 반영 실패 2건 = 실패', r.some(i => i.uid === 'U21' && i.level === 'fail' && /24시간 2건/.test(i.what)), JSON.stringify(r.filter(i => i.uid === 'U21')));
  chk('U21 제목 다름 = 같은 원인 반복 아님', !has(r, 'U21', /같은 원인/));
  PROP = [{ id: 'C21', title: '원인 다', history: [{ at: at(3 * 24 * 60), what: '반영 실패 exit 1' }, { at: at(30), what: '반영 실패. 반영 도중 VMO 가 다시 시작됨' }] }];
  r = run(); chk('U21 같은 원인 7일 안 2회 + 마지막 24시간 안 = 실패, 24시간 건수 1 = 건수 실패 아님', has(r, 'U21', /같은 원인 반영 실패 2회 원인 다/) && !has(r, 'U21', /24시간/), JSON.stringify(r.filter(i => i.uid === 'U21')));
  PROP[0].history[1].at = at(26 * 60); chk('U21 같은 원인 마지막 실패 24시간 지남 = 아님', !has(run(), 'U21'));
  // 개선안 20261126183411_SELF(단계 7): 준비 확인 줄('반영 실패(준비 확인)')과 지금 준비 확인에서 막힐 안(retarget)의 실패는 세지 않음 · detail 에 원인 부류
  { const sc0 = mods['orch-selfcheck']; mods['orch-selfcheck'] = Object.assign({}, sc0, { preflight: p => (p.id === 'G21' ? { ok: false, kind: 'retarget', why: '대상 파일 없음' } : { ok: true }) });
    PROP = [{ id: 'F21', title: '문장', history: [{ at: at(50), what: '반영 실패. 게이트에서 새로 어긋난 항목 1건: S11 a.js 문장 규칙 위반 늘어남' }] }, { id: 'H21', title: '끊김', history: [{ at: at(40), what: '반영 실패. Claude exit 1 · 대상 파일 1개 복원' }] },
      { id: 'G21', title: '대상 없음', history: [{ at: at(30), what: '반영 실패. 반영 안 됨: 대상 파일 tools/VibeManager/CLAUDE.md 가 저장소에 없어 반영 불가' }] }, { id: 'K21', title: '준비', history: [{ at: at(20), what: '반영 실패(준비 확인): 대상 파일 없음: x. Claude 호출 없음' }] }];
    r = run(); const it = r.find(i => i.uid === 'U21' && /24시간/.test(i.what));
    chk('U21 준비 확인 줄 · 준비 확인에서 막힐 안 = 세지 않음(2건) · 원인 부류(문장 규칙 1, 실행 끊김 1) · 제외 건수', !!it && /24시간 2건/.test(it.what) && /원인 부류 (문장 규칙 1, 실행 끊김 1|실행 끊김 1, 문장 규칙 1)/.test(it.detail) && /준비 확인에서 막힐 안의 실패 1건 제외/.test(it.detail), JSON.stringify(it));
    mods['orch-selfcheck'] = sc0; }
  // 개선안 20261126223020_SELF: 고친 안(supersededBy 끝)이 반영 완료된 실패는 빼고 셈 · 대체 안이 pending 이면 그대로 셈
  PROP = [{ id: 'S1a', status: 'superseded', supersededBy: 'S1b', title: '대체 1', history: [{ at: at(50), what: '반영 실패. 검증 실패' }] }, { id: 'S2a', status: 'superseded', supersededBy: 'S2b', title: '대체 2', history: [{ at: at(45), what: '반영 실패. Claude exit 1' }] },
    { id: 'S1b', status: 'applied', title: '고친 안 1', history: [] }, { id: 'S2b', status: 'superseded', supersededBy: 'S2c', title: '고친 안 2', history: [] }, { id: 'S2c', status: 'applied', title: '고친 안 2 다시', history: [] },
    { id: 'AF1', status: 'apply-failed', title: '실패 안', history: [{ at: at(40), what: '반영 실패. 검증 실패' }] }];
  chk('U21 대체 안 반영 완료 2건 제외 → 24시간 1건 = 건수 실패 아님', !has(run(), 'U21', /24시간/), JSON.stringify(run().filter(i => i.uid === 'U21')));
  PROP[2].status = 'pending'; PROP[4].status = 'pending';
  r = run(); const it3 = r.find(i => i.uid === 'U21' && /24시간/.test(i.what));
  chk('U21 대체 안 미반영 = 그대로 셈(24시간 3건)', !!it3 && /24시간 3건/.test(it3.what), JSON.stringify(it3));
  PROP[2].status = 'applied'; PROP.push({ id: 'AF2', status: 'apply-failed', title: '실패 안 2', history: [{ at: at(30), what: '반영 실패. 검증 실패' }] });
  r = run(); const it4 = r.find(i => i.uid === 'U21' && /24시간/.test(i.what));
  chk('U21 detail 에 고친 안 반영 완료 제외 건수', !!it4 && /24시간 3건/.test(it4.what) && /고친 안 반영 완료 1건 제외/.test(it4.detail), JSON.stringify(it4));
  // 2026-11-27 사건 20261127_104631_R12_ALL: 실패 뒤 같은 안이 반영 완료(applied) = 그 실패는 셈에서 뺌(172039_SELF, 095034_SELF 실례)
  PROP = [{ id: 'P1', status: 'applied', title: '나중에 반영', history: [{ at: at(60), what: '반영 실패. 반영 안 됨: 권한 확인이 .claude/hooks 새 파일 쓰기를 막음' }, { at: at(20), what: '반영 완료(세션 직접 보완)' }] }, { id: 'P2', status: 'applied', title: '끊긴 뒤 반영', history: [{ at: at(50), what: '반영 실패. Claude exit 1' }] }];
  chk('U21 실패 뒤 같은 안 반영 완료 2건 = 건수 실패 아님', !has(run(), 'U21', /24시간/), JSON.stringify(run().filter(i => i.uid === 'U21')));
  PROP[1].status = 'apply-failed'; PROP.push({ id: 'P3', status: 'apply-failed', title: '실패 안', history: [{ at: at(40), what: '반영 실패. 검증 실패' }] });
  r = run(); const it5 = r.find(i => i.uid === 'U21' && /24시간/.test(i.what));
  chk('U21 반영 완료 1건만 빼고 나머지 2건 = 실패, 제외 1건 표시', !!it5 && /24시간 2건/.test(it5.what) && /반영 완료 1건 제외/.test(it5.detail), JSON.stringify(it5));
  // 개선안 20261130090917_SELF: 사람 판단 대기(userHold, 재진단 stop) 안의 실패는 U21 에서 빼고 U11 경고로만 봄. 표본 = 사건 20261126_182210, 20261127_104631
  { const fl = [{ at: at(8 * 60), what: '반영 실패. 검증 실패' }]; const f24 = () => run().filter(i => i.uid === 'U21' && /24시간/.test(i.what));
    PROP = [1, 2, 3, 4, 5].map(n => ({ id: 'Q' + n, status: 'superseded', supersededBy: 'QZ', title: '대체 ' + n, history: fl })).concat([{ id: 'QZ', status: 'applied', title: '고친 안', history: [] }, { id: 'QH', status: 'apply-failed', userHold: true, title: '사람 판단', history: fl }]);
    chk('U21 182210 재현(대체 안 반영 완료 5건, userHold 1건) = 0건', f24().length === 0, JSON.stringify(f24()));
    PROP = ['a', 'b'].map(n => ({ id: 'Q' + n, status: 'applied', title: '반영 ' + n, history: fl })); chk('U21 104631 재현(applied 2건) = 0건', f24().length === 0);
    PROP = ['a', 'b'].map(n => ({ id: 'Q' + n, status: 'apply-failed', userHold: true, title: '사람 판단 ' + n, history: fl })); r = run();
    chk('U21 userHold 2건 = 0건, U11 사람 판단 대기 경고 2건', !r.some(i => i.uid === 'U21') && r.some(i => i.uid === 'U11' && i.level === 'warn' && /사람 판단 대기 2건/.test(i.what)), JSON.stringify(r.filter(i => i.uid === 'U21' || i.uid === 'U11')));
    PROP = ['a', 'b'].map(n => ({ id: 'Q' + n, status: 'apply-failed', title: '실패 ' + n, history: fl })).concat([{ id: 'Qs', status: 'apply-failed', title: '재진단 stop', history: fl, repair: { at: at(7 * 60), decision: 'stop' } }]);
    chk('U21 미처리 2건 = 24시간 2건 실패, 사람 판단 대기 1건 제외 표시', f24().length === 1 && /24시간 2건/.test(f24()[0].what) && /사람 판단 대기 1건 제외/.test(f24()[0].detail), JSON.stringify(f24())); }
  PROP = [{ id: 'D21', title: '원인 라', selfKey: 'S2|t_x.js', history: [{ at: at(50), what: '반영 실패 exit 1' }] }, { id: 'E21', title: '원인 마', incident: 'I_E', history: [{ at: at(50), what: '반영 실패 exit 1' }] }];
  EV = [{ type: 'incident', id: 'I_E', rule: 'R1', screen: 'SCP0028', sig: 'R1|SCP0028|x', ms: now - 70 * M },
    { type: 'incident', id: 'I_D2', rule: 'R12', sig: 'R12|S2|t_x.js', title: 'S2 시험 실패', ms: now - 20 * M },
    { type: 'incident', id: 'I_E2', rule: 'R1', screen: 'SCP0028', sig: 'R1|SCP0028|x', ms: now - 10 * M },
    { type: 'incident', id: 'I_Z', rule: 'R12', sig: 'R12|S2|t_other.js', ms: now - 10 * M }];
  r = run(); const u21 = r.filter(i => i.uid === 'U21' && /다시 올라옴/.test(i.what));
  chk('U21 반영 실패 뒤 같은 key 사건(selfKey · 원 사건 sig) = 실패 2건, 다른 sig·원 사건 자신 = 아님', u21.length === 2 && u21.some(i => /I_D2/.test(i.detail)) && u21.some(i => /I_E2/.test(i.detail)) && !u21.some(i => /I_Z|I_E /.test(i.detail)), JSON.stringify(u21));
  EV = [{ type: 'incident', id: 'I_D0', rule: 'R12', sig: 'R12|S2|t_x.js', ms: now - 80 * M }]; chk('U21 반영 실패 전 사건 = 아님', !has(run(), 'U21', /다시 올라옴/));
  // 개선안 20261120225006_SELF: 반영 실패 21:52 → 반영 완료 23:20 → 다음 날 같은 sig 사건 = 재발 아님(S8 몫)
  PROP = [{ id: 'F21', title: '원인 바', selfKey: 'S2|t_y.js', history: [{ at: at(20 * 60), what: '반영 실패 exit 1' }, { at: at(20 * 60 - 88), what: '반영 완료' }] }];
  EV = [{ type: 'incident', id: 'I_F2', rule: 'R12', sig: 'R12|S2|t_y.js', ms: now - 10 * M }];
  chk('U21 반영 실패 → 반영 완료 → 같은 sig 사건 = recur 0건', run().filter(i => i.uid === 'U21' && /다시 올라옴/.test(i.what)).length === 0);
  PROP[0].history = [PROP[0].history[0]];
  chk('U21 반영 완료 없음 = 종전대로 recur 1건', run().filter(i => i.uid === 'U21' && /다시 올라옴/.test(i.what) && i.key === 'S13|U21|recur|I_F2').length === 1);
  EV = []; PROP = [];
  // 개선안 20261201174148_SELF(사건 20261201_164138_R12_ALL): 나중 실패가 집계에서 빠져 남은 마지막 실패가 이미 올린 실패보다 앞이면 fail 로 다시 올리지 않음(warn)
  { const c24 = () => run().filter(i => i.uid === 'U21' && /24시간/.test(i.what));
    PROP = [{ id: 'A74', status: 'apply-failed', title: '가 74', history: [{ at: at(60), what: '반영 실패. 검증 실패' }] }, { id: 'B74', status: 'apply-failed', title: '나 74', history: [{ at: at(30), what: '반영 실패. 검증 실패' }] }];
    let g = c24(); const kB = `S13|U21|count|B74|${Date.parse(at(30))}`;
    chk('U21 ① 실패 A(60분 전), B(30분 전) = fail, B 기준 key', g.length === 1 && g[0].level === 'fail' && g[0].key === kB, JSON.stringify(g));
    PROP[1].status = 'applied'; PROP.push({ id: 'C74', status: 'apply-failed', title: '다 74', history: [{ at: at(90), what: '반영 실패. 검증 실패' }] });
    g = c24(); chk('U21 ② B 반영 완료, C(90분 전) 추가 건수 2 = warn, fail 0건', g.length === 1 && g[0].level === 'warn' && /이미 올린 실패, 뒤 실패는 처리됨/.test(g[0].detail) && !run().some(i => i.uid === 'U21' && i.level === 'fail'), JSON.stringify(g));
    PROP.push({ id: 'D74', status: 'apply-failed', title: '라 74', history: [{ at: at(5), what: '반영 실패. 검증 실패' }] }); const kD = `S13|U21|count|D74|${Date.parse(at(5))}`;
    g = c24(); chk('U21 ③ 새 실패 D(5분 전) = fail, D 기준 key', g.length === 1 && g[0].level === 'fail' && g[0].key === kD, JSON.stringify(g));
    g = c24(); chk('U21 ④ 같은 상태 다시 점검 = fail 유지(같은 key)', g.length === 1 && g[0].level === 'fail' && g[0].key === kD, JSON.stringify(g)); }
  PROP = [];
  fs.writeFileSync(hjU21, hjU21a);
  // 개선안 20261204121911_INC(L4 원장 20261204035043_VISION): 원인 부류별 판정(u21ByCause 없음 = 켬) · 안내 글, 반영할 수 없는 안(권한 막힘, 사람 작업, 변경 없음, 실행 작업) 제외
  //   표본 = 12-03 07:24 효력 뒤 실제 기록 문구(20261202163134_SELF 권한 막힘 3건, 20261201182200_SELF 재추출만, 20261203020147_SELF 사람이 지움, 20261203024544_SELF 구문 검사만, 안내 글 3건)
  { const c24 = () => run().filter(i => i.uid === 'U21' && /24시간/.test(i.what)); const af = (id, mn, what) => ({ id, status: 'apply-failed', title: 'u21c ' + id, history: [{ at: at(mn), what }] });
    PROP = [af('N1', 300, '반영 실패. 반영 안 됨: Bash 권한 설정이 rm -rf, rm -f 를 승인 필요로 막음. 비대화 세션이라 승인 불가'), af('N2', 200, '반영 실패. 반영 안 됨: 사용자 상시 지시에 따라 바로 삭제를 시도했으나 세션 권한이 저장소 밖 경로 삭제를 막음'),
      af('N3', 100, '반영 실패. 반영 안 됨: rm -r 실행이 권한 설정에 막힘. 메시지: "rm in \'/c/Users/LG/p1_scratch\' needs approval."'), af('N4', 90, '반영 실패. 반영 안 됨: 코드 수정 없이 재추출만 필요한 안이라 applied false, longrun 요청'),
      af('N5', 80, '반영 실패. 반영 안 됨: STOP 2개(B1/STOP, b1_verify/STOP)는 사람이 지우는 대상이라 그대로 둠'), af('N6', 70, '반영 실패. 반영 안 됨: 구문 검사만 하는 안이라 대상 파일 변경 없음'),
      { id: 'N7', status: 'applied', title: '안내', history: [{ at: at(60), what: '반영 실패한 20261203041313_SELF 의 추가 항목 1건 포함됨: changed_outside.md 32줄' }] },
      af('E1', 50, '반영 실패. 결과 JSON 없음 · 대상 파일 2개 복원'), af('G1', 40, '반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_packs.js 실패')];
    let g = c24(); chk('U21 원인 부류별 ① 권한 막힘 3, 변경 없음 2, 사람 작업 1, 안내 글 1 제외 · 실행 끊김 1, 게이트 시험 1 = 부류마다 2건 미만이라 0건', g.length === 0, JSON.stringify(g));
    PROP.push(af('E2', 20, '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 2개 복원'));
    g = c24(); const kE = `S13|U21|실행 끊김|E2|${Date.parse(at(20))}`;
    chk('U21 원인 부류별 ② 실행 끊김 2건 = fail 1건, key 에 부류, 다른 부류 게이트 시험 1 은 따로 올리지 않음, 반영할 수 없는 안 제외 건수 표시', g.length === 1 && g[0].level === 'fail' && g[0].key === kE && /실행 끊김 2건/.test(g[0].what) && /게이트 시험 1/.test(g[0].detail) && /권한 막힘 3/.test(g[0].detail) && /사람 작업 1/.test(g[0].detail), JSON.stringify(g));
    PROP.push(af('G2', 10, '반영 실패. 게이트에서 새로 어긋난 항목 1건: S2 t_job_runner.js 실패'));
    g = c24(); chk('U21 원인 부류별 ③ 게이트 시험 2건 추가 = 부류마다 fail 2건(실행 끊김, 게이트 시험)', g.length === 2 && g.every(i => i.level === 'fail') && g.some(i => /^S13\|U21\|게이트 시험\|G2\|/.test(i.key)) && g.some(i => i.key === kE), JSON.stringify(g));
    PROP.find(p => p.id === 'E2').status = 'applied';
    g = c24(); chk('U21 원인 부류별 ④ 실행 끊김 1건으로 줄어듦 = 게이트 시험만 fail', g.length === 1 && /게이트 시험 2건/.test(g[0].what), JSON.stringify(g));
    PROP = [af('W1', 300, '반영 실패. 반영 안 됨: 권한 확인이 .claude/hooks 새 파일 쓰기를 막음'), af('W2', 200, '반영 실패. 반영 안 됨: rm 실행이 권한 설정에 막힘')];
    chk('U21 원인 부류별 ⑤ 사건 20261204_111313_R12_ALL 재현(권한 막힘만 2건) = 0건', c24().length === 0, JSON.stringify(c24()));
    { const h = JSON.parse(hjU21a); h.orch.u21ByCause = false; fs.writeFileSync(hjU21, JSON.stringify(h)); }
    chk('U21 u21ByCause false = 종전 합계 판정에서도 권한 막힘 2건 제외(0건)', c24().length === 0, JSON.stringify(c24()));
    PROP.push(af('W3', 30, '반영 실패. 검증 실패'), af('W4', 20, '반영 실패. Claude exit 1'));
    g = c24(); chk('U21 u21ByCause false = 종전 합계 판정(검증 1, 실행 끊김 1 → 24시간 2건, count key)', g.length === 1 && /24시간 2건/.test(g[0].what) && /^S13\|U21\|count\|W4\|/.test(g[0].key) && /반영할 수 없는 안 권한 막힘 2건 제외/.test(g[0].detail), JSON.stringify(g));
    // 개선안 20261205142214_INC: 안내 글만 있는 안 = 실패 0건, lastFailMs = 등록 시각. 실제 반영 실패 줄 = 1건. 준비 확인 실패 줄은 실패 시각에 셈(BATCH JOB 재시도 판정이 씀)
    { const ps = require(path.join(dir, 'orch-propstate')); const note = (id, mn) => ({ id, status: 'pending', ms: now - 200 * M, title: '안내 ' + id, history: [{ at: at(mn), what: '반영 실패한 A 의 추가 항목 1건 포함됨: x' }] });
      const cnt = () => { const i = run().find(v => v.uid === 'U21' && /24시간/.test(v.what)); return i ? Number((i.what.match(/24시간 (\d+)건/) || [])[1]) : 0; };
      PROP = [note('T1', 30), note('T2', 20)]; chk('U21 안내 글만 있는 pending 안 2건 = 실패 0건', cnt() === 0 && !has(run(), 'U21'), JSON.stringify(run().filter(i => i.uid === 'U21')));
      const u = { id: 'U21', params: { countMin: 1 } }; const one = a => uc.DETECTORS.applyFailRepeat(u, { now, cfg: { u21ByCause: false }, proposals: a, events: [], incidents: [], state: {} }).filter(i => /24시간/.test(i.what)).map(i => i.what).join();
      chk('U21 기준 1건: 안내 글만 = 0건, \'반영 실패. 검증 실패\' = 1건', one([note('T1', 30)]) === '' && /24시간 1건/.test(one([note('T1', 30), af('T3', 10, '반영 실패. 검증 실패')])), one([note('T1', 30), af('T3', 10, '반영 실패. 검증 실패')]));
      chk('안내 글만 = lastFailMs 는 등록 시각', ps.lastFailMs(note('T1', 30)) === now - 200 * M, String(ps.lastFailMs(note('T1', 30))));
      chk('isFailLine: 안내 글(옛, 새 문구), 진단 = 아님 · 반영 실패, 준비 확인 = 실패', typeof ps.isFailLine === 'function' && ['반영 실패한 A 의 추가 항목 1건 포함됨: x', '추가 항목 1건 포함됨(반영 실패한 A 에서): x', '반영 실패 진단: 환경 문제', ''].every(w => !ps.isFailLine(w)) && ['반영 실패. 검증 실패', '반영 실패 exit 1', '반영 실패(준비 확인): 대상 파일 없음: x'].every(w => ps.isFailLine(w))); }
    fs.writeFileSync(hjU21, hjU21a); }
  PROP = [];
  // U22프롬프트 직렬화 실패(개선안 20261120172524_SELF_2): 세션 기록 type user 줄 첫머리 '[object Object]' = 실패 · 따옴표 인용, 학습 줄, tool_result, 24시간 지남 = 아님
  const f22 = path.join(sess, 'u22.jsonl'); const W22 = rows => fs.writeFileSync(f22, rows.map(v => JSON.stringify(v)).join('\n'));
  W22([{ type: 'user', entrypoint: 'sdk-cli', timestamp: new Date(now - 30 * M).toISOString(), message: { content: '개선안 제목 \'[object Object],[object Object]\' · 근거 "[object Object]"\n1. (2026-11-20T17:01) [object Object],[object Object]' } },
    { type: 'user', timestamp: new Date(now - 20 * M).toISOString(), message: { content: [{ type: 'tool_result', content: '[object Object],[object Object]' }] } }]);
  chk('U22 따옴표 인용 · 학습 줄 · tool_result = 아님', !has(run(), 'U22'));
  W22([{ type: 'user', entrypoint: 'claude-vscode', timestamp: new Date(now - 10 * M).toISOString(), message: { content: '[object Object],[object Object]' } },
    { type: 'user', entrypoint: 'sdk-cli', timestamp: new Date(now - 5 * M).toISOString(), message: { content: [{ type: 'text', text: '  [object Object]' }, { type: 'image' }] } },
    { type: 'user', entrypoint: 'sdk-cli', timestamp: new Date(now - 26 * 60 * M).toISOString(), message: { content: '[object Object]' } }]);
  r = run(); const u22 = r.filter(i => i.uid === 'U22');
  chk('U22 문자열 · text 블록 첫머리 = 실패 2건, 26시간 전 = 아님', u22.length === 2 && u22.every(i => i.level === 'fail' && /object Object/.test(i.what)) && u22.some(i => /claude-vscode/.test(i.detail)), JSON.stringify(u22));
  // 2026-11-26 S-Z: 파일별 읽은 위치 기억 = 뒤에 붙은 줄만 읽어도 결과 같음 · 덮어쓰기는 처음부터 · 줄 중간까지 쓴 마지막 줄은 다음에 다시 읽음
  { const L = o => JSON.stringify(o); const base = [{ type: 'user', entrypoint: 'claude-vscode', timestamp: new Date(now - 10 * M).toISOString(), message: { content: '[object Object],[object Object]' } }];
    fs.writeFileSync(f22, base.map(L).join('\n') + '\n'); const a1 = run().filter(i => i.uid === 'U22').length;
    const add = L({ type: 'user', entrypoint: 'sdk-cli', timestamp: new Date(now - 4 * M).toISOString(), message: { content: '[object Object]' } });
    fs.appendFileSync(f22, add.slice(0, 40)); const a2 = run().filter(i => i.uid === 'U22').length; // 줄 중간까지
    fs.appendFileSync(f22, add.slice(40) + '\n'); const a3 = run().filter(i => i.uid === 'U22').length; // 줄 끝
    fs.writeFileSync(f22, L({ type: 'user', timestamp: new Date(now - 3 * M).toISOString(), message: { content: '평문' } }) + '\n'); const a4 = run().filter(i => i.uid === 'U22').length; // 덮어쓰기(작아짐)
    chk('U22 읽은 위치 기억: 1건 → 줄 중간 1건 → 줄 끝 2건 → 덮어쓰기 0건', a1 === 1 && a2 === 1 && a3 === 2 && a4 === 0, JSON.stringify([a1, a2, a3, a4])); }
  fs.rmSync(f22);
  // U23 VMW 재개 뒤 WORKBENCH 진행 표시(개선안 20261120193704_SELF): 진행 기록 5분 멈춤 + 작업 로그 늘어남 = 실패 · WORKBENCH 보고 없음, 보고에 runId 없음 = 실패
  const rid23 = 'SCP0028_1795169872066'; const t23 = now - 10 * M; const cp23 = '.vibe/orch/chain_progress/SCP0028_1795169872066.json'; const lg23 = '.vibe/jobs/J23/SCP0028.log';
  const rec23 = x2 => W(cp23, Object.assign({ runId: rid23, screen: 'SCP0028', chainId: 'checklist', wb: 'J23:SCP0028', job: 'J23', t0: t23, steps: 6, cur: 0, updatedMs: t23 + 1000, resumedFrom: 'SCP0028_1795154296871', sub: { prog: '단계 6/8 차등 검증 · 세부 2/7 gen_param_map.py' } }, x2 || {}));
  const ageWb = mn => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); s.wbResume[rid23].since = now - mn * M; fs.writeFileSync(stF, JSON.stringify(s)); };
  rec23(); W(lg23, 'a\n'); EV = [{ type: 'chain.start', runId: rid23, job: 'J23', screen: 'SCP0028', wb: 'J23:SCP0028', ms: t23 }];
  r = run(); let u23 = r.filter(i => i.uid === 'U23');
  chk('U23 첫 점검 = 멈춤 기준만 · WORKBENCH 보고 없음 = 실패', !u23.some(i => /멈춤/.test(i.what)) && u23.some(i => i.level === 'fail' && /보고 없음 SCP0028/.test(i.what)), JSON.stringify(u23));
  ageWb(6); W(lg23, 'a\n'.repeat(3000));
  u23 = run().filter(i => i.uid === 'U23');
  chk('U23 진행 기록 6분 그대로 + 작업 로그 늘어남 = 실패', u23.some(i => i.level === 'fail' && /재개 진행 기록 멈춤 SCP0028/.test(i.what) && /J23\/SCP0028\.log/.test(i.detail) && /세부 2\/7/.test(i.detail)), JSON.stringify(u23));
  ageWb(6); chk('U23 작업 로그 그대로 = 멈춤 아님', !has(run(), 'U23', /멈춤/));
  ageWb(6); W(lg23, 'b\n'.repeat(4000)); rec23({ updatedMs: now - 30000, sub: { prog: '단계 6/8 · 세부 3/7' } });
  chk('U23 진행 기록 갱신(cur, sub.prog, updatedMs 바뀜) = 멈춤 아님', !has(run(), 'U23', /멈춤/));
  chk('noteUi wb 보고 기록(형식 아닌 runId 제외)', (uc.noteUi({ tab: 'wb', received: 2, runIds: ['SSP0014_1795169000000', 'x'] }) || {}).runs === 1);
  chk('U23 보고에 재개 runId 없음 = 실패', has(run(), 'U23', /WORKBENCH 에 재개 진행 없음 SCP0028/));
  uc.noteUi({ tab: 'wb', received: 2, runIds: ['SSP0014_1795169000000', rid23] }); chk('U23 보고에 재개 runId 있음 = 표시 실패 아님', !has(run(), 'U23', /WORKBENCH/));
  fs.rmSync(ucF); EV[0].ms = now - 1 * M; rec23({ t0: now - 1 * M });
  chk('U23 재개 1분(2분 안) = 판정 안 함', !has(run(), 'U23'));
  EV[0].ms = t23; rec23({ resumedFrom: '' }); chk('U23 재개 아닌 기록(resumedFrom 없음) = 대상 아님', !has(run(), 'U23'));
  rec23({ interruptedAt: new Date(now - 2 * M).toISOString() }); chk('U23 끊긴 기록(interruptedAt) = 대상 아님', !has(run(), 'U23'));
  fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true }); fs.rmSync(path.join(vibeDir, 'jobs', 'J23'), { recursive: true }); EV = [];
  { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); s.resumeRun = {}; fs.writeFileSync(stF, JSON.stringify(s)); }
  // U24 미검증 해소 단계 뒤 처리 대상 남음(개선안 20261121001845_SELF): 2026-11-20 SCP0028 기록 재현(시각은 지금 기준으로 옮김)
  const iso = mn => { const d = new Date(now - mn * M); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  const loc = mn => iso(mn).replace('T', ' ');
  const h24 = '.vibe/history/SCP0028/'; const v24 = 'Doc/verify/SCP0028/';
  const meta24 = (n, o) => W(`${h24}${n}/meta.json`, Object.assign({ id: 'SCP0028', job: 'J24' }, o));
  meta24('a_chain_checklist', { task: 'chain_checklist', start: iso(180), end: null });
  meta24('b_S8.checklistRun', { task: 'S8.checklistRun', start: iso(179), end: iso(115) });
  meta24('c_claude', { task: 'claude', label: '[3/3] 3. 검증 보완 (미검증 처리 대상 → 검사엔진 신설·보완)', start: iso(115), end: iso(91) });
  meta24('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(90), end: iso(10) });
  W(`${v24}unverified_history.csv`, `﻿at,round,before,after,actionable,human,aggregate,rerun_rules,rerun_rc\n${loc(115)},1,30,30,13,0,22,,\n${loc(92)},2,30,30,13,0,22,,\n${loc(10)},3,12,12,4,4,6,,\n`);
  W(`${v24}run_verify.result.json`, { started: loc(90), summary: { rows: 1886, PASS: 1006, '미검증': 12 }, issues: [{ class: 'H6' }, { class: 'H6' }, { class: 'F5' }] });
  W(`${v24}unverified_triage.json`, { at: loc(9), actionable: 4, after: { by_class: { 'AS-IS시간초과': 4, '검사기공백': 2, '집계': 6 } } });
  r = run(); let u24 = r.filter(i => i.uid === 'U24');
  chk('U24 해소 뒤 재측정 미검증 12 · 처리 대상 4 = 실패(해소 전 30 · 단계 3/3 표시)', u24.length === 1 && u24[0].level === 'fail' && /SCP0028/.test(u24[0].what) && /해소 전 미검증 30\(처리 대상 13/.test(u24[0].detail) && /단계 3\/3/.test(u24[0].detail) && /미검증 12 · 처리 대상\(unverified_triage\.json actionable\) 4/.test(u24[0].detail) && u24[0].key === 'S13|U24|SCP0028|c_claude', JSON.stringify(u24));
  W(`${v24}unverified_triage.json`, { at: loc(9), actionable: 0 }); chk('U24 남은 미검증이 처리 대상 아님(actionable 0) = 아님', !has(run(), 'U24'));
  W(`${v24}unverified_triage.json`, { at: loc(9), actionable: 4 });
  W(`${v24}run_verify.result.json`, { started: loc(90), summary: { '미검증': 0 } }); chk('U24 재측정 미검증 0 = 아님', !has(run(), 'U24'));
  W(`${v24}run_verify.result.json`, { started: loc(179), summary: { '미검증': 30 } }); W(`${v24}unverified_triage.json`, { at: loc(115), actionable: 13 });
  chk('U24 해소 단계 전 측정(1차)만 있음 = 판정 안 함', !has(run(), 'U24'));
  W(`${v24}run_verify.result.json`, { started: loc(90), summary: { '미검증': 12 } }); W(`${v24}unverified_triage.json`, { at: loc(95), actionable: 13 });
  chk('U24 분류가 재측정 전 것(triage at < started) = 판정 안 함', !has(run(), 'U24'));
  W(`${v24}unverified_triage.json`, { at: loc(9), actionable: 4 }); meta24('c_claude', { task: 'claude', label: '[2/3] 화면 보완', start: iso(115), end: iso(91) });
  chk('U24 해소 단계 아닌 Claude 단계 = 판정 안 함', !has(run(), 'U24'));
  meta24('c_claude', { task: 'claude', label: '[3/3] 3. 검증 보완', start: iso(115), end: iso(91) }); meta24('a_chain_checklist', { task: 'chain_checklist', start: iso(26 * 60), end: null });
  chk('U24 체인 시작 24시간 지남 = 판정 안 함', !has(run(), 'U24'));
  fs.rmSync(path.join(vibeDir, 'history'), { recursive: true }); fs.rmSync(path.join(root, 'Doc', 'verify', 'SCP0028'), { recursive: true });
  // U25 부분 재측정이 1차보다 오래 걸림(개선안 20261121001846_SELF): 2026-11-20 SCP0028 기록 재현(1차 66분, 부분 재측정 81분 · 시각은 지금 기준으로 옮김)
  const meta25 = (n, o) => W(`${h24}${n}/meta.json`, Object.assign({ id: 'SCP0028', job: 'J25' }, o));
  meta25('a_chain_checklist', { task: 'chain_checklist', start: iso(200), end: null });
  meta25('b_S8.checklistRun', { task: 'S8.checklistRun', start: iso(199), end: iso(133) });
  meta25('c_claude', { task: 'claude', label: '[3/6] 3. 검증 보완', start: iso(133), end: iso(110) });
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: iso(24) });
  W(`${v24}run_timing.json`, [{ run_at: loc(199), wall_min: 65.8, stage_min: { pre: 1.5, eg: 9.1, diff: 10.3, post: 13.3 } }, { run_at: loc(105), wall_min: 81.3, stage_min: { pre: 1.7, e2e: 47.1, eg: 9.2, diff: 11.0, post: 8.3 }, top: [{ stage: 'e2e', tool: 'playwright', min: 43.9 }] }]);
  W(`${v24}delta_scope.json`, { at: loc(105), mode: 'partial', rules: ['A1', 'H6'], stages: ['diff', 'eg', 'suite'], rows_in: 789, rows_keep: 1097 });
  W(`${v24}run_verify.result.json`, { started: loc(105), ts: iso(24) });
  r = run(); let u25 = r.filter(i => i.uid === 'U25');
  chk('U25 부분 재측정 81분 ≥ 1차 66분 · 대상 행 789/1886 = 실패(e2e 0→47.1분 사유 표시)', u25.length === 1 && u25[0].level === 'fail' && /SCP0028 81분 ≥ 66분/.test(u25[0].what) && /대상 행 789\/1886/.test(u25[0].detail) && /범위 축소가 측정 시간에 적용 안 됨/.test(u25[0].detail) && /e2e 0→47\.1분/.test(u25[0].detail) && u25[0].key === 'S13|U25|SCP0028|d_S8.checklistDelta', JSON.stringify(u25));
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: iso(85) });
  chk('U25 부분 재측정 20분 < 1차 66분 = 아님', !has(run(), 'U25'));
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: iso(24) });
  W(`${v24}delta_scope.json`, { at: loc(105), mode: 'full', rows_in: 1886, rows_keep: 0 }); chk('U25 delta_scope mode full(전체 재측정) = 판정 안 함', !has(run(), 'U25'));
  W(`${v24}delta_scope.json`, { at: loc(3), mode: 'partial', rows_in: 10, rows_keep: 1876 });
  r = run(); chk('U25 delta_scope 시각이 다른 실행 것 = 실패, 행 수 기록 없음 표시', r.some(i => i.uid === 'U25' && /대상 행 수 기록 없음/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U25')));
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: null }); chk('U25 부분 재측정 진행 중(end 없음) = 판정 안 함', !has(run(), 'U25'));
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: iso(24), job: 'JX' }); chk('U25 다른 job 의 부분 재측정 = 판정 안 함', !has(run(), 'U25'));
  meta25('d_S8.checklistDelta', { task: 'S8.checklistDelta', start: iso(105), end: iso(24) }); meta25('a_chain_checklist', { task: 'chain_checklist', start: iso(26 * 60), end: null });
  chk('U25 체인 시작 24시간 지남 = 판정 안 함', !has(run(), 'U25'));
  fs.rmSync(path.join(vibeDir, 'history'), { recursive: true }); fs.rmSync(path.join(root, 'Doc', 'verify', 'SCP0028'), { recursive: true });
  // U30 미검증 해소 없이 재측정 되풀이(개선안 20261125031023_SELF): 측정 2회 사이 해소 단계 없음, 처리 행 0건, 건수 줄지 않음
  { const meta30 = (n, o) => W(`${h24}${n}/meta.json`, Object.assign({ id: 'SCP0028', job: 'J30' }, o)); const hdr = '﻿at,round,before,after,actionable,human,aggregate,rerun_rules,rerun_rc\n';
    const u30 = () => run().filter(i => i.uid === 'U30');
    meta30('a_chain_checklist', { task: 'chain_checklist', start: iso(300), end: null });
    meta30('b_S8.checklistRun', { task: 'S8.checklistRun', start: iso(299), end: iso(240) });
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', start: iso(200), end: iso(150) });
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(149)},1,80,80,23,0,57,,\n`);
    let r30 = u30(); chk('U30 측정 2회 사이 해소 단계 없음 + 미검증 80 → 80 = 실패', r30.length === 1 && r30[0].level === 'fail' && /SCP0028 미검증 80 → 80/.test(r30[0].what) && /해소 단계 기록 없음/.test(r30[0].detail) && r30[0].key === 'S13|U30|SCP0028|d_S8.checklistRun', JSON.stringify(r30));
    // 11-27 실례(S13|U30|SCP0005|20261127_123923_S8.checklistRun): 2번째 S8.checklistRun 이 note '--docs'(문서 1판) = 측정 아님 = 판정 안 함
    meta30('b_S8.checklistRun', { task: 'S8.checklistRun', note: 'checklist_run.py SCP0028 --no-docs', start: iso(299), end: iso(240) });
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', note: 'checklist_run.py SCP0028 --docs', start: iso(200), end: iso(150) });
    chk('U30 2번째 단계 note --docs(문서 1판) = 측정 1회 = 판정 안 함', u30().length === 0, JSON.stringify(u30()));
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', args: ['SCP0028', '--docs'], start: iso(200), end: iso(150) });
    chk('U30 2번째 단계 args --docs = 판정 안 함', u30().length === 0);
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', note: 'checklist_run.py SCP0028 --no-docs', start: iso(200), end: iso(150) });
    r30 = u30(); chk('U30 2번째 단계 note --no-docs(측정) = 종전대로 실패', r30.length === 1 && r30[0].key === 'S13|U30|SCP0028|d_S8.checklistRun', JSON.stringify(r30));
    meta30('b_S8.checklistRun', { task: 'S8.checklistRun', start: iso(299), end: iso(240) });
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', start: iso(200), end: iso(150) });
    meta30('c_claude', { task: 'claude', label: '[4/4] 4. 미검증 보완 (열린 행 → 원인 · 검사기 수정)', start: iso(238), end: iso(210) });
    chk('U30 두 측정 사이 해소 단계 있음(처리 행 기록 없음) = 아님', u30().length === 0);
    meta30('c_claude', { task: 'claude', label: '[4/4] 4. 미검증 보완', start: iso(238), end: iso(210), processed: 0 });
    r30 = u30(); chk('U30 해소 단계 처리 행 0건(meta processed 0) = 실패', r30.length === 1 && /처리 행 0건/.test(r30[0].detail) && /c_claude/.test(r30[0].detail), JSON.stringify(r30));
    meta30('c_claude', { task: 'claude', label: '[4/4] 4. 미검증 보완', start: iso(238), end: iso(210) });
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(220)},2,80,80,23,0,57,,\n${loc(149)},1,80,80,23,0,57,,\n`);
    chk('U30 해소 단계 안 unverified_history 줄 before = after(처리 0) = 실패', u30().some(i => /처리 행 0건/.test(i.detail)));
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(220)},2,80,70,13,0,57,,\n${loc(149)},1,80,80,23,0,57,,\n`);
    chk('U30 해소 단계 안 줄 80 → 70 처리 = 아님', u30().length === 0);
    fs.rmSync(path.join(root, h24, 'c_claude'), { recursive: true });
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(149)},1,60,60,10,0,50,,\n`);
    chk('U30 해소 없어도 미검증 80 → 60 줄어듦 = 아님', u30().length === 0);
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(149)},1,60,60,10,0,50,,\n`);
    W(`${v24}run_verify.result.json`, { started: loc(200), ts: iso(150), summary: { '미검증': 85 } }); W(`${v24}unverified_triage.json`, { at: loc(149), actionable: 25 });
    r30 = u30(); chk('U30 재측정 건수 = run_verify.result.json summary.미검증 85 우선 · 처리 대상 25 표시 = 실패', r30.length === 1 && /80 → 85/.test(r30[0].what) && /run_verify\.result\.json/.test(r30[0].detail) && /actionable\) 25/.test(r30[0].detail), JSON.stringify(r30));
    fs.rmSync(path.join(root, v24, 'run_verify.result.json')); fs.rmSync(path.join(root, v24, 'unverified_triage.json'));
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(149)},1,80,80,23,0,57,,\n`);
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', start: iso(200), end: iso(150), job: 'JX' }); chk('U30 다른 job 의 측정 = 측정 1회 = 판정 안 함', u30().length === 0);
    meta30('d_S8.checklistRun', { task: 'S8.checklistRun', start: iso(200), end: iso(150) }); fs.rmSync(path.join(root, v24, 'unverified_history.csv'));
    chk('U30 건수 기록 없음 = 판정 안 함', u30().length === 0);
    W(`${v24}unverified_history.csv`, `${hdr}${loc(239)},1,80,80,23,0,57,,\n${loc(149)},1,80,80,23,0,57,,\n`); meta30('a_chain_checklist', { task: 'chain_checklist', start: iso(26 * 60), end: null });
    chk('U30 체인 시작 24시간 지남 = 판정 안 함', u30().length === 0);
    const L30 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')); const it30 = (L30.items || []).find(u => u.id === 'U30');
    chk('원장 U30 remeasureWithoutResolve active · DETECTORS 에 있음', !!it30 && it30.detector === 'remeasureWithoutResolve' && it30.status === 'active' && typeof uc.DETECTORS.remeasureWithoutResolve === 'function');
    fs.rmSync(path.join(vibeDir, 'history'), { recursive: true }); fs.rmSync(path.join(root, 'Doc', 'verify', 'SCP0028'), { recursive: true }); }
  // U27 AI 주간 한도 값 오래됨(개선안 20261124230634_SELF): .vibe/orch/ai_usage_state.json lastTry, lastOk, err, nextMs · 주기 = nextMs - lastTry · 기준 min(주기 x 2, 20분)
  const aiF = '.vibe/orch/ai_usage_state.json'; const ai = o => W(aiF, Object.assign({ pid: process.pid }, o));
  chk('U27 기록 파일 없음 = 경고(판정 못 함), 실패 아님', run().some(i => i.uid === 'U27' && i.level === 'warn') && !run().some(i => i.uid === 'U27' && i.level === 'fail'));
  ai({ lastTry: now - 3 * M, lastOk: now - 3 * M + 400, err: '', nextMs: now + 7 * M });
  chk('U27 3분 전 정상 조회 · 주기 10분 = 아님', !has(run(), 'U27'));
  ai({ lastTry: now - 25 * M, lastOk: now - 25 * M + 400, err: '', nextMs: now - 15 * M });
  r = run(); chk('U27 25분 전 정상 조회(기준 20분) = 실패', r.some(i => i.uid === 'U27' && i.level === 'fail' && /값 오래됨 25분/.test(i.what) && /기준 20분/.test(i.detail) && i.key === 'S13|U27|aiUsage|stale'), JSON.stringify(r.filter(i => i.uid === 'U27')));
  ai({ lastTry: now - 7 * M, lastOk: now - 7 * M + 400, err: '', nextMs: now - 4 * M });
  r = run(); chk('U27 주기 3분 · 7분 전 정상 조회(기준 6분) = 실패', r.some(i => i.uid === 'U27' && i.level === 'fail' && /기준 6분/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U27')));
  ai({ lastTry: now - 2 * M, lastOk: now - 12 * M, err: 'HTTP 429', nextMs: now + 8 * M });
  r = run(); chk('U27 lastTry > lastOk + err 있음 = 실패(마지막 조회 실패)', r.some(i => i.uid === 'U27' && i.level === 'fail' && /마지막 조회 실패/.test(i.what) && /HTTP 429/.test(i.detail) && i.key === 'S13|U27|aiUsage|err'), JSON.stringify(r.filter(i => i.uid === 'U27')));
  ai({ lastTry: now - 2 * M, lastOk: now - 12 * M, err: '', nextMs: now + 8 * M });
  chk('U27 lastTry > lastOk 이지만 err 빔 · 12분(기준 20분 안) = 아님', !has(run(), 'U27'));
  // 2026-11-28 개선안 20261128055551_SELF: 토큰 만료 = 경고 1건(key token), fail 없음 · HTTP 429 + 25분 오래됨 = fail 유지
  ai({ lastTry: now - 1 * M, lastOk: now - 25 * M, err: '로그인 토큰 만료(Claude Code 를 쓰면 갱신)', nextMs: now + 9 * M });
  r = run(); chk('U27 토큰 만료 + 25분 오래됨 = 경고 1건, 실패 없음', r.filter(i => i.uid === 'U27').length === 1 && r.some(i => i.uid === 'U27' && i.level === 'warn' && i.key === 'S13|U27|aiUsage|token' && /로그인 토큰 만료/.test(i.what)) && !r.some(i => i.uid === 'U27' && i.level === 'fail'), JSON.stringify(r.filter(i => i.uid === 'U27')));
  ai({ lastTry: now - 1 * M, lastOk: now - 25 * M, err: 'HTTP 429', nextMs: now + 9 * M });
  r = run(); chk('U27 HTTP 429 + 25분 오래됨 = 실패 유지', r.some(i => i.uid === 'U27' && i.level === 'fail' && i.key === 'S13|U27|aiUsage|stale' && /HTTP 429/.test(i.detail)) && !r.some(i => i.uid === 'U27' && i.key === 'S13|U27|aiUsage|token'), JSON.stringify(r.filter(i => i.uid === 'U27')));
  // 2026-12-12 개선안 20261211192853_INC: 연결 일시 오류 + 마지막 정상 조회가 기준 안 = 경고(key net) · 기준 넘음 = stale 실패 유지 · HTTP 429 = err 실패 유지
  { const u27 = () => run().filter(i => i.uid === 'U27'); const net = (i) => i.level === 'warn' && i.key === 'S13|U27|aiUsage|net';
    for (const e of ['사용량 조회 실패: read ECONNRESET', '사용량 조회 실패: ECONNABORTED', '사용량 조회 실패: ETIMEDOUT', '사용량 조회 시간 초과(15초)']) {
      ai({ lastTry: now - 1 * M, lastOk: now - 10 * M, err: e, nextMs: now + 9 * M });
      r = u27(); chk(`U27 10분 전 정상 조회 + ${e} = 경고 1건, 실패 없음`, r.length === 1 && net(r[0]), JSON.stringify(r)); }
    ai({ lastTry: now - 1 * M, lastOk: now - 25 * M, err: '사용량 조회 실패: read ECONNRESET', nextMs: now + 9 * M });
    r = u27(); chk('U27 25분 전 정상 조회 + ECONNRESET = 오래됨 실패 유지', r.length === 1 && r[0].level === 'fail' && r[0].key === 'S13|U27|aiUsage|stale', JSON.stringify(r));
    ai({ lastTry: now - 1 * M, lastOk: now - 12 * M, err: '사용량 조회 HTTP 429', nextMs: now + 9 * M });
    r = u27(); chk('U27 12분 전 정상 조회 + HTTP 429 = 마지막 조회 실패 유지', r.length === 1 && r[0].level === 'fail' && r[0].key === 'S13|U27|aiUsage|err', JSON.stringify(r)); }
  ai({ lastTry: now - 60 * M, lastOk: now - 60 * M, err: '', nextMs: now - 50 * M, pid: 2147483646 });
  chk('U27 기록한 프로세스 없음(VS Code 꺼짐) = 판정 안 함', !has(run(), 'U27'));
  // 2026-11-27 S-Y: 감시 자신이 20분(selfLightMin 10 x 2) 넘게 돌지 않음(PC 절전) = 이번 회차 판정 안 함, 다음 회차부터 판정. 근거 사건 20261126_214226_R12_ALL
  { const stF = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const setSeen = ms => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); s.u27Seen = ms; fs.writeFileSync(stF, JSON.stringify(s)); };
    ai({ lastTry: now - 37 * M, lastOk: now - 37 * M + 400, err: '', nextMs: now - 27 * M });
    setSeen(Date.now() - 37 * M); chk('U27 점검 37분 공백 뒤 첫 회차(절전에서 깨어남) = 판정 안 함', !has(run(), 'U27'));
    chk('U27 바로 다음 회차 = 오래됨 실패', run().some(i => i.uid === 'U27' && /값 오래됨 37분/.test(i.what)));
    setSeen(Date.now() - 15 * M); chk('U27 점검 15분 공백(20분 안) = 그대로 판정', run().some(i => i.uid === 'U27' && /값 오래됨/.test(i.what))); }
  { const L27 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')); const u27 = (L27.items || []).find(u => u.id === 'U27'); chk('원장 U27 aiUsageStale active · DETECTORS 에 있음', !!u27 && u27.detector === 'aiUsageStale' && u27.status === 'active' && typeof uc.DETECTORS.aiUsageStale === 'function'); }
  fs.rmSync(path.join(root, aiF));
  // U29 AS-IS 실측 로그인 계정 오류(개선안 20261124230634_SELF_2): Doc/asislive/<ID>/latest.json → run.json user_id, main.user, main.menu_count · 기준 harness.json asisLiveUser(없으면 계정 비교 안 함)
  const t29 = ms => { const d = new Date(ms); const p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.000`; };
  const live = (sid, rn, runObj, ageMin, status) => { W(`Doc/asislive/${sid}/latest.json`, { id: sid, run_dir: `Doc/asislive/${sid}/${rn}`, status: status || 'OK', at: t29(now - ageMin * M) }); W(`Doc/asislive/${sid}/${rn}/run.json`, runObj); };
  const okUser = { user_id: 'jaeuk.shin', prev_user_id: 'jaeuk.shin', main: { title: 'SCM DEV ', user: 'DEV ENV : Login : 신재욱 [업무혁신.SCM PI.공급/생산SCM PI팀]', menu_count: 273 }, status: 'OK', why: '' };
  live('SCP0005', 'run_20261126_022600', okUser, 30);
  chk('U29 기준 계정 jaeuk.shin · 메뉴 273개 = 아님', !has(run(), 'U29'));
  live('DMF0082', 'run_20261124_184500', { user_id: 'WJDF', prev_user_id: 'WJDF', main: { title: 'SCM DEV ', user: 'DEV ENV : Login : Guest', menu_count: 5 }, status: 'FAIL', why: '로그인 계정 WJDF = AS-IS Guest(메뉴 5개, 기준 50개 이상)' }, 20, 'FAIL');
  // 개선안 20261217230659_SELF: harness.json asisLiveUser 가 없으면 계정 비교 건너뜀(종전 기본값 jaeuk.shin 없앰). Guest, 메뉴 수 판정은 그대로
  r = run(); { const f = r.filter(i => i.uid === 'U29'); chk('U29 asisLiveUser 없음 · 11-24 18:45 재현(WJDF · Guest · 메뉴 5개) = 실패 1건, 계정 비교 문구 없음', f.length === 1 && f[0].level === 'fail' && /DMF0082/.test(f[0].what) && !/≠/.test(f[0].detail) && /Guest/.test(f[0].detail) && /메뉴 5개\(기준 50개 이상\)/.test(f[0].detail) && f[0].key === 'S13|U29|DMF0082|run_20261124_184500', JSON.stringify(f)); }
  W('tools/Harness/harness.json', { asisLiveUser: 'jaeuk.shin', orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } });
  r = run(); { const f = r.filter(i => i.uid === 'U29'); chk('U29 asisLiveUser jaeuk.shin 지정 · 11-24 18:45 재현 = 실패 1건(DMF0082, 계정 다름 포함, SCP0005 제외)', f.length === 1 && /DMF0082/.test(f[0].what) && /WJDF ≠ harness.json asisLiveUser jaeuk.shin/.test(f[0].detail), JSON.stringify(f)); }
  W('tools/Harness/harness.json', { orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } });
  live('DMF0082', 'run_20261124_185000', Object.assign({}, okUser, { main: Object.assign({}, okUser.main, { menu_count: 12 }) }), 15, 'FAIL');
  r = run(); chk('U29 기준 계정이지만 메뉴 12개 = 실패(권한 부족)', r.some(i => i.uid === 'U29' && i.level === 'fail' && /메뉴 12개/.test(i.detail) && !/≠/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U29')));
  live('DMF0082', 'run_20261124_185751', okUser, 10);
  chk('U29 같은 화면 재실측 정상(latest 갱신) = 아님', !has(run(), 'U29'));
  live('DMF0082', 'run_20261124_190000', { status: 'ERROR', why: '호스트 기동 실패' }, 5, 'ERROR');
  chk('U29 로그인 전 실패(user_id 없음) = 판정 안 함', !has(run(), 'U29'));
  live('DMF0082', 'run_20261122_184500', { user_id: 'WJDF', main: { user: 'DEV ENV : Login : Guest', menu_count: 5 } }, 25 * 60, 'FAIL');
  chk('U29 25시간 전 실측 = 판정 안 함', !has(run(), 'U29'));
  W('tools/Harness/harness.json', { asisLiveUser: 'WJDF', orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } });
  r = run(); chk('U29 harness.json asisLiveUser WJDF 지정 · 실측 jaeuk.shin = 실패(계정 다름)', r.some(i => i.uid === 'U29' && /SCP0005/.test(i.what) && /jaeuk.shin ≠ harness.json asisLiveUser WJDF/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U29')));
  W('tools/Harness/harness.json', { orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } });
  { const L29 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')); const u29 = (L29.items || []).find(u => u.id === 'U29'); chk('원장 U29 asisLiveLogin active · DETECTORS 에 있음', !!u29 && u29.detector === 'asisLiveLogin' && u29.status === 'active' && typeof uc.DETECTORS.asisLiveLogin === 'function'); }
  fs.rmSync(path.join(root, 'Doc', 'asislive'), { recursive: true });
  // 생산자 검사(개선안 20261121001943_SELF): 웹뷰 보고(noteUi tab)를 판정 자료로 읽는 원장 active 감지기마다 그 tab 을 보내는 웹뷰 소스 줄과 확장 핸들러(orch:uiStat → noteUi)가 있어야 함
  //   종전: 감지기와 시험은 noteUi 를 직접 불러 통과했고, 보내는 웹뷰 코드가 없어 실제로는 ui.json jobs·wb 가 생기지 않았음
  const WV = ['jobs.js', 'workbench.js', 'orchestra.js'];
  const sendRe = tab => new RegExp(`uiStat\\(\\s*'${tab}'|postMessage\\(.*tab\\s*:\\s*'${tab}'`);
  const producerMiss = srcs => { const miss = []; for (const u of JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []) { const tab = u.status === 'active' && uc.UI_SOURCES[u.detector]; if (!tab) continue; if (!WV.some(n => srcs[n].split(/\r?\n/).some(ln => sendRe(tab).test(ln)))) miss.push(`${u.detector}:${tab}`); } return miss; };
  const SRC = {}; for (const n of WV) SRC[n] = fs.readFileSync(path.join(dir, n), 'utf8');
  chk('UI_SOURCES 3종(job, scr, wb)', !!uc.UI_SOURCES && uc.UI_SOURCES.resumedJobShown === 'job' && uc.UI_SOURCES.screenNameMissing === 'scr' && uc.UI_SOURCES.workbenchResumeProgress === 'wb');
  { const act = new Set((JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).filter(u => u.status === 'active').map(u => u.detector));
    for (const [det, tab] of Object.entries(uc.UI_SOURCES)) { const at = WV.filter(n => SRC[n].split(/\r?\n/).some(ln => sendRe(tab).test(ln))); chk(`${det} → 웹뷰 송출 tab ${tab}`, !act.has(det) || at.length > 0, `원장 active ${act.has(det)} · 송출 파일 ${at.join(',') || '없음'}`); }
    const readUi = Object.keys(uc.DETECTORS).filter(k => act.has(k) && /ui\.json/.test(uc.DETECTORS[k].toString()) && k !== 'uiShown' && !uc.UI_SOURCES[k] && !uc.UI_PENDING[k]);
    chk('ui.json 을 읽는 active 감지기 = UI_SOURCES 에 송출 tab 있음(uiShown 은 orchestra.js inc, prop)', !readUi.length, readUi.join());
    // UI_PENDING = 보내는 웹뷰 코드가 아직 없음이 드러난 것. 늘리지 못하게 1종으로 고정
    chk('UI_PENDING 은 batchRunShown 1종 이하', !Object.keys(uc.UI_PENDING).some(k => k !== 'batchRunShown'), JSON.stringify(uc.UI_PENDING)); }
  for (const n of ['jobs.js', 'workbench.js']) chk(`${n} 핸들러 orch:uiStat → noteUi`, SRC[n].split(/\r?\n/).some(ln => /case 'orch:uiStat'/.test(ln) && /noteUi\(m\)/.test(ln)));
  chk('생산자 검사 원본 = 빠짐 0', producerMiss(SRC).length === 0, producerMiss(SRC).join());
  // U34 생산자(개선안 20261201212329_SELF): jobs.js job 송출 줄이 barIds 를 싣고, paintRunBar 가 그린 작업 ID 를 담아 다시 보냄
  { const barOk = s => { const L = s.split(/\r?\n/); return L.some(ln => /uiStat\(\s*'job'/.test(ln) && /barIds\s*:/.test(ln)) && L.some(ln => /^function paintRunBar\(/.test(ln) && /BARIDS\s*=/.test(ln) && /jobStat\(\)/.test(ln)); };
    chk('U34 jobs.js job 송출 줄 barIds + paintRunBar 재송출', barOk(SRC['jobs.js']));
    chk('U34 barIds 지운 사본 = FAIL', !barOk(SRC['jobs.js'].replace(/barIds\s*:/g, 'bx:'))); }
  { const strip = tab => { const c = Object.assign({}, SRC); for (const n of WV) c[n] = c[n].split(/\r?\n/).filter(ln => !sendRe(tab).test(ln)).join('\n'); return c; };
    const res = ['job', 'scr', 'wb', 'batch'].map(tab => ({ tab, miss: producerMiss(strip(tab)) }));
    chk('생산자 검사 송출 줄 지운 사본 = 4종 FAIL', res.every(x => x.miss.length >= 1 && x.miss.every(v => v.endsWith(`:${x.tab}`))), JSON.stringify(res)); }
  // noteUi wb: 창 2개 보고를 3분 안이면 합침, 3분 지난 runId 는 뺌
  fs.rmSync(ucF, { force: true });
  uc.noteUi({ tab: 'wb', received: 1, runIds: ['SCP0028_1795175178967'] }); uc.noteUi({ tab: 'wb', received: 1, runIds: ['SSP0014_1795169000000'] });
  { const w = JSON.parse(fs.readFileSync(ucF, 'utf8')).wb; chk('noteUi wb 창 2개 보고 합침(seen)', w.runIds.includes('SCP0028_1795175178967') && w.runIds.includes('SSP0014_1795169000000') && !!w.seen, JSON.stringify(w));
    const u = JSON.parse(fs.readFileSync(ucF, 'utf8')); u.wb.seen['SCP0028_1795175178967'] = now - 4 * M; fs.writeFileSync(ucF, JSON.stringify(u));
    uc.noteUi({ tab: 'wb', received: 0, runIds: [] }); const w2 = JSON.parse(fs.readFileSync(ucF, 'utf8')).wb; chk('noteUi wb 3분 지난 runId 뺌', !w2.runIds.includes('SCP0028_1795175178967') && w2.runIds.includes('SSP0014_1795169000000'), JSON.stringify(w2)); }
  fs.rmSync(ucF, { force: true });
  // U34 실행 중 작업 표시(개선안 20261130113144_SELF): 앞 시험의 jobs 폴더를 치우고 2건으로 판정, 끝나면 되돌림
  { const jd = path.join(vibeDir, 'jobs'); const jk = jd + '_u34keep'; if (fs.existsSync(jd)) fs.renameSync(jd, jk); const keepEv = EV; EV = [];
    const a = 'J20261130_112133', b = 'J20261130_112457'; const mk = (id, mn, st, label) => W(`.vibe/jobs/${id}/job.json`, { id, status: st || 'running', itemLabel: label, createdAt: new Date(now - mn * M).toISOString(), startedAt: new Date(now - mn * M).toISOString(), screens: [] });
    const u34 = () => run().filter(i => i.uid === 'U34'); const rep = (o, agoMin) => { uc.noteUi(Object.assign({ tab: 'job', received: 2 }, o)); const u = JSON.parse(fs.readFileSync(ucF, 'utf8')); u.jobs.ms = now - agoMin * M; fs.writeFileSync(ucF, JSON.stringify(u)); };
    mk(a, 20, '', 'UI 설계서'); mk(b, 10, '', '속도 점검'); let v;
    chk('U34 보고 없음(창 닫힘) = 판정 안 함', u34().length === 0);
    rep({ jobIds: [b], barIds: [] }, 9); chk('U34 시작 1분 뒤 보고(2분 안) = 판정 안 함', u34().length === 0);
    rep({ jobIds: [b], barIds: ['x'] }, 1); v = u34(); chk('U34 먼저 돌던 작업이 카드와 줄에 없음 = 실패', v.length === 1 && v[0].level === 'fail' && v[0].what.includes(a) && !v[0].what.includes(b) && /UI 설계서/.test(v[0].detail), JSON.stringify(v));
    chk('U34 noteUi 형식 아닌 barIds 제외', JSON.parse(fs.readFileSync(ucF, 'utf8')).jobs.barIds.length === 0);
    rep({ jobIds: [b], barIds: [a] }, 1); chk('U34 줄에 있음 = 통과', u34().length === 0);
    rep({ jobIds: [a, b] }, 1); chk('U34 카드에 둘 다 있음(줄 보고 없음) = 통과', u34().length === 0);
    rep({ jobIds: [b] }, 1); v = u34(); chk('U34 줄 보고 없음 = 경고(판정 못 함)', v.length === 1 && v[0].level === 'warn' && /판정 못 함/.test(v[0].what), JSON.stringify(v));
    rep({ jobIds: [b], barIds: [] }, 1); EV = [{ type: 'job.start', job: a, ms: now - 2 * M }]; chk('U34 재개(job.start) 1분 뒤 보고 = 판정 안 함', u34().length === 0); EV = [];
    mk(a, 20, 'done'); chk('U34 실행 중 1건 = 대상 아님', u34().length === 0);
    fs.rmSync(jd, { recursive: true }); if (fs.existsSync(jk)) fs.renameSync(jk, jd); EV = keepEv; fs.rmSync(ucF, { force: true }); }
  // U36 작업 시작 뒤 진도, 소요 시간 원본 기록(개선안 20261130171411_SELF): jobs 폴더를 치우고 판정, 끝나면 되돌림
  { const jd = path.join(vibeDir, 'jobs'); const jk = jd + '_u36keep'; if (fs.existsSync(jd)) fs.renameSync(jd, jk); const keepEv = EV; EV = []; const J = 'J20261130_115214'; const iso = mn => new Date(now - mn * M).toISOString();
    const mk = (o, job) => W(`.vibe/jobs/${J}/job.json`, Object.assign({ id: J, status: 'running', kind: 'chain', itemLabel: 'UI 설계서', screens: [Object.assign({ id: 'DMF0004', status: 'run', actor: 'claude', startedAt: iso(10), prog: '', flow: { steps: [{ no: 1, st: 'run', start: iso(10) }] } }, o)] }, job));
    const g = () => run().filter(i => i.uid === 'U36'); const one = (v, re) => v.length === 1 && v[0].level === 'fail' && re.test(v[0].what); let v;
    const S = f => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); f(s.jobCard); fs.writeFileSync(stF, JSON.stringify(s)); }; const older = () => S(c => { for (const k of Object.keys(c.seen)) c.seen[k] -= 4 * M; });
    mk({}); chk('U36 기록 정상(AI 단계) = 통과', g().length === 0);
    for (const actor of ['script', 'claude']) { mk({ actor, flow: { steps: [] } }); v = g(); chk(`U36 단계 0건 10분(${actor}) = 실패`, one(v, /단계 기록 0건 DMF0004/), JSON.stringify(v)); }
    mk({ flow: undefined, startedAt: iso(2) }); chk('U36 단계 0건 2분 = 통과', g().length === 0);
    mk({ flow: { steps: [] } }, { kind: 'task' }); chk('U36 task 작업 단계 0건 = 대상 아님', g().length === 0);
    mk({ startedAt: '' }); chk('U36 시작 시각 없음 처음 본 때 = 통과', g().length === 0); older(); v = g(); chk('U36 시작 시각 없음 4분 = 실패', one(v, /시작 시각 없음 DMF0004/), JSON.stringify(v));
    for (const s of ['run', 'repair']) { mk({}); g(); mk({ flow: { steps: [{ no: 2, st: s }] } }); chk(`U36 단계(${s}) start 없음 처음 = 통과`, g().length === 0); older(); v = g(); chk(`U36 단계(${s}) start 없음 4분 = 실패`, one(v, /실행 중 단계 2 시작 시각 없음/), JSON.stringify(v)); }
    mk({ status: 'wait', flow: { steps: [] } }); chk('U36 대기 화면 = 대상 아님', g().length === 0); mk({ flow: { steps: [] } }, { status: 'done' }); chk('U36 끝난 작업 = 대상 아님', g().length === 0);
    mk({ flow: { steps: [] }, prog: '대기: AI Agent 세션 자리(상한 2개 사용 중)' }); chk('U36 AI 차례 대기 표시 = 나머지 항목 안 봄', g().length === 0);
    const gw = (shown, o) => { S(c => { c.gate = [{ job: J, screen: 'DMF0004', ms: now - 6 * M, shown }]; }); mk({}, { status: 'done' }); EV = [Object.assign({ type: 'claude.wait', reason: 'gate', job: J, screen: 'DMF0004', label: '[2/7] 분석 내용 작성', ms: now - 2 * M, ms_wait: 10 * M }, o)]; return g(); };
    v = gw(false); chk('U36 AI 차례 대기 중 점검에 대기 표시 없음 = 실패', one(v, /AI 차례 대기 표시 없음 DMF0004/), JSON.stringify(v));
    chk('U36 AI 차례 대기 표시 있음 = 통과', gw(true).length === 0); chk('U36 대기 구간 밖 점검, 다른 화면, gate 아닌 대기 = 통과', gw(false, { ms_wait: 3 * M }).length === 0 && gw(false, { screen: 'DMF0005' }).length === 0 && gw(false, { reason: '' }).length === 0);
    EV = []; mk({}); g(); chk('U36 점검 때 AI 단계의 대기 표시 여부를 상태에 남김', JSON.parse(fs.readFileSync(stF, 'utf8')).jobCard.gate.some(x => x.job === J && x.shown === false));
    fs.rmSync(ucF, { force: true }); chk('U36 noteUi card 저장, 형식 아닌 jobId 제외', uc.noteUi({ tab: 'card', jobId: 'x' }).card === '' && !fs.existsSync(ucF) && uc.noteUi({ tab: 'card', jobId: J, screenId: 'DMF0004', pctText: '14%', elText: '3분', runCardVisible: true }).card === J && JSON.parse(fs.readFileSync(ucF, 'utf8')).card.runCardVisible === true);
    // 개선안 20261202054431_SELF: 화면 보고 card 판정(진도, 경과 글 · 상태 변경 뒤 보이는 범위 · 보고 없음, 오래됨 = 판정 안 함)
    { const cr = (o, agoMin) => { uc.noteUi(Object.assign({ tab: 'card', jobId: J, screenId: 'DMF0004', pctText: '14%', elText: '3분', runCardVisible: true }, o)); if (agoMin) { const u = JSON.parse(fs.readFileSync(ucF, 'utf8')); u.card.ms = now - agoMin * M; fs.writeFileSync(ucF, JSON.stringify(u)); } return g(); };
      mk({}); chk('U36 카드 보고 정상 = 통과', cr({}).length === 0);
      v = cr({ elText: '' }); chk('U36 카드 경과 글 없음 = 실패', one(v, /실행 중 카드 경과 글 없음 DMF0004/), JSON.stringify(v));
      v = cr({ pctText: ' ', elText: '' }); chk('U36 카드 진도, 경과 글 없음 = 실패 1건', one(v, /진도, 경과 글 없음/), JSON.stringify(v));
      v = cr({ changed: true, runCardVisible: false }); chk('U36 상태 변경 뒤 카드 범위 밖 = 실패', one(v, /상태 변경 뒤 실행 중 카드 안 보임 DMF0004/), JSON.stringify(v));
      chk('U36 상태 변경 없는 그리기에서 범위 밖(사용자가 옮김) = 통과', cr({ changed: false, runCardVisible: false }).length === 0);
      chk('U36 상태 변경 뒤 카드 보임 = 통과', cr({ changed: true }).length === 0);
      chk('U36 4분 지난 보고 = 판정 안 함', cr({ elText: '', changed: true, runCardVisible: false }, 4).length === 0);
      chk('U36 다른 화면 보고 = 판정 안 함', cr({ screenId: 'DMF0005', elText: '' }).length === 0);
      fs.rmSync(ucF, { force: true }); chk('U36 보고 없음 = 판정 안 함', g().length === 0); }
    { const u36 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(u => u.id === 'U36'); chk('원장 U36 jobCardTimeShown active', !!u36 && u36.detector === 'jobCardTimeShown' && u36.status === 'active' && typeof uc.DETECTORS.jobCardTimeShown === 'function'); }
    S(c => { c.seen = {}; c.gate = []; }); fs.rmSync(jd, { recursive: true }); if (fs.existsSync(jk)) fs.renameSync(jk, jd); EV = keepEv; fs.rmSync(ucF, { force: true }); }
  // U35 사용자가 승인한 개선안이 대기로 남음(개선안 20261130150111_SELF)
  { const keep = [INC, PROP, EV]; INC = []; EV = []; const iso = min => locT(now - min * M).replace(' ', 'T'); const H = (min, by, what) => ({ at: iso(min), by, what });
    const A = (id, o) => Object.assign({ id, status: 'pending', ms: now - 300 * M, title: `승인 안 ${id}`, impact: 'core', targets: ['.claude/settings.json'], history: [H(45, '사용자', '승인')] }, o);
    const g = (...a) => { PROP = a; return run().filter(i => i.uid === 'U35'); }; const one = (v, lv) => v.length === 1 && v[0].level === lv; let v;
    v = g(A('A1')); chk('U35 승인 45분, 뒤 기록 없음(approvedWait 없음) = fail, key 와 승인 시각', one(v, 'fail') && v[0].key === 'S13|U35|A1' && /45분째/.test(v[0].what) && Math.abs(v[0].ms - (now - 45 * M)) < 1500, JSON.stringify(v));
    v = g(A('A2', { history: [], approvedWait: { by: '사용자', ms: now - 45 * M } })); chk('U35 approvedWait 만 있고 사유 없음 = fail', one(v, 'fail'), JSON.stringify(v));
    v = g(A('A3', { status: 'approved' }), A('A4', { status: 'apply-failed' })); chk('U35 approved, apply-failed = fail 2건', v.length === 2 && v.every(i => i.level === 'fail'), JSON.stringify(v));
    v = g(A('A5', { history: [H(45, '사용자 지시', '승인(대화에서 "승인할게요")')] })); chk('U35 승인 이력 글에 괄호 = fail', one(v, 'fail'), JSON.stringify(v));
    chk('U35 승인 20분 = 통과', g(A('B1', { history: [H(20, '사용자', '승인')] })).length === 0);
    chk('U35 VMO 자동 승인 = 대상 아님', g(A('B2', { history: [H(45, 'VMO 자동(게이트 통과 조건)', '승인')] }), A('B2b', { history: [], approvedWait: { by: 'VMO 자동(게이트 통과 조건)', ms: now - 45 * M } })).length === 0);
    chk('U35 승인 기록 없는 안 = 대상 아님', g(A('B3', { history: [H(45, 'VMO', '등록')] }), A('B3b', { history: undefined })).length === 0);
    chk('U35 반영 중, 반영 완료, 반려, 대체 = 대상 아님', g(...['applying', 'applied', 'rejected', 'superseded', 'planned'].map(st => A('B4' + st, { status: st }))).length === 0);
    for (const w of ['반영 시작', '반영 완료 · 검증 통과', '반영 실패. 검증 실패', '반려. 사유']) chk(`U35 승인 뒤 이력 '${w}' = 통과`, g(A('B5', { history: [H(45, '사용자', '승인'), H(44, 'VMO', w)] })).length === 0);
    v = g(A('A6', { history: [H(90, 'VMO', '반영 시작'), H(89, 'VMO', '반영 실패. x'), H(45, '사용자', '승인')] })); chk('U35 승인 전 반영 시작은 세지 않음 = fail', one(v, 'fail'), JSON.stringify(v));
    v = g(A('A7', { history: [H(45, '사용자', '승인'), H(44, 'VMO', '반영 전 게이트: 통과'), H(43, 'VMO', '반영 시작 전에 VMO 가 다시 시작됨(창 다시 로드). 다시 대기')] })); chk('U35 반영 시작 전에 끊긴 안은 시작 아님 = fail', one(v, 'fail'), JSON.stringify(v));
    v = g(A('A8', { history: [H(90, '사용자', '승인'), H(90, 'VMO', '승인 접수. 에이전트가 다른 조치 중이라 끝나면 자동 반영'), H(40, '사용자', '대기한 승인으로 반영 시작')], status: 'approved' })); chk('U35 대기한 승인을 이어받고 40분, 앞 대기 사유는 세지 않음 = fail', one(v, 'fail') && /40분째/.test(v[0].what), JSON.stringify(v));
    const ev = o => Object.assign({ type: 'claude.start', source: 'orch', ms: now - 40 * M, label: '개선안 반영 승인 안 C1' }, o);
    EV = [ev()]; chk('U35 승인 뒤 claude.start(orch, 같은 제목) = 통과', g(A('C1')).length === 0);
    for (const [n, o] of [['다른 제목', { label: '개선안 반영 다른 안' }], ['source 다름', { source: 'wb' }], ['승인 전', { ms: now - 60 * M }]]) { EV = [ev(o)]; chk(`U35 claude.start ${n} = fail`, one(g(A('C1')), 'fail')); }
    { const t = '가'.repeat(200); EV = [ev({ label: `개선안 반영 ${t}`.slice(0, 140) })]; chk('U35 긴 제목은 140자까지 비교 = 통과', g(A('C1', { title: t })).length === 0); }
    EV = [{ type: 'selfcheck.autoapply', id: 'C2', ok: true, status: 'applied', ms: now - 40 * M }]; chk('U35 selfcheck.autoapply 같은 id = 통과, 다른 id = fail', g(A('C2')).length === 0 && one(g(A('C3')), 'fail'));
    EV = [{ type: 'selfcheck.autoapply', id: 'C2', ok: false, status: 'pending', ms: now - 40 * M }]; chk('U35 selfcheck.autoapply 가 pending 으로 끝남 = 시작 아님, fail', one(g(A('C2')), 'fail')); EV = [];
    const W35 = (n, o, re) => { const r2 = g(A('D1', o)); chk(`U35 사유: ${n} = warn, 사유와 대기 시간`, one(r2, 'warn') && re.test(r2[0].detail) && /대기 45분/.test(r2[0].what), JSON.stringify(r2)); };
    W35('에이전트가 다른 조치 중', { history: [H(45, '사용자', '승인'), H(45, 'VMO', '승인 접수. 에이전트가 다른 조치 중이라 끝나면 자동 반영')] }, /에이전트가 다른 조치 중/);
    W35('작업 모드 대기(approvedWait.why)', { history: [], approvedWait: { by: '사용자', ms: now - 45 * M, why: '반영 대기(작업 모드): DB MODE' } }, /작업 모드/);
    W35('작업 모드 대기(이력)', { history: [H(45, '사용자', '승인'), H(44, 'VMO', '반영 대기(작업 모드): DB MODE 라 막음')] }, /작업 모드/);
    W35('창 다시 로드 대기(waitNote)', { waitNote: '창 다시 로드 대기' }, /창 다시 로드 대기/);
    W35('세션 반영 필요(needsApproval)', { userHold: true, needsApproval: '세션 반영 필요(사용자 승인): a.js' }, /세션 반영 필요/);
    W35('사용자 판단 대기 보류', { history: [H(45, '사용자', '승인'), H(40, 'Claude Code 세션', '사용자 판단 대기로 보류(자동 반영 안 함)')] }, /사용자 판단 대기/);
    v = g(A('A9', { history: [H(90, 'VMO', '반영 대기(작업 모드): DB MODE'), H(45, '사용자', '승인')] })); chk('U35 승인 전 사유는 세지 않음 = fail', one(v, 'fail'), JSON.stringify(v));
    { const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(hj0); h.orch.approvedStartMin = 60; fs.writeFileSync(hj, JSON.stringify(h)); chk('U35 orch.approvedStartMin 60 = 45분 통과', g(A('E1')).length === 0); fs.writeFileSync(hj, hj0); }
    [INC, PROP, EV] = keep; }
  // U37 VMO 지금 실행 중의 BATCH JOB(개선안 20261130171412_SELF)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const ID = 'B20261130_104034'; const bf = path.join(vibeDir, 'orch', 'batch.json'); fs.rmSync(ucF, { force: true });
    const B = o => fs.writeFileSync(bf, JSON.stringify(Object.assign({ id: ID, topic: '보완', phase: 'run', ids: ['a1', 'a2'], order: ['a1', 'a2'], runMs: now - 90 * M, lastEndMs: now - 5 * M, endedN: 1 }, o)));
    const rep = (o, ago) => { uc.noteUi(Object.assign({ tab: 'batch', id: ID, phase: 'run', done: 1, total: 2 }, o)); const w = JSON.parse(fs.readFileSync(ucF, 'utf8')); w.batch.ms = now - (ago || 0) * M; fs.writeFileSync(ucF, JSON.stringify(w)); };
    const rdSt = () => JSON.parse(fs.readFileSync(stF, 'utf8')); const S = f => { const s = rdSt(); f(s); fs.writeFileSync(stF, JSON.stringify(s)); }; const seen = o => S(s => { s.batchRun = Object.assign({ id: ID, since: now - 30 * M }, o); });
    const g = () => run().filter(i => i.uid === 'U37'); const one = (v, lv, re) => v.length === 1 && v[0].level === lv && re.test(v[0].what); let v;
    const P37 = (id, o) => Object.assign({ id, status: 'pending', title: id, ms: now - 60 * M, targets: ['nscm-fe/x'] }, o); const J = e => JSON.stringify(e);
    fs.rmSync(bf, { force: true }); rep({ id: '' }); chk('U37 진행 중 BATCH JOB 없음 = 판정 안 함', g().length === 0);
    B({}); rep({ id: '' }); S(s => { delete s.batchRun; }); chk('U37 처음 본 점검 = 판정 안 함', g().length === 0);
    for (const ph of ['intake', 'scope', 'plan', 'run']) { B({ phase: ph }); seen(); rep({ id: '' }); v = g(); chk(`U37 ${ph} 카드 없음 = 실패`, one(v, 'fail', /지금 실행 중에 BATCH JOB 없음 B20261130_104034/) && v[0].key === `S13|U37|card|${ID}`, J(v)); }
    B({ phase: 'scope', order: undefined }); seen(); rep({ id: '' }); chk('U37 범위 확정 중(order 없음) = 실패', one(g(), 'fail', /BATCH JOB 없음/));
    B({}); seen(); rep({ id: 'B20261130_000000' }); v = g(); chk('U37 다른 BATCH JOB 카드 = 실패', one(v, 'fail', /BATCH JOB 없음/) && /카드 B20261130_000000/.test(v[0].detail), J(v));
    seen(); rep({}); chk('U37 같은 id 카드 = 통과', g().length === 0);
    seen(); rep({ id: '' }, 4); chk('U37 보고 4분 전(3분 넘음) = 판정 안 함', g().length === 0);
    fs.rmSync(ucF, { force: true }); seen(); chk('U37 보고 없음(창 닫힘) = 판정 안 함', g().length === 0);
    rep({ id: '' }); for (const [n, o] of [['멈춤', { paused: true }], ['사용자 확인 대기', { phase: 'confirm' }]]) { B(o); seen(); chk(`U37 ${n} = 판정 안 함, 처음 본 시각 지움`, g().length === 0 && !rdSt().batchRun); }
    B({}); seen({ since: now - 1 * M }); rep({ id: '' }); chk('U37 처음 본 지 1분(2분 안) = 판정 안 함', g().length === 0);
    // 완료 수
    B({}); seen(); rep({ done: 0 }); chk('U37 완료 수 다름 처음 = 통과', g().length === 0);
    seen({ diff: { sign: -1, since: now - 11 * M } }); v = g(); chk('U37 카드가 적음 11분 = 경고', one(v, 'warn', /완료 수 다름/) && /카드 0\/2/.test(v[0].detail) && /상태 파일 1\/2/.test(v[0].detail), J(v));
    seen({ diff: { sign: -1, since: now - 9 * M } }); chk('U37 9분 = 통과', g().length === 0);
    seen({ diff: { sign: -1, since: now - 11 * M } }); rep({ done: 1 }); chk('U37 완료 수 같아짐 = 통과, 시각 지움', g().length === 0 && !rdSt().batchRun.diff);
    rep({ done: 2 }); seen({ diff: { sign: 1, since: now - 11 * M } }); PROP = [P37('a2', { status: 'applying' })]; chk('U37 카드가 많고 반영 중 항목 있음(상태 파일 갱신 전) = 통과', g().length === 0);
    PROP = []; seen({ diff: { sign: 1, since: now - 11 * M } }); chk('U37 카드가 많고 반영 중 항목 없음 = 경고', one(g(), 'warn', /완료 수 다름/));
    B({ endedN: undefined }); W(`.vibe/orch/batches/${ID}.md`, '- 진행 1/2 · 단계 run'); rep({ done: 0 }); seen({ diff: { sign: -1, since: now - 11 * M } }); chk('U37 endedN 없음 = md 진행 n/N 로 비교, 경고', one(g(), 'warn', /완료 수 다름/));
    // 개선안 20261213213047_SELF: shownN(카드와 같은 셈)이 있으면 endedN 대신 비교
    B({ shownN: 2, endedN: 1 }); PROP = []; rep({ done: 2 }); seen({ diff: { sign: 1, since: now - 11 * M } }); chk('U37 카드 2, shownN 2, endedN 1 = 경고 없음', g().length === 0, J(g()));
    B({ shownN: 2, endedN: 1 }); rep({ done: 1 }); seen({ diff: { sign: -1, since: now - 11 * M } }); v = g(); chk('U37 카드 1, shownN 2 = 경고, 상태 파일 2/2', one(v, 'warn', /완료 수 다름/) && /상태 파일 2\/2/.test(v[0].detail), J(v));
    // 진행 없음(화면 보고 없이)
    fs.rmSync(ucF, { force: true }); const st3 = (o, p, ev) => { B(Object.assign({ lastEndMs: now - 70 * M, runMs: now - 200 * M }, o)); seen(); PROP = [P37('a1', { status: 'applied' }), P37('a2', p)]; EV = ev || []; return g(); };
    v = st3(); chk('U37 70분 끝난 항목 없음 = 경고', one(v, 'warn', /진행 없음 70분/) && /다음 a2/.test(v[0].detail), J(v));
    chk('U37 50분 = 통과', st3({ lastEndMs: now - 50 * M }).length === 0);
    chk('U37 단계 plan = 대상 아님', st3({ phase: 'plan' }).length === 0);
    for (const o of [{ status: 'applying' }, { status: 'approved' }, { autoTried: true }]) chk(`U37 반영 중 항목 ${J(o)} = 통과`, st3({}, o).length === 0);
    for (const o of [{ waitNote: '체인 실행 중' }, { approvedWait: { why: 'DB MODE' } }, { claimedBy: 's1', autoWaitMs: now + 20 * M }]) chk(`U37 대기 사유 ${Object.keys(o).join()} = 통과`, st3({}, o).length === 0);
    chk('U37 맡은 세션의 시한 지남 = 경고', one(st3({}, { claimedBy: 's1', autoWaitMs: now - M }), 'warn', /진행 없음/));
    // 개선안 20261213200133_SELF: 진행 없음 60분 초과 + 자가진단 시작 대기 사유(setWaitWhy) 10분 안 = 경고 그대로, detail 에 그 사유
    { const bm = require(path.join(dir, 'orch-batch.js'));
      bm.setWaitWhy('AI 가 다른 일 중', Date.now()); v = st3(); chk('U37 진행 없음 + waitWhy 있음 = 경고, 대기 사유 AI 가 다른 일 중', one(v, 'warn', /진행 없음 70분/) && /대기 사유 AI 가 다른 일 중/.test(v[0].detail) && !/대기 사유 기록 없음/.test(v[0].detail), J(v));
      bm.setWaitWhy('AI 가 다른 일 중', Date.now() - 11 * M); v = st3(); chk('U37 진행 없음 + waitWhy 11분 지남 = 대기 사유 기록 없음', one(v, 'warn', /진행 없음/) && /대기 사유 기록 없음/.test(v[0].detail), J(v));
      bm.setWaitWhy(''); v = st3(); chk('U37 진행 없음 + waitWhy 없음 = 대기 사유 기록 없음', one(v, 'warn', /진행 없음/) && /대기 사유 기록 없음/.test(v[0].detail), J(v)); }
    chk('U37 건너뜀 기록 = 통과', st3({}, {}, [{ type: 'selfcheck.autoskip', ms: now - 20 * M, why: 'x' }]).length === 0);
    chk('U37 건너뜀 뒤 다시 시도함 = 경고', one(st3({}, {}, [{ type: 'selfcheck.autoskip', ms: now - 30 * M, why: 'x' }, { type: 'selfcheck.autoapply', ms: now - 20 * M, id: 'z', ok: false }]), 'warn', /진행 없음/));
    chk('U37 목록 항목 반영 기록 10분 전 = 통과', st3({}, {}, [{ type: 'selfcheck.autoapply', ms: now - 10 * M, id: 'a2', ok: true }]).length === 0);
    chk('U37 목록 밖 반영 기록 = 경고', one(st3({}, {}, [{ type: 'selfcheck.autoapply', ms: now - 10 * M, id: 'z', ok: true }]), 'warn', /진행 없음/));
    B({ lastEndMs: now - 70 * M }); seen(); EV = []; PROP = [P37('a2', { status: 'superseded', supersededBy: 'a3' }), P37('a3', { status: 'applying' })]; chk('U37 대체된 항목이 반영 중 = 통과', g().length === 0);
    { const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const h0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(h0); h.orch.batchMode = false; fs.writeFileSync(hj, J(h)); chk('U37 batchMode false = 판정 안 함', st3().length === 0); fs.writeFileSync(hj, h0); }
    fs.rmSync(ucF, { force: true }); chk('U37 noteUi batch 저장, 형식 아닌 id = 빈 값, 가려진 창 = 기록 안 함', uc.noteUi({ tab: 'batch', id: ID, visible: false }).hidden === true && !fs.existsSync(ucF) && uc.noteUi({ tab: 'batch', id: 'x' }).batch === '' && uc.noteUi({ tab: 'batch', id: ID + 'x', done: 3, total: 9 }).batch === ID + 'x' && JSON.parse(fs.readFileSync(ucF, 'utf8')).batch.total === 9);
    // 개선안 20261204191839_INC: 요청 이름 id(B..._REGROUP_PV), gN 접미사 id 도 저장. 종전 형식 검사가 빈 값으로 저장해 카드 없음으로 오판함
    for (const k of ['B20261203_REGROUP_PV', 'B20261202_110738xxxg2', 'B20261202_110738xxxxxxg1']) chk(`U37 noteUi batch 요청형 id 저장 ${k}`, uc.noteUi({ tab: 'batch', id: k }).batch === k && JSON.parse(fs.readFileSync(ucF, 'utf8')).batch.id === k);
    for (const k of ['x', '1', 'B']) chk(`U37 noteUi batch 형식 아닌 id '${k}' = 빈 값`, uc.noteUi({ tab: 'batch', id: k }).batch === '');
    { const RQ = 'B20261203_REGROUP_PV'; B({ id: RQ }); S(s => { s.batchRun = { id: RQ, since: now - 30 * M }; }); uc.noteUi({ tab: 'batch', id: RQ, phase: 'run', done: 1, total: 2 }); chk('U37 요청형 id 같은 카드 보고 = 판정 0건', g().length === 0, J(g())); }
    { const u37 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U37'); chk('원장 U37 batchRunShown active', !!u37 && u37.detector === 'batchRunShown' && u37.status === 'active' && typeof uc.DETECTORS.batchRunShown === 'function'); }
    fs.rmSync(bf, { force: true }); fs.rmSync(path.join(vibeDir, 'orch', 'batches'), { recursive: true, force: true }); S(s => { delete s.batchRun; }); fs.rmSync(ucF, { force: true }); [INC, PROP, EV] = keep; }
  // U41 선행 파일 막힘, U46(U43, U44 같은 함수) 다음 단계 정체, U47 반영 되풀이 실패(개선안 20261203043317_SELF)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const od = path.join(vibeDir, 'orch'); const bf = path.join(od, 'batch.json'); const rqF = path.join(od, 'batch_requests.json'); const gbF = path.join(od, 'gate_blocked.jsonl'); const hsF = path.join(od, 'batch_history.jsonl');
    const G = 'Doc/vm_multi_project/p4/GATE_PASS'; const gAbs = path.join(root, G); const J = e => JSON.stringify(e); const ID = 'B20261203_045209';
    const fails = pre => run().filter(i => i.level === 'fail' && String(i.key).startsWith(`S13|${pre}|`)); const rq = a => fs.writeFileSync(rqF, J(a)); const S = f => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); f(s); fs.writeFileSync(stF, J(s)); };
    const B = o => fs.writeFileSync(bf, J(Object.assign({ id: ID, topic: '보완', phase: 'run', ids: ['a1', 'a2'], order: ['a1', 'a2'], runMs: now - 90 * M, lastEndMs: now - 5 * M, endedN: 1 }, o)));
    const P5 = { id: 'BQ20261202_110738xxxx', at: locT(now - 22 * 60 * M), after: G, gate: 'Doc/vm_multi_project/p5/GATE_PASS', title: 'VM 멀티 프로젝트 P5 팩 구분(NSCM)' }; let v;
    fs.rmSync(bf, { force: true }); fs.rmSync(hsF, { force: true });
    // U41 ① 12-03 04:15:42 실례와 같은 줄(시각만 지금 기준 5시간 전)
    fs.writeFileSync(gbF, J({ at: locT(now - 5 * 60 * M), id: 'B20261202_110738xxxg1', req: 'BQ20261202_110738xxxg1', gate: G, blocked: [P5.id] }) + '\n'); rq([P5]);
    v = fails('U41'); chk('U41 gate_blocked 줄 + p4/GATE_PASS 없음 + 대기 1건 = 실패 1', v.length === 1 && v[0].key === `S13|U41|${G}` && /요청 1건 선행 파일 없음 Doc\/vm_multi_project\/p4\/GATE_PASS/.test(v[0].what) && /batches\/B20261202_110738xxxg1\.md/.test(v[0].detail) && /p4\/REPORT\.md/.test(v[0].detail), J(v));
    chk('U41 U46 은 같이 나오지 않음(선행 파일 없는 요청은 시작 조건 아님)', fails('U46').length === 0);
    W(G, 'x'); chk('U41 GATE 파일 있음 = 0', fails('U41').length === 0); fs.rmSync(gAbs);
    rq([P5, { id: 'BQg2', at: locT(now - M), after: '', gate: G, title: 'P4 GATE 판정' }]); chk('U41 그 파일을 만들 요청이 줄에 있음 = 0', fails('U41').length === 0);
    B({ req: { id: 'BQg1', gate: G, title: 'P4' } }); rq([P5]); chk('U41 진행 중 BATCH JOB 이 그 파일을 만듦 = 0', fails('U41').length === 0); fs.rmSync(bf);
    rq([]); chk('U41 기다리는 요청 없음 = 0', fails('U41').length === 0);
    // U41 ② 막힌 요청(gate_blocked 줄 24시간 지남)
    fs.writeFileSync(gbF, J({ at: locT(now - 25 * 60 * M), gate: G }) + '\n'); rq([P5]); S(s => { delete s.u41; });
    chk('U41 막힌 요청 처음 봄 = 0', fails('U41').length === 0);
    S(s => { s.u41 = { [P5.id]: now - 9 * M }; }); chk('U41 막힌 요청 9분 = 0', fails('U41').length === 0);
    S(s => { s.u41 = { [P5.id]: now - 11 * M }; }); v = fails('U41'); chk('U41 막힌 요청 11분 = 실패 1', v.length === 1 && /막힌 요청 BQ20261202_110738xxxx 11분/.test(v[0].detail), J(v));
    rq([]); run(); chk('U41 요청이 줄에서 빠지면 처음 본 시각 지움', !Object.keys(JSON.parse(fs.readFileSync(stF, 'utf8')).u41 || {}).length);
    // 개선안 20261205201829_INC: 보류 재개 요청이 묶은 안이 선행 파일을 만들면 만들 요청으로 봄(2026-12-05 16:11 P8, P13, SAMWON_PB 모양)
    { const G7 = 'Doc/vm_multi_project/p7/GATE_PASS'; const HF = 'Doc/vm_multi_project/hold/RESUME_SAMWON_PB'; const pf = path.join(od, 'proposals', '20261205151600_SELF.json'); fs.mkdirSync(path.dirname(pf), { recursive: true });
      const pr = st => fs.writeFileSync(pf, J({ id: '20261205151600_SELF', status: st, title: 'GATE 판정과 GATE 파일 작성', targets: [G7 + ' (신규)', 'Doc/vm_multi_project/p7/REPORT.md'] })); pr('pending');
      const P8 = { id: 'BQ20261202_110738xxxxxxx', at: locT(now - 60 * M), after: G7, gate: 'Doc/vm_multi_project/p8/GATE_PASS', title: 'P8' }; const P13 = { id: 'BQ20261202_110738xxxxxxxx', at: locT(now - 60 * M), after: G7, gate: 'Doc/vm_multi_project/p13/GATE_PASS', title: 'P13' };
      const PB = { id: 'BQ20261205_SAMWON_PB', at: locT(now - 60 * M), after: HF, title: '재개', origin: 'regroup', unpark: true, ids: ['20261204232323_SELF', '20261205151600_SELF'] }; const old = () => S(s => { s.u41 = { [P8.id]: now - 60 * M, [P13.id]: now - 60 * M, [PB.id]: now - 60 * M }; });
      const chain = () => run().filter(i => i.level === 'warn' && String(i.key) === `S13|U41|hold|${G7}`);
      fs.writeFileSync(gbF, [[PB, HF], [P8, G7], [P13, G7]].map(([q, f]) => J({ at: locT(now - 30 * M), kind: 'orphan', id: 'B1', req: q.id, after: f })).join('\n') + '\n');
      rq([P8, P13, PB]); old(); v = fails('U41'); chk('U41 보류 재개 요청이 선행 파일을 만듦 = 실패 0', v.length === 0, J(v));
      old(); v = chain(); chk('U41 사용자 보류 연쇄 1건 표시(경고)', v.length === 1 && /사용자 보류 연쇄 요청 2건/.test(v[0].what) && v[0].detail.includes(PB.id) && v[0].detail.includes(HF), J(v));
      rq([P8, P13, Object.assign({}, PB, { ids: [] })]); old(); v = fails('U41'); chk('U41 묶은 안이 없으면 막힘 실패 1(보류 파일은 실패 아님)', v.length === 1 && v[0].key === `S13|U41|${G7}` && /요청 2건/.test(v[0].what), J(v));
      pr('rejected'); rq([P8, P13, PB]); old(); chk('U41 묶은 안이 반려됨 = 막힘 실패 1', fails('U41').length === 1); pr('pending');
      rq([P8, P13, Object.assign({}, PB, { gate: G7, ids: [] })]); old(); chk('U41 보류 요청 gate 칸이 선행 파일 = 실패 0, 보류 연쇄 1', fails('U41').length === 0 && chain().length === 1);
      // 개선안 20261205201418_INC: BQ20261205_SAMWON_PB 사본만 있음 = 실패 0, '사람 보류' 경고 1. isHold 없는 예전 orch-batch.js 가 실행 중이어도 같음(12-13 20:34 자가진단 실패 재현)
      const solo = () => run().filter(i => i.level === 'warn' && String(i.key) === `S13|U41|hold|${HF}`);
      chk('U41 보류 연쇄에 나온 재개 파일은 사람 보류로 다시 적지 않음', solo().length === 0);
      for (const [nm, bm] of [['지금 orch-batch', null], ['isHold 없는 예전 orch-batch', { active: () => null }]]) {
        if (bm) mods['orch-batch'] = bm;
        rq([PB]); old(); v = fails('U41'); chk(`U41 보류 재개 요청만 있음(${nm}) = 실패 0`, v.length === 0, J(v));
        v = solo(); chk(`U41 보류 재개 요청 = 사람 보류 경고 1(${nm})`, v.length === 1 && /사람 보류 요청 1건/.test(v[0].what) && v[0].detail.includes(PB.id), J(v));
        rq([P8, Object.assign({}, PB, { ids: [] })]); old(); v = fails('U41'); chk(`U41 보류 아닌 선행 파일은 막힘 실패 1 유지(${nm})`, v.length === 1 && v[0].key === `S13|U41|${G7}`, J(v));
        delete mods['orch-batch'];
      }
      rq([P8, P13, Object.assign({}, PB, { gate: G7, ids: [] })]);
      W(HF, 'x'); old(); chk('U41 보류가 풀리면(재개 파일 있음) 보류 연쇄 표시 없음', fails('U41').length === 0 && chain().length === 0); fs.rmSync(path.join(root, HF)); fs.rmSync(pf); rq([]); run(); }
    fs.rmSync(gbF, { force: true });
    // U46 ① batch.json 없음 + 시작 조건이 된 요청
    const R = (ago, o) => rq([Object.assign({ id: 'BQ1', at: locT(now - ago * M), after: '', title: 'P1 요청' }, o)]);
    R(11); v = fails('U46'); chk('U46 batch.json 없음 + 준비된 요청 11분 = 실패 1(U43, U44, U46 1건)', v.length === 1 && v[0].key === 'S13|U46|BQ1' && /다음 요청 시작 안 됨 11분/.test(v[0].what), J(v));
    R(9); chk('U46 준비된 요청 9분 = 0', fails('U46').length === 0);
    R(30, { after: G }); W(G, 'x'); fs.utimesSync(gAbs, new Date(now - 5 * M), new Date(now - 5 * M)); chk('U46 선행 파일이 5분 전에 생김 = 0', fails('U46').length === 0);
    fs.utimesSync(gAbs, new Date(now - 12 * M), new Date(now - 12 * M)); chk('U46 선행 파일이 12분 전에 생김 = 실패 1', fails('U46').length === 1); fs.rmSync(gAbs);
    R(30); fs.writeFileSync(hsF, J({ id: 'B0', end: locT(now - 5 * M) }) + '\n'); chk('U46 마지막 마무리 5분 전 = 0', fails('U46').length === 0); fs.rmSync(hsF);
    R(30, { after: G }); chk('U46 선행 파일 없음 = 0', fails('U46').length === 0); rq([]);
    // U46 ② 항목 다 끝났는데 마무리 안 됨
    B({ endedN: 2, lastEndMs: now - 11 * M }); v = fails('U46'); chk('U46 endedN = 목록 길이 + 마무리 없음 11분 = 실패 1', v.length === 1 && v[0].key === `S13|U46|${ID}` && /마무리 안 됨 11분/.test(v[0].what), J(v));
    B({ endedN: 2, lastEndMs: now - 9 * M }); chk('U46 마무리 없음 9분 = 0', fails('U46').length === 0);
    B({ endedN: 1, lastEndMs: now - 11 * M }); chk('U46 남은 항목 있음 = 0', fails('U46').length === 0);
    B({ endedN: 2, lastEndMs: now - 11 * M, paused: true }); chk('U46 멈춤 = 0', fails('U46').length === 0);
    { const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const h0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(h0); h.orch.batchMode = false; fs.writeFileSync(hj, J(h)); B({ endedN: 2, lastEndMs: now - 11 * M }); chk('U41, U46 batchMode false = 판정 안 함', fails('U46').length === 0 && fails('U41').length === 0); B({ endedN: 1, lastEndMs: now - 11 * M }); chk('U43 batchMode false = 판정 안 함', fails('U43').length === 0); fs.writeFileSync(hj, h0); }
    // U43, U44 실행 중 다음 항목 시작 안 됨(개선안 20261202165312_SELF)
    PROP = [{ id: 'a1', status: 'applied', title: 'a1' }, { id: 'a2', status: 'pending', title: 'a2', waitNote: '선행 파일 Doc/x.md 없음', autoWaitMs: now + 3 * M }];
    B({ endedN: 1, lastEndMs: now - 6 * M }); v = fails('U43'); chk('U43 남은 항목 + 마지막 끝 6분 + 시작 기록 없음 = 실패 1(U43, U44 1건)', v.length === 1 && v[0].key === `S13|U43|${ID}` && /다음 항목 시작 안 됨 6분/.test(v[0].what) && /다음 항목 a2 상태 pending/.test(v[0].detail) && /대기 사유 선행 파일 Doc\/x\.md 없음/.test(v[0].detail) && /끝 1\/2/.test(v[0].detail), J(v));
    B({ endedN: 1, lastEndMs: now - 4 * M }); chk('U43 마지막 끝 4분 = 0', fails('U43').length === 0);
    PROP[1] = Object.assign({}, PROP[1], { status: 'applying', applyStartMs: now - 20 * M }); B({ endedN: 1, lastEndMs: now - 30 * M }); chk('U43 목록 안 반영 중(게이트 검사 포함) = 0', fails('U43').length === 0);
    PROP[1] = Object.assign({}, PROP[1], { status: 'apply-failed', applyStartMs: now - 3 * M }); chk('U43 반영 시작 3분 전(실패 뒤 재시도 대기) = 0', fails('U43').length === 0);
    PROP[1] = Object.assign({}, PROP[1], { status: 'pending', applyStartMs: 0 }); EV = [{ type: 'selfcheck.autoapply', ms: now - 2 * M, id: 'a2', ok: false, status: 'apply-failed' }]; chk('U43 목록 안 반영 기록 2분 전 = 0', fails('U43').length === 0);
    EV = [{ type: 'selfcheck.autoapply', ms: now - 2 * M, id: 'z9', ok: true }, { type: 'selfcheck', ms: now - 8 * M, why: '개선안 반영 게이트' }]; v = fails('U43'); chk('U43 목록 밖 반영 기록은 시작 아님 + 자가진단 기록을 대기 사유로 = 실패 1', v.length === 1 && /다음 항목 시작 안 됨 30분/.test(v[0].what) && /자가진단 [\d-]* ?\d\d:\d\d 개선안 반영 게이트/.test(v[0].detail), J(v)); EV = [];
    // 개선안 20261212084130_INC: PC 멈춤 구간(watch.suspend)을 경과에서 뺌. 실례 12-12 08:37 B20261212_072257(끝 08:30:07, 멈춤 403초, 판정 08:37:36)
    { const sus = (a, b) => ({ type: 'watch.suspend', ms: now - b, from_ms: now - a, to_ms: now - b });
      B({ endedN: 1, lastEndMs: now - 7 * M }); EV = [sus(6.7 * M, 25000)]; v = fails('U43'); chk('U43 마지막 끝 7분 + 그 사이 PC 멈춤 = 0', v.length === 0, J(v));
      EV = []; v = fails('U43'); chk('U43 마지막 끝 7분 + PC 멈춤 없음 = 실패 1', v.length === 1 && /시작 안 됨 7분/.test(v[0].what) && !/멈춤 \d+분 뺌/.test(v[0].detail), J(v));
      B({ endedN: 1, lastEndMs: now - 20 * M }); EV = [sus(25 * M, 10 * M), sus(12 * M, 8 * M)]; v = fails('U43'); chk('U43 멈춤을 빼도 8분 = 실패 1, 겹친 구간 1번만 셈, 제목은 뺀 분', v.length === 1 && /시작 안 됨 8분/.test(v[0].what) && /멈춤 12분 뺌/.test(v[0].detail), J(v)); EV = []; }
    // 개선안 20261204090824_INC: 자가진단이 orch-batch 메모리에 적은 시작 대기 사유(setWaitWhy)를 10분 안이면 표시
    { const bm = require(path.join(dir, 'orch-batch.js')); const p0 = PROP[1]; PROP[1] = Object.assign({}, p0, { waitNote: '' }); B({ endedN: 1, lastEndMs: now - 30 * M }); const det = () => { const r = fails('U43'); return r.length === 1 ? r[0].detail : J(r); };
      bm.setWaitWhy('AI 가 다른 일 중', Date.now()); v = det(); chk('U43 waitWhy 있음 = 대기 사유 AI 가 다른 일 중', /대기 사유 AI 가 다른 일 중/.test(v) && !/대기 사유 기록 없음/.test(v), v);
      PROP[1] = Object.assign({}, p0, { waitNote: '부하 대기' }); v = det(); chk('U43 waitNote 와 waitWhy 둘 다 있음 = 같이 적음', /대기 사유 부하 대기, AI 가 다른 일 중/.test(v), v); PROP[1] = Object.assign({}, p0, { waitNote: '' });
      bm.setWaitWhy('AI 가 다른 일 중', Date.now() - 11 * M); v = det(); chk('U43 waitWhy 11분 지남 = 대기 사유 기록 없음', /대기 사유 기록 없음/.test(v), v);
      bm.setWaitWhy(''); v = det(); chk('U43 waitWhy 없음 = 대기 사유 기록 없음', /대기 사유 기록 없음/.test(v), v); PROP[1] = p0; }
    B({ endedN: 1, lastEndMs: now - 30 * M, paused: true }); chk('U43 멈춤 = 0', fails('U43').length === 0);
    B({ endedN: 2, lastEndMs: now - 30 * M }); chk('U43 항목 다 끝남(U46 이 봄) = 0', fails('U43').length === 0);
    B({ endedN: 1, lastEndMs: now - 30 * M, phase: 'plan' }); chk('U43 단계 plan = 0', fails('U43').length === 0);
    // 개선안 20261212193542_INC: 목록 안 반영 실패 진단(selfcheck.repair)도 진행으로 셈, 다음 항목 = 앞 차례 대기, 준비 확인이 아닌 첫 안. 실례 12-12 19:20 B20261212_102540
    { const rep = (id, a) => ({ type: 'selfcheck.repair', ms: now - a * M, id, decision: 'revise' });
      PROP = [{ id: 'a1', status: 'pending', title: 'a1', waitNote: '앞 차례 대기: z1' }, { id: 'a2', status: 'pending', title: 'a2', waitNote: '' }]; B({ endedN: 0, lastEndMs: now - 8 * M });
      EV = [rep('a2', 4)]; v = fails('U43'); chk('U43 마지막 끝 8분 + 목록 안 진단 4분 전 = 0', v.length === 0, J(v));
      EV = [rep('a2', 6)]; v = fails('U43'); chk('U43 목록 안 진단 6분 전 = 실패 1(6분)', v.length === 1 && /시작 안 됨 6분/.test(v[0].what), J(v));
      EV = [rep('z9', 4)]; v = fails('U43'); chk('U43 목록 밖 진단은 세지 않음 = 실패 1(8분)', v.length === 1 && /시작 안 됨 8분/.test(v[0].what), J(v)); EV = [];
      v = fails('U43'); chk('U43 첫 안 앞 차례 대기 = 다음 항목은 둘째 안, 사유 없는 안 1건', v.length === 1 && /다음 항목 a2 상태 pending/.test(v[0].detail) && /사유 없는 안 1건/.test(v[0].detail), J(v));
      PROP[0] = Object.assign({}, PROP[0], { waitNote: '준비 확인 next' }); v = fails('U43'); chk('U43 첫 안 준비 확인 = 다음 항목은 둘째 안', v.length === 1 && /다음 항목 a2 /.test(v[0].detail), J(v));
      PROP[1] = Object.assign({}, PROP[1], { waitNote: '앞 차례 대기: a1' }); v = fails('U43'); chk('U43 남은 안이 앞 차례 대기, 준비 확인뿐 = 종전대로 첫 안, 사유 없는 안 0건', v.length === 1 && /다음 항목 a1 /.test(v[0].detail) && /사유 없는 안 0건/.test(v[0].detail), J(v)); }
    PROP = [];
    // U47 같은 id 반영 실패 되풀이
    B({}); const F = (id, ago, o) => Object.assign({ type: 'selfcheck.autoapply', ms: now - ago * M, id, ok: false, status: 'apply-failed', title: 'GATE_PASS 판정' }, o);
    EV = [F('a2', 30), F('a2', 20)]; v = fails('U47'); chk('U47 같은 id 반영 실패 2회 = 실패 1', v.length === 1 && v[0].key === 'S13|U47|a2' && /2회 실패 a2/.test(v[0].what), J(v));
    EV = [F('a2', 20)]; chk('U47 실패 1회 = 0', fails('U47').length === 0);
    EV = [F('a2', 30, { status: 'pending' }), F('a2', 20, { status: 'pending' })]; chk('U47 준비 확인 돌려보냄(status pending) 2회 = 0', fails('U47').length === 0);
    EV = [F('a2', 30), F('a2', 20), F('a2', 10, { ok: true, status: 'applied' })]; chk('U47 실패 뒤 반영 성공 = 0', fails('U47').length === 0);
    EV = [F('z9', 30), F('z9', 20)]; chk('U47 목록 밖 안 = 0', fails('U47').length === 0);
    EV = [F('a2', 30 * 60), F('a2', 20)]; chk('U47 24시간 지난 실패 = 세지 않음', fails('U47').length === 0);
    EV = [F('a2', 30), F('a2', 20)]; PROP = [{ id: 'a2', status: 'applied', title: 'a2' }]; chk('U47 지금 반영 완료 = 0', fails('U47').length === 0); PROP = [];
    // U47 줄 이동 거짓 실패(개선안 20261203093532_SELF): 새로 어긋난 항목 건수 = 반영 전 기준 건수, 항목은 파일:줄만 다름
    { const PG = n => ({ at: '2026-12-02T19:50:00+09:00', by: 'VMO', what: `반영 전 게이트: 구문 검사 67개 파일 통과 · 반영 전부터 어긋난 항목 ${n}건 · 백업 태그 x` });
      const FL = (at, n, items) => ({ at, by: 'VMO', what: `반영 실패. 게이트에서 새로 어긋난 항목 ${n}건: ${items.join(' / ')} · 구문 검사 67개 파일 통과 · 대상 파일 2개 복원` });
      const I1 = ['S1 orch-orbit.js 정의 안 된 이름 \'JV_OBJS\': 169, 170줄 · 실행되는 순간 ReferenceError', 'S2 t_x.js 실패: exit 1 · FAIL orch-orbit.js:169'];
      const I2 = ['S1 orch-orbit.js 정의 안 된 이름 \'JV_OBJS\': 174, 175줄 · 실행되는 순간 ReferenceError', 'S2 t_x.js 실패: exit 1 · FAIL orch-orbit.js:174'];
      const P47 = hist => { PROP = [{ id: 'a2', status: 'apply-failed', title: 'a2', history: hist }]; };
      EV = [F('a2', 30), F('a2', 20)];
      P47([PG(2), FL('2026-12-02T19:58:00+09:00', 2, I1), PG(2), FL('2026-12-02T20:11:00+09:00', 2, I2)]); v = fails('U47');
      chk('U47 줄 이동 = 새 불일치 2건 = 반영 전 2건 + 파일:줄만 다름 → detail 줄 이동 거짓 실패', v.length === 1 && v[0].lineShift === true && /줄 이동 거짓 실패\(새로 어긋난 항목 2건 = 반영 전 기준 2건, 파일:줄만 다름: 174, 175줄, orch-orbit\.js:174/.test(v[0].detail) && /앞 실패 19:58 와 같은 항목, 위치만 다름/.test(v[0].detail), J(v));
      P47([PG(2), FL('2026-12-02T20:11:00+09:00', 2, I2)]); v = fails('U47'); chk('U47 줄 이동 앞 실패 기록 없어도 건수 같고 위치 있음 = 표시(앞 실패 문구 없음)', v.length === 1 && v[0].lineShift === true && !/앞 실패/.test(v[0].detail), J(v));
      P47([PG(1), FL('2026-12-02T20:11:00+09:00', 2, I2)]); v = fails('U47'); chk('U47 새 불일치 2건 ≠ 반영 전 1건 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false && !/줄 이동/.test(v[0].detail), J(v));
      P47([{ at: 'x', by: 'VMO', what: '반영 전 게이트: 구문 검사 통과 · 백업 태그 x' }, FL('2026-12-02T20:11:00+09:00', 1, ['S2 t_y.js 실패: exit 1 · FAIL 값 다름'])]); v = fails('U47'); chk('U47 반영 전 어긋남 0건 + 새 1건 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false, J(v));
      P47([PG(1), FL('2026-12-02T20:11:00+09:00', 1, ['S2 t_y.js 실패: exit 1 · FAIL 값 다름'])]); v = fails('U47'); chk('U47 건수 같아도 항목에 파일:줄 없음 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false, J(v));
      // 개선안 20261213161121_SELF: gate.pre(반영 전 항목 문장)가 있으면 건수 대신 문장으로 대조
      const G47 = (n, newBad, pre) => { P47([PG(n), FL('2026-12-02T20:11:00+09:00', newBad.length, newBad)]); PROP[0].gate = { ok: false, text: '', newBad, pre }; return fails('U47'); }; const OTH = 'S2 t_z.js 실패: exit 1 · FAIL orch-orbit.js:50 값 다름';
      v = G47(3, I2, [OTH, ...I1]); chk('U47 gate.pre 3건 중 2건과 위치만 다름(건수 다름) = 줄 이동 표시', v.length === 1 && v[0].lineShift === true && /새로 어긋난 항목 2건 = 반영 전 항목 문장과 대조, 파일:줄만 다름: 174, 175줄/.test(v[0].detail), J(v));
      v = G47(2, I2, [I1[0], OTH]); chk('U47 gate.pre 건수 같아도 문장이 다른 항목 있음 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false, J(v));
      v = G47(2, [I2[1], I2[1].replace('174', '180')], [I1[1], OTH]); chk('U47 gate.pre 1건에 새 항목 2건 짝 안 지음 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false, J(v));
      v = G47(1, [I2[1]], []); chk('U47 gate.pre 빈 목록 = 줄 이동 표시 없음', v.length === 1 && v[0].lineShift === false, J(v));
      { const L = n => `S2 t_x.js 실패: exit 1 · FAIL orch-orbit.js:${n} ${'가나다라 '.repeat(80)}`.slice(0, 300); v = G47(1, [L(1001)], [L(99)]); chk('U47 gate.pre 300자에서 잘린 문장, 줄 번호 자릿수 다름 = 줄 이동 표시', v.length === 1 && v[0].lineShift === true, J(v)); }
      PROP = []; v = fails('U47'); chk('U47 개선안 기록 없음 = 종전 detail(줄 이동 표시 없음)', v.length === 1 && v[0].lineShift === false && !/줄 이동/.test(v[0].detail), J(v)); }
    fs.rmSync(bf); chk('U47 진행 중 BATCH JOB 없음 = 0', fails('U47').length === 0);
    // U45 병렬 동시 수보다 적게 실행(개선안 20261202165313_SELF)
    { const opF = path.join(od, 'batch_opts.json'); fs.writeFileSync(opF, J({ par: 3 })); const ord = ['p1', 'p2', 'p3', 'p4'];
      const B45 = o => B(Object.assign({ ids: ord, order: ord, deps: { p4: ['p1'] }, endedN: 0, lastEndMs: now - 30 * M }, o));
      const PP = (id, t, o) => Object.assign({ id, status: 'pending', title: id, targets: [t] }, o);
      const set45 = (o1, o2, o3) => { PROP = [PP('p1', 'tools/VibeManager/a.js', o1), PP('p2', 'tools/VibeManager/b.js', Object.assign({ waitNote: '부하 대기' }, o2)), PP('p3', 'tools/VibeManager/c.js', o3), PP('p4', 'tools/VibeManager/d.js')]; };
      const ago = m => S(s => { if (s.u45) s.u45.since = now - m * M; }); const fresh = () => S(s => { delete s.u45; });
      set45(); B45({}); EV = []; fresh();
      chk('U45 첫 판정 = 기준 시각만 남김(0)', fails('U45').length === 0);
      ago(1); chk('U45 1분째(기준 2분 안) = 0', fails('U45').length === 0);
      ago(3); EV = [{ type: 'selfcheck', ms: now - 1 * M, sec: 60, why: '개선안 반영 게이트' }];
      // 개선안 20261216000441_INC: 반영 중 0건 정체는 U43 이 봄. U45 는 반영 중 1건 이상일 때만 판정
      v = fails('U45'); chk('U45 동시 3, 반영 중 0, pending 시작 가능 p1, p2, p3 3분째 = 0(U43 에 맡김) + 기준 시각 지움', v.length === 0 && !JSON.parse(fs.readFileSync(stF, 'utf8')).u45, J(v));
      set45(); PROP.find(p => p.id === 'p3').targets = ['tools/VibeManager/a.js']; fresh(); fails('U45'); ago(3); v = fails('U45'); chk('U45 반영 중 0, pending 시작 가능 2건(p1, p2) 3분째 = 0', v.length === 0, J(v));
      set45({ status: 'applying' }, null, { park: 'slow', parkNote: 'slow-skip' }); fresh(); fails('U45'); ago(3);
      v = fails('U45'); chk('U45 동시 3, 반영 중 1건(p1), 시작 가능 1건 더(p2) 3분째 = 실패 1(자가진단, 대기 사유 포함, p3 park, p4 는 앞 차례 p1)', v.length === 1 && v[0].key === `S13|U45|${ID}` && /병렬 1\/2건 실행 3분/.test(v[0].what) && /시작할 수 있는 항목 p2 /.test(v[0].detail) && /자가진단 .*개선안 반영 게이트/.test(v[0].detail) && /p2 부하 대기/.test(v[0].detail) && /부하 미확인/.test(v[0].detail), J(v)); EV = [];
      set45({ status: 'applying' }); fresh(); fails('U45'); ago(3); v = fails('U45'); chk('U45 반영 중 1건(p1) + 시작할 수 있는 p2, p3 = 실패 1(병렬 1/3)', v.length === 1 && /병렬 1\/3건/.test(v[0].what) && /반영 중 1건\(p1\)/.test(v[0].detail), J(v));
      set45({ status: 'applying' }, { status: 'applying' }, { status: 'applying' }); chk('U45 반영 중 3건 = 0 + 기준 시각 지움', fails('U45').length === 0 && !JSON.parse(fs.readFileSync(stF, 'utf8')).u45);
      set45(); PROP.forEach(p => { p.targets = ['tools/VibeManager/same.js']; }); fresh(); fails('U45'); ago(3); chk('U45 대상 파일 겹침(같이 할 수 있는 1건) = 0', fails('U45').length === 0);
      set45(); B45({ deps: { p2: ['p1'], p3: ['p1'], p4: ['p1'] } }); fresh(); fails('U45'); ago(3); chk('U45 앞 차례 p1 안 끝남(같이 할 수 있는 1건) = 0', fails('U45').length === 0);
      set45({ status: 'applying', targets: ['.claude/hooks/x.js'] }) /* 2026-12-10 공용 파일(workbench.js)은 묶음에 1건으로 바뀌어 단독 표본 = .claude */; B45({}); fresh(); fails('U45'); ago(3); chk('U45 반영 중 항목이 단독 항목(.claude) = 0', fails('U45').length === 0);
      set45(); B45({ paused: true }); fresh(); fails('U45'); ago(3); chk('U45 멈춤 = 0', fails('U45').length === 0);
      // 개선안 20261215024507_INC: 반영 차례 판정(orch-batch standable)을 같이 써서 park, userHold, 원인 안 대기 안을 세지 않음
      const PK = { park: 'slow', parkNote: 'slow-skip' }; const u45n = () => { fresh(); fails('U45'); ago(3); return fails('U45'); };
      set45(PK, PK); B45({}); chk('U45 pending 3건 중 2건 park(slow, slow-skip) 3분째 = 0', u45n().length === 0);
      set45(PK, { status: 'applying' }); v = u45n(); chk('U45 반영 중 p2, 3건 중 p1 park 3분째 = 실패 1(병렬 1/2, 시작 가능 p3)', v.length === 1 && /병렬 1\/2건/.test(v[0].what) && /시작할 수 있는 항목 p3 /.test(v[0].detail), J(v));
      set45({ userHold: true }, { userHold: true }); chk('U45 userHold 2건 = 0', u45n().length === 0);
      set45({ blockedBy: { id: 'c1' } }, { blockedBy: { id: 'c1' } }); PROP.push(PP('c1', 'tools/VibeManager/z.js')); chk('U45 원인 안(c1 pending)을 기다리는 안 2건 = 0', u45n().length === 0);
      { const real = require(path.join(dir, 'orch-batch')); const old = Object.assign({}, real); delete old.standable; mods['orch-batch'] = old;
        set45(PK, PK); chk('U45 standable 없는 예전 orch-batch + park 2건 = 0', u45n().length === 0); delete mods['orch-batch']; }
      B45({}); fs.writeFileSync(opF, J({ par: 1 })); fresh(); fails('U45'); ago(3); chk('U45 순차(동시 수 1) = 0', fails('U45').length === 0);
      fs.rmSync(opF, { force: true }); fresh(); PROP = []; fs.rmSync(bf, { force: true }); }
    // U59 항목이 남은 채 완료로 기록(개선안 20261204091332_SELF) · 343건 중 212건 끝 = 12-03 17:45 지적 수치
    { const HI = 'B20261203_U59'; const mdF = path.join(od, 'batches', `${HI}.md`); const ids = Array.from({ length: 343 }, (_, i) => `u59_${i}`); const left = ids.slice(212); const end = now - 60 * M;
      const H = o => Object.assign({ id: HI, topic: '요청', at: locT(now - 300 * M), end: locT(end), title: 'VM 멀티 프로젝트 P4', n: 343, done: 212, ended: 212, left, deferred: ['d1'] }, o); const hs = (...a) => fs.writeFileSync(hsF, a.map(J).join('\n') + '\n');
      const all = () => run().filter(i => String(i.key).startsWith('S13|U59|')); const md = s => { fs.mkdirSync(path.dirname(mdF), { recursive: true }); fs.writeFileSync(mdF, `# 요청\n\n마무리 ${locT(end)} · 끝 212/343건 · 끝나지 않음 u59_212(${s})\n`); };
      fs.rmSync(bf, { force: true }); rq([]); PROP = left.map((id, i) => ({ id, title: id, status: i < 3 ? 'applying' : 'pending', targets: [] }));
      hs(H({})); v = all(); chk('U59 343건 중 212건 끝 + 완료 기록 = 실패 1(남은 131건, 지금 상태 포함)', v.length === 1 && v[0].level === 'fail' && v[0].key === `S13|U59|${HI}` && /남은 항목 131건/.test(v[0].what) && /끝 212\/343/.test(v[0].detail) && /applying 3건, pending 128건/.test(v[0].detail), J(v));
      md('12시간 동안 끝난 항목 없음'); v = all(); chk('U59 정체로 마무리 = 실패 1(사유 포함)', v.length === 1 && v[0].level === 'fail' && /마무리 사유 12시간 동안 끝난 항목 없음/.test(v[0].detail), J(v));
      md(`사용자 중단 ${locT(end)}`); v = all(); chk('U59 사용자 중단 = 경고 1(실패 아님)', v.length === 1 && v[0].level === 'warn' && /사용자 중단/.test(v[0].what), J(v)); fs.rmSync(mdF, { force: true });
      hs(H({ left: undefined })); v = all(); chk('U59 left 칸 없음 = n - ended 로 131건', v.length === 1 && /남은 항목 131건/.test(v[0].what), J(v));
      hs(H({ left: [], ended: 343, done: 340 })); chk('U59 343건 다 끝남(추가 항목 d1 은 세지 않음) = 0', all().length === 0);
      hs(H({}), H({ left: [], ended: 343, end: locT(now - 10 * M) })); chk('U59 같은 id 다시 마무리, 마지막 줄은 다 끝남 = 0', all().length === 0);
      hs(H({ end: locT(now - 25 * 60 * M) })); chk('U59 25시간 전 완료 기록 = 0', all().length === 0);
      hs(H({ left: [], ended: 343 })); const B59 = o => fs.writeFileSync(bf, J(Object.assign({ id: HI, phase: 'run', at: locT(now - 300 * M), ids, order: ids, endedN: 212, runMs: now - 200 * M, lastEndMs: now - 1 * M }, o)));
      B59({}); v = all(); chk('U59 완료 기록 뒤 batch.json 에 131건 남음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /완료 기록 뒤에도 남은 항목 131건/.test(v[0].what), J(v));
      B59({ endedN: 343 }); chk('U59 batch.json 남음, 항목은 다 끝남 = 0', all().length === 0);
      B59({ at: locT(now - 30 * M) }); chk('U59 완료 뒤 같은 id 로 다시 시작 = 0', all().length === 0);
      B59({ id: 'B_OTHER' }); chk('U59 다른 BATCH JOB 진행 중 = 0', all().length === 0);
      fs.rmSync(hsF, { force: true }); chk('U59 완료 기록 없음 = 0', all().length === 0); fs.rmSync(bf, { force: true }); PROP = []; }
    // U52 반영 전 점검에 오래 머묾(개선안 20261204042623_SELF_2) · 12-03 13:20:40~45 에 고른 항목이 창 다시 로드 뒤 28분 머문 실례
    { const ord = ['q1', 'q2', 'q3', 'q4']; const n52 = Date.now(); CLOCK = n52; const Q =(id, ago, o) => Object.assign({ id, status: 'pending', autoTried: true, autoMs: n52 - ago, title: `항목 ${id}`, targets: ['a.js'] }, o); const B52 = o => B(Object.assign({ ids: ord, order: ord, endedN: 0, lastEndMs: n52 }, o));
      B52({}); EV = []; PROP = [Q('q1', 2 * M), Q('q2', 2 * M - 1000), Q('q3', 40 * M, { status: 'applying', applyStartMs: n52 - 38 * M }), Q('q4', 40 * M, { autoTried: false })];
      chk('U52 통과 표본: 점검 2분째 2건, AI 가 고치는 중, 다시 대기로 돌아간 항목 = 0', fails('U52').length === 0, J(fails('U52')));
      PROP = [Q('q1', 9 * M)]; chk('U52 통과 표본: 1건 9분째(기준 10분) = 0', fails('U52').length === 0, J(fails('U52')));
      PROP = [Q('q1', 9 * M), Q('q2', 5 * M)]; chk('U52 통과 표본: 시작이 4분 다른 2건 = 따로 셈, 0', fails('U52').length === 0, J(fails('U52')));
      PROP = [Q('zz', 30 * M)]; chk('U52 통과 표본: 목록 밖 항목 = 0', fails('U52').length === 0);
      PROP = [Q('q1', 30 * M, { status: 'approved', history: [{ at: new Date(n52 - 1 * M).toISOString(), by: '사용자', what: '승인' }] })]; chk('U52 통과 표본: 앞 시도 30분 전, 1분 전 승인 = 0', fails('U52').length === 0, J(fails('U52')));
      PROP = [Q('q1', 28 * M), Q('q2', 28 * M - 2000), Q('q3', 28 * M - 5000)]; EV = [{ type: 'selfcheck', ms: n52 - 29 * M, sec: 20, why: '정기', pid: 11 }, { type: 'selfcheck', ms: n52 - 27.5 * M, sec: 90, why: '개선안 반영 게이트', pid: 12 }];
      v = fails('U52'); chk('U52 실패 표본: 같은 시각에 시작한 3건 28분째 = 묶음 1건(창 다시 로드, 자가진단 표시)', v.length === 1 && v[0].key === `S13|U52|${ID}|${n52 - 28 * M}` && /항목 3건 반영 전 점검 28분째\(기준 8분\)/.test(v[0].what) && /1번 q1\(pending\)/.test(v[0].detail) && /3번 q3/.test(v[0].detail) && !/창 다시 로드 기록 없음/.test(v[0].detail) && /개선안 반영 게이트 90초/.test(v[0].detail), J(v));
      EV = [{ type: 'watch.suspend', ms: n52 - 2 * M, from_ms: n52 - 27 * M, to_ms: n52 - 2 * M }]; chk('U52 통과 표본: 28분 중 25분 PC 멈춤 = 0', fails('U52').length === 0, J(fails('U52'))); EV = [];
      PROP = [Q('q1', 9 * M), Q('q2', 9 * M - 3000)]; v = fails('U52'); chk('U52 실패 표본: 함께 시작한 2건 9분째 = 실패 1(기준 8분)', v.length === 1 && /항목 2건/.test(v[0].what), J(v));
      PROP = [Q('q2', 11 * M, { status: 'approved' })]; v = fails('U52'); chk('U52 실패 표본: approved 1건 11분째 = 실패 1(기준 10분)', v.length === 1 && /항목 1건 반영 전 점검 11분째\(기준 10분\)/.test(v[0].what) && /2번 q2\(approved\)/.test(v[0].detail), J(v));
      B52({ phase: 'plan' }); chk('U52 단계 plan = 0', fails('U52').length === 0); fs.rmSync(bf, { force: true }); chk('U52 진행 중 BATCH JOB 없음 = 0', fails('U52').length === 0); PROP = [];
      const u52 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U52'); chk('원장 U52 preGateSlow active + 감지기 함수 있음', !!u52 && u52.detector === 'preGateSlow' && u52.status === 'active' && typeof uc.DETECTORS.preGateSlow === 'function'); CLOCK = now; }
    // U79, U80 완료 항목이 다시 시작 또는 대기(개선안 20261214000610_SELF) · 12-05 묶음 끝 되돌림 되풀이 실례
    { const n79 = Date.now(); const B79 = o => B(Object.assign({ ids: ['r1', 'r2', 'r3'], order: ['r1', 'r2', 'r3'], ms: n79 - 300 * M, lastEndMs: n79 }, o));
      const st79 = (id, ago) => ({ type: 'apply.start', ms: n79 - ago * M, wave: id, label: `개선안 반영 항목 ${id}` }); const en79 = (id, ago, o) => Object.assign({ type: 'selfcheck.autoapply', ms: n79 - ago * M, id, ok: true, status: 'applied' }, o);
      const P79 = (id, status, history) => ({ id, status, title: `항목 ${id}`, targets: ['a.js'], history: history || [] }); const back = ago => ({ at: new Date(n79 - ago * M).toISOString(), by: 'VMO', what: '먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남(어느 안 때문인지 가리지 않음): S2 t_packs.js 실패' });
      B79({}); PROP = [P79('r1', 'applied'), P79('r2', 'applying'), P79('r3', 'pending')]; EV = [st79('r1', 60), en79('r1', 55), st79('r2', 50)];
      chk('U79 통과 표본: 1번 시작, 1번 완료, 다음 항목 실행 중 = 0', fails('U79').length === 0, J(fails('U79')));
      PROP = [P79('r1', 'applied'), P79('r2', 'pending')]; EV = [st79('r1', 60), en79('r1', 55, { ok: false, status: 'apply-failed' }), st79('r1', 50), en79('r1', 45), en79('r2', 40, { ok: false, status: 'pending' })];
      chk('U79 통과 표본: 완료 전 실패 뒤 재시도, 완료된 적 없는 대기 = 0', fails('U79').length === 0, J(fails('U79')));
      PROP = [P79('zz', 'pending'), P79('r1', 'applied')]; EV = [en79('zz', 60), st79('zz', 50), en79('r1', 400), st79('r1', 60), en79('r1', 55)];
      chk('U79 통과 표본: 목록 밖 항목, BATCH JOB 시작 전 완료 기록 = 0', fails('U79').length === 0, J(fails('U79')));
      PROP = [P79('r1', 'applied')]; B79({ ms: n79 - 3000 * M }); EV = [en79('r1', 2000), st79('r1', 1900), en79('r1', 1890)]; chk('U79 통과 표본: 되풀이가 24시간 전이고 지금 완료 = 0', fails('U79').length === 0, J(fails('U79'))); B79({});
      PROP = [P79('r1', 'pending', [back(50)])]; EV = [st79('r1', 60), en79('r1', 55)];
      v = fails('U79'); chk('U79 실패 표본: 완료 뒤 다시 대기 = 실패 1(되돌림 사유 표시)', v.length === 1 && v[0].key === `S13|U79|${ID}` && /완료 항목 1건 다시 시작 또는 대기/.test(v[0].what) && /1번 r1 /.test(v[0].detail) && /지금 pending/.test(v[0].detail) && /묶음 끝 게이트에서 새로 어긋남/.test(v[0].detail), J(v));
      v = run().filter(i => i.level === 'fail' && (i.uid === 'U79' || i.uid === 'U80')); chk('U79, U80 같은 감지기 결과 key 같음 = 결과 1건(S13|U79|<BATCH JOB>)', v.length === 1 && v[0].key === `S13|U79|${ID}`, J(v));
      PROP = [P79('r1', 'applied')]; EV = [st79('r1', 60), en79('r1', 55), st79('r1', 40)];
      v = fails('U79'); chk('U79 실패 표본: 완료 뒤 다시 시작 = 실패 1', v.length === 1 && /뒤 시작 1번, 반영 끝 0번/.test(v[0].detail) && /사유 기록 없음/.test(v[0].detail) && v[0].ms === n79 - 40 * M, J(v));
      PROP = [P79('r1', 'applied'), P79('r2', 'applied')]; EV = [en79('r1', 90), en79('r2', 90), en79('r1', 60), en79('r2', 60), en79('r2', 30)];
      v = fails('U79'); chk('U79 실패 표본: 시작 기록 없이 완료가 되풀이된 2건 = BATCH JOB 1건, 많은 항목 먼저', v.length === 1 && /완료 항목 2건/.test(v[0].what) && /^2번 r2 .*반영 끝 2번.* · 1번 r1 .*반영 끝 1번/.test(v[0].detail), J(v));
      fs.rmSync(bf, { force: true }); chk('U79 진행 중 BATCH JOB 없음 = 0', fails('U79').length === 0); PROP = []; EV = [];
      const L79 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []; const u79 = L79.find(i => i.id === 'U79'); const u80 = L79.find(i => i.id === 'U80');
      chk('원장 U79 batchItemRepeat active + 감지기 함수 있음', !!u79 && u79.detector === 'batchItemRepeat' && u79.status === 'active' && typeof uc.DETECTORS.batchItemRepeat === 'function');
      chk('원장 U80 batchItemRepeat active', !!u80 && u80.detector === 'batchItemRepeat' && u80.status === 'active'); }
    { const L0 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []; const want = { U59: 'batchPrematureDone', U41: 'batchGateBlocked', U43: 'batchJobStall', U44: 'batchJobStall', U45: 'batchParallelUnderrun', U46: 'batchStepStall', U47: 'gatePassRepeatFail' };
      chk('원장 U41, U43, U44, U45, U46, U47, U59 active + 감지기 함수 있음', Object.entries(want).every(([id, d]) => { const u = L0.find(i => i.id === id); return u && u.detector === d && u.status === 'active' && typeof uc.DETECTORS[d] === 'function'; })); }
    for (const f of [bf, rqF, gbF, hsF]) fs.rmSync(f, { force: true }); fs.rmSync(path.join(root, 'Doc', 'vm_multi_project'), { recursive: true, force: true }); S(s => { delete s.u41; }); [INC, PROP, EV] = keep; }
  // U42 앞 단계 산출물 없이 시작한 작업(개선안 20261202145103_SELF) · events.jsonl 14708~14726 실례(J20261202_135855 SSP0046, 시각만 지금 기준)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U42|'));
    const t0 = now - 30 * M; const JB = 'J20261202_135855'; const base = { job: JB, screen: 'SSP0046', wb: `${JB}:SSP0046` };
    const WHY = '[ERROR] 원장 없음: Doc\\verify\\SSP0046\\verify_ledger.csv. 🔎 CheckList 먼저 실행'; const SIG = 'S8.checklistRun | [ERROR] 원장 없음: <path> 🔎 CheckList 먼저 실행';
    const mk = (endO, incO) => [Object.assign({ type: 'job.item.start', ms: t0, label: '🔎 CheckList 전체기능 재점검' }, base),
      Object.assign({ type: 'step.sub.end', ms: t0 + 212975, name: '[작업 1/2] CheckList 전체(run_verify)', ms_run: 212975 }, base),
      Object.assign({ type: 'step.sub.end', ms: t0 + 214113, name: '[작업 2/2] 미검증 분류(unverified_resolve)', ms_run: 210 }, base),
      Object.assign({ type: 'incident', ms: t0 + 214141, id: '20261202_140229_R1_SSP0046', rule: 'R1', screen: 'SSP0046', sig: SIG }, incO),
      Object.assign({ type: 'job.item.end', ms: t0 + 214258, label: '🔎 CheckList 전체기능 재점검', status: 'fail', ms_run: 214258, why: WHY }, base, endO)];
    EV = mk(); let v = fails();
    chk('U42 실례(원장 없음 + 먼저 실행, 213초 측정 뒤 실패) = 실패 1', v.length === 1 && v[0].key === `S13|U42|${JB}|SSP0046` && /앞 단계 산출물 없이 시작한 작업 SSP0046 213초 뒤 실패/.test(v[0].what) && /CheckList 전체\(run_verify\) 213초/.test(v[0].detail) && /20261202_140229_R1_SSP0046/.test(v[0].detail), J(v));
    EV = mk({ why: '1단계 실패' }); v = fails(); chk('U42 why 에 문구 없음 + 사건 sig 에 있음 = 실패 1', v.length === 1 && /사유 S8\.checklistRun/.test(v[0].detail), J(v));
    EV = mk({ why: '1단계 실패' }, { sig: 'S8.checklistRun | exit 7' }); chk('U42 why, 사건 sig 둘 다 문구 없음 = 0', fails().length === 0);
    EV = mk({}, { screen: 'SCP0005' }).filter(e => e.type !== 'incident' || e.screen === 'SSP0046'); chk('U42 사건이 다른 화면이어도 why 로 판정 = 실패 1', fails().length === 1);
    EV = mk({ status: 'done' }); chk('U42 작업 성공(status done) = 0', fails().length === 0);
    EV = mk({ status: 'cancel' }); chk('U42 작업 취소 = 0', fails().length === 0);
    EV = mk().map(e => Object.assign({}, e, { ms: e.ms - 25 * 60 * M })); chk('U42 24시간 지난 기록 = 0', fails().length === 0);
    EV = mk().filter(e => e.type !== 'step.sub.end'); v = fails(); chk('U42 세부 단계 기록 없음 = job.item.end ms_run 214초', v.length === 1 && /214초 뒤 실패/.test(v[0].what) && /job\.item\.end ms_run/.test(v[0].detail), J(v));
    EV = mk().concat(mk().map(e => Object.assign({}, e))); chk('U42 같은 작업, 화면 2줄 = 1건', fails().length === 1);
    { const u42 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U42'); chk('원장 U42 prereqMissingRun active + 감지기 함수 있음', !!u42 && u42.detector === 'prereqMissingRun' && u42.status === 'active' && typeof uc.DETECTORS.prereqMissingRun === 'function'); }
    [INC, PROP, EV] = keep; }
  // U39 같은 업무, 같은 화면 두 번 실행(개선안 20261201084318_SELF) · events.jsonl J20261201_065730, J20261201_065734 실례(시각 차이만 그대로, 기준은 지금)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U39|'));
    const A = 'J20261201_065730', B = 'J20261201_065734', LB = '🔎 CheckList 전체기능 재점검'; const t0 = now - 30 * M; const S = s => t0 + s * 1000;
    const mk = (o = {}) => [
      { type: 'job.start', job: A, label: LB, ms: S(0) },
      ...['SCP0028', 'SSP0005', 'SSP0014'].map((s, i) => ({ type: 'job.item.start', job: A, label: LB, screen: s, try: 1, ms: S(0) + i })),
      { type: 'job.start', job: o.bJob || B, label: o.bLabel || LB, ms: S(o.bStart != null ? o.bStart : 3) },
      { type: 'job.item.end', job: A, label: LB, screen: 'SSP0005', status: 'fail', ms: S(74) },
      { type: 'job.item.start', job: o.bJob || B, label: o.bLabel || LB, screen: 'SSP0005', try: 1, ms: S(89) },
      { type: 'job.item.end', job: A, label: LB, screen: 'SCP0028', status: 'fail', ms: S(221) },
      { type: 'job.item.start', job: o.bJob || B, label: o.bLabel || LB, screen: 'SCP0028', try: 1, ms: S(222) },
      ...(o.noEnd ? [] : [{ type: 'job.item.end', job: A, label: LB, screen: 'SSP0014', status: 'cancel', ms: S(859) }, { type: 'job.end', job: A, label: LB, status: 'stopped', ms: S(859) }]),
      { type: 'job.item.start', job: o.bJob || B, label: o.bLabel || LB, screen: 'SSP0014', try: 1, ms: S(863) },
    ];
    EV = mk(); let v = fails();
    chk('U39 실례(3초 간격 두 작업, 3화면 차례 대기 뒤 실행) = 실패 1', v.length === 1 && v[0].key === `S13|U39|${A}|${B}` && /같은 화면 두 번 실행 3화면/.test(v[0].what) && /SSP0005\(앞 작업 .+, 뒤 작업 화면 시작 .+ 차례 대기 뒤\)/.test(v[0].detail) && /3초 뒤/.test(v[0].detail), J(v));
    EV = mk({ bStart: 900 }); chk('U39 뒤 작업이 앞 작업 모든 화면 끝난 뒤 시작 = 0', fails().length === 0, J(fails()));
    EV = mk({ bStart: 100 }); v = fails(); chk('U39 SSP0005 끝(74초) 뒤 시작 = 남은 2화면만 실패 1', v.length === 1 && /2화면/.test(v[0].what) && !/SSP0005\(/.test(v[0].detail), J(v));
    EV = mk({ bLabel: '📐 UI 설계서' }); chk('U39 다른 업무 = 0', fails().length === 0);
    EV = mk({ bJob: A }).filter((e, i, a) => !(e.type === 'job.start' && a.findIndex(w => w.type === 'job.start') !== i)).map(e => (e.type === 'job.item.start' && (e.ms || 0) > S(10) ? Object.assign({}, e, { try: 2 }) : e)); chk('U39 같은 작업 재시도(try 2) = 0', fails().length === 0, J(fails()));
    EV = mk({ noEnd: true }).filter(e => e.screen !== 'SSP0005' && e.screen !== 'SCP0028' || e.job === A); v = fails(); chk('U39 앞 작업 끝 기록 없음(실행 중) = 실패 1, 실행 중 표시', v.length === 1 && /SSP0014\(앞 작업 .+~실행 중/.test(v[0].detail), J(v));
    EV = mk({ noEnd: true }).concat([{ type: 'user.stop', job: A, ms: S(500) }]).filter(e => !(e.job === B && e.type === 'job.item.start' && e.screen !== 'SSP0014')); v = fails(); chk('U39 앞 작업 그 화면 끝 없음 + 중지 기록 500초 = 중지 시각을 끝으로 씀', v.length === 1 && /SSP0014\(앞 작업 .+ 작업 끝/.test(v[0].detail), J(v));
    EV = mk({ bStart: 600 }).filter(e => !(e.type === 'job.item.end' && e.screen === 'SSP0014') && e.type !== 'job.end').concat([{ type: 'job.delete', job: A, ms: S(500) }]); chk('U39 앞 작업 삭제(500초) 뒤 시작 = 0', fails().length === 0, J(fails()));
    EV = mk().map(e => Object.assign({}, e, { ms: e.ms - 25 * 60 * M })); chk('U39 24시간 지난 기록 = 0', fails().length === 0);
    EV = mk().concat(mk().map(e => Object.assign({}, e))); chk('U39 같은 작업 쌍 2줄 = 1건', fails().length === 1);
    { const u39 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U39'); chk('원장 U39 duplicateJobRun active + 감지기 함수 있음', !!u39 && u39.detector === 'duplicateJobRun' && u39.status === 'active' && typeof uc.DETECTORS.duplicateJobRun === 'function'); }
    [INC, PROP, EV] = keep; }
  // U48 시작 주체 없는 실행 중 VMW 작업(개선안 20261203112018_SELF) · events.jsonl 실례 J20261204_163913 은 job.start 에 시작 주체 칸 없음
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U48|'));
    const ID = 'J20261204_163913', LB = '🔎 CheckList 전체기능 재점검'; const t0 = now - 10 * M;
    const base = (o = {}) => [Object.assign({ type: 'job.start', job: ID, label: LB, total: 1, pending: 1, pid: 3944, ms: t0 }, o), { type: 'job.item.start', job: ID, screen: 'SSP0046', label: LB, try: 1, ms: t0 + 30 }];
    const keepProcs = uc._initOpts().procs; uc._initOpts().procs = () => [{ ev: 'start', mod: 'workbench', pid: 4321, ms: t0 + 5000 }, { ev: 'start', mod: 'orch-state', pid: 9, ms: t0 + 5000 }];
    EV = base(); let v = fails();
    chk('U48 시작 주체 없는 실행 중 작업 = 실패 1, PID 근거', v.length === 1 && v[0].key === `S13|U48|${ID}|${t0}` && /시작 주체 기록 없음/.test(v[0].what) && /PID 4321/.test(v[0].detail) && !/PID 9\b/.test(v[0].detail), J(v));
    EV = base({ by: '사용자' }); chk('U48 job.start by 있음 = 0', fails().length === 0, J(fails()));
    EV = base({ origin: 'VMO 재수행' }); chk('U48 job.start origin 있음 = 0', fails().length === 0);
    EV = [{ type: 'job.request', job: ID, screen: 'SSP0046', action: 'rerun', by: 'VMO 에이전트', ms: t0 - 1000 }].concat(base()); chk('U48 시작 전 job.request rerun = 0', fails().length === 0);
    EV = [{ type: 'job.request', job: ID, screen: 'SSP0046', action: 'stop', by: '사용자', ms: t0 - 1000 }].concat(base()); chk('U48 job.request stop 은 근거 아님 = 실패 1', fails().length === 1);
    EV = [{ type: 'job.item.requeue', job: ID, screen: 'SSP0046', ms: t0 - 500 }].concat(base()); chk('U48 시작 전 job.item.requeue = 0', fails().length === 0);
    EV = [{ type: 'job.request', job: ID, action: 'rerun', by: 'VMO', ms: t0 - 5 * M }].concat(base()); chk('U48 120초 넘은 요청 = 실패 1', fails().length === 1);
    EV = base().concat([{ type: 'job.end', job: ID, status: 'done', ms: t0 + 60000 }]); chk('U48 끝난 작업 = 0', fails().length === 0);
    EV = base().concat([{ type: 'job.end', job: ID, ms: t0 + 60000 }, { type: 'job.start', job: ID, label: LB, ms: t0 + 120000 }]); v = fails(); chk('U48 끝난 뒤 다시 시작(주체 없음) = 실패 1, 마지막 시작 기준', v.length === 1 && v[0].ms === t0 + 120000, J(v));
    EV = base().map(e => Object.assign({}, e, { ms: e.ms - 25 * 60 * M })); chk('U48 24시간 지난 기록 = 0', fails().length === 0);
    EV = [{ type: 'job.item.start', job: '', screen: 'SCP0028', label: LB, ms: t0 }]; v = fails(); chk('U48 작업 ID 없는 실행 중 화면 = 실패 1', v.length === 1 && /작업 ID 없는 VMW 실행 SCP0028/.test(v[0].what), J(v));
    EV = [{ type: 'job.item.start', job: '', screen: 'SCP0028', ms: t0 }, { type: 'job.item.end', job: '', screen: 'SCP0028', ms: t0 + 1000 }]; chk('U48 작업 ID 없는 실행이 끝남 = 0', fails().length === 0);
    uc._initOpts().procs = keepProcs;
    { const u48 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U48'); chk('원장 U48 jobOriginMissing active + 감지기 함수 있음', !!u48 && u48.detector === 'jobOriginMissing' && u48.status === 'active' && typeof uc.DETECTORS.jobOriginMissing === 'function'); }
    [INC, PROP, EV] = keep; }
  // U60 프로젝트 도입 BATCH JOB 안의 목적과 다른 실제 실행(개선안 20261204091335_SELF · 2026-12-03 18:18 지적 '실제 E2E을 왜 실행하나요?')
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const J = e => JSON.stringify(e); const bF = path.join(vibeDir, 'orch', 'batch.json'); const bKeep = fs.existsSync(bF) ? fs.readFileSync(bF, 'utf8') : null;
    const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U60|'));
    const keepProcs = uc._initOpts().procs; let PR = []; uc._initOpts().procs = () => PR;
    const PRJ = { id: 'BQ20261202_110738xxxxxxx', title: 'VM 멀티 프로젝트 P8 SAMWON 시범', after: 'Doc/vm_multi_project/p7/GATE_PASS', text: 'VM 멀티 프로젝트 P8 SAMWON 시범.' };
    const REG = { id: 'BQ20261203_REGROUP_F', title: '보완 프로젝트: 기능 추가', group: '기능 추가', origin: 'regroup', text: '보완 프로젝트: 기능 추가. 실제 재측정(row_run, CheckList, E2E)이 필요한 항목은 사람 결정으로 넘김.' };
    const bat = (req, o) => W('.vibe/orch/batch.json', Object.assign({ id: 'B_U60', topic: '요청', phase: 'run', ms: now - 70 * M, runMs: now - 60 * M, lastEndMs: now - 5 * M, order: [], ids: [], req }, o || {}));
    const E2E = (o = {}) => Object.assign({ type: 'proc.start', cmd: 'cmd /c tools\\E2E\\run-e2e.cmd smoke SCP0028', screen: 'SCP0028', ms: now - 30 * M }, o);
    let v;
    bat(PRJ); EV = [E2E()]; v = fails(); chk('U60 프로젝트 도입 요청 실행 중 E2E 시작 = 실패 1', v.length === 1 && v[0].key === 'S13|U60|B_U60' && /목적\(프로젝트 도입\)과 다른 실행 E2E 1건/.test(v[0].what) && /SCP0028/.test(v[0].detail), J(v));
    EV = [E2E({ cmd: 'python tools/Harness/verify/e2e_suite.py --selftest' })]; chk('U60 --selftest = 0', fails().length === 0, J(fails()));
    EV = [E2E({ ms: now - 65 * M })]; chk('U60 BATCH JOB 실행 전 시작 = 0', fails().length === 0);
    EV = [E2E({ by: '사용자' })]; chk('U60 사용자가 시작 = 0', fails().length === 0);
    EV = [E2E({ cmd: 'node tools/VibeManager/test/run_all.js tools/VibeManager' })]; chk('U60 실제 실행 아닌 명령 = 0', fails().length === 0);
    EV = [{ type: 'job.start', job: 'J20261203_181000', label: '🔎 CheckList 전체기능 재점검', ms: now - 20 * M }]; v = fails(); chk('U60 job.start CheckList = 실패 1', v.length === 1 && /CheckList 1건/.test(v[0].what), J(v));
    bat(PRJ, { phase: 'done', lastEndMs: now - 40 * M }); EV = [E2E()]; chk('U60 BATCH JOB 끝난 뒤 시작 = 0', fails().length === 0, J(fails()));
    bat({ id: 'BQ_R', title: '보완 프로젝트: 보완', group: '보완', text: '보완 항목 처리.' }); EV = [E2E()]; chk('U60 실제 실행 제한 없는 요청(group 보완) = 0', fails().length === 0, J(fails()));
    bat(REG); EV = [{ type: 'claude.start', source: 'orch', label: '개선안 반영 row_run 시험별 기록', childPid: 7001, ms: now - 31 * M }]; PR = [{ ev: 'start', mod: '', pid: 7002, ppid: 7001, cmd: 'python tools/Harness/verify/row_run.py SSP0046 R12', ms: now - 30 * M }];
    v = fails(); chk('U60 재측정 사람 결정 요청 + procs.jsonl row_run = 실패 1, 항목 제목', v.length === 1 && /목적\(기능 추가\)과 다른 실행 화면 측정 1건/.test(v[0].what) && /항목 'row_run 시험별 기록'/.test(v[0].detail), J(v));
    PR = []; fs.rmSync(bF, { force: true }); EV = [E2E()]; chk('U60 batch.json 없음 = 0', fails().length === 0);
    uc._initOpts().procs = keepProcs; if (bKeep != null) fs.writeFileSync(bF, bKeep);
    { const u60 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U60'); chk('원장 U60 batchOffPurposeItem active + 감지기 함수 있음', !!u60 && u60.detector === 'batchOffPurposeItem' && u60.status === 'active' && typeof uc.DETECTORS.batchOffPurposeItem === 'function'); }
    [INC, PROP, EV] = keep; }
  // U103 GATE 판정이 상세 목록을 되풀이해 만듦(개선안 20261212093025_SELF) · 12-09 실례 = p12 GATE_PASS 3번(P12 GATE 판정 20건, P9 표기 12건, 9건)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const J = e => JSON.stringify(e); const od = path.join(vibeDir, 'orch'); const hF = path.join(od, 'batch_history.jsonl');
    const hKeep = fs.existsSync(hF) ? fs.readFileSync(hF, 'utf8') : null; const G = 'Doc/u103/GATE_PASS'; const gF = path.join(root, G);
    const fails = () => run().filter(i => String(i.key).startsWith('S13|U103|'));
    const H = (id, endMs, title, n, left, gate) => ({ id, topic: '요청', at: locT(endMs - 60 * M), end: locT(endMs), title, gate: gate == null ? G : gate, n, done: n, ended: n - (left || []).length, left: left || [] });
    const put = rows => { fs.mkdirSync(od, { recursive: true }); fs.writeFileSync(hF, rows.map(r => JSON.stringify(r)).join('\n') + '\n'); };
    let v; fs.rmSync(gF, { force: true });
    put([H('B1g1', now - 300 * M, 'P12 GATE 판정', 20), H('B1g2', now - 200 * M, 'P9 VibeCore 분리 GATE 판정', 12), H('B1g1', now - 100 * M, 'P9 VibeCore 분리 GATE 판정', 9)]);
    v = fails(); chk('U103 같은 gate GATE 판정 상세 끝 3번 + gate 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && v[0].key === `S13|U103|${G}` && /3번 다시 만들어/.test(v[0].what) && /상세 합 41건/.test(v[0].detail), J(v));
    put([H('B1g1', now - 300 * M, 'P12 GATE 판정', 20), H('B1g2', now - 200 * M, 'P12 GATE 판정', 12)]); chk('U103 2번 = 0', fails().length === 0, J(fails()));
    put([H('B1g1', now - 300 * M, 'P12 GATE 판정', 20), H('B1g2', now - 200 * M, 'P12 GATE 판정', 12, ['x']), H('B1g3', now - 100 * M, 'P12 GATE 판정', 9)]); chk('U103 남은 항목 있는 줄은 셈에서 뺌 = 0', fails().length === 0, J(fails()));
    put([H('B1', now - 300 * M, 'P12 진행', 20), H('B2', now - 200 * M, 'P12 진행', 12), H('B3', now - 100 * M, 'P12 진행', 9)]); chk('U103 GATE 판정 아닌 BATCH JOB = 0', fails().length === 0, J(fails()));
    put([H('B1g1', now - 300 * M, 'A GATE 판정', 20), H('B1g2', now - 200 * M, 'A GATE 판정', 12, null, 'Doc/u103/OTHER'), H('B1g3', now - 100 * M, 'A GATE 판정', 9)]); chk('U103 gate 다르면 따로 셈 = 0', fails().length === 0, J(fails()));
    put([H('B1g1', now - 3000 * M, 'P GATE 판정', 20), H('B1g2', now - 2900 * M, 'P GATE 판정', 12), H('B1g3', now - 2800 * M, 'P GATE 판정', 9)]); chk('U103 마지막 끝이 24시간 넘음 = 0', fails().length === 0, J(fails()));
    put([H('B1g1', now - 300 * M, 'P GATE 판정', 20), H('B1g2', now - 200 * M, 'P GATE 판정', 12), H('B1g3', now - 100 * M, 'P GATE 판정', 9)]); fs.mkdirSync(path.dirname(gF), { recursive: true }); fs.writeFileSync(gF, 'ok');
    v = fails(); chk('U103 gate 파일 지금 있음 = 경고 1', v.length === 1 && v[0].level === 'warn', J(v)); fs.rmSync(path.join(root, 'Doc', 'u103'), { recursive: true, force: true });
    if (hKeep != null) fs.writeFileSync(hF, hKeep); else fs.rmSync(hF, { force: true });
    { const u103 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U103'); chk('원장 U103 batchDetailRegenLoop active + 감지기 함수 있음', !!u103 && u103.detector === 'batchDetailRegenLoop' && u103.status === 'active' && typeof uc.DETECTORS.batchDetailRegenLoop === 'function'); }
    [INC, PROP, EV] = keep; }
  // U81 BATCH JOB 끝난 항목 다시 수행(개선안 20261211225900_SELF)
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const J = e => JSON.stringify(e); const od = path.join(vibeDir, 'orch'); const bF = path.join(od, 'batch.json'); const hF = path.join(od, 'batch_history.jsonl');
    const bKeep = fs.existsSync(bF) ? fs.readFileSync(bF, 'utf8') : null; const hKeep = fs.existsSync(hF) ? fs.readFileSync(hF, 'utf8') : null; fs.rmSync(hF, { force: true });
    const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U81|'));
    const bat = o => W('.vibe/orch/batch.json', Object.assign({ id: 'B_U81', topic: '보완', phase: 'run', ms: now - 120 * M, runMs: now - 110 * M, lastEndMs: now - 5 * M, order: ['P81A', 'P81B'], ids: ['P81A', 'P81B'] }, o || {}));
    const A = (id, ms, status, ok) => ({ type: 'selfcheck.autoapply', id, status, ok, ms });
    let v;
    bat(); EV = [A('P81A', now - 60 * M, 'applied', true), A('P81A', now - 20 * M, 'applied', true)]; v = fails(); chk('U81 끝난 항목이 사유 없이 다시 반영 = 실패 1', v.length === 1 && v[0].key === 'S13|U81|B_U81|P81A' && /끝난 항목 다시 수행/.test(v[0].what), J(v));
    EV = [A('P81A', now - 60 * M, 'applied', true), A('P81A', now - 30 * M, 'pending', false), A('P81A', now - 20 * M, 'applied', true)]; chk('U81 같은 항목 다시 수행 여러 번 = 1건', fails().length === 1, J(fails()));
    EV = [A('P81A', now - 60 * M, 'apply-failed', false), A('P81A', now - 20 * M, 'applied', true)]; chk('U81 실패 뒤 다시 반영 = 0', fails().length === 0, J(fails()));
    EV = [A('P81A', now - 60 * M, 'applied', true), A('P81B', now - 20 * M, 'applied', true)]; chk('U81 다른 항목 = 0', fails().length === 0, J(fails()));
    bat({ retryLog: [{ at: locT(now - 40 * M), id: 'P81A', n: 1, why: '같은 파일 재반영' }] }); EV = [A('P81A', now - 60 * M, 'applied', true), A('P81A', now - 20 * M, 'applied', true)]; chk('U81 retryLog 사유 있음 = 0', fails().length === 0, J(fails()));
    bat(); PROP = [{ id: 'P81A', status: 'applied', title: 't', history: [{ at: locT(now - 40 * M), by: 'VMO', what: '게이트 실패로 되돌림' }] }]; chk('U81 개선안 history 되돌림 사유 = 0', fails().length === 0, J(fails())); PROP = [];
    EV = [A('P81A', now - 130 * M, 'applied', true), A('P81A', now - 20 * M, 'applied', true)]; chk('U81 끝이 BATCH JOB 시작 전 = 0', fails().length === 0, J(fails()));
    if (bKeep != null) fs.writeFileSync(bF, bKeep); else fs.rmSync(bF, { force: true }); if (hKeep != null) fs.writeFileSync(hF, hKeep);
    { const u81 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U81'); chk('원장 U81 batchItemRerun active + 감지기 함수 있음', !!u81 && u81.detector === 'batchItemRerun' && u81.status === 'active' && typeof uc.DETECTORS.batchItemRerun === 'function'); }
    [INC, PROP, EV] = keep; }
  // U49 개선안 반영 게이트 소요(개선안 20261203112020_SELF) · 12-03 10:15 실례 = S1,S2,S4 632.4초
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U49|'));
    const G = (endMs, sec, ran, propId, x) => Object.assign({ type: 'selfcheck', why: '개선안 반영 게이트', ms: endMs, sec, ran, propId, restaleNo: 0, staleWhy: '' }, x || {});
    const t0 = now - 60 * M; let v;
    EV = [G(t0, 632, ['S1', 'S2', 'S4'], 'P_A')]; v = fails();
    chk('U49 게이트 632초 = 실패 1', v.length === 1 && /개선안 반영 게이트 632초\(기준 300초\) P_A/.test(v[0].what) && /검사별 소요 기록 없음/.test(v[0].detail), J(v));
    EV = [G(t0, 94, ['S1', 'S2', 'S4'], 'P_A')]; chk('U49 게이트 94초 = 0', fails().length === 0, J(fails()));
    EV = [G(t0 - 150000, 3, ['S1', 'S4'], 'P_B'), G(t0, 140, ['S1', 'S2', 'S4'], 'P_B'), G(t0 + 190000, 180, ['S1', 'S2', 'S4'], 'P_B', { restaleNo: 1, staleWhy: 'VM 파일 변경' })]; v = fails();
    chk('U49 같은 안 이어진 회차 3개 묶음 = 실패 1, 다시 잼 표시', v.length === 1 && /회차 3개/.test(v[0].detail) && /다시 잼 1\(VM 파일 변경\)/.test(v[0].detail), J(v));
    EV = [G(t0, 200, ['S1', 'S2', 'S4'], 'P_C'), G(t0 + 400000, 200, ['S1', 'S2', 'S4'], 'P_C')]; chk('U49 간격 200초 떨어진 회차 = 따로 판정, 0', fails().length === 0, J(fails()));
    EV = [G(t0, 200, ['S1', 'S2', 'S4'], 'P_D'), G(t0 + 150000, 150, ['S1', 'S2', 'S4'], 'P_E')]; chk('U49 다른 안 id = 묶지 않음, 0', fails().length === 0, J(fails()));
    // 개선안 20261213100521_INC: 2026-12-13 08:47 반영 전 게이트 195초, 08:51 반영 뒤 게이트 187초(같은 안, 간격 42초, restaleNo 0)는 게이트 2회
    EV = [G(t0, 195, ['S1', 'S2', 'S4'], 'P_H'), G(t0 + 229000, 187, ['S1', 'S2', 'S4'], 'P_H')]; chk('U49 같은 안 반영 전, 반영 뒤 게이트(간격 42초, 다시 잼 없음) = 따로 판정, 0', fails().length === 0, J(fails()));
    EV = [G(t0, 208, ['S1', 'S2', 'S4'], ''), G(t0 + 149000, 149, ['S1', 'S2', 'S4'], '', { why: '개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)' })]; v = fails();
    chk("U49 why 에 '다시 잼' 있는 회차 = 앞 회차와 묶음, 실패 1(357초)", v.length === 1 && /게이트 357초/.test(v[0].what), J(v));
    EV = [Object.assign(G(t0, 900, ['S1', 'S2', 'S4'], 'P_F'), { why: 'VM 파일 변경' })]; chk('U49 게이트 아닌 점검 900초 = 0', fails().length === 0);
    EV = [G(now - 25 * 60 * M, 900, ['S1', 'S2', 'S4'], 'P_G')]; chk('U49 24시간 지난 기록 = 0', fails().length === 0);
    W('.vibe/orch/selfcheck/result.json', { checks: { S1: { ms: 2700, at: new Date(t0 - 600000).toISOString() }, S2: { ms: 610000, at: new Date(t0 - 2000).toISOString() }, S4: { ms: 450, at: new Date(t0).toISOString() }, S13: { ms: 13000, at: new Date(t0 - 5 * 3600000).toISOString() } } });
    EV = [G(t0, 632, ['S1', 'S2', 'S4'], 'P_A')]; v = fails();
    chk('U49 result.json 구간 안 검사 소요 상위(구간 밖 S13 뺌)', v.length === 1 && /검사별 소요 상위 S2 610초, S1 2\.7초, S4 0\.5초/.test(v[0].detail) && !/S13/.test(v[0].detail), J(v));
    // 개선안 20261213104817_SELF: 회차 줄 msBy 가 있으면 result.json 보다 먼저 씀(result.json 은 아직 위 표본이 남아 있음)
    EV = [G(t0, 632, ['S1', 'S2', 'S4'], 'P_M', { msBy: { S1: 1000, S2: 500000, S4: 300 } })]; v = fails();
    chk('U49 msBy 와 result.json 이 같이 있음 = msBy 우선', v.length === 1 && /검사별 소요 상위 S2 500초, S1 1초, S4 0\.3초\(events\.jsonl msBy\)/.test(v[0].detail) && !/result\.json\)/.test(v[0].detail), J(v));
    fs.unlinkSync(path.join(vibeDir, 'orch', 'selfcheck', 'result.json'));
    EV = [G(t0, 632, ['S1', 'S2', 'S4'], 'P_M', { msBy: { S1: 2700, S2: 610000, S4: 450 } })]; v = fails();
    chk('U49 msBy 있는 632초 게이트 = 기록 없음 아님, S2 610초, S1 2.7초', v.length === 1 && /검사별 소요 상위 S2 610초, S1 2\.7초, S4 0\.5초\(events\.jsonl msBy\)/.test(v[0].detail) && !/검사별 소요 기록 없음/.test(v[0].detail), J(v));
    EV = [G(t0, 632, ['S1', 'S2', 'S4'], 'P_M')]; v = fails();
    chk('U49 msBy 없는 632초 게이트 = 검사별 소요 기록 없음 유지', v.length === 1 && /검사별 소요 기록 없음/.test(v[0].detail), J(v));
    EV = [G(t0 - 150000, 3, ['S1', 'S4'], 'P_N', { msBy: { S1: 1500, S4: 400 } }), G(t0, 140, ['S1', 'S2', 'S4'], 'P_N', { msBy: { S1: 1200, S2: 130000, S4: 500 } }), G(t0 + 190000, 180, ['S1', 'S2', 'S4'], 'P_N', { restaleNo: 1, msBy: { S1: 1300, S2: 170000, S4: 600 } })]; v = fails();
    chk('U49 회차 3개 msBy 검사별 합산 = S2 300초, S1 4초, S4 1.5초', v.length === 1 && /검사별 소요 상위 S2 300초, S1 4초, S4 1\.5초\(events\.jsonl msBy\)/.test(v[0].detail), J(v));
    // 개선안 20261217181131_INC: 12-17 10:17 실례 sec 308, msBy 합 232.6초 → 검사 밖 75.4초
    EV = [G(t0, 308, ['S1', 'S2', 'S4'], 'P_Q', { msBy: { S1: 2900, S2: 229200, S4: 500 }, gapBy: { freeze: 41000, extPatch: 22000, holds: 9000 } })]; v = fails();
    chk('U49 gapBy 있는 줄 = 검사 밖 75.4초(사본 41초, VM 밖 변경 시험 22초, 보류 확인 9초)', v.length === 1 && /검사 밖 75\.4초\(사본 41초, VM 밖 변경 시험 22초, 보류 확인 9초\)/.test(v[0].detail), J(v));
    EV = [G(t0, 308, ['S1', 'S2', 'S4'], 'P_Q', { msBy: { S1: 2900, S2: 229200, S4: 500 }, gapBy: { freeze: 41000 } })]; v = fails();
    chk('U49 gapBy 일부만 = 나머지 34.4초를 구간 기록 밖으로 표시', v.length === 1 && /검사 밖 75\.4초\(사본 41초, VM 밖 변경 시험 0초, 보류 확인 0초, 구간 기록 밖 34\.4초\)/.test(v[0].detail), J(v));
    EV = [G(t0, 308, ['S1', 'S2', 'S4'], 'P_Q', { msBy: { S1: 2900, S2: 229200, S4: 500 } })]; v = fails();
    chk('U49 gapBy 없는 옛 줄 = 검사 밖 75.4초(구간 기록 없음)', v.length === 1 && /검사 밖 75\.4초\(구간 기록 없음\)/.test(v[0].detail), J(v));
    { const u49 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U49'); chk('원장 U49 gateDurationLong active + 감지기 함수 있음', !!u49 && u49.detector === 'gateDurationLong' && u49.status === 'active' && u49.params.maxSec === 300 && typeof uc.DETECTORS.gateDurationLong === 'function'); }
    [INC, PROP, EV] = keep; }
  // U111 BATCH JOB 항목 소요가 김(개선안 20261213094940_SELF) · 12-11 11:31 지적
  { const keep = [INC, PROP, EV]; INC = []; EV = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U111|'));
    const od = '.vibe/orch'; const bF = path.join(vibeDir, 'orch', 'batch.json'); const had = fs.existsSync(bF) ? fs.readFileSync(bF, 'utf8') : null;
    W(`${od}/batch.json`, { id: 'B_U111', phase: 'run', order: ['L1', 'L2', 'L3', 'L4', 'L5'] });
    W(`${od}/batch_slow_state.json`, { L1: { spent: 2400 }, L2: { spent: 2400 }, L3: { spent: 600 }, L5: { spent: 2500 } });
    W(`${od}/batch_slow.json`, [{ id: 'L2', kind: 'slow' }]);
    PROP = [{ id: 'L1', status: 'pending', title: '긴 항목' }, { id: 'L2', status: 'pending', title: '보류된 항목' }, { id: 'L3', status: 'applying', autoMs: now - 40 * M, title: '지금 시도 중' }, { id: 'L4', status: 'applying', autoMs: now - 5 * M, title: '짧은 항목' }, { id: 'L5', status: 'pending', park: { group: 'slow-skip' } }];
    EV = [{ type: 'selfcheck', why: '개선안 반영 게이트', propId: 'L1', sec: 1500, ms: now - 60 * M }];
    let v = fails(); const ids = v.map(i => i.key.split('|')[3]).sort();
    chk('U111 기준 넘고 보류 목록 없는 L1, 지금 시도 중 L3 = 실패 2(보류 L2, park L5, 짧은 L4 제외)', J(ids) === J(['L1', 'L3']), J(v));
    const v1 = v.find(i => /\|L1$/.test(i.key)); chk('U111 L1 가장 긴 구간 = 게이트 25분', !!v1 && /가장 긴 구간 게이트 25분 0초/.test(v1.detail) && /AI 15분 0초/.test(v1.detail), J(v1));
    const v3 = v.find(i => /\|L3$/.test(i.key)); chk('U111 L3 반영 시도 50분(spent 10분 + 지금 시도 40분), 가장 긴 구간 AI', !!v3 && /반영 시도 50분/.test(v3.what) && /가장 긴 구간 AI/.test(v3.detail), J(v3));
    W(`${od}/batch_slow.json`, [{ id: 'L2', kind: 'slow' }, { id: 'L1', kind: 'slow' }, { id: 'L3', kind: 'slow' }]); chk('U111 모두 보류 목록에 있음 = 0', fails().length === 0, J(fails()));
    W(`${od}/batch_slow.json`, [{ id: 'L1', kind: 'slow', released: 1 }]); chk('U111 보류에서 풀린 L1 = 다시 실패', fails().some(i => /\|L1$/.test(i.key)));
    { const u111 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U111'); chk('원장 U111 batchItemLong active + 감지기 함수 있음', !!u111 && u111.detector === 'batchItemLong' && u111.status === 'active' && typeof uc.DETECTORS.batchItemLong === 'function'); }
    if (had == null) fs.unlinkSync(bF); else fs.writeFileSync(bF, had);
    for (const f of ['batch_slow_state.json', 'batch_slow.json']) fs.unlinkSync(path.join(vibeDir, 'orch', f));
    [INC, PROP, EV] = keep; }
  // U105 Claude 비정상 종료(R7)가 확인 필요로 남음(개선안 20261213022054_SELF) · 12-10 09:10 지적
  { const keep = [INC, PROP, EV]; PROP = []; const J = e => JSON.stringify(e); const fails = () => run().filter(i => i.level === 'fail' && String(i.key).startsWith('S13|U105|'));
    const R7 = (id, status, log, extra) => Object.assign({ id, rule: 'R7', status, ms: now - 60 * M, title: 'Claude 비정상 종료 (exit 1). 응답 중 종료', actions: [], evidence: { log, cls: '응답 중 종료', hasResult: true, lastType: 'assistant' } }, extra || {});
    INC = [R7('C1', 'need-user', '.vibe\\logs\\a_claude_orch.log'), R7('C2', 'open', '.vibe\\logs\\b_claude_orch.log'), R7('C3', 'need-user', '.vibe\\logs\\c_claude_orch.log'), R7('C4', 'resolved', '.vibe\\logs\\d_claude_orch.log'), R7('C5', 'need-user', '.vibe\\logs\\e.log', { notice: true }), R7('C6', 'need-user', '.vibe\\logs\\f.log', { ms: now - 30 * 60 * M })];
    EV = [{ type: 'claude.end', exit: 1, log: '.vibe/logs/b_claude_orch.log', hasResult: true, afterResultKill: true, ms: now - 61 * M }, { type: 'claude.end', exit: 1, log: '.vibe/logs/c_claude_orch.log', hasResult: true, afterResultKill: true, ms: now - 61 * M }, { type: 'claude.end', exit: 1, log: '.vibe/logs/d_claude_orch.log', hasResult: true, afterResultKill: true, ms: now - 61 * M }];
    let v = fails(); const ks = v.map(i => i.key.split('|').slice(2).join('|')).sort();
    chk('U105 실패 표본: need-user C1 = need, 결과 뒤 끊긴 C2(open), C3(need-user) = fake, 닫힌 C4, 알림 C5, 24시간 지난 C6 제외', J(ks) === J(['fake|C2', 'fake|C3', 'need|C1']), J(v));
    INC = [R7('C1', 'resolved', '.vibe\\logs\\a_claude_orch.log'), R7('C2', 'open', '.vibe\\logs\\x.log')]; EV = [{ type: 'claude.end', exit: 1, log: '.vibe/logs/x.log', hasResult: true, afterResultKill: true, resultError: true, ms: now - 61 * M }];
    chk('U105 통과 표본: 닫힌 사건, 결과 오류로 끝난 open 사건 = 0', fails().length === 0, J(fails()));
    { const u105 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U105'); chk('원장 U105 crashNeedUser active + 감지기 함수 있음', !!u105 && u105.detector === 'crashNeedUser' && u105.status === 'active' && typeof uc.DETECTORS.crashNeedUser === 'function'); }
    [INC, PROP, EV] = keep; }
  // U50 처리할 수 있는 안을 사람 판단 대기, 반려로 분류(개선안 20261204042622_SELF) · 12-03 11:44 지적 = 3건 중 2건 처리 가능, 1건만 반려 대상
  { const keep = [INC, PROP, EV]; INC = []; EV = []; const J = e => JSON.stringify(e); const u50 = () => run().filter(i => String(i.key).startsWith('S13|U50|'));
    const t1 = locT(now - 60 * M), t2 = locT(now - 50 * M), t3 = locT(now - 40 * M);
    const RJ = (id, targets, at, by, x) => Object.assign({ id, title: `안 ${id}`, status: 'rejected', targets, before_after: '종전 → 변경', history: [{ at: locT(now - 120 * M), by: 'VMO', what: '등록' }, { at, by, what: '반려 — VMO 권장안 반려(사람 판단 없이 진행, 사용자 지시 2026-12-03): 사유' }] }, x || {});
    const HD = (id, targets, at, x) => Object.assign({ id, title: `안 ${id}`, status: 'apply-failed', userHold: true, targets, before_after: '종전 → 변경', history: [{ at, by: 'VMO', what: '사람 판단 필요' }] }, x || {});
    // 실례 재현: 3건 = VM 코드(처리 가능) 반려 1 · 문서(처리 가능) 사람 판단 대기 1 · hook 스크립트만(예외) 반려 1
    PROP = [RJ('W1', ['tools/VibeManager/orch-batch.js'], t1, 'VMO 권장안'), HD('W2', ['Doc/verify/_TWO_SCREENS_DECISIONS.md'], t2), RJ('W3', ['.claude/hooks/check-work-mode.ps1'], t3, 'VMO 권장안')];
    let v = u50(); chk('U50 3건 중 처리 가능 2건 = 실패 1(W1, W2 · W3 hook 예외 제외)', v.length === 1 && v[0].level === 'fail' && /2건/.test(v[0].what) && /W1 반려/.test(v[0].detail) && /W2 사람 판단 대기/.test(v[0].detail) && !/W3/.test(v[0].detail) && v[0].key === 'S13|U50|W2', J(v));
    PROP = [RJ('X1', ['.claude/settings.json'], t1, 'VMO'), RJ('X2', ['C:/Users/a/x.txt', '%TEMP%/y.txt'], t1, 'VMO'), RJ('X3', ['GSCM/A/B.cs'], t1, 'VMO'), RJ('X4', ['nscm-fe/src/a.tsx', 'nscm-be/src/B.java'], t1, 'VMO'), HD('X5', ['tools/Harness/harness.json'], t1, { before_after: 'repairScope DB_ONLY → DB_FE' }), HD('X6', ['tools/Harness/hooks/check-asis-harness.ps1'], t1)];
    chk('U50 예외 대상만(.claude 설정, 저장소 밖, GSCM, DB MODE FE·BE, 작업 모드, Harness hook) = 0', u50().length === 0, J(u50()));
    PROP = [RJ('Y1', ['tools/VibeManager/a.js'], t1, '사용자'), RJ('Y2', ['tools/VibeManager/a.js'], t1, 'VMO', { before_after: '' }), RJ('Y3', ['tools/VibeManager/a.js'], locT(now - 25 * 60 * M), 'VMO'), HD('Y4', ['tools/VibeManager/a.js'], t1, { status: 'applied' }), Object.assign(HD('Y5', ['tools/VibeManager/a.js'], t1), { userHold: false }), RJ('Y6', [], t1, 'VMO')];
    chk('U50 사용자 반려, before_after 없음, 24시간 지남, 반영 완료, 보류 아님, 대상 없음 = 0', u50().length === 0, J(u50()));
    PROP = [HD('Z1', ['nscm-fe/src/a.tsx', 'tools/VibeManager/b.js'], t1)]; v = u50();
    chk('U50 예외와 처리 가능 대상 섞임 = 실패 1(처리 가능 대상, 예외 표시)', v.length === 1 && /처리 가능 대상 tools\/VibeManager\/b\.js/.test(v[0].detail) && /예외 nscm-fe\/src\/a\.tsx\(DB MODE FE·BE\)/.test(v[0].detail), J(v));
    { const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const h0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(h0); h.repairScope = 'DB_FE'; fs.writeFileSync(hj, J(h)); PROP = [RJ('Z2', ['nscm-fe/src/a.tsx'], t1, 'VMO')]; v = u50(); chk('U50 UI/DB MODE(DB_FE) FE 대상 반려 = 실패 1', v.length === 1 && /Z2/.test(v[0].detail), J(v)); fs.writeFileSync(hj, h0); }
    PROP = [HD('Z3', ['tools/VibeManager/a.js'], t1, { userHold: false, repair: { decision: 'stop', at: t2 }, history: [{ at: t1, by: 'VMO', what: '반영 실패. 검증 실패' }] })]; v = u50();
    chk('U50 재진단 stop(사람 판단 대기) = 실패 1', v.length === 1 && /Z3 사람 판단 대기/.test(v[0].detail), J(v));
    // 개선안 20261210122129_INC, 20261212144709_INC: 할 일 없음으로 진단해 반려한 안은 셈에서 뺌(실례 20261203090808_SELF, 20261210174116_INC), 포기로 끝난 반려는 셈
    const rj = { decision: 'reject', at: t1, cause: '대상 4건이 status applied', reason: '할 일이 없음' };
    PROP = [RJ('V1', ['.vibe/orch/proposals/a.json'], t1, 'VMO 권장안', { repair: rj }), RJ('V2', ['tools/VibeManager/a.js'], t2, 'VMO 권장안', { repair: J(rj) })];
    chk('U50 진단 reject + cause 있음(객체, 문자열) = 0', u50().length === 0, J(u50()));
    const GV = (id, why, x) => Object.assign(RJ(id, ['tools/VibeManager/a.js'], t1, 'VMO 권장안', x), { history: [{ at: t1, by: 'VMO 권장안', what: `반려 — VMO 권장안 반려(사람 판단 없이 진행, 사용자 지시 2026-12-03): ${why}` }] });
    PROP = [GV('V3', '실패 원인 진단이 2번 결과를 내지 못함', { repair: null, repairErr: 2 })]; v = u50();
    chk('U50 진단 결과 없음 2번 반려 = 실패 1', v.length === 1 && /1건/.test(v[0].what) && /V3 반려/.test(v[0].detail), J(v));
    PROP = [GV('V4', '같은 원래 안(V0)에서 3번 고쳐도 반영 실패'), GV('V5', '고친 안 내용이 비어 있음', { repair: { decision: 'revise', cause: '원인' } }), GV('V6', '사유 미기록', { repair: { decision: 'reject', cause: '' } }), GV('V7', '사유', { repair: '{깨진 JSON' })]; v = u50();
    chk('U50 포기 반려(반복 실패, 고친 안 내용 빔), cause 없음, repair 읽기 실패 = 실패 1(4건)', v.length === 1 && /4건/.test(v[0].what), J(v));
    { const l50 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U50'); chk('원장 U50 humanWaitOverReject active + 감지기 함수 있음', !!l50 && l50.detector === 'humanWaitOverReject' && l50.status === 'active' && typeof uc.DETECTORS.humanWaitOverReject === 'function'); }
    [INC, PROP, EV] = keep; }
  // U71 VMA, VMU 실행 중 상황판 프롬프트 칸 '-'(개선안 20261209073724_SELF · 2026-12-04 07:06 지적)
  { const J = e => JSON.stringify(e); const u71 = () => run().filter(i => String(i.key).startsWith('S13|U71|'));
    const C = (x) => Object.assign({ screen: '', wb: 1, win: 'vma', title: 'VMA', label: '', source: 'prompt', pid: 7101, sec: 120, t0: now - 120000 }, x || {});
    const rl = path.join(vibeDir, 'runs.log'); const rlKeep = fs.existsSync(rl) ? fs.readFileSync(rl, 'utf8') : null;
    fs.writeFileSync(rl, `${locT(now - 130000).replace(' ', 'T')}\tworkbench\tstart\t\tprompt: SSP0026 조회 속도 점검 이어서 진행\n`);
    CL = [C()]; let v = u71();
    chk('U71 실패 표본: VMA 실행 120초 label 빈 값 = 실패 1(마지막 입력 첫 줄 붙음)', v.length === 1 && v[0].level === 'fail' && /^VMA#1 /.test(v[0].what) && /SSP0026 조회 속도 점검/.test(v[0].detail) && v[0].key === 'S13|U71|1|7101', J(v));
    CL = [C({ label: '-', win: '', screen: 'SCP0005', wb: 2, pid: 7102 })]; v = u71(); chk('U71 실패 표본: VMU(화면 있음) label \'-\' = 실패 1', v.length === 1 && /^VMU#2 /.test(v[0].what), J(v));
    CL = [C({ label: 'SSP0026 조회 속도 점검 이어서 진행' })]; chk('U71 통과 표본: label 있음 = 0', u71().length === 0, J(u71()));
    CL = [C({ sec: 10 })]; chk('U71 통과 표본: 시작 30초 안 = 0', u71().length === 0);
    CL = [C({ wb: 0, win: '', source: 'orch' }), C({ wb: 'J20261130_115214:DMF0003', win: '', source: 'chain', screen: 'DMF0003' })]; chk('U71 통과 표본: VMO(wb 0), 업무 작업 체인 = 0', u71().length === 0, J(u71()));
    CL = []; if (rlKeep == null) fs.rmSync(rl, { force: true }); else fs.writeFileSync(rl, rlKeep);
    const l71 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U71'); chk('원장 U71 runningPromptShown active + 감지기 함수 있음', !!l71 && l71.detector === 'runningPromptShown' && l71.status === 'active' && typeof uc.DETECTORS.runningPromptShown === 'function'); }
  // U69 VMA 실행이 VMO 상황판에 VMU #1 로 표시됨(개선안 20261209073721_SELF · 2026-12-04 01:23 지적)
  { const J = e => JSON.stringify(e); const u69 = () => run().filter(i => String(i.key).startsWith('S13|U69|'));
    const C = (x) => Object.assign({ screen: '', wb: 1, win: 'vma', title: 'VMA', label: '조회 속도 점검', source: 'prompt', pid: 6901, sec: 60, t0: now - 60000 }, x || {});
    CL = [C({ win: '' })]; let v = u69();
    chk('U69 실패 표본: 화면 ID 없는 VMA 실행 win 빈 값 = 상황판 VMU#1 표시 실패 1', v.length === 1 && v[0].level === 'fail' && /VMU#1 로 표시됨/.test(v[0].what) && v[0].key === 'S13|U69|1|6901', J(v));
    CL = [C()]; chk('U69 통과 표본: win vma = VMA 표시 0', u69().length === 0, J(u69()));
    CL = [C({ win: '', screen: 'SCP0005', wb: 2 })]; chk('U69 통과 표본: 화면 있는 VMU 실행 = 0', u69().length === 0, J(u69()));
    CL = [C({ wb: 0, win: '' }), C({ wb: 'J20261130_115214:DMF0003', win: '', screen: '' })]; chk('U69 통과 표본: VMO(wb 0), 업무 작업 체인 = 0', u69().length === 0, J(u69()));
    CL = [];
    const pv = uc.DETECTORS.windowKindShown({ id: 'U69', params: {} }, { now, snap: { claudes: [], procs: [C({ win: '', wb: 3, pid: 6903 })] } });
    chk('U69 실패 표본: 프로세스 목록 VMA 실행 win 빈 값 = VMU#3 실패 1', pv.length === 1 && /VMU#3/.test(pv[0].what) && /^프로세스/.test(pv[0].detail), J(pv));
    const l69 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U69'); chk('원장 U69 windowKindShown active + 감지기 함수 있음', !!l69 && l69.detector === 'windowKindShown' && l69.status === 'active' && typeof uc.DETECTORS.windowKindShown === 'function'); }
  // 감지기 없는 원장 항목
  const lf =path.join(vmd, 'user_checks.json'); const L = JSON.parse(fs.readFileSync(lf, 'utf8')); const NOD = 'U' + Math.max(99, Number(uc.nextUid(L).slice(1))); L.items.push({ id: NOD, detector: 'noSuch', status: 'active' }); fs.writeFileSync(lf, JSON.stringify(L));
  chk('원장 감지기 이름이 코드에 없음 = 실패', run().some(i => i.uid === NOD && i.level === 'fail' && i.key === `S13|${NOD}|nodet`));
  // 파일에는 정의가 있고 실행 중 DETECTORS 에만 없음(반영 직후 창 다시 로드 전) = 경고
  const keepU15 = uc.DETECTORS.logTabShown; delete uc.DETECTORS.logTabShown;
  try { r = run(); chk('reload 표본: logTabShown 실행 중 없음 + 파일에 있음 = U15 경고 S13|U15|reload, 실패 아님', r.some(i => i.uid === 'U15' && i.level === 'warn' && i.key === 'S13|U15|reload') && !r.some(i => i.uid === 'U15' && i.level === 'fail'), JSON.stringify(r.filter(i => i.uid === 'U15'))); } finally { uc.DETECTORS.logTabShown = keepU15; }
  // 사람 프롬프트 수집
  const ts = k => new Date(Date.parse(L.coveredUntil) + k * M).toISOString();
  fs.writeFileSync(path.join(sess, 'a.jsonl'), [
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(-5), message: { content: '이전 지적(원장에 있음)' } },
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(1), message: { content: '업무 작업 중지를 눌렀는데 상황판에 그대로 보입니다 a@b.com' } },
    { type: 'user', entrypoint: 'sdk-cli', timestamp: ts(2), message: { content: '.claude/agents/vm-orchestra.md 를 먼저 읽고' } },
    { type: 'attachment', timestamp: ts(3), attachment: { type: 'queued_command', prompt: 'Fixes 탭 디자인을 바꿔주세요', origin: { kind: 'human' }, timestamp: ts(3) } },
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(4), message: { content: 'VMO 가 로그 용량이 커져도 알려주지 않습니다' } },
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(5), message: { content: 'This session is being continued from a previous conversation' } },
  ].map(x => JSON.stringify(x)).join('\n'));
  const pp = uc.pendingPrompts();
  chk('수집: 원장 뒤 사람 입력 3건(sdk-cli·이전·이어받기 요약 제외, 끼운 메시지 포함)', pp.length === 3, JSON.stringify(pp.map(p => p.text.slice(0, 20))));
  chk('수집: 메일 주소 가림', pp[0].text.includes('<메일>') && !pp[0].text.includes('a@b.com'));
  // 학습(가짜 Claude)
  const said = [];
  mods['orch-agent'] = { withLock: async (id, fn) => fn(), say: (k, o) => said.push(o.text), lastJsonBlock: t => JSON.parse(t), runClaude: async () => ({ ok: true, code: 0, ms: 1000, log: 'x.log', text: JSON.stringify({ items: [
    { n: 1, kind: 'issue', symptom: '중지 뒤 표시 남음', detector: 'stopLeak' },
    { n: 2, kind: 'not-issue', why: '디자인 요청' },
    { n: 3, kind: 'issue', symptom: '로그 용량 알림 없음', detector: '', newDetector: { name: 'logSize', judge: '.vibe/logs 1GB 넘음', data: '.vibe/logs' } },
  ] }) }) };
  const lr = await uc.learn(true);
  chk('학습 결과: 기존 감지기 1 · 새 감지기 개선안 1 · 지적 아님 1', lr.ok && lr.mapped === 1 && lr.added === 1 && lr.excluded === 1, JSON.stringify(lr));
  const L2 = JSON.parse(fs.readFileSync(lf, 'utf8'));
  chk('원장: stopLeak 항목에 인용 추가', (L2.items.find(u => u.detector === 'stopLeak').also || []).some(a => /상황판/.test(a)));
  chk('원장: 새 지적 pending-detector 로 추가', L2.items.some(u => u.detector === 'logSize' && u.status === 'pending-detector'));
  chk('개선안: source self · 대상 orch-usercheck.js · selfKey S13', proposalsAdded.length === 1 && proposalsAdded[0].src === 'self' && proposalsAdded[0].o.targets.includes('tools/VibeManager/orch-usercheck.js') && /^S13\|/.test(proposalsAdded[0].o.selfKey));
  chk('학습 뒤 새 프롬프트 0건(coveredUntil 이동)', uc.pendingPrompts().length === 0);
  chk('pending-detector 는 실행 대상 아님(감지기 없음 실패 안 냄)', !run().some(i => /logSize/.test(i.detail || '')));
  // 개선안 20261128153338_SELF: 데스크톱 앱 연결 세션 = 첫 text 블록 '<system-reminder>' 안내, 사람 글은 둘째 블록
  fs.writeFileSync(path.join(sess, 'rem.jsonl'), [
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(10), message: { content: [{ type: 'text', text: '<system-reminder>\nLinked sessions now available</system-reminder>' }, { type: 'text', text: '컨설팅 단추가 보이지 않습니다' }] } },
    { type: 'user', entrypoint: 'claude-desktop', timestamp: ts(11), message: { content: [{ type: 'text', text: '<system-reminder>\n안내만 있음</system-reminder>' }] } },
  ].map(x => JSON.stringify(x)).join('\n') + '\n');
  { const pr = uc.pendingPrompts();
    chk('안내 블록 뒤 사람 글 = 1건 · 컨설팅으로 시작 · rem true(안내만 있는 줄 제외)', pr.length === 1 && pr[0].text.startsWith('컨설팅') && pr[0].rem === true, JSON.stringify(pr));
    const rb = await uc.remBackfill(true); const lj = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'learn.json'), 'utf8'));
    chk('rem 소급 = 1건 처리 · learn.json remBackfill untilMs 기록 · done · coveredUntil 그대로', lj.remBackfill && lj.remBackfill.n === 1 && lj.remBackfill.untilMs === pr[0].ms && lj.remBackfill.done === true && uc.pendingPrompts().length === 1, JSON.stringify({ rb: rb.remBackfill, lj: lj.remBackfill })); }
  fs.unlinkSync(path.join(sess, 'rem.jsonl'));
  // 개선안 20261125000907_VISION 재개 원장: U13(화면 ID 빈 기록) · U16(VMW 카드 보고) · U23(WORKBENCH 재개 띠 보고)을 같은 원장(chain_progress cut)으로 대조
  { EV = []; const cutIso = new Date(now - 10 * M).toISOString(); const rA = 'SCP0028_1795600000101'; const rB = 'WB1_1795427182442_ai'; const jA = 'J20261126_120000';
    W(`.vibe/orch/chain_progress/${rA}.json`, { runId: rA, screen: 'SCP0028', job: jA, wb: `${jA}:SCP0028`, label: 'CheckList', steps: 8, cur: 3, resumeFrom: 4, interruptedAt: cutIso, updatedMs: now - 10 * M, state: 'cut' });
    W(`.vibe/orch/chain_progress/${rB}.json`, { runId: rB, screen: '', job: '', wb: 1, label: 'AI 대화', steps: 1, cur: 0, interruptedAt: cutIso, updatedMs: now - 10 * M });
    chk('원장 U13: 화면 ID 빈 끊긴 기록(18:46 형태) = 실패', has(run(), 'U13', /화면 ID 빈 기록 WB1_1795427182442_ai/));
    fs.unlinkSync(path.join(vibeDir, 'orch', 'chain_progress', `${rB}.json`));
    chk('원장 U13: 빈 기록 없으면 실패 없음', !has(run(), 'U13', /화면 ID 빈 기록/));
    uc.noteUi({ tab: 'job', received: 1, jobIds: [jA], runIds: [] });
    chk('원장 U16: 카드를 그린 VMW 보고에 원장 runId 없음 = 실패', has(run(), 'U16', /VMW 카드에 재개 대기 없음 SCP0028/));
    uc.noteUi({ tab: 'job', received: 1, jobIds: [jA], runIds: [rA] });
    chk('원장 U16: 같은 runId 보고 = 통과', !has(run(), 'U16', /VMW 카드에 재개 대기 없음/));
    uc.noteUi({ tab: 'job', received: 1, jobIds: ['J20261126_130000'], runIds: [] });
    chk('원장 U16: 그 작업 카드를 그리지 않은 보고 = 판정 안 함', !has(run(), 'U16', /VMW 카드에 재개 대기 없음/));
    uc.noteUi({ tab: 'wbResume', screen: 'SCP0028', received: 0, runIds: [] });
    chk('원장 U23: 같은 화면 WORKBENCH 재개 띠 보고에 원장 runId 없음 = 실패', has(run(), 'U23', /재개 띠에 원장 기록 없음 SCP0028/));
    uc.noteUi({ tab: 'wbResume', screen: 'SCP0028', received: 1, runIds: [rA] });
    chk('원장 U23: 같은 runId 보고 = 통과 · 다른 화면 창 보고는 판정 안 함', !has(run(), 'U23', /재개 띠에 원장 기록 없음/) && (uc.noteUi({ tab: 'wbResume', screen: 'SSP0005', received: 0, runIds: [] }), !has(run(), 'U23', /재개 띠에 원장 기록 없음/)));
    fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true, force: true }); }
  // U31 계획 항목 남은 채 시험 시작(개선안 20261125205714_SELF)
  { const pf = 'tools/Harness/plan_state.json'; const tP = now - 60 * M; const ce = (ms, runId, x) => Object.assign({ type: 'chain.start', ms, chain: 'checklist', chainLabel: 'CheckList', screen: 'SCP0005', runId }, x || {});
    W(pf, { plan: 'D 계획', at: locT(tP), items: [{ name: 'D1', status: 'done', at: locT(tP + 10 * M) }, { name: 'D2', status: 'todo', at: locT(tP) }, { name: 'D3', status: 'todo', at: locT(tP) }, { name: 'D4', status: 'todo', at: locT(tP) }] });
    EV = [ce(now - 30 * M, 'SCP0005_1'), { type: 'step.start', ms: now - 29 * M, task: 'S8.checklistRun', name: '1. 측정', screen: 'SCP0005', runId: 'SCP0005_1' }, { type: 'proc.start', ms: now - 29 * M, cmd: '"python" "C:\\x\\tools\\Harness\\run_verify.py" SCP0005', runId: 'SCP0005_1', procId: 3 }];
    r = run(); { const u = r.filter(i => i.uid === 'U31'); chk('U31 D2, D3, D4 남은 채 체인 시작 = fail 1건(같은 runId 단계, 명령은 1번만)', u.length === 1 && u[0].level === 'fail' && /항목 3개 남은 채 시험 시작 SCP0005/.test(u[0].what) && /D2\(todo\), D3\(todo\), D4\(todo\)/.test(u[0].detail), JSON.stringify(u.map(i => i.what))); }
    EV = [{ type: 'proc.start', ms: now - 20 * M, cmd: 'python tools/Harness/row_run.py SCP0005', procId: 7 }, { type: 'proc.start', ms: now - 19 * M, cmd: 'python tools/Harness/plan_state.py status', procId: 8 }];
    r = run(); chk('U31 체인 밖 row_run.py 명령 = fail · plan_state.py = 대상 아님', r.filter(i => i.uid === 'U31' && /명령 row_run/.test(i.detail)).length === 1 && r.filter(i => i.uid === 'U31').length === 1, JSON.stringify(r.filter(i => i.uid === 'U31').map(i => i.detail)));
    W(pf, { plan: 'D 계획', at: locT(tP), items: ['D1', 'D2'].map(n => ({ name: n, status: 'done', at: locT(tP + 5 * M) })).concat([{ name: 'D3', status: 'dropped', at: locT(tP + 6 * M), why: '사용자가 뺌' }]) });
    EV = [ce(now - 30 * M, 'SCP0005_2')]; chk('U31 항목 끝난 뒤 시작 = 통과', !has(run(), 'U31'));
    W(pf, { plan: 'D 계획', at: locT(tP), items: [{ name: 'D1', status: 'done', at: locT(now - 10 * M) }] });
    r = run(); chk('U31 시작 뒤에 done 한 항목 = 시작 때 남음 fail', r.some(i => i.uid === 'U31' && /D1\(done /.test(i.detail)));
    W(pf, { plan: 'D 계획', at: locT(tP), items: [{ name: 'D2', status: 'todo', at: locT(tP) }] });
    EV = [ce(tP - 10 * M, 'SCP0005_3'), { type: 'step.start', ms: tP + 5 * M, task: 'S8.checklistRun', screen: 'SCP0005', runId: 'SCP0005_3' }];
    chk('U31 계획 등록 전에 시작한 체인의 뒤 단계 = 대상 아님', !has(run(), 'U31'));
    W(pf, { plan: '', items: [], cleared: locT(now - 5 * M) }); EV = [ce(now - 30 * M, 'SCP0005_4')]; chk('U31 계획 기록 비움(clear) = 판정 안 함', !has(run(), 'U31'));
    EV = []; fs.unlinkSync(path.join(root, pf)); }
  // U32 창 다시 로드 뒤 컨설팅 미기동(개선안 20261126180937_SELF)
  { const af = '.vibe/orch/activations.jsonl'; const mf = '.vibe/orch/consult/meta.json'; let running = false;
    mods['orch-consult'] = { ready: () => true, meta: () => ({ running }) };
    const u32F = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const clrU32 = () => { try { const s = JSON.parse(fs.readFileSync(u32F, 'utf8')); delete s.u32; fs.writeFileSync(u32F, JSON.stringify(s)); } catch { /* 상태 파일 없음 */ } };
    const act = ms => { W(af, JSON.stringify({ at: locT(ms), ms }) + '\n'); clrU32(); }; // 개선안 20261214215803_SELF: 시험마다 저장한 첫 wait, 마지막 기록을 비움
    const hjR = o => W('tools/Harness/harness.json', { orch: Object.assign({ checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 }, o) });
    hjR({ roleEnabled: false, roleBatchPark: true }); // 개선안 20261210173840_INC: 아래 시험은 Role 이 멈춘 상태(정기 컨설팅이 종전대로 돎)
    chk('U32 창 로드 기록 없음 = 판정 안 함', !has(run(), 'U32'));
    act(now - 40 * M); W(mf, { lastMs: now - 30 * 3600000, lastResult: '개선안 6건 등록' });
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 창 로드 40분, 마지막 컨설팅 30시간 전(주기 1일 넘음) = fail 1건', u.length === 1 && u[0].level === 'fail' && /컨설팅 미기동 40분/.test(u[0].what) && /창 로드 때 이미 주기 넘음/.test(u[0].detail), JSON.stringify(u)); }
    { const dn = `.vibe/orch/activations_${require(path.join(dir, 'runs-log')).ymd(now)}.jsonl`; W(dn, JSON.stringify({ at: locT(now - 1 * M), ms: now - 1 * M }) + '\n'); const r1 = run(); fs.unlinkSync(path.join(root, dn)); // 개선안 20261213140145_SELF
      chk('U32 날짜 파일의 창 로드 1분 전을 읽음 = 아직 판정 안 함', !has(r1, 'U32'), JSON.stringify(r1.filter(i => i.uid === 'U32'))); }
    hjR({}); chk('U32 Role 이 컨설팅을 맡음(improveByRole, roleEnabled 기본 켬) = 판정 안 함', !has(run(), 'U32'));
    hjR({ roleEnabled: false, roleBatchPark: true }); chk('U32 Role 멈춤 + consult.* 기록 0건 = fail', has(run(), 'U32', /컨설팅 미기동/)); r = run();
    // 개선안 20261204075517_INC: 첫 실행 대기 = firstDelayMs() 값(25분 고정 문구 없음), 값이 없으면 미확인
    chk('U32 firstDelayMs 없음 = 첫 실행 대기 미확인, 25분 고정 문구 없음', r.some(i => i.uid === 'U32' && /첫 실행 대기 미확인\(orch-consult\.js firstDelayMs\)/.test(i.detail) && !/25분 고정/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U32').map(i => i.detail)));
    mods['orch-consult'].firstDelayMs = () => 60000;
    r = run(); chk('U32 firstDelayMs 60000 = 첫 실행 대기 1분', r.some(i => i.uid === 'U32' && /첫 실행 대기 1분\(orch-consult\.js firstDelayMs\)/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U32').map(i => i.detail)));
    mods['orch-consult'].firstDelayMs = () => 25 * 60000;
    r = run(); chk('U32 firstDelayMs 25분 = 첫 실행 대기 25분', r.some(i => i.uid === 'U32' && /첫 실행 대기 25분\(/.test(i.detail)), JSON.stringify(r.filter(i => i.uid === 'U32').map(i => i.detail)));
    // 개선안 20261209191635_SELF 사건 20261208_235254_R12_ALL 표본: 창 로드 23:37, 23:52 점검(15분), 첫 실행 대기 25분 = 아직 첫 실행 전이라 판정 없음
    act(now - 15 * M); r = run(); chk('U32 창 로드 15분, 마지막 컨설팅 있음, 미룸 없음(첫 실행 대기 25분) = 통과', !has(r, 'U32'), JSON.stringify(r.filter(i => i.uid === 'U32')));
    act(now - 34 * M); chk('U32 창 로드 34분(25분 + graceMin 10분 안) = 통과', !has(run(), 'U32'));
    act(now - 36 * M); chk('U32 창 로드 36분(25분 + graceMin 10분 넘음) = fail', has(run(), 'U32', /컨설팅 미기동 36분/));
    { let arg; mods['orch-consult'].firstDelayMs = t => { arg = t; return 60000; }; act(now - 15 * M); chk('U32 창 로드 15분, 첫 실행 대기 1분(1분 + graceMin 10분 넘음) = fail, 대기 값은 창 로드 시각으로 물음', has(run(), 'U32', /컨설팅 미기동 15분/) && arg === now - 15 * M, String(arg)); }
    act(now - 40 * M);
    delete mods['orch-consult'].firstDelayMs;
    EV = [{ type: 'consult.hold', ms: now - 5 * M, why: 'BATCH JOB B1(보완) 진행 중' }];
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 창 로드 뒤 BATCH JOB 미룸 5분 전 = warn 1건(사유, 마지막 미룸 표시)', u.length === 1 && u[0].level === 'warn' && /컨설팅 대기\(BATCH JOB B1\(보완\) 진행 중\) 40분, 마지막 미룸/.test(u[0].what), JSON.stringify(u)); }
    EV = [{ type: 'consult.hold', ms: now - 50 * M, why: 'BATCH JOB B1(보완) 진행 중' }]; clrU32();
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 창 로드(40분 전) 전 미룸만 있음 = fail', u.length === 1 && u[0].level === 'fail', JSON.stringify(u)); }
    EV = [{ type: 'consult.hold', ms: now - 100 * M, why: 'BATCH JOB B1(보완) 진행 중' }]; act(now - 120 * M);
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 마지막 미룸 뒤 100분(60분 + 10분 넘음) = fail, 마지막 미룸 표시', u.length === 1 && u[0].level === 'fail' && /마지막 미룸 .* 뒤 100분 새 기록 없음/.test(u[0].detail), JSON.stringify(u)); }
    // 개선안 20261204085704_INC 사건 20261204_085148_R12_ALL_2 표본: 창 로드 08:08, consult.hold 08:33, now 08:51 = fail 아님(warn)
    act(now - 43 * M); EV = [{ type: 'consult.hold', ms: now - 18 * M, why: 'BATCH JOB B20261202_110738 진행 중', queued: 0 }];
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 12-04 표본 창 로드 08:08, 미룸 08:33, now 08:51 = fail 아님(warn 1건)', u.length === 1 && u[0].level === 'warn' && /컨설팅 대기\(BATCH JOB B20261202_110738 진행 중\) 43분/.test(u[0].what), JSON.stringify(u)); }
    EV = []; act(now - 40 * M);
    // 개선안 20261212193025_INC 사건 2026-12-12 19:20:44 표본(events.jsonl 시각 그대로). 엔진에서는 orch-consult ready() 거짓이라 기록으로만 판정
    { const keep = mods['orch-consult']; mods['orch-consult'] = { ready: () => false, meta: () => ({ running: true }) };
      const BUSY = '에이전트가 다른 일 중'; const END = '에이전트 자리를 60분 기다려도 나지 않음(다른 일 진행 중)'; const tm = s => { const [h, m, q] = s.split(':').map(Number); return (h * 3600 + m * 60 + q) * 1000; };
      const all = [['18:05:14', 'hold', { why: 'BATCH JOB B20261212_102540(보완) 진행 중' }], ['18:10:48', 'request'], ['18:10:48', 'wait', { why: BUSY }], ['19:08:57', 'wait', { why: BUSY }], ['19:11:10', 'end', { ok: false, why: END }], ['19:12:51', 'request'], ['19:12:51', 'wait', { why: BUSY }], ['19:15:58', 'start'], ['19:22:27', 'end', { ok: true }]];
      const at = cur => { const z = now - tm(cur); act(z + tm('17:05:12')); EV = all.filter(e => tm(e[0]) <= tm(cur)).map(([t, k, o]) => Object.assign({ type: `consult.${k}`, ms: z + tm(t) }, o || {})); return run().filter(i => i.uid === 'U32'); };
      let u = at('19:20:44'); chk('U32 12-12 표본 19:15:58 시작, now 19:20:44, ready() 거짓 = 0건', u.length === 0, JSON.stringify(u));
      u = at('19:14:00'); chk('U32 12-12 표본 now 19:14:00, 마지막 자리 대기 = warn 1건(사유, 마지막 시각)', u.length === 1 && u[0].level === 'warn' && u[0].what.includes(`컨설팅 대기(${BUSY})`) && /마지막 자리 대기 \d\d:\d\d$/.test(u[0].what), JSON.stringify(u));
      u = at('19:12:00'); chk('U32 12-12 표본 now 19:12:00, 마지막 끝(실패) = warn 1건(사유 표시)', u.length === 1 && u[0].level === 'warn' && u[0].what.includes(END), JSON.stringify(u));
      const one = (age, k, o) => { act(now - 29 * 60 * M); EV = [Object.assign({ type: `consult.${k}`, ms: now - age * M }, o || {})]; return run().filter(i => i.uid === 'U32'); };
      for (const [k, o, lb] of [['wait', { why: BUSY }, '자리 대기'], ['request', {}, '요청'], ['end', { ok: false, why: END }, '끝(실패)']]) {
        u = one(69, k, o); chk(`U32 마지막 ${lb} 뒤 69분(60분 + 10분 안) = warn 1건`, u.length === 1 && u[0].level === 'warn' && u[0].what.includes(`마지막 ${lb} `), JSON.stringify(u));
        u = one(71, k, o); chk(`U32 마지막 ${lb} 뒤 71분 = fail 1건(종류, 시각 표시)`, u.length === 1 && u[0].level === 'fail' && u[0].detail.includes(`마지막 ${lb} `) && /뒤 71분 새 기록 없음/.test(u[0].detail), JSON.stringify(u)); }
      u = one(69, 'start'); chk('U32 시작 뒤 69분, 끝 없음 = 0건', u.length === 0, JSON.stringify(u));
      u = one(71, 'start'); chk('U32 시작 뒤 71분, 끝 없음 = fail 1건', u.length === 1 && u[0].level === 'fail' && /마지막 시작 .* 뒤 71분 새 기록 없음/.test(u[0].detail), JSON.stringify(u));
      const long = (h, last) => { act(now - 29 * 60 * M); EV = [{ type: 'consult.wait', ms: now - h * 60 * M, why: BUSY }, Object.assign({ ms: now - 3 * M, why: BUSY }, last)]; return run().filter(i => i.uid === 'U32'); };
      for (const last of [{ type: 'consult.wait' }, { type: 'consult.request' }, { type: 'consult.end', ok: false }]) { u = long(25, last); chk(`U32 첫 자리 대기 뒤 25시간, 마지막 ${last.type} 3분 전 = fail 1건(상한 24시간)`, u.length === 1 && u[0].level === 'fail' && /상한 24시간 넘음/.test(u[0].detail), JSON.stringify(u)); }
      u = long(23, { type: 'consult.wait' }); chk('U32 첫 자리 대기 뒤 23시간, 마지막 대기 3분 전 = warn 1건', u.length === 1 && u[0].level === 'warn', JSON.stringify(u));
      u = long(25, { type: 'consult.start' }); chk('U32 첫 자리 대기 뒤 25시간, 3분 전 시작 = 0건', u.length === 0, JSON.stringify(u));
      // 개선안 20261214215803_SELF: events.jsonl 교체 뒤 EV 에서 빠진 첫 wait, 마지막 기록을 상태에서 이어 씀
      act(now - 29 * 60 * M); EV = [{ type: 'consult.wait', ms: now - 25 * 60 * M, why: BUSY }]; run(); EV = [{ type: 'consult.wait', ms: now - 3 * M, why: BUSY }];
      u = run().filter(i => i.uid === 'U32'); chk('U32 교체 앞 25시간 전 wait 읽은 뒤 EV 가 3분 전 wait 1건 = fail 1건(상한 24시간)', u.length === 1 && u[0].level === 'fail' && /상한 24시간 넘음/.test(u[0].detail), JSON.stringify(u));
      act(now - 29 * 60 * M); EV = [{ type: 'consult.hold', ms: now - 5 * M, why: BUSY }]; run(); EV = [];
      u = run().filter(i => i.uid === 'U32'); chk('U32 5분 전 hold 읽은 뒤 EV 비움 = warn 1건(마지막 미룸)', u.length === 1 && u[0].level === 'warn' && /마지막 미룸/.test(u[0].what), JSON.stringify(u));
      hjR({ roleEnabled: false, roleBatchPark: true, consultHoldMaxHours: 10 }); u = long(11, { type: 'consult.wait' }); chk('U32 consultHoldMaxHours 10, 첫 자리 대기 뒤 11시간 = fail 1건', u.length === 1 && u[0].level === 'fail' && /상한 10시간 넘음/.test(u[0].detail), JSON.stringify(u));
      hjR({ roleEnabled: false, roleBatchPark: true }); mods['orch-consult'] = keep; EV = []; act(now - 40 * M); }
    W(mf, {}); chk('U32 컨설팅 실행 기록 없음(기능 신설) + 창 로드 40분 = fail', has(run(), 'U32'));
    act(now - 5 * M); chk('U32 창 로드 5분(graceMin 10 안) = 통과', !has(run(), 'U32'));
    act(now - 40 * M); running = true; chk('U32 컨설팅 실행 중 = 통과', !has(run(), 'U32')); running = false;
    W(mf, { lastMs: now - 20 * M }); chk('U32 창 로드 뒤 실행 기록 있음 = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - 50 * M }); chk('U32 창 로드 전 실행, 주기 안 = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - (24 * 60 + 30) * M }); act(now - 10 * 60 * M); chk('U32 창 로드 뒤 주기가 30분 전에 참(1시간 타이머 몫 안) = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - (24 * 60 + 90) * M }); chk('U32 창 로드 뒤 주기가 90분 전에 참(60분 + 10분 넘음) = fail', has(run(), 'U32', /컨설팅 미기동/));
    W('tools/Harness/harness.json', { orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60, roleEnabled: false, consultEnabled: false } }); chk('U32 consultEnabled false = 판정 안 함', !has(run(), 'U32'));
    W('tools/Harness/harness.json', { orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60 } });
    delete mods['orch-consult']; fs.unlinkSync(path.join(root, af)); fs.unlinkSync(path.join(root, mf)); }
  // U38 엔진 변경 게이트 실패로 CheckList 막힘(개선안 20261130222332_SELF). 표본 = 11-30 21:44, 21:52 SCP0005 exit 3, 21:50 조치 실패, need-user, shownAt 있음
  { const keepI = INC; const keepP = PROP; const ef = 'Doc/verify/_engine_selfcheck.json'; const iso = ms => locT(ms).replace(' ', 'T'); const t1 = now - 40 * M; const t2 = t1 + 8 * M;
    const why = '[FAIL] 엔진 변경 게이트 실패 — 검증 도구를 고친 뒤 다시 실행'; const sig = `S8.checklistRun | ${why}`;
    const F = (ms, o) => Object.assign({ type: 'step.end', ms, no: 1, name: '1. CheckList 측정', task: 'S8.checklistRun', status: 'FAIL', exit: 3, why, sig, stopped: false, screen: 'SCP0005', runId: `SCP0005_${ms}`, chain: 'checklist' }, o);
    const I = o => Object.assign({ id: '20261130_214418_R2_SCP0005', rule: 'R2', screen: 'SCP0005', ms: t1 + 10, lastMs: t2, sig, title: '같은 오류 반복 SCP0005 2회: 1. CheckList 측정 실패 (exit 3)', status: 'need-user', shownAt: iso(t1 + 7 * M), evidence: { task: 'S8.checklistRun' }, actions: [{ at: iso(t1 + 4 * M), by: 'VMO', what: 'Claude 조치 시작(원인 확인)' }, { at: iso(t1 + 6 * M), by: 'VMO', what: 'Claude 조치 실패. exit 1' }] }, o);
    const es = (ms, result) => W(ef, { at: locT(ms), mode: 'full', result: result || 'PASS' });
    const clr = () => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); delete s.engineGate; fs.writeFileSync(stF, JSON.stringify(s)); try { fs.unlinkSync(path.join(root, ef)); } catch { } };
    const G = () => run().filter(i => i.uid === 'U38' && /\|gate\|/.test(i.key)); const D = () => run().filter(i => i.uid === 'U38' && /\|rediag\|/.test(i.key));
    clr(); PROP = []; INC = [I()]; EV = [F(t1), F(t2)];
    let g = G(); chk('U38 ① 11-30 형태(실패 2회, 사건, 처리 기록 없음) = fail 1건', g.length === 1 && g[0].level === 'fail' && /SCP0005 2회/.test(g[0].what) && /20261130_214418_R2_SCP0005/.test(g[0].detail), JSON.stringify(g));
    g = D(); chk('U38 ② 조치 실패 뒤 need-user, shownAt 있음 = fail 1건', g.length === 1 && g[0].level === 'fail' && /Claude 조치 실패\. exit 1/.test(g[0].detail), JSON.stringify(g));
    INC = [I({ actions: I().actions.concat({ at: iso(t1 + 9 * M), by: '사용자', what: '재진단 요청' }) })]; chk('U38 ② 뒤에 재진단 기록 = 통과', D().length === 0);
    INC = [I({ status: 'acting' })]; chk('U38 ② need-user 아님 = 통과', D().length === 0);
    INC = [I({ actions: I().actions.slice(0, 1) })]; chk('U38 ② 마지막 VMO 기록이 조치 실패 아님 = 통과', D().length === 0);
    INC = []; EV = [F(t1)]; chk('U38 ① 실패 1회, 사건 없음 = 통과', G().length === 0);
    EV = [F(t1), F(t2)]; chk('U38 ① 사건 없이 실패 2회 = fail', G().length === 1);
    EV = [F(now - 12 * M), F(now - 9 * M)]; chk('U38 ① 2회째 뒤 9분(10분 안) = 통과', G().length === 0);
    EV = [F(t1), F(t2)]; es(t2 + 5 * M); chk('U38 ① 2회째 뒤 5분 engine_selfcheck 통과 = 통과', G().length === 0);
    es(now - 2 * M); chk('U38 ① 앞서 본 통과 시각은 파일이 덮여도 남음 = 통과', G().length === 0);
    clr(); es(t2 + 5 * M, 'FAIL'); chk('U38 ① engine_selfcheck FAIL 기록 = fail', G().length === 1);
    clr(); es(t2 + 14 * M); g = G(); chk('U38 ① 14분 뒤 통과 = fail, 첫 처리 14분 표시', g.length === 1 && /14분 뒤/.test(g[0].detail), JSON.stringify(g));
    clr(); es(t1 + 3 * M); chk('U38 ① 두 실패 사이 통과 = 새 묶음 1회라 통과', G().length === 0);
    clr(); const pr = o => Object.assign({ id: '20261130220000_INC', status: 'applied', title: '엔진 변경 게이트 기준 화면 고정', evidence: 'x', targets: ['tools/Harness/test/t_gen_check_smoke.js', 'tools/Harness/verify/engine_selfcheck.py'], ms: t2, history: [{ at: iso(t2 + 4 * M), by: 'VMO', what: '반영 완료' }] }, o);
    PROP = [pr()]; chk('U38 ① 4분 뒤 그 실패를 다루는 개선안 반영 = 통과', G().length === 0);
    PROP = [pr({ status: 'pending' })]; chk('U38 ① 개선안 반영 전 = fail', G().length === 1);
    PROP = [pr({ title: '다른 안' })]; chk('U38 ① 관계없는 개선안 반영 = fail', G().length === 1);
    PROP = [pr({ sig: 'sn|newdet', title: '사용자 지적 감지기 추가 U38: 엔진 변경 게이트 실패', targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/user_checks.json'] })]; chk('U38 ① 감지기 추가 개선안은 처리로 세지 않음 = fail', G().length === 1);
    PROP = []; EV = [F(t1, { stopped: true }), F(t2, { stopped: true })]; chk('U38 ① 사용자 중지 = 통과', G().length === 0);
    EV = [F(t1), F(t2)]; INC = [I({ status: 'closed', actions: I().actions.concat({ at: iso(t2 + 20 * M), by: '사용자', what: '닫음' }) })]; chk('U38 사용자가 닫은 사건 = ①② 통과', G().length === 0 && D().length === 0);
    INC = [I({ status: 'closed', actions: [] })]; EV.push({ type: 'incident.update', ms: t2 + 20 * M, id: INC[0].id, status: 'closed', by: '사용자' }); chk('U38 incident.update 의 사용자 닫음 = 통과', G().length === 0);
    EV[2].by = 'VMO'; chk('U38 VMO 가 닫은 사건 = fail', G().length === 1);
    INC = []; EV = [F(t1, { why: '', sig: 'S8.checklistRun | exit' }), F(t2, { why: '', sig: 'S8.checklistRun | exit' })]; chk('U38 why 없는 S8.checklistRun exit 3 두 번 = fail', G().length === 1);
    EV = [F(t1, { why: '', sig: 'a', exit: 1 }), F(t2, { why: '', sig: 'a', exit: 1 })]; chk('U38 exit 1 다른 실패 = 통과', G().length === 0);
    EV = [F(now - 26 * 60 * M), F(now - 25 * 60 * M)]; chk('U38 24시간 지난 실패 = 통과', G().length === 0);
    clr(); EV = []; INC = keepI; PROP = keepP; }
  // 개선안 20261126180324_SELF(L4 원장 20261126001222_VISION 단계 5): 사용자 세션 개념 변경 = 목적 원장 갱신안. 표본 = 11-25 행 단위 해소 세션(quick.json 체인, row_run.py 고침, 목적 키 checklistTime)
  { const led = { purposes: { checklistTime: { aliases: ['CheckList 화면 1개 10분, 길어야 30분 안에 끝남'], sources: [] } } };
    const p = { at: '2026-11-25T19:05:00+09:00', ms: 0, session: '1a09d305', text: '미검증 해소를 행 단위로 바꾸고 화면 전체 재측정은 하지 않게 체인을 고쳐줘', edits: ['tools/VibeManager/quick.json', 'tools/Harness/verify/row_run.py'] };
    const a = uc.ledgerUpdateFor(p, { kind: 'fix-request', purpose: 'checklistTime' }, led);
    chk('원장 단계 5 행 단위 해소 세션 표본 = 원장 갱신안 1건(대상 purpose_ledger.json, 출처 session, 체인 파일이라 reload)', !!a && a.targets.join() === '.vibe/orch/purpose_ledger.json' && /"kind":"session"/.test(a.before_after) && /"reload":true/.test(a.before_after) && /1a09d305/.test(a.before_after) && /checklistTime/.test(a.title) && a.sig === 'ln|purposeledger|checklistTime|2026-11-25T19:05', a && a.title);
    chk('원장 단계 5 목적 키가 원장 aliases 문구 = 같은 원장 키로', (uc.ledgerUpdateFor(p, { purpose: 'CheckList 화면 1개 10분, 길어야 30분 안에 끝남' }, led) || {}).sig === 'ln|purposeledger|checklistTime|2026-11-25T19:05');
    chk('원장 단계 5 체인·플랜 파일 안 고침 · 원장에 없는 목적 키 · 목적 키 없음 · 원장 없음 = 갱신안 없음', uc.ledgerUpdateFor(Object.assign({}, p, { edits: ['tools/VibeManager/workbench.js'] }), { purpose: 'checklistTime' }, led) === null && uc.ledgerUpdateFor(p, { purpose: 'reloadResume' }, led) === null && uc.ledgerUpdateFor(p, { purpose: '' }, led) === null && uc.ledgerUpdateFor(p, { purpose: 'checklistTime' }, null) === null);
    chk('원장 단계 5 플랜 파일(plans/*.md), plan_state 도 개념 변경 파일', uc.CONCEPT_FILE_RE.test('plans/linked-leaping-melody.md') && uc.CONCEPT_FILE_RE.test('tools/Harness/plan_state.py') && uc.CONCEPT_FILE_RE.test('tools\\VibeManager\\steps.json'.split(String.fromCharCode(92)).join('/'))); }
  // 개선안 20261130104103_SELF_3: U 번호 최대값 + 1, 쓰기 직전 원장에 새 항목만 더함
  { const lg = { items: [{ id: 'U1' }, { id: 'U7', detector: 'a' }, { id: 'X99' }] };
    chk('원장 번호 = 최대값 + 1(3건, 최대 U7 → U8), 빈 원장 = U1', uc.nextUid(lg) === 'U8' && uc.nextUid({}) === 'U1');
    const cur = { coveredUntil: 'k', items: [{ id: 'U7', detector: 'a' }, { id: 'U8', detector: 'other' }] }; const n1 = { id: 'U8', detector: 'mine' }; const n2 = { id: 'U9', detector: 'mine2' };
    const m = uc.mergeLedger(cur, [n1, n2], [{ id: 'U7', detector: 'a', text: 't' }, { id: 'U5', detector: 'z', text: 't' }]);
    chk('원장 합침: 그 사이 다른 세션이 넣은 U8 남음, 새 항목 번호 겹침 없음, 인용 추가, 다른 키 유지', m.items.map(u => `${u.id}:${u.detector}`).join() === 'U7:a,U8:other,U9:mine,U10:mine2' && m.items[0].also.join() === 't' && m.coveredUntil === 'k', JSON.stringify(m));
    const NEWU = 'U' + (Number(NOD.slice(1)) + 1);
    chk('원장 학습: 감지기 없는 항목 다음 새 항목 = 최대 번호 + 1, selfKey 같은 번호', L2.items.some(u => u.id === NEWU && u.detector === 'logSize') && proposalsAdded[0].o.selfKey === 'S13|' + NEWU, NEWU); }
  // 개선안 20261130112709_SELF: 셸 글에서 나온 고친 파일 이름 = 따옴표, $ 를 떼고 저장소에 있는 파일만. Edit 도구 경로는 종전대로
  { W('vm/orch-history.js', '1'); W('vm/orch-ladder.js', '1'); W('tools/VibeManager/CHANGELOG.md', '1'); W('tools/AsisFacts/src/Program.cs', '1');
    const t0 = now - 2 * M; const bash = command => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } });
    const rows = [{ type: 'user', entrypoint: 'claude-vscode', timestamp: new Date(t0).toISOString(), message: { role: 'user', content: '고친 파일 이름 표본 20261130112709' } },
      bash('T=$(date +%H%M); cp tools/VibeManager/CHANGELOG.md tools/VibeManager/CHANGELOG.md.$T'), bash('cp orch-ladder.js "C:/x/orch-ladder.js"'),
      bash('cp /tmp/a.py tools/Harness/verify/old.py'), bash('cp /tmp/h.js orch-history-old.js'), bash('cp /tmp/h.js orch-history.js'),
      bash("python - <<E\nopen('C:/Projects/X/tools/AsisFacts/src/Program.cs','w').write(s)\nE"),
      { type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'C:\\Projects\\X\\tools\\Harness\\verify\\gone.py', old_string: 'a', new_string: 'b' } }] } }];
    fs.writeFileSync(path.join(sess, 'edits_112709.jsonl'), rows.map(x => JSON.stringify(x)).join('\n') + '\n');
    const ed = (uc.pendingPrompts(t0 - M).find(x => /20261130112709/.test(x.text)) || { edits: [] }).edits;
    chk('고친 파일: 변수, 따옴표, 없는 파일 이름은 뺌', ed.length > 0 && !ed.some(f => /[$"']|CHANGELOG\.md\.|old\.py$|orch-history-old/.test(f)), JSON.stringify(ed));
    chk('고친 파일: 따옴표 뗀 orch-ladder.js, orch-history.js, tools 아래 .cs 는 남음', ['orch-ladder.js', 'orch-history.js', 'tools/AsisFacts/src/Program.cs'].every(f => ed.includes(f)), JSON.stringify(ed));
    chk('고친 파일: Edit 도구 경로는 있는지 안 봄(종전대로)', ed.includes('tools/Harness/verify/gone.py'), JSON.stringify(ed)); }
  // 개선안 20261130183519_SELF: 워크벤치 입력창 글(sdk-cli)은 runs.log 입력 줄과 짝이 맞을 때만 사람 프롬프트
  { const keepL = fs.readFileSync(lf, 'utf8'); for (const f of fs.readdirSync(sess)) fs.unlinkSync(path.join(sess, f));
    const t0 = Math.floor((now - 120 * M) / 1000) * 1000; const iso = ms => new Date(ms).toISOString(); const loc = ms => locT(ms).replace(' ', 'T');
    const q1 = '갑자기 건수현황이 나온 이유는 무엇인가요? 버그로 보이는데 수정해주세요. '; const q2 = '지금의 경우 CHECKLIST 와 아무 상관없는 작업을 진행하고 있는데'; const q3 = '점검 쿼리 제공해주세요 화면 목록';
    const pre = '[작업 모드 = DB MODE, 환경설정 값]\n[실행 룰 A-13]\n[화면 SSP0003] · 룰: tools/VibeManager/rules/10_RULES_KEEP.md — 참고 후: '; const run1 = (ms, kind, t) => `${loc(ms)}\tworkbench\tstart\t\t${kind}: ${t}\n`;
    const cli = (ms, t, x) => Object.assign({ type: 'user', entrypoint: 'sdk-cli', promptSource: 'sdk', timestamp: iso(ms), message: { role: 'user', content: [{ type: 'text', text: t }] } }, x || {});
    const put = (f, rows) => fs.writeFileSync(path.join(sess, f), rows.map(x => JSON.stringify(x)).join('\n') + '\n'); const wbs = () => uc.pendingPrompts(t0 - 10 * M).filter(p => p.wb);
    const ed = f => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: `C:/x/tools/VibeManager/${f}` } }] } });
    const base = run1(t0, 'prompt', q1);
    W('.vibe/runs.log', base); put('wb1.jsonl', [cli(t0 + 1200, pre + q1), ed('status-ask.js'), cli(t0 + 60000, '[실행 룰 A-13]\n체인 2단계 검증 보완을 진행한다'), ed('chain-runner.js'), cli(t0 + 70000, `[새 프롬프트 1건]\n1. (2026-11-30T17:48) ${q1}`)]);
    let a = uc.pendingPrompts(t0 - 10 * M);
    chk('WB ① 작업 모드, 실행 룰, 화면 안내 뒤 입력 = 1건, 글은 사람 글만', a.length === 1 && a[0].text === q1.trim() && a[0].wb, JSON.stringify(a));
    chk('WB ① 편집 파일은 그 입력 것만(체인 단계 편집은 안 붙음)', a.length === 1 && a[0].edits.join() === 'tools/VibeManager/status-ask.js', JSON.stringify(a.map(p => p.edits)));
    put('wb1b.jsonl', [cli(t0 + 1200, pre + q1)]); chk('WB 같은 입력이 두 세션 기록에 있음 = 1건', wbs().length === 1); fs.unlinkSync(path.join(sess, 'wb1b.jsonl'));
    put('wb1.jsonl', [cli(t0 + 1200, '체인 1단계 지시문입니다. 화면 SSP0003 측정'), cli(t0 + 2000, '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 진단이다')]);
    W('.vibe/runs.log', `${loc(t0)}\tS8.run\tstart\t\tprompt: 체인 1단계 지시문입니다. 화면 SSP0003 측정\n`); chk('WB ② runs.log 입력 줄 없는 sdk-cli 글 = 0건', uc.pendingPrompts(t0 - 10 * M).length === 0);
    W('.vibe/runs.log', run1(t0, 'prompt:inject', q2)); put('wb1.jsonl', [cli(t0 + 13000, q2 + ' 이해가 안됩니다.')]); chk('WB ③ 끼워 넣은 글(앞 글 없음) = 1건', wbs().length === 1 && wbs()[0].text.startsWith('지금의 경우'), JSON.stringify(wbs()));
    put('wb1.jsonl', [{ type: 'attachment', entrypoint: 'sdk-cli', timestamp: iso(t0 + 500), attachment: { type: 'queued_command', prompt: [{ type: 'text', text: q2 + ' 이해가 안됩니다.' }], timestamp: iso(t0 + 500) } }]); chk('WB ③ 응답 중 끼워 넣은 글(queued_command, origin 없음) = 1건', wbs().length === 1, JSON.stringify(wbs()));
    put('wb1.jsonl', [cli(t0 + 1000, q2, { isMeta: true }), { type: 'user', entrypoint: 'sdk-cli', timestamp: iso(t0 + 1000), message: { content: [{ type: 'tool_result', content: q2 }] } }]); chk('WB isMeta, tool_result = 0건', wbs().length === 0);
    W('.vibe/runs.log', base); put('wb1.jsonl', [cli(t0 + 601000, pre + q1)]); chk('WB ④ 601초 뒤 글 = 0건', wbs().length === 0); put('wb1.jsonl', [cli(t0 + 600000, pre + q1 + ' ')]); chk('WB ④ 600초 글 = 1건', wbs().length === 1); put('wb1.jsonl', [cli(t0 - 1000, pre + q1 + '  ')]); chk('WB ④ 입력보다 앞선 글 = 0건', wbs().length === 0);
    W('.vibe/runs.log', run1(t0, 'prompt', q3) + run1(t0 + 5000, 'prompt', '네')); put('wb1.jsonl', [cli(t0 + 90000, pre + q3 + ' 클라우드 [검증 쿼리 자동 회신 결과 Doc/verify/_vq/last/a.md. 이 내용은 사용자에게 이미 보임] 이 파일을 먼저 읽는다.'), cli(t0 + 91000, pre + '네')]); chk('WB vq-route 가 붙인 글은 뺌, 6자 미만 입력은 뺌', wbs().length === 1 && wbs()[0].text === q3 + ' 클라우드', JSON.stringify(wbs()));
    { const rows = [{ type: 'user', entrypoint: 'claude-vscode', timestamp: iso(t0 + 1000), message: { content: q1 } }, { type: 'user', entrypoint: 'claude-vscode', timestamp: iso(t0 + 2000), message: { content: '두 번째 지시 글입니다' } }];
      put('wb1.jsonl', rows); const n = uc.pendingPrompts(t0 - 10 * M); W('.vibe/runs.log', ''); put('wb1.jsonl', rows.concat([cli(t0 + 3000, 'x')])); const n0 = uc.pendingPrompts(t0 - 10 * M); chk('WB ⑤ claude-vscode 글 = 종전과 같은 2건(wb 없음)', n.length === 2 && n0.length === 2 && !n.some(p => p.wb), JSON.stringify([n.length, n0.length])); }
    W('.vibe/runs.log', base); put('wb1.jsonl', [cli(t0 + 1000, '다른 글입니다 짝 없음')]);
    const ws = () => uc.check().items.filter(i => i.key === 'S13|WB|unread'); let w = ws(); chk('WB ⑥ 짝 없는 입력 1건 = S13 warn 1줄', w.length === 1 && w[0].level === 'warn' && /1건/.test(w[0].what) && /갑자기 건수현황/.test(w[0].detail), JSON.stringify(w));
    W('.vibe/runs.log', run1(now - 25 * 60 * M, 'prompt', q1) + run1(now - 2 * M, 'prompt', q1)); chk('WB ⑥ 24시간 지난 입력, 짝 시한 600초 안 입력 = 경고 없음', ws().length === 0);
    W('.vibe/runs.log', base); put('wb1.jsonl', [cli(t0 + 1000, pre + q1)]); chk('WB ⑥ 짝 있음 = 경고 없음', ws().length === 0);
    // 1회 소급: 워크벤치 입력만, 40건씩, coveredUntil 그대로
    { const cov = JSON.parse(fs.readFileSync(lf, 'utf8')).coveredUntil; const ljf = path.join(vibeDir, 'orch', 'usercheck', 'learn.json'); const until = JSON.parse(fs.readFileSync(ljf, 'utf8')).untilMs; const asked = []; const keepA = mods['orch-agent']; mods['orch-agent'] = Object.assign({}, keepA, { runClaude: async p => { asked.push(p); return { ok: true, code: 0, ms: 1, log: 'x', text: '{"items":[]}' }; } });
      let log = ''; const rows = []; for (let k = 0; k < 41; k++) { log += run1(t0 + k * 1000, 'prompt', `소급 입력 번호 ${k} 입니다`); rows.push(cli(t0 + k * 1000 + 500, pre + `소급 입력 번호 ${k} 입니다`)); }
      W('.vibe/runs.log', log); put('wb1.jsonl', rows.concat([{ type: 'user', entrypoint: 'claude-vscode', timestamp: iso(t0 + 900), message: { content: 'VS Code 글은 소급 대상 아님' } }]));
      const rb = await uc.wbBackfill(true); const lj = JSON.parse(fs.readFileSync(ljf, 'utf8'));
      chk('WB 소급 = 41건 40건씩 2회, done, VS Code 글 제외', lj.wbBackfill && lj.wbBackfill.n === 41 && lj.wbBackfill.done === true && asked.length === 2 && !asked.some(p => /VS Code 글은 소급/.test(p)), JSON.stringify({ rb: rb.wbBackfill, asked: asked.length }));
      chk('WB 소급 = 지적 원장 coveredUntil, untilMs 그대로', JSON.parse(fs.readFileSync(lf, 'utf8')).coveredUntil === cov && lj.untilMs === until); const again = await uc.wbBackfill(false); chk('WB 소급 끝난 뒤 = 건너뜀', again.skipped === '소급 끝남' && asked.length === 2); mods['orch-agent'] = keepA; }
    fs.writeFileSync(lf, keepL); fs.unlinkSync(path.join(root, '.vibe', 'runs.log')); }
  // 개선안 20261202071654_SELF_2: 상태 파일(session_work_state.json) 편집 기록을 프롬프트 edits 에 더함 · 빈 fixedIn 채움
  { const swF = path.join(vibeDir, 'orch', 'selfcheck', 'session_work_state.json'); const utc = ms => new Date(ms).toISOString().slice(0, 19); const T = now - 30 * M; const T2 = T + 10 * M;
    const mk = () => [{ at: 'x', ms: T + 400, session: 'aaaaaaaa', text: '프롬프트 하나 입니다', edits: ['tools/VibeManager/x.js'] }, { at: 'y', ms: T2, session: 'aaaaaaaa', text: '다음 사람 프롬프트', edits: [] }];
    const st = { 'aaaaaaaa-1111-2222.jsonl': { pos: 1, size: 1, rec: { id: 'aaaaaaaa-1111-2222', edlog: [[utc(T - 60000), 'tools/VibeManager/before.js', 'cmd'], [utc(T + 5000), 'tools/VibeManager/job-runner.js', 'cmd'], [utc(T + 6000), 'tools/VibeManager/jobs.js', 'cmd'], [utc(T + 7000), 'tools/VibeManager/test/t_x.js'], [utc(T + 8000), 'tools/VibeManager/a.js.bak_20261201_orch'], [utc(T2 + 60000), 'tools/VibeManager/next.js', 'cmd']] } } };
    W('.vibe/orch/selfcheck/session_work_state.json', st); let ps = uc.addStateEdits(mk());
    chk('상태 파일 ① 프롬프트 뒤 명령 편집 2개만 붙음(앞 프롬프트 편집, test/, .bak 제외)', JSON.stringify(ps[0].edits) === JSON.stringify(['tools/VibeManager/x.js', 'tools/VibeManager/job-runner.js', 'tools/VibeManager/jobs.js']), JSON.stringify(ps[0].edits));
    chk('상태 파일 ② 다음 사람 프롬프트 뒤 편집은 앞 프롬프트에 안 붙음', !ps[0].edits.includes('tools/VibeManager/next.js') && JSON.stringify(ps[1].edits) === JSON.stringify(['tools/VibeManager/next.js']), JSON.stringify(ps.map(p => p.edits)));
    fs.rmSync(swF); ps = uc.addStateEdits(mk()); chk('상태 파일 ③ 없음 = 종전 결과', JSON.stringify(ps.map(p => p.edits)) === JSON.stringify([['tools/VibeManager/x.js'], []]));
    W('.vibe/orch/selfcheck/session_work_state.json', '{깨진 JSON'); ps = uc.addStateEdits(mk()); chk('상태 파일 ④ 깨진 JSON = 종전 결과', JSON.stringify(ps.map(p => p.edits)) === JSON.stringify([['tools/VibeManager/x.js'], []]));
    W('.vibe/orch/selfcheck/session_work_state.json', '[1,2]'); ps = uc.addStateEdits(mk()); chk('상태 파일 ⑤ 형식 다름(배열) = 종전 결과', JSON.stringify(ps.map(p => p.edits)) === JSON.stringify([['tools/VibeManager/x.js'], []]));
    // 빈 fixedIn 1건은 채우고 값 있는 1건은 그대로(시험 폴더 원장만 씀)
    const sid = 'bbbbbbbb-3333-4444.jsonl'; const P1 = now - 40 * M; const P2 = now - 35 * M; const q1 = '상태 파일 채움 시험 첫째 지시 입니다 이 화면을 고쳐 주세요'; const q2 = '상태 파일 채움 시험 둘째 지시 입니다 값이 이미 있음';
    const ul = ms => ({ type: 'user', entrypoint: 'claude-vscode', timestamp: new Date(ms).toISOString(), message: { content: ms === P1 ? q1 : q2 } });
    fs.writeFileSync(path.join(sess, sid), [ul(P1), ul(P2)].map(x => JSON.stringify(x)).join('\n') + '\n');
    W('.vibe/orch/selfcheck/session_work_state.json', { [sid]: { pos: 1, size: 1, rec: { id: sid.slice(0, -6), edlog: [[utc(P1 + 3000), 'tools/VibeManager/job-runner.js', 'cmd'], [utc(P2 + 3000), 'tools/VibeManager/jobs.js', 'cmd']] } } });
    const at16 = ms => locT(ms).slice(0, 16); const urF = path.join(vmd, 'user_rules.json'); const urKeep = fs.existsSync(urF) ? fs.readFileSync(urF, 'utf8') : null;
    fs.writeFileSync(urF, JSON.stringify({ about: '', items: [{ id: 'R1', at: at16(P1), quote: q1, rule: 'r1', fixedIn: '', status: 'active' }, { id: 'R2', at: at16(P2), quote: q2, rule: 'r2', fixedIn: 'Claude Code 손 기록 a.js', status: 'active' }, { id: 'R3', at: at16(now - 9 * 1440 * M), quote: q1, rule: 'r3', fixedIn: '', status: 'active' }] }));
    const fr = await uc.fillFixedIn(); const ur = JSON.parse(fs.readFileSync(urF, 'utf8')).items;
    chk('fixedIn 채움 ⑥ 빈 값 1건 = 상태 파일 편집으로 채움', /^Claude Code \S+ tools\/VibeManager\/job-runner\.js$/.test(ur[0].fixedIn) && fr.filled === 1, JSON.stringify({ fr, f0: ur[0].fixedIn }));
    chk('fixedIn 채움 ⑦ 값 있는 1건 그대로 · 7일 지난 빈 값 그대로', ur[1].fixedIn === 'Claude Code 손 기록 a.js' && ur[2].fixedIn === '', JSON.stringify(ur.map(r => r.fixedIn)));
    const fr2 = await uc.fillFixedIn(); chk('fixedIn 채움 ⑧ 다시 돌려도 바꾸지 않음', fr2.filled === 0 && JSON.parse(fs.readFileSync(urF, 'utf8')).items[0].fixedIn === ur[0].fixedIn, JSON.stringify(fr2));
    if (urKeep == null) fs.rmSync(urF, { force: true }); else fs.writeFileSync(urF, urKeep); fs.rmSync(path.join(sess, sid), { force: true }); fs.rmSync(swF, { force: true }); }
  // 개선안 20261209073723_SELF: U70 webviewActionNoAck(작업 고르기 단추를 눌러도 반응 없음)
  { const u70 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U70');
    chk('원장 U70 webviewActionNoAck active + 감지기 함수 있음', !!u70 && u70.detector === 'webviewActionNoAck' && u70.status === 'active' && typeof uc.DETECTORS.webviewActionNoAck === 'function' && typeof uc.noteWv === 'function');
    const t = Date.now(); CLOCK = t; const S = 1000; const det = (now2, params) => uc.DETECTORS.webviewActionNoAck({ id: 'U70', params: params || {} }, { now: now2 || t });
    uc.wvClear(); chk('U70 기록 없음 = 판정 안 함', det().length === 0);
    uc.noteWv('in', 'VMA1', 'pickTask', t - 20 * S); uc.noteWv('out', 'VMA1', 'pickData', t - 19 * S);
    chk('U70 2초 뒤 pickData 응답 = 통과', det().length === 0);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 20 * S);
    let r = det(); chk('U70 응답 송신 없음 = 실패', r.length === 1 && r[0].level === 'fail' && /pickTask/.test(r[0].what) && /응답 송신 기록 없음/.test(r[0].detail), JSON.stringify(r));
    uc.noteWv('out', 'VMA1', 'pickData', t - 10 * S); r = det(); chk('U70 10초 뒤 늦은 응답 = 실패(늦은 응답 표시)', r.length === 1 && /늦은 응답 pickData 10초 뒤/.test(r[0].detail), JSON.stringify(r));
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 20 * S); uc.noteWv('out', 'VMA2', 'pickData', t - 19 * S);
    chk('U70 다른 창 응답 = 실패', det().length === 1);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 20 * S); uc.noteWv('out', 'VMA1', 'chat', t - 19 * S);
    chk('U70 다른 type 응답 = 실패', det().length === 1);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 2 * S); chk('U70 받은 지 2초(5초 안) = 판정 안 함', det().length === 0);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'routineOpts', t - 20 * S); chk('U70 대상 밖 명령 = 판정 안 함', det().length === 0);
    chk('U70 params.cmds 지정 = 그 명령 판정', det(t, { cmds: { routineOpts: ['routineData'] } }).length === 1);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 2 * 86400000); chk('U70 하루 지난 기록 = 판정 안 함', det().length === 0);
    uc.wvClear(); uc.noteWv('in', 'VMA1', 'pickTask', t - 20 * S); chk('U70 check() 결과에 U70 실패', has(run(), 'U70', /pickTask/));
    uc.wvClear(); chk('U70 기록 비운 뒤 check() 에 U70 없음', !has(run(), 'U70')); CLOCK = now; }
  // 개선안 20261209102725_SELF: U73 midTurnOrderShown(작업 중 추가 프롬프트 뒤 작업 순서 목록이 안 보임)
  { const l73 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U73');
    chk('원장 U73 midTurnOrderShown active + 감지기 함수 있음', !!l73 && l73.detector === 'midTurnOrderShown' && l73.status === 'active' && typeof uc.DETECTORS.midTurnOrderShown === 'function');
    const S = 1000; const t0 = Date.now() - 10 * M; let seq = 0;
    const MERGE = '➕ 진행 중인 작업에 추가. AI Agent 가 남은 작업 순서를 먼저 정리해 보여 준 뒤 이어서 진행하고, 결론은 끝에 한 번에 보고합니다';
    const inj = (t, ask) => [{ t, m: { type: 'chat', role: 'meta', inject: ask, text: '➕ 추가 지시. 진행 중인 응답에 이어서 반영합니다(중지 없음): ' + ask } }, { t: t + 3, m: { type: 'chat', role: 'meta', text: MERGE } }];
    const ch = (t, role, text) => ({ t, m: { type: 'chat', role, text } });
    const put = recs => { seq++; const rel = `.vibe/history/_공통/20261209_10${String(seq).padStart(4, '0')}_claude/console.jsonl`; W(rel, recs.map(r => JSON.stringify(r)).join('\n') + '\n'); return path.join(root, rel); };
    const det = () => uc.DETECTORS.midTurnOrderShown({ id: 'U73', params: {} }, { now: Date.now() });
    const J = v => JSON.stringify(v);
    let f = put([ch(t0 - 5 * S, 'tool', 'Bash ...'), ...inj(t0, 'VMA 종료 표시 추가'), ch(t0 + 9 * S, 'thinking', ''), ch(t0 + 10 * S, 'assistant', '1. 끝남: 조회 속도 점검\n2. 진행 중: 상한 적용\n3. 새 요청: VMA 종료 표시')]);
    chk('U73 통과 표본: 첫 AI 글에 번호 목록 3줄 = 0', det().length === 0, J(det())); fs.rmSync(f);
    f = put([...inj(t0, 'HISTORY 정리'), ch(t0 + 5 * S, 'tool', 'Bash printf'), ch(t0 + 6 * S, 'meta', '📋 [작업 목록]\n1. 진행 중: a\n2. 새 요청: b'), ch(t0 + 8 * S, 'assistant', '이어서 진행합니다.')]);
    chk('U73 통과 표본: 작업 목록 카드(📋) 먼저 = 0', det().length === 0, J(det())); fs.rmSync(f);
    f = put([...inj(t0, 'Bold 정리'), ch(t0 + 7 * S, 'assistant', '요청 4건을 고쳤습니다.\n\n| 요청 | 결과 |\n|---|---|\n| 1. VMU | 끝남 |'), { t: t0 + 8 * S, m: { type: 'run', state: 'done', ok: true } }, ch(t0 + 30 * S, 'assistant', '남은 작업 순서입니다.\n1. 상단 고정 줄 말줄임\n2. 펼침 스크롤')]);
    chk('U73 통과 표본: 입력 15초 안 앞 턴 결론 뒤 다음 글에 목록 = 0', det().length === 0, J(det())); fs.rmSync(f);
    f = put([...inj(Date.now() - 30 * S, '방금 입력')]);
    chk('U73 통과 표본: 입력 30초째 AI 글 없음(120초 안) = 판정 안 함', det().length === 0, J(det())); fs.rmSync(f);
    f = put([...inj(t0, '진행중인가요?').slice(0, 1), ch(t0 + 2 * S, 'meta', '같은 안건으로 판단'), ch(t0 + 9 * S, 'assistant', '네, 진행 중입니다.')]);
    chk('U73 통과 표본: 순서 먼저 지시 없는 예전 합침 입력 = 판정 안 함', det().length === 0, J(det())); fs.rmSync(f);
    f = put([...inj(t0, 'Bold 제거'), ch(t0 + 1 * S, 'thinking', ''), ch(t0 + 2 * S, 'assistant', '백슬래시가 줄어 줄바꿈이 들어갔습니다. Edit 도구로 고칩니다.')]);
    let v = det(); chk('U73 실패 표본: 첫 assistant 글에 번호 목록 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /번호 목록 없음/.test(v[0].detail) && /Bold 제거/.test(v[0].detail) && v[0].key === `S13|U73|20261209_10${String(seq).padStart(4, '0')}_claude|${t0}`, J(v)); fs.rmSync(f);
    f = put([...inj(t0, 'VMA 종료 표시'), ch(t0 + 6 * S, 'thinking', '남은 작업은 다섯 단계다: a, b, c'), ch(t0 + 7 * S, 'tool', 'Bash'), ch(t0 + 200 * S, 'tool', 'Edit')]);
    v = det(); chk('U73 실패 표본: 번호 없는 thinking 뒤 120초 넘게 목록 없음 = 실패 1', v.length === 1 && /120초 안에 번호 목록/.test(v[0].detail), J(v)); fs.rmSync(f);
    f = put([...inj(t0, '확인 요청'), ch(t0 + 5 * S, 'tool', 'Bash'), { t: t0 + 20 * S, m: { type: 'claude', state: 'end', code: 0 } }]);
    v = det(); chk('U73 실패 표본: AI 글 없이 실행 끝남 = 실패 1', v.length === 1 && /번호 목록 없이 실행 끝남/.test(v[0].detail), J(v));
    chk('U73 check() 결과에 U73 실패', has(run(), 'U73', /작업 순서 목록/)); fs.rmSync(f);
    chk('U73 기록 지운 뒤 check() 에 U73 없음', !has(run(), 'U73')); }
  // 개선안 20261210000559_SELF: U74 stopChildLeak(중지 뒤에도 그 창이 띄운 프로세스, 자식이 남음)
  { const l74 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U74');
    chk('원장 U74 stopChildLeak active + 감지기 함수 있음', !!l74 && l74.detector === 'stopChildLeak' && l74.status === 'active' && typeof uc.DETECTORS.stopChildLeak === 'function');
    const S = 1000; const J = v => JSON.stringify(v); const prRel = '.vibe/orch/procs.jsonl'; const H = 900; let a = 0; let live = {}; // live = { pid: 시작 ms | 0(못 읽음) }
    const led = rows => W(prRel, rows.map(r => J(r)).join('\n') + '\n');
    const LS = (pid, ppid, ms, o) => Object.assign({ ev: 'start', pid, ppid, mod: 'workbench', kind: 'spawn', cmd: 'x.exe', keep: false, at: locT(ms), ms }, o || {}); const LE = (pid, ms) => ({ ev: 'end', pid, mod: 'workbench', at: locT(ms) });
    const ev = (type, ms, childPid, o) => Object.assign({ type, ms, pid: H, wb: 1, win: 'vma', childPid }, o || {});
    const stop = (ms, o) => Object.assign({ type: 'user.stop', ms, pid: H, wb: 1, screen: '', job: '', runId: '', by: '중지 단추', why: 'button' }, o || {});
    const det = p => uc.DETECTORS.stopChildLeak({ id: 'U74', params: p || {} }, { now: Date.now(), events: EV, pidAlive: pid => pid in live, procStart: pid => live[pid] });
    // 표본마다 PID 를 바꿈(감지기가 시작 시각 확인 결과를 PID, 시작 시각으로 보관)
    const t = Math.floor((Date.now() - 20 * M) / S) * S; const t0 = t - 60 * S; const next = () => { a += 10; live = {}; return 5000 + a; };
    let p = next(); EV = [ev('claude.start', t0, p), stop(t), ev('claude.end', t + 2 * S, p)]; led([LS(p, H, t0), LE(p, t + 2 * S)]);
    chk('U74 통과 표본: 중지 2초 뒤 끝남 = 0', det().length === 0, J(det()));
    EV.push(ev('claude.start', t + 62 * S, p + 1)); live = { [p + 1]: t + 62 * S };
    chk('U74 통과 표본: 중지 62초 뒤 새 프롬프트 실행 = 0', det().length === 0, J(det()));
    p = next(); EV = [ev('proc.start', t0, p), ev('proc.start', t0, p + 1, { wb: 2 }), ev('proc.start', t0, p + 2, { wb: 0 }), stop(t), stop(t, { wb: 0 })]; led([LS(p, H, t0, { keep: true })]); live = { [p]: t0, [p + 1]: t0, [p + 2]: t0 };
    chk('U74 통과 표본: keep 서버, 다른 창, 상황판(wb 0) 프로세스 = 0', det().length === 0, J(det()));
    p = next(); EV = [ev('proc.start', t0, p), stop(t)]; led([LS(p, H, t0)]); live = { [p]: t + 300 * S };
    chk('U74 통과 표본: 같은 PID 를 다른 프로세스가 씀 = 0', det().length === 0, J(det()));
    p = next(); { const t1 = Date.now() - 30 * S; EV = [ev('proc.start', t1 - 60 * S, p), stop(t1)]; live = { [p]: t1 - 60 * S }; }
    chk('U74 통과 표본: 중지 30초째(60초 안) = 판정 안 함', det().length === 0, J(det()));
    p = next(); EV = [ev('claude.start', t0, p), stop(t), ev('claude.end', t + 2 * S, p)]; led([LS(p, H, t0), LS(p + 1, p, t - 30 * S, { cmd: 'pb190.exe samwon.pbw' }), LE(p, t + 2 * S)]); live = { [p + 1]: t - 30 * S };
    let v = det(); chk('U74 실패 표본: AI Agent 는 끝났고 자식 pb190.exe 가 살아 있음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /자식 PID/.test(v[0].what) && /살아 있음/.test(v[0].detail) && /pb190\.exe/.test(v[0].detail) && v[0].key === `S13|U74|${p + 1}|${t - 30 * S}`, J(v));
    live = {}; chk('U74 자식 프로세스 종료 뒤 = 0', det().length === 0);
    // 개선안 20261213222255_SELF: 중지 때 남긴 자손 줄(kind desc, noteDesc) = cmd → node(먼저 끝남) → 외부 프로그램 사슬. 프로그램만 살아 있으면 실패 1
    p = next(); { const D = (pid, ppid, ms, cmd) => LS(pid, ppid, ms, { mod: 'workbench.stopAll', kind: 'desc', cmd, why: 'stop', runId: '' });
      EV = [ev('claude.start', t0, p), stop(t), ev('claude.end', t + 2 * S, p)]; led([LS(p, H, t0), D(p + 1, p, t0 + 5 * S, 'cmd.exe /c node run.js'), D(p + 2, p + 1, t0 + 6 * S, 'node.exe run.js'), D(p + 3, p + 2, t0 + 8 * S, 'pb190.exe samwon.pbw'), LE(p, t + 2 * S)]); live = { [p + 3]: t0 + 8 * S }; }
    v = det(); chk('U74 실패 표본: 중지 때 남긴 자손 줄 = 손자 pb190.exe 살아 있음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /pb190\.exe/.test(v[0].detail) && v[0].key === `S13|U74|${p + 3}|${t0 + 8 * S}`, J(v));
    live = {}; chk('U74 자손 줄 프로그램 종료 뒤 = 0', det().length === 0);
    p = next(); EV = [ev('proc.start', t0, p), stop(t)]; led([LS(p, H, t0)]); live = { [p]: 0 };
    v = det(); chk('U74 PID 는 있고 시작 시각을 못 읽음 = warn 1', v.length === 1 && v[0].level === 'warn' && /시작 시각 미확인/.test(v[0].detail), J(v));
    p = next(); { const r = { runId: 'R1', wb: 3 }; EV = [ev('proc.start', t0, p, r), stop(t, r), ev('proc.end', t + 1 * S, p, r), ev('proc.start', t + 90 * S, p + 1, r), ev('proc.end', t + 95 * S, p + 1, r)]; led([LS(p, H, t0)]); }
    v = det(); chk('U74 실패 표본: 중지 90초 뒤 같은 runId 로 새 프로세스 등록 = 실패 1', v.length === 1 && /중지 90초 뒤 새로 등록됨/.test(v[0].detail), J(v));
    p = next(); EV = [ev('proc.start', t0, p), stop(t), stop(t + 1 * S), ev('proc.end', t + 90 * S, p)]; led([LS(p, H, t0)]);
    v = det(); chk('U74 실패 표본: 중지 90초 뒤 끝남, 중지 2번 = 실패 1', v.length === 1 && /중지 90초 뒤 끝남/.test(v[0].detail), J(v));
    chk('U74 graceSec 120 지정 = 90초는 판정 안 함', det({ graceSec: 120 }).length === 0);
    chk('U74 check() 결과에 U74 실패', has(run(), 'U74', /중지 뒤 프로세스 남음/));
    EV = []; fs.rmSync(path.join(root, prRel), { force: true }); chk('U74 기록 지운 뒤 check() 에 U74 없음', !has(run(), 'U74')); }
  // 개선안 20261211225902_SELF: U82 commonTaskOpensVmu(공통 작업 실행 앞뒤 10초 안에 VMU 창 열림)
  { const l82 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U82');
    chk('원장 U82 commonTaskOpensVmu active + 감지기 함수 있음', !!l82 && l82.detector === 'commonTaskOpensVmu' && l82.status === 'active' && typeof uc.DETECTORS.commonTaskOpensVmu === 'function');
    const S = 1000; const J = v => JSON.stringify(v); const t = Math.floor((Date.now() - 30 * M) / S) * S; const old = t - 48 * 60 * M; const vd = path.join(vibeDir, 'orch', 'vma'); const hd = path.join(vibeDir, 'history', '_공통');
    const keep = EV; let n = 0; const made = [];
    const win = (ms, meta, log) => { const key = ms.toString(36) + String(++n).padStart(6, '0'); if (meta) W(`.vibe/orch/vma/${key}.json`, Object.assign({ session: '', title: '', by: '', id: '', key }, meta)); if (log) W(`.vibe/orch/vma/${key}.jsonl`, J(log) + '\n'); return key; };
    const menu = (ms, kind, label) => { const nm = `${locT(ms).replace(/[-:]/g, '').replace(' ', '_')}_menu_${kind}`; made.push(nm); W(`.vibe/history/_공통/${nm}/meta.json`, { id: '_공통', start: new Date(ms).toISOString(), label, source: 'menu' }); };
    const route = ms => ({ type: 'quick.route', ms, label: '⬆️ VM Source Backup', kind: 'git-upload', to: 'VMO', from: 'sidebar' });
    const clear = () => { fs.rmSync(vd, { recursive: true, force: true }); for (const m of made.splice(0)) fs.rmSync(path.join(hd, m), { recursive: true, force: true }); EV = []; };
    const det = p => uc.DETECTORS.commonTaskOpensVmu({ id: 'U82', params: p || {} }, { now: Date.now(), events: EV }); clear();
    EV = [route(t)]; menu(t, 'git_upload', '⬆️ VM Source Backup'); chk('U82 통과 표본: 공통 작업만 있고 창 열림 없음 = 0', det().length === 0, J(det()));
    win(t - 11 * S, { id: 'SSP0045' }); win(t + 11 * S, { id: 'SSP0045' }); chk('U82 통과 표본: VMU 열림이 11초 앞, 11초 뒤 = 0', det().length === 0, J(det()));
    chk('U82 windowSec 15 지정 = 11초 앞뒤 2건', det({ windowSec: 15 }).length === 2, J(det({ windowSec: 15 })));
    clear(); EV = [route(t)]; win(t - 2 * S, { title: 'VM 고도화' }); win(t - 1 * S, {}, { type: 'chat', role: 'user', text: '[화면 ID 없음 · VMA] 대상 = VM' }); chk('U82 통과 표본: VMA 창 열림 = 0', det().length === 0, J(det()));
    clear(); menu(t, 'browser', '🌐 UI Browser'); win(t, { id: 'SSP0045' }); chk('U82 통과 표본: 브라우저 열기 메뉴 = 0', det().length === 0, J(det()));
    clear(); menu(old, 'git_upload', '⬆️ Source Backup'); win(old, { id: 'SSP0045' }); chk('U82 통과 표본: 24시간 지난 기록 = 0', det().length === 0, J(det()));
    clear(); menu(t, 'git_upload', '⬆️ Source Backup'); const k1 = win(t - 6 * S, { id: 'SSP0045' }, { type: 'out', stream: 'task', text: '↪ 기능 "⬆️ Source Backup", VMO 창에서 실행\n', cls: 'cmd' });
    let v = det(); chk('U82 실패 표본(2026-12-07 10:02 기록과 같은 모양): VMU 열림 6초 뒤 Source Backup = 실패 1', v.length === 1 && v[0].level === 'fail' && /Source Backup/.test(v[0].what) && /VMU 창 열림/.test(v[0].what) && /6초 앞/.test(v[0].detail) && /SSP0045/.test(v[0].detail) && /넘김 글 있음/.test(v[0].detail) && v[0].key === `S13|U82|${k1}`, J(v));
    EV = [route(t)]; v = det(); chk('U82 같은 작업이 events, history 두 곳에 있어도 창 1개 = 1건', v.length === 1, J(v));
    chk('U82 check() 결과에 U82 실패', has(run(), 'U82', /VMU 창 열림/));
    clear(); EV = [route(t)]; win(t + 3 * S, {}); v = det(); chk('U82 화면 ID, VMA 표시 없는 창 = 종류 미확인 warn 1', v.length === 1 && v[0].level === 'warn' && /종류 미확인/.test(v[0].what) && /3초 뒤/.test(v[0].detail), J(v));
    clear(); EV = keep; chk('U82 기록 지운 뒤 check() 에 U82 없음', !has(run(), 'U82')); }
  // 개선안 20261212010052_SELF: U84 aiCapBypassRun(AI 주간 사용률이 상한 이상인데 감시 외 AI 실행)
  { const l84 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U84');
    chk('원장 U84 aiCapBypassRun active + 감지기 함수 있음', !!l84 && l84.detector === 'aiCapBypassRun' && l84.status === 'active' && typeof uc.DETECTORS.aiCapBypassRun === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const hF = path.join(root, 'tools', 'Harness', 'harness.json'); const h0 = fs.readFileSync(hF, 'utf8');
    const cap = n => { const h = JSON.parse(h0); h.orch.aiWeeklyStopPct = n; fs.writeFileSync(hF, J(h)); }; cap(90);
    const t = Date.now(); const reset = Math.floor(t / M) * M + 48 * 60 * M; const uRel = '.vibe/orch/ai_usage.json'; const csvRel = 'Doc/verify/_llm_usage.csv'; const made = []; let seq = 0;
    const log = (ms, pct, rs, pad) => { const d = locT(ms).replace(' ', 'T').replace(/:/g, '-'); const rel = `.vibe/logs/${d}_${++seq}_claude_orch.log`; made.push(rel);
      W(rel, `$ claude\n--- output ---\n${'x'.repeat(pad || 0)}\n${J({ type: 'rate_limit_event', rate_limit_info: { status: 'allowed', resetsAt: (rs || reset) / 1000, unifiedWindows: { seven_day: { utilization: pct / 100, resetsAt: (rs || reset) / 1000, status: 'allowed' } } }, written_at: new Date(ms).toISOString() })}\n`); };
    const run84 = (ms, o) => Object.assign({ type: 'claude.start', ms, wb: 0, source: 'orch', label: '큰 그림 점검' }, o || {});
    const stt = () => ({ aiCap: { lim: 90, since: t - 23 * 60 * M, hist: [] } }); const clear = () => { for (const r of made.splice(0)) fs.rmSync(path.join(root, r), { force: true }); fs.rmSync(path.join(root, uRel), { force: true }); EV = []; };
    const det = (p, s, at) => uc.DETECTORS.aiCapBypassRun({ id: 'U84', params: p || {} }, { now: at || Date.now(), events: EV, state: s || stt() }); clear();
    log(t - 60 * M, 89); EV = [run84(t - 30 * M)]; chk('U84 통과 표본: 주간 89% 실행 = 0', det().length === 0, J(det()));
    clear(); log(t - 60 * M, 94); chk('U84 통과 표본: 94% 이고 실행 없음 = 0', det().length === 0, J(det()));
    EV = [run84(t - 50 * M)]; chk('U84 통과 표본: 상한 넘은 지 10분(조회 주기 안) = 0', det().length === 0, J(det())); chk('U84 graceMin 5 지정 = 실패 1', det({ graceMin: 5 }).length === 1);
    EV = [run84(t - 30 * M, { source: 'prompt', wb: 1, win: 'vma' }), run84(t - 30 * M, { source: 'chain', wb: 2 })]; chk('U84 통과 표본: VMA, VMU 창에서 시작한 실행 = 0', det().length === 0, J(det()));
    EV = [run84(t - 30 * M)]; chk('U84 통과 표본: 기준값을 안 시각 앞 실행 = 0', det(null, { aiCap: { lim: 90, since: t - 20 * M, hist: [] } }).length === 0); { const s = {}; chk('U84 첫 점검 = 판정 없이 기준값, 시각 기록', det(null, s).length === 0 && s.aiCap.lim === 90 && s.aiCap.since >= t, J(s)); }
    { const s = { aiCap: { lim: 100, since: t - 600 * M, hist: [] } }; chk('U84 기준값 100 → 90 변경 = 앞 실행 판정 안 함', det(null, s).length === 0 && s.aiCap.lim === 90, J(s)); }
    let v = det(); chk('U84 실패 표본: 94% 30분 뒤 큰 그림 점검 실행 = 실패 1', v.length === 1 && v[0].level === 'fail' && /94%\(멈춤 기준 90%\)에서 감시 외 AI 실행 1건/.test(v[0].what) && /VMO 큰 그림 점검/.test(v[0].detail) && v[0].key === `S13|U84|${reset / M}`, J(v));
    EV = [run84(t - 30 * M), run84(t - 20 * M, { label: 'VMO 컨설팅 검토' }), run84(t - 10 * M, { source: 'chain', wb: 'J20261207_150000:SCP0005', screen: 'SCP0005', label: '[2/7] 분석' })]; v = det(); chk('U84 실패 표본: VMO 2건, 창 없는 화면 작업 1건 = 1줄에 3건', v.length === 1 && /실행 3건/.test(v[0].what) && /VMW SCP0005/.test(v[0].detail) && !/VMO VMO/.test(v[0].detail) && v[0].ms === t - 10 * M, J(v));
    cap(0); chk('U84 기준 0(상한 없음) = 0', det().length === 0); cap(90);
    EV = [run84(t - 30 * M)]; log(t - 30 * M + 8000, 12, reset + 24 * 60 * M); chk('U84 통과 표본: 실행 8초 뒤 값 12%(계정 변경) = 0', det().length === 0, J(det()));
    clear(); log(t - 60 * M, 95, Math.floor((t - 40 * M) / 1000) * 1000); EV = [run84(t - 30 * M)]; chk('U84 통과 표본: 재설정 시각 지난 뒤 실행 = 0', det().length === 0, J(det()));
    clear(); log(t - 60 * M, 93, 0, 100000); EV = [run84(t - 30 * M)]; chk('U84 실패 표본: 사용률 줄이 64KB 뒤에 있어도 읽음 = 실패 1', det().length === 1, J(det()));
    // ai_usage.json 은 최근 값 1개. 점검 때마다 쌓은 이력으로 판정
    clear(); { const s = stt(); const use = (at, pct) => W(uRel, { weekly: { type: 'seven_day', pct, resetsAt: reset + 75 }, checkedAt: at }); for (const m of [60, 50, 40]) { use(t - m * M, 96); det(null, s, t - m * M); } chk('U84 같은 값 3번 = 이력 2줄(처음, 마지막)', s.aiCap.hist.length === 2 && s.aiCap.hist[0].at === t - 60 * M && s.aiCap.hist[1].at === t - 40 * M, J(s.aiCap.hist));
      EV = [run84(t - 35 * M)]; v = det(null, s); chk('U84 실패 표본: 쌓은 조회 값 96% 25분 뒤 실행 = 실패 1', v.length === 1 && /96%/.test(v[0].what), J(v)); }
    clear(); log(t - 60 * M, 94); const H84 = 'at,menu_id,kind,rows,model,effort,input_tokens,output_tokens,cache_read_tokens,cache_creation_tokens,cost_usd,num_turns,ms,rc,cached,why\n'; const row = (rc, c) => `${locT(t - 20 * M)},SCP0096,judge,13,m,,1,1,0,0,0.1,1,60000,${rc},${c},\n`;
    W(csvRel, H84 + row(0, 'Y') + row(-3, 'N')); chk('U84 통과 표본: CheckList AI 검토가 캐시 답, 상한으로 멈춤 = 0', det().length === 0, J(det()));
    W(csvRel, H84 + row(0, 'N')); v = det(); chk('U84 실패 표본: CheckList AI 검토 호출 = 실패 1', v.length === 1 && /CheckList AI 검토 SCP0096 judge/.test(v[0].detail), J(v)); fs.rmSync(path.join(root, csvRel));
    const sF = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const s0 = JSON.parse(fs.readFileSync(sF, 'utf8')); fs.writeFileSync(sF, J(Object.assign({}, s0, stt()))); EV = [run84(t - 30 * M)]; chk('U84 check() 결과에 U84 실패', has(run(), 'U84', /감시 외 AI 실행 1건/));
    clear(); chk('U84 기록 지운 뒤 check() 에 U84 없음', !has(run(), 'U84')); fs.writeFileSync(hF, h0); EV = keep; }
  // 개선안 20261212032011_SELF, 20261214012206_SELF: U86 longSessNoticeShown(긴 대화 옮기기 안내가 VMO 창에 안 나감)
  { const l86 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U86');
    chk('원장 U86 longSessNoticeShown active + 감지기 함수 있음', !!l86 && l86.detector === 'longSessNoticeShown' && l86.status === 'active' && typeof uc.DETECTORS.longSessNoticeShown === 'function');
    const J = v => JSON.stringify(v); const S = 1000; const t = Date.now(); const L = uc._ln; const io = uc._initOpts(); let found = [{ id: 'aaaa1111', ctx: 450000, entrypoint: 'claude-desktop', title: 'VM 작업' }]; let calls = 0; io.longScan = async () => { calls++; if (found instanceof Error) throw found; return found; };
    const det = p => uc.DETECTORS.longSessNoticeShown({ id: 'U86', params: p || {} }, { now: Date.now() });
    const put = o => { uc.wvClear(); for (let s = 600; s >= 0; s -= 60) if (!o.hide || !o.hide(s)) L.vis.push(t - s * S); for (let s = 595; s >= 0; s -= 60) if (!o.noSend || !o.noSend(s)) uc.noteWv('out', 'VMO0', 'longSess', t - s * S); if (o.first != null) L.rows = [{ id: 'aaaa1111', first: t - o.first * S, ctx: 450000, ep: '데스크톱', title: 'VM 작업' }]; };
    uc.wvClear(); chk('U86 통과 표본: VMO 창 보고 없음 = 0, 대상 읽지 않음', det().length === 0 && calls === 0);
    put({ first: 600 }); chk('U86 통과 표본: 보이는 동안 1분마다 안내 송신 = 0', det().length === 0, J(det())); await L.busy;
    put({ noSend: () => true }); chk('U86 통과 표본: 안내 대상 없음 = 0', det().length === 0); await L.busy;
    chk('U86 대상 읽기 = 다음 점검이 쓸 목록, 처음 안 시각 기록', L.rows.length === 1 && L.rows[0].first >= t && L.rows[0].ep === '데스크톱', J(L.rows)); const f0 = L.rows[0].first; det(); await L.busy; chk('U86 같은 대상을 다시 읽어도 처음 안 시각 그대로', L.rows[0].first === f0);
    put({ first: 120, noSend: () => true }); chk('U86 통과 표본: 대상을 안 지 120초(180초 안) = 0', det().length === 0, J(det())); chk('U86 graceSec 60 지정 = 실패 1', det({ graceSec: 60 }).length === 1); await L.busy;
    put({ first: 600, hide: s => s > 60 && s < 540, noSend: s => s > 60 && s < 540 }); chk('U86 통과 표본: VMO 창이 가려진 8분 동안 송신 없음 = 0', det().length === 0, J(det())); await L.busy;
    put({ first: 600, noSend: () => true }); for (let s = 595; s >= 0; s -= 60) uc.noteWv('out', 'VMA1', 'longSess', t - s * S); let v = det(); await L.busy;
    chk('U86 실패 표본: 창이 10분 보였는데 VMO 안내 송신 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /600초 동안 안 나감/.test(v[0].what) && /안내 대상 1건\(데스크톱 VM 작업 450K\)/.test(v[0].detail) && v[0].key === `S13|U86|${t - 600 * S}`, J(v));
    put({ first: 600, noSend: s => s < 400 }); v = det(); await L.busy; chk('U86 실패 표본: 송신이 중간에 멈춤 = 마지막 송신부터 실패 1', v.length === 1 && v[0].key === `S13|U86|${t - 415 * S}`, J(v));
    chk('U86 check() 결과에 U86 실패', has(run(), 'U86', /안 나감/)); await L.busy;
    uc.wvClear(); uc.noteUi({ tab: 'ai', shownAt: 1, pct: 1, visible: false }); const h = L.vis.length; uc.noteUi({ tab: 'ai', shownAt: 1, pct: 1, visible: true }); chk('U86 가려진 창 보고 = 세지 않음, 보이는 창 보고 = 1', h === 0 && L.vis.length === 1);
    // 개선안 20261217035720_SELF: U86 표시 판정(orchestra.js longShownReport → noteUi tab long → LN.disp)
    { const putD = f => { uc.wvClear(); for (let s = 600; s >= 0; s -= 60) L.disp.push(Object.assign({ ms: t - s * S, received: 1, shown: false, popup: false }, f(s) || {})); };
      putD(() => null); let d = det(); chk('U86 표시 실패 표본: 받은 1건이 10분 동안 상단 칸, 팝업 둘 다 안 보임 = 실패 1(키 disp)', d.length === 1 && d[0].level === 'fail' && /600초 동안 안 보임/.test(d[0].what) && d[0].key === `S13|U86|disp|${t - 600 * S}`, J(d));
      putD(s => (s % 120 === 0 ? { shown: true } : null)); d = det(); chk('U86 표시 통과 표본: 2분마다 상단 칸에 보임(180초 안) = 0', d.length === 0, J(d));
      putD(() => ({ popup: true })); d = det(); chk('U86 표시 통과 표본: ORBIT 팝업에 보임 = 0', d.length === 0, J(d));
      putD(() => ({ received: 0 })); d = det(); chk('U86 표시 통과 표본: 받은 안내 0건 = 0', d.length === 0, J(d));
      uc.wvClear(); const r1 = uc.noteUi({ tab: 'long', received: 1, shown: false, popup: false, visible: false }); const r2 = uc.noteUi({ tab: 'long', received: 1, shown: true, popup: false, visible: true });
      chk('U86 표시 가려진 창 보고 = 기록 안 함, 보이는 창 보고 = 1건 기록', r1.hidden === true && r2.long === 1 && L.disp.length === 1 && L.disp[0].shown === true && L.disp[0].received === 1, J(L.disp));
      chk('U86 UI_SOURCES longSessNoticeShown = long, orchestra.js 송출 줄 있음', uc.UI_SOURCES.longSessNoticeShown === 'long' && /postMessage\(\{type:'orch:uiStat',tab:'long'/.test(fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8')));
      uc.wvClear(); chk('U86 wvClear = 표시 기록도 비움', L.disp.length === 0); uc.noteUi({ tab: 'ai', shownAt: 1, pct: 1, visible: true }); /* 아래 대상 읽기 실패 시험이 쓰는 창 보임 기록을 되살림 */ }
    found = new Error('scan'); det(); await L.busy; chk('U86 대상 읽기 실패 = 대상 비움, 다음 점검 계속', L.rows.length === 0 && !L.busy && det().length === 0); await L.busy;
    fs.rmSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json'), { force: true }); delete io.longScan; uc.wvClear(); chk('U86 기록 비운 뒤 check() 에 U86 없음', !has(run(), 'U86'));
    const w86 = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8').split(/\r?\n/); chk('workbench.js = 안내 송신(type longSess) 있음, 송신 기록 제외 목록에 longSess 없음', w86.some(s => /postLong = /.test(s) && /type: 'longSess'/.test(s)) && w86.some(s => /^const WV_SKIP = /.test(s) && !/longSess/.test(s))); }
  // 개선안 20261212032012_SELF: U87 handoverOldSessionLeft(새 대화로 옮긴 뒤에도 원래 대화가 남음)
  { const l87 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U87');
    chk('원장 U87 handoverOldSessionLeft active + 감지기 함수 있음', !!l87 && l87.detector === 'handoverOldSessionLeft' && l87.status === 'active' && typeof uc.DETECTORS.handoverOldSessionLeft === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const S = 1000; const t = Math.floor(Date.now() / S) * S - 20 * M; const sid = 'abcd1234-0000-4000-8000-000000000087'; const f = path.join(sess, sid + '.jsonl'); const iso = ms => new Date(ms).toISOString();
    const ho = path.join(vibeDir, 'orch', 'handover'); const vma = path.join(vibeDir, 'orch', 'vma'); const asst = (ms, ctx) => J({ type: 'assistant', timestamp: iso(ms), sessionId: sid, entrypoint: 'claude-desktop', message: { stop_reason: 'end_turn', usage: { input_tokens: ctx }, content: [{ type: 'text', text: '답' }] } }) + '\n';
    const user = (ms, text, kind) => J({ type: 'user', timestamp: iso(ms), origin: { kind: kind || 'human' }, message: { content: text } }) + '\n'; const meta = '{"type":"last-prompt","lastPrompt":"계속"}\n{"type":"bridge-session"}\n';
    const doc = (ms, app) => { const n = `abcd1234_${locT(ms).replace(/[-:]/g, '').replace(' ', '_')}.md`; W(`.vibe/orch/handover/${n}`, `이전 대화 이어받기. 이 문서와 원문 기록을 읽음${app ? ' 이전 대화 모델 claude-opus-5-5.' : ''}\n\n# 넘겨주기\n`); return n; };
    const mark = ms => W('.vibe/orch/handover/moved.json', { [f]: { size: fs.statSync(f).size, at: ms } }); const clear = () => { for (const d of [ho, vma]) fs.rmSync(d, { recursive: true, force: true }); fs.rmSync(f, { force: true }); EV = []; };
    const set = ctx => { clear(); fs.writeFileSync(f, user(t - 60 * S, '요청') + asst(t - 50 * S, ctx || 450000)); doc(t - 3 * S, true); mark(t); }; const add = s => fs.appendFileSync(f, s);
    const det = (p, at) => uc.DETECTORS.handoverOldSessionLeft({ id: 'U87', params: p || {} }, { now: at || Date.now(), events: EV });
    set(); chk('U87 통과 표본: 옮긴 뒤 기록 그대로 = 0', det().length === 0, J(det()));
    add(asst(t + 20 * S, 450000)); chk('U87 통과 표본: 옮긴 뒤 20초 응답(60초 안) = 0', det().length === 0, J(det())); chk('U87 graceSec 10 지정 = 실패 1', det({ graceSec: 10 }).length === 1);
    set(); add(user(t + 300 * S, '이전 대화에 다시 씀') + asst(t + 310 * S, 450000)); chk('U87 통과 표본: 옮긴 뒤 사람이 다시 씀 = 0', det().length === 0, J(det()));
    set(); add(user(t + 90 * S, '<task-notification>끝</task-notification>', 'task-notification') + asst(t + 100 * S, 450000)); let v = det();
    chk('U87 실패 표본: 사람 글 없이 100초 뒤 응답 = 실패 1', v.length === 1 && v[0].level === 'fail' && /원래 대화가 계속 실행됨/.test(v[0].what) && v[0].key === `S13|U87|abcd1234|${t}`, J(v)); chk('U87 check() 결과에 U87 실패', has(run(), 'U87', /계속 실행됨/));
    chk('U87 옮긴 지 30초 = 판정 안 함', det(null, t + 30 * S).length === 0); chk('U87 24시간 지난 옮김 = 판정 안 함', det(null, t + 25 * 60 * M).length === 0);
    set(); add(meta); v = det(); chk('U87 실패 표본(세션 0af975be 기록과 같은 모양): 부가 기록만 늘고 맥락 450,000 = 알림에 다시 오름', v.length === 1 && v[0].level === 'fail' && /알림에 다시 오름/.test(v[0].what), J(v));
    require(path.join(dir, 'orch-longsess')).snooze({ vibeDir, file: f }); chk('U87 통과 표본: 보류한 알림 = 0', det().length === 0, J(det()));
    set(1000); add(meta); chk('U87 통과 표본: 부가 기록만 늘고 맥락이 기준 아래 = 0', det().length === 0, J(det()));
    set(); add(meta); EV = [{ type: 'longsess.clear', ms: t + 4, file: sid + '.jsonl' }]; chk('U87 통과 표본: 지우기 단추로 쓴 기록 = 0', det().length === 0, J(det()));
    set(); for (const n of fs.readdirSync(ho)) if (n.endsWith('.md')) fs.rmSync(path.join(ho, n)); add(meta); chk('U87 통과 표본: 넘겨주기 문서 없는 기록(새 세션 단추) = 0', det().length === 0, J(det()));
    const win = (ms, text) => { W('.vibe/orch/vma/mxaaaaaa0b0c0d.json', { session: sid, title: '긴 작업', key: 'mxaaaaaa0b0c0d', at: iso(ms) }); W('.vibe/orch/vma/mxaaaaaa0b0c0d.jsonl', J({ type: 'chat', role: 'meta', text }) + '\n'); };
    set(); win(t - 5 * S, ''); chk('U87 통과 표본: 창 기록이 옮김 앞 = 0', det().length === 0, J(det())); win(t + 120 * S, ''); v = det(); chk('U87 실패 표본: 옮긴 뒤 창이 원래 세션을 씀 = 실패 1', v.length === 1 && /원래 세션을 쓰는 창이 남음/.test(v[0].what) && /긴 작업/.test(v[0].detail), J(v));
    clear(); const n87 = doc(t, false); chk('U87 통과 표본: VMA 문서, 창 기록 없음 = 0', det().length === 0, J(det())); win(t + 120 * S, '세션이 그 사이 바뀜'); chk('U87 통과 표본: 새 세션으로 바꾼 줄 없음 = 0', det().length === 0, J(det()));
    win(t + 120 * S, `긴 대화 넘겨주기: 새 세션으로 바꿈. 문서 ${n87}`); v = det(); chk('U87 실패 표본: 새 세션으로 바꾼 VMA 창이 원래 세션을 씀 = 실패 1', v.length === 1 && v[0].level === 'fail' && /다시 씀/.test(v[0].what), J(v));
    clear(); doc(t, true); v = det(); chk('U87 문서만 있고 옮김 기록 없음 = warn 1', v.length === 1 && v[0].level === 'warn', J(v));
    clear(); chk('U87 기록 지운 뒤 check() 에 U87 없음', !has(run(), 'U87')); EV = keep; }
  // 개선안 20261212032014_SELF: U88 handoverProjectMismatch(새 대화 프로젝트가 원래 프로젝트와 다름)
  { const l88 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U88');
    chk('원장 U88 handoverProjectMismatch active + 감지기 함수 있음', !!l88 && l88.detector === 'handoverProjectMismatch' && l88.status === 'active' && typeof uc.DETECTORS.handoverProjectMismatch === 'function');
    const J = v => JSON.stringify(v); const S = 1000; const t = Math.floor(Date.now() / S) * S - 20 * M; const iso = ms => new Date(ms).toISOString(); const A = 'C:\\Projects\\NSCM'; const B = 'C:\\Projects\\SAMWON_PartnerERP';
    const other = path.join(root, 'sess-partner'); const ho = path.join(vibeDir, 'orch', 'handover'); const src = path.join(sess, 'abcd1234-0000-4000-8000-000000000088.jsonl'); const nf = path.join(other, 'ef567890-0000-4000-8000-000000000088.jsonl');
    const name = `abcd1234_${locT(t).replace(/[-:]/g, '').replace(' ', '_')}.md`; const clear = () => { for (const d of [ho, other]) fs.rmSync(d, { recursive: true, force: true }); fs.rmSync(src, { force: true }); };
    const doc = folder => W(`.vibe/orch/handover/${name}`, `이전 대화 이어받기. 이 문서를 읽음 이전 대화 모델 claude-opus-5-5.\n\n# 넘겨주기\n\n- 세션 ID: abcd1234\n- 원문 기록: ${src.replace(/\\/g, '/')}\n${folder ? `- 프로젝트 폴더: ${folder}\n` : ''}`);
    const line = (ms, cwd, text, ep) => J({ type: 'user', timestamp: iso(ms), cwd, entrypoint: ep || 'claude-desktop', origin: { kind: 'human' }, message: { content: text } }) + '\n';
    const first = `<pasted_content id="a67d">\n이전 대화 이어받기. 이 문서와 원문 기록을 읽고 이어서 진행: C:/Projects/NSCM/.vibe/orch/handover/${name}\n</pasted_content>`;
    const conv = (cwd, text, ep) => { fs.mkdirSync(other, { recursive: true }); fs.writeFileSync(nf, '{"type":"queue-operation"}\n' + line(t + 30 * S, cwd, text || first, ep)); };
    const det = (p, at) => uc.DETECTORS.handoverProjectMismatch({ id: 'U88', params: p || {} }, { now: at || Date.now(), events: [] });
    clear(); doc(A); chk('U88 통과 표본: 새 대화 기록 없음 = 판정 안 함', det().length === 0, J(det()));
    conv('c:/projects/nscm/'); chk('U88 통과 표본: 같은 폴더(대소문자, 빗금만 다름) = 0', det().length === 0, J(det()));
    conv(A + '\\.claude\\worktrees\\x1'); chk('U88 통과 표본: 원래 프로젝트의 worktree = 0', det().length === 0, J(det()));
    conv(B); let v = det(); chk('U88 실패 표본: 새 대화가 SAMWON_PartnerERP 로 열림 = 실패 1', v.length === 1 && v[0].level === 'fail' && /원래 프로젝트와 다름/.test(v[0].what) && v[0].detail.includes(`원래 ${A} · 새 대화 ${B}`) && v[0].key === `S13|U88|abcd1234|${t}`, J(v));
    chk('U88 check() 결과에 U88 실패', has(run(), 'U88', /원래 프로젝트와 다름/)); chk('U88 새 대화 시작 뒤 60초 = 판정 안 함, graceSec 30 지정 = 실패 1', det(null, t + 90 * S).length === 0 && det({ graceSec: 30 }, t + 90 * S).length === 1);
    chk('U88 24시간 지난 문서 = 판정 안 함', det(null, t + 25 * 60 * M).length === 0);
    fs.appendFileSync(nf, line(t + 50 * S, A, '계속')); chk('U88 통과 표본: 새 대화가 원래 폴더로 옮김 = 0', det().length === 0, J(det()));
    conv(B, `문서 ${name} 확인해줘. 이전 대화 이어받기`); chk('U88 통과 표본: 문서 이름만 적은 다른 대화 = 0', det().length === 0, J(det())); conv(B, first, 'sdk-cli'); chk('U88 통과 표본: VM 이 띄운 실행(sdk-cli) = 0', det().length === 0, J(det()));
    conv(B); doc(''); chk('U88 통과 표본: 원래 프로젝트를 모름 = 판정 안 함', det().length === 0, J(det()));
    fs.writeFileSync(src, line(t - 60 * S, A, '요청')); v = det(); chk('U88 실패 표본: 프로젝트 줄 없는 옛 문서 = 원문 기록 첫 cwd 로 비교해 실패 1', v.length === 1 && v[0].detail.includes(`원래 ${A}`), J(v));
    clear(); chk('U88 기록 지운 뒤 check() 에 U88 없음', !has(run(), 'U88')); }
  // 개선안 20261212051539_SELF, 20261214022255_SELF: U89 sessionMoveProject(새 대화 프로젝트가 VM 에서 고른 프로젝트와 다름)
  { const l89 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U89');
    chk('원장 U89 sessionMoveProject active + 감지기 함수 있음', !!l89 && l89.detector === 'sessionMoveProject' && l89.status === 'active' && typeof uc.DETECTORS.sessionMoveProject === 'function');
    const J = v => JSON.stringify(v); const S = 1000; const t = Math.floor(Date.now() / S) * S - 20 * M; const iso = ms => new Date(ms).toISOString(); const B = 'C:\\Projects\\SAMWON_PartnerERP';
    const other = path.join(root, 'sess-partner'); const ho = path.join(vibeDir, 'orch', 'handover'); const nf = path.join(other, 'ef567890-0000-4000-8000-000000000089.jsonl');
    const name = `abcd1234_${locT(t).replace(/[-:]/g, '').replace(' ', '_')}.md`; const clear = () => { for (const d of [ho, other]) fs.rmSync(d, { recursive: true, force: true }); };
    const doc = folder => W(`.vibe/orch/handover/${name}`, `이전 대화 이어받기. 이 문서를 읽음 이전 대화 모델 claude-opus-5-5.\n\n# 넘겨주기\n\n- 원문 기록: ${root.replace(/\\/g, '/')}/none.jsonl\n- 프로젝트 폴더: ${folder || '미확인'}\n`);
    const line = (ms, cwd, text) => J({ type: 'user', timestamp: iso(ms), cwd, entrypoint: 'claude-desktop', origin: { kind: 'human' }, message: { content: text } }) + '\n';
    const conv = cwd => { fs.mkdirSync(other, { recursive: true }); fs.writeFileSync(nf, line(t + 30 * S, cwd, `이전 대화 이어받기. 이 문서와 원문 기록을 읽고 이어서 진행: ${name}`)); };
    const det = (p, at) => uc.DETECTORS.sessionMoveProject({ id: 'U89', params: p || {} }, { now: at || Date.now(), events: [] });
    clear(); chk('U89 통과 표본: 넘겨주기 문서 없음 = 0', det().length === 0, J(det())); doc(root); chk('U89 통과 표본: 새 대화 기록 없음 = 판정 안 함', det().length === 0, J(det()));
    conv(root.toUpperCase().replace(/\\/g, '/') + '/'); chk('U89 통과 표본: VM 프로젝트로 열림(대소문자, 빗금만 다름) = 0', det().length === 0, J(det()));
    doc(''); conv(path.join(root, 'tools')); chk('U89 통과 표본: VM 프로젝트 아래 폴더, 원래 프로젝트 모름 = 0', det().length === 0, J(det()));
    conv(root + '-old'); chk('U89 실패 표본: 이름 앞부분만 같은 다른 폴더 = 실패 1', det().length === 1, J(det()));
    conv(B); let v = det(); chk('U89 실패 표본: 원래 프로젝트 모름, SAMWON_PartnerERP 로 열림 = 실패 1', v.length === 1 && v[0].level === 'fail' && /VM 에서 고른 프로젝트와 다른/.test(v[0].what) && v[0].detail.includes(`새 대화 ${B}`) && v[0].key === `S13|U89|abcd1234|${t}`, J(v));
    chk('U89 check() 결과에 U89 실패', has(run(), 'U89', /다른 프로젝트로 열림/)); chk('U89 새 대화 시작 뒤 60초 = 판정 안 함, graceSec 30 지정 = 실패 1', det(null, t + 90 * S).length === 0 && det({ graceSec: 30 }, t + 90 * S).length === 1);
    chk('U89 24시간 지난 문서 = 판정 안 함', det(null, t + 25 * 60 * M).length === 0);
    doc(B); v = det(); chk('U89 실패 표본: 원래 프로젝트와 같아도 VM 프로젝트와 다름 = 실패 1', v.length === 1 && v[0].key === `S13|U89|abcd1234|${t}`, J(v));
    conv(root); v = det(); chk('U89 실패 표본: VM 프로젝트로 열렸지만 원래 프로젝트와 다름 = 실패 1', v.length === 1 && /원래 프로젝트와 다른/.test(v[0].what), J(v));
    doc(root); conv(B); v = run().filter(i => i.key === `S13|U88|abcd1234|${t}` || i.key === `S13|U89|abcd1234|${t}`); chk('U89 원래, VM 프로젝트 둘 다와 다름 = U88 과 합쳐 1건', det().length === 1 && v.length === 1, J(v));
    fs.appendFileSync(nf, line(t + 50 * S, root, '계속')); chk('U89 통과 표본: 새 대화가 VM 프로젝트로 옮김 = 0', det().length === 0, J(det()));
    clear(); chk('U89 기록 지운 뒤 check() 에 U89 없음', !has(run(), 'U89')); }
  // 개선안 20261212051540_SELF: U90 vmaRunStall(VMA 실행 중 표시인데 멈춰 있고 경과 시간만 올라감)
  { const l90 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U90');
    chk('원장 U90 vmaRunStall active + 감지기 함수 있음', !!l90 && l90.detector === 'vmaRunStall' && l90.status === 'active' && typeof uc.DETECTORS.vmaRunStall === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const S = 1000; const at = Date.now(); const t0 = Math.floor(at / S) * S - 40 * M; const own = process.pid; const rid = `VMA1_${t0}_ai`; const iso = ms => new Date(ms).toISOString();
    const pd = path.join(vibeDir, 'orch', 'chain_progress'); const hb = path.join(vibeDir, 'orch', 'host_block.jsonl'); const pj = path.join(vibeDir, 'orch', 'procs.jsonl'); const hist = path.join(vibeDir, 'history', '_공통');
    const saved = [hb, pj].map(f => [f, fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null]); const reset = () => { for (const [f, v] of saved) if (v == null) fs.rmSync(f, { force: true }); else fs.writeFileSync(f, v); };
    const dirs = []; const prog = o => W(`.vibe/orch/chain_progress/${rid}.json`, Object.assign({ runId: rid, screen: '', free: true, single: true, kind: 'claude', wb: 1, t0, ownerPid: own, label: 'VMA 대화 · 확인해주세요', state: 'running', updatedMs: t0 }, o || {}));
    const con = (idleMs, wb, sfx) => { const n = locT(t0).replace(/[-:]/g, '').replace(' ', '_') + '_claude' + (sfx || ''); dirs.push(n); W(`.vibe/history/_공통/${n}/meta.json`, { task: 'claude', win: 'vma', logs: [`x_claude_wb${wb || 1}.log`] }); const f = W(`.vibe/history/_공통/${n}/console.jsonl`, J({ t: at - idleMs, m: { type: 'chat', role: 'tool', name: 'Bash' } }) + '\n'); fs.utimesSync(f, new Date(at - idleMs), new Date(at - idleMs)); };
    const ev = (type, ms, o) => Object.assign({ type, ms, win: 'vma', pid: own, wb: 1, childPid: 900090 }, o || {}); const clear = () => { fs.rmSync(pd, { recursive: true, force: true }); for (const n of dirs.splice(0)) fs.rmSync(path.join(hist, n), { recursive: true, force: true }); EV = []; reset(); fs.rmSync(hb, { force: true }); };
    const set = (idleMs, o) => { clear(); prog(o); con(idleMs); EV = [ev('claude.start', t0 + 30)]; };
    const det = (p, o) => uc.DETECTORS.vmaRunStall({ id: 'U90', params: p || {} }, Object.assign({ now: at, events: EV, pidAlive: () => true, procStart: () => t0 + 30 }, o || {})); const gone = { pidAlive: pid => pid === own };
    set(2 * M); chk('U90 통과 표본: PID 살아 있고 2분 전 기록 = 0', det().length === 0, J(det()));
    set(9 * M); chk('U90 통과 표본: 9분 기록 없음(10분 안) = 0, stallMin 5 지정 = 실패 1', det().length === 0 && det({ stallMin: 5 }).length === 1, J(det()));
    set(25 * M); let v = det(); chk('U90 실패 표본: PID 살아 있고 25분 기록 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /25분 동안 기록 없음/.test(v[0].what) && /경과 표시 40분/.test(v[0].detail) && /PID 900090, 살아 있음/.test(v[0].detail) && /chat tool Bash/.test(v[0].detail) && v[0].key === `S13|U90|${rid}`, J(v));
    EV.push({ type: 'watch.suspend', from_ms: at - 24 * M, to_ms: at - 4 * M }); chk('U90 통과 표본: 그중 20분 PC 절전 = 0', det().length === 0, J(det())); EV.pop();
    W('.vibe/orch/host_block.jsonl', J({ from: iso(at - 24 * M), to: iso(at - 4 * M), ms: 20 * M, pid: own }) + '\n'); chk('U90 통과 표본: 그중 20분 VM 멈춤 = 0', det().length === 0, J(det())); fs.rmSync(hb);
    EV.push(ev('claude.label', at - 3 * M)); chk('U90 통과 표본: 3분 전 창 입력 = 0', det().length === 0, J(det()));
    set(5 * M); v = det(null, gone); chk('U90 실패 표본: Claude PID 없음 5분째 = 실패 1', v.length === 1 && /Claude 끝남 5분째/.test(v[0].what) && /Claude 프로세스 없음/.test(v[0].detail), J(v));
    set(30 * S); chk('U90 통과 표본: PID 없고 30초(60초 안) = 0', det(null, gone).length === 0);
    set(5 * M); EV = [ev('claude.start', t0 + 30, { childPid: 900093 })]; v = det(null, { procStart: () => at - M }); chk('U90 실패 표본: 같은 PID 를 다른 프로세스가 씀(시작 시각 다름) = 실패 1', v.length === 1 && /PID 900093, Claude 프로세스 없음/.test(v[0].detail), J(v));
    set(5 * M); EV.push(ev('claude.end', at - 3 * M)); v = det(); chk('U90 실패 표본: claude.end 뒤 3분 실행 중 표시 = 실패 1', v.length === 1 && /claude\.end 기록 있음/.test(v[0].detail), J(v));
    EV.push(ev('claude.start', at - 2 * M, { childPid: 900091 })); v = det(null, { procStart: () => at - 2 * M }); chk('U90 통과 표본: 같은 창에서 다시 시작함 = 0', v.length === 0, J(v));
    set(25 * M, { interruptedAt: iso(at - 20 * M) }); chk('U90 통과 표본: 끊긴 기록 = 0', det().length === 0); set(25 * M); chk('U90 통과 표본: 주인 VM 이 끝남 = 0', det(null, { pidAlive: () => false }).length === 0);
    set(25 * M, { free: false, screen: 'SCP0005' }); chk('U90 통과 표본: VMU 화면 실행 = 0', det().length === 0);
    set(25 * M); con(M, 2, '_2'); v = det(); chk('U90 실패 표본: 같은 때 시작한 다른 창의 기록은 세지 않음 = 실패 1', v.length === 1, J(v));
    clear(); fs.rmSync(pj, { force: true }); prog(); v = det(); chk('U90 실패 표본: PID, console 기록 없이 40분 = 실패 1', v.length === 1 && /PID 기록 없음/.test(v[0].detail) && /console\.jsonl 없음/.test(v[0].detail), J(v));
    W('.vibe/orch/procs.jsonl', J({ ev: 'start', pid: 900092, ppid: own, ms: t0 + 40, cmd: 'C:/x/claude.exe -p' }) + '\n'); v = det(null, gone); chk('U90 실패 표본: events 에 없으면 procs.jsonl 의 PID 로 판정', v.length === 1 && /PID 900092, Claude 프로세스 없음/.test(v[0].detail), J(v));
    set(25 * M); EV = []; chk('U90 check() 결과에 U90 실패', has(run(), 'U90', /동안 기록 없음/)); clear(); chk('U90 기록 지운 뒤 check() 에 U90 없음', !has(run(), 'U90')); reset(); EV = keep; }
  // 개선안 20261212051543_SELF, 20261214025011_SELF: U91 longSessActionDone(긴 대화 알림의 새 세션, 옮기기를 눌렀는데 새 세션이 만들어지지 않음)
  { const l91 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U91');
    chk('원장 U91 longSessActionDone active + 감지기 함수 있음', !!l91 && l91.detector === 'longSessActionDone' && l91.status === 'active' && typeof uc.DETECTORS.longSessActionDone === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const S = 1000; const t = Math.floor(Date.now() / S) * S - 20 * M; const sid = 'abcd1234-0000-4000-8000-000000000091'; const iso = ms => new Date(ms).toISOString();
    const ho = path.join(vibeDir, 'orch', 'handover'); const vma = path.join(vibeDir, 'orch', 'vma'); const nd = path.join(root, 'sess-u91'); const clear = () => { for (const d of [ho, vma, nd]) fs.rmSync(d, { recursive: true, force: true }); uc.wvClear(); EV = []; };
    const key = ms => ms.toString(36) + 'a1b2c3'; const win = (k, session, text) => { W(`.vibe/orch/vma/${k}.json`, { session, title: '긴 작업', key: k, at: iso(t) }); if (text) W(`.vibe/orch/vma/${k}.jsonl`, J({ type: 'chat', role: 'meta', text }) + '\n'); };
    const doc = (ms, app) => { const n = `abcd1234_${locT(ms).replace(/[-:]/g, '').replace(' ', '_')}.md`; W(`.vibe/orch/handover/${n}`, `이전 대화 이어받기.${app ? ' 이전 대화 모델 claude-opus-5-5.' : ''}\n\n# 넘겨주기\n`); return n; };
    const base = { type: 'selfcheck', ms: t - 5 * M }; const made = (ms, o) => Object.assign({ type: 'longsess.new', ms, file: sid + '.jsonl', win: 'VMA' }, o || {}); const click = (type, ms) => uc.noteWv('in', 'VMO0', type, ms);
    const det = (p, at) => uc.DETECTORS.longSessActionDone({ id: 'U91', params: p || {} }, { now: at || Date.now(), events: EV }); const one = (v, lv, re) => v.length === 1 && v[0].level === lv && re.test(v[0].what);
    clear(); chk('U91 기록 없음 = 0', det().length === 0, J(det()));
    const old = key(t - 60 * M); win(old, sid); click('orch:longNew', t); EV = [base, made(t + 300)]; let v = det();
    chk('U91 실패 표본(2026-12-08 10:04:51 기록과 같은 모양): longsess.new 만 있고 새 창 없음 = 실패 1', one(v, 'fail', /새 VMA 창이 만들어지지 않음/) && v[0].key === `S13|U91|abcd1234|${t + 300}`, J(v)); chk('U91 check() 결과에 U91 실패', has(run(), 'U91', /새 VMA 창이 만들어지지 않음/));
    chk('U91 누른 지 60초 = 판정 안 함, withinSec 30 지정 = 실패 1', det(null, t + 60 * S).length === 0 && det({ withinSec: 30 }, t + 60 * S).length === 1); chk('U91 24시간 지난 기록 = 판정 안 함', det(null, t + 25 * 60 * M).length === 0);
    win(key(t + 200), ''); chk('U91 통과 표본: 누른 때 만든 새 창 있음 = 0', det().length === 0, J(det()));
    clear(); EV = [base, made(t, { win: undefined, app: '데스크톱' })]; click('orch:longNew', t - S); chk('U91 통과 표본: 데스크톱 빈 새 대화를 연 기록 = 0', det().length === 0, J(det()));
    clear(); EV = [base]; click('orch:longNew', t); v = det(); chk('U91 실패 표본: 새 세션을 누른 뒤 결과 기록 없음 = 실패 1', one(v, 'fail', /새 세션 단추를 누른 뒤 결과 기록 없음/), J(v));
    click('orch:longNew', t + 10 * S); v = det(); chk('U91 10초 뒤 다시 누름 = 한 번으로 세어 실패 1', v.length === 1 && /누른 횟수 2/.test(v[0].detail), J(v));
    EV = [base, { type: 'claude.start', ms: t - M, wb: 1, pid: 1, childPid: 2 }]; chk('U91 응답 중인 창이 있을 때 누름 = warn 1', one(det(), 'warn', /결과 기록 없음/), J(det()));
    EV.push({ type: 'claude.end', ms: t - 30 * S, wb: 1, pid: 1, childPid: 2 }); chk('U91 응답이 끝난 뒤 누름 = 실패 1', one(det(), 'fail', /결과 기록 없음/), J(det()));
    EV = [{ type: 'selfcheck', ms: t + M }]; chk('U91 events 기록이 누른 때보다 늦게 시작 = 판정 안 함', det().length === 0, J(det()));
    clear(); click('orch:longClear', t); click('orch:longSnooze', t); chk('U91 통과 표본: 지우기, 보류 단추 = 0', det().length === 0, J(det()));
    clear(); click('orch:handover', t); v = det(); chk('U91 실패 표본: 옮기기를 누른 뒤 문서 없음 = 실패 1', one(v, 'fail', /옮기기 단추를 누른 뒤 결과 기록 없음/), J(v));
    let n = doc(t + 2 * S, false); win(old, sid); v = det(); chk('U91 실패 표본: VMA 문서만 있고 창이 원래 세션 그대로 = 실패 1', one(v, 'fail', /창이 새 세션으로 바뀌지 않음/) && /긴 작업/.test(v[0].detail), J(v));
    win(old, '', `긴 대화 넘겨주기: 새 세션으로 바꿈. 문서 ${n}`); chk('U91 통과 표본: 창이 새 세션으로 바뀜 = 0', det().length === 0, J(det()));
    win(key(t - 90 * M), sid); chk('U91 통과 표본: 바뀐 창이 있고 닫은 창 기록에 원래 세션이 남음 = 0', det().length === 0, J(det()));
    clear(); n = doc(t, true); v = det(); chk('U91 실패 표본: 데스크톱 문서만 있고 옮김 기록 없음 = 실패 1', one(v, 'fail', /새 대화가 만들어지지 않음/), J(v));
    W('.vibe/orch/handover/moved.json', { [path.join(sess, sid + '.jsonl')]: { size: 10, at: t + S } }); chk('U91 통과 표본: moved.json 옮김 기록 있음 = 0', det().length === 0, J(det()));
    fs.rmSync(path.join(ho, 'moved.json')); W('sess-u91/ef567890-0000-4000-8000-000000000091.jsonl', J({ type: 'user', timestamp: iso(t + 30 * S), cwd: 'C:\\Projects\\NSCM', entrypoint: 'claude-desktop', message: { content: `이전 대화 이어받기. 이 문서를 읽음: ${n}` } }) + '\n'); chk('U91 통과 표본: 옮김 기록은 없고 이어받은 대화가 있음 = 0', det().length === 0, J(det()));
    clear(); chk('U91 기록 지운 뒤 check() 에 U91 없음', !has(run(), 'U91')); EV = keep; }
  // 개선안 20261212051546_SELF: U92 incidentFlapRepeat(같은 사건이 하루에 되풀이해 올라왔다가 해결됨)
  { const l92 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U92');
    chk('원장 U92 incidentFlapRepeat active + 감지기 함수 있음', !!l92 && l92.detector === 'incidentFlapRepeat' && l92.status === 'active' && typeof uc.DETECTORS.incidentFlapRepeat === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const at = new Date().setHours(12, 0, 0, 0); const mid = new Date().setHours(0, 0, 0, 0); const ids = [];
    // n건을 base 앞 60분부터 1분 간격으로 쌓음. o.noFile = 사건 파일 없음
    const add = (n, o, base) => { for (let i = 0; i < n; i++) { const q = Object.assign({ rule: 'R18', sig: 'R18|orphan', title: '부모가 끝난 프로세스 1건(VM 원장에 없음, 자동 종료 안 함)', pids: [35992], status: 'resolved' }, o || {}); const id = `u92_${ids.length}`; ids.push(id);
      if (!q.noFile) W(`.vibe/orch/incidents/${id}.json`, { id, rule: q.rule, sig: q.sig, status: q.status, evidence: q.pids ? { pids: q.pids } : {} }); EV.push({ type: 'incident', ms: (base || at) - (60 - ids.length) * M, id, rule: q.rule, sig: q.sig, title: q.title }); } };
    const clear = () => { for (const id of ids.splice(0)) fs.rmSync(path.join(vibeDir, 'orch', 'incidents', `${id}.json`), { force: true }); EV = []; };
    const det = (p, t) => uc.DETECTORS.incidentFlapRepeat({ id: 'U92', params: p || {} }, { now: t || at, events: EV, incidents: [] });
    clear(); add(3); chk('U92 통과 표본: 같은 PID 사건 3번 = 0, max 2 지정 = 실패 1', det().length === 0 && det({ max: 2 }).length === 1, J(det()));
    add(1); let v = det(); chk('U92 실패 표본: 같은 PID 사건 4번 = 실패 1', v.length === 1 && v[0].level === 'fail' && /4번 되풀이 R18/.test(v[0].what) && /PID 35992/.test(v[0].detail) && v[0].key.startsWith('S13|U92|R18|orphan|') && v[0].ms === EV[3].ms, J(v));
    chk('U92 24시간 지난 사건 = 판정 안 함', det(null, at + 25 * 60 * M).length === 0);
    clear(); for (let i = 0; i < 6; i++) add(1, { pids: Array.from({ length: i + 1 }, (_, k) => 100 + k) }); chk('U92 통과 표본: 6번이지만 PID 묶음이 매번 다름 = 0', det().length === 0, J(det()));
    clear(); add(2, { pids: [7, 9] }); add(2, { pids: [9, 7] }); chk('U92 실패 표본: PID 순서만 다름 = 같은 묶음, 실패 1', det().length === 1, J(det()));
    clear(); add(4, { status: 'open' }); chk('U92 통과 표본: 해결되지 않은 사건 = 0', det().length === 0, J(det()));
    for (const id of ids) EV.push({ type: 'incident.update', id, ms: at, status: 'resolved' }); chk('U92 실패 표본: 해결 이벤트가 있음 = 실패 1', det().length === 1, J(det()));
    clear(); add(4, { pids: null, sig: 'R18|hold', title: 'PC 메모리 부족. 커밋 90%' }); chk('U92 실패 표본: PID 없는 사건은 같은 문구 4번 = 실패 1', det().length === 1, J(det()));
    clear(); for (let i = 0; i < 4; i++) add(1, { pids: null, sig: 'R18|hold', title: `PC 메모리 부족. 커밋 9${i}%` }); chk('U92 통과 표본: PID 없고 문구가 다름 = 0', det().length === 0, J(det()));
    clear(); add(5, { rule: 'R6', sig: 'R6|listen|8080', pids: null, title: '서버 이상' }); chk('U92 통과 표본: 대상 밖 규칙 R6 = 0, rules 지정 = 실패 1', det().length === 0 && det({ rules: ['R6'] }).length === 1, J(det()));
    clear(); add(4, { noFile: true }); chk('U92 통과 표본: 사건 파일과 해결 이벤트가 없음 = 판정 안 함', det().length === 0, J(det()));
    clear(); add(2, null, mid); add(2, null, mid + 70 * M); v = det(null, mid + 120 * M); chk('U92 통과 표본: 자정 앞 2번, 뒤 2번 = 하루 기준 안 넘음 0', v.length === 0, J(v));
    // check() 는 지금 시각으로 판정함. 자정 뒤 1시간은 표본 날짜가 갈려 8건을 쌓아 한쪽이 4건을 넘게 함
    clear(); add(8, null, Date.now()); chk('U92 check() 결과에 U92 실패', has(run(), 'U92', /되풀이 R18/)); clear(); chk('U92 기록 지운 뒤 check() 에 U92 없음', !has(run(), 'U92')); EV = keep; }
  // 개선안 20261212072301_SELF: U93 answerLangKo(AI 답변이 한글 대신 영문)
  { const l93 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U93');
    chk('원장 U93 answerLangKo active + 감지기 함수 있음', !!l93 && l93.detector === 'answerLangKo' && l93.status === 'active' && typeof uc.DETECTORS.answerLangKo === 'function');
    const t0 = Date.now() - 20 * M; let seq = 0; const J = v => JSON.stringify(v); const EN = 'Two tests fail because the pinned prompt box must sit right next to the history button.';
    const ch = (role, text, t) => ({ t: t || t0, m: { type: 'chat', role, text } }); const name = () => `20261209_12${String(seq).padStart(4, '0')}_claude`;
    const put = recs => { seq++; const rel = `.vibe/history/_공통/${name()}/console.jsonl`; W(rel, recs.map(J).join('\n') + '\n'); return path.join(root, rel); };
    const det = p => uc.DETECTORS.answerLangKo({ id: 'U93', params: p || {} }, { now: Date.now() });
    const none = (label, recs) => { const f = put(recs); const v = det(); chk(label, v.length === 0, J(v)); fs.rmSync(f); };
    none('U93 통과 표본: 한글 답변 = 0', [ch('assistant', '시험 2건이 실패합니다. 고정 글 상자가 History 단추 바로 옆에 있어야 해서 작업 고르기 단추를 뒤로 옮깁니다.')]);
    none('U93 통과 표본: 한글 설명 + 영문 코드 블록, 인라인 코드, 경로 = 0', [ch('assistant', '아래 명령으로 확인함.\n```js\nconst answer = require("some module name here"); console.log(answer.value.toString());\n```\n`function returning something else entirely` tools/VibeManager/orch-usercheck.js, PKG_SSP_MASTER_PLAN 고침')]);
    none('U93 통과 표본: 코드 블록만 있는 답변 = 0', [ch('assistant', '```sql\nselect something from another table where the value is missing\n```')]);
    none('U93 통과 표본: 40자 미만 영문 = 판정 안 함', [ch('assistant', 'Now records and sync.')]);
    none('U93 통과 표본: 도구, 결과, 생각, 사용자 줄의 영문 = 0', ['tool', 'result', 'thinking', 'user'].map(r => ch(r, EN)));
    none('U93 통과 표본: 24시간 지난 답변 = 0', [ch('assistant', EN, Date.now() - 25 * 60 * M)]);
    let f = put([ch('assistant', '확인합니다.'), ch('assistant', EN, t0 + 1000), ch('assistant', `우선 ${EN}`, t0 + 2000)]); const v = det();
    chk('U93 실패 표본: 영문 답변 2건 = 실행 1건으로 묶음', v.length === 1 && v[0].level === 'fail' && /답변 2건이 영문/.test(v[0].what) && /답변 3건 중 2건/.test(v[0].detail) && v[0].key === `S13|U93|_공통|${name()}` && v[0].ms === t0 + 2000, J(v));
    chk('U93 minChars 200 지정 = 판정 안 함', det({ minChars: 200 }).length === 0);
    chk('U93 check() 결과에 U93 실패', has(run(), 'U93', /건이 영문/)); fs.rmSync(f); chk('U93 기록 지운 뒤 check() 에 U93 없음', !has(run(), 'U93'));
    f = put([ch('assistant', `${'가'.repeat(12)} ${'abcd '.repeat(7)}`)]); chk('U93 비율 경계: 한글 12자, 영문 28자(30%) = 0, minPct 31 지정 = 실패 1', det().length === 0 && det({ minPct: 31 }).length === 1, J(det())); fs.rmSync(f);
    // 개선안 20261217180426_INC: 정정 장치가 1번에 고친 실행은 비율로 판정
    const FIX = t => ({ t, m: { type: 'chat', role: 'meta', text: `영문 진행 문장 감지(${EN.slice(0, 40)}). 한국어 정정 지시 1번 넣음` } }); const KO = t => ch('assistant', '정정 뒤 한국어로 답변을 이어서 작성합니다.', t);
    const runKey = v => v.filter(o => !/\|rate\|/.test(o.key));
    f = put([ch('assistant', EN, t0 + 1000), FIX(t0 + 1500), KO(t0 + 2000), KO(t0 + 3000)]);
    let v2 = det({ maxFixedRunPct: 100 }); chk('U93 정정 표본: 영문 1건 + 정정 meta + 뒤 한글 = 0', det({ maxFixedRunPct: 100 }).length === 0 && runKey(det()).length === 0, J(v2));
    const ko4 = [1, 2, 3, 4].map(() => put([KO(t0 + 500)]));
    v2 = det(); chk('U93 정정 비율: 정정된 실행 1건 / 5건(20%) = 기준 20 이하 0', v2.length === 0, J(v2));
    fs.rmSync(ko4.pop()); v2 = det(); chk('U93 정정 비율: 1건 / 4건(25%) 기준 초과 = rate 1건', v2.length === 1 && /^S13\|U93\|rate\|\d{8}$/.test(v2[0].key) && /4건 중 1건/.test(v2[0].detail), J(v2));
    ko4.forEach(x => fs.rmSync(x)); fs.rmSync(f);
    f = put([ch('assistant', EN, t0 + 1000), FIX(t0 + 1500), KO(t0 + 2000), ch('assistant', EN, t0 + 3000)]); v2 = runKey(det());
    chk('U93 정정 표본: 정정 meta 뒤 영문 1건 = 1', v2.length === 1 && v2[0].key === `S13|U93|_공통|${name()}` && v2[0].ms === t0 + 3000, J(v2)); fs.rmSync(f);
    f = put([KO(t0 + 500), FIX(t0 + 800), ch('assistant', EN, t0 + 1000)]); v2 = det({ maxFixedRunPct: 0 });
    chk('U93 정정 표본: 정정 meta 뒤 영문 1건만 = 실행 실패 1(rate 아님)', v2.length === 1 && /답변 1건이 영문/.test(v2[0].what) && v2[0].key === `S13|U93|_공통|${name()}`, J(v2)); fs.rmSync(f);
    f = put([KO(t0 + 500), ch('assistant', EN, t0 + 1000)]); v2 = det({ maxFixedRunPct: 0 });
    chk('U93 정정 표본: 정정 meta 없는 영문 1건 = 1', v2.length === 1 && /답변 1건이 영문/.test(v2[0].what) && v2[0].key === `S13|U93|_공통|${name()}`, J(v2)); fs.rmSync(f); }
  // 개선안 20261212072305_SELF: U95 selfcheckCardStale(자가진단 카드가 움직임 없이 실행 중으로 보임)
  { const l95 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U95');
    chk('원장 U95 selfcheckCardStale active + 감지기 함수 있음', !!l95 && l95.detector === 'selfcheckCardStale' && l95.status === 'active' && typeof uc.DETECTORS.selfcheckCardStale === 'function');
    const J = v => JSON.stringify(v); const keep = EV; const S = 1000; const at = Date.now(); const end = at - 5 * M; const VM = 70001; const sc = mods['orch-selfcheck']; const iso = ms => new Date(ms).toISOString();
    const od = path.join(vibeDir, 'orch'); const fl = ['procs.1.jsonl', 'procs.jsonl', 'host_block.jsonl'].map(n => path.join(od, n)); const saved = fl.map(f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null));
    const reset = () => fl.forEach((f, i) => { if (saved[i] == null) fs.rmSync(f, { force: true }); else fs.writeFileSync(f, saved[i]); });
    const head = { ev: 'start', pid: 1, ppid: 2, mod: 'orch-state', ms: at - 120 * M }; const st = (ms, o) => Object.assign({ ev: 'start', pid: 95001, ppid: VM, mod: 'orch-selfcheck', ms, at: locT(ms) }, o || {}); const en = (ms, o) => Object.assign({ ev: 'end', pid: 95001, mod: 'orch-selfcheck', at: locT(ms) }, o || {});
    const led = (...rows) => { for (const f of fl) fs.rmSync(f, { force: true }); W('.vibe/orch/procs.jsonl', [head, ...rows].map(J).join('\n') + '\n'); };
    const run95 = (min, o) => { EV = [Object.assign({ type: 'selfcheck', ms: end, pid: VM, why: '정기', ran: ['S16', 'S17'], sec: min * 60 }, o || {})]; };
    const det = (p, o) => uc.DETECTORS.selfcheckCardStale({ id: 'U95', params: p || {} }, Object.assign({ now: at, events: EV, pidAlive: () => false }, o || {})); let v;
    led(); run95(21); v = det(); chk('U95 실패 표본: 21분 실행 중인데 원장 프로세스 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /움직임 없이 21분 실행 중/.test(v[0].what) && /이유 정기 · 점검 S16, S17 · 기준 2분/.test(v[0].detail) && v[0].key === `S13|U95|${end}` && v[0].ms === end, J(v));
    run95(2); chk('U95 통과 표본: 2분 실행(기준 안 넘음) = 0, staleMin 1 지정 = 실패 1', det().length === 0 && det({ staleMin: 1 }).length === 1, J(det()));
    run95(21, { why: '개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)' }); chk('U95 통과 표본: 반영 게이트 회차 = 카드 없음 0', det().length === 0, J(det()));
    run95(21); chk('U95 24시간 지난 회차 = 판정 안 함', det(null, { now: end + 24 * 60 * M }).length === 0);
    led(st(end - 21 * M), en(end - 30 * S)); chk('U95 통과 표본: 자가진단 프로세스가 도는 중 = 0', det().length === 0, J(det()));
    led(st(end - 21 * M), en(end - 10 * M)); v = det(); chk('U95 실패 표본: 프로세스 끝난 뒤 10분 실행 중 = 실패 1', v.length === 1 && /움직임 없이 10분/.test(v[0].what) && /실행 중 표시 21분/.test(v[0].detail), J(v));
    led(st(end - 21 * M, { ppid: 70002 }), en(end)); chk('U95 실패 표본: 다른 VM 이 띄운 프로세스는 세지 않음 = 실패 1', det().length === 1, J(det()));
    led(st(end - 21 * M, { mod: 'orch-agent' }), en(end, { mod: 'orch-agent' })); chk('U95 실패 표본: 자가진단이 아닌 프로세스 = 실패 1', det().length === 1, J(det()));
    const eng = { mod: 'vmo-engine', pid: 95002 }; led(st(end - 60 * M, eng)); chk('U95 엔진 끝 기록 없음: 살아 있음 = 0, 없음 = 실패 1', det(null, { pidAlive: () => true, procStart: () => end - 60 * M }).length === 0 && det().length === 1, J(det()));
    led(st(end - 60 * M, eng), st(end + M, { mod: 'vmo-engine', pid: 95003 })); chk('U95 통과 표본: 끝 기록 없는 엔진은 다음 엔진 시작까지 셈 = 0', det().length === 0, J(det()));
    led(st(end - 60 * M, eng), Object.assign(en(end - 15 * M, eng), { ev: 'kill' })); v = det(); chk('U95 실패 표본: 엔진 종료(kill) 뒤 15분 = 실패 1', v.length === 1 && /움직임 없이 15분/.test(v[0].what), J(v));
    led(); EV.push({ type: 'watch.suspend', from_ms: end - 20 * M, to_ms: end - M }); chk('U95 통과 표본: 그중 19분 PC 절전 = 0', det().length === 0, J(det())); EV.pop();
    W('.vibe/orch/host_block.jsonl', J({ pid: VM, from: iso(end - 20 * M), to: iso(end - M) }) + '\n'); chk('U95 통과 표본: 그중 19분 VM 멈춤 = 0', det().length === 0, J(det()));
    for (const f of fl) fs.rmSync(f, { force: true }); chk('U95 원장 없음 = 판정 안 함', det().length === 0);
    W('.vibe/orch/procs.jsonl', J(Object.assign({}, head, { ms: end - 5 * M })) + '\n'); chk('U95 원장 첫 줄보다 앞선 회차 = 판정 안 함', det().length === 0);
    // 지금 실행 중 상태(orch-selfcheck status)
    led(); EV = []; sc.status = () => ({ running: true, runSince: locT(at - 21 * M), runWhy: '정기', gateRun: false }); v = det(); chk('U95 실패 표본: 지금 21분째 실행 중 = 실패 1', v.length === 1 && /~ 지금 실행 중 표시 21분/.test(v[0].detail), J(v));
    EV = [{ type: 'selfcheck', ms: at - 20 * M, pid: process.pid, why: '정기', ran: ['S17'], sec: 1 }]; v = det(); chk('U95 실패 표본: 끝 이벤트 뒤 20분 실행 중 그대로 = 실패 1', v.length === 1 && /움직임 없이 20분/.test(v[0].what), J(v));
    sc.status = () => ({ running: true, runSince: locT(at - 21 * M), gateRun: true }); chk('U95 통과 표본: 지금 반영 게이트 = 0', det().length === 0);
    sc.status = () => ({ running: false, runSince: '' }); chk('U95 통과 표본: 실행 중 아님 = 0', det().length === 0); delete sc.status;
    // 개선안 20261214035619_SELF: 끝난 뒤 웹뷰에 남은 자가진단 카드(ui.json self 보고)
    { const uiF = path.join(vibeDir, 'orch', 'usercheck', 'ui.json'); const kUi = fs.existsSync(uiF) ? fs.readFileSync(uiF, 'utf8') : null; const P = process.pid;
      const card = v => v.filter(r => /끝난 뒤 \d+분 남음/.test(r.what)); const ev = (ms, o) => [Object.assign({ type: 'selfcheck', ms, pid: P, why: '정기', ran: ['S17'], sec: 1 }, o || {})];
      chk('U95 UI_SOURCES selfcheckCardStale = self', uc.UI_SOURCES.selfcheckCardStale === 'self');
      chk('U95 orchestra.js 가 tab self 로 카드 표시 보고', /postMessage\(\{type:'orch:uiStat',tab:'self',shown:on,since:since\}\)/.test(SRC['orchestra.js']) && /bjShownReport\(\); scShownReport\(\);/.test(SRC['orchestra.js']));
      chk('U95 workbench.js 가 tab self 에 가려진 창 구분', /m\.tab === 'ai' \|\| m\.tab === 'batch' \|\| m\.tab === 'self'\) m\.visible = panel\.visible/.test(SRC['workbench.js']));
      fs.rmSync(uiF, { force: true }); const hid = uc.noteUi({ tab: 'self', shown: true, since: at - 11 * M, visible: false }); chk('U95 가려진 창 보고 = 기록 안 함', hid && hid.hidden === true && !fs.existsSync(uiF), J(hid));
      uc.noteUi({ tab: 'self', shown: true, since: at - 11 * M }); const sv = JSON.parse(fs.readFileSync(uiF, 'utf8')).self; chk('U95 noteUi tab self → ui.json self', sv && sv.shown === true && sv.since === at - 11 * M && sv.pid === P, J(sv));
      EV = ev(at - 10 * M); v = card(det(null, { now: Date.now() })); chk('U95 실패 표본: 끝난 뒤 남은 카드 = 실패 1', v.length === 1 && v[0].level === 'fail' && /끝난 뒤 10분 남음/.test(v[0].what) && /ui\.json self/.test(v[0].detail), J(v));
      EV = ev(at - M); chk('U95 통과 표본: 끝난 뒤 1분 = 0', card(det(null, { now: Date.now() })).length === 0);
      EV = ev(at - 10 * M, { why: '개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)' }); chk('U95 통과 표본: 반영 게이트 끝 = 0', card(det(null, { now: Date.now() })).length === 0);
      EV = ev(at - 10 * M, { pid: P + 1 }); chk('U95 통과 표본: 다른 VM 의 자가진단 끝 = 0', card(det(null, { now: Date.now() })).length === 0);
      EV = ev(at - 12 * M); chk('U95 통과 표본: 카드 시작 앞의 끝 = 0', card(det(null, { now: Date.now() })).length === 0);
      EV = ev(at - 10 * M); chk('U95 통과 표본: 보고가 5분 넘음 = 판정 안 함', card(det(null, { now: Date.now() + 6 * M })).length === 0);
      uc.noteUi({ tab: 'self', shown: false, since: 0 }); chk('U95 통과 표본: 카드 없음 보고 = 0', card(det(null, { now: Date.now() })).length === 0);
      if (kUi == null) fs.rmSync(uiF, { force: true }); else fs.writeFileSync(uiF, kUi); EV = []; }
    led(); run95(21); chk('U95 check() 결과에 U95 실패', has(run(), 'U95', /움직임 없이 21분/)); EV = []; chk('U95 기록 지운 뒤 check() 에 U95 없음', !has(run(), 'U95')); reset(); EV = keep; }
  // 개선안 20261212093021_SELF: U100 roleTaskFailCause(VMO Role 작업 실패 중 시스템 오류)
  { const l100 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U100');
    chk('원장 U100 roleTaskFailCause active + 감지기 함수 있음', !!l100 && l100.detector === 'roleTaskFailCause' && l100.status === 'active' && typeof uc.DETECTORS.roleTaskFailCause === 'function');
    const J = v => JSON.stringify(v); const at = Date.now(); const rd = path.join(vibeDir, 'orch', 'roles'); const ef = path.join(vibeDir, 'orch', 'vm_errors.jsonl'); const ek = fs.existsSync(ef) ? fs.readFileSync(ef, 'utf8') : null; let seq = 0;
    const T = (result, o) => Object.assign({ id: `RT_${++seq}`, status: 'fail', result, endAt: locT(at - 60 * M) }, o || {});
    const put = (...a) => { fs.rmSync(rd, { recursive: true, force: true }); W('.vibe/orch/roles/dba/tasks.json', a.filter((_, i) => i % 2 === 0)); W('.vibe/orch/roles/fe/tasks.json', a.filter((_, i) => i % 2)); };
    const log = (code, body) => { const n = `role_u100_${++seq}.log`; W(`.vibe/logs/${n}`, `$ claude\n--- prompt ---\n{"done": true}\n--- output ---\n${body || '{"type":"result"}'}\n\n--- exit ${code} ---\n`); return { logFile: `.vibe\\logs\\${n}` }; };
    const det = p => uc.DETECTORS.roleTaskFailCause({ id: 'U100', params: p || {} }, { now: at }); let v;
    const E1 = "Cannot read properties of undefined (reading 'k')"; const E2 = '분류 결과 JSON 없음(실행 실패)';
    put(T(E1), T(E2)); v = det(); chk('U100 실패 표본: 예외 1건, 결과 JSON 없음 1건 = 실패 1', v.length === 1 && v[0].level === 'fail' && /시스템 오류 실패 2건/.test(v[0].what) && /Role 실패 2건 중 2건/.test(v[0].detail) && /\(dba\)/.test(v[0].detail) && /\(fe\)/.test(v[0].detail) && v[0].key === 'S13|U100|roleSysFail', J(v));
    for (const s of ['나누기 결과 JSON 없음(응답 있음)', 'BATCH JOB 이관 실패: 요청 함수 없음', 'TypeError: x', 'ENOENT: no such file', 'cwd is not defined', 'runClaude 없음', 'API Error: 500', 'Claude exit 1', '시간 초과 30분', '[VM 코드 게이트 실패: 게이트 예외: x. 되돌림 0개] 요약']) { put(T(s), T(s)); chk(`U100 실패 표본: '${s.slice(0, 30)}' 2건`, det().length === 1, J(det())); }
    put(T(E1)); chk('U100 통과 표본: 시스템 오류 1건 = 0, min 1 지정 = 실패 1', det().length === 0 && det({ min: 1 }).length === 1, J(det()));
    put(T('쓰기 범위 밖이라 고치지 않음'), T('SKILL.md 는 쓰기 권한 거부로 미생성'), T('시험 12건 통과, 빈 폴더 0건 종료 코드 0. TypeError: 재현 안 됨'), T('ORA-03120 원인은 golden.py 로 확인함. 시간 초과 아님'), T('[VM 코드 게이트 실패: 새로 어긋난 항목 1건. 되돌림 1개] 요약')); chk('U100 통과 표본: 업무 판단 실패 5건 = 0', det({ min: 1 }).length === 0, J(det({ min: 1 })));
    put(T('나눈 작업 끝 0/1 · 끝나지 않음 1건', log(1)), T('BATCH JOB B20261208_1 끝 1/2 · 끝나지 않음 1건')); chk('U100 통과 표본: 하위 작업, BATCH JOB 결과를 옮긴 실패 = 0', det({ min: 1 }).length === 0, J(det({ min: 1 })));
    put(T(E1, { status: 'done' }), T(E2, { status: 'wait' }), T(E1, { endAt: locT(at - 8 * 24 * 60 * M) }), T(E1, { endAt: '' })); chk('U100 통과 표본: 실패 아닌 상태, 8일 전, 시각 없음 = 0', det({ min: 1 }).length === 0, J(det({ min: 1 })));
    put(T('검사를 돌리는 중입니다.', log(1)), T('검사를 돌리는 중입니다.', log('null'))); v = det(); chk('U100 실패 표본: 로그 종료 코드 1, null 이고 결과 JSON 없음 = 실패 1', v.length === 1 && /Claude exit 1, 결과 JSON 없음/.test(v[0].detail), J(v));
    put(T('가이드만 씀', log(0)), T('가이드만 씀', log(1, '{"type":"result","result":"{\\"done\\": false}"}')), T('가이드만 씀', { logFile: '.vibe/logs/none.log' })); chk('U100 통과 표본: 종료 코드 0, 결과 JSON 낸 뒤 exit 1, 로그 없음 = 0', det({ min: 1 }).length === 0, J(det({ min: 1 })));
    const er = (ms, o) => J(Object.assign({ ms, mod: 'orch-roles', fn: 'work', msg: '역할 큐 파일 잠김' }, o || {}));
    put(T('역할 큐 파일 잠김'), T('역할 큐 파일 잠김')); W('.vibe/orch/vm_errors.jsonl', [er(at - 60 * M), er(at - 60 * M, { mod: 'orch-watch' }), '깨진 "orch-roles" 줄'].join('\n')); v = det(); chk('U100 실패 표본: result 가 orch-roles work 오류 기록과 같음 = 실패 1', v.length === 1 && /오류 기록 1건, 마지막 work '역할 큐 파일 잠김'/.test(v[0].detail), J(v));
    W('.vibe/orch/vm_errors.jsonl', er(at - 60 * M, { fn: 'capAdd' }) + '\n'); chk('U100 통과 표본: work 아닌 오류 기록 = 0', det({ min: 1 }).length === 0); if (ek == null) fs.rmSync(ef, { force: true }); else fs.writeFileSync(ef, ek);
    W('.vibe/orch/roles/dba/tasks.json', '{깨짐'); W('.vibe/orch/roles/fe/tasks.json', {}); chk('U100 깨진 파일, 배열 아님 = 판정 안 함', det({ min: 1 }).length === 0);
    put(T(E1), T(E2)); chk('U100 check() 결과에 U100 실패', has(run(), 'U100', /시스템 오류 실패 2건/)); fs.rmSync(rd, { recursive: true, force: true }); chk('U100 기록 지운 뒤 check() 에 U100 없음', !has(run(), 'U100') && det().length === 0); }
  // 개선안 20261212093023_SELF: U101 selfTestFail(전체 실행에서만 실패하는 VM 시험)
  { const l101 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U101');
    chk('원장 U101 selfTestFail active + 감지기 함수 있음', !!l101 && l101.detector === 'selfTestFail' && l101.status === 'active' && typeof uc.DETECTORS.selfTestFail === 'function');
    const J = v => JSON.stringify(v); const at = Date.now(); const H = 60 * M; const Y = 't_orch_batch_yield.js'; const ff = path.join(vibeDir, 'orch', 'selfcheck', 'flaky_tests.jsonl');
    const mf = path.join(os.tmpdir(), `vm_run_all_result_${require('crypto').createHash('md5').update(path.resolve(vmd).toLowerCase()).digest('hex').slice(0, 12)}.json`);
    const row = (ms, o) => Object.assign({ at: locT(ms), ms, file: Y, first: 'FAIL 양보 시각', src: 's2' }, o || {}); const put = (...a) => W('.vibe/orch/selfcheck/flaky_tests.jsonl', a.map(r => (typeof r === 'string' ? r : J(r))).join('\n') + '\n');
    const det = p => uc.DETECTORS.selfTestFail({ id: 'U101', params: p || {} }, { now: at }); let v;
    // 개선안 20261218073638_INC: 시험 파일 수정 시각 이전 기록은 셈에서 뺌. 기존 표본은 Y 수정 시각을 at - 48H 로 둠
    const yf = path.join(vmd, 'test', Y); const yHad = fs.existsSync(yf); if (!yHad) { fs.mkdirSync(path.dirname(yf), { recursive: true }); fs.writeFileSync(yf, '// U101 표본\n'); }
    const yOld = fs.statSync(yf); const setY = ms => fs.utimesSync(yf, new Date(ms), new Date(ms)); setY(at - 48 * H);
    fs.rmSync(ff, { force: true }); chk('U101 통과 표본: 기록 없음 = 0', det().length === 0);
    put(row(at - 2 * H), row(at - H, { src: 'gate', first: 'exit 1 · FAIL 1' })); v = det();
    chk('U101 실패 표본: 전체 실행 실패, 단독 통과 2번 = 시험 1개로 묶음', v.length === 1 && v[0].level === 'fail' && v[0].what === `VM 시험 ${Y} 전체 실행에서만 실패 2번` && /자가진단 'FAIL 양보 시각'/.test(v[0].detail) && /반영 게이트 'exit 1/.test(v[0].detail) && v[0].key === `S13|U101|${Y}` && v[0].ms === at - H, J(v));
    chk('U101 min 3 지정 = 0', det({ min: 3 }).length === 0);
    put(row(at - H), row(at - 2 * H, { file: 't_packs.js' })); chk('U101 실패 표본: 시험 2개 = 실패 2', det().length === 2, J(det()));
    put(row(at - 25 * H)); chk('U101 통과 표본: 25시간 전 = 0, hours 48 지정 = 실패 1', det().length === 0 && det({ hours: 48 }).length === 1, J(det()));
    put('깨진 줄', 'null', row(at - H, { file: '../x.js' }), row(0), row(at + H)); chk('U101 통과 표본: 깨진 줄, 시험 아닌 파일, 시각 없음, 앞선 시각 = 0', det().length === 0, J(det())); fs.rmSync(ff);
    const man = o => fs.writeFileSync(mf, J(Object.assign({ at: new Date(at - H).toISOString(), files: [], rerun: [], parRerun: [] }, o)));
    man({ parRerun: [{ file: Y, first: { code: 1, failLines: [] } }] }); v = det(); chk('U101 실패 표본: 직접 돌린 run_all.js 의 parRerun = 실패 1', v.length === 1 && /직접 실행 '종료 코드 1'/.test(v[0].detail), J(v));
    man({ files: [{ file: Y, ok: false, parSolo: '다시 실패' }], rerun: [{ file: Y, ok: true }] }); chk('U101 통과 표본: 단독도 실패, 소스 변경 뒤 재실행 통과 = 0', det().length === 0, J(det())); fs.rmSync(mf);
    put(row(at - H)); chk('U101 check() 결과에 U101 실패', has(run(), 'U101', /전체 실행에서만 실패 1번/)); fs.rmSync(ff); chk('U101 기록 지운 뒤 check() 에 U101 없음', !has(run(), 'U101'));
    setY(at - 1.5 * H); put(row(at - 2 * H), row(at - H)); v = det();
    chk('U101 시험 파일 수정 뒤 = 수정 전 기록 0, 수정 뒤 기록 1', v.length === 1 && v[0].what === `VM 시험 ${Y} 전체 실행에서만 실패 1번` && v[0].ms === at - H && /시험 수정 뒤 기록만/.test(v[0].detail), J(v));
    setY(at - 0.5 * H); chk('U101 시험 파일 수정이 모든 기록 뒤 = 0', det().length === 0, J(det())); fs.rmSync(ff);
    if (yHad) fs.utimesSync(yf, yOld.atime, yOld.mtime); else fs.rmSync(yf, { force: true }); }
  // 개선안 20261212072622_VISION: U96~U98 pulseRotationStall(PULSE 회전 멈춤, 실제 창 기록 판정)
  { const L = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).filter(i => /^U9[678]$/.test(i.id));
    chk('원장 U96~U98 pulseRotationStall active + 감지기 함수 있음', L.length === 3 && L.every(i => i.detector === 'pulseRotationStall' && i.status === 'active') && typeof uc.DETECTORS.pulseRotationStall === 'function', JSON.stringify(L.map(i => i.status)));
    const jf = path.join(dir, '..', '..', '.vibe', 'orch', 'pulse_diag.jsonl'); let rows = []; try { rows = fs.readFileSync(jf, 'utf8').split('\n').filter(Boolean).map(s => { try { return JSON.parse(s); } catch { return null; } }); } catch { }
    if (rows.length >= 21) {
      // 2~18행 = 2026-12-08 06:13~06:14Z 멈춤 구간. 그 가운데 회전 막는 조건이 있는 행(끌기, 대기 등)은 멈춤 표본이 아님
      const held = d => !!d.drag || (d.sels || []).length > 0 || d.skyHold || d.ringHold || d.armed >= 0 || d.tgY != null || d.idleIn > 0;
      const a = rows.slice(1, 18).map((d, i) => ({ n: i + 2, d })).filter(r => !held(r.d)); const bad = a.filter(r => !uc.pulseStallSample(r.d)).map(r => r.n);
      chk(`실제 창 기록 2~18행 회전 막는 조건 없는 표본 ${a.length}건 = 멈춤 참`, a.length >= 10 && !bad.length, bad.join(','));
      const t = rows.slice(20).map((d, i) => ({ n: i + 21, d })).filter(r => r.d && uc.pulseStallSample(r.d)).map(r => r.n);
      chk(`실제 창 기록 21~${rows.length}행 = 멈춤 거짓`, !t.length, t.join(','));
    } else chk('실제 창 기록 pulse_diag.jsonl 21행 이상(없으면 표본 시험 못 함)', false, `${rows.length}행`);
    const at = Date.now(); const base = { vis: 'visible', reduce: true, raf: false, ticks: 0, rotY: -0.091, sels: [], drag: false, skyHold: false, ringHold: false, armed: -1, tgY: null, idleIn: -13802 };
    const put = (o, ms) => W('.vibe/orch/pulse_diag.json', Object.assign({ at: new Date(ms == null ? at - 5000 : ms).toISOString() }, base, o || {}));
    const det = p => uc.DETECTORS.pulseRotationStall({ id: 'U96', params: p || {} }, { now: at, state: {} }); let v;
    try { fs.rmSync(path.join(vibeDir, 'orch', 'pulse_diag.json'), { force: true }); } catch { } chk('U96 통과 표본: 기록 없음 = 0', det().length === 0);
    put(); v = det(); chk('U96 실패 표본: 창 보임, 막는 조건 없음, raf false = 실패 1', v.length === 1 && v[0].level === 'fail' && /PULSE 회전 멈춤/.test(v[0].what) && /움직임 줄이기 켜짐/.test(v[0].detail), JSON.stringify(v));
    put({ raf: true, ticks: 26 }); chk('U96 통과 표본: raf true = 0', det().length === 0);
    put({ idleIn: 3000 }); chk('U96 통과 표본: 선택 해제 뒤 대기 = 0', det().length === 0);
    put({ vis: 'hidden' }); chk('U96 통과 표본: 창 숨김 = 0', det().length === 0);
    put({}, at - 11 * 60000); chk('U96 통과 표본: 11분 전 기록 = 0, freshMin 20 = 실패 1', det().length === 0 && det({ freshMin: 20 }).length === 1);
    W('.vibe/orch/pulse_diag.json', '{깨짐'); chk('U96 깨진 기록 = 판정 안 함', det().length === 0);
    // 사다리: 축 pulseRotationStall 지적이 전부 active 감지기이고 감지기가 거짓이면 묶음을 닫음
    const lad = require(path.join(dir, 'orch-ladder')); const ucl = { items: L };
    put(); chk('사다리 L4|useraxis|pulseRotationStall: 감지기 참 = 닫지 않음', lad.axisDetQuiet(ucl, 'pulseRotationStall', at) === false);
    put({ raf: true, ticks: 30 }); chk('사다리 L4|useraxis|pulseRotationStall: 감지기 거짓 = 닫음', lad.axisDetQuiet(ucl, 'pulseRotationStall', at) === true);
    chk('사다리: pending-detector 항목 섞임 = 닫지 않음', lad.axisDetQuiet({ items: L.map((i, k) => (k ? i : Object.assign({}, i, { status: 'pending-detector' }))) }, 'pulseRotationStall', at) === false);
    fs.rmSync(path.join(vibeDir, 'orch', 'pulse_diag.json'), { force: true }); }
  // 개선안 20261214034751_SELF: U94 ctxPctInitShown(다시 로드 직후 컨텍스트 사용률 0% 표시)
  { const l94 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U94'); const J = v => JSON.stringify(v);
    const sent = WV.some(n => SRC[n].split(/\r?\n/).some(ln => sendRe('ctx').test(ln)));
    chk('원장 U94 ctxPctInitShown + 감지기 함수 있음 + 보고 tab ctx', !!l94 && l94.detector === 'ctxPctInitShown' && typeof uc.DETECTORS.ctxPctInitShown === 'function' && uc.UI_SOURCES.ctxPctInitShown === 'ctx');
    chk('U94 active 는 웹뷰에 tab ctx 송출 줄이 있을 때만', !!l94 && (l94.status !== 'active' || sent), `상태 ${l94 && l94.status} · 송출 ${sent}`);
    const ctxLn = SRC['workbench.js'].split(/\r?\n/).find(ln => sendRe('ctx').test(ln)) || '';
    chk('U94 송출 줄이 compacted 를 거르고 세션 ID 없는 값을 보내지 않음', /if\(m\.compacted\)return/.test(ctxLn) && /!m\.sess\)return/.test(ctxLn), ctxLn.slice(0, 120));
    chk('U94 확장 쪽 orch:uiStat 가 tab ctx 에 창 구분(VMA, VMU + inst)을 채움', /case 'orch:uiStat': if \(m\.tab === 'ctx'\) m\.win = \(wb\.free \? 'VMA' : 'VMU'\) \+ wb\.inst/.test(SRC['workbench.js']));
    const uiF = path.join(vibeDir, 'orch', 'usercheck', 'ui.json'); const keep = fs.existsSync(uiF) ? fs.readFileSync(uiF, 'utf8') : null;
    const sid = '94aa0000-0000-4000-8000-000000000094'; const sf = path.join(sess, `${sid}.jsonl`); const at = Date.now();
    const use = (ms, tok, o) => J(Object.assign({ type: 'assistant', timestamp: new Date(ms).toISOString(), sessionId: sid, message: { usage: { input_tokens: 10, cache_read_input_tokens: tok - 10, cache_creation_input_tokens: 0 } } }, o || {})) + '\n';
    const rep = (pct, o) => { fs.rmSync(uiF, { force: true }); return uc.noteUi(Object.assign({ tab: 'ctx', win: 'VMA1', sess: sid, pct, winTok: 400000 }, o || {})); };
    const det = t => uc.DETECTORS.ctxPctInitShown({ id: 'U94', params: {} }, { now: t || Date.now() });
    fs.rmSync(uiF, { force: true }); chk('U94 보고 없음 = 판정 안 함', det().length === 0);
    fs.writeFileSync(sf, use(at - 5 * M, 100000)); chk('U94 noteUi tab ctx = ui.json 에 1건 기록', (rep(0) || {}).ctx === 1 && JSON.parse(fs.readFileSync(uiF, 'utf8')).ctx.list[0].sess === sid);
    const v = det(); chk('U94 실패 표본: 첫 표시 0%, 세션 기록 100000 토큰(25%) = 실패 1', v.length === 1 && v[0].level === 'fail' && /첫 표시 0%, 세션 기록 25% VMA1/.test(v[0].what) && /사용 토큰 100000 \/ 기준 400000/.test(v[0].detail) && v[0].key.startsWith(`S13|U94|VMA1|${sid}|`), J(v));
    chk('U94 24시간 지난 보고 = 판정 안 함', det(Date.now() + 25 * 60 * M).length === 0);
    rep(25); chk('U94 통과 표본: 첫 표시 25% = 0', det().length === 0, J(det()));
    rep(0, { sess: '' }); chk('U94 통과 표본: 세션 없는 새 창 0% = 0', det().length === 0, J(det()));
    rep(0, { sess: '94bb0000-none' }); chk('U94 세션 기록 파일 없음 = 판정 안 함', det().length === 0, J(det()));
    fs.rmSync(uiF, { force: true }); uc.noteUi({ tab: 'ctx', win: 'VMA1', sess: sid, pct: null }); chk('U94 표시값 없는 보고 = 기록 안 함', !fs.existsSync(uiF));
    rep(0); fs.writeFileSync(sf, use(at + 10 * M, 100000)); chk('U94 통과 표본: 첫 표시 뒤에 나온 응답은 세지 않음 = 0', det().length === 0, J(det()));
    fs.writeFileSync(sf, use(at - 5 * M, 100000, { isSidechain: true })); chk('U94 통과 표본: 하위 에이전트 응답은 세지 않음 = 0', det().length === 0, J(det()));
    fs.writeFileSync(sf, use(at - 5 * M, 1500)); chk('U94 통과 표본: 1500 토큰은 반올림 0% = 0', det().length === 0, J(det()));
    fs.rmSync(sf); if (keep == null) fs.rmSync(uiF, { force: true }); else fs.writeFileSync(uiF, keep); }
  // 개선안 20261214005029_SELF: U83 fileOpenSpawnsVmu(VM 설정, 메뉴의 파일 열기가 VMU 창을 띄움)
  { const l83 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U83');
    chk('원장 U83 fileOpenSpawnsVmu active + 감지기 함수 있음', !!l83 && l83.detector === 'fileOpenSpawnsVmu' && l83.status === 'active' && typeof uc.DETECTORS.fileOpenSpawnsVmu === 'function');
    const S = 1000; const J = v => JSON.stringify(v); const t = Date.now() - 30 * M; const keep = EV;
    const open = (ms, from, o) => Object.assign({ type: 'vmu.open', ms, wb: 2, key: 'mxcul68cfbd31b', id: 'SSP0014' }, from ? { from } : {}, o || {});
    const step = (ms, screen) => ({ type: 'step.start', ms, screen, wb: 2 });
    const det = p => uc.DETECTORS.fileOpenSpawnsVmu({ id: 'U83', params: p || {} }, { now: Date.now(), events: EV });
    EV = []; chk('U83 통과 표본: 창 생성 기록 없음 = 0', det().length === 0, J(det()));
    EV = [open(t, 'menu')]; chk('U83 통과 표본: 메뉴에서 VMU 를 직접 엶 = 0', det().length === 0, J(det()));
    EV = [open(t)]; chk('U83 통과 표본: 출처 없는 기록 = 판정 안 함', det().length === 0, J(det()));
    EV = [open(t, 'settings.file'), step(t + 5 * S, 'SSP0014')]; chk('U83 통과 표본: 5초 뒤 화면 업무 실행 있음 = 0', det().length === 0, J(det()));
    chk('U83 windowSec 3 지정 = 5초 뒤 실행은 같은 시각으로 보지 않아 실패 1', det({ windowSec: 3 }).length === 1, J(det({ windowSec: 3 })));
    EV = [open(t - 48 * 60 * M, 'settings.file')]; chk('U83 통과 표본: 24시간 지난 기록 = 0', det().length === 0, J(det()));
    EV = [open(t, 'settings.file', { file: 'tools/Harness/harness.json' }), open(t, 'settings.file')]; let v = det();
    chk('U83 실패 표본: VM 설정 파일 열기 = 실패 1(같은 창 키 2줄도 1건)', v.length === 1 && v[0].level === 'fail' && /^VM 설정 파일 열기 때 VMU 창 열림/.test(v[0].what) && /harness\.json/.test(v[0].detail) && /SSP0014/.test(v[0].detail) && v[0].key === 'S13|U83|mxcul68cfbd31b', J(v));
    chk('U83 check() 결과에 U83 실패', has(run(), 'U83', /VMU 창 열림/));
    EV = [open(t, 'menu.file'), step(t + 2 * S, ''), step(t + 11 * S, 'SSP0014')]; v = det();
    chk('U83 실패 표본: 메뉴 파일 열기, 화면 ID 없는 실행과 11초 뒤 실행만 있음 = 실패 1', v.length === 1 && /^메뉴 파일 열기/.test(v[0].what), J(v));
    EV = keep; chk('U83 기록 지운 뒤 check() 에 U83 없음', !has(run(), 'U83')); }
  // 개선안 20261213234926_SELF: U77 routineOptionCoverage(정형 업무 선택 목록의 객체 종류, 화면 모듈 건수 0)
  { const l77 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U77');
    chk('원장 U77 routineOptionCoverage active + 감지기 함수 있음', !!l77 && l77.detector === 'routineOptionCoverage' && l77.status === 'active' && typeof uc.DETECTORS.routineOptionCoverage === 'function');
    const J = v => JSON.stringify(v); const rel = '.vibe/prompt_catalog/routine_options.json'; const det = p => uc.DETECTORS.routineOptionCoverage({ id: 'U77', params: p || {} }, { now: Date.now() });
    const put = (kinds, ids) => W(rel, { at: '2026-12-10 10:16', batch: kinds.map((kind, i) => ({ name: 'N' + i, kind })), screens: ids.map(id => ({ id, name: id, type: 'SCREEN' })) });
    const K = ['PKG', 'SP', 'JOB']; const S = ['SCP0005', 'SSP0045', 'DMF0004', 'SYS0001'];
    chk('U77 목록 파일 없음 = 판정 안 함', det().length === 0 && !has(run(), 'U77'));
    put(K, S); chk('U77 통과 표본: 객체 3종, SCP, SSP, DMF 화면 있음(FP 0건) = 0', det().length === 0 && !has(run(), 'U77'), J(det()));
    put(['SP', 'JOB'], S); let v = det(); chk('U77 실패 표본: PKG 0건 = 실패 1', v.length === 1 && v[0].level === 'fail' && /PKG 객체 0건/.test(v[0].what) && /SP 1건, JOB 1건/.test(v[0].detail) && v[0].key === 'S13|U77|kind|PKG', J(v));
    put(K, ['SCP0005', 'DMF0004']); v = det(); chk('U77 실패 표본: SSP 화면 0건 = 실패 1, FP 는 건수만', v.length === 1 && /SSP 화면 0건/.test(v[0].what) && /FP 0건/.test(v[0].detail) && v[0].key === 'S13|U77|module|SSP', J(v));
    chk('U77 check() 결과에 U77 실패', has(run(), 'U77', /SSP 화면 0건/));
    put([], []); chk('U77 실패 표본: 빈 목록 = 객체 3, 화면 3', det().length === 6, J(det()));
    put(K, S); chk('U77 modules 에 FP 지정 = FP 실패 1', det({ modules: ['FP'] }).length === 1);
    // 개선안 20261213234928_SELF: 표시 조건(groups 없는 칸, 첫 항목 순번 > TFMAX)
    { const rwF = path.join(vmd, 'routine_work.json'); const wbF = path.join(vmd, 'workbench.js'); const fb = (src, key, g) => Object.assign({ key, label: key, type: 'multi', src }, g ? { groups: g } : {});
      const rw = (a, b) => fs.writeFileSync(rwF, JSON.stringify({ tree: [{ subs: [{ items: [{ fields: [a] }, { fields: [b] }] }] }] }));
      const many = n => Array.from({ length: n }, (_, i) => 'SCP' + String(1000 + i));
      fs.writeFileSync(wbF, 'const TFNL=1,TFMAX=300;');
      W(rel, { at: 't', batch: [...Array.from({ length: 315 }, (_, i) => ({ name: 'J' + i, kind: 'JOB' })), { name: 'P', kind: 'PKG' }, { name: 'S', kind: 'SP' }], screens: [...many(116), 'SSP0045', 'DMF0004'].map(id => ({ id, name: id })) });
      rw(fb('batch', '대상', 'kind'), fb('screens', '화면ID', 'prefix')); chk('U77 통과 표본: groups 있음, 첫 PKG 316번째 = 0', det().length === 0, J(det()));
      rw(fb('batch', '대상'), fb('screens', '화면ID', 'prefix')); v = det();
      chk('U77 실패 표본: batch 칸 groups 없음, 첫 PKG 316번째, 첫 SP 317번째 > TFMAX 300 = 실패 2', v.length === 2 && v.every(i => i.level === 'fail' && /groups 없음/.test(i.detail) && /TFMAX 300/.test(i.detail)) && v[0].key === 'S13|U77|show|batch|대상|PKG' && /316번째/.test(v[0].detail), J(v));
      rw(fb('batch', '대상', 'kind'), fb('screens', '화면ID')); fs.writeFileSync(wbF, 'const TFMAX=80;'); v = det();
      chk('U77 실패 표본: screens 칸 groups 없음, TFMAX 80, 첫 SSP 117번째, 첫 DM 118번째 = 실패 2', v.length === 2 && /SSP 항목이 보이지 않음/.test(v[0].what) && /117번째/.test(v[0].detail) && /TFMAX 80/.test(v[0].detail), J(v));
      fs.writeFileSync(wbF, 'const TFMAX=300;'); chk('U77 통과 표본: screens 칸 groups 없어도 첫 항목이 300 안 = 0', det().length === 0, J(det()));
      chk('U77 check() 결과에 표시 조건 실패 없음(통과 표본)', !has(run(), 'U77'));
      rw(fb('batch', '대상'), Object.assign(fb('screens', '부분'), { type: 'checks' })); fs.rmSync(wbF); v = det();
      chk('U77 실패 표본: workbench.js 없음 = params tfmax(기본 300) 사용, checks 칸은 판정 안 함 = 실패 2', v.length === 2 && v.every(i => /TFMAX 300/.test(i.detail) && /src batch/.test(i.detail)), J(v));
      chk('U77 params tfmax 400 = 실패 0', det({ tfmax: 400 }).length === 0, J(det({ tfmax: 400 })));
      fs.rmSync(rwF); chk('U77 routine_work.json 없음 = 표시 조건 판정 안 함', det().length === 0, J(det())); }
    W(rel, '{'); v = det(); chk('U77 실패 표본: 깨진 파일 = 실패 1', v.length === 1 && /읽지 못함/.test(v[0].what), J(v));
    fs.rmSync(path.join(root, rel)); chk('U77 파일 지운 뒤 check() 에 U77 없음', !has(run(), 'U77')); }
  // 개선안 20261210000602_SELF: U75 aiReplyLanguage(VM 답변이 영어로 나옴)
  { const l75 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U75');
    chk('원장 U75 aiReplyLanguage active + 감지기 함수 있음', !!l75 && l75.detector === 'aiReplyLanguage' && l75.status === 'active' && typeof uc.DETECTORS.aiReplyLanguage === 'function');
    const t0 = Date.now() - 10 * M; let seq = 0; const J = v => JSON.stringify(v);
    const ch = (t, role, text) => ({ t, m: { type: 'chat', role, text } });
    const put = (recs, tail) => { seq++; const rel = `.vibe/history/_공통/20261210_11${String(seq).padStart(4, '0')}_${tail || 'claude'}/console.jsonl`; W(rel, recs.map(r => J(r)).join('\n') + '\n'); return path.join(root, rel); };
    const det = p => uc.DETECTORS.aiReplyLanguage({ id: 'U75', params: p || {} }, { now: Date.now() });
    const EN = 'Found the cause. The popup opens before the list is ready, so the click does nothing. Fixing it now.';
    const KO = '원인을 찾았습니다. 목록을 읽기 전에 팝업이 열려 단추가 반응하지 않았습니다. 지금 고치고 시험을 다시 돌립니다.';
    const pass = (name, recs) => { const p = put(recs); const r = det(); chk(`U75 통과 표본: ${name} = 0`, r.length === 0, J(r)); fs.rmSync(p); };
    pass('한국어 답변', [ch(t0, 'assistant', KO)]);
    pass('한국어 답변에 영어 코드, 경로, 인용', [ch(t0, 'assistant', KO + '\n```js\nconst value = readTheWholeFile(name); return value.filter(Boolean).map(String);\n```\ntools/VibeManager/workbench.js `postMessage type pickData`\n> ' + EN + '\n"' + EN + '"')]);
    pass('코드 블록만 있는 답변', [ch(t0, 'assistant', '```\n' + EN + '\n```')]);
    pass('40자 안 되는 짧은 답변', [ch(t0, 'assistant', 'Tests pass. Done.')]);
    pass('Claude CLI 로그인 만료 고정 글', [ch(t0, 'assistant', 'Failed to authenticate: this login reached its time limit and cannot be renewed. Run the login command to sign in again')]);
    pass('영어 thinking, 도구 출력, 사용자 글', [ch(t0, 'thinking', EN), ch(t0 + 1, 'tool', EN), ch(t0 + 2, 'user', EN), ch(t0 + 3, 'assistant', KO)]);
    pass('하루 지난 영어 답변', [ch(Date.now() - 25 * 3600000, 'assistant', EN)]);
    let f = put([ch(t0, 'assistant', KO), ch(t0 + 5000, 'assistant', EN)]); const nm = path.basename(path.dirname(f));
    let v = det(); chk('U75 실패 표본: 영어 답변 1건 = 실패 1', v.length === 1 && v[0].level === 'fail' && /영어 1건/.test(v[0].what) && /답변 2건 중/.test(v[0].detail) && /Found the cause/.test(v[0].detail) && v[0].key === `S13|U75|${nm}` && v[0].ms === t0 + 5000, J(v));
    const f2 = put([ch(t0 + 5000, 'assistant', EN)], 'chain_checklist'); v = det(); chk('U75 같은 답변이 체인 기록에도 있음 = 실패 1', v.length === 1, J(v)); fs.rmSync(f2);
    chk('U75 check() 결과에 U75 실패', has(run(), 'U75', /AI 답변 영어/)); fs.rmSync(f);
    f = put([ch(t0, 'assistant', '상세 items: ' + EN)]); v = det(); chk('U75 실패 표본: 한글 낱말 섞인 영어 답변 = 실패 1', v.length === 1, J(v));
    v = det({ minPct: 1 }); chk('U75 minPct 1 지정 = 통과', v.length === 0, J(v)); fs.rmSync(f);
    chk('U75 기록 지운 뒤 check() 에 U75 없음', !has(run(), 'U75')); }
  // 개선안 20261205150228_SELF: U66 postReportTail(VMA 보고 완료 뒤 턴 종료까지 오래 걸림)
  { const l66 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U66');
    chk('원장 U66 postReportTail active + 감지기 함수 있음', !!l66 && l66.detector === 'postReportTail' && l66.status === 'active' && typeof uc.DETECTORS.postReportTail === 'function');
    const S = 1000; const t0 = Date.now() - 20 * M; let seq = 0;
    const ch = (t, role, text, name) => ({ t, m: Object.assign({ type: 'chat', role, text }, name ? { name } : {}) });
    const tool = (t, name, input) => ({ t, m: { type: 'chat', role: 'tool', name, cc: { name, in: input } } });
    const done = t => ({ t, m: { type: 'run', state: 'done', ok: true } }); const end = t => ({ t, m: { type: 'claude', state: 'end', code: 0 } });
    const put = recs => { seq++; const rel = `.vibe/history/_공통/20261209_11${String(seq).padStart(4, '0')}_claude/console.jsonl`; W(rel, recs.map(r => JSON.stringify(r)).join('\n') + '\n'); return path.join(root, rel); };
    const det = p => uc.DETECTORS.postReportTail({ id: 'U66', params: p || {} }, { now: Date.now() });
    const J = v => JSON.stringify(v);
    let f = put([{ t: t0 - 60 * S, m: { type: 'claude', state: 'start' } }, ch(t0 - 30 * S, 'assistant', '확인합니다.'), tool(t0 - 20 * S, 'Bash', 'ls'), ch(t0, 'assistant', '요청 2건 끝남.'), done(t0 + 10 * S), end(t0 + 12 * S)]);
    chk('U66 통과 표본: 최종 보고 뒤 10초에 턴 끝 = 0', det().length === 0, J(det())); fs.rmSync(f);
    f = put([ch(t0, 'assistant', '요청 2건 끝남.'), tool(t0 + 5 * S, 'Bash', 'node check.js')]);
    chk('U66 통과 표본: 턴이 아직 끝나지 않음 = 판정 안 함', det().length === 0, J(det())); fs.rmSync(f);
    f = put([tool(t0 - 5 * S, 'Bash', 'ls'), done(t0 + 200 * S)]);
    chk('U66 통과 표본: assistant 글 없는 턴 = 판정 안 함', det().length === 0, J(det())); fs.rmSync(f);
    f = put([ch(t0, 'assistant', '보고 끝.'), tool(t0 + 10 * S, 'Bash', 'sleep'), done(t0 + 90 * S)]);
    chk('U66 tailSec 120 지정 = 90초는 판정 안 함', det({ tailSec: 120 }).length === 0, J(det({ tailSec: 120 })));
    let v = det(); chk('U66 실패 표본: 최종 보고 뒤 90초, 도구 1건 = 실패 1', v.length === 1 && v[0].level === 'fail' && /턴 종료까지 90초/.test(v[0].what) && /보고 뒤 도구 1건\(Bash\)/.test(v[0].detail) && /보고 끝/.test(v[0].detail) && !/다른 작업 대기/.test(v[0].detail) && v[0].key === `S13|U66|20261209_11${String(seq).padStart(4, '0')}_claude|${t0 + 90 * S}`, J(v)); fs.rmSync(f);
    f = put([ch(t0, 'assistant', '1번 턴 결론.'), done(t0 + 5 * S), end(t0 + 6 * S), ch(t0 + 100 * S, 'assistant', 'SSP0046 결과 보고.'), tool(t0 + 110 * S, 'Bash', 'python wait_job.py J20261203_231500'), ch(t0 + 120 * S, 'result', 'SSP0046 CheckList 종료 대기 중'), done(t0 + 400 * S), end(t0 + 401 * S)]);
    v = det(); chk('U66 실패 표본: 다른 작업 ID 대기 = 실패 1 + 대기 ID 표시', v.length === 1 && /턴 종료까지 300초/.test(v[0].what) && /다른 작업 대기 J20261203_231500/.test(v[0].detail) && /run done/.test(v[0].detail), J(v));
    chk('U66 check() 결과에 U66 실패', has(run(), 'U66', /보고 완료 뒤 턴 종료까지/)); fs.rmSync(f);
    f = put([ch(t0, 'assistant', '보고.'), end(t0 + 70 * S)]); v = det();
    chk('U66 실패 표본: run done 없이 claude end 70초 = 실패 1', v.length === 1 && /claude end/.test(v[0].detail), J(v)); fs.rmSync(f);
    chk('U66 기록 지운 뒤 check() 에 U66 없음', !has(run(), 'U66')); }
  // 개선안 20261205150853_VISION: U67, U68 postReportNoInput(VMA 보고 뒤 사용자 입력 없는 결과, 마지막 보고 뒤 실행 시간)
  { const items = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || [];
    chk('원장 U67, U68 postReportNoInput active + 감지기 함수 있음', ['U67', 'U68'].every(id => { const i = items.find(x => x.id === id); return !!i && i.detector === 'postReportNoInput' && i.status === 'active'; }) && typeof uc.DETECTORS.postReportNoInput === 'function');
    const S = 1000; const t0 = Date.now() - 30 * M; const evRel = '.vibe/orch/events.jsonl'; const J = v => JSON.stringify(v);
    const ev = (type, ms, o) => JSON.stringify(Object.assign({ type, ms, at: new Date(ms).toISOString(), win: 'vma', wb: 1, childPid: 100 }, o || {}));
    // 감지기는 크기, 수정 시각이 같으면 앞 기록을 다시 씀. 크기가 같은 표본이 이어져도 다시 읽게 수정 시각을 표본마다 10초씩 옮김
    let seq = 0; const put = lines => { W(evRel, lines.join('\n') + '\n'); seq++; const mt = Math.floor(Date.now() / 1000) + seq * 10; fs.utimesSync(path.join(root, evRel), mt, mt); };
    const det = p => uc.DETECTORS.postReportNoInput({ id: 'U67', params: p || {} }, { now: Date.now() });
    put([ev('claude.start', t0, { label: '측정 2회' }), ev('claude.midResult', t0 + 60 * S), ev('claude.result', t0 + 600 * S), ev('claude.end', t0 + 603 * S, { exit: 0 })]);
    chk('U67 통과 표본: 중간 보고 뒤 최종 보고 1회, 보고 뒤 3초 = 0', det().length === 0, J(det()));
    put([ev('claude.start', t0), ev('claude.result', t0 + 10 * S), ev('claude.label', t0 + 20 * S, { label: '다음 질문' }), ev('claude.result', t0 + 40 * S), ev('claude.end', t0 + 42 * S, { exit: 0 })]);
    chk('U67 통과 표본: 사용자 입력 뒤 결과 = 0', det().length === 0, J(det()));
    put([ev('claude.start', t0), ev('claude.result', t0 + 10 * S), ev('claude.result', t0 + 50 * S)]);
    chk('U67 통과 표본: 끝나지 않은 실행 = 판정 안 함', det().length === 0, J(det()));
    put([ev('claude.start', t0, { label: '81 MA 측정' }), ev('claude.result', t0 + 10 * S), ev('claude.result', t0 + 60 * S), ev('claude.result', t0 + 70 * S), ev('claude.end', t0 + 500 * S, { exit: 0 }), ev('claude.start', t0, { win: 'vmu' }), ev('claude.result', t0 + 1 * S, { win: 'vmu' }), ev('claude.result', t0 + 2 * S, { win: 'vmu' }), ev('claude.end', t0 + 900 * S, { win: 'vmu' })]);
    let v = det(); chk('U67 실패 표본: 사용자 입력 없는 결과 2회 + 마지막 보고 뒤 430초 = 실패 1(VMU 창 줄 제외)', v.length === 1 && /사용자 입력 없는 결과 2회/.test(v[0].what) && /마지막 보고 뒤 430초/.test(v[0].what) && /81 MA 측정/.test(v[0].detail) && v[0].key === `S13|U67|1|${t0 + 500 * S}`, J(v));
    put([ev('claude.start', t0, { label: '감시' }), ev('claude.result', t0 + 10 * S), ev('claude.end', t0 + 100 * S, { exit: 1, stoppedBy: '사용자' })]);
    v = det(); chk('U67 실패 표본: 결과 1회, 보고 뒤 90초 = 실패 1', v.length === 1 && /마지막 보고 뒤 90초/.test(v[0].what) && !/사용자 입력 없는 결과/.test(v[0].what), J(v));
    chk('U67 tailSec 120 지정 = 90초는 판정 안 함', det({ tailSec: 120 }).length === 0);
    // 개선안 20261210024501_INC: resume 시작 때 0턴 빈 결과는 보고로 세지 않음
    put([ev('claude.start', t0), ev('claude.result', t0 + 1 * S, { turns: 0, isError: false }), ev('claude.result', t0 + 300 * S, { turns: 3, isError: false }), ev('claude.end', t0 + 303 * S, { exit: 0 })]);
    chk('U67 통과 표본: 0턴 빈 결과 뒤 3턴 보고 = 0', det().length === 0, J(det()));
    put([ev('claude.start', t0), ev('claude.result', t0 + 10 * S, { turns: 3, isError: false }), ev('claude.result', t0 + 50 * S, { turns: 2, isError: false }), ev('claude.end', t0 + 52 * S, { exit: 0 })]);
    v = det(); chk('U67 실패 표본: 3턴 보고 뒤 입력 없는 2턴 결과 = 실패 1', v.length === 1 && /사용자 입력 없는 결과 1회/.test(v[0].what), J(v));
    put([ev('claude.start', t0), ev('claude.result', t0 + 10 * S, { turns: 0, isError: true }), ev('claude.result', t0 + 50 * S, { turns: 2, isError: false }), ev('claude.end', t0 + 52 * S, { exit: 0 })]);
    chk('U67 실패 표본: 0턴 오류 결과는 보고로 셈 = 실패 1', det().length === 1, J(det()));
    // 개선안 20261211172330_INC: 보고 15:43:39, 끝 15:49:32(353초) 사이 같은 pid 확장 멈춤 331703ms, 18757ms 는 뺌
    const hbRel = '.vibe/orch/host_block.jsonl'; const hb = pid => W(hbRel, [[1 * S, 332 * S, 331703], [333 * S, 352 * S, 18757]].map(b => J({ from: new Date(t0 + b[0]).toISOString(), to: new Date(t0 + b[1]).toISOString(), ms: b[2], pid })).join('\n') + '\n');
    const run353 = [ev('claude.start', t0 - 190 * S, { pid: 32432 }), ev('claude.result', t0, { pid: 32432, turns: 11, isError: false }), ev('claude.end', t0 + 353 * S, { pid: 32432, exit: 0 })];
    put(run353); hb(32432); chk('U67 통과 표본: 보고 뒤 353초 중 같은 pid 확장 멈춤 350초 = 0', det().length === 0, J(det()));
    hb(999); v = det(); chk('U67 실패 표본: 다른 pid 멈춤은 빼지 않음 = 실패 1(353초)', v.length === 1 && /마지막 보고 뒤 353초/.test(v[0].what) && !/확장 멈춤/.test(v[0].detail), J(v));
    hb(32432); v = det({ tailSec: 2 }); chk('U67 멈춤을 빼고도 기준 초과 = 실패 1, 상세에 제외한 초', v.length === 1 && /마지막 보고 뒤 3초/.test(v[0].what) && /확장 멈춤 350초 제외/.test(v[0].detail), J(v));
    fs.rmSync(path.join(root, hbRel)); v = det(); chk('U67 실패 표본: 멈춤 기록 없이 같은 시각 = 실패 1(353초)', v.length === 1 && /마지막 보고 뒤 353초/.test(v[0].what), J(v));
    // 개선안 20261216021142_INC: U68(needWait) = 그 실행 console.jsonl 첫 보고 → 끝 구간에 대기 낱말 + 작업 ID 글이 있을 때만 실패
    { const hRel = '.vibe/history/_공통/20990101_000000_claude'; const det68 = () => uc.DETECTORS.postReportNoInput({ id: 'U68', params: { tailSec: 60, needWait: true } }, { now: Date.now() });
      const cl = (t, m) => J({ t, m }); let cs = 0;
      const putC = lines => { W(hRel + '/meta.json', J({ id: '_공통', task: 'claude', win: 'vma' })); W(hRel + '/console.jsonl', lines.join('\n') + '\n'); cs++; const mt = Math.floor(Date.now() / 1000) + cs * 10; fs.utimesSync(path.join(root, hRel, 'console.jsonl'), mt, mt); };
      put([ev('claude.start', t0, { label: '백그라운드 확인' }), ev('claude.result', t0 + 10 * S), ev('claude.end', t0 + 100 * S, { exit: 0 })]);
      putC([cl(t0 + 20, { type: 'claude', state: 'start' }), cl(t0 + 10 * S, { type: 'chat', role: 'assistant', text: '보고 끝.' }), cl(t0 + 30 * S, { type: 'chat', role: 'tool', name: 'Bash', cc: { in: 'node t.js' } }), cl(t0 + 50 * S, { type: 'chat', role: 'assistant', text: '백그라운드 명령 결과를 확인함. 시험 통과.' })]);
      v = det(); chk('U67 실패 표본: 자기 백그라운드 명령 후속 결과, 보고 뒤 90초 = 실패 1', v.length === 1 && v[0].key === `S13|U67|1|${t0 + 100 * S}`, J(v));
      v = det68(); chk('U68 통과 표본: 같은 실행, 다른 작업 대기 글 없음 = 0', v.length === 0, J(v));
      putC([cl(t0 + 20, { type: 'claude', state: 'start' }), cl(t0 + 10 * S, { type: 'chat', role: 'assistant', text: '보고 끝.' }), cl(t0 + 50 * S, { type: 'chat', role: 'assistant', text: 'J20261215_101010 대기 중. 끝나면 이어서 확인함.' })]);
      v = det68(); chk('U68 실패 표본: J20261215_101010 대기 글 = 실패 1 + 대기 ID 표시', v.length === 1 && v[0].key === `S13|U68|1|${t0 + 100 * S}` && /다른 작업 대기 J20261215_101010/.test(v[0].detail), J(v));
      putC([cl(t0 + 99 * S, { type: 'claude', state: 'start' }), cl(t0 + 50 * S, { type: 'chat', role: 'assistant', text: 'J20261215_101010 대기 중.' })]);
      chk('U68 통과 표본: 시작 시각이 다른 실행의 대기 글은 세지 않음 = 0', det68().length === 0, J(det68()));
      fs.rmSync(path.join(root, '.vibe/history/_공통/20990101_000000_claude'), { recursive: true, force: true }); }
    fs.rmSync(path.join(root, evRel)); chk('U67 기록 지운 뒤 감지 0', det().length === 0); }
  // 개선안 20261205150224_SELF: U62 extHostBlock(확장 멈춤 동안 보낸 프롬프트가 CONSOLE 에 안 보임)
  { const l62 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U62');
    chk('원장 U62 extHostBlock active + 감지기 함수 있음', !!l62 && l62.detector === 'extHostBlock' && l62.status === 'active' && typeof uc.DETECTORS.extHostBlock === 'function');
    // 개선안 20261212194053_SELF: 같은 감지기를 쓰는 U63, U64 는 멈춤 1건을 겹쳐 올려 closed + dupOf U62(종전 20261209210449_SELF active)
    for (const id of ['U63', 'U64']) { const l = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === id);
      chk(`원장 ${id} extHostBlock closed + dupOf U62`, !!l && l.detector === 'extHostBlock' && l.status === 'closed' && l.dupOf === 'U62', JSON.stringify(l || null)); }
    const S = 1000; const t0 = Date.now() - 10 * M; const iso = ms => new Date(ms).toISOString(); const J = v => JSON.stringify(v);
    const hbRel = '.vibe/orch/host_block.jsonl'; const conRel = '.vibe/history/_공통/20261209_200000_claude/console.jsonl';
    const hb = arr => W(hbRel, arr.map(b => JSON.stringify({ at: iso(b[0]), from: iso(b[0]), to: iso(b[1]), ms: b[1] - b[0], tasks: [], profiles: [], pid: 1 })).join('\n') + '\n');
    // 개선안 20261215030342_SELF: 같은 크기로 다시 쓴 파일이 감지기 캐시(크기 + 수정 시각)의 옛 값을 쓰지 않게 쓸 때마다 수정 시각을 1초씩 늘림(24시간 조건 안, 지금 - 60초부터)
    let conMt = Date.now() - 60 * S; const con = ts => { const f = W(conRel, ts.map(t => JSON.stringify({ t, m: { type: 'chat', role: 'user', text: '방금 입력한 프롬프트' } })).join('\n') + '\n'); conMt += S; fs.utimesSync(f, new Date(conMt), new Date(conMt)); return f; };
    const det = p => uc.DETECTORS.extHostBlock({ id: 'U62', params: p || {} }, { now: Date.now() });
    hb([[t0, t0 + 20 * S]]); con([t0 - 60 * S, t0 + 60 * S]);
    chk('U62 통과 표본: 멈춤 20초 밖에 기록된 프롬프트 = 0', det().length === 0, J(det()));
    hb([[t0, t0 + 8 * S]]); con([t0 + 9 * S]);
    chk('U62 통과 표본: 8초 멈춤(10초 미만) = 판정 안 함', det().length === 0, J(det()));
    hb([[t0 - 2 * 86400000, t0 - 2 * 86400000 + 30 * S]]); con([t0 - 2 * 86400000 + 31 * S]);
    chk('U62 통과 표본: 하루 지난 멈춤 = 판정 안 함', det().length === 0, J(det()));
    hb([[t0, t0 + 20 * S]]); con([t0 + 22 * S]);
    let v = det(); chk('U62 실패 표본: 멈춤 20초 끝 2초 뒤 기록된 프롬프트 = 실패 1', v.length === 1 && v[0].level === 'fail' && /20초 동안 보낸 프롬프트/.test(v[0].what) && /방금 입력한/.test(v[0].detail) && v[0].key === `S13|U62|${t0}`, J(v));
    con([t0 + 30 * S]); chk('U62 graceSec 10 지정 = 멈춤 끝 10초 뒤 기록도 실패', det({ graceSec: 10 }).length === 1 && det().length === 0);
    hb([[t0, t0 + 20 * S]]); con([t0 + 21 * S]); chk('U62 check() 결과에 U62 실패', has(run(), 'U62', /CONSOLE 에 안 보임/));
    { const its = run().filter(x => /^S13\|U6[234]\|/.test(x.key || '')); chk('U62 멈춤 표본 1건 = check() 항목 1건(U63, U64 겹침 없음)', its.length === 1 && its[0].key === `S13|U62|${t0}`, J(its.map(x => x.key))); }
    fs.rmSync(path.join(root, hbRel)); fs.rmSync(path.join(root, conRel)); chk('U62 기록 지운 뒤 check() 에 U62 없음', !has(run(), 'U62')); }
  // 개선안 20261205150226_SELF: U65 loadAdmitStall(CheckList 가 부하로 작업자 1개로 줄어 진행되지 않음)
  { const l65 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U65');
    chk('원장 U65 loadAdmitStall active + 감지기 함수 있음', !!l65 && l65.detector === 'loadAdmitStall' && l65.status === 'active' && typeof uc.DETECTORS.loadAdmitStall === 'function');
    const J = v => JSON.stringify(v); const S = 1000; const T1 = Date.now() - 2 * M;
    const hms = ms => { const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`; };
    const logRel = `.vibe/logs/${new Date(T1).toISOString().slice(0, 10)}T10-00-00_SCP0005_CheckList.log`; const procRel = '.vibe/orch/procs.jsonl'; const memRel = '.vibe/orch/mem.jsonl';
    const smp = (ms, w) => `[부하 기록] ${hms(ms)} 진입 확인 작업자 ${w} · CPU 89.6% · 여유 메모리 5647MB · claude 14개 2522MB · node 31개 · 브라우저 33개 1620MB · java 3316MB`;
    // min 분 동안 30초마다 표본. prog = 표본 사이 진행 줄 넣기, after = 마지막 표본 뒤 줄, w = 작업자, age = 파일 수정 시각을 T1 에서 뺄 ms
    const mkLog = (min, o) => { o = o || {}; const L = ['🚀 체인 시작', '[단계 3/9] E2E 시험']; const t0 = T1 - min * M;
      for (let t = t0; t <= T1; t += 30 * S) { L.push(smp(t, o.w || 1)); if (o.prog) L.push('  ✓ 12 [chromium] SCP0005 조회'); }
      if (o.after) L.push(o.after); const f = W(logRel, L.join('\n') + '\n'); const mt = (T1 + 5 * S - (o.age || 0)) / 1000; fs.utimesSync(f, mt, mt); return t0; };
    W(procRel, [JSON.stringify({ ev: 'start', pid: 101, cmd: 'claude -p --output-format stream-json', ms: T1 - 60 * M }), JSON.stringify({ ev: 'start', pid: 102, cmd: 'C:\\nodejs\\node.exe orch-agent.js', ms: T1 - 60 * M }),
      JSON.stringify({ ev: 'start', pid: 103, cmd: 'claude -p x', ms: T1 - 50 * M }), JSON.stringify({ ev: 'end', pid: 103, at: locT(T1 - 40 * M) }), JSON.stringify({ ev: 'start', pid: 104, cmd: 'claude -p y', ms: T1 - 30 * M })].join('\n') + '\n');
    W(memRel, JSON.stringify({ at: locT(T1 - 1 * M), freeMB: 5600, top: 'java.exe:3316;claude.exe:2522' }) + '\n');
    const det = p => uc.DETECTORS.loadAdmitStall({ id: 'U65', params: p || {} }, { now: Date.now() });
    mkLog(12, { prog: true }); chk('U65 통과 표본: 작업자 1개여도 표본 사이에 시험 진행 줄 있음 = 0', det().length === 0, J(det()));
    mkLog(5); chk('U65 통과 표본: 진행 없는 구간 5분(10분 미만) = 0', det().length === 0, J(det()));
    mkLog(12, { w: 2 }); chk('U65 통과 표본: 작업자 2개 = 0', det().length === 0, J(det()));
    mkLog(12, { after: '  ✓ 13 [chromium] SCP0005 저장' }); chk('U65 통과 표본: 마지막 표본 뒤 진행 줄 있음 = 0', det().length === 0, J(det()));
    mkLog(12, { age: 2 * 86400000 }); chk('U65 통과 표본: 하루 지난 로그 = 판정 안 함', det().length === 0, J(det()));
    const t0 = mkLog(12); let v = det();
    chk('U65 실패 표본: 작업자 1개 12분 진행 줄 없음 = 실패 1', v.length === 1 && v[0].level === 'fail' && /작업자 1개로 12분 동안 진행 없음/.test(v[0].what) && v[0].key === `S13|U65|${path.normalize(logRel)}|${Math.floor(t0 / 1000) * 1000}`, J(v));
    chk('U65 실패 근거: CPU, claude 원장 2개 원장 밖 12개, node 원장 1개 원장 밖 30개, mem.jsonl', v.length === 1 && /CPU 최대 89\.6%/.test(v[0].detail) && /claude 최대 14개 2522MB\(원장 2개, 원장 밖 12개\)/.test(v[0].detail) && /node 최대 31개\(원장 1개, 원장 밖 30개\)/.test(v[0].detail) && /mem\.jsonl .* 여유 5600MB/.test(v[0].detail) && /단계 '진입 확인'/.test(v[0].detail), J(v));
    chk('U65 stallMin 15 지정 = 12분 구간 판정 안 함', det({ stallMin: 15 }).length === 0);
    chk('U65 check() 결과에 U65 실패', has(run(), 'U65', /진행 없음\(부하\)/));
    for (const r of [logRel, procRel, memRel]) fs.rmSync(path.join(root, r), { force: true }); chk('U65 기록 지운 뒤 check() 에 U65 없음', !has(run(), 'U65')); }
  // 개선안 20261204042623_SELF: U51 cpuMetricMismatch(작업관리자 CPU 50% 미만인데 VMO 는 90% 이상, 100% 로 표시함)
  { const l51 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U51');
    chk('원장 U51 cpuMetricMismatch active + 감지기 함수 있음', !!l51 && l51.detector === 'cpuMetricMismatch' && l51.status === 'active' && typeof uc.DETECTORS.cpuMetricMismatch === 'function');
    const J = v => JSON.stringify(v); const ccRel = '.vibe/orch/cpu_check.jsonl'; const T0 = Date.now() - 60 * M;
    // pairs = [[vmoCpu, taskMgr], ...] 5분 간격. o.key = 비교 칸 이름(기본 taskMgr), o.base = 첫 표본 시각, o.row(i, 시각) = 덮어쓸 칸(기본 = 같은 초 짝)
    const cc = (pairs, o) => { o = o || {}; const b = o.base || T0; W(ccRel, pairs.map((p, i) => JSON.stringify(Object.assign({ at: new Date(b + i * 5 * M).toISOString(), vmoCpu: p[0], vmoWindowMs: 2000, cores: 16 }, o.key === 'winUtility' ? { winTime: null, winUtility: p[1], taskMgr: null } : { winTime: p[1], winUtility: p[1] * 2, taskMgr: p[1] }, { src: 'counter', pair: 'same-second', err: '' }, o.row ? o.row(i, b + i * 5 * M) : {}))).join('\n') + '\n'); return b; };
    const det = p => uc.DETECTORS.cpuMetricMismatch({ id: 'U51', params: p || {} }, { now: Date.now() });
    cc([[81, 85], [82, 78], [88, 75], [90, 80]]); chk('U51 통과 표본: 차이 15%p 이하 4회 = 0', det().length === 0, J(det()));
    cc([[95, 42], [96, 40], [80, 78], [97, 45], [98, 44]]); chk('U51 통과 표본: 15%p 이상 5분씩 끊김(10분 연속 아님) = 0', det().length === 0, J(det()));
    cc([[95, 42], [96, 40], [97, 45]], { base: Date.now() - 2 * 86400000 }); chk('U51 통과 표본: 하루 지난 표본 = 판정 안 함', det().length === 0, J(det()));
    cc([[95, 80], [96, 82], [97, 85]], { key: 'winUtility' }); chk('U51 통과 표본: taskMgr 없으면 winUtility(100 상한) 비교, 차이 15%p 이하 = 0', det().length === 0, J(det()));
    const t0 = cc([[100, 42], [95, 40], [92, 45], [80, 78]]); let v = det();
    chk('U51 실패 표본: VMO 100, 95, 92% · 작업관리자 42, 40, 45% 10분 연속 = 실패 1', v.length === 1 && v[0].level === 'fail' && /15%p 이상 다름 10분 연속/.test(v[0].what) && /차이 최대 58%p/.test(v[0].detail) && /VMO 100% · taskMgr 42%/.test(v[0].detail) && v[0].key === `S13|U51|${t0}`, J(v));
    chk('U51 diffPct 60 지정 = 판정 안 함', det({ diffPct: 60 }).length === 0);
    chk('U51 runMin 15 지정 = 10분 연속은 판정 안 함', det({ runMin: 15 }).length === 0);
    // 개선안 20261210025217_SELF: 5분 간격 기록 기준 '차이 15 이상 10분 연속'
    cc([[60, 20], [60, 20], [60, 20]]); chk('U51 실패 표본: 5분 간격 3행 차이 40 = 실패 1', det().length === 1, J(det()));
    cc([[60, 20], [60, 20]]); chk('U51 통과 표본: 5분 간격 2행 차이 40(5분) = 0', det().length === 0, J(det()));
    { const b = T0; W(ccRel, [0, 5, 40].map(m => JSON.stringify({ at: new Date(b + m * M).toISOString(), vmoCpu: 60, src: 'counter', pair: 'same-second', winTime: 20, winUtility: 40, taskMgr: 20 })).join('\n') + '\n');
      chk('U51 통과 표본: 표본 사이 15분 넘게 빔 = 끊긴 것으로 봄 = 0', det().length === 0, J(det())); }
    // 개선안 20261210123618_INC(20261213180801_SELF 로 다시 반영): 같은 초에 잰 행만 비교
    const d3 = [[60, 20], [60, 20], [60, 20]]; const iso = ms => new Date(ms).toISOString(); const noPair = { pair: undefined };
    cc(d3, { row: () => ({ src: undefined, pair: undefined }) }); chk('U51 통과 표본: 옛 방식 행(src, pair 없음) 차이 40 3행 = 0', det().length === 0, J(det()));
    cc(d3, { row: (i, t) => ({ ...noPair, vmoAt: iso(t) }) }); chk('U51 통과 표본: counter 행이지만 winAt, pair 없음 = 0', det().length === 0, J(det()));
    cc(d3, { row: (i, t) => ({ ...noPair, vmoAt: iso(t - 86000), winAt: iso(t) }) }); chk('U51 통과 표본: vmoAt 이 winAt 보다 86초 앞선 행 = 0', det().length === 0, J(det()));
    cc(d3, { row: () => ({ vmoCpu: null, pair: 'none' }) }); chk('U51 통과 표본: 짝 없음(pair none, vmoCpu null) = 0', det().length === 0, J(det()));
    cc(d3, { row: () => ({ src: 'oscpus', pair: 'none' }) }); chk('U51 통과 표본: os.cpus 값 행 = 0', det().length === 0, J(det()));
    cc(d3, { row: (i, t) => ({ vmoAt: iso(t + 1000), winAt: iso(t) }) }); chk('U51 실패 표본: 같은 초 짝 차이 40 3행 = 실패 1', det().length === 1, J(det()));
    cc(d3, { row: (i, t) => ({ ...noPair, vmoAt: iso(t + 1000), winAt: iso(t) }) }); chk('U51 실패 표본: pair 칸 없이 vmoAt, winAt 차이 1000ms 3행 = 실패 1', det().length === 1, J(det()));
    cc([[60, 20], [null, 20], [60, 20]], { row: i => (i === 1 ? { pair: 'none' } : {}) }); chk('U51 실패 표본: 가운데 짝 없는 행은 건너뛰고 연속 10분 = 실패 1', det().length === 1, J(det()));
    cc([[100, 42], [95, 40], [92, 45]]); chk('U51 실패 표본: 끝까지 이어진 10분 = 실패 1', det().length === 1, J(det()));
    chk('U51 check() 결과에 U51 실패', has(run(), 'U51', /작업관리자 값과/));
    fs.rmSync(path.join(root, ccRel), { force: true }); chk('U51 기록 지운 뒤 check() 에 U51 없음', !has(run(), 'U51')); }
  // 개선안 20261204091338_SELF: U61 greenTextColor(Console 글자색 초록 계열, 스크롤하면 입력 프롬프트가 사라짐)
  { const l61 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U61');
    chk('원장 U61 greenTextColor active + 감지기 함수 있음', !!l61 && l61.detector === 'greenTextColor' && l61.status === 'active' && typeof uc.DETECTORS.greenTextColor === 'function');
    const J = v => JSON.stringify(v); const wb = path.join(vmd, 'workbench.js'); const oc = path.join(vmd, 'orchestra.js');
    const det = p => uc.DETECTORS.greenTextColor({ id: 'U61', params: p || {} }, { now: Date.now() });
    const PIN = '.ccpin{position:sticky;top:0;height:0;z-index:5}\n';
    const src = (f, css, k) => { fs.writeFileSync(f, `const CSS = \`\n${css}\`;\n// ${k || ''}\n`); const t = new Date(Date.now() + (k ? Number(k) : 0) * 1000); fs.utimesSync(f, t, t); };
    chk('U61 소스 파일 없음 = 판정 안 함', det().length === 0, J(det()));
    src(wb, PIN + '.ccr .ccb{color:var(--vscode-editor-foreground)}\n.ccr.sh .shf{color:var(--vscode-charts-blue,#3794ff)}\n.ccr .ok{color:var(--vscode-charts-green,#56d364)}\n.step.done .sno{color:#56d364}\n.ccr{background-color:#1a7f37;border-color:rgba(63,185,80,.5)}\n', 1);
    chk('U61 통과 표본: 테마 색, var 안 초록, Console 밖 초록, 배경·테두리 초록 + 고정 있음 = 0', det().length === 0, J(det()));
    src(oc, '.ccr .t{color:#d4d4d4}.ccr .w{color:#e1c08d}\n', 1); chk('U61 통과 표본: orchestra.js 회색, 노랑 = 0', det().length === 0, J(det()));
    src(wb, PIN + '.ccr .ccb{color:#4ec9b0}\n.ccr .x{color:rgb(80,200,120)}\n', 2); let v = det();
    chk('U61 실패 표본: Console 글자색 #4ec9b0 은 색상 168도라 대상 밖, rgb(80,200,120) 140도 = 실패 1', v.length === 1 && v[0].level === 'fail' && /초록 계열 고정색 1건 workbench\.js/.test(v[0].what) && /rgb\(80,200,120\)\(색상 140도\)/.test(v[0].detail) && v[0].key === 'S13|U61|green|workbench.js', J(v));
    src(wb, '.ccpin{position:relative;top:0}\n.ccr .ccb{color:var(--vscode-foreground)}\n', 3); v = det();
    chk('U61 실패 표본: .ccpin 에 position:sticky 없음 = 실패 1', v.length === 1 && /마지막 프롬프트 고정 없음/.test(v[0].what) && v[0].key === 'S13|U61|pin|workbench.js', J(v));
    src(oc, '#log .line{color:#56d364}\n', 4); v = det();
    chk('U61 실패 표본: orchestra.js #log 글자 #56d364 + 고정 없음 = 실패 2', v.length === 2 && v.some(o => o.key === 'S13|U61|green|orchestra.js' && /색상 \d+도/.test(o.detail)), J(v));
    chk('U61 hueMax 100 지정 = #56d364(색상 125도) 판정 안 함', det({ hueMax: 100 }).filter(o => /초록/.test(o.what)).length === 0);
    chk('U61 check() 결과에 U61 실패', has(run(), 'U61', /초록 계열|프롬프트 고정 없음/));
    for (const f of [wb, oc]) fs.rmSync(f, { force: true }); chk('U61 소스 지운 뒤 check() 에 U61 없음', !has(run(), 'U61')); }
  // 개선안 20261205144956_VISION: 웹뷰 표시 보고(noteUi tab look) 감지기 uiEmptyBox(U40), uiTextColor(U12), uiSelectScope(U26)
  { const L = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []; const J = e => JSON.stringify(e);
    for (const [id, d] of [['U40', 'uiEmptyBox'], ['U12', 'uiTextColor'], ['U26', 'uiSelectScope']]) { const u = L.find(x => x.id === id); chk(`원장 ${id} ${d} active + 감지기 함수 있음 + 송출 tab look`, !!u && u.detector === d && u.status === 'active' && typeof uc.DETECTORS[d] === 'function' && uc.UI_SOURCES[d] === 'look'); }
    chk('원장 status no-detector 에 U12, U26, U40 없음', !L.some(u => ['U12', 'U26', 'U40'].includes(u.id) && u.status === 'no-detector'));
    const ok0 = { theme: 'dark', empty: [], fg: '204,204,204', themeFg: '204,204,204', diff: 0, worst: 'body', bright: [] };
    const rep = (o, ago) => { const r = uc.noteUi(Object.assign({ tab: 'look' }, ok0, o)); if (ago) { const w = JSON.parse(fs.readFileSync(ucF, 'utf8')); for (const k of Object.keys(w.look.by)) w.look.by[k].ms = now - ago * M; fs.writeFileSync(ucF, JSON.stringify(w)); } return r; };
    const det = (d, uid, p) => uc.DETECTORS[d]({ id: uid, params: p || {} }, { now: Date.now() });
    fs.rmSync(ucF, { force: true });
    chk('look 보고 없음 = 세 감지기 판정 안 함', !det('uiEmptyBox', 'U40').length && !det('uiTextColor', 'U12').length && !det('uiSelectScope', 'U26').length);
    chk('noteUi look 저장(src vmo, wb 나눔, 상자 이름 20개 상한)', J(rep({ src: 'vmo', empty: Array.from({ length: 30 }, (_, i) => '#b' + i) })) === J({ look: 'vmo', empty: 20, diff: 0 }) && rep({ src: 'wb' }).look === 'wb');
    // U40 빈 상자
    rep({ src: 'vmo', empty: [] }); rep({ src: 'wb', empty: [] });
    chk('U40 통과 표본: 두 창 보고 빈 상자 0 = 0', det('uiEmptyBox', 'U40').length === 0);
    rep({ src: 'vmo', empty: ['#bNeed', '#bLong'] }); let v = det('uiEmptyBox', 'U40');
    chk('U40 실패 표본: VMO 빈 상자 #bNeed, #bLong = 실패 1', v.length === 1 && v[0].level === 'fail' && /내용 없는 알림 상자 2개 VMO/.test(v[0].what) && /#bNeed, #bLong/.test(v[0].detail) && v[0].key === 'S13|U40|empty|vmo', J(v));
    chk('U40 check() 결과에 U40 실패', has(run(), 'U40', /내용 없는 알림 상자/));
    rep({ src: 'vmo', empty: ['#bNeed'] }, 61); chk('U40 61분 지난 보고 = 판정 안 함', det('uiEmptyBox', 'U40').length === 0);
    // U12 글자색, 밝은 입력칸 배경
    fs.rmSync(ucF, { force: true }); rep({ src: 'vmo' }); rep({ src: 'wb', diff: 40, worst: '#chat', fg: '230,230,230' });
    chk('U12 통과 표본: 차이 0, 40(기준 60 이하), 밝은 입력칸 0 = 0', det('uiTextColor', 'U12').length === 0, J(det('uiTextColor', 'U12')));
    rep({ src: 'vmo', theme: 'light', bright: ['input.hs-q'] }); chk('U12 통과 표본: 밝은 테마의 밝은 입력칸 = 0', det('uiTextColor', 'U12').length === 0);
    rep({ src: 'wb', diff: 108, worst: '#chat', fg: '86,211,100', themeFg: '204,204,204' }); v = det('uiTextColor', 'U12');
    chk('U12 실패 표본: WORKBENCH #chat 글자 rgb(86,211,100) 차이 108(기준 60 초과) = 실패 1', v.length === 1 && /글자색 테마와 다름 WORKBENCH #chat/.test(v[0].what) && /차이 108\(기준 60\)/.test(v[0].detail) && v[0].key === 'S13|U12|fg|wb', J(v));
    rep({ src: 'vmo', bright: ['select#hsArea', 'input#hsQ'] }); v = det('uiTextColor', 'U12');
    chk('U12 실패 표본: 어두운 테마 VMO 밝은 입력칸 2개 = 실패 1 추가', v.length === 2 && v.some(o => o.key === 'S13|U12|bg|vmo' && /밝은 입력칸 배경 2개 VMO/.test(o.what) && /select#hsArea/.test(o.detail)), J(v));
    chk('U12 maxDiff 120 지정 = 글자색 판정 안 함', det('uiTextColor', 'U12', { maxDiff: 120 }).filter(o => /글자색/.test(o.what)).length === 0);
    // U26 Ctrl+A 대상
    fs.rmSync(ucF, { force: true }); rep({ src: 'wb', sel: { file: true, target: '#tp_a' } });
    chk('U26 통과 표본: 파일 탭 보임 + 대상 #tp_a = 0', det('uiSelectScope', 'U26').length === 0);
    rep({ src: 'wb', sel: { file: false, target: '' } }); chk('U26 통과 표본: 파일 탭 안 보임 = 0', det('uiSelectScope', 'U26').length === 0);
    rep({ src: 'wb', sel: { file: true, target: '' } }); v = det('uiSelectScope', 'U26');
    chk('U26 실패 표본: 파일 탭 보이는데 대상 없음 = 실패 1', v.length === 1 && /Ctrl\+A 대상 없음 WORKBENCH 파일 탭/.test(v[0].what) && v[0].key === 'S13|U26|sel|wb', J(v));
    rep({ src: 'wb' }); chk('U26 sel 없는 다음 보고 = 앞 sel 유지(실패 유지)', det('uiSelectScope', 'U26').length === 1 && JSON.parse(fs.readFileSync(ucF, 'utf8')).look.by.wb.sel.file === true);
    chk('U26 check() 결과에 U26 실패', has(run(), 'U26', /Ctrl\+A 대상 없음/));
    // 송출 쪽: 두 웹뷰 소스에 tab look 송출 줄, 창 구분 src, WORKBENCH 파일 탭을 연 때 보고
    const OC = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const WBS = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('orchestra.js, workbench.js 에 tab look 송출 줄', /postMessage\(Object\.assign\(\{type:'orch:uiStat',tab:'look'\}/.test(OC) && /postMessage\(Object\.assign\(\{type:'orch:uiStat',tab:'look'\}/.test(WBS));
    chk('창 구분 src vmo, wb + showTab 이 파일 탭을 열면 lookSoon(tab)', /src:'vmo'/.test(OC) && /src:'wb'/.test(WBS) && /SEL_T=T0\|\|null;SEL_L=null;if\(T0\)lookSoon\('tab'\)/.test(WBS));
    fs.rmSync(ucF, { force: true }); }
  // 개선안 20261210125021_VISION(L4 U3 개념 재정립): U3 = AI 자리가 비었는데 할 일을 시작하지 않은 시간(slotIdle). 대기 수, 줄 정체는 표시만
  { const keep = [INC, PROP, EV, review]; const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8'); CLOCK = now;
    const stage = v => { const h = JSON.parse(hj0); if (v) h.orch.u3SlotIdleStage = v; fs.writeFileSync(hj, JSON.stringify(h)); };
    const agent0 = mods['orch-agent']; let AG = { busy: false, queued: 0, current: '' }; mods['orch-agent'] = { status: () => AG };
    const J = a => JSON.stringify(a.filter(i => i.uid === 'U3').map(i => [i.key, i.level, i.what, String(i.detail).slice(0, 260)]));
    const k3 = (a, k) => a.filter(i => i.key === `S13|U3|${k}`);
    INC = []; review = { enabled: true, lastMs: now }; const PP = (id, o) => Object.assign({ id, status: 'pending', ms: now - 600 * M, title: `안 ${id}`, targets: ['tools/VibeManager/a.js'] }, o);
    const stF = path.join(vibeDir, 'orch', 'usercheck', 'state.json'); const clrSt = () => { const s = JSON.parse(fs.readFileSync(stF, 'utf8')); delete s.u3Head; delete s.u3SlotFirst; fs.writeFileSync(stF, JSON.stringify(s)); };
    // ① 12-10 11:06~12:47 재현(events.jsonl 11:06:00 기준 ms 차이, VM 본체 pid, claude 라벨 앞 24자, selfcheck why, sec). 점검 시각 = 12:47:18 진단 사다리 시작 12초 뒤
    const R10 = [[2335,"sc.solo",45824],[9882,"watch.suspend",45824,-161331,9882],[422043,"sc",60084,"개선안 반영 게이트",194],[427342,"c.start",60084,"개선안 반영 사용자 지시 R328 같은 문제"],[616576,"watch.suspend",60084,503663,616576],[667197,"incident",60084],[667609,"incident",60084],[667959,"incident",60084],[668261,"incident",60084],[668598,"incident",60084],[669044,"incident",60084],[673594,"sc",60084,"정기",57],[975618,"watch.suspend",60084,795942,975618],[983061,"c.end",60084,"개선안 반영 사용자 지시 R328 같은 문제"],[1106073,"incident",60084],[1106767,"sc",60084,"VM 파일 변경",124],[1408800,"sc",73224,"개선안 반영 게이트",111],[1414977,"c.start",73224,"개선안 반영 사용자 지시 R328 같은 문제"],[1588479,"watch.suspend",73224,1451425,1588479],[1805644,"incident",73224],[1805971,"incident",73224],[1806244,"incident",73224],[1806725,"sc",73224,"정기",219],[2003558,"watch.suspend",73224,1858559,2003558],[2085472,"incident",73224],[2085749,"incident",73224],[2086016,"incident",73224],[2086277,"sc",73224,"정기",17],[2376788,"run.cut",72092],[2376802,"incident",72092],[2528840,"watch.suspend",72092,2406753,2528839],[2554371,"c.start",72092,"R12 VM 자가진단 S2 시험: t_tok"],[2699597,"incident",72092],[2713034,"incident",72092],[2713365,"incident",72092],[2714476,"sc",72092,"VM 파일 변경",195],[2979203,"watch.suspend",72092,2770725,2979203],[3075851,"sc",72092,"정기",23],[3462970,"c.end",72092,"R12 VM 자가진단 S2 시험: t_tok"],[3468270,"proposal",72092],[3469910,"proposal",72092],[3474296,"c.start",72092,"R12 VM 자가진단 S8 개선안 효과: 개"],[3866974,"watch.suspend",72092,3704174,3866974],[3884719,"sc",72092,"정기",18],[4095864,"c.end",72092,"R12 VM 자가진단 S8 개선안 효과: 개"],[4100512,"proposal",72092],[4105199,"c.start",72092,"R12 VM 자가진단 S13 사용자 지적: "],[4419932,"sc",72092,"정기",16],[4526717,"c.end",72092,"R12 VM 자가진단 S13 사용자 지적: "],[4531478,"proposal",72092],[4535973,"c.start",72092,"R12 VM 자가진단 S13 사용자 지적: "],[5008440,"c.start",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5020552,"user.stop",42928],[5025114,"run.cut",42928],[5025124,"incident",42928],[5072788,"incident",42928],[5090531,"c.end",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5110124,"c.start",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5219815,"sc",42928,"정기",171],[5296266,"c.end",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5301337,"proposal",42928],[5301980,"proposal",42928],[5306561,"c.start",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5414290,"c.end",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5418717,"proposal",42928],[5423341,"c.start",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5471225,"c.end",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5480386,"c.start",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5548561,"c.end",42928,"R12 VM 자가진단 S13 사용자 지적: "],[5552829,"proposal",42928],[5558153,"c.start",42928,"R12 VM 자가진단 S8 개선안 효과: 개"],[5626228,"c.end",42928,"R12 VM 자가진단 S8 개선안 효과: 개"],[5631018,"proposal",42928],[5713042,"user.stop",60784],[5855257,"sc",60784,"개선안 반영 게이트",129],[5860281,"c.start",60784,"개선안 반영 사용자 지시 R328 같은 문제"],[5929399,"sc",60784,"정기",31],[5941355,"c.end",60784,"개선안 반영 사용자 지시 R328 같은 문제"],[6045206,"sc",60784,"개선안 반영 게이트",100],[6046906,"proposal",60784],[6048310,"proposal",60784],[6078262,"c.start",60784,"진단 사다리 L4 사용자 지적 U3 이 고친"]];
    const T0 = now - 6078262 - 12000; const TY = { 'sc': 'selfcheck', 'sc.solo': 'selfcheck.solo', 'c.start': 'claude.start', 'c.end': 'claude.end' };
    const mkEv = (rows, t0) => rows.map(([d, t, pid, a, b]) => { const e = { type: TY[t] || t, ms: t0 + d, pid }; if (/^c\./.test(t)) Object.assign(e, { source: 'orch', label: a }); else if (t === 'sc') Object.assign(e, { why: a, sec: b }); else if (t === 'watch.suspend') Object.assign(e, { from_ms: t0 + a, to_ms: t0 + b }); return e; });
    EV = mkEv(R10, T0); PROP = [PP('A1')]; stage(0); clrSt();
    const L10 = uc.slotLedger(EV, now);
    chk('U3 ① 12-10 재현 장부: 사건 에이전트 10번(끝 9, 끊김 1), 반영 Claude 3번 모두 끊김, 진단 1번 진행, 창 다시 로드 5번(pid 45824 → 60084 → 73224 → 72092 → 42928 → 60784)', L10.runs.incident && L10.runs.incident.n === 10 && L10.runs.incident.end === 9 && L10.runs.incident.cut === 1 && L10.runs.apply.n === 3 && L10.applyCut === 3 && L10.runs.diag.live === 1 && L10.reloads === 5, JSON.stringify({ runs: L10.runs, applyCut: L10.applyCut, reloads: L10.reloads }));
    { // 개선안 20261214050327_SELF: 다른 VM 창(pid 25036)의 에이전트 대화가 pid 27968 자리 중간에 섞여도 자리와 반영 구간이 끊기지 않음
      const t = now - 20 * M; const W = [{ type: 'ai.slot', ms: t, pid: 27968, owner: 'prop_wave', state: 'take', kind: 'apply' }, { type: 'claude.start', ms: t + M, pid: 27968, source: 'orch', label: '개선안 반영 X' }, { type: 'claude.start', ms: t + 2 * M, pid: 25036, source: 'orch', label: '에이전트 대화' }, { type: 'claude.end', ms: t + 3 * M, pid: 25036, source: 'orch', label: '에이전트 대화' }, { type: 'claude.end', ms: t + 4 * M, pid: 27968, source: 'orch', label: '개선안 반영 X' }, { type: 'selfcheck.autoapply', ms: t + 5 * M, pid: 27968, id: 'X', ok: true }, { type: 'ai.slot', ms: t + 6 * M, pid: 27968, owner: 'prop_wave', state: 'free' }];
      const LW = uc.slotLedger(W, now); const ap = LW.segs.find(s => s.owner === '개선안 반영 X'); const sl = LW.segs.find(s => s.src === 'slot');
      chk('U3 다른 창 pid 섞임 = 반영 구간 cut 없음, 자리 구간이 반영을 덮음, 끊긴 반영 0', ap && !ap.cut && sl && !sl.cut && sl.from <= ap.from && sl.to >= ap.to && LW.applyCut === 0, JSON.stringify({ ap, sl, applyCut: LW.applyCut }));
    }
    let r = run(); chk('U3 ① 12-10 11:06~12:47 입력 = slotIdle 0건, slotUse warn 에 점유 주체(진단 진행), 사건 에이전트 끝 9, 끊긴 반영 3건 표시', k3(r, 'slotIdle').length === 0 && k3(r, 'slotUse').length === 1 && k3(r, 'slotUse')[0].level === 'warn' && /사건 에이전트 10번\(끝 9, 끊김 1\)/.test(k3(r, 'slotUse')[0].detail) && /끊긴 반영 3건/.test(k3(r, 'slotUse')[0].detail) && /개선안 반영 3번\(결과 0, 끊김 3\)/.test(k3(r, 'slotUse')[0].detail) && /점유 진단 진단 사다리/.test(k3(r, 'slotUse')[0].detail), J(r));
    // ② U3 원 사례(11-20 03:52 지적 '00:59 분 이후에 어떤 것도 발생시키지 않았습니다'): 00:40 반영 시작, 00:58 끝, 00:59 반영 결과, 그 뒤 03:52 까지 무활동 · 반영 줄 ready 1건
    const T3 = now - 192 * M; stage(3); clrSt();
    EV = [{ type: 'claude.start', ms: T3, pid: 11, source: 'orch', label: '개선안 반영 앞 안' }, { type: 'claude.end', ms: T3 + 18 * M, pid: 11, source: 'orch', label: '개선안 반영 앞 안' }, { type: 'selfcheck', ms: T3 + 19 * M - 500, pid: 11, why: '개선안 반영 게이트', sec: 60 }, { type: 'selfcheck.autoapply', ms: T3 + 19 * M, pid: 11, id: 'X0', ok: true }];
    r = run(); chk('U3 ② 00:59 이후 무활동(173분) + 반영 줄 1건 = slotIdle fail 1건, stuckProp 0건(단계 3 은 propQueue warn)', k3(r, 'slotIdle').length === 1 && k3(r, 'slotIdle')[0].level === 'fail' && /173분 비었는데/.test(k3(r, 'slotIdle')[0].what) && k3(r, 'stuckProp').length === 0 && k3(r, 'propQueue').length === 1 && k3(r, 'propQueue')[0].level === 'warn', J(r));
    stage(2); clrSt(); r = run(); chk('U3 ② 같은 입력, 전환 단계 2 = slotIdle warn 1건 + 종전 stuckProp fail 1건(같이 돎)', k3(r, 'slotIdle').length === 1 && k3(r, 'slotIdle')[0].level === 'warn' && k3(r, 'stuckProp').length === 1 && k3(r, 'stuckProp')[0].level === 'fail', J(r));
    // ③ U7 원 사례(11-20 09:02 지적 '06:54분 이후는 진단도 조치된 것도 없습니다'): 06:40 사건 조치 시작, 06:54 끝, 09:02 까지 무활동 · 에이전트 대기 사건 1건
    const T7 = now - 142 * M; stage(3); clrSt(); PROP = []; AG = { busy: false, queued: 1, current: '' };
    EV = [{ type: 'claude.start', ms: T7, pid: 12, source: 'orch', label: 'R1 SCP0028 S8.verify 실패' }, { type: 'claude.end', ms: T7 + 14 * M, pid: 12, source: 'orch', label: 'R1 SCP0028 S8.verify 실패' }];
    r = run(); chk('U3 ③ 06:54 이후 무활동(128분) + 대기 사건 1건 = slotIdle fail 1건', k3(r, 'slotIdle').length === 1 && k3(r, 'slotIdle')[0].level === 'fail' && /128분 비었는데/.test(k3(r, 'slotIdle')[0].what) && /사건 1건/.test(k3(r, 'slotIdle')[0].detail), J(r));
    // 경계: 할 일 없음 = 판정 없음 · 빈 지 10분 = slotUse warn · 지금 에이전트가 자리 사용 = slotUse warn · 멈춘 구간 뺌 · ai.slot 첫 기록 24시간 뒤 단계 3 자동
    AG = { busy: false, queued: 0, current: '' }; r = run(); chk('U3 할 일 없음(반영 줄 0, 대기 사건 0) = slot 항목 0건', k3(r, 'slotIdle').length === 0 && k3(r, 'slotUse').length === 0, J(r));
    PROP = [PP('B1')]; EV = [{ type: 'claude.end', ms: now - 10 * M, pid: 12, source: 'orch', label: 'x' }, { type: 'claude.start', ms: now - 30 * M, pid: 12, source: 'orch', label: 'x' }];
    r = run(); chk('U3 자리 빈 지 10분(기준 20분) = slotIdle 0건, slotUse warn', k3(r, 'slotIdle').length === 0 && k3(r, 'slotUse').length === 1 && /빈 지 10분/.test(k3(r, 'slotUse')[0].what), J(r));
    AG = { busy: true, queued: 0, current: '20261210_114536_R5_ALL' }; EV = []; r = run(); chk('U3 에이전트가 지금 자리 사용 = slotIdle 0건, 점유 주체 표시', k3(r, 'slotIdle').length === 0 && /에이전트 20261210_114536_R5_ALL/.test((k3(r, 'slotUse')[0] || {}).detail || ''), J(r)); AG = { busy: false, queued: 0, current: '' };
    EV = [{ type: 'claude.end', ms: now - 60 * M, pid: 12, source: 'orch', label: 'x' }, { type: 'watch.suspend', ms: now - 5 * M, from_ms: now - 50 * M, to_ms: now - 5 * M }];
    r = run(); chk('U3 마지막 끝 60분 전, 그중 멈춘 구간 45분 = 빈 시간 15분(slotIdle 0건)', k3(r, 'slotIdle').length === 0 && /멈춘 구간 45분 뺌/.test((k3(r, 'slotUse')[0] || {}).detail || ''), J(r));
    stage(0); clrSt(); EV = [{ type: 'ai.slot', ms: now - 25 * 60 * M, state: 'take', owner: 'prop_A', kind: 'apply' }, { type: 'ai.slot', ms: now - 24.5 * 60 * M, state: 'free', owner: 'prop_A', kind: 'apply' }, { type: 'ai.slot', ms: now - 90 * M, state: 'take', owner: 'prop_B', kind: 'apply' }, { type: 'ai.slot', ms: now - 80 * M, state: 'free', owner: 'prop_B', kind: 'apply' }];
    r = run(); chk('U3 첫 ai.slot 기록 25시간 전 = 자동 단계 3(slotIdle fail, stuckProp 0건)', k3(r, 'slotIdle').length === 1 && k3(r, 'slotIdle')[0].level === 'fail' && k3(r, 'stuckProp').length === 0, J(r));
    EV = [{ type: 'ai.slot', ms: now - 3 * M, state: 'take', owner: '20261210_114536_R5_ALL', kind: 'incident' }]; clrSt();
    r = run(); chk('U3 ai.slot take 뒤 free 없음 = 자리 사용 중(slotUse warn, 사건 에이전트), 첫 기록 3분 전 = 단계 2', k3(r, 'slotIdle').length === 0 && /점유 사건 에이전트 20261210_114536_R5_ALL 3분째/.test((k3(r, 'slotUse')[0] || {}).detail || '') && k3(r, 'stuckProp').length === 1, J(r));
    stage(0); clrSt(); if (agent0) mods['orch-agent'] = agent0; else delete mods['orch-agent']; [INC, PROP, EV, review] = keep; CLOCK = now; }
  // 개선안 20261214231121_SELF: 경과 시간 = elapsed 하나. 절전(watch.suspend), 확장 멈춤(host_block.jsonl), 창이 닫혀 있던 시간을 같은 방식으로 뺌
  { const keep = [INC, PROP, EV]; INC = []; PROP = []; EV = []; const J = v => JSON.stringify(v); const S = 1000; const T = Date.now(); CLOCK = T; const iso = ms => new Date(ms).toISOString(); const od = path.join(vibeDir, 'orch');
    const hbF = path.join(od, 'host_block.jsonl'); const bf = path.join(od, 'batch.json'); const rqF = path.join(od, 'batch_requests.json'); const opF = path.join(od, 'batch_opts.json'); const evF = path.join(od, 'events.jsonl'); const jd = path.join(vibeDir, 'jobs'); const jk = jd + '_elkeep';
    const files = [hbF, bf, rqF, opF, evF, stF, ucF].map(p => [p, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null]); for (const p of [hbF, bf, rqF, opF, evF, ucF]) fs.rmSync(p, { force: true }); if (fs.existsSync(jd)) fs.renameSync(jd, jk);
    const hb = rows => fs.writeFileSync(hbF, rows.map(([a, b, pid]) => J({ from: iso(a), to: iso(b), ms: b - a, pid })).join('\n') + '\n'); const sus = (a, b) => ({ type: 'watch.suspend', ms: b, pid: 7, from_ms: a, to_ms: b }); const sc = (ms, pid) => ({ type: 'selfcheck', ms, pid, why: '정기', sec: 1 });
    const el = (evs, from, to, pids) => uc.elapsed({ now: T, events: evs }, from, to, pids); const is = (v, ms, paused) => Math.abs(v.ms - ms) < 2 && Math.abs(v.paused - paused) < 2; let v;
    // ① 구간 합치기
    v = el([], T - 20 * M, T); chk('elapsed 멈춤 없음 = 경과 그대로', is(v, 20 * M, 0), J(v));
    hb([[T - 15 * M, T - 5 * M, 7]]); v = el([sus(T - 15 * M, T - 5 * M)], T - 20 * M, T, 7); chk('elapsed 같은 구간이 watch.suspend, host_block 에 함께 있음 = 1번만 뺌(10분)', is(v, 10 * M, 10 * M), J(v));
    v = el([sus(T - 12 * M, T - 2 * M)], T - 20 * M, T, 7); chk('elapsed 일부만 겹친 구간 = 합친 13분 뺌', is(v, 7 * M, 13 * M), J(v));
    v = el([], T - 20 * M, T, 8); chk('elapsed 다른 pid 의 host_block = 빼지 않음', is(v, 20 * M, 0), J(v));
    v = el([sc(T - 4 * M, 7)], T - 20 * M, T); chk('elapsed pids 없음 = 구간 안 자가진단 기록의 pid 로 봄', is(v, 10 * M, 10 * M), J(v));
    v = el([sc(T - 30 * M, 7)], T - 20 * M, T); chk('elapsed pids 없음, 구간 안 자가진단 기록 없음 = host_block 빼지 않음', is(v, 20 * M, 0), J(v));
    v = el([], T - 10 * M, T, 7); chk('elapsed 구간 밖 멈춤은 잘라 냄(5분)', is(v, 5 * M, 5 * M), J(v)); fs.rmSync(hbF);
    // ② 창이 닫혀 있던 시간
    const ln = (ms, pid) => ({ type: 'proc.start', ms, pid });
    v = el([ln(T - 19 * M, 1), ln(T - 15 * M, 1), ln(T - 5 * M, 2), ln(T - M, 2)], T - 20 * M, T); chk('elapsed pid 가 바뀐 10분 공백 = 뺌', is(v, 10 * M, 10 * M), J(v));
    v = el([ln(T - 15 * M, 1), ln(T - 5 * M, 1)], T - 20 * M, T); chk('elapsed 같은 pid 10분 공백 = 빼지 않음', is(v, 20 * M, 0), J(v));
    v = el([ln(T - 15 * M, 1), ln(T - 13.1 * M, 2)], T - 20 * M, T); chk('elapsed pid 가 바뀐 114초 공백 = 빼지 않음', is(v, 20 * M, 0), J(v));
    v = el([ln(T - 18 * M, 2), ln(T - 15 * M, 1), ln(T - 5 * M, 2), ln(T - M, 1)], T - 20 * M, T); chk('elapsed 확장과 엔진이 번갈아 적는 공백(pid 가 앞뒤에 또 나옴) = 빼지 않음', is(v, 20 * M, 0), J(v));
    // ③ 감지기: 멈춤이 대부분 = fail 0건, 멈춤 없음 = 종전대로 fail 1건. 멈춤은 세 종류로 나눠 봄
    const fails = id => run().filter(i => i.uid === id && i.level === 'fail'); const setSt = o => { const q = JSON.parse(fs.readFileSync(stF, 'utf8')); Object.assign(q, o); fs.writeFileSync(stF, J(q)); };
    const kinds = { '절전': (a, b) => { EV = [sus(a, b)]; }, '확장 멈춤': (a, b) => { EV = [sc(b + 1000, 7)]; hb([[a, b, 7]]); }, '창 닫힘': (a, b) => { EV = [ln(a, 1), ln(b, 2)]; } };
    const both = (id, ago, set, n0) => { const a = T - ago + 30 * S, b = T - 20 * S; for (const [k, put] of Object.entries(kinds)) { EV = []; fs.rmSync(hbF, { force: true }); set(); put(a, b); const r = fails(id); chk(id + ' 경과 대부분이 ' + k + ' = fail 0건', r.length === 0, J(r)); }
      EV = []; fs.rmSync(hbF, { force: true }); set(); const r = fails(id); chk(id + ' 멈춤 없음 = 종전대로 fail ' + (n0 || 1) + '건, 멈춤 문구 없음', r.length === (n0 || 1) && r.every(i => !/멈춤 [\d.]+분 뺌/.test(i.detail)), J(r)); };
    const B = o => fs.writeFileSync(bf, J(Object.assign({ id: 'B20261214_000000', topic: '보완', phase: 'run', ids: ['a1', 'a2'], order: ['a1', 'a2'], runMs: T - 90 * M, lastEndMs: T - 5 * M, endedN: 1 }, o))); const PP = (id, o) => Object.assign({ id, status: 'pending', ms: T - 300 * M, title: id, targets: ['.claude/settings.json'] }, o);
    both('U35', 45 * M, () => { PROP = [PP('A1', { history: [{ at: iso(T - 45 * M), by: '사용자', what: '승인' }] })]; });
    PROP = []; const job = () => W('.vibe/jobs/J20261214_000000/job.json', { id: 'J20261214_000000', status: 'running', kind: 'chain', screens: [{ id: 'DMF0004', status: 'run', actor: 'script', startedAt: iso(T - 10 * M), prog: '', flow: { steps: [] } }] });
    both('U36', 10 * M, job); fs.rmSync(jd, { recursive: true, force: true });
    both('U41', 30 * M, () => { fs.writeFileSync(rqF, J([{ id: 'BQ1', at: locT(T - 60 * M), after: 'Doc/none/GATE_PASS', title: 'P5' }])); setSt({ u41: { BQ1: T - 30 * M } }); });
    both('U46', 30 * M, () => fs.writeFileSync(rqF, J([{ id: 'BQ1', at: locT(T - 30 * M), after: '', title: 'P1' }]))); fs.rmSync(rqF, { force: true });
    both('U46', 30 * M, () => B({ endedN: 2, lastEndMs: T - 30 * M }));
    fs.writeFileSync(opF, J({ par: 3 })); both('U45', 10 * M, () => { PROP = ['p1', 'p2', 'p3'].map((id, i) => PP(id, Object.assign({ targets: ['tools/VibeManager/' + 'abc'[i] + '.js'] }, i ? {} : { status: 'applying' }))) /* 개선안 20261216000441_INC: 반영 중 1건 이상일 때만 판정 */; B({ ids: ['p1', 'p2', 'p3'], order: ['p1', 'p2', 'p3'], deps: {}, endedN: 0, lastEndMs: T - M }); setSt({ u45: { id: 'B20261214_000000', since: T - 10 * M } }); }); fs.rmSync(opF, { force: true }); PROP = [];
    // 12-12 U43 사례: 끝 08:30:07, 판정 08:37:36(449초), 그중 멈춤 403초
    for (const [k, put] of Object.entries(kinds)) { EV = []; fs.rmSync(hbF, { force: true }); PROP = [PP('a1', { status: 'applied' }), PP('a2')]; const t1 = Date.now(); B({ endedN: 1, lastEndMs: t1 - 449 * S }); put(t1 - 420 * S, t1 - 17 * S); v = fails('U43'); chk('U43 12-12 사례(449초 중 ' + k + ' 403초) = fail 0건', v.length === 0, J(v)); }
    fs.rmSync(hbF, { force: true }); EV = []; B({ endedN: 1, lastEndMs: Date.now() - 449 * S }); chk('U43 같은 449초에 멈춤 없음 = fail 1건', fails('U43').length === 1);
    // U37 진행 없음, 완료 수(warn)
    const w37 = () => run().filter(i => i.uid === 'U37' && i.level === 'warn' && /진행 없음/.test(i.what)); B({ lastEndMs: T - 70 * M, runMs: T - 200 * M }); chk('U37 70분 진행 없음 = warn 1건', w37().length === 1); EV = [sus(T - 60 * M, T - 20 * M)]; chk('U37 70분 중 40분 절전 = 0건', w37().length === 0, J(w37())); fs.rmSync(bf, { force: true }); EV = [];
    // U3 승인 대기: 승인 뒤 45분, 다음 시도 시각 지남
    const ap = () => run().filter(i => i.key === 'S13|U3|approvedWait'); PROP = [PP('C1', { approvedWait: { by: '사용자', ms: T - 45 * M } })]; chk('U3 승인 대기 45분, 멈춤 없음 = fail 1건', ap().length === 1 && /승인 뒤 45분 /.test(ap()[0].detail), J(ap())); EV = [sus(T - 40 * M, T - 5 * M)]; chk('U3 승인 대기 45분 중 35분 절전 = fail 0건', ap().length === 0, J(ap()));
    PROP = [PP('C2', { approvedWait: { by: '사용자', ms: T - 90 * M, why: '에이전트가 다른 조치 중', nextMs: T - 39 * M } })]; EV = [sus(T - 39 * M, T - 10 * S)]; chk('U3 다음 시도 시각이 절전 중에 지남 = fail 0건', ap().length === 0, J(ap())); EV = []; chk('U3 다음 시도 시각 39분 지남, 멈춤 없음 = fail 1건', ap().length === 1); PROP = [];
    // 멈춤을 빼도 기준을 넘으면 fail, detail 에 뺀 시간
    EV = [sus(T - 80 * M, T - 60 * M)]; PROP = [PP('A2', { history: [{ at: iso(T - 90 * M), by: '사용자', what: '승인' }] })]; v = fails('U35'); chk('U35 90분 중 20분 절전 = fail 1건, 70분째, 멈춤 20분 뺌', v.length === 1 && /70분째/.test(v[0].what) && /멈춤 20분 뺌/.test(v[0].detail), J(v)); PROP = []; EV = [];
    // ④ elapsed 를 쓰지 않은 감지기 = usercheck.pauseMiss 를 key 마다 1번, 판정은 그대로
    const lf = path.join(vmd, 'user_checks.json'); const l0 = fs.readFileSync(lf, 'utf8'); const L = JSON.parse(l0); L.items = L.items.concat([{ id: 'U9001', status: 'active', detector: 'elTestA', quote: 'a' }, { id: 'U9002', status: 'active', detector: 'elTestB', quote: 'b' }]); fs.writeFileSync(lf, J(L));
    uc.DETECTORS.elTestA = () => [{ level: 'fail', what: 'a', detail: '', key: 'S13|U9001|half', ms: T - 20 * M }, { level: 'fail', what: 'a', detail: '', key: 'S13|U9001|less', ms: T - 60 * M }, { level: 'warn', what: 'a', detail: '', key: 'S13|U9001|warn', ms: T - 20 * M }, { level: 'fail', what: 'a', detail: '', key: 'S13|U9001|noms' }];
    uc.DETECTORS.elTestB = (u, x) => { uc.elapsed(x, T - 20 * M, x.now); return [{ level: 'fail', what: 'b', detail: '', key: 'S13|U9002|el', ms: T - 20 * M }]; };
    { const q = JSON.parse(fs.readFileSync(stF, 'utf8')); q.trial = Object.assign({}, q.trial, { elTestA: { born: T, since: T, stage: 'done', hits: [] }, elTestB: { born: T, since: T, stage: 'done', hits: [] } }); fs.writeFileSync(stF, J(q)); }
    EV = [sus(T - 18 * M, T - 4 * M)]; run(); v = run().filter(i => i.uid === 'U9001'); const pm = fs.existsSync(evF) ? fs.readFileSync(evF, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => e.type === 'usercheck.pauseMiss' && /^U900/.test(e.uid)) : [];
    chk('pauseMiss: 절반 이상 멈춤인 fail 1건만, 두 번 점검해도 1번(절반 미만, warn, 시각 없음, elapsed 쓴 감지기 제외)', pm.length === 1 && pm[0].uid === 'U9001' && pm[0].key === 'S13|U9001|half' && pm[0].pausedMs === 14 * M, J(pm)); chk('pauseMiss 를 남겨도 판정은 그대로 fail', v.filter(i => i.level === 'fail').length === 3, J(v));
    delete uc.DETECTORS.elTestA; delete uc.DETECTORS.elTestB; fs.writeFileSync(lf, l0);
    { const src = fs.readFileSync(path.join(dir, 'orch-usercheck.js'), 'utf8'); chk('감지기 소스에 예전 빼기 함수(sleptBetween, blockOverlap) 호출 없음', !/(?:blockOverlap|sleptBetween)\(/.test(src)); }
    for (const [p, t] of files) if (t == null) fs.rmSync(p, { force: true }); else fs.writeFileSync(p, t); fs.rmSync(jd, { recursive: true, force: true }); if (fs.existsSync(jk)) fs.renameSync(jk, jd); [INC, PROP, EV] = keep; CLOCK = now; }
  // 개선안 20261210125021_VISION 단계 1: orch-agent.js 자리 잡기, 놓기 기록(ai.slot)과 반영 Claude 시작 기록(apply.start = claude.start '개선안 반영')
  { const AS = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
    // 개선안 20261216213338_SELF: reserve 의 따로 잡는 자리(side) take 1개 더함. free 는 release 1곳이 side, 주 자리 둘 다 놓음
    chk('orch-agent.js reserve, release, withLock, drain, 대화 = ai.slot take/free 기록', (AS.match(/slotEv\('take'/g) || []).length === 5 && (AS.match(/slotEv\('free'/g) || []).length === 4, `take ${(AS.match(/slotEv\('take'/g) || []).length} free ${(AS.match(/slotEv\('free'/g) || []).length}`);
    chk('orch-agent.js apply.start 는 claude.start 바로 다음 줄에서 같은 라벨 조건(개선안 반영)으로 기록', /evt\('claude\.start'[^\n]*\n\s*if \(\/\^개선안 반영\/\.test\(String\(opts\.label \|\| ''\)\)\) evt\('apply\.start'/.test(AS));
    const SS = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8'); chk('orch-selfcheck.js recoverStale = 끊긴 반영 apply.cut 기록', /orchEv\.emit\('apply\.cut'/.test(SS)); }
  // 개선안 20261213094935_SELF: U110 selfcheckTooOften(창 다시 로드 뒤에도 자가진단이 계속 발생함)
  { const l110 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U110');
    chk('원장 U110 selfcheckTooOften active + 감지기 함수 있음', !!l110 && l110.detector === 'selfcheckTooOften' && l110.status === 'active' && typeof uc.DETECTORS.selfcheckTooOften === 'function');
    const J = v => JSON.stringify(v); const Mn = 60000; const now = Date.now(); const t0 = now - 300 * Mn;
    const sc = (min, o) => Object.assign({ type: 'selfcheck', ms: t0 + min * Mn + 30000, sec: 30, pid: 110, why: '정기', newIncidents: 0, fail: 3 }, o || {});
    const det = (ev, o) => uc.DETECTORS.selfcheckTooOften({ id: 'U110', params: {} }, Object.assign({ now, events: ev, activations: [], incidents: [], cfg: { selfIdleMin: 60, selfLightMin: 10 } }, o || {})); let v;
    v = det([sc(0), sc(65), sc(130)]); chk('U110 통과 표본: 오류 없고 65분 간격 = 0', v.length === 0, J(v));
    v = det([sc(0), sc(10), sc(20)]); chk('U110 실패 표본: 오류 없는데 10분 간격 = 실패 2', v.length === 2 && v.every(i => i.level === 'fail' && /10분 만에 다시 실행/.test(i.what)) && v[0].key === `S13|U110|${t0 + 10 * Mn}`, J(v));
    v = det([sc(0, { newIncidents: 2 }), sc(10)]); chk('U110 통과 표본: 앞 점검 새 사건 2건 = 0', v.length === 0, J(v));
    v = det([sc(0), sc(10, { fail: 3 }), sc(20)].map((e, i) => i === 1 ? Object.assign(e, { fail: 5 }) : e)); chk('U110 앞 점검 실패 3 → 5 = 두 번째 간격 0, 첫 간격 실패 1', v.length === 1 && v[0].ms === t0 + 10 * Mn, J(v));
    v = det([sc(0), sc(10)], { incidents: [{ ms: t0 + 5 * Mn, status: 'resolved' }] }); chk('U110 통과 표본: 시작 전 60분 안 사건 = 0', v.length === 0, J(v));
    v = det([sc(0), sc(10)], { incidents: [{ ms: t0 + 5 * Mn, handler: { by: 'autoapply' } }] }); chk('U110 자동 반영 순서 사건은 오류로 안 봄 = 실패 1', v.length === 1, J(v));
    v = det([sc(0), sc(3, { pid: 111 })]); chk('U110 실패 표본: 다시 로드 직후(pid 바뀜) 3분 만에 실행 = 실패 1, 다시 로드 표기', v.length === 1 && /다시 로드 직후/.test(v[0].what), J(v));
    v = det([sc(0), sc(3, { pid: 111, newIncidents: 0 })].map((e, i) => i === 0 ? Object.assign(e, { newIncidents: 4 }) : e)); chk('U110 다시 로드 뒤엔 앞 VM 의 새 사건 수를 잇지 않음 = 실패 1', v.length === 1, J(v));
    v = det([sc(0), sc(10, { why: '개선안 반영 게이트' }), sc(15, { why: 'VM 파일 변경' }), sc(70)]); chk('U110 반영 게이트, VM 파일 변경 점검은 뺌 = 0', v.length === 0, J(v));
    v = det([sc(0), sc(10)], { activations: [t0 + 5 * Mn] }); chk('U110 사이에 창 활성 기록 = 다시 로드 직후 표기', v.length === 1 && /다시 로드 직후/.test(v[0].what), J(v));
    v = det([sc(0), sc(59)]); chk('U110 여유 120초 안(59분 간격) = 0', v.length === 0, J(v)); }
  // 개선안 20261213094929_SELF: U109 pendingWaitShown(프롬프트 전송 뒤 응답 없을 때 Console 에 'VM 대기' 가 나오지 않음)
  { const l109 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U109');
    chk('원장 U109 pendingWaitShown active + 감지기 함수 있음', !!l109 && l109.detector === 'pendingWaitShown' && l109.status === 'active' && typeof uc.DETECTORS.pendingWaitShown === 'function');
    const J = v => JSON.stringify(v); const wbF = path.join(vmd, 'workbench.js'); const real = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    const det = s => { if (s === null) { try { fs.rmSync(wbF); } catch { } } else { fs.mkdirSync(vmd, { recursive: true }); fs.writeFileSync(wbF, s); } return uc.DETECTORS.pendingWaitShown({ id: 'U109', params: {} }, { now: Date.now() }); }; let v;
    v = det(real); chk('U109 통과 표본: 지금 workbench.js 칩 코드 = 0', v.length === 0, J(v));
    v = det(real.replace("const PEND_REPLY=new Set(['chat',", "const PEND_REPLY=new Set(['hb','chat',")); chk('U109 실패 표본: 살아 있음 신호(hb)가 칩을 지움(12-10 원인) = 실패 1 chip', v.length === 1 && v[0].key === 'S13|U109|chip' && /지워짐/.test(v[0].detail), J(v));
    v = det(real.replace("else if(w>PEND_MS)PEND.el.textContent=PEND.kind+' · VM 대기 '", "else if(w>PEND_MS)PEND.el.textContent=PEND.kind+' · VM 멈춤 '")); chk('U109 실패 표본: 칩 글이 VM 대기 아님 = 실패 1 chip', v.length === 1 && v[0].key === 'S13|U109|chip' && /VM 멈춤/.test(v[0].detail), J(v));
    v = det(real.replace("vmPend('첨부 창 여는 중')", "void('첨부 창 여는 중')")); chk('U109 실패 표본: 첨부 때 칩 안 붙임 = 실패 1 pend', v.length === 1 && v[0].key === 'S13|U109|pend' && /첨부/.test(v[0].what), J(v));
    v = det(real.replace('let HB=Date.now(),FZ=false,PEND=null;', 'let HB2=0;')); chk('U109 실패 표본: 칩 코드 못 찾음 = 실패 1 code', v.length === 1 && v[0].key === 'S13|U109|code', J(v));
    v = det(null); chk('U109 workbench.js 없음 = 판정 안 함 0', v.length === 0, J(v)); }
  // 개선안 20261213094924_SELF: U108 nextPromptEcho(방금 입력한 프롬프트가 추천 프롬프트로 다시 보임)
  { const l108 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U108');
    chk('원장 U108 nextPromptEcho active + 감지기 함수 있음', !!l108 && l108.detector === 'nextPromptEcho' && l108.status === 'active' && typeof uc.DETECTORS.nextPromptEcho === 'function');
    const J = v => JSON.stringify(v); const npF = path.join(vmd, 'next-prompt.js'); const wbF = path.join(vmd, 'workbench.js');
    const npReal = fs.readFileSync(path.join(dir, 'next-prompt.js'), 'utf8'); const wbReal = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    const put = (f, s) => { if (s === null) { try { fs.rmSync(f); } catch { } } else { fs.mkdirSync(vmd, { recursive: true }); fs.writeFileSync(f, s); } };
    const det = (np, wb) => { put(npF, np); put(wbF, wb); return uc.DETECTORS.nextPromptEcho({ id: 'U108', quote: l108 && l108.quote, params: {} }, { now: Date.now() }); }; let v;
    v = det(npReal, wbReal); chk('U108 통과 표본: 지금 next-prompt.js, workbench.js = 0', v.length === 0, J(v));
    v = det(npReal.replace('asks.some(a => similar(c, a) >= ECHO_MIN)', 'false'), wbReal); chk('U108 실패 표본: make() 가 보낸 글과 비교하지 않음 = 실패 1 filter', v.length === 1 && v[0].key === 'S13|U108|filter', J(v));
    v = det(npReal.replace('const ECHO_MIN = 0.6;', 'const ECHO_MIN = 1.5;'), wbReal); chk('U108 실패 표본: 기준이 높아 같은 글도 통과 = 실패 1 similar', v.length === 1 && v[0].key === 'S13|U108|similar', J(v));
    v = det(npReal, wbReal.replace(/,recent:us\.slice\(-5\)/, ',rec0:us.slice(-5)')); chk('U108 실패 표본: 웹뷰가 최근 보낸 글을 넘기지 않음 = 실패 1 recent', v.length === 1 && v[0].key === 'S13|U108|recent', J(v));
    v = det('module.exports = {};', wbReal); chk('U108 실패 표본: similar 없음 = 실패 1 code', v.length === 1 && v[0].key === 'S13|U108|code', J(v));
    v = det(npReal, null); chk('U108 workbench.js 없음 = recent 판정 안 함 0', v.length === 0, J(v));
    v = det(null, null); chk('U108 next-prompt.js 없음 = 판정 안 함 0', v.length === 0, J(v)); }
  // 개선안 20261213094917_SELF: U107 needUserRepeat(방금 조치한 것과 같거나 비슷한 건이 확인 필요 알림으로 다시 올라옴)
  { const l107 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U107');
    chk('원장 U107 needUserRepeat active + 감지기 함수 있음', !!l107 && l107.detector === 'needUserRepeat' && l107.status === 'active' && typeof uc.DETECTORS.needUserRepeat === 'function');
    const J = v => JSON.stringify(v); const hF = path.join(vibeDir, 'orch', 'need_handled.json'); const H = 3600000; const t0 = Date.now();
    const a = { id: 'I_A', rule: 'R7', title: 'Claude 비정상 종료 (exit 1) 2026-12-10 13:50', sig: 'R7|orch', status: 'resolved', ms: t0 - 3 * H };
    const b = { id: 'I_B', rule: 'R7', title: 'Claude 비정상 종료 (exit 3) 2026-12-10 14:02', sig: 'R7|orch', status: 'need-user', ms: t0 - 30 * M, shownMs: t0 - 20 * M };
    const det = (handled, incs, cfg) => { if (handled === null) { try { fs.rmSync(hF); } catch { } } else fs.writeFileSync(hF, JSON.stringify(handled)); return uc.DETECTORS.needUserRepeat({ id: 'U107', params: {} }, { now: t0, incidents: incs, cfg: cfg || {} }); }; let v;
    const key = 'R7|Claude 비정상 종료 (exit #)';
    v = det([{ key, kind: 'confirm', id: 'I_A', at: t0 - 2 * H, until: t0 + 22 * H }], [a, b]); chk('U107 실패 표본: 확인한 건과 같은 제목 알림이 2시간 뒤 다시 보임 = 실패 1', v.length === 1 && v[0].key === 'S13|U107|I_B' && /확인한 건/.test(v[0].what), J(v));
    v = det(null, [Object.assign({}, a, { userAsked: true, lastMs: t0 - 2 * H }), b]); chk('U107 실패 표본: 조치 지시 뒤 해결한 사건과 서명 같은 알림 = 실패 1', v.length === 1 && /조치한 건/.test(v[0].what), J(v));
    v = det([{ key, kind: 'confirm', id: 'I_A', at: t0 - 2 * H, until: t0 + 22 * H }], [a, Object.assign({}, b, { shownMs: 0 })]); chk('U107 통과 표본: 같은 건이어도 확인 필요 줄에 보이지 않음 = 0', v.length === 0, J(v));
    v = det([{ key, kind: 'confirm', id: 'I_A', at: t0 - 30 * H, until: t0 - 6 * H }], [a, b]); chk('U107 통과 표본: 앞 확인이 24시간보다 오래됨 = 0', v.length === 0, J(v));
    v = det([{ key, kind: 'snooze', id: 'I_A', at: t0 - 2 * H, until: t0 - H }], [a, b]); chk('U107 통과 표본: 보류(1시간)는 앞 처리로 안 셈 = 0', v.length === 0, J(v));
    v = det([{ key: 'R1|다른 제목', kind: 'remove', id: 'I_C', at: t0 - 2 * H, until: t0 + 22 * H }], [a, b]); chk('U107 통과 표본: 다른 건 제거 = 0', v.length === 0, J(v));
    v = det([{ key, kind: 'confirm', id: 'I_A', at: t0 - 2 * H, until: t0 + 22 * H }], [a, b], { needSimilarHours: 0 }); chk('U107 needSimilarHours 0 = 판정 안 함 0', v.length === 0, J(v));
    det(null, []); }
  // 개선안 20261213022103_SELF: U106 injectedPromptShown(CONSOLE 에 사용자가 입력하지 않은 프롬프트 글이 많이 보임)
  { const l106 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U106');
    chk('원장 U106 injectedPromptShown active + 감지기 함수 있음', !!l106 && l106.detector === 'injectedPromptShown' && l106.status === 'active' && typeof uc.DETECTORS.injectedPromptShown === 'function');
    const J = v => JSON.stringify(v); const wbF = path.join(vmd, 'workbench.js'); const real = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const hist = path.join(vibeDir, 'history'); const t0 = Date.now(); const H = 3600000;
    const HD = '[화면 ID 없음 · VMA] 대상 = VM(tools/VibeManager) · 룰: tools/VibeManager/rules/10_RULES_KEEP.md — 참고 후: ';
    const OLD = "function bareQ(t){t=String(t||'');const K=' — 참고 후: ';const i=t.indexOf(K);return t.startsWith('[화면 ')&&i>=0?t.slice(i+K.length):t;}";
    const put = (wb, rows, ageH) => { fs.rmSync(hist, { recursive: true, force: true }); if (wb === null) { try { fs.rmSync(wbF); } catch { } } else { fs.mkdirSync(vmd, { recursive: true }); fs.writeFileSync(wbF, wb); }
      const f = path.join(hist, '_공통', '20261210_102300_claude', 'console.jsonl'); fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, rows.map(x => JSON.stringify({ t: String(t0 - (ageH || 0) * H), m: { type: 'chat', role: 'user', text: x } })).join('\n') + '\n' + JSON.stringify({ t: String(t0), m: { type: 'chat', role: 'assistant', text: HD + 'x' } }) + '\n');
      if (ageH) { const old = new Date(t0 - ageH * H); fs.utimesSync(f, old, old); } };
    const det = (wb, rows, ageH) => { put(wb, rows, ageH); return uc.DETECTORS.injectedPromptShown({ id: 'U106', params: {} }, { now: t0 }); }; let v;
    const at1 = '@Doc/a.md\n' + HD + '원인 찾아서 보완해주세요.';
    v = det(real, [HD + '원인 찾아서 보완해주세요.', at1, '[화면 SCP0001] 왜 안 열리나요']); chk('U106 통과 표본: 지금 bareQ 가 @경로 앞 머리말까지 걷어냄 = 0', v.length === 0, J(v));
    v = det(real.split(/\r?\n/).map(l => l.startsWith('function bareQ(') ? OLD : l).join('\n'), [HD + '보완', at1]); chk('U106 실패 표본: @경로가 앞에 오면 머리말을 못 걷어냄(12-10 원인) = 실패 1 shown', v.length === 1 && v[0].key === 'S13|U106|shown' && /1건/.test(v[0].what) && /console\.jsonl:2/.test(v[0].detail), J(v));
    v = det(real, ['[화면 SCP0005] 대상 = 화면 SCP0005 · 룰: rules/10_RULES_KEEP.md 참고 문구 없음']); chk('U106 실패 표본: 참고 후 문구 없는 VM 머리말 = 실패 1 shown', v.length === 1 && v[0].key === 'S13|U106|shown', J(v));
    v = det(real.split(/\r?\n/).map(l => l.startsWith('function bareQ(') ? OLD : l).join('\n'), [at1], 30); chk('U106 통과 표본: 24시간 지난 기록 = 0', v.length === 0, J(v));
    v = det(real.replace(/^function bareQ\(/m, 'function bareQ2('), [at1]); chk('U106 실패 표본: bareQ 코드 못 찾음 = 실패 1 code', v.length === 1 && v[0].key === 'S13|U106|code', J(v));
    v = det(null, [at1]); chk('U106 workbench.js 없음 = 판정 안 함 0', v.length === 0, J(v));
    fs.rmSync(hist, { recursive: true, force: true }); }
  // 개선안 20261216052536_SELF: U112 sourceSyncFail(Source Download & Merge 실패) · 12-15 13:27 지적
  { const l112 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U112');
    chk('원장 U112 sourceSyncFail active + 감지기 함수 있음', !!l112 && l112.detector === 'sourceSyncFail' && l112.status === 'active' && typeof uc.DETECTORS.sourceSyncFail === 'function');
    const J = v => JSON.stringify(v); const sd = path.join(vibeDir, 'common_sync'); const fF = path.join(sd, 'last_summary.json'); const bF = path.join(sd, 'last_summary_be.json');
    const okS = { ok: true, mode: 'apply', stamp: '20261215_133238', pending: 0, verify: ['공통 원문 적용 380건 — 개행 정규화 후 공통 원문과 불일치 0건', '적용 파일 충돌 마커 잔존 0건', '삭제 0건 — 잔존 0'] };
    const put = (fe, be, ageH) => { fs.rmSync(sd, { recursive: true, force: true }); fs.mkdirSync(sd, { recursive: true });
      for (const [f, s] of [[fF, fe], [bF, be]]) { if (s === null) continue; fs.writeFileSync(f, typeof s === 'string' ? s : JSON.stringify(s)); if (ageH) { const o = new Date(Date.now() - ageH * 3600000); fs.utimesSync(f, o, o); } } };
    const det = (fe, be, ageH, params) => { put(fe, be, ageH); return uc.DETECTORS.sourceSyncFail({ id: 'U112', params: params || {} }, { now: Date.now() }); }; let v;
    v = det(okS, null); chk('U112 통과 표본: 12-15 13:32 적용 성공 요약(불일치 0, 잔존 0, 결정 대기 0) = 0', v.length === 0, J(v));
    v = det(null, null); chk('U112 통과 표본: 요약 파일 없음 = 0', v.length === 0, J(v));
    v = det({ ok: false, mode: 'dry-run', stamp: '20261215_132500', error: 'fetch' }, null); chk('U112 실패 표본: 미리보기 fetch 실패(종료 코드 2) = 실패 1', v.length === 1 && v[0].key === 'S13|U112|fe|20261215_132500' && /미리보기 실패: 실패 종료\(fetch\)/.test(v[0].what), J(v));
    v = det(okS, { ok: false, mode: 'apply', stamp: 'B1', error: 'be-guard', detail: 'build.gradle' }); chk('U112 실패 표본: BE 적용 가드 실패 = BE 1건', v.length === 1 && v[0].key === 'S13|U112|be|B1' && /\(BE\) 적용 실패/.test(v[0].what) && /build\.gradle/.test(v[0].detail), J(v));
    v = det(Object.assign({}, okS, { pending: 3 }), null); chk('U112 실패 표본: 결정 대기 3건(병합 충돌) = 실패 1', v.length === 1 && /결정 대기 3건/.test(v[0].what), J(v));
    v = det(Object.assign({}, okS, { verify: ['적용 파일 충돌 마커 잔존 2건', '공통 원문과 불일치 0건'] }), null); chk('U112 실패 표본: 충돌 마커 잔존 2건 = 실패 1', v.length === 1 && /충돌 마커 잔존 2건/.test(v[0].what), J(v));
    v = det('{깨진', null); chk('U112 실패 표본: 요약 파일 읽기 실패 = 실패 1', v.length === 1 && /요약 파일을 읽지 못함/.test(v[0].what), J(v));
    v = det({ ok: false, mode: 'apply', stamp: 'OLD', error: 'fetch' }, null, 30); chk('U112 통과 표본: 24시간 지난 실패 = 0', v.length === 0, J(v));
    v = det({ ok: false, mode: 'apply', stamp: 'OLD', error: 'fetch' }, null, 30, { winHours: 48 }); chk('U112 winHours 48 = 30시간 전 실패 1', v.length === 1, J(v));
    fs.rmSync(sd, { recursive: true, force: true }); }
  // 개선안 20261217042940_SELF: U114 sendWaitChipLost(VMA 프롬프트 입력 뒤 실행까지 대기 메시지, 대기 시간 안 보임) · 12-15 17:01 지적
  { const l114 = (JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []).find(i => i.id === 'U114');
    chk('원장 U114 sendWaitChipLost active + 감지기 함수 있음', !!l114 && l114.detector === 'sendWaitChipLost' && l114.status === 'active' && typeof uc.DETECTORS.sendWaitChipLost === 'function');
    const J = v => JSON.stringify(v); const wbF = path.join(vmd, 'workbench.js'); const real = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    const hd = path.join(vibeDir, 'history', '_U114', 'R1'); const T0 = Date.now() - 3600000; const S = 1000;
    // 12-15 VMA 턴 모양: 보낸 글 돌려보냄(chat user) → claude start → busy → 첫 생각
    const turn = (t, gapS, extra) => [{ t, m: { type: 'chat', role: 'user', text: '질문' } }, { t: t + 1 * S, m: { type: 'claude', state: 'start' } }, { t: t + 2 * S, m: { type: 'busy', on: true } }].concat(extra || []).concat([{ t: t + gapS * S, m: { type: 'chat', role: 'thinking', text: '' } }, { t: t + gapS * S + 1, m: { type: 'chat', role: 'assistant', text: '답' } }]);
    const det = (wb, rows, params) => { if (wb === null) { try { fs.rmSync(wbF); } catch { } } else { fs.mkdirSync(vmd, { recursive: true }); fs.writeFileSync(wbF, wb); }
      fs.mkdirSync(hd, { recursive: true }); fs.writeFileSync(path.join(hd, 'console.jsonl'), (rows || []).map(r => JSON.stringify(r)).join('\n') + '\n');
      return uc.DETECTORS.sendWaitChipLost({ id: 'U114', params: params || {} }, { now: Date.now() }); }; let v;
    const lost = real.replace("if(m.role==='user'||(m.role==='cc'&&m.k==='hook'))return 'ai';", "if(m.role==='user')return 'end';");
    chk('U114 시험 준비: 12-15 원인 재현 치환 적용됨', lost !== real);
    v = det(real, turn(T0, 40)); chk('U114 통과 표본: 지금 칩 코드, 첫 출력까지 40초 = 0', v.length === 0, J(v));
    v = det(lost, turn(T0, 40)); chk('U114 실패 표본: 보낸 글 돌려보냄(chat user)이 칩을 지움(12-15 원인) = 실패 1', v.length === 1 && v[0].key === 'S13|U114|_U114/R1/console.jsonl:1' && /칩 지워짐/.test(v[0].detail) && /40초/.test(v[0].what), J(v));
    v = det(lost, turn(T0, 20)); chk('U114 통과 표본: 첫 출력까지 20초(30초 이하) = 0', v.length === 0, J(v));
    v = det(real.replace("PEND.el.textContent='AI 응답 대기 '+Math.round((now-PEND.t0)/1000)+'초'", "PEND.el.textContent='AI 응답'"), turn(T0, 40)); chk('U114 실패 표본: 칩 글에 대기 시간 없음 = 실패 1', v.length === 1 && /칩 글 'AI 응답'/.test(v[0].detail), J(v));
    v = det(lost, turn(T0, 40).concat(turn(T0 + 100 * S, 50))); chk('U114 실패 표본: 긴 턴 2개 = 실패 2', v.length === 2 && v[1].key === 'S13|U114|_U114/R1/console.jsonl:6', J(v));
    v = det(lost, [{ t: T0, m: { type: 'chat', role: 'user', text: '질문' } }, { t: T0 + 50 * S, m: { type: 'claude', state: 'end' } }, { t: T0 + 60 * S, m: { type: 'chat', role: 'assistant', text: '다른 실행' } }]); chk('U114 통과 표본: 출력 없이 실행 끝난 턴 = 0', v.length === 0, J(v));
    v = det(lost, turn(Date.now() - 30 * 3600000, 40)); chk('U114 통과 표본: 24시간 지난 턴 = 0', v.length === 0, J(v));
    v = det(lost, turn(T0, 40), { minGapSec: 60 }); chk('U114 minGapSec 60 = 40초 턴 0', v.length === 0, J(v));
    v = det(real.replace('let HB=Date.now(),FZ=false,PEND=null;', 'let HB2=0;'), turn(T0, 40)); chk('U114 실패 표본: 칩 코드 못 찾음 = 실패 1 code', v.length === 1 && v[0].key === 'S13|U114|code', J(v));
    v = det(null, turn(T0, 40)); chk('U114 workbench.js 없음 = 판정 안 함 0', v.length === 0, J(v));
    fs.rmSync(path.join(vibeDir, 'history', '_U114'), { recursive: true, force: true }); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
