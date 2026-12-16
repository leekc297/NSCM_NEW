// 2026-12-10 사용자 지시 'VMA, VMU 에서 링크 파일을 열었을 때 상단에 해당 위치를 열 수 있도록 탐색기 버튼' 시험
//   ① 버튼(📁 탐색기) 문구 한/영 ② 클릭 = tab:explorer ③ 확장 처리 = explorer.exe /select ④ 경로 없는 탭(diff, html, flow)과 OS 열기 끈 탭은 숨김
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x || '')); if (!c) ok = false; };
const S = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('1 문구 영문 Explorer, 한글 탐색기', /explorer: 'Explorer', close: 'Close tab' \}, \{[^\]]*explorer: '탐색기'/.test(S));
chk('2 상단 막대에 OS 로 열기 다음 탐색기 버튼', /<button class="sec dt-os"><\/button><button class="sec dt-exp"><\/button><\/div>/.test(S) && /\.dt-exp'\)\.textContent='📁 '\+UI_TB\.explorer/.test(S));
chk('3 클릭 = tab:explorer 와 파일 경로', /\.dt-exp'\)\.onclick=\(\)=>vscode\.postMessage\(\{type:'tab:explorer',file:T\.path\}\)/.test(S));
chk('4 확장 처리', /case 'tab:explorer': revealInExplorer\(wb, m\.file\); break;/.test(S) && /cp\.spawn\('explorer\.exe', \[isDir \? `"\$\{f\}"` : `\/select,"\$\{f\}"`\]/.test(S));
chk('5 경로 없는 탭, OS 열기 끈 탭은 숨김', /\.dt-exp'\)\.style\.display=\(m\.canOS===false\|\|!m\.path\)\?'none':''/.test(S));
chk('6 없는 파일 = 오류 알림', /function revealInExplorer[\s\S]{0,200}fs\.existsSync\(f\)\) \{ const msg = `파일\/폴더가 없습니다/.test(S));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
