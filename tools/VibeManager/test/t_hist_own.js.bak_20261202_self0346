// Workbench History 기본 = 이 화면만(2026-11-30 사용자). 필터 해제 = 전체. 화면 동작은 문자열과 실행으로 확인(브라우저 없음)
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os'); const vm = require('vm');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hown-')); const vibeDir = path.join(root, '.vibe');
for (const [id, t] of [['SCP0005', '20261130_100000'], ['DMF0021', '20261130_110000']]) { const d = path.join(vibeDir, 'history', id, t); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'meta.json'), JSON.stringify({ id, task: 'x', start: '2026-11-30T10:00:00+09:00', end: '2026-11-30T10:01:00+09:00', exit: 0, changed: [] })); }
const h = require(path.join(dir, 'history')).innerHtml({ root, vibeDir }, 'date', '', 'all', 'task');
chk('행마다 화면 ID(data-id)', /data-id="SCP0005"/.test(h) && /data-id="DMF0021"/.test(h));
const w = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { root, vibeDir, extDir: dir, language: 'ko', modelList: [], claudeModel: '' }, { model: '', permissionMode: 'plan' });
chk('필터 단추, 기본 켬', w.includes('id="histOwn"') && /var HOWN=true/.test(w));
const pick = n => { const i = w.indexOf(`function ${n}(`); return w.slice(i, w.indexOf('\n', i)); };
const fn = w.slice(w.indexOf('function histFilter('), w.indexOf('bindStatus();'));
const el = o => Object.assign({ style: {}, dataset: {}, classList: { toggle() { } }, setAttribute() { } }, o);
const rows = ['SCP0005', 'SCP0005', 'DMF0021'].map((id, i) => el({ dataset: { id, s: i ? 'b' : 'a' } })); const btn = el({}); const cnt = el({}); const sum = el({}); const none = [];
const det = el({ querySelectorAll: () => rows, querySelector: () => sum }); const left = { querySelector: () => none[0], appendChild: x => none.push(x) };
const R = { querySelectorAll: () => [det], querySelector: s => (s === '.hqn' ? cnt : left) };
const ctx = { CUR_ID: 'SCP0005', UI_KO: true, HOWN: true, HOWN_ID: 'SCP0005', $: () => btn, document: { createElement: () => el({}) }, R }; vm.createContext(ctx);
const a = w.indexOf('function histOwnId('); vm.runInContext(w.slice(a, w.indexOf('function histOwnApply(')) + fn, ctx);
const seen = t => { vm.runInContext(`histFilter(R,${JSON.stringify(t || '')})`, ctx); return rows.filter(r => r.style.display !== 'none').length; };
chk('기본 = 이 화면 2건만', seen() === 2 && cnt.textContent === '2/3건' && btn.textContent.includes('SCP0005'), cnt.textContent);
chk('검색과 같이 적용', seen('a') === 1); ctx.HOWN = false; chk('해제 = 전체 3건', seen() === 3 && cnt.textContent === '' && btn.textContent.includes('전체'));
ctx.CUR_ID = 'DMF0021'; chk('화면을 바꾸면 다시 켜짐', seen() === 1 && ctx.HOWN === true); ctx.CUR_ID = 'ZZZ9999'; chk('이력 없는 화면 안내', seen() === 0 && none.length === 1 && /ZZZ9999 이력 없음/.test(none[0].textContent));
ctx.CUR_ID = ''; chk('화면이 정해지지 않은 창 = 전체, 단추 숨김', seen() === 3 && btn.hidden === true);
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
