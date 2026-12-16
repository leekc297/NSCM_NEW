// 2026-11-19 VMO P7: ChainRunner — 화면 1개의 메뉴 항목(체인·작업)을 창 없이 실행한다.
//   실행기 본체는 workbench.js 의 WB(체인 _runChain · 작업 runTaskStreaming · Claude askClaude)를 그대로 쓴다(createRunner).
//   Workbench 창과 같은 코드가 돌기 때문에 quick.json 체인 정의·조건 키워드·FULLRUN.md 형식·사건 기록이 같다.
//   이 모듈은 출력 대상을 창 대신 호출자(업무 작업창·파일)로 돌리고 결과를 한 객체로 돌려준다.
//
//   const r = new ChainRunner(api, { id: 'SCP0111', jobId, autoAnswer: false, onLog, onStep, onNote });
//   const res = await r.run(item);   // item = quick.json 항목(kind chain | task | claude+flow)
//   res = { ok, status('OK'|'WARN'|'HOLD'|'FAIL'|'CANCEL'|'BLOCKED'|'UNSUPPORTED'), sec, summary, actorNote, md, fail, steps, code }
//   AS-IS 없는 프로젝트의 AS-IS 항목 = { ok: true, status: 'BLOCKED', na: 'asis', summary: '해당없음, AS-IS 없음' }(업무 작업 표시 = 건너뜀)
'use strict';
const path = require('path');

// P9: 동시 Claude 세션 상한 — 업무 작업의 실행기 전부가 함께 쓰는 대기열. 상한은 tools/Harness/harness.json orch.jobMaxClaude(기본 2)를 그때그때 읽는다
// 2026-12-10 개선안 20261201104237_SELF(규칙 R320): 실행 중 상한을 바꾸면 기다리는 세션에 바로 적용.
//   기다리는 세션이 있는 동안만 5초(tickMs)마다 상한을 다시 읽어 pump 함. 대기 0건이면 타이머를 끔. 줄이면 실행 중 세션은 두고 새 자리만 막음.
//   acquire(onLimit) 의 onLimit(새 상한) = 기다리는 동안 상한이 바뀌면 1번 부름(대기 로그, 카드 대기 글 갱신용).
function makeGate(limitFn, opt) {
  const tickMs = Math.max(10, Number((opt || {}).tickMs) || 5000);
  let active = 0; const waiters = []; let timer = null; let lastLim = null;
  const lim = () => Math.max(1, Number(limitFn()) || 1);
  const arm = () => {
    if (waiters.length && !timer) { timer = setInterval(() => pump(), tickMs); if (timer.unref) timer.unref(); }
    else if (!waiters.length && timer) { clearInterval(timer); timer = null; }
  };
  const pump = () => {
    let n = lim();
    while (waiters.length && active < n) { active++; const w = waiters.shift(); let done = false; w.res(() => { if (done) return; done = true; active--; pump(); }); n = lim(); }
    if (lastLim !== null && n !== lastLim) for (const w of waiters) { if (w.onLimit) { try { w.onLimit(n); } catch { } } }
    lastLim = n; arm();
  };
  return { acquire: (onLimit) => new Promise(res => { waiters.push({ res, onLimit: typeof onLimit === 'function' ? onLimit : null }); pump(); }), pump, busy: () => active >= lim(), limit: lim, active: () => active, waiting: () => waiters.length };
}
let gateRoot = '';
const claudeGate = makeGate(() => { try { const h = JSON.parse(require('fs').readFileSync(require('./vibe-ctx').harnessFileOf(gateRoot), 'utf8').replace(/^﻿/, '')); return (h.orch && h.orch.jobMaxClaude) || 2; } catch { return 2; } });

// 2026-11-30 사용자: UI 설계서처럼 시험 없이 문서만 만드는 업무는 동시 10개. quick.json 항목의 maxClaude 가 있으면 공용 상한 대신 그 업무만 쓰는 대기열(gateKey = 업무 이름)
//   2026-12-10 R320: o.readMax() 가 있으면 quick.json 값을 다시 읽어(2초 보관) 진행 중 작업에도 적용. 읽지 못하거나 0 이면 마지막 값
const pools = new Map();
function gateFor(o) {
  if (o.noGate) return null; const n = Math.floor(Number(o.maxClaude) || 0); if (n < 1) return claudeGate;
  const k = String(o.gateKey || ''); let g = pools.get(k);
  if (!g) {
    g = makeGate(() => {
      const p = pools.get(k);
      if (p.readMax && Date.now() - (p.readAt || 0) > 2000) { p.readAt = Date.now(); let v = 0; try { v = Math.floor(Number(p.readMax()) || 0); } catch { } if (v >= 1) p.max = v; }
      return p.max;
    });
    pools.set(k, g);
  }
  if (typeof o.readMax === 'function') g.readMax = o.readMax;
  const was = g.max; g.max = n; g.readAt = Date.now(); if (was !== undefined && was !== n) g.pump();
  return g;
}
/** 이 실행기만 쓰는 대기열 손잡이. 기다리는 동안 상한이 바뀌면 대기 글을 새 값으로 1번 다시 냄(job-runner.js 카드 대기 글이 같은 문구를 읽음) */
function gateHandle(g, outFn) {
  if (!g) return null;
  return Object.assign({}, g, { acquire: () => g.acquire(n => { try { outFn(`⏳ AI Agent 자리 대기: 동시 AI Agent 세션 상한 ${n}개 사용 중. 상한이 바뀌어 새 값으로 기다립니다\n`); } catch { } }) });
}

// 2026-12-03 개선안 20261202111248_SELF_2(규칙 R336): AS-IS 없는 프로젝트는 AS-IS 파싱, 실측, 대조 단계를 건너뜀.
//   프로젝트 AS-IS 유무 = vibe/project.json 의 asis(true/false)가 있으면 그 값. 없으면 paths.asisSrc, packs.asisLang, kind 'conversion' 중 하나가 있을 때 있음.
//   project.json 이 없거나 읽지 못하면 종전처럼 있음으로 봄. 항목, 단계 표시 = requiresAsis: true. 표시 전 체인은 chainId 로 판별(ASIS_CHAINS).
const ASIS_CHAINS = new Set(['asislive']);
const ASIS_NA = '해당없음, AS-IS 없음';
function projectHasAsis(root) {
  let pj = null; try { pj = require('./vibe-ctx').loadProject(root); } catch { return true; }
  if (!pj || pj.error) return true;
  const d = pj.data || pj;
  if (typeof d.asis === 'boolean') return d.asis;
  if (d.asis && typeof d.asis === 'object' && typeof d.asis.enabled === 'boolean') return d.asis.enabled;
  return !!((d.paths && d.paths.asisSrc) || (d.packs && d.packs.asisLang) || d.kind === 'conversion');
}
function needsAsis(x) { return !!x && (x.requiresAsis === true || ASIS_CHAINS.has(String(x.chainId || x.flowId || ''))); }
/** 작업 정의 찾기(extension.js findTask 와 같은 순서: .vibe/steps.json, 없으면 내장 steps.json). 창 체인(workbench.js)은 찾는 함수를 넘기지 않아 이 값을 씀 */
function stepsFinder(root) {
  const fs = require('fs'); let m = null;
  return id => {
    if (!m) {
      m = new Map();
      try {
        const o = root ? path.join(root, '.vibe', 'steps.json') : ''; const f = o && fs.existsSync(o) ? o : path.join(__dirname, 'steps.json');
        for (const s of JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')).steps || []) for (const t of s.tasks || []) if (!m.has(t.id)) m.set(t.id, t);
      } catch (e) { try { require('./orch-errlog').note('chain-runner', 'stepsFinder', e); } catch { /* 기록 실패 */ } }
    }
    return m.get(id) || null;
  };
}
/** AS-IS 없는 프로젝트에서 뺄 단계를 나눔. 반환 { steps, dropped: [단계 제목] }
 *  개선안 20261205162923_SELF: 단계 표시 또는 같은 task id 의 작업 정의(steps.json) 표시가 requiresAsis true 면 뺌. findTask(id) = 작업 정의 찾는 함수 */
function dropAsisSteps(steps, findTask) {
  const keep = []; const dropped = []; const find = typeof findTask === 'function' ? findTask : stepsFinder(gateRoot);
  const marked = s => s.requiresAsis === true || (!!s.task && (find(s.task) || {}).requiresAsis === true);
  for (const s of steps || []) { if (s && marked(s)) dropped.push(String(s.title || s.task || s.claude || '').slice(0, 60)); else keep.push(s); }
  return { steps: keep, dropped };
}

class ChainRunner {
  /** api = extension.js wbApi() · opts: id · jobId · autoAnswer · model · permissionMode · name · onLog(text, cls, stream) · onStep({kind, ...}) · onNote(text) */
  constructor(api, opts) {
    opts = opts || {};
    this.api = api; this.id = String(opts.id || '').toUpperCase(); this.opts = opts; this.running = false; this.stopped = false;
    this.step = null;                      // 지금 단계 { no, name, actor, status }
    const workbench = require('./workbench');
    try { gateRoot = api.paths().root; } catch { }
    const readMax = opts.gateKey ? () => { const pp = api.paths(); const it = require('./prompt-panel').loadQuick(pp.extDir, pp.root).groups.flatMap(g => g.items || []).find(x => x.label === opts.gateKey); return it ? it.maxClaude : 0; } : null;
    const gate = gateHandle(gateFor(readMax ? Object.assign({}, opts, { readMax }) : opts), t => { if (this.wb && typeof this.wb.out === 'function') this.wb.out('task', t, 'warn'); });
    this.wb = workbench.createRunner(api, { id: this.id, jobId: opts.jobId, autoAnswer: opts.autoAnswer, model: opts.model, permissionMode: opts.permissionMode, name: opts.name, claudeGate: gate, sink: m => this._onMsg(m) });
  }
  _onMsg(m) {
    const o = this.opts;
    try {
      if (m.type === 'out') { if (o.onLog) o.onLog(m.text, m.cls || '', m.stream || 'task'); }
      else if (m.type === 'fb') {
        if (m.state === 'start') { this.plan = (m.steps || []).map(s => ({ no: s.no, name: s.name, actor: s.kind === 'claude' ? 'claude' : 'script' })); if (o.onStep) o.onStep({ kind: 'start', title: m.title, steps: this.plan }); }
        else if (m.state === 'add') { const s = m.step || {}; (this.plan = this.plan || []).push({ no: s.no, name: s.name, actor: s.kind === 'claude' ? 'claude' : 'script' }); if (o.onStep) o.onStep({ kind: 'add', no: s.no, name: s.name, actor: s.kind === 'claude' ? 'claude' : 'script' }); }
        else if (m.state === 'step') { const s = (this.plan || []).find(x => x.no === m.no) || { no: m.no, name: '', actor: '' }; this.step = (m.status === 'RUN' || m.status === 'REPAIR') ? { no: s.no, name: s.name, actor: m.status === 'REPAIR' ? 'claude' : s.actor, status: m.status } : null; if (o.onStep) o.onStep({ kind: 'step', no: m.no, name: s.name, actor: s.actor, status: m.status, code: m.code, sec: m.sec, round: m.round, rounds: m.rounds, note: m.note }); }
        else if (m.state === 'sub') { if (o.onStep) o.onStep({ kind: 'sub', no: m.no, name: m.name }); }
        else if (m.state === 'end') { if (o.onStep) o.onStep({ kind: 'end', ok: m.ok, warn: m.warn, summary: m.summary, sec: m.sec }); }
      }
      else if (m.type === 'chat' && m.role === 'meta') { if (o.onNote) o.onNote(m.text || ''); }
      else if (m.type === 'chat' && m.role === 'assistant') { if (o.onLog) o.onLog(String(m.text || '') + '\n', '', 'claude'); }
      else if (m.type === 'chat' && m.role === 'tool') { if (o.onLog) o.onLog(`  · ${m.text || ''}\n`, 'warn', 'claude'); }
    } catch { }
  }
  /** 이 항목을 창 없이 돌릴 수 있는가 — 체인 · 작업(task) · flow 가 있는 Claude 메뉴 */
  static supports(item) { return !!item && (item.kind === 'chain' || item.kind === 'task' || (item.kind === 'claude' && Array.isArray(item.flow) && item.flow.length > 0)); }
  async run(item, opts) {
    const workbench = require('./workbench'); const p = this.api.paths(); const wb = this.wb; const t0 = Date.now();
    if (!this.id) return { ok: false, status: 'BLOCKED', summary: '화면 ID 없음', sec: 0 };
    if (!ChainRunner.supports(item)) return { ok: false, status: 'UNSUPPORTED', summary: `창 없이 실행할 수 없는 종류: ${item && item.kind}`, sec: 0 };
    const hasAsis = projectHasAsis(p && p.root);
    if (!hasAsis && needsAsis(item)) { if (this.opts.onNote) this.opts.onNote(`${item.label || item.chainId || ''}: ${ASIS_NA}`); return { ok: true, status: 'BLOCKED', na: 'asis', sec: 0, summary: ASIS_NA }; }
    this.running = true; this.stopped = false;
    try {
      if (item.kind === 'task') {
        const code = await wb.runTaskStreaming(p, item.task, this.id, { noConfirm: true, inFlow: true });
        const sec = Math.round((Date.now() - t0) / 1000);
        if (code == null) return { ok: false, status: this.stopped ? 'CANCEL' : 'BLOCKED', code: null, sec, summary: this.stopped ? '중지' : '실행 안 됨(작업 없음, 작업 모드 차단, 입력 취소)' };
        const okCodes = Array.isArray(item.okCodes) ? item.okCodes : [];
        const ok = code === 0 || okCodes.includes(code); const fw = ok ? null : wb.takeFail(code);
        return { ok, status: ok ? (code === 0 ? 'OK' : 'WARN') : (this.stopped ? 'CANCEL' : 'FAIL'), code, sec, summary: ok ? `완료 (exit ${code})` : `실패 (exit ${code})${fw ? ` — ${String(fw.why).split('\n')[0]}` : ''}`, fail: ok ? null : { no: 1, name: item.label, status: 'FAIL', why: fw ? fw.why : '' }, log: fw ? fw.log : '' };
      }
      let chain = item.kind === 'chain' ? item : { label: item.label, chainId: item.flowId || 'menuFlow', steps: item.flow };
      if (!hasAsis) {
        const dr = dropAsisSteps(chain.steps, this.api.findTask);
        if (dr.dropped.length) {
          if (this.opts.onNote) this.opts.onNote(`${ASIS_NA}: ${dr.dropped.join(', ')} 단계 건너뜀`);
          if (!dr.steps.length) return { ok: true, status: 'BLOCKED', na: 'asis', sec: 0, summary: ASIS_NA, skipped: dr.dropped };
          chain = Object.assign({}, chain, { steps: dr.steps, asisDropped: true }); // 진행 기록에 남겨 재개 거부 문구를 가름(workbench.js _runChain)
        }
      }
      wb.lastRun = null; wb.lastBlock = '';
      await wb.runChain(p, chain, this.id, workbench.effectiveHarness(undefined, null, item, this.id), opts && opts.resume ? { resume: opts.resume } : undefined); // 2026-11-20 작업 재개
      const lr = wb.lastRun; const sec = Math.round((Date.now() - t0) / 1000);
      if (!lr) return { ok: false, status: this.stopped ? 'CANCEL' : 'BLOCKED', sec, summary: this.stopped ? '중지' : (wb.lastBlock || '체인이 시작되지 않음(단계 없음 · 작업 모드 차단)') };
      const status = lr.fail ? (this.stopped ? 'CANCEL' : lr.fail.status) : lr.hold ? 'HOLD' : lr.warn ? 'WARN' : 'OK';
      return { ok: lr.ok, status, sec, summary: lr.summary, actorNote: lr.actorNote, md: lr.md, fail: lr.fail, steps: lr.steps, repairs: lr.repairs };
    } catch (e) {
      return { ok: false, status: 'FAIL', sec: Math.round((Date.now() - t0) / 1000), summary: `예외: ${e.message}`, fail: { no: 0, name: item.label, status: 'FAIL', why: e.message } };
    } finally { this.running = false; this.step = null; }
  }
  /** 실행 중인 프로세스·Claude 를 중지한다(서버는 서버 서비스 소유라 영향 없음) */
  // opts.sync = VS Code 종료 때 taskkill 을 기다림(2026-11-20). 개선안 20261122000646_SELF: opts.by, opts.why 를 workbench.endRun 에 넘긴다(user.stop 1줄 · 체인 끝 기록 stopBy)
  stop(opts) { this.stopped = true; const o = opts || {}; try { const wbm = require('./workbench'); wbm.endRun(wbm.runIdOf(this.wb), { wb: this.wb, by: o.by, why: o.why, sync: !!o.sync, job: this.opts.jobId || '' }); } catch (e) { try { require('./orch-errlog').note('chain-runner', 'stop', e); } catch { /* 기록 실패 */ } } }
  dispose() { if (this.running) this.stop({ by: '실행기 정리', why: 'runner.dispose' }); this.wb.sink = null; }
}

module.exports = { ChainRunner, claudeGate, makeGate, gateFor, gateHandle, projectHasAsis, needsAsis, dropAsisSteps, ASIS_NA };
