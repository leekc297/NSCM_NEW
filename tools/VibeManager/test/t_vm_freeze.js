// 개선안 20261212213649_SELF: 시험(S2)과 반영 게이트를 고정 사본(vm-freeze.js)에서 돌림
//   임시 폴더에 작은 VM 폴더를 만들고, 시험이 도는 도중 저장소 파일을 바꿔 판정을 봄. 사용: node test/t_vm_freeze.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'vmfz-')); const root = path.join(top, 'repo'); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'tools', 'VibeManager'); const base = path.join(top, 'vm_freeze');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); }; const J = JSON.stringify;
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 600)); if (!c) ok = false; };
const hj = x => mk(path.join(root, 'tools', 'Harness', 'harness.json'), J({ orch: Object.assign({ agentEnabled: false, selfTestTimeoutSec: 60, gateQuietSec: 1, gateQuietMaxSec: 5 }, x) }));
let tick = 0; const put = (f, s) => { mk(path.join(vmd, f), s); const d = new Date(Date.now() - 600000 + (++tick) * 2000); fs.utimesSync(path.join(vmd, f), d, d); }; // 수정 시각을 2초씩 벌림
hj({}); for (const d of ['tools/Docs', 'tools/CloudPkg', 'tools/Analysis', '.claude/hooks', '_artifacts/_deploy_packages', 'Doc/sub']) fs.mkdirSync(path.join(root, d), { recursive: true });
mk(path.join(root, 'Doc', 'a.md'), 'a\n'); mk(path.join(root, 'Doc', 'sub', 'b.md'), 'b\n'); mk(path.join(root, '.env.asis'), 'K=1\n'); mk(path.join(root, 'tools', 'note.txt'), 'n\n'); mk(path.join(root, 'tools', 'Harness', 'verify', 'v.py'), 'v\n'); mk(path.join(root, 'tools', 'Harness', 'generative', 'g.js'), 'module.exports = __dirname;\n');
put('package.json', '{"name":"x"}'); put('quick.json', '{"groups":[]}'); put('steps.json', '{"steps":[]}'); put('media/m.css', 'a{}\n'); put('old.js.bak_20261201_x', 'x\n'); put('dist/v.txt', 'x\n'); put('__pycache__/c.pyc', 'x\n');
fs.mkdirSync(path.join(vmd, 'test'), { recursive: true }); fs.copyFileSync(path.join(dir, 'test', 'run_all.js'), path.join(vmd, 'test', 'run_all.js'));
const started = path.join(top, 'started'); const runs = path.join(top, 'runs'); fs.writeFileSync(runs, '');
const nRuns = () => fs.readFileSync(runs, 'utf8').length;
/** 시작 표시를 남기고 2초 뒤 소스를 읽어 값과 견주는 시험 */
const testSrc = want => `const fs = require('fs'); const pa = require('path'); const at = f => fs.realpathSync(f).toLowerCase(); if (at(process.cwd()) !== at(pa.join(__dirname, '..', '..', '..'))) { console.log('FAIL 현재 폴더 ' + process.cwd()); process.exit(1); } if (process.env.VIBE_PROJECT && at(process.env.VIBE_PROJECT) !== at(process.cwd())) { console.log('FAIL VIBE_PROJECT ' + process.env.VIBE_PROJECT); process.exit(1); } fs.appendFileSync(${J(runs)}, 'x'); fs.writeFileSync(${J(started)}, '1');\nsetTimeout(() => { const v = require('../orch-selfcheck.js'); console.log(v === ${want} ? 'PASS v' : 'FAIL v ' + v); console.log(v === ${want} ? 'ALL PASS' : 'SOME FAIL'); process.exit(v === ${want} ? 0 : 1); }, 2000);\n`;
const reset = () => { put('orch-selfcheck.js', 'module.exports = 1;\n'); put('test/t_a.js', testSrc(1)); put('other.js', 'module.exports = 1;\n'); try { fs.rmSync(started); } catch { } };
/** 시험이 시작되면 fn 을 부름(n = 부를 횟수, 회차마다 1번) */
const whenStarted = (fn, n) => { let k = 0; const iv = setInterval(() => { if (!fs.existsSync(started)) return; try { fs.rmSync(started); } catch { return; } fn(k++); if (k >= n) clearInterval(iv); }, 50); return () => clearInterval(iv); };
const fz = require(path.join(dir, 'vm-freeze')); const sc = require(path.join(dir, 'orch-selfcheck'));
process.env.VIBE_PROJECT = root; // 사본 회차 = 사본 루트로 바뀌는지 봄
const init = b => sc.init({ paths: () => ({ root, vibeDir }), timer: false, autoSync: false, incidents: false, inventory: false, docStyle: false, freezeBase: b });
const evs = type => { const f = require(path.join(dir, 'orch-events')).file(); return f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(x => x.type === type) : []; };
const left = () => (fs.existsSync(base) ? fs.readdirSync(base) : []);
const T = ['tools/VibeManager/orch-selfcheck.js'];
(async () => {
  init(base); reset();
  // 사본 모양
  let a = await fz.make({ root, vmDir: vmd, base }); const has = f => fs.existsSync(path.join(a.root, f)); const isLink = f => fs.lstatSync(path.join(a.root, f)).isSymbolicLink();
  chk('사본 = VM 파일 복사, 나머지 폴더 정션, 루트 파일 하드링크', a.ok && has('tools/VibeManager/media/m.css') && !isLink('tools/VibeManager') && isLink('Doc') && isLink('.vibe') === isLink('Doc') && isLink('tools/Docs') && has('Doc/sub/b.md') && fs.statSync(path.join(a.root, '.env.asis')).ino === fs.statSync(path.join(root, '.env.asis')).ino && has('tools/note.txt'), J(a));
  chk('백업, dist, __pycache__ 는 사본에 없음', !has('tools/VibeManager/old.js.bak_20261201_x') && !has('tools/VibeManager/dist') && !has('tools/VibeManager/__pycache__'));
  chk('복사본 수정 시각 = 원본(바로 비교하면 바뀐 파일 0개)', fz.moved(a, vmd, ['orch-selfcheck.js', 'test/t_a.js', 'media/m.css']).length === 0);
  chk('tools/Harness/generative 모듈의 __dirname = 사본 경로(정션이면 원본 경로로 바뀜)', path.resolve(require(path.join(a.root, 'tools', 'Harness', 'generative', 'g.js'))) === path.join(a.root, 'tools', 'Harness', 'generative') && isLink('tools/Harness/verify') && has('tools/Harness/harness.json'));
  // (마) 정션이 가리키는 폴더는 지우지 않음
  const cnt = d => fs.readdirSync(d, { recursive: true }).length; const n0 = cnt(root); let r = await fz.remove(a);
  chk('(마) remove 뒤 원본 폴더 파일 수 그대로, 사본과 표시 파일 없음', r.ok && cnt(root) === n0 && fs.readFileSync(path.join(root, '.env.asis'), 'utf8') === 'K=1\n' && left().length === 0, J({ r, n0, n1: cnt(root), left: left() }));
  chk('vm_freeze 밖 경로 = 지우지 않음', (await fz.remove({ root })).ok === false && cnt(root) === n0);
  // 복사 도중 변경: 다시 복사, 계속 바뀌면 실패
  { let k = 0, w = 0; const m1 = await fz.make({ root, vmDir: vmd, base, fpMap: () => ({ v: k++ < 2 ? k : 9 }), waitQuiet: async () => { w++; return 1; } }); const t1 = m1.tries; await fz.remove(m1); let q = 0, w2 = 0; const m2 = await fz.make({ root, vmDir: vmd, base, fpMap: () => ({ v: q++ }), waitQuiet: async () => { w2++; return 0; } });
    chk('복사 앞뒤 지문 다름 = 기다린 뒤 다시 복사, 2번 다시 해도 다르면 실패하고 남은 사본 없음', m1.ok && t1 === 2 && w === 1 && !m2.ok && w2 === 2 && left().length === 0, J({ t1, w, m2, w2, left: left() })); }
  // 남은 사본 정리: 만든 프로세스가 없으면 지움, 살아 있으면 둠
  a = await fz.make({ root, vmDir: vmd, base }); const live = await fz.make({ root, vmDir: vmd, base }); const keptLive = fs.existsSync(a.root); fs.writeFileSync(`${a.root}.json`, J({ pid: 99999999, ms: Date.now() })); const nSw = await fz.sweep(base);
  chk('남은 사본 정리 = 만든 프로세스가 없는 것만', keptLive && nSw === 1 && !fs.existsSync(a.root) && fs.existsSync(live.root) && cnt(root) === n0, J({ keptLive, nSw })); await fz.remove(live);
  // (가)(나) 사건 20261210_170430_R12_ALL 순서: 시험 도중 소스와 그 시험을 같이 고침
  reset(); let n1 = nRuns(); let off = whenStarted(() => { put('orch-selfcheck.js', 'module.exports = 2;\n'); put('test/t_a.js', testSrc(2)); }, 1); let res = await sc.run(['S2'], '정기'); off();
  chk('(가)(나) 시험 도중 소스와 시험 변경 = 바꾸기 전 소스로 잼, S2 실패 0건, 시험 1번', res.checks.S2.status === 'ok' && res.checks.S2.info.ok === 1 && !res.checks.S2.info.editedDuringRun && nRuns() - n1 === 1, J(res.checks.S2));
  chk('(가) 결과 지문 = 사본을 만든 시각(지금과 다름), 바뀐 회차라 재사용 안 함', res.fp !== sc.fingerprint() && res.stale === true && !sc.s2Reusable(), J({ fp: res.fp }));
  reset(); res = await sc.run(['S2'], '정기'); const reuse = sc.s2Reusable(); chk('바뀐 파일 없는 회차 = 재사용 가능, 사본 초와 크기를 결과에 남김', reuse && res.checks.S2.info.freeze.files > 0 && !res.stale, J(res.checks.S2.info));
  // (다) events.jsonl 36547~36549줄 순서: 대상 밖 파일이 회차마다 바뀜
  reset(); n1 = nRuns(); let m0 = evs('selfcheck.livemove').length; off = whenStarted(k => put('other.js', `module.exports = ${'7'.repeat(k + 2)};\n`), 3); let g = await sc.gate({ targets: T, propId: 'P1' }); off();
  chk('(다) 대상 밖 변경 = 다시 잼 0번, 문구에 파일 이름', g.ok && !g.stale && g.restaled.n === 0 && nRuns() - n1 === 1 && /대상 밖 VM 파일 변경\(다시 재지 않음\): other\.js/.test(g.text) && evs('selfcheck.livemove').length === m0, J({ text: g.text, restaled: g.restaled }));
  // (라) 대상 파일이 바뀜
  reset(); n1 = nRuns(); m0 = evs('selfcheck.livemove').length; off = whenStarted(() => put('orch-selfcheck.js', 'module.exports = 1; // 다시\n'), 1); g = await sc.gate({ targets: T, propId: 'P2' }); off(); let mv = evs('selfcheck.livemove').slice(m0);
  chk('(라) 대상 변경 = 다시 잼 1번, selfcheck.livemove 1줄(파일, 안 id)', g.ok && !g.stale && g.restaled.n === 1 && nRuns() - n1 === 2 && mv.length === 1 && mv[0].files.join() === 'orch-selfcheck.js' && mv[0].propId === 'P2', J({ text: g.text, restaled: g.restaled, mv }));
  // 시험만 다시 실행도 사본에서 돎
  reset(); off = whenStarted(() => put('orch-selfcheck.js', 'module.exports = 2;\n'), 1); const rr = await sc.rerunTests(['t_a.js']); off(); chk('실패한 시험만 다시 실행 = 사본에서 돎(도중 변경 영향 없음)', rr && rr.ok, J(rr));
  chk('점검이 끝나면 사본이 남지 않음', left().length === 0, J(left()));
  // (바) 사본을 못 만들면 종전 방식
  const bad = path.join(top, 'file', 'vm_freeze'); fs.writeFileSync(path.join(top, 'file'), 'x'); init(bad); reset(); m0 = evs('selfcheck.livemove').length; res = await sc.run(['S2'], '정기', { propId: 'P3' }); mv = evs('selfcheck.livemove').slice(m0);
  chk('(바) 사본 만들기 실패 = 저장소 폴더에서 재고 사유를 남김', res.checks.S2.status === 'ok' && !res.frozen && !res.checks.S2.info.freeze && mv.length === 1 && mv[0].files.length === 0 && /사본 못 만듦/.test(mv[0].why), J({ s2: res.checks.S2, mv }));
  init(base); hj({ gateFreeze: false }); reset(); m0 = evs('selfcheck.livemove').length; res = await sc.run(['S2'], '정기'); chk('orch.gateFreeze false = 사본 없이 종전 방식', res.checks.S2.status === 'ok' && !res.frozen && evs('selfcheck.livemove').length === m0, J(res.checks.S2));
  // 시험 소요 기록 이름
  { const ra = path.join(dir, 'test', 'run_all.js'); const md = path.join(top, 'msname'); const h = d => path.join(os.tmpdir(), `vm_run_all_ms_${require('crypto').createHash('md5').update(d.toLowerCase()).digest('hex').slice(0, 12)}.json`); put('test/t_a.js', "console.log('PASS ' + (process.env.VM_TEST_MS_DIR === undefined)); if (process.env.VM_TEST_MS_DIR !== undefined) process.exit(1);\n");
    const p = require('child_process').spawnSync(process.execPath, [ra, vmd, '--json'], { encoding: 'utf8', windowsHide: true, env: Object.assign({}, process.env, { VM_TEST_MS_DIR: md }) }); const made = fs.existsSync(h(md)); try { fs.rmSync(h(md)); } catch { }
    chk('VM_TEST_MS_DIR = 소요 기록 이름, 시험 자식에는 넘기지 않음', p.status === 0 && made, `${p.status} ${made} ${p.stdout}`); try { fs.rmSync(h(vmd)); } catch { }
    // 개선안 20261216193441_SELF: 사본에서 --trace 로 정션 너머 파일을 읽으면(실경로 = 저장소 루트) 표에 저장소 기준 상대 경로로 남음. VM_TEST_MS_DIR 이 없으면 버려지는 것도 같이 봄(rl2 근거)
    mk(path.join(root, 'tools', 'Docs', 'a.py'), 'x = 1\n'); const fa = await fz.make({ root, vmDir: vmd, base }); const fvm = path.join(fa.root, 'tools', 'VibeManager');
    mk(path.join(fvm, 'test', 't_r.js'), "const fs = require('fs'); const pa = require('path'); fs.readFileSync(pa.join(fs.realpathSync(pa.join(__dirname, '..', '..', '..', 'tools', 'Docs')), 'a.py')); console.log('PASS r'); console.log('ALL PASS');\n");
    const tr = (env, n) => { const o = path.join(top, `trace_${n}.json`); const q = require('child_process').spawnSync(process.execPath, [path.join(fvm, 'test', 'run_all.js'), fvm, '--json', '--only', 't_r', '--trace', o], { encoding: 'utf8', windowsHide: true, cwd: fa.root, timeout: 60000, env: Object.assign({}, process.env, env) }); let t = null; try { t = JSON.parse(fs.readFileSync(o, 'utf8')); } catch { } return { st: q.status, files: t && t.tests['t_r.js'] ? t.tests['t_r.js'].files : null }; };
    const t1 = tr({ VM_TEST_MS_DIR: vmd }, 1); const t0 = tr({ VM_TEST_MS_DIR: '' }, 0); try { fs.rmSync(h(vmd)); fs.rmSync(h(fvm)); } catch { } await fz.remove(fa);
    chk('사본 --trace = 정션 너머 읽기가 저장소 기준 경로(tools/Docs/a.py)로 남음, VM_TEST_MS_DIR 없으면 버려짐', t1.st === 0 && t1.files && t1.files.includes('tools/Docs/a.py') && t0.files && !t0.files.includes('tools/Docs/a.py'), J({ t1, t0 })); }
  try { sc.dispose && sc.dispose(); } catch { }
  for (const n of left()) if (!n.endsWith('.json')) await fz.remove({ root: path.join(base, n) });
  try { fs.rmSync(top, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
