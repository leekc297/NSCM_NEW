// 2026-12-03 사용자 지시: 사용자가 중지하고 삭제한 실행은 끝 기록이 없어도 원천 삭제(다시 종료 없는 실행으로 인식 안 함). 창 다시 로드로 끊긴 실행은 재개 대기로 남김
//   orch-state(지금 실행 중) 와 orch-improve digest(끝 기록 없는 체인 집계) 가 같은 기준인지 본다
'use strict';
const path = require('path');
const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const st = require(path.join(dir, 'orch-state'));
const child = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{}, 30000)'], { windowsHide: true, stdio: 'ignore' });
const own = child.pid; const t = Date.now() - 60000;
const cs = (runId, job, scr) => ({ type: 'chain.start', runId, job, wb: job ? `${job}:${scr}` : 1, screen: scr, chain: 'checklist', chainLabel: 'CheckList', pid: own, src: 'vm', ms: t, shown: 1, plan: [] });
const evs = [
  { type: 'job.start', job: 'J_DEL', label: 'CheckList', total: 2, pid: own, src: 'vm', ms: t }, cs('R_A', 'J_DEL', 'SCP0028'),
  { type: 'proc.start', wb: 'J_DEL:SCP0028', screen: 'SCP0028', label: 'checklist_run', childPid: 1, pid: own, src: 'vm', ms: t },
  { type: 'job.start', job: 'J_AUTO', label: 'CheckList', total: 1, pid: own, src: 'vm', ms: t }, cs('R_B', 'J_AUTO', 'SCP0005'),
  cs('R_DROP', '', 'SSP0005'), cs('R_RESUME', '', 'SSP0014'), cs('R_LIVE', 'J_LIVE', 'SCP0104'),
  { type: 'job.delete', job: 'J_DEL', progress: 1, pid: own, src: 'vm', ms: t + 1000 },
  { type: 'job.autodelete', job: 'J_AUTO', hours: 24, pid: own, src: 'vm', ms: t + 1000 },
  { type: 'progress.drop', runId: 'R_DROP', why: 'userDrop', pid: own, src: 'vm', ms: t + 1000 },
  { type: 'progress.drop', runId: 'R_RESUME', why: 'resume', pid: own, src: 'vm', ms: t + 1000 },
];
for (const e of evs) st.apply(e, true);
const s = st.snapshot(); const ids = s.chains.map(c => c.runId); const jobs = (s.jobs || []).map(j => j.job);
chk('① 사용자 삭제(job.delete) = 작업, 체인, 프로세스 지움', !jobs.includes('J_DEL') && !ids.includes('R_A') && !(s.procs || []).some(p => p.screen === 'SCP0028'), JSON.stringify({ ids, jobs }));
chk('② 중단 작업 자동 삭제(job.autodelete) = 작업, 체인 지움', !jobs.includes('J_AUTO') && !ids.includes('R_B'));
chk('③ 재개 기록 사용자 삭제(progress.drop userDrop) = 체인 지움', !ids.includes('R_DROP'));
chk('④ 재개(progress.drop resume) = 남김', ids.includes('R_RESUME'));
chk('⑤ 삭제 안 한 작업 = 남김', ids.includes('R_LIVE'));
// digest(끝 기록 없는 체인): 임시 프로젝트 events.jsonl 에 같은 기록을 쓰고 chainsNoEnd 를 셈
{
  const fs = require('fs'), os = require('os'); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'deldrop-')); const p = { root, vibeDir: path.join(root, '.vibe') };
  fs.mkdirSync(path.join(p.vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
  fs.writeFileSync(path.join(p.vibeDir, 'orch', 'events.jsonl'), evs.map(e => JSON.stringify(Object.assign({ at: new Date(e.ms).toISOString() }, e))).join(String.fromCharCode(10)) + String.fromCharCode(10));
  const agent = require(path.join(dir, 'orch-agent')); agent.paths = () => p; const im = require(path.join(dir, 'orch-improve'));
  const d = im.digest(1); chk('⑥ digest 끝 기록 없는 체인 = 재개(R_RESUME), 삭제 안 함(R_LIVE) 2건만', d.chainsNoEnd === 2, d.chainsNoEnd);
}
// 개선안 20261214095608_SELF(R590): 작업 카드 완료 수에 보류, 건너뜀, 실패를 섞지 않도록 따로 셈. done 은 끝난 화면 수(진행률) 유지, 뺀 화면(out)은 어디에도 더하지 않음
{
  const ie = (scr, status, out) => ({ type: 'job.item.end', job: 'J_CNT', screen: scr, status, out: !!out, pid: own, src: 'vm', ms: t + 2000 });
  for (const e of [{ type: 'job.start', job: 'J_CNT', label: 'CheckList', total: 7, pid: own, src: 'vm', ms: t }, ie('A1', 'done'), ie('A2', 'warn'), ie('A3', 'hold'), ie('A4', 'skip'), ie('A5', 'fail'), ie('A6', 'cancel'), ie('A7', 'skip', true)]) st.apply(e, true);
  const j = (st.snapshot().jobs || []).find(x => x.job === 'J_CNT') || {};
  chk('⑦ 작업 집계 done 6, hold 1, skip 1, fail 2(fail, cancel), 뺀 화면 제외', j.done === 6 && j.hold === 1 && j.skip === 1 && j.fail === 2, JSON.stringify({ done: j.done, hold: j.hold, skip: j.skip, fail: j.fail }));
}
child.kill();
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
