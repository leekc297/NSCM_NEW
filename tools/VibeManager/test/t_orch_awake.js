// 2026-12-11 사용자 지시 'BATCH JOB 진행 중에만 Windows 깨어 있기 요청, 끝나거나 멈추면 해제' 시험
//   ① 판정(진행 중, 멈춤, 끝남, 없음, 설정 꺼짐, VMO 꺼짐, AI 한도 멈춤) ② 실제 도우미 프로세스가 뜨고 요청을 건 뒤 해제하면 끝남 ③ 자가진단 init, dispose 연결
//   ④ 개선안 20261212084134_INC: 도우미가 떠 있는 동안 난 PC 멈춤만 세고 2번째에 상황판 알림 1건, 3번째는 같은 알림의 횟수만 고침
'use strict';
const path = require('path'); const fs = require('fs'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const aw = require(path.join(dir, 'orch-awake'));
let cfg = {}, st = null, lim = false, wk = { jobs: 0, chains: 0 }; const ch = [];
aw.init({ cfg: () => cfg, state: () => st, aiStop: () => lim, work: () => wk, onChange: w => ch.push(w), timer: false });
const W = () => aw.wanted();
if (process.platform === 'win32') {
  chk('1 BATCH JOB 없음 = 끔', W().on === false && /없음/.test(W().why));
  st = { id: 'B1', phase: 'run' }; chk('2 실행 단계 = 켬', W().on === true && /B1 run 진행 중/.test(W().why), W().why);
  st = { id: 'B1', phase: 'plan' }; chk('3 플랜 단계 = 켬', W().on === true);
  st = { id: 'B1', phase: 'run', paused: true }; chk('4 멈춤 = 끔', W().on === false && /멈춤/.test(W().why));
  st = { id: 'B1', phase: 'done' }; chk('5 끝남 = 끔', W().on === false && /끝남/.test(W().why));
  st = { id: 'B1', phase: 'run' }; cfg = { batchKeepAwake: false }; chk('6 설정 꺼짐 = 끔', W().on === false && /설정 꺼짐/.test(W().why));
  cfg = { enabled: false }; chk('7 VMO 꺼짐 = 끔', W().on === false); cfg = { selfAutoApply: false }; chk('8 자동 반영 꺼짐 = 끔', W().on === false); cfg = {};
  lim = true; chk('9 AI 한도 멈춤 = 끔', W().on === false && /한도/.test(W().why)); lim = false;
  // 개선안 20261213170859_SELF(R588): VMW 작업, 화면 체인 실행 중 = 켬. 자동 반영 꺼짐, BATCH JOB 멈춤, AI 한도보다 앞
  st = null; wk = { jobs: 1, chains: 0 }; chk('27 VMW 작업 실행 중 = 켬(BATCH JOB 없음)', W().on === true && /VMW 작업 1개/.test(W().why), W().why);
  wk = { jobs: 0, chains: 2 }; chk('28 화면 체인 실행 중 = 켬', W().on === true && /화면 체인 2개/.test(W().why), W().why);
  cfg = { selfAutoApply: false }; st = { id: 'B1', phase: 'run', paused: true }; lim = true; chk('29 작업 실행 판정이 자동 반영 꺼짐, BATCH JOB 멈춤, AI 한도보다 앞', W().on === true, W().why);
  cfg = { batchKeepAwake: false }; chk('30 설정 꺼짐이면 작업 실행 중이어도 끔', W().on === false); cfg = { enabled: false }; chk('31 VMO 꺼짐이면 끔', W().on === false);
  cfg = {}; lim = false; st = null; wk = { jobs: 0, chains: 0 }; chk('32 작업 끝남 = 끔(sync 가 해제)', W().on === false && /없음/.test(W().why));
  const wn = aw.workNow(); chk('33 기본 판정 = job-runner 안 올라온 프로세스에서 VMW 작업 0, 체인 수는 orch-state', wn.jobs === 0 && Number.isInteger(wn.chains), JSON.stringify(wn));
  const J = fs.readFileSync(path.join(dir, 'job-runner.js'), 'utf8'); chk('34 job-runner 에 깨어 있기 해제 코드 없음, running 내보냄', !/orch-awake/.test(J) && /module\.exports = \{[^}]*\brunning\b/.test(J));
  st = { id: 'B1', phase: 'run' };
  const alive = pid => { try { return /powershell/i.test(cp.execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/NH'], { encoding: 'utf8', windowsHide: true })); } catch { return false; } };
  const r1 = aw.sync(); chk('10 진행 중 sync = 도우미 프로세스 뜸', r1.on && r1.pid > 0, JSON.stringify(r1));
  const pid = r1.pid;
  const t0 = Date.now(); while (Date.now() - t0 < 8000 && !alive(pid)) { /* 기다림 */ }
  chk('11 도우미 살아 있음', alive(pid), pid);
  // 실제 요청이 걸렸는지 = 도우미가 SetThreadExecutionState 를 부른 뒤 AWAKE_ON 을 내는 같은 글을 따로 돌려 반환값(이전 상태) 확인
  const probe = aw.helperScript(999999).split('; ').slice(0, 3).concat(["Write-Output ('AWAKE_ON ' + [VibeManager.Power]::SetThreadExecutionState($f))"]).join('; ');
  let out = ''; try { out = cp.execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', probe], { encoding: 'utf8', windowsHide: true, timeout: 60000 }); } catch (e) { out = String(e.stdout || e.message); }
  chk('12 SetThreadExecutionState 호출 성공(반환값 0 아님)', /AWAKE_ON [1-9]\d*/.test(out), out.trim().slice(0, 200));
  st = { id: 'B1', phase: 'run', paused: true }; const r2 = aw.sync(); chk('13 멈춤 sync = 해제', r2.on === false && r2.pid === 0);
  const t1 = Date.now(); while (Date.now() - t1 < 8000 && alive(pid)) { /* 기다림 */ }
  chk('14 해제 뒤 도우미 끝남', !alive(pid), pid);
  chk('15 상태 바뀜 알림 2번(걸음, 해제)', ch.length >= 2 && ch[0].on === true && ch[ch.length - 1].on === false, JSON.stringify(ch));
  st = { id: 'B1', phase: 'run' }; const r3 = aw.sync(); aw.dispose(); const t2 = Date.now(); while (Date.now() - t2 < 8000 && alive(r3.pid)) { /* 기다림 */ }
  chk('16 dispose(창 닫힘) = 도우미 끝남', r3.pid > 0 && !alive(r3.pid), r3.pid);
  chk('17 도우미는 부모 프로세스가 사라지면 스스로 끝남', /Get-Process -Id \d+/.test(aw.helperScript(123)) && /break/.test(aw.helperScript(123)));
} else chk('Windows 아님 = 끔', aw.wanted().on === false);
if (process.platform === 'win32') {
  let fire = null; let off = 0; const inc = []; const now = Date.now(); const M = 60000;
  const W2 = { list: () => inc, raise: (rule, o) => { const x = Object.assign({ id: 'I' + inc.length, rule, ms: now + 22 * M, count: 1 }, o); inc.push(x); return x; }, update: (id, p) => Object.assign(inc.find(x => x.id === id), p) };
  st = { id: 'B1', phase: 'run' }; cfg = {}; lim = false;
  aw.init({ cfg: () => cfg, state: () => st, aiStop: () => lim, watch: () => W2, events: { on: fn => { fire = fn; return () => { off++; }; } }, timer: false });
  const sus = (a, b) => fire({ type: 'watch.suspend', from_ms: now + a * M, to_ms: now + b * M });
  sus(-200, -194); chk('19 도우미가 없던 동안의 멈춤 = 세지 않음', aw.stallStat(now - 190 * M).n === 0 && inc.length === 0);
  const r4 = aw.sync(); sus(1, 7); chk('20 떠 있는 동안 멈춤 1번 = 세기만 함', aw.stallStat(now + 7 * M).n === 1 && inc.length === 0, JSON.stringify(aw.stallStat(now + 7 * M)));
  sus(16, 22); const a = inc[0] || {};
  chk('21 2번째 = 알림 1건(R19, 에이전트 조치 없음)', inc.length === 1 && a.rule === 'R19' && a.notice === true && /1시간에 2번, 합 720초/.test(a.title), JSON.stringify(a));
  chk('22 알림 글 = 도우미 PID, powercfg /requests, 잠금 시간 안내, 4줄', String(a.detail).includes(`PID ${r4.pid}`) && /powercfg \/requests/.test(a.detail) && /자동 잠금 시간/.test(a.detail) && a.detail.split('\n').length === 4, a.detail);
  sus(31, 37); chk('23 3번째 = 새 알림 없이 횟수만 고침', inc.length === 1 && a.count === 2 && /1시간에 3번/.test(a.title), JSON.stringify(a));
  sus(420, 426); chk('24 1시간 지난 멈춤은 횟수에서 빠짐', aw.stallStat(now + 426 * M).n === 1 && inc.length === 1);
  sus(435, 441); chk('25 6시간 지나 다시 2번 = 새 알림', inc.length === 2, inc.length);
  aw.dispose(); chk('26 dispose = 사건 구독 해제', off === 1, off);
}
const S = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
chk('18 자가진단 init 이 깨어 있기 시작, dispose 가 해제', /require\('\.\/orch-awake'\)\.init\(\{ cfg, state:/.test(S) && /function dispose\(\) \{ try \{ require\('\.\/orch-awake'\)\.dispose\(\)/.test(S));
aw.dispose(); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
