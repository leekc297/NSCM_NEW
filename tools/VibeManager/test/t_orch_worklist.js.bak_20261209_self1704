// orch-agent drain 시험(개선안 20261123121302_SELF, 2026-11-23). 실제 Claude 호출 없음
//   agentRules 밖 R12 사건 = '에이전트 담당 아님' 기록 1건(종전 무기록 건너뜀) · 다시 넣어도 1건 · 사건은 열림 유지
//   장부 순환(개선안 20261124093730_SELF, L4 단계 원장 20261124000718_VISION 단계 3): orch-selfcheck.js worklistCycle → orch-worklist.js tick → 진단 1회 → noteDiag
//     2026-11-24 00:00:24 S13|U3|idleInc 4건(20261123_115110_R12_ALL 729분 등, 조치 기록 0건) 재현 = 진단 간격 안에는 넘기지 않고, 간격 60분이 차면 진단 1회와 사건마다 기록 1건, 바로 다음 tick 은 0회
//   need-user 계약(개선안 20261126103110_SELF, L4 단계 원장 20261124000718_VISION 단계 4): S7 need-user 4건 표본 = 담당 사용자 1건, VMO 3건 · tick 이 VMO 담당을 다시 열어 넘김 · 끄기 = 종전
//   사용: node test/t_orch_worklist.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

if (process.argv[3] === '--cycle') { // orch-selfcheck worklistCycle + 실제 orch-worklist(사건·개선안·에이전트 모듈은 가짜, Claude 호출 없음)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-cycle-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const setCfg = o => fs.writeFileSync(hj, JSON.stringify({ orch: Object.assign({ worklistDueMin: 60, selfDiagGapMin: 60, agentRules: ['R1'], agentAllIncidents: false }, o) }));
  setCfg({});
  const p = { root, vibeDir }; const MIN = 60000; const T = Date.parse('2026-11-24T00:00:24+09:00');
  const AGES = { '20261123_115110_R12_ALL': 729, '20261123_141335_R12_ALL_3': 587, '20261123_161917_R12_ALL': 461, '20261123_171236_R12_ALL': 408 };
  const incs = Object.entries(AGES).map(([id, m]) => ({ id, rule: 'R12', status: 'open', title: `${id} 시험`, ms: T - m * MIN, actions: [] }));
  const watch = { list: () => incs, get: id => incs.find(i => i.id === id) || null, update: (id, patch, act) => { const i = incs.find(x => x.id === id); if (!i) return false; if (patch) Object.assign(i, patch); if (act) i.actions.push(Object.assign({ at: new Date().toISOString() }, act)); return true; } };
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': watch, 'orch-improve': { list: () => [] }, 'orch-agent': { status: () => ({ busy: false, on: true }) }, 'orch-ledger': null, 'orch-ladder': null } });
  const SC = require(path.join(dir, 'orch-selfcheck')); SC.init({ paths: () => p, vmDir: dir, timer: false, incidents: false, autoSync: false });
  let calls = []; const diag = async (manual, o) => { calls.push(o && o.incidents); return { ok: true, added: 0, dups: 0 }; };
  const tagged = i => i.actions.filter(a => String(a.what || '').startsWith(WL.TAG)).length;
  (async () => {
    // 1) 마지막 진단 59분 전 = 진단 간격 안 → 넘기지 않음(기다리는 사유 '진단 간격')
    let r = await SC.worklistCycle({ now: T, worklist: WL, diagnose: diag, lastDiagMs: T - 59 * MIN, chainBusy: false });
    chk('cycle: 진단 간격 60분 안 = 진단 0회, 기록 0건', calls.length === 0 && incs.every(i => tagged(i) === 0), JSON.stringify(r.items.map(i => i.wait)));
    chk('cycle: 4건 모두 장부에 담당 자가진단 진단', r.items.filter(i => i.owner === 'selfdiag').length === 4);
    // 2) 1분 뒤 간격 60분 참 → 진단 1회(사건 4건 묶음) + 사건마다 기록 1건
    r = await SC.worklistCycle({ now: T + MIN, worklist: WL, diagnose: diag, lastDiagMs: T - 59 * MIN, chainBusy: false });
    chk('cycle: 간격이 차면 진단 1회에 사건 4건', calls.length === 1 && (calls[0] || []).length === 4, JSON.stringify(calls));
    chk('cycle: 사건마다 조치 기록 1건', r.noted === 4 && incs.every(i => tagged(i) === 1), JSON.stringify(incs.map(i => tagged(i))));
    // 3) 바로 다음 tick(1분 뒤) = 기록 뒤 시한 60분 안 → 진단 0회 추가
    r = await SC.worklistCycle({ now: T + 2 * MIN, worklist: WL, diagnose: diag, lastDiagMs: T + MIN, chainBusy: false });
    chk('cycle: 다음 tick 진단 추가 0회, 기록 1건 유지', calls.length === 1 && incs.every(i => tagged(i) === 1));
    // 4) 진단 보류(에이전트 바쁨) = 기록 남기지 않음
    const inc5 = { id: 'T_busy_R12', rule: 'R12', status: 'open', title: '보류 시험', ms: T, actions: [] }; incs.push(inc5);
    r = await SC.worklistCycle({ now: T + 3 * MIN, worklist: WL, diagnose: async () => ({ busy: true }), lastDiagMs: T - 120 * MIN, chainBusy: false });
    chk('cycle: 진단 보류면 조치 기록 0건', r.noted === 0 && tagged(inc5) === 0 && (r.diagIds || []).join() === 'T_busy_R12', JSON.stringify(r.diagIds));
    // 5) 끄기 = 종전 경로
    setCfg({ worklistEnabled: false }); r = await SC.worklistCycle({ now: T + 200 * MIN, worklist: WL, diagnose: diag, lastDiagMs: 0, chainBusy: false });
    chk('cycle: worklistEnabled false = 장부 순환 안 함', r && r.off === true && calls.length === 1);
    try { SC.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
    console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
  })().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
  return;
}

if (process.argv[3] === '--contract') { // need-user 계약(개선안 20261126103110_SELF, L4 단계 원장 20261124000718_VISION 단계 4). 사건 4건 = 2026-11-24 S7 need-user 4건 표본(원인 글은 사건 파일 발췌)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-contract-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const setCfg = o => fs.writeFileSync(hj, JSON.stringify({ orch: Object.assign({ worklistDueMin: 60, selfDiagGapMin: 60, agentAllIncidents: false }, o) }));
  setCfg({});
  const p = { root, vibeDir }; const MIN = 60000; const T = Date.parse('2026-11-24T00:00:24+09:00');
  const A = (m, what) => ({ at: new Date(T - m * MIN).toISOString(), by: 'VMO', what });
  const incs = [
    { id: '20261120_094734_R5_SCP0028', rule: 'R5', status: 'need-user', ms: T - 86 * 60 * MIN, title: 'R5', actions: [A(86 * 60 - 4, 'Claude 조치 — 사용자 확인 필요 · 원인 engine: VM 감시기 판정 경합. orch-state.js:58 sweep()')], agent: { cause_class: 'engine', cause: 'VM 감시기 판정 경합. orch-state.js:58 sweep() 이 하위 PID 소멸을 보자마자 사라진 실행으로 옮김', next_for_user: '' } },
    { id: '20261120_094237_R3_SSP0005', rule: 'R3', status: 'need-user', ms: T - 86 * 60 * MIN, title: 'R3', actions: [A(86 * 60 - 5, 'Claude 조치 — 사용자 확인 필요 · 원인 engine: tools/VibeManager/orch-watch.js:108')], agent: { cause_class: 'engine', cause: 'R3 기준 통계 키가 화면 구분 없이 단계 키만 써서(tools/VibeManager/orch-watch.js:108)', next_for_user: '' } },
    { id: '20261120_104237_R7_ALL', rule: 'R7', status: 'need-user', ms: T - 85 * 60 * MIN, title: 'R7', actions: [A(85 * 60 - 1, 'Claude 종료 분류 응답 중 종료. stderr 와 로그 확인')] },
    { id: '20261120_201206_R5_SCP0028', rule: 'R5', status: 'need-user', ms: T - 76 * 60 * MIN, title: 'R5', actions: [A(76 * 60 - 8, 'Claude 조치 중단, 사용자 확인 필요 · 원인 engine: diff_verify.py 호출 #47 · 수정 2개 파일 · 허용 범위 밖 파일 변경 1개: tools/VibeManager/CHANGELOG.md')], agent: { cause_class: 'engine', cause: 'diff_verify.py 호출 #47 이 AS-IS MSSQL 세션 55 에서 997초째 끝나지 않음(tools/DbConn/dbconn.py:93)', next_for_user: '실행 중인 SCP0028 CheckList 를 멈추고 다시 실행할지 결정 필요' } },
  ];
  const enq = []; const watch = { list: () => incs, get: id => incs.find(i => i.id === id) || null, update: (id, patch, act) => { const i = incs.find(x => x.id === id); if (!i) return false; if (patch) Object.assign(i, patch); if (act) i.actions.push(Object.assign({ at: new Date(T).toISOString() }, act)); return true; } };
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': watch, 'orch-improve': { list: () => [], get: id => (id === '20261120_DONE_INC' ? { id, status: 'applied' } : id === '20261124_X_SELF' ? { id, status: 'pending' } : null) }, 'orch-agent': { status: () => ({ busy: false, on: true, enabled: true }), enqueue: (id, m, extra) => { enq.push({ id, extra }); return true; } }, 'orch-ledger': null, 'orch-ladder': null } });
  const own = w => Object.fromEntries(w.items.map(i => [i.id, i.owner]));
  let w = WL.build({ now: T, lastDiagMs: 0 }); let o = own(w);
  chk('contract: S7 need-user 4건 담당 사용자 또는 VMO', incs.every(i => o[i.id] === 'user' || o[i.id] === 'vmo'), JSON.stringify(o));
  chk('contract: 원인 VM 코드(orch-state.js, orch-watch.js) 2건 = VMO, 다음 행동 fix 개선안 생성', o['20261120_094734_R5_SCP0028'] === 'vmo' && o['20261120_094237_R3_SSP0005'] === 'vmo' && w.items.filter(i => i.next === 'fix 개선안 생성').length === 2);
  chk('contract: 사용자 행동 기록 없음(R7) = VMO, 원인 확인 이어 감', o['20261120_104237_R7_ALL'] === 'vmo' && w.items.find(i => i.id === '20261120_104237_R7_ALL').next === '원인 확인 이어 감');
  chk('contract: 사용자 행동 기록 있음 + 원인 VM 코드 아님 = 사용자, 기다리는 사유에 행동 표시', o['20261120_201206_R5_SCP0028'] === 'user' && /^사용자 확인: 실행 중인 SCP0028/.test(w.items.find(i => i.id === '20261120_201206_R5_SCP0028').wait));
  const r = WL.tick({ now: T, lastDiagMs: 0 });
  chk('contract: tick = VMO 담당 3건 다시 열고 에이전트에 계약 지시와 함께 넘김 · 사용자 담당 1건은 그대로', enq.length === 3 && enq.every(e => e.extra.includes('need-user 계약')) && incs.filter(i => i.status === 'open').length === 3 && incs.find(i => i.id === '20261120_201206_R5_SCP0028').status === 'need-user', JSON.stringify({ enq: enq.map(e => e.id), handed: r.handed }));
  chk('contract: 넘긴 사건마다 장부 기록 1건(다음 행동 포함)', incs.filter(i => i.actions.some(a => /need-user 계약\(.*다음 행동/.test(a.what))).length === 3);
  const pr = { id: 'P_R5', rule: 'R5', status: 'need-user', ms: T, title: 'p', proposal: '20261124_X_SELF', actions: [], agent: { cause_class: 'engine', cause: 'orch-watch.js', next_for_user: '' } }; incs.push(pr);
  w = WL.build({ now: T, lastDiagMs: 0 }); { const it = w.items.find(i => i.id === 'P_R5'); chk('contract: 개선안 붙은 need-user = VMO, 기다리는 사유 개선안 진행', it.owner === 'vmo' && /개선안 20261124_X_SELF 진행/.test(it.wait)); }
  pr.proposal = '20261120_DONE_INC'; w = WL.build({ now: T, lastDiagMs: 0 }); { const it = w.items.find(i => i.id === 'P_R5'); chk('contract: 붙은 개선안 반영 끝(applied) = VMO, 기다리는 사유 없음, 다음 행동 확인 뒤 닫기', it.owner === 'vmo' && !it.wait && it.next === '개선안 결과 확인 뒤 사건 닫기', JSON.stringify(it)); }
  { // 개선안 20261128162907_SELF: 자동 반영 대상 개선안이 붙어 조치 중(handler autoapply)인 사건 = 시한이 지나도 '개선안 진행' 대기(에이전트에 다시 넘기지 않음)
    const aa = { id: 'P_AA', rule: 'R10', status: 'acting', ms: T - 120 * MIN, title: 'aa', proposal: '20261124_X_SELF', handler: { by: 'autoapply', ref: '20261124_X_SELF', at: '' }, actions: [] }; incs.push(aa);
    const it = WL.build({ now: T, lastDiagMs: 0 }).items.find(i => i.id === 'P_AA');
    chk('contract: 자동 반영 개선안 붙은 조치 중 사건 = VMO, 기다리는 사유 개선안 진행', it && it.owner === 'vmo' && /개선안 20261124_X_SELF 진행/.test(it.wait), JSON.stringify(it));
    incs.splice(incs.indexOf(aa), 1);
  }
  chk('contract: 기록 글의 허용 범위 밖 CHANGELOG.md 부기는 원인으로 읽지 않음(201206 = 사용자)', WL.needUserContract(incs.find(i => i.id === '20261120_201206_R5_SCP0028')).owner === 'user');
  setCfg({ needUserContract: false }); incs.forEach(i => { i.status = 'need-user'; }); o = own(WL.build({ now: T, lastDiagMs: 0 }));
  chk('contract: needUserContract false = 종전(규칙 담당 에이전트, 코드 조치)', o['20261120_094734_R5_SCP0028'] === 'agent' && o['20261120_104237_R7_ALL'] === 'code', JSON.stringify(o));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

if (process.argv[3] === '--drain') { // 실제 orch-watch + orch-agent(R12 는 Claude 까지 가지 않음)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-drain-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: true, agentRules: ['R1'], agentAllIncidents: false } }));
  const p = { root, vibeDir, claude: 'none', claudeModel: '' };
  const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
  watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
  (async () => {
    const inc = watch.raise('R12', { screen: '', sig: 'R12|S13|U13|t', key: 'S13', title: 'VM 자가진단 S13 시험', evidence: {} });
    await new Promise(r => setTimeout(r, 400)); agent.enqueue(inc.id, false); await new Promise(r => setTimeout(r, 400));
    const acts = (watch.get(inc.id) || {}).actions || [];
    chk('drain: agentRules 밖 R12 = 담당 아님 기록 1건(종전 0건)', acts.filter(a => /^에이전트 담당 아님/.test(a.what)).length === 1, JSON.stringify(acts));
    { const h = (watch.get(inc.id) || {}); chk('drain: 담당 밖 R12 = handler by selfdiag, ref 빈 값, progressAt 기록(개선안 20261126183041_SELF)', h.handler && h.handler.by === 'selfdiag' && h.handler.ref === '' && !!h.progressAt, JSON.stringify(h.handler)); }
    agent.enqueue(inc.id, false); await new Promise(r => setTimeout(r, 400));
    chk('drain: 다시 넣어도 담당 아님 기록은 1건 유지', ((watch.get(inc.id) || {}).actions || []).filter(a => /^에이전트 담당 아님/.test(a.what)).length === 1);
    chk('drain: 사건은 열림 유지', (watch.get(inc.id) || {}).status === 'open');
    try { agent.dispose(); } catch { } try { watch.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
    console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
  })().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
  return;
}

if (process.argv[3] === '--purpose') { // 목적 원장 남은 구현 → 개선안(개선안 20261129140134_VISION). 개선안 저장은 실제 orch-improve(임시 폴더)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-purpose-')); const vibeDir = path.join(root, '.vibe'); const W = (f, v) => { const q = path.join(root, f); fs.mkdirSync(path.dirname(q), { recursive: true }); fs.writeFileSync(q, JSON.stringify(v, null, 1)); };
  W('tools/Harness/harness.json', { orch: {} });
  const led = { note: 'n', purposes: { checklistTime: { title: 'CheckList 30분', items: ['D2', 'D3', 'D4', 'D9', 'D1'].map(id => ({ id, text: `${id} 구현`, status: id === 'D1' ? 'done' : 'open' })) } } }; const pf = '.vibe/orch/purpose_ledger.json'; W(pf, led);
  const p = { root, vibeDir, claude: 'none', claudeModel: '' }; require(path.join(dir, 'orch-agent')).init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
  const imp = require(path.join(dir, 'orch-improve')); const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': { list: () => [] }, 'orch-improve': imp, 'orch-agent': null, 'orch-ledger': null, 'orch-ladder': null } });
  const cnt = id => imp.list().filter(x => new RegExp(`속도 구현 ${id}:`).test(x.title)).length; const item = id => JSON.parse(fs.readFileSync(path.join(root, pf), 'utf8')).purposes.checklistTime.items.find(i => i.id === id);
  const r1 = WL.tick({ now: Date.now() });
  chk('purpose: 첫 점검 = D2, D3, D4 개선안 각 1건, 대상 모르는 D9 와 done 인 D1 은 등록 안 함', r1.purpose.added.length === 3 && ['D2', 'D3', 'D4'].every(i => cnt(i) === 1) && imp.list().length === 3 && r1.purpose.noTarget.join() === 'checklistTime|D9', JSON.stringify(r1.purpose));
  { const x = imp.list().find(q => /D2:/.test(q.title)); chk('purpose: 대상 E2E, fix, 대조 조건(ledger_diff.py 차이 0건), 측정 없으면 done 안 함', x.targets.includes('tools/E2E/fixtures/test.ts') && x.impact === 'fix' && /ledger_diff\.py 차이 0건/.test(x.before_after) && /측정하지 않으면/.test(x.before_after));
    const vi = imp.verifyItems(x, { gated: true }); chk('purpose: 검증 항목 = 반영할 때 1건, CheckList 대조는 반영 뒤 확인', vi.gate.length === 1 && vi.items.some(i => i.when === 'later' && /ledger_diff/.test(i.text)), JSON.stringify(vi.items.map(i => i.when))); }
  for (const x of imp.list()) if (/D3:/.test(x.title)) { x.status = 'apply-failed'; imp.save(x); } else if (/D4:/.test(x.title)) { x.status = 'rejected'; imp.save(x); }
  const r2 = WL.tick({ now: Date.now() }); chk('purpose: 두 번째 점검 = 늘지 않음(반영 실패, 반려 포함)', imp.list().length === 3 && r2.purpose.added.length === 0 && r2.purpose.waiting.length === 3, JSON.stringify(r2.purpose));
  const A = Date.parse('2026-11-30T10:00:00'); const x2 = imp.list().find(q => /D2:/.test(q.title)); Object.assign(x2, { status: 'applied', appliedMs: A, needsReload: false }); imp.save(x2);
  let r = WL.purposeTick(); chk('purpose: 반영했어도 대조 없음 = open', r.done.length === 0 && item('D2').status === 'open' && r.waiting.some(q => /D2$/.test(q.item) && q.why === '전후 원장 대조 없음'));
  const V = 'Doc/verify/SCP0028/'; const diff = o => W(V + 'ledger_diff.json', Object.assign({ at: '2026-11-30 14:00:00', before: '기준선 D2_before', rows_before: 10, rows_after: 10, same: true }, o)); W(V + 'baseline/D2_before/baseline.json', { at: '2026-11-30 09:00:00' }); W(V + 'run_timing.json', [{ run_at: '2026-11-30 11:00:00', wall_min: 60, stage_min: { e2e: 30 } }]);
  const still = (n, f) => { f(); const q = WL.purposeTick(); chk(`purpose: ${n} = open`, q.done.length === 0 && item('D2').status === 'open'); };
  still('차이 있음', () => diff({ same: false })); still('반영 전 대조', () => diff({ at: '2026-11-30 09:30:00' })); still('측정이 끝나기 전 대조', () => diff({ at: '2026-11-30 11:30:00' }));
  still('원장 0행', () => diff({ rows_before: 0, rows_after: 0 }));
  still('반영 뒤 만든 기준선', () => { diff({}); W(V + 'baseline/D2_before/baseline.json', { at: '2026-11-30 10:30:00' }); });
  still('반영 뒤 E2E 측정 없음', () => { W(V + 'baseline/D2_before/baseline.json', { at: '2026-11-30 09:00:00' }); W(V + 'run_timing.json', [{ run_at: '2026-11-30 11:00:00', wall_min: 5, stage_min: { docs: 5 } }]); });
  W(V + 'run_timing.json', [{ run_at: '2026-11-30 11:00:00', wall_min: 60, stage_min: { e2e: 30 } }]); r = WL.purposeTick();
  chk('purpose: 반영 뒤 측정과 차이 0건 = D2 만 done, 사유 기록, 다른 항목 그대로', r.done.join() === 'checklistTime|D2' && item('D2').status === 'done' && /SCP0028/.test(item('D2').doneWhy) && item('D3').status === 'open' && item('D4').status === 'open', JSON.stringify(item('D2')));
  W(pf, led); W('tools/Harness/harness.json', { orch: { purposeItems: false } }); r = WL.purposeTick(); chk('purpose: purposeItems false = 등록, 완료 처리 안 함', r.added.length === 0 && r.done.length === 0 && item('D2').status === 'open');
  try { require(path.join(dir, 'orch-agent')).dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

if (process.argv[3] === '--repair') { // 재진단 stop 뒤 새 반영 실패가 난 안(개선안 20261130120614_SELF). 개선안 모듈은 가짜
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-repair-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { worklistDueMin: 60 } }));
  const T1 = '2026-11-27T10:00:00+09:00', T2 = '2026-11-27T11:00:00+09:00'; const now = Date.parse('2026-11-27T13:00:00+09:00'); const F = at => ({ at, by: 'VMO', what: '반영 실패. 검증 실패' });
  const mk = (id, failAt, repAt, decision, o) => Object.assign({ id, status: 'apply-failed', title: id, history: [F(failAt)], repair: { at: repAt, decision } }, o);
  const all = [mk('NEWFAIL', T2, T1, 'stop', { needsUser: true }), mk('STOP', T1, T2, 'stop', { needsUser: true }), mk('RETRY', T1, T2, 'retry'), mk('HOLD', T2, T1, 'stop', { userHold: true, needsUser: true })]; const g = id => all.find(p => p.id === id);
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => ({ root, vibeDir }), mods: { 'orch-watch': { list: () => [] }, 'orch-improve': { list: () => all, get: g, save: () => true }, 'orch-agent': null, 'orch-ledger': null, 'orch-ladder': null } });
  const x = { now, autoEligible: () => ({ ok: true, kind: 'code' }) }; const r = WL.tick(x); const w = id => WL.build(x).items.find(i => i.id === id).wait;
  chk('repair: stop 뒤 새 반영 실패 = repair, needsUser 비움, 종전 판단은 repairPrev', g('NEWFAIL').repair === null && g('NEWFAIL').needsUser === false && (g('NEWFAIL').repairPrev || {}).decision === 'stop', JSON.stringify(g('NEWFAIL')));
  chk('repair: 비운 안의 기다리는 사유 = 반영 실패 진단 대기열', w('NEWFAIL') === '반영 실패 진단 대기열', w('NEWFAIL'));
  chk('repair: 다시 시도 안 = 종전대로 repair 비움', g('RETRY').repair === null);
  chk('repair: 새 실패 없는 stop, userHold = 넘기지 않음, repair 그대로', ['STOP', 'HOLD'].every(i => g(i).repair && g(i).repair.decision === 'stop' && g(i).needsUser === true && /^사용자 확인/.test(w(i))) && r.handed.map(h => h.id).sort().join() === 'NEWFAIL,RETRY', JSON.stringify(r.handed));
  // 다시 진단해 또 stop 이면 사람 판단 대기로 돌아가고 시한이 지나도 다시 넘기지 않음
  Object.assign(g('NEWFAIL'), { repair: { at: '2026-11-27T13:05:00+09:00', decision: 'stop' }, needsUser: true }); const r2 = WL.tick(Object.assign({}, x, { now: now + 3 * 3600000 }));
  chk('repair: 다시 진단 stop = 사람 판단 대기, 다시 넘김 0건', !r2.handed.some(h => h.id === 'NEWFAIL') && !!g('NEWFAIL').repair && /^사용자 확인/.test(w('NEWFAIL')), w('NEWFAIL'));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

if (process.argv[3] === '--approved') { // 이미 승인한 안의 담당과 기다리는 사유(개선안 20261130154213_SELF, R305). 개선안 모듈은 가짜
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-approved-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { worklistDueMin: 60 } }));
  const now = Date.parse('2026-11-30T16:00:00+09:00'); const mk = (id, status, o) => Object.assign({ id, status, title: id, ms: now - 120 * 60000, targets: ['tools/VibeManager/a.js'], history: [] }, o); const aw = why => ({ by: '사용자', ms: now - 120 * 60000, why });
  const all = [mk('WHY', 'pending', { approvedWait: aw('에이전트가 다른 조치 중') }), mk('NOTE', 'pending', { approvedWait: aw(''), waitNote: '창 다시 로드 대기' }), mk('SESS', 'pending', { approvedWait: aw(''), targets: ['.claude/hooks/h.js (신규)'], waitNote: '승인됨. Claude Code 세션에서 반영' }),
    mk('SESS2', 'pending', { approvedWait: aw('다른 사유'), targets: ['.claude/settings.json'] }), mk('FAILED', 'apply-failed', { approvedWait: aw('에이전트가 다른 조치 중'), repair: { at: '2026-11-30T15:00:00+09:00', decision: 'stop' } }), mk('NOWHY', 'pending', { approvedWait: aw('') }),
    mk('PEND', 'pending'), mk('PFAIL', 'apply-failed')]; const g = id => all.find(p => p.id === id);
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => ({ root, vibeDir }), mods: { 'orch-watch': { list: () => [] }, 'orch-improve': { list: () => all, get: g, save: () => true }, 'orch-agent': null, 'orch-ledger': null, 'orch-ladder': null } });
  const x = { now, autoEligible: () => ({ ok: false }) }; const it = id => WL.build(x).items.find(i => i.id === id); const is = (id, o, w) => it(id).owner === o && it(id).wait === w;
  chk('approved: 사유 = 자동 반영, 승인됨과 사유', is('WHY', 'autoapply', '승인됨. 에이전트가 다른 조치 중'), JSON.stringify(it('WHY')));
  chk('approved: 사유 없으면 waitNote', is('NOTE', 'autoapply', '승인됨. 창 다시 로드 대기'));
  chk('approved: 세션 전용 대상 = 세션 반영 대기', ['SESS', 'SESS2'].every(i => is(i, 'autoapply', '승인됨. Claude Code 세션 반영 대기')), it('SESS').wait);
  chk('approved: 반영 실패 뒤 다시 승인한 안도 같은 처리', is('FAILED', 'autoapply', '승인됨. 에이전트가 다른 조치 중'), JSON.stringify(it('FAILED')));
  chk('approved: 승인 전 안은 종전대로 사용자', is('PEND', 'user', '사용자 승인 대기') && is('PFAIL', 'user', '사용자 판단(승인 대상 또는 반려 사유 있음)'));
  const r = WL.tick(x); chk('approved: 사유 없는 안만 시한 뒤 자동 반영에 다시 넘김', r.handed.map(h => `${h.id}:${h.owner}`).join() === 'NOWHY:autoapply', JSON.stringify(r.handed));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

// drain 은 자식 프로세스로 돌림(실제 모듈 상태를 이 프로세스와 섞지 않음)
const ch = cp.spawnSync(process.execPath, [__filename, dir, '--drain'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(ch.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('drain 자식 시험 통과', ch.status === 0, String(ch.stderr || '').slice(-400));
const cy = cp.spawnSync(process.execPath, [__filename, dir, '--cycle'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(cy.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('장부 순환 자식 시험 통과', cy.status === 0, String(cy.stderr || '').slice(-400));
const ct = cp.spawnSync(process.execPath, [__filename, dir, '--contract'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(ct.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('need-user 계약 자식 시험 통과', ct.status === 0, String(ct.stderr || '').slice(-400));
const pu = cp.spawnSync(process.execPath, [__filename, dir, '--purpose'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(pu.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('목적 원장 남은 구현 자식 시험 통과', pu.status === 0, String(pu.stderr || '').slice(-400));
const rp = cp.spawnSync(process.execPath, [__filename, dir, '--repair'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(rp.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('재진단 stop 뒤 새 실패 자식 시험 통과', rp.status === 0, String(rp.stderr || '').slice(-400));
const av = cp.spawnSync(process.execPath, [__filename, dir, '--approved'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(av.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('승인한 안 대기 자식 시험 통과', av.status === 0, String(av.stderr || '').slice(-400));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
