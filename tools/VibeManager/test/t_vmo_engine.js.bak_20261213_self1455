// 개선안 20261209222154_SELF(20261209043339_VISION 단계 2 고친 안) 시험: VMO 엔진 프로세스(vmo-engine.js)와 자가진단 S1, S2 엔진 실행
//   ① 엔진 꺼짐 = 호출 거절, 자가진단은 확장(같은 프로세스) 안에서 돎
//   ② 엔진 켜짐 = 다른 pid 의 프로세스, ping 응답
//   ③ S1 엔진 결과 = 같은 프로세스 결과(항목 키, 파일 수), info.proc 'engine'
//   ④ S2 엔진 결과 = 같은 프로세스 결과(실행기 없음 skip 사유 같음)
//   ⑤ 없는 함수 = 거절, 다음 호출 정상 · 엔진 멈춤 뒤 다음 호출이 새 엔진을 띄움
//   ⑥ 엔진 호출 실패(시간 초과) = 확장 안에서 다시 돌고 info.engineFail 사유
//   ⑦ 멈춤 기록 = 확장 host_block.jsonl proc 'ext', 엔진 host_block_engine.jsonl proc 'engine'(개선안 20261205150557_VISION)
//   ⑧ 단계 3 엔진 대상(S3, S5, S6, S9, S10, S12, S13, S14, S15) 결과 = 같은 프로세스 결과 · S7, S8 은 확장
//   ⑨ 작업 이력 취합 엔진 경로
//   임시 폴더만 씀. 사용: node test/t_vmo_engine.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmoeng-')); const vibeDir = path.join(root, '.vibe');
const vmT = path.join(root, 'tools', 'VibeManager'); fs.mkdirSync(vmT, { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch', 'selfcheck'), { recursive: true });
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
fs.writeFileSync(path.join(vmT, 'a.js'), "'use strict';\nmodule.exports = 1;\n");
fs.writeFileSync(path.join(vmT, 'b.js'), "'use strict';\nfunction (\n");
const p = { root, vibeDir, extDir: path.join(root, 'inst') };
const keys = r => (r.items || []).map(i => i.key).sort().join(',');

(async () => {
  const eng = require(path.join(dir, 'vmo-engine'));
  const sc = require(path.join(dir, 'orch-selfcheck'));
  sc.init({ paths: () => p, vmDir: vmT, timer: false, autoSync: false, incidents: false, hotStale: false });
  // ①
  eng.enable(false);
  let rej = ''; try { await eng.call({ module: 'vmo-engine.js', fn: 'status' }); } catch (e) { rej = e.message; }
  chk('① 꺼짐 = 호출 거절', /꺼짐/.test(rej), rej);
  const a1 = await sc._runCheck('S1'); const a2 = await sc._runCheck('S2');
  chk('① 꺼짐 = 같은 프로세스에서 S1 실행(proc 표시 없음)', a1.id === 'S1' && !(a1.info || {}).proc, JSON.stringify(a1.info));
  chk('① S1 구문 오류 1건(b.js)', a1.status === 'fail' && /b\.js/.test(keys(a1)), keys(a1));
  // ②
  eng.enable(true);
  const pg = await eng.ping();
  chk('② 켜짐 = 다른 프로세스 pid', pg && pg.pid > 0 && pg.pid !== process.pid, JSON.stringify(pg));
  // ③ ④
  const b1 = await sc._runCheck('S1'); const b2 = await sc._runCheck('S2');
  chk('③ S1 엔진 결과 = 같은 프로세스 결과(항목 키, 상태)', b1.status === a1.status && keys(b1) === keys(a1) && (b1.info || {}).files === (a1.info || {}).files, `${keys(b1)} / ${(b1.info || {}).files}`);
  chk('③ S1 info.proc = engine', (b1.info || {}).proc === 'engine', JSON.stringify(b1.info));
  chk('④ S2 엔진 결과 = 같은 프로세스 결과', b2.status === a2.status && b2.note === a2.note && (b2.info || {}).proc === 'engine', `${b2.status} ${b2.note}`);
  const s7 = await sc._runCheck('S7');
  chk('④ 엔진 대상 밖(S7) = 같은 프로세스', !(s7.info || {}).proc && sc.ENGINE_LOCAL.includes('S7') && !sc.ENGINE_CHECKS.includes('S8'), JSON.stringify(s7.info || {}).slice(0, 120));
  // ⑧ 단계 3(개선안 20261205150557_VISION): 넓힌 엔진 대상 = 같은 프로세스 결과와 상태, 항목 키 같음. 확장처럼 이력, 에이전트 경로를 먼저 정함(엔진은 vmo-engine.js 가 정함)
  const hist = require(path.join(dir, 'orch-history')); hist.init({ paths: () => p, vmDir: vmT, timer: false });
  chk('⑧ 에이전트 경로만 정함(setPaths)', require(path.join(dir, 'orch-agent')).setPaths(() => p) === true);
  for (const id of ['S3', 'S5', 'S6', 'S9', 'S10', 'S12', 'S13', 'S14', 'S15']) {
    eng.enable(false); const lo = await sc._runCheck(id); eng.enable(true); const en = await sc._runCheck(id);
    chk(`⑧ ${id} 엔진 결과 = 같은 프로세스 결과`, en.status === lo.status && keys(en) === keys(lo) && en.note === lo.note && (en.info || {}).proc === 'engine' && !(lo.info || {}).proc, `${lo.status}/${en.status} ${keys(lo)}/${keys(en)} ${en.note}`);
  }
  // ⑤
  let e5 = ''; try { await eng.call({ module: 'orch-selfcheck.js', fn: '없는함수' }); } catch (e) { e5 = e.message; }
  chk('⑤ 없는 함수 = 거절', /함수 없음/.test(e5), e5.slice(0, 80));
  const pid1 = eng.status().pid; const pg2 = await eng.ping();
  chk('⑤ 거절 뒤 같은 엔진 정상', pg2.pid === pid1, `${pg2.pid}/${pid1}`);
  eng.stop(); const pg3 = await eng.ping();
  chk('⑤ 멈춤 뒤 새 엔진', pg3.pid > 0 && pg3.pid !== pid1 && eng.status().starts >= 2, `${pg3.pid}/${pid1}`);
  // ⑥ 시간 초과: 엔진 call 을 가로채 실패시킴
  const orig = eng.call; eng.call = () => Promise.reject(new Error('VMO 엔진 시간 초과 1초'));
  const c1 = await sc._runCheck('S1'); eng.call = orig;
  chk('⑥ 엔진 실패 = 같은 프로세스 결과 + engineFail', keys(c1) === keys(a1) && /시간 초과/.test((c1.info || {}).engineFail || '') && !(c1.info || {}).proc, JSON.stringify(c1.info));
  eng.enable(false);
  chk('⑥ 끄면 엔진 끝남', !eng.status().alive);
  // ⑦
  const hl = require(path.join(dir, 'host-lag'));
  const hb = path.join(vibeDir, 'orch', 'host_block.jsonl');
  hl.start({ vibeDir, emit: false }); hl._record({ from: Date.now() - 3000, to: Date.now(), ms: 3000, tasks: [] });
  hl.start({ vibeDir, emit: false, proc: 'engine' }); hl._record({ from: Date.now() - 3000, to: Date.now(), ms: 3000, tasks: [] }); hl.stop();
  const recs = fs.readFileSync(hb, 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const hbe = path.join(vibeDir, 'orch', 'host_block_engine.jsonl'); const recE = fs.existsSync(hbe) ? fs.readFileSync(hbe, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : [];
  chk('⑦ 멈춤 기록 확장 = host_block.jsonl proc ext 1건', recs.length === 1 && recs[0].proc === 'ext', recs.map(r => r.proc).join(','));
  chk('⑦ 멈춤 기록 엔진 = host_block_engine.jsonl proc engine 1건(별도 파일, 프로파일 없음)', recE.length === 1 && recE[0].proc === 'engine' && recE[0].profiles.length === 0, recE.map(r => r.proc).join(','));
  // ⑨ 작업 이력 취합: 엔진 켜짐 = 엔진 collectHere 호출, 끝 알림 proc engine · 엔진 실패 = 종전 경로 + engineFail · 꺼짐 = 엔진 안 부름
  const seen = []; const off = hist.on(m => seen.push(m)); const calls = []; const orig2 = eng.call;
  eng.enable(true); eng.call = spec => { calls.push(spec); return Promise.resolve({ at: 'x', sources: { n: 1 } }); };
  const h1 = await hist.collect();
  chk('⑨ 엔진 켜짐 = 엔진에서 collectHere', calls.length === 1 && calls[0].module === 'orch-history.js' && calls[0].fn === 'collectHere' && calls[0].init.opts.inEngine === true && calls[0].init.opts.timer === false && h1 && h1.at === 'x', JSON.stringify(calls.map(c => c.fn)));
  chk('⑨ 끝 알림 proc engine', seen.some(m => m.kind === 'done' && m.proc === 'engine'), seen.map(m => m.kind).join(','));
  hist.init({ paths: () => p, vmDir: vmT, timer: false, sessionDirs: [path.join(root, 'nosess')] }); // 종전 경로가 실제 세션 기록을 읽지 않게 빈 폴더
  const h2 = await hist.collect();
  chk('⑨ sessionDirs(시험 경로) = 엔진 안 부름', calls.length === 1 && h2 && !h2.engineFail, JSON.stringify(h2 && Object.keys(h2)).slice(0, 120));
  eng.call = orig2; eng.enable(false); off();
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); try { require(path.join(dir, 'vmo-engine')).stop(); } catch { } process.exit(1); });
