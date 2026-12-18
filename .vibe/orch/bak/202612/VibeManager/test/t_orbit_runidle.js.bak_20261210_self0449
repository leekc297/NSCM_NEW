// 2026-12-08 사용자 '지금 실행 중의 경우에도 작업중인 목록이 없으면 올빗 모드에서 좌측에 안보이도록' 시험
//   ① orchestra.js aRun: 재개 대기 카드 앞에서 실행 중 카드 수로 body.runidle 을 정함, 시작 값 runidle
//   ② orch-orbit.js CSS: ORBIT 모드 + runidle = 왼쪽 위 칸(jvDockRun) 숨김
//   ③ 판정 함수 동작: 카드 0개 = 숨김, 1개 = 보임, 재개 대기만 = 숨김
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
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
