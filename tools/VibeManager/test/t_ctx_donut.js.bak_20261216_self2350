// 2026-12-08 사용자 지시 '하단 컨텍스트 사용율 30%, 0% 글자 숨김, 원그래프를 도넛으로, 사용한 만큼 표기' 시험
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const s = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
let ok = true; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
chk('퍼센트 글자 숨김', s.includes('.ctxpie #ctxPct{display:none}'));
chk('도넛: 바탕 고리, 사용 호 둘 다 굵기 4, 반지름 14, 길이 100 기준', /<circle class="cpb" cx="18" cy="18" r="14" fill="none" stroke-width="4" pathLength="100"\/><circle id="ctxArc" class="cpa" cx="18" cy="18" r="14" fill="none" stroke-width="4" pathLength="100" stroke-dasharray="0 100"/.test(s));
chk('사용한 만큼 호 길이(사용률, 나머지)', s.includes("a.setAttribute('stroke-dasharray',pc+' '+(100-pc))"));
chk('바탕 고리 흐리게', s.includes('.ctxpie .cpb{stroke:var(--vscode-editorWidget-border,rgba(127,127,127,.35));opacity:.45}'));
chk('마우스 올림 안내에 토큰 수, 사용률 유지', s.includes("el.title=m.sess?('맥락 '+c.toLocaleString()"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
