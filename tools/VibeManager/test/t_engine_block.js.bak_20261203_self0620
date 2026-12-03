// 개선안 20261130215842_VISION_2: 엔진 점검 결과(Doc/verify/_engine_selfcheck.json)가 full FAIL 이면 S7 항목 1건, R12 사건 1건, 상황판 '엔진 점검' 줄
//   임시 폴더에서만 돈다. 사용: node test/t_engine_block.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const vm = require('vm');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'engblk-')); const vibeDir = path.join(root, '.vibe'); const vmd = path.join(root, 'tools', 'VibeManager');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ orch: { agentEnabled: false } })); W('tools/VibeManager/package.json', '{"name":"x"}');
const EF = 'Doc/verify/_engine_selfcheck.json'; const eng = o => W(EF, JSON.stringify(Object.assign({ mode: 'full', fingerprint: 'fp1', full_pass_fingerprint: '', new: {} }, o)));
const p = { root, vibeDir, extDir: path.join(root, 'inst') };
const watch = require(path.join(dir, 'orch-watch')); const sc = require(path.join(dir, 'orch-selfcheck'));
watch.init(p, {}); sc.init({ paths: () => p, vmDir: vmd, timer: false, autoSync: false, inventory: false, docStyle: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const KEY = 'S7|engine'; const run = async () => { const r = await sc.run(['S7'], '시험'); return r.checks.S7.items.filter(i => i.key === KEY); };
const incs = () => watch.list(50).filter(x => x.rule === 'R12' && (x.evidence || {}).key === KEY);
(async () => {
  let it = await run(); chk('파일 없음 = 건너뜀(항목 0, 줄 없음)', it.length === 0 && incs().length === 0 && sc.status().engine === null);
  eng({ at: '2026-12-01 09:00:00', result: 'PASS' }); it = await run(); chk('full PASS = 0건, 줄 숨김', it.length === 0 && sc.status().engine === null);
  eng({ at: '2026-12-01 09:01:02', mode: 'quick', result: 'FAIL', new: { JS_SYNTAX: ['a.js'] } }); it = await run(); chk('quick FAIL = 0건(full 만 알림)', it.length === 0);
  eng({ at: '2026-12-01 09:10:11', result: 'FAIL', new: { PY_COMPILE: [], SELFTEST_PY: ['session_work_scan.py exit 1 SOME FAIL', 'b.py exit 1'] } });
  it = await run(); chk('full FAIL = 항목 1건(검사 이름, 첫 원인, 건수)', it.length === 1 && it[0].level === 'fail' && /CheckList 시작 막힘/.test(it[0].what) && /SELFTEST_PY/.test(it[0].what) && /2건/.test(it[0].what) && /session_work_scan\.py exit 1/.test(it[0].detail), JSON.stringify(it));
  chk('잰 시각 표시', it.length === 1 && it[0].detail.includes('잰 시각 2026-12-01 09:10:11'));
  chk('R12 사건 1건, 열림', incs().length === 1 && incs()[0].status === 'open', JSON.stringify(incs().map(x => x.title)));
  const e = sc.status().engine; chk('상황판 자료 = 검사 이름, 원인, 시각, 사건 id', !!e && e.check === 'SELFTEST_PY' && /session_work_scan/.test(e.cause) && e.at === '2026-12-01 09:10:11' && e.n === 2 && e.inc === (incs()[0] || {}).id && e.incStatus === 'open', JSON.stringify(e));
  const before = fs.statSync(path.join(root, EF)).mtimeMs; await run(); chk('다시 점검 = 사건 1건 그대로, 결과 파일 안 씀', incs().length === 1 && fs.statSync(path.join(root, EF)).mtimeMs === before);
  eng({ at: '2026-12-01 09:12:00', mode: 'quick', result: 'PASS' }); it = await run(); chk('FAIL 뒤 quick PASS(full 통과 기록 없음) = 막힘 유지, 잰 시각 그대로', it.length === 1 && /09:10:11/.test(it[0].detail));
  W(EF, '{"at": "2026'); it = await run(); chk('쓰는 중이라 읽지 못함 = 막힘 유지', it.length === 1 && incs()[0].status === 'open');
  eng({ at: '2026-12-01 09:20:00', result: 'PASS' }); it = await run(); chk('full PASS 로 바뀜 = 항목 0, 사건 해결, 줄 숨김', it.length === 0 && incs().length === 1 && incs()[0].status === 'resolved' && sc.status().engine === null, JSON.stringify(incs().map(x => x.status)));
  // 상황판 줄: 생성한 HTML 의 함수를 모의 요소로 실행
  const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, {}); const L = html.split(/\r?\n/);
  chk("사람 확인 줄 바로 아래 '엔진 점검' 칸", /id="bNeed" hidden><\/div>\s*<div class="needtop" id="bEng" hidden>/.test(html));
  const at = L.findIndex(l => l.startsWith('function paintEng(')); const end = L.findIndex((l, i) => i > at && /kbBack\(kf\); \}\s*$/.test(l)); const fn = [L.find(l => l.startsWith('function engLine(')), ...L.slice(at, end + 1)].join('\n');
  const row = {}; const box = { hidden: true, innerHTML: '', querySelector: () => row }; let went = '';
  const ctx = vm.createContext({ KO: true, scSt: { engine: e }, incs: [{ id: e && e.inc, status: 'acting' }], $: () => box, esc: s => String(s), fmtD: s => s, kbGet: () => null, kbBack: () => { }, show: t => { went = t; } }); vm.runInContext(fn, ctx);
  ctx.paintEng(); chk('막힘 = 줄 1개(막힘, 검사, 원인, 잰 시각, 자동 진단 중)', box.hidden === false && /엔진 점검 막힘/.test(box.innerHTML) && /SELFTEST_PY/.test(box.innerHTML) && /session_work_scan/.test(box.innerHTML) && /잰 시각 2026-12-01 09:10:11/.test(box.innerHTML) && /자동 진단 중/.test(box.innerHTML), box.innerHTML);
  row.onclick(); chk('누르면 사건 탭', went === 'inc');
  ctx.incs[0].status = 'need-user'; ctx.paintEng(); chk('need-user = 다음 행동 사건 열기', /다음 행동: 사건 열기/.test(box.innerHTML));
  ctx.scSt.engine = null; ctx.paintEng(); chk('통과 = 줄 숨김', box.hidden === true && box.innerHTML === '');
  try { sc.dispose && sc.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
