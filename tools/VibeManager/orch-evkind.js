'use strict';
// vm-hot: plain
// orch-evkind.js — 실행 기록(events.jsonl) 해석 공용 함수(2026-11-27 개선안 20261127104156_SELF)
//   종전 = orch-improve.js digest 와 orch-state.js apply 가 중지 원인, 사라짐(wait.gone, proc.gone) 짝 맞춤, 창 다시 로드 끊김(run.cut) 짝 맞춤을 각자 구현.
//   판정 규칙과 결과값은 종전과 같음. orch-usercheck.js, orch-watch.js 적용은 판정이 바뀔 수 있어 이 모듈에 넣지 않음

const is = {
  userStop: e => !!e && e.type === 'user.stop',
  waitGone: e => !!e && e.type === 'wait.gone',
  procGone: e => !!e && e.type === 'proc.gone',
  runCut: e => !!e && e.type === 'run.cut',
};

// 중지 원인. 창 종료(by 'VS Code 종료', 'VM', '창 닫기', why 'vscode.dispose', 'panel.dispose') = window, 'VMO…' = vmo,
//   '중지 단추'(Workbench), '작업 목록 중지'(VMW), by '사용자' + why 'Workbench 창에서 중지'(job-runner.stopScreen) = button, 그 밖 = other
const isWinStop = s => !!s && (s.by === 'VS Code 종료' || s.by === 'VM' || s.by === '창 닫기' || s.why === 'vscode.dispose' || s.why === 'panel.dispose');
const isVmoStop = s => !!s && /^VMO/.test(String(s.by || ''));
const causeOf = s => isWinStop(s) ? 'window' : isVmoStop(s) ? 'vmo' : (s.by === '중지 단추' || s.by === '작업 목록 중지' || (s.by === '사용자' && /(VMU|Workbench) 창에서 중지/.test(String(s.why || '')))) ? 'button' : 'other';

// user.stop 을 runId 로(첫 줄만), 화면별로 모음
const runStopIndex = evs => { const m = {}; for (const e of evs || []) if (is.userStop(e) && e.runId && !m[e.runId]) m[e.runId] = e; return m; };
const userStopsByScreen = evs => { const m = {}; for (const e of evs || []) if (is.userStop(e) && e.screen) (m[e.screen] || (m[e.screen] = [])).push(e); return m; };

// 사라짐 기록 키와 짝 맞춤. 대기 = (kind, screen, waiter_pid), 실행 = (screen 대문자, start_ms)
const goneWaitKey = e => `${e.kind}|${e.screen || ''}|${e.waiter_pid}`;
const goneProcKey = e => `${String(e.screen || '').toUpperCase()}|${e.start_ms}`;
const waitGoneMatch = (v, ev) => v.kind === ev.kind && (v.screen || '') === (ev.screen || '') && v.pid === ev.waiter_pid;
const procGoneMatch = (v, ev) => String(v.screen || '').toUpperCase() === String(ev.screen || '').toUpperCase() && v.t0 === ev.start_ms;

// 창 다시 로드 끊김(run.cut). runs[] 항목마다 주인(owner, 없으면 기록의 owner)과 시작 시각(t0)으로 맞춤
const cutRuns = e => (Array.isArray(e && e.runs) ? e.runs : []);
const cutOwner = (r, ev) => (r.owner != null ? r.owner : ev.owner);
const cutMatch = (v, r, ev) => v.owner === cutOwner(r, ev) && v.t0 === r.t0; // 상태 항목(owner, t0)
const cutMatchStart = (o, r, ev) => o.pid === cutOwner(r, ev) && o.ms === r.t0; // 시작 기록(chain.start 의 pid, ms)

// 단계 통계 키(개선안 20261130010107_REVIEW). stepKey, task 가 없으면 이름 끝의 ' · 미검증 N건 · 처리 대상 N건', ' · N회차' 를 뗀 이름(workbench.js 가 실행 때 붙임)
//   개선안 20261201112955_SELF_2(R325): 처리 대상 뒤 ' · 결정 N건 · 집계 N건' 도 뗌
const STEP_TAIL = /(?: · 미검증 \d+건 · 처리 대상 \d+건(?: · 결정 \d+건 · 집계 \d+건)?| · \d+회차)+$/;
const stepBase = e => e.stepKey || e.task || (e.name ? String(e.name).replace(STEP_TAIL, '') : e.name);

// 실행 끝 판정(개선안 20261213021353_SELF). job.delete, job.autodelete = 작업 전체 끝 { runId: '', job } · progress.drop(userDrop, jobRemove, ttl, normalEnd) = 그 실행만 끝 { runId, job } · 그 밖(why resume 포함) = null
const userEnd = e => {
  if (!e) return null;
  if (e.type === 'job.delete' || e.type === 'job.autodelete') return e.job ? { runId: '', job: String(e.job) } : null;
  if (e.type === 'progress.drop' && e.runId && /^(userDrop|jobRemove|ttl|normalEnd)$/.test(String(e.why || ''))) return { runId: e.runId, job: String(e.job || '') };
  return null;
};

module.exports = { is, userEnd, stepBase, isWinStop, isVmoStop, causeOf, runStopIndex, userStopsByScreen, goneWaitKey, goneProcKey, waitGoneMatch, procGoneMatch, cutRuns, cutOwner, cutMatch, cutMatchStart };
