// 개선안 20261130092537_SELF: R16 FE 개발 서버 CPU 높음. 가짜 실행기로 판정만 시험(파이썬 실행 없음, 임시 폴더)
//   사용: node test/t_orch_watch_fecpu.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fecpu-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(p.vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const hf = path.join(root, 'tools', 'Harness', 'harness.json'); fs.writeFileSync(hf, JSON.stringify({ orch: {} }));
const st = require(path.join(dir, 'orch-state')); const w = require(path.join(dir, 'orch-watch'));
let up = 'up'; const svc = { stateList: () => [{ port: 5173, state: up, label: 'FE' }, { port: 8080, state: 'up', label: 'BE' }] };
w.init(p, { noReloadSweep: true, serverSvc: svc }); w.dispose(); // 시계(setInterval)는 끄고 함수만 시험
const got = []; w.on((inc, isNew) => { if (isNew) got.push(inc); });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x)); if (!c) ok = false; };
let runs = 0; let ret = { code: 0, out: '' };
w._fe.run = async () => { runs++; return ret; };
const HOT = { code: 2, out: 'FE 5173 CPU 코어 180.4% (pid 25652), 쉬는 상태면 FE 재기동 필요\n' };
const idle = { chains: [], procs: [], claudes: [] }; const M = 60000; let t = Date.now();
const go = (snap, dMin) => { t += dMin * M; return w._feCpuCheck(snap || idle, t); };
const r16 = () => got.filter(x => x.rule === 'R16');
(async () => {
  ret = HOT; await go(null, 0); chk('종료 2 한 번 = 사건 없음', runs === 1 && r16().length === 0, [runs, r16().length]);
  await go(null, 4); chk('5분 전 = 다시 재지 않음', runs === 1, runs);
  await go(null, 1); const a = r16();
  chk('5분 뒤 두 번째 종료 2 = 알림 1건', runs === 2 && a.length === 1 && a[0].notice === true && a[0].status === 'resolved', a.map(x => [x.status, x.notice]));
  chk('제목, 증거에 코어와 pid', a.length === 1 && /180\.4%/.test(a[0].title) && a[0].evidence.pid === 25652 && a[0].evidence.core_pct === 180.4, a[0] && a[0].evidence);
  await go(null, 29); chk('측정 간격 30분', runs === 2, runs);
  await go(null, 1); await go(null, 5); chk('24시간 안 반복 = 1건 그대로', runs === 4 && r16().length === 1, [runs, r16().length]);
  await go(null, 24 * 60); await go(null, 5); chk('24시간 뒤 반복 = 새 알림', r16().length === 2, r16().length);
  ret = HOT; await go(null, 24 * 60 + 30); ret = { code: 0, out: '' }; await go(null, 5); ret = HOT; await go(null, 30); chk('사이에 종료 0 = 처음부터', r16().length === 2, r16().length);
  ret = { code: -1, out: '' }; await go(null, 5); ret = HOT; await go(null, 30); chk('측정 실패(60초 초과) = 처음부터', r16().length === 2, r16().length);
  const n0 = runs; for (const k of ['chains', 'procs', 'claudes']) await go(Object.assign({}, idle, { [k]: [{}] }), 60);
  chk('체인, 프로세스, Claude 실행 중 = 재지 않음', runs === n0, runs - n0);
  up = 'listen'; await go(null, 60); chk('5173 상태 up 아님 = 재지 않음', runs === n0, runs - n0); up = 'up';
  fs.writeFileSync(hf, JSON.stringify({ orch: { feCpuWatch: false } })); w.tick(); await go(null, 60); chk('orch.feCpuWatch false = 재지 않음', runs === n0, runs - n0);
  fs.writeFileSync(hf, JSON.stringify({ orch: {} })); w._fe.nextAt = Number.MAX_SAFE_INTEGER; w.tick(); w._fe.nextAt = 0;
  // 재는 동안 5173 이 꺼지면 그 값은 쓰지 않음
  const n1 = r16().length; w._fe.hits = 1; w._fe.run = async () => { up = 'down'; return HOT; }; await go(null, 60); chk('재는 동안 상태가 바뀌면 알림 없음', r16().length === n1 && w._fe.hits === 0, r16().length); up = 'up';
  // tick 이 부름, 겹쳐 부르면 1번
  let n2 = 0; let rel; w._fe.run = () => { n2++; return new Promise(r => { rel = r; }); }; w._fe.nextAt = 0; w.tick(); w.tick(); chk('tick 이 부르고 도는 동안 겹치지 않음', n2 === 1, n2); if (rel) rel({ code: 0, out: '' }); await new Promise(r => setTimeout(r, 20)); chk('끝나면 풀림', w._fe.busy === false);
  // 스크립트가 없으면 -1(사건 없음)
  w._fe.run = null; w._fe.nextAt = 0; w._fe.hits = 1; await w._feCpuCheck(idle, t + 999 * M); chk('스크립트 없음 = 사건 없음', r16().length === n1, r16().length);
  const D = require(path.join(dir, 'orch-dict')); let txt = ''; try { txt = JSON.stringify(D.build(() => ({ root: path.resolve(dir, '..', '..'), vibeDir: p.vibeDir }))); } catch (e) { txt = e.message; } chk('사전에 R16 설명', /"code":"R16","name":"FE 개발 서버 CPU 높음","desc":"FE 개발 서버 CPU 높음\./.test(txt));
  st.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
