// 2026-11-19 VMO P3: 규칙 감시기 — 사건(orch-state.js)과 상태를 보고 오류·지연·반복을 '사건'으로 만든다. Claude 를 부르지 않는다.
//   사건 파일: .vibe/orch/incidents/<yyyymmdd_hhmmss>_<규칙>_<화면>.json   { id, at, rule, title, screen, sig, count, repeat, detail, evidence, status, actions[] }
//   규칙:
//     R1  프로세스·단계 실패(exit≠0)            R2  같은 오류 반복(같은 화면 2회 · 전 화면 3회 — 14일 안)
//     R3  단계 지연(같은 작업 최근 10회 중앙값의 2배 초과)   R4  대기 지연(10분 초과)
//     R5  진행 없음(로그와 E2E 추적 파일 10분 무변경 · 종료 기록 없이 사라진 실행)   R6  서버 이상(포트만 열림 60초 · 체인 실행 중 서버 꺼짐)
//     R7  claude 비정상 종료                     R8  TCP 연결 수 12,000 이상
//     R9  죽은 잠금(주인 프로세스 없음)           R10 CheckList 판정 정체(연속 2회 FAIL·미검증 행 집합 같음)
//     R11 Claude 없이 끝난 체인에 FAIL·미검증 남음
//     R14 중지 뒤 계속 실행(2026-11-20 사용자 지적: 업무 작업 중지 09:57 뒤에도 4화면이 다음 단계를 띄움) · 업무 작업 기록은 중지인데 화면 체인이 stopLeakSec 넘게 살아 있음
//     R17 시험 시간 초과 연쇄(실행 중 로그에서 시간 초과 시험 5개 이상, 같은 소스 위치 3개 이상) 알림만, 실행당 1건
//     R16 FE 개발 서버 CPU 높음(실행 중 체인이 없는데 FE 개발 서버가 코어 90% 이상 두 번) 알림만
//   기준값: tools/Harness/harness.json 의 orch 절(없으면 아래 DEF). 같은 사건(규칙+서명+화면)은 dedupeMin 분 안에는 새로 만들지 않고 횟수만 올린다.
'use strict';
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const state = require('./orch-state');
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { repeatLockCount: 3, repeatLockMin: 60, repeatSameScreen: 2, repeatAllScreens: 3, repeatDays: 14, stepSlowFactor: 2, stepSlowMinSec: 60, stepSlowMinSamples: 3, waitMaxSec: 600, stallSec: 600, openFailRepeat: 5, burstTests: 5, burstSameLoc: 3, serverListenSec: 60, tcpWarn: 12000, dedupeMin: 30, tickSec: 30, r14Enabled: true, stopLeakSec: 60, feCpuWatch: true, feCpuMin: 30 };
const LG = () => { try { const l = require('./orch-ledger'); if (!l.ready() && root) l.init({ paths: () => ({ root, vibeDir: path.dirname(orchDir) }) }); return l; } catch (e) { return { note() { return ''; }, observing() { return false; } }; } }; // 2026-11-20 개입 장부
const TITLE = { R15: 'VMO 개입 오판', R1: '실행 실패', R2: '같은 오류 반복', R3: '단계 지연', R4: '대기 지연', R5: '진행 없음', R6: '서버 이상', R7: 'Claude 비정상 종료', R8: 'TCP 연결 수 높음', R13: '화면 진입 실패 반복', R9: '죽은 잠금', R10: 'CheckList 판정 정체', R11: 'Claude 없이 끝난 체인에 오류 남음', R12: 'VM 자가진단', R14: '중지 뒤 계속 실행', R16: 'FE 개발 서버 CPU 높음', R17: '시험 시간 초과 연쇄', R18: 'PC 메모리 부족', R19: 'PC 멈춤' }; // R19 = orch-awake.js 가 올린다(2026-12-12) // R18 = orch-mem.js 가 올린다(2026-12-02) // R12 = orch-selfcheck.js 가 올린다(2026-11-19)

let root = '', orchDir = '', incDir = '', started = false, timer = null, serverSvc = null;
let cfg = Object.assign({}, DEF);
const listeners = new Set();        // fn(incident, isNew)
const seenOnce = new Set();         // 한 번만 알리는 키(R4·R5·R9)
const runLogs = new Map();          // runId → 마지막 proc 실행 로그(개선안 20261202140849_INC)
// 개선안 20261201204533_INC: 대기 사유 변경 기록. 키 kind|screen → { first, last, n(바뀐 횟수) }. R4 사건 detail = 마지막 사유, evidence = 첫 사유와 마지막 사유
//   종전 = orch-state 대기 목록의 why(wait.start 첫 사유)만 써서 20:25 SCP0028 사건이 '부하 상승 대기'로 남음(그때 사유는 여유 메모리 1012MB)
const waitWhy = new Map();
function noteWaitWhy(ev) {
  const t = ev && ev.type; if (t !== 'wait.start' && t !== 'wait.update' && t !== 'wait.end' && t !== 'wait.gone') return;
  const k = `${ev.kind}|${ev.screen || ''}`;
  if (t === 'wait.start') waitWhy.set(k, { first: ev.why || '', last: ev.why || '', n: 0 });
  else if (t === 'wait.update') { const w = waitWhy.get(k); if (w) { if (ev.why && ev.why !== w.last) { w.last = ev.why; w.n++; } } else waitWhy.set(k, { first: '', last: ev.why || '', n: 1 }); }
  else waitWhy.delete(k);
}
const stops = new Map();            // wb → 사용자 중지 시각(ms)
const stoppedRuns = new Map();      // 개선안 20261122000646_SELF: runId → { ms, by } user.stop 에 runId 가 있는 중지. 읽는 쪽은 runId 로 먼저 맞추고 runId 없는 옛 기록만 시각 차이로 추정
const runStopped = ev => !!(ev && ev.runId && stoppedRuns.has(ev.runId));
const stopWatch = new Map();        // R14: wb → { ms, screen, job, runId, leaks[] } 중지 때 살아 있던 체인. 같은 체인이 새 단계·프로세스·Claude 를 띄우면 사건
let lastTcpInc = 0;
let lastTickMs = 0;                // 자가진단 S7: 감시기 tick 이 도는지 확인하는 값
// 2026-11-27 S-Y: 감시기가 멈춘 구간(PC 절전, 확장 호스트 정지). tick 간격이 max(120초, tickSec x 4)를 넘으면 [앞 tick + tickSec, 이번 tick] 을 남김(최근 24시간).
//   R4 대기 시간과 R5 무출력 시간에서 이 구간을 뺌. 절전 중에는 실행 프로세스도 멈춰 로그가 안 바뀌는데, 깨어난 첫 tick 이 절전 전 수정 시각으로 '진행 없음'을 올리던 것을 막음
const suspends = [];
function noteSuspend(fromMs, toMs) { if (!(toMs > fromMs)) return; suspends.push({ from: fromMs, to: toMs }); const cut = toMs - 86400000; while (suspends.length && suspends[0].to < cut) suspends.shift(); try { if (orchEv) orchEv.emit('watch.suspend', { from_ms: fromMs, to_ms: toMs, sec: Math.round((toMs - fromMs) / 1000) }); } catch { /* 기록 실패는 판정에 영향 없음 */ } }
const sleptMs = (fromMs, toMs) => suspends.reduce((n, s) => { const a = Math.max(fromMs, s.from), b = Math.min(toMs, s.to); return b > a ? n + (b - a) : n; }, 0);
/** fromMs 부터 nowMs 까지 감시기가 깨어 있던 초(멈춘 구간 뺌) */
const awakeSec = (fromMs, nowMs) => Math.max(0, (nowMs - fromMs - sleptMs(fromMs, nowMs)) / 1000);
let initMs = 0;                    // 감시기 init 시각. 이보다 이른 사건은 R1, R2, R7, R11 판정에서 뺀다(개선안 20261120005059_INC)

const two = n => String(n).padStart(2, '0');
const stamp = (ms) => { const d = new Date(ms || Date.now()); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; };
const readJson = (f, dflt) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return dflt; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, JSON.stringify(v, null, 2), 'utf8'); /* 2026-11-26 쓰기 일시 실패 재시도(fs-retry.js) */ return true; } catch (e) { errlog.note('orch-watch', 'writeJson', e); return false; } };
// 2026-12-18 개선안 20261217230658_SELF: 검증, e2e, FE 폴더 = 선택한 프로젝트 해석값(vibe-ctx resolve verifyDir, e2eOutDir, tobeDir). 해석 실패면 NSCM 종전 폴더
const ctxDirs = {}; const projDir = (r, k) => { const rt = r || root; const c = ctxDirs[rt] || (ctxDirs[rt] = (() => { try { return require('./vibe-ctx').resolve({ cwd: rt }) || {}; } catch (e) { errlog.note('orch-watch', 'projDir', e); return {}; } })()); const v = c[k] || ''; if (!v) return k === 'tobeDir' ? '' : path.join(rt, k === 'verifyDir' ? 'Doc/verify' : 'Doc/e2e'); // FE 폴더를 못 정하면 '' = 화면 폴더 찾기 생략
  const cr = c.root ? path.resolve(c.root) : ''; return cr && cr.toLowerCase() !== path.resolve(rt).toLowerCase() ? path.join(rt, path.relative(cr, v)) : v; }; // resolve 가 등록부 root 로 넘어가면(임시 폴더 시험 등) 같은 상대 위치를 감시 root 아래로 옮김
const verifyDir = r => projDir(r, 'verifyDir'); const e2eOutDir = r => projDir(r, 'e2eOutDir'); const tobeDir = r => projDir(r, 'tobeDir');
function loadCfg() { const h = require('./vibe-ctx').readHarnessOf(root); cfg = Object.assign({}, DEF, (h && h.orch) || {}); return cfg; }

// ── 사건 저장·조회 ──
function list(limit) {
  let names = []; try { names = fs.readdirSync(incDir).filter(f => f.endsWith('.json')).sort().reverse(); } catch { }
  const out = []; for (const n of names.slice(0, limit || 200)) { const j = readJson(path.join(incDir, n), null); if (j) { j.file = path.join(incDir, n); out.push(j); } }
  return out;
}
/** 사건 전체(이름 자르기 없음). 화면에 보낼 행과 감지기 원본이 같은 목록에서 고름(개선안 20261202091416_SELF, orch-viewlist.js) */
function listAll() { return list(Number.MAX_SAFE_INTEGER); }
function get(id) { return readJson(path.join(incDir, `${id}.json`), null); }
function save(inc) { return writeJson(path.join(incDir, `${inc.id}.json`), inc); }
/* 2026-12-10 사용자 지시 '확인 필요에 동일건이나 유사건을 방금 조치했는데 다시 alert 이 발생. 유사 사례는 alert 이 발생하지 않도록'.
   사용자가 확인(조치 지시), 제거(닫음), 보류한 사건의 유사 키(규칙 + 제목에서 감지기 번호 U00, 날짜, 숫자를 뺀 글)를 need_handled.json 에 남김.
   같은 유사 키의 사건은 확인, 제거 뒤 needSimilarHours(기본 24)시간, 보류 뒤 보류 시각까지 확인 필요 줄과 ORBIT 팝업에 올리지 않음. 사건 탭과 VMO 자동 조치는 그대로 */
function simKey(x) { return `${String((x && x.rule) || '')}|${String((x && x.title) || '').replace(/\bU\d+\b/g, '').replace(/\d{4}-\d{2}-\d{2}(?:[ T][\d:]+)?/g, '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()}`; }
function handledF() { return orchDir ? path.join(orchDir, 'need_handled.json') : ''; }
function handledList(now) { const f = handledF(); if (!f) return []; const a = readJson(f, []); const t = now || Date.now(); return Array.isArray(a) ? a.filter(h => h && Number(h.until) > t) : []; }
function noteHandled(inc, kind, untilMs) { const f = handledF(); if (!f || !inc) return null; const now = Date.now(); const k = simKey(inc); const hrs = cfg && cfg.needSimilarHours != null ? Number(cfg.needSimilarHours) || 0 : 24; /* 0 = 확인, 제거 뒤 유사 건 막지 않음 */
  const h = { key: k, kind, id: inc.id, at: now, until: Math.max(Number(untilMs) || 0, kind === 'snooze' ? 0 : now + hrs * 3600000), title: String(inc.title || '').slice(0, 160) };
  writeJson(f, handledList(now).filter(x => !(x.key === k && x.until <= h.until)).concat([h]).slice(-300)); return h; }
function handledOf(x, list) { const k = simKey(x); return (list || handledList()).find(h => h.key === k) || null; }
/** 사건에 조치 기록 추가 · 상태 변경(open | acting | resolved | need-user | closed) */
function update(id, patch, action) {
  const inc = get(id); if (!inc) return null;
  if (inc.reload && patch && patch.status === 'need-user') patch = Object.assign({}, patch, { status: inc.status }); // 창 다시 로드로 생긴 사건 = 사용자 확인 대상 아님(2026-11-20 사용자 지시)
  const st0 = inc.status; Object.assign(inc, patch || {}); if (patch && patch.status === 'need-user' && st0 !== 'need-user') { delete inc.userAsked; delete inc.snoozeUntil; } /* 2026-12-02 조치 지시 뒤 다시 사람 확인이 필요해지면 상단 줄에 다시 보임. 2026-12-10 보류(snoozeUntil)도 풀림. 같은 날 // 주석이 뒤 기록 코드를 삼켜 12-02 17:09 이후 incident.update 가 끊긴 것 바로잡음 */ if (orchEv && patch && patch.status && patch.status !== st0) { try { orchEv.emit('incident.update', { id: inc.id, rule: inc.rule, screen: inc.screen, from: st0, status: inc.status, by: (action && action.by) || '' }); } catch { /* 기록만 */ } } // 2026-11-20 상태 변경 사건(개입 장부 대조 원천)
  if (action) { inc.actions = inc.actions || []; inc.actions.push(Object.assign({ at: orchEv ? orchEv.nowLocal() : new Date().toISOString() }, action)); }
  if (action && action.by === '사용자' && patch) { try { if (patch.status === 'closed') noteHandled(inc, 'remove'); else if (patch.userAsked) noteHandled(inc, 'confirm'); else if (Number(patch.snoozeUntil) > Date.now()) noteHandled(inc, 'snooze', Number(patch.snoozeUntil)); } catch (ex) { errlog.note('orch-watch', 'noteHandled', ex); } } // 2026-12-10 유사 건 알림 막기
  save(inc); for (const fn of listeners) { try { fn(inc, false); } catch (ex) { errlog.note('orch-watch', 'listener', ex); } }
  return inc;
}

function raise(rule, o) {
  if (!incDir) return null; // 2026-11-26: init 전(시험 등)에는 쓰지 않음. 종전 = incDir '' 이라 현재 폴더(tools/VibeManager)에 사건 파일 7개가 생김(18:17~18:43, test/t_gate_fe_page.js)
  const now = Date.now(); const screen = String(o.screen || '').toUpperCase(); const sig = o.sig || `${rule}|${o.key || o.title || ''}`;
  // 같은 사건이 열려 있으면 횟수만 올린다
  const recent = list(60); const same = x => x.rule === rule && x.sig === sig && (x.screen || '') === screen && now - (x.ms || 0) < cfg.dedupeMin * 60000;
  // 개선안 20261209171142_SELF: 호출 쪽이 dedupeNotice 를 준 알림(R18)만 상태와 상관없이 dedupeMin 안 같은 알림에 횟수를 더함. R16, R17 등 자체 반복 판정이 있는 알림은 종전 그대로
  // 개선안 20261204193036_REVIEW: 알림 쪽 evidence.pids 묶음이 다르면 새 사건(묶음이 바뀔 때만 새 파일). pids 가 없는 알림은 종전대로 sig 로만 묶음
  const pidKey = e => (e && Array.isArray(e.pids)) ? e.pids.map(Number).sort((a, b) => a - b).join(',') : null;
  const samePids = x => { const a = pidKey(o.evidence), b = pidKey(x.evidence); return a === null || b === null || a === b; };
  const open = (o.notice && o.dedupeNotice ? recent.find(x => same(x) && x.notice === true && samePids(x)) : null) || recent.find(x => same(x) && x.status !== 'closed' && x.status !== 'resolved');
  if (open) { if (o.evidence) open.evidence = o.evidence; if (o.title && /반복 \d+회/.test(o.title)) open.title = o.title; open.count = (open.count || 1) + 1; open.lastAt = orchEv ? orchEv.nowLocal(now) : ''; open.lastMs = now; if (o.detail) open.detail = o.detail; save(open); for (const fn of listeners) { try { fn(open, false); } catch (ex) { errlog.note('orch-watch', 'listener', ex); } } return open; }
  const inc = { id: `${stamp(now)}_${rule}_${screen || 'ALL'}`, at: orchEv ? orchEv.nowLocal(now) : new Date(now).toISOString(), ms: now, rule, ruleName: TITLE[rule] || o.ruleName || rule, title: o.title || TITLE[rule] || rule, screen, sig, count: 1, repeat: o.repeat || null, detail: o.detail || '', evidence: o.evidence || {}, status: o.notice ? 'resolved' : 'open', notice: !!o.notice, ...(o.reload ? { reload: o.reload } : {}), actions: o.notice ? [{ at: orchEv ? orchEv.nowLocal(now) : '', by: 'VMO', what: '알림(사건 아님). Claude 조치 없음' }] : [] };
  let n = 1; while (fs.existsSync(path.join(incDir, `${inc.id}.json`))) inc.id = `${stamp(now)}_${rule}_${screen || 'ALL'}_${++n}`;
  if (isPushInc(inc)) { try { pushInfoOf(inc, { force: true }); } catch (ex) { errlog.note('orch-watch', 'pushInfo', ex); } } // 2026-11-26 개선안 20261126164446_VISION: push 실패 원인 분류
  save(inc);
  if (orchEv) orchEv.emit('incident', { id: inc.id, rule, screen, title: inc.title, sig });
  for (const fn of listeners) { try { fn(inc, true); } catch (ex) { errlog.note('orch-watch', 'listener', ex); } }
  return inc;
}

// ── R2: 서명 이력 ──
const sigFile = () => path.join(orchDir, 'sig_history.json');
// 2026-11-20 개선안 20261120005059_INC: 기록에 실행 key(runId|단계 no, 없으면 ms|pid)를 넣는다. 같은 key 가 이미 있으면 더하지 않고 기존 횟수와 dup=true 를 돌려준다
//   (실측: sig_history.json SCP0005 '$ <path> <path> <ID> --asis <ID>' 4건 중 3건이 재기동 뒤 같은 실행을 다시 읽어 더한 것). count=false = 집계에 더하지 않고 횟수만 본다(중단 실행)
function noteSig(sig, screen, key, count) {
  if (!sig) return { same: 0, all: 0 };
  const h = readJson(sigFile(), {}); const cut = Date.now() - cfg.repeatDays * 86400000;
  const arr = (h[sig] || []).filter(x => x.ms >= cut);
  const dup = !!key && arr.some(x => x.key === key);
  if (!dup && count !== false) { arr.push(Object.assign({ ms: Date.now(), screen: screen || '' }, key ? { key } : {})); h[sig] = arr.slice(-50); }
  for (const k of Object.keys(h)) { h[k] = h[k].filter(x => x.ms >= cut); if (!h[k].length) delete h[k]; }
  if (!dup && count !== false) writeJson(sigFile(), h);
  return { same: arr.filter(x => x.screen === (screen || '')).length, all: arr.length, screens: [...new Set(arr.map(x => x.screen).filter(Boolean))], dup };
}
// 개선안 20261120005146_INC: prereq.py tobe_index FAIL 문구. TO-BE 화면이 없는 화면 = CheckList 대상 아님. 사건(R1, R2)을 만들지 않고 안내만 남긴다
//   (실측: 같은 원인으로 R1 00:34, R2 00:48 생성, Claude 조치 2회 호출)
const NOTARGET_RE = /TO-BE 화면 미개발이면 CheckList 대상 아님/;
function failure(o) { // 실패 1건 → 반복 기준을 넘으면 R2, 아니면 R1. 같은 실행(key)을 다시 받으면 사건을 만들지 않는다. 중단 실행(cut)은 반복 집계에 넣지 않고 R1 로만 올린다
  if (NOTARGET_RE.test(String(o.detail || ''))) { try { if (orchEv) orchEv.emit('notice', { screen: String(o.screen || '').toUpperCase(), what: '대상 아님(TO-BE 화면 없음)', title: o.title || '', sig: o.sig || '' }); } catch (ex) { errlog.note('orch-watch', 'notarget', ex); } return null; }
  const rp = noteSig(o.sig, o.screen, o.key, !o.cut);
  if (rp.dup) return null;
  // 개선안 20261126053333_SELF(규칙 R143): 창 다시 로드로 끊긴 실행은 실패 사건 대신 알림(status resolved, Claude 조치 없음)으로 올림
  if (o.cut) return raise('R1', Object.assign({}, o, { repeat: rp, notice: true, reload: 'cut', title: `${o.title} (창 다시 로드로 끊긴 실행 알림, 반복 집계 제외)` }));
  const repeated = rp.same >= cfg.repeatSameScreen || rp.all >= cfg.repeatAllScreens;
  return raise(repeated ? 'R2' : 'R1', Object.assign({}, o, { repeat: rp, title: repeated ? `같은 오류 반복 ${rp.same >= cfg.repeatSameScreen ? `${o.screen || '공통'} ${rp.same}회` : `전 화면 ${rp.all}회`}: ${o.title}` : o.title }));
}

// ── 죽은 잠금 반복 이력(.vibe/orch/lock_history.json) ──
function noteLock(l) {
  const f = path.join(orchDir, 'lock_history.json'); const h = readJson(f, {}); const cut = Date.now() - (cfg.repeatLockMin || 60) * 60000;
  let gap = null; try { const t = Date.parse(String(l.started || '').replace(' ', 'T')); if (Number.isFinite(t)) gap = Math.max(0, Math.round((Date.now() - t) / 1000)); } catch { }
  const arr = (h[l.file] || []).filter(x => x.ms >= cut && x.pid !== l.pid);
  arr.push({ ms: Date.now(), pid: l.pid, started: String(l.started || '').replace('T', ' ').slice(0, 19), gapSec: gap, args: String(l.args || '').slice(0, 200), ppid: l.ppid || null, parent: l.parent || '', chain: String(l.chain || '').slice(0, 300) });
  h[l.file] = arr.slice(-30);
  for (const k of Object.keys(h)) { h[k] = h[k].filter(x => x.ms >= Date.now() - 24 * 3600000); if (!h[k].length) delete h[k]; }
  writeJson(f, h);
  return arr;
}
// ── 중지 직후 남은 잠금(개선안 20261120094531_REVIEW · 사용자 승인 2026-11-20) ──
//   실측: 11-20 06:06:42~44 R9 9건은 06:06:04~05 user.stop 4건(by 'VS Code 종료') 뒤 38~40초, 05:15:30 R9_ALL 은 05:14:14 job.end interrupted 뒤 76초.
//   잠금의 화면(파일 이름, 없으면 인자 화면 ID)에 STOP_CLEAN_MS(10분) 안 user.stop 이나 job.end interrupted/stopped 가 있으면 사건 없이 지우고
//   errlog 와 activations_<yyyymmdd>.jsonl(개선안 20261213140145_SELF) 에 '중지 뒤 잠금 정리' 1줄을 남긴다. activations 줄에는 ms, pid 를 넣지 않는다(창 로드 판정 reloadCause, 자가진단 S6 이 ms, pid 로 창 로드를 센다)
const STOP_CLEAN_MS = 10 * 60000;
const SCREEN_RE = /\b([A-Z]{2,4}\d{4}[A-Z]?)\b/;
function jobScreens(job) {
  if (!job || !/^[\w.-]+$/.test(job)) return null;
  const j = readJson(path.join(path.dirname(orchDir), 'jobs', job, 'job.json'), null);
  const ids = j && Array.isArray(j.screens) ? j.screens.map(s => String((s && s.id) || '').toUpperCase()).filter(Boolean) : [];
  return ids.length ? ids : null; // 화면 목록을 모름 = 전 화면
}
/** 잠금 화면에 해당하는 최근 중지 기록. 없으면 null */
function recentStopFor(lockScreen, evs) {
  const now = Date.now(); let hit = null;
  for (const e of evs) {
    if (!e || !e.ms || now - e.ms > STOP_CLEAN_MS || e.ms > now + 5000) continue;
    let screens;
    if (e.type === 'user.stop') screens = e.screen ? [String(e.screen).toUpperCase()] : null;
    else if (e.type === 'job.end' && /^(interrupted|stopped)$/.test(e.status || '')) screens = jobScreens(e.job);
    else continue;
    if (screens && !screens.includes(lockScreen)) continue;
    if (!hit || e.ms > hit.ms) hit = e;
  }
  return hit;
}
/** 반환 = true(지움 · 사건 안 만듦) | false(종전대로 R9, R2 판정) */
function stopCleanLock(l, fileScreen, evs) {
  const scr = String(fileScreen || (SCREEN_RE.exec(String(l.args || '')) || [])[1] || '').toUpperCase(); if (!scr) return false;
  const st = recentStopFor(scr, evs); if (!st) return false;
  const f = path.join(e2eOutDir(), l.file);
  try { const j = readJson(f, null); if (!j || Number(j.pid) !== Number(l.pid) || state.pidAlive(Number(j.pid))) return false; fs.unlinkSync(f); LG().note({ kind: 'lockdel', rule: 'lock', screen: scr, target: `Doc/e2e/${l.file}`, premise: { key: 'lockOwnerDead', lockPid: Number(l.pid) } }); } catch (e) { errlog.note('orch-watch', 'stopCleanLock', e); return false; }
  const stopKo = st.type === 'user.stop' ? `중지 ${st.by || ''}`.trim() : `VMW 작업 ${st.job || ''} ${st.status}`;
  const msg = `중지 뒤 잠금 정리: ${path.relative(root, f).replace(/\\/g, '/')} (PID ${l.pid} 없음 · 화면 ${scr} · ${stopKo} ${orchEv ? orchEv.nowLocal(st.ms).slice(11, 19) : st.ms})`;
  // 개선안 20261120143326_SELF_2: info: true = 정상 처리 기록. vm_errors.jsonl 에는 남기고 errlog.stats()(S5) 집계에서 뺀다
  const rec = { kind: 'lock.stopclean', info: true, what: '중지 뒤 잠금 정리', file: path.relative(root, f).replace(/\\/g, '/'), lockPid: l.pid, screen: scr, started: l.started || '', args: String(l.args || '').slice(0, 200), stopType: st.type, stopBy: st.by || '', stopJob: st.job || '', stopStatus: st.status || '', stopAt: st.at || '' };
  errlog.note('orch-watch', 'lockStopClean', msg, rec);
  try { fs.appendFileSync(path.join(orchDir, `activations_${require('./runs-log').ymd()}.jsonl`), JSON.stringify(Object.assign({ at: orchEv ? orchEv.nowLocal() : new Date().toISOString() }, rec)) + '\n', 'utf8'); } catch (e) { errlog.note('orch-watch', 'stopCleanLock.act', e); }
  return true;
}
// ── 입장 잠금 유효 시각 경과(개선안 20261121100244_REVIEW_2 · 사용자 승인 2026-11-21) ──
//   실측: R9|_run.admit.lock 12회 전부 resolved, 잠금 시작~감지 5~223분으로 verifyAdmitRampSec(120초) 경과. run_verify.py:1528 은 until 경과 또는 주인 없음이면
//   잠금을 스스로 지우고 들어가는 설계이고 쥔 실행은 끝날 때 파일을 지우지 않는다. 그래서 정상 종료 뒤 남은 파일 = 사건 없이 지우고 lockdel 장부 1줄만 남긴다.
//   until 이 남았는데 주인이 없을 때만 종전대로 R9. 주인이 살아 있으면 손대지 않는다(장부 lockdel 사후 검증이 주인 생존을 '전제 틀림'으로 본다)
const ADMIT_LOCK = '_run.admit.lock';
/** 반환 = true(지움 · 사건 안 만듦) | false(종전대로 R9, R2 판정) */
function admitCleanLock(l) {
  if (!l || l.file !== ADMIT_LOCK) return false;
  const f = path.join(e2eOutDir(), l.file);
  try {
    const j = readJson(f, null); if (!j || Number(j.pid) !== Number(l.pid) || state.pidAlive(Number(j.pid))) return false;
    const until = Number(j.until) || 0; if (!until || Date.now() / 1000 <= until) return false;
    fs.unlinkSync(f);
    LG().note({ kind: 'lockdel', rule: 'lock', screen: String(j.id || ''), target: `Doc/e2e/${l.file}`, premise: { key: 'admitExpired', lockPid: Number(l.pid), until: orchEv ? orchEv.nowLocal(Math.round(until * 1000)) : until } });
    return true;
  } catch (e) { errlog.note('orch-watch', 'admitCleanLock', e); return false; }
}

// ── R3: 단계 소요 통계 ──
const statFile = () => path.join(orchDir, 'step_stats.json');
function median(a) { const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
// 개선안 20261120094734_INC: 통계 키를 단계|화면으로 나눈다(실측: S8.checklistRun 표본 4개 중 3개가 06:07:32 동시 시작한 SCP0028, SSP0014, SCP0005 실행 시간).
//   화면 없는 종전 키는 그대로 두며, 화면별 표본이 stepSlowMinSamples 개 쌓일 때까지 R3 를 올리지 않는다
function noteStep(ev) {
  // 개선안 20261122130655_REVIEW_3: stepKey(task + 고정 인자, 예 S8.checklistRun:--docs)를 먼저 쓴다. 옛 기록은 종전 키
  const base = require('./orch-evkind').stepBase(ev); if (!base || !ev.ms_run) return;
  const key = ev.screen ? `${base}|${ev.screen}` : base;
  const st = readJson(statFile(), {}); const arr = st[key] || [];
  // 개선안 20261201065648_REVIEW: AI 자리 대기(ms_wait)는 단계 작업 시간이 아니다. 비교값과 새 표본 = ms_run - ms_wait
  const wait = Math.max(0, Number(ev.ms_wait) || 0); const net = Math.max(0, ev.ms_run - wait);
  if (arr.length >= cfg.stepSlowMinSamples) {
    const med = median(arr);
    if (net > med * cfg.stepSlowFactor && net / 1000 >= cfg.stepSlowMinSec)
      raise('R3', { screen: ev.screen, key, sig: `R3|${key}`, title: `단계 지연. ${ev.name} ${Math.round(net / 1000)}초(최근 ${arr.length}회 중앙값 ${Math.round(med / 1000)}초의 ${(net / med).toFixed(1)}배)${wait ? `, AI 자리 대기 ${Math.round(wait / 1000)}초 뺌` : ''}`, detail: `체인 ${ev.chainLabel || ev.chain} · 단계 ${ev.no} · 실행 주체 ${ev.actor}`, evidence: { runId: ev.runId, ms_run: ev.ms_run, ms_wait: wait, ms_net: net, median_ms: med, samples: arr.slice() } });
  }
  if (ev.status === 'OK' || ev.status === 'WARN') { arr.push(net); st[key] = arr.slice(-10); writeJson(statFile(), st); }
}

// ── R10 · R11: CheckList 결과 비교 ──
function checklistSnap(id) {
  const j = readJson(path.join(verifyDir(), id, 'run_verify.result.json'), null); if (!j) return null;
  const tri = readJson(path.join(verifyDir(), id, 'unverified_triage.json'), {});
  const s = j.summary || {};
  return { started: j.started || '', ts: j.ts || '', fail: s.FAIL || 0, review: s['판정필요'] || 0, unverified: s['미검증'] || 0, actionable: tri.actionable != null ? tri.actionable : null, issues: (j.issues || []).map(x => `${x.id}|${x.class || ''}`).sort() };
}
// 2026-11-20 개선안 20261120003909_INC: 체인 시작(ev.ms - ev.ms_run)보다 앞선 run_verify.result.json = 이번 체인 결과 아님 → R11 판정 제외
//   (실측: SCP0005 체인 중지 뒤 2026-11-19 13:48:58 결과로 R11). 체인 시작이나 결과 시각을 모르면 종전대로 판정
// 2026-11-20 개선안 20261120042237_INC: 결과 시각은 ts(결과를 쓴 시각)를 먼저 보고, 없으면 started 를 본다
//   (실측: 11-20 04:15 R11 제목에 ts 2026-11-19T16:35:20 결과의 FAIL 29·미검증 278 표시)
function resultAfterChainStart(cur, ev) {
  if (!ev || !ev.ms || !ev.ms_run) return true;
  const parse = v => Date.parse(String(v || '').trim().replace(' ', 'T'));
  let t = parse(cur && cur.ts); if (!Number.isFinite(t)) t = parse(cur && cur.started); if (!Number.isFinite(t)) return true;
  return t >= ev.ms - ev.ms_run - 1000; // 결과 시각은 초 단위라 1초 여유
}
// 개선안 20261130232852_INC: 이번 체인이 쓴 해소 원장의 열린 행 0 = 미검증 보완(AI 단계) 건너뜀이 정상(quick.json loops.fix.first open > 0)
//   (실측: 사건 20261130_231403_R11_SCP0005 · open 0, open_ai 5, total 9). 원장 없음, 체인 시작 시각 모름, 지난 원장, ok false 는 종전대로 R11
function aiSkipByWorklist(id, ev) {
  if (ev.ok !== true || !ev.ms || !ev.ms_run) return false;
  const w = readJson(path.join(verifyDir(), id, 'unverified_worklist.json'), null); if (!w || w.open !== 0) return false;
  const t = Date.parse(String(w.at || '').trim().replace(' ', 'T'));
  return Number.isFinite(t) && t >= ev.ms - ev.ms_run - 1000; // 원장 시각은 초 단위라 1초 여유
}
function checkChecklist(ev, beforeInit) {
  const id = String(ev.screen || '').toUpperCase(); if (!id) return;
  const cur = checklistSnap(id); if (!cur) return;
  // 지난 실행 결과 = R10, R11 을 올리지 않고 checklist_prev 도 갱신하지 않는다. 단계 실패는 step.end 의 R1 이 맡는다
  // 2026-11-20 개선안 20261120042738_INC: 종전에는 체인 실패면 건수 없는 R11 을 올렸다(실측: 결과 ts 2026-11-19T16:17:57, 체인 시작 2026-11-20 01:10:46 · events.jsonl:363)
  if (!resultAfterChainStart(cur, ev)) return;
  const f = path.join(orchDir, 'checklist_prev', `${id}.json`); const prev = readJson(f, null);
  if (prev && prev.started !== cur.started && cur.issues.length && prev.issues.join(',') === cur.issues.join(',') && prev.unverified === cur.unverified)
    raise('R10', { screen: id, sig: `R10|${id}`, title: `CheckList 판정 정체. ${id} 연속 2회 FAIL ${cur.fail} · 미검증 ${cur.unverified} 행 집합 같음`, detail: `직전 실행 ${prev.started} → 이번 ${cur.started}. FAIL·미검증 행 ${cur.issues.length}개가 그대로. 처리 대상(actionable) ${prev.actionable} → ${cur.actionable}`, evidence: { result: `Doc/verify/${id}/run_verify.result.json`, fixlist: `Doc/verify/${id}/fixlist.csv`, issues: cur.issues.slice(0, 80) } });
  if (!prev || prev.started !== cur.started) writeJson(f, cur);
  if (!beforeInit && ev.claudeRan === 0 && !userStopped(ev.wb) && (cur.fail > 0 || cur.unverified > 0) && !aiSkipByWorklist(id, ev))
    raise('R11', { screen: id, sig: `R11|${id}|${ev.chain}`, title: `AI Agent 없이 끝난 체인. ${id} FAIL ${cur.fail} · 미검증 ${cur.unverified} 남음`, detail: `체인 ${ev.chainLabel}: 스크립트 단계 ${ev.scriptRan}개 실행, Claude 단계 실행 0, 건너뜀 ${ev.claudeSkipped}`, evidence: { md: ev.md, result: `Doc/verify/${id}/run_verify.result.json` } });
}

// ── 사건 → 규칙 ──
// 2026-11-20 사용자 지적: 에이전트 대화로 SCP0028, SSP0014 를 중지했는데(taskkill) 실패로 보고 사건 4건 → 에이전트가 Claude 를 3번 더 부름.
//   화면 단위 중지 표시(markUserStop)를 더한다. 에이전트 대화가 중지를 지시받으면 그 화면을 대화가 끝난 뒤 30초까지 사용자 중지로 본다
const screenStops = new Map();
function markUserStop(screens, untilMs, by) { for (const s of screens || []) if (s) screenStops.set(String(s).toUpperCase(), { until: untilMs, by: by || '' }); }
function userStopped(wb, screen) { const t = stops.get(wb); if (t && Date.now() - t < 15000) return true; const s = screen && screenStops.get(String(screen).toUpperCase()); return !!s && Date.now() <= s.until; }
// ── R14 중지 뒤 계속 실행 ──
/** user.stop 때 그 창(wb)에 살아 있던 체인을 기억한다. 오래된 중지 기록(다시 읽기)은 보지 않는다 */
function watchStop(ev) {
  if (cfg.r14Enabled === false || ev.wb == null) return; const ms = ev.ms || Date.now(); if (Date.now() - ms > STALE_EVENT_MS) return;
  // 2026-11-20 R14 오판(16:06:50 SCP0028): 창 다시 로드 때 끝난 옛 VM 프로세스(32932)의 중지 기록(14:56:34)을 새 프로세스가 재개 체인(14:58:16 시작) 뒤에 읽어 재개 체인을 '중지된 체인'으로 묶음 → 재개 2단계 시작을 계속 실행으로 보고 자가 복구가 사용자 실행을 멈춤.
  //   ① 끝난 VM 프로세스의 중지 기록 = 그 프로세스의 체인은 함께 끝남 → 감시 안 함 ② 중지 시각 뒤에 시작한 체인(재개 · 다시 실행) = 묶지 않음
  if (ev.src === 'vm' && ev.pid && ev.pid !== process.pid && !state.pidAlive(ev.pid)) return;
  // 개선안 20261122000646_SELF: runId 가 있는 중지 = 그 체인만(재개·다시 실행 체인은 runId 가 달라 묶이지 않음). runId 없는 옛 기록 = 같은 창, 중지 시각 전에 시작한 체인
  //   개선안 20261125000907_VISION 재개 원장: runId 없는 중지 기록은 재개 계보(resumedFrom)가 있는 체인에 묶지 않는다. 그 중지는 끊긴 앞 실행의 것(16:06:50 SCP0028 오판)
  const ch = ev.runId ? state.snapshot().chains.find(c => c.runId === ev.runId) : state.snapshot().chains.find(c => c.wb === ev.wb && Date.now() - (c.sec || 0) * 1000 <= ms + 2000 && !resumedFromOf(c.runId)); if (!ch) return;
  stopWatch.set(ev.wb, { ms, screen: String(ev.screen || ch.screen || '').toUpperCase(), job: ev.job || ch.job || '', runId: ch.runId, label: ch.label || '', by: ev.by || '', leaks: [] });
}
/** 재개 계보: runId → 끊긴 앞 실행 runId. chain.resume 사건 또는 원장(.vibe/orch/chain_progress/<runId>.json resumedFrom). 없으면 '' */
const resumedRuns = new Map();
function resumedFromOf(runId) {
  if (!runId) return ''; if (resumedRuns.has(runId)) return resumedRuns.get(runId);
  try { const r = readJson(path.join(orchDir || path.join(root, '.vibe', 'orch'), 'chain_progress', `${runId}.json`), null); return (r && r.resumedFrom) || ''; } catch { return ''; }
}
const LEAK_KO = { 'step.start': '단계 시작', 'proc.start': '프로세스 시작', 'claude.start': 'Claude 시작', 'claude.wait': 'Claude 자리 대기' };
/** 멈춘 체인이 새로 띄운 실행 1건 → R14. 같은 체인은 사건 1건에 횟수만 올린다 */
function stopLeak(ev) {
  const s = stopWatch.get(ev.wb); if (!s || !ev.ms || ev.ms <= s.ms) return;
  if (ev.type === 'step.start' && ev.runId && ev.runId !== s.runId) return;
  const what = ev.name || ev.label || ev.cmd || ''; s.leaks.push({ type: ev.type, at: orchEv ? orchEv.nowLocal(ev.ms) : '', what: String(what).slice(0, 160), childPid: ev.childPid || null, afterSec: Math.round((ev.ms - s.ms) / 100) / 10 });
  const at = orchEv ? orchEv.nowLocal(s.ms).slice(11, 19) : '';
  raise('R14', { screen: s.screen, sig: `R14|${ev.wb}|${s.runId}`, title: `중지 뒤 계속 실행. ${s.screen} 중지 ${at} 뒤 ${LEAK_KO[ev.type] || ev.type} ${s.leaks.length}건`, detail: s.leaks.map(x => `${x.at} ${LEAK_KO[x.type] || x.type} (중지 ${x.afterSec}초 뒤) ${x.what}`).join(String.fromCharCode(10)), evidence: { wb: ev.wb, screen: s.screen, job: s.job, runId: s.runId, chain: s.label, stopMs: s.ms, stopBy: s.by, leaks: s.leaks.slice(-20) } });
}
/** tick: 업무 작업 기록(job.json)은 중지인데 그 작업의 체인이 stopLeakSec 넘게 살아 있음 → R14(체인당 1회) */
const jobMemo = new Map();
function jobStatus(job) {
  const f = path.join(root, '.vibe', 'jobs', job, 'job.json'); let m = 0; try { m = fs.statSync(f).mtimeMs; } catch { return null; }
  const c = jobMemo.get(job); if (c && c.m === m) return c.v; const j = readJson(f, null); const v = j ? { status: j.status, note: j.note || '', mtime: m } : null; jobMemo.set(job, { m, v }); return v;
}
function stopRecordCheck(snap) {
  if (cfg.r14Enabled === false) return;
  for (const c of snap.chains) {
    if (!c.job) continue; const k = `R14|rec|${c.runId}`; if (seenOnce.has(k)) continue;
    const js = jobStatus(c.job); if (!js || js.status !== 'stopped') continue;
    const since = (stoppedRuns.get(c.runId) || {}).ms || stops.get(c.wb) || js.mtime; if (Date.now() - since < cfg.stopLeakSec * 1000) continue;
    seenOnce.add(k);
    raise('R14', { screen: c.screen, sig: `R14|${c.wb}|${c.runId}`, title: `중지 뒤 계속 실행. VMW 작업 ${c.job} 은 '${js.note || '중지'}' 인데 ${c.screen} 체인이 ${Math.round((Date.now() - since) / 1000)}초째 실행 중`, detail: `체인 ${c.label} · 지금 단계 ${c.step ? `[${c.step.no}] ${c.step.name}` : '단계 사이'}`, evidence: { wb: c.wb, screen: c.screen, job: c.job, runId: c.runId, chain: c.label, stopMs: since, leaks: [] } });
  }
}

// ── CheckList 밖 체인의 단계 실패 기록(개선안 20261130124850_INC) ──
//   실측: 20261130_123722_R1_DMF0022 와 R11_DMF0022 가 같은 runId 같은 1단계 실패인데 사건 2건, Claude 조치 2회.
//   step.end FAIL 처리 뒤 'runId|단계 번호' → 사건 ID 를 남긴다. 사건 없이 끝난 것(대상 아님 안내)은 빈 값으로 남긴다
const stepFails = new Map();
const stepFailKey = (runId, no) => (runId && no != null ? `${runId}|${no}` : '');
function noteStepFail(ev, inc) {
  const k = stepFailKey(ev.runId, ev.no); if (!k) return;
  stepFails.set(k, (inc && inc.id) || stepFails.get(k) || ''); // 같은 단계를 다시 받으면(사건 없음) 앞 사건 ID 유지
  if (stepFails.size > 500) stepFails.delete(stepFails.keys().next().value);
}
/** chain.end 의 실패 단계를 step.end 가 이미 처리했으면 true. 그 사건 evidence 에 체인 결과를 더한다 */
function coveredByStep(ev) {
  const k = stepFailKey(ev.runId, ev.failNo); if (!k || !stepFails.has(k)) return false;
  const inc = stepFails.get(k) ? get(stepFails.get(k)) : null;
  if (inc) update(inc.id, { evidence: Object.assign({}, inc.evidence, { md: ev.md, claudeSkipped: ev.claudeSkipped, scriptRan: ev.scriptRan }) });
  return true;
}

/** 개선안 20261130114223_SELF: 실행 끝 기록(proc.end, step.end, chain.end, claude.end) 1건의 판정. 4곳이 이 함수만 씀
 *   'skip' = 감시기 init 전 또는 중지된 실행(끝 기록의 stopped, stoppedBy, runId 의 user.stop, 화면과 창의 중지 시각), 'cut' = 기록을 남긴 VM 프로세스가 없음(창 다시 로드), '' = 판정 대상 */
function runEndOf(ev, beforeInit) {
  if (beforeInit || ev.stopped === true || ev.stoppedBy || runStopped(ev) || userStopped(ev.wb, ev.screen)) return 'skip'; // 개선안 20261120131344_SELF: 끝 기록의 중지 표시 먼저. userStopped 는 그 필드가 없는 옛 기록용
  return ev.src === 'vm' && !!ev.pid && ev.pid !== process.pid && !state.pidAlive(ev.pid) ? 'cut' : ''; // 실측: jobs/J20261120_003352 'VS Code 종료로 중단됨'. 반복 집계에서 뺌
}

/* 개선안 20261210222929_SELF: 12-02 15:21:17 SSP0046 job.item.end cancel 뒤 같은 화면 need-user 사건이 1분 주기 autoNeedUser 로 acting 이 되고 Claude 가 다시 돎(events.jsonl 14852 → 14856 → 14857).
   중지한 화면의 need-user 사건에 cancelHold 를 남겨 orch-agent autoNeedUser 가 빼게 함. 사건 탭 직접 실행은 그대로 */
function holdOnCancel(ev) {
  const scr = String((ev && ev.screen) || '').toUpperCase(); if (!scr) return 0; let n = 0;
  const at = orchEv ? orchEv.nowLocal() : new Date().toISOString();
  for (const inc of list(200)) {
    if (inc.status !== 'need-user' || inc.cancelHold || String(inc.screen || '').toUpperCase() !== scr) continue;
    update(inc.id, { cancelHold: at, cancelJob: ev.job || '' }, { by: 'VMO', what: `업무 작업 ${ev.job || ''} 에서 ${scr} 중지(cancel). 사람 확인 사건 자동 재조치 안 함` }); n++;
  }
  return n;
}
function onEvent(ev) {
  try {
    noteWaitWhy(ev); // 대기 사유는 2분 넘게 지난 기록도 반영(사건을 만들지 않으므로 아래 2분 제한 앞). VM 시작 재생(orch-state quiet)은 알림이 없어 첫 사유로 남음
    if (cfg.enabled === false) return; // VMO 꺼짐(harness.json orch.enabled false) = 사건을 만들지 않는다
    const t = ev.type;
    // 2026-11-20: 2분 넘게 지난 사건 기록은 판정하지 않는다. 사건 기록 파일이 줄면 state 가 처음부터 다시 읽는데(orch-state.js tailTick), 그때 지난 실패가 새 사건으로 올라갔다
    //   (실측: 00:48:20 새 창이 18:29, 23:04, 23:18 의 claude.end 와 00:33~00:34 의 step.end 를 다시 읽어 R7 3건, R2 4건 생성)
    if (t !== 'user.stop' && ev.ms && Date.now() - ev.ms > STALE_EVENT_MS) return;
    // user.stop: 작업 목록 중지(stop), 화면 중지(stopScreen), VMO 다시 실행(requeueScreen), VS Code 종료(dispose · why 'vscode.dispose', 개선안 20261120005403_INC) 모두 같은 처리.
    //   뒤따르는 proc.end, step.end FAIL 은 failure() 를 부르지 않으므로 R1 사건과 R2 반복 이력(sig_history)에 들어가지 않고, chain.end 는 R11 을 만들지 않는다
    if (t === 'job.item.end') { if (ev.status === 'cancel') holdOnCancel(ev); return; } // 개선안 20261210222929_SELF: 업무 작업에서 중지한 화면의 사람 확인 사건 = VMO 자동 재조치 안 함
    if (t === 'user.stop') { stops.set(ev.wb, ev.ms || Date.now()); if (ev.runId) { stoppedRuns.set(ev.runId, { ms: ev.ms || Date.now(), by: ev.by || '' }); if (stoppedRuns.size > 500) stoppedRuns.delete(stoppedRuns.keys().next().value); } watchStop(ev); return; }
    if (t === 'chain.resume' && ev.runId && ev.resumedFrom) { resumedRuns.set(ev.runId, ev.resumedFrom); if (resumedRuns.size > 500) resumedRuns.delete(resumedRuns.keys().next().value); } // 재개 원장 계보
    if (t === 'chain.start' || t === 'chain.end') { const s = stopWatch.get(ev.wb); if (s && (t === 'chain.start' ? ev.runId !== s.runId : ev.runId === s.runId)) stopWatch.delete(ev.wb); } // 다시 실행(새 체인) 또는 멈춘 체인이 끝남 = 지켜보기 끝
    if (t === 'step.start' || t === 'proc.start' || t === 'claude.start' || t === 'claude.wait') stopLeak(ev);
    // 2026-11-20 개선안 20261120005059_INC: 감시기 init 전 사건 = 상태 반영만(orch-state.apply 가 이미 함). R1, R2, R7, R11 판정 안 함
    const beforeInit = !!(ev.ms && initMs && ev.ms < initMs);
    if ((t === 'proc.start' || t === 'proc.end') && ev.runId && ev.log) { runLogs.set(ev.runId, ev.log); if (runLogs.size > 500) runLogs.delete(runLogs.keys().next().value); } // step.end 에는 log 가 없어 runId 로 찾음(개선안 20261202140849_INC)
    if (t === 'proc.end' && ev.exit !== 0 && ev.exit != null && !ev.server) {
      const end = runEndOf(ev, beforeInit); if (end === 'skip') return;
      const inChain = state.snapshot().chains.some(c => c.wb === ev.wb && c.screen === ev.screen);
      if (inChain) return;                               // 체인 안 실패는 step.end 가 판정(okCodes · verify 반영)
      if (end !== 'cut' && openFailOnEnd(ev.screen, ev.log || runLogs.get(ev.runId), { pid: ev.pid, exit: ev.exit, from: 'proc.end' })) return; // 진입 실패 로그 = R13
      failure({ screen: ev.screen, sig: ev.sig || `proc|${ev.label}`, key: `${ev.ms || ''}|${ev.pid || ''}`, cut: end === 'cut', title: `${ev.label} 실패 (exit ${ev.exit})`, detail: ev.why || '', evidence: { log: ev.log, exit: ev.exit, whySrc: ev.whySrc, pid: ev.pid } });
    }
    else if (t === 'step.end') {
      noteStep(ev);
      const end = ev.status === 'FAIL' ? runEndOf(ev, beforeInit) : 'skip';
      if (end === '' && openFailOnEnd(ev.screen, runLogs.get(ev.runId), { runId: ev.runId, task: ev.task, exit: ev.exit, from: 'step.end' })) { noteStepFail(ev, null); return; } // 진입 실패 로그 = R13. chain.end 는 이 단계를 처리한 것으로 봄(R11 없음)
      if (end !== 'skip') { const inc = failure({ screen: ev.screen, sig: ev.sig || `step|${ev.task || ev.name}`, key: ev.runId ? `${ev.runId}|${ev.no != null ? ev.no : ''}` : `${ev.ms || ''}|${ev.pid || ''}`, cut: end === 'cut', title: `${ev.name} 실패${ev.exit != null ? ` (exit ${ev.exit})` : ''} — ${ev.chainLabel || ''}`, detail: ev.why || ev.note || '', evidence: { runId: ev.runId, task: ev.task, actor: ev.actor, failFrom: ev.failFrom, repairs: ev.repairs } }); noteStepFail(ev, inc); }
    }
    else if (t === 'chain.end') {
      if (runEndOf(ev, false) === 'skip') return; // beforeInit 이어도 R10 비교는 함(checkChecklist). cut 은 chain.end 판정을 바꾸지 않음. 사용자(또는 사용자 지시를 받은 에이전트, VMO 자가 복구)가 멈춘 체인 = 실패 사건 없음
      if (/^checklist$/i.test(ev.chain || '') || /CheckList/i.test(ev.chainLabel || '')) checkChecklist(ev, beforeInit);
      else if (!beforeInit && ev.claudeRan === 0 && ev.ok === false && !userStopped(ev.wb) && !coveredByStep(ev)) raise('R11', { screen: ev.screen, sig: `R11|${ev.screen}|${ev.chain}`, title: `AI Agent 없이 끝난 체인. ${ev.chainLabel} ${ev.failNo ? `${ev.failNo}단계에서 중단` : '미완료'}`, detail: `스크립트 단계 ${ev.scriptRan}개 실행, Claude 단계 실행 0, 건너뜀 ${ev.claudeSkipped}`, evidence: { md: ev.md } });
    }
    else if (t === 'claude.end' && ev.exit !== 0 && ev.exit != null) {
      // 개선안 20261120094530_REVIEW_3: 중지 주체(stoppedBy: 시간 초과, 중지 요청, VS Code 종료)가 있는 끝 기록은 R7 대상 아님
      const end = runEndOf(ev, beforeInit); if (end === 'skip') return;
      // 2026-12-10 사용자 지시 'Claude 비정상 종료가 사람 확인 항목으로 보임, 자가 보완 대상': 정상 결과 줄(성공)을 받은 뒤 VMO 가 끊은 실행(orch-agent afterResultKill) = 오류 아님. 12-09~12-10 exit 1 orch 17건 전부 이 경우였고 R7 사건 12건이 need-user, open 으로 남음
      if (ev.afterResultKill === true && ev.hasResult === true && !ev.resultError) return;
      if (end === 'cut') { raise('R7', { screen: ev.screen, sig: 'R7|cut', notice: true, reload: 'cut', title: `Claude 종료 (exit ${ev.exit}). 창 다시 로드로 끊긴 실행 알림`, detail: ev.stderrTail || '(stderr 없음)', evidence: { log: ev.log, label: ev.label, source: ev.source, runId: ev.runId || '', pid: ev.pid } }); return; }
      // 개선안 20261209143628_INC: 결과 줄이 오류(is_error)면 결과 글(resultText)도 분류에 씀. 12-04 05:34 등 4건 = 결과 글 'Failed to authenticate ... claude auth login', stderr 없음 → '응답 중 종료'로 잘못 분류됨
      const w = [ev.stderrTail, ev.resultText].filter(Boolean).join(' | '); let cls = /No conversation found|session.*not found|resume/i.test(w) ? '세션 이어받기 실패' : /not logged in|authentication|401|login/i.test(w) ? '로그인 만료' : /is not recognized|ENOENT|cannot find/i.test(w) ? 'CLI 경로' : /ETIMEDOUT|ECONNRESET|fetch failed|network|EAI_AGAIN/i.test(w) ? '네트워크' : '';
      // 결과 줄(type result)을 받지 못하고 끝남 = 마지막 stream 줄 종류를 분류에 붙인다. hasResult 가 없는 종전 기록은 종전 분류
      let clsKey = cls;
      if (!cls && ev.hasResult === false) { clsKey = '결과 줄 없이 끊김'; cls = `${clsKey}(마지막 ${ev.lastType || '없음'})`; }
      if (!cls && ev.hasResult === true && ev.resultError === true) cls = clsKey = '결과 오류';
      if (!cls) cls = clsKey = ev.anyOutput ? '응답 중 종료' : '미분류';
      raise('R7', { screen: ev.screen, sig: `R7|${clsKey}`, title: `Claude 비정상 종료 (exit ${ev.exit}). ${cls}`, detail: w || '(stderr 없음)', evidence: { log: ev.log, label: ev.label, source: ev.source, cls, hasResult: ev.hasResult, lastType: ev.lastType || '' } });
    }
    else if (t === 'server.state' && ev.source === 'poll' && ev.state === 'down' && ev.prev && ev.prev !== 'down') {
      const cs = state.snapshot().chains;
      downAt.set(String(ev.port), ev.ms || Date.now());
      if (cs.length) raise('R6', { screen: '', sig: `R6|down|${ev.port}`, title: `체인 실행 중 서버 꺼짐. 포트 ${ev.port}`, detail: `실행 중 체인 ${cs.map(c => `${c.screen} ${c.label}`).join(' · ')}`, evidence: { port: ev.port, chains: cs.map(c => c.runId) } });
    }
    // 개선안 20261202100407_REVIEW_2: 같은 포트가 다시 켜지면 열린(open) 꺼짐 사건을 그 자리에서 닫음. 종전 = VMO 대기열 차례(620~1396초)까지 열려 VMW 작업이 멈춰 있었음.
    //   acting(VMO 조치 중) 사건과 R6|listen 사건은 건드리지 않음. update 가 listener 를 부르므로 job-runner 가 멈춘 작업을 바로 다시 진행
    else if (t === 'server.state' && ev.source === 'poll' && ev.state === 'up' && ev.prev === 'down') serverUp(ev);
  } catch (ex) { errlog.note('orch-watch', 'onEvent', ex); }
}
const downAt = new Map(); // 포트 → 마지막 꺼짐 시각(ms)
function serverUp(ev) {
  const sig = `R6|down|${ev.port}`; const upMs = ev.ms || Date.now(); const d0 = downAt.get(String(ev.port)); downAt.delete(String(ev.port));
  for (const x of list(200)) {
    if (x.rule !== 'R6' || x.sig !== sig || x.status !== 'open') continue;
    const from = d0 && d0 <= upMs ? d0 : (x.ms || upMs); const sec = Math.round(Math.max(0, upMs - from) / 100) / 10;
    update(x.id, { status: 'resolved', upMs, downSec: sec }, { by: 'VMO', what: `포트 ${ev.port} 응답 회복(꺼짐 ${sec}초). 켜짐 감지 때 사건 닫음, 조치 없음` });
  }
}

// Doc/verify/<ID>/e2e/artifacts/.playwright-artifacts-<n>/traces 안 파일의 최신 수정 시각(ms). 화면 ID, 폴더, 파일이 없으면 0
function e2eTraceMs(screen, r) {
  const id = String(screen || '').toUpperCase(); if (!/^[A-Z0-9_]+$/.test(id)) return 0;
  const base = path.join(verifyDir(r), id, 'e2e', 'artifacts'); let dirs = []; try { dirs = fs.readdirSync(base).filter(n => n.startsWith('.playwright-artifacts-')); } catch { return 0; }
  let max = 0;
  for (const d of dirs) { const td = path.join(base, d, 'traces'); let names = []; try { names = fs.readdirSync(td); } catch { continue; } for (const n of names) { try { const m = fs.statSync(path.join(td, n)).mtimeMs; if (m > max) max = m; } catch { } } }
  return max;
}

/** 실행 로그 끝 256KB 에서 화면 진입 실패 줄 수(tools/E2E/lib/nscm.ts openScreen 이 찍는 문구) */
function openFailCount(file) {
  try { const st = fs.statSync(file); const len = Math.min(st.size, 262144); const fd = fs.openSync(file, 'r'); const buf = Buffer.alloc(len); try { fs.readSync(fd, buf, 0, len, st.size - len); } finally { fs.closeSync(fd); } const t = buf.toString('utf8'); if (/\[진입 실패\]/.test(t)) return 999; /* 2026-11-20 A1: run_verify 진입 확인이 측정을 멈춘 경우 = 바로 사건 */ return (t.match(/화면 진입 실패로 처리/g) || []).length; } catch { return 0; /* 로그 없음 = 0회 */ }
}
/** R13 사건 1건. FE 변환 오류를 확인한 뒤 올림(orch-heal.js 가 evidence.fe 로 처리). extra = evidence 에 더할 값 */
function raiseOpenFail(scr, log, n, extra) {
  return feCompileError(scr).then(fe => raise('R13', { screen: scr, sig: `R13|${scr}`, title: `화면 진입 실패 반복. ${scr} ${n >= 999 ? '진입 확인에서 열리지 않음' : n + '회'}${fe ? ' (FE 변환 오류)' : ''}`, detail: fe ? `FE 개발 서버 변환 오류: ${fe.file}
${fe.msg}` : 'FE 변환 오류 없음. 메뉴 권한, BE 상태, 계정 순으로 확인', evidence: Object.assign({ log, count: n, fe: fe || null, fix: fe && /Failed to resolve import/.test(fe.msg) ? `python ${packVal('screenSync', 'tools/CommonSync/screen_sync.py')} ${scr}` : '' }, extra || {}) })).catch(e => errlog.note('orch-watch', 'R13', e));
}
/** 개선안 20261202140849_INC: 실행 실패(proc.end, step.end) 로그에 진입 실패가 있으면 R1 대신 R13 으로 올림. true = R13 으로 처리(같은 로그로 이미 올린 경우 포함)
 *   종전 = R13 은 tick 의 실행 중 프로세스 목록만 봐서, 30초 안에 끝난 실행(12-02 SSP0046 run_verify exit 7, 로그 47줄 '[진입 실패]')은 R1 사건으로만 올라가 자가 복구를 타지 않음 */
function openFailOnEnd(scr, log, extra) {
  if (!scr || !log) return false; const k13 = `R13|${log}`; if (seenOnce.has(k13)) return true;
  const n = openFailCount(path.join(root, log)); if (n < cfg.openFailRepeat) return false;
  seenOnce.add(k13); raiseOpenFail(String(scr).toUpperCase(), log, n, extra); return true;
}
// ── R17 시험 시간 초과 연쇄(개선안 20261202043220_VISION_2) ──
//   근거: SSP0005.log 읽기 단계 시간 초과 15줄, 차례 단계 14건(시험 상한 합 7,020초)인데 단계가 끝날 때까지 사건 없음
//   작업자 앞머리([작업자 n 계정], [차례])별로 시험 머리줄(n) [chromium] › 파일:줄:칸 › 이름)과 'Test timeout of' 줄, 그 뒤 첫 소스 위치를 묶음. 시험 이름이 같으면 1개로 셈
const BURST_TAIL = 1024 * 1024;
const BURST_RULE = '시험 시간 초과 연쇄';
const BURST_NEXT = ['계속 진행', '화면 중지 후 보완'];
const locOf = line => {
  const m = /\bat\s+(?:.*\()?([^()\s][^()]*?\.[cm]?[jt]sx?):(\d+)(?::\d+)?\)?\s*$/.exec(line); if (!m) return '';
  const p = m[1].replace(/\\/g, '/'); if (/node_modules\//.test(p)) return '';
  let fa = '(?!)'; try { fa = require('./orch-proptarget').feBeAlt(undefined, 'fe'); } catch { fa = '(?!)'; } // 개선안 20261217230707_SELF: FE 폴더 = 선택한 프로젝트 paths.fe
  const k = new RegExp(`(?:^|/)((?:tools/E2E|Doc/e2e|${fa})/.*)$`, 'i').exec(p); return `${k ? k[1] : p.replace(/^(?:\.\.?\/)+/, '')}:${m[2]}`;
};
/** 로그 글 → { tests: [{ name, locs }], capSec, top: { loc, names }, load }. 시험 이름을 모르는 시간 초과 줄은 세지 않음 */
function timeoutBurst(text) {
  const tests = new Map(); const byLoc = new Map(); const cur = new Map(); let capSec = 0; let load = '';
  for (const raw of String(text || '').split(/\r?\n/)) {
    const ln = raw.replace(/\x1b\[[0-9;]*m/g, ''); if (/^\[부하 (?:기록|조절)\]/.test(ln)) { load = ln.slice(0, 200); continue; }
    const pm = /^\[(?:작업자 [^\]]*|차례)\] ?/.exec(ln); const px = pm ? pm[0].trim() : ''; const body = pm ? ln.slice(pm[0].length) : ln;
    const hm = /^\s*\d+\) (?:\[[^\]]+\] › )?\S.*?:\d+:\d+ › (.+)$/.exec(body);
    if (hm) { cur.set(px, { name: hm[1].replace(/[\s─]+$/, ''), open: false }); continue; }
    const c = cur.get(px); if (!c) continue;
    if (/^\s*Retry #\d+/.test(body)) { c.open = false; continue; }
    const tm = /^\s*Test timeout of (\d+)ms exceeded/.exec(body);
    if (tm) { capSec += Number(tm[1]) / 1000; c.open = true; if (!tests.has(c.name)) tests.set(c.name, new Set()); continue; }
    if (!c.open) continue;
    const loc = locOf(body); if (!loc) continue;
    c.open = false; tests.get(c.name).add(loc); if (!byLoc.has(loc)) byLoc.set(loc, new Set()); byLoc.get(loc).add(c.name);
  }
  let top = { loc: '', names: [] }; for (const [loc, set] of byLoc) if (set.size > top.names.length) top = { loc, names: [...set] };
  return { tests: [...tests].map(([name, locs]) => ({ name, locs: [...locs] })), capSec, top, load };
}
const burstSize = new Map(); // 로그 → 앞 판정 때 크기. 크기가 같으면 다시 읽지 않음
function timeoutBurstOf(file) {
  try {
    const st = fs.statSync(file); if (burstSize.get(file) === st.size) return null;
    const len = Math.min(st.size, BURST_TAIL); const buf = Buffer.alloc(len); const fd = fs.openSync(file, 'r'); try { fs.readSync(fd, buf, 0, len, st.size - len); } finally { fs.closeSync(fd); }
    burstSize.set(file, st.size); if (burstSize.size > 200) burstSize.delete(burstSize.keys().next().value);
    return timeoutBurst(buf.toString('utf8'));
  } catch { return null; /* 로그 없음 = 판정 안 함 */ }
}
/** 실행 중 프로세스의 로그마다 판정. 알림만 올리고 실행, 판정은 바꾸지 않음. 창을 다시 로드해도 같은 로그는 다시 올리지 않음 */
function timeoutBurstCheck(snap) {
  for (const pr of snap.procs) {
    if (!pr.log || !pr.screen) continue; const k = `R17|${pr.log}`; if (seenOnce.has(k)) continue;
    const b = timeoutBurstOf(path.join(root, pr.log)); if (!b || b.tests.length < cfg.burstTests || b.top.names.length < cfg.burstSameLoc) continue;
    seenOnce.add(k); if (list(1000).some(x => x.rule === 'R17' && x.evidence && x.evidence.log === pr.log)) continue;
    const capMin = Math.round(b.capSec / 6) / 10; const ld = snap.load || {}; const cpu = ld.cpu != null ? ld.cpu : null; const mem = ld.memFreeMB != null ? ld.memFreeMB : null;
    raise('R17', { notice: true, ruleName: BURST_RULE, screen: pr.screen, sig: `R17|${String(pr.screen).toUpperCase()}`, title: `${BURST_RULE}. ${pr.screen} 시험 ${b.tests.length}개, 같은 위치 ${b.top.loc} ${b.top.names.length}개`,
      detail: [`쓴 상한 합 ${capMin}분`, `부하 CPU ${cpu != null ? `${cpu}%` : '미측정'}, 여유 메모리 ${mem != null ? `${mem}MB` : '미측정'}`, ...(b.load ? [b.load] : []), `다음 행동: ${BURST_NEXT.join(' 또는 ')}`, ...b.tests.map(t => `${t.name}${t.locs.length ? ` (${t.locs.join(', ')})` : ''}`)].join(String.fromCharCode(10)),
      evidence: { log: pr.log, pid: pr.pid, tests: b.tests, loc: b.top.loc, locTests: b.top.names, cap_min: capMin, load: { cpu, memFreeMB: mem, line: b.load }, next: BURST_NEXT } });
  }
}
/** 화면 FE 페이지 폴더의 ts, tsx 를 FE 개발 서버에 변환 요청해 오류가 나는 첫 파일을 돌려준다. { file, msg } 또는 null(오류 없음 · 서버 꺼짐 · 폴더 모름) */
// 개선안 20261204105005_SELF: 프로젝트 값(공용 파일 받기 도구, 서버 포트)은 orch-dict.js pack(팩 계약 함수)에서 읽음. 못 읽으면 NSCM 값
const packVal = (k, d) => { try { const v = require('./orch-dict').pack[k](root); return v === null || v === undefined || v === '' ? d : v; } catch (e) { errlog.note('orch-watch', `pack ${k}`, e); return d; } };
async function feCompileError(screen) {
  let feUrl = `http://127.0.0.1:${packVal('fePort', 5173)}`; try { feUrl = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'E2E', 'e2e.config.json'), 'utf8').replace(/^\uFEFF/, '')).feUrl || feUrl; } catch { /* 설정 없음 = 기본 주소 */ }
  const dir = pageDirOf(root, screen); if (!dir) return null;
  const files = []; const walk = d => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of es) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.tsx?$/.test(e.name) && !/\.(test|spec|d)\.tsx?$/.test(e.name)) files.push(f); } }; walk(dir);
  for (const f of files.slice(0, 60)) {
    try {
      const r = await fetch(`${feUrl}/@fs/${f.replace(/\\/g, '/')}`, { signal: AbortSignal.timeout(8000) }); if (r.status < 500) continue;
      const t = await r.text(); const m = /"message":"((?:[^"\\]|\\.)*)"/.exec(t); const msg = (m ? m[1].replace(/\\n/g, ' ').replace(/\\"/g, '"') : t.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 400);
      return { file: path.relative(root, f).replace(/\\/g, '/'), msg };
    } catch { return null; /* FE 개발 서버 꺼짐 = 확인 못 함 */ }
  }
  return null;
}
/** 화면 ID → FE 페이지 폴더. 페이지 상수 파일의 MENU_ID 값으로 찾는다(결과는 기억) */
const pageDirMemo = new Map();
function pageDirOf(root, screen) {
  if (pageDirMemo.has(screen)) return pageDirMemo.get(screen);
  let found = ''; const base = path.join(tobeDir(root), 'features'); const re = new RegExp(`MENU_ID\\b[^;]{0,40}['"]${screen}['"]`);
  try { for (const ft of fs.readdirSync(base)) { const pg = path.join(base, ft, 'src', 'pages'); let ds = []; try { ds = fs.readdirSync(pg, { withFileTypes: true }); } catch { continue; } for (const d of ds) { if (!d.isDirectory()) continue; for (const fn of fs.readdirSync(path.join(pg, d.name))) { if (!/constants\.ts$/.test(fn)) continue; if (re.test(fs.readFileSync(path.join(pg, d.name, fn), 'utf8'))) { found = path.join(pg, d.name); break; } } if (found) break; } if (found) break; } } catch (e) { errlog.note('orch-watch', 'pageDirOf', e); }
  pageDirMemo.set(screen, found); return found;
}
// ── R16 FE 개발 서버 CPU(개선안 20261130092537_SELF) ──
//   실행 중 체인, 프로세스, Claude 가 없고 FE 포트(팩 계약 tobeFe.port, 개선안 20261204105009_SELF)가 up 일 때 feCpuMin(30)분마다 server_guard.py --storm(6초 측정)을 자식 프로세스로 1회 실행.
//   종료 코드 2(코어 90% 이상)가 5분 간격 두 번 이어지면 알림 1건, 같은 상태는 24시간에 1건. 서버는 건드리지 않음(R6 을 쓰면 VMW 작업이 멈춤)
const fe = { busy: false, nextAt: 0, hits: 0, run: null };
const FE_GAP_MS = 5 * 60000, FE_DAY_MS = 24 * 3600000;
// 개선안 20261212163907_SELF: 상태를 본 팩 포트와 CPU 를 잰 포트를 맞춤(server_guard.py --storm-port)
function feStormArgs(f) { return [f, '--storm', '--storm-port', String(packVal('fePort', 5173))]; }
function feStormRun() {
  return new Promise(resolve => {
    const f = path.join(path.dirname(require('./vibe-ctx').harnessFileOf(root)), 'verify', 'server_guard.py'); if (!fs.existsSync(f)) { resolve({ code: -1, out: '' }); return; }
    require('./proc-registry').cp('orch-watch').execFile(process.env.VM_PYTHON || 'python', feStormArgs(f), { cwd: root, windowsHide: true, timeout: 60000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }, (e, so) => {
      const code = !e ? 0 : (!e.killed && typeof e.code === 'number' ? e.code : -1); // 60초 초과, 실행 실패 = -1(측정 못 함)
      resolve({ code, out: String(so || '') });
    });
  });
}
const fePort = () => packVal('fePort', 5173);
const feIdle = snap => !(snap.chains || []).length && !(snap.procs || []).length && !(snap.claudes || []).length && !!serverSvc && serverSvc.stateList().some(s => s.port === fePort() && s.state === 'up');
/** 개선안 20261130181918_SELF: 측정 1회 = .vibe/orch/fe_cpu.json 1건(최근 20건). 건너뛴 회차는 적지 않음. 쓰기 실패는 errlog 만 남기고 판정에 영향 없음 */
function feCpuNote(r, used, now) {
  try {
    if (!orchDir) return;
    const f = path.join(orchDir, 'fe_cpu.json'); const old = readJson(f, []);
    const rec = { at: orchEv ? orchEv.nowLocal(now) : new Date(now).toISOString(), code: r.code, out: (String(r.out || '').split(/\r?\n/).find(s => s.trim()) || '').trim().slice(0, 200), used, hits: fe.hits };
    writeJson(f, (Array.isArray(old) ? old : []).concat(rec).slice(-20));
  } catch (ex) { errlog.note('orch-watch', 'feCpuNote', ex); }
}
async function feCpuCheck(snap, nowMs) {
  const now = nowMs || Date.now();
  if (cfg.feCpuWatch === false || fe.busy || now < fe.nextAt) return;
  if (!feIdle(snap)) { fe.hits = 0; return; }
  fe.busy = true; fe.nextAt = now + Math.max(5, cfg.feCpuMin || 30) * 60000;
  try {
    const r = await (fe.run || feStormRun)();
    const used = feIdle(state.snapshot()); // 재는 동안 실행이 시작됐으면 그 값은 쓰지 않음
    fe.hits = r.code === 2 && used ? fe.hits + 1 : 0;
    feCpuNote(r, used, now);
    if (!fe.hits) return;
    if (fe.hits < 2) { fe.nextAt = now + FE_GAP_MS; return; }
    fe.hits = 0;
    const sig = 'R16|fecpu'; if (list(1000).some(x => x.sig === sig && now - (x.ms || 0) < FE_DAY_MS)) return;
    const m = /코어 ([\d.]+)% \(pid (\d+)\)/.exec(r.out) || [];
    raise('R16', { notice: true, screen: '', sig, title: `FE 개발 서버 CPU 높음. ${fePort()} 코어 ${m[1] || '90 이상'}%`, detail: '실행 중 체인이 없는데 5분 간격 두 번 코어 90% 이상. 파일 감시 알림 반복 가능(감시 중인 폴더가 지워짐). 환경설정에서 FE 재기동 또는 감시 폴더 확인', evidence: { port: fePort(), pid: m[2] ? Number(m[2]) : null, core_pct: m[1] ? Number(m[1]) : null } });
  } catch (ex) { errlog.note('orch-watch', 'feCpuCheck', ex); } finally { fe.busy = false; }
}
let hostLag = null; try { hostLag = require('./host-lag'); } catch { hostLag = null; } // 2026-12-03 멈춤 기록(host-lag.js): 이 작업 이름을 멈춘 구간 기록에 남김
const lag = (n, fn) => (hostLag ? hostLag.wrap(n, fn) : fn());
// 개선안 20261209230924_SELF: tick 의 로그 끝 읽기(R13), 로그, E2E 추적 파일 수정 시각(R5)을 VMO 엔진(vmo-engine.js)에서 읽음
//   엔진이 켜져 있으면 tick 은 지난 엔진 응답(fileFacts)만 쓰고, tick 끝에 이번 실행 목록으로 엔진에 다시 요청함. 응답이 없는 로그는 그 tick 에서 판정하지 않고 다음 tick 에 판정
//   엔진이 꺼져 있거나 거절하면 종전처럼 확장에서 읽음. orch-state snapshot, sweep 은 확장 메모리를 읽어 엔진으로 옮기지 않음(orch-state.js:241)
/** 엔진 쪽. inp = { root, logs: [상대 경로], screens: [화면ID] }. 반환 = { open: {log: 횟수}, mtime: {log: ms}, trace: {screen: ms}, at } */
function fileFacts(inp) {
  const r = String((inp && inp.root) || root); const out = { open: {}, mtime: {}, trace: {}, at: Date.now() };
  for (const lg of (inp && inp.logs) || []) { const f = path.join(r, lg); out.open[lg] = openFailCount(f); try { out.mtime[lg] = fs.statSync(f).mtimeMs; } catch { out.mtime[lg] = null; } }
  for (const s of (inp && inp.screens) || []) out.trace[s] = e2eTraceMs(s, r);
  return out;
}
let facts = null; let factsBusy = false;
const engOn = () => { try { return require('./vmo-engine').enabled(); } catch { return false; } };
function askFacts(procs) {
  if (factsBusy || !engOn()) return; const logs = [...new Set(procs.filter(p => p.log).map(p => p.log))]; const screens = [...new Set(procs.filter(p => p.log && p.screen).map(p => p.screen))];
  if (!logs.length) { facts = { open: {}, mtime: {}, trace: {}, at: Date.now() }; return; }
  factsBusy = true;
  require('./vmo-engine').call({ module: 'orch-watch.js', fn: 'fileFacts', args: [{ root, logs, screens }] }, { timeoutMs: 60000 })
    .then(v => { facts = v; }, e => { facts = null; if (!(e && e.code === 'ENGINE_STOPPED')) errlog.note('orch-watch', 'fileFacts', e); })
    .finally(() => { factsBusy = false; });
}
// 반환 undefined = 엔진 응답에 아직 없음(이번 tick 판정 건너뜀)
function factOpen(log) { if (!engOn() || !facts) return engOn() ? undefined : openFailCount(path.join(root, log)); return Object.prototype.hasOwnProperty.call(facts.open, log) ? facts.open[log] : undefined; }
function factMtime(log) { if (!engOn() || !facts) { if (engOn()) return undefined; try { return fs.statSync(path.join(root, log)).mtimeMs; } catch { return null; } } return Object.prototype.hasOwnProperty.call(facts.mtime, log) ? facts.mtime[log] : undefined; }
function factTrace(scr) { if (!engOn() || !facts) return e2eTraceMs(scr); return Object.prototype.hasOwnProperty.call(facts.trace, scr) ? facts.trace[scr] : 0; }
// 개선안 20261201220608_INC: 검사기 보완 순서 대기(kind enginefix)는 잠금 주인 화면이 진행 중이고 잠금이 60분 이내면 대기 지연이 아님.
//   주인은 wait.start 의 blocker 대신 Doc/verify/_engine_fix.lock 에서 읽음(기다리는 동안 주인이 바뀌어도 맞음). 60분 = engine_gate.py:10 설명의 Claude 단계 상한(측정 최대 57.2분)
const ENGINEFIX_OWNER_MIN = 60;
function engineFixHold(w, snap) {
  const f = path.join(verifyDir(), '_engine_fix.lock'); const info = { lock: path.relative(root, f).replace(/\\/g, '/'), owner: '', lock_at: '', lock_min: null, owner_chain: false, why: '' };
  if (!fs.existsSync(f)) { info.why = '잠금 파일 없음'; return { hold: false, info }; }
  const lk = readJson(f, null); if (!lk || typeof lk !== 'object') { info.why = '잠금 파일 읽기 실패'; return { hold: false, info }; }
  info.owner = String(lk.screen || '').toUpperCase(); info.lock_at = lk.at || ''; const ts = Number(lk.ts) || 0;
  info.lock_min = ts ? Math.round((Date.now() / 1000 - ts) / 6) / 10 : null;
  info.owner_chain = !!info.owner && (snap.chains || []).some(c => String(c.screen || '').toUpperCase() === info.owner);
  if (!info.owner || info.owner === String(w.screen || '').toUpperCase()) info.why = '잠금 주인 없음 또는 기다리는 화면과 같음';
  else if (!info.owner_chain) info.why = `잠금 주인 ${info.owner} 체인 없음`;
  else if (info.lock_min == null || info.lock_min > ENGINEFIX_OWNER_MIN) info.why = `잠금 ${info.lock_min == null ? '시각 없음' : `${info.lock_min}분`}(기준 ${ENGINEFIX_OWNER_MIN}분)`;
  else return { hold: true, info };
  return { hold: false, info };
}
function tick() {
  try {
    { const now = Date.now(); const ts = Math.max(5, cfg.tickSec || 30) * 1000; if (lastTickMs && now - lastTickMs > Math.max(120000, ts * 4)) noteSuspend(lastTickMs + ts, now); lastTickMs = now; }
    loadCfg();
    // 2026-11-19 18:2x 정정: 주인 프로세스가 없어진 항목을 먼저 정리한 뒤 판정한다. 종전에는 판정 → 정리 순서라, 끝 사건 없이 종료된 run_verify 의 대기가
    //   '대기 지연(R4)'으로 올라갔다(실제 사건 20261119_181812_R4_DMF0042: 대기 PID 28056 은 이미 없었음 · Claude 호출 1회 1.60 USD 소모)
    const gone = state.sweep();
    // 끝 사건 없이 사라진 대기 = wait.gone 사건으로 남긴다(집계가 센다 · 개선안 20261119193539_REVIEW_4). 측정이므로 VMO 가 꺼져 있어도 남긴다
    //   개선안 20261120103659_SELF: sec_wait = 마지막 생존 확인(seenMs) - 시작. 이번 VM 에서 살아 있는 것을 못 봤으면 null. sec_upper = 발견 시각 - 시작(VM 이 꺼져 있던 시간 포함 상한)
    for (const g of gone) if (g.what === 'wait') { try { if (orchEv) orchEv.emit('wait.gone', { kind: g.kind, screen: g.screen || '', waiter_pid: g.pid, sec_wait: g.seenMs ? Math.max(0, Math.round((g.seenMs - g.t0) / 1000)) : null, sec_upper: Math.max(0, Math.round((Date.now() - g.t0) / 1000)), seen_ms: g.seenMs || null, why: String(g.why || '').slice(0, 200) }); } catch { } }
    if (cfg.enabled === false) return; // VMO 꺼짐 = 상태 정리만 하고 판정하지 않는다
    const snap = state.snapshot();
    stopRecordCheck(snap);
    feCpuCheck(snap);
    for (const w of snap.waits) { const k = `R4|${w.kind}|${w.screen}`; const wSec = awakeSec(Date.now() - w.sec * 1000, Date.now()); if (wSec > cfg.waitMaxSec) { if (!seenOnce.has(k)) { const ef = w.kind === 'enginefix' ? engineFixHold(w, snap) : null; if (ef && ef.hold) continue; seenOnce.add(k); raise('R4', { screen: w.screen, sig: k, title: `대기 지연. ${w.screen} ${w.kind} ${Math.round(wSec / 60)}분째${wSec < w.sec ? `(멈춘 구간 ${Math.round((w.sec - wSec) / 60)}분 뺌)` : ''}`, detail: w.why_last || (waitWhy.get(k.slice(3)) || {}).last || w.why || '', evidence: Object.assign({ kind: w.kind, sec: w.sec, why_first: w.why || '', why_last: w.why_last || (waitWhy.get(k.slice(3)) || {}).last || w.why || '', why_changes: typeof w.why_changes === 'number' ? w.why_changes : ((waitWhy.get(k.slice(3)) || {}).n || 0), max_sec: w.max_sec, blocker_pid: w.blocker_pid, locks: snap.locks.filter(l => !w.screen || l.file.includes(w.screen)) }, ef ? { enginefix: ef.info } : {}) }); } } else seenOnce.delete(k); }
    // R13(2026-11-20 사용자 지적 'VMO 가 이를 확인해서 오류를 조치했어야'): SCP0028, SSP0014 CheckList 가 화면을 열지 못한 채 시험 80개와 AI 판정 검토까지 2시간 반 돌았는데 사건이 없었다.
    //   실행 중 로그 끝에서 화면 진입 실패 줄을 세어 openFailRepeat(5)회 이상이면 사건으로 올린다. FE 개발 서버가 내는 변환 오류(없는 import 등)를 같이 확인해 원인을 사건에 담는다
    for (const pr of snap.procs) {
      if (!pr.log || !pr.screen) continue; const k13 = `R13|${pr.log}`; if (seenOnce.has(k13)) continue;
      const n = factOpen(pr.log); if (n === undefined || n < cfg.openFailRepeat) continue;
      seenOnce.add(k13); raiseOpenFail(pr.screen, pr.log, n, { pid: pr.pid });
    }
    try { timeoutBurstCheck(snap); } catch (ex) { errlog.note('orch-watch', 'R17', ex); }
    for (const pr of snap.procs) {
      if (pr.sec < cfg.stallSec || !pr.log || pr.dead) continue; // 개선안 20261203082747_INC: 하위 PID 없는 실행은 진행 없음 대상 아님(sweep 의 gone 경로가 정리)
      const mt = factMtime(pr.log); let quiet = mt == null ? null : awakeSec(mt, Date.now());
      const k = `R5|${pr.log}`;
      if (quiet == null || quiet <= cfg.stallSec || seenOnce.has(k)) continue;
      // 개선안 20261119205920_INC: 화면 ID 가 있는 실행은 E2E 추적 파일 수정 시각도 본다. list 리포터는 테스트 종료 때만 로그를 써서 상한 20~30분 테스트 중에는 로그가 멈춘다
      const logQuiet = quiet; const tr = factTrace(pr.screen); const traceQuiet = tr ? awakeSec(tr, Date.now()) : null;
      if (traceQuiet != null && traceQuiet < quiet) quiet = traceQuiet;
      if (quiet <= cfg.stallSec) continue;
      seenOnce.add(k); raise('R5', { screen: pr.screen, sig: `R5|${pr.label}`, title: `진행 없음. ${pr.label} 로그 ${Math.round(logQuiet / 60)}분 무출력`, detail: `PID ${pr.pid} · 실행 ${Math.round(pr.sec / 60)}분째${traceQuiet != null ? ` · E2E 추적 파일 ${Math.round(traceQuiet / 60)}분 무변경` : ''}`, evidence: { log: pr.log, pid: pr.pid, quiet_sec: Math.round(quiet), log_quiet_sec: Math.round(logQuiet), trace_quiet_sec: traceQuiet != null ? Math.round(traceQuiet) : null, waits: snap.waits.filter(w => w.screen === pr.screen) } });
    }
    // 2026-11-20 사용자 승인: 창 다시 로드(또는 VS Code 종료)로 끊긴 실행 = 띄운 주인이 이전 확장 호스트이고 그 프로세스가 이미 없음. 사건으로 올리지 않고 한 번에 묶어 알림 1건
    //   (실측: 00:47 창 로드 뒤 R5 7건이 올라와 에이전트가 Claude 를 6번 불러 00:48~01:00 동안 자가 보완이 밀림)
    const cut = [];
    for (const g of gone) {
      if (g.what === 'wait' || g.server) continue;
      // 개선안 20261120005532_INC: 이번 VM 시작 전에 시작했고 같은 화면·label 로 더 늦게 다시 실행된 프로세스 = 지난 실행. 사건 대신 proc.gone 측정 기록만 남긴다
      //   (실측: SSP0005 20:25 시작 · 주인 PID 3764 마지막 기록 21:47 · 00:34 다시 실행 · 00:48 R5 사건 생성)
      if (g.what === 'proc' && g.screen && initMs && g.t0 && g.t0 < initMs) {
        const later = state.laterStart ? state.laterStart(g.screen, g.label, g.t0) : 0;
        if (later) { try { if (orchEv) orchEv.emit('proc.gone', { screen: String(g.screen).toUpperCase(), label: g.label || '', owner: g.owner || null, childPid: g.pid || null, start_ms: g.t0, later_ms: later, log: g.log || '' }); } catch (ex) { errlog.note('orch-watch', 'proc.gone', ex); } continue; }
      }
      // 개선안 20261203100141_INC: 주인 PID 가 다른 프로그램에 다시 배정된 항목(ownerReused)도 끊긴 실행으로 묶음(실측 11-20 SCP0028 주인 23528 → 12-03 RuntimeBroker.exe)
      if (g.owner && g.owner !== process.pid && (g.ownerReused || !state.pidAlive(g.owner))) { cut.push(g); continue; }
      raise('R5', { screen: g.screen, sig: `R5|gone|${g.what}|${g.label || ''}`, title: `종료 기록 없이 사라진 실행. ${g.what === 'chain' ? '체인' : g.what === 'claude' ? 'Claude' : '프로세스'} ${g.label || ''}`, detail: `시작 ${orchEv ? orchEv.nowLocal(g.t0) : g.t0} · 주인 PID ${g.owner} · 끝 사건 없음(중지, 창 다시 로드, 강제 종료)`, evidence: { log: g.log || '', pid: g.pid || null, owner: g.owner || null, t0: g.t0 || null } });
    }
    // 개선안 20261126214604_REVIEW: 알림과 함께 events 에 run.cut(owner, 항목별 what, screen, label, t0)을 남긴다. 다음 VM 이 기록을 다시 읽어도 orch-state 가 같은 항목을 지워 알림이 다시 나지 않음
    if (cut.length && orchEv) { try { orchEv.emit('run.cut', { owner: cut[0].owner, runs: cut.map(g => ({ what: g.what, owner: g.owner, screen: g.screen || '', label: g.label || '', t0: g.t0 || null, runId: g.runId || '', chain: g.chain || '' })) }); } catch (ex) { errlog.note('orch-watch', 'run.cut', ex); } }
    if (cut.length) { const kind = g =>(g.what === 'chain' ? '체인' : g.what === 'claude' ? 'Claude' : '프로세스'); raise('R5', { notice: true, screen: '', sig: `R5|reloadcut|${cut[0].owner}`, title: `창 다시 로드로 끊긴 실행 ${cut.length}건(알림)`, detail: cut.map(g => `${kind(g)} ${g.screen ? g.screen + ' ' : ''}${g.label || ''} · 시작 ${orchEv ? orchEv.nowLocal(g.t0).slice(11, 16) : ''}`).join(String.fromCharCode(10)), evidence: { owner: cut[0].owner, runs: cut.map(g => ({ what: g.what, screen: g.screen || '', label: g.label || '', log: g.log || '' })) } }); }
    if (serverSvc) for (const s of serverSvc.stateList()) {
      const k = `R6|listen|${s.port}`;
      if (s.state === 'listen' && Date.now() - s.since > cfg.serverListenSec * 1000) { if (!seenOnce.has(k)) { seenOnce.add(k); raise('R6', { screen: '', sig: k, title: `서버 응답 없음. ${s.label} 포트 ${s.port} 열림 · HTTP 응답 없음 ${Math.round((Date.now() - s.since) / 1000)}초`, detail: s.owner === 'vm' ? 'VM 이 띄운 서버' : 'VM 밖에서 띄운 서버', evidence: { port: s.port, owner: s.owner } }); } } else seenOnce.delete(k);
    }
    if (snap.load.tcp != null && snap.load.tcp >= cfg.tcpWarn && Date.now() - lastTcpInc > 30 * 60000) { lastTcpInc = Date.now(); raise('R8', { screen: '', sig: 'R8|tcp', title: `TCP 연결 수 ${snap.load.tcp.toLocaleString()}, 기준 ${cfg.tcpWarn.toLocaleString()} 이상(E2E 중단 기준 14,000)`, detail: '동적 포트 고갈 전 단계. 연결을 많이 쥔 프로세스 확인 필요', evidence: { tcp: snap.load.tcp } }); }
    // 죽은 잠금: 1~2회는 R9(삭제만) · 같은 잠금 파일이 repeatLockMin(60)분 안에 repeatLockCount(3)회 이상이면 'R2 같은 오류 반복' 1건으로 묶는다
    //   (VMO 개선안 20261119193539_REVIEW_3 · 사용자 승인 2026-11-19: DMF0042 dbwin 잠금이 32분에 8회 남았는데 매번 새 R9 로 올라가 삭제만 됨)
    let stopEvs = null; // 개선안 20261120094531_REVIEW: 죽은 잠금이 있을 때만 사건 기록을 읽는다
    for (const l of snap.locks) {
      const k = `R9|${l.file}|${l.pid}`; if (l.alive !== false || seenOnce.has(k)) continue; seenOnce.add(k);
      if (admitCleanLock(l)) continue; // 개선안 20261121100244_REVIEW_2: 유효 시각 지난 입장 잠금 = 사건 없이 지우고 장부 1줄만
      const screen = (/\.([A-Z]{2,4}\d{4}[A-Z]?)\.lock$/.exec(l.file) || [])[1] || '';
      if (stopEvs == null) stopEvs = orchEv ? orchEv.tail(2 * 1024 * 1024) : [];
      if (stopCleanLock(l, screen, stopEvs)) continue; // 중지 직후 남은 잠금 = 사건 없이 지우고 처리 기록만
      const occ = noteLock(l); const ev = { file: `Doc/e2e/${l.file}`, pid: l.pid };
      if (occ.length >= (cfg.repeatLockCount || 3)) {
        const lines = occ.map((o, n) => `${n + 1}. 감지 ${orchEv ? orchEv.nowLocal(o.ms).slice(11, 19) : o.ms} · 잠금 시작 ${o.started || '-'}${o.gapSec != null ? ` · 시작~감지 ${o.gapSec}초` : ''} · PID ${o.pid} · 부모 ${o.parent || '미기록'}${o.ppid ? `(${o.ppid})` : ''}${o.chain ? ` · 사슬 ${o.chain}` : ''} · 인자 ${o.args || '-'}`);
        raise('R2', { screen, sig: `R2|R9|${l.file}`, title: `같은 죽은 잠금 반복 ${occ.length}회(${cfg.repeatLockMin || 60}분 안). ${l.file}`, detail: lines.join(String.fromCharCode(10)), evidence: Object.assign({ deadLock: ev, occurrences: occ }, ev), repeat: { same: occ.length, all: occ.length, screens: screen ? [screen] : [] } });
      } else raise('R9', { screen, sig: `R9|${l.file}`, title: `죽은 잠금. ${l.file} (PID ${l.pid} 없음)`, detail: `시작 ${l.started} · 인자 ${l.args}${l.parent ? ` · 부모 ${l.parent}(${l.ppid || ''})` : ''}`, evidence: ev });
    }
    askFacts(snap.procs); // 개선안 20261209230924_SELF: 다음 tick 이 쓸 로그 사실을 엔진에 요청(엔진 꺼짐 = 아무것도 안 함)
  } catch (ex) { errlog.note('orch-watch', 'tick', ex); }
}

// ── 창 다시 로드로 생긴 사건 가려내기(2026-11-20 사용자 지시 'RELOAD 때문에 발생한 프로세스는 사용자 확인 필요에서 제외') ──
//   cut      = 끝 기록 없이 사라진 실행(R5 gone)의 주인이 이전 확장 호스트이고, 그 호스트의 마지막 기록이 사건보다 앞
//   shutdown = 실패 기록(step.end, proc.end, claude.end, chain.end)을 남긴 호스트가 없어졌고, 그 기록 뒤 15초 안에 다른 호스트가 켜짐
//   replay   = 사건 시각 5초 안에 원인 기록이 없음(새 호스트가 지난 사건 기록을 다시 읽어 올린 중복)
//   사건 기록이 사건 시각을 덮지 못하면 판정하지 않는다(빈 값 반환)
const STALE_EVENT_MS = 120000;
const RELOAD_KO = { cut: '창 로드로 끊긴 실행', shutdown: '창이 닫히며 끝난 프로세스', replay: '창 로드 뒤 지난 기록을 다시 읽어 올린 중복' };
const failEnd = ev => (ev.type === 'step.end' && ev.status === 'FAIL') || (ev.type === 'proc.end' && ev.exit !== 0 && ev.exit != null && !ev.server);
const SRC_OF = { R1: failEnd, R2: failEnd, R7: ev => ev.type === 'claude.end' && ev.exit !== 0 && ev.exit != null && !ev.stoppedBy, R11: ev => ev.type === 'chain.end' };
function reloadCause(inc, ctx) {
  const alive = ctx.alive, self = ctx.selfPid, evs = ctx.events || [], acts = ctx.activations || [];
  const sig = String(inc.sig || '');
  if (inc.rule === 'R5') {
    if (sig.indexOf('R5|gone|') !== 0) return '';
    const owner = Number((inc.evidence && inc.evidence.owner) || (/주인 PID (\d+)/.exec(inc.detail || '') || [])[1] || 0);
    const t0 = Number((inc.evidence && inc.evidence.t0) || 0);
    if (!owner || owner === self || (alive(owner) && !(ctx.reused && t0 && ctx.reused(owner, t0)))) return ''; // 개선안 20261203100141_INC: 살아 있어도 t0 뒤에 생긴 프로세스(재사용)면 cut
    let last = 0; for (const e of evs) if (e.src === 'vm' && e.pid === owner && e.ms > last) last = e.ms;
    return last && last < inc.ms ? 'cut' : '';
  }
  const src = SRC_OF[inc.rule]; if (!src || (inc.rule === 'R2' && sig.indexOf('R2|') === 0)) return ''; // R2|R9 = 죽은 잠금 반복(대상 아님)
  let first = 0; for (const e of evs) if (e.ms && (!first || e.ms < first)) first = e.ms;
  if (!first || first > inc.ms) return '';
  const occ = T => {
    let s = null; for (const e of evs) if (e.src === 'vm' && e.ms >= T - 5000 && e.ms <= T + 1000 && src(e)) s = e;
    if (!s) return 'replay';
    if (s.pid === self || alive(s.pid)) return '';
    return acts.some(a => a.pid !== s.pid && a.ms - T >= -1000 && a.ms - T <= 15000) ? 'shutdown' : '';
  };
  const a = occ(inc.ms); if (!a) return '';
  return inc.lastMs && inc.lastMs !== inc.ms ? occ(inc.lastMs) : a;
}
function readLines(f) { const out = []; try { for (const ln of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { /* 깨진 줄 건너뜀 */ } } } catch { /* 파일 없음 = 빈 목록 */ } return out; }
/** 열림, 사용자 확인 필요, 30분 넘게 조치 중인 사건 중 창 다시 로드로 생긴 것을 알림(해결)으로 바꾼다. 반환 = 바꾼 사건 ID 목록 */
function reloadSweep() {
  const marked = [];
  try {
    if (LG().observing && LG().observing('reload')) return marked; // 2026-11-20 관찰 모드: 자동 해결하지 않음
    const lastAct = x => { const a = (x.actions || []).slice(-1)[0]; const t = a ? Date.parse(a.at) : NaN; return Number.isFinite(t) ? t : (x.lastMs || x.ms || 0); };
    const cand = list(400).filter(x => !x.reload && !x.notice && (x.status === 'open' || x.status === 'need-user' || (x.status === 'acting' && Date.now() - lastAct(x) > 30 * 60000)));
    if (!cand.length) return marked;
    const ctx = { selfPid: process.pid, alive: state.pidAlive, reused: state.ownerReused, events: orchEv ? orchEv.tail(8 * 1024 * 1024) : [], activations: require('./proc-registry').ledgerFiles(orchDir, 'activations').flatMap(readLines) };
    for (const inc of cand) { const c = reloadCause(inc, ctx); if (!c) continue; update(inc.id, { status: 'resolved', notice: true, reload: c, prevStatus: inc.status }, { by: 'VMO', what: `창 다시 로드로 생긴 사건(${RELOAD_KO[c]}). 사용자 확인 대상에서 뺌` }); LG().note({ kind: 'resolve', rule: 'reload', inc: inc.id, screen: inc.screen, premise: { key: 'causedByReload', sig: inc.sig, why: `창 다시 로드(${RELOAD_KO[c]})` }, undo: { how: 'reopen', status: inc.status === 'acting' ? 'open' : inc.status } }); marked.push(inc.id); }
  } catch (ex) { errlog.note('orch-watch', 'reloadSweep', ex); }
  return marked;
}

/** 사건 구독 fn(incident, isNew). 반환 = 해제 함수 */
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ── 2026-11-26 개선안 20261126164446_VISION: Source Backup push 실패 원인 분류와 다음 행동 ──
//   근거: 사건 20261123_112448_R1_ALL 이 원인 분류 없이 'push 실패 (exit 1)'만 보인 채 77시간 need-user 로 남음.
//   pushCause(text) = push 로그 글에서 원격 응답(HTTP 코드, 거부 사유 1줄)을 뽑아 종류와 다음 행동을 정함(로그에 있는 글만 씀)
const PUSH_KINDS = [
  { kind: 'rejected', re: /\[rejected\]|non-fast-forward|fetch first|Updates were rejected/i, ko: '원격에 로컬에 없는 커밋 있음(push 거부)', next: '원격 변경 받기(pull) 뒤 ⬆️ VM Source Backup 다시 실행' },
  { kind: 'auth', re: /Authentication failed|HTTP 40[13]\b|Permission denied|could not read Username|invalid credentials/i, ko: '인증 실패', next: 'Git 계정 인증(토큰) 확인 뒤 ⬆️ VM Source Backup 다시 실행' },
  { kind: 'size', re: /GH001|exceeds GitHub's file size limit|large files detected|HTTP 413\b|pack exceeds maximum allowed size/i, ko: '파일 크기 제한 초과', next: '큰 파일을 .gitignore 로 빼고 커밋 정리 뒤 ⬆️ VM Source Backup 다시 실행' },
  { kind: 'network', re: /Could not resolve host|Failed to connect|Connection timed out|Connection reset|SSL|unable to access/i, ko: '원격 연결 실패', next: '네트워크(VPN, 프록시) 확인 뒤 ⬆️ VM Source Backup 다시 실행' },
  { kind: 'server', re: /HTTP 5\d\d\b|returned error: 5\d\d|remote end hung up|unexpected disconnect/i, ko: '원격 서버 오류 응답', next: '원격 상태 확인 뒤 ⬆️ VM Source Backup 다시 실행' },
];
function pushCause(text) {
  const t = String(text || ''); const lines = t.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const hm = /HTTP (\d{3})\b/.exec(t) || /returned error: (\d{3})\b/.exec(t);
  const k = PUSH_KINDS.find(x => x.re.test(t)) || { kind: 'unknown', ko: '원인 미분류', next: 'push 로그 확인 뒤 ⬆️ VM Source Backup 다시 실행' };
  const reasonLine = lines.find(l => /^(error|fatal|remote|!)\b|\[rejected\]|HTTP \d{3}/i.test(l)) || lines[0] || '';
  return { kind: k.kind, cause: k.ko, http: hm ? Number(hm[1]) : null, reason: reasonLine.slice(0, 200), next: k.next };
}
const isPushInc = inc => !!inc && inc.rule === 'R1' && /Source Backup/i.test(String(inc.title || '')) && /push/i.test(String(inc.title || '') + String(inc.sig || ''));
/** 미push 커밋 수(git rev-list --count @{u}..HEAD). 측정 못 하면 null */
function unpushedCount(dir) {
  try { const r = require('./proc-registry').cp('orch-watch').spawnSync('git', ['rev-list', '--count', '@{u}..HEAD'], { cwd: dir || root, encoding: 'utf8', timeout: 8000, windowsHide: true });
    const n = parseInt(String(r.stdout || '').trim(), 10); return r.status === 0 && Number.isFinite(n) ? n : null; } catch { return null; }
}
/** push 실패 사건에 원인 분류를 붙여 저장(10분 안에 붙였으면 그대로). push 사건이 아니면 null */
function pushInfoOf(inc, o) {
  if (!isPushInc(inc)) return null;
  const now = Date.now(); const pi = inc.pushInfo;
  if (pi && !(o && o.force) && now - (pi.ms || 0) < 10 * 60000) return pi;
  let text = String(inc.detail || ''); const lf = inc.evidence && inc.evidence.log;
  if (lf) { try { const f = path.isAbsolute(lf) ? lf : path.join(root, lf); const s = fs.statSync(f); const fd = fs.openSync(f, 'r'); try { const n = Math.min(s.size, 64 * 1024); const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, s.size - n); text = `${b.toString('utf8')}\n${text}`; } finally { fs.closeSync(fd); } } catch { /* 로그 없음 = detail 만 */ } }
  const c = pushCause(text); const unp = (o && 'unpushed' in o) ? o.unpushed : unpushedCount();
  inc.pushInfo = Object.assign(c, { unpushed: unp, ms: now, at: orchEv ? orchEv.nowLocal(now) : new Date(now).toISOString() });
  if (inc.id && incDir) save(inc);
  return inc.pushInfo;
}
/** VMO 창 요약 맨 위 '사람 확인 필요' 줄 = need-user 사건마다 1줄 + 다음 행동 1줄(push 사건은 원인 분류 포함) */
function needUserTop(limit) {
  const nowMs = Date.now(); const hl = handledList(nowMs); return list(200).filter(x => x.status === 'need-user' && !x.notice && !x.reload && !x.userAsked && !(Number(x.snoozeUntil) > nowMs) && !handledOf(x, hl)) /* 2026-12-10 사용자가 처리한 같은 건, 유사 건은 줄에 올리지 않음 */ /* 2026-12-10 사용자 지시: 보류한 건은 1시간 동안 줄에서 뺌 */.slice(0, limit || 5).map(x => { // 2026-12-02 userAsked = 사용자가 조치를 지시함(대기 중이어도 줄에서 뺌)
    const pi = pushInfoOf(x);
    const line = pi ? `${x.title} · ${pi.cause}${pi.http ? ` HTTP ${pi.http}` : ''}${pi.reason ? ` · ${pi.reason}` : ''}${pi.unpushed != null ? ` · 미push 커밋 ${pi.unpushed}건` : ''}` : String(x.title || '');
    const lastAct = (x.actions || []).slice().reverse().find(a => /다음 행동|사용자 확인 필요/.test(String(a.what || '')));
    const nx = pi ? pi.next : (/다음 행동 '([^']+)'/.exec(String(lastAct && lastAct.what || '')) || [])[1] || (x.rec ? `권장안: ${x.rec}` : '') || '사건 탭에서 원인 확인 뒤 닫기 또는 다시 실행'; // 2026-12-04 사용자 지시 '사람 확인 경로에 권장안을 남기도록': 코드 조치 권장안(rec)
    return { id: x.id, rule: x.rule, at: x.at, line: line.slice(0, 300), next: nx, shownAt: x.shownAt || '', snoozeN: Number(x.snoozeN) || 0 };
  });
}
/** 사람 확인 줄이 VMO 창에 보인 시각을 사건에 기록(처음 1번만, 리스너 안 부름 = 화면 다시 그리기 반복 없음). U3 가 '알림' 여부를 나눔 */
function markShown(ids) {
  const out = []; for (const id of (Array.isArray(ids) ? ids : []).slice(0, 50)) { const inc = get(String(id)); if (!inc || inc.status !== 'need-user' || inc.shownAt) continue; inc.shownAt = orchEv ? orchEv.nowLocal() : new Date().toISOString(); inc.shownMs = Date.now(); save(inc); out.push(inc.id); }
  return out;
}

function init(p, opts) {
  if (started || !p || !p.root) return;
  started = true; initMs = Date.now(); root = p.root; orchDir = path.join(p.vibeDir || path.join(p.root, '.vibe'), 'orch'); incDir = path.join(orchDir, 'incidents');
  try { fs.mkdirSync(incDir, { recursive: true }); } catch { }
  serverSvc = (opts && opts.serverSvc) || null;
  errlog.init(p.vibeDir || path.join(p.root, '.vibe'));
  loadCfg(); state.init(p); state.on(onEvent);
  timer = setInterval(() => lag('VMO 감시 tick', tick), Math.max(5, cfg.tickSec) * 1000);
  if (!(opts && opts.noReloadSweep)) for (const d of [5000, 60000]) { const h = setTimeout(reloadSweep, d); if (h.unref) h.unref(); } // 이전 창이 닫히며 남긴 사건 정리
}
/* 개선안 20261217192806_INC: VMO 엔진 프로세스는 init 을 부르지 않아 incDir 이 빈 값이고 listAll() 이 0건이었음(S13 시험 운영 판정이 사건을 못 읽음).
   경로(root, orchDir, incDir)만 정함. 타이머, 상태 구독, started 는 바꾸지 않음. init 이 이미 돌았으면 아무것도 하지 않음 */
function setPaths(p) {
  if (started || !p || !p.root) return false;
  root = p.root; orchDir = path.join(p.vibeDir || path.join(p.root, '.vibe'), 'orch'); incDir = path.join(orchDir, 'incidents');
  return true;
}
function dispose() { if (timer) { clearInterval(timer); timer = null; } started = false; }

function health() { return { started, lastTickMs, initMs, tickSec: Math.max(5, cfg.tickSec) }; }

/** 2026-12-10 사용자 지시 '보류 시 1시간 이후에 다시 알림': 보류 시각이 지난 사람 확인 건의 snoozeUntil 을 지우고 기록을 남김 = 목록 갱신(listeners)으로 상단 줄에 다시 보임. 반환 = 깨운 건수 */
function wakeSnoozed(nowMs) { const t = nowMs || Date.now(); let n = 0; for (const x of list(200)) { if (x.status !== 'need-user' || !x.snoozeUntil || Number(x.snoozeUntil) > t) continue; try { const f = handledF(); if (f) writeJson(f, handledList(t).filter(h => !(h.kind === 'snooze' && h.id === x.id))); } catch (ex) { errlog.note('orch-watch', 'wakeSnoozed handled', ex); } /* 보류 처리 기록도 같이 지움 = 유사 건도 다시 보임 */ update(x.id, { snoozeUntil: 0, shownAt: '' }, { by: 'VMO', what: '보류 1시간 지남. 확인 필요 줄에 다시 알림' }); n++; } return n; }
module.exports = { simKey, noteHandled, handledList, handledOf, wakeSnoozed, _fe: fe, _feCpuCheck: feCpuCheck, _feStormArgs: feStormArgs, _noteSuspend: noteSuspend, _awakeSec: awakeSec, _stopWatch: stopWatch, _stoppedRuns: stoppedRuns, runStopped,reloadCause, reloadSweep, RELOAD_KO, STALE_EVENT_MS, markUserStop, userStopped, feCompileError, openFailCount, fileFacts, timeoutBurst, pushCause, pushInfoOf, needUserTop, markShown, init, setPaths, dispose, on, list, listAll, get, update, raise, tick, onEvent, health, TITLE, DEF };
