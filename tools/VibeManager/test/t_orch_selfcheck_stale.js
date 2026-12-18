// 개선안 20261126214604_REVIEW_2: 무거운 점검 도중 VM 파일이 바뀌면 그 회차 S1~S4 실패는 사건(R12)으로 올리지 않고 stale 로 남김
//   임시 폴더에서만 파일을 만든다. 사용: node test/t_orch_selfcheck_stale.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'tools', 'VibeManager'); const inst = path.join(root, 'installed');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); }; const NL = String.fromCharCode(10);
mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
mk(path.join(vmd, 'good.js'), 'module.exports = 1;' + NL);
mk(path.join(vmd, 'bad.js'), 'function broken( {' + NL);
mk(path.join(vmd, 'package.json'), JSON.stringify({ name: 'x' }));
for (const f of ['good.js', 'bad.js', 'package.json']) mk(path.join(inst, f), fs.readFileSync(path.join(vmd, f), 'utf8'));
const p = { root, vibeDir, extDir: inst };
const watch = require(path.join(dir, 'orch-watch')); const sc = require(path.join(dir, 'orch-selfcheck'));
watch.init(p, {}); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const r12 = () => watch.list().filter(x => x.rule === 'R12').length;
const hist = () => fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'history.jsonl'), 'utf8').trim().split(NL).map(l => JSON.parse(l));
(async () => {
  // 1) 점검 시작 직후(지문을 잰 뒤) good.js 를 바꿈 → 끝난 뒤 지문 다름
  const pr = sc.run(['S1'], '시험 stale');
  const t = new Date(Date.now() + 5000); fs.writeFileSync(path.join(vmd, 'good.js'), 'module.exports = 2;' + NL); fs.utimesSync(path.join(vmd, 'good.js'), t, t);
  let r = await pr;
  chk('지문 바뀐 회차: S1 실패는 판정됨(bad.js)', r.checks.S1.status === 'fail', JSON.stringify(r.checks.S1.items.map(i => i.key)));
  chk('지문 바뀐 회차: res.stale true · R12 사건 0건', r.stale === true && r12() === 0 && r.newIncidents.length === 0, JSON.stringify({ stale: r.stale, r12: r12() }));
  chk('history.jsonl 에 stale 남김', hist().slice(-1)[0].stale === true);
  // 개선안 20261210203212_INC: S2 를 안 잰 회차도 바뀐 파일 이름을 적음
  { const e = sc._selfcheckEv(r, ['S1'], 1, 0); chk('S1 만 잰 stale 회차 staleWhy = 바뀐 파일 good.js', e.staleWhy === 'VM 파일 변경: good.js', e.staleWhy); }
  // 2) 파일 변경 없는 회차 → 종전대로 사건
  r = await sc.run(['S1'], '시험 같은 지문');
  chk('지문 같은 회차: stale 없음 · R12 사건 1건(종전대로)', !r.stale && r12() === 1 && r.newIncidents.length === 1, JSON.stringify({ stale: r.stale, r12: r12() }));
  chk('history.jsonl 지문 같은 회차 = stale 필드 없음', hist().slice(-1)[0].stale === undefined);
  // 3) gate 는 지문이 바뀐 회차를 최대 2번 다시 돌리고 결과에 stale 을 넘김
  const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
  chk('gate: stale 이면 최대 2번 다시 잼 · 결과 stale', src.includes('res.stale && k < 2; k++') && src.includes('stale: !!res.stale'));
  // 4) 개선안 20261202040956_SELF: 반영 뒤 게이트 실패는 사건으로 올리지 않고, 되돌려 지문이 바뀐 S1~S4 결과는 진단 입력에서 뺌
  mk(path.join(vmd, 'bad.js'), 'module.exports = 3;' + NL); mk(path.join(vmd, 'quick.json'), '{"groups":[]}'); mk(path.join(vmd, 'steps.json'), '{"steps":[]}'); mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false, selfTestTimeoutSec: 60 } }));
  fs.mkdirSync(path.join(vmd, 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vmd, 'test', 'run_all.js')); mk(path.join(vmd, 'test', 't_a.js'), `console.log('PASS a'); console.log('ALL PASS');${NL}`);
  for (const f of ['bad.js', 'good.js', 'quick.json', 'steps.json', 'package.json']) mk(path.join(inst, f), fs.readFileSync(path.join(vmd, f), 'utf8'));
  let tick = 0; const put = (f, s) => { mk(path.join(vmd, f), s); const d = new Date(Date.now() - 600000 + (++tick) * 2000); fs.utimesSync(path.join(vmd, f), d, d); }; // 수정 시각을 2초씩 벌려 지문을 가름
  const open = () => watch.list(400).filter(x => x.rule === 'R12' && !/^(resolved|closed)$/.test(x.status)); const openKeys = () => open().map(x => x.evidence && x.evidence.key); const total = () => watch.list(400).filter(x => x.rule === 'R12').length;
  const gt = o => sc.gate(Object.assign({ targets: ['tools/VibeManager/good.js'] }, o));
  let g = await gt({ baseline: true }); const clean = JSON.stringify({ open: openKeys(), bad: g.bad });
  chk('준비: 반영 전 게이트 통과, 열린 R12 0건', g.ok && open().length === 0, clean);
  const GOOD = 'module.exports = 4;' + NL; const BROKEN = 'function again( {' + NL;
  // ① 편집 → 반영 뒤 게이트 실패 = R12 0건, detail 에는 있음
  put('good.js', BROKEN); const n0 = total(); g = await gt({});
  chk('① 반영 뒤 게이트 S1 실패 = 새 R12 0건, detail 에 항목 있음', !g.ok && g.bad.includes('S1') && g.detail.some(x => x.includes('good.js')) && total() === n0 && open().length === 0, JSON.stringify({ add: total() - n0, open: openKeys(), detail: g.detail.length }));
  // ⑤ 위 실패가 저장된 채로 진단 입력: 지문이 같으면 있음, 되돌려 지문이 바뀌면 없음
  const agent = require(path.join(dir, 'orch-agent')); require(path.join(dir, 'orch-history')).init({ paths: () => p, timer: false }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] }); const run0 = agent.runClaude; agent.runClaude = async () => ({ ok: true, code: 0, text: '```json' + NL + '{"proposals":[]}' + NL + '```', ms: 1, log: '' });
  const inF = path.join(vibeDir, 'orch', 'selfcheck', 'diag_in.json'); const diag = async () => { try { fs.rmSync(inF); } catch { } const r = await sc.diagnose(true, { incidents: watch.list(400).slice(0, 1).map(x => x.id) }); return { r, j: fs.existsSync(inF) ? JSON.parse(fs.readFileSync(inF, 'utf8')) : null }; };
  const same = await diag(); put('good.js', GOOD); const diff = await diag();
  const ids = d => d.j && d.j.checks.map(x => x.id);
  const resF = path.join(vibeDir, 'orch', 'selfcheck', 'result.json'); { const j = JSON.parse(fs.readFileSync(resF, 'utf8')); delete j.checks.S1.fp; fs.writeFileSync(resF, JSON.stringify(j)); } const noFp = await diag();
  agent.runClaude = run0;
  chk('⑤ 진단 입력: 지문 같으면 S1 있음, 되돌려 지문 바뀌면 없음(droppedStale 에 이름), fp 없는 옛 결과는 있음', ids(same) && ids(same).includes('S1') && (same.j.droppedStale || []).length === 0 && ids(diff) && !ids(diff).includes('S1') && (diff.j.droppedStale || []).some(x => x.startsWith('S1')) && ids(noFp) && ids(noFp).includes('S1'), JSON.stringify({ same: ids(same), diff: ids(diff), dropped: diff.j && diff.j.droppedStale, noFp: ids(noFp) }));
  // ② 반영 전 게이트, 정기 점검에서 같은 실패 = R12 1건
  await gt({}); put('good.js', BROKEN); let n1 = total(); g = await gt({ baseline: true }); const byBase = total() - n1; const keysBase = openKeys();
  put('good.js', GOOD); await gt({}); const closed3 = open().length; // ③ 은 아래에서 판정
  put('good.js', BROKEN); n1 = total(); await sc.run(['S1'], '정기'); const raisedRun = open().filter(x => x.evidence.key === 'S1|good.js').length; const keysRun = openKeys();
  chk('② 반영 전 게이트와 정기 점검의 같은 실패 = R12 1건씩', byBase === 1 && keysBase.join() === 'S1|good.js' && raisedRun === 1 && keysRun.join() === 'S1|good.js', JSON.stringify({ byBase, keysBase, keysRun }));
  chk('③ 반영 뒤 게이트 통과 = 열려 있던 같은 key 사건 resolved', closed3 === 0, `열림 ${closed3}`);
  // ④ good.js 사건이 열린 채로 good.js 를 고치고 bad.js 를 깨뜨림 → 실패 있는 반영 뒤 게이트는 닫지도 올리지도 않음
  put('good.js', GOOD); put('bad.js', BROKEN); g = await gt({});
  chk('④ 실패 있는 반영 뒤 게이트 = 열린 R12 유지, 새 사건 없음', g.bad.includes('S1') && openKeys().join() === 'S1|good.js', JSON.stringify(openKeys()));
  put('bad.js', 'module.exports = 3;' + NL); g = await gt({}); chk('④ 뒤 통과한 반영 뒤 게이트 = 사건 닫힘', g.ok && open().length === 0, JSON.stringify({ text: g.text, open: openKeys() }));
  // ⑥ 개선안 20261209075235_REVIEW: selfcheck 끝 기록 인자에 stale, staleWhy, restaleNo, propId
  const ev = sc._selfcheckEv({ why: 'w', stale: true, summary: { fail: 1, warn: 0 }, checks: { S2: { staleWhy: 'VM 밖 파일 변경: ' + 'x'.repeat(300) } } }, ['S1', 'S2', 'S4'], 9, 0, { restaleNo: 2, propId: 'P1' });
  chk('⑥ emit 인자 표본: stale true, staleWhy 200자, restaleNo 2, propId P1', ev.stale === true && ev.staleWhy.length === 200 && ev.staleWhy.startsWith('VM 밖 파일 변경') && ev.restaleNo === 2 && ev.propId === 'P1' && ev.why === 'w' && ev.fail === 1, JSON.stringify(Object.keys(ev)));
  const ev0 = sc._selfcheckEv({ why: '', stale: false, summary: { fail: 0, warn: 0 }, checks: { S2: { staleWhy: '옛 회차' } } }, ['S1'], 1, 0);
  chk('⑥ 지문 같은 회차, S2 안 잰 회차: stale false, staleWhy 빈 값, restaleNo 0, propId 빈 값', ev0.stale === false && ev0.staleWhy === '' && ev0.restaleNo === 0 && ev0.propId === '', JSON.stringify(ev0));
  await gt({ propId: 'P9' }); const evF = require(path.join(dir, 'orch-events')).file(); const last = evF && fs.existsSync(evF) ? fs.readFileSync(evF, 'utf8').trim().split(NL).map(l => { try { return JSON.parse(l); } catch { return {}; } }).filter(x => x.type === 'selfcheck').slice(-1)[0] : null;
  chk('⑥ gate({propId}) 뒤 events.jsonl selfcheck 줄 = stale, staleWhy, restaleNo, propId P9', !!last && ['stale', 'staleWhy', 'restaleNo', 'propId'].every(k => k in last) && last.propId === 'P9' && last.restaleNo === 0, JSON.stringify(last));
  // 개선안 20261213104817_SELF: 회차 기록에 그 회차에 잰 검사별 소요(msBy). 키 = 그 회차 ran
  { const h = hist().slice(-1)[0]; const keysEq = (m, ran) => !!m && Object.keys(m).sort().join() === [...ran].sort().join() && Object.values(m).every(v => Number.isFinite(v) && v >= 0);
    chk('⑥ gate 뒤 events.jsonl, history.jsonl 줄 msBy 키 = 그 회차에 잰 검사', !!last && keysEq(last.msBy, last.ran) && keysEq(h.msBy, h.ran) && h.ran.join() === last.ran.join(), JSON.stringify({ ev: last && last.msBy, ran: last && last.ran, hist: h.msBy, hran: h.ran })); }
  { const r = { why: 'g', summary: { fail: 0, warn: 0 }, checks: {}, msBy: { S1: 10, S2: 600000, S4: 5 }, reused: ['S2'] }; const e1 = sc._selfcheckEv(r, ['S1', 'S2', 'S4'], 1, 0); const e2 = sc._selfcheckEv({ why: 'g', summary: { fail: 0, warn: 0 }, checks: {}, msBy: { S1: 10, S2: 9 } }, ['S1'], 1, 0); const e3 = sc._selfcheckEv({ why: 'g', summary: { fail: 0, warn: 0 }, checks: {} }, ['S1'], 1, 0);
    chk('⑥ 재사용해서 재지 않은 S2 는 msBy 에 없음, ran 밖 검사 빠짐, msBy 없으면 칸 없음', JSON.stringify(e1.msBy) === '{"S1":10,"S4":5}' && JSON.stringify(e2.msBy) === '{"S1":10}' && !('msBy' in e3), JSON.stringify({ e1: e1.msBy, e2: e2.msBy, e3: e3.msBy })); }
  // 개선안 20261217181131_INC: 회차 줄 gapBy = 검사 밖 구간 소요. 실제 gate 회차 줄에 칸이 있고, res.gapBy 없으면 칸 없음
  { const e4 = sc._selfcheckEv({ why: 'g', summary: { fail: 0, warn: 0 }, checks: {}, gapBy: { freeze: 1200, holds: 30 } }, ['S1', 'S2'], 2, 0); const e5 = sc._selfcheckEv({ why: 'g', summary: { fail: 0, warn: 0 }, checks: {} }, ['S1'], 1, 0);
    chk('⑥-2 selfcheckEv gapBy 그대로 옮김, 없으면 칸 없음', JSON.stringify(e4.gapBy) === '{"freeze":1200,"holds":30}' && !('gapBy' in e5), JSON.stringify({ e4: e4.gapBy, e5: e5.gapBy }));
    chk('⑥-2 gate 뒤 events.jsonl 줄에 gapBy 칸(값은 0 이상 ms)', !!last && !!last.gapBy && typeof last.gapBy === 'object' && Object.values(last.gapBy).every(v => Number.isFinite(v) && v >= 0) && (!last.ran.includes('S2') || 'freeze' in last.gapBy), JSON.stringify(last && last.gapBy));
    { const sumV = m => Object.values(m || {}).reduce((a, v) => a + (Number(v) || 0), 0); const rest = last ? Number(last.sec) * 1000 - sumV(last.msBy) - sumV(last.gapBy) : NaN; chk('⑥-2 gate 회차 sec - (msBy 합 + gapBy 합) 5초 이하', Number.isFinite(rest) && rest <= 5000, JSON.stringify({ sec: last && last.sec, msBy: last && last.msBy, gapBy: last && last.gapBy, restMs: rest })); } }
  // ⑦ 개선안 20261209231241_INC: propId 기본값 = 반영 시작 뒤 6시간 안의 반영 중 안만(12-04 시작한 안이 12-09 게이트 기록에 붙던 것)
  const now7 = Date.parse('2026-12-09T17:18:26+09:00');
  const ids7 = sc._gateApplyingIds([{ id: 'OLD', status: 'applying', applyStartMs: Date.parse('2026-12-04T11:23:07+09:00') }, { id: 'NEW', status: 'applying', applyStartMs: now7 - 600000 }, { id: 'NOMS', status: 'applying' }, { id: 'DONE', status: 'applied', applyStartMs: now7 }], now7);
  chk('⑦ 반영 중 안 id 기본값 = 6시간 안에 시작한 NEW 만(OLD, 시작 시각 없음, 끝난 안 빠짐)', ids7.join() === 'NEW', JSON.stringify(ids7));
  // ⑧ 개선안 20261210164625_INC: 시험 도중 지문이 바뀌면 그 회차를 멈추고, 지문이 조용해진 뒤 다시 잼. 첫 시험만 30초 걸리는 가짜 시험(표시 파일이 있으면 바로 끝남)
  const hj = x => mk(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: Object.assign({ agentEnabled: false, selfTestTimeoutSec: 60, gateFreeze: false }, x) })); // gateFreeze false = 사본을 못 만든 회차의 종전 방식(사본 방식은 t_vm_freeze.js). VM 밖 지문에 들어가는 파일이라 회차 시작 전에만 씀
  for (const d of ['tools/Docs', 'tools/CloudPkg', 'tools/Analysis', '.claude/hooks', '_artifacts/_deploy_packages']) fs.mkdirSync(path.join(root, d), { recursive: true });
  const mark = path.join(root, 'slow_done'); const pidF = path.join(root, 'slow_pid');
  const slow = () => { try { fs.rmSync(mark); } catch { } };
  put('test/t_a.js', `const fs = require('fs'); const end = () => { console.log('PASS a'); console.log('ALL PASS'); }; if (fs.existsSync(${JSON.stringify(mark)})) end(); else { fs.writeFileSync(${JSON.stringify(mark)}, '1'); fs.writeFileSync(${JSON.stringify(pidF)}, String(process.pid)); setTimeout(end, 30000); }${NL}`);
  const evs = () => fs.readFileSync(evF, 'utf8').trim().split(NL).map(l => JSON.parse(l)).filter(x => x.type === 'selfcheck'); const alive = () => { try { process.kill(Number(fs.readFileSync(pidF, 'utf8')), 0); return true; } catch { return false; } };
  hj({}); slow(); let n8 = evs().length; let changed = 0; const tm = setTimeout(() => { changed = Date.now(); put('good.js', 'module.exports = 55;' + NL); }, 5000);
  g = await gt({}); clearTimeout(tm); let e8 = evs().slice(n8);
  chk('⑧ 시험 30초 중 5초에 VM 파일 변경 = 첫 회차가 15초 안에 stale 로 끝남(S4 는 안 돎)', e8.length === 2 && e8[0].stale === true && e8[0].staleWhy === 'VM 파일 변경: good.js' && g.restaled.why[0] === e8[0].staleWhy && e8[1].staleWhy === '' && e8[0].sec <= 15 && e8[0].ran.join() === 'S1,S2', JSON.stringify(e8.map(x => ({ sec: x.sec, stale: x.stale, why: x.staleWhy, ran: x.ran, afterChange: x.ms - changed }))));
  chk('⑧ 멈춘 시험 프로세스가 남지 않음', !alive());
  chk('⑧ 다음 회차 = 20초 조용한 뒤 시작(waitSec 20 이상), 끝까지 재서 통과', e8[1].restaleNo === 1 && e8[1].waitSec >= 20 && e8[0].waitSec === 0 && e8[1].ms - e8[0].ms >= 20000 && g.ok && !g.stale && g.restaled.n === 1, JSON.stringify({ waitSec: e8[1].waitSec, gap: e8[1].ms - e8[0].ms, text: g.text }));
  // 기다리는 동안 또 바뀌면 그 시각부터 다시 셈, 계속 바뀌면 상한에서 그만 기다림
  hj({ gateQuietSec: 2, gateQuietMaxSec: 60 }); setTimeout(() => put('good.js', 'module.exports = 666;' + NL), 1000); const wq = await sc._waitQuiet();
  hj({ gateQuietSec: 2, gateQuietMaxSec: 3 }); let k8 = 0; const iv = setInterval(() => put('good.js', 'module.exports = ' + '7'.repeat(++k8) + ';' + NL), 300); const wm = await sc._waitQuiet(); clearInterval(iv);
  hj({ gateQuietSec: 2, gateFpPoll: false }); const w0 = await sc._waitQuiet();
  chk('⑧ 기다리는 중 변경 = 변경 뒤 2초 조용해야 끝남, 계속 변경 = 상한 3초, gateFpPoll false = 0초', wq >= 3 && wq < 6 && wm >= 3 && wm < 5 && w0 === 0, JSON.stringify({ wq, wm, w0 }));
  // VM 밖 파일 변경도 멈춤. 시험 시간을 줄이려고 간격 1초, 조용 1초
  hj({ gateFpPollSec: 1, gateQuietSec: 1 }); slow(); n8 = evs().length; setTimeout(() => mk(path.join(root, 'tools', 'Docs', 'x.py'), 'x = 1' + NL), 2500);
  g = await gt({}); e8 = evs().slice(n8); chk('⑧ VM 밖 파일 변경 = 멈추고 다시 잼', e8.length === 2 && e8[0].stale === true && /^VM 밖 파일 변경/.test(e8[0].staleWhy) && e8[0].sec <= 10 && g.ok, JSON.stringify(e8.map(x => ({ sec: x.sec, why: x.staleWhy }))));
  // 마지막 다시 잼(restaleNo 2), 게이트가 아닌 점검, 끄기 = 멈추지 않고 끝까지 잼. 시험 시간 4초로 줄임
  put('test/t_a.js', `setTimeout(() => { console.log('PASS a'); console.log('ALL PASS'); }, 4000);${NL}`);
  const full = async (why, o) => { setTimeout(() => put('good.js', 'module.exports = ' + '8'.repeat(++k8) + ';' + NL), 1500); const r = await sc.run(['S1', 'S2', 'S4'], why, o); return r.stale === true && r.checks.S2.info.files === 1 && r.ran.join() === 'S1,S2,S4'; };
  const f1 = await full('개선안 반영 게이트(점검 중 VM 파일 변경, 다시 잼)', { restaleNo: 2 }); const f2 = await full('정기'); hj({ gateFpPoll: false, gateFpPollSec: 1 }); const f3 = await full('개선안 반영 게이트', { restaleNo: 0 });
  chk('⑧ 마지막 다시 잼, 정기 점검, gateFpPoll false = 끝까지 재고 stale 만 남김', f1 && f2 && f3, JSON.stringify({ f1, f2, f3 }));
  // ⑨ 개선안 20261211115850_INC: 실패 줄에 나온 VM 파일을 다른 작업이 고치는 중이면 사건을 보류하고, 끝난 뒤 다시 재서 실패면 올림
  hj({}); put('test/t_a.js', `console.log('FAIL 직접 require 없음 ["good.js"]'); console.log('SOME FAIL'); process.exit(1);${NL}`);
  const prF = path.join(vibeDir, 'orch', 'proposals', '20261211000000_TEST.json'); const prop = (status, f) => mk(prF, JSON.stringify({ id: '20261211000000_TEST', status, targets: [`tools/VibeManager/${f}`] }));
  const held = () => { try { return JSON.parse(fs.readFileSync(sc._s2HoldFile(), 'utf8')); } catch { return {}; } }; const s2n = () => open().filter(x => x.evidence.key === 'S2|t_a.js').length; const K9 = 'S2|t_a.js';
  prop('applying', 'good.js'); r = await sc.run(['S2'], '정기'); const h1 = held()[K9] || {};
  chk('⑨ 고치는 중 파일 = S2 실패는 남고 사건 0건, 보류 원장에 파일과 작업', r.checks.S2.status === 'fail' && !r.newIncidents.length && s2n() === 0 && h1.file === 'tools/VibeManager/good.js' && /20261211000000_TEST/.test(h1.by), JSON.stringify(held()));
  const d1 = await sc._s2HoldDue(); const dMax = await sc._s2HoldDue(h1.ms + 121 * 60000); prop('applied', 'good.js'); const d2 = await sc._s2HoldDue();
  chk('⑨ 다시 잴 때 = 고치는 중 아님, 121분 뒤 또는 작업 끝나면 맞음', d1 === false && dMax === true && d2 === true, JSON.stringify({ d1, dMax, d2 }));
  r = await sc.run(['S2'], '다른 작업이 끝난 파일 다시 시험');
  chk('⑨ 끝난 뒤에도 실패 = 사건 1건, 보류 원장 비움', r.newIncidents.length === 1 && s2n() === 1 && !Object.keys(held()).length && await sc._s2HoldDue() === false, JSON.stringify({ n: s2n(), held: held() }));
  prop('applying', 'good.js'); await sc.run(['S2'], '정기'); chk('⑨ 이미 열린 사건 = 그대로 1건, 보류 안 함', s2n() === 1 && !Object.keys(held()).length);
  const OKT = `console.log('PASS a'); console.log('ALL PASS');${NL}`; const BADT = `console.log('FAIL 직접 require 없음 ["good.js"]  '); console.log('SOME FAIL'); process.exit(1);${NL}`;
  put('test/t_a.js', OKT); await sc.run(['S2'], '정기'); const c9 = s2n(); put('test/t_a.js', BADT); await sc.run(['S2'], '정기'); const c9h = Object.keys(held()).length; put('test/t_a.js', OKT); await sc.run(['S2'], '정기');
  chk('⑨ 보류 뒤 통과 = 사건 없이 원장 비움', c9 === 0 && c9h === 1 && s2n() === 0 && !Object.keys(held()).length, JSON.stringify({ c9, c9h }));
  prop('applying', 'bad.js'); put('test/t_a.js', BADT); await sc.run(['S2'], '정기'); chk('⑨ 실패 줄에 없는 파일을 고치는 중 = 종전대로 사건', s2n() === 1 && !Object.keys(held()).length);
  put('test/t_a.js', OKT); await sc.run(['S2'], '정기'); prop('applying', 'good.js'); put('test/t_a.js', BADT); await sc.run(['S2'], '정기'); { const h = held(); if (h[K9]) h[K9].ms -= 121 * 60000; mk(sc._s2HoldFile(), JSON.stringify(h)); } await sc.run(['S2'], '정기');
  chk('⑨ 보류 121분 = 고치는 중이어도 사건', s2n() === 1 && !Object.keys(held()).length);
  put('test/t_a.js', OKT); await sc.run(['S2'], '정기'); hj({ s2BusyHold: false }); put('test/t_a.js', BADT); await sc.run(['S2'], '정기'); chk('⑨ s2BusyHold false = 종전대로 사건', s2n() === 1 && !Object.keys(held()).length);
  chk('⑨ tick 이 보류 시험을 다시 잼', /await s2HoldDue\(now\)\) res = await run\(\['S2'\]/.test(src));
  // ⑩ 개선안 20261215030344_SELF: open_proposals.md 가 있으면 known 에 미완료 안을 넣지 않고 knownOpenFile 에 경로와 건수
  { const L10 = [{ id: 'K1', status: 'pending', title: 'a' }, { id: 'K2', status: 'approved', title: 'b' }, { id: 'K3', status: 'rejected', title: 'c', reason: 'r' }];
    const opF = path.join(vibeDir, 'orch', 'open_proposals.md'); try { fs.rmSync(opF); } catch { }
    const st = x => x.known.map(k => k.status); const OPEN10 = /^(pending|approved|applying|apply-failed|planned)$/;
    const n10 = sc._knownInput(L10); chk('⑩ 목록 파일 없음 = known 에 미완료 안 종전대로, knownOpenFile 없음', st(n10).filter(s => OPEN10.test(s)).length === 2 && st(n10).includes('rejected') && !n10.knownOpenFile, JSON.stringify(n10));
    mk(opF, '# 끝나지 않은 개선안 2건' + NL); const y10 = sc._knownInput(L10);
    chk('⑩ 목록 파일 있음 = known 미완료 0건, 반려 안 있음, knownOpenFile 경로와 건수 2', st(y10).filter(s => OPEN10.test(s)).length === 0 && st(y10).includes('rejected') && y10.knownOpenFile && y10.knownOpenFile.file === '.vibe/orch/open_proposals.md' && y10.knownOpenFile.count === 2, JSON.stringify(y10));
    chk('⑩ 진단 지시문 = knownOpenFile Grep 대조, node/python 못 씀 안내', /knownOpenFile\.file 에서 Grep/.test(src) && /node, python 을 쓸 수 없다/.test(src)); }
  { // 개선안 20261211184040_INC: 사용자가 지운 S13 사건 key 는 새 표본(lastMs 증가)이 있을 때만 다시 올림
    const K = 'S13|U51|1796967080205'; const nK = () => watch.list(400).filter(x => x.rule === 'R12' && (x.evidence || {}).key === K).length;
    const res = lm => ({ checks: { S13: { items: [{ level: 'fail', what: 'U51 VMO CPU 값 차이 10분 연속', detail: `표본 ${lm}`, key: K, lastMs: lm }] } } });
    const n0 = nK(); sc._syncIncidents(res(200), ['S13']); const i1 = watch.list(400).find(x => (x.evidence || {}).key === K);
    chk('⑪ 처음 = 사건 1건, evidence.lastMs 200', nK() === n0 + 1 && i1 && i1.evidence.lastMs === 200, JSON.stringify(i1 && i1.evidence));
    watch.update(i1.id, { status: 'closed' }, { by: '사용자', what: '제거(시험)' });
    sc._syncIncidents(res(200), ['S13']); chk('⑪ 사용자가 지운 뒤 같은 구간, 새 표본 없음 = 새 사건 0건', nK() === n0 + 1, String(nK() - n0));
    sc._syncIncidents(res(300), ['S13']); chk('⑪ 같은 구간에 새 표본(lastMs 300) = 새 사건 1건', nK() === n0 + 2, String(nK() - n0));
    const i2 = watch.list(400).find(x => (x.evidence || {}).key === K && x.status === 'open'); watch.update(i2.id, { status: 'closed' }, { by: 'VMO', what: '점검 결과 사라짐(시험)' });
    sc._syncIncidents(res(300), ['S13']); chk('⑪ VMO 가 닫은 사건도 같은 표본(lastMs 300, detail 같음)이면 새 사건 0건(개선안 20261218063628_SELF)', nK() === n0 + 2, String(nK() - n0));
    sc._syncIncidents(res(400), ['S13']); chk('⑪ VMO 가 닫은 뒤 새 표본(lastMs 400) = 새 사건 1건', nK() === n0 + 3, String(nK() - n0));
  }
  // 개선안 20261214065558_SELF: fail 이 0보다 큰 selfcheck 줄마다 failIds 건수 = fail(같은 기준, 20개까지)
  { const fl = fs.readFileSync(evF, 'utf8').trim().split(NL).map(l => { try { return JSON.parse(l); } catch { return {}; } }).filter(x => x.type === 'selfcheck' && x.fail > 0);
    const bad = fl.filter(x => !Array.isArray(x.failIds) || x.failIds.length !== Math.min(20, x.fail));
    chk(`failIds 건수 = fail(fail 있는 줄 ${fl.length}줄 중 ${fl.length - bad.length}줄 일치)`, fl.length > 0 && bad.length === 0, JSON.stringify(bad.slice(0, 3).map(x => ({ why: x.why, fail: x.fail, failIds: x.failIds })))); }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
