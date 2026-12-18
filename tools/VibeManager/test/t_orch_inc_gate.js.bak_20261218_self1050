// orch-agent.js incGate 시험. 개선안 20261211160727_SELF: 사건 조치 시작 판단을 함수 하나로 모음
//   CHANGELOG 12-10 16:07, 12-11 11:46, 12:05, 12:21, 13:18, 13:50, 14:26 사례를 사건 표본으로 넣고 drain, par, prediag 세 방식의 act 가 같은지 봄
//   사용: node test/t_orch_inc_gate.js <VibeManager 폴더>. 임시 폴더만 씀. 실제 Claude 호출 없음
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'incgate-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true });
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
const setCfg = o => { fs.writeFileSync(HJ, JSON.stringify({ orch: Object.assign({ busyCheck: false, needUserAuto: false }, o || {}) })); agent.loadCfg(); };
fs.writeFileSync(HJ, '{}'); watch.init(p, { noReloadSweep: true }); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], needAutoMs: 0, restoreDelayMs: 600000 }); im.init({ notify: () => { } });
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
// BATCH JOB 반영 대기 1건(양보 조건)
const a = im.add({ title: '배치 항목', evidence: '시험', targets: ['tools/VibeManager/zz_a.js'], sig: 'incgate-a', before_after: '없음 → 있음' }, 'self');
fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'B1', topic: '요청', phase: 'run', ms: Date.now(), ids: [], deferred: [], order: [a.id], lastEndMs: Date.now() }));
const loc = min => { const d = new Date(Date.now() - min * 60000); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace('T', ' '); };
// on = orch.incImmediate true(기본), off = false 일 때 기대하는 act
const CASES = [
  { at: '12-10 16:07', what: 'BATCH JOB 중 R5 사건', inc: { rule: 'R5', screen: 'SCP0001', sig: 'R5|a', status: 'open' }, on: 'claude', off: 'yield' },
  { at: '12-11 11:46', what: '중지(cancel)한 화면의 사람 확인 사건', inc: { rule: 'R1', screen: 'SSP0046', sig: 'R1|b', status: 'need-user', cancelHold: '2026-12-02 15:21:17' }, on: 'skip', off: 'skip' },
  { at: '12-11 12:05', what: '같은 서명 개선안이 대기 중(묶기는 claudeAction 안 bindPending)', inc: { rule: 'R5', screen: '', sig: 'R5|미검증 해소 확인', status: 'open' }, on: 'claude', off: 'yield' },
  { at: '12-11 12:21', what: 'R6 서버 응답 없음 = 코드 조치', inc: { rule: 'R6', screen: '', sig: 'R6|8080', status: 'open', evidence: { port: 8080 } }, on: 'code', off: 'code' },
  { at: '12-11 13:18', what: '기다리는 사유가 적힌 사건', inc: { rule: 'R12', screen: '', sig: 'R12|S8|w', status: 'open', waitWhy: 'BATCH JOB 반영 대기 1건 먼저', waitAt: loc(5) }, on: 'claude', off: 'yield' },
  { at: '12-11 13:50', what: 'BATCH JOB 자신의 막힘 사건(R4 BATCH orphan)', inc: { rule: 'R4', screen: '', sig: 'R4|BATCH|orphan|BQ1', status: 'open' }, on: 'claude', off: 'claude' },
  { at: '12-11 14:26', what: '첫 양보 61분 뒤 R12', inc: { rule: 'R12', screen: '', sig: 'R12|cap', status: 'open', waitWhy: 'BATCH JOB 반영 대기 1건 먼저', waitAt: loc(61) }, on: 'claude', off: 'claude' },
];
const fake = {}; const og = watch.get; watch.get = id => fake[id] || og(id); const MODES = ['drain', 'par', 'prediag'];
const gates = (id, extra, manual) => MODES.map(mode => agent.incGate({ id, manual: !!manual, extra: extra || '' }, { mode }));
for (const [name, imm] of [['on', true], ['off', false]]) {
  setCfg({ incImmediate: imm });
  CASES.forEach((c, i) => {
    const id = `z${i}`; fake[id] = Object.assign({ id }, c.inc); const before = JSON.stringify(fake[id]); const g = gates(id);
    chk(`${c.at} ${c.what}: incImmediate ${imm} = ${c[name]}, 세 방식 같음`, g.every(x => x.act === c[name]), g);
    if (c[name] === 'yield') chk(`${c.at} 양보 사유 = BATCH JOB`, g.every(x => x.why === 'batch' && /BATCH JOB/.test(x.waitReason)), g);
    chk(`${c.at} 판정은 사건을 바꾸지 않음(incImmediate ${imm})`, JSON.stringify(fake[id]) === before);
  });
}
// 그 밖 갈래. 세 방식의 act, why 가 같으면 'act why'
const one = (id, extra, manual) => { const g = gates(id, extra, manual); return g.every(x => x.act === g[0].act && x.why === g[0].why) ? `${g[0].act} ${g[0].why}` : 'differ'; };
for (const [id, rule, status] of [['r6', 'R6', 'open'], ['r7', 'R7', 'open'], ['r12', 'R12', 'open'], ['end', 'R5', 'resolved']]) fake[id] = { id, rule, sig: 'x', status };
const eq = (n, got, want) => chk(`${n} = ${want}`, got === want, got);
setCfg({});
eq('지시가 붙은 R7 자동 조치(코드 조치 다시 안 함)', one('r7', '지시'), 'claude auto');
eq('사람이 누른 R6', one('r6', '', true), 'code manual'); eq('사람이 누른 R7', one('r7', '', true), 'claude manual');
eq('풀린 사건, 자동', one('end'), 'skip status'); eq('풀린 사건, 사람이 누름', one('end', '', true), 'skip ended'); eq('없는 사건', one('nope'), 'skip none');
setCfg({ agentAllIncidents: false }); eq('agentAllIncidents false, R12', one('r12'), 'outside rule'); eq('agentAllIncidents false, 사람이 누른 R12', one('r12', '', true), 'claude manual');
setCfg({ agentEnabled: false }); eq('agentEnabled false, R12', one('r12'), 'skip agentOff'); eq('agentEnabled false, R6', one('r6'), 'code quick');
setCfg({ enabled: false }); eq('VMO 꺼짐, R6', one('r6'), 'skip off'); eq('VMO 꺼짐, R12', one('r12'), 'skip off');
setCfg({}); { const g = agent.incGate({ id: 'r12' }, { mode: 'drain', slotWhy: 'AI 자리 사용 중' }); chk('AI 자리 대기 = yield slot, 사유 그대로', g.act === 'yield' && g.why === 'slot' && g.waitReason === 'AI 자리 사용 중', g); }
// 세 호출부가 판단 순서를 따로 들지 않음
const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8').split('\r\n').join('\n');
const body = n => { const i = src.indexOf(`function ${n}(`); return i < 0 ? '' : src.slice(i, src.indexOf('\n}\n', i)); };
for (const [fn, mode] of [['drain', 'drain'], ['parIncTry', 'par'], ['prediagTarget', 'prediag']]) {
  const b = body(fn);
  chk(`${fn} = pickJob('${mode}') 결과만 따름(규칙, 코드 조치, 양보 판단 없음)`, b.includes(`pickJob('${mode}'`) && !/agentRuleOk|codeAction|markOutside|yieldInc|markWait\(|clearWait\(|QUICK_RULES/.test(b), b.slice(0, 300));
}
watch.get = og; try { agent.dispose(); if (sc.dispose) sc.dispose(); if (watch.dispose) watch.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
