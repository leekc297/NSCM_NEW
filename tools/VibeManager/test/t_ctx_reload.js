// 2026-12-08 사용자 지시 '리로드 시 현재 세션의 컨텍스트 사용율을 즉시' 시험
//   ① 되살린 창 Console 복원 끝(세션 보냄) 바로 뒤에 원그래프 값을 보냄  ② 그 값 = 세션 기록 마지막 응답 맥락
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const a = src.indexOf('async function vmaReplay(wb, panel) {'); const seg = src.slice(a, src.indexOf('wb._vmaRestore = false;', a));
chk('① 복원 끝에 세션 보낸 뒤 원그래프 값 보냄', a > 0 && /postMessage\(\{ type: 'session', id: wb\.claudeSession \|\| '' \}\);\r?\n    wb\.ctxPost\(\);/.test(seg));
const WB = require(path.join(dir, 'workbench'))._WB;
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ctxr-'));
const sd = path.join(os.homedir(), '.claude', 'projects', root.replace(/[^A-Za-z0-9]/g, '-')); fs.mkdirSync(sd, { recursive: true });
fs.writeFileSync(path.join(sd, 'R.jsonl'), JSON.stringify({ type: 'assistant', entrypoint: 'sdk-cli', message: { stop_reason: 'end_turn', usage: { input_tokens: 48, cache_read_input_tokens: 100000, cache_creation_input_tokens: 3300 }, content: [{ type: 'text', text: 'x' }] } }) + '\n');
const posts = []; const w = { claudeSession: 'R', api: { paths: () => ({ root, vibeDir: path.join(root, '.vibe') }) }, post(m) { posts.push(m); } };
w.ctxLimits = WB.prototype.ctxLimits; w.ctxNow = WB.prototype.ctxNow; WB.prototype.ctxPost.call(w);
const m = posts.find(x => x.type === 'ctxUse');
chk('② 값 = 마지막 응답 맥락 103,348, 세션 R', m && m.ctx === 103348 && m.sess === 'R' && m.win > 0, posts);
// ③ 응답 중 갱신: 주 대화 응답 usage 마다 원그래프 값을 보냄(하위 에이전트 응답은 뺌, 같은 값이면 안 보냄)
chk('③ 응답 중 usage 로 원그래프 갱신', src.includes("if (!par && j.message.usage) { const u = j.message.usage;") && src.includes("c !== this._ctxLive) { this._ctxLive = c; const L = this.ctxLimits(); this.post({ type: 'ctxUse', ctx: c,"));
// ④ 자동 압축 기본 = 400,000 의 90%(기본값 300000 없앰)
const pk = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).contributes.configuration; const props = Object.assign({}, ...[].concat(pk).map(x => x.properties || {}));
const L0 = WB.prototype.ctxLimits.call({});
chk('④ autoCompactTokens 기본값 없음, 기준 = 360000', props['vibeManager.autoCompactTokens'] && props['vibeManager.autoCompactTokens'].default === undefined && (require(path.join(dir, 'vm-settings')).get('autoCompactTokens') != null || L0.lim === 360000), [props['vibeManager.autoCompactTokens'], L0]);
try { fs.rmSync(sd, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
