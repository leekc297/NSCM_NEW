// 2026-12-01 개선안 20261130215843_VISION_2: 컨설팅 대기 기록(consult.wait)은 첫 대기 1줄, 사유가 바뀔 때 1줄, 같은 사유면 5분마다 1줄. onDone waiting 호출과 runWait 는 시도마다 종전대로
//   임시 폴더, 실제 Claude 호출 없음. 20초 대기는 가짜 시계로 넘김
//   사용: node test/t_consult_wait.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cwait-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const cs = require(path.join(dir, 'orch-consult')); const ev = require(path.join(dir, 'orch-events'));
const recs = []; ev.emit = (type, data) => { recs.push(Object.assign({ type, ms: Date.now() }, data)); };
const realNow = Date.now; const realST = global.setTimeout; let clock = realNow();
Date.now = () => clock;
global.setTimeout = (fn, ms, ...a) => realST(() => { clock += Number(ms) || 0; fn(...a); }, 0);
const BUSY = { busy: true }; const LIM = { busy: true, limit: true, why: '주간 100%' };
let seq = []; let waits = 0, seen = [];
const agent = { runClaude: async () => ({ ok: true, text: 'x', log: 'l' }), lastJsonBlock: () => ({ summary: 's', assessment: [], roadmap: [], proposals: [] }), say: () => { },
  withLock: async (id, fn) => (seq.length ? seq.shift() : fn()) };
const imp = { list: () => [], add: () => ({}) };
cs.init({ paths: () => ({ root, vibeDir }), noTimer: true, mods: { 'orch-agent': agent, 'orch-improve': imp } });
cs.setOnDone(m => { if (m && m.waiting) { waits++; seen.push(cs.meta().runWait); } });
const go = async list => { recs.length = 0; waits = 0; seen = []; seq = list.slice(); const r = await cs.run(true, '시험'); return { r, w: recs.filter(e => e.type === 'consult.wait') }; };
const rep = (x, n) => Array.from({ length: n }, () => x);
(async () => {
  let o = await go([BUSY]);
  chk('첫 대기 = 1줄', o.w.length === 1 && o.w[0].why === '에이전트가 다른 일 중', o.w.length);
  { const q = recs.find(e => e.type === 'consult.request'); chk('첫 대기 기록이 요청 뒤 3분 안(U33)', q && o.w[0] && o.w[0].ms - q.ms <= 180000); }
  o = await go(rep(BUSY, 15));
  chk('같은 사유 15회(0~280초) = 첫 1줄, 반복 0줄', o.w.length === 1, o.w.length);
  chk('대기 표시와 onDone waiting 은 15회 그대로', waits === 15 && seen.every(s => s === '에이전트가 다른 일 중'), waits);
  o = await go([...rep(BUSY, 3), ...rep(LIM, 3)]);
  chk('사유 변경 = 1줄 추가', o.w.length === 2 && o.w[1].why === 'AI 주간 한도 멈춤(주간 100%)', o.w.length);
  o = await go([...rep(BUSY, 2), ...rep(LIM, 2), ...rep(BUSY, 2)]);
  chk('사유가 돌아와도 바뀔 때마다 1줄', o.w.length === 3, o.w.length);
  o = await go(rep(BUSY, 16));
  chk('같은 사유 5분(300초) 뒤 = 1줄 추가', o.w.length === 2 && o.w[1].ms - o.w[0].ms === 300000, o.w.length);
  o = await go(rep(BUSY, 31));
  chk('같은 사유 10분(600초) = 합계 3줄', o.w.length === 3, o.w.length);
  chk('실행마다 첫 대기를 다시 남김', (await go([BUSY])).w.length === 1);
  Date.now = realNow; global.setTimeout = realST; try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 지우기 실패 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
