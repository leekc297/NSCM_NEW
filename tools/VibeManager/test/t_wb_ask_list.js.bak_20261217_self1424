// 2026-12-04 사용자 지시 시험
//   ① '작업 중 프롬프트를 추가로 입력했을 때 작업순서를 정리해서 보여주는 부분이 안보이네요': 추가 요청 직후 첫 응답 글이 Claude 출력에 없음(11:37~11:51 5건 실측)
//      → VM 이 요청 목록 카드를 직접 보임(freeAskList) + AI 는 첫 응답에 도구 1번, 다음 응답에 목록
//   ② '추천 프롬프트 색상은 BLOCK THEME 일 때 옅은 회색' = 어두운(검정 바탕) 테마에서 옅은 회색
//   사용: node test/t_wb_ask_list.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const Module = require('module');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const f = require(path.join(dir, 'workbench'))._free; const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const L = f.freeAskList(['첫 요청 글', '둘째   요청', '가'.repeat(120)]);
chk('① 요청 목록 카드 = 받은 요청 전부 번호, 마지막 = 새 요청, 90자 넘으면 자름, 1건이면 없음', L.split('\n')[0] === '📋 이번 작업 요청 목록 3건(상태는 AI Agent 가 이어서 정리)' && L.split('\n')[1] === '1. 첫 요청 글' && L.split('\n')[2] === '2. 둘째 요청' && L.split('\n')[3] === '3. 새 요청: ' + '가'.repeat(90) + '…' && f.freeAskList(['하나']) === '', L);
chk('① 새 작업 시작 = 목록 처음부터, 추가 요청 = 목록에 더하고 카드 보임', wb.includes('if (!busyNow) { wb._turnAsks = [ptxt]; Promise.resolve(prun())') && wb.includes("(wb._turnAsks = wb._turnAsks || []).push(ptxt); const al = freeAskList(wb._turnAsks); if (al) wb.post({ type: 'chat', role: 'meta', text: al });"));
chk('① AI 지시 = 목록을 Bash printf 출력([작업 목록] 첫 줄)으로 냄, VM 이 그 도구 출력을 Console 카드로 보임(11:55 도구 먼저 방식은 실측 실패라 뺌)', f.FREE_MERGE_PRE.includes('목록은 Bash 도구로 printf 를 실행해 첫 줄이 [작업 목록] 인 출력으로 내보낸다.') && !f.FREE_MERGE_PRE.includes('date +%T') && f.ORDER_MARK === '[작업 목록]' && wb.includes("if (t && t.trimStart().startsWith(ORDER_MARK)) this.post({ type: 'chat', role: 'meta', text: '📋 ' + t.trim().slice(0, 3000) });"));
chk('② 추천 글 = 어두운 테마(고대비 어두운 테마 포함)에서 옅은 회색, 밝은 테마는 종전 색', wb.includes('body.vscode-dark .pbox textarea.sugg::placeholder,body.vscode-high-contrast:not(.vscode-high-contrast-light) .pbox textarea.sugg::placeholder{color:#bdbdbd;opacity:.6}') && wb.includes('.pbox textarea.sugg::placeholder{color:var(--vm);opacity:.75}'));
// ③ 2026-12-04 사용자 지시 '연속 프롬프트 때 보이는 작업 순서를 가로 나열에서 순번별 세로 배열로': ccMeta(Claude Code 방식 Console)의 .ccm 은 줄바꿈을 합쳐 한 줄로 보였음
chk('③ 번호 줄 있는 여러 줄 메타 = 줄마다 한 행(번호 열 + 내용 열, 목록 전체가 한 격자), 한 줄 메타는 종전대로', wb.includes("if(L.length>1&&L.some(x=>/^ *[0-9]+[.] /.test(x))){const w=el('div','ccm ccl');") && wb.includes("li.appendChild(el('span','ccln',m[1]));li.appendChild(el('span','cclt',m[2]));") && wb.includes('.ccl{display:grid;grid-template-columns:auto 1fr;column-gap:5px;row-gap:1px}') && wb.includes('.ccl .ccli{display:contents}') && wb.includes("d.appendChild(el('div','ccm',text));}"));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
