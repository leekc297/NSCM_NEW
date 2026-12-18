// 2026-12-08 사용자 'VMA, VMU 에도 사이즈가 특정 이상이면 자동압축' 시험(workbench.js autoCompactNeed, askClaudeCore 앞 압축)
//   ① 마지막 맥락 >= 기준(autoCompactTokens 기본 300000) = 압축 필요, 기준 미만 = 아님
//   ② 이미 압축한 세션(마지막 응답 뒤 압축 표시), 응답 중, 세션 없음 = 아님
//   ③ 기준 넘으면 /compact 를 먼저 보내고 끝난 뒤 원래 글을 보냄(원래 글은 noCompact), 압축 실패여도 원래 글은 보냄
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const WB = require(path.join(dir, 'workbench'))._WB;
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'acmp-'));
const sd = path.join(os.homedir(), '.claude', 'projects', root.replace(/[^A-Za-z0-9]/g, '-')); fs.mkdirSync(sd, { recursive: true });
const U = n => ({ input_tokens: 10, cache_read_input_tokens: n - 10, cache_creation_input_tokens: 0 });
const A = n => JSON.stringify({ type: 'assistant', entrypoint: 'sdk-cli', sessionId: 'S', message: { stop_reason: 'end_turn', usage: U(n), content: [{ type: 'text', text: 'x' }] } });
const W = (sid, lines) => fs.writeFileSync(path.join(sd, sid + '.jsonl'), lines.join('\n') + '\n');
const lim = WB.prototype.ctxLimits.call({}).lim; // 2026-12-08 기준 = ctxWindowTokens(400000) 의 autoCompactPct(90)% 또는 autoCompactTokens
const p = { root, vibeDir: path.join(root, '.vibe') };
const mk = (sid, extra) => Object.assign({ ctxLimits: WB.prototype.ctxLimits, ctxNow: WB.prototype.ctxNow, claudeSession: sid, claudeProc: null, free: true, inst: 1, posts: [], post(m) { this.posts.push(m); } }, extra || {});
(async () => {
  { const S = require(path.join(dir, 'vm-settings')); const set = S.get('autoCompactTokens'); chk('기본 기준 = 400,000 의 90% = 360000(사용자 설정 autoCompactTokens 가 있으면 그 값), 창 기준 400000', (set == null || set === '' ? lim === 360000 : lim === Number(set)) && WB.prototype.ctxLimits.call({}).win === (Number(S.get('ctxWindowTokens')) || 400000), [lim, set]); }
  { const w = mk('big'); w.posts = []; W('big', [A(lim + 5000)]); WB.prototype.ctxPost.call(w, p); const m = w.posts.find(x => x.type === 'ctxUse'); chk('원그래프 자료 ctxUse = 맥락, 기준, 압축 기준, 세션', m && m.ctx === lim + 5000 && m.win === 400000 && m.lim === lim && m.sess === 'big' && m.compacted === false, m); }
  { const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const i = src.indexOf('id="ctxPie"'); chk('원그래프 자리 = 프롬프트 / 단추 뒤, BATCH JOB(toBatch) 앞, 받는 쪽 ctxPie', i > 0 && i < src.indexOf('id="idBtn"') && src.indexOf('id="idBtn"') < src.indexOf('id="toBatch"') && src.includes("m.type==='ctxUse'){ctxPie(m)") && src.includes('function ctxPie(m)')); }
  W('big', [A(lim + 5000)]); W('small', [A(lim - 5000)]); W('comp', [A(lim + 5000), JSON.stringify({ type: 'system', subtype: 'compact_boundary' })]);
  chk('① 기준 이상 = 맥락 토큰', WB.prototype.autoCompactNeed.call(mk('big'), p) === lim + 5000);
  chk('① 기준 미만 = 0', WB.prototype.autoCompactNeed.call(mk('small'), p) === 0);
  chk('② 이미 압축 = 0', WB.prototype.autoCompactNeed.call(mk('comp'), p) === 0);
  chk('② 응답 중 = 0', WB.prototype.autoCompactNeed.call(mk('big', { claudeProc: {} }), p) === 0);
  chk('② 세션 없음, 기록 없음 = 0', WB.prototype.autoCompactNeed.call(mk(null), p) === 0 && WB.prototype.autoCompactNeed.call(mk('none'), p) === 0);
  // ③ 흐름: this.askClaudeCore 를 가짜로 바꿔 보낸 순서만 봄
  const calls = []; const w = mk('big'); w.autoCompactNeed = WB.prototype.autoCompactNeed;
  w.askClaudeCore = (pp, pr, h, hm) => { calls.push({ pr, noCompact: !!hm.noCompact, source: hm.source || '' }); return Promise.resolve({ code: 0, ok: true }); };
  const r = await WB.prototype.askClaudeCore.call(w, p, '원래 글', false, { source: 'prompt' });
  chk('③ /compact 먼저, 그다음 원래 글(noCompact)', calls.length === 2 && calls[0].pr === '/compact' && calls[0].source === 'autocompact' && calls[1].pr === '원래 글' && calls[1].noCompact && r && r.ok, calls);
  chk('③ 안내 1줄(맥락, 기준)', w.posts.some(m => m.role === 'meta' && /자동 압축 기준/.test(m.text)), w.posts);
  const calls2 = []; const w2 = mk('big'); w2.autoCompactNeed = WB.prototype.autoCompactNeed;
  w2.askClaudeCore = (pp, pr, h, hm) => { calls2.push(pr); return Promise.resolve(pr === '/compact' ? { code: 1, error: true } : { code: 0, ok: true }); };
  await WB.prototype.askClaudeCore.call(w2, p, '원래 글', false, {});
  chk('③ 압축 실패여도 원래 글은 보냄, 실패 안내', calls2.join('|') === '/compact|원래 글' && w2.posts.some(m => /압축 없이 글을 보냅니다/.test(m.text || '')), calls2);
  // ④ 명령 글은 머리글 없이 보냄(12-08 결함: 작업 모드 문단이 앞에 붙어 /compact 가 일반 글로 감)
  { const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const a = src.indexOf('  askClaudeCore(p, prompt, harness, hmeta = {}) {'); const h = src.indexOf("const sendHead = slashCmd ? '' : workModePrefix(", a); const b = h > a ? src.indexOf('writeUser(slashCmd ? String(prompt).trim() : sendHead + full)', h) : -1; /* 개선안 20261216004025_INC: 머리글을 sendHead 로 뽑아 로그에도 길이, sha8 을 적음 */ const re = /^\/[a-z][\w-]*(?:[ \t][^\n]*)?$/i;
    chk('④ askClaudeCore 안에서 명령 글은 머리글 없이 보냄', a > 0 && b > a && src.indexOf('const slashCmd = /^\\/[a-z][\\w-]*(?:[ \\t][^\\n]*)?$/i.test(String(prompt || \'\').trim()) && !atPrefix;', a) > a);
    chk('④ 명령 판정: /compact, /clear = 명령, 여러 줄 글, 경로로 시작하는 글 = 아님', re.test('/compact') && re.test('/clear') && !re.test('/compact\n다음 줄') && !re.test('/c/Projects 파일 봐줘'.replace('/c/', '/C:/')) && !re.test('일반 글')); }
  try { fs.rmSync(sd, { recursive: true, force: true }); fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); try { fs.rmSync(sd, { recursive: true, force: true }); } catch { } process.exit(1); });
