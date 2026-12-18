// VMW 카드 진도, 경과, 실행 중 카드로 목록 이동(2026-11-30 사용자)
//   사용: node test/t_jobs_prog_scroll.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const vm = require('vm'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? stub : orig.call(this, r, ...a); };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const J = require(path.join(dir, 'jobs')); const src = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
let page = '', e0 = ''; try { page = J.html({ root: path.resolve(dir, '..', '..'), vibeDir: path.resolve(dir, '..', '..', '.vibe'), extDir: dir, language: 'ko' }); } catch (e) { e0 = e.message; }
const scr = [...String(page).matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
{ let e1 = e0; try { if (!e1) new vm.Script(scr); } catch (e) { e1 = e.message; } chk('웹뷰 스크립트 구문', !e1 && scr.length > 1000, e1); }
const t = scr || src; const cut = (a, b) => { const i = t.indexOf(a); return i < 0 ? '' : t.slice(i, t.indexOf(b, i)); };
const code = cut('function isSlow(', 'const JK = ') + cut('function flowSt(', 'function paintItem()') + cut("let gridSig=''", 'function paintJob()') + cut('function parCap(', 'function paintPar()');
const $ = { mp: { value: '' }, item: { value: 'UI' } };
const ctx = { CFG: { maxPar: 5 }, items: [{ label: 'UI', maxPar: 10 }, { label: 'CL' }], $: k => $[k], curItem: () => ctx.items.find(x => x.label === $.item.value) }; vm.createContext(ctx);
let e2 = ''; try { vm.runInContext(code, ctx); } catch (e) { e2 = e.message; } chk('함수 읽기', !e2, e2);
const run = x => vm.runInContext(x, ctx);
ctx.s = { status: 'run', prog: '', flow: { steps: [{ st: 'ok' }, { st: 'ok' }, { st: 'ok' }, { st: 'ok' }, { st: 'run', start: 'x' }, { st: 'wait' }, { st: 'wait' }] } };
chk('AI 단계 진도 = 끝난 단계 4/7 = 57%', run('pctOf(s)') === 57, run('pctOf(s)')); chk('지금 단계 = 5번째', run('flowSt(s).i') === 4);
ctx.s2 = { status: 'run', prog: '단계 4/8 E2E · 시험 40/80', flow: { steps: [] } }; chk('로그 단계 진도 그대로(44%)', run('pctOf(s2)') === 44, run('pctOf(s2)'));
ctx.s3 = { status: 'done' }; chk('완료 = 100%', run('pctOf(s3)') === 100); ctx.s4 = { status: 'wait', flow: { steps: [{ st: 'ok' }] } }; chk('대기 = 0%', run('pctOf(s4)') === 0);
ctx.j = { id: 'J1', screens: [ctx.s3, { status: 'fail' }, ctx.s, ctx.s4] }; chk('작업 진도 = 화면 평균 64%', run('jobPct(j)') === 64, run('jobPct(j)'));
// 목록 이동
const mk = (id, y) => ({ dataset: { s: id }, getBoundingClientRect: () => ({ top: y - G.scrollTop }) }); const G = { scrollTop: 0, cards: [], querySelectorAll: () => G.cards, getBoundingClientRect: () => ({ top: 0 }) };
G.cards = ['A', 'B', 'C', 'D'].map((x, i) => mk(x, 100 + i * 200)); ctx.G = G;
const job = (id, st) => ({ id, screens: ['A', 'B', 'C', 'D'].map((x, i) => ({ id: x, status: st[i] })) });
const keep = (j, top) => { ctx.jj = j; G.scrollTop = 0; run(`gridKeep(G,jj,${top})`); return G.scrollTop; };
chk('처음 = 실행 중 첫 카드(C)', keep(job('J1', ['done', 'done', 'run', 'wait']), 0) === 490, G.scrollTop);
chk('상태 같음 = 보던 위치 그대로', keep(job('J1', ['done', 'done', 'run', 'wait']), 123) === 123, G.scrollTop);
chk('상태 바뀜 = 새 실행 중 카드(D)', keep(job('J1', ['done', 'done', 'done', 'run']), 123) === 690, G.scrollTop);
chk('실행 중 없음 = 옮기지 않음', keep(job('J1', ['done', 'done', 'done', 'done']), 77) === 77, G.scrollTop);
chk('입장 대기만 있으면 그 카드', keep(job('J1', ['done', 'admit', 'wait', 'wait']), 0) === 290, G.scrollTop);
// 동시 상한 기본값
run('mpDefault()'); chk('업무 상한 10 이 입력칸 기본', $.mp.value === '10'); $.mp.value = '4'; run('mpDefault()'); chk('고친 값 유지', $.mp.value === '4'); $.item.value = 'CL'; run('mpDefault()'); chk('상한 없는 업무 = 공용 5', $.mp.value === '5');
chk('경과 시계가 카드와 머리글에도 감', src.includes("'#detail .el,#grid .el,#jel .el,#runBar .el'"));
// 실행 중 작업 줄(R311, 개선안 20261130173532_SELF): 진도 %, 경과
{ const code2 = cut('function elTxt(', 'function paintDetail()') + cut('function paintRunBar()', 'function paintRecent(');
  const bar = { hidden: true, innerHTML: '', querySelectorAll: () => [] }; $.runBar = bar; const t0 = new Date(Date.now() - 65000).toISOString();
  const q = { id: 'SCP0005', step: '[5] AI', status: 'run', summary: '', startedAt: t0, prog: '', out: false, fin: 4, n: 7 };
  Object.assign(ctx, { document: { querySelector: () => ({ classList: { toggle() { } } }) }, KO: true, JK: {}, SK: {}, job: null, JOBS: [], hasRunJob: () => true, esc: x => String(x), sec: n => Math.floor(n) + 's' });
  ctx.X = { id: 'J9', itemLabel: 'UI 설계서', status: 'running', startedAt: t0, total: 1, out: 0, counts: { run: 1 }, runs: [q] };
  ctx.SENT = []; let e3 = ''; try { vm.runInContext('var BARIDS=[]; function jobStat(){ SENT.push(BARIDS); }\n' + code2 + ';JOBS=[X];paintRunBar();', ctx); } catch (e) { e3 = e.message; } chk('실행 중 작업 줄 그리기', !e3 && !bar.hidden, e3);
  chk('줄에 그린 작업 ID 보고(barIds J9, 개선안 20261201212329_SELF)', JSON.stringify(ctx.SENT) === '[["J9"]]', JSON.stringify(ctx.SENT));
  const h = bar.innerHTML; chk('화면 1개 작업의 AI 단계 진도 57%', /<span class="pg">57% · /.test(h)); chk('경과 = 시작 시각부터', h.includes('<span class="el" data-t0="' + t0 + '">6') && /6[5-9]s<\/span>/.test(h));
  chk('title 은 종전 문구', h.includes('title="running · UI 설계서 · 0/1 · SCP0005 [5] AI"'));
  // R590(개선안 20261214095611_SELF): 확인 필요, 건너뜀, 실패를 완료 수에 섞지 않고 따로 셈
  { const keep = { X: ctx.X, SK: ctx.SK }; ctx.SK = { hold: '확인 필요', skip: '건너뜀', fail: '실패' };
    ctx.X = Object.assign({}, keep.X, { total: 10, counts: { done: 3, warn: 1, hold: 2, skip: 1, fail: 1, cancel: 1, run: 1 } }); run('JOBS=[X];paintRunBar()');
    chk('막대 = 완료 4/10, 확인 필요 2, 건너뜀 1, 실패 2', bar.innerHTML.includes('UI 설계서 · 4/10 · 확인 필요 2 · 건너뜀 1 · 실패 2 · SCP0005'), bar.innerHTML.slice(0, 300));
    ctx.X.counts = { done: 2, run: 1 }; run('paintRunBar()'); chk('보류, 건너뜀 없으면 건수 붙이지 않음', bar.innerHTML.includes('UI 설계서 · 2/10 · SCP0005') && !/확인 필요|건너뜀|실패/.test(bar.innerHTML));
    ctx.X = keep.X; ctx.SK = keep.SK; run('JOBS=[X];paintRunBar()'); }
  chk('작업 끝 알림에 확인 필요, 건너뜀 건수', src.includes('${c.hold ? ` · 확인 필요 ${c.hold}` : \'\'}${c.skip ? ` · 건너뜀 ${c.skip}` : \'\'}'));
  ctx.X.status = 'paused'; run('paintRunBar()'); chk('일시 중지는 경과 없음', !/class="el"/.test(bar.innerHTML) && /57%/.test(bar.innerHTML));
  ctx.X = { total: 4, out: 0, runs: [q] }; chk('줄의 진도 = jobPct(64%)', run('runPct(X,2)') === 64, run('runPct(X,2)'));
  ctx.X = { total: 1, out: 1, runs: [q] }; ctx.Y = { screens: [{ status: 'skip' }, ctx.s] }; chk('대상 제외 화면이 있어도 jobPct 와 같음', run('runPct(X,0)') === run('jobPct(Y)'), run('runPct(X,0)'));
  const fc = vm.runInNewContext('(' + (/function flowCnt\(s\) \{.*\}/.exec(src) || ['0'])[0] + ')'); chk('단계 수(끝 4, 전체 7)', !!fc && JSON.stringify(fc(ctx.s)) === '{"fin":4,"n":7}');
  chk('runs 에 시작 시각, 단계 수', /startedAt: s\.startedAt \|\| ''.*\.\.\.flowCnt\(s\)/.test(src)); }
// 대기 시간 표시(R311, 개선안 20261130173532_SELF_2): 입장 대기, 다른 곳에서 실행 중
{ const w0 = new Date(Date.now() - 65000).toISOString(); ctx.w = { waitAt: w0 }; const wt = st => { ctx.w.status = st; return run('typeof waitTxt==="function"?waitTxt(w):"없음"'); };
  for (const st of ['admit', 'busy']) chk(st + ' = 대기 시간', wt(st).startsWith('대기 <span class="el" data-t0="' + w0 + '">6'), wt(st));
  chk('실행, 대기, 완료는 없음', ['run', 'wait', 'done'].every(st => wt(st) === '')); ctx.w = {}; chk('대기 시작 시각이 없으면 없음', wt('admit') === '');
  chk('카드와 상세에 표시', (src.match(/:waitTxt\(s\)\?'<span/g) || []).length === 2); }
const jr = require(path.join(dir, 'job-runner')); const pg = {}; jr.parseProg(pg, '⏳ AI: 동시 AI Agent 세션 상한 2개 사용 중. 자리가 나면 진행합니다\n'); chk('AI 자리 대기 표시', /대기: AI Agent 세션 자리/.test(jr.progText(pg)), jr.progText(pg)); jr.parseProg(pg, '▶ AI: AI Agent 세션 자리 확보 (5s 대기)\n'); chk('자리 확보 뒤 지움', jr.progText(pg) === '');
// 개선안 20261216092312_SELF(R589): 시간 초과 보류, SKIP 화면 = 끝나지 않은 화면, 상태 글, 이어서 실행 단추
{ const KO0 = ctx.KO, SK0 = ctx.SK; ctx.KO = true; ctx.SK = { hold: '확인 필요', skip: '건너뜀', slowhold: '시간 초과 보류', slowskip: '시간 초과 SKIP' };
  const sl = { kind: 'hold', sec: 1900, total: 1900, limMin: 30, at: 'x' };
  ctx.jS = { id: 'J2', screens: [{ status: 'done' }, { status: 'hold', slow: sl }] }; chk('시간 초과 보류 = 진도 0(작업 50%)', run('jobPct(jS)') === 50, run('jobPct(jS)'));
  ctx.jS = { id: 'J3', screens: [{ status: 'done' }, { status: 'skip', slow: Object.assign({}, sl, { kind: 'skip' }) }] }; chk('시간 초과 SKIP = 진도 0(작업 50%)', run('jobPct(jS)') === 50, run('jobPct(jS)'));
  ctx.jS = { id: 'J4', screens: [{ status: 'done' }, { status: 'hold' }] }; chk('시간 초과 아닌 확인 필요 = 끝난 화면(100%)', run('jobPct(jS)') === 100, run('jobPct(jS)'));
  ctx.sS = { status: 'hold', slow: sl }; chk('상태 글 = 시간 초과 보류', run('stName(sS)') === '시간 초과 보류', run('stName(sS)'));
  ctx.sS = { status: 'skip', slow: sl }; chk('상태 글 = 시간 초과 SKIP', run('stName(sS)') === '시간 초과 SKIP', run('stName(sS)'));
  ctx.sS = { status: 'hold' }; chk('상태 글 = 확인 필요(시간 초과 아님)', run('stName(sS)') === '확인 필요', run('stName(sS)'));
  chk('카드 상태 글(vdSt)이 stName 사용', /function vdSt\(s\)\{[^}]*stName\(s\)/.test(t));
  chk('머리줄 건수 키 = stKey, 끝난 수에서 시간 초과 제외', t.includes('const k=stKey(s); c[k]=(c[k]||0)+1;') && t.includes('const fin=inS.filter(s=>!isSlow(s)&&'));
  chk('카드에 시간 초과 이어서 실행 단추', t.includes("+(isSlow(s)&&!run?slowBox(s):'')") && /function slowBox\(s\)\{[\s\S]*?data-fr="resume"[\s\S]*?이어서 실행/.test(t));
  chk('실행 중 작업 줄에 시간 초과 건수', t.includes("(c.slowhold?' · '+nm('slowhold')+' '+c.slowhold:'')") && t.includes("(c.slowskip?' · '+nm('slowskip')+' '+c.slowskip:'')"));
  chk('이어서 실행 알림이 시간 초과 화면 구분', src.includes("r.slow ? `${m.screen} 시간 초과 ${r.slow === 'skip' ? 'SKIP' : '보류'} 화면 이어서 실행`"));
  ctx.KO = KO0; ctx.SK = SK0; }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
