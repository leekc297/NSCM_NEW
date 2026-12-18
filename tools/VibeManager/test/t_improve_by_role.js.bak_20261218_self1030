// 2026-12-10 사용자 지시 '감시, 자가진단은 오류 보완이 기본, Role 은 오류 보완에 더해 기능 보완, 새 기능, 새 기술 적용. 겹치는 기능은 제거' 시험
//   orch.improveByRole(기본 켬): 주기 컨설팅, 작업 뒤 컨설팅, 큰 그림 점검 주기 = 안 함(Role 컨설턴트 스스로 점검이 맡음). Role 점검 = 오류 3건 + 기능 보완, 새 기능, 새 기술 후보 2건
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'byrole-')); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(root, '.vibe', 'orch'), { recursive: true });
const hj = o => fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: o }));
const v = require(path.join(dir, 'orch-vision')); v.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }), noTimer: true });
hj({ visionRetired: false }); chk('기본 = 큰 그림 점검 주기 안 함, 다음 시각 없음', v.due() === false && v.meta().nextAt === '' && v.meta().byRole === true, JSON.stringify([v.due(), v.meta().nextAt]));
hj({ visionRetired: false, improveByRole: false }); chk('improveByRole false = 종전 주기(이력 없음 = 대상)', v.due() === true);
const vs = fs.readFileSync(path.join(dir, 'orch-vision.js'), 'utf8'); const aw = fs.readFileSync(path.join(dir, 'orch-afterwork.js'), 'utf8'); const rs = fs.readFileSync(path.join(dir, 'orch-roles.js'), 'utf8');
// 개선안 20261212120427_INC: Role 이 맡으면 정기 실행만 끔(noRegular). 시험용 noTimer 는 따로 넘김
chk('주기 컨설팅 타이머 = improveByRole 이면 안 띄움', /orch-consult'\)\.init\(\{ paths: o\.paths, notify: o\.notify, noTimer: o\.noTimer, noRegular: byRole\(\) \}\)/.test(vs));
// 개선안 20261210173840_INC: Role 이 멈춰 있으면 정기 컨설팅 타이머를 종전대로 띄움. init 이 orch-consult 에 넘기는 noTimer 값을 잼
{ const cons = require(path.join(dir, 'orch-consult')); const keep = cons.init; let got = null; cons.init = o => { got = o; };
  const nt = o => { hj(o); got = null; v.dispose(); v.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe') }) }); v.dispose(); return got && !!(got.noTimer || got.noRegular); };
  const a = nt({ roleEnabled: false }); chk('roleEnabled false = 정기 컨설팅 타이머 띄움(noTimer false)', a === false, a);
  const b = nt({ roleEnabled: true, improveByRole: true }); chk('roleEnabled, improveByRole 켬 = Role 이 맡음(noTimer true)', b === true, b);
  const p = nt({ roleEnabled: true, roleBatchPark: true }); chk('roleBatchPark true = 정기 컨설팅 타이머 띄움(noTimer false)', p === false, p);
  cons.init = keep; }
chk('작업 뒤 컨설팅 = orch-vision byRole 과 같은 판정으로 건너뜀(단추 실행은 됨)', /!manual && mod\('orch-vision'\)\.byRole\(c\)\) out\.consult = \{ skip: 'Role 컨설턴트가 맡음/.test(aw));
chk('Role 점검 지시 = 오류 + 기능 보완, 새 기능, 새 기술', /ROLE_GROW = '오류 보완 밖 후보\(kind 로 나눔\): improve/.test(rs) && /`점검 범위: \$\{mkScan\(proj\(\)\)\[r\.k\] \|\| r\.duty\}`, ROLE_GROW,/.test(rs) && /"kind":"fix\|improve\|feature\|tech"/.test(rs));
chk('Role 점검 결과 = 오류 3건, 오류 밖 2건까지, 종류 표시', /slice\(0, 3\); const grow = .*slice\(0, 2\);/.test(rs) && /KIND_KO = \{ fix: '오류 보완', improve: '기능 보완', feature: '새 기능', tech: '새 기술' \}/.test(rs));
chk('컨설턴트 점검 범위 = 목적, 방향 점검 포함(큰 그림 점검, 컨설팅을 맡음)', /consultant: 'VM\(VibeManager\) 목적, 방향 점검\(종전 큰 그림 점검, 컨설팅을 맡음\)/.test(rs));
try { v.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
