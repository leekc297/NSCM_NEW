// 2026-12-04 사용자 지시 'ORBIT 모드 BATCH JOB 목록 열 너비 배분': 좁은 칸에서 항목 열이 남는 폭을 가짐
// 2026-12-13 20261213124847_SELF: 기본값과 같은 열 너비는 orch-orbit.js 에서 지움 → 너비 = orch-orbit.js 값, 없으면 orchestra.js 기본값
//   사용: node test/t_jv_bj_cols.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const j = fs.readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8');
const o = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
const wo = n => { const m = new RegExp('body\\.jv #jvDockBj \\.bj-t th:nth-child\\(' + n + '\\)\\{width:(\\d+)px\\}').exec(j); return m ? Number(m[1]) : 0; };
const wb = n => { const m = new RegExp('(?:^|[}\\n])\\.bj-t th:nth-child\\(' + n + '\\)\\{width:(\\d+)px\\}').exec(o); return m ? Number(m[1]) : 0; };
const w = n => wo(n) || wb(n);
const cols = [1, 3, 4, 5, 6];
const fixed = cols.reduce((s, n) => s + w(n), 0);
chk('ORBIT 칸 표 = table-layout fixed', j.includes('body.jv #jvDockBj .bj-t{table-layout:fixed}'));
chk('고정 열 5개 모두 너비 있음(orch-orbit.js 또는 orchestra.js 기본값)', cols.every(n => w(n) > 0), cols.map(n => n + ':' + w(n)).join(' '));
chk('고정 열 5개 합 260px 이하(420px 칸에서 항목 열 150px 이상 남김)', fixed > 0 && fixed <= 260, String(fixed));
chk('상태 열 줄바꿈 허용', j.includes('body.jv #jvDockBj .bj-t td:nth-child(4),body.jv #jvDockBj .bj-t th{white-space:normal'));
chk('시작, 걸린 시간 열 줄바꿈 허용(nowrap 넘침 10px)', j.includes('body.jv #jvDockBj .bj-t td:nth-child(5),body.jv #jvDockBj .bj-t td:nth-child(6){white-space:normal'));
chk('기본값과 같은 열 너비 규칙 없음(1, 3, 5, 6열)', [1, 3, 5, 6].every(n => !wo(n) || wo(n) !== wb(n)), [1, 3, 5, 6].map(n => n + ':' + wo(n)).join(' '));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
