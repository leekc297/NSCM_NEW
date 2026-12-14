// 2026-12-03 사용자 지시 'VMO 지금 실행 중에 VMW CheckList 가 보임': 주인 PID 가 다른 프로세스에 다시 배정되면 그 항목을 지운다(orch-state ownerGone)
'use strict';
const path = require('path');
const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const st = require(path.join(dir, 'orch-state'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (process.platform !== 'win32') { console.log('SKIP win32 전용'); console.log('ALL PASS'); return; }
  const child = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{}, 300000)'], { windowsHide: true, stdio: 'ignore' });
  await wait(500);
  const old = Date.now() - 3600000; // 주인 프로세스보다 1시간 앞선 시작 = 같은 번호의 다른 프로세스
  st.apply({ type: 'chain.start', runId: 'R_REUSE', screen: 'SCP0028', chainLabel: 'x', wb: 1, job: 'J_REUSE', pid: child.pid, ms: old, shown: 1, plan: [] }, true);
  st.apply({ type: 'job.start', job: 'J_REUSE', label: 'x', total: 1, pid: child.pid, ms: old }, true);
  st.apply({ type: 'chain.start', runId: 'R_LIVE', screen: 'SCP0005', chainLabel: 'y', wb: 1, job: '', pid: child.pid, ms: Date.now() + 1000, shown: 1, plan: [] }, true);
  st.apply({ type: 'chain.start', runId: 'R_SELF', screen: 'SSP0005', chainLabel: 'z', wb: 1, job: '', pid: process.pid, ms: old, shown: 1, plan: [] }, true);
  let g = st.sweep(); chk('① 시작 시각 조회 전 = 지우지 않음', !g.some(x => x.runId === 'R_REUSE'));
  for (let i = 0; i < 200; i++) { await wait(500); g = st.sweep(); if (g.some(x => x.runId === 'R_REUSE')) break; }
  chk('② 주인 PID 가 항목 뒤에 시작한 프로세스 = 체인 지움', g.some(x => x.runId === 'R_REUSE'), JSON.stringify(g.map(x => x.runId)));
  const gr = g.find(x => x.runId === 'R_REUSE');
  chk('②-1 재사용 주인 체인의 gone 항목 = ownerReused true(개선안 20261203100141_INC)', !!gr && gr.ownerReused === true, JSON.stringify(gr && { owner: gr.owner, ownerReused: gr.ownerReused }));
  chk('②-2 ownerReused(주인, t0) = true · 항목 뒤 t0 = false', st.ownerReused(child.pid, old) === true && st.ownerReused(child.pid, Date.now() + 1000) === false);
  const s = st.snapshot();
  chk('③ 같은 작업(VMW) 항목도 지움', !(s.jobs || []).some(j => j.job === 'J_REUSE'));
  chk('④ 항목보다 먼저 시작한 주인 = 그대로', (s.chains || []).some(c => c.runId === 'R_LIVE'));
  chk('⑤ 이 프로세스가 주인 = 그대로', (s.chains || []).some(c => c.runId === 'R_SELF'));
  child.kill();
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
