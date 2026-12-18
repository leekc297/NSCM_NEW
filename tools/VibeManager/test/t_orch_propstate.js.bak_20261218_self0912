// 개선안 처리 상태 판정 시험(개선안 20261130090917_SELF): lastOf, stateOf. 사용: node test/t_orch_propstate.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const ps = require(path.join(dir, 'orch-propstate'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const F = at => ({ at, what: '반영 실패. 검증 실패' }); const T1 = '2026-11-27T10:00:00+09:00', T2 = '2026-11-27T11:00:00+09:00';
const all = {}; const add = p => (all[p.id] = p); const by = id => all[id]; const st = id => ps.stateOf(all[id], by);
add({ id: 'A', status: 'applied' }); add({ id: 'S1', status: 'superseded', supersededBy: 'S2' }); add({ id: 'S2', status: 'superseded', supersededBy: 'A' }); add({ id: 'P', status: 'pending' }); add({ id: 'S3', status: 'superseded', supersededBy: 'P' });
add({ id: 'H', status: 'apply-failed', userHold: true, history: [F(T1)] }); add({ id: 'R1', status: 'apply-failed', history: [F(T1), { at: T2, what: '반영 실패 진단: 자동으로 풀 수 없음' }], repair: { at: T1, decision: 'stop' } });
add({ id: 'R2', status: 'apply-failed', history: [F(T2)], repair: { at: T1, decision: 'stop' } }); add({ id: 'R3', status: 'apply-failed', history: [F(T1)], repair: { at: T2, decision: 'retry' } });
add({ id: 'C1', status: 'superseded', supersededBy: 'C2' }); add({ id: 'C2', status: 'superseded', supersededBy: 'C1' }); add({ id: 'G', status: 'superseded', supersededBy: '없는안' });
chk('applied = done', st('A') === 'done'); chk('superseded → superseded → applied = done', st('S1') === 'done' && ps.lastOf(all.S1, by) === all.A);
chk('superseded → pending = open', st('S3') === 'open' && ps.lastOf(all.S3, by) === all.P); chk('userHold = hold', st('H') === 'hold');
chk('repair.stop(마지막 실패와 같은 시각, 진단 줄은 실패로 안 봄) = hold', st('R1') === 'hold'); chk('repair.stop 뒤 다시 실패 = open', st('R2') === 'open');
chk('repair.retry = open, 실패 뒤 재진단 있음', st('R3') === 'open' && ps.repairAfterFail(all.R3) > 0 && !ps.repairAfterFail(all.R2));
{ const W1 = { id: 'W1', status: 'apply-failed', ms: Date.parse(T1), history: [{ at: T2, what: '병렬 반영에서 합격하지 못함: 반영 안 됨: x · AI 편집만 되돌림(대상 파일 1개) · 원인 진단으로 넘김(반영 실패로 세지 않음)' }], repair: { at: T1, decision: 'retry' } }; // 개선안 20261201180703_SELF
  chk('병렬 실패 줄 = lastFailMs 에 잡힘, 그 앞 재진단은 실패 뒤 재진단 아님', ps.lastFailMs(W1) === Date.parse(T2) && !ps.repairAfterFail(W1), ps.lastFailMs(W1)); }
{ const S = '2026-11-27 12:00:05', D = w => ({ at: S, what: w }); // 개선안 20261213144130_SELF: 같은 초면 history 순서로 판정
  const Q1 = { id: 'Q1', status: 'apply-failed', history: [F(T1), D('반영 실패 진단: 환경 문제로 판단해 다시 시도. 원인 x'), D('반영 실패. 검증 실패')], repair: { at: S, decision: 'retry' } };
  const Q2 = { id: 'Q2', status: 'apply-failed', history: [D('반영 실패. 검증 실패'), D('반영 실패 진단: 자동으로 풀 수 없음. 원인 x')], repair: { at: S, decision: 'stop' } };
  chk('같은 초에 진단 다음 실패 = 0(다시 진단 대상), 실패 다음 진단 = 진단 시각', ps.repairAfterFail(Q1) === 0 && ps.repairAfterFail(Q2) === Date.parse(S.replace(' ', 'T')) && ps.stateOf(Q2, by) === 'hold' && ps.stateOf(Q1, by) === 'open', `${ps.repairAfterFail(Q1)} ${ps.repairAfterFail(Q2)}`); }
chk('되풀이 참조 C1 → C2 → C1 = 멈춤, open', st('C1') === 'open' && ps.lastOf(all.C1, by) === all.C1);
chk('가리키는 안 없음 = null(keepLast 면 그 앞의 안), open', ps.lastOf(all.G, by) === null && ps.lastOf(all.G, by, true) === all.G && st('G') === 'open');
{ const pk = { group: '보완' }; const s = o => ps.stateOf(Object.assign({ id: 'PK', park: pk }, o), by); // 개선안 20261209073902_INC
  chk('보류(park) 대기 안 = park, 사람 판단 대기가 같이 있으면 hold, 반영 완료 안 = done, 대기 아닌 안 = open', s({ status: 'pending' }) === 'park' && s({ status: 'pending', userHold: true }) === 'hold' && s({ status: 'applied' }) === 'done' && s({ status: 'rejected' }) === 'open' && ps.isParked({ status: 'pending', userHold: true, park: pk }) && !ps.isParked({ status: 'pending' })); }
chk('없는 안 = open, null', ps.stateOf(null, by) === 'open' && ps.lastOf(undefined, by) === null);
{ const left = ['orch-usercheck.js', 'orch-ladder.js', 'orch-worklist.js'].filter(f => /status === 'superseded' && \w+\.supersededBy/.test(fs.readFileSync(path.join(dir, f), 'utf8'))); chk('3파일에 따로 둔 대체 안 따라가기 식 0곳', left.length === 0, left.join(',')); }
{ // 개선안 20261130104056_SELF: 열린 일 장부(orch-worklist build)의 사람 판단 대기 = stateOf. needsUser 만 있는 안은 stateOf 는 open, 장부는 대기(재추출 실패 사람 확인)
  add({ id: 'N1', status: 'apply-failed', needsUser: true, history: [F(T1)], repair: { at: T2, decision: 'wait-longrun' } }); add({ id: 'R4', status: 'apply-failed', needsUser: true, history: [F(T2)], repair: { at: T1, decision: 'stop' } });
  chk('needsUser 만 있는 안 = stateOf open', st('N1') === 'open' && st('R4') === 'open');
  const os = require('os'); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-wl-')); const ids = ['H', 'R1', 'R2', 'R3', 'R4', 'N1']; const W = require(path.join(dir, 'orch-worklist'));
  W.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }), mods: { 'orch-watch': null, 'orch-improve': { list: () => ids.map(i => all[i]), get: by }, 'orch-agent': null, 'orch-ledger': null, 'orch-ladder': null } });
  const items = W.build({ now: Date.parse('2026-11-27T13:00:00+09:00'), autoEligible: () => ({ ok: true, kind: 'code' }) }).items; const hold = items.filter(i => i.owner === 'repair' && /^사용자 확인/.test(i.wait)).map(i => i.id).sort().join();
  chk('장부 사람 판단 대기 = userHold(H), 실패 뒤 stop(R1), 재추출 사람 확인(N1). 새 실패가 난 stop(R2, R4)은 대기 아님', items.length === 6 && hold === 'H,N1,R1', hold);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
