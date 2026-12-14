// 2026-12-08 사용자 지적 'BATCH JOB 진행 중 아닐 때 ORBIT 왼쪽 BATCH JOB 칸이 다시 보임' 시험
//   ① 항목이 남은 BATCH JOB 은 closeIfDone 이 건드리지 않음(상태 파일 그대로)
//   ② 항목이 다 끝나면 closeIfDone 이 마무리(상태 파일 지움, 기록 1줄), AI 호출 없음, 다음 요청 시작 안 함
//   ③ 화면 숨김 조건: run 이고 끝 수 = 전체 수, 진행 중 항목 없음 = 진행 중 아님
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bclose-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const stF = path.join(od, 'batch.json');
fs.writeFileSync(path.join(od, 'batch_requests.json'), JSON.stringify([{ id: 'BQ9', at: '2026-12-08 08:00:00', after: '', gate: '', title: '다음 요청', text: 'x' }]));
fs.writeFileSync(stF, JSON.stringify({ id: 'B1', topic: '요청', phase: 'run', at: '2026-12-05 20:33:03', ms: Date.now() - 3600000, ids: ['A', 'B'], order: ['A', 'B'], deferred: [], done: [], human: [], endedN: 1, lastEndMs: Date.now() - 3600000, req: { id: 'BQ1', title: '앞 요청', gate: '', sessions: [] } }));
const P = [{ id: 'A', status: 'applied', appliedMs: Date.now() - 7200000, title: 'a', targets: ['x/a.js'] }, { id: 'B', status: 'pending', title: 'b', targets: ['x/b.js'] }];
const M = new Map(P.map(p => [p.id, p]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
let agentCalls = 0; const agent = { withLock: async () => { agentCalls++; return null; }, runClaude: async () => { agentCalls++; return null; } };
const said = []; const x = { list: () => P, get: id => M.get(id), save: p => M.set(p.id, p), eligible: () => true, agent, say: t => said.push(t) };
(async () => {
  const r0 = await B.closeIfDone(x);
  chk('① 항목 B 남음 = 마무리 안 함, 상태 파일 그대로', r0 === null && fs.existsSync(stF), r0);
  M.get('B').status = 'applied'; M.get('B').appliedMs = Date.now() - 60000;
  const r1 = await B.closeIfDone(x);
  const hist = fs.existsSync(path.join(od, 'batch_history.jsonl')) ? fs.readFileSync(path.join(od, 'batch_history.jsonl'), 'utf8').trim().split('\n') : [];
  chk('② 다 끝남 = 마무리(closed 2/2), 상태 파일 지움, 기록 1줄', r1 && r1.phase === 'closed' && r1.ended === 2 && r1.total === 2 && !fs.existsSync(stF) && hist.length === 1 && JSON.parse(hist[0]).id === 'B1', { r1, hist });
  const q = JSON.parse(fs.readFileSync(path.join(od, 'batch_requests.json'), 'utf8'));
  chk('② AI 호출 0, 다음 요청(BQ9) 시작 안 함', agentCalls === 0 && q.length === 1 && q[0].id === 'BQ9' && !fs.existsSync(stF), { agentCalls, q });
  chk('② 상태 파일 없음 = closeIfDone null', (await B.closeIfDone(x)) === null);
  // ③ orchestra.js 화면 숨김 조건 문구
  const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
  chk('③ 숨김 조건 = 상태 없음 또는 run 이고 끝 수 = 전체 수, 진행 중 항목 없음', src.includes("function bjIdle(s,p){ return !(s&&p)||(s.phase==='run'&&p.total>0&&p.done>=p.total&&!(p.curs&&p.curs.length)&&!p.cur); }") && src.includes('const idle=bjIdle(s,p);'));
  const sc = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('③ AI 한도 멈춤 분기에서 closeIfDone 부름', /bjWait\('AI 주간 한도 멈춤'\); try \{ const bt = batchM\(\);[^\n]*closeIfDone/.test(sc));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
