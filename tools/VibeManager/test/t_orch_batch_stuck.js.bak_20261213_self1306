// 2026-12-03 사용자 지적 'P4 PROJECT 가 진행 중인데 상단에 P5 가 보임' 시험(orch-batch.js stuckOf, rejudgeCheck)
//   ① 앞 단계 요청 BATCH JOB 은 끝났는데 GATE 파일이 없으면 상단 자료(proj.stuck)에 P4 GATE 미통과와 관련 보완 진행 수
//   ② 관련 보완이 다 끝나고 마지막 GATE 판정 뒤 반영된 항목이 있으면 GATE 다시 판정 요청을 줄 맨 앞에 1번만 올림
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bstuck-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(root, 'Doc', 'mp', 'p3'), { recursive: true }); fs.mkdirSync(path.join(root, 'Doc', 'mp', 'p4'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true } }));
fs.writeFileSync(path.join(root, 'Doc', 'mp', 'p3', 'GATE_PASS'), 'ok');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const J = (f, v) => fs.writeFileSync(path.join(od, f), JSON.stringify(v));
// 끝난 요청: P3(BQ1_1), P4(BQ1_1x, 옛 기록이라 gate 칸 없음), P4 GATE 판정 1회(BQ1_1xg1)
fs.writeFileSync(path.join(od, 'batch_history.jsonl'), [
  { id: 'B1_1', topic: '요청', at: '2026-12-02 10:00:00', end: '2026-12-02 11:00:00' },
  { id: 'B1_1x', topic: '요청', at: '2026-12-02 12:00:00', end: '2026-12-02 13:00:00' },
  { id: 'B1_1xg1', topic: '요청', at: '2026-12-02 13:01:00', end: '2026-12-02 13:10:00' },
].map(x => JSON.stringify(x)).join('\n') + '\n');
fs.writeFileSync(path.join(od, 'batches', 'B1_1x.md'), '# 요청 BATCH JOB B1_1x\n\n- 요청: 멀티 P4 도구 맥락\n');
fs.writeFileSync(path.join(od, 'batches', 'B1_1.md'), '# 요청 BATCH JOB B1_1\n\n- 요청: 멀티 P3 분류\n');
J('batch_requests.json', [{ id: 'BQ1_1xx', at: '2026-12-02 09:00:00', after: 'Doc/mp/p4/GATE_PASS', gate: 'Doc/mp/p5/GATE_PASS', title: '멀티 P5 팩', text: 'P5' }, { id: 'BQ1_1xxx', at: '2026-12-02 09:00:00', after: 'Doc/mp/p5/GATE_PASS', gate: 'Doc/mp/p6/GATE_PASS', title: '멀티 P6 마법사', text: 'P6' }]);
const t13 = new Date('2026-12-02T14:00:00').getTime();
const P = [
  { id: 'P1', status: 'applied', appliedMs: t13, title: 'p4_bundle.py 결과 줄 읽기', targets: ['Doc/mp/p4/p4_bundle.py'] },
  { id: 'P2', status: 'pending', title: 'P4 대상 목록 확정', targets: ['tools/Harness/x.py'] },
  { id: 'P3', status: 'applied', appliedMs: t13, title: '감지기 추가', evidence: 'Doc/mp/p4/REPORT.md 참고', targets: ['tools/VibeManager/orch-x.js'] },
  { id: 'P9', status: 'applied', appliedMs: t13, title: '다른 일', targets: ['tools/Docs/a.py'] },
];
const M = new Map(P.map(p => [p.id, p]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
const x = { list: () => P, get: id => M.get(id), eligible: () => true, now: Date.now(), say() { } };
let v = B.view(x); const s = v.proj && v.proj.stuck;
chk('① 상단 이름은 다음 차례(P5), 선행 대기', v.proj && v.proj.title === '멀티 P5 팩' && !v.proj.ready, v.proj);
chk('① stuck = P4, GATE 파일, 끝난 요청 B1_1x(옛 기록은 기록 파일 요청 줄로 찾음), GATE 판정 1회', s && s.stage === 'P4' && s.gate === 'Doc/mp/p4/GATE_PASS' && s.producer && s.producer.batch === 'B1_1x' && s.producer.gateTries === 1, s);
chk('① 관련 보완 = 결과 폴더 대상(P1) + 제목 P4(P2). VM 코드만 고친 안(P3)과 무관한 안(P9) 제외. 끝 1/2', s && s.fixN === 2 && s.fixDone === 1 && s.fixLeft.join() === 'P2', s);
chk('② 남은 보완이 있으면 다시 판정 요청 안 올림', B.rejudgeCheck(B.state(), x).length === 0);
M.get('P2').status = 'applied'; M.get('P2').appliedMs = t13;
const r1 = B.rejudgeCheck(B.state(), x); const q = JSON.parse(fs.readFileSync(path.join(od, 'batch_requests.json'), 'utf8'));
chk('② 다 끝나면 GATE 다시 판정 요청을 맨 앞에(BQ1_1xg2, gate p4, gateOf BQ1_1x, 앞 판정 소진 표시)', r1.length === 1 && q[0].id === 'BQ1_1xg2' && q[0].gate === 'Doc/mp/p4/GATE_PASS' && q[0].gateOf === 'BQ1_1x' && q[0].gateTry > B.GATE_TRY_MAX && q[0].rejudge === true && /마지막 판정 뒤 반영 2건/.test(q[0].text), q[0]);
chk('② 같은 요청을 다시 올리지 않음', B.rejudgeCheck(B.state(), x).length === 0);
v = B.view(x); chk('② 올린 뒤 상단 = P4 요청 이름(GATE 판정 요청, 시작 조건 충족)', v.proj && v.proj.title === '멀티 P4 도구 맥락' && v.proj.ready && !v.proj.stuck, v.proj);
// 마지막 판정 뒤 반영된 항목이 없으면 올리지 않음
J('batch_requests.json', q.slice(1)); for (const p of P) p.appliedMs = new Date('2026-12-02T12:30:00').getTime();
chk('② 마지막 GATE 판정 뒤 반영 0건이면 올리지 않음', B.rejudgeCheck(B.state(), x).length === 0);
const src = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8'); const ui = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
chk('tickOnce 가 rejudgeCheck 를 부름, 기록에 요청 gate·title 남김', /rejudgeCheck\(st, x\); \} catch/.test(src) && /title: st\.req\.title \|\| '', gate: st\.req\.gate \|\| ''/.test(src));
chk('화면 = bjStuck(P4 GATE 미통과, 보완 진행 수)', /function bjStuck\(k\)/.test(ui) && /'<span>'\+bjStuck\(j\.stuck\)/.test(ui) && /GATE 미통과/.test(ui));
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
