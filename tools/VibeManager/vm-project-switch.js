// vm-project-switch.js : 프로젝트 전환 모듈 (VM 멀티 프로젝트 P2, 개선안 20261202171749_SELF, 2026-12-02)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 5.1절 순서 = 막음 → 감시 멈춤 → 맥락 교체 → 창 3종 다시 그림 → 감시 시작
//   실행 판정 원천
//     workbench.busyChains()(liveChains 수) · job-runner.running() · orch-batch.state().phase · orch-improve.list() status 'applying' · orch-agent.status().current
//   다시 시작하는 감시 = 고른 프로젝트 p 를 init 때 고정으로 받는 모듈만(extension.js 681, 756, 778~781 순서)
//     proc-registry.init(vibeDir) → orch-errlog.init(vibeDir) → orch-events.init(vibeDir) → server-service.init(p, ctx) → orch-state.init(p) → orch-watch.init(p, { serverSvc })
//     orch-agent, orch-mem, job-runner, orch-improve 등은 paths() 를 부를 때마다 읽으므로 다시 시작하지 않음(dispose 하면 사건 구독이 끊김)
//   멈춤 = deactivate(extension.js 824~838) 순서에서 위 모듈만: server-service.dispose(false) → orch-watch.dispose → orch-state.dispose
//     서버 프로세스는 남김. proc-registry.killAll 은 부르지 않음. 실행 중 체인은 막음 단계에서 0 이라 abortRunningChains 를 부르지 않음
//   리스너 중복 막기: 이 모듈이 init 을 부르는 동안 각 모듈 on() 이 돌려준 해제 함수를 모아 두고 다음 전환의 멈춤 단계에서 부름
//   중간 실패 = 원래 프로젝트로 맥락과 감시를 되돌리고 orch-errlog 에 기록
//   VS Code API 를 직접 부르지 않음. ctx(workspaceState), paths, resetPaths 는 init 으로 받음(시험은 가짜 모듈을 mods 로 넣음)
'use strict';
const path = require('path');

const BATCH_BUSY = ['intake', 'scope', 'plan', 'confirm', 'run'];
const SEL_KEY = 'vibeManager.projectId'; // 창(작업 영역)별 선택 저장 키
const LISTEN_MODS = ['orch-events', 'orch-state', 'orch-watch', 'orch-errlog', 'orch-agent', 'job-runner'];

let env = {};
let offs = [];          // 이 모듈이 부른 init 안에서 등록된 리스너 해제 함수
let switching = false;

/** o: { paths(), resetPaths(), ctx, wbApi(), log(msg), mods: { 이름: 가짜 모듈 } } */
function init(o) { env = Object.assign({}, o || {}); return true; }
function mod(name) { return (env.mods && env.mods[name]) || require('./' + name); }
function log(msg) { try { if (env.log) env.log(msg); } catch { } }
function note(fn, e) { try { mod('orch-errlog').note('vm-project-switch', fn, e); } catch { } }
const normRoot = r => String(r || '').replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase();

/** 실행 중인 일 목록. 하나라도 있으면 전환 거절. 읽기 실패도 거절 사유로 적음 */
function busyReasons() {
  const out = [];
  const read = (label, fn) => { try { fn(); } catch (e) { out.push(`${label} 확인 실패: ${e && e.message ? e.message : e}`); } };
  read('실행 중 체인', () => {
    const wb = mod('workbench');
    const n = typeof wb.busyChains === 'function' ? Number(wb.busyChains()) || 0 : (wb._liveChains ? wb._liveChains.size : 0);
    if (n > 0) out.push(`실행 중 체인 ${n}개`);
  });
  read('VMW 작업', () => {
    const r = mod('job-runner').running() || [];
    if (r.length) out.push(`VMW 작업 ${r.length}개(${r.map(j => j && j.id).filter(Boolean).join(', ')})`);
  });
  read('BATCH JOB', () => {
    const st = mod('orch-batch').state();
    if (st && BATCH_BUSY.includes(String(st.phase))) out.push(`BATCH JOB ${st.id || ''} ${st.phase} 단계`.replace(/\s+/g, ' '));
  });
  read('VMO 반영', () => {
    const ap = (mod('orch-improve').list() || []).filter(p => p && p.status === 'applying');
    if (ap.length) out.push(`VMO 반영 중 안 ${ap.length}건(${ap.map(p => p.id).join(', ')})`);
  });
  read('VMO 에이전트', () => {
    const s = mod('orch-agent').status() || {};
    if (s.current) out.push(`VMO 에이전트 처리 중(${s.current})`);
  });
  return out;
}

/** 감시 멈춤. deactivate 순서에서 프로젝트 고정 모듈만 + 이 모듈이 등록한 리스너 해제 */
function stopWatch() {
  const calls = [['server-service', m => m.dispose(false)], ['orch-watch', m => m.dispose()], ['orch-state', m => m.dispose()]];
  for (const [n, f] of calls) { try { f(mod(n)); } catch (e) { note(`dispose.${n}`, e); } }
  for (const off of offs.splice(0)) { try { off(); } catch (e) { note('off', e); } }
}

/** 감시 시작(extension.js 순서). init 중 on() 등록을 기록해 다음 멈춤에서 해제. 오류는 던짐(호출 쪽이 되돌림) */
function startWatch(p) {
  if (!p || !p.root) throw new Error('프로젝트 루트 없음');
  const vibeDir = p.vibeDir || path.join(p.root, '.vibe');
  const saved = [];
  for (const n of LISTEN_MODS) {
    let m; try { m = mod(n); } catch { continue; }
    if (!m || typeof m.on !== 'function') continue;
    const orig = m.on; saved.push([m, orig]);
    m.on = function (fn) { const off = orig.call(this, fn); if (typeof off === 'function') offs.push(off); return off; };
  }
  try {
    mod('proc-registry').init(vibeDir);
    mod('orch-errlog').init(vibeDir);
    mod('orch-events').init(vibeDir);
    const svc = mod('server-service');
    svc.init(p, env.ctx);
    mod('orch-state').init(p);
    mod('orch-watch').init(p, { serverSvc: svc });
  } finally { for (const [m, orig] of saved) m.on = orig; }
}

function getSel() { try { return env.ctx && env.ctx.workspaceState ? env.ctx.workspaceState.get(SEL_KEY) : undefined; } catch { return undefined; } }
function setSel(v) { try { if (env.ctx && env.ctx.workspaceState) return env.ctx.workspaceState.update(SEL_KEY, v); } catch (e) { note('setSel', e); } }
function setEnvProject(v) { if (v === undefined || v === null || v === '') delete process.env.VIBE_PROJECT; else process.env.VIBE_PROJECT = v; }
function curPaths() { try { return env.paths ? env.paths() : null; } catch { return null; } }

/** 창 3종(VM, VMO = workbench · VMW = jobs)에 'project' 메시지. 돌려주는 값 = 알린 창 수 */
function notifyWindows() {
  const api = env.wbApi ? env.wbApi() : { paths: env.paths, ctx: env.ctx };
  let n = 0;
  for (const name of ['workbench', 'jobs']) { try { const m = mod(name); if (typeof m.projectChanged === 'function') n += Number(m.projectChanged(api)) || 0; } catch (e) { note(`projectChanged.${name}`, e); } }
  return n;
}

/** id = 프로젝트 목록(~/.vibe-manager/projects.json) id. 반환 { ok, from, to, reasons?, error?, restored?, windows? } */
function switchTo(id, o) {
  const want = String(id || '').trim();
  if (switching) return { ok: false, reasons: ['다른 전환 진행 중'] };
  if (!want) return { ok: false, reasons: ['프로젝트 id 없음'] };
  const p0 = curPaths(); const fromId = p0 && p0.project ? String(p0.project.id || '') : '';
  if (fromId && fromId.toUpperCase() === want.toUpperCase()) return { ok: false, reasons: [`이미 ${want} 프로젝트`] };
  const reasons = busyReasons();
  if (reasons.length) { log(`프로젝트 전환 거절 ${fromId} → ${want}: ${reasons.join(' / ')}`); return { ok: false, from: fromId, to: want, reasons }; }
  let target = null;
  try { target = mod('vm-projects').get(want, o && o.registry); } catch (e) { return { ok: false, from: fromId, to: want, reasons: [`프로젝트 목록 읽기 실패: ${e.message}`] }; }
  if (!target) return { ok: false, from: fromId, to: want, reasons: [`프로젝트 목록에 ${want} 없음`] };
  if (target.missing) return { ok: false, from: fromId, to: want, reasons: [`${want} 루트 폴더 없음(${target.root})`] };

  switching = true;
  const prevEnv = process.env.VIBE_PROJECT; const prevSel = getSel();
  try {
    stopWatch();
    setEnvProject(target.id || want); setSel(target.id || want);
    if (env.resetPaths) env.resetPaths();
    const p = curPaths();
    if (!p || normRoot(p.root) !== normRoot(target.root)) throw new Error(`경로 해석 결과 루트 ${p && p.root} 가 고른 프로젝트 루트 ${target.root} 와 다름`);
    startWatch(p);
    try { mod('vm-projects').touch(target.id || want, o && o.registry); } catch (e) { note('touch', e); }
    const windows = notifyWindows();
    log(`프로젝트 전환 ${fromId} → ${target.id || want}, 루트 ${p.root}, 창 ${windows}개`);
    return { ok: true, from: fromId, to: target.id || want, windows };
  } catch (e) {
    note('switchTo', e);
    let restored = false;
    try {
      stopWatch();
      setEnvProject(prevEnv); setSel(prevSel);
      if (env.resetPaths) env.resetPaths();
      startWatch(curPaths());
      notifyWindows();
      restored = true;
    } catch (e2) { note('switchTo.restore', e2); }
    log(`프로젝트 전환 실패 ${fromId} → ${want}: ${e.message}. 원래 프로젝트 복귀 ${restored ? '됨' : '실패'}`);
    return { ok: false, from: fromId, to: want, error: e.message, restored };
  } finally { switching = false; }
}

/** 시험용 상태 */
function _state() { return { offs: offs.length, switching }; }
function _reset() { env = {}; offs = []; switching = false; }

module.exports = { init, busyReasons, switchTo, stopWatch, startWatch, notifyWindows, BATCH_BUSY, SEL_KEY, LISTEN_MODS, _state, _reset };
