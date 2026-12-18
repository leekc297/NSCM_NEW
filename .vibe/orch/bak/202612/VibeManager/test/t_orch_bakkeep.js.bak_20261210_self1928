// 개선안 20261205144958_VISION: 도구 폴더 1층 백업(.bak_) 보관 규칙 시험
//   7일 지난 표본 이동, 원본마다 최근 3개 유지, 반영 중 개선안 태그 건너뜀
//   임시 루트에서만 파일을 만든다(실제 tools 폴더는 건드리지 않음)
//   사용: node test/t_orch_bakkeep.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bakkeep-')); const vibeDir = path.join(root, '.vibe');
const vm = path.join(root, 'tools', 'VibeManager'); const hz = path.join(root, 'tools', 'Harness');
fs.mkdirSync(vm, { recursive: true }); fs.mkdirSync(hz, { recursive: true }); fs.writeFileSync(path.join(hz, 'harness.json'), JSON.stringify({ orch: {} }));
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
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false });
const left = d => fs.readdirSync(d).filter(n => /\.bak_/.test(n)).sort();
const r = sc._bakKeep({ now, applying: { tags: new Set([applyTag]), ids: new Set() } });
const L = left(vm);
chk('7일 지난 표본 이동(a.js 3개, c.js 1개, Harness 1개 = 5개)', r.moved === 5 && L.filter(n => n.startsWith('a.js')).length === 3 && left(hz).length === 3, JSON.stringify(r));
chk('원본마다 최근 3개 유지, 7일 안 파일 유지(a.js 1·10·15일, b.js 4개)', [1, 10, 15].every(d => L.includes(`a.js.bak_${tagOf(now - d * DAY)}_self`)) && L.filter(n => n.startsWith('b.js')).length === 4, L.join(','));
chk('반영 중 개선안 태그 건너뜀(c.js 50일 전 태그 남음, 건너뜀 1)', L.includes(`c.js.bak_${applyTag}`) && r.skipped === 1 && L.filter(n => n.startsWith('c.js')).length === 4, L.filter(n => n.startsWith('c.js')).join(','));
const mv = path.join(vibeDir, 'orch', 'bak', 'moved.jsonl'); const rows = fs.existsSync(mv) ? fs.readFileSync(mv, 'utf8').trim().split('\n').map(x => JSON.parse(x)) : [];
chk('옮긴 목록 moved.jsonl 5행, 대상 파일 있음', rows.length === 5 && rows.every(x => fs.existsSync(path.join(root, x.to)) && /^\.vibe\/orch\/bak\/\d{6}\/(VibeManager|Harness)\//.test(x.to)), rows.map(x => x.to).join(','));
chk('다시 돌리면 이동 0(같은 결과)', sc._bakKeep({ now, applying: { tags: new Set([applyTag]), ids: new Set() } }).moved === 0);
sc.run(['S10'], '시험').then(res => {
  const k = (res.checks || {}).S10 || {}; chk('S10 점검이 보관 결과를 info.bakKeep 에 남김', k.info && k.info.bakKeep && typeof k.info.bakKeep.moved === 'number', JSON.stringify(k.info && k.info.bakKeep));
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}).catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
