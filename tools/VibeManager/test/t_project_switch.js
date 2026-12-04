// t_project_switch.js : 프로젝트 전환 모듈 vm-project-switch.js 시험 (VM 멀티 프로젝트 P2, 개선안 20261202171749_SELF, 2026-12-02)
//   사용: node test/t_project_switch.js [VibeManager 폴더]
//   가짜 모듈만 씀(실제 감시, 서버, ~/.vibe-manager 는 건드리지 않음). process.env.VIBE_PROJECT 는 시험 뒤 원래 값으로 되돌리고 비교
//   사례
//     C1 실행 중 일 없음 = 호출 순서(멈춤 server-service → orch-watch → orch-state, 맥락 교체, init proc-registry → orch-errlog → orch-events → server-service → orch-state → orch-watch, 창 알림) · killAll, abortRunningChains 안 부름
//     C2 실행 중 체인 1개 = 거절, 사유 '실행 중 체인 1개', dispose·init 0회
//     C3 VMW 작업 실행 중 = 거절, 사유에 작업 id
//     C4 BATCH JOB intake, scope, plan, confirm, run 단계 = 각각 거절 · closed 단계 = 허용
//     C5 VMO 반영 중 안(status applying) = 거절 · 에이전트 처리 중 = 거절 · 상태 읽기 오류 = 거절
//     C6 새 프로젝트 init 실패 = ok false, restored true, VIBE_PROJECT·창 선택 원래 값, 마지막 init 은 원래 루트, orch-errlog 기록
//     C7 같은 리스너 중복 0: 전환 3번 뒤 리스너 수 = 처음 시작 뒤 수 · 목록에 없는 id, 같은 프로젝트 = 거절
'use strict';
const path = require('path');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let sw;
try { sw = require(path.join(VM, 'vm-project-switch.js')); } catch (e) { console.log('LOAD_FAIL vm-project-switch.js ' + e.message); process.exit(1); }

const ENV0 = Object.prototype.hasOwnProperty.call(process.env, 'VIBE_PROJECT') ? process.env.VIBE_PROJECT : undefined;
const ROOTS = { NSCM: 'C:\\P\\NSCM', SAMWON: 'C:\\P\\SAMWON' };

// 가짜 모듈 묶음. 실제 모듈과 같게 listeners = Set, on() 은 해제 함수 반환, started 가드
function makeWorld(o) {
  o = o || {};
  const calls = []; const c = s => calls.push(s);
  const lset = () => new Set();
  const mk = (name, extra) => { const ls = lset(); return Object.assign({ _ls: ls, on(fn) { ls.add(fn); return () => ls.delete(fn); } }, extra || {}); };
  const notes = [];
  const busy = Object.assign({ chains: 0, jobs: [], batch: null, props: [], agent: {}, throwAt: '' }, o.busy || {});
  const mods = {};
  mods['orch-events'] = mk('orch-events', { init(d) { c(`init orch-events ${d}`); } });
  const applyFn = () => { }; const onEventFn = () => { };
  let stStarted = false, wStarted = false, svcStarted = false;
  mods['orch-state'] = mk('orch-state', {
    init(p) { if (stStarted) return; stStarted = true; c(`init orch-state ${p.root}`); mods['orch-events'].on(applyFn); mods['orch-events'].on(() => { }); },
    dispose() { c('dispose orch-state'); stStarted = false; }
  });
  mods['orch-watch'] = mk('orch-watch', {
    init(p, op) { if (wStarted) return; if (o.failRoot && p.root === o.failRoot) throw new Error('감시 시작 실패(시험)'); wStarted = true; c(`init orch-watch ${p.root} svc=${!!(op && op.serverSvc)}`); mods['orch-state'].on(onEventFn); mods['orch-state'].on(() => { }); },
    dispose() { c('dispose orch-watch'); wStarted = false; }
  });
  mods['orch-errlog'] = mk('orch-errlog', { init(d) { c(`init orch-errlog ${d}`); }, note(m, f, e) { notes.push(`${m}.${f}: ${e && e.message ? e.message : e}`); } });
  mods['orch-agent'] = mk('orch-agent', { status() { if (busy.throwAt === 'agent') throw new Error('상태 파일 깨짐'); return Object.assign({ current: '' }, busy.agent); }, dispose() { c('dispose orch-agent'); } });
  mods['job-runner'] = mk('job-runner', { running() { return busy.jobs; }, dispose() { c('dispose job-runner'); } });
  mods['proc-registry'] = { init(d) { c(`init proc-registry ${d}`); }, killAll() { c('killAll'); } };
  mods['server-service'] = { init(p, ctx) { if (svcStarted) return; svcStarted = true; c(`init server-service ${p.root} ctx=${!!ctx}`); }, dispose(k) { c(`dispose server-service kill=${k}`); svcStarted = false; } };
  mods['orch-batch'] = { state() { return busy.batch; } };
  mods['orch-improve'] = { list() { return busy.props; } };
  mods['workbench'] = { busyChains() { return busy.chains; }, abortRunningChains() { c('abortRunningChains'); }, projectChanged(api) { c(`window vm ${api.paths().project.id}`); return 2; } };
  mods['jobs'] = { projectChanged(api) { c(`window vmw ${api.paths().project.id}`); return 1; } };
  mods['vm-projects'] = { get(id) { const k = Object.keys(ROOTS).find(x => x.toUpperCase() === String(id).toUpperCase()); return k ? { id: k, root: ROOTS[k], missing: false } : null; }, touch(id) { c(`touch ${id}`); return true; } };
  // paths: VIBE_PROJECT 로 고름(없으면 NSCM). 3초 기억값을 흉내 내 resetPaths 전에는 이전 값
  let memo = null; let resets = 0;
  const compute = () => { const id = process.env.VIBE_PROJECT && ROOTS[process.env.VIBE_PROJECT] ? process.env.VIBE_PROJECT : 'NSCM'; return { root: ROOTS[id], vibeDir: path.join(ROOTS[id], '.vibe'), project: { id, name: id } }; };
  const paths = () => { if (!memo) memo = compute(); return Object.assign({}, memo); };
  const resetPaths = () => { memo = null; resets++; c('resetPaths'); };
  const store = new Map(); if (o.sel !== undefined) store.set(sw.SEL_KEY, o.sel);
  const ctx = { workspaceState: { get: k => store.get(k), update: (k, v) => { store.set(k, v); return Promise.resolve(); } } };
  const lcount = () => ['orch-events', 'orch-state', 'orch-watch', 'orch-errlog', 'orch-agent', 'job-runner'].reduce((a, n) => a + mods[n]._ls.size, 0);
  sw._reset(); sw.init({ paths, resetPaths, ctx, mods });
  return { calls, mods, busy, notes, paths, ctx, store, lcount, resets: () => resets };
}

const setEnv = v => { if (v === undefined) delete process.env.VIBE_PROJECT; else process.env.VIBE_PROJECT = v; };

try {
  // C1
  { setEnv(undefined); const w = makeWorld({ sel: 'NSCM' }); sw.startWatch(w.paths()); w.calls.length = 0;
    const r = sw.switchTo('samwon');
    const A = ROOTS.NSCM, B = ROOTS.SAMWON, vB = path.join(B, '.vibe');
    const want = ['dispose server-service kill=false', 'dispose orch-watch', 'dispose orch-state', 'resetPaths',
      `init proc-registry ${vB}`, `init orch-errlog ${vB}`, `init orch-events ${vB}`, `init server-service ${B} ctx=true`, `init orch-state ${B}`, `init orch-watch ${B} svc=true`,
      'touch SAMWON', 'window vm SAMWON', 'window vmw SAMWON'];
    ok(r.ok === true && r.from === 'NSCM' && r.to === 'SAMWON' && r.windows === 3, `C1 전환 성공 ok=${r.ok} from=${r.from} to=${r.to} 창=${r.windows}`);
    ok(JSON.stringify(w.calls) === JSON.stringify(want), `C1 호출 순서 일치 (${w.calls.length}/${want.length})${JSON.stringify(w.calls) === JSON.stringify(want) ? '' : ' 실제=' + JSON.stringify(w.calls)}`);
    ok(!w.calls.includes('killAll') && !w.calls.includes('abortRunningChains') && !w.calls.some(s => /^dispose (orch-agent|job-runner)/.test(s)), 'C1 killAll·abortRunningChains·에이전트·VMW 실행기 dispose 안 부름');
    ok(process.env.VIBE_PROJECT === 'SAMWON' && w.store.get(sw.SEL_KEY) === 'SAMWON', `C1 VIBE_PROJECT=${process.env.VIBE_PROJECT}, 창 선택=${w.store.get(sw.SEL_KEY)}`);
    ok(w.notes.length === 0 && A !== B, `C1 오류 기록 0 (${w.notes.length})`); }

  // C2~C5 거절 공통 확인
  const refused = (label, busy, re) => { setEnv(undefined); const w = makeWorld({ busy }); sw.startWatch(w.paths()); w.calls.length = 0;
    const r = sw.switchTo('SAMWON'); const touched = w.calls.filter(s => /^(dispose|init|resetPaths|window|touch)/.test(s)).length;
    ok(r.ok === false && (r.reasons || []).some(s => re.test(s)) && touched === 0 && process.env.VIBE_PROJECT === undefined, `${label} 거절 사유=${JSON.stringify(r.reasons)} 감시 호출 ${touched}회`); };
  refused('C2 실행 중 체인', { chains: 1 }, /^실행 중 체인 1개$/);
  refused('C3 VMW 작업', { jobs: [{ id: 'J20261202_1' }] }, /VMW 작업 1개\(J20261202_1\)/);
  for (const ph of ['intake', 'scope', 'plan', 'confirm', 'run']) refused(`C4 BATCH JOB ${ph}`, { batch: { id: 'B1', phase: ph } }, new RegExp(`BATCH JOB B1 ${ph} 단계`));
  { setEnv(undefined); const w = makeWorld({ busy: { batch: { id: 'B1', phase: 'closed' } } }); sw.startWatch(w.paths()); const r = sw.switchTo('SAMWON'); ok(r.ok === true, `C4 BATCH JOB closed 단계 = 허용 ok=${r.ok}`); }
  refused('C5 VMO 반영 중 안', { props: [{ id: 'P1', status: 'applying' }, { id: 'P2', status: 'pending' }] }, /VMO 반영 중 안 1건\(P1\)/);
  refused('C5 에이전트 처리 중', { agent: { current: 'INC9' } }, /VMO 에이전트 처리 중\(INC9\)/);
  refused('C5 상태 읽기 오류', { throwAt: 'agent' }, /VMO 에이전트 확인 실패/);

  // C6 init 실패 → 복귀
  { setEnv(undefined); const w = makeWorld({ failRoot: ROOTS.SAMWON, sel: 'NSCM' }); sw.startWatch(w.paths()); w.calls.length = 0;
    const r = sw.switchTo('SAMWON');
    ok(r.ok === false && r.restored === true && /감시 시작 실패/.test(r.error || ''), `C6 실패 결과 ok=${r.ok} restored=${r.restored} error=${r.error}`);
    ok(process.env.VIBE_PROJECT === undefined && w.store.get(sw.SEL_KEY) === 'NSCM' && w.paths().root === ROOTS.NSCM, `C6 VIBE_PROJECT=${process.env.VIBE_PROJECT} 창 선택=${w.store.get(sw.SEL_KEY)} 루트=${w.paths().root}`);
    const lastW = w.calls.filter(s => /^init orch-watch/.test(s)).pop(); const lastS = w.calls.filter(s => /^init server-service/.test(s)).pop();
    ok(lastW === `init orch-watch ${ROOTS.NSCM} svc=true` && lastS === `init server-service ${ROOTS.NSCM} ctx=true`, `C6 마지막 init 원래 루트 (${lastW} / ${lastS})`);
    ok(w.notes.some(s => /vm-project-switch\.switchTo: 감시 시작 실패/.test(s)), `C6 orch-errlog 기록 ${w.notes.length}건`);
    ok(!w.calls.includes('touch SAMWON') && !w.calls.includes('window vm SAMWON'), 'C6 실패한 프로젝트로 목록 갱신·창 알림 안 함');
    ok(sw._state().switching === false, 'C6 전환 중 표시 풀림'); }

  // C7 리스너 중복
  { setEnv(undefined); const w = makeWorld(); sw.startWatch(w.paths()); const n0 = w.lcount();
    const r1 = sw.switchTo('SAMWON'); const r2 = sw.switchTo('NSCM'); const r3 = sw.switchTo('SAMWON');
    const n3 = w.lcount();
    ok(r1.ok && r2.ok && r3.ok && n0 === 4 && n3 === n0, `C7 전환 3번 뒤 리스너 ${n3}개 = 처음 ${n0}개`);
    ok(w.mods['orch-events'].on.toString().includes('ls.add') && w.mods['orch-state'].on.toString().includes('ls.add'), 'C7 on() 감싸기가 init 뒤 원래 함수로 돌아옴');
    const r4 = sw.switchTo('NONE'); const r5 = sw.switchTo('SAMWON');
    ok(r4.ok === false && /목록에 NONE 없음/.test((r4.reasons || [])[0]) && r5.ok === false && /이미 SAMWON/.test((r5.reasons || [])[0]), `C7 목록에 없는 id·같은 프로젝트 거절 (${(r4.reasons || [])[0]} / ${(r5.reasons || [])[0]})`); }
} catch (e) { fails++; console.log('FAIL 예외 ' + (e && e.stack || e)); }
finally { setEnv(ENV0); sw._reset(); }

ok(process.env.VIBE_PROJECT === ENV0, `시험 뒤 VIBE_PROJECT 원래 값(${ENV0 === undefined ? '없음' : ENV0})`);
console.log(`\n${fails ? 'FAIL' : 'ALL PASS'} ${passes}/${passes + fails}`);
process.exit(fails ? 1 : 0);
