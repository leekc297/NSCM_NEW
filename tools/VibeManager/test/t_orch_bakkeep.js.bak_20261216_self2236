// 개선안 20261205144958_VISION: 도구 폴더 1층 백업(.bak_) 보관 규칙 시험
// 개선안 20261215012538_SELF: 하위 폴더 VibeManager/test, Harness/verify 이동과 1회 이동 수 상한(o.max, 결과 left) 시험 추가
//   7일 지난 표본 이동, 원본마다 최근 3개 유지, 반영 중 개선안 태그 건너뜀
//   임시 루트에서만 파일을 만든다(실제 tools 폴더는 건드리지 않음)
//   사용: node test/t_orch_bakkeep.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bakkeep-')); const vibeDir = path.join(root, '.vibe');
const vm = path.join(root, 'tools', 'VibeManager'); const hz = path.join(root, 'tools', 'Harness');
const vt = path.join(vm, 'test'); const hv = path.join(hz, 'verify');
fs.mkdirSync(vt, { recursive: true }); fs.mkdirSync(hv, { recursive: true }); fs.writeFileSync(path.join(hz, 'harness.json'), JSON.stringify({ orch: {} }));
const DAY = 86400000; const now = Date.now(); const two = n => String(n).padStart(2, '0');
const tagOf = ms => { const d = new Date(ms); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`; };
const mk = (d, name, ageDays) => { const f = path.join(d, name); fs.writeFileSync(f, name); const t = (now - ageDays * DAY) / 1000; fs.utimesSync(f, t, t); return f; };
// a.js 백업 6개: 30, 25, 20, 15, 10, 1일 전 → 최근 3개(1, 10, 15일) 유지, 나머지 3개(20, 25, 30일) 이동
for (const d of [30, 25, 20, 15, 10, 1]) mk(vm, `a.js.bak_${tagOf(now - d * DAY)}_self`, d);
// b.js 백업 4개: 전부 2~5일 전 → 7일 미만이라 이동 없음
for (const d of [5, 4, 3, 2]) mk(vm, `b.js.bak_${tagOf(now - d * DAY)}_sw`, d);
// c.js 백업 5개: 40~43일 전 4개 + 반영 중 개선안 태그(50일 전) 1개 → 최근 3개 유지, 1개 이동, 반영 중 태그 건너뜀
const applyTag = `${tagOf(now - 50 * DAY)}_self0101`; mk(vm, `c.js.bak_${applyTag}`, 50);
for (const d of [40, 41, 42, 43]) mk(vm, `c.js.bak_${tagOf(now - d * DAY)}_old`, d);
// Harness 폴더: 8일 전 4개 → 1개 이동
for (const d of [8, 9, 10, 11]) mk(hz, `h.py.bak_${tagOf(now - d * DAY)}_x`, d);
// 하위 폴더: test 의 t.js 8~12일 전 5개 → 2개 이동, u.js 2~3일 전 2개 → 남음 · verify 의 v.py 8~12일 전 5개 → 2개 이동
for (const d of [8, 9, 10, 11, 12]) mk(vt, `t.js.bak_${tagOf(now - d * DAY)}_self`, d);
for (const d of [2, 3]) mk(vt, `u.js.bak_${tagOf(now - d * DAY)}_self`, d);
for (const d of [8, 9, 10, 11, 12]) mk(hv, `v.py.bak_${tagOf(now - d * DAY)}_x`, d);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false });
const left = d => fs.readdirSync(d).filter(n => /\.bak_/.test(n)).sort();
const r = sc._bakKeep({ now, applying: { tags: new Set([applyTag]), ids: new Set() } });
const L = left(vm);
chk('7일 지난 표본 이동(a.js 3개, c.js 1개, Harness 1개, test 2개, verify 2개 = 9개)', r.moved === 9 && r.left === 0 && L.filter(n => n.startsWith('a.js')).length === 3 && left(hz).length === 3, JSON.stringify(r));
chk('원본마다 최근 3개 유지, 7일 안 파일 유지(a.js 1·10·15일, b.js 4개)', [1, 10, 15].every(d => L.includes(`a.js.bak_${tagOf(now - d * DAY)}_self`)) && L.filter(n => n.startsWith('b.js')).length === 4, L.join(','));
chk('반영 중 개선안 태그 건너뜀(c.js 50일 전 태그 남음, 건너뜀 1)', L.includes(`c.js.bak_${applyTag}`) && r.skipped === 1 && L.filter(n => n.startsWith('c.js')).length === 4, L.filter(n => n.startsWith('c.js')).join(','));
const mv = path.join(vibeDir, 'orch', 'bak', 'moved.jsonl'); const rows = fs.existsSync(mv) ? fs.readFileSync(mv, 'utf8').trim().split('\n').map(x => JSON.parse(x)) : [];
chk('하위 폴더 8일 넘은 백업 원본마다 최근 3개 남고 이동(test t.js 3개, verify v.py 3개)', left(vt).filter(n => n.startsWith('t.js')).length === 3 && left(hv).length === 3 && [8, 9, 10].every(d => left(vt).includes(`t.js.bak_${tagOf(now - d * DAY)}_self`)), left(vt).join(',') + ' | ' + left(hv).join(','));
chk('하위 폴더 7일 안 백업 남음(test u.js 2개)', left(vt).filter(n => n.startsWith('u.js')).length === 2, left(vt).join(','));
chk('옮긴 목록 moved.jsonl 9행, 하위 폴더 자리 VibeManager/test, Harness/verify', rows.length === 9 && rows.every(x => fs.existsSync(path.join(root, x.to)) && /^\.vibe\/orch\/bak\/\d{6}\/(VibeManager|Harness)(\/test|\/verify)?\//.test(x.to)) && rows.filter(x => /\/VibeManager\/test\//.test(x.to) && x.from.startsWith('tools/VibeManager/test/')).length === 2 && rows.filter(x => /\/Harness\/verify\//.test(x.to) && x.from.startsWith('tools/Harness/verify/')).length === 2, rows.map(x => x.to).join(','));
chk('다시 돌리면 이동 0(같은 결과)', sc._bakKeep({ now, applying: { tags: new Set([applyTag]), ids: new Set() } }).moved === 0);
// 상한: test 의 w.js 20~29일 전 10개 → 이동 대상 7개. o.max 2 = 2개 이동, left 5 · 다시 부르면 나머지 5개 이동
for (let d = 20; d < 30; d++) mk(vt, `w.js.bak_${tagOf(now - d * DAY)}_self`, d);
const r1 = sc._bakKeep({ now, max: 2, applying: { tags: new Set([applyTag]), ids: new Set() } });
chk('상한 o.max 2 = 2개 이동, left 가 남은 수(5)와 같음', r1.moved === 2 && r1.left === 5 && left(vt).filter(n => n.startsWith('w.js')).length === 8, JSON.stringify(r1));
const r2 = sc._bakKeep({ now, applying: { tags: new Set([applyTag]), ids: new Set() } });
chk('다시 부르면 나머지 5개 이동, left 0, w.js 3개 남음', r2.moved === 5 && r2.left === 0 && left(vt).filter(n => n.startsWith('w.js')).length === 3, JSON.stringify(r2));
sc.run(['S10'], '시험').then(res => {
  const k = (res.checks || {}).S10 || {}; chk('S10 점검이 보관 결과를 info.bakKeep 에 남김', k.info && k.info.bakKeep && typeof k.info.bakKeep.moved === 'number', JSON.stringify(k.info && k.info.bakKeep));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}).catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
