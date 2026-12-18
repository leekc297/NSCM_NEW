// 2026-12-03 사용자 지시 'BATCH JOB 수행 시 사람 판단 없이 권장안으로 진행. 사람 판단으로 정지되면 VMO 취지에 맞지 않음'
//   반영 실패 진단 지시문에 stop 없음(reject 는 할 일 없는 안만), 이미 사람 판단 대기(stop)로 남은 안은 새 기준으로 다시 진단. 저장소 밖 대상 경로 확인. orch.noHumanStop false = 종전
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nohuman-')); const vibeDir = path.join(root, '.vibe'); const propDir = path.join(vibeDir, 'orch', 'proposals');
fs.mkdirSync(propDir, { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
const H = o => fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', orch: Object.assign({ enabled: true, selfEnabled: true }, o) }));
H({});
const readP = id => JSON.parse(fs.readFileSync(path.join(propDir, `${id}.json`), 'utf8'));
const writeP = p => fs.writeFileSync(path.join(propDir, `${p.id}.json`), JSON.stringify(p));
const rejected = [];
const fake = (name, exp) => { const f = path.join(dir, `${name}.js`); const m = new Module(f); m.filename = f; m.loaded = true; m.exports = exp; require.cache[f] = m; };
fake('orch-improve', { get: readP, save: writeP, VERIFY_RULE: 'v', reject: (id, why, by) => { const p = readP(id); p.status = 'rejected'; p.reason = why; p.by = by; writeP(p); rejected.push(id); return { ok: true }; } });
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => ({ root, vibeDir }), vmDir: path.join(root, 'tools', 'VibeManager'), timer: false, incidents: false });
const pr = sc.repairPrompt('x.json');
chk('① 기본 = 지시문에 reject 는 할 일 없는 안만, stop 고르지 않음, 저장소 밖 파일도 처리', /- reject: 할 일이 없는 안만/.test(pr) && /stop 은 고르지 않는다/.test(pr) && /"decision": "revise\|retry\|blocked\|reject"/.test(pr) && /저장소 밖 파일\(%TEMP%\/…, 절대 경로\)/.test(pr) && /처리할 수 있는 부분은 전부 처리/.test(pr) && !/- stop: /.test(pr));
writeP({ id: '20261203000001_SELF', title: 'STOP 해제', status: 'apply-failed', repair: { decision: 'stop', reason: '사람이 지워야 함' }, needsUser: true, history: [] });
writeP({ id: '20261203000002_SELF', title: '다시 시도', status: 'apply-failed', repair: { decision: 'retry' }, history: [] });
writeP({ id: '20261203000003_SELF', title: '세션 보류', status: 'apply-failed', repair: { decision: 'stop' }, userHold: true, history: [] });
const IM = { get: readP, save: writeP, reject: (id) => { rejected.push(id); return { ok: true }; } };
const sw = sc._sweepHumanStops(IM);
{ const q = readP('20261203000001_SELF'); chk('② 사람 판단 대기(stop) = 반려하지 않고 다시 진단으로 넘김(repair 비움, 앞 진단 보관)', sw.length === 1 && sw[0] === '20261203000001_SELF' && q.status === 'apply-failed' && !q.repair && q.repairPrev && q.repairPrev.decision === 'stop' && !!q.repairRedo && !rejected.length, JSON.stringify(sw)); }
{ const q = readP('20261203000001_SELF'); q.repair = { decision: 'stop', reason: '두 번째도 할 일 없음' }; writeP(q); const sw2 = sc._sweepHumanStops(IM); chk('②-2 다시 진단 뒤에도 stop = 권장안 반려(결정 기록)', sw2.length === 1 && rejected.includes('20261203000001_SELF') && /20261203000001_SELF 반려: 권장안 기준으로 다시 진단해도/.test(fs.readFileSync(path.join(vibeDir, 'orch', 'auto_decisions.md'), 'utf8'))); }
chk('③ 다시 시도, 사용자 보류(userHold) = 그대로', readP('20261203000002_SELF').status === 'apply-failed' && readP('20261203000003_SELF').status === 'apply-failed');
chk('④ 다시 진단 아닌 안(다시 시도, 사용자 보류)은 결정 기록 없음', !/20261203000002_SELF|20261203000003_SELF/.test(fs.readFileSync(path.join(vibeDir, 'orch', 'auto_decisions.md'), 'utf8')));
const pt = require(path.join(dir, 'orch-proptarget')); chk('④-2 저장소 밖 대상(%TEMP%) = 실제 경로로 있는지 봄', /Temp/i.test(pt.envAbs('%TEMP%/x')) && JSON.stringify(pt.missing({ targets: ['%TEMP%', '%TEMP%/none_zz_x'] }, root)) === JSON.stringify(['%TEMP%/none_zz_x']));
H({ noHumanStop: false });
chk('⑤ orch.noHumanStop false = 종전 stop 지시문, 반려로 닫지 않음', /- stop: /.test(sc.repairPrompt('x.json')) && sc._sweepHumanStops({ get: () => { throw new Error('부르면 안 됨'); } }).length === 0);
const imSrc = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8');
chk('⑥ 반영 지시문에 같은 지시(사람이 지움 단계, 저장소 밖 파일도 진행, hook·권한이 막은 대상만 applied false)', /cfg\(\)\.noHumanStop !== false; \} catch \{ return true; \} \}\)\(\) \? \['사용자 상시 지시\(2026-12-03\): 사람 판단, 사람 승인을 기다리지 않고 권장안으로 처리한다/.test(imSrc) && /실행 hook 이나 권한이 쓰기를 막은 대상만/.test(imSrc));
try { sc.dispose && sc.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
