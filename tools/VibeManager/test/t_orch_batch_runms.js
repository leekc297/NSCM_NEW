// 개선안 20261217231547_INC 시험: BATCH JOB run 시작 시각(runMs, lastEndMs)은 플랜 Claude 를 기다린 뒤의 시각
//   근거: batch.json runMs=lastEndMs=23:00:04(tick 시작 값), 플랜 claude.end 23:08:39. U43 이 23:11:59 에 9분으로 판정
//   ① x.now 를 10분 전으로 두고 runClaude 가 시간을 넘기는 가짜로 plan 단계를 돌리면 runMs, lastEndMs >= runClaude 끝 시각
//   ② scope 단계 fixedAt 은 x.detect 를 기다린 뒤 시각(tick 시작 값 아님)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brunms-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
fs.mkdirSync(path.join(od, 'batches'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { batchMode: true } }));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const stF = path.join(od, 'batch.json');
const past = Date.now() - 600000;
fs.writeFileSync(stF, JSON.stringify({ id: 'B1', topic: '보완', phase: 'plan', at: '2026-12-17 23:00:04', ms: past, newMs: past, ids: ['A', 'B'], deferred: [], planTries: 0 }));
const P = [{ id: 'A', status: 'pending', title: 'a', targets: ['x/a.js'] }, { id: 'B', status: 'pending', title: 'b', targets: ['x/b.js'] }];
const M = new Map(P.map(p => [p.id, p]));
const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
let endMs = 0;
const agent = {
  withLock: async (_n, fn) => fn(),
  runClaude: async () => { await new Promise(r => setTimeout(r, 60)); endMs = Date.now(); return { text: '```json\n{"order":["B","A"],"deps":{},"why":"x"}\n```' }; },
  lastJsonBlock: t => { const m = /```json\s*([\s\S]*?)```/.exec(String(t || '')); return m ? JSON.parse(m[1]) : null; },
};
const x = { now: past, list: () => P, get: id => M.get(id), save: p => M.set(p.id, p), eligible: () => true, agent, say() { } };
(async () => {
  await B.tick(x);
  const st = JSON.parse(fs.readFileSync(stF, 'utf8'));
  chk('① plan → run 전환', st.phase === 'run', st.phase);
  chk('① runMs >= 플랜 Claude 끝 시각', endMs > 0 && st.runMs >= endMs, { runMs: st.runMs, endMs, past });
  chk('① lastEndMs = runMs(tick 시작 값 아님)', st.lastEndMs >= endMs && st.lastEndMs !== past, { lastEndMs: st.lastEndMs, endMs });
  const src = fs.readFileSync(path.join(dir, 'orch-batch.js'), 'utf8');
  chk('② fixedAt = detect 뒤 지금 시각', src.includes("st.phase = 'plan'; st.fixedAt = nowLocal(Date.now());"));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
