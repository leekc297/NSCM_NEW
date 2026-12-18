// 개선안 20261214230647_VISION 시험: workbench.js 화면 전송 작업 5종(postBoard, postBatch, postRoles, postProposals, postIncidents)이 멈춤 기록(host-lag.js)에 이름을 남김
//   ① 소스: 5개 함수가 각각 lagWrap('화면 전송 …') 으로 감싸짐
//   ② 실행: workbench.js 의 hostLag, lagWrap 줄을 그대로 꺼내 돌림. 5개 이름이 끝난 작업 목록에 남음, 함수가 오류를 내도 끝 표시가 남음
//   ③ host-lag.js 를 읽지 못하면 함수만 실행하고 값을 그대로 돌려줌
//   사용: node test/t_host_lag_post.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');

// ① 소스 확인
const NAMES = {
  postBoard: [/const postBoard = onlySeen => lagWrap\('([^']+)'/, '화면 전송 상황판'],
  postBatch: [/wb\.postBatch = extra => lagWrap\('([^']+)'/, '화면 전송 BATCH JOB'],
  postRoles: [/wb\.postRoles = \(\) => lagWrap\('([^']+)'/, '화면 전송 역할'],
  postProposals: [/wb\.postProposals = \(\) => lagWrap\('([^']+)'/, '화면 전송 개선안'],
  postIncidents: [/wb\.postIncidents = fresh => lagWrap\('([^']+)'/, '화면 전송 사건'],
};
const got = {};
for (const [fn, [re, want]] of Object.entries(NAMES)) { const m = src.match(re); got[fn] = m ? m[1] : ''; chk(`① ${fn} 감쌈`, got[fn] === want, got[fn] || '감싸지 않음'); }

// ② ③ 실행 확인: 소스의 두 줄을 꺼내 가짜 require 로 돌림
const lines = src.split(/\r?\n/);
const hl = lines.find(l => /^let hostLag = null; try \{ hostLag = require\('\.\/host-lag'\)/.test(l));
const lw = lines.find(l => /^const lagWrap = /.test(l));
chk('② hostLag 줄 있음', !!hl); chk('② lagWrap 줄 있음', !!lw);
const build = req => new Function('require', `${hl}\n${lw}\nreturn lagWrap;`)(req);
if (hl && lw) {
  const real = require(path.join(dir, 'host-lag.js'));
  const REG = global.__vmHostLag;
  const wrapReal = build(m => (m === './host-lag' ? real : require(m)));
  const t0 = Date.now();
  for (const fn of Object.keys(NAMES)) { const v = wrapReal(got[fn] || fn, () => 7); chk(`② ${fn} 값 그대로`, v === 7, String(v)); }
  const names = new Set(REG.recent.filter(r => r.t1 >= t0).map(r => r.name));
  for (const fn of Object.keys(NAMES)) chk(`② ${fn} 이름 기록`, names.has(NAMES[fn][1]), [...names].join(','));
  let thrown = false; const before = REG.active.size;
  try { wrapReal('화면 전송 오류 시험', () => { throw new Error('x'); }); } catch { thrown = true; }
  chk('② 오류 전달', thrown);
  chk('② 오류 뒤 끝 표시', REG.active.size === before && REG.recent.some(r => r.name === '화면 전송 오류 시험'), `active ${REG.active.size}`);
  const wrapNone = build(m => { if (m === './host-lag') throw new Error('no module'); return require(m); });
  let calls = 0; const v2 = wrapNone('화면 전송 상황판', () => { calls++; return 'ok'; });
  chk('③ 모듈 없음 = 함수만 실행', calls === 1 && v2 === 'ok', `${calls} ${v2}`);
  let t2 = false; try { wrapNone('x', () => { throw new Error('y'); }); } catch { t2 = true; }
  chk('③ 모듈 없음 = 오류 전달', t2);
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
