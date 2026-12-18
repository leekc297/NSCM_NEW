// 개선안 20261129213255_SELF: 반영 전 게이트(baseline)가 같은 파일 상태에서 통과한 시험(S2) 결과를 다시 쓰는지
//   임시 폴더 + 실행 횟수를 세는 시험 1개. 사용: node test/t_gate_reuse.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatereuse-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const harness = o => W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_ONLY', orch: Object.assign({ selfTestTimeoutSec: 60, s2ExtDeps: false }, o || {}) }));
harness(); W('tools/Docs/a.py', 'x = 1\n'); W('tools/CloudPkg/a.py', 'x = 1\n'); W('tools/Analysis/a.py', 'x = 1\n'); W('.claude/hooks/a.js', '// a\n'); W('_artifacts/_deploy_packages/P1/00_README.md', 'p1\n');
W('tools/VibeManager/a.js', 'module.exports = 1;\n'); W('tools/VibeManager/package.json', '{"name":"x"}'); W('tools/VibeManager/quick.json', '{"groups":[]}'); W('tools/VibeManager/steps.json', '{"steps":[]}');
fs.mkdirSync(path.join(vm, 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vm, 'test', 'run_all.js'));
W('.vibe/s2_calls.txt', ''); const callF = path.join(vibeDir, 's2_calls.txt');
W('tools/VibeManager/test/t_a.js', `require('fs').appendFileSync(${JSON.stringify(callF)}, 'x'); console.log('PASS a'); console.log('ALL PASS');\n`);
const calls = () => fs.readFileSync(callF, 'utf8').length;
const resF = path.join(vibeDir, 'orch', 'selfcheck', 'result.json'); const S2 = () => JSON.parse(fs.readFileSync(resF, 'utf8')).checks.S2;
const editS2 = fn => { const j = JSON.parse(fs.readFileSync(resF, 'utf8')); fn(j.checks.S2); fs.writeFileSync(resF, JSON.stringify(j)); };
const lastHist = () => JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'selfcheck', 'history.jsonl'), 'utf8').trim().split('\n').pop());
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: vm, timer: false, incidents: false, docStyle: false });
/** 게이트 1회. 반환 = { n: 시험 실행 횟수, g } */
const go = async o => { const n0 = calls(); const g = await sc.gate(Object.assign({ targets: ['tools/VibeManager/a.js'] }, o)); return { n: calls() - n0, g }; };
const pre = () => go({ baseline: true });
(async () => {
  const first = await pre(); let a = await pre(); const h = lastHist();
  chk('같은 지문 = 시험 실행 0회, 문구와 이력에 재사용', first.n === 1 && a.n === 0 && a.g.ok && /재사용, 잰 시각 \d\d:\d\d:\d\d\)/.test(a.g.text) && !!h.fp && JSON.stringify(h.reused) === '["S2"]' && JSON.stringify(h.ran) === '["S1","S4"]', `${first.n}/${a.n} ${a.g.text}`);
  W('tools/VibeManager/a.js', 'module.exports = 22;\n'); a = await pre(); chk('VM .js 변경 = 실행', a.n === 1 && !/재사용/.test(a.g.text) && !lastHist().reused, String(a.n));
  W('tools/Docs/a.py', 'x = 222\n'); a = await pre(); const n1 = a.n; W('_artifacts/_deploy_packages/P2/00_README.md', 'p2\n'); a = await pre(); const n2 = a.n;
  W('tools/Docs/a.py.bak_1.py', 'x\n'); W('tools/Docs/__pycache__/b.py', 'x\n'); a = await pre(); chk('VM 밖 파일 변경 = 실행(.bak_, __pycache__ 는 재사용)', n1 === 1 && n2 === 1 && a.n === 0, `${n1}/${n2}/${a.n}`);
  // S-Z 28차: 시험이 읽는 나머지 파일(추적 실행으로 확인). 파일마다 1회 실행, 이어서 재사용
  const run2 = async (rel, s) => { W(rel, s); const n = (await pre()).n; return `${n}${(await pre()).n}`; };
  const V = 'tools/VibeManager/'; const CL = n => `# CL\n\n## 새 절 ${n} (2026-11-29 10:00)\n- 변경: x\n\n`; const OLD = '## 옛 절 (2026-11-26 10:00)\n- 변경: y\n';
  const uc = [await run2(V + 'user_checks.json', '{"items":[]}'), await run2(V + 'user_checks.json', '{"items":[{"id":"U1"}]}')];
  chk('user_checks.json 생김, 변경 = 실행', uc.join() === '10,10', uc.join());
  const oth = []; for (const f of [V + 'user_rules.json', V + 'test/fixtures/a.json', 'Doc/_rules_consolidation/TOBE_RULES_DIFF.md', 'Doc/_rules_consolidation/TRIGGER_ROUTER.md', 'tools/DbConn/dbconn.json', '.env.asis', '_artifacts/_deploy_packages/P2/A_DB/00.sql']) oth.push(await run2(f, '1'));
  chk('user_rules.json, fixtures, 룰 문서 2개, dbconn.json, .env.asis, 마지막 패키지(P2) A_DB = 실행', oth.every(x => x === '10'), oth.join());
  // 개선안 20261214171937_INC: t_cloud_reveal.js 는 README 있는 패키지 중 마지막 1개만 읽음. 마지막이 아닌 P1 변경 = 재사용
  { const PK = '_artifacts/_deploy_packages/P1/'; const np = [await run2(PK + '00_README.md', 'p1 changed\n'), await run2(PK + 'A_DB/01.sql', '1')];
    chk('마지막이 아닌 패키지(P1) README, A_DB 변경 = 재사용(시험 0회)', np.every(x => x === '00'), np.join());
    const ta0 = path.join(vm, 'test', 't_a.js'); const s0 = fs.readFileSync(ta0, 'utf8'); fs.writeFileSync(ta0, `require('fs').appendFileSync(${JSON.stringify(path.join(root, PK, '00_README.md'))}, 'y\\n');\n${s0}`);
    await pre(); const st0 = !S2().stale; a = await pre(); const nP1 = a.n; fs.writeFileSync(ta0, s0); await pre();
    chk('게이트 시험 도중 마지막이 아닌 패키지(P1) 변경 = stale 아님, 다시 잼 0번', st0 && nP1 === 0, `${st0}/${nP1}`); }
  const c1 = await run2(V + 'CHANGELOG.md', CL(1) + OLD); const c2 = await run2(V + 'CHANGELOG.md', CL(2) + OLD); const c3 = await run2(V + 'CHANGELOG.md', CL(2) + OLD + '- 변경: z\n'); const c4 = await run2(V + 'CHANGELOG.md', CL(2) + OLD + '- 변경: z\n\n## 일자 없는 절\n- 변경: w\n');
  chk('CHANGELOG.md = 표본 절(11-26 이전, 일자 없음) 변경만 실행, 새 절은 재사용', [c1, c2, c3, c4].join() === '10,00,10,10', [c1, c2, c3, c4].join());
  // 개선안 20261210003109_INC: 반영 전 게이트는 실패가 있는 S2 도 지문이 같으면 재사용하고 실패 키를 넘김(종전 = 매번 실행)
  editS2(s => { s.status = 'fail'; s.items = [{ level: 'fail', what: 't_x.js 실패', detail: 'FAIL x', key: 'S2|t_x.js' }]; }); a = await pre(); const hf = lastHist();
  chk('S2 실패 저장, 같은 지문 = 반영 전 게이트 재사용, 실패 키 그대로', a.n === 0 && !a.g.ok && (a.g.detailKeys || []).includes('S2|t_x.js') && /재사용/.test(a.g.text) && JSON.stringify(hf.reused) === '["S2"]' && !hf.reuseWhy, `${a.n} ${JSON.stringify(a.g.detailKeys)} ${a.g.text}`);
  editS2(s => { s.status = 'error'; }); a = await pre(); chk('S2 결과 fail 밖 상태 = 실행', a.n === 1, String(a.n));
  editS2(s => { s.status = 'fail'; }); W('tools/VibeManager/a.js', 'module.exports = 44;\n'); a = await pre(); chk('S2 실패 저장 + VM 파일 변경 = 실행', a.n === 1 && lastHist().reuseWhy === 'VM 파일 변경', `${a.n} ${lastHist().reuseWhy}`);
  editS2(s => { s.at = new Date(Date.now() - 121 * 60000).toISOString(); }); a = await pre(); const n121 = a.n; editS2(s => { s.at = new Date(Date.now() - 119 * 60000).toISOString(); }); a = await pre();
  chk('120분 지남 = 실행(119분은 재사용)', n121 === 1 && a.n === 0, `${n121}/${a.n}`);
  // 시험이 도는 동안 VM 밖 파일이 바뀌면 stale 로 저장되고, 다른 점검 회차 뒤에도 남음
  const ta = path.join(vm, 'test', 't_a.js'); const src = fs.readFileSync(ta, 'utf8'); fs.writeFileSync(ta, `require('fs').appendFileSync(${JSON.stringify(path.join(root, 'tools', 'Docs', 'a.py'))}, '# y\\n');\n${src}`);
  await pre(); const st = S2().stale === true; await sc.run(['S1', 'S4'], '다른 회차'); const kept = S2().stale === true; fs.writeFileSync(ta, src); await pre(); const clean = !S2().stale; editS2(s => { s.stale = true; }); a = await pre();
  chk('저장 stale = 실행(시험 도중 변경이면 stale 저장)', st && kept && clean && a.n === 1, `${st}/${kept}/${clean}/${a.n}`);
  a = await go(); chk('반영 뒤 게이트(baseline 없음) = 같은 지문에도 실행', a.n === 1 && !/재사용/.test(a.g.text), String(a.n));
  harness({ gateReuse: false }); await go(); a = await pre(); const off = a.n; harness(); await go(); a = await pre(); chk('orch.gateReuse false = 실행(되돌리면 재사용)', off === 1 && a.n === 0, `${off}/${a.n}`);
  // 2026-12-02 같은 내용 다시 쓰기(수정 시각만 바뀜) = 재사용, 내용 변경 = 실행 + 이력 reuseWhy 와 게이트 문구에 바뀐 파일 이름
  { const f = path.join(root, 'tools', 'Docs', 'a.py'); await pre(); const body = fs.readFileSync(f, 'utf8'); const t2 = new Date(Date.now() + 5000); fs.writeFileSync(f, body); fs.utimesSync(f, t2, t2);
    a = await pre(); chk('VM 밖 파일 같은 내용 다시 쓰기 = 재사용', a.n === 0 && /재사용/.test(a.g.text), `${a.n} ${a.g.text}`);
    fs.writeFileSync(f, body + 'z = 1\n'); a = await pre(); const h2 = lastHist();
    chk('VM 밖 파일 내용 변경 = 실행, 이유에 파일 이름', a.n === 1 && /VM 밖 파일 변경: .*tools\/Docs\/a\.py/.test(h2.reuseWhy || '') && /시험 다시 잼: VM 밖 파일 변경/.test(a.g.text), `${a.n} ${h2.reuseWhy} ${a.g.text}`);
    W('tools/VibeManager/a.js', 'module.exports = 33;\n'); a = await pre(); chk('VM 파일 변경 = 이유 VM 파일 변경', a.n === 1 && lastHist().reuseWhy === 'VM 파일 변경', lastHist().reuseWhy); }
  // 개선안 20261201065647_REVIEW: 실행 중인 점검을 기다린 뒤 게이트, 게이트 뒤 정기 무거운 점검의 시험 재사용
  { const SET = ['S1', 'S2', 'S4']; const tk = () => sc._heavyRun(Date.now(), sc.fingerprint(), SET);
    await pre(); let n0 = calls(); const hv = sc.run(SET, '정기'); a = await pre(); await hv;
    chk('무거운 점검 실행 중 반영 전 게이트 = 시험 실행 합 1회', calls() - n0 === 1 && a.g.ok, `${calls() - n0} ${a.g.text}`);
    n0 = calls(); const lt = sc.run(['S1', 'S4'], '정기'); a = await go(); await lt; const hl = lastHist();
    chk('가벼운 점검 실행 중 반영 뒤 게이트 = 시험 1회 실행', calls() - n0 === 1 && a.n === 1 && hl.ran.includes('S2') && !hl.reused, `${calls() - n0}/${a.n} ${JSON.stringify(hl.ran)}`);
    editS2(s => { s.status = 'fail'; }); n0 = calls(); await tk(); const nf = calls() - n0;
    chk('S2 실패 저장 뒤 정기 무거운 점검 = 시험 1회', nf === 1 && lastHist().ran.includes('S2'), String(nf));
    await go(); n0 = calls(); await tk(); const h3 = lastHist();
    chk('게이트 통과 뒤 같은 지문 정기 무거운 점검 = 시험 0회, 이력 reused S2', calls() - n0 === 0 && JSON.stringify(h3.reused) === '["S2"]' && !h3.ran.includes('S2'), `${calls() - n0} ${JSON.stringify(h3)}`); }
  // 개선안 20261216020630_INC: 위 확인은 읽기 표를 끈(s2ExtDeps false) 종전 동작. 켜면 VM 밖 변경 = 그 파일을 읽는 시험만 다시 실행
  { harness({ s2ExtDeps: true }); const ta2 = path.join(vm, 'test', 't_a.js'); const src2 = fs.readFileSync(ta2, 'utf8'); const fa = path.join(root, 'tools', 'Docs', 'a.py');
    await go(); const dep1 = fs.existsSync(sc._depsFile()); W('tools/Docs/a.py', 'x = 501\n'); a = await pre(); const nUnread = a.n;
    fs.writeFileSync(ta2, `require('fs').readFileSync(${JSON.stringify(fa)});\n${src2}`); await go(); W('tools/Docs/a.py', 'x = 502\n'); a = await pre(); const nRead = a.n; const ex = (S2().info || {}).extRerun;
    chk('읽기 표 켬: 읽는 시험 없는 VM 밖 변경 = 0회, 읽는 시험 있음 = 그 시험만 1회(extRerun 기록)', dep1 && nUnread === 0 && nRead === 1 && !!ex && ex.tests.join() === 't_a.js', `${dep1}/${nUnread}/${nRead} ${JSON.stringify(ex)}`);
    // 개선안 20261216034537_SELF: 정기 무거운 점검도 VM 밖 변경이면 읽는 시험만 다시 실행하고 S2 재사용(종전 = S2 전체)
    { const SET = ['S1', 'S2', 'S4']; W('tools/Docs/a.py', 'x = 503\n'); const n0 = calls(); await sc._heavyRun(Date.now(), sc.fingerprint(), SET); const hh = lastHist(); const ex2 = (S2().info || {}).extRerun;
      chk('정기 무거운 점검: 읽는 시험 있는 VM 밖 변경 = 그 시험만 1회, 이력 reused S2', calls() - n0 === 1 && JSON.stringify(hh.reused) === '["S2"]' && !hh.ran.includes('S2') && !!ex2 && ex2.tests.join() === 't_a.js', `${calls() - n0} ${JSON.stringify(hh)} ${JSON.stringify(ex2)}`); }
    fs.writeFileSync(ta2, src2); harness(); }
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
