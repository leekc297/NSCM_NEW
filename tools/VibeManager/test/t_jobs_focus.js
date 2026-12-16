// VMW 창이 재개·시작된 작업을 보이게(2026-11-20 사용자 지적 '다시 로드 후 작업 재개 시 WORKBENCH 에서는 재개 되는데 VMW 에 재개된 작업이 보이지 않습니다')
//   · 창을 열 때: 실행 중 작업 → 없으면 재개 가능 중단 작업
//   · job-runner 'start' 알림: 목록 갱신 · 보던 작업이 실행 중이 아니면 시작된 작업으로 바꿈
//   · open(api, 작업 ID): 열린 VMW 창이 있으면 새 창 없이 그 창을 그 작업으로
//   사용: node test/t_jobs_focus.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let created = 0; const panelsMade = [];
const mkPanel = () => { const pn = { posts: [], revealed: 0, recv: null, disp: null, webview: { html: '', asWebviewUri: u => u, cspSource: '', postMessage: m => { pn.posts.push(m); return Promise.resolve(true); }, onDidReceiveMessage: fn => { pn.recv = fn; return { dispose() { } }; } }, reveal: () => { pn.revealed++; }, onDidDispose: fn => { pn.disp = fn; return { dispose() { } }; } }; return pn; };
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: (t2, k2) => k2 === 'createWebviewPanel' ? () => { created++; const pn = mkPanel(); panelsMade.push(pn); return pn; } : () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve() };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'ViewColumn') return { Active: 1, Beside: 2 };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
// 가짜 job-runner: 작업 목록과 알림만
const JOBS = { J3: { id: 'J3', status: 'idle' }, J2: { id: 'J2', status: 'running' }, J1: { id: 'J1', status: 'interrupted', resumable: true } };
const listeners = new Set();
const fakeJr = { init() { }, list: () => ['J3', 'J2', 'J1'].map(id => ({ id, status: JOBS[id].status })), get: id => (JOBS[id] ? Object.assign({ screens: [] }, JOBS[id]) : null),
  on: fn => { listeners.add(fn); return () => listeners.delete(fn); }, batchItems: () => [], loadCfg: () => ({}), screenRules: () => new Map(), openUnits: () => [], activeUnits: () => new Map(), start: () => true };
const emit = (id, kind, data) => { for (const fn of listeners) fn(id, kind, data); };
const orig = Module._load; Module._load = function (r, parent, ...a) { if (r === 'vscode') return vs; if (/job-runner$/.test(r) && parent && /jobs\.js$/.test(parent.filename || '')) return fakeJr; return orig.call(this, r, parent, ...a); };
const J = require(path.join(dir, 'jobs'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const api = { paths: () => ({ root: 'C:/x', vibeDir: 'C:/x/.vibe', extDir: dir, language: 'ko' }), ctx: { workspaceState: { get: () => '', update: () => { } }, extensionPath: dir } };
const lastJob = pn => { const m = pn.posts.filter(x => x.type === 'job').pop(); return m && m.job ? m.job.id : null; };
(async () => {
  J.open(api); const A = panelsMade[0];
  try { await A.recv({ type: 'ready' }); } catch (e) { /* init 의 화면 목록 등은 가짜 경로라 실패해도 됨 */ }
  // 2026-11-30: 창이 예외를 오류 알림(note)으로 바꿔 위 catch 에 오지 않음 → 알림으로 확인. 가짜가 아닌 실물 job-runner 의 내보낸 이름도 대조
  const bad = A.posts.filter(m => m.type === 'note' && m.bad).map(m => m.text);
  chk('창을 열 때 오류 알림 0건', bad.length === 0, bad.join(' / '));
  const rd = f => require('fs').readFileSync(path.join(dir, f), 'utf8');
  const exp = new Set(((/module\.exports\s*=\s*\{([^}]*)\}/.exec(rd('job-runner.js')) || [])[1] || '').split(',').map(s => s.split(':')[0].trim()).filter(Boolean));
  const used = [...new Set([...rd('jobs.js').matchAll(/\bjr\.([A-Za-z_$][\w$]*)\(/g)].map(m => m[1]))]; const none = used.filter(n => !exp.has(n));
  chk('jobs.js 가 부르는 job-runner 함수 = 실물에 있음', used.length > 0 && none.length === 0, none.join(', ') || (used.length ? '' : '호출을 찾지 못함'));
  chk('열 때 실행 중 작업(J2)을 고름',lastJob(A) === 'J2', lastJob(A));
  A.posts.length = 0; JOBS.J3.status = 'running'; emit('J3', 'start', { id: 'J3' });
  chk('start 알림 = 목록 갱신', A.posts.some(m => m.type === 'jobs'));
  chk('보던 작업이 실행 중이면 그대로(J2)', !A.posts.some(m => m.type === 'job'));
  JOBS.J2.status = 'interrupted'; A.posts.length = 0; emit('J3', 'start', { id: 'J3' });
  chk('보던 작업이 실행 중이 아니면 시작된 작업(J3)으로', lastJob(A) === 'J3', lastJob(A));
  A.posts.length = 0; emit('J3', 'log', { screen: 'SCP0028', text: 'x' });
  chk('바꾼 뒤 그 작업 로그를 받음', A.posts.some(m => m.type === 'log'));
  const n0 = created; J.open(api, 'J1');
  chk('작업 ID 로 열기 = 열린 창 재사용(새 창 없음)', created === n0 && A.revealed === 1 && lastJob(A) === 'J1', `created ${created - n0} revealed ${A.revealed}`);
  A.disp && A.disp();
  JOBS.J2.status = 'interrupted'; JOBS.J3.status = 'idle'; J.open(api, 'J3'); const B = panelsMade[panelsMade.length - 1];
  try { await B.recv({ type: 'ready' }); } catch (e) { }
  chk('열린 창이 없으면 새 창 + 그 작업 표시', created === n0 + 1 && lastJob(B) === 'J3', lastJob(B));
  B.disp && B.disp(); JOBS.J3.status = 'done'; J.open(api); const C = panelsMade[panelsMade.length - 1];
  try { await C.recv({ type: 'ready' }); } catch (e) { }
  chk('실행 중 작업 없으면 재개 가능 중단 작업(J1)', lastJob(C) === 'J1', lastJob(C));
  // 2026-11-30: 상세(#detail) 산출물 링크 키보드 조작, 다시 그린 뒤 초점
  const src = require('fs').readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const pd = (/function paintDetail\(\)[\s\S]*?\nsetInterval/.exec(src) || [''])[0];
  chk('상세 링크 tabindex, role, aria-label', /D\.querySelectorAll\('a\.lk'\)[^\n]*'tabindex','0'[^\n]*'role','link'[^\n]*'aria-label'/.test(pd));
  chk('상세 링크 Enter, Space = 클릭, 누르고 있으면 1번', /D\.onkeydown=[^\n]*matches\('a\.lk'\)[^\n]*!e\.repeat/.test(pd));
  chk('상세 다시 그린 뒤 초점 되돌림(같은 작업, 화면만)', /D\.dataset\.s===j\.id\+'\|'\+s\.id/.test(pd) && /if\(dk\)[^\n]*focus\(/.test(pd));
  chk('상세 링크 :focus-visible 테두리', /#detail a\.lk:focus-visible/.test(src));
  // 2026-12-12 개선안 20261204140252_SELF: 동시 실행 안내 메모리 기준 = max(memMin, memReserve) + workerMem(job-runner 입장 판정과 같은 식)
  chk('cfgOf 가 memReserve, workerMem 전달', /function cfgOf\([^\n]*memReserve: jc\.memReserve[^\n]*workerMem: jc\.workerMem/.test(src));
  const mn = (/function memNeed\(\)\{[^\n]*\}/.exec(src) || [''])[0];
  const memNeedOf = c => (mn ? new Function('CFG', mn + '; return memNeed();')(c) : NaN);
  chk('안내 기준 = max(memMin, memReserve) + workerMem', memNeedOf({ memMin: 3072, memReserve: 6144, workerMem: 1721 }) === 7865 && memNeedOf({ memMin: 9000, memReserve: 6144, workerMem: 1000 }) === 10000, String(memNeedOf({ memMin: 3072, memReserve: 6144, workerMem: 1721 })));
  chk('parInfo 안내가 memNeed() 사용(3072 고정 아님)', /여유 메모리 ≥ '\+memNeed\(\)\+'MB/.test(src) && !/여유 메모리 ≥ '\+CFG\.memMin\+'MB/.test(src));
  // 2026-12-16 개선안 20261213170856_SELF(R586): 화면 카드 경과, 대기 시간 = 머리 줄 상태 글자 바로 뒤, 아래 meta 줄에는 없음
  const top = (/<span class="st">'\+esc\(vdSt\(s\)\)\+'<\/span>'[^\n]*?<div class="ring/.exec(src) || [''])[0];
  chk('R586 카드 머리 줄 상태 뒤 경과(el data-t0, 시작 시각 title)', /<span class="tm" title="'\+\(KO\?'시작 '/.test(top) && top.includes('<span class="el" data-t0="\'+esc(s.startedAt)'));
  chk('R586 카드 머리 줄 상태 뒤 대기 시간', top.includes(":waitTxt(s)?'<span class=\"tm\""));
  const meta = (/'<div class="meta">'[^\n]*/.exec(src) || [''])[0];
  chk('R586 meta 줄에 경과, 대기 없음', meta && !meta.includes('elTxt(') && !meta.includes('waitTxt('), meta.slice(0, 80));
  chk('R586 시간 칸 줄바꿈 없음(.tm nowrap)', /\.card \.tm\{[^}]*white-space:nowrap/.test(src));
  chk("R573 hold 이름 = '확인 필요'(SK, FK)", /hold:'확인 필요'/.test(src) && /hold:\['\?','확인 필요'/.test(src) && !/hold:'사람 확인 필요'|hold:\['\?','사람 확인 필요'/.test(src));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
