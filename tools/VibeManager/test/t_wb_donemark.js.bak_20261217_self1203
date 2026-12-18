// 2026-12-03 사용자 지시
//   'VMA 에 프롬프트 입력 후 작업 완료 시점에 FOCUS 가 다른 곳에 있으면 TABPAGE 명칭에 종료 표시'
//   ① 끝날 때 VMA 탭이 활성 아님 = 탭 이름 앞 '✔ ' · ② VS Code 창 포커스 없음 = 표시 · ③ 활성 + 포커스 = 표시 안 함
//   ④ VMU 창도 같은 표시(2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이'), 화면 ID 이름 앞에 붙음 · ⑤ 그 탭을 다시 보면 지움 · ⑥ 실행 끝(finish)과 탭 활성 이벤트에 연결됨
//   'VMA 의 HISTORY 는 VMA 목록만 · HISTORY 안 TASK 탭 명칭 삭제(단일 항목)'
//   ⑦ meta.win = vma 또는 옛 기록 머리말 '[화면 ID 없음 · VMA]' 만 VMA 목록 · VMU 는 전체 · ⑧ VMA 창 History 탭 줄 숨김, VMU 는 그대로
//   ⑨ VMA 실행 이력 기록에 win 남김 · 목록 갱신 경로 전부가 창 종류를 넘김
//   사용: node test/t_wb_donemark.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const winState = { focused: true }; let focusCb = null;
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({ state: winState, onDidChangeWindowState: f => { focusCb = f; return { dispose() { } }; } }, { get: (o, kk) => kk in o ? o[kk] : () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wbm = require(path.join(dir, 'workbench'));
const { doneMark, doneClear, DONE_MARK, panels } = wbm._done; void DONE_MARK;
const IB = { light: 'mono', dark: 'color' }, ID = { light: 'done', dark: 'done' }; // 2026-12-04 완료 표시 = 탭 로고(깜빡이는 초록 로고)
const mk = (free, inst, active) => ({ free, inst, freeTitle: '', getState: () => ({}), icons: { base: IB, done: ID }, panel: { active, title: '', iconPath: IB }, post() { } });
const on = w => w.panel.iconPath === ID && !w.panel.title.startsWith('✔'); const off = w => w.panel.iconPath === IB;
const a = mk(true, 1, false), u = mk(false, 2, false);
panels.add(a); panels.add(u);
winState.focused = true;
chk('① 활성 아닌 VMA 탭 = 표시', doneMark(a) === true && on(a), a.panel.title);
chk('⑤ 다시 보면 지움(원래 로고)', doneClear(a) === true && off(a), a.panel.title);
a.panel.active = true; winState.focused = false;
chk('② 활성이어도 VS Code 창 포커스 없음 = 표시', doneMark(a) === true && on(a)); doneClear(a);
winState.focused = true;
chk('③ 활성 + 포커스여도 결과 나오면 표시(2026-12-04 사용자 지시)', doneMark(a) === true && on(a)); doneClear(a);
u.titleId = 'SSP0046'; chk('④ VMU 창 = 같은 표시(로고), 이름은 VMU-SSP0046 그대로, 지우면 원래 로고', doneMark(u) === true && on(u) && u.panel.title === 'VMU-SSP0046' && doneClear(u) === true && off(u) && u.panel.title === 'VMU-SSP0046', u.panel.title);
{ const svg = fs.readFileSync(path.join(dir, 'media', 'vibe-done.svg'), 'utf8'); chk('⑩ 완료 로고 = 원래 로고 + 진한 회색, 검정 바탕 깜빡임(초록, 보라 아님), 이름 앞 체크 없음', DONE_MARK === '' && /<animate attributeName="opacity"[^>]*repeatCount="indefinite"/.test(svg) && svg.includes('#141414') && !svg.includes('#16A34A') && !svg.includes('#7C3AED') && svg.includes('M31 34 L58 86')); }
panels.delete(a); panels.delete(u);
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('⑥ 실행 끝에 doneMark · 탭 활성에 doneClear · 창 포커스 감시 · 다음 프롬프트 시작에 doneClear', /this\.post\(\{ type: 'run', state: 'done', ok, text \}\); doneMark\(this\); \};/.test(src)
  && /if \(e\.webviewPanel\.active && vscode\.window\.state\.focused\) doneClear\(wb\);/.test(src) && /doneFocusWatch\(\);/.test(src)
  && /this\.claudeProc = child; this\.post\(\{ type: 'claude', state: 'start' \}\); this\.updateBusy\(\); doneClear\(this\);/.test(src));
// ⑪ 개선안 20261205202756_SELF(R419): VMO 창 = 에이전트 입력창 작업 끝에 같은 완료 표시
{ const { orchDoneMark, doneFocusWatch, setOrch } = wbm._done; const o = mk(false, 0, false); o.orch = true; o.panel.title = 'VMO'; setOrch(o);
  chk('⑪ VMO 탭 활성 아님 + 입력창 작업 끝 = 표시, 이름 그대로', orchDoneMark(o, { kind: 'end', ok: true }) === true && on(o) && o.panel.title === 'VMO');
  chk('⑪ 다시 보면 지움', doneClear(o) === true && off(o) && o.panel.title === 'VMO');
  chk('⑪ 사건 조치 끝(id 있음), 끝 아닌 알림 = 표시 안 함', orchDoneMark(o, { kind: 'end', id: 'X' }) === false && orchDoneMark(o, { kind: 'note' }) === false && off(o));
  o.panel.active = true; chk('⑪ VMO 탭 활성이어도 표시(R419 포커스와 관계없이)', orchDoneMark(o, { kind: 'end', ok: true }) === true && on(o) && o.panel.title === 'VMO');
  chk('⑪ 다음 프롬프트(orch:agentAsk)에 지움, 원래 로고', /case 'orch:agentAsk': doneClear\(wb\);/.test(src) && doneClear(o) === true && off(o) && o.panel.title === 'VMO');
  o.panel.active = false; orchDoneMark(o, { kind: 'end', ok: true }); o.panel.active = true; focusCb = null; doneFocusWatch();
  if (focusCb) focusCb({ focused: true }); chk('⑪ VS Code 창 초점이 돌아오면 지움', !!focusCb && off(o)); setOrch(null);
  chk('⑪ 연결 = 에이전트 알림 구독, VMO 창에도 완료 로고', src.includes('wb.post(m); orchDoneMark(wb, m);') && /\n  \{ const iconDone = /.test(src)); }
// HISTORY
const hist = require(path.join(dir, 'history'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmahist-')); const vibeDir = path.join(root, '.vibe');
const p = { root, vibeDir, extDir: dir };
const mkh = (id, note, win) => { const d = hist.begin(p, id, 'claude', note, 'none', { source: 'prompt', text: note, win }); hist.finish(p, d, 0, 'end'); return d; };
mkh('', '[화면 ID 없음 · VMA] 옛 VMA 기록 AAA', '');
mkh('', '새 VMA 기록 BBB', 'vma');
mkh('', 'VMU 화면 ID 없음 CCC', 'vmu');
mkh('SSP0046', 'VMU 화면 기록 DDD', 'vmu');
mkh('', '옛 화면 ID 없음 기록 EEE', '');
const hv = hist.innerHtml(p, 'date', '', 'all', 'task', 'vma'), hu = hist.innerHtml(p, 'date', '', 'all', 'task', '');
const has = (h, k) => h.includes(k);
chk('⑦ VMA 목록 = 새 VMA, 옛 VMA 머리말 기록만', has(hv, 'AAA') && has(hv, 'BBB') && !has(hv, 'CCC') && !has(hv, 'DDD') && !has(hv, 'EEE'));
chk('⑦ VMU 목록 = 전체(종전 그대로)', ['AAA', 'BBB', 'CCC', 'DDD', 'EEE'].every(k => has(hu, k)));
chk('⑦ isVma 판정', hist.isVma({ win: 'vma' }) && hist.isVma({ note: '[화면 ID 없음 · VMA] x' }) && !hist.isVma({ win: 'vmu', note: '[화면 ID 없음 · VMA] x' }) && !hist.isVma({ note: 'x' }));
const P = { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }; const S = { model: '', permissionMode: 'bypassPermissions' };
const hvh = wbm._html({ claudeSession: '', free: true }, P, S), huh = wbm._html({ claudeSession: '' }, P, S);
chk('⑧ VMA History 탭 줄 숨김', /<span class="ltl" role="tablist" style="display:none"><button class="ltb on" role="tab" data-hp="hist" hidden>/.test(hvh));
chk('⑧ VMU History 탭 줄 그대로', /<span class="ltl" role="tablist"><button class="ltb on" role="tab" data-hp="hist">/.test(huh));
const calls = src.match(/history\.innerHtml\([^)]*\)/g) || [];
const noWin = calls.filter(c => !/'vma'|\? 'vma' : ''/.test(c) && !/'all', '(rev|task)'\)$/.test(c));
chk('⑨ 목록 갱신 경로 = 창 종류 넘김(미러 전체 목록 2곳 제외)', calls.length >= 9 && noWin.length === 0, `${calls.length}곳 · 빠짐 ${JSON.stringify(noWin)}`);
chk('⑨ 이력 기록 3곳 win', (src.match(/history\.begin\([^\n]*win: this\.free \? 'vma' : 'vmu'/g) || []).length === 3);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
