#!/usr/bin/env node
'use strict';
// tobeDb mssql 팩 자기 시험. 2026-12-05 VMO 20261204233833_SELF
//   node tools/packs/tobe-db/mssql/selftest.js
// T1 pack.json 과 contract_v1.json 대조(축 tobeDb, 필수 계약 dbConvert, entry 파일), T2 계약 함수 제공,
// T3 convert 같은 DB 원문 그대로(MSSQL 키워드 포함 원문, 빈 문자열, from/to 생략, 대소문자), T4 rules 같은 DB 빈 목록,
// T5 다른 DB 쌍(mssql → oracle) convert, rules 는 null(미검증), T6 members 파일 존재,
// T7 컴파일 실행기: GO 묶음 나누기(python 실제 호출), 결정 없음·금지 접속 미측정, 가짜 접속 오류 0·1건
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
  T('T6 members', !miss.length && pack.members.length === 4, `${pack.members.length}개 · 없음 ${miss.length}개`);

  // T7
  const X = require(path.join(ROOT, pack.tobeDb.compile));
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'mssql_pack_st_'));
  try {
    const db = path.join(dir, 'vibe', 'gen', 'db'); fs.mkdirSync(db, { recursive: true });
    const sql = path.join(db, '01_tables.sql');
    fs.writeFileSync(sql, '-- 머리\nCREATE TABLE ITEM (ITEM_CD NVARCHAR(30) NOT NULL);\nGO\nCREATE INDEX IX_ITEM ON ITEM (ITEM_CD);\nGO\n-- 끝\n');
    const env = o => fs.writeFileSync(path.join(db, 'compile_env.json'), JSON.stringify(o));
    const fake = errors => () => ({ connected: true, statements: 2, executed: 2 - errors.length, errors });
    const never = () => { throw new Error('실행되면 안 됨'); };
    const sp = X.py({ files: [sql], splitOnly: true });
    const none = X.run(dir, { runner: never });
    env({ mode: 'conn', conn: 'asis' });
    const ban = X.run(dir, { runner: never });
    env({ mode: 'conn', conn: 'gen_local' });
    const p0 = X.run(dir, { runner: fake([]) }), p1 = X.run(dir, { runner: fake([{ n: 2, error: 'x' }]) });
    T('T7 컴파일 실행기', sp.statements === 2 && none.status === 'unmeasured' && ban.status === 'unmeasured' && p0.gate === true && p0.errorCount === 0 && p1.gate === false && p1.errorCount === 1,
      `묶음 ${sp.statements}개 · 결정 없음 ${none.status} · 금지 접속 ${ban.status} · 오류 0건 ${p0.status} · 오류 1건 ${p1.status}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : String(e));
}
const fail = results.filter(r => !r.ok).length;
console.log(`결과 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
