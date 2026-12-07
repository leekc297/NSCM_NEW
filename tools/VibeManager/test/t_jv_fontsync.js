// 2026-12-04 사용자 지시 'JARVIS 모드에서 스크롤로 크기를 축소/확대 할때 은하의 핵과 객체들 폰트사이즈도 동기화. BOARD 가 표기될 때 왼쪽으로 축소된 형태에서도 같이 축소' 시험(소스 확인)
//   실측(Edge 1400×820, 11:5x): 기본 핵 92px 객체 25.3px · 휠 확대 113px 31.5px · 휠 축소 63px 17.8px · BOARD 열림 41px 11.3px
//   사용: node test/t_jv_fontsync.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const s = fs.readFileSync(path.join(dir, 'orch-jarvis.js'), 'utf8');
chk('① 글자 배율 = 휠 거리 × (지금 바깥 반지름 ÷ 오른쪽 칸 없을 때 반지름), 0.45~2 로 자름, 부드럽게 옮김(gC)', s.includes('tg = { cx: cx, cy: cy, R: R, R2: R2, fz: S / Sf }') && s.includes('fz = gC.fz;') && s.includes('fz = Math.max(0.45, Math.min(2, fz * dist)); jvFz = fz; core.style.scale = fz.toFixed(3);'));
chk('② 핵 = scale 속성(누름 애니메이션 transform 과 겹치지 않음), 항목 객체와 메뉴 객체 = 크기 배율에 곱함', s.includes("const s = (0.72 + 0.38 * k) * (on1 ? 1.12 : 1) * fz0;") && s.includes("const s = (0.7 + 0.36 * k) * (j === armed ? 1.12 : 1) * fz0;"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
