// 2026-12-11 사용자 지시 'BATCH JOB 30분 이상 걸리는 항목은 보류하고 목록 관리, 2시간 이상은 SKIP'(15:34 지시로 1시간) 시험(orch-slow.js)
//   ① 반영 중 기준 넘음 = 실행 끊기, 끝나면 보류 ② 대기 중 기준 넘음 = 보류 ③ 2시간 넘음 = SKIP ④ 앞 차례 보류 = 연쇄 보류
//   ⑤ 셈은 감시가 본 시도만 1번(자리 없음 되돌림 다시 세지 않음) ⑥ 반영 성공은 보류하지 않음 ⑦ 목록 md, 풀기 ⑧ orch-batch ended 문구 ⑨ 연결(extension init, dispose, CLI)
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x === undefined ? '' : x).slice(0, 300)); if (!c) ok = false; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bslow_')); const vibeDir = path.join(tmp, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const S = require(path.join(dir, 'orch-slow'));
const db = {}; const imp = { get: id => (db[id] ? JSON.parse(JSON.stringify(db[id])) : null), save: p => { db[p.id] = JSON.parse(JSON.stringify(p)); return p; } };
let cfg = {}; let st = { id: 'B1', phase: 'run', order: [], deps: {} }; const stops = []; const says = [];
S.init({ paths: () => ({ root: tmp, vibeDir }), cfg: () => cfg, imp: () => imp, state: () => st, stop: (id) => { stops.push(id); return true; }, say: t => says.push(t), timer: false, events: false });
const M = 60000; const T0 = Date.parse('2026-12-11T10:00:00+09:00');
const mk = (id, o) => imp.save(Object.assign({ id, title: `안 ${id}`, status: 'pending', targets: ['tools/VibeManager/x.js'] }, o || {}));
try {
  // ① 반영 중 31분 = 끊기
  mk('A', { status: 'applying', autoMs: T0 }); st.order = ['A'];
  let r = S.check(T0 + 10 * M); chk('1a 10분 = 그대로', r.stopped.length === 0 && imp.get('A').status === 'applying', JSON.stringify(r));
  r = S.check(T0 + 31 * M); chk('1b 31분 = 실행 끊기', r.stopped[0] === 'A' && stops[0] === 'A', JSON.stringify(r));
  r = S.check(T0 + 32 * M); chk('1c 끊기 1번만', stops.length === 1);
  imp.save(Object.assign(imp.get('A'), { status: 'apply-failed' }));
  let a = S.afterAttempt('A', null, T0 + 33 * M); const A = imp.get('A');
  chk('1d 끝나면 보류(park slow)', a.parked && A.status === 'pending' && A.park.group === 'slow' && A.autoWaitMs > T0 + 30 * 86400000, JSON.stringify(A.park));
  chk('1e 시도 시간 합 33분', a.spent === 33 * 60, a.spent);
  // ② 대기 중 기준 넘음(앞 시도 합 20분 + 15분)
  mk('B', { status: 'applying', autoMs: T0 }); st.order = ['A', 'B']; S.check(T0 + M); imp.save(Object.assign(imp.get('B'), { status: 'apply-failed' }));
  a = S.afterAttempt('B', null, T0 + 20 * M); chk('2a 20분 시도 = 보류 안 함', !a.parked && imp.get('B').status === 'apply-failed' && !imp.get('B').park, JSON.stringify(a));
  imp.save(Object.assign(imp.get('B'), { status: 'applying', autoMs: T0 + 60 * M })); S.check(T0 + 61 * M);
  r = S.check(T0 + 72 * M); chk('2b 합 32분 = 끊기', r.stopped.includes('B'), JSON.stringify(r));
  imp.save(Object.assign(imp.get('B'), { status: 'apply-failed' })); a = S.afterAttempt('B', null, T0 + 73 * M);
  chk('2c 끊은 뒤 보류, 합 33분', a.parked && a.spent === 33 * 60 && imp.get('B').park.group === 'slow', JSON.stringify(a));
  // ③ 2시간 넘음 = SKIP
  mk('C', { status: 'applying', autoMs: T0 }); st.order.push('C'); S.check(T0 + M); imp.save(Object.assign(imp.get('C'), { status: 'apply-failed' }));
  a = S.afterAttempt('C', null, T0 + 125 * M); chk('3 125분 = SKIP(park slow-skip)', imp.get('C').park && imp.get('C').park.group === 'slow-skip' && /SKIP/.test(imp.get('C').waitNote), JSON.stringify(imp.get('C').park));
  chk('3b SKIP 기준 기본 60분(59분 = 보류, 61분 = SKIP)', S.skipSec() === 3600 && S.kindOf(59 * 60) === 'slow' && S.kindOf(61 * 60) === 'skip', S.skipSec());
  // ④ 연쇄
  mk('D'); mk('E'); st.order.push('D', 'E'); st.deps = { D: ['A'], E: ['D'] };
  r = S.check(T0 + 130 * M); chk('4 앞 차례 보류 = 연쇄 2건', r.dep === 2 && imp.get('D').park.group === 'slow-dep' && imp.get('E').park.dep === 'D', JSON.stringify(r));
  // ⑤ 감시가 못 본 시도(자리 없음으로 autoMs 가 지난 값) = 세지 않음, 같은 시도 2번 세지 않음
  mk('F', { status: 'apply-failed', autoMs: T0 - 300 * M }); st.order.push('F');
  a = S.afterAttempt('F', null, T0); chk('5a 못 본 시도 = 0초', a.spent === 0 && !imp.get('F').park, JSON.stringify(a));
  imp.save(Object.assign(imp.get('F'), { status: 'applying', autoMs: T0 })); S.check(T0 + M); imp.save(Object.assign(imp.get('F'), { status: 'apply-failed' }));
  a = S.afterAttempt('F', null, T0 + 5 * M); const a2 = S.afterAttempt('F', null, T0 + 50 * M); chk('5b 같은 시도 1번만', a.spent === 300 && a2.spent === 300, `${a.spent} ${a2.spent}`);
  // ⑥ 반영 성공 = 보류 안 함
  mk('G', { status: 'applying', autoMs: T0 }); st.order.push('G'); S.check(T0 + M); imp.save(Object.assign(imp.get('G'), { status: 'applied' }));
  a = S.afterAttempt('G', null, T0 + 45 * M); chk('6 반영됨 = 그대로', !a.parked && imp.get('G').status === 'applied' && !imp.get('G').park);
  // ⑥-2 개선안 20261214183903_INC: 감시 기록 파일을 다른 프로세스가 잡아 직접 쓰기가 UNKNOWN 이어도 시도 시간이 파일에 남음
  { const sf = path.join(vibeDir, 'orch', 'batch_slow_state.json'); mk('U', { status: 'applying', autoMs: T0 }); st.order.push('U'); S.check(T0 + M); imp.save(Object.assign(imp.get('U'), { status: 'apply-failed' }));
    const orig = fs.writeFileSync;
    try { fs.writeFileSync = (p, ...rest) => { if (String(p) === sf) { const e = new Error('UNKNOWN: unknown error, open'); e.code = 'UNKNOWN'; throw e; } return orig(p, ...rest); }; S.afterAttempt('U', null, T0 + 8 * M); } finally { fs.writeFileSync = orig; }
    const u = JSON.parse(fs.readFileSync(sf, 'utf8')).U || {}; chk('6b 직접 쓰기 UNKNOWN = 시도 시간이 파일에 남음', u.spent === 480 && u.counted === T0, JSON.stringify(u)); }
  // ⑦ 목록, 풀기
  const L = S.list(); const md = fs.readFileSync(path.join(vibeDir, 'orch', 'batch_slow.md'), 'utf8');
  chk('7a 목록 5건(A B C D E)', L.length === 5 && ['A', 'B', 'C', 'D', 'E'].every(x => L.some(y => y.id === x)), L.map(x => x.id).join(','));
  chk('7b md 표', /\| A \| 33분 0초 \| 시간 초과 보류 \|/.test(md) && /시간 초과 SKIP/.test(md) && /앞 차례 A 보류/.test(md), md.slice(0, 600));
  const rel = S.release('A'); chk('7c 풀기 = 대기로', rel[0] === 'A' && !imp.get('A').park && imp.get('A').autoWaitMs === 0 && S.list().length === 4);
  chk('7d 풀면 시도 시간 0', S.spentSec(imp.get('A'), T0) === 0);
  cfg = { batchSlowMin: 0 }; chk('7e 끄기 = 판정 안 함', S.check(T0).off === true); cfg = {};
  // ⑧ orch-batch ended 문구
  const B = require(path.join(dir, 'orch-batch')); const x = { get: imp.get };
  const e1 = B._ended(imp.get('C'), x), e2 = B._ended(imp.get('D'), x), e3 = B._ended(imp.get('B'), x);
  chk('8 ended 문구', /SKIP/.test(e1) && /앞 차례 시간 초과 보류/.test(e2) && /^시간 초과 보류/.test(e3), `${e1} / ${e2} / ${e3}`);
  // ⑨ 연결
  const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  chk('9a extension init, dispose', /require\('\.\/orch-slow'\)\.init\(/.test(ext) && /require\('\.\/orch-slow'\)\.dispose\(\)/.test(ext));
  // 개선안 20261212061657_SELF(R527): 큰 그림 점검을 안 하면 그 타이머만 없고 정기 컨설팅 타이머, 작업 뒤 처리 구독은 그대로. extension.js 의 연결 줄을 가짜 타이머로 돌려 부른 모듈별로 셈
  { const a = ext.indexOf('const viNotify = '), z = ext.indexOf('// 큰 그림 점검 연결 끝'); const body = a > 0 && z > a ? ext.slice(a, z) : 'throw new Error("연결 줄 없음")';
    const r2 = path.join(tmp, 'vi'); fs.mkdirSync(path.join(r2, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(r2, '.vibe', 'orch'), { recursive: true });
    const V = require(path.join(dir, 'orch-vision')), O = require(path.join(dir, 'orch-state')); const keep = { i: global.setInterval, t: global.setTimeout, on: O.on };
    const runWith = orch => { fs.writeFileSync(path.join(r2, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch })); const n = { vision: 0, consult: 0, sub: 0 };
      const fake = () => { const s = String(new Error().stack).split('\n')[2] || ''; if (s.includes('orch-vision.js')) n.vision++; else if (s.includes('orch-consult.js')) n.consult++; return { unref() { } }; };
      V.dispose(); global.setInterval = fake; global.setTimeout = fake; O.on = () => { n.sub++; return () => { }; };
      try { new Function('require', 'paths', 'cfg', 'vmoNt', body)(m => require(path.join(dir, m)), () => ({ root: r2, vibeDir: path.join(r2, '.vibe') }), () => ({ get: () => undefined }), { send() { } }); V.meta(); }
      finally { global.setInterval = keep.i; global.setTimeout = keep.t; O.on = keep.on; V.dispose(); } return JSON.stringify(n); };
    const t1 = runWith({ roleEnabled: false }); chk('9d 큰 그림 점검 안 함 = 그 타이머 0개, 컨설팅 타이머 3개, 작업 뒤 처리 구독 1개', t1 === '{"vision":0,"consult":3,"sub":1}', t1);
    const t2 = runWith({ roleEnabled: true }); chk('9e Role 이 컨설팅을 맡음 = 컨설팅 타이머도 0개', t2 === '{"vision":0,"consult":0,"sub":1}', t2);
    const t3 = runWith({ roleEnabled: false, visionRetired: false }); chk('9f visionRetired false = 종전대로 타이머 2개', t3 === '{"vision":2,"consult":3,"sub":1}', t3); }
  chk('9b 사건 구독 selfcheck.autoapply', /selfcheck\.autoapply/.test(fs.readFileSync(path.join(dir, 'orch-slow.js'), 'utf8')));
  const out = cp.execFileSync(process.execPath, [path.join(dir, 'scripts', 'batch_slow.js'), 'list', '--root', tmp], { encoding: 'utf8' });
  chk('9c CLI list', /보류 4건/.test(out), out);
  // ⑩ stopRun: 병렬 = stopWave, 혼자 = 이 안이 AI 단계일 때만
  const calls = []; const ag = { stopWave: w => { calls.push(['w', w]); return w === 'W'; }, status: () => ({ current: 'prop_Z' }), stop: by => { calls.push(['s', by]); return true; } };
  S.init({ paths: () => ({ root: tmp, vibeDir }), cfg: () => cfg, imp: () => imp, state: () => st, agent: () => ag, timer: false, events: false });
  chk('10a 병렬 = stopWave', S.stopRun('W', { autoMs: 1 }) === true && !calls.some(c => c[0] === 's'));
  chk('10b 혼자 AI 단계 = stop', S.stopRun('Z', { autoMs: 5, aiEndMs: 1 }) === true && calls.some(c => c[0] === 's'));
  calls.length = 0; chk('10c 게이트 단계 = 끊지 않음', S.stopRun('Z', { autoMs: 5, aiEndMs: 9 }) === false && !calls.some(c => c[0] === 's'));
  calls.length = 0; chk('10d 다른 안 실행 중 = 끊지 않음', S.stopRun('Q', { autoMs: 5 }) === false && !calls.some(c => c[0] === 's'));
  // ⑪ VMO 창 BATCH JOB 카드 보류 건수(2026-12-11 사용자 지시)
  { const B2 = require(path.join(dir, 'orch-batch')); const HJ = path.join(tmp, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false } }));
    B2.init({ paths: () => ({ root: tmp, vibeDir }) }); mk('H', { park: { group: 'proj' }, autoWaitMs: T0 + 1e10 }); mk('I');
    const ord = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'I']; fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'B9', topic: '보완', phase: 'run', ids: ord, order: ord, at: '2026-12-11 10:00:00', ms: T0 }));
    const v = B2.view({ list: () => Object.values(db), get: imp.get, eligible: () => true, now: T0 }); const h = v && v.prog && v.prog.held;
    chk('11a 보류 건수(시간 초과 1, SKIP 1, 앞 차례 2, 보완 프로젝트 1)', h && h.slow === 1 && h.skip === 1 && h.dep === 2 && h.proj === 1 && h.n === 5, JSON.stringify(h));
    const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
    chk('11b 카드 숫자 줄에 보류 표시', src.includes(`(p.held?' · <span class="bj-held"`) && src.includes(`(KO?'보류 ':'held ')+p.held.n`) && src.includes('.bj-held{')); }
  // ⑫ 개선안 20261214210455_SELF: 문장 규칙 정리 안(S11|L1)은 앞 차례 보류에 묶지 않고, 이미 slow-dep 로 묶인 것은 풂. slow, slow-skip 은 그대로
  { mk('P1', { park: { group: 'slow' } }); mk('K', { selfKey: 'S11|L1' }); mk('J', { selfKey: 'S11|L1' }); mk('N'); mk('Q', { selfKey: 'S11|L1' });
    const st2 = { id: 'B12', phase: 'run', order: ['P1', 'K'], deps: { K: ['P1'] } };
    chk('12a S11|L1 안 = 앞 차례 보류로 묶지 않음', S.cascade(imp, st2) === 0 && !imp.get('K').park, JSON.stringify(imp.get('K').park));
    S._park(imp, 'J', 'dep', 0, '앞 차례 보류', st2, 'P1'); S._park(imp, 'N', 'dep', 0, '앞 차례 보류', st2, 'P1'); S._park(imp, 'Q', 'slow', 40 * 60, '대기 중 확인', st2);
    const r12 = S.check(T0 + 300 * M); const J = imp.get('J');
    chk('12b 이미 slow-dep 인 S11|L1 = 보류 풂, 다른 안 slow-dep 와 S11|L1 slow 는 그대로', (r12.freed || []).join() === 'J' && !J.park && J.autoWaitMs === 0 && imp.get('N').park.group === 'slow-dep' && imp.get('Q').park.group === 'slow' && !S.list().some(x => x.id === 'J') && S.list().some(x => x.id === 'N'), JSON.stringify(r12) + JSON.stringify(J.park)); }
} catch (e) { chk('예외', false, e.stack); }
finally { S.dispose(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } }
// 개선안 20261213170858_SELF(R587): 항목 소요를 반영 전 점검, AI, 게이트와 대기, PC 절전으로 나눔. 시각 없는 구간 = null(미측정), 다시 세운 안은 시도별로 더함
try {
  const B = require(path.join(dir, 'orch-batch')); const t = 1800000000000;
  const p = { id: 'P', autoMs: t, applyStartMs: t + 10000, aiEndMs: t + 70000, appliedMs: t + 100000 };
  const r1 = B.phasesOf(p, p, [[t + 20000, t + 50000]]);
  chk('ph1 점검 10초, AI 60초 중 절전 30초 뺌, 게이트 30초, 가장 긴 구간', r1.check === 10 && r1.ai === 30 && r1.sleep === 30 && r1.gate === 30 && r1.tries === 1 && ['ai', 'gate', 'sleep'].includes(r1.longest), JSON.stringify(r1));
  const r2 = B.phasesOf({ id: 'Q', autoMs: t }, null, []);
  chk('ph2 시각 없는 구간 = 미측정(null), 0 으로 적지 않음', r2.check === null && r2.ai === null && r2.gate === null && r2.sleep === null && r2.longest === '', JSON.stringify(r2));
  const q = { id: 'P2', autoMs: t + 200000, applyStartMs: t + 205000, aiEndMs: t + 225000, appliedMs: t + 230000 };
  const r3 = B.phasesOf(p, q, []);
  chk('ph3 다시 세운 안 = 시도별로 더함', r3.tries === 2 && r3.check === 15 && r3.ai === 80 && r3.gate === 35 && r3.longest === 'ai', JSON.stringify(r3));
} catch (e) { chk('phasesOf 예외', false, e.stack); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
