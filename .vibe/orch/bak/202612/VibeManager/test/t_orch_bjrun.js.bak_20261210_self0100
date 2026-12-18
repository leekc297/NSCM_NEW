// VMO 상황판 '지금 실행 중'의 BATCH JOB 카드(2026-11-30 사용자)
//   사용: node test/t_orch_bjrun.js <VibeManager 폴더>
const path = require('path'); const vm = require('vm'); const fs = require('fs'); const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const i = src.indexOf('function bjRunCards('); const fn = src.slice(i, src.indexOf('function aRun(', i));
const ctx = { KO: true, bjD: null, BJP: { run: ['순차 진행', ''], plan: ['플랜 수립 중', ''] }, esc: x => String(x == null ? '' : x).replace(/</g, '&lt;'), aDur: s => s + '초' }; vm.createContext(ctx); vm.runInContext(fn, ctx);
const ei = src.indexOf('function elT('); const elSrc = ei < 0 ? '' : src.slice(ei, src.indexOf('setInterval(elTick', ei)); vm.runInContext(elSrc, ctx);
const cards = () => vm.runInContext("bjRunCards(a=>'['+a+']')", ctx);
chk('자료 없음 = 카드 없음', cards().length === 0); ctx.bjD = { st: null, prog: null }; chk('진행 중 없음 = 카드 없음', cards().length === 0);
ctx.bjD = { st: { title: '옮기기', phase: 'run' }, prog: { done: 16, total: 39, pct: 41, curs: [{ no: 17, title: '확인 목록', step: '반영 전 점검', sec: 80 }], next: { no: 18, title: '다음 안' } } };
let h = cards()[0]; chk('진행 16/39, 지금 항목, 점검 단계 = Script', /16\/39 완료/.test(h) && /\[script\] 17번 확인 목록/.test(h) && /반영 전 점검/.test(h) && /다음 18번/.test(h), h.length);
ctx.bjD.prog.curs = [{ no: 17, title: 'a', step: 'AI 가 고치는 중', sec: 5 }, { no: 18, title: 'b', step: 'AI 가 고치는 중', sec: 5 }]; h = cards()[0]; chk('병렬 2건 = 2줄, AI', (h.match(/\[claude\]/g) || []).length === 2);
ctx.bjD.prog.curs = []; ctx.bjD.prog.next = { no: 18, title: 'b', wait: '대기 사유' }; ctx.bjD.agent = { busy: true, current: '사용자 지적 학습' }; h = cards()[0]; chk('사이 구간 = 다음 항목, 대기 사유, AI 다른 일', /순차 진행/.test(h) && /대기 사유/.test(h) && /사용자 지적 학습/.test(h));
ctx.bjD.st.paused = true; chk('멈춤 표시', /멈춤/.test(cards()[0]));
chk('목록을 그릴 때 부름, 5초 자료가 오면 다시 그림', /for\(const x of bjRunCards\(act\)\) cards\.push\(x\)/.test(src) && /if\(lastBoard\) aRun\(lastBoard\);/.test(src));
// 2026-12-01 R311(개선안 20261130173528_SELF): 실행 중 경과 1초 갱신
const T = 1000000000000; ctx.Date = { now: () => T + 80000 }; vm.runInContext('aDur = s => Math.round(s) + "초"', ctx);
ctx.bjD = { st: { title: 'x', phase: 'run' }, prog: { done: 1, total: 3, pct: 33, now: T + 80000, since: T, curs: [{ id: 'a', no: 2, title: 'a', step: 'AI 가 고치는 중', sec: 80, start: T }] } };
chk('R311 실행 항목 = 시작 시각 칸', cards()[0].includes('<span class="el" data-t0="' + T + '">80초</span>'));
ctx.bjD.prog.curs[0].start = T - 500000; chk('R311 다시 세운 안 = 이번 시작 기준', cards()[0].includes('data-t0="' + T + '"'));
ctx.bjD.prog.curs[0].start = 0; ctx.bjD.prog.curs[0].sec = 7; chk('R311 시작 시각 없음 = 종전 sec', !cards()[0].includes('class="el"') && /7초/.test(cards()[0]));
ctx.bjD.prog.curs = []; chk('R311 실행 항목 없음 = BATCH JOB 시작 기준 경과', /경과 <span class="el" data-t0="1000000000000">80초/.test(cards()[0]));
if (elSrc) { const ev = x => vm.runInContext(x, ctx); chk('R311 t0 우선, 없으면 at - sec, 반올림 흔들림은 앞 값', ev('elAt("k",{t0:5,sec:1},9000)') === 5 && ev('elAt("k",{sec:3},10000)') === 7000 && ev('elAt("k",{sec:8},14400)') === 7000 && ev('elAt("k",{sec:1},30000)') === 29000 && ev('elAt("k",{sec:1})') === 0);
  const els = [{ dataset: { t0: String(T) }, textContent: '79초' }]; ctx.document = { querySelectorAll: q => q === '#bRun .el,#bjBody .el' ? els : [] }; ctx.Date = { now: () => T + 83000 }; ev('elTick()'); chk('R311 1초 갱신', els[0].textContent === '83초', els[0].textContent); }
chk('R311 1초 타이머와 카드 6곳', /setInterval\(elTick,1000\)/.test(src) && ["elAt('c'+c.runId", "elAt('s'+c.runId", "elAt('j'+j.job", "elAt('a'+(c.pid", "elAt('p'+(p.pid", "r.step?elT(bjT0(r,p.now)"].every(k => src.includes(k)));
// 2026-12-01 R311(개선안 20261130173528_SELF_2): VMW 작업 카드 진도 = 화면 단계 비율 포함
{ const a = src.indexOf('function aShown('); const j = { aJobPct: 0 }; vm.createContext(j); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('function aSteps(', a)), j);
  const p = (d, x) => { j.d = d; j.x = x; try { return vm.runInContext('aJobPct(d,x)', j); } catch (e) { return e.message; } };
  const c = (dn, shown, o) => Object.assign({ job: 'J1', runId: 'r', doneN: dn, shown, total: shown }, o);
  chk('R311 화면 1개, 4/7 단계 = 57%', p({ chains: [c(4, 7)] }, { job: 'J1', total: 1, done: 0 }) === 57, p({ chains: [c(4, 7)] }, { job: 'J1', total: 1, done: 0 }));
  chk('R311 끝난 화면 + 실행 중 2개 = 60%', p({ chains: [c(1, 4), c(3, 4), c(4, 4, { job: 'J2' })] }, { job: 'J1', total: 5, done: 2 }) === 60);
  chk('R311 실행 중 상한 99%', p({ chains: [c(9, 7)] }, { job: 'J1', total: 1, done: 0 }) === 99);
  chk('R311 다 끝남 100%, 화면 0개 0%, 체인 없음 = 끝난 화면 비율', p({}, { job: 'J1', total: 2, done: 2 }) === 100 && p({}, { job: 'J1', total: 0, done: 0 }) === 0 && p({}, { job: 'J1', total: 2, done: 1 }) === 50);
  chk('R311 카드 막대가 이 값을 씀', src.includes("aJobPct(d,j)+'%")); }
// 2026-12-01 R311(개선안 20261130173529_SELF): 상태가 바뀐 때만 실행 중 행으로 스크롤
{ const a = src.indexOf("let bjSig=''"); const k = {}; vm.createContext(k); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('function paintBatch(', a)), k);
  const mk = (runY, ch, st) => { const w = { clientHeight: ch, scrollTop: st || 0, getBoundingClientRect: () => ({ top: 100 }), querySelector: q => q === 'thead' ? { getBoundingClientRect: () => ({ height: 20 }) } : runY == null ? null : { getBoundingClientRect: () => ({ top: 100 + runY - w.scrollTop, bottom: 120 + runY - w.scrollTop }) } }; return w; };
  const go = (id, step, runY, top, ch, st) => { const w = mk(runY, ch === undefined ? 380 : ch, st); k.w = w; k.s = { id }; k.R = [{ id: 'a', status: 'applying', step }]; k.top = top; try { vm.runInContext('bjKeep(w,s,R,top)', k); } catch (e) { return e.message; } return w.scrollTop; };
  const g = (n, got, want) => chk('R311 ' + n + ' = ' + want, got === want, got);
  g('처음 그림, 실행 행이 아래', go('B1', 'x', 2000, 0), 1980); g('서명 같음, 보던 위치 유지', go('B1', 'x', 2000, 500), 500);
  g('단계 바뀜, 실행 행으로', go('B1', 'y', 2000, 500), 1980); g('바뀌었지만 보이는 행', go('B1', 'z', 2000, 1900), 1900);
  g('머리줄에 가린 행', go('B1', 'w', 2000, 1990), 1980); g('실행 행 없음', go('B1', 'v', null, 700), 700);
  g('다른 BATCH JOB, 앞 위치 버림', go('B2', 'v', null, 700), 0); go('B2', 'v', 2000, 0, 0); g('접었다 펼침', go('B2', 'v', 2000, 0), 1980);
  chk('R311 목록을 다시 그릴 때 부름', src.includes('if(t2) bjKeep(t2,s,R,st);')); }
// 2026-12-01 R312(개선안 20261130173533_SELF): 상단 실행 중 표시와 VMO 오늘 칩에 BATCH JOB
{ const a = src.indexOf('function drawBusy('); const el = { cbusy: { style: {} }, aRunChip: { style: {} } };
  const z = { KO: true, bjD: null, lastBoard: null, BJP: ctx.BJP, window: {}, $: id => el[id] }; vm.createContext(z); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('/* 2026-11-30 사용자: ', a)), z);
  const run = (o) => { Object.assign(z, { bjD: null, lastBoard: null, window: {} }, o); try { vm.runInContext('drawBusy()', z); } catch (e) { return e.message; } if (el.cbusy.style.display !== 'none') hidOk = false; return el.cbusy.textContent; }; let hidOk = true; // 2026-12-07 사용자 'VMO 제일 상단 실행작업 목록은 안보이게': 글은 만들고 늘 숨김
  const bj = (prog, st) => ({ st: Object.assign({ phase: 'run' }, st), prog: Object.assign({ done: 16, total: 39, curs: [] }, prog) }); let t;
  chk('R312 실행 없음 = 숨김', run({}) === '' && el.aRunChip.style.display === 'none');
  t = run({ bjD: bj({ curs: [{ no: 17, step: '반영 전 점검' }] }) }); chk('R312 AI 없는 점검 구간 = 완료 수, 지금 항목', t === '실행 중 BATCH JOB 16/39 17번 반영 전 점검', t);
  chk('R312 칩 = BATCH JOB 16/39', el.aRunChip.textContent === 'BATCH JOB 16/39' && el.aRunChip.style.display === '');
  t = run({ bjD: bj({ next: { no: 18, wait: '부하 대기' } }) }); chk('R312 대기 구간 = 대기 사유', t === '실행 중 BATCH JOB 16/39 순차 진행 · 다음 18번 부하 대기', t);
  t = run({ bjD: bj({}, { paused: true }) }); chk('R312 멈춤', t === '실행 중 BATCH JOB 16/39 멈춤', t);
  t = run({ window: { _vmw: 1, _ob: { procs: 1, labels: ['x'] } }, lastBoard: { chains: [{ job: 'J1' }, { job: '' }], claudes: [{}] }, bjD: bj({}) }); chk('R312 VMW 체인은 VMW 수에만', t === '실행 중 x, VMW 화면 1, VMU 체인 1, BATCH JOB 16/39 순차 진행', t);
  chk('R312 AI 실행 중이면 칩 = AI 수', el.aRunChip.textContent === 'AI Agent 1 실행 중', el.aRunChip.textContent);
  chk('12-07 VMO 상단 실행 중 글(#cbusy) = 모든 경우 숨김', hidOk);
  const pb = src.slice(src.indexOf('function paintBatch('), src.indexOf('document.querySelectorAll(\'input[name=bjPar]\').forEach(i=>i.onchange')); chk('R312 5초 자료가 오면 다시 그림', /drawBusy\(\); \}\s*$/.test(pb)); }
// 2026-12-02 R312(개선안 20261130173533_SELF_2): 자가진단 점검, BATCH JOB 밖 반영 게이트, 컨설팅 카드
{ const a = src.indexOf('const rtS='); const z = { KO: true, bjD: null, scSt: null, vsMeta: null, props: [], esc: ctx.esc, aMs: s => Date.parse(s) || 0, elT: t => 'T' + t, now: 1000000 }; z.Date = { now: () => z.now, parse: s => Date.parse(s) }; vm.createContext(z);
  vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('function aRun(', a)).replace(/const rt/g, 'var rt'), z);
  const ev = x => { try { return vm.runInContext(x, z); } catch (e) { return e.message; } };
  const reset = () => { for (const k of ['rtS', 'rtV', 'rtC']) ev(`for(const q of Object.keys(${k})) delete ${k}[q]`); Object.assign(z, { bjD: null, scSt: null, vsMeta: null, props: [], now: 1000000 }); };
  const cards2 = (claudes) => { z.d = { claudes: claudes || [] }; const r = ev("etcRunCards(a=>'['+a+']',d)"); return Array.isArray(r) ? r : ['ERR ' + r]; };
  const sc = (running, at, progress) => { z.scSt = { running, result: { at } }; z.m = { status: z.scSt, progress }; ev('scTrack(m)'); };
  reset(); chk('SELF_2 실행 없음 = 카드 없음', cards2().length === 0, cards2()[0]);
  sc(false, 'A'); sc(true, 'A', 'S2 시험'); let c = cards2(); chk('SELF_2 자가진단 = 점검 이름, 시작 시각', c.length === 1 && /자가진단/.test(c[0]) && /S2 시험/.test(c[0]) && /T1000000/.test(c[0]), c[0]);
  z.now += 5000; sc(true, 'A', 'S3 설치'); c = cards2(); chk('SELF_2 다음 점검 이름, 시작 시각 유지', /S3 설치/.test(c[0]) && /T1000000/.test(c[0]));
  ev('scTrack({})'); chk('SELF_2 상태 없는 다시 그림 = 그대로', cards2().length === 1);
  sc(true, 'A'); chk('SELF_2 점검 중 다른 알림 = 그대로', cards2().length === 1);
  sc(true, 'B'); chk('SELF_2 끝 알림(running 아직 참) = 카드 없음', cards2().length === 0);
  sc(true, 'B', 'S1 구문'); chk('SELF_2 이어서 시작한 점검 = 카드', cards2().length === 1); sc(false, 'B'); chk('SELF_2 멈춤 = 카드 없음', cards2().length === 0);
  reset(); sc(true, 'A', 'S2 시험'); c = cards2(); chk('SELF_2 도중에 창을 엶 = 경과 없음', c.length === 1 && !/경과/.test(c[0]), c[0]);
  reset(); z.scSt = { applying: true }; z.props = [{ id: 'P1', title: '가 안', auto: true, status: 'approved', autoMs: 7 }, { id: 'P2', title: '나 안', auto: true, status: 'pending' }]; c = cards2();
  chk('SELF_2 반영 게이트 = 안 제목, id', c.length === 1 && /가 안/.test(c[0]) && /P1/.test(c[0]) && /게이트/.test(c[0]), c[0]);
  chk('SELF_2 같은 AI 카드 = 겹치지 않음', cards2([{ label: '개선안 반영 가 안' }]).length === 0 && cards2([{ label: '개선안 반영 다른 안' }]).length === 1);
  z.bjD = { st: {}, prog: { curs: [{ no: 1 }] } }; chk('SELF_2 BATCH JOB 실행 항목 있음 = 게이트 카드 없음', cards2().length === 0); z.bjD = { st: {}, prog: { curs: [] } }; chk('SELF_2 BATCH JOB 실행 항목 없음 = 게이트 카드', cards2().length === 1);
  z.props = []; chk('SELF_2 반영 중인 안 없음 = 카드 없음', cards2().length === 0);
  const vs = (m) => { z.vsMeta = m; ev('vsTrack(vsMeta)'); };
  reset(); vs({ consult: { running: true, runWait: '에이전트가 다른 일 중', runTopic: '속도', runSince: '2026-12-02 05:00:00', lastAt: 'x' } }); c = cards2();
  chk('SELF_2 컨설팅 대기 = 사유, 주제', c.length === 1 && /컨설팅/.test(c[0]) && /에이전트가 다른 일 중/.test(c[0]) && /속도/.test(c[0]), c[0]);
  chk('SELF_2 컨설팅 AI 카드 = 겹치지 않음', cards2([{ label: 'VMO 컨설팅 검토' }]).length === 0);
  z.now += 121000; chk('SELF_2 알림이 2분 끊김 = 카드 없음', cards2().length === 0);
  reset(); vs({ running: true, lastAt: 'x', consult: { running: false } }); chk('SELF_2 큰 그림 점검 카드', cards2().length === 1 && /큰 그림 점검/.test(cards2()[0]));
  vs({ running: true, lastAt: 'y', consult: null }); chk('SELF_2 큰 그림 점검 끝 알림 = 카드 없음', cards2().length === 0);
  const body = (n, e) => src.slice(src.indexOf('function ' + n + '('), src.indexOf(e, src.indexOf('function ' + n + '(')));
  chk('SELF_2 paintSelf, paintVision 끝에서 다시 그림', /if\(lastBoard\) aRun\(lastBoard\);\s*\}\s*$/.test(body('paintVision', '// 2026-11-28 개선안 20261128162908_SELF')) && /if\(m\.status&&lastBoard\) aRun\(lastBoard\);\s*\}\s*$/.test(body('paintSelf', 'function paintLedger(')));
  chk('SELF_2 목록을 그릴 때 부름', src.includes('for(const x of etcRunCards(act,d)) cards.push(x);')); }
// R354(20261202181540_SELF): 시작 조건을 채운 대기 요청 = 시작 대기 사유
{ const a = src.indexOf('function bjWhy('); const k = { KO: true, esc: x => String(x == null ? '' : x).replace(/</g, '&lt;') }; vm.createContext(k); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('function paintBatch(', a)), k);
  const w = (r, d) => vm.runInContext('bjWhy(R,D)', Object.assign(k, { R: r, D: d }));
  chk('R354 호출 쪽 사유 우선', /시작 대기: AI 주간 한도 멈춤/.test(w({ why: 'AI 주간 한도 멈춤' }, { on: true, agent: { busy: true } })));
  chk('R354 BATCH JOB 꺼짐', /시작 대기: BATCH JOB 꺼짐/.test(w({}, { on: false })));
  chk('R354 AI 다른 일', /시작 대기: AI 가 다른 일 중/.test(w({}, { on: true, agent: { busy: true } })));
  chk('R354 사유 없음 = 미확인', /시작 대기: 사유 미확인/.test(w({}, { on: true, agent: { busy: false } })));
  chk('R354 대기 줄 = 시작 조건 충족이고 진행 중 없음일 때만', src.includes("(r.ready&&!s?bjWhy(r,d):'')") && src.includes("r.after&&!r.ready?' <span class=\"vs-dim\">('")); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
