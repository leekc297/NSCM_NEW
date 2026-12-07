// 2026-12-04 사용자 지시 '블랙홀의 홀 가운데 V 로고를 짙은 회색으로 은은하게, TOOLTIP 으로 MOUSE 올라가면 블랙홀을 영문으로' 시험(소스 확인)
//   사용: node test/t_jv_bh_v.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const s = fs.readFileSync(path.join(dir, 'orch-jarvis.js'), 'utf8'); const dh = s.slice(s.indexOf('function drawHole('), s.indexOf('function step('));
chk('① 검은 핵을 그린 뒤 가운데 V(짙은 회색 72,74,82, 투명도 0.55)', s.includes("const HOLE_V = '72,74,82';") && dh.indexOf("bx.strokeStyle = 'rgba(' + HOLE_V + ',0.55)'") > dh.indexOf("bx.arc(cx, cy, CR * 1.06, 0, TAU); bx.fill();") && dh.includes('bx.lineTo(cx, cy + CR * 0.4);'));
chk('② 툴팁 = Black Hole', s.includes("bh.title = 'Black Hole';") && !s.includes("bh.title = (typeof KO"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
