// 2026-12-10 사용자 지시 '부하가 허용하는 한 여러 작업 동시 진행(첫째 조건 변경)': 사건 조치 에이전트가 일하는 중이어도 부하 기준 안이면 반영 시작.
//   orch-selfcheck.js applyIdle 원문을 떼어 가짜 에이전트, 부하 판정, 설정으로 돌림. 실제 VS Code, .vibe 에 쓰지 않음
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
const m = /function applyIdle\(ag\) \{[^\n]*\n/.exec(src); chk('applyIdle 있음', !!m);
const mk = (cfgV, load) => new Function('cfg', 'loadOk', m[0] + '\nreturn applyIdle;')(() => cfgV, () => load);
const ag = busy => ({ status: () => ({ busy }) });
chk('에이전트 쉼 = 시작', mk({}, false)(ag(false)) === true);
chk('에이전트 일함 + 부하 기준 안 = 같이 시작', mk({}, true)(ag(true)) === true);
chk('에이전트 일함 + 부하 기준 넘음 = 대기', mk({}, false)(ag(true)) === false);
chk('applyWithAgent false = 종전대로 대기', mk({ applyWithAgent: false }, true)(ag(true)) === false);
chk('에이전트 상태 못 읽음 = 일함으로 보고 부하 판정', mk({}, true)({ status: () => { throw new Error('x'); } }) === true && mk({}, false)({ status: () => { throw new Error('x'); } }) === false);
chk('반영 시작 자리 3곳이 applyIdle 사용', (src.match(/applyIdle\(ag\)/g) || []).length >= 4 && !/idle = !ag\.status\(\)\.busy/.test(src));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
