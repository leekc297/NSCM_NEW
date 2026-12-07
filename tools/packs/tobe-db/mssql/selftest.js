#!/usr/bin/env node
'use strict';
// tobeDb mssql 팩 자기 시험. 2026-12-05 VMO 20261204233833_SELF
//   node tools/packs/tobe-db/mssql/selftest.js
// T1 pack.json 과 contract_v1.json 대조(축 tobeDb, 필수 계약 dbConvert, entry 파일), T2 계약 함수 제공,
// T3 convert 같은 DB 원문 그대로(MSSQL 키워드 포함 원문, 빈 문자열, from/to 생략, 대소문자), T4 rules 같은 DB 빈 목록,
// T5 다른 DB 쌍(mssql → oracle) convert, rules 는 null(미검증), T6 members 파일 존재
// DB 접속, 쓰기 없음
const fs = require('fs');
const path = require('path');

const C = require('./contract');
const ROOT = C.ROOT;
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));

try {
  // T1
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  const axis = cv.axes.find(x => x.key === 'tobeDb');
  T('T1 pack.json', axis && pack.name === 'mssql' && pack.axis === 'tobeDb' && axis.required.every(r => pack.provides.includes(r))
    && Object.values(pack.entry).every(f => fs.existsSync(path.join(__dirname, f))),
    `name ${pack.name} · axis ${pack.axis} · provides ${pack.provides.join(',')} · 필수 ${axis ? axis.required.join(',') : '없음'}`);

  // T2
  const need = cv.contracts.filter(c => pack.provides.includes(c.name)).flatMap(c => c.functions.map(fn => `${c.name}.${fn.name}`));
  const lack = need.filter(k => { const [c, fn] = k.split('.'); return !C[c] || typeof C[c][fn] !== 'function'; });
  T('T2 계약 함수', need.length > 0 && !lack.length, `필요 ${need.length}개 · 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''}`);

  // T3
  const src = "SELECT ISNULL(A.QTY, 0), GETDATE(), N'가' FROM T_X A WITH (NOLOCK) WHERE CHARINDEX('a', A.CD) > 0";
  const cases3 = [
    ['MSSQL 원문', C.dbConvert.convert(src, 'mssql', 'mssql'), src],
    ['빈 문자열', C.dbConvert.convert('', 'mssql', 'mssql'), ''],
    ['from/to 생략', C.dbConvert.convert(src), src],
    ['대소문자', C.dbConvert.convert(src, 'MSSQL', ' MsSql '), src],
  ];
  const bad3 = cases3.filter(([, got, want]) => got !== want).map(([l]) => l);
  T('T3 convert 같은 DB', !bad3.length, `${cases3.length}건 · 다름 ${bad3.length}건${bad3.length ? ' ' + bad3.join(',') : ''}`);

  // T4
  const r1 = C.dbConvert.rules('mssql', 'mssql'), r2 = C.dbConvert.rules();
  T('T4 rules 같은 DB', Array.isArray(r1) && r1.length === 0 && Array.isArray(r2) && r2.length === 0 && Array.isArray(pack.dbConvert.rules) && pack.dbConvert.rules.length === 0,
    `rules(mssql,mssql) ${JSON.stringify(r1)} · rules() ${JSON.stringify(r2)} · pack.json dbConvert.rules ${JSON.stringify(pack.dbConvert.rules)}`);

  // T5
  const c5 = C.dbConvert.convert(src, 'mssql', 'oracle'), r5 = C.dbConvert.rules('mssql', 'oracle');
  T('T5 다른 DB 미검증', c5 === null && r5 === null, `convert(mssql→oracle) ${c5} · rules(mssql→oracle) ${r5}`);

  // T6
  const miss = pack.members.filter(m => !fs.existsSync(path.join(ROOT, m.path)));
  T('T6 members', !miss.length && pack.members.length === 3, `${pack.members.length}개 · 없음 ${miss.length}개`);
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : String(e));
}
const fail = results.filter(r => !r.ok).length;
console.log(`결과 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
