// 2026-12-04 사용자 지시 'JARVIS 모드 BATCH JOB 목록 열 너비 배분': 좁은 칸에서 항목 열이 남는 폭을 가짐
//   사용: node test/t_jv_bj_cols.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const j = fs.readFileSync(path.join(dir, 'orch-jarvis.js'), 'utf8');
const w = n => { const m = new RegExp('body\\.jv #jvDockBj \\.bj-t th:nth-child\\(' + n + '\\)\\{width:(\\d+)px\\}').exec(j); return m ? Number(m[1]) : 0; };
const fixed = w(1) + w(3) + w(4) + w(5) + w(6);
chk('JARVIS 칸 표 = table-layout fixed', j.includes('body.jv #jvDockBj .bj-t{table-layout:fixed}'));
chk('고정 열 5개 합 260px 이하(420px 칸에서 항목 열 150px 이상 남김)', fixed > 0 && fixed <= 260, String(fixed));
chk('상태 열 줄바꿈 허용', j.includes('body.jv #jvDockBj .bj-t td:nth-child(4),body.jv #jvDockBj .bj-t th{white-space:normal'));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
