// 2026-12-04 사용자 지시 'ORBIT 오른쪽 위 블랙홀 · 끝난 실행 = 운석 → 별똥별처럼 흘러 블랙홀에 흡수'
//   사용: node test/t_jv_blackhole.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const J = require(path.join(dir, 'orch-orbit'));
const T = (k) => k;
const mk = J.markup(T); const css = J.css(); const sc = J.script(); const bh = J.bhClient.toString(); const cl = J.client.toString();
chk('① 블랙홀 그림판 = 무대(#jvStage) 안 1개', (mk.match(/id="jvBH"/g) || []).length === 1 && mk.indexOf('id="jvBH"') > mk.indexOf('id="jvStage"') && mk.indexOf('id="jvBH"') < mk.indexOf('id="jvLines"'));
chk('① 운석 그림판 = 화면 전체 위층 1개, 누름 통과', (mk.match(/id="jvMet"/g) || []).length === 1 && /body\.jv #jvMet\{display:block;position:fixed;inset:0;[^}]*z-index:90\}/.test(css) && /#jvBH,#jvMet\{display:none;pointer-events:none\}/.test(css));
chk('① 블랙홀 자리 = 무대 오른쪽 위 모서리에 바짝(위, 오른쪽 -104px = 중심이 모서리에서 46px), 칸 뒤(z-index 0)', /body\.jv #jvBH\{display:block;position:absolute;top:-104px;right:-104px;[^}]*z-index:0;/.test(css));
chk('② 스크립트 순서 = 블랙홀 먼저, 그다음 ORBIT 본체', sc.indexOf('function bhClient(') >= 0 && sc.indexOf('function bhClient(') < sc.indexOf('function client('));
let perr = ''; try { new Function('const $ = function () { return null; };' + sc.replace(/^const JV_OBJS[\s\S]*?\n\(function bhClient/, '(function bhClient').split('\n(function client(')[0]); } catch (e) { perr = e.message; }
chk('② 블랙홀 코드 구문', !perr, perr);
chk('② ORBIT 켜고 끌 때 블랙홀 시작, 멈춤', /if \(window\.jvBH\) \{ if \(on\) window\.jvBH\.start\(\); else window\.jvBH\.stop\(\); \}/.test(cl));
chk('③ 그림 = 가운데 V 핵 틀(검은 원 지름 30px = 종전 1/3, 빨려 드는 거리도 같은 비율, 누름 범위 28px, 테 1px, 안으로 줄어드는 고리, 천천히 도는 호 2개, 회색 먼지), 화려한 원반·별 없음', /const CR = R \* 1\.9 \/ 3 \* 0\.75;/.test(bh) && /CR \* 3\.4\) \|\| u >= 1/.test(bh) && /Math\.max\(28, CR \* 1\.25\)/.test(bh) && /사건의 지평선/.test(bh) && /천천히 도는 호 2개/.test(bh) && /안으로 줄어드는 고리/.test(bh) && !/drawDisk|stars|newDisk/.test(bh) && /if \(d\.r < CR \* 1\.02\) \{ dust\[i\] = newDust\(false\)/.test(bh));
chk('④ 끝난 카드 감지 = 지금 실행 중(#bRun .a-card) 목록 변경, 키에 경과 시간 없음', /box\.querySelectorAll\('\.a-card'\)/.test(bh) && /new MutationObserver/.test(bh) && !/\.el'/.test(bh));
chk('④ 한 번에 운석 6개, 동시 12개까지', /n < 6 && spawn\(r\)/.test(bh) && /mets\.length >= 12/.test(bh));
chk('⑤ 운석 단계 = 카드 윤곽이 줄어 운석 → 위로 휘었다 떨어짐(빨라짐) → 가까이서 나선 흡수, 빛 고리 번쩍임', /m\.ph === 0/.test(bh) && /function ease\(u\)/.test(bh) && /m\.ph = 2/.test(bh) && /flare = 1; rings\.push/.test(bh));
chk('⑥ 움직임 줄이기 설정 = 정지 그림, 운석 없음', /if \(reduce && !JV_MOTION\.blackhole\) \{ drawHole\(0\); return; \}/.test(bh) && /if \(\(reduce && !JV_MOTION\.meteor\) \|\| !r/.test(bh) && require(path.join(dir, 'orch-orbit')).MOTION_POLICY.blackhole === false && require(path.join(dir, 'orch-orbit')).MOTION_POLICY.meteor === false); // 개선안 20261212072622_VISION 움직임 정책 표
chk('⑥ 창이 숨으면 그리기 멈춤(다시 보이면 이어감)', /document\.visibilityState !== 'hidden'\) raf = requestAnimationFrame\(bhTick\)/.test(bh));
chk('⑦ 밝은 테마 = 운석 진한 파랑, 테 색 진하게', /light = \/vscode-light\|vscode-high-contrast-light\//.test(bh) && /const rim = light \? '60,64,76' : '150,158,176'/.test(bh));
// 2026-12-04 08:10 사용자 지시 '색감 은은하게, 천천히 회전, 운석도 천천히'
chk('⑧ 회전 천천히(한 바퀴 약 18초), 먼지 빨려 듦 느리게', /spin \+= dt \* 0\.00035/.test(bh) && /d\.r -= dt \* 0\.004/.test(bh));
chk('⑧ 운석 = 운석 되기 1.4초, 흐름 12~16초, 흡수 3초(08:10 판의 2배)', /if \(m\.t >= 1400\)/.test(bh) && /dur: 12000 \+ Math\.random\(\) \* 4000/.test(bh) && /m\.t \/ 3000\); m\.ang/.test(bh));
chk('⑨ 블랙홀 거의 안 보이게(자세히 보면 보임) = 투명도 0.34, 흐림 0.8px, 확대 모드 0.2', /body\.jv\.jvzoom #jvBH\{opacity:\.2\}/.test(css) && /z-index:0;opacity:\.34;filter:blur\(\.8px\);pointer-events:auto\}/.test(css));
chk('⑨ ORBIT 객체 = 오른쪽 칸 없을 때 왼쪽으로 폭 6%(90px 까지)', /let cx = L0 \+ Wb \/ 2 - \(open \? 0 : Math\.min\(90, Wb \* 0\.06\)\)/.test(cl));
chk('⑩ 궤도 = 블랙홀 둘레 큰 호(화면 안쪽 왼쪽 → 아래로 돎, 처음 바깥으로 부풂, 흡수 나선도 같은 방향, 가장자리 안으로 부드럽게 눌림)', /m\.sw = Math\.max\(Math\.PI \* 0\.3, m\.a0 - \(m\.rnd \? m\.rnd\.ae : Math\.PI \* 0\.58\)\)/.test(bh) && /const ang = m\.a0 - m\.sw \* \(0\.25 \* u \+ 0\.75 \* Math\.pow\(s, q\.pw\)\) \+ q\.ta \* env \*/.test(bh) && /m\.r0 \* q\.bg \* Math\.sin/.test(bh) && /m\.ang -= dt \*/.test(bh) && /-soft\(-dx, T\.x - 40\)/.test(bh) && /soft\(dy, vh - T\.y - 50\)/.test(bh) && /function soft\(x, L\) \{[^}]*Math\.tanh/.test(bh));
// 2026-12-04 09:2x 사용자 지시 '흐르기 시작할 때 각지게 꺾이는 곳 없게'
chk('⑬ 시작 이음 = 카드 자리와 궤도 시작점 차이를 흐름 앞쪽에서 부드럽게 0 으로(튀는 점 없음)', /const P0 = orbit\(m, 0, T\); m\.ox = m\.sx - P0\[0\]; m\.oy = m\.sy - P0\[1\];/.test(bh) && /fo = 1 - s;/.test(bh) && /P\[0\] \+ m\.ox \* fo/.test(bh) && /P\[1\] \+ m\.oy \* fo/.test(bh));
chk('⑩ 색 은은하게 = 꼬리 회청색 밝기 0.4, 머리 5px', /\(q \* q \* 0\.4 \* fade\)/.test(bh) && /hr = Math\.max\(1\.2, 5 \* kk\)/.test(bh) && /mx\.arc\(m\.x, m\.y, hr, 0, TAU\)/.test(bh) && !/rgba\(140,190,255/.test(bh));
chk('⑪ 검은 원 누르면 미리 보기 운석(카드는 그대로, 원 밖 누름은 무대로 넘김)', /function demo\(\)/.test(bh) && /if \(inCore\(e\)\) \{ e\.stopPropagation\(\); e\.preventDefault\(\); demo\(\); \}/.test(bh) && /pointer-events:auto\}/.test(css));
// 2026-12-04 09:1x 사용자 지시 '블랙홀은 3D 로 저 뒤쪽, 운석이 오른쪽에서 계속 가며 뒤로 멀어져 작아짐'
chk('⑫ 깊이 = 흐름 45% 뒤부터 0.22 까지 작아짐, 흡수 때 0.04, 꼬리 굵기와 밝기도 깊이 따라', /m\.k = 1 - 0\.78 \* dz \* dz \* \(3 - 2 \* dz\)/.test(bh) && /\(u - 0\.45\) \/ 0\.55/.test(bh) && /m\.k = m\.k0 \* \(1 - u\) \+ 0\.04 \* u/.test(bh) && /mx\.lineWidth = \(0\.3 \+ q \* 2\.2\) \* b\.k/.test(bh) && /\* \(0\.45 \+ 0\.55 \* kk\)/.test(bh) && /Math\.sin\(m\.ang\) \* rr \* sq;/.test(bh) && /sq = sq0 \* \(1 - sqs\) \+ 0\.5 \* sqs/.test(bh)); // R446 세로 눌림 1 → 0.5 전환
// 2026-12-04 09:3x 사용자 지시 '별똥별 궤적을 불규칙하게(재미)'
chk('⑭ 불규칙 궤적 = 운석마다 부풂, 끝 각도, 감김, 세로 눌림, 출렁임을 다르게 뽑음, 출렁임은 출발과 흡수 직전 0(꺾임 없음)', /function wild\(\)/.test(bh) && /rnd: wild\(\)/.test(bh) && /env = Math\.pow\(Math\.sin\(Math\.PI \* u\), 2\)/.test(bh) && /\(1 \+ q\.wa \* env \* Math\.sin\(TAU \* q\.wf \* u \+ q\.wp\)\)/.test(bh) && /Math\.sin\(ang\) \* rr \* q\.sq/.test(bh));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
