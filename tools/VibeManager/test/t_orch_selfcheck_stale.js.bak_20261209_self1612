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
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
