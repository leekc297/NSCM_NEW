// 개선안 20261130092537_SELF: R16 FE 개발 서버 CPU 높음. 가짜 실행기로 판정만 시험(파이썬 실행 없음, 임시 폴더)
//   사용: node test/t_orch_watch_fecpu.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fecpu-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(p.vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const hf = path.join(root, 'tools', 'Harness', 'harness.json'); fs.writeFileSync(hf, JSON.stringify({ orch: {} }));
const st = require(path.join(dir, 'orch-state')); const w = require(path.join(dir, 'orch-watch'));
let up = 'up'; let feP = 5173; const svc = { stateList: () => [{ port: feP, state: up, label: 'FE' }, { port: 8080, state: 'up', label: 'BE' }] };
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
  chk('제목, 증거에 코어와 pid', a.length === 1 && /180\.4%/.test(a[0].title) && / 5173 코어 /.test(a[0].title) && a[0].evidence.port === 5173 && a[0].evidence.pid === 25652 && a[0].evidence.core_pct === 180.4, a[0] && a[0].evidence);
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
  // 개선안 20261130181918_SELF: 측정 기록 .vibe/orch/fe_cpu.json
  const rf = path.join(p.vibeDir, 'orch', 'fe_cpu.json'); const recs = () => { try { return JSON.parse(fs.readFileSync(rf, 'utf8')); } catch { return []; } };
  const clear = () => { try { fs.rmSync(rf, { recursive: true, force: true }); } catch { } w._fe.hits = 0; w._fe.nextAt = 0; };
  t += 5000 * M; clear(); w._fe.run = async () => ret;
  ret = { code: 0, out: '\n첫 줄 ' + 'x'.repeat(300) + '\r\n둘째 줄' }; await go(null, 60); let rs = recs();
  chk('종료 0 = 기록 1건 code 0', rs.length === 1 && rs[0].code === 0 && rs[0].used === true && rs[0].hits === 0 && !!rs[0].at, rs.map(x => [x.code, x.used, x.hits]));
  chk('out = 첫 줄 200자', rs.length === 1 && rs[0].out.length === 200 && rs[0].out.startsWith('첫 줄') && !/둘째/.test(rs[0].out), rs[0] && rs[0].out.length);
  await go(null, 1); await go(Object.assign({}, idle, { chains: [{}] }), 60); chk('건너뛴 회차 = 기록 없음', recs().length === 1, recs().length);
  clear(); ret = { code: -1, out: '' }; await go(null, 60); rs = recs(); chk('종료 -1 = code -1', rs.length === 1 && rs[0].code === -1 && rs[0].hits === 0, rs);
  clear(); ret = HOT; const n3 = r16().length; await go(null, 24 * 60 + 60); await go(null, 5); rs = recs();
  chk('종료 2 두 번 = 기록 2건과 알림 1건', rs.length === 2 && rs.every(x => x.code === 2 && x.used === true) && rs[0].hits === 1 && rs[1].hits === 2 && r16().length === n3 + 1, [rs.map(x => x.hits), r16().length - n3]);
  clear(); w._fe.hits = 1; const snap0 = st.snapshot; st.snapshot = () => Object.assign({}, snap0(), { chains: [{}] }); await go(null, 24 * 60 + 60); st.snapshot = snap0; rs = recs();
  chk('재는 동안 실행 시작 = used false', rs.length === 1 && rs[0].code === 2 && rs[0].used === false && rs[0].hits === 0 && r16().length === n3 + 1, rs.map(x => [x.code, x.used, x.hits]));
  clear(); w._fe.run = async () => ({ code: 0, out: `m${++n2}` }); n2 = 0; for (let i = 0; i < 25; i++) await go(null, 60); rs = recs();
  chk('25회 측정 = 최근 20건', rs.length === 20 && rs[0].out === 'm6' && rs[19].out === 'm25', [rs.length, rs[0] && rs[0].out]);
  // 쓰기 실패 = 같은 이름의 폴더가 있어 파일을 쓰지 못함
  clear(); fs.mkdirSync(path.join(rf, 'x'), { recursive: true }); w._fe.run = async () => HOT; let thrown = ''; const n4 = r16().length;
  try { await go(null, 24 * 60 + 60); await go(null, 5); } catch (e) { thrown = e.message; }
  const ve = path.join(p.vibeDir, 'orch', 'vm_errors.jsonl'); const en = fs.existsSync(ve) ? (fs.readFileSync(ve, 'utf8').match(/"fn":"writeJson"/g) || []).length : 0;
  chk('쓰기 실패 = 예외 없이 알림 1건, 오류 기록', !thrown && r16().length === n4 + 1 && en >= 1 && fs.statSync(rf).isDirectory(), [thrown, r16().length - n4, en]);
  const D = require(path.join(dir, 'orch-dict')); let txt = ''; try { txt = JSON.stringify(D.build(() => ({ root: path.resolve(dir, '..', '..'), vibeDir: p.vibeDir }))); } catch (e) { txt = e.message; } chk('사전에 R16 설명', /"code":"R16","name":"FE 개발 서버 CPU 높음","desc":"FE 개발 서버 CPU 높음\./.test(txt));
  // 개선안 20261204105009_SELF: FE 포트 = 팩 계약 tobeFe.port()
  const pd = path.join(root, 'tools', 'packs', 'tobe-fe', 'tpack'); fs.mkdirSync(pd, { recursive: true }); fs.writeFileSync(path.join(pd, 'contract.js'), 'module.exports={tobeFe:{port(){return 5199;}}};');
  fs.mkdirSync(path.join(root, 'vibe'), { recursive: true }); fs.writeFileSync(path.join(root, 'vibe', 'project.json'), JSON.stringify({ packs: { tobeFe: 'tpack' } })); D.pack._reset(); w._fe.run = async () => { runs++; return HOT; }; w._fe.hits = 0; w._fe.nextAt = 0;
  const n5 = runs, n6 = r16().length; await go(null, 24 * 60 + 60); chk('팩 포트 5199, 5173 만 up = 재지 않음', runs === n5, runs - n5);
  feP = 5199; await go(null, 60); await go(null, 5); const z = r16().slice(n6);
  chk('팩 포트 5199 up = 알림 제목, 증거 5199', z.length === 1 && / 5199 코어 /.test(z[0].title) && z[0].evidence.port === 5199, z.map(x => [x.title, x.evidence.port]));
  // 개선안 20261212163907_SELF: CPU 측정도 팩 포트로(server_guard.py --storm-port)
  const ga = w._feStormArgs('g.py'); chk('측정 인자 = --storm --storm-port 5199', JSON.stringify(ga) === JSON.stringify(['g.py', '--storm', '--storm-port', '5199']), ga);
  st.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
