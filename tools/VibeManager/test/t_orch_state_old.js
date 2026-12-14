// orch-state.js: 시작 전에 파일에 있던 옛 사건을 다시 읽지 않는지, 주인이 죽은 대기를 R4 로 올리지 않는지 확인
//   사용: node test/t_orch_state_old.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stold-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(p.vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { waitMaxSec: 1 } }));
const f = path.join(p.vibeDir, 'orch', 'events.jsonl'); const old = Date.now() - 1800000;
const line = o => JSON.stringify(o) + '\n';
// 시작 전에 이미 있던 25시간 전 줄: 살아 있는 프로세스의 대기 1건 + 죽은 프로세스의 대기 1건
//   개선안 20261127201413_SELF: init 이 24시간 안 줄은 상태에 다시 넣으므로(t_orch_reloadcut.js) 여기서는 24시간 넘은 줄을 읽지 않는지 확인
const oldDay = Date.now() - 25 * 3600 * 1000;
fs.writeFileSync(f, line({ at: 'x', ms: oldDay, type: 'wait.start', src: 'py', pid: process.pid, kind: 'dbwin', screen: 'OLD0001', why: 'old alive' }) + line({ at: 'x', ms: oldDay, type: 'wait.start', src: 'py', pid: 999999, kind: 'dbwin', screen: 'OLD0002', why: 'old dead' }));
const st = require(path.join(dir, 'orch-state')); const w = require(path.join(dir, 'orch-watch'));
w.init(p, {}); const got = []; w.on((inc, isNew) => { if (isNew) got.push(inc); });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sleep = t => new Promise(r => setTimeout(r, t));
(async () => {
  await sleep(2600);
  chk('시작 전 24시간 넘은 줄은 읽지 않음', st.snapshot().waits.length === 0, JSON.stringify(st.snapshot().waits));
  // 시작 뒤에 들어온 줄: 죽은 프로세스의 30분 된 대기(끝 사건 없이 종료) → R4 로 올리지 않는다
  fs.appendFileSync(f, line({ at: 'x', ms: old, type: 'wait.start', src: 'py', pid: 999998, kind: 'dbwin', screen: 'NEW0001', why: 'dead waiter' }));
  // 살아 있는 프로세스의 대기 → R4
  fs.appendFileSync(f, line({ at: 'x', ms: old, type: 'wait.start', src: 'py', pid: process.pid, kind: 'admit', screen: 'NEW0002', why: 'alive waiter' }));
  await sleep(2600); w.tick();
  chk('죽은 프로세스의 대기 = R4 아님', !got.some(x => x.rule === 'R4' && x.screen === 'NEW0001'), got.map(x => x.rule + ':' + x.screen).join(','));
  chk('살아 있는 프로세스의 대기 = R4', got.some(x => x.rule === 'R4' && x.screen === 'NEW0002'));
  { const g = fs.readFileSync(f, 'utf8').trim().split(String.fromCharCode(10)).map(l => JSON.parse(l)).filter(e => e.type === 'wait.gone');
    chk('사라진 대기 = wait.gone 사건 1건(종류 · 화면 · PID · 경과 초)', g.length === 1 && g[0].kind === 'dbwin' && g[0].screen === 'NEW0001' && g[0].waiter_pid === 999998 && g[0].sec_wait === null && g[0].sec_upper >= 1790, JSON.stringify(g)); } // 개선안 20261120103659_SELF: 살아 있는 것을 못 본 대기 = sec_wait null · 상한 sec_upper
  chk('상황판 대기 목록에 죽은 프로세스 없음', st.snapshot().waits.every(x => x.screen !== 'NEW0001'), JSON.stringify(st.snapshot().waits.map(x => x.screen)));
  // 개선안 20261203082747_INC (a): 기록 파일이 줄어 처음부터 다시 읽을 때 옛 실행(2026-11-25), 이 VM 이 마지막으로 받은 사건보다 이른 실행을 넣지 않음
  //   실측 사고: events.jsonl:4774 proc.start(11-25, 주인 12548) 가 다시 읽기로 상태에 들어가 R5 사건이 남
  fs.writeFileSync(f, line({ at: 'x', ms: Date.parse('2026-11-25T00:00:00Z'), type: 'proc.start', src: 'py', pid: process.pid, procId: 'old1125', childPid: process.pid, screen: 'OLD1125', label: 'old1125', log: '' })
    + line({ at: 'x', ms: Date.now() - 3600000, type: 'proc.start', src: 'py', pid: process.pid, procId: 'old1h', childPid: process.pid, screen: 'OLD0060', label: 'old1h', log: '' }));
  await sleep(2600);
  { const ps = st.snapshot().procs.filter(x => /^OLD/.test(x.screen)); chk('다시 읽기 = 옛 실행 넣지 않음(11-25 줄, 마지막 받은 사건보다 이른 줄)', ps.length === 0, JSON.stringify(ps.map(x => x.screen))); }
  fs.appendFileSync(f, line({ at: 'x', ms: Date.now(), type: 'proc.start', src: 'py', pid: process.pid, procId: 'new1', childPid: process.pid, screen: 'NEW0003', label: 'new1', log: '' }));
  await sleep(2600);
  chk('다시 읽은 뒤 새 줄은 넣음', st.snapshot().procs.some(x => x.screen === 'NEW0003'), JSON.stringify(st.snapshot().procs.map(x => x.screen)));
  // (b): 주인 = 이 프로세스, 하위 PID = 없는 번호인 실행은 로그가 멈춰도 진행 없음 사건을 올리지 않음(정리는 sweep 의 gone 경로)
  { const lg = path.join(root, 'dead.log'); fs.writeFileSync(lg, 'x'); const past = (Date.now() - 3600000) / 1000; fs.utimesSync(lg, past, past);
    st.apply({ ms: Date.now() - 3600000, type: 'proc.start', src: 'vm', pid: process.pid, procId: 'dead1', childPid: 999995, screen: 'DEAD001', label: 'S8.dead', log: 'dead.log' });
    w.tick();
    const r5 = got.filter(x => x.rule === 'R5' && x.screen === 'DEAD001' && /^진행 없음/.test(x.title || ''));
    chk('하위 PID 없는 실행 = 진행 없음 사건 0건', r5.length === 0, JSON.stringify(r5.map(x => x.title)));
    chk('상황판 실행 목록에 dead 표시', st.snapshot().procs.some(x => x.screen === 'DEAD001' && x.dead === true), JSON.stringify(st.snapshot().procs.filter(x => x.screen === 'DEAD001'))); }
  w.dispose(); st.dispose(); await sleep(100); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
