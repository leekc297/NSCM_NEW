// VMO 상황판 '지금 실행 중'의 BATCH JOB 카드(2026-11-30 사용자)
//   사용: node test/t_orch_bjrun.js <VibeManager 폴더>
const path = require('path'); const vm = require('vm'); const fs = require('fs'); const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const i = src.indexOf('function bjRunCards('); const fn = src.slice(i, src.indexOf('function aRun(', i));
const ctx = { KO: true, bjD: null, BJP: { run: ['순차 진행', ''], plan: ['플랜 수립 중', ''] }, esc: x => String(x == null ? '' : x).replace(/</g, '&lt;'), aDur: s => s + '초' }; vm.createContext(ctx); const bsI = src.indexOf('function bjShow('); const bjShowSrc = bsI < 0 ? '' : src.slice(bsI, src.indexOf('function bjIdle(', bsI)); vm.runInContext(bjShowSrc, ctx); vm.runInContext(fn, ctx);
{ const ni = src.indexOf('function bjStuck('); vm.runInContext(src.slice(ni, src.indexOf('function bjWhy(', ni)), ctx); } // R374: 카드 이름 칸 = bjName
const ei = src.indexOf('function elT('); const elSrc = ei < 0 ? '' : src.slice(ei, src.indexOf('setInterval(elTick', ei)); vm.runInContext(elSrc, ctx);
const cards = () => vm.runInContext("bjRunCards(a=>'['+a+']')", ctx);
chk('자료 없음 = 카드 없음', cards().length === 0); ctx.bjD = { st: null, prog: null }; chk('진행 중 없음 = 카드 없음', cards().length === 0);
ctx.bjD = { st: { title: '옮기기', phase: 'run' }, prog: { done: 16, total: 39, pct: 41, curs: [{ no: 17, title: '확인 목록', step: '반영 전 점검', sec: 80 }], next: { no: 18, title: '다음 안' } } };
let h = cards()[0]; // 2026-12-10 사용자 지시: 실행 줄 = Script/AI Agent 뒤 상태 칩, 진행 시간은 줄 오른쪽(a-sp)
 chk('진행 16/39, 지금 항목, 점검 단계 = Script', /16\/39 완료/.test(h) && /\[script\] <span class="a-st chk">점검 중<\/span> 17번 확인 목록/.test(h) && /반영 전 점검/.test(h) && /다음 18번/.test(h), h.length);
chk('2026-12-10 상태 칩 뒤 항목, 진행 시간은 줄 오른쪽 끝', /<div class="a-l3 a-l3r"><span class="a-l3t">\[script\] <span class="a-st chk">/.test(h) && /<span class="a-sp"><span class="el"[^>]*>[^<]*<\/span>째<\/span><\/div>|<span class="a-sp">[^<]+째<\/span><\/div>/.test(h), h.slice(0, 700));
{ ctx.bjD.prog.curs = [{ no: 70, title: 'S8 재발 판정', step: 'AI 가 고치는 중', sec: 267 }]; const x = cards()[0]; chk('2026-12-10 AI 가 고치는 중 = AI Agent 뒤 실행 중 칩', /\[claude\] <span class="a-st run">실행 중<\/span> 70번 S8 재발 판정 · AI 가 고치는 중<\/span><span class="a-sp">/.test(x), x.slice(0, 700));
  ctx.bjD.prog.curs = [{ no: 70, title: 'S8', step: 'AI 끝, 게이트 대기', sec: 30 }]; const y = cards()[0]; chk('2026-12-10 게이트 대기 = 대기 칩', /<span class="a-st wait">대기<\/span> 70번/.test(y), y.slice(0, 500));
  ctx.bjD.prog.curs = [{ no: 17, title: '확인 목록', step: '반영 전 점검', sec: 80 }]; }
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
  const els = [{ dataset: { t0: String(T) }, textContent: '79초' }]; ctx.document = { querySelectorAll: q => String(q).split(',').map(s => s.trim()).includes('#bRun .el') ? els : [] }; ctx.Date = { now: () => T + 83000 }; ev('elTick()'); chk('R311 1초 갱신', els[0].textContent === '83초', els[0].textContent); }
// 개선안 20261210225006_SELF: 대기 목록(#bWait) 경과도 1초 갱신
{ const tk = src.slice(src.indexOf('function elTick('), src.indexOf('setInterval(elTick')); const aw = src.slice(src.indexOf('function aWait('), src.indexOf('function aWait(') + 400);
  chk('R311 대기 목록 1초 갱신', /querySelectorAll\('[^']*#bWait \.el[^']*'\)/.test(tk) && aw.includes("elT(elAt('w'+(x.screen||'')+'|'+(x.kind||''),x,d.at),x.sec)") && !aw.includes("a-tm\">'+aDur(x.sec)"), tk.slice(0, 120)); }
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
  const z = { KO: true, bjD: null, lastBoard: null, BJP: ctx.BJP, window: {}, $: id => el[id] }; vm.createContext(z); vm.runInContext(bjShowSrc, z); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('/* 2026-11-30 사용자: ', a)), z);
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
  vm.runInContext(bjShowSrc, z); vm.runInContext(a < 0 ? '' : src.slice(a, src.indexOf('function aRun(', a)).replace(/const rt/g, 'var rt'), z);
  const ev = x => { try { return vm.runInContext(x, z); } catch (e) { return e.message; } };
  const reset = () => { for (const k of ['rtS', 'rtA', 'rtV', 'rtC']) ev(`for(const q of Object.keys(${k})) delete ${k}[q]`); Object.assign(z, { bjD: null, scSt: null, vsMeta: null, props: [], now: 1000000 }); };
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
  // 개선안 20261202035714_SELF: status().runSince 가 있으면 도중에 창을 열어도 경과를 그 시각부터
  reset(); z.scSt = { running: true, runSince: '2026-12-02 05:00:00', result: { at: 'A' } }; z.m = { status: z.scSt, progress: 'S2 시험' }; ev('scTrack(m)'); c = cards2();
  chk('20261202035714_SELF 도중에 창을 엶 + runSince = 경과', c.length === 1 && /경과/.test(c[0]) && c[0].includes('T' + Date.parse('2026-12-02 05:00:00')), c[0]);
  reset(); z.scSt = { applying: true, applyIds: ['P2'] }; z.props = [{ id: 'P1', title: '가 안', auto: true, status: 'approved', autoMs: 7 }, { id: 'P2', title: '나 안', status: 'applying', autoMs: 9 }]; z.m = { status: z.scSt }; ev('scTrack(m)'); c = cards2();
  chk('20261202035714_SELF applyIds = 그 안만 게이트 카드', c.length === 1 && /나 안/.test(c[0]) && /P2/.test(c[0]) && !/가 안/.test(c[0]), c[0]);
  { const ss = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8'); const st = ss.slice(ss.indexOf('function status()'), ss.indexOf('function status()') + 300);
    chk('20261202035714_SELF status 에 runSince, applyIds', /runSince: running \? runSince : ''/.test(st) && /applyIds: applying \? applyIds\.slice\(\) : \[\]/.test(st));
    chk('20261202035714_SELF run 시작 때 기록, 끝나면 비움', /runSince = nowLocal\(\);[^\n]*\n\s*running = \(async/.test(ss) && /finally \{ running = null; runSince = ''; \}/.test(ss));
    chk('20261202035714_SELF 반영 시작 때 id 기록, 끝나면 비움', (ss.match(/applying = true; applyIds = /g) || []).length === 2 && (ss.match(/applying = false; applyIds = \[\];/g) || []).length === 2);
    // 개선안 20261202053230_SELF: autoApplyNext 끝 알림은 applying 을 비운 뒤(finally 의 flushEnd) 나감. try 안에서 바로 부르지 않음
    { const a = ss.slice(ss.indexOf('const fin = []; const flushEnd'), ss.indexOf('/** 창 로드 기록이 있는')); const lines = a.split('\n');
      const endLines = lines.filter(l => /notifier\(|say\('auto', \{ text: `자가 보완 (?:병렬 반영 끝|자동 반영 \$)/.test(l));
      const deferred = endLines.every(l => /fin\.push\(\(\) => /.test(l) || /\}\); \}\);\s*$/.test(l));
      chk('20261202053230_SELF 반영 끝 알림 = applying 비운 뒤', a.length > 0 && endLines.length === 3 && deferred && (a.match(/fin\.push\(/g) || []).length === 2 && (a.match(/applying = false; applyIds = \[\]; (?:lastAutoApplyEndMs = Date\.now\(\); )?flushEnd\(\);/g) || []).length === 2, JSON.stringify({ n: endLines.length, deferred })); } }
  reset(); z.scSt = { applying: true }; z.props = [{ id: 'P1', title: '가 안', auto: true, status: 'approved', autoMs: 7 }, { id: 'P2', title: '나 안', auto: true, status: 'pending' }]; z.m = { status: z.scSt }; ev('scTrack(m)'); c = cards2();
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
  // 개선안 20261212092759_SELF(사용자 지시 R546): 실행 카드 4종이 같은 종료 판정 함수 rtAlive 를 씀. 다시 물은 뒤 1분 무응답 = 끝남, 답이 오면 유지
  { const posts = []; z.vscode = { postMessage: m => posts.push(m.type) };
    const silent = (nm, set) => { reset(); posts.length = 0; set(); chk('R546 ' + nm + ' 카드 있음', cards2().length === 1);
      z.now += 121000; chk('R546 ' + nm + ' 2분 무알림 = 다시 묻고 카드 유지', cards2().length === 1 && posts.join() === 'orch:selfGet', posts.join());
      z.now += 30000; chk('R546 ' + nm + ' 30초 뒤 = 다시 묻지 않음, 카드 유지', cards2().length === 1 && posts.length === 1);
      set(); z.now += 100000; chk('R546 ' + nm + ' 실행 중 답이 옴 = 카드 유지', cards2().length === 1 && posts.length === 1);
      z.now += 21000; cards2(); z.now += 61000; chk('R546 ' + nm + ' 물은 뒤 1분 무응답 = 카드 없음, 1분마다 다시 물음', cards2().length === 0 && posts.length === 3, String(posts.length));
      z.now += 5000; chk('R546 ' + nm + ' 다시 물어도 답 없으면 카드 없음 유지', cards2().length === 0);
      set(); chk('R546 ' + nm + ' 늦은 답 = 카드 다시 보임', cards2().length === 1); };
    silent('자가진단', () => sc(true, 'A', 'S2 시험'));
    silent('개선안 반영', () => { z.scSt = { applying: true, applyIds: ['P1'] }; z.props = [{ id: 'P1', title: '가 안', status: 'applying', autoMs: 7 }]; z.m = { status: z.scSt }; ev('scTrack(m)'); });
    const et = src.slice(src.indexOf('function etcRunCards('), src.indexOf('function aRun(')); chk('R546 카드 4종 = rtAlive, 따로 잰 시간 조건 없음', ['rtS', 'rtA', 'rtV', 'rtC'].every(k => et.includes('rtAlive(' + k + ',now)')) && !/\.seen\s*[<>]|-rt\w\.seen/.test(et)); }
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
// 2026-12-10 R319(개선안 20261201090238_SELF_3): BATCH JOB 시작 단추 = 누르면 잠금, started 응답이나 15초 뒤 풂, 잠긴 동안 두 번째 누름은 요청 안 보냄
{ const a = src.indexOf('let bjLockT=0;'); const b = src.indexOf("$('bjGo').onclick=", a); const e = src.indexOf('\n', b);
  const btn = { dataset: {}, textContent: '시작', disabled: false }; const sent = []; let timer = null; const k = { KO: true, $: id => id === 'bjGo' ? btn : null, vscode: { postMessage: m => sent.push(m) }, setTimeout: (f, ms) => { timer = { f, ms }; return 1; }, clearTimeout: () => { timer = null; } };
  k.$ = id => id === 'bjGo' ? btn : { value: 'x', checked: false, querySelectorAll: () => [] }; vm.createContext(k);
  try { vm.runInContext(a < 0 || b < 0 ? 'throw new Error("bjLock 없음")' : src.slice(a, e), k); } catch (x) { chk('R319 bjLock 코드 읽기', false, x.message); }
  btn.onclick && btn.onclick(); chk('R319 누르면 잠금, 접수하는 중, 요청 1건', btn.disabled === true && btn.textContent === '접수하는 중' && sent.length === 1 && sent[0].type === 'orch:batchStart', JSON.stringify({ d: btn.disabled, t: btn.textContent, n: sent.length }));
  btn.onclick && btn.onclick(); chk('R319 잠긴 동안 두 번째 누름 = 요청 안 보냄', sent.length === 1, sent.length);
  chk('R319 15초 자동 해제 예약', !!timer && timer.ms === 15000);
  timer && timer.f(); chk('R319 15초 뒤 풂, 글자 되돌림', btn.disabled === false && btn.textContent === '시작');
  btn.onclick && btn.onclick(); vm.runInContext('bjLock(false)', k); chk('R319 응답으로 풂 = 예약 취소', btn.disabled === false && btn.textContent === '시작' && timer === null);
  chk('R319 paintBatch 가 started 값이 있으면 풂', src.includes("function paintBatch(d){ if(!d) return; if('started' in d) bjLock(false);")); }
// 2026-12-11 R373(개선안 20261204034727_SELF): 상단 실행 중 글(bjBusy)에 BATCH JOB 요청 이름
{ const a = src.indexOf('function bjBusy('); const b = vm.createContext({ KO: true, BJP: { run: ['순차 진행', 'run'] }, bjD: null }); vm.runInContext(bjShowSrc, b); vm.runInContext(src.slice(a, src.indexOf('function aRunChip(', a)), b);
  const run = d => { b.bjD = d; return vm.runInContext('bjBusy()', b); };
  const pr = { done: 3, total: 9, curs: [{ no: 4, step: 'AI 가 고치는 중' }] };
  const x1 = run({ st: { title: '종전 이름', phase: 'run' }, proj: { title: '보완 요청 <A>' }, prog: pr }); chk('R373 요청 이름(proj.title) = BATCH JOB 뒤, 진행 앞, HTML 아닌 글자', x1 === 'BATCH JOB 보완 요청 <A> 3/9 4번 AI 가 고치는 중', x1);
  const x2 = run({ st: { title: '속도 묶음', phase: 'run' }, prog: pr }); chk('R373 proj 없음 = st.title', x2.startsWith('BATCH JOB 속도 묶음 3/9'), x2);
  const x3 = run({ st: { topic: '보완', phase: 'run' }, prog: pr }); chk('R373 title 없음 = topic', x3.startsWith('BATCH JOB 보완 3/9'), x3);
  const x4 = run({ st: { phase: 'run' }, prog: pr }); chk('R373 이름 없음 = 종전 글', x4.startsWith('BATCH JOB 3/9 '), x4);
  chk('R373 60자 자르기 전에 이름이 앞', /const b2=b\.length>60\?b\.slice\(0,60\)/.test(src) && x1.indexOf('보완 요청') >= 0 && x1.indexOf('보완 요청') < x1.indexOf('3/9')); }
// 2026-12-11 R374(개선안 20261204034728_SELF): 이름 옆 = 전체 요청 목록 진행률, 요청 안 진행률 = 막대 아래 줄
{ ctx.bjD = { st: { title: '종전 이름', phase: 'run' }, proj: { title: '보완 요청 <A>', group: '보완', done: 2, total: 5, pct: 40, running: true }, prog: { done: 3, total: 9, pct: 33, curs: [{ no: 4, title: 'x', step: 'AI 가 고치는 중', sec: 5 }] } };
  const h1 = cards()[0]; const l1 = (h1.match(/<div class="a-l1">[\s\S]*?<\/div>/) || [''])[0];
  chk('R374 이름 칸 = 요청 이름 + 전체 2/5 (40%)', /보완 요청 &lt;A>/.test(l1) && /전체 2\/5 \(40%\)/.test(l1), l1);
  chk('R374 이름 줄에 요청 안 3/9 없음', !/3\/9/.test(l1), l1);
  chk('R374 요청 안 3/9 = 막대 바로 아래 줄', /<div class="a-bar"><i[^>]*><\/i><\/div><div class="a-l3 a-bjin">이 요청 안 3\/9 완료<\/div>/.test(h1), h1.slice(0, 900));
  ctx.bjD.proj = null; const h2 = cards()[0]; const l2 = (h2.match(/<div class="a-l1">[\s\S]*?<\/div>/) || [''])[0];
  chk('R374 proj 없음 = st.title, 요청 안 진행률은 아래 줄', /<b>종전 이름<\/b>/.test(l2) && /이 요청 안 3\/9 완료/.test(h2), l2); }
/* 개선안 20261213170854_SELF(사용자 지시 R586): 실행 카드 머리 줄 = 이름 바로 뒤 상태 칩(실행 중, 대기) + 경과 시간 */
{ const i2 = src.indexOf('function aStChip('), j2 = src.indexOf('function aRun(', i2);
  chk('R586 공용 칩 함수 있음', i2 > 0 && j2 > i2);
  const ctx2 = { KO: true, esc: x => String(x == null ? '' : x).replace(/</g, '&lt;').replace(/"/g, '&quot;') }; vm.createContext(ctx2); vm.runInContext(src.slice(i2, j2), ctx2);
  const ev2 = x => vm.runInContext(x, ctx2);
  chk('R586 실행 중 칩', ev2('aStChip(aStRun())') === '<span class="a-st run">실행 중</span>');
  const w = ev2('aStChip(aChainSt({screen:"SCP0028"},{waits:[{screen:"SCP0028",kind:"load",why:"부하 입장 대기"}]}))');
  chk('R586 체인 대기 = 같은 화면 대기 사유', w === '<span class="a-st wait" title="부하 입장 대기">대기 · 부하 입장 대기</span>', w);
  chk('R586 체인 다른 화면 대기 = 실행 중', ev2('aChainSt({screen:"SCP0028"},{waits:[{screen:"SSP0014",why:"잠금"}]})[0]') === 'run');
  chk('R586 대기 사유 없으면 종류', ev2('aChainSt({screen:"A"},{waits:[{screen:"A",kind:"lock"}]})[1]') === '대기 · lock');
  chk('R586 waits 없음 = 실행 중', ev2('aChainSt({screen:"A"},{})[0]') === 'run');
  chk('R586 BATCH JOB 칩이 공용 함수를 씀', /const chip=aStChip;/.test(src));
  const aRunSrc = src.slice(src.indexOf('function aRun(d){'), src.indexOf('for(const r of d.resume||[])'));
  chk('R586 체인 카드 이름 뒤 칩, 경과', /<b>'\+esc\(c\.screen\|\|\(c\.win==='vma'\?\(c\.title\|\|'VMA'\):'-'\)\)\+'<\/b>'\+aStChip\(aChainSt\(c,d\)\)\+'<span class="a-sp">/.test(aRunSrc));
  chk('R586 VMW 작업 running 0 = 대기', /<b>'\+'VMW'\+'<\/b>'\+aStChip\(\(j\.running\|\|0\)>0\?aStRun\(\):aStWait\(''\)\)\+'<span class="a-sp">/.test(aRunSrc));
  chk('R586 AI 카드 이름 뒤 칩', /replace\('<\/b>',function\(m\)\{ return m\+aStChip\(aStRun\(\)\)\+'<span class="a-sp">/.test(aRunSrc));
  chk('R586 스크립트 카드 이름 뒤 칩', /'<\/b>'\+aStChip\(aStRun\(\)\)\+'<span class="a-sp">'\+elT\(elAt\('p'/.test(aRunSrc));
  chk('R586 etc card() 이름 뒤 칩', /<b>'\+nm\+'<\/b>'\+aStChip\(st\|\|aStRun\(\)\)\+'<span class="a-sp">/.test(src)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
