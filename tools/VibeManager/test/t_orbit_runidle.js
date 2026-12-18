// 2026-12-08 사용자 '지금 실행 중의 경우에도 작업중인 목록이 없으면 올빗 모드에서 좌측에 안보이도록' 시험
//   ① orchestra.js aRun: 재개 대기 카드 앞에서 실행 중 카드 수로 body.runidle 을 정함, 시작 값 runidle
//   ② orch-orbit.js CSS: ORBIT 모드 + runidle = 왼쪽 위 칸(jvDockRun) 숨김
//   ③ 판정 함수 동작: 카드 0개 = 숨김, 1개 = 보임, 재개 대기만 = 숨김
//   ④ bjIdle(개선안 20261212061653_SELF, R525): 왼쪽 아래 칸 숨김과 BATCH JOB 카드가 같은 판정을 씀, 시작 값 bjidle 과 자료 없음 판정이 같음
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x || '').slice(0, 300)); if (!c) ok = false; };
const oc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8'); const ob = fs.readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8');
const line = "{ const idle=!cards.length; if(document.body.classList.contains('runidle')!==idle){ document.body.classList.toggle('runidle',idle); if(window.jvDockLater) window.jvDockLater(); } }";
const iA = oc.indexOf('function aRun(d){'), iT = oc.indexOf(line, iA), iR = oc.indexOf('for(const r of d.resume||[]) cards.push(', iA);
chk('① aRun 안에서 재개 대기 카드 넣기 전에 runidle 판정', iA > 0 && iT > iA && iR > iT, `${iA} ${iT} ${iR}`);
chk('① 시작 값 body class 에 runidle', oc.includes('<body class="bjidle runidle">'));
chk('② ORBIT CSS 숨김 규칙', ob.includes('body.jv.runidle #jvDockRun{display:none!important}'));
const body = { cls: new Set(), classList: null }; body.classList = { contains: k => body.cls.has(k), toggle: (k, v) => { if (v) body.cls.add(k); else body.cls.delete(k); } };
let later = 0; const run = new Function('document', 'window', 'cards', line);
const win = { jvDockLater: () => { later++; } };
run({ body }, win, []); chk('③ 카드 0개 = runidle(숨김), 자리 다시 잡기 1회', body.cls.has('runidle') && later === 1);
run({ body }, win, ['<div>체인</div>']); chk('③ 카드 1개 = runidle 없음(보임), 자리 다시 잡기 2회', !body.cls.has('runidle') && later === 2);
run({ body }, win, ['<div>체인</div>']); chk('③ 같은 상태 = 다시 잡지 않음', later === 2);
{ const cut = (a, b) => { const i = oc.indexOf(a); return i < 0 ? '' : oc.slice(i, oc.indexOf(b, i)); };
  const code = cut('function bjShow(', 'function bjIdle(') + cut('function bjIdle(', '/** R354(') + cut('function bjStuck(', '/** 진행 중인 BATCH JOB 없음 판정') + cut('function bjRunCards(', '/* 2026-12-02 R312(') + cut('function aStChip(', 'function aRun(') + cut('let bjSent=', '// 개선안 20261205144956_VISION');
  const pre = "let bjD=D; const KO=true, BJP={run:['순차 진행','run'],wrap:['마무리','wrap']}, esc=x=>String(x==null?'':x), elT=(t,s)=>String(s), bjT0=()=>0, vscode={postMessage:m=>sent.push(m)}, $=()=>({querySelector:()=>null});";
  const go = (st, prog) => { const sent = []; try { const r = new Function('D', 'sent', pre + code + '; return { idle: bjIdle(D&&D.st,D&&D.prog), cards: bjRunCards(a=>a).length, rep: bjShownReport };')(st === undefined ? null : { st, prog }, sent); r.rep(); r.sent = sent[0] || {}; return r; } catch (e) { return { err: e.message, sent: {} }; } };
  const P = o => Object.assign({ done: 9, total: 9, pct: 100, curs: [], cur: null }, o); const st = { id: 'B1', title: 't', phase: 'run' };
  const t = (n, r, idle) => chk('④ ' + n + (idle ? ' = 숨김, 카드 0개' : ' = 칸 보임, 카드 1개'), r.idle === idle && r.cards === (idle ? 0 : 1), JSON.stringify(r));
  const none = go(); t('자료 없음(시작 값 bjidle 과 같음)', none, true); chk('④ 자료 없음 = 보고 id 빈 값', none.sent.id === '', JSON.stringify(none)); t('진행 중 BATCH JOB 없음', go(null, null), true);
  const end = go(st, P()); t('항목 다 끝남, 마무리 전(run)', end, true);
  chk('④ 카드를 숨긴 BATCH JOB 도 id, 단계, 완료 수 보고(U37 누락 아님)', end.sent.id === 'B1' && end.sent.phase === 'run' && end.sent.done === 9 && end.sent.total === 9, JSON.stringify(end.sent));
  t('다 끝났지만 진행 항목 있음(curs)', go(st, P({ curs: [{ no: 9, title: 'x', step: '점검' }] })), false); t('다 끝났지만 진행 항목 있음(cur)', go(st, P({ cur: { no: 9, title: 'x', step: '점검' } })), false);
  const mid = go(st, P({ done: 3 })); t('항목 남음(대기 구간)', mid, false); chk('④ 보여야 할 카드가 없으면 보고 id 빈 값(U37 감지 유지)', mid.sent.id === '', JSON.stringify(mid.sent));
  t('마무리 단계(wrap)', go({ id: 'B1', title: 't', phase: 'wrap' }, P()), false); t('항목 0건(run)', go(st, P({ done: 0, total: 0 })), false);
  chk('④ 두 곳이 bjIdle 을 부름', oc.includes('const idle=bjIdle(s,p); if(') && oc.includes('if(bjIdle(s,p)) return [];')); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
