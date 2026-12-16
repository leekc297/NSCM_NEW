// 2026-12-10 사용자 지시 '반영 전 확인이 새로 만들 파일을 없음으로 실패 처리': L4 단계 하위 안에 부모 안 새 파일 표시(newFiles) 전달 시험
//   실례 = 20261209221206_SELF(20261209043116_VISION 단계 1) 12-10 00:34:50 '대상 파일 없음: tools/VibeManager/cpu-sampler.js'
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x === undefined ? '' : x).slice(0, 400)); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stepnf-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
W('tools/Harness/harness.json', { orch: { agentEnabled: false } }); W('tools/VibeManager/orch-state.js', '//'); fs.mkdirSync(path.join(vibeDir, 'orch', 'vision'), { recursive: true });
const P = new Map(); const pt = require(path.join(dir, 'orch-proptarget'));
const parent = { id: '20261209043116_VISION', status: 'planned', level: 'L4', title: '개념 재정립: CPU 측정 원천', targets: ['tools/VibeManager/orch-state.js', 'tools/VibeManager/cpu-sampler.js'], newFiles: ['tools/VibeManager/cpu-sampler.js'] };
P.set(parent.id, parent); let seq = 0;
const improve = { get: id => P.get(id), list: () => [...P.values()], save: p => P.set(p.id, p),
  add: (o) => { const id = `2026121000000${++seq}_SELF`; const pr = Object.assign({ id, status: 'pending', history: [] }, o); delete pr.newFiles; Object.assign(pr, pt.fields(o, root)); P.set(id, pr); return { id }; } };
W('.vibe/orch/vision/plans.json', { plans: { [parent.id]: { id: parent.id, proposal: parent.id, title: parent.title, doc: 'x.md', targets: parent.targets, absorbed: [], history: [],
  steps: [{ n: 1, change: 'orch-state.js 에서 cpu-sampler 수집 프로세스 추가', check: '1시간 기록', status: 'todo', proposal: '' }, { n: 2, change: 'orch-state.js 화면 표시만 바꿈', check: '비교', status: 'todo', proposal: '' }] } } });
const L = require(path.join(dir, 'orch-ladder')); L.init({ paths: () => ({ root, vibeDir }), improve });
const r1 = L.planAction(parent.id, 1, '시험'); const c1 = P.get(r1.id);
chk('단계 1 하위 안 = 부모 newFiles 중 단계 대상이고 아직 없는 파일을 newFiles 로', r1.ok && c1 && JSON.stringify(c1.newFiles) === JSON.stringify(['tools/VibeManager/cpu-sampler.js']), [r1, c1 && c1.newFiles, c1 && c1.targets]);
chk('반영 전 확인(없는 대상) = 0건', c1 && pt.missing(c1, root).length === 0, c1 && pt.missing(c1, root));
const r2 = L.planAction(parent.id, 2, '시험'); const c2 = P.get(r2.id);
chk('단계 대상에 새 파일이 없으면 newFiles 칸 없음', r2.ok && c2 && !c2.newFiles, [r2, c2 && c2.newFiles, c2 && c2.targets]);
W('tools/VibeManager/cpu-sampler.js', '//'); const pl = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'vision', 'plans.json'), 'utf8')); pl.plans[parent.id].steps[0].proposal = ''; fs.writeFileSync(path.join(vibeDir, 'orch', 'vision', 'plans.json'), JSON.stringify(pl));
const r3 = L.planAction(parent.id, 1, '시험'); const c3 = P.get(r3.id);
chk('이미 있는 파일은 newFiles 에 넣지 않음', r3.ok && c3 && !c3.newFiles, [r3, c3 && c3.newFiles]);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
