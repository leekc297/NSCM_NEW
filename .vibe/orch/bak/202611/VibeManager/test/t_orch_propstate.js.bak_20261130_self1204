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
chk('되풀이 참조 C1 → C2 → C1 = 멈춤, open', st('C1') === 'open' && ps.lastOf(all.C1, by) === all.C1);
chk('가리키는 안 없음 = null(keepLast 면 그 앞의 안), open', ps.lastOf(all.G, by) === null && ps.lastOf(all.G, by, true) === all.G && st('G') === 'open');
chk('없는 안 = open, null', ps.stateOf(null, by) === 'open' && ps.lastOf(undefined, by) === null);
{ const left = ['orch-usercheck.js', 'orch-ladder.js', 'orch-worklist.js'].filter(f => /status === 'superseded' && \w+\.supersededBy/.test(fs.readFileSync(path.join(dir, f), 'utf8'))); chk('3파일에 따로 둔 대체 안 따라가기 식 0곳', left.length === 0, left.join(',')); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
