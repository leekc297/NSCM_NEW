'use strict';
// express-mssql 팩 계약(contract v1, 축 tobeBe). 개선안 20261204233642_SELF, 2026-12-05.
// 대상 = SAMWON_PartnerERP packages/api(Express 5 + mssql 11). SAMWON 저장소는 읽기만 함.
//   루트        = 환경 변수 SAMWON_ROOT, 없으면 pack.json values.rootDefault
//   endpoints   = index.ts 의 app.use(접두, 라우터) + routes/*.ts 의 router.<http>('경로'
//   spCalls     = dbExecSP('SP 이름' 호출을 바로 앞 엔드포인트에 붙임
//   genGate.check = 직접 SQL 호출 위치(dbQuery, dbQueryOne, dbExecute, 타입 인자 dbQueryOne<T>( 포함, import 줄과 주석 줄 제외)
//   genGate.scaffold = 생성기 없음 → null(미검증)
// CLI: node contract.js check [경로...]   (경로는 SAMWON 루트 기준, 없으면 routesDir)
//      node contract.js endpoints
const fs = require('fs');
const path = require('path');

const PACK_DIR = __dirname;
const PACK = JSON.parse(fs.readFileSync(path.join(PACK_DIR, 'pack.json'), 'utf8').replace(/^﻿/, ''));
const V = PACK.values;

function root() { return path.resolve(process.env[V.rootEnv] || V.rootDefault); }
function relOut(f) { return path.relative(root(), f).replace(/\\/g, '/'); }

// 파일 또는 폴더(하위 포함) → .ts 파일 목록(이름 순)
function listTs(targets) {
  const list = Array.isArray(targets) ? targets : [targets || V.routesDir];
  const out = [];
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isFile()) { if (/\.ts$/i.test(p) && !/\.d\.ts$/i.test(p)) out.push(p); return; }
    for (const e of fs.readdirSync(p).sort()) { if (e === 'node_modules' || e.startsWith('.')) continue; walk(path.join(p, e)); }
  };
  for (const t of list) walk(path.isAbsolute(String(t)) ? String(t) : path.join(root(), String(t)));
  return out;
}

function readLines(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/); }
const isImport = (l) => /^\s*import\b/.test(l);
const isComment = (l) => /^\s*(\/\/|\/\*|\*)/.test(l);

// 호출 이름 뒤 타입 인자(<any>, <{total: number}>)를 허용하고 '(' 로 끝나는 호출
const SQL_CALL = new RegExp(`\\b(${V.directSqlFns.join('|')})\\s*(?:<[^()]*?>)?\\s*\\(`, 'g');

// genGate.check: 금지 패턴 위반 목록 [{file, line, rule, fn}]
function check(files) {
  const out = [];
  for (const f of listTs(files)) {
    const lines = readLines(f);
    lines.forEach((l, i) => {
      if (isImport(l) || isComment(l)) return;
      SQL_CALL.lastIndex = 0;
      let m;
      while ((m = SQL_CALL.exec(l)) !== null) out.push({ file: relOut(f), line: i + 1, rule: `직접 SQL 호출 ${m[1]}`, fn: m[1] });
    });
  }
  return out;
}

// index.ts: 라우터 변수 → 파일, 접두
function mounts() {
  const f = path.join(root(), V.apiIndex);
  if (!fs.existsSync(f)) return null;
  const text = fs.readFileSync(f, 'utf8');
  const fileOf = {};
  for (const m of text.matchAll(/import\s+(\w+)\s+from\s+['"]\.\/routes\/([\w.-]+?)(?:\.js)?['"]/g)) fileOf[m[1]] = m[2] + '.ts';
  const out = [];
  for (const m of text.matchAll(/app\.use\(\s*['"]([^'"]+)['"]\s*,\s*(\w+)\s*\)/g)) if (fileOf[m[2]]) out.push({ prefix: m[1], router: m[2], file: fileOf[m[2]] });
  return out;
}

const ROUTE = /^\s*(\w+)\.(get|post|put|delete|patch)\(\s*(['"`])([^'"`]*)\3/;
const SP_CALL = new RegExp(`\\b${V.spFn}\\s*(?:<[^()]*?>)?\\(\\s*(['"\`])([\\w.\\[\\]]+)\\1`, 'g');

// tobeBe.endpoints: [{http, path, file, line, sps}]
function endpoints() {
  const ms = mounts();
  if (ms === null) return null;
  const out = [];
  for (const mt of ms) {
    const f = path.join(root(), V.routesDir, mt.file);
    if (!fs.existsSync(f)) continue;
    const lines = readLines(f);
    const routers = new Set();
    for (const l of lines) { const m = l.match(/(?:const|let|var)\s+(\w+)\s*=\s*(?:express\.)?Router\(\)/); if (m) routers.add(m[1]); }
    let cur = null;
    lines.forEach((l, i) => {
      if (isImport(l) || isComment(l)) return;
      const r = l.match(ROUTE);
      if (r && routers.has(r[1])) { cur = { http: r[2].toUpperCase(), path: (mt.prefix + r[4]).replace(/\/+$/, '') || '/', file: relOut(f), line: i + 1, sps: [] }; out.push(cur); return; }
      SP_CALL.lastIndex = 0;
      let m;
      while ((m = SP_CALL.exec(l)) !== null) if (cur) cur.sps.push({ sp: m[2], line: i + 1 });
    });
  }
  return out;
}

// tobeBe.spCalls: SP 호출과 엔드포인트 대응 [{sp, http, path, file, line}]
function spCalls() {
  const eps = endpoints();
  if (eps === null) return null;
  const out = [];
  for (const e of eps) for (const s of e.sps) out.push({ sp: s.sp, http: e.http, path: e.path, file: e.file, line: s.line });
  return out;
}

// tobeBe.logDir, port: pack.json values 값(개선안 20261218081615_SELF). 파일 로그 없음 → logDir null
function logDir() { return V.logDir || null; }
function port() { return Number.isInteger(V.port) ? V.port : null; }

const genGate = {
  scaffold() { return null; },
  check,
};

function skills() { return PACK.skills.slice(); }
function rules() { return []; }

module.exports = {
  name: PACK.name,
  axis: PACK.axis,
  provides: PACK.provides.slice(),
  root,
  listTs,
  mounts,
  tobeBe: { endpoints, spCalls, logDir, port },
  genGate,
  rules,
  skills,
};

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === 'check') {
    const items = check(rest.length ? rest : undefined);
    const byFile = {};
    for (const it of items) (byFile[path.basename(it.file).replace(/\.routes\.ts$|\.ts$/, '')] = byFile[path.basename(it.file).replace(/\.routes\.ts$|\.ts$/, '')] || []).push(it.line);
    console.log(JSON.stringify({ root: root().replace(/\\/g, '/'), files: listTs(rest.length ? rest : undefined).length, total: items.length, byFile, items }, null, 1));
  } else if (cmd === 'endpoints') {
    const eps = endpoints();
    const sps = spCalls();
    console.log(JSON.stringify({ root: root().replace(/\\/g, '/'), endpoints: eps ? eps.length : null, spCalls: sps ? sps.length : null, withSp: eps ? eps.filter((e) => e.sps.length).length : null }, null, 1));
  } else {
    console.log('사용: node contract.js check [경로...] | endpoints');
    process.exit(2);
  }
}
