// 개선안 20261212072622_VISION: PULSE 움직임 정책 표(orch-orbit.js MOTION_POLICY)
//   움직임 줄이기(reduce true)일 때 구 회전, 궤도, 로봇은 움직이고 나머지 효과는 끔. 웹뷰 스크립트는 효과마다 reduce 를 따로 보지 않고 표(JV_MOTION)를 봄
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const o = require(path.join(dir, 'orch-orbit.js')); const src = fs.readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8');
const M = o.MOTION_POLICY || {};
chk('정책 표 있음', M && typeof M === 'object' && Object.keys(M).length >= 3, JSON.stringify(M));
chk('reduce true 일 때 구 회전 유지(spin true)', M.spin === true);
chk('reduce true 일 때 궤도 유지(ring true)', M.ring === true);
chk('reduce true 일 때 로봇 유지(robot true)', M.robot === true);
chk('나머지 효과 끔(bjScroll, blackhole, meteor, dust, zoomRing)', ['bjScroll', 'blackhole', 'meteor', 'dust', 'zoomRing'].every(k => M[k] === false));
const s = o.script({});
chk('웹뷰 스크립트에 JV_MOTION = 정책 표 그대로', s.includes('const JV_MOTION = ' + JSON.stringify(M) + ';'));
chk('JV_MOTION 이 client, bhClient, hopClient 보다 먼저 선언됨', s.indexOf('const JV_MOTION') >= 0 && s.indexOf('const JV_MOTION') < s.indexOf('(' + o.bhClient.toString()));
const cl = o.client.toString(), bh = o.bhClient.toString(), hop = o.hopClient.toString();
chk('구 회전 줄 = 정책 spin 으로 판정', /rotY \+= dt \* 0\.00012/.test(cl) && /\(!reduce \|\| JV_MOTION\.spin\)\) rotY \+= dt/.test(cl));
chk('궤도 줄 = 정책 ring 으로 판정', /\(!reduce \|\| JV_MOTION\.ring\) && !ringHold/.test(cl));
chk('로봇 시작 = 정책 robot 으로 판정', /function hopStart\(\) \{ if \(reduce && !JV_MOTION\.robot\) return;/.test(hop));
// reduce 를 표 없이 단독으로 보는 줄이 남지 않음(선언 줄, 진단 기록 줄 제외)
const bare = [cl, bh, hop].join('\n').split('\n').filter(l => /\breduce\b/.test(l) && !/const reduce = /.test(l) && !/reduce: reduce/.test(l) && !/^\s*\/\//.test(l) && !/JV_MOTION\./.test(l));
chk('reduce 단독 판정 줄 0개', bare.length === 0, bare.map(l => l.trim().slice(0, 100)).join(' | '));
// 정책 적용 모의: reduce true 에서 회전 조건식 값
const JV_MOTION = M; const reduce = true;
chk('모의 reduce true: 회전 참, 궤도 참, 로봇 시작 참, 블랙홀 거짓', (!reduce || JV_MOTION.spin) === true && (!reduce || JV_MOTION.ring) === true && !(reduce && !JV_MOTION.robot) === true && !(reduce && !JV_MOTION.blackhole) === false);
chk('orch-orbit.js 표 주석에 개선안 id', /개선안 20261212072622_VISION/.test(src));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
