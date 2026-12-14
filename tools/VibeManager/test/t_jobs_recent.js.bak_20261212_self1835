// jobs.js 최근 선택 저장(2026-11-20): 시작할 때마다 업무와 화면 목록을 .vibe/jobs/recent_sel.json 에 최근 10개 · 같은 조합은 맨 앞으로
//   사용: node test/t_jobs_recent.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jobsrec-')); const p = { root, vibeDir: path.join(root, '.vibe') };
const jobs = require(path.join(dir, 'jobs'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
chk('처음 = 빈 목록', jobs.recentSel(p).length === 0);
jobs.addRecentSel(p, 'A', ['SCP0001', 'SCP0002']); jobs.addRecentSel(p, 'B', ['SSP0001']); jobs.addRecentSel(p, 'A', ['SCP0001', 'SCP0002']);
const r = jobs.recentSel(p);
chk('같은 조합은 맨 앞으로 · 중복 없음', r.length === 2 && r[0].itemLabel === 'A' && r[1].itemLabel === 'B' && r[0].screens.join() === 'SCP0001,SCP0002', JSON.stringify(r));
for (let i = 0; i < 12; i++) jobs.addRecentSel(p, 'X' + i, ['DMF00' + String(i).padStart(2, '0')]);
chk('최근 10개만 보관', jobs.recentSel(p).length === 10 && jobs.recentSel(p)[0].itemLabel === 'X11');
// 개선안 20261130154219_SELF (R307): 최근 선택도 화면 규칙을 거름
{
  const jr = require(path.join(dir, 'job-runner')); const keep = jr.screenRules;
  jr.screenRules = () => new Map([['DMF0022', { rule: 'exclude', to: '' }], ['DMF0043_02', { rule: 'alias', to: 'DMF0043_01' }]]);
  const f = path.join(p.vibeDir, 'jobs', 'recent_sel.json'); const put = a => fs.writeFileSync(f, JSON.stringify(a), 'utf8');
  put([{ itemLabel: 'R', screens: ['DMF0004', 'DMF0022', 'DMF0043_02', 'DMF0043_01'] }, { itemLabel: 'E', screens: ['DMF0022'] }, { itemLabel: 'M', screens: ['DM', 'SSP'] }]);
  const a = jobs.recentSel(p);
  chk('R307: exclude 뺌, alias 바꿈, 중복 없음', a[0].screens.join() === 'DMF0004,DMF0043_01', JSON.stringify(a[0]));
  chk('R307: 남은 화면 0 = 항목 뺌', a.length === 2 && !a.some(x => x.itemLabel === 'E'));
  chk('R307: 모듈 항목 그대로', a[1].itemLabel === 'M' && a[1].screens.join() === 'DM,SSP');
  const b = jobs.addRecentSel(p, 'R', ['DMF0004', 'DMF0043_02']);
  chk('R307: 같은 조합 비교 = 거른 값', b.length === 2 && b[0].itemLabel === 'R' && b[0].screens.join() === 'DMF0004,DMF0043_01', JSON.stringify(b));
  chk('R307: 화면이 전부 빠지면 넣지 않음', jobs.addRecentSel(p, 'Z', ['DMF0022']).length === 2);
  put(Array.from({ length: 12 }, (_, i) => ({ itemLabel: 'T' + i, screens: [i < 2 ? 'DMF0022' : 'SCP00' + (10 + i)] })));
  const c = jobs.recentSel(p); chk('R307: 거른 뒤 10개', c.length === 10 && c[0].itemLabel === 'T2');
  jr.screenRules = keep;
}
const html = jobs.html({ language: 'ko' });
chk('기본 실행 방식 = 부하가 허용하면 동시 · 최대 3(2026-11-20 사용자 지시 5 → 3)', /value="par" checked/.test(html) && /id="mp" value="3"/.test(html) && /id="rsel"/.test(html));
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
