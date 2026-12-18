// 개선안 20261216183430_INC 시험: 반영 게이트의 시험 실패 문구가 판정 중인 안 자신의 대상 파일을 가리키면 뒤 차례 안에 넘기지 않음(laterFix).
//   묶음 상태와 안 조회는 o.state, o.get 으로 넣음. 파일 쓰기, Claude 호출 없음. 사용: node test/t_laterfix_own.js <VibeManager 폴더>
//   재현 = 2026-12-16 18:11 20261212202800_SELF 반영 게이트 'S2 t_proc_registry.js 실패' 가 뒤 차례 20261213133422_SELF 로 넘어감
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const im = require(path.join(dir, 'orch-improve'));
let fail = 0; const ok = (c, m, x) => { console.log(c ? 'PASS' : 'FAIL', m, x === undefined ? '' : JSON.stringify(x)); if (!c) fail++; };
const LINE = 'S2 t_proc_registry.js 실패: exit 1 · PASS 26 · FAIL 1 · FAIL VM js 에 child_process 직접 require 없음 ["orch-selfcheck.js"] / SOME FAIL';
const LATER = { id: 'L1', status: 'pending', targets: ['tools/VibeManager/orch-selfcheck.js', 'tools/VibeManager/test/t_proc_registry.js'] };
const state = { phase: 'run', order: ['CUR', 'L1'] };
const mk = curTargets => { const m = { CUR: { id: 'CUR', status: 'approved', targets: curTargets }, L1: LATER }; return id => m[id] || null; };

// 1) 판정 중인 안이 orch-selfcheck.js 를 고침 → 실패는 그 안 몫이라 넘기지 않음
const r1 = im._laterFix([LINE], new Set(['CUR']), { state, get: mk(['tools/VibeManager/orch-selfcheck.js', 'tools/VibeManager/test/t_x.js']) });
ok(r1.covered.length === 0 && r1.to.length === 0, '판정 중인 안 대상 파일을 가리키는 실패 = 넘기지 않음(covered 0)', r1);

// 2) 판정 중인 안이 다른 파일만 고침 → 종전대로 뒤 차례 안 L1 에 넘김
const r2 = im._laterFix([LINE], new Set(['CUR']), { state, get: mk(['tools/VibeManager/orch-improve.js']) });
ok(r2.covered.length === 1 && r2.to[0] && r2.to[0].id === 'L1' && r2.to[0].file === 't_proc_registry.js', '다른 파일만 고친 안 = 종전대로 뒤 차례 안에 넘김(covered 1)', r2.to);

// 3) 판정 중인 안 대상에 시험 파일 t_proc_registry.js 만 있음 → 시험 파일 이름은 자기 대상으로 보지 않아 종전대로 넘김
const r3 = im._laterFix([LINE], new Set(['CUR']), { state, get: mk(['tools/VibeManager/test/t_proc_registry.js']) });
ok(r3.covered.length === 1, '판정 중인 안의 시험 파일만 겹침 = 종전대로 넘김', r3.covered.length);

// 3-1) 대상 파일 이름이 시험 파일 이름의 일부(a.js ⊂ t_a.js)일 뿐이면 자기 대상으로 보지 않음(t_gate_verdict.js 묶음 모양)
const LA = { id: 'L2', status: 'pending', targets: ['tools/VibeManager/test/t_a.js'] };
const getA = id => ({ CUR: { id: 'CUR', status: 'approved', targets: ['tools/VibeManager/a.js'] }, L2: LA })[id] || null;
const r31 = im._laterFix(['S2 t_a.js 실패: exit 1 · FAIL 값 양수 / SOME FAIL'], new Set(['CUR']), { state: { phase: 'run', order: ['CUR', 'L2'] }, get: getA });
ok(r31.covered.length === 1, '이름 일부만 겹침(a.js, t_a.js) = 종전대로 넘김', r31.covered.length);

// 4) 묶음이 run 이 아니면 넘기지 않음(종전 동작 유지)
const r4 = im._laterFix([LINE], new Set(['CUR']), { state: { phase: 'done', order: [] }, get: mk([]) });
ok(r4.covered.length === 0, '묶음 run 아님 = 넘기지 않음', r4.covered.length);

console.log(fail ? 'SOME FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);
