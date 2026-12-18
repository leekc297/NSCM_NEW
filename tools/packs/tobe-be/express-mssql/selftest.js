'use strict';
// express-mssql 팩 자기 시험. 실행: node tools/packs/tobe-be/express-mssql/selftest.js
// SAMWON 루트 = 환경 변수 SAMWON_ROOT, 없으면 pack.json values.rootDefault. 읽기만 함.
// 계약 함수 결과를 원문 글자 검색(다른 방식)과 대조함. 종료 코드 0 = 전부 통과, 1 = 하나라도 어긋남
const fs = require('fs');
const path = require('path');
const c = require('./contract.js');

const PACK = JSON.parse(fs.readFileSync(path.join(__dirname, 'pack.json'), 'utf8').replace(/^﻿/, ''));
const V = PACK.values;
const results = [];
function ok(name, pass, detail) { results.push({ name, pass: !!pass, detail }); }

const ROOT = c.root();
const routesDir = path.join(ROOT, V.routesDir);
ok('SAMWON 루트 읽기', fs.existsSync(routesDir), `${ROOT.replace(/\\/g, '/')} / ${V.routesDir} ${fs.existsSync(routesDir) ? '있음' : '없음'}`);

const files = fs.existsSync(routesDir) ? fs.readdirSync(routesDir).filter((f) => /\.ts$/.test(f)).sort() : [];
const lineOf = (f) => fs.readFileSync(path.join(routesDir, f), 'utf8').split(/\r?\n/);

// 1. genGate.check = 원문에서 호출 이름(dbQuery, dbQueryOne, dbExecute)만으로 찾은 줄(import 줄 제외)과 같음
const nameRe = new RegExp(`\\b(${V.directSqlFns.join('|')})\\b`, 'g');
const raw = [];
for (const f of files) lineOf(f).forEach((l, i) => { if (/^\s*import\b/.test(l)) return; const n = (l.match(nameRe) || []).length; for (let k = 0; k < n; k++) raw.push(`${f}:${i + 1}`); });
const items = c.genGate.check(V.routesDir);
const got = items.map((it) => `${path.basename(it.file)}:${it.line}`);
const same = got.length === raw.length && got.slice().sort().join() === raw.slice().sort().join();
const byFile = {};
for (const it of items) { const k = path.basename(it.file); byFile[k] = (byFile[k] || 0) + 1; }
ok('직접 SQL check = 원문', raw.length > 0 && same, `check ${got.length} / 원문 ${raw.length} · ${Object.entries(byFile).map(([k, v]) => `${k} ${v}`).join(', ')}${same ? '' : ' · 차이 ' + got.filter((x) => !raw.includes(x)).concat(raw.filter((x) => !got.includes(x))).slice(0, 5).join(', ')}`);

// 2. 타입 인자 호출(dbQueryOne<any>( 등)이 check 에 들어감
const typed = items.filter((it) => { const l = fs.readFileSync(path.join(ROOT, it.file), 'utf8').split(/\r?\n/)[it.line - 1]; return new RegExp(`\\b${it.fn}\\s*<`).test(l); }).length;
ok('타입 인자 호출 포함', typed > 0, `타입 인자 호출 ${typed}건`);

// 3. import 줄은 check 에 없음
const imp = items.filter((it) => /^\s*import\b/.test(fs.readFileSync(path.join(ROOT, it.file), 'utf8').split(/\r?\n/)[it.line - 1])).length;
ok('import 줄 제외', imp === 0, `import 줄 ${imp}건`);

// 4. endpoints = 원문 router.<http>( 줄 수, spCalls = 원문 dbExecSP('..' 줄 수
const eps = c.tobeBe.endpoints();
let rawEp = 0, rawSp = 0;
const spRe = new RegExp(`\\b${V.spFn}\\s*(?:<[^()]*?>)?\\(\\s*['"\`]`, 'g');
for (const f of files) lineOf(f).forEach((l) => { if (/^\s*router\.(get|post|put|delete|patch)\(/.test(l)) rawEp++; if (!/^\s*import\b/.test(l)) rawSp += (l.match(spRe) || []).length; });
ok('endpoints = 원문', Array.isArray(eps) && eps.length === rawEp && eps.every((e) => e.http && e.path.startsWith('/api/')), `endpoints ${eps ? eps.length : 'null'} / 원문 ${rawEp}`);
const sps = c.tobeBe.spCalls();
ok('spCalls = 원문', Array.isArray(sps) && sps.length === rawSp, `spCalls ${sps ? sps.length : 'null'} / 원문 ${rawSp}`);

// 5. provides, genGate.scaffold 미검증
ok('provides', JSON.stringify(c.provides) === JSON.stringify(['tobeBe.endpoints', 'tobeBe.spCalls', 'tobeBe.logDir', 'tobeBe.port']), c.provides.join(', '));
// 5-1. port = index.ts API_PORT 기본값, logDir = null(파일 로그 없음, morgan 표준 출력)
const idxFile = path.join(ROOT, V.apiIndex);
const idxPort = fs.existsSync(idxFile) ? (fs.readFileSync(idxFile, 'utf8').match(/API_PORT\s*\|\|\s*'(\d+)'/) || [])[1] : undefined;
ok('port = index.ts API_PORT 기본값', idxPort !== undefined && c.tobeBe.port() === Number(idxPort), `port() ${c.tobeBe.port()} / index.ts ${idxPort === undefined ? '못 찾음' : idxPort}`);
ok('logDir = null(파일 로그 없음)', c.tobeBe.logDir() === null, `logDir() ${c.tobeBe.logDir()}`);
ok('genGate.scaffold 미검증', c.genGate.scaffold() === null && typeof c.genGate.check === 'function', 'scaffold = null, check = 함수');

// 6. 쓰기 0: contract.js 에 파일 쓰기 호출 없음(SAMWON 저장소 읽기만)
const csrc = fs.readFileSync(path.join(__dirname, 'contract.js'), 'utf8');
ok('SAMWON 쓰기 0', !/\b(writeFile|appendFile|mkdir|rmSync|unlink|rename|copyFile)\w*\s*\(/.test(csrc), 'contract.js 쓰기 호출 검색');

for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name} : ${r.detail}`);
const fail = results.filter((r) => !r.pass).length;
console.log(`합계 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
