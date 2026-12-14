// 2026-12-10 사용자 지시 'ROLE 적용 현재는 멈춰 있음. 설정에서 활성화, 비활성화 설정할 수 있도록' 시험
//   설정 화면 항목(quick.json, steps.json S8.flagRoleEnabled), set_harness_flag.py orch.roleEnabled ON/OFF = orch.roleBatchPark 반대 값 + 보관 파일 되돌림/보관
//   실제 harness.json, 보관 파일에 쓰지 않음(임시 프로젝트, VIBE_PROJECT)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 500)); if (!c) ok = false; };
const q = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8'));
const sg = q.groups.find(g => g.area === 'settings'); const it = sg && sg.items.find(x => x.task === 'S8.flagRoleEnabled');
chk('설정 항목 = VMO Role 적용(켜기 / 끄기), VMO 에이전트 다음', it && /VMO Role 적용/.test(it.label) && sg.items[sg.items.indexOf(it) - 1].task === 'S8.flagAgentEnabled');
const tasks = []; (function w(x) { if (Array.isArray(x)) x.forEach(w); else if (x && typeof x === 'object') { if (x.id && x.kind) tasks.push(x); Object.values(x).forEach(w); } })(JSON.parse(fs.readFileSync(path.join(dir, 'steps.json'), 'utf8')));
const t = tasks.find(x => x.id === 'S8.flagRoleEnabled');
chk('작업 = set_harness_flag.py orch.roleEnabled ${input:flag}, 선택지 ON, OFF, STATUS', t && /set_harness_flag\.py$/.test(t.script) && t.args.join(' ') === 'orch.roleEnabled ${input:flag}' && t.inputs[0].options.map(o => o.value).join() === 'ON,OFF,STATUS');
// 임시 프로젝트
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'roleflag-')); const od = path.join(root, '.vibe', 'orch');
fs.mkdirSync(path.join(od, 'roles'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(root, 'vibe'), { recursive: true });
fs.writeFileSync(path.join(root, 'vibe', 'project.json'), JSON.stringify({ name: 'T', layout: 'legacy-in-repo' }));
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.writeFileSync(HJ, '{\n  "orch": {\n    "batchMode": true,\n    "roleEnabled": false,\n    "roleBatchPark": true\n  }\n}\n');
const RQ = path.join(od, 'batch_requests.json'); const PK = path.join(od, 'roles', 'batch_parked.json');
fs.writeFileSync(RQ, JSON.stringify([{ id: 'BQ1', title: '프로젝트', text: 'p' }])); fs.writeFileSync(PK, JSON.stringify([{ id: 'BQ2', title: '[DBA] 콤보', text: 'd', role: 'dba', parkedAt: 1 }]));
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const py = a => { const r = cp.spawnSync('python', [path.join(dir, '..', 'Harness', 'verify', 'set_harness_flag.py')].concat(a), { encoding: 'utf8', env: Object.assign({}, process.env, { VIBE_PROJECT: root, PYTHONIOENCODING: 'utf-8' }), cwd: root, timeout: 60000 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
let r = py(['orch.roleEnabled', 'STATUS']); chk('STATUS = 끔 표시, 임시 harness.json 읽음', r.code === 0 && /= 끔/.test(r.out) && r.out.includes(HJ), r.out);
r = py(['orch.roleEnabled', 'ON']); let h = rd(HJ).orch;
chk('ON = roleEnabled true, roleBatchPark false, 보관 1건 줄 끝으로', r.code === 0 && h.roleEnabled === true && h.roleBatchPark === false && rd(PK).length === 0 && rd(RQ).map(x => x.id).join() === 'BQ1,BQ2' && /되돌림 1건/.test(r.out), r.out);
r = py(['orch.roleEnabled', 'ON']); chk('다시 ON = 변경 없음', r.code === 0 && /변경 없음/.test(r.out), r.out);
r = py(['orch.roleEnabled', 'OFF']); h = rd(HJ).orch;
chk('OFF = roleEnabled false, roleBatchPark true, 줄의 Role 요청 보관', r.code === 0 && h.roleEnabled === false && h.roleBatchPark === true && rd(PK).map(x => x.id).join() === 'BQ2' && rd(RQ).map(x => x.id).join() === 'BQ1' && /보관 1건/.test(r.out), r.out);
chk('harness.json 다른 키 그대로', rd(HJ).orch.batchMode === true);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 없음 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
