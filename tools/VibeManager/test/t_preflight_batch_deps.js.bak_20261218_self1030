// 반영 전 준비 확인(autoApplyNext 루프)과 BATCH JOB 선후 관계(개선안 20261202211918_SELF)
//   실례 20261202204502_SELF_2: deps 앞 차례 20261202204457_SELF 가 pending 인데 '대상 파일 없음' 으로 3회 apply-failed
//   임시 폴더만 쓴다. orch-improve, orch-agent, orch-batch, orch-state 는 가짜 모듈. 사용: node test/t_preflight_batch_deps.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pfdeps-')); const vibeDir = path.join(root, '.vibe'); const propDir = path.join(vibeDir, 'orch', 'proposals');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s || ''); };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { enabled: true, selfEnabled: true, selfAutoApply: true, autoApplyAll: true, selfAutoApplyMaxPerDay: 0, applyPreflight: true } }));
W('tools/VibeManager/orch-a.js', '// a');
fs.mkdirSync(propDir, { recursive: true });
const readP = id => { try { return JSON.parse(fs.readFileSync(path.join(propDir, `${id}.json`), 'utf8')); } catch { return null; } };
const writeP = p => fs.writeFileSync(path.join(propDir, `${p.id}.json`), JSON.stringify(p));
const ST = { phase: 'run', order: ['A1', 'B1'], deps: { B1: ['A1'] } };
const fake = (name, exp) => { const f = path.join(dir, `${name}.js`); const m = new Module(f); m.filename = f; m.loaded = true; m.exports = exp; require.cache[f] = m; };
const approved = []; fake('orch-improve', { get: readP, save: writeP, approve: async id => { approved.push(id); return { ok: false }; } });
fake('orch-agent', {});
fake('orch-batch', { ready: () => true, init() { }, on: () => true, state: () => ST, tick: async () => { }, pick: a => a, openable: () => false });
fake('orch-state', { snapshot: () => ({ chains: [] }), load: () => ({ cpu: 1, memFreeMB: 99999 }) });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: path.join(root, 'tools', 'VibeManager'), timer: false, incidents: false });
const B = () => ({ id: 'B1', title: 'B', status: 'pending', impact: 'fix', targets: ['Doc/vm_multi_project/p3/manifest.json'] });
(async () => {
  // 1) 앞 차례 A1 pending → B1 은 준비 확인 안 함(apply-failed 안 됨), waitNote = '앞 차례 대기: A1'
  writeP({ id: 'A1', title: 'A', status: 'pending', impact: 'fix', targets: ['tools/VibeManager/orch-a.js'] }); writeP(B());
  await sc.autoApplyNext(false); const b1 = readP('B1');
  chk('앞 차례 pending 이면 apply-failed 안 됨', b1.status === 'pending' && !b1.preflight && b1.waitNote === '앞 차례 대기: A1', JSON.stringify({ status: b1.status, waitNote: b1.waitNote, preflight: b1.preflight }));
  // 2) 앞 차례 A1 applied → 대상 없음이면 종전대로 retarget(apply-failed, 준비 확인 기록)
  writeP({ id: 'A1', title: 'A', status: 'applied', impact: 'fix', targets: ['tools/VibeManager/orch-a.js'] }); writeP(B());
  await sc.autoApplyNext(false); const b2 = readP('B1');
  chk('앞 차례 applied 뒤 대상 없음이면 종전대로 retarget', b2.status === 'apply-failed' && b2.preflight && b2.preflight.kind === 'retarget' && /대상 파일 없음/.test(b2.preflight.why), JSON.stringify({ status: b2.status, preflight: b2.preflight }));
  // 3) 개선안 20261202233236_SELF: 앞 차례 A1 이 pending 이지만 자동 반영 대상 아님(impact core) + B1 대상 파일 있음 → B1 을 반영 대상으로 고르지 않음
  writeP({ id: 'A1', title: 'A', status: 'pending', impact: 'core', targets: ['tools/VibeManager/orch-a.js'] });
  writeP({ id: 'B1', title: 'B', status: 'pending', impact: 'fix', targets: ['tools/VibeManager/orch-a.js'] }); approved.length = 0;
  const r3 = await sc.autoApplyNext(false); const b3 = readP('B1');
  chk('앞 차례가 자동 반영 대상 아니면 뒤 차례를 고르지 않음', !approved.includes('B1') && b3.status === 'pending' && b3.waitNote === '앞 차례 대기: A1', JSON.stringify({ approved, r3, status: b3.status, waitNote: b3.waitNote }));
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
