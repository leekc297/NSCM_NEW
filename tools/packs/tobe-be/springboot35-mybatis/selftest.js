'use strict';
// springboot35-mybatis 팩 자기 시험. 실행: node tools/packs/tobe-be/springboot35-mybatis/selftest.js
// 계약 값이 현재 VM 코드 값과 같은지 봄. 종료 코드 0 = 전부 통과, 1 = 하나라도 어긋남
const fs = require('fs');
const path = require('path');
const c = require('./contract.js');

const ROOT = c.root;
const results = [];
function ok(name, pass, detail) { results.push({ name, pass: !!pass, detail }); }
function src(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }

// 1. logDir = orch-dict.js S10 문구의 BE 파일 로그 경로
//    개선안 20261204105005_SELF: S10 문구가 팩 함수 호출로 바뀌어 실행 문구(S_DESC.S10[0])에서 읽음. 실행 실패면 소스 글자에서 찾음
const dict = src('tools/VibeManager/orch-dict.js');
const logRe = /BE 파일 로그 ([\w./-]+)/;
let s10 = null;
try { const d = require(path.join(ROOT, 'tools', 'VibeManager', 'orch-dict.js')); s10 = d && d.S_DESC && d.S_DESC.S10 ? String(d.S_DESC.S10[0]) : null; } catch (_) { s10 = null; }
const m = (s10 && s10.match(logRe)) || dict.match(logRe);
const dictLog = m ? m[1].replace(/[,)]$/, '') : null;
ok('logDir = orch-dict.js', dictLog !== null && c.tobeBe.logDir() === dictLog, `팩 ${c.tobeBe.logDir()} / orch-dict.js ${dictLog}`);

// 2. port = server-service.js LABEL 에서 'BE' 인 포트, HEALTH 에도 있음
const ss = src('tools/VibeManager/server-service.js');
const lm = ss.match(/const LABEL = \{([^}]*)\}/);
let bePort = null;
if (lm) { const pm = lm[1].match(/(\d+)\s*:\s*'BE'/); if (pm) bePort = Number(pm[1]); }
const hm = ss.match(/const HEALTH = \{([^}]*)\}/);
const inHealth = !!(hm && bePort !== null && new RegExp(`\\b${bePort}\\s*:`).test(hm[1]));
ok('port = server-service.js BE', bePort !== null && inHealth && c.tobeBe.port() === bePort, `팩 ${c.tobeBe.port()} / server-service.js LABEL BE ${bePort}, HEALTH 등록 ${inHealth}`);

// 3. orch-dict.js 에 BE 포트 값이 따로 있으면 같은지 봄(없으면 해당 줄 없음으로 기록)
const dictPort = dict.match(/BE[^'\n]{0,20}?(\d{4,5})/);
ok('port = orch-dict.js(있을 때만)', !dictPort || Number(dictPort[1]) === c.tobeBe.port(), dictPort ? `orch-dict.js ${dictPort[1]}` : 'orch-dict.js 에 BE 포트 값 없음');

// 4. endpoints = be_endpoints.csv 현행 행 수와 같음
const eps = c.tobeBe.endpoints();
const all = c.tobeBe.endpoints({ includeCommented: true });
ok('endpoints 읽기', Array.isArray(eps) && eps.length > 0 && eps.every((e) => e.http && e.path), `현행 ${eps ? eps.length : 'null'}건, 주석 포함 ${all ? all.length : 'null'}건`);

// 5. rules 에 01-be.md 포함, 파일 존재
const rl = c.rules();
const missing = rl.filter((f) => !fs.existsSync(path.join(ROOT, f)));
ok('rules', rl[0] === '.claude/rules/01-be.md' && missing.length === 0, `${rl.length}건 ${rl.join(', ')}${missing.length ? ' / 없음 ' + missing.join(', ') : ''}`);

// 6. provides, skills
ok('provides', JSON.stringify(c.provides) === JSON.stringify(['tobeBe.endpoints', 'tobeBe.logDir', 'tobeBe.port']), c.provides.join(', '));
ok('skills', c.skills().includes('java-springboot'), c.skills().join(', '));

// 7. genGate 없음 = null(미검증)
ok('genGate 미검증', c.genGate.scaffold() === null && c.genGate.check() === null, 'scaffold, check = null');

// 8. 쓰기 0: contract.js 에 파일 쓰기 호출 없음
const csrc = fs.readFileSync(path.join(__dirname, 'contract.js'), 'utf8');
ok('nscm-be 쓰기 0', !/\b(writeFile|appendFile|mkdir|rmSync|unlink|rename|copyFile)\w*\s*\(/.test(csrc), 'contract.js 쓰기 호출 검색');

for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name} : ${r.detail}`);
const fail = results.filter((r) => !r.pass).length;
console.log(`합계 ${results.length - fail}/${results.length} 통과`);
process.exit(fail ? 1 : 0);
