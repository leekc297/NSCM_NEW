// 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 시험 실행기가 자식 시험에 후속 프로세스 조회 끔, Claude 결과 뒤 대기 단축을 주는지,
//   workbench 가 그 값을 따르는지 본다. 실제 Claude 실행(환경변수 없음)은 종전 2500ms, 후속 프로세스 조회 그대로
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const ra = fs.readFileSync(path.join(dir, 'test', 'run_all.js'), 'utf8');
chk('① run_all 자식 실행에 TEST_ENV', /cp\.spawn\(process\.execPath, \[path\.join\(dir, 'test', f\), dir\], \{ windowsHide: true, env: TEST_ENV \}\)/.test(ra));
chk('② TEST_ENV = VM_TEST_NO_DESC 1, VM_TEST_CLAUDE_IDLE_MS 200, VM_TEST_REAL_WAIT=1 이면 종전', /VM_TEST_REAL_WAIT === '1' \? process\.env : Object\.assign\(\{\}, process\.env, \{ VM_TEST_NO_DESC: process\.env\.VM_TEST_NO_DESC \|\| '1', VM_TEST_CLAUDE_IDLE_MS: process\.env\.VM_TEST_CLAUDE_IDLE_MS \|\| '200' \}\)/.test(ra));
// 이 시험이 run_all 아래에서 돌면 값을 받았는지(단독 실행이면 건너뜀)
if (process.env.VM_TEST_NO_DESC) chk('③ 자식 환경에 값 전달', process.env.VM_TEST_NO_DESC === '1' && process.env.VM_TEST_CLAUDE_IDLE_MS === '200', `${process.env.VM_TEST_NO_DESC}/${process.env.VM_TEST_CLAUDE_IDLE_MS}`);
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
chk('④ workbench 후속 프로세스 조회 = VM_TEST_NO_DESC 1 일 때만 건너뜀', /function liveDescendants\(pid\) \{\r?\n  if \(!pid\) return \[\];\r?\n  if \(process\.env\.VM_TEST_NO_DESC === '1'\) return \[\];/.test(wb));
chk('④ 비동기 조회(보고 뒤 settle)도 VM_TEST_NO_DESC 1 일 때만 건너뜀, 시한 8초, 시간 초과 1번 다시 조회', /const DESC_MS = 8000;\r?\nfunction liveDescendantsAsync\(pid, cb, left = 1\) \{\r?\n  if \(!pid\) return cb\(\[\]\);\r?\n  if \(process\.env\.VM_TEST_NO_DESC === '1'\) return cb\(\[\]\);/.test(wb) && /timeout: DESC_MS/.test(wb) && /const settle = after => \{[\s\S]{0,400}?liveDescendantsAsync\(child\.pid/.test(wb));
chk('⑤ 결과 뒤 대기 = 환경변수 없으면 2500', /const IDLE_MS = Number\(process\.env\.VM_TEST_CLAUDE_IDLE_MS\) > 0 \? Number\(process\.env\.VM_TEST_CLAUDE_IDLE_MS\) : 2500; let idleTimer = null; let inputOpen = true; let afterResult = false;/.test(wb));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
