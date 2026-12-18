// 개선안 20261212110135_SELF: R356 상황판 사건 칸(orchestra.js paintKpi) 시험. 조치를 지시한 건(userAsked)은 사용자 확인 수와 경고 색에서 빼고 조치 지시 수로 셈
//   웹뷰 코드라 require 할 수 없어 함수 원문을 잘라 가짜 값으로 돌림. orchestra.js 의 앞뒤 글이 바뀌면 첫 줄에서 실패함
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
const a = src.indexOf('function paintKpi(){'); const b = src.indexOf('let tlHidden=false;', a);
chk('paintKpi 원문을 찾음', a >= 0 && b > a, `${a} ${b}`);
if (!ok) { console.log('FAIL'); process.exit(1); }
const make = new Function('lastBoard', 'incs', 'props', 'KO', '$', 'sec', 'show', src.slice(a, b) + '\nreturn paintKpi;');
/** 사건 칸의 class, 값, 아래 글 */
function inc(incs, KO) {
  const el = { innerHTML: '', querySelectorAll: () => [] };
  make({}, incs, [], KO, () => el, n => String(n), () => { })();
  const m = /<div class="([^"]*)"[^>]*data-go="inc"[^>]*>.*?<span class="kv">([^<]*)<\/span><span class="ks">([^<]*)<\/span>/.exec(el.innerHTML);
  return m ? { cls: m[1].trim(), val: m[2], sub: m[3] } : { cls: '', val: '', sub: el.innerHTML };
}
const asked = { id: 'I1', status: 'need-user', userAsked: true }; const need = { id: 'I2', status: 'need-user' };
let r = inc([asked, need], true);
chk('(가) 사용자 확인 2건 중 조치 지시 1건 = 경고 색, 값 2, 따로 셈', r.cls === 'kpi warn' && r.val === '2' && r.sub === '열림 0 · 사용자 확인 1 · 조치 지시 1', JSON.stringify(r));
r = inc([asked], true);
chk('(나) 조치 지시 1건만 = 경고 색 아님', r.cls === 'kpi on' && r.val === '1' && r.sub.endsWith('사용자 확인 0 · 조치 지시 1'), JSON.stringify(r));
r = inc([need], true);
chk('(다) 지시 없는 1건만 = 경고 색, 조치 지시 글 없음', r.cls === 'kpi warn' && r.val === '1' && r.sub === '열림 0 · 사용자 확인 1', JSON.stringify(r));
r = inc([asked, need], false);
chk('(라) 영어 표시', r.cls === 'kpi warn' && r.val === '2' && r.sub.endsWith('need user 1 · asked 1'), JSON.stringify(r));
console.log(ok ? 'ALL PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
