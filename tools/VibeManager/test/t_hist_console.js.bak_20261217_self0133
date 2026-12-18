// 2026-11-24 사용자: Workbench History 의 Task = 그 실행의 Console 내용(폴더 열기, 수정전/수정후는 Revision 에서만) 시험
//   사용: node test/t_hist_console.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const VS = {}; const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? VS : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const H = require(path.join(dir, 'history'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'histcon-')); const vibeDir = path.join(root, '.vibe'); const logs = path.join(vibeDir, 'logs'); fs.mkdirSync(logs, { recursive: true });
const p = { root, vibeDir, genDir: path.join(root, 'gen'), outDir: path.join(root, 'out'), pageDirOf: () => '' };
// 1) 연결된 로그
const d1 = H.begin(p, 'DMF0082', 'S1.live', 'AS-IS 실측', 'none', { source: 'menu', label: '🎥 AS-IS 실측' });
const lf = path.join(logs, '2026-11-24T18-45-24_wb2_3_live.log'); fs.writeFileSync(lf, '[실측 1] 기본 실측\n\x1b[31m[ERROR] 기본 실측 실패\x1b[0m\n');
H.addLog(d1, lf); H.addLog(d1, lf); H.finish(p, d1, 3);
const it1 = H.list(p).find(x => x.dir === d1);
chk('연결 로그 1개(중복 없음) + 끝난 뒤에는 더 붙지 않음', it1.logs.length === 1 && (H.addLog(d1, path.join(logs, 'x.log')), H.list(p).find(x => x.dir === d1).logs.length === 1));
const c1 = H.consoleLogs(p, it1); chk('Console 로그 = 연결 기록', c1.how === 'linked' && c1.files[0] === lf);
const t1 = H.tailText(lf); chk('색 코드 제거', !/\x1b/.test(t1.text) && /\[ERROR\] 기본 실측 실패/.test(t1.text));
const task = H.innerHtml(p, 'date', d1, 'all', 'task');
chk('Task 화면 = Console 내용 + Console 열기 단추, 폴더 열기 없음', /🖥 Console/.test(task) && /hist-log/.test(task) && /기본 실측 실패/.test(task) && !/폴더 열기/.test(task));
// 2026-12-16 개선안 20261213054342_SELF(R568): 이력 표시 글은 VM 머리말(첫 ' — 참고 후: ' 앞)을 걷어내고 @경로 줄은 남김. 저장 값은 그대로
{
  const HEAD = '[화면 ID 없음 · VMA] 대상 = VM(tools/VibeManager) · 룰: tools/VibeManager/rules/10_RULES_KEEP.md · 문장 규칙 안내 문구 — 참고 후: ';
  chk('bareQ = 머리말 걷어냄, @경로 줄 남김, 구분자 없으면 그대로', H.bareQ(HEAD + '고쳐줘') === '고쳐줘' && H.bareQ('@a/b.png\n' + HEAD + '첨부 보고 고쳐줘') === '@a/b.png\n첨부 보고 고쳐줘' && H.bareQ('그냥 글') === '그냥 글');
  const dp = H.begin(p, '', 'claude', (HEAD + '사람이 쓴 글').slice(0, 140), 'none', { source: 'prompt', text: HEAD + '사람이 쓴 글', win: 'vma' });
  H.finish(p, dp, 0); const ip = H.list(p).find(x => x.dir === dp);
  chk('noteOf = 프롬프트 기록은 걷어낸 원문, 저장 note 는 그대로, isVma 판정 유지', H.noteOf(ip) === '사람이 쓴 글' && /참고 후/.test(ip.note) && H.isVma(ip));
  const tp = H.innerHtml(p, 'date', dp, 'all', 'task').replace(/data-s="[^"]*"/g, ''); // 검색 문자열(data-s)은 원문 전체를 담음
  chk('이력 상세 작업 줄, 프롬프트 원문, 목록 제목 = 사람 글만(머리말 없음)', /사람이 쓴 글/.test(tp) && !/10_RULES_KEEP/.test(tp) && !/참고 후/.test(tp));
}
// 2) Revision 화면은 폴더 열기 유지(스냅샷 이력)
const d2 = H.begin(p, 'DMF0082', 'S5.pkg', 'PKG', 'none', {}); const m2 = JSON.parse(fs.readFileSync(path.join(d2, 'meta.json'), 'utf8')); m2.scope = 'pkg'; m2.end = m2.start; m2.exit = 0; m2.afterMode = 'end'; m2.changed = []; fs.writeFileSync(path.join(d2, 'meta.json'), JSON.stringify(m2));
chk('Revision 화면 = 폴더 열기 유지', /폴더 열기/.test(H.innerHtml(p, 'date', d2, 'all', 'rev')));
// 3) 예전 이력(연결 없음) = 시각으로 찾기. 단일 실행 = 시작 뒤 가장 가까운 1개, 체인 = 구간 전부
const mk = (n) => { fs.writeFileSync(path.join(logs, n), n); return n; };
const at = '2026-11-24T10:00:00+09:00';
const old = (task, start, end, exit) => { const dd = path.join(vibeDir, 'history', 'X', task + start.slice(11, 19).replace(/:/g, '')); fs.mkdirSync(dd, { recursive: true }); fs.writeFileSync(path.join(dd, 'meta.json'), JSON.stringify({ id: 'X', task, scope: 'none', start, end, exit })); return dd; };
mk('2026-11-24T10-00-00_ASIS_IIS.log'); mk('2026-11-24T10-00-01_wb1_1_a.log'); mk('2026-11-24T10-00-05_wb1_2_b.log'); mk('2026-11-24T10-00-06_claude_wb1.log');
const s1 = old('S1.a', at, '2026-11-24T10:00:05+09:00', 0); const ch = old('chain_x', at, '2026-11-24T10:00:09+09:00', 0); const cl = old('claude', '2026-11-24T10:00:06+09:00', '2026-11-24T10:00:30+09:00', 0);
const L = H.list(p); const base = f => (f || []).map(x => path.basename(x)).join(',');
chk('예전 단일 실행 = 시작 뒤 가장 가까운 자기 로그 1개(서버 로그, 다음 단계 로그 제외)', base(H.consoleLogs(p, L.find(x => x.dir === s1)).files) === '2026-11-24T10-00-01_wb1_1_a.log', base(H.consoleLogs(p, L.find(x => x.dir === s1)).files));
chk('예전 체인 = 구간 안 단계 로그 전부', H.consoleLogs(p, L.find(x => x.dir === ch)).files.length === 4);
chk('예전 AI 실행 = claude 로그', base(H.consoleLogs(p, L.find(x => x.dir === cl)).files) === '2026-11-24T10-00-06_claude_wb1.log');
// 3-1) 2026-11-30 개선안 20261130104055_SELF_2(R282): 단독 Revision 창을 열어 만든 HTML 의 초점 코드를 모의 요소로 실행
{ let msg = null; const wv = { html: '', onDidReceiveMessage: f => { msg = f; } };
  VS.ViewColumn = { One: 1 }; VS.window = { createWebviewPanel: () => ({ webview: wv, onDidDispose() { }, reveal() { } }) };
  H.open({ paths: () => p }); msg({ type: 'select', dir: d2 });
  const js = (wv.html.replace(/<script id="vmtip-js"[\s\S]*?<\/script>/, '').replace(/<script id="vmdbl-js"[\s\S]*?<\/script>/, '').match(/<script>([\s\S]*)<\/script>/) || [])[1] || ''; let syn = ''; try { new (require('vm').Script)(js); } catch (e) { syn = e.message; } chk('Revision 창 스크립트 구문', js && !syn, syn);
  const i = js.indexOf('const fKey='); const seg = i < 0 ? '' : js.slice(i);
  const mkEl = (sel, data, up) => { const e = { dataset: data, n: 0, id: '', matches: q => q === sel, closest: () => up, focus() { e.n++; } }; return e; };
  const run = (els, st, hasFocus, active) => { const ev = {}; const body = {}; const state = { v: st };
    const document = { body, activeElement: active || body, hasFocus: () => hasFocus, addEventListener: (k, f) => { ev[k] = f; }, querySelectorAll: () => els };
    new Function('vscode', 'document', 'window', 'SEL', seg)({ getState: () => state.v, setState: v => { state.v = v; } }, document, { addEventListener: (k, f) => { ev['w_' + k] = f; } }, d2); return { ev, state }; };
  const mk6 = () => { const a = mkEl('.it', { dir: d1 }), b = mkEl('.it', { dir: d2 }); return [a, b, mkEl('a.wb', { wb: 'DMF0082' }, b), mkEl('.f', { file: 'db/x.sql' }), mkEl('.live', { file: 'db/x.sql' }), mkEl('.tabs button[data-m]', { m: 'date' })]; };
  const back = []; let keep = true;
  for (let k = 0; seg && k < 6; k++) { const r = run(mk6(), { q: 'a', lw: 300, collapsed: false }, true); r.ev.focusin({ target: mk6()[k] }); const s = r.state.v; keep = keep && s.q === 'a' && s.lw === 300 && s.collapsed === false; const n = mk6(); run(n, s, true); back.push(n.map(x => x.n).join('')); }
  chk('R282 다시 그린 뒤 같은 행, 링크, 파일, 단추 1곳에만 초점', back.join() === '100000,010000,001000,000100,000010,000001', back.join());
  chk('R282 setState 의 q, lw, collapsed 유지', !!seg && keep);
  if (seg) { const n = mk6(); const r = run(n, { focus: 'it|' + d2 }, false); const n0 = n[1].n; r.ev.w_focus(); chk('R282 창에 초점이 없으면 초점이 돌아올 때 되돌림', n0 === 0 && n[1].n === 1);
    const n2 = mk6(); run(n2, { focus: 'it|' + d2 }, true, {}); chk('R282 다른 요소에 초점이 있으면 옮기지 않음', n2.every(x => x.n === 0)); }
}
// 3-2) 2026-12-02 개선안 20261130173531_SELF(R311): 진행 중 행 경과, 목록 위치
{ const g = H.begin(p, 'DMF0082', 'S1.run', 'x', 'none', { label: '도는 실행' }); const cut = old('chain_cut', '2026-11-24T09:00:00+09:00', null, null);
  const rowOf = (h, d) => (h.split('<div class="hit').find(x => x.slice(0, x.indexOf('>')).includes(`data-dir="${d}"`)) || '').split('</div>')[0]; // 행 뒤(끼워 넣은 코드) 제외
  const cutRow = () => rowOf(H.innerHtml(p, 'date', '', 'all', 'task'), cut);
  const h = H.innerHtml(p, 'date', g, 'all', 'task');
  chk('R311 도는 행 = 경과(data-t0)와 data-live', /data-live="1"/.test(rowOf(h, g)) && /class="el" data-t0="\d+"/.test(rowOf(h, g)) && /\(진행중, 경과/.test(h));
  chk('R311 끊긴 행 = 미종료, 경과 없음', /미종료/.test(cutRow()) && !/data-t0|data-live/.test(cutRow()));
  const pd = path.join(vibeDir, 'orch', 'chain_progress'); fs.mkdirSync(pd, { recursive: true }); const pf = path.join(pd, 'X_1.json'); const rec = { runId: 'X_1', screen: 'X', job: '', startedAt: '2026-11-24T09:00:00+09:00', ownerPid: process.ppid };
  fs.writeFileSync(pf, JSON.stringify(rec)); chk('R311 다른 창이 돌리는 체인 = 경과', /data-live/.test(cutRow()) && /data-t0/.test(cutRow()));
  fs.writeFileSync(pf, JSON.stringify(Object.assign({ interruptedAt: 'x' }, rec))); chk('R311 끊김 기록(interruptedAt) = 경과 없음', !/data-live|data-t0/.test(cutRow()));
  fs.writeFileSync(pf, JSON.stringify(Object.assign({}, rec, { ownerPid: 99999999 }))); chk('R311 주인 프로세스 없음 = 경과 없음', !/data-live|data-t0/.test(cutRow())); fs.unlinkSync(pf);
  H.finish(p, g, 0); chk('R311 끝난 행 = 경과 멈춤', !/data-live|data-t0/.test(rowOf(H.innerHtml(p, 'date', '', 'all', 'task'), g)));
  // 단독 Revision 창: 도는 스냅샷 이력의 경과와 1초 갱신 코드
  { const wv = { html: '' }; let msg = null; VS.window = { createWebviewPanel: () => ({ webview: Object.assign(wv, { onDidReceiveMessage: f => { msg = f; } }), onDidDispose() { }, reveal() { } }) };
    const g2 = H.begin(p, 'DMF0082', 'S5.pkg', 'x', 'pkg', {}); const src = fs.readFileSync(path.join(dir, 'history.js'), 'utf8');
    delete require.cache[require.resolve(path.join(dir, 'history'))]; const H2 = require(path.join(dir, 'history')); const g3 = H2.begin(p, 'DMF0082', 'S5.pkg', 'y', 'pkg', {}); H2.open({ paths: () => p });
    const rw = d => wv.html.split('<div class="it').find(x => x.slice(0, x.indexOf('>')).includes(`data-dir="${d}"`)) || '';
    chk('R311 Revision 창 도는 행 = 경과, 창을 다시 로드하기 전 행 = 미종료', /data-live/.test(rw(g3)) && /data-t0/.test(rw(g3)) && /미종료/.test(rw(g2)) && !/data-t0/.test(rw(g2)) && !!msg);
    const js = (wv.html.replace(/<script id="vmtip-js"[\s\S]*?<\/script>/, '').replace(/<script id="vmdbl-js"[\s\S]*?<\/script>/, '').match(/<script>([\s\S]*)<\/script>/) || [])[1] || ''; let syn = ''; try { new (require('vm').Script)(js); } catch (e) { syn = e.message; } chk('R311 Revision 창 스크립트 구문, 1초 갱신', js && !syn && js.includes('setInterval(histTick,1000)') && src.length > 0, syn);
    { const r = rw(g3); const css = wv.html; // R572: 줄 단추(↗, 현재와) = 줄 오른쪽 끝 같은 자리, 긴 글은 말줄임
      chk('R572 Revision 창 이력 줄 = 글 상자(.lt) 뒤 ↗ 를 같은 flex 줄(.hl) 끝에 둠', /<div class="hl"><span class="lt" title="[^"]*">[\s\S]*<\/span><a class="wb"[^>]*>↗<\/a><\/div>/.test(r) && /\.it \.hl\{display:flex/.test(css) && /\.it \.lt\{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap\}/.test(css) && /\.it \.hl \.wb\{flex:none;margin-left:auto\}/.test(css), r.slice(0, 200));
      chk('R572 Revision 창 변경 파일 줄 = 파일 이름 말줄임(title 전체 경로), 현재와 단추 오른쪽 끝', /<span class="fn" title="\$\{esc\(c\.file\)\}">/.test(src) && /\.f\{[^}]*display:flex/.test(css) && /\.f \.fn\{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap\}/.test(css) && /\.f \.live\{flex:none;margin-left:auto\}/.test(css)); }
    H2.finish(p, g3, 0); H.finish(p, g2, 0); }
  // Workbench 조각에 끼워 넣은 코드(onerror)를 모의 요소로 실행
  const code = ((h.match(/onerror="([^"]*)"/) || [])[1] || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  const el = { dataset: { t0: String(Date.now() - 65000) }, textContent: '' }; const ticks = []; const win = {};
  const draw = (dirs, o) => { const L = Object.assign({ isConnected: true, clientHeight: 100, scrollTop: 0, on: null, addEventListener: (k, f) => { L.on = f; }, getBoundingClientRect: () => ({ top: 0, bottom: 100 }) }, o);
    const rows = dirs.map(([d, y, hid]) => ({ dataset: { dir: d }, getClientRects: () => (hid ? [] : [1]), getBoundingClientRect: () => ({ top: y - L.scrollTop, bottom: y + 20 - L.scrollTop }) })); L.querySelectorAll = () => rows;
    const img = { dataset: { k: 'task|date|all' }, closest: () => ({ querySelector: () => L }) };
    new Function('window', 'document', 'setInterval', 'clearInterval', code).call(img, win, { querySelectorAll: () => [el] }, (x, ms) => { ticks.push([x, ms]); return ticks.length; }, () => { }); return L; };
  let L2 = draw([['a', 500]]); chk('R311 새 진행 중 행 = 보이게 옮김', L2.scrollTop === 420, L2.scrollTop);
  chk('R311 1초 갱신 타이머 1개', ticks.length === 1 && ticks[0][1] === 1000); ticks[0][0](); chk('R311 경과 글 갱신', el.textContent === '1분 5초', el.textContent);
  L2.scrollTop = 37; L2.on(); L2 = draw([['a', 500]]); chk('R311 같은 행만 있으면 scrollTop 복원, 타이머 그대로', L2.scrollTop === 37 && ticks.length === 1, L2.scrollTop);
  L2 = draw([]); chk('R311 행이 끝나도 scrollTop 복원', L2.scrollTop === 37); L2 = draw([['h', 900, true]]); chk('R311 걸러져 숨은 행으로는 옮기지 않음', L2.scrollTop === 37);
  L2 = draw([['b', 5]]); chk('R311 위쪽 새 행으로 옮김', L2.scrollTop === 5, L2.scrollTop);
  L2 = draw([['c', 300]], { clientHeight: 0 }); const n0 = L2.scrollTop; L2.clientHeight = 100; ticks[ticks.length - 1][0](); chk('R311 숨은 탭 = 보일 때 옮김', n0 === 0 && L2.scrollTop === 220, L2.scrollTop);
}
// 4) workbench 연결(소스 확인)
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('workbench: spawnStream 이 로그를 실행, 체인 이력에 연결', /for \(const hd of \[opts && opts\.hist, this\._chainHist\]\) if \(hd\) history\.addLog\(hd, logF\)/.test(wb) && /hist: hdir \}, 'task', task\.title\)/.test(wb));
chk('workbench: AI 실행 로그 연결 + Console 열기 처리(.vibe/logs 안만)', /for \(const hd of \[hdir, this\._chainHist\]\) if \(hd\) history\.addLog\(hd, logF\)/.test(wb) && /case 'history:openLog'/.test(wb) && /startsWith\(logs\.toLowerCase\(\) \+ path\.sep\)/.test(wb));
// 5) 2026-11-24 20:2x 사용자: Console 클릭 = Console 에 보였던 내용 그대로(머리 줄, 원문 줄, 종료 줄)
const rp = H.replayLines(p, it1, lf);
chk('다시 보기 = ▶ 이름(cmd) + 원문 줄 + ■ 종료 exit 3(bad)', rp[0].cls === 'cmd' && /▶ 🎥 AS-IS 실측/.test(rp[0].text) && rp.some(x => /\[ERROR\] 기본 실측 실패/.test(x.text) && !/\x1b/.test(x.text)) && /■ 종료 exit 3/.test(rp[rp.length - 1].text) && rp[rp.length - 1].cls === 'bad', JSON.stringify(rp.slice(-1)));
const aLine = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: '확인함' }, { type: 'tool_use', id: 'tu1', name: 'Bash', input: { command: 'ls' } }, { type: 'tool_use', id: 'tu2', name: 'Read', input: { file_path: path.join(root, 'src', 'a.js') } }] } });
const uLine = JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'tu1', content: 'a\nb\nc\nd\ne\n' }] } });
const rLine = JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'tu2', content: 'x' }] }, tool_use_result: { file: { numLines: 30 } } });
const cf = path.join(logs, '2026-11-24T11-00-00_claude_wb1.log'); fs.writeFileSync(cf, '$ claude -p\n--- prompt ---\n고쳐줘\n--- output ---\n' + [aLine, uLine, rLine, JSON.stringify({ type: 'result', subtype: 'success', duration_ms: 5000, num_turns: 2 })].join('\n') + '\n');
const rc = H.replayLines(p, { label: 'AI', exit: 0 }, cf);
chk('AI 실행 다시 보기 = 프롬프트, 답변, 도구 호출, 결과 줄', rc.some(x => /^> 고쳐줘/.test(x.text)) && rc.some(x => /^● 확인함/.test(x.text)) && rc.some(x => /^● Bash\(ls\)/.test(x.text)) && rc.some(x => /■ 완료 · 5초 · 2턴/.test(x.text)), JSON.stringify(rc.map(x => x.text)));
// 2026-12-10 개선안 20261204092415_SELF(R402): Claude Code 화면 양식(● 도구(대상), ⎿ 결과) + 원문 줄 전달
chk('R402 이모지 머리(🤖, 🔧, ↳) 없음', !rc.some(x => /🤖|🔧|↳/.test(x.text)));
chk('R402 파일 도구 = 프로젝트 기준 경로', rc.some(x => x.text === '● Read(src/a.js)\n' && x.kind === 'tool' && x.id === 'tu2'));
chk('R402 결과 = ⎿ 앞 3줄 + 남은 줄 수', rc.some(x => x.kind === 'result' && x.id === 'tu1' && x.text === '  ⎿  a\n     b\n     c\n     … +2 lines\n'), JSON.stringify(rc.filter(x => x.kind === 'result')));
chk('R402 구조화 결과 = Read N lines', rc.some(x => x.kind === 'result' && x.text === '  ⎿  Read 30 lines\n'));
chk('R402 원문 stream-json 줄 전달(raw)', rc.some(x => x.raw === aLine) && rc.some(x => x.raw === uLine) && rc.some(x => x.raw === rLine));
chk('R402 결과 없음 = (No content), 오류 = 원문 앞줄', H.ccOut('', null, false) === '  ⎿  (No content)\n' && H.ccOut('boom', { file: { numLines: 1 } }, true) === '  ⎿  boom\n');
chk('R402 Edit 구조화 결과 = 더한 줄, 지운 줄', H.ccOut('', { structuredPatch: [{ lines: [' a', '-b', '+c', '+d'] }] }, false) === '  ⎿  Updated · 2 additions, 1 removals\n');
chk('R402 Grep 머리 = 패턴, 경로', H.ccHead('Grep', { pattern: 'x', path: path.join(root, 'tools') }, root) === 'Grep(pattern: "x", path: "tools")');
chk('workbench: Console 단추 = history:replay → Log 탭 다시 보기(rplog)', /type:'history:replay'/.test(wb) && /case 'history:replay'/.test(wb) && /id="rplog"/.test(wb) && /m\.type==='replay'/.test(wb));
// 6) 2026-11-24 사용자: Console 창에 나왔던 결과 그대로 = 표시 메시지 녹화, 재생
(async () => {
  const d3 = H.begin(p, 'DMF0082', 'S1.x', 'x', 'none', { source: 'menu', label: '녹화 시험' }); H.recStart(d3);
  const sent = [{ type: 'out', stream: 'task', text: '▶ 시작\n', cls: 'cmd' }, { type: 'chat', role: 'assistant', text: '답변' }, { type: 'fb', state: 'step', no: 1 }, { type: 'out', stream: 'task', text: '■ 종료 exit 0\n', cls: 'ok' }];
  for (const m of sent) H.recAdd(d3, m);
  H.finish(p, d3, 0); H.recAdd(d3, { type: 'run', state: 'done', text: '끝' }); // 끝 뒤 1.5초 안 마지막 표시도 담음
  await new Promise(r => setTimeout(r, 1800));
  const got = H.recRead(d3);
  chk('녹화 = 보낸 표시 메시지 그대로(순서, 색 구분, 끝 표시 포함)', got.length === 5 && JSON.stringify(got.slice(0, 4)) === JSON.stringify(sent) && got[4].type === 'run', JSON.stringify(got));
  chk('녹화 닫힘 뒤 추가 = false(대상에서 빠짐)', H.recAdd(d3, { type: 'out', text: 'x' }) === false);
  chk('Task 화면 = Console 다시 보기 단추(녹화 있을 때)', /hist-rec/.test(H.innerHtml(p, 'date', d3, 'all', 'task')) && H.hasRec(d3));
  chk('녹화 없는 이력 = 안내 + 로그 다시 보기', /Console 녹화가 없습니다/.test(H.innerHtml(p, 'date', d1, 'all', 'task')));
  const wb2 = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('workbench: post 가 녹화 대상 메시지를 녹화(be/fe 서버 로그 제외), 실행 3곳 녹화 시작', /REC_TYPES\.has\(m\.type\) && !\(m\.type === 'out' && \(m\.stream === 'be' \|\| m\.stream === 'fe'\)\)/.test(wb2) && (wb2.match(/this\.recBegin\(/g) || []).length === 3);
  chk('workbench: 재생 창 = 같은 Workbench 화면, 입력 칸 숨김, history:console', /function openConsoleReplay/.test(wb2) && /#pbox\{display:none!important\}/.test(wb2) && /case 'history:console'/.test(wb2) && /type:'history:console'/.test(wb2));
  chk('AI 실행 로그 파일 이름 = 파일 이름 문자만(VMW 실행기 이름 J…:화면 의 콜론 = NTFS 숨은 스트림, 2026-11-25)', wb2.includes("_claude_wb${String(this.inst).replace(/[^" + String.fromCharCode(92) + "w.-]/g, '_')}.log"));
  // 7) 2026-12-14 개선안 20261210040944_SELF: 다시 보기 = Console 카드(IN/OUT, 줄 수). 원문 없는 줄은 글 그대로
  const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
  Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
  const wbm = require(path.join(dir, 'workbench'));
  const tl = (id, name, input, par) => JSON.stringify({ type: 'assistant', parent_tool_use_id: par || null, message: { content: [{ type: 'tool_use', id, name, input }] } });
  const ul = (id, content, par, err) => JSON.stringify({ type: 'user', parent_tool_use_id: par || null, message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: !!err }] } });
  fs.appendFileSync(cf, [tl('tu3', 'Bash', { command: 'big' }), ul('tu3', 'z'.repeat(21000)), tl('ag', 'Agent', { description: '조사', prompt: 'p' }), tl('s1', 'Grep', { pattern: 'q' }, 'ag'), ul('s1', 'k', 'ag'), tl('o1', 'Grep', { pattern: 'orphan' }, 'none'), tl('e1', 'Bash', { command: 'bad' }), ul('e1', 'boom', '', true)].join('\n') + '\n');
  const cl = wbm._replayCards(H.replayLines(p, { label: 'AI', exit: 0 }, cf), root, true); const by = (id, k) => cl.find(x => x.id === id && x.kind === k);
  chk('다시 보기 카드: 호스트 = cc, x, 짝 id, raw 는 보내지 않음', by('tu1', 'tool').chat.cc.in === 'ls' && by('tu1', 'result').chat.text === 'a\nb\nc\nd\ne\n' && by('tu2', 'tool').chat.cc.rel === 'src/a.js' && by('tu2', 'result').chat.x.lines === 30 && !cl.some(x => 'raw' in x));
  chk('다시 보기 카드: 2만 자 넘는 줄, 일반 로그, JSON 아닌 raw = 글만', !by('tu3', 'result').chat && !wbm._replayCards(rp, root, true).some(x => x.chat) && !wbm._replayCards([{ text: 'x', id: 'a', kind: 'tool', raw: '{' }], root)[0].chat);
  const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
  if (!fs.existsSync(jd)) console.log('SKIP jsdom 없음(nscm-fe/node_modules/jsdom) 다시 보기 카드 웹뷰 항목');
  else for (const free of [true, false]) {
    const { JSDOM } = require(jd); const nm = free ? 'VMA' : 'VMU';
    const html = wbm._html({ claudeSession: '', free }, { root, vibeDir, extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'default' }, { model: '', permissionMode: 'default' });
    const open = async (h, saved) => {
      const dom = new JSDOM(h, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { w.acquireVsCodeApi = () => ({ postMessage() { }, getState() { return saved || {}; }, setState() { } }); w.ResizeObserver = class { observe() { } }; } });
      await new Promise(r => setTimeout(r, 100));
      return { d: dom.window.document, send: lines => dom.window.dispatchEvent(new dom.window.MessageEvent('message', { data: { type: 'replay', title: 't', lines } })) };
    };
    const { d, send } = await open(html); const live = d.querySelectorAll('#chat .cci').length;
    // 8) 2026-12-14 개선안 20261205202757_SELF(R421): 보이는 Log 하위 탭이 1개면 탭 줄 숨김, 다시 보기가 열리면 보임
    const ltl = d.querySelector('#logs .ltl'); const shown = id => d.defaultView.getComputedStyle(d.getElementById(id)).display !== 'none';
    chk(nm + ' R421 Log 하위 탭 1개 = 탭 줄 숨김, 최신, 지우기 단추 보임', d.defaultView.getComputedStyle(ltl).display === 'none' && shown('logLatest') && shown('logClear'));
    send(cl); chk(nm + ' R421 다시 보기 열림 = 탭 줄 보임', d.defaultView.getComputedStyle(ltl).display !== 'none');
    if (!free) {
      chk('VMU R421 다시 보기 칸 선택', shown('rplog') && !shown('log')); d.querySelector('#logs .ltb[data-lp="log"]').click(); chk('VMU R421 Task Log 로 돌아가도 탭 줄 유지', shown('log') && !shown('rplog') && !ltl.hidden);
      const s = await open(html, { logTab: 'rplog' }); const v = id => s.d.getElementById(id).style.display !== 'none'; chk('VMU R421 저장된 다시 보기 탭이 숨은 상태 = Task Log 표시', v('log') && !v('rplog') && s.d.querySelector('#logs .ltl').hidden);
    }
    const box = d.getElementById('rplog'); const card = n => [...box.querySelectorAll('.cci.tl')].filter(x => x.dataset.n === n); const b = card('Bash'); const spans = [...box.querySelectorAll('.cct>span')].map(x => x.textContent);
    chk(nm + ' 다시 보기 = Bash 카드 IN/OUT', b.length === 3 && [...b[0].querySelectorAll('.ccl')].map(x => x.textContent).join() === 'IN,OUT' && b[0].querySelector('.ccv').textContent === 'ls' && b[0].classList.contains('ok') && !spans.some(x => /^● Bash\(ls\)/.test(x)), box.textContent.slice(0, 400));
    if (b.length !== 3) continue;
    chk(nm + ' 다시 보기 = Read 카드 파일 링크, Read 30 lines', card('Read').length === 1 && card('Read')[0].querySelector('a.ccf').textContent === 'src/a.js' && /Read 30 lines/.test(card('Read')[0].textContent));
    chk(nm + ' 다시 보기 = 2만 자 넘는 결과는 글, 카드는 끝 표시', spans.some(x => /⎿ {2}zzz/.test(x)) && b[1].classList.contains('ok') && !box.querySelector('.run'));
    chk(nm + ' 다시 보기 = 오류 카드 빨강, 하위 도구는 Agent 안, 부모 없는 도구는 글', b[2].classList.contains('bad') && !!card('Agent')[0].querySelector('.ccsr.ok') && spans.some(x => /orphan/.test(x)));
    chk(nm + ' 다시 보기 = 프롬프트, 답변, 종료 줄 글 유지, 실행 중 Console 그대로', spans.some(x => /^> 고쳐줘/.test(x)) && spans.some(x => /^● 확인함/.test(x)) && /■ 종료 exit 0/.test(spans[spans.length - 1]) && d.querySelectorAll('#chat .cci').length === live);
    send(wbm._replayCards(rp, root, true)); chk(nm + ' 다시 보기 = 일반 로그는 종전 글 줄', !box.querySelector('.cct') && box.querySelectorAll('span').length === rp.length && box.textContent === rp.map(x => x.text).join(''));
    if (free) { const o = await open(html.replace('const CCV=true;', 'const CCV=false;')); o.send(cl); const x = o.d.getElementById('rplog'); chk('consoleStyle board 다시 보기 = 종전 글 줄', !x.querySelector('.cci') && x.textContent === cl.map(y => y.text).join('')); }
  }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();

