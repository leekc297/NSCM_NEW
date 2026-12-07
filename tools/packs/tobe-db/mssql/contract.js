'use strict';
// tobeDb mssql 팩 계약(contract_v1.json dbConvert). 2026-12-05 VMO 20261204233833_SELF
//   const { dbConvert } = require('tools/packs/tobe-db/mssql/contract')
// AS-IS, TO-BE 모두 MSSQL(PartnerERP_SAMWON). contract_v1.json 109줄: 같은 DB 면 convert 는 원문 그대로, rules 는 빈 목록
// 다른 DB 쌍은 이 팩 범위 밖이라 null(미검증, contract_v1.json missing_rule)
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const SELF_DB = 'mssql';

const norm = db => String(db === undefined || db === null ? '' : db).trim().toLowerCase();
// from, to 가 비었으면 이 팩 DB(mssql)로 봄
const same = (from, to) => (norm(from) || SELF_DB) === (norm(to) || SELF_DB);

// 변환 규칙 목록 [{pattern, replace, note}]. 같은 DB 면 빈 목록, 다른 DB 면 null(미검증)
function rules(from, to) {
  return same(from, to) ? [] : null;
}

// TO-BE SQL. 같은 DB 면 원문 그대로, 다른 DB 면 null(미검증)
function convert(sql, from, to) {
  return same(from, to) ? sql : null;
}

const dbConvert = { convert, rules };
module.exports = { dbConvert, convert, rules, ROOT, SELF_DB };
