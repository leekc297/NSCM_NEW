// 개선안 20261205112606_SELF: 게이트 반영 전후 비교(gateKey, gateNewBad)에서 시험 소요 초 값을 지움.
//   초 값만 다른 t_packs.js 실패 문장은 새 실패가 아니고, 실패 건수와 실패 줄이 늘거나 실패 팩 이름이 다르면 새 실패로 남는지 확인. 사용: node test/t_orch_gatekey.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { _gateKey: gateKey, _gateNewBad: gateNewBad } = require(path.join(dir, 'orch-improve'));
const line = (name, axis, sec) => `FAIL R1 팩 ${name}(${axis}) selftest 종료 코드 0 ${sec}s 오류 축 ${axis} 팩 이름 다름(${name})`;
const T = (fail, lines) => `S2 t_packs.js 실패: exit 1 · PASS 20 · FAIL ${fail} · ${lines.join(' / ')}`;
const G = t => ({ detail: [t], detailKeys: ['S2|t_packs.js'], keyText: [t] });
const pre = T(2, [line('powerbuilder', 'asisLang', '0.1'), line('sp-first', 'devMode', '1.9')]);
const postSec = T(2, [line('powerbuilder', 'asisLang', '0.3'), line('sp-first', 'devMode', '12.4')]);
chk('1 초 값만 다른 문장 gateKey 같음', gateKey(pre) === gateKey(postSec), gateKey(postSec));
chk('2 초 값만 다름 = 새 실패 0건', gateNewBad(G(pre), G(postSec)).length === 0, JSON.stringify(gateNewBad(G(pre), G(postSec))));
chk('3 키 없는 결과(detail 만)도 새 실패 0건', gateNewBad({ detail: [pre] }, { detail: [postSec] }).length === 0);
const postMore = T(3, [line('powerbuilder', 'asisLang', '0.2'), line('sp-first', 'devMode', '2.0'), line('express-mssql', 'tobeBe', '0.4')]);
chk('4 실패 건수와 실패 줄이 늘면(FAIL 2 → FAIL 3) 새 실패', gateNewBad(G(pre), G(postMore)).length === 1);
const postName = T(2, [line('powerbuilder', 'asisLang', '0.1'), line('db-first', 'devMode', '1.9')]);
chk('5 실패 팩 이름이 다르면 새 실패', gateNewBad(G(pre), G(postName)).length === 1);
chk('6 ms, 초 표기도 N초', gateKey('a 120ms b 2.5초 c 3 초') === gateKey('a 80ms b 0.4초 c 11 초'), gateKey('a 120ms b 2.5초 c 3 초'));
chk('7 파일 이름, 단어 안 숫자는 그대로(t_s2s.js, S2s, v1.2s)', gateKey('t_s2s.js S2s v1.2s') === 't_s2s.js S2s v1.2s', gateKey('t_s2s.js S2s v1.2s'));
chk('8 종전 동작 유지(PASS, FAIL 건수 · 줄 번호)', gateKey('S1 a.js: PASS 3 · FAIL 1 · 169, 170줄') === gateKey('S1 a.js: PASS 4 · FAIL 2 · 174줄'));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
