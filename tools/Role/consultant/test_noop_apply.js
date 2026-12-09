#!/usr/bin/env node
// noop_apply.js 시험: 구문 검사, --selftest, 2026-12-09 기록 짝 확인
// 사용: node tools/Role/consultant/test_noop_apply.js
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');
const tool = path.join(__dirname, 'noop_apply.js');
let fail = 0;
const ok = (name, cond, got) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' got=' + got)); if (!cond) fail++; };

try { execFileSync(process.execPath, ['--check', tool]); ok('T1 node --check', true); }
catch (e) { ok('T1 node --check', false, String(e.stderr)); }

let st = '';
try { st = execFileSync(process.execPath, [tool, '--selftest'], { encoding: 'utf8' }); } catch (e) { st = String(e.stdout); }
ok('T2 --selftest ALL PASS 3', /ALL PASS 3/.test(st), st);

const { run } = require(tool);
const rows = run({ root: path.resolve(__dirname, '..', '..', '..'), date: '20261209', all: false });
const want = ['20261209012340_SELF', '20261209013439_SELF'];
for (const id of want) {
  const r = rows.find(x => x.id === id);
  ok(`T3 ${id} 짝 = 20261209053332_SELF, files 0, 되돌리기 줄 빈칸`,
    r && r.files === 0 && r.prior_id === '20261209053332_SELF' && r.rollback_empty === true, JSON.stringify(r));
}
console.log(fail ? `FAIL ${fail}` : 'ALL PASS 4');
process.exit(fail ? 1 : 0);
