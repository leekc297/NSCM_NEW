// 2026-12-03 사용자 지시 'VMO 에 VMW 와 CheckList 2개가 다시 보임, 근본 해결': 이어 읽기(tailTick)가 오래된 기록을 다시 넣지 않는지 본다
//   ① 다른 프로세스가 쓴 새 기록은 들어옴 ② 파일이 다시 쓰여(크기 줄어듦) 처음부터 읽어도 24시간보다 오래된 시작 기록은 안 들어옴
//   ③ 다른 모듈이 orch-events 폴더를 바꿔도 처음 고정한 파일을 읽음
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const wait = ms => new Promise(r => setTimeout(r, ms));
// R560: 읽기 주기(orch-state 2초)에 기대지 않고 조건이 참이 될 때까지 최대 15초 확인함
const waitFor = async (fn, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await wait(200); } return !!fn(); };
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tail-')); const od = path.join(root, '.vibe', 'orch'); fs.mkdirSync(od, { recursive: true });
  const f = path.join(od, 'events.jsonl'); const line = o => JSON.stringify(o) + '\n';
  const now = Date.now(); const old = now - 13 * 24 * 3600000;
  fs.writeFileSync(f, line({ type: 'note', ms: now, src: 'py', pid: 1, pad: 'x'.repeat(4000) })); // ② 에서 다시 쓴 파일이 이보다 작아야 처음부터 읽음
  const child = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{}, 60000)'], { windowsHide: true, stdio: 'ignore' }); await wait(300);
  const st = require(path.join(dir, 'orch-state')); st.init({ root, noUsageApi: true });
  const has = id => st.snapshot().chains.some(c => c.runId === id);
  // ① 새 기록
  fs.appendFileSync(f, line({ type: 'chain.start', runId: 'R_NEW', screen: 'SCP0005', chainLabel: 'x', wb: 1, pid: child.pid, src: 'vm', ms: Date.now(), shown: 1, plan: [] }));
  chk('① 다른 프로세스가 쓴 새 시작 기록 = 들어옴', await waitFor(() => has('R_NEW')));
  // ② 파일을 옛 기록으로 다시 씀(크기 줄어듦) → 처음부터 읽어도 옛 시작 기록은 안 들어옴
  fs.writeFileSync(f, line({ type: 'chain.start', runId: 'R_OLD', screen: 'SCP0028', chainLabel: 'y', wb: 1, job: 'J_OLD', pid: child.pid, src: 'vm', ms: old, shown: 1, plan: [] }) + line({ type: 'job.start', job: 'J_OLD', label: 'y', total: 4, pid: child.pid, src: 'vm', ms: old })
    + line({ type: 'chain.start', runId: 'R_MARK', screen: 'SCP0029', chainLabel: 'm', wb: 1, pid: child.pid, src: 'vm', ms: Date.now(), shown: 1, plan: [] })); // 표시 기록: 이것이 들어오면 다시 쓴 파일을 읽은 것
  chk('② 다시 쓴 파일의 표시 기록 = 들어옴(읽기 끝남)', await waitFor(() => has('R_MARK'))); chk('② 다시 쓴 파일의 13일 전 체인 = 안 들어옴', !has('R_OLD')); chk('② 13일 전 VMW 작업 = 안 들어옴', !(st.snapshot().jobs || []).some(j => j.job === 'J_OLD'));
  // ③ 다른 모듈이 orch-events 폴더를 바꿈
  const other = fs.mkdtempSync(path.join(os.tmpdir(), 'tail2-')); fs.mkdirSync(path.join(other, 'orch'), { recursive: true });
  require(path.join(dir, 'orch-events')).init(other);
  fs.appendFileSync(f, line({ type: 'chain.start', runId: 'R_AFTER', screen: 'SSP0005', chainLabel: 'z', wb: 1, pid: child.pid, src: 'vm', ms: Date.now(), shown: 1, plan: [] }));
  chk('③ 폴더가 바뀌어도 처음 파일의 새 기록을 읽음', await waitFor(() => has('R_AFTER')));
  st.dispose(); child.kill();
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
