// 2026-12-02 사용자 지시: 상단 '사람 확인' 줄에서 조치를 지시하면(사건 탭 에이전트 단추 = enqueue manual) 대기 중이어도 줄에서 뺌. 다시 need-user 가 되면 다시 보임. 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'needask-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { busyCheck: false } }));
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
const top = () => watch.needUserTop(10).map(x => x.id);
(async () => {
  let release = null; const hold = agent.withLock('test_hold', () => new Promise(r => { release = r; })); // 에이전트를 바쁘게 둠 = 지시한 조치가 대기열에서 기다림
  const i1 = watch.raise('R1', { screen: 'TST0001', sig: 'needask|1', title: '화면 실행 실패 시험', evidence: {} });
  const i2 = watch.raise('R1', { screen: 'TST0002', sig: 'needask|2', title: '다른 사건', evidence: {} });
  watch.update(i1.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' }); watch.update(i2.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' });
  chk('need-user 2건 = 줄에 2건', top().includes(i1.id) && top().includes(i2.id), top());
  const q0 = agent.status().queued; const r = agent.enqueue(i1.id, true);
  chk('조치 지시 = 대기열에 들어감(에이전트 바쁨)', r === true && agent.status().queued >= 1 && watch.get(i1.id).status === 'need-user', { r, q0, st: agent.status() });
  chk('지시한 사건은 대기 중이어도 줄에서 빠짐, 다른 사건은 남음', !top().includes(i1.id) && top().includes(i2.id), top());
  chk('사건 기록에 사용자 지시 접수', (watch.get(i1.id).actions || []).some(a => a.by === '사용자' && /조치 지시 접수/.test(a.what)) && !!watch.get(i1.id).userAsked);
  // 이미 자동으로 대기열에 있던 사건을 사람이 지시 = 사람 실행으로 올리고 줄에서 뺌
  agent.enqueue(i2.id, false); // raise 가 이미 자동으로 넣었으면 false
  const a3 = agent.enqueue(i2.id, true);
  chk('자동 대기 중 사건에 조치 지시 = 사람 실행으로 바꾸고 줄에서 뺌', a3 === true && !top().includes(i2.id), { a3, top: top() });
  chk('같은 지시 두 번 = 두 번째는 false', agent.enqueue(i2.id, true) === false);
  watch.update(i1.id, { status: 'acting' }, { by: 'VMO', what: '조치 중' }); watch.update(i1.id, { status: 'need-user' }, { by: 'VMO', what: 'Claude 조치 실패. 사용자 확인 필요' });
  chk('조치 뒤 다시 need-user = 24시간 줄에 안 보임(2026-12-10 사용자 지시가 12-02 다시 보임을 바꿈), 24시간 뒤 다시 보임', !top().includes(i1.id) && !watch.get(i1.id).userAsked && !watch.handledOf(watch.get(i1.id), watch.handledList(Date.now() + 25 * 3600000)), top());
  agent.stop('시험'); if (release) release({ ok: true }); await hold; await new Promise(r2 => setTimeout(r2, 200)); agent.stop('시험');
  try { agent.dispose && agent.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
