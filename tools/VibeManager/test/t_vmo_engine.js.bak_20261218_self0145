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
  // 개선안 20261212192224_VISION: 엔진 멈춤은 프로파일이 없어 top 칸도 없음
  chk('⑦ 멈춤 기록 엔진 = top 칸 없음', recE.length === 1 && !('top' in recE[0]), JSON.stringify(recE[0] && Object.keys(recE[0])));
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
  // ⑩ 개선안 20261214234822_SELF: 엔진 호출이 걸린 채 창을 닫음(enable(false) 뒤 '엔진 멈춤' 거절) = 기록, 확장 안 실행 없이 끝남
  const el = require(path.join(dir, 'orch-errlog')); const origNote = el.note; const notes = []; el.note = (m, f, e, x) => { notes.push(`${m}|${f}`); return null; };
  const hang = () => { let rej = null; eng.call = () => new Promise((_, r) => { rej = r; }); return () => { eng.enable(false); rej(new Error('엔진 멈춤')); }; };
  eng.enable(true); let close = hang(); const p10 = sc._runCheck('S2'); await new Promise(r => setTimeout(r, 20)); close();
  let r10 = null; let e10 = null; try { r10 = await p10; } catch (e) { e10 = e; }
  chk('⑩ 닫힘 = S2 확장 안 실행 0번(결과 없이 closing 오류)', !r10 && e10 && e10.closing === true, r10 ? `결과 ${r10.status} ${JSON.stringify(r10.info || {}).slice(0, 80)}` : String(e10 && e10.message));
  chk('⑩ 닫힘 = engine S2 오류 기록 0건', !notes.some(n => /engine S2/.test(n)), notes.join(','));
  const rj = path.join(vibeDir, 'orch', 'selfcheck', 'result.json'); fs.writeFileSync(rj, '{"mark":"before"}'); notes.length = 0;
  eng.enable(true); close = hang(); const p10b = sc.run(['S2', 'S1'], '시험 닫힘'); await new Promise(r => setTimeout(r, 50)); close();
  let rr = null; try { rr = await p10b; } catch (e) { rr = { err: e.message }; }
  chk('⑩ 닫힘 = result.json 내용 그대로, 남은 점검 안 함', fs.readFileSync(rj, 'utf8') === '{"mark":"before"}' && !(rr && rr.checks && rr.checks.S1) && !sc.status().running, `${fs.readFileSync(rj, 'utf8').slice(0, 60)} ${JSON.stringify(rr || {}).slice(0, 80)}`);
  hist.init({ paths: () => p, vmDir: vmT, timer: false }); eng.enable(true); close = hang(); const p10c = hist.collect(); await new Promise(r => setTimeout(r, 20)); close();
  let h10 = null; try { h10 = await p10c; } catch (e) { h10 = { err: e.message }; }
  chk('⑩ 닫힘 = 작업 이력 취합 확장 안 실행 0번, 기록 0건', h10 && h10.closing === true && !h10.engineFail && !notes.some(n => /collect engine/.test(n)), `${JSON.stringify(h10 || {}).slice(0, 80)} ${notes.join(',')}`);
  el.note = origNote; eng.call = orig2; eng.enable(false);
  // ⑪ 개선안 20261215235709_INC: 실제 엔진에 오래 걸리는 call → enable(false) = 거절 code ENGINE_STOPPED · 시간 초과 거절은 code 없음
  eng.enable(true); await eng.ping();
  const slow = eng.call({ module: 'orch-selfcheck.js', fn: '_runLocal', args: ['S2', {}], init: { paths: p, opts: { timer: false, autoSync: false, incidents: false, hotStale: false, selfTestTimeoutSec: 30 } } }, { timeoutMs: 60000 });
  eng.enable(false); // 같은 틱에서 끔 = 엔진 응답 전(응답은 다음 이벤트 루프 차례에 옴)
  let e11 = null; try { await slow; } catch (e) { e11 = e; }
  chk('⑪ enable(false) 거절 code = ENGINE_STOPPED', e11 && e11.code === 'ENGINE_STOPPED' && eng.STOP_CODE === 'ENGINE_STOPPED', e11 ? `${e11.code} ${e11.message}` : '거절 없음');
  eng.enable(true);
  let e11t = null; try { await eng.call({ module: 'orch-selfcheck.js', fn: '_runLocal', args: ['S2', {}], init: { paths: p, opts: { timer: false, autoSync: false, incidents: false, hotStale: false } } }, { timeoutMs: 1 }); } catch (e) { e11t = e; }
  chk('⑪ 시간 초과 거절 = code 없음', e11t && /시간 초과/.test(e11t.message) && !e11t.code, e11t ? `${e11t.code} ${e11t.message}` : '거절 없음');
  // ⑪ runCheck 가 ENGINE_STOPPED 를 받음(켜짐 유지 = 같은 프로세스 재실행) = errlog.note 0번
  notes.length = 0; el.note = (m, f) => { notes.push(`${m}|${f}`); return null; };
  eng.call = () => { const x = new Error('엔진 끝냄(창 닫힘)'); x.code = 'ENGINE_STOPPED'; return Promise.reject(x); };
  const r11 = await sc._runCheck('S1');
  chk('⑪ runCheck ENGINE_STOPPED = errlog.note 0번, 같은 프로세스 결과', notes.length === 0 && keys(r11) === keys(a1), notes.join(','));
  eng.call = () => Promise.reject(new Error('VMO 엔진 시간 초과 1초'));
  await sc._runCheck('S1');
  chk('⑪ runCheck 시간 초과 = errlog.note 1번(종전대로)', notes.filter(n => /engine S1/.test(n)).length === 1, notes.join(','));
  el.note = origNote; eng.call = orig2; eng.enable(false);
  // ⑫ 개선안 20261217192806_INC: 엔진 경로 설정(setPaths) 뒤 orch-watch listAll() = 사건 폴더 파일 수, 감시 타이머 없음(started false)
  const incD = path.join(vibeDir, 'orch', 'incidents'); fs.mkdirSync(incD, { recursive: true });
  for (const n of ['20261217_105706_R12_ALL_2', '20261217_175349_R12_ALL', '20261217_190940_R12_ALL']) fs.writeFileSync(path.join(incD, `${n}.json`), JSON.stringify({ id: n, rule: 'R12', status: 'resolved' }));
  const ow = require(path.join(dir, 'orch-watch'));
  const st0 = ow.health().started;
  chk('⑫ 경로 설정 전 listAll() 0건', st0 || ow.listAll().length === 0, String(ow.listAll().length));
  chk('⑫ setPaths = true, listAll() = 사건 파일 수 3', ow.setPaths({ root, vibeDir }) === true && ow.listAll().length === 3, String(ow.listAll().length));
  chk('⑫ setPaths 뒤 감시 타이머 없음(started false)', ow.health().started === false && ow.health().lastTickMs === 0, JSON.stringify(ow.health()));
  const engSrc = fs.readFileSync(path.join(dir, 'vmo-engine.js'), 'utf8'); const lagSrc = engSrc.slice(engSrc.indexOf('function lag('), engSrc.indexOf('// 요청은 1건씩'));
  chk('⑫ 엔진 lag() 가 orch-watch setPaths(init.paths) 호출', /require\('\.\/orch-watch'\)\.setPaths\(init\.paths\)/.test(lagSrc), lagSrc.length);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); try { require(path.join(dir, 'vmo-engine')).stop(); } catch { } process.exit(1); });
