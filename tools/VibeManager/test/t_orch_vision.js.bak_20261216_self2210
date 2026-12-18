// 큰 그림 점검(Overall Review · orch-vision.js, 2026-11-20) 시험
//   주기 = 환경설정 일수(기본 1) · 적용 여부(미적용 = 주기 점검 안 함, 단추 점검은 됨) · 결과 → 개선안 source vision · 자동 반영 대상 아님(visionAutoApply false)
//   사용: node test/t_orch_vision.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vision-')); const vibeDir = path.join(root, '.vibe'); const mem = path.join(root, 'mem');
for (const d of [path.join(vibeDir, 'orch'), path.join(root, 'tools', 'Harness'), mem]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { visionRetired: false, improveByRole: false } })); // 2026-12-08 큰 그림 점검 끔(기본). 아래 시험은 다시 켠 상태로 종전 동작 확인
fs.writeFileSync(path.join(mem, 'feedback_vmo_self_heal_restart_20261120.md'), 'VMO 목적 = 화면이 안 열리면 스스로 원인·해결·다시 실행');
fs.writeFileSync(path.join(mem, 'feedback_other.md'), '관계없는 메모리');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const added = []; let setting = { visionEnabled: true, visionEveryDays: 1 }; let prompt = '';
const agent = { withLock: async (id, fn) => fn(), say: () => { }, lastJsonBlock: t => JSON.parse(t), runClaude: async p => { prompt = p; return { ok: true, code: 0, log: 'v.log', text: JSON.stringify({ summary: '요약', purposes: [{ purpose: '스스로 복구', verdict: '맞음', evidence: 'R13' }, { purpose: 'CheckList 30분', verdict: '어긋남', evidence: '136분' }], proposals: [{ title: '안1', evidence: '근거', targets: ['tools/Harness/verify/run_verify.py'] }, { title: '근거 없는 안' }] }) }; } };
const mods = { 'orch-agent': agent, 'orch-improve': { list: () => [], add: (o, src) => { added.push({ o, src }); return { id: 'V' + added.length }; }, digest: () => ({ events: 1 }) }, 'orch-selfcheck': { result: () => ({ checks: {} }) }, 'orch-watch': { list: () => [] }, 'orch-usercheck': { pendingPrompts: () => [] } };
const v = require(path.join(dir, 'orch-vision'));
v.init({ paths: () => ({ root, vibeDir }), vmDir: dir, memDir: mem, planFile: path.join(root, 'none.md'), mods, noTimer: true, settings: () => setting });
(async () => {
  chk('이력 없음 + 적용 = 점검 대상', v.due());
  setting = { visionEnabled: false, visionEveryDays: 1 }; chk('미적용 = 주기 점검 안 함', !v.due());
  const r0 = await v.run(false); chk('미적용 + 주기 실행 = 건너뜀', r0.skipped === '꺼짐', JSON.stringify(r0));
  const r = await v.run(true); chk('미적용이어도 단추 점검은 실행', r.ok && r.added === 1, JSON.stringify(r));
  chk('근거 없는 안은 등록 안 함 · 출처 vision', added.length === 1 && added[0].src === 'vision');
  chk('프롬프트에 목적 메모리(feedback_vmo_*) 포함, 다른 메모리 제외', /스스로 원인/.test(prompt) && !/관계없는 메모리/.test(prompt));
  chk('프롬프트에 사용자 지적 원장 포함', /U9 .*중지 뒤에도/.test(prompt));
  const m = v.meta(); chk('결과 기록: 목적 2건 · 어긋남 1', m.purposes.length === 2 && /어긋남 1/.test(m.lastResult), m.lastResult);
  chk('미적용이면 다음 점검 없음', m.enabled === false && !m.nextAt);
  setting = { visionEnabled: true, visionEveryDays: 2 }; chk('적용 + 방금 점검 = 대상 아님', !v.due());
  const mf = path.join(vibeDir, 'orch', 'vision', 'meta.json'); const mj = JSON.parse(fs.readFileSync(mf, 'utf8'));
  mj.lastMs = Date.now() - 1.5 * 86400000; fs.writeFileSync(mf, JSON.stringify(mj)); chk('2일 주기 · 1.5일 지남 = 대상 아님', !v.due());
  mj.lastMs = Date.now() - 2.1 * 86400000; fs.writeFileSync(mf, JSON.stringify(mj)); chk('2일 주기 · 2.1일 지남 = 대상', v.due());
  setting = { visionEnabled: true, visionEveryDays: 0 }; chk('일수 0 이하 = 1일로 봄', v.meta().everyDays === 1);
  // 자동 반영 대상 판정(orch-selfcheck.autoEligible)
  const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false });
  const pr = { source: 'vision', targets: ['tools/VibeManager/orch-watch.js'], title: '안' };
  chk('vision 안 = 자동 반영 대상 아님(visionAutoApply false)', sc.autoEligible(pr).ok === false && /승인/.test(sc.autoEligible(pr).why));
  // 2026-11-20 사용자 지시 '버그성이나 시스템 관련 항목은 권장안으로 · 사용자승인은 VM 근간 로직 변경 때만': impact fix = 자동, core = 승인
  chk('vision 안 impact fix = 권장안으로 자동 반영', sc.autoEligible(Object.assign({}, pr, { impact: 'fix' })).ok === true);
  chk('vision 안 impact core = 사용자 승인', sc.autoEligible(Object.assign({}, pr, { impact: 'core' })).ok === false && /근간/.test(sc.autoEligible(Object.assign({}, pr, { impact: 'core' })).why));
  chk('self 안이라도 impact core = 사용자 승인', sc.autoEligible({ source: 'self', self: true, impact: 'core', targets: ['tools/VibeManager/orch-watch.js'], title: '안' }).ok === false);
  chk('impact fix 라도 자동 범위 밖(FE) = 사용자 승인', sc.autoEligible({ source: 'vision', impact: 'fix', targets: ['nscm-fe/apps/web/src/a.tsx'], title: '안' }).ok === false);
  const imp = require(path.join(dir, 'orch-improve'));
  chk('지시문 구분 기준에 core·fix 정의', /core = VM 근간 로직 변경/.test(imp.IMPACT_RULE) && /fix = 결함 수정/.test(imp.IMPACT_RULE));
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { visionAutoApply: true, visionRetired: false, improveByRole: false } }));
  chk('visionAutoApply true 면 VM 코드 대상 자동 반영 가능', sc.autoEligible(pr).ok === true);
  chk('같은 대상 self 안 = 종전대로 자동', sc.autoEligible(Object.assign({}, pr, { source: 'self' })).ok === true);
  // 개선안 20261126155824_SELF(L4 원장 20261125000242_VISION 단계 2): CheckList 시간 목적 = 효력 뒤 1판 실측으로만 판정(checklistEffect · 지시문 1-2)
  { const E = Date.parse('2026-11-23T15:58:21+09:00'); const M = 60000; const P0 = { id: '20261123000419_VISION', status: 'applied', appliedMs: E, needsReload: false };
    const imp2 = Object.assign({}, mods['orch-improve'], { get: id => (id === P0.id ? P0 : null), effectiveMsOf: p => p.appliedMs });
    let evs = [ // events.jsonl:2001 형식 = 효력 전 SCP0028 309.5분 체인(runId 없음)
      { type: 'chain.end', chain: 'checklist', chainLabel: 'CheckList', screen: 'SCP0028', ms: E - 3600000, ms_run: 18571542 }];
    const reinit = () => v.init({ paths: () => ({ root, vibeDir }), vmDir: dir, memDir: mem, planFile: path.join(root, 'none.md'), mods: Object.assign({}, mods, { 'orch-improve': imp2 }), noTimer: true, settings: () => setting, events: () => evs });
    reinit(); const e0 = v.checklistEffect({}); const p1 = v.buildPrompt({ visionMaxPerRun: 8 });
    chk('효력 전 표본만 = runsAfter 0건 · 실측 대기 · effAt 있음', e0.runsAfter.length === 0 && /실측 대기/.test(e0.note) && /^2026-11-23T15:58/.test(e0.effAt) && e0.targetMin === 30, JSON.stringify(e0));
    chk('지시문: 1-2 규칙 줄 · 입력 필드 checklistEffect, runsAfter', /1-2\. 목적 "CheckList 화면 1개 10분, 길어야 30분"/.test(p1) && /"checklistEffect"/.test(p1) && /"runsAfter"/.test(p1));
    evs = evs.concat([
      { type: 'step.end', runId: 'r1', status: 'OK', stepKey: 'S8.checklistRun:--docs', ms: E + 25 * M }, { type: 'chain.end', chain: 'checklist', screen: 'SSP0020', runId: 'r1', ms: E + 50 * M, ms_run: 50 * M },
      { type: 'step.end', runId: 'r2', status: 'FAIL', stepKey: 'S8.checklistRun:--docs', ms: E + 75 * M }, { type: 'step.end', runId: 'r2', status: 'OK', name: '문서 작성', task: 'S8.checklistRun', ms: E + 140 * M }, { type: 'chain.end', chainLabel: 'CheckList 다시', screen: 'SCP0104', runId: 'r2', ms: E + 160 * M, ms_run: 100 * M },
      { type: 'chain.end', chain: 'usermanual', screen: 'X', runId: 'r3', ms: E + 170 * M, ms_run: 5 * M },
      { type: 'chain.end', chain: 'checklist', screen: 'DMF0005', ms: E + 200 * M, ms_run: 20 * M }]);
    const e1 = v.checklistEffect({ checklistTargetMin: 30 }); const by = Object.fromEntries(e1.runsAfter.map(r => [r.screen, r]));
    chk('효력 뒤 CheckList 3건만(효력 전, 다른 체인 제외)', e1.runsAfter.length === 3 && !by.SCP0028 && !by.X, JSON.stringify(e1.runsAfter));
    chk('1판 소요: r1 25분 · r2 = 첫 성공 문서 단계 80분(실패 단계 제외) · runId 없음 = null · chainMin', by.SSP0020.firstDocMin === 25 && by.SSP0020.chainMin === 50 && by.SCP0104.firstDocMin === 80 && by.DMF0005.firstDocMin === null && by.DMF0005.chainMin === 20 && !e1.note, JSON.stringify(by));
    // 개선안 20261129140134_VISION: 효력 시각 = 기준 안과 목적 원장 중 늦은 쪽, 남은 구현 표시
    { const pf = path.join(vibeDir, 'orch', 'purpose_ledger.json'); const led = (at, extra) => fs.writeFileSync(pf, JSON.stringify({ purposes: { checklistTime: { title: 't', concept: 'c', sources: [Object.assign({ kind: 'plan', ref: 'p', at }, extra || {})], items: [{ id: 'D2', status: 'open' }, { id: 'D3', status: 'open' }, { id: 'D4', status: 'done' }] } } }));
      led(new Date(E + 120 * M).toISOString()); const l1 = v.checklistEffect({});
      chk('140134: 원장 효력이 늦으면 원장 시각 · 그 전 실행 제외 · 남은 구현 D2, D3 표시', l1.effFrom === 'ledger' && Date.parse(l1.effAt) === E + 120 * M && l1.runsAfter.map(r => r.screen).join() === 'SCP0104,DMF0005' && l1.remaining.join() === 'D2,D3', JSON.stringify(l1));
      led(new Date(E - 60 * M).toISOString()); const l2 = v.checklistEffect({}); chk('140134: 원장 효력이 이르면 기준 안 시각', l2.effFrom === 'proposal' && Date.parse(l2.effAt) === E && l2.runsAfter.length === 3, l2.effAt);
      led(new Date(E + 120 * M).toISOString(), { reload: true }); const l3 = v.checklistEffect({}); chk('140134: 원장 효력 전(창 로드 없음) = effAt 빈 값, 사유, 남은 구현은 표시', l3.effAt === '' && l3.runsAfter.length === 0 && /목적 원장 효력 전/.test(l3.note) && l3.remaining.length === 2, JSON.stringify(l3));
      chk('140134: 지시문 1-2 에 남은 구현 표시 규칙(판정은 그대로)', /remaining\(목적 원장에 남은 구현\)이 있어도 판정은 같은 기준/.test(v.buildPrompt({ visionMaxPerRun: 8 })));
      fs.rmSync(pf); const l4 = v.checklistEffect({}); chk('140134: 원장 파일 없음 = 종전(기준 안 효력, 남은 구현 0건)', Date.parse(l4.effAt) === E && l4.remaining.length === 0); }
    P0.status = 'pending'; delete P0.appliedMs; const e2 = v.checklistEffect({});
    chk('기준 안 효력 없음 = effAt 빈 값 · runsAfter 0건 · 사유', e2.effAt === '' && e2.runsAfter.length === 0 && /상태 pending/.test(e2.note), JSON.stringify(e2));
    chk('기준 안 없음 = 사유', /기준 개선안 없음/.test(v.checklistEffect({ checklistEffectProposal: '20990101000000_VISION' }).note));
    // 개선안 20261126173842_SELF(단계 6): 1판 단계별 분 · 단계 밖 분 · 동시 실행 · 예산 초과 단계. 표본 = events.jsonl:4301,4309 SCP0028_1795535760315(11-25 00:56 시작, 1판 79.8분) + run_timing 측정 기록(단계 밖 37.9분) + 문서 기록(3.0분)
    P0.status = 'applied'; P0.appliedMs = E; const S0 = Date.parse('2026-11-25T00:56:00+09:00'); const fd = Math.round(79.8 * M);
    const rt = path.join(root, 'Doc', 'verify', 'SCP0028'); fs.mkdirSync(rt, { recursive: true });
    fs.writeFileSync(path.join(rt, 'run_timing.json'), JSON.stringify([{ run_at: '2026-11-21 01:52:30', wall_min: 3.3, stage_min: { docs: 3.1 } }, { run_at: '2026-11-25 00:56:02', wall_min: 74.5, unattributed_min: 37.9, stage_min: { pre: 2.6, facts: 4.1, static: 1.1, eg: 6.1, diff: 16.0, post: 6.7 } }, { run_at: '2026-11-25 02:12:40', wall_min: 3.0, unattributed_min: 1.1, stage_min: { docs: 1.9 } }]));
    evs = [{ type: 'step.end', runId: 'SCP0028_1795535760315', status: 'OK', stepKey: 'checklist:2:--docs', ms: S0 + fd }, { type: 'chain.end', chain: 'checklist', screen: 'SCP0028', runId: 'SCP0028_1795535760315', ms: S0 + 143 * M, ms_run: 143 * M },
      { type: 'chain.end', chain: 'checklist', screen: 'SCP0005', runId: 'x1', ms: S0 + 140 * M, ms_run: 140 * M }, { type: 'chain.end', chain: 'checklist', screen: 'SSP0014', runId: 'x2', ms: S0 + 141 * M, ms_run: 141 * M }, { type: 'chain.end', chain: 'checklist', screen: 'X', runId: 'x3', ms: S0 - 10 * M, ms_run: 5 * M }];
    const e3 = v.checklistEffect({ checklistStageBudget: { diff: 8, eg: 8, post: 10 } }); const r28 = e3.runsAfter.find(r => r.screen === 'SCP0028');
    chk('단계 6: 1판 79.8분 · 단계 밖 37.9분 · 문서 기록 3.0분은 1판 길이로 읽지 않음 · 단계 2건 기록', r28 && r28.firstDocMin === 79.8 && r28.outsideMin === 37.9 && r28.docsMin === 3 && r28.timingRecords === 2 && r28.stageMin.diff === 16 && r28.stageMin.docs === 1.9 && !('docs' in r28.stageMin && r28.stageMin.docs === 3.1), JSON.stringify(r28));
    chk('단계 6: 단계 밖 비율 47.5% · 동시 실행 2건(구간 밖 체인 제외) · 예산 초과 단계 diff', r28.outsidePct === 47.5 && r28.concurrent === 2 && r28.overBudget.join() === 'diff' && e3.budget.diff === 8, JSON.stringify({ pct: r28.outsidePct, con: r28.concurrent, ob: r28.overBudget }));
    chk('단계 6: 예산 없음 = overBudget 빈 목록 · budget null', v.checklistEffect({}).runsAfter.find(r => r.screen === 'SCP0028').overBudget.length === 0 && v.checklistEffect({}).budget === null);
    chk('단계 6: 지시문 1-2 에 단계 밖 비율 10 기준과 대체안 조건', /outsidePct\(1판 구간 중 단계 밖 시간 비율\)가 10 보다 크면/.test(v.buildPrompt({ visionMaxPerRun: 8 })) && /ledger_diff\.py 차이 0건/.test(v.buildPrompt({ visionMaxPerRun: 8 })));
    // 개선안 20261127114235_VISION: 1판 전 중지 행 = stopNoDoc · 114236_VISION: VM 체인 밖 CheckList(run_timing.json 만) = source direct
    evs = evs.concat([{ type: 'chain.end', chain: 'checklist', screen: 'SSP0005', runId: 'SSP0005_1795535760347', stopped: true, stopBy: '사용자', ms: S0 + 143 * M, ms_run: 143 * M }, { type: 'chain.end', chain: 'checklist', screen: 'SSP0006', runId: 'y1', aborted: true, ms: S0 + 30 * M, ms_run: 30 * M }]);
    const rd = path.join(root, 'Doc', 'verify', 'DMF0042'); fs.mkdirSync(rd, { recursive: true });
    fs.writeFileSync(path.join(rd, 'run_timing.json'), JSON.stringify([{ run_at: '2026-11-26 17:39:50', wall_min: 418.2, unattributed_min: 3.3, stage_min: { pre: 19.9, e2e: 155.2, docs: 9.8 } }, { run_at: '2026-11-20 10:00:00', wall_min: 50, unattributed_min: 1, stage_min: { pre: 5 } }, { run_at: '2026-11-26 23:00:00', wall_min: 2, stage_min: { docs: 2 } }]));
    const e4 = v.checklistEffect({}); const s5 = e4.runsAfter.find(r => r.screen === 'SSP0005'); const s6 = e4.runsAfter.find(r => r.screen === 'SSP0006'); const dd = e4.runsAfter.filter(r => r.screen === 'DMF0042'); const s28 = e4.runsAfter.find(r => r.screen === 'SCP0028');
    chk('114235: 1판 전 사용자 중지 = stopNoDoc · 창 다시 로드 끊김(aborted) = stopNoDoc · 1판 있는 실행은 표시 없음', s5 && s5.stopNoDoc === true && s5.stopBy === '사용자' && s6 && s6.stopNoDoc === true && s6.stopBy === '창 다시 로드' && s28 && !s28.stopNoDoc, JSON.stringify({ s5, s6: s6 && s6.stopBy }));
    chk('114236: 체인 밖 DMF0042 측정 1건 = direct 행(1판 418.2분, 단계 밖 0.8%) · 효력 전 기록, 문서만 기록, 체인 구간 안 기록(SCP0028) 제외', dd.length === 1 && dd[0].source === 'direct' && dd[0].firstDocMin === 418.2 && dd[0].outsidePct === 0.8 && dd[0].stageMin.e2e === 155.2 && !e4.runsAfter.some(r => r.screen === 'SCP0028' && r.source === 'direct'), JSON.stringify(dd));
    evs = evs.concat([{ type: 'chain.start', chain: 'checklist', screen: 'SCP0005', runId: 'SCP0005_open', ms: Date.parse('2026-11-25T03:29:04+09:00') }]); const r5 = path.join(root, 'Doc', 'verify', 'SCP0005'); fs.mkdirSync(r5, { recursive: true });
    fs.writeFileSync(path.join(r5, 'run_timing.json'), JSON.stringify([{ run_at: '2026-11-25 03:29:05', wall_min: 115.9, unattributed_min: 79, stage_min: { pre: 3, eg: 9 } }]));
    const o5 = v.checklistEffect({}).runsAfter.filter(r => r.screen === 'SCP0005' && r.source === 'direct');
    chk('114236: 끝 기록 없는 체인(SCP0005 03:29:04 시작) 안 측정 = direct 행에 openChain runId · 지시문에 미확인 규칙', o5.length === 1 && o5[0].openChain === 'SCP0005_open' && !dd[0].openChain && /openChain 이 있는 direct 행/.test(v.buildPrompt({ visionMaxPerRun: 8 })), JSON.stringify(o5));
    chk('114235, 114236: 지시문 1-2 에 stopNoDoc 판정 제외와 direct 행 기준', /stopNoDoc 이 true 인 행.*판정에 쓰지 않고/.test(v.buildPrompt({ visionMaxPerRun: 8 })) && /source 가 direct 인 행/.test(v.buildPrompt({ visionMaxPerRun: 8 }))); }
  // 개선안 20261127103943_SELF(L4 원장 20261125000616_VISION 단계 4): 문장 규칙 = 효력 뒤 잔량 0, 새 위반 24시간 안 정리
  { const H = 3600000; const E = Date.UTC(2026, 10, 26, 1, 0); const row = (h, n) => ({ ms: E + h * H, at: `t${h}`, n });
    const rows = [row(-5, 0), row(-3, 4), row(-2, 0), row(1, 0), row(2, 3), row(5, 0), row(10, 0), row(30, 2), row(31, 2), row(60, 2), row(70, 1), row(71, 5)];
    const se = v.styleEffect(rows, { effMs: E, now: E + 72 * H, limitH: 24 });
    chk('단계 4: 효력 전 증가(-3h 4건) 안 셈 · 효력 뒤 증가 3건', se.rises.length === 3 && se.rises[0].at === 't2', JSON.stringify(se.rises.map(r => r.at)));
    chk('단계 4: t2 3건 → t5 정리 180분 · t30 2건 → t70(1 ≤ 0? 아님) 열림 · t71 열림', se.rises[0].cleanMin === 180 && se.rises[1].cleanMin === null && se.rises[1].openMin === 42 * 60 && se.rises[2].openMin === 60, JSON.stringify(se.rises));
    chk('단계 4: 24시간 넘은 열린 위반 1건(t30) · 열림 2건 · 최대 정리 180분', se.overdue === 1 && se.open === 2 && se.maxCleanMin === 180, JSON.stringify({ o: se.overdue, open: se.open, m: se.maxCleanMin }));
    chk('단계 4: 효력 시각 없음 = 증가 0건', v.styleEffect(rows, { effMs: null }).rises.length === 0);
    const pf = path.join(vibeDir, 'orch', 'vision', 'plans.json'); fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify({ plans: { P616: { steps: [{ n: 1, proposal: 'A1' }, { n: 2, proposal: 'A2' }, { n: 3, proposal: 'A3' }, { n: 4, proposal: '' }] } } }));
    const st = { A1: { status: 'applied', appliedMs: E - 10 * H }, A2: { status: 'applied', appliedMs: E - 2 * H }, A3: { status: 'applying' } };
    const imp = { list: () => [], get: id => st[id] ? Object.assign({ id }, st[id]) : null, effectiveMsOf: p => p.appliedMs || null };
    v.init({ paths: () => ({ root, vibeDir }), vmDir: dir, memDir: mem, planFile: path.join(root, 'none.md'), mods: Object.assign({}, mods, { 'orch-improve': imp }), noTimer: true, settings: () => setting });
    const w1 = v.styleEffMs({ styleEffectPlan: 'P616' }); chk('단계 4: 앞 단계 3 반영 전 = 효력 없음 · 구현 대기 단계 3', w1.ms === null && /구현 대기: 단계 3/.test(w1.note), JSON.stringify(w1));
    JSON.parse(fs.readFileSync(pf, 'utf8')); fs.writeFileSync(pf, JSON.stringify({ plans: { P616: { steps: [{ n: 1, proposal: 'A1', status: 'applied' }, { n: 2, proposal: 'A2' }, { n: 3, proposal: 'A3' }, { n: 4, proposal: '' }] } } })); st.A1 = { status: 'superseded' };
    const w15 = v.styleEffMs({ styleEffectPlan: 'P616' }); chk('단계 4: 원장 단계 applied · 개선안 superseded = 대기 아님(단계 3 만 대기)', w15.ms === null && w15.note === '구현 대기: 단계 3', JSON.stringify(w15));
    st.A3 = { status: 'applied', appliedMs: E }; const w2 = v.styleEffMs({ styleEffectPlan: 'P616' }); chk('단계 4: 앞 단계 모두 반영 = 가장 늦은 효력(단계 3) · 판정 단계 4 는 안 봄', w2.ms === E && !w2.note, JSON.stringify(w2));
    chk('단계 4: 지시문 1-1 에 효력 뒤 판정(overdueAfterEff, limitH)', /overdueAfterEff/.test(v.buildPrompt({ visionMaxPerRun: 8 })) && /효력 전 증가\(newSum7d 중 effAt 전\)로 어긋남을 내지 않는다/.test(v.buildPrompt({ visionMaxPerRun: 8 })));
  }
  { // 2026-12-08 사용자 지시 '큰그림 점검은 컨설팅 업무에 포함되므로 하지 않도록': 기본(키 없음) = 단추, 주기 모두 건너뜀
    fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
    const r1 = await v.run(true); const r2 = await v.run(false);
    chk('12-08 기본 = 큰 그림 점검 안 함(단추, 주기)', /컨설팅에 포함/.test(String(r1 && r1.skipped)) && /컨설팅에 포함/.test(String(r2 && r2.skipped)), JSON.stringify([r1, r2]));
    const oc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
    chk('12-08 Overview Overall Review 칸 뺌(지금 점검, Fixes 단추, vsBody 없음), 사다리 = 자가진단 scLadder', !/id="vsRun"/.test(oc) && !/id="vsBody"/.test(oc) && !/id="vsFix"/.test(oc) && /id="scLadder"/.test(oc));
  }
  try { sc.dispose(); } catch { } v.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
