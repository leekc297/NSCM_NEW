// role_tasks_scan.js 시험. 실행: node tools/Role/pm/role_tasks_scan.test.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { spawnSync } = require('child_process');

const TOOL = path.join(__dirname, 'role_tasks_scan.js');
const two = n => String(n).padStart(2, '0');
const loc = ms => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const now = Date.now(); const H = 3600 * 1000;
const put = (root, role, a, bom) => { const d = path.join(root, '.vibe', 'orch', 'roles', role); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'tasks.json'), (bom ? '﻿' : '') + JSON.stringify(a), 'utf8'); };
const run = (args) => { const r = spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' }); return { code: r.status, out: JSON.parse(r.stdout) }; };
let pass = 0; const ok = (name, fn) => { fn(); pass++; console.log(`통과 ${name}`); };

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'role_scan_'));
try {
  // 표본 1: dba, fe, solution, pm
  const R = path.join(base, 'sample'); const recent = loc(now - 1 * H); const old = loc(now - 25 * H);
  const SAME = 'ORA-00942: table or view does not exist (SSP0045 조회)';
  put(R, 'dba', [
    { id: 'D1', role: 'dba', title: 'dba 실패', status: 'fail', result: SAME, at: recent, endAt: recent },
    { id: 'C1', role: 'dba', title: '나눔 1', status: 'run', at: recent, updatedAt: recent, parent: 'P1' },
  ], true); // BOM 포함
  put(R, 'fe', [
    { id: 'F1', role: 'fe', title: 'fe 실패', status: 'fail', result: SAME, at: recent, endAt: recent },
    { id: 'F2', role: 'fe', title: 'fe 완료', status: 'done', at: recent },
  ]);
  put(R, 'solution', [
    { id: 'S1', role: 'solution', title: '보류', status: 'hold', result: '앞 작업 X 이 끝나지 못해 보류', at: recent, endAt: recent },
    { id: 'S2', role: 'solution', title: '오래 대기', status: 'wait', at: old, updatedAt: old },
    { id: 'C2', role: 'solution', title: '나눔 2', status: 'wait', at: recent, updatedAt: recent, parent: 'P1', after: ['C1'] },
    { id: 'S3', role: 'solution', title: '파일 대기 최근', status: 'wait-file', at: old, updatedAt: recent },
  ]);
  put(R, 'pm', [{ id: 'P1', role: 'pm', title: 'PM 나눔', status: 'split', children: ['C1', 'C2'], at: recent }]);
  fs.mkdirSync(path.join(R, '.vibe', 'orch', 'roles', 'empty'), { recursive: true }); // tasks.json 없는 역할 폴더
  put(R, 'bad', { not: 'array' }); // 배열 아님

  const s = run([R]);
  ok('종료 코드 0', () => assert.strictEqual(s.code, 0));
  const o = s.out;
  ok('fail 2건', () => assert.strictEqual(o.fail.length, 2));
  ok('hold 1건', () => assert.strictEqual(o.hold.length, 1));
  ok('stale 1건(S2)', () => { assert.strictEqual(o.stale.length, 1); assert.strictEqual(o.stale[0].id, 'S2'); });
  ok('sameCause 1건, ids 2', () => { assert.strictEqual(o.sameCause.length, 1); assert.deepStrictEqual(o.sameCause[0].ids.sort(), ['D1', 'F1']); assert.deepStrictEqual(o.sameCause[0].roles.sort(), ['dba', 'fe']); assert.strictEqual(o.sameCause[0].cause, SAME.slice(0, 80)); });
  ok('split 1건, verdict 진행, afterState 대기', () => {
    assert.strictEqual(o.split.length, 1); const p = o.split[0]; assert.strictEqual(p.pmId, 'P1'); assert.strictEqual(p.verdict, '진행');
    const c2 = p.children.find(c => c.id === 'C2'); assert.strictEqual(c2.afterState, '대기'); assert.deepStrictEqual(c2.after, ['C1']); assert.strictEqual(c2.role, 'solution');
  });
  ok('상태 집계', () => {
    assert.deepStrictEqual(o.roles.dba, { wait: 0, run: 1, done: 0, fail: 1, hold: 0, batch: 0, stop: 0 });
    assert.deepStrictEqual(o.roles.solution, { wait: 3, run: 0, done: 0, fail: 0, hold: 1, batch: 0, stop: 0 });
    assert.deepStrictEqual(o.roles.pm, { wait: 0, run: 1, done: 0, fail: 0, hold: 0, batch: 0, stop: 0 });
    assert.strictEqual(o.roles.empty.wait + o.roles.bad.run, 0);
  });
  ok('--hours 30 이면 stale 0건', () => assert.strictEqual(run([R, '--hours', '30']).out.stale.length, 0));

  // 표본 2: verdict done, fail, afterState 보류
  const V = path.join(base, 'verdict');
  put(V, 'fe', [
    { id: 'A1', status: 'done' }, { id: 'A2', status: 'done' },
    { id: 'B1', status: 'fail', result: 'x' }, { id: 'B2', status: 'hold', after: ['B1'] },
  ]);
  put(V, 'pm', [
    { id: 'PA', status: 'split', children: ['A1', 'A2'] },
    { id: 'PB', status: 'split', children: ['B1', 'B2'] },
    { id: 'PC', status: 'split', children: ['A1', 'ZZ'] }, // ZZ 없음 = lost
  ]);
  const v = run([V]).out; const vd = id => v.split.find(x => x.pmId === id);
  ok('verdict done', () => assert.strictEqual(vd('PA').verdict, 'done'));
  ok('verdict fail, afterState 보류', () => { assert.strictEqual(vd('PB').verdict, 'fail'); assert.strictEqual(vd('PB').children[1].afterState, '보류'); });
  ok('lost 포함 verdict fail', () => { assert.strictEqual(vd('PC').verdict, 'fail'); assert.strictEqual(vd('PC').children[1].status, 'lost'); });

  ok('--overlap 없으면 overlap 키 없음', () => assert.ok(!('overlap' in o)));

  // 표본 3: --overlap. batch 1건(files 4개) + done 2건(합치면 3개, 1건은 \ 경로)
  const O = path.join(base, 'overlap');
  put(O, 'consultant', [
    { id: 'B10', role: 'consultant', status: 'batch', batchId: 'BQ1', files: ['Doc/a.md', 'tools/Role/x/SKILL.md', './tools/Role/y/SKILL.md', 'Doc/z.md'] },
    { id: 'W1', role: 'consultant', status: 'wait', cls: { files: ['Doc/none.md'] } },
  ]);
  put(O, 'dbeng', [{ id: 'D17', role: 'dbeng', status: 'done', changed: ['tools\\Role\\x\\SKILL.md', '.claude/skills/role-x/SKILL.md'] }]);
  put(O, 'security', [{ id: 'S19', role: 'security', status: 'done', changed: ['Doc/a.md', 'tools/Role/y/SKILL.md'] }]);
  fs.writeFileSync(path.join(O, '.vibe', 'orch', 'batch_requests.json'), JSON.stringify([{ id: 'BQ1' }]), 'utf8');
  const ov = run([O, '--overlap']);
  ok('--overlap 종료 코드 0, 기존 키 유지', () => { assert.strictEqual(ov.code, 0); for (const k of ['roles', 'fail', 'hold', 'stale', 'sameCause', 'split']) assert.ok(k in ov.out, k); });
  ok('overlap 1행(겹침 0건 W1 제외)', () => { assert.strictEqual(ov.out.overlap.length, 1); assert.strictEqual(ov.out.overlap[0].id, 'B10'); });
  ok('coverPct 75, coveredBy 2건, \\ 경로 맞춤', () => {
    const x = ov.out.overlap[0]; assert.strictEqual(x.coverPct, 75); assert.strictEqual(x.coveredBy.length, 2);
    assert.deepStrictEqual(x.coveredBy.find(c => c.id === 'D17').changed, ['tools/Role/x/SKILL.md']);
    assert.deepStrictEqual(x.coveredBy.find(c => c.id === 'S19').changed.sort(), ['Doc/a.md', 'tools/Role/y/SKILL.md']);
    assert.strictEqual(x.batchId, 'BQ1'); assert.strictEqual(x.batchRequest, true);
  });
  fs.writeFileSync(path.join(O, '.vibe', 'orch', 'batch_requests.json'), '{깨짐', 'utf8');
  ok('batch_requests.json 형식 틀림 → 종료 코드 0, batchRequest false', () => { const r = run([O, '--overlap']); assert.strictEqual(r.code, 0); assert.strictEqual(r.out.overlap[0].batchRequest, false); });
  fs.rmSync(path.join(O, '.vibe', 'orch', 'batch_requests.json'));
  ok('batch_requests.json 없음 → 종료 코드 0', () => { const r = run([O, '--overlap']); assert.strictEqual(r.code, 0); assert.strictEqual(r.out.overlap[0].coverPct, 75); });

  // 빈 폴더
  const E = path.join(base, 'empty'); fs.mkdirSync(E);
  const e = run([E]);
  ok('빈 폴더 0건, 종료 코드 0', () => {
    assert.strictEqual(e.code, 0);
    assert.deepStrictEqual([Object.keys(e.out.roles).length, e.out.fail.length, e.out.hold.length, e.out.stale.length, e.out.sameCause.length, e.out.split.length], [0, 0, 0, 0, 0, 0]);
  });
  console.log(`결과: ${pass}건 통과`);
} finally {
  fs.rmSync(base, { recursive: true, force: true });
}
