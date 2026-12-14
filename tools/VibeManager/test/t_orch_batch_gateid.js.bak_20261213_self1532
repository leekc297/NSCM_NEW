// 2026-12-09 사용자 지적 'P9 VibeCore 분리 진행 중 게이트에서 상세 목록을 다시 만들어 반복' 점검 결과 보완 시험(orch-batch.js gateCheck, regate)
//   ① GATE 다시 판정 요청 제목 = GATE 파일을 만들 프로젝트(전: 막힌 다음 요청 P9 제목으로 P12 판정이 보임)
//   ② GATE 판정 요청 번호 = 지난 BATCH JOB 기록 번호를 다시 쓰지 않음(전: g1 을 다시 써서 batches/<id>.md 기록을 덮어씀)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bgate-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const G = 'Doc/vm_multi_project/p12/GATE_PASS'; const base = 'BQ20261202_110738xxxxxxxxxxx';
const H = [{ id: 'B20261202_110738xxxxxxxxxxx', topic: '요청', title: 'VM 멀티 프로젝트 P12 AI 생성형 신규', gate: G }, { id: 'B20261202_110738xxxxxxxxxxxg1', topic: '요청', title: 'VM 멀티 프로젝트 P12 AI 생성형 신규 GATE 판정', gate: G }];
fs.writeFileSync(path.join(od, 'batch_history.jsonl'), H.map(h => JSON.stringify(h)).join('\n') + '\n');
fs.writeFileSync(path.join(od, 'gate_blocked.jsonl'), JSON.stringify({ at: '2026-12-09 07:53:10', id: 'B20261202_110738xxxxxxxxxxxg1', req: `${base}g1`, gate: G, blocked: [`${base}x`] }) + '\n');
fs.writeFileSync(path.join(od, 'batch_requests.json'), JSON.stringify([{ id: `${base}x`, title: 'VM 멀티 프로젝트 P9 VibeCore 분리', text: 'p9', after: G, gate: 'Doc/vm_multi_project/p9/GATE_PASS' }]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
const x = { now: Date.now(), say() { }, list: () => [], get: () => null, eligible: () => true };
const rq = () => JSON.parse(fs.readFileSync(path.join(od, 'batch_requests.json'), 'utf8'));
const id1 = B.regate(rq()[0], null, x, '보완 반영'); const r1 = rq().find(q => q.id === id1);
chk('① 다시 판정 제목 = P12(GATE 파일 주인) GATE 판정, P9 제목 아님', !!r1 && r1.title === 'VM 멀티 프로젝트 P12 AI 생성형 신규 GATE 판정' && r1.gate === G && /P12 AI 생성형 신규 의 GATE 판정/.test(r1.text), r1 && [r1.title, r1.text.slice(0, 200)]);
chk('① 다시 판정 번호 = 지난 g1 다음 g2', id1 === `${base}g2`, id1);
const st = { id: 'B20261202_110738xxxxxxxxxxxg2', req: Object.assign({}, r1) };
const g = B.gateCheck(st, x); const r2 = rq().find(q => q.id === (g && g.retry));
chk('② GATE 판정 번호 = 지난 기록 g1 을 다시 쓰지 않음(g1x)', !!g && g.retry === `${base}g1x` && !!r2 && r2.gateTry === 1, [g, rq().map(q => q.id)]);
chk('② 제목은 P12 그대로', r2 && r2.title === 'VM 멀티 프로젝트 P12 AI 생성형 신규 GATE 판정', r2 && r2.title);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 없음 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
