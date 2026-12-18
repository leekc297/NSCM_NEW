// 사용자 지적 U12(History 선택 영역 흰 배경), U26(파일 탭 Ctrl+A 범위) 정적 검사(2026-11-27 S-Y)
//   U12: 웹뷰 색 체계(color-scheme)는 VS Code 본문 테마 클래스로 정함. 'light dark'(OS 설정을 따름)는 VS Code 테마와 어긋나 날짜 선택, 목록 펼침이 흰색으로 남음
//   U26: 파일 탭 단추로 화면을 바꾸면 그 탭이 Ctrl+A 대상(showTab 이 SEL_T 를 정함)
//   사용: node test/t_webview_theme_sel.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const RULE = 'body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}';
for (const f of ['orchestra.js', 'workbench.js', 'history.js', 'flow-panel.js', 'menu-view.js', 'prompt-panel.js']) { // 같은 방식 반영(11-27): 웹뷰 6개 전부
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  chk(`U12 ${f}: 테마 클래스로 color-scheme 지정`, s.includes(RULE));
  chk(`U12 ${f}: 'color-scheme:light dark'(OS 설정 따름) 없음`, !/color-scheme\s*:\s*light dark/.test(s));
}
{ const s = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
  chk('U12 History 영역, 기간, 찾기 칸 = 입력칸 테마 색', /\.hs-f select,\.hs-f input\[type=date\],\.hs-f input:not\(\[type\]\)\{[^}]*background:var\(--vscode-input-background\)/.test(s)); }
{ const s = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  const i = s.indexOf('function showTab(t){'); const body = i >= 0 ? s.slice(i, s.indexOf('\n}', i)) : '';
  chk('U26 showTab 이 파일 탭(t:) 의 TABS 항목을 SEL_T 로 정함', /SEL_T=T0\|\|null/.test(body) && /TABS\[t\.slice\(2\)\]/.test(body), body.slice(0, 200));
  chk('U26 SEL_T 정하기가 showDynTab 보다 앞', body.indexOf('SEL_T=T0') >= 0 && body.indexOf('SEL_T=T0') < body.indexOf('showDynTab(t)'));
  chk('U26 Ctrl+A 처리 = kitSelAll(selFile) 유지', /kitSelAll\(selFile\)/.test(s)); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
