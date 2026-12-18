// 2026-12-17 사용자 지시: BATCH JOB 은 PC 메모리 부족 멈춤을 보지 않고, 부하 기준(CPU)을 낮춤. 끄기 orch.batchMemHold true
const fs = require('fs'); const path = require('path'); const assert = require('assert'); const dir = path.join(__dirname, '..');
const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); const sc = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS', m); };
ok(/return require\('\.\/ai-gate'\)\.check\(p, \{ noMem: batchNoMem\(o\) \}\);/.test(ag), 'aiLimit 가 BATCH JOB 항목이면 메모리 멈춤을 뺌');
ok(/function batchNoMem\(o\) \{[^\n]*c\.batchMemHold === true\) return false;[^\n]*o\.batch \|\| \(o\.id && inBatch\(o\.id\)\)/.test(ag), 'batchMemHold true 면 종전, 아니면 BATCH JOB 항목만');
ok(/function inBatch\(id\) \{[^\n]*st\.phase !== 'run'[^\n]*replace\(\/\^prop_\/, ''\)[^\n]*st\.order/.test(ag), '목록에 든 안 = 진행 단계 BATCH JOB 의 order');
ok((ag.match(/aiLimit\(\{ id \}\)/g) || []).length >= 3, '자동 AI 작업, 반영 자리 잡기 3곳이 안 id 를 넘김');
ok(/batchLoadCpuMax != null \? c\.batchLoadCpuMax : 90/.test(sc) && /\(loose \|\| l\.memFreeMB >= memMin\)/.test(sc), 'loadOk: BATCH JOB 이면 CPU 90 미만, 여유 메모리 조건 없음');
ok(/ag\.aiLimit\(\{ batch: !!\(bst && bst\.phase === 'run'\) \}\)/.test(sc), '점검 주기 첫머리 멈춤 판정에 BATCH JOB 진행 여부를 넘김');
// 동작: ai-gate.check noMem
const gate = require(path.join(dir, 'ai-gate.js')); const mem = require(path.join(dir, 'orch-mem.js')); const h0 = mem.hold;
mem.hold = () => ({ stop: true, why: '커밋 90%(기준 85%)' });
try { ok(gate.check({}, {}).mem === true, '메모리 부족 = 기본 멈춤'); ok(!gate.check({}, { noMem: true }).mem, 'noMem = 메모리 부족 멈춤 안 함'); } finally { mem.hold = h0; }
console.log(`ALL PASS ${n}`);
