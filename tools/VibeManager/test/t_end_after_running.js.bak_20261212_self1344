// 개선안 20261202035715_SELF: 자가진단(done), 큰 그림 점검(end), 컨설팅(onDone) 끝 알림은 running 을 끈 뒤 나감
//   알림을 받는 순간 status().running, meta().running 이 false 여야 화면에 실행 중이 남지 않음. 컨설팅 자리 없음 종료도 onDone 을 부름
//   임시 폴더, 실제 Claude 호출 없음. 사용: node test/t_end_after_running.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'endrun-')); const vibeDir = path.join(root, '.vibe'); const mem = path.join(root, 'mem');
for (const d of [path.join(vibeDir, 'orch'), path.join(root, 'tools', 'Harness'), mem]) fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false, visionRetired: false } }));
const P = () => ({ root, vibeDir });

(async () => {
  // 1. 자가진단 done
  const sc = require(path.join(dir, 'orch-selfcheck'));
  sc.init({ paths: P, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
  const scSeen = []; sc.on(m => { if (m.kind === 'done') scSeen.push(sc.status().running); });
  const rs = await sc.run(['S5'], '시험 끝 알림');
  chk('자가진단 done 알림 1회', scSeen.length === 1, scSeen.length);
  chk('자가진단 done 알림 때 status().running = false', scSeen.length === 1 && scSeen[0] === false, JSON.stringify(scSeen));
  chk('자가진단 반환값 유지(summary)', !!(rs && rs.summary));

  // 2. 큰 그림 점검 end (정상, 에이전트 사용 중, 결과 JSON 없음)
  const v = require(path.join(dir, 'orch-vision'));
  let mode = 'ok'; const agentSeen = [];
  const vAgent = { say: (k, o) => { if (k === 'end' && o && o.id === 'vision') agentSeen.push(v.meta().running); },
    lastJsonBlock: t => { try { return JSON.parse(t); } catch { return null; } },
    withLock: async (id, fn) => (mode === 'busy' ? { busy: true } : fn()),
    runClaude: async () => ({ ok: true, code: 0, log: 'v.log', text: mode === 'nojson' ? 'x' : JSON.stringify({ summary: '요약', purposes: [], proposals: [] }) }) };
  const vMods = { 'orch-agent': vAgent, 'orch-improve': { list: () => [], add: () => ({}), digest: () => ({}) }, 'orch-selfcheck': { result: () => ({ checks: {} }) }, 'orch-watch': { list: () => [] }, 'orch-usercheck': { pendingPrompts: () => [] } };
  v.init({ paths: P, vmDir: dir, memDir: mem, planFile: path.join(root, 'none.md'), mods: vMods, noTimer: true, settings: () => ({ visionEnabled: true, visionEveryDays: 1 }) });
  const vSeen = []; v.on(m => { if (m.kind === 'end') vSeen.push(v.meta().running); });
  for (const md of ['ok', 'busy', 'nojson']) {
    mode = md; vSeen.length = 0; const r = await v.run(true);
    chk(`큰 그림 점검(${md}) end 알림 1회, meta().running = false`, vSeen.length === 1 && vSeen[0] === false, `${JSON.stringify(vSeen)} ${JSON.stringify(r)}`);
  }
  chk('큰 그림 점검 에이전트 end 알림 때도 running = false(정상, 결과 없음 2회)', agentSeen.length === 2 && agentSeen.every(x => x === false), JSON.stringify(agentSeen));

  // 3. 컨설팅 onDone (정상, 결과 JSON 없음, 자리 없음 종료)
  const cs = require(path.join(dir, 'orch-consult'));
  const realNow = Date.now; const realST = global.setTimeout; let clock = realNow();
  let cMode = 'ok'; const cAgentSeen = [];
  const cAgent = { say: (k, o) => { if (k === 'end' && o && o.id === 'consult') cAgentSeen.push(cs.meta().running); },
    lastJsonBlock: () => (cMode === 'nojson' ? null : { summary: 's', assessment: [], roadmap: [], proposals: [] }),
    withLock: async (id, fn) => (cMode === 'busy' ? { busy: true } : fn()),
    runClaude: async () => ({ ok: true, text: 'x', log: 'l' }) };
  cs.init({ paths: P, noTimer: true, mods: { 'orch-agent': cAgent, 'orch-improve': { list: () => [], add: () => ({}) } } });
  const cSeen = []; cs.setOnDone(m => { if (!(m && m.waiting)) cSeen.push({ running: cs.meta().running, skipped: !!(m && m.skipped) }); });
  for (const md of ['ok', 'nojson', 'busy']) {
    cMode = md; cSeen.length = 0;
    if (md === 'busy') { Date.now = () => clock; global.setTimeout = (fn, ms, ...a) => realST(() => { clock += Number(ms) || 0; fn(...a); }, 0); }
    const r = await cs.run(true, '시험');
    if (md === 'busy') { Date.now = realNow; global.setTimeout = realST; }
    chk(`컨설팅(${md}) 끝 onDone 1회, meta().running = false`, cSeen.length === 1 && cSeen[0].running === false, `${JSON.stringify(cSeen)} ${JSON.stringify(r)}`);
    if (md === 'busy') chk('컨설팅 자리 없음 종료도 onDone 호출(skipped 전달)', cSeen.length === 1 && cSeen[0].skipped && !!(r && r.skipped), JSON.stringify(r));
  }
  chk('컨설팅 에이전트 end 알림 때도 running = false(정상, 결과 없음 2회)', cAgentSeen.length === 2 && cAgentSeen.every(x => x === false), JSON.stringify(cAgentSeen));

  try { sc.dispose && sc.dispose(); v.dispose && v.dispose(); cs.dispose && cs.dispose(); } catch { /* 정리 실패 무시 */ }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 지우기 실패 */ }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
