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
let INC = [], PROP = [], EV = [], CH = [], FT = []; let review = { enabled: true, lastMs: now - 3600000 };
const proposalsAdded = [];
const mods = {
  'orch-watch': { list: () => INC },
  'orch-improve': { list: () => PROP, meta: () => review, add: (o, src) => { proposalsAdded.push({ o, src }); return { id: 'P' + proposalsAdded.length }; } },
  'orch-state': { snapshot: () => ({ chains: CH }) },
  'orch-selfcheck': { autoEligible: p => ((p.targets || []).every(t => t.startsWith('tools/VibeManager/')) ? { ok: true, kind: 'code' } : { ok: false }) },
  'orch-history': { redact: s => String(s).replace(/[\w.]+@[\w.]+/g, '<메일>') },
  'flow-panel': { targets: () => FT },
};
const uc = require(path.join(dir, 'orch-usercheck'));
uc.init({ paths: () => ({ root, vibeDir }), vmDir: vmd, mods, events: () => EV, sessionDirs: [sess] });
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
    // applyQueue 읽기만: 개선안 저장 없음, batch.json 과 반영 차례 장부 그대로
    if (sc.applyQueue) { const b0 = fs.readFileSync(bF, 'utf8'); const p0 = JSON.stringify(PROP); const of = path.join(vibeDir, 'orch', 'selfcheck', 'apply_order.json'); const ex = fs.existsSync(of); const aq = sc.applyQueue(PROP, { now, chainBusy: false });
      chk('applyQueue 반환 칸, 읽기만', Object.keys(aq).sort().join() === 'blocked,held,outside,paused,phase,phaseMs,ready' && fs.readFileSync(bF, 'utf8') === b0 && JSON.stringify(PROP) === p0 && fs.existsSync(of) === ex, JSON.stringify(Object.keys(aq))); } else chk('applyQueue 있음', false);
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
    const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const hj0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(hj0); h.orch.approvedStartMin = 60; fs.writeFileSync(hj, JSON.stringify(h));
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
  { const f = run().filter(i => i.uid === 'U13' && i.level === 'fail'); chk('U13 실제 기록에서 14:00:47 재실행 줄 빼면 J20261120_115055 중단 = fail 1건(key 중단 runId)', f.length === 1 && f[0].key === 'S13|U13|SCP0028_1795143055371', JSON.stringify(f)); }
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
      let v = run().filter(i => i.uid === 'U13' && i.level === 'fail');
      chk('U13 job.cut 있음 = nolog fail 없음 · 40분 재실행 없음 fail 1건(key J20261127_103949:SCP0005@cut)', v.length === 1 && v[0].key === 'S13|U13|J20261127_103949:SCP0005@cut' && /재실행 없음 SCP0005/.test(v[0].what) && /job\.cut/.test(v[0].detail), JSON.stringify(v));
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
  r = run(); let f13 = r.filter(i => i.uid === 'U13' && i.level === 'fail');
  chk('U13 중단 40분째 같은 화면 실행 없음 = fail 1건 · R5 2건이어도 key S13|U13|SSP0014_13 1개 · 단계 처음부터 표시', f13.length === 1 && f13[0].key === 'S13|U13|SSP0014_13' && /SSP0014/.test(f13[0].what) && /단계 처음부터/.test(f13[0].detail) && f13[0].ms === cut13 - 800, JSON.stringify(f13));
  W('.vibe/orch/chain_progress/SSP0014_13.json', { runId: 'SSP0014_13', screen: 'SSP0014', job: 'J13', interruptedAt: '2026-11-20T11:00:00+09:00', updatedMs: now - 40 * M, cur: 2, steps: 7 });
  f13 = run().filter(i => i.uid === 'U13' && i.level === 'fail'); chk('U13 단계 재개 기록 있음 = 여전히 fail(조건 아님), detail 3/7단계', f13.length === 1 && /3\/7단계/.test(f13[0].detail));
  fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true });
  EV = EV13.map(e => Object.assign({}, e, { ms: now - 10 * M })); chk('U13 중단 10분(30분 안) = 아님', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'chain.start', job: 'J99', screen: 'SSP0014', runId: 'x', ms: now - 20 * M }]); chk('U13 중단 뒤 다른 작업의 같은 화면 chain.start = 재실행 인정', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'job.start', job: 'J13', ms: now - 20 * M }]); chk('U13 중단 뒤 같은 작업 job.start = 아님', !has(run(), 'U13'));
  EV = EV13.concat([{ type: 'chain.start', screen: 'SCP0005', ms: now - 20 * M }]); chk('U13 다른 화면 chain.start = 재실행 아님(fail)', has(run(), 'U13', /재실행 없음 SSP0014/));
  EV = EV13.slice(); W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'running', screens: [{ id: 'SSP0014', status: 'run' }] }); chk('U13 작업 실행 중 = 재개 단추 조건 아님', !has(run(), 'U13'));
  W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'stopped', screens: [{ id: 'SSP0014', status: 'cancel' }] }); chk('U13 남은 화면 없음(중지) = 아님', !has(run(), 'U13'));
  W('.vibe/jobs/J13/job.json', { id: 'J13', status: 'interrupted', screens: [{ id: 'SSP0014', status: 'wait' }] });
  mods['job-runner'] = { canResume: () => false }; chk('U13 job-runner canResume 있으면 그 조건 사용(false = 아님)', !has(run(), 'U13')); mods['job-runner'] = {};
  fs.rmSync(path.join(vibeDir, 'jobs', 'J13'), { recursive: true }); chk('U13 사용자가 작업을 지움 = 판정 안 함', !has(run(), 'U13'));
  //   ③ 업무 작업 밖 Workbench 체인: 재개 기록(chain_progress)이 있을 때만 판정
  EV = [{ type: 'chain.end', aborted: true, screen: 'SCP0011', wb: 'wb1', runId: 'SCP0011_9', ms: now - 40 * M }]; chk('U13 Workbench 체인 재개 기록 없음 = 판정 안 함', !has(run(), 'U13'));
  W('.vibe/orch/chain_progress/SCP0011_9.json', { runId: 'SCP0011_9', screen: 'SCP0011', wb: 'wb1', interruptedAt: '2026-11-20T11:00:00+09:00', updatedMs: now - 40 * M, cur: 0, steps: 5 });
  chk('U13 Workbench 체인 재개 기록 있음 + 40분 재실행 없음 = fail', has(run(), 'U13', /재실행 없음 SCP0011/));
  fs.rmSync(path.join(vibeDir, 'orch', 'chain_progress'), { recursive: true });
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
  // U22 프롬프트 직렬화 실패(개선안 20261120172524_SELF_2): 세션 기록 type user 줄 첫머리 '[object Object]' = 실패 · 따옴표 인용, 학습 줄, tool_result, 24시간 지남 = 아님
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
  // U29 AS-IS 실측 로그인 계정 오류(개선안 20261124230634_SELF_2): Doc/asislive/<ID>/latest.json → run.json user_id, main.user, main.menu_count · 기준 harness.json asisLiveUser(없으면 jaeuk.shin)
  const t29 = ms => { const d = new Date(ms); const p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.000`; };
  const live = (sid, rn, runObj, ageMin, status) => { W(`Doc/asislive/${sid}/latest.json`, { id: sid, run_dir: `Doc/asislive/${sid}/${rn}`, status: status || 'OK', at: t29(now - ageMin * M) }); W(`Doc/asislive/${sid}/${rn}/run.json`, runObj); };
  const okUser = { user_id: 'jaeuk.shin', prev_user_id: 'jaeuk.shin', main: { title: 'SCM DEV ', user: 'DEV ENV : Login : 신재욱 [업무혁신.SCM PI.공급/생산SCM PI팀]', menu_count: 273 }, status: 'OK', why: '' };
  live('SCP0005', 'run_20261126_022600', okUser, 30);
  chk('U29 기준 계정 jaeuk.shin · 메뉴 273개 = 아님', !has(run(), 'U29'));
  live('DMF0082', 'run_20261124_184500', { user_id: 'WJDF', prev_user_id: 'WJDF', main: { title: 'SCM DEV ', user: 'DEV ENV : Login : Guest', menu_count: 5 }, status: 'FAIL', why: '로그인 계정 WJDF = AS-IS Guest(메뉴 5개, 기준 50개 이상)' }, 20, 'FAIL');
  r = run(); { const f = r.filter(i => i.uid === 'U29'); chk('U29 11-24 18:45 재현(WJDF · Guest · 메뉴 5개) = 실패 1건(DMF0082, SCP0005 제외)', f.length === 1 && f[0].level === 'fail' && /DMF0082/.test(f[0].what) && /WJDF ≠ harness.json asisLiveUser jaeuk.shin/.test(f[0].detail) && /Guest/.test(f[0].detail) && /메뉴 5개\(기준 50개 이상\)/.test(f[0].detail) && f[0].key === 'S13|U29|DMF0082|run_20261124_184500', JSON.stringify(f)); }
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
    // 진행 없음(화면 보고 없이)
    fs.rmSync(ucF, { force: true }); const st3 = (o, p, ev) => { B(Object.assign({ lastEndMs: now - 70 * M, runMs: now - 200 * M }, o)); seen(); PROP = [P37('a1', { status: 'applied' }), P37('a2', p)]; EV = ev || []; return g(); };
    v = st3(); chk('U37 70분 끝난 항목 없음 = 경고', one(v, 'warn', /진행 없음 70분/) && /다음 a2/.test(v[0].detail), J(v));
    chk('U37 50분 = 통과', st3({ lastEndMs: now - 50 * M }).length === 0);
    chk('U37 단계 plan = 대상 아님', st3({ phase: 'plan' }).length === 0);
    for (const o of [{ status: 'applying' }, { status: 'approved' }, { autoTried: true }]) chk(`U37 반영 중 항목 ${J(o)} = 통과`, st3({}, o).length === 0);
    for (const o of [{ waitNote: '체인 실행 중' }, { approvedWait: { why: 'DB MODE' } }, { claimedBy: 's1', autoWaitMs: now + 20 * M }]) chk(`U37 대기 사유 ${Object.keys(o).join()} = 통과`, st3({}, o).length === 0);
    chk('U37 맡은 세션의 시한 지남 = 경고', one(st3({}, { claimedBy: 's1', autoWaitMs: now - M }), 'warn', /진행 없음/));
    chk('U37 건너뜀 기록 = 통과', st3({}, {}, [{ type: 'selfcheck.autoskip', ms: now - 20 * M, why: 'x' }]).length === 0);
    chk('U37 건너뜀 뒤 다시 시도함 = 경고', one(st3({}, {}, [{ type: 'selfcheck.autoskip', ms: now - 30 * M, why: 'x' }, { type: 'selfcheck.autoapply', ms: now - 20 * M, id: 'z', ok: false }]), 'warn', /진행 없음/));
    chk('U37 목록 항목 반영 기록 10분 전 = 통과', st3({}, {}, [{ type: 'selfcheck.autoapply', ms: now - 10 * M, id: 'a2', ok: true }]).length === 0);
    chk('U37 목록 밖 반영 기록 = 경고', one(st3({}, {}, [{ type: 'selfcheck.autoapply', ms: now - 10 * M, id: 'z', ok: true }]), 'warn', /진행 없음/));
    B({ lastEndMs: now - 70 * M }); seen(); EV = []; PROP = [P37('a2', { status: 'superseded', supersededBy: 'a3' }), P37('a3', { status: 'applying' })]; chk('U37 대체된 항목이 반영 중 = 통과', g().length === 0);
    { const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const h0 = fs.readFileSync(hj, 'utf8'); const h = JSON.parse(h0); h.orch.batchMode = false; fs.writeFileSync(hj, J(h)); chk('U37 batchMode false = 판정 안 함', st3().length === 0); fs.writeFileSync(hj, h0); }
    fs.rmSync(ucF, { force: true }); chk('U37 noteUi batch 저장, 형식 아닌 id = 빈 값, 가려진 창 = 기록 안 함', uc.noteUi({ tab: 'batch', id: ID, visible: false }).hidden === true && !fs.existsSync(ucF) && uc.noteUi({ tab: 'batch', id: 'x' }).batch === '' && uc.noteUi({ tab: 'batch', id: ID + 'x', done: 3, total: 9 }).batch === ID + 'x' && JSON.parse(fs.readFileSync(ucF, 'utf8')).batch.total === 9);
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
    B({ endedN: 1, lastEndMs: now - 30 * M, paused: true }); chk('U43 멈춤 = 0', fails('U43').length === 0);
    B({ endedN: 2, lastEndMs: now - 30 * M }); chk('U43 항목 다 끝남(U46 이 봄) = 0', fails('U43').length === 0);
    B({ endedN: 1, lastEndMs: now - 30 * M, phase: 'plan' }); chk('U43 단계 plan = 0', fails('U43').length === 0); PROP = [];
    // U47 같은 id 반영 실패 되풀이
    B({}); const F = (id, ago, o) => Object.assign({ type: 'selfcheck.autoapply', ms: now - ago * M, id, ok: false, status: 'apply-failed', title: 'GATE_PASS 판정' }, o);
    EV = [F('a2', 30), F('a2', 20)]; v = fails('U47'); chk('U47 같은 id 반영 실패 2회 = 실패 1', v.length === 1 && v[0].key === 'S13|U47|a2' && /2회 실패 a2/.test(v[0].what), J(v));
    EV = [F('a2', 20)]; chk('U47 실패 1회 = 0', fails('U47').length === 0);
    EV = [F('a2', 30, { status: 'pending' }), F('a2', 20, { status: 'pending' })]; chk('U47 준비 확인 돌려보냄(status pending) 2회 = 0', fails('U47').length === 0);
    EV = [F('a2', 30), F('a2', 20), F('a2', 10, { ok: true, status: 'applied' })]; chk('U47 실패 뒤 반영 성공 = 0', fails('U47').length === 0);
    EV = [F('z9', 30), F('z9', 20)]; chk('U47 목록 밖 안 = 0', fails('U47').length === 0);
    EV = [F('a2', 30 * 60), F('a2', 20)]; chk('U47 24시간 지난 실패 = 세지 않음', fails('U47').length === 0);
    EV = [F('a2', 30), F('a2', 20)]; PROP = [{ id: 'a2', status: 'applied', title: 'a2' }]; chk('U47 지금 반영 완료 = 0', fails('U47').length === 0); PROP = [];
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
      v = fails('U45'); chk('U45 동시 3, 반영 중 0, 시작할 수 있는 p1, p2, p3 3분째 = 실패 1(자가진단, 대기 사유 포함, p4 는 앞 차례 p1)', v.length === 1 && v[0].key === `S13|U45|${ID}` && /병렬 0\/3건 실행 3분/.test(v[0].what) && /시작할 수 있는 항목 p1, p2, p3 /.test(v[0].detail) && /자가진단 .*개선안 반영 게이트/.test(v[0].detail) && /p2 부하 대기/.test(v[0].detail) && /부하 미확인/.test(v[0].detail), J(v)); EV = [];
      set45({ status: 'applying' }); fresh(); fails('U45'); ago(3); v = fails('U45'); chk('U45 반영 중 1건(p1) + 시작할 수 있는 p2, p3 = 실패 1(병렬 1/3)', v.length === 1 && /병렬 1\/3건/.test(v[0].what) && /반영 중 1건\(p1\)/.test(v[0].detail), J(v));
      set45({ status: 'applying' }, { status: 'applying' }, { status: 'applying' }); chk('U45 반영 중 3건 = 0 + 기준 시각 지움', fails('U45').length === 0 && !JSON.parse(fs.readFileSync(stF, 'utf8')).u45);
      set45(); PROP.forEach(p => { p.targets = ['tools/VibeManager/same.js']; }); fresh(); fails('U45'); ago(3); chk('U45 대상 파일 겹침(같이 할 수 있는 1건) = 0', fails('U45').length === 0);
      set45(); B45({ deps: { p2: ['p1'], p3: ['p1'], p4: ['p1'] } }); fresh(); fails('U45'); ago(3); chk('U45 앞 차례 p1 안 끝남(같이 할 수 있는 1건) = 0', fails('U45').length === 0);
      set45({ status: 'applying', targets: ['tools/VibeManager/workbench.js'] }); B45({}); fresh(); fails('U45'); ago(3); chk('U45 반영 중 항목이 단독 항목(공용 파일) = 0', fails('U45').length === 0);
      set45(); B45({ paused: true }); fresh(); fails('U45'); ago(3); chk('U45 멈춤 = 0', fails('U45').length === 0);
      B45({}); fs.writeFileSync(opF, J({ par: 1 })); fresh(); fails('U45'); ago(3); chk('U45 순차(동시 수 1) = 0', fails('U45').length === 0);
      fs.rmSync(opF, { force: true }); fresh(); PROP = []; fs.rmSync(bf, { force: true }); }
    { const L0 = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items || []; const want = { U41: 'batchGateBlocked', U43: 'batchJobStall', U44: 'batchJobStall', U45: 'batchParallelUnderrun', U46: 'batchStepStall', U47: 'gatePassRepeatFail' };
      chk('원장 U41, U43, U44, U45, U46, U47 active + 감지기 함수 있음', Object.entries(want).every(([id, d]) => { const u = L0.find(i => i.id === id); return u && u.detector === d && u.status === 'active' && typeof uc.DETECTORS[d] === 'function'; })); }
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
  // 감지기 없는 원장 항목
  const lf = path.join(vmd, 'user_checks.json'); const L = JSON.parse(fs.readFileSync(lf, 'utf8')); L.items.push({ id: 'U99', detector: 'noSuch', status: 'active' }); fs.writeFileSync(lf, JSON.stringify(L));
  chk('원장 감지기 이름이 코드에 없음 = 실패', run().some(i => i.uid === 'U99' && i.level === 'fail' && i.key === 'S13|U99|nodet'));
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
    const act = ms => W(af, JSON.stringify({ at: locT(ms), ms }) + '\n');
    chk('U32 창 로드 기록 없음 = 판정 안 함', !has(run(), 'U32'));
    act(now - 40 * M); W(mf, { lastMs: now - 30 * 3600000, lastResult: '개선안 6건 등록' });
    r = run(); { const u = r.filter(i => i.uid === 'U32'); chk('U32 창 로드 40분, 마지막 컨설팅 30시간 전(주기 1일 넘음) = fail 1건', u.length === 1 && u[0].level === 'fail' && /컨설팅 미기동 40분/.test(u[0].what) && /창 로드 때 이미 주기 넘음/.test(u[0].detail), JSON.stringify(u)); }
    W(mf, {}); chk('U32 컨설팅 실행 기록 없음(기능 신설) + 창 로드 40분 = fail', has(run(), 'U32'));
    act(now - 5 * M); chk('U32 창 로드 5분(graceMin 10 안) = 통과', !has(run(), 'U32'));
    act(now - 40 * M); running = true; chk('U32 컨설팅 실행 중 = 통과', !has(run(), 'U32')); running = false;
    W(mf, { lastMs: now - 20 * M }); chk('U32 창 로드 뒤 실행 기록 있음 = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - 50 * M }); chk('U32 창 로드 전 실행, 주기 안 = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - (24 * 60 + 30) * M }); act(now - 10 * 60 * M); chk('U32 창 로드 뒤 주기가 30분 전에 참(1시간 타이머 몫 안) = 통과', !has(run(), 'U32'));
    W(mf, { lastMs: now - (24 * 60 + 90) * M }); chk('U32 창 로드 뒤 주기가 90분 전에 참(60분 + 10분 넘음) = fail', has(run(), 'U32', /컨설팅 미기동/));
    W('tools/Harness/harness.json', { orch: { checklistTargetMin: 30, selfDiagGapMin: 60, selfLightMin: 10, userLearnGapMin: 60, consultEnabled: false } }); chk('U32 consultEnabled false = 판정 안 함', !has(run(), 'U32'));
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
    chk('원장 학습: U99 다음 새 항목 = U100, 개선안 selfKey 같은 번호', L2.items.some(u => u.id === 'U100' && u.detector === 'logSize') && proposalsAdded[0].o.selfKey === 'S13|U100'); }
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
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
