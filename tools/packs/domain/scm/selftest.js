#!/usr/bin/env node
'use strict';
// domain-scm 팩 자기 시험. 2026-12-13 VMO 20261208235232_SELF
//   node tools/packs/domain/scm/selftest.js
//   공용 검사기 domain/_lib/domain_check.js 의 checkDomainPack 을 이 폴더에 돌림. 오류 0 = 종료 코드 0, 1건 이상 = 1
//   경고는 INFO 로 표시하고 실패로 세지 않음. DB 접속, 화면 실행 없음
const path = require('path');

let errors;
try {
  const { checkDomainPack } = require(path.join(__dirname, '..', '_lib', 'domain_check.js'));
  const r = checkDomainPack(__dirname);
  errors = r.errors;
  for (const w of r.warnings) console.log(`INFO 경고 ${w}`);
  console.log(`INFO 건수 ${JSON.stringify(r.counts)}`);
} catch (e) {
  errors = [`도메인 검사 실행 실패 ${e.message}`];
}
for (const e of errors) console.log(`FAIL ${e}`);
if (!errors.length) console.log('PASS domain-scm 도메인 검사 오류 0');
console.log(`${errors.length ? 'SOME FAIL' : 'ALL PASS'} 오류 ${errors.length}`);
process.exitCode = errors.length ? 1 : 0;
