// 2026-12-03 사용자 지시 '오픈되어 있는 VMA 창은 리로드 시 리로드 이전 상태로 오픈'
//   ① vma-restore.js: 기록 모아 쓰기, 읽기, 지우기, 이름·세션 저장, 오래된 기록 정리, 복원 목록(끊긴 실행 끝 줄, 안내 줄)
//   ② workbench.js: VMA 창 post() = Console 기록, 세션·이름 저장 · 되살린 창 = 웹뷰 첫 메시지 뒤 기록, 이름, 세션 다시 보냄
//   ③ 웹뷰: 창 키를 웹뷰 상태(vmaKey)에 둠, Console 지우기 = vma:clear · VMU 창은 키 없음
//   ④ extension.js 직렬화 복원 등록, package.json 활성화 조건, VMA 창 종류 vibeManager.vma
//   사용: node test/t_vma_restore.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const vr = require(path.join(dir, 'vma-restore')); const wbm = require(path.join(dir, 'workbench'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmarest-')); const P = { root, vibeDir: path.join(root, '.vibe'), extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions' };
const fin = () => { try { fs.rmSync(root, { recursive: true, force: true }); } catch { } console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); };

(async () => {
  try {
    // ① 모듈
    const k = vr.newKey(); chk('키 = 영문 소문자, 숫자', vr.okKey(k) && !vr.okKey('../x') && !vr.okKey(''), k);
    vr.rec(P, k, { type: 'chat', role: 'user', text: '첫 요청' }); vr.rec(P, k, { type: 'chat', role: 'assistant', text: '답' });
    chk('기록 = 1초 모아 쓰기(쓰기 전 파일 없음)', !fs.existsSync(path.join(vr.dirOf(P), k + '.jsonl')));
    const r1 = vr.read(P, k); chk('읽기 = 모아 둔 것까지 2건', r1.length === 2 && r1[0].text === '첫 요청', JSON.stringify(r1));
    const l1 = vr.replayList(P, k, null);
    chk('끊긴 실행(끝 없음) = 끝 줄 + 복원 안내 줄', l1.length === 4 && l1[2].type === 'run' && l1[2].state === 'done' && l1[2].ok === false && /다시 로드로 끊김/.test(l1[2].text) && /다시 로드 전 Console 복원 2건/.test(l1[3].text), JSON.stringify(l1.slice(2)));
    vr.rec(P, k, { type: 'run', state: 'done', ok: true, text: '끝' }); const l2 = vr.replayList(P, k, null);
    chk('끝난 실행 = 끝 줄 더하지 않음', l2.length === 4 && l2[3].type === 'chat' && l2.filter(m => m.type === 'run').length === 1);
    chk('너무 긴 메시지 = 기록 안 함', vr.rec(P, k, { type: 'chat', text: 'x'.repeat(200001) }) === false);
    vr.saveMeta(P, k, { session: 's-1', title: '이름', by: 'user' }); vr.saveMeta(P, k, { session: 's-2' });
    const mt = vr.loadMeta(P, k); chk('이름·세션 저장 = 덮어쓴 칸만 바뀜', mt.session === 's-2' && mt.title === '이름' && mt.by === 'user' && mt.key === k);
    // 2026-12-10 개선안 20261204122137_INC: 창 정보 파일 쓰기가 UNKNOWN 2번 실패해도 다시 시도해 쓰고 오류 기록 안 함
    { const el = require(path.join(dir, 'orch-errlog')); const n0 = el.note; const notes = []; el.note = (...a) => { notes.push(a); };
      const w0 = fs.writeFileSync; const mf = path.join(vr.dirOf(P), k + '.json'); let fails = 0;
      fs.writeFileSync = function (f, ...a) { if (String(f).startsWith(mf) && fails < 2) { fails++; const e = new Error('UNKNOWN: unknown error, open'); e.code = 'UNKNOWN'; throw e; } return w0.call(this, f, ...a); };
      try { vr.saveMeta(P, k, { session: 's-3' }); } finally { fs.writeFileSync = w0; el.note = n0; }
      chk('창 정보 쓰기 UNKNOWN 2번 = 다시 시도해 저장, 오류 기록 없음, 임시 파일 남지 않음', fails === 2 && (vr.loadMeta(P, k) || {}).session === 's-3' && notes.length === 0 && !fs.readdirSync(vr.dirOf(P)).some(f => /\.t$/.test(f)), JSON.stringify({ fails, notes: notes.length, m: vr.loadMeta(P, k) }));
      vr.saveMeta(P, k, { session: 's-2' }); }
    vr.clear(P, k); chk('지우기 = 기록 0건, 이름·세션은 남음', vr.read(P, k).length === 0 && vr.replayList(P, k, null).length === 0 && vr.loadMeta(P, k).title === '이름');
    const old = path.join(vr.dirOf(P), 'old000.json'); fs.writeFileSync(old, '{}'); const t31 = (Date.now() - 31 * 86400000) / 1000; fs.utimesSync(old, t31, t31);
    const mid = path.join(vr.dirOf(P), 'mid000.json'); fs.writeFileSync(mid, '{}'); const t8 = (Date.now() - 8 * 86400000) / 1000; fs.utimesSync(mid, t8, t8);
    chk('30일 넘은 기록만 정리(8일 된 기록, 새 기록은 남김)', vr.prune(P) === 1 && !fs.existsSync(old) && fs.existsSync(mid) && !!vr.loadMeta(P, k));

    // ② workbench post() 기록, 되살린 창 다시 보내기
    const k2 = vr.newKey(); const fake = { vmaKey: k2, api: { paths: () => P }, claudeSession: 'S9', freeTitle: '작업', freeTitleBy: 'ai', _subMark() { } };
    const post = wbm._WB.prototype.post;
    post.call(fake, { type: 'chat', role: 'user', text: '요청 A' }); post.call(fake, { type: 'out', stream: 'be', text: 'BE 줄' }); post.call(fake, { type: 'out', stream: 'task', text: 'Task 줄' }); post.call(fake, { type: 'busy', on: true });
    post.call(fake, { type: 'session', id: 'S9' });
    const r2 = vr.read(P, k2); chk('VMA post = Console 종류만 기록(BE 로그, 상태 표시 제외)', r2.length === 2 && r2[1].text === 'Task 줄', JSON.stringify(r2));
    chk('세션 알림 = 이름·세션 저장', (vr.loadMeta(P, k2) || {}).session === 'S9' && vr.loadMeta(P, k2).title === '작업');
    const k3 = vr.newKey(); post.call({ api: { paths: () => P }, _subMark() { } }, { type: 'chat', role: 'user', text: 'VMU' }); chk('키 없는 창(VMU) = 기록 없음', !fs.existsSync(path.join(vr.dirOf(P), k3 + '.jsonl')));
    const sent = []; let onMsg = null; const panel = { webview: { onDidReceiveMessage(fn) { onMsg = fn; return { dispose() { onMsg = null; } }; }, postMessage(m) { sent.push(m); return Promise.resolve(true); } } };
    const w2 = Object.assign({}, fake, { _vmaRestore: true }); wbm._vma.vmaAttach(w2, panel);
    chk('되살린 창 = 웹뷰 준비 전에는 보내지 않음', sent.length === 0 && typeof onMsg === 'function');
    onMsg({ type: 'pq:get' }); await new Promise(r => setTimeout(r, 120));
    { const b = sent.slice(1, -3); // 2026-12-04 복원 앞뒤 알림(vma:replay on, off) = 웹뷰가 복원 중 Console 을 가리고 끝에 맨 아래로
      chk('웹뷰 첫 메시지 뒤 = 복원 시작 알림 + 기록 2건 + 끊긴 실행 끝 + 안내 + 복원 끝 알림 + 이름 + 세션', sent.length === 8 && sent[0].type === 'vma:replay' && sent[0].on === true && sent[0].n === 4 && b[0].text === '요청 A' && b[2].type === 'run' && /복원 2건/.test(b[3].text) && sent[5].type === 'vma:replay' && sent[5].on === false && sent[6].type === 'freeTitle' && sent[6].name === '작업' && sent[7].type === 'session' && sent[7].id === 'S9' && !w2._vmaRestore, JSON.stringify(sent.map(m => m.type))); }
    const sent2 = []; const w3 = Object.assign({}, fake, { vmaKey: vr.newKey(), _vmaRestore: false }); wbm._vma.vmaAttach(w3, { webview: { onDidReceiveMessage() { sent2.push('listen'); return { dispose() { } }; }, postMessage(m) { sent2.push(m); } } });
    chk('새로 연 창 = 다시 보내지 않고 이름·세션만 저장', sent2.length === 0 && !!vr.loadMeta(P, w3.vmaKey));

    // 2026-12-03 사용자 'VMA 창이 멀티로 열려 있다가 리로드 했을 때는 열려있던 모든 창들이 동일하게 열리도록'
    //   VS Code 가 창마다 복원을 부름 → 창마다 자기 키의 기록, 이름, 세션만 받음
    const multi = []; for (const [nm, ss, tx] of [['창1 작업', 'SA', '창1 요청'], ['창2 작업', 'SB', '창2 요청'], ['창3 작업', 'SC', '창3 요청']]) {
      const w = { vmaKey: vr.newKey(), api: { paths: () => P }, claudeSession: ss, freeTitle: nm, freeTitleBy: 'user', _subMark() { } };
      post.call(w, { type: 'chat', role: 'user', text: tx }); post.call(w, { type: 'run', state: 'done', ok: true, text: tx + ' 끝' }); post.call(w, { type: 'session', id: ss }); multi.push(w); }
    const got = []; for (const w of multi) { const s = []; let fn = null; const rw = { vmaKey: w.vmaKey, api: w.api, _vmaRestore: true }; const mt0 = vr.loadMeta(P, w.vmaKey); Object.assign(rw, { claudeSession: mt0.session, freeTitle: mt0.title, freeTitleBy: mt0.by });
      wbm._vma.vmaAttach(rw, { webview: { onDidReceiveMessage(f) { fn = f; return { dispose() { } }; }, postMessage(m) { s.push(m); } } }); fn({}); got.push(s); }
    await new Promise(r => setTimeout(r, 150));
    chk('VMA 창 3개 = 창마다 자기 기록, 이름, 세션만 복원', got.every((s, i) => s.filter(m => m.type === 'chat' && m.role === 'user').map(m => m.text).join() === `창${i + 1} 요청` && s.some(m => m.type === 'freeTitle' && m.name === `창${i + 1} 작업`) && s.some(m => m.type === 'session' && m.id === ['SA', 'SB', 'SC'][i]) && !s.some(m => m.type === 'run' && m.ok === false)), JSON.stringify(got.map(s => s.map(m => m.text || m.name || m.id))));
    { const s0 = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
      chk('복원 = 창마다 새 창(같은 종류 창 재사용 안 함) + 그 창의 키', /restoreFree = \(api, panel, state\) => open\(api, \{ free: true, fresh: true, panel/.test(s0) && /if \(!orch && !fresh\) \{/.test(s0)); }

    // ③ 웹뷰
    const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    const hv = wbm._html({ claudeSession: '', free: true, vmaKey: 'abc123xyz' }, P, { model: '', permissionMode: 'bypassPermissions' });
    const hu = wbm._html({ claudeSession: '' }, P, { model: '', permissionMode: 'bypassPermissions' });
    chk('VMA HTML = 창 키, VMU = 빈 키', /const VMA_KEY="abc123xyz";/.test(hv) && /const VMA_KEY="";/.test(hu));
    const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
    if (fs.existsSync(jd)) {
      const { JSDOM } = require(jd); const posted = []; let state = {};
      const dom = new JSDOM(hv, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { w.acquireVsCodeApi = () => ({ postMessage(m) { posted.push(m); }, getState() { return state; }, setState(s) { state = s; } }); w.ResizeObserver = class { observe() { } }; } });
      await new Promise(r => setTimeout(r, 300));
      chk('웹뷰 상태 = vmaKey(다시 로드 때 VS Code 가 넘김)', state.vmaKey === 'abc123xyz', JSON.stringify(state));
      posted.length = 0; dom.window.document.getElementById('clear').click(); chk('Console 지우기 = vma:clear', posted.some(m => m.type === 'vma:clear'), JSON.stringify(posted));
    } else console.log('SKIP jsdom 없음 웹뷰 항목');
    chk('호스트 vma:clear = 기록 지우기', /case 'vma:clear': if \(wb\.vmaKey\) try \{ require\('\.\/vma-restore'\)\.clear\(p, wb\.vmaKey\)/.test(src));

    // ④ 확장, 창 종류
    const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    chk('VMA 창 종류 = vibeManager.vma, 되살린 창 그대로 씀', /opts\.panel \|\| vscode\.window\.createWebviewPanel\(orch \? 'vibeManager\.orchestra' : free \? 'vibeManager\.vma' : 'vibeManager\.workbench'/.test(src));
    chk('extension.js 직렬화 복원 등록 → restoreFree, 끝낼 때 기록 쓰기', /registerWebviewPanelSerializer\('vibeManager\.vma', \{ deserializeWebviewPanel: async \(panel, state\) => \{ try \{ workbench\.restoreFree\(wbApi\(\), panel, state \|\| \{\}\)/.test(ext) && /require\('\.\/vma-restore'\)\.flushAll\(\)/.test(ext));
    chk('package.json 활성화 조건 onWebviewPanel:vibeManager.vma', (pkg.activationEvents || []).includes('onWebviewPanel:vibeManager.vma'));
    // 개선안 20261205202749_SELF(규칙 R411 같은 문제): VMO, VMW 창도 다시 로드 뒤 되살림
    chk('VMO 창 직렬화 복원 = openOrchestra 에 되살린 창 넘김, 이미 열린 VMO 창이 있으면 되살린 창 닫음', /registerWebviewPanelSerializer\('vibeManager\.orchestra', \{ deserializeWebviewPanel: async \(panel, state\) => \{ try \{ const w = workbench\.openOrchestra\(wbApi\(\), \{ panel, background: true/.test(ext) && /if \(!w \|\| w\.panel !== panel\) panel\.dispose\(\)/.test(ext));
    chk('VMW 창 직렬화 복원 = jobs.open 에 되살린 창 넘김', /registerWebviewPanelSerializer\('vibeManager\.jobs', \{ deserializeWebviewPanel: async \(panel\) => \{ try \{ require\('\.\/jobs'\)\.open\(wbApi\(\), '', panel\)/.test(ext));
    const jsrc = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
    chk('jobs.open 되살린 창 그대로 씀', /function open\(api, focusId, restored\)/.test(jsrc) && /const panel = restored \|\| vscode\.window\.createWebviewPanel\('vibeManager\.jobs'/.test(jsrc));
    chk('package.json 활성화 조건 VMO, VMW', ['onWebviewPanel:vibeManager.orchestra', 'onWebviewPanel:vibeManager.jobs'].every(k => (pkg.activationEvents || []).includes(k)));
    chk('VMO 창 1개 유지 = 열린 VMO 창 먼저 확인', /if \(orch && orchWB && orchWB\.panel\)/.test(src));
    chk('restoreFree = VMA 새 창으로 되살린 창과 저장 키 넘김', typeof wbm.restoreFree === 'function' && /restoreFree = \(api, panel, state\) => open\(api, \{ free: true, fresh: true, panel, vmaKey: state && state\.vmaKey \}\)/.test(src));
  } catch (e) { chk('실행', false, e.stack); }
  fin();
})();
