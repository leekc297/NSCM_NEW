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
    chk('cycle: 4건 장부에 담당 자가진단 진단', r.items.filter(i => i.owner === 'selfdiag').length === 4);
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
    // 4-1) 개선안 20261202030056_SELF: 진단 성공이면 handler 있는 사건의 progressAt 갱신(표본 20261202_000107_R12_ALL handler {by selfdiag, ref 빈 값})
    //   종전: 조치 기록만 남기고 progressAt 처음 값 그대로 → orch-usercheck U3 가 진단한 사건을 다시 올림
    incs.length = 0; const OLD = '2026-11-23T21:45:24+09:00'; const NOW1 = T + 10 * MIN;
    const one = async (id, withHandler, dres, at) => { const inc = { id, rule: 'R12', status: 'open', title: `${id} 시험`, ms: T - 145 * MIN, actions: [] }; if (withHandler) { inc.handler = { by: 'selfdiag', ref: '', at: OLD }; inc.progressAt = OLD; } incs.length = 0; incs.push(inc); const rr = await SC.worklistCycle({ now: at, worklist: WL, diagnose: async () => dres, lastDiagMs: T - 120 * MIN, chainBusy: false }); return { inc, rr }; };
    let o = await one('T_ok_R12', true, { ok: true, added: 2 }, NOW1);
    chk('cycle: 진단 성공 + handler = progressAt 이 넘긴 시각', o.inc.progressAt !== OLD && Date.parse(o.inc.progressAt) === NOW1 && tagged(o.inc) === 1, `${o.inc.progressAt} noted ${o.rr.noted}`);
    o = await one('T_fail_R12', true, { ok: false, why: '시험 실패' }, NOW1 + MIN);
    chk('cycle: 진단 실패 = progressAt 그대로, 조치 기록 1건', o.inc.progressAt === OLD && tagged(o.inc) === 1, `${o.inc.progressAt} 기록 ${tagged(o.inc)}`);
    o = await one('T_skip_R12', true, { skipped: true, why: '시험 생략' }, NOW1 + 2 * MIN);
    chk('cycle: 진단 생략 = progressAt 그대로', o.inc.progressAt === OLD && tagged(o.inc) === 1, `${o.inc.progressAt} 기록 ${tagged(o.inc)}`);
    o = await one('T_nohandler_R12', false, { ok: true, added: 1 }, NOW1 + 3 * MIN);
    chk('cycle: handler 없는 사건 = progressAt 생기지 않음', !('progressAt' in o.inc) && tagged(o.inc) === 1, `${o.inc.progressAt} 기록 ${tagged(o.inc)}`);
    // 5) 끄기 = 종전 경로
    setCfg({ worklistEnabled: false }); r = await SC.worklistCycle({ now: T + 200 * MIN, worklist: WL, diagnose: diag, lastDiagMs: 0, chainBusy: false });
    chk('cycle: worklistEnabled false = 장부 순환 안 함', r && r.off === true && calls.length === 1);
    try { SC.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
    console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
  })().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
  return;
}

if (process.argv[3] === '--ref') { // 개선안 20261201120856_SELF: 자가진단 담당 사건의 handler.ref 개선안이 처리 중이면 다시 넘기지 않음
  //   표본 = 2026-12-01 20261201_090105_R12_ALL(ref 20261201090516_SELF pending, worklist.json 12:04:18 handed 3)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-ref-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { worklistDueMin: 60, selfDiagGapMin: 60, agentRules: ['R1'], agentAllIncidents: false } }));
  const p = { root, vibeDir }; const MIN = 60000; const T = Date.parse('2026-12-01T12:04:18+09:00');
  const props = [{ id: '20261201090516_SELF', status: 'pending' }, { id: 'P_APPLIED', status: 'applied' }, { id: 'P_REJ', status: 'rejected' }, { id: 'P_APPR', status: 'approved' }, { id: 'P_FAIL', status: 'apply-failed' },
    { id: 'S_OLD', status: 'superseded', supersededBy: 'S_NEW' }, { id: 'S_NEW', status: 'applying' }, { id: 'S_OLD2', status: 'superseded', supersededBy: 'S_DONE' }, { id: 'S_DONE', status: 'applied' }];
  const REF = { '20261201_090105_R12_ALL': '20261201090516_SELF', I_APPLIED: 'P_APPLIED', I_REJ: 'P_REJ', I_EMPTY: '', I_NOPE: 'P_NOPE', I_APPR: 'P_APPR', I_FAIL: 'P_FAIL', I_SUP: 'S_OLD', I_SUP_DONE: 'S_OLD2' };
  const incs = Object.entries(REF).map(([id, ref]) => ({ id, rule: 'R12', status: 'open', title: `${id} 시험`, ms: T - 300 * MIN, handler: { by: 'selfdiag', ref, at: '2026-12-01T09:05:16+09:00' }, actions: [{ at: new Date(T - 120 * MIN).toISOString(), by: 'VMO', what: '열린 일 장부: 이전 넘김' }] }));
  const watch = { list: () => incs, get: id => incs.find(i => i.id === id) || null, update: () => true };
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': watch, 'orch-improve': { list: () => [], get: id => props.find(q => q.id === id) || null }, 'orch-agent': { status: () => ({ busy: false, on: true }) }, 'orch-ledger': null, 'orch-ladder': null } });
  // 다시 넘김 3번 기록이 있는 상태(090105 handed 3) = 진행 중 안이면 막힘으로도 세지 않음
  fs.writeFileSync(path.join(vibeDir, 'orch', 'worklist.json'), JSON.stringify({ handoffs: { '20261201_090105_R12_ALL': { n: 3, lastMs: T - 120 * MIN, owner: 'selfdiag' } } }));
  const r = WL.tick({ now: T, lastDiagMs: T - 120 * MIN });
  const it = id => r.items.find(i => i.id === id) || {}; const inDiag = id => r.diagIds.includes(id);
  chk('ref: pending 개선안 붙은 R12 = 시한 넘겨도 개선안 진행 대기, diagIds 없음', it('20261201_090105_R12_ALL').overdue && it('20261201_090105_R12_ALL').wait === '개선안 20261201090516_SELF 진행' && !inDiag('20261201_090105_R12_ALL'), JSON.stringify(it('20261201_090105_R12_ALL')));
  chk('ref: 다시 넘김 3번 기록이 있어도 진행 중 안이면 막힘 아님', !r.stuck.some(s => s.id === '20261201_090105_R12_ALL'), JSON.stringify(r.stuck));
  chk('ref: approved, apply-failed = 개선안 진행 대기', it('I_APPR').wait === '개선안 P_APPR 진행' && it('I_FAIL').wait === '개선안 P_FAIL 진행' && !inDiag('I_APPR') && !inDiag('I_FAIL'));
  chk('ref: applied, rejected, ref 빈 값, 개선안 없음 = 종전대로 diagIds', ['I_APPLIED', 'I_REJ', 'I_EMPTY', 'I_NOPE'].every(inDiag) && ['I_APPLIED', 'I_REJ', 'I_EMPTY', 'I_NOPE'].every(i => !it(i).wait), JSON.stringify(r.diagIds));
  chk('ref: superseded = 이어진 안 상태(applying 대기, applied 넘김)', it('I_SUP').wait === '개선안 S_NEW 진행' && !inDiag('I_SUP') && inDiag('I_SUP_DONE') && !it('I_SUP_DONE').wait, JSON.stringify([it('I_SUP').wait, it('I_SUP_DONE').wait]));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

if (process.argv[3] === '--own') { // 개선안 20261213004643_INC: 에이전트, 코드 조치 담당 사건의 자기 개선안(inc.proposal)이 열려 있으면 handler 가 다른 안으로 바뀌어도 다시 넘기지 않음
  //   표본 = 20261212_212917_R12_ALL(자기 안 20261212144520_INC, handler 가 20261212215625_SELF 로 바뀐 뒤 다시 넘김)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-own-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { worklistDueMin: 60, selfDiagGapMin: 60, agentAllIncidents: true } }));
  const MIN = 60000; const T = Date.parse('2026-12-12T23:52:00+09:00');
  const props = [{ id: 'P_PEND', status: 'pending' }, { id: 'P_DONE', status: 'applied' }, { id: 'P_REJ', status: 'rejected' }, { id: 'P_OTHER', status: 'pending' }, { id: 'S_OLD', status: 'superseded', supersededBy: 'P_PEND' }, { id: 'P_EFF', status: 'applied', appliedMs: T - 5 * MIN }];
  const mk = (id, proposal, ref, o) => Object.assign({ id, rule: 'R12', status: 'open', title: id, ms: T - 300 * MIN, proposal, handler: ref === null ? undefined : { by: 'selfdiag', ref, at: '' }, actions: [{ at: new Date(T - 120 * MIN).toISOString(), by: 'VMO', what: '개선안 연결' }] }, o);
  const incs = [mk('I_OWN', 'P_PEND', 'P_OTHER'), mk('I_SUP', 'S_OLD', 'P_DONE'), mk('I_DONE', 'P_DONE', 'P_OTHER'), mk('I_REJ', 'P_REJ', 'P_OTHER'), mk('I_REF', '', 'P_OTHER'), mk('I_NONE', '', null), mk('I_CODE', 'P_PEND', 'P_OTHER', { rule: 'R7' }), mk('I_CUR', 'P_PEND', 'P_OTHER'), mk('I_EFF', 'P_EFF', null, { actions: [] })];
  const enq = []; const watch = { list: () => incs, get: id => incs.find(i => i.id === id) || null, update: () => true };
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => ({ root, vibeDir }), mods: { 'orch-watch': watch, 'orch-improve': { list: () => [], get: id => props.find(q => q.id === id) || null, effectiveMsOf: q => Number(q && q.appliedMs) || null }, 'orch-agent': { status: () => ({ busy: true, on: true, enabled: true, current: 'I_CUR' }), enqueue: id => { enq.push(id); return true; } }, 'orch-ledger': null, 'orch-ladder': null } });
  const r = WL.tick({ now: T, lastDiagMs: 0 }); const it = id => r.items.find(i => i.id === id) || {};
  const held = (id, w) => it(id).overdue === true && it(id).wait === w && !enq.includes(id); const again = id => it(id).overdue === true && !it(id).wait && enq.includes(id);
  chk('own: 자기 안 pending, handler 는 다른 안 = 시한이 지나도 다시 넘기지 않음', it('I_OWN').owner === 'agent' && held('I_OWN', '개선안 P_PEND 진행'), JSON.stringify(it('I_OWN')));
  chk('own: 자기 안 superseded, 이어진 안 pending = 다시 넘기지 않음', held('I_SUP', '개선안 P_PEND 진행'), it('I_SUP').wait);
  chk('own: 자기 안 applied = handler.ref 안이 열려 있어도 시한 뒤 다시 넘김', again('I_DONE'), JSON.stringify(it('I_DONE')));
  chk('own: 자기 안 rejected = 시한 뒤 다시 넘김', again('I_REJ'), it('I_REJ').wait);
  chk('own: 자기 안 없음, handler.ref 안 pending = 다시 넘기지 않음', held('I_REF', '개선안 P_OTHER 진행'), it('I_REF').wait);
  chk('own: 자기 안과 ref 없음 = 시한 뒤 다시 넘김', again('I_NONE'), it('I_NONE').wait);
  chk('own: 코드 조치 담당(R7)도 같은 기준', it('I_CODE').owner === 'code' && held('I_CODE', '개선안 P_PEND 진행'), it('I_CODE').wait);
  chk('own: 조치 중 표시가 먼저', held('I_CUR', '조치 중'), it('I_CUR').wait);
  // 개선안 20261215231345_SELF: 자기 안 applied 효력 5분 전, 마지막 기록 300분 전 = 시한 = 효력 시각 + 60분, 다시 넘김 0건
  chk('own: 자기 안 applied 효력 5분 전 = 시한을 효력 시각부터 셈, 다시 넘기지 않음', it('I_EFF').overdue === false && it('I_EFF').dueMs === T + 55 * MIN && !enq.includes('I_EFF'), JSON.stringify(it('I_EFF')));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}

if (process.argv[3] === '--contract') { // need-user 계약(개선안 20261126103110_SELF, L4 단계 원장 20261124000718_VISION 단계 4). 사건 4건 = 2026-11-24 S7 need-user 4건 표본(원인 글은 사건 파일 발췌)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-contract-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const setCfg = o => fs.writeFileSync(hj, JSON.stringify({ orch: Object.assign({ worklistDueMin: 60, selfDiagGapMin: 60, agentAllIncidents: false }, o) }));
  setCfg({});
  const p = { root, vibeDir }; const MIN = 60000; const T = Date.parse('2026-11-24T00:00:24+09:00');
  const A = (m, what) => ({ at: new Date(T - m * MIN).toISOString(), by: 'VMO', what });
  const incs = [
    { id: '20261120_094734_R5_SCP0028', rule: 'R5', status: 'need-user', ms: T - 86 * 60 * MIN, title: 'R5', actions: [A(86 * 60 - 4, 'Claude 조치, 사용자 확인 필요. 원인 engine: VM 감시기 판정 경합. orch-state.js:58 sweep()')], agent: { cause_class: 'engine', cause: 'VM 감시기 판정 경합. orch-state.js:58 sweep() 이 하위 PID 소멸을 보자마자 사라진 실행으로 옮김', next_for_user: '' } },
    { id: '20261120_094237_R3_SSP0005', rule: 'R3', status: 'need-user', ms: T - 86 * 60 * MIN, title: 'R3', actions: [A(86 * 60 - 5, 'Claude 조치, 사용자 확인 필요. 원인 engine: tools/VibeManager/orch-watch.js:108')], agent: { cause_class: 'engine', cause: 'R3 기준 통계 키가 화면 구분 없이 단계 키만 써서(tools/VibeManager/orch-watch.js:108)', next_for_user: '' } },
    { id: '20261120_104237_R7_ALL', rule: 'R7', status: 'need-user', ms: T - 85 * 60 * MIN, title: 'R7', actions: [A(85 * 60 - 1, 'Claude 종료 분류 응답 중 종료. stderr 와 로그 확인')] },
    { id: '20261120_201206_R5_SCP0028', rule: 'R5', status: 'need-user', ms: T - 76 * 60 * MIN, title: 'R5', actions: [A(76 * 60 - 8, 'Claude 조치 중단, 사용자 확인 필요. 원인 engine: diff_verify.py 호출 #47, 수정 2개 파일, 허용 범위 밖 파일 변경 1개: tools/VibeManager/CHANGELOG.md')], agent: { cause_class: 'engine', cause: 'diff_verify.py 호출 #47 이 AS-IS MSSQL 세션 55 에서 997초째 끝나지 않음(tools/DbConn/dbconn.py:93)', next_for_user: '실행 중인 SCP0028 CheckList 를 멈추고 다시 실행할지 결정 필요' } },
  ];
  const enq = []; const watch = { list: () => incs, get: id => incs.find(i => i.id === id) || null, update: (id, patch, act) => { const i = incs.find(x => x.id === id); if (!i) return false; if (patch) Object.assign(i, patch); if (act) i.actions.push(Object.assign({ at: new Date(T).toISOString() }, act)); return true; } };
  const cprops = {}; const realImp = require(path.join(dir, 'orch-improve')); // 개선안 20261215011508_SELF: 효력 시각 사례용 안(창 로드 기록 없음 = [])
  const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': watch, 'orch-improve': { list: () => [], get: id => cprops[id] || (id === '20261120_DONE_INC' ? { id, status: 'applied' } : id === '20261124_X_SELF' ? { id, status: 'pending' } : null), effectiveMsOf: q => realImp.effectiveMsOf(q, []) }, 'orch-agent': { status: () => ({ busy: false, on: true, enabled: true }), enqueue: (id, m, extra) => { enq.push({ id, extra }); return true; } }, 'orch-ledger': null, 'orch-ladder': null } });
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
  { // 개선안 20261210222930_SELF: 중지한 화면의 사람 확인 사건(개선안 글의 stopHold = orch-watch holdOnCancel 이 쓰는 cancelHold)은 시한이 지나도 다시 열지 않음. 표시 없는 같은 사건은 종전대로 넘김
    const HOLD = '2026-11-23T21:00:00+09:00'; const mk = (id, rule, o) => Object.assign({ id, rule, status: 'need-user', ms: T - 180 * MIN, title: id, screen: 'SSP0046', actions: [], agent: { cause_class: 'unknown', cause: '원인 미확인', next_for_user: '' } }, o);
    const held = [mk('H_R1', 'R1', { cancelHold: HOLD }), mk('H_R12', 'R12', { cancelHold: HOLD }), mk('H_DONE', 'R1', { cancelHold: HOLD, proposal: '20261120_DONE_INC' })]; const free = mk('H_FREE', 'R1');
    const prop = mk('H_PROP', 'R1', { cancelHold: HOLD, proposal: '20261124_X_SELF' }); incs.push(...held, free, prop); enq.length = 0;
    const rh = WL.tick({ now: T, lastDiagMs: 0 }); const it = id => rh.items.find(i => i.id === id) || {}; const ids = held.map(i => i.id);
    chk('contract: 중지 표시 사건 = 사람 확인 유지, 기다리는 사유 사용자 중지', held.every(i => i.status === 'need-user' && i.actions.length === 0 && it(i.id).overdue && /^사용자 중지/.test(it(i.id).wait)), JSON.stringify(ids.map(i => it(i).wait)));
    chk('contract: 중지 표시 사건 = 에이전트 대기열, 진단 대상, 막힘에 없음', !enq.some(e => ids.includes(e.id)) && !rh.diagIds.some(i => ids.includes(i)) && !rh.stuck.some(s => ids.includes(s.id)), JSON.stringify({ enq: enq.map(e => e.id), diag: rh.diagIds }));
    chk('contract: 중지 표시 없는 같은 사건 = 종전대로 다시 열고 넘김', free.status === 'open' && enq.some(e => e.id === 'H_FREE'));
    chk('contract: 중지 표시가 있어도 진행 중 개선안 사유는 그대로', /개선안 20261124_X_SELF 진행/.test(it('H_PROP').wait) && prop.status === 'need-user', it('H_PROP').wait);
    for (const i of [...held, free, prop]) incs.splice(incs.indexOf(i), 1);
  }
  { // 개선안 20261215011508_SELF: 개선안이 막 반영된 사건 = 시한을 효력 시각부터 셈. planned 안, 창 다시 로드 대기 안 = 기다리는 사유
    //   표본 = 2026-12-15 01:12 넘김 사례(20261213023714_INC 반영 38초 뒤 1486분 사건 넘김, 20261213022554_INC needsReload 6분 뒤 1324분 사건 넘김), 20261213190743_VISION planned 831분 사건 넘김
    const S = 1000; Object.assign(cprops, {
      E1: { id: 'E1', status: 'applied', appliedMs: T - 38 * S, needsReload: false },
      E2: { id: 'E2', status: 'applied', appliedMs: T - 6 * MIN, needsReload: true },
      E3: { id: 'E3', status: 'planned' },
      E4: { id: 'E4', status: 'applied', appliedMs: T - 20 * MIN, needsReload: true, effectiveMs: T - 8 * MIN },
      E5: { id: 'E5', status: 'applied', appliedMs: T - 61 * MIN, needsReload: false },
      E6: { id: 'E6', status: 'rejected' },
    });
    const mk = (id, rule, m, prop) => ({ id, rule, status: 'need-user', ms: T - m * MIN, title: id, proposal: prop, actions: [A(m, 'Claude 조치, 사용자 확인 필요')], agent: { cause_class: 'engine', cause: 'orch-watch.js', next_for_user: '' } });
    const es = [mk('S1', 'R12', 1486, 'E1'), mk('S2', 'R12', 1324, 'E2'), mk('S3', 'R12', 831, 'E3'), mk('S4', 'R5', 300, 'E4'), mk('S5', 'R5', 300, 'E5'), mk('S6', 'R5', 90, 'E6')]; incs.push(...es); enq.length = 0;
    const rs = WL.tick({ now: T, lastDiagMs: 0 }); const it = id => rs.items.find(i => i.id === id) || {}; const sent = id => enq.some(e => e.id === id) || rs.diagIds.includes(id);
    chk('since 1: 반영 38초 뒤, 마지막 기록 1486분 전 = 다시 넘김 0건, 진단 대상 아님', !sent('S1') && !it('S1').overdue && es[0].status === 'need-user', JSON.stringify(it('S1')));
    chk('since 2: 반영 6분 뒤, needsReload, 창 로드 없음 = 창 다시 로드 대기, 다시 넘김 0건', /창 다시 로드 대기/.test(it('S2').wait || '') && !sent('S2'), JSON.stringify(it('S2')));
    chk('since 3: planned 안, 마지막 기록 831분 전 = 단계 진행, 다시 넘김 0건', /단계 진행/.test(it('S3').wait || '') && !sent('S3'), JSON.stringify(it('S3')));
    chk('since 4: 효력 8분 전 = 다시 넘김 0건', !sent('S4') && !it('S4').overdue, JSON.stringify(it('S4')));
    chk('since 5: 효력 61분 전, 사건 그대로 열림 = 1번 다시 넘김', enq.filter(e => e.id === 'S5').length === 1, JSON.stringify(it('S5')));
    chk('since 6: rejected 안 = 시한 뒤 다시 넘김', enq.filter(e => e.id === 'S6').length === 1, JSON.stringify(it('S6')));
    for (const i of es) incs.splice(incs.indexOf(i), 1);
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
  { const x = imp.list().find(q => /D2:/.test(q.title)); chk('purpose: 대상 E2E, fix, 대조 조건(ledger_diff.py 차이 0건), 측정 없으면 done 안 함', x.targets.includes('tools/E2E/fixtures/test.ts') && x.impact === 'fix' && /ledger_diff\.py 원인 분류에서 속도 방식 0행, 미확인 0행/.test(x.before_after) && /--mode old/.test(x.before_after) && /측정하지 않으면/.test(x.before_after)); // 개선안 20261204044431_VISION: 대조 조건 = 원인 분류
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

if (process.argv[3] === '--contrast') { // 차이 난 대조(same false)의 원인 분류 처리(개선안 20261204044431_VISION). 개선안 저장은 실제 orch-improve(임시 폴더)
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wl-contrast-')); const vibeDir = path.join(root, '.vibe'); const W = (f, v) => { const q = path.join(root, f); fs.mkdirSync(path.dirname(q), { recursive: true }); fs.writeFileSync(q, JSON.stringify(v, null, 1)); };
  W('tools/Harness/harness.json', { orch: {} });
  const led = { note: 'n', purposes: { checklistTime: { title: 'CheckList 30분', items: ['D2', 'D3', 'D4'].map(id => ({ id, text: `${id} 구현`, status: 'open' })) } } }; const pf = '.vibe/orch/purpose_ledger.json'; W(pf, led);
  const p = { root, vibeDir, claude: 'none', claudeModel: '' }; require(path.join(dir, 'orch-agent')).init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 });
  const imp = require(path.join(dir, 'orch-improve')); const WL = require(path.join(dir, 'orch-worklist')); WL.init({ paths: () => p, mods: { 'orch-watch': { list: () => [] }, 'orch-improve': imp, 'orch-agent': null, 'orch-ledger': null, 'orch-ladder': null } });
  const item = id => JSON.parse(fs.readFileSync(path.join(root, pf), 'utf8')).purposes.checklistTime.items.find(i => i.id === id);
  WL.purposeTick(); const A = Date.parse('2026-12-04T10:00:00'); const x2 = imp.list().find(q => /D2:/.test(q.title)); Object.assign(x2, { status: 'applied', appliedMs: A, needsReload: false }); imp.save(x2);
  const V = 'Doc/verify/SCP0005/'; const ST = (m, t, ck) => ({ checker: ck || 'c1', data_at: t, mode: m });
  const rows = (sp, un, ck) => [...Array(sp).fill(0).map((_, i) => ({ row_id: `V-s${i}`, rule: 'E4', cause: '속도 방식' })), ...Array(un).fill(0).map((_, i) => ({ row_id: `V-u${i}`, rule: 'A1', cause: '미확인' })), ...Array(ck || 0).fill(0).map((_, i) => ({ row_id: `V-c${i}`, rule: 'H4', cause: '검사기 변경' }))];
  const diff = (sp, un, o) => { const r = rows(sp, un, (o && o.ck) || 0); const cnt = { '속도 방식': sp, '검사기 변경': (o && o.ck) || 0, '데이터 변경': 0, '미확인': un }; W(V + 'ledger_diff.json', Object.assign({ at: '2026-12-04 15:00:00', before: '기준선 D2_before', rows_before: 10, rows_after: 10, same: r.length === 0, diff_rows: r.length, rows: r, cause_count: cnt, stamp_before: ST('old', '2026-12-04 11:00:00'), stamp_after: ST('new', '2026-12-04 12:30:00') }, o && o.x)); };
  const revs = () => imp.list().filter(q => /되돌림/.test(q.title));
  diff(3, 2); let r = WL.purposeTick();
  chk('contrast: same false 속도 방식 3행 = 되돌림 안 1건 등록, 항목 open', r.reverts.length === 1 && revs().length === 1 && item('D2').status === 'open' && r.waiting.some(q => /D2$/.test(q.item) && /속도 방식 원인 차이 3행/.test(q.why)), JSON.stringify(r));
  { const rv = revs()[0]; chk('contrast: 되돌림 안 = 대상 E2E, 규칙 E4, 행 번호 근거, fix', rv.impact === 'fix' && rv.targets.includes('tools/E2E/fixtures/test.ts') && /E4/.test(rv.title) && /V-s0\[E4\]/.test(rv.evidence), JSON.stringify(rv)); }
  r = WL.purposeTick(); chk('contrast: 다시 점검해도 되돌림 안은 1건 유지', r.reverts.length === 0 && revs().length === 1);
  chk('contrast: 목적 원장 항목에 대조 근거(차이 5행, 미확인 2행) 붙음', item('D2').contrast && item('D2').contrast.diffRows === 5 && item('D2').contrast.unknownRows.length === 2 && item('D2').contrast.speedRows === 3, JSON.stringify(item('D2').contrast));
  diff(0, 4, { x: { at: '2026-12-04 16:00:00' } }); r = WL.purposeTick();
  chk('contrast: 미확인 4행만 = open, 대기 사유 미확인, 근거 갱신', item('D2').status === 'open' && r.unknown.some(u => u.rows === 4) && item('D2').contrast.unknownRows.length === 4 && r.waiting.some(q => /대조 차이 미확인 4행/.test(q.why)), JSON.stringify(r.waiting));
  diff(2, 0, { x: { stamp_after: ST('new', '2026-12-04 12:30:00', 'c2') } }); r = WL.purposeTick();
  chk('contrast: 검사기 지문 다른 대조 = 대조로 보지 않음(전후 원장 대조 없음)', r.waiting.some(q => /D2$/.test(q.item) && q.why === '전후 원장 대조 없음') && revs().length === 1, JSON.stringify(r.waiting));
  diff(2, 0, { x: { stamp_before: ST('old', '2026-12-04 09:00:00') } }); r = WL.purposeTick();
  chk('contrast: 반영 전 측정을 종전 방식으로 쓴 대조 = 대조로 보지 않음', r.waiting.some(q => /D2$/.test(q.item) && q.why === '전후 원장 대조 없음'));
  diff(2, 0, { x: { rows: [] } }); r = WL.purposeTick();
  chk('contrast: 분류 칸 수와 차이 행 수가 다른 결과 파일 = 대조로 보지 않음', r.waiting.some(q => /D2$/.test(q.item) && q.why === '전후 원장 대조 없음'));
  diff(0, 0, { ck: 3, x: { at: '2026-12-04 17:00:00' } }); r = WL.purposeTick();
  chk('contrast: 속도 방식, 미확인 0행(검사기 변경 3행만) = done, 사유에 원인 분류', r.done.join() === 'checklistTime|D2' && item('D2').status === 'done' && /검사기 변경 3/.test(item('D2').doneWhy), JSON.stringify(item('D2')));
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
const cs = cp.spawnSync(process.execPath, [__filename, dir, '--contrast'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(cs.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('차이 난 대조 원인 분류 자식 시험 통과', cs.status === 0, String(cs.stderr || '').slice(-400));
const rp = cp.spawnSync(process.execPath, [__filename, dir, '--repair'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(rp.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('재진단 stop 뒤 새 실패 자식 시험 통과', rp.status === 0, String(rp.stderr || '').slice(-400));
const av = cp.spawnSync(process.execPath, [__filename, dir, '--approved'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(av.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('승인한 안 대기 자식 시험 통과', av.status === 0, String(av.stderr || '').slice(-400));
const rf = cp.spawnSync(process.execPath, [__filename, dir, '--ref'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(rf.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('자가진단 사건 처리 중 개선안 대기 자식 시험 통과', rf.status === 0, String(rf.stderr || '').slice(-400));
const ow = cp.spawnSync(process.execPath, [__filename, dir, '--own'], { encoding: 'utf8', timeout: 60000, windowsHide: true });
for (const ln of String(ow.stdout || '').split(/\r?\n/)) if (/^(PASS|FAIL) /.test(ln)) console.log(ln);
chk('자기 개선안 대기 자식 시험 통과', ow.status === 0, String(ow.stderr || '').slice(-400));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
