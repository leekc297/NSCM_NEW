// fail_cause.js, role_tasks_scan.js --causes 시험. 실행: node tools/Role/pm/fail_cause.test.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { spawnSync } = require('child_process');
const { classify } = require('./fail_cause');

const SCAN = path.join(__dirname, 'role_tasks_scan.js');
const put = (root, role, name, v) => { const d = path.join(root, '.vibe', 'orch', 'roles', role); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name), '﻿' + JSON.stringify(v), 'utf8'); };
let pass = 0; const ok = (name, fn) => { fn(); pass++; console.log(`통과 ${name}`); };
// 표본 역할 정의(orch-roles.js ROLES 모양). 시험은 저장소 ROLES 값이 바뀌어도 같은 결과를 내도록 고정함
const ROLES = [
  { k: 'consultant', write: ['Doc/VMO_ROLES/', 'Doc/'] },
  { k: 'dba', write: ['_apply_corporate/', 'Doc/VMO_ROLES/dba/'] },
  { k: 'fe', write: ['nscm-fe/features/', 'Doc/VMO_ROLES/fe/'] },
  { k: 'solution', write: ['nscm-be/', 'Doc/VMO_ROLES/solution/'] },
];

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'fail_cause_'));
try {
  const R = path.join(base, 'repo');
  fs.mkdirSync(path.join(R, 'Doc', 'VMO_ROLES', 'fe'), { recursive: true });
  fs.writeFileSync(path.join(R, 'Doc', 'VMO_ROLES', 'fe', 'role-fe-x_SKILL_draft.md'), '# 초안');
  put(R, 'fe', 'tasks.json', [
    // skill-write-denied: 문구
    { id: 'K1', role: 'fe', status: 'fail', from: 'self-cap', ref: 'cap:fe:x', result: '도구 작성. .claude/skills/role-fe-x/SKILL.md 는 쓰기 권한 거부로 Doc/VMO_ROLES/fe/role-fe-x_SKILL_draft.md 에 초안만 둠. 범위 밖 필요', changed: ['tools/Role/fe/x.py', '.claude/skills/role-fe-x/SKILL.md'], files: [], outside: [], log: [] },
    // skill-write-denied: 문구 없음, self-cap topic 이 caps.json 에 없음(범위 밖 문구가 있어도 순서상 먼저)
    { id: 'K2', role: 'fe', status: 'fail', from: 'self-cap', ref: 'cap:fe:nocap', result: '시험 통과. 나머지 범위 밖', changed: ['.claude/skills/role-fe-nocap/SKILL.md'], files: [], outside: [], log: [] },
    // self-cap topic 이 caps.json 에 있고 문구도 없으면 skill 아님 → user-step(미측정)
    { id: 'U2', role: 'fe', status: 'fail', from: 'self-cap', ref: 'cap:fe:have', result: '화면 확인은 미측정', changed: ['.claude/skills/role-fe-have/SKILL.md'], files: [], outside: [], log: [] },
    // user-step: log 의 DB MODE
    { id: 'U1', role: 'fe', status: 'fail', from: 'self', result: '가이드 씀', files: ['Doc/VMO_ROLES/fe/g.md'], log: ['분류 small: FE 가이드 1건(DB MODE)', '실패'] },
    { id: 'D1', role: 'fe', status: 'done', result: '쓰기 권한 거부' }, // fail 아님 = 제외
  ]);
  put(R, 'fe', 'caps.json', { items: [{ topic: 'have', name: '있음' }] });
  put(R, 'consultant', 'tasks.json', [
    // outside-scope: 문구, 대상 VM 소스 → vmo
    { id: 'O1', role: 'consultant', status: 'fail', from: 'self', result: 'tools/VibeManager 는 쓰기 범위 밖이라 고치지 않음', files: ['tools/VibeManager/a.js'], changed: [], outside: [], log: [] },
    // skill-write-denied: outside 에 .claude/skills(문구 없음)
    { id: 'K3', role: 'consultant', status: 'fail', from: 'pm', result: '시험 12건 통과', changed: ['tools/Role/pm/a.js', '.claude/skills/role-pm-a/SKILL.md'], outside: ['tools/Role/pm/a.js', '.claude/skills/role-pm-a/SKILL.md'], log: [] },
  ]);
  put(R, 'dba', 'tasks.json', [
    // outside-scope: 문구, files 가 dba write 밖이고 solution write 안 → target solution
    { id: 'O2', role: 'dba', status: 'fail', from: 'self', result: 'DBA 쓰기 범위 밖이라 가이드만 만듦', files: ['nscm-be/src/A.java'], changed: [], outside: [], log: [] },
    // outside-scope 아님: 문구 없고 files 가 다른 역할 write 안(어느 write 에도 없을 때만 outside-scope) → other
    { id: 'X3', role: 'dba', status: 'fail', from: 'self', result: '가이드만 만듦', files: ['nscm-be/src/B.java'], changed: [], outside: [], log: [] },
    // outside-scope: 문구 없음, files 가 어느 write 에도 없음 → vmo
    { id: 'O3', role: 'dba', status: 'fail', from: 'self', result: '원인 확인', files: ['tools/DbConn/golden.py'], changed: [], outside: [], log: [] },
    // other
    { id: 'X1', role: 'dba', status: 'fail', from: 'self', result: 'ORA-00942', files: ['_apply_corporate/a.sql'], changed: [], log: [] },
  ]);
  put(R, 'pm', 'tasks.json', [{ id: 'X2', role: 'pm', status: 'fail', result: '나눈 작업 끝 0/1', children: ['Z'], files: [] }]);

  const by = require('./role_tasks_scan').loadAll(R);
  const o = classify(by, { root: R, roles: ROLES });
  const it = id => o.items.find(x => x.id === id);
  ok('원인 4종 건수', () => assert.deepStrictEqual(o.causeCount, { 'skill-write-denied': 3, 'outside-scope': 3, 'user-step': 2, other: 3 }));
  ok('skill-write-denied K1 문구, K2 caps 없음, K3 outside', () => {
    assert.strictEqual(it('K1').cause, 'skill-write-denied'); assert.match(it('K1').why, /권한 거부/);
    assert.strictEqual(it('K2').cause, 'skill-write-denied'); assert.match(it('K2').why, /nocap/);
    assert.strictEqual(it('K3').cause, 'skill-write-denied'); assert.match(it('K3').why, /outside/);
  });
  ok('skill 초안 경로, target vmo', () => { const e = o.causes.find(c => c.cause === 'skill-write-denied'); assert.strictEqual(e.target, 'vmo'); assert.deepStrictEqual(e.draft, ['Doc/VMO_ROLES/fe/role-fe-x_SKILL_draft.md']); assert.deepStrictEqual(e.ids.sort(), ['K1', 'K2', 'K3']); });
  ok('outside-scope O1 → vmo, O2 → solution, O3 → vmo', () => { assert.strictEqual(it('O3').cause, 'outside-scope'); assert.strictEqual(it('O3').target, 'vmo');assert.strictEqual(it('O1').cause, 'outside-scope'); assert.strictEqual(it('O1').target, 'vmo'); assert.strictEqual(it('O2').cause, 'outside-scope'); assert.strictEqual(it('O2').target, 'solution'); });
  ok('user-step U1 DB MODE(log), U2 caps 있음 → 미측정', () => { assert.strictEqual(it('U1').cause, 'user-step'); assert.strictEqual(it('U2').cause, 'user-step'); assert.strictEqual(it('U2').target, 'user'); });
  ok('other X1 → dba, X2 → pm, X3 문구 없고 다른 역할 write 안', () => { assert.strictEqual(it('X3').cause, 'other');assert.strictEqual(it('X1').cause, 'other'); assert.strictEqual(it('X1').target, 'dba'); assert.strictEqual(it('X2').target, 'pm'); });
  ok('1건 1원인, done 제외', () => { assert.strictEqual(o.items.length, 11); assert.strictEqual(new Set(o.items.map(x => x.id)).size, 11); assert.ok(!it('D1')); const n = o.causes.reduce((s, c) => s + c.ids.length, 0); assert.strictEqual(n, 11); });

  // scan --causes: 기존 키 유지, 종료 코드 0
  const r = spawnSync(process.execPath, [SCAN, R, '--causes'], { encoding: 'utf8' }); const s = JSON.parse(r.stdout);
  ok('scan --causes 종료 코드 0, 기존 키 유지', () => { assert.strictEqual(r.status, 0); for (const k of ['roles', 'fail', 'hold', 'stale', 'sameCause', 'split', 'causes', 'causeCount', 'causeItems']) assert.ok(k in s, k); assert.strictEqual(s.fail.length, 11); });
  ok('scan --causes 없으면 causes 키 없음', () => { const r2 = spawnSync(process.execPath, [SCAN, R], { encoding: 'utf8' }); assert.strictEqual(r2.status, 0); assert.ok(!('causes' in JSON.parse(r2.stdout))); });
  console.log(`결과: ${pass}건 통과`);
} finally {
  fs.rmSync(base, { recursive: true, force: true });
}
