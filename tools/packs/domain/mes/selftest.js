#!/usr/bin/env node
'use strict';
// domain-mes 팩 자체 시험. 2026-12-13 VMO 개선안 20261208234800_SELF
//   사용: node tools/packs/domain/mes/selftest.js
//   검사 = 공용 검사기 tools/packs/domain/_lib/domain_check.js checkDomainPack(이 폴더)
//   출력: 오류마다 FAIL 1줄, 오류 0이면 PASS 1줄, 경고는 WARN 1줄, 끝에 RESULT <JSON> 1줄. 종료 코드 0 = 오류 0
const path = require('path');

function main() {
  let r;
  try {
    r = require(path.join(__dirname, '..', '_lib', 'domain_check.js')).checkDomainPack(__dirname);
  } catch (e) {
    console.log(`FAIL 도메인 검사 실행 실패 ${e.message}`);
    return 1;
  }
  for (const w of r.warnings) console.log(`WARN ${w}`);
  for (const e of r.errors) console.log(`FAIL ${e}`);
  if (!r.errors.length) console.log(`PASS ${r.name} 도메인 검사 오류 0 · 경고 ${r.warnings.length}`);
  console.log('RESULT ' + JSON.stringify({ name: r.name, ok: !r.errors.length, errors: r.errors.length, warnings: r.warnings.length, counts: r.counts }));
  return r.errors.length ? 1 : 0;
}

process.exitCode = main();
