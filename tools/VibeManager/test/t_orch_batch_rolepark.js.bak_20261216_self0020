// 2026-12-09 사용자 지시 'role 에서 생성한 batch job 은 project 생성, 보완 batch job 이 끝나고 완성도 확인 뒤 일괄 진행. 지금은 보관' 시험
//   orch-batch.js parkRole, releaseRole, request(role + orch.roleBatchPark)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brpark-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); const hj = o => fs.writeFileSync(HJ, JSON.stringify({ orch: Object.assign({ batchMode: true }, o) }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const RQ = path.join(od, 'batch_requests.json'); const PK = path.join(od, 'roles', 'batch_parked.json');
const rd = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return []; } };
fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ1', title: '프로젝트 P13', text: 'p' }, { id: 'BQ2', title: '[DBA] 콤보', text: 'd', role: 'dba' }, { id: 'BQ3', title: '보완 프로젝트: 보완', text: 'r', origin: 'regroup' }, { id: 'BQ4', title: '[FE] 대기', text: 'f', role: 'fe' }]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
hj({});
const m = B.parkRole();
chk('parkRole = role 칸 있는 요청 2건만 보관 파일로, 프로젝트, 보완 요청은 줄에 남음(순서 그대로)', m.moved === 2 && rd(RQ).map(r => r.id).join() === 'BQ1,BQ3' && rd(PK).map(r => r.id).join() === 'BQ2,BQ4' && rd(PK).every(r => r.parkedAt), [m, rd(RQ), rd(PK)]);
chk('다시 parkRole = 옮길 것 없음', B.parkRole().moved === 0 && rd(PK).length === 2);
const r1 = B.request({ title: '[보안] 새 요청', text: 's', role: 'security' });
chk('roleBatchPark 없음 = 새 Role 요청은 종전대로 줄에 들어감', !r1.parked && rd(RQ).some(r => r.id === r1.id));
B.parkRole(); hj({ roleBatchPark: true });
const r2 = B.request({ title: '[DBA] 새 요청', text: 'x', role: 'dba' }); const r3 = B.request({ title: '프로젝트 요청', text: 'y' });
chk('roleBatchPark true = 새 Role 요청은 보관 파일로(id, parked), Role 아닌 요청은 줄로', r2.parked === true && r2.id && rd(PK).some(r => r.id === r2.id && r.role === 'dba') && !rd(RQ).some(r => r.id === r2.id) && !r3.parked && rd(RQ).some(r => r.id === r3.id), [r2, r3]);
chk('보관 목록 = parked()', B.parked().length === 4);
const rl = B.releaseRole();
chk('releaseRole = 보관한 4건을 줄 끝에 되돌리고 보관 파일 비움, parkedAt 지움', rl.moved === 4 && rd(PK).length === 0 && rd(RQ).slice(-4).every(r => r.role && !r.parkedAt) && rd(RQ)[0].id === 'BQ1', [rl, rd(RQ)]);
chk('빈 보관 = releaseRole 0건', B.releaseRole().moved === 0);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 없음 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
