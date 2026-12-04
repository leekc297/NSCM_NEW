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
chk('① 새 작업 시작 = 목록 처음부터, 추가 요청 = 목록에 더하고 카드 보임', wb.includes('if (!busyNow) { wb._turnAsks = [ptxt]; prun(); }') && wb.includes("(wb._turnAsks = wb._turnAsks || []).push(ptxt); const al = freeAskList(wb._turnAsks); if (al) wb.post({ type: 'chat', role: 'meta', text: al });"));
chk('① AI 지시 = 첫 응답은 글 없이 도구 1번, 다음 응답 첫머리에 목록', f.FREE_MERGE_PRE.includes('첫 응답은 글 없이 date +%T 도구 1번만 부르고, 그 결과를 받은 다음 응답 첫머리에 목록을 쓴다.'));
chk('② 추천 글 = 어두운 테마(고대비 어두운 테마 포함)에서 옅은 회색, 밝은 테마는 종전 색', wb.includes('body.vscode-dark .pbox textarea.sugg::placeholder,body.vscode-high-contrast:not(.vscode-high-contrast-light) .pbox textarea.sugg::placeholder{color:#bdbdbd;opacity:.6}') && wb.includes('.pbox textarea.sugg::placeholder{color:var(--vm);opacity:.75}'));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
