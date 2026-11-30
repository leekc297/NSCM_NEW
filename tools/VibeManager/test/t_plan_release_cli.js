// 개선안 20261129212957_SELF 시험: tools/Harness/plan_release.js(계획 기록 정리 명령) — 임시 폴더만 씀, Claude 호출 없음
//   사용: node test/t_plan_release_cli.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const CLI = path.join(dir, '..', 'Harness', 'plan_release.js');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'planrelcli-')); const root = path.join(base, 'root'); const tmp = path.join(base, 'tmp'); fs.mkdirSync(tmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = tmp; // --dry 의 임시 폴더를 여기에 만들어 남았는지 봄
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const PF = 'tools/Harness/plan_state.json'; const OLD = '20261128000001_SELF', NEW = '20261128000002_SELF';
const plan = name => W(PF, JSON.stringify({ plan: name, at: '2026-11-28 17:39:26', items: [{ name: 'A', status: 'done' }, { name: 'B', status: 'todo' }, { name: 'C', status: 'todo' }, { name: 'D', status: 'dropped' }] }));
const prop = (id, status, o) => W(`.vibe/orch/proposals/${id}.json`, JSON.stringify(Object.assign({ id, status, title: id, targets: [], history: [{ at: '2026-11-28T18:09:03+09:00', by: 'VMO', what: '고친 안으로 대체' }] }, o || {})));
const J = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
/** root 아래 파일 전체 경로와 내용(바이트 비교용) */
const tree = () => { const out = {}; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out[path.relative(root, f)] = fs.readFileSync(f).toString('base64'); } }; walk(root); return JSON.stringify(out); };
try {
  const { run } = require(CLI);
  W('tools/Harness/harness.json', JSON.stringify({ orch: { snapKeepDays: 1 } }));
  const snap = W('.vibe/orch/snap/prop_old/before.json', '{}'); const t0 = new Date(Date.now() - 400 * 86400000); fs.utimesSync(path.dirname(snap), t0, t0);

  plan('사용자 계획'); let s0 = tree(); let x = run([], { root });
  chk('사용자 계획 유지', x.code === 0 && /^정리 안 함/.test(x.text) && tree() === s0, JSON.stringify(x));

  prop(OLD, 'superseded', { supersededBy: NEW }); prop(NEW, 'applied'); plan(OLD); s0 = tree(); x = run(['--dry'], { root });
  chk('--dry: 정리 결과 출력, plan_state.json 과 proposals 바이트 같음, 임시 폴더 안 남음', x.code === 0 && x.r && x.r.released === OLD && x.r.to === NEW && tree() === s0 && !fs.readdirSync(tmp).length, JSON.stringify(x));

  const b = cp.spawnSync(process.execPath, [CLI, '--badopt'], { encoding: 'utf8', windowsHide: true }); x = run(['--badopt', '--dry'], { root });
  chk('틀린 옵션 = 종료 코드 2, 무변경', b.status === 2 && x.code === 2 && tree() === s0, JSON.stringify({ status: b.status, err: b.stderr, x }));

  x = run([], { root }); const mv = id => J(`.vibe/orch/proposals/${id}.json`).history.filter(h => /^계획 기록 정리: /.test(h.what));
  const evs = fs.readFileSync(path.join(root, '.vibe/orch/events.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(e => e.type === 'plan.release');
  chk('대체 안 계획 정리, 남은 항목을 대체한 안 이력으로 옮김', x.code === 0 && x.r && x.r.released === OLD && J(PF).plan === '' && !J(PF).items.length && mv(NEW).length === 1 && mv(NEW)[0].planItems.join() === 'B,C' && !mv(OLD).length && evs.length === 1 && evs[0].items.length === 4, JSON.stringify({ x, evs }));

  chk('실행 뒤 .vibe/orch/snap 의 오래된 사본 유지', fs.existsSync(snap));
} catch (e) { console.log('FAIL 예외', e && e.stack); ok = false; }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); try { fs.rmSync(base, { recursive: true, force: true }); } catch { } process.exit(ok ? 0 : 1);
