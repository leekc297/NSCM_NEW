// 2026-12-16 사용자 지시 시험(사건 조치와 반영 차례 번갈아). 12-15 23:49~00:00 사건 대기 11건을 drain 이 자리를 놓지 않고 이어서 조치해
//   게이트를 막는 안 2건이 10번 '에이전트 자리 없음'으로 밀리고 BATCH JOB B20261212_192227 1번 항목이 차례를 받지 못함
//   ① 반영(prop_)이 자리를 못 받으면 기다림 표시, 사건 이름(selfdiag 등)은 표시 안 함
//   ② 자리가 나면 사건 대기열이 있어도 orch.applyTurnHoldSec 동안 사건을 시작하지 않고 자리를 비워 둠
//   ③ 반영이 자리를 잡으면 기다림을 풀고, 반영이 끝나면 사건 조치를 이어 감
//   ④ 반영이 오지 않으면 기다림이 끝난 뒤 사건 조치를 이어 감
//   ⑤ applyTurnHoldSec 0 = 종전(바로 사건 조치)
//   사용: node test/t_agent_apply_turn.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aturn-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); const hj = o => fs.writeFileSync(HJ, JSON.stringify({ orch: Object.assign({ agentEnabled: false }, o) })); // 진단 실행은 하지 않음(자리, 대기열만 시험)
hj({ applyTurnHoldSec: 2 });
const p = { root, vibeDir, claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], restoreDelayMs: 600000 }); agent.loadCfg();
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const qf = path.join(vibeDir, 'orch', 'agent_queue.json'); const rq = () => { try { return JSON.parse(fs.readFileSync(qf, 'utf8')); } catch { return []; } };
const inQ = id => rq().some(x => x.id === id);
const sleep = t => new Promise(r => setTimeout(r, t)); const waitFor = async (fn, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await sleep(50); } return false; };
const mk = n => { const r = watch.raise('R14', { screen: 'SCP0028', sig: `R14|turn|${n}`, title: `시험 사건 ${n}`, evidence: {} }); return (r && r.id) || r; };
(async () => {
  // ①
  let tok = agent.reserve('selfdiag_1'); chk('① 사건 쪽 일이 자리 잡음', !!tok);
  chk('① 다른 일(selfdiag_2)은 기다림 표시 안 함', agent.reserve('selfdiag_2') === null && !agent._turn().applyWantMs, agent._turn());
  chk('① 반영(prop_A)이 자리 못 받음 = 기다림 표시', agent.reserve('prop_A') === null && agent._turn().applyWantMs > 0, agent._turn());
  // ②
  const a = mk('A'); agent.enqueue(a, false); chk('② 자리 사용 중 = 사건 A 대기열', inQ(a), rq());
  agent.release(tok); await sleep(400);
  chk('② 자리가 나도 사건 A 는 시작 안 함(반영 차례)', inQ(a) && agent._turn().applyTurnUntil > Date.now() && !agent.status().busy, { q: rq(), t: agent._turn(), s: agent.status() });
  // ③
  tok = agent.reserve('prop_A'); chk('③ 반영이 비워 둔 자리를 잡음', !!tok);
  chk('③ 반영이 자리를 잡으면 기다림 풂', agent._turn().applyTurnUntil === 0 && agent._turn().applyWantMs === 0, agent._turn());
  agent.release(tok); chk('③ 반영 끝 뒤 사건 A 조치(대기열에서 빠짐)', await waitFor(() => !inQ(a)), rq());
  // ④
  tok = agent.reserve('selfdiag_3'); agent.reserve('prop_B'); const b = mk('B'); agent.enqueue(b, false); agent.release(tok); await sleep(400);
  chk('④ 반영 B 가 오지 않음 = 사건 B 기다림', inQ(b), rq());
  chk('④ 기다림(2초) 끝 뒤 사건 B 조치', await waitFor(() => !inQ(b), 6000), { q: rq(), t: agent._turn() });
  // ⑤
  hj({ applyTurnHoldSec: 0 }); agent.loadCfg();
  tok = agent.reserve('selfdiag_4'); agent.reserve('prop_C'); const c = mk('C'); agent.enqueue(c, false); agent.release(tok);
  chk('⑤ applyTurnHoldSec 0 = 바로 사건 C 조치(종전)', await waitFor(() => !inQ(c), 1500), { q: rq(), t: agent._turn() });
  try { agent.dispose && agent.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
