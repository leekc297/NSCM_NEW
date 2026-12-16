// claudeArgs 한국어 시스템 지시 = language ko, 없음이면 --append-system-prompt 1번, en 이면 없음, --resume 에도 붙음(개선안 20261216004023_INC)
//   사용: node test/t_claude_args_lang.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wbm = require(path.join(dir, 'workbench'));
const args = wbm._claudeArgs, KO = wbm._KO_SYS_PROMPT;
const base = { root: dir, extDir: dir, claudeModel: '', permissionMode: 'bypassPermissions' };
const cnt = a => a.filter(x => x === '--append-system-prompt').length;
const val = a => { const i = a.indexOf('--append-system-prompt'); return i >= 0 ? String(a[i + 1] || '') : ''; };
chk('함수 내보냄', typeof args === 'function' && typeof KO === 'string' && KO.includes('한국어'));
const ko = args(Object.assign({}, base, { language: 'ko' }), '', {});
chk('ko = 인자 1번', cnt(ko) === 1, ko.join(' ').slice(-120));
chk('ko = 값에 지시 문장', val(ko).includes(KO));
const none = args(Object.assign({}, base), '', {});
chk('language 없음 = 인자 1번', cnt(none) === 1);
const en = args(Object.assign({}, base, { language: 'en' }), '', {});
chk('en = 인자 없음', cnt(en) === 0);
const rs = args(Object.assign({}, base, { language: 'ko' }), 'sess-123', {});
chk('--resume 에도 1번', cnt(rs) === 1 && rs.includes('--resume') && rs.includes('sess-123'));
if (process.platform === 'win32') chk('Windows shell 실행 = 큰따옴표로 묶음', /^".*"$/.test(val(ko)));
console.log(ok ? 'OK t_claude_args_lang' : 'NG t_claude_args_lang');
process.exit(ok ? 0 : 1);
