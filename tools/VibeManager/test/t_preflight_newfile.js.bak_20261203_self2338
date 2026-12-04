// 반영 전 준비 확인 preflight: 표시 없는 새 파일 대상(S-Z 27차). 실제 안 4건의 targets, title, before_after, verify 와 오타 경로 사례
//   임시 폴더만 쓴다. 사용: node test/t_preflight_newfile.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pfnew-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s || ''); };
W('tools/Harness/harness.json', JSON.stringify({ orch: {} })); W('tools/Harness/README.md');
for (const n of ['orch-agent', 'orch-vision', 'orch-consult', 'orch-selfcheck', 'orch-improve']) W(`tools/VibeManager/${n}.js`);
for (const n of ['t_orch_improve', 't_plan_release']) W(`tools/VibeManager/test/${n}.js`);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false });
const V = 'tools/VibeManager/'; const pf = o => sc.preflight(o, { busyFiles: [] }); const j = o => JSON.stringify(pf(o));
const P1 = { targets: [V + 'orch-agent.js', V + 'orch-vision.js', V + 'orch-consult.js', V + 'test/t_json_retry.js'], verify: '반영 때: node tools/VibeManager/test/t_json_retry.js(괄호 누락 텍스트로 오류 위치 77:3 형식 반환)' };
const P2 = { targets: [V + 'orch-selfcheck.js', V + 'test/t_s8_reload_wait.js'], verify: '반영 때: node tools/VibeManager/test/t_s8_reload_wait.js(가짜 activations)' };
const P3 = { title: '컨설팅: 계획 기록을 창 로드 없이 정리하는 명령(tools/Harness/plan_release.js) 추가와 1회 실행', targets: ['tools/Harness/plan_release.js', V + 'test/t_plan_release_cli.js', 'tools/Harness/README.md'], before_after: '후: node tools/Harness/plan_release.js 가 orch-improve.js 의 planRelease 를 부름. t_plan_release.js:11-14 와 같은 방식', verify: 'node tools/VibeManager/test/t_plan_release_cli.js(임시 폴더) 반영 전 파일 없음 → 4건 통과' };
const P4 = { targets: [V + 'orch-selfcheck.js', V + 'orch-improve.js', V + 'test/t_gate_reuse.js'], verify: 't_gate_reuse.js 반영 전 파일 없음 → 시험 6건' };
[['20261128200410', P1], ['20261128200411', P2], ['20261129210405', P3], ['20261129210406', P4]].forEach(([id, p]) => chk(`${id}_VISION 대상 = 통과`, pf(p).ok === true, j(p)));
const no = (n, o) => { const r = pf(o); chk(n, r.ok === false && r.kind === 'retarget' && /대상 파일 없음/.test(r.why), JSON.stringify(r)); };
no('근거 없는 없는 파일(오타 이름) = 막음', { targets: [V + 'orch-selfchek.js'], before_after: '전: a → 후: b' });
no("오타 이름 + 'x.js 에 함수 추가' = 막음", { title: 'orch-selfchek.js 에 함수 추가', targets: [V + 'orch-selfchek.js'] });
no("오타 이름 + 'x.js 추가 3행' = 막음", { targets: [V + 'orch-selfchek.js'], before_after: '후: orch-selfchek.js 추가 3행' });
no('다른 파일의 추가 근거는 쓰지 않음(이름 일부 겹침)', { title: 'plan_release.js 추가', targets: ['tools/Harness/lan_release.js'] });
no('글의 경로와 대상 경로가 다름 = 막음', { title: 'tools/VibeManager/plan_release.js 추가', targets: ['tools/Harness/plan_release.js'] });
no('없는 폴더(오타 폴더) = 막음', { title: 'plan_release.js 추가', targets: ['tools/Harnes/plan_release.js'] });
no('있는 시험 파일의 오타(t_orch_improv.js) = 막음', { targets: [V + 'orch-improve.js', V + 'test/t_orch_improv.js'], verify: 'node test/t_orch_improv.js' });
no('새 시험 파일뿐(있는 다른 대상 없음) = 막음', { targets: [V + 'test/t_zzz_new_case.js'] });
no('시험은 통과해도 다른 오타 대상은 막음', { targets: [V + 'orch-improve.js', V + 'orch-selfchek.js', V + 'test/t_gate_reuse.js'] });
chk("'(신규)' 표시와 '신규 x.js' 근거 = 통과", pf({ targets: [V + 'a_new.js(신규)'] }).ok && pf({ before_after: '후: 신규 tools/VibeManager/b_new.js 를 둠', targets: [V + 'b_new.js'] }).ok);
try { sc.dispose && sc.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
