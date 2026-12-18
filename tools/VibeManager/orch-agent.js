// 2026-11-19 VMO P4: 에이전트 조치 — 감시기(orch-watch.js)가 만든 사건을 받아 조치한다.
//   ① 코드 조치(Claude 호출 없음): R9 죽은 잠금 삭제 · R6 서버 재기동 · R8 TCP 점유 프로세스 집계 · R7 Claude 종료 분류 안내
//   ② Claude 조치: R1·R2·R3·R4·R5·R10·R11 → claude CLI 를 따로 띄워 원인 확인·조치(정의 .claude/agents/vm-orchestra.md)
//        A 진단·단독 재실행 = 자동 · B tools/Harness·tools/E2E·tools/Docs 수정 = 자동 + 보고(수정 전 스냅샷, 되돌리기 가능)
//        C FE·BE·DB 객체·VM·룰 수정 = 개선안(.vibe/orch/proposals)만 · D 금지
//   한 번에 사건 1건. 같은 서명은 agentMaxAttempts 회까지만 조치하고 넘으면 '사용자 확인 필요'. 시간당 호출 수 상한 agentMaxPerHour.
//   허용 범위 밖 파일이 바뀌면 사건을 '사용자 확인 필요'로 올리고 바뀐 파일을 적는다(자동 되돌리기는 하지 않는다).
//   기준값: tools/Harness/harness.json orch 절(agentEnabled · agentMaxPerHour · agentTimeoutMin · agentMaxAttempts · agentRules · agentPermissionMode)
'use strict';
const cp = require('./proc-registry').cp('orch-agent');
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const watch = require('./orch-watch');
const state = require('./orch-state');
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { agentEnabled: true, agentMaxPerHour: 6, agentTimeoutMin: 30, agentMaxAttempts: 2, agentRules: ['R1', 'R2', 'R3', 'R4', 'R5', 'R10', 'R11', 'R13', 'R14'], agentPermissionMode: 'acceptEdits', snapKeepDays: 14, agentAllIncidents: true, incImmediate: true, incParMax: 1, applyTurnHoldSec: 120 }; // 2026-12-10 사용자 지시 '수행 중인 작업을 감시하면서 오류나 버그가 있으면 즉시 보완': incImmediate = BATCH JOB 뒤로 미루지 않고, 반영이 AI 자리를 잡은 동안에도 부하가 허용하면 같이 조치(incParMax 건까지)
// 2026-12-04 사용자 지시('VMO 사건 창 목록은 사용자 승인 없이 에이전트가 자동 진행 · 사용자 판단 최소화'): agentAllIncidents true = 모든 규칙(R12 포함)이 에이전트 담당. false = 종전 agentRules 만
const agentRuleOk = rule => cfg.agentAllIncidents !== false || (cfg.agentRules || []).includes(rule);
const ALLOWED_TOOLS = 'Skill,Read,Edit,Write,Glob,Grep,Bash(node *),Bash(python *),Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(git status*),Bash(git diff*),Bash(git log*),Bash(netstat *),Bash(tasklist *)';
// 2026-12-08 VMO 호출 --tools 에 늘 넣을 도구. 13:52 실측 지난 7일 VMO 세션 1,286개가 ALLOWED_TOOLS 밖에서 부른 도구(프로젝트 settings 허용으로 씀)
const LEAN_USED = ['PowerShell', 'ToolSearch', 'TaskStop', 'Monitor'];
function leanTools(allowed, extra) {
  const pick = s => String(s || '').split(/[,\s]+(?![^(]*\))/).map(x => x.replace(/\(.*$/, '').trim()).filter(x => /^[A-Za-z]+$/.test(x));
  return [...new Set(pick(allowed).concat(LEAN_USED, pick(extra)))];
}
const WRITE_ROOTS = ['tools/Harness/', 'tools/E2E/', 'tools/Docs/'];            // B 등급 수정 대상(스냅샷·되돌리기)
const NOTE_ROOTS = ['Doc/verify/', '.vibe/'];                                    // 기록만 허용(결함 유형 문서 · 실행 기록)
// 개선안 20261217230706_SELF: legacy-in-repo = 위 목록 그대로, 그 밖 = project.json paths.tools, paths.doc 접두(orch-selfcheck.js projRoots)
function projRootsOf(list) { try { return require('./orch-selfcheck').projRoots(list, P().root); } catch { return list; } }
const SNAP_EXT = /\.(py|js|ts|json|csv|md|cmd|ps1|sql|txt)$/i;

let getPaths = null, serverSvc = null, loadQuick = null, started = false;
let cfg = Object.assign({}, DEF);
const queue = []; let busy = false; let current = null;            // current = { id, child, t0 }
let disposed = false;                                               // 개선안 20261130215843_VISION: 창이 닫히는 중 = drain 이 새 사건을 꺼내지 않음
const runTimes = [];                                                // 최근 Claude 호출 시각
const listeners = new Set();                                        // fn({type:'agent', kind, ...})
const feed = [];                                                    // 에이전트 탭 보관(최근 400)
let chatSession = '';

const two = n => String(n).padStart(2, '0');
const stampFile = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`; };
const nowLocal = () => (orchEv ? orchEv.nowLocal() : new Date().toISOString());
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, JSON.stringify(v, null, 2), 'utf8'); /* 2026-11-27 쓰기 일시 실패 재시도(fs-retry.js · vm_errors 10:46:31 agent_queue.json UNKNOWN) */ return true; } catch (e) { errlog.note('orch-agent', 'writeJson', e); return false; } };
function replaceFile(tmp, f) { for (let i = 0; i < 3; i++) { try { fs.renameSync(tmp, f); return; } catch (e) { if (i === 2 || !/EPERM|EBUSY|EACCES/.test(e.code || '')) { fs.copyFileSync(tmp, f); try { fs.unlinkSync(tmp); } catch { } return; } const t = Date.now() + 40 * (i + 1); while (Date.now() < t) { /* 짧게 기다림 */ } } } } // orch-selfcheck.js replaceFile 과 같은 처리: rename 이 EPERM, EBUSY, EACCES 면 재시도 뒤 복사(2026-11-19 21:27 실측)
const P = () => getPaths();
const orchDir = () => path.join(P().vibeDir, 'orch');
const LG = () => { try { const l = require('./orch-ledger'); if (!l.ready()) l.init({ paths: () => P() }); return l; } catch (e) { return { note() { return ''; }, observing() { return false; }, tick() { return {}; }, stats() { return { byRule: {}, falses: [], observe: {}, total: 0, overdue: 0 }; } }; } }; // 2026-11-20 개입 장부(orch-ledger.js)
function loadCfg() { const h = require('./vibe-ctx').readHarnessOf(P()); cfg = Object.assign({}, DEF, (h && h.orch) || {}); return cfg; }
// 2026-11-24 사용자 지시: AI 주간 한도가 harness.json orch.aiWeeklyStopPct(기본 100, 2026-11-26 R253 = 다 쓴 때만)% 이상이면 VMO 자가진단과 보완(자동 AI 호출)을 멈춤.
//   작업 모니터링(감시, 사건 기록, 알림, 상황판)은 계속. 사용자가 직접 시킨 일(VMO 직접 지시, 사람 승인, 사건 탭 에이전트 단추)은 진행.
//   한도 값 = claude-usage.js(최근 AI 실행 기록의 rate_limit_event seven_day). 재설정 시각이 지나면 멈춤 풀림
function aiLimit(o) {
  // 2026-12-07 사용자 지시 '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록': 검사 본문을 ai-gate.js 로 옮겨 VMU, VMA, Copilot 호출과 같은 기준을 씀
  //   (주간 orch.aiWeeklyStopPct 키 없음 = 100, 5시간 orch.aiSessionStopPct 키 없음 = 주간 값, PC 메모리 부족 hold 포함)
  let p = {}; try { p = P() || {}; } catch { p = {}; } // 시작 전(getPaths 없음)에도 메모리 hold 판정은 함
  // 2026-12-17 사용자 지시 'BATCH JOB 의 경우에는 부하 기준을 낮춰서 진행될 수 있도록. 메모리 기준의 부하는 적용되지 않도록': 진행 중인 BATCH JOB 항목(o.batch 또는 목록에 든 안 id)이면 PC 메모리 부족 멈춤을 보지 않음.
  //   AI 주간, 5시간 한도는 그대로. 끄기 = harness.json orch.batchMemHold true(종전처럼 메모리 부족이면 BATCH JOB 도 멈춤)
  return require('./ai-gate').check(p, { noMem: batchNoMem(o) });
}
function inBatch(id) { try { const st = require('./orch-batch').state(); if (!st || st.phase !== 'run') return false; const pid = String(id || '').replace(/^prop_/, ''); return !!pid && (st.order || []).map(String).includes(pid); } catch { return false; } }
function batchNoMem(o) { o = o || {}; let c = {}; try { c = loadCfg(); } catch { c = {}; } if (c.batchMemHold === true) return false; return !!(o.batch || (o.id && inBatch(o.id))); }
let limitKey = '';
function limitNote(L, what) { const k = `${L.pct}|${what}`; if (limitKey === k) return; limitKey = k; say('note', { text: `${L.why}. ${what} 멈춤(작업 모니터링은 계속)` }); evt('ai.limit', { pct: L.pct, lim: L.lim, what }); }
function evt(type, data) { try { if (orchEv) { orchEv.init(P().vibeDir); orchEv.emit(type, data); } } catch { } }
// 개선안 20261210125021_VISION 단계 1: AI 자리 점유 장부. 자리를 잡고 놓을 때마다 ai.slot 이벤트(state take 또는 free, owner, kind, 놓을 때 ms_run)를 남김.
//   kind = apply(개선안 반영 prop_*) · incident(사건 조치) · ask(에이전트 대화) · other(withLock 의 다른 일). U3(orch-usercheck.js slotIdle)가 자리 빈 시간과 점유 주체를 이 기록으로 셈
const slotKind = id => { const s = String(id || ''); return /^prop_/.test(s) ? 'apply' : s === '대화' ? 'ask' : /^\d{8}_\d{6}_R\d+/.test(s) ? 'incident' : 'other'; };
function slotEv(state, cur) { if (!cur) return; const d = { state, owner: String(cur.id || '').slice(0, 80), kind: slotKind(cur.id) }; if (state === 'free') d.ms_run = Date.now() - (Number(cur.t0) || Date.now()); evt('ai.slot', d); }
function say(kind, o) { const m = Object.assign({ type: 'agent', kind, at: nowLocal() }, o || {}); feed.push(m); if (feed.length > 400) feed.shift(); for (const fn of listeners) { try { fn(m); } catch (ex) { errlog.note('orch-agent', 'listener', ex); } } }
const act = (id, patch, what, extra) => { if (patch && patch.status === 'acting') clearWait(id); return watch.update(id, patch, Object.assign({ by: 'VMO', what }, extra || {})); };
// 개선안 20261204030245_SELF: drain 이 사건을 남길 때(BATCH JOB 양보, AI 자리 대기, AI 한도) 사유 waitWhy 와 처음 기다린 시각 waitAt 을 사건 파일에 적음.
//   사유가 바뀔 때만 다시 적고 actions 는 늘리지 않음. 조치가 시작되면 지움. U3(orch-usercheck vmoCadence)가 이 값으로 '사유 있는 대기'와 '조치 없음'을 나눔
function markWait(id, why) { try { const inc = watch.get(id); if (!inc || inc.status !== 'open' || !why || inc.waitWhy === String(why).slice(0, 200)) return; watch.update(id, { waitWhy: String(why).slice(0, 200), waitAt: inc.waitAt || nowLocal() }); } catch (ex) { errlog.note('orch-agent', 'markWait', ex); } }
function clearWait(id) { try { const inc = watch.get(id); if (inc && (inc.waitWhy || inc.waitAt)) watch.update(id, { waitWhy: '', waitAt: '' }); } catch (ex) { errlog.note('orch-agent', 'clearWait', ex); } }
function markQueuedWait(why) { for (const j of queue) gateWait(j, incGate(j, { mode: 'drain', slotWhy: why })); }
// 2026-12-04 사용자 지시 '사람 확인 경로에 권장안을 남기도록': 코드 조치가 사람 확인으로 넘길 때 권장안(rec)을 사건에 남김. autoNeedUser 가 금지 목록 밖이면 그 권장안으로 1회 자동 진행
//   종전 = 안내 문구만 남겨 개선안도 다음 행동도 없는 사건이 사람 확인에 계속 남음(20261204_111002_R7_ALL)
const REC_PFX = '권장안 자동 진행(';
function needUser(id, patch, what, rec, extra) { const r = String(rec || '').trim(); act(id, Object.assign({ status: 'need-user', rec: r }, patch || {}), r ? `${what}. 권장안: ${r}` : what, extra); setTimeout(autoNeedUser, 100); }

// ── 스냅샷(수정 전 사본) · 변경 감지 · 되돌리기 ──
function walk(rootDir, rel, out) {
  let ents = []; try { ents = fs.readdirSync(path.join(rootDir, rel), { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    const r = rel + e.name;
    if (e.isDirectory()) { if (/^(node_modules|__pycache__|\.git|dist|test-results|playwright-report)$/.test(e.name)) continue; walk(rootDir, r + '/', out); }
    else if (SNAP_EXT.test(e.name) && !/\.bak_/.test(e.name)) { try { const st = fs.statSync(path.join(rootDir, r)); if (st.size <= 3 * 1024 * 1024) out[r] = `${st.mtimeMs}|${st.size}`; } catch { } }
  }
  return out;
}
// 개선안 20261213170850_SELF(R584): 사건 조치 앞뒤 변경 파일 점검(git status, 상한 120초)을 gitDirtyAsync 로 돌려 확장 메인 스레드를 막지 않음.
//   snapshot, diffAfter 는 async. 호출부(조치 실행)는 before.json 기록이 끝난 뒤 Claude 를 시작함. git 실패 = null 은 그대로
async function snapshot(incId) {
  const root = P().root; const dir = path.join(orchDir(), 'snap', incId); const map = {};
  for (const wr of projRootsOf(WRITE_ROOTS)) walk(root, wr, map);
  for (const rel of Object.keys(map)) { try { const to = path.join(dir, 'files', rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(root, rel), to); } catch { } }
  const git = await gitDirtyAsync();
  writeJson(path.join(dir, 'before.json'), { at: nowLocal(), files: map, git });
  return { dir, map };
}
// 개선안 20261212192216_VISION: 변경 파일 61,196개(12-10 before.json)마다 P().root 와 statSync 를 메인 스레드에서 이어 부름(cpuprofile gitDirty 아래 표본 2,573개).
//   경로는 함수 시작 때 1번만 계산. gitDirtyAsync = git status 비동기 실행, 파일 조회는 GIT_STAT_CHUNK 개마다 setImmediate 로 쉼. 반환 값은 gitDirty 와 같음
const GIT_ARGS = ['status', '--porcelain', '-uall'];
const GIT_OPT = root => ({ cwd: root, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
const GIT_STAT_CHUNK = 500;
function gitDirtyNames(o) { const out = []; for (const ln of String(o).split(/\r?\n/)) { if (!ln.trim()) continue; let f = ln.slice(3).trim(); if (f.includes(' -> ')) f = f.split(' -> ').pop(); f = f.replace(/^"|"$/g, ''); out.push(f); } return out; }
const mtimeOf = (root, f) => { try { return fs.statSync(path.join(root, f)).mtimeMs; } catch { return 0; } };
function gitDirty() { // 경로 → 수정 시각(작업본에 변경이 있는 파일). 실패하면 null(범위 밖 변경 감지 불가로 기록)
  try {
    const root = P().root; const o = cp.execFileSync('git', GIT_ARGS, GIT_OPT(root));
    const m = {}; for (const f of gitDirtyNames(o)) m[f] = mtimeOf(root, f);
    return m;
  } catch { return null; }
}
async function gitDirtyAsync() { // gitDirty 와 같은 값을 메인 스레드를 오래 잡지 않고 만듦
  try {
    const root = P().root;
    const o = await new Promise((res, rej) => { cp.execFile('git', GIT_ARGS, GIT_OPT(root), (err, out) => (err ? rej(err) : res(out))); });
    const names = gitDirtyNames(o); const m = {};
    for (let i = 0; i < names.length; i++) { if (i && i % GIT_STAT_CHUNK === 0) await new Promise(r => setImmediate(r)); m[names[i]] = mtimeOf(root, names[i]); }
    return m;
  } catch { return null; }
}
async function diffAfter(snap) {
  const root = P().root; const WR = projRootsOf(WRITE_ROOTS), NR = projRootsOf(NOTE_ROOTS); const now = {}; for (const wr of WR) walk(root, wr, now);
  const changed = [], created = [], deleted = [];
  for (const rel of Object.keys(now)) { if (!(rel in snap.map)) created.push(rel); else if (now[rel] !== snap.map[rel]) changed.push(rel); }
  for (const rel of Object.keys(snap.map)) if (!(rel in now)) deleted.push(rel);
  const before = readJson(path.join(snap.dir, 'before.json'), {}).git; const after = await gitDirtyAsync(); let outside = null;
  if (before && after) {
    outside = [];
    for (const f of Object.keys(after)) {
      const moved = !(f in before) || before[f] !== after[f]; if (!moved) continue;
      const g = f.replace(/\\/g, '/');
      if (WR.some(r => g.startsWith(r)) || NR.some(r => g.startsWith(r)) || /\.bak_/.test(g)) continue;
      outside.push(g);
    }
  }
  const res = { at: nowLocal(), changed, created, deleted, outside };
  writeJson(path.join(snap.dir, 'after.json'), res);
  return res;
}
// ── 범위 밖 변경의 주인 판정(개선안 20261130153320_INC) ──
// 화면 ID 가 경로에 있어도 빼지 않는 곳. 개선안 20261202111247_SELF(R334): FE, BE 폴더 = 그 프로젝트 vibe/project.json paths.fe, paths.be(없으면 nscm-fe, nscm-be). .claude, tools/VibeManager = 공통 고정
const KEEP_COMMON = ['.claude', 'tools/VibeManager'];
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const KEEP_CACHE = new Map();
function keepMineRe(root) {
  const k = String(root || ''); if (KEEP_CACHE.has(k)) return KEEP_CACHE.get(k);
  let pp = {}; try { const pj = root ? require('./vibe-ctx').loadProject(root) : null; if (pj && !pj.error && pj.data && pj.data.paths && typeof pj.data.paths === 'object') pp = pj.data.paths; } catch { pp = {}; }
  const dir = (v, d) => String((typeof v === 'string' && v.trim()) || d).replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
  const re = new RegExp(`^(${[dir(pp.fe, 'nscm-fe'), dir(pp.be, 'nscm-be'), ...KEEP_COMMON].map(reEsc).join('|')})/`, 'i');
  KEEP_CACHE.set(k, re); return re;
}
const SCREEN_ID = /^[A-Z]{2,5}\d{3,4}[A-Z]?(_\d{1,2})?$/;
const slash = s => String(s || '').replace(/\\/g, '/');
/** 경로에 그 화면 ID 가 있는가. DMF0043 은 DMF0043_02 경로와 맞지 않고 DMF0014_이름.xlsx 와 맞음 */
function hasScreen(p, id) { return new RegExp(`(^|[^A-Z0-9])${id}(?![A-Z0-9])(?!_\\d{1,2}(?![A-Z0-9]))`).test(slash(p).toUpperCase()); }
/** 조치 구간(t0~t1)에 돌던 다른 화면의 체인 [{ screen, chain, from, to }]. 끝 기록이 없으면 기록한 프로세스가 살아 있을 때만 셈. evs = 시험용 사건 목록, withOwn = 자기 화면 체인도 셈(개선안 20261201231052_INC) */
function otherChains(screen, t0, t1, evs, withOwn) {
  const own = String(screen || '').toUpperCase(); const open = new Map(), all = [];
  try {
    if (!evs) { if (!orchEv) return []; orchEv.init(P().vibeDir); evs = orchEv.tail(20 * 1024 * 1024); }
    for (const e of evs) {
      if (!e || !/^(chain\.start|step\.start|chain\.end)$/.test(e.type) || (e.type !== 'chain.end' && !(e.ms <= t1))) continue;
      const id = String(e.screen || '').toUpperCase(); if (!SCREEN_ID.test(id) || (id === own && !withOwn)) continue;
      const key = `${id}|${e.runId || e.wb || ''}`; const cur = open.get(key);
      if (e.type === 'chain.end') { if (cur) { cur.to = e.ms; open.delete(key); } continue; }
      if (cur) cur.pid = e.pid; else { const c = { screen: id, chain: String(e.chain || e.chainLabel || '실행'), from: e.ms, to: 0, pid: e.pid }; open.set(key, c); all.push(c); }
    }
  } catch (ex) { errlog.note('orch-agent', 'otherChains', ex); return []; }
  return all.filter(c => (c.to ? c.to >= t0 : state.pidAlive(Number(c.pid))));
}
// 개선안 20261212211926_SELF: 조치 구간에 겹친 VMA, VMU 대화와 작업 이력 수집(orch-history.js)이 바꾼 파일을 에이전트 범위 밖 변경에서 나눔
const HIST_MD = 'tools/vibemanager/worklog.md';
/** 조치 구간(t0~t1)과 겹친 VMA, VMU 대화 [{ screen: 'VMA2', chain: '대화', from, to, log }]. claude.end 기록(실행 로그 경로, ms_run)으로 찾음. 에이전트 자신과 반영(source orch)은 뺌 */
function otherTalks(t0, t1, evs) {
  try {
    if (!evs) { if (!orchEv) return []; orchEv.init(P().vibeDir); evs = orchEv.tail(20 * 1024 * 1024); }
    return evs.filter(e => e && e.type === 'claude.end' && e.source !== 'orch' && Number(e.wb) > 0 && e.log && e.ms >= t0 && e.ms - (Number(e.ms_run) || 0) <= t1)
      .map(e => ({ screen: `${e.win === 'vma' ? 'VMA' : 'VMU'}${e.wb}`, chain: '대화', from: e.ms - (Number(e.ms_run) || 0), to: e.ms, log: String(e.log) }));
  } catch (ex) { errlog.note('orch-agent', 'otherTalks', ex); return []; }
}
/** 조치 구간과 겹친 작업 이력 수집(history.collect, 끝 시각 ms, 걸린 시간 sec)이 있는가 */
function historyRan(t0, t1, evs) {
  try {
    if (!evs) { if (!orchEv) return false; orchEv.init(P().vibeDir); evs = orchEv.tail(20 * 1024 * 1024); }
    return evs.some(e => e && e.type === 'history.collect' && e.ms >= t0 && e.ms - (Number(e.sec) || 0) * 1000 <= t1);
  } catch (ex) { errlog.note('orch-agent', 'historyRan', ex); return false; }
}
/** 명령 글에 그 파일의 폴더와 나머지 경로가 있는가. 이름만 같은 다른 폴더 파일(nscm-fe/CHANGELOG.md)을 거름 */
function namesPath(cmd, rel) {
  const c = slash(cmd).toLowerCase(), p = rel.toLowerCase().split('/');
  return p.some((_, k) => c.includes(p.slice(k).join('/')) && (!k || c.includes(p.slice(0, k).join('/'))));
}
/** 대화의 실행 로그에서 그 파일을 쓴 기록(수정 도구 경로, 셸 쓰기 명령)이 있는 첫 대화. 로그를 못 읽으면 없음 */
function talkWrote(talks, rel, root, cache) {
  const undo = require('./orch-undo'), low = rel.toLowerCase();
  return (talks || []).find(t => {
    if (!cache.has(t.log)) cache.set(t.log, undo.readOps(root, t.log)); const ops = cache.get(t.log);
    return ops.ok && (ops.ops.some(x => slash(x.file).toLowerCase() === low) || ops.shells.some(c => undo.shellWritesFile(c, rel) && namesPath(c, rel)));
  }) || null;
}
// 개선안 20261201231052_INC: 체인과 E2E 가 쓰는 실행 기록 파일(workbench.js 체인 기록, tools/E2E/lib/langacct.ts 계정 기록)
const RUN_ACCT = /^Doc\/e2e\/_run\.acct\.\d+\.json$/i, RUN_FULL = /^Doc\/gen\/([^/]+)\/FULLRUN\.md$/i;
const TEST_RUN = /\b(python3?|py|node|npx)(\.exe)?\s[^\n]*(run_verify|checklist_run|row_run|e2e_suite|eg_chain|playwright\s+test)/i;
// 개선안 20261214133642_INC: tools/Docs/doc_style.py 가 검사할 때마다 새로 쓰는 문장 검사 보고
const STYLE_REPORT = /^Doc\/_doc_style\/[^/]+\.style\.csv$/;
/** 문장 검사 보고(STYLE_REPORT)는 수정 도구로 쓴 것만 mine, 나머지는 명령 글에 이름이 있어도 report.
 *  범위 밖 변경을 파일 단위로 나눔. 수정 도구 경로와 명령 글에 없고, 경로에 다른 화면 체인의 ID 가 있는 파일만 others.
 *  runChains(자기 화면 포함 조치 구간 체인)가 1개 이상이고 명령에 시험 실행이 없으면 _run.acct.<숫자>.json, 자기 화면 체인의 FULLRUN.md 는 runlog. 나머지는 mine(사용자 확인).
 *  talks(otherTalks)의 실행 로그에 쓴 기록이 있는 파일은 화면 ID 가 없어도 others. history(historyRan)가 참이면 tools/VibeManager/WORKLOG.md 1개는 runlog. 에이전트가 건드린 파일은 둘 다 mine */
function judgeOutside(o) {
  const root = slash(o.root).toLowerCase().replace(/\/+$/, '') + '/'; const writes = (o.writes || []).map(w => slash(w).toLowerCase()).map(w => (w.startsWith(root) ? w.slice(root.length) : w));
  const cmds = (o.cmds || []).join('\n').toLowerCase(); const own = String(o.screen || '').toUpperCase(); const mine = [], runlog = [], report = [], by = new Map(); const KEEP_MINE = keepMineRe(o.root);
  const run = o.runChains || o.chains || []; const runOk = run.length > 0 && !TEST_RUN.test(cmds); const ownRun = !!own && run.some(x => x.screen === own);
  const isRunLog = g => { if (!runOk || KEEP_MINE.test(g)) return false; if (RUN_ACCT.test(g)) return true; const m = RUN_FULL.exec(g); return !!m && ownRun && m[1].toUpperCase() === own; };
  const logs = new Map();
  for (const f of o.outside || []) {
    const g = slash(f), low = g.toLowerCase(), base = low.split('/').pop();
    const written = writes.some(w => w === low || w.endsWith('/' + low) || low.endsWith('/' + w.replace(/^\.\//, '')) || w.replace(/^\.\//, '') === low);
    if (!written && STYLE_REPORT.test(g)) { report.push(g); continue; }
    const touched = !base || written || cmds.includes(base);
    if (!touched && (isRunLog(g) || (o.history && low === HIST_MD))) { runlog.push(g); continue; }
    const c = touched ? null : talkWrote(o.talks, g, o.root, logs) || (KEEP_MINE.test(g) || (own && hasScreen(g, own)) ? null : (o.chains || []).find(x => hasScreen(g, x.screen)));
    if (!c) { mine.push(g); continue; }
    const k = `${c.screen} ${c.chain}`; if (!by.has(k)) by.set(k, { screen: c.screen, chain: c.chain, files: [] }); by.get(k).files.push(g);
  }
  return { mine, others: [...by.values()], runlog, report };
}
/** 사건 조치에서 바뀐 tools/Harness·tools/E2E·tools/Docs 파일을 조치 전 사본으로 되돌린다 */
function revert(incId) {
  const dir = path.join(orchDir(), 'snap', incId); const af = readJson(path.join(dir, 'after.json'), null);
  if (!af) return { ok: false, why: '스냅샷 없음' };
  const root = P().root; const done = [], fail = [];
  // 2026-11-20: 바뀐 파일은 AI 가 한 편집만 거꾸로 적용(조치 뒤 다른 쪽 편집 유지). 안 되면 사본으로 덮고 덮기 전 파일을 .bak_prerestore_ 로 남김(orch-undo.js)
  const undo = require('./orch-undo'); const info = af.log ? undo.readOps(root, af.log) : { ok: false, why: '실행 기록 경로 없음' }; const notes = [];
  for (const rel of af.changed) { const r = undo.restoreFile({ root, rel, snapFile: path.join(dir, 'files', rel), info }); if (r.how === 'fail') fail.push(`${rel}: ${r.why}`); else { done.push(rel); if (r.how !== 'same') notes.push(`${rel.split('/').pop()} ${r.why}`); } }
  for (const rel of af.deleted) { try { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.copyFileSync(path.join(dir, 'files', rel), path.join(root, rel)); done.push(rel); } catch (e) { fail.push(`${rel}: ${e.message}`); } }
  for (const rel of af.created) { try { fs.unlinkSync(path.join(root, rel)); done.push(`${rel}(삭제)`); } catch (e) { fail.push(`${rel}: ${e.message}`); } }
  needUser(incId, { reverted: true }, `되돌리기. ${done.length}개 파일 복원${notes.length ? `(${notes.join(' / ').slice(0, 500)})` : ''}${fail.length ? ` · 실패 ${fail.length}개` : ''}`, fail.length ? `복원 실패 파일 ${fail.length}개를 스냅샷(.vibe/orch/snap/${incId})에서 다시 복원하고 반영 전과 같은지 확인. 되돌린 조치는 다시 하지 않음` : '되돌린 조치와 다른 방법으로 원인을 다시 진단. 되돌린 파일을 같은 내용으로 다시 고치지 않음', { files: done, fail });
  say('note', { text: `되돌리기 ${incId}: ${done.length}개 파일 복원${fail.length ? ` · 실패 ${fail.join(' / ')}` : ''}` });
  return { ok: !fail.length, done, fail };
}
function pruneSnaps() {
  try { const d = path.join(orchDir(), 'snap'); const cut = Date.now() - cfg.snapKeepDays * 86400000;
    for (const n of fs.readdirSync(d)) { const f = path.join(d, n); try { if (fs.statSync(f).mtimeMs < cut) fs.rmSync(f, { recursive: true, force: true }); } catch { } } } catch { }
}

// 죽은 잠금 삭제(주인 PID 가 없을 때만). 반환 = 한 일(없으면 '')
function removeDeadLock(dl) {
  try { const f = path.join(P().root, dl.file); const j = readJson(f, null); if (!j) return ''; if (state.pidAlive(Number(j.pid))) return ''; fs.unlinkSync(f); LG().note({ kind: 'lockdel', rule: 'R2', target: dl.file, premise: { key: 'lockOwnerDead', lockPid: Number(j.pid) } }); return `죽은 잠금 삭제: ${dl.file} (PID ${j.pid} 없음 재확인)`; } catch { return ''; }
}
// ── 코드 조치 ──
async function codeAction(inc) {
  const p = P();
  if (inc.rule === 'R9') {
    const rel = (inc.evidence && inc.evidence.file) || ''; const f = path.join(p.root, rel); const j = readJson(f, null);
    if (!j) { act(inc.id, { status: 'resolved' }, `잠금 파일이 이미 없음: ${rel}`); return true; }
    if (state.pidAlive(Number(j.pid))) { act(inc.id, { status: 'closed' }, `잠금 주인 PID ${j.pid} 가 살아 있음. 삭제하지 않음`); return true; }
    try { fs.unlinkSync(f); LG().note({ kind: 'lockdel', rule: 'R9', inc: inc.id, screen: inc.screen, target: rel, premise: { key: 'lockOwnerDead', lockPid: Number(j.pid) } }); act(inc.id, { status: 'resolved' }, `죽은 잠금 삭제: ${rel} (PID ${j.pid} 없음 재확인)`, { grade: 'A' }); } catch (e) { needUser(inc.id, null, `잠금 삭제 실패: ${e.message}`, `잠금 파일 ${rel} 을 연 프로세스를 확인하고 주인 PID ${j.pid} 가 없으면 다시 삭제`); }
    return true;
  }
  if (inc.rule === 'R6') {
    const port = Number(inc.evidence && inc.evidence.port); if (!serverSvc || !port) { needUser(inc.id, null, '서버 서비스 없음. 조치 못 함', `포트 ${port || '미확인'} 서버를 quick.json 기동 항목으로 다시 기동하고 응답 확인`); return true; }
    const guard = readJson(path.join(p.e2eOutDir || path.join(p.root, 'Doc/e2e'), `_server_${port}.lock`), null); // 2026-12-18 개선안 20261217230704_SELF: e2e 폴더 = 프로젝트 e2eOutDir, 없으면 NSCM 종전 폴더
    if (guard && state.pidAlive(Number(guard.pid))) { act(inc.id, { status: 'open' }, `server_guard.py(PID ${guard.pid})가 포트 ${port} 를 처리 중. 기다림`); return true; }
    await serverSvc.pollOnce(); const st = serverSvc.stateList().find(x => x.port === port);
    if (st && st.state === 'up') { act(inc.id, { status: 'resolved' }, `포트 ${port} 응답 회복 확인. 조치 없음`); return true; }
    const items = (loadQuick ? loadQuick() : []); const startIt = items.find(x => x.kind === 'terminal' && Number(x.port) === port); const stopIt = items.find(x => x.kind === 'server-stop' && Number(x.port) === port);
    if (!startIt) { needUser(inc.id, null, `포트 ${port} 기동 항목이 quick.json 에 없음`, `포트 ${port} 기동 항목을 quick.json 에 넣는 개선안을 올리고 서버 다시 기동`); return true; }
    const name = startIt.name || startIt.label; const cwd = String(startIt.cwd || '').replace(/\$\{(\w+)\}/g, (m, k) => (p[k] != null && typeof p[k] !== 'object' ? String(p[k]) : m)); // 개선안 20261218005519_SELF: paths 키 전체 치환
    act(inc.id, { status: 'acting' }, `서버 재기동 시작. ${name} (현재 ${st ? st.state : '미측정'})`, { grade: 'A' });
    say('note', { text: `서버 재기동: ${name} 포트 ${port}` });
    if (st && st.state === 'listen') { const sr = await serverSvc.stop(p, stopIt || { port, expectProc: startIt.expectProc }, name); if (!sr || !sr.ok) { needUser(inc.id, null, `종료 실패(${sr ? sr.why || '포트 점유 남음' : '오류'}). 재기동 중단`, `포트 ${port} 점유 프로세스 이름 확인 뒤 서버 프로세스만 종료하고 1회 다시 기동(VPN, 보안 프로세스 종료 금지)`); return true; } }
    const r = await serverSvc.start(p, startIt, cwd, name);
    LG().note({ kind: 'server', rule: 'R6', inc: inc.id, target: `${name} ${port}`, premise: { key: 'serverDown', port } });
    if (r && r.ok) act(inc.id, { status: 'resolved' }, `서버 재기동 완료. ${name} ${r.sec}s`, { grade: 'A' });
    else needUser(inc.id, null, `서버 재기동 실패. ${r ? r.msg : '오류'}`, `${name} 기동 로그에서 실패 원인 확인 뒤 1회 다시 기동. 원인이 VM 코드면 개선안으로 올림`, { grade: 'A' });
    return true;
  }
  if (inc.rule === 'R8') {
    let top = '미측정';
    try {
      const o = cp.execSync('netstat -ano -p tcp', { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 64 * 1024 * 1024 }); const cnt = {};
      for (const ln of o.split(/\r?\n/)) { const m = /^\s*TCP\s+\S+\s+\S+\s+\S+\s+(\d+)\s*$/.exec(ln); if (m) cnt[m[1]] = (cnt[m[1]] || 0) + 1; }
      const rows = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5);
      top = rows.map(([pid, n]) => { let nm = ''; try { nm = (cp.execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, { encoding: 'utf8', windowsHide: true, timeout: 8000 }).split(',')[0] || '').replace(/"/g, '').trim(); } catch { } return `${nm || 'PID'}(${pid}) ${n}`; }).join(' · ');
    } catch (ex) { errlog.note('orch-agent', 'tcpTop', ex); }
    needUser(inc.id, null, `TCP 연결 수 상위 프로세스: ${top}`, '상위 프로세스 중 VM 이 띄운 작업 프로세스(E2E 브라우저, 남은 node, python)만 정리하고 TCP 연결 수 다시 측정. VPN, 보안 프로세스(F5FltSrv 등)와 사용자 프로그램은 종료하지 않음', { grade: 'A' });
    return true;
  }
  if (inc.rule === 'R7') {
    const cls = (inc.evidence && inc.evidence.cls) || '';
    const how = cls === '세션 이어받기 실패' ? 'VMU 체인이 새 세션으로 1회 다시 보냄(재시도 결과는 그 창 Console 확인)' : cls === '로그인 만료' ? '터미널에서 claude 를 실행해 다시 로그인' : cls === 'CLI 경로' ? '설정 vibeManager.claudeCommand 확인' : cls === '네트워크' ? 'VPN·프록시·PC 부하 확인 뒤 다시 실행' : `stderr 와 로그(${(inc.evidence && inc.evidence.log) || '-'}) 확인`;
    if (cls === '세션 이어받기 실패') act(inc.id, { status: 'resolved' }, `Claude 종료 분류 ${cls}. ${how}`, { grade: 'A' });
    else needUser(inc.id, null, `Claude 종료 분류 ${cls || '미분류'}. ${how}`, (cls === '로그인 만료' ? '로그인 자동 처리(claude-login.js) 뒤 ' : '') + `끊긴 작업(${(inc.evidence && inc.evidence.label) || inc.title || '-'})을 새 세션으로 1회 다시 실행. 다른 개선안이 이미 끝낸 작업이면 다시 실행하지 않고 그 근거를 적어 해결 처리`, { grade: 'A' });
    if (cls === '세션 이어받기 실패') LG().note({ kind: 'resolve', rule: 'R7', inc: inc.id, screen: inc.screen, premise: { key: 'retryHandlesIt', sig: inc.sig, why: '새 세션 재시도로 풀림' }, undo: { how: 'reopen', status: 'open' } });
    return true;
  }
  return false;
}

// ── Claude 호출 ──
// 2026-11-20 진단 사다리 · 스킬 적용(플랜 K1). 개선안 20261204194546_SELF: 스킬 이름 = vibe-ctx skillsFor('vmo-diagnose', paths()). 기본 3개 밖 스킬(팩, project.json 단계 선언)은 끝 문장에 붙임
//   SKILL_NOTE = 프로젝트 선언 없는 기본 문구(시험 비교 기준). 사건, 자가진단 지시문은 skillNote(P())
const DIAG_DEF = (() => { try { return require('./vibe-ctx').STAGE_SKILLS['vmo-diagnose']; } catch { return ['vmo-diagnosis-ladder', 'systematic-debugging', 'verification-before-completion']; } })();
function skillNote(ctx) {
  let list = DIAG_DEF;
  if (ctx) { try { list = require('./vibe-ctx').skillsFor('vmo-diagnose', ctx); } catch (e) { errlog.note('orch-agent', 'skillsFor', e); } }
  const extra = list.filter(s => !DIAG_DEF.includes(s));
  return `Skill 도구로 ${DIAG_DEF[0]} 를 먼저 불러 문제 단계(L1 사소, L2 결함, L3 구조, L4 개념)를 판정하고 그 단계의 근거 기준을 따른다. 원인 찾기는 ${DIAG_DEF[1]}, 고쳤다·통과했다고 적기 전에는 ${DIAG_DEF[2]} 을 따른다. 결과의 개선안마다 level(L1~L4)과 levelWhy 를 적는다.`
    + (extra.length ? ` 이 프로젝트의 진단 단계 스킬 ${extra.join(', ')} 도 Skill 도구로 불러 그 기준을 따른다.` : '');
}
const SKILL_NOTE = skillNote(null);
function contractNote() { try { return require('./orch-worklist').CONTRACT_NOTE || ''; } catch { return ''; } }
// 개선안 20261212181926_INC: proposal, followups 의 재발 서명 이벤트 조건 형식. 글로 적은 조건의 칸, 값이 저장되지 않아 S8 이 type 만 세던 결함
// 개선안 20261217111246_SELF: 개선안 칸 doneProbe [{ file, has }]. 반영 뒤 그 파일에 있어야 할 줄 글. orch-improve.js doneOf 가 등록, 반영 전, 타이머에서 소스로 이미 반영됐는지 판정
const DONE_PROBE_NOTE = '[반영 확인 줄] proposal, followups 에 doneProbe [{ "file": "저장소 기준 경로", "has": "반영 뒤 그 파일에 있어야 할 줄 글(한 줄, 고친 코드 원문)" }] 를 적는다. 바꾸는 파일마다 1개 이상. 줄 글은 반영 전 소스에 없는 글로 고른다.';
function recurNote() { try { return `[재발 서명] proposal, followups 에 recurSig { rules, funcs, events } 를 적을 때의 형식. ${require('./orch-recursig').EVENT_NOTE}`; } catch (e) { errlog.note('orch-agent', 'recurNote', e); return ''; } }
// 개선안 20261213000637_SELF: 사용자 지적(S13) 사건은 감지기가 맞게 걸렸는지 결과 JSON 의 detectorVerdict 로 받음. orch-usercheck.js trialStage 가 사건 agent 칸에서 읽음
function verdictNote(inc) {
  const k = String((inc && inc.evidence && inc.evidence.key) || ''); if (!/^S13\|/.test(k) || /\|nodet$/.test(k)) return '';
  return `[감지기 판정] 결과 JSON 에 "detectorVerdict": "real" 또는 "false" 를 적음. real = 걸린 항목이 사용자 지적과 같은 현상, false = 감지기 오판. 원본 기록과 대조하지 못했으면 칸을 적지 않음${/\|trial$/.test(k) ? '. false 면 감지기를 고치는 개선안을 proposal 에 적음' : ''}`;
}
/** 결과의 detectorVerdict 를 'real' | 'false' 로 맞춤. 그 밖의 값은 지움. 반환 = 맞춘 값 또는 '' */
function fixVerdict(out) {
  if (!out || out.detectorVerdict === undefined) return ''; const v = String(out.detectorVerdict).trim().toLowerCase();
  if (v === 'real' || v === 'false') { out.detectorVerdict = v; return v; } delete out.detectorVerdict; return '';
}
function buildPrompt(inc, extra) {
  const p = P(); const past = watch.list(200).filter(x => x.id !== inc.id && x.sig === inc.sig).slice(0, 5).map(x => ({ id: x.id, at: x.at, screen: x.screen, status: x.status, actions: (x.actions || []).map(a => `${a.by || ''}: ${a.what || ''}`).slice(-4), agent: x.agent ? { cause_class: x.agent.cause_class, cause: x.agent.cause, verify: x.agent.verify } : null }));
  const snap = state.snapshot(); const hj = require('./vibe-ctx').readHarnessOf(p);
  const brief = { servers: serverSvc ? serverSvc.stateList().map(s => `${s.label} ${s.port} ${s.state}`) : [], chains: snap.chains.map(c => `${c.screen} ${c.label} ${c.step ? `[${c.step.no}] ${c.step.name}` : ''}`), waits: snap.waits, locks: snap.locks, load: snap.load };
  return [
    '.claude/agents/vm-orchestra.md 를 먼저 읽고 그 순서, 조치 등급, 지킬 것, 결과 JSON 형식을 그대로 따른다.',
    skillNote(p),
    '',
    '[사건]', JSON.stringify(Object.assign({}, inc, { file: undefined }), null, 2),
    '',
    `[같은 서명의 과거 사건 ${past.length}건]`, past.length ? JSON.stringify(past, null, 2) : '없음',
    '',
    '[지금 상태]', JSON.stringify(brief, null, 2),
    '',
    `[작업 모드] repairScope = ${hj.repairScope || 'DB_ONLY'} · AI 검토(llmReview) = ${hj.llmReview === true ? '켬' : '끔'}`,
    // 개선안 20261126103110_SELF(L4 단계 원장 20261124000718_VISION 단계 4): need-user 계약을 지시문에 넣음
    ((hj.orch || {}).needUserContract !== false) ? `[need-user 계약] ${contractNote()}` : '',
    recurNote(),
    DONE_PROBE_NOTE, // 개선안 20261217111246_SELF
    verdictNote(inc),
    '[참고 파일] 실행 사건 .vibe/orch/events.jsonl, 실행 로그 .vibe/logs/, 검사기 결함 유형 Doc/verify/_checker_defects.md, 룰 tools/VibeManager/rules/10_RULES_KEEP.md, 문장 규칙 tools/VibeManager/rules/50_DOC_STYLE.md',
    extra ? `\n[추가 지시] ${extra}` : '',
  ].join('\n');
}
// 개선안 20261204223909_INC: 결과 JSON 문자열 안 백틱 3개에서 블록을 자르면 해석 실패였음
//   여는 표시마다 뒤쪽 백틱 3개 후보를 차례로 붙여 JSON.parse 가 되는 첫 끝을 블록 끝으로 씀
//   반환 [{ ok, value, raw(실패 때 첫 후보까지 글), err }] · 성공 블록 안의 여는 표시는 건너뜀
function jsonBlocks(text) {
  const s = String(text || ''); const open = /```json\s*/g; const out = []; let m;
  while ((m = open.exec(s))) {
    const start = m.index + m[0].length; const first = s.indexOf('```', start);
    if (first < 0) break;
    let p = first, hit = null;
    while (p >= 0) { try { hit = { value: JSON.parse(s.slice(start, p)), end: p }; break; } catch { p = s.indexOf('```', p + 3); } }
    if (hit) { out.push({ ok: true, value: hit.value }); open.lastIndex = hit.end + 3; continue; }
    const raw = s.slice(start, first); let err = null; try { JSON.parse(raw); } catch (e) { err = e; }
    out.push({ ok: false, raw, err }); open.lastIndex = first + 3;
  }
  return out;
}
// 개선안 20261204192004_INC: 반영 세션이 백그라운드 시험(run_in_background, Monitor 거절)을 기다리며 결과 JSON 없이 턴을 끝냄
//   (.vibe/logs/2026-12-04T17-33-39_claude_orch.log 끝 4줄: result 'run_all 이 아직 도는 중입니다. 끝나면 알림이 옵니다.', keep_alive, exit 1 → R7 사건)
//   결과 JSON 을 요구한 요청에서 결과 줄에 JSON 이 없고 열린 백그라운드 작업이 있거나 대기 문구면 '시험 대기 중 종료'. 같은 세션에 1회 이어 하기 지시를 보냄
const BG_WAIT_RE = /(아직|계속)\s*\S*\s*(도는|실행|진행)\s*중|끝나면\s*(알림|보고|확인)|기다리(는|며|고)|still running|will notify/i;
const BG_CONT_NOTE = '결과 JSON 없이 백그라운드 시험을 기다리며 턴을 끝냄. 기다리지 말고 같은 시험을 timeout 을 건 전경 실행(run_in_background 없음, Monitor 없음)으로 다시 돌려 출력을 받은 뒤 지시한 형식의 결과 JSON 을 낸다.';
const FG_TEST_NOTE = '[시험 실행] 시험, 검사 명령은 run_in_background 나 Monitor 로 띄우지 않고 timeout 을 건 전경 실행으로 돌린다. 결과 JSON 은 그 출력을 받은 뒤 같은 턴에서 낸다. 시험 결과를 기다리며 턴을 끝내지 않는다.\n';
function wantsJson(prompt) { return /결과 JSON|```json|JSON 코드 블록/.test(String(prompt || '')); }
function bgWaitEnd(resultLine, turnText, bgCount, prompt) {
  const j = resultLine || {}; if (j.type !== 'result' || j.is_error || !wantsJson(prompt)) return '';
  const t = String(turnText || '') + '\n' + String(j.result || '');
  if (lastJsonBlock(t)) return '';
  return (bgCount > 0 || BG_WAIT_RE.test(String(j.result || ''))) ? '시험 대기 중 종료' : '';
}
function lastJsonBlock(text) {
  const bl = jsonBlocks(text); for (let k = bl.length - 1; k >= 0; k--) if (bl[k].ok) return bl[k].value;
  const i = String(text || '').lastIndexOf('{"cause_class"'); if (i >= 0) { try { return JSON.parse(String(text).slice(i)); } catch { } }
  return null;
}
// 개선안 20261128202935_SELF: 마지막 json 블록이 문법 오류면 { message, pos: '행:열' } · 블록 없음, 해석 성공이면 null
//   개선안 20261204223909_INC: 블록 경계는 jsonBlocks 후보 방식
function jsonParseError(text) {
  const bl = jsonBlocks(text); if (!bl.length) return null;
  const lastB = bl[bl.length - 1]; if (lastB.ok) return null;
  const last = lastB.raw;
  { const e = lastB.err;
    const msg = String((e && e.message) || e); let pos = '';
    const lc = /line (\d+) column (\d+)/.exec(msg);
    if (lc) pos = `${lc[1]}:${lc[2]}`;
    else { const pm = /position (\d+)/.exec(msg); if (pm) { const before = last.slice(0, Number(pm[1])).split('\n'); pos = `${before.length}:${before[before.length - 1].length + 1}`; } }
    return { message: msg.slice(0, 200), pos };
  }
}
// 개선안 20261128202935_SELF: 결과 JSON 문법 오류면 같은 세션(resume)에 고친 JSON 만 1회 다시 요청함
//   반환 { out, err, retried, r2 } · err = 마지막 해석 오류(jsonParseError) · opts.runner = 시험용 runClaude 대체
async function jsonOrRetry(r, opts) {
  opts = opts || {}; const text = (r && r.text) || '';
  const out = lastJsonBlock(text); if (out) return { out, err: null, retried: false };
  const err = jsonParseError(text);
  if (!err || !r || !r.session || r.timedOut || r.stoppedBy) return { out: null, err, retried: false };
  const runner = opts.runner || module.exports.runClaude;
  const ro = Object.assign({}, opts, { resume: r.session, label: `${opts.label || ''} JSON 다시 받기`.trim() }); delete ro.runner;
  const r2 = await runner(`직전 JSON 이 ${err.pos || '위치 미확인'} 문법 오류(${err.message}). 고친 JSON 코드 블록 1개만 출력`, ro);
  const t2 = (r2 && r2.text) || ''; const out2 = lastJsonBlock(t2);
  return { out: out2, err: out2 ? null : (jsonParseError(t2) || err), retried: true, r2 };
}
// 개선안 20261124040955_SELF(규칙 R130): VMO 호출 모델 = Workbench 활성 창에서 고른 모델 → 없으면 VS Code 설정 claudeModel
//   workbench.currentModel() 이 있으면 그 값, 없으면 currentId() 와 같은 ID 창의 선택 모델. VS Code 밖(시험)에서는 require 실패 → 설정값
function wbModel() {
  try {
    const wb = require('./workbench');
    if (typeof wb.currentModel === 'function') { const m = String(wb.currentModel() || '').trim(); if (m) return m; }
    const id = typeof wb.currentId === 'function' ? wb.currentId() : ''; const ps = wb._mirror && typeof wb._mirror.panels === 'function' ? wb._mirror.panels() : null;
    if (id && ps) for (const w of ps) { const s = (w && typeof w.getState === 'function' ? w.getState() : null) || {}; if (String(s.id || '').toUpperCase() === id && s.model) return String(s.model); }
  } catch (ex) { if (!(ex && ex.code === 'MODULE_NOT_FOUND' && /'vscode'/.test(String(ex.message)))) errlog.note('orch-agent', 'wbModel', ex); }
  return '';
}
function runClaude(prompt, opts) {
  return new Promise(resolve => {
    const p = P(); opts = opts || {};
    // 2026-12-07 사용자 지시 '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록': VMO 의 모든 Claude 호출(자동, 사람 지시, 대화, 큰 그림, 컨설팅, 보완)이 여기를 지나므로 여기서 막음
    { const L = aiLimit({ id: opts.id || (held && held.id) || (current && current.id) }); if (L.stop) { limitNote(L, opts.label ? `AI 작업(${String(opts.label).slice(0, 40)})` : 'AI 작업'); return resolve({ ok: false, limited: true, why: L.why, text: '', stderr: L.why, log: '' }); } }
    const model = wbModel() || p.claudeModel || '';
    const logDir = path.join(p.vibeDir, 'logs'); fs.mkdirSync(logDir, { recursive: true });
    const logF = path.join(logDir, `${stampFile()}${opts.wave ? `_${String(opts.wave).replace(/[^A-Za-z0-9]/g, '')}` : ''}_claude_orch.log`); /* 2026-11-30 같이 도는 반영은 같은 초에 시작하므로 안 번호를 붙임 */ let ws = null; try { ws = fs.createWriteStream(logF); } catch { ws = null; }
    const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--permission-mode', opts.permissionMode || cfg.agentPermissionMode || 'acceptEdits', '--allowedTools', opts.allowedTools || ALLOWED_TOOLS];
    if (model) args.push('--model', model);
    // 2026-12-08 사용자 승인 '토큰 보완 진행': VMO 호출은 MCP 서버를 띄우지 않음(--strict-mcp-config, --mcp-config 없음 = MCP 0개). 허용 도구(ALLOWED_TOOLS)에 mcp__ 가 없어 쓰지 못하던 도구의 목록만 매 호출에 들어갔음.
    //   실측 12-08 12:26 데스크톱 세션 MCP 도구 19,347 토큰, 12:31 지난 7일 VMO 세션 1,295개 첫 응답 중앙값 57,061~60,196 토큰. 효과 = S17 T6(첫 응답 중앙값) 다음 스캔에서 비교. 되돌리기 = harness orch.agentMcp true 또는 opts.mcp true
    if (!opts.mcp && cfg.agentMcp !== true && !/mcp__/.test(String(opts.allowedTools || ALLOWED_TOOLS))) args.push('--strict-mcp-config');
    // 2026-12-08 사용자 지시 '효과가 큰데 아직 손대지 않은 곳 보완': VMO 호출 시작 맥락 줄임. 실측 12-08 13:50~13:51(haiku, 같은 글 'Reply with just OK.')
    //   지금 60,047 → --tools 7개 37,202 → 자동 메모리 끔 48,918 → 둘 다 26,073 토큰(57% 감소). 지난 7일 VMO 응답 22,987번, 세션 1,286개가 이 시작 맥락을 매번 다시 읽음
    //   --tools = 허용 도구(ALLOWED_TOOLS 또는 opts.allowedTools) 이름 + LEAN_USED(지난 7일 VMO 세션 1,286개가 부른 도구, 13:52 실측 PowerShell 1516, ToolSearch 42, TaskStop 38, Monitor 22). 그 밖 도구는 7일 호출 0번이라 정의만 빠짐
    //   되돌리기 = harness orch.agentLean false 또는 opts.lean false. 더할 도구 = harness orch.agentLeanTools(쉼표)
    //   자동 메모리는 끄지 않음(사용자 지시 12-08 '기능에 문제 소지가 있으면 끄면 안 됨'). 13:52 실측 VMO 세션 6개가 메모리 파일을 읽고 고침
    if (opts.lean !== false && cfg.agentLean !== false) {
      const names = leanTools(opts.allowedTools || ALLOWED_TOOLS, cfg.agentLeanTools);
      if (names.length) args.push('--tools', names.join(','));
    }
    // 2026-12-04 사용자 지시('저장소 밖 스크립트 권한 부여'): 임시 폴더와 orch.outsideAutoRoots 를 Claude 작업 폴더로 더함(acceptEdits 의 Edit, Write 가 저장소 밖에서 거부되지 않게)
    for (const d of [require('os').tmpdir()].concat(Array.isArray(cfg.outsideAutoRoots) ? cfg.outsideAutoRoots : [])) { const s = String(d || ''); if (/^[A-Za-z]:[\\/]/.test(s) && s.length > 3) args.push('--add-dir', s); }
    for (const d of Array.isArray(opts.addDirs) ? opts.addDirs : []) { const s = String(d || ''); if (/^[A-Za-z]:[\\/]/.test(s) && s.length > 3) args.push('--add-dir', s); } // 2026-12-04 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 그 밖은 전부 자동': 저장소 밖 대상 폴더
    if (opts.resume) args.push('--resume', opts.resume);
    // 2026-12-07 사용자 승인 '토큰 보완 3 VMO 지침 시작에 넣기': 프롬프트가 vm-orchestra.md 를 따르라고 하면 그 전문을 시스템 지시 끝에 붙임(--append-system-prompt-file).
    //   실측 12-07: 7일 동안 세션마다 Read 로 215번(231만 자) 따로 읽음. 같은 내용이 처음부터 들어가 읽는 응답 1번과 그 뒤 중복이 빠짐. 이어 하기(resume)는 처음 세션에 이미 있어 붙이지 않음
    const agentMd = path.join(p.root, '.claude', 'agents', 'vm-orchestra.md'); const agentIn = !opts.resume && /\.claude\/agents\/vm-orchestra\.md/.test(String(prompt)) && fs.existsSync(agentMd);
    if (agentIn) args.push('--append-system-prompt-file', agentMd);
    const env = Object.assign({}, process.env, { VIBE_HARNESS: '1', NSCM_SKIP_RULE_READ: '1', VIBE_ORCH: '1' });
    let child;
    // 2026-11-19 22:2x 정정: 셸로 띄울 때 공백 · 괄호 · 별표가 든 인자를 따옴표로 묶는다. 종전에는 '--allowedTools Read,…,Bash(node *),…' 가 공백에서 쪼개져 Bash(node *) 같은 규칙이 적용되지 않았다
    //   (실측 22:08~22:21 자가 보완 3건: 'node tools/VibeManager/test/….js' 가 'This command requires approval' 로 거부 → 검증 미실행 → 반영 실패. 20:59 개선안 20261119205920_INC 의 '검증 실패: 미실행'도 같은 문구)
    const viaShell = process.platform === 'win32'; const qa = x => (viaShell && /[\s()*&|<>^]/.test(String(x)) && !/^".*"$/.test(String(x)) ? `"${String(x).replace(/"/g, '\\"')}"` : x);
    try { child = cp.spawn(/\s/.test(p.claude) ? `"${p.claude}"` : p.claude, args.map(qa), { cwd: p.root, shell: viaShell, env }); }
    catch (e) { say('note', { text: `claude 실행 실패: ${e.message}` }); return resolve({ ok: false, why: e.message, text: '', log: '' }); }
    if (ws) try { ws.write(`$ ${p.claude} ${args.join(' ')}\n--- prompt ---\n${String(prompt).slice(0, 4000)}\n--- output ---\n`); } catch { }
    // 개선안 20261120094530_REVIEW_3(사용자 승인 2026-11-20): 끝 기록에 결과 줄 수신(hasResult), 마지막 stream 줄 종류(lastType), 중지 주체(stoppedBy)를 남긴다
    const t0 = Date.now(); let buf = '', text = '', result = null, session = '', errTail = [], killed = false, lastType = '', afterKill = false, afterTimer = null; const tools = [], writes = [], cmds = []; // writes = 수정 도구의 파일 경로, cmds = 명령 글(개선안 20261130153320_INC)
    const run = { stoppedBy: '' };                                    // stop() 이 '중지 요청' 또는 'VS Code 종료' 를 넣는다
    if (opts.wave) waveRuns.set(opts.wave, { child, run }); // 병렬 반영(2026-11-30): 자리 1개 안에서 여러 실행. 중지는 전부 끊음
    if (current && !opts.wave) { current.child = child; current.run = run;
      // 진행 중인 응답에 추가 지시를 넣는다(Workbench 의 '지금 보내기'와 같은 방식 · 결과가 나온 뒤에는 넣을 수 없다)
      current.inject = t => { if (result) return false; try { child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: String(t) }] } }) + '\n'); say('user', { text: `(추가 지시) ${t}` }); return true; } catch { return false; } }; }
    evt('claude.start', { wb: 0, screen: opts.screen || '', source: 'orch', label: String(opts.label || '').slice(0, 140), childPid: child.pid || null, harness: true, model });
    if (/^개선안 반영/.test(String(opts.label || ''))) evt('apply.start', { label: String(opts.label || '').slice(0, 140), wave: String(opts.wave || ''), childPid: child.pid || null }); // 개선안 20261210125021_VISION: 반영 Claude 시작 = claude.start(source orch, '개선안 반영')와 같은 수
    const timer = setTimeout(() => { killed = true; if (!run.stoppedBy) run.stoppedBy = '시간 초과'; say('note', { text: `시간 초과 ${cfg.agentTimeoutMin}분. 중지` }); try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F']); } catch { } }, Math.max(1, cfg.agentTimeoutMin) * 60000);
    // 2026-12-09 03:09 반영 세션 70b984d3(개선안 20261208230534_SELF → 20261209101259_INC): AI 가 시험을 백그라운드 Bash(task b9p1pi2tr)로 띄우고 첫 턴을 '실행 중입니다' 결과 줄로 끝냄.
    //   3초 뒤 알림으로 두 번째 턴이 돌던 중 결과 뒤 15초 끊기에 걸려 최종 보고 없이 exit 1, apply-failed. 결과 줄 때 열린 백그라운드 작업이 있으면 알림 뒤 턴을 기다림.
    //   대기 상한 orch.agentAfterResultBgSec(기본 300초). 새 턴(init, assistant)이 오면 끊기 타이머를 풀고 다음 결과 줄에서 다시 잼
    const bgOpen = new Set(); let endKind = '', contSent = false; // 개선안 20261204192004_INC: 시험 대기 중 종료 분류, 이어 하기 지시 1회
    const armAfter = (long) => {
      if (afterTimer) clearTimeout(afterTimer);
      const bg = bgOpen.size > 0 || long === true; const sec = bg ? Math.max(3, Number(cfg.agentAfterResultBgSec) || 300) : Math.max(3, Number(cfg.agentAfterResultSec) || 15);
      afterTimer = setTimeout(() => { afterKill = true; say('note', { text: bg ? `결과를 받은 뒤 백그라운드 작업 ${bgOpen.size}개가 ${sec}초 안에 끝나지 않아 프로세스를 끊음. 결과대로 판정` : `결과를 받은 뒤 ${sec}초 안에 끝나지 않아(백그라운드 명령 대기) 프로세스를 끊음. 결과대로 판정` }); try { cp.spawn('taskkill', ['/pid', String(child.pid), '/T', '/F']); } catch { } }, sec * 1000); if (afterTimer.unref) afterTimer.unref();
    };
    const handle = line => {
      let j; try { j = JSON.parse(line); } catch { return; }
      if (j && j.type) lastType = String(j.type) + (j.tool_name ? `:${j.tool_name}` : j.subtype ? `:${j.subtype}` : '');
      if (j.type === 'system' && j.subtype === 'task_started' && j.is_backgrounded === true && j.task_id) bgOpen.add(String(j.task_id));
      if (j.type === 'system' && j.subtype === 'task_notification' && j.task_id && bgOpen.delete(String(j.task_id)) && !bgOpen.size && result && afterTimer) armAfter(); // 알림 뒤 새 턴이 안 오면 짧은 상한으로
      if (result && afterTimer && ((j.type === 'system' && j.subtype === 'init') || j.type === 'assistant')) { clearTimeout(afterTimer); afterTimer = null; } // 결과 뒤 새 턴 시작
      if (j.type === 'system' && j.session_id) session = j.session_id;
      else if (j.type === 'assistant' && j.message && Array.isArray(j.message.content)) {
        for (const c of j.message.content) {
          if (c.type === 'text' && c.text) { text += c.text + '\n'; say('text', { text: c.text }); }
          else if (c.type === 'tool_use') { const inp = c.input || {}; tools.push(String(c.name || '')); if (/^(Edit|Write|NotebookEdit)$/.test(c.name)) writes.push(String(inp.file_path || inp.notebook_path || '')); else if (/^(Bash|PowerShell)$/.test(c.name)) cmds.push(String(inp.command || '')); say('tool', { name: c.name, text: String(inp.file_path || inp.command || inp.pattern || inp.path || '').slice(0, 200) }); }
        }
      }
      else if (j.type === 'result') { result = j; if (j.session_id) session = j.session_id;
        // 개선안 20261204192004_INC: 결과 JSON 없이 시험 대기로 끝난 턴 = 같은 세션에 이어 하기 지시 1회(stdin 을 닫지 않음). 새 턴이 오지 않으면 백그라운드 대기 상한 뒤 끊고 결과대로 판정
        const wk = bgWaitEnd(j, text, bgOpen.size, prompt);
        if (wk) endKind = wk;
        if (wk && !contSent && opts.bgContinue !== false && cfg.agentBgContinue !== false) {
          contSent = true;
          try { child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: BG_CONT_NOTE }] } }) + '\n'); say('note', { text: `${wk}. 결과 JSON 이 없어 같은 세션에 이어 하기 지시(전경 시험 뒤 결과 JSON)` }); armAfter(true); return; } catch { }
        }
        try { child.stdin.end(); } catch { }
        // 2026-12-04 사용자 지시 'BATCH JOB 이 며칠째 다음 단계로 진행 안 됨, 근본 원인 해결': 08:18 반영(20261204080741_SELF)은 08:22:24 결과(success)를 냈지만
        //   AI 가 60초 넘은 검색 명령을 백그라운드로 넘겨(task bdlstr8as) CLI 가 keep_alive 만 보내며 끝나지 않음 → 08:48 시간 초과(30분) = 실패 처리, 반영 되돌림.
        //   결과 줄을 받으면 15초(orch.agentAfterResultSec) 안에 끝나지 않을 때 프로세스 묶음을 끊고 결과대로 판정(시간 초과로 세지 않음)
        armAfter(); }
    };
    child.stdout.on('data', d => { if (ws) try { ws.write(d); } catch { } buf += d.toString('utf8'); const lines = buf.split(/\r?\n/); buf = lines.pop(); for (const ln of lines) if (ln.trim()) handle(ln); });
    child.stderr.on('data', d => { const t = d.toString('utf8'); if (ws) try { ws.write('[stderr] ' + t); } catch { } for (const ln of t.split(/\r?\n/)) if (ln.trim()) { errTail.push(ln.trim().slice(0, 200)); if (errTail.length > 6) errTail.shift(); } });
    try { child.stdin.on('error', () => { }); } catch { }
    child.on('error', e => errTail.push(`spawn 실패: ${e.message}`));
    // 2026-11-23 사용자: 실행 룰 A-13(누락 0 안에서 가장 빠르게)을 모든 VMO AI 호출 앞에 붙임
    let ruleNote = ''; try { ruleNote = require('./run-rule').noteFor(prompt) + '\n\n'; /* 개선안 20261218063331_SELF: 속도 요청이면 H24 문구 더함 */ } catch (ex) { errlog.note('orch-agent', 'runRule', ex); }
    // 2026-11-30 사용자: VMO, 다른 세션이 작업 중인 것까지 확인하면서 보완. 지금 고치는 파일 목록을 모든 VMO 요청 앞에 붙임(orch-busy.js, 끄기 orch.busyCheck false)
    try { ruleNote += require('./orch-batch').note(); } catch (ex) { errlog.note('orch-agent', 'batchNote', ex); } // 보완 묶음 절차(2026-11-30)
    try { ruleNote += require('./orch-busy').note({ root: p.root, vibeDir: p.vibeDir }); } catch (ex) { errlog.note('orch-agent', 'busyNote', ex); }
    if (agentIn) ruleNote += '[.claude/agents/vm-orchestra.md 전문은 시스템 지시 끝에 이미 들어 있음. 다시 Read 하지 않음]\n';
    if (wantsJson(prompt) && /Bash|PowerShell/.test(String(opts.allowedTools || ALLOWED_TOOLS))) ruleNote += FG_TEST_NOTE; // 개선안 20261204192004_INC
    try { child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: ruleNote + prompt }] } }) + '\n'); } catch { }
    child.on('close', code => {
      if (opts.wave) waveRuns.delete(opts.wave); clearTimeout(timer); if (afterTimer) clearTimeout(afterTimer); if (buf.trim()) handle(buf); if (ws) try { ws.end(`\n--- exit ${code} ---\n`); } catch { }
      const rel = path.relative(p.root, logF);
      evt('claude.end', { childPid: child.pid || null, wb: 0, screen: opts.screen || '', source: 'orch', label: String(opts.label || '').slice(0, 140), exit: code, ms_run: Date.now() - t0, anyOutput: !!text, hasResult: !!result, lastType: lastType.slice(0, 80), stoppedBy: run.stoppedBy, afterResultKill: afterKill, resultError: !!(result && result.is_error), resultText: result && result.is_error ? String(result.result || '').slice(0, 300) : '', endKind, session, stderrTail: errTail.join(' | ').slice(0, 800), log: rel, costUsd: result && result.total_cost_usd != null ? Number(result.total_cost_usd) : null, turns: result ? result.num_turns || 0 : 0, timedOut: killed });
      // 2026-12-04 사용자 'VMO 가 Claude 로그인이 안 되어 오류가 반복해서 발생하는 경우 로그인 액션 진행': 10분 안 2번이면 로그인 창(claude-login.js)
      if ((result && result.is_error) || (!result && code !== 0)) try { require('./claude-login').noteFail({ root: p.root, source: 'VMO' }, (result && result.result) || errTail.join(' ')); } catch (ex) { errlog.note('orch-agent', 'claudeLogin', ex); }
      resolve({ tools, writes, cmds, ok: (code === 0 || afterKill) && !!result && !result.is_error && !killed, afterResultKill: afterKill, endKind, code, timedOut: killed, stoppedBy: run.stoppedBy, lastType, text: text || (result && result.result) || '', result, session, log: rel, stderr: errTail.join(' | '), ms: Date.now() - t0, costUsd: result && result.total_cost_usd != null ? Number(result.total_cost_usd) : null, turns: result ? result.num_turns || 0 : 0 });
    });
  });
}

const attFile = () => path.join(orchDir(), 'agent_attempts.json');
function attempts(sig) { return (readJson(attFile(), {})[sig] || []).filter(x => Date.now() - x < 14 * 86400000).length; }
function noteAttempt(sig) { const h = readJson(attFile(), {}); h[sig] = (h[sig] || []).filter(x => Date.now() - x < 14 * 86400000).concat([Date.now()]); writeJson(attFile(), h); return h[sig][h[sig].length - 1]; }
/** 개선안 20261130215843_VISION: 방금 적은 시도 1회를 뺌(창 종료로 끊긴 조치) */
function dropAttempt(sig, ms) { const h = readJson(attFile(), {}); const a = h[sig] || []; const i = a.lastIndexOf(ms); if (i < 0) return; a.splice(i, 1); if (a.length) h[sig] = a; else delete h[sig]; writeJson(attFile(), h); }

async function claudeAction(inc, extra, manual, ro) { ro = ro || {}; // ro.wave = 반영과 같이 도는 조치(parInc). 실행 기록, 중지가 반영 자리(current)와 섞이지 않게 wave 로 돎
  if (!manual || manual === 'rec') { // manual 'rec' = 사람 확인 권장안 자동 진행(AI 한도, 시간당 상한은 보고 조치 상한은 보지 않음, 사건마다 1회)
    if (bindPending(inc)) return; // 개선안 20261203095819_INC: 같은 서명 과거 사건의 개선안이 대기 중이면 Claude 를 부르지 않고 그 안에 묶음
    { const L = aiLimit(); if (L.stop) { const last = (inc.actions || []).slice(-1)[0]; if (!(last && /AI 주간 한도|AI 5시간 한도|PC 메모리 부족/.test(String(last.what || last.text || '')))) act(inc.id, { status: 'open' }, `${L.why}. 자동 조치 보류(사건 기록, 감시는 계속. 사건 탭 에이전트 단추로 직접 실행 가능)`); markWait(inc.id, L.why); limitNote(L, '사건 자동 조치'); return; } }
    const n = attempts(inc.sig);
    if (manual !== 'rec' && n >= cfg.agentMaxAttempts) { needUser(inc.id, null, `같은 서명으로 ${n}회 조치한 뒤 다시 발생. 자동 조치 중단`, '같은 문제가 되풀이되는 공통 원인을 구조 단계(L3)로 올려 찾고 개선안으로 올림. 앞 조치와 같은 방법은 다시 하지 않음'); return; }
    const hour = runTimes.filter(t => Date.now() - t < 3600000).length;
    if (hour >= cfg.agentMaxPerHour) { act(inc.id, { status: 'open' }, `시간당 에이전트 호출 상한 ${cfg.agentMaxPerHour}회 도달. 자동 조치 보류(사건 탭의 에이전트 버튼으로 직접 실행)`); return; }
  }
  runTimes.push(Date.now()); const attMs = noteAttempt(inc.sig);
  if (current && current.id === inc.id) { current.attMs = attMs; saveQueue(); } // 개선안 20261201033659_SELF: 시도 시각을 running 항목에 저장(창이 claude 종료 전에 끝나면 restoreQueue 가 그 시도를 뺌)
  act(inc.id, { status: 'acting' }, 'Claude 조치 시작(원인 확인)');
  say('start', { id: inc.id, text: `${inc.rule} ${inc.ruleName} · ${inc.screen || '공통'} — ${inc.title}` });
  const actT0 = Date.now(); const snap = await snapshot(inc.id);
  const r = await runClaude(buildPrompt(inc, [extra, prediagNote(inc)].filter(Boolean).join('\n')), { screen: inc.screen, label: `${inc.rule} ${inc.title}`, wave: ro.wave }); // 개선안 20261201160652_VISION: 사전 진단 결과를 지시문에 넣음
  const df = await diffAfter(snap); const out = lastJsonBlock(r.text); try { writeJson(path.join(snap.dir, 'after.json'), Object.assign({}, df, { log: r.log || '' })); } catch { } // 2026-11-20 되돌리기에서 AI 편집만 거꾸로 적용(orch-undo.js)
  const files = [...df.changed, ...df.created.map(x => `${x}(신규)`), ...df.deleted.map(x => `${x}(삭제)`)];
  const meta = { log: r.log, sec: Math.round(r.ms / 1000), turns: r.turns, costUsd: r.costUsd, files };
  // 개선안 20261130215843_VISION: 창 종료로 끊긴 조치(결과 줄 없음)는 실패로 세지 않음. 사건은 열림, 시도 1회 원복, 호출한 drain 이 대기열 맨 앞에 다시 넣음(반환 'interrupted')
  //   실례 2026-11-30 21:50:00 claude.end exit 1, stoppedBy 'VS Code 종료', hasResult false 가 사람 확인 + 시도 1회로 기록됨. 반영 쪽 같은 처리 = orch-improve.js
  if (!r.ok && r.stoppedBy === 'VS Code 종료' && !r.result) {
    dropAttempt(inc.sig, attMs);
    act(inc.id, { status: 'open', snap: files.length ? inc.id : undefined }, '창 종료로 끊김, 창이 다시 열리면 이어서', meta);
    say('end', { id: inc.id, ok: false, text: '조치 끊김(창 종료)' });
    return 'interrupted';
  }
  // 개선안 20261119193539_REVIEW_2: exit≠0 이어도 결과 JSON 이 있으면 그 결과로 처리하고 종료 상태는 기록만 한다(결과를 낸 뒤 종료 단계에서 끊긴 경우)
  const exitNote = (!r.ok && out) ? `exit ${r.code}${r.timedOut ? '(시간 초과)' : ''}${r.result ? '' : ' · result 줄 없음'}` : '';
  if (!out) {
    needUser(inc.id, { agent: out || null, snap: files.length ? inc.id : undefined }, !r.ok ? `Claude 조치 실패. ${r.timedOut ? `시간 초과 ${cfg.agentTimeoutMin}분` : `exit ${r.code}${r.stderr ? ' · ' + r.stderr.slice(0, 200) : ''}`}` : 'Claude 가 결과 JSON 을 내지 않음. 로그 확인', `앞 조치 로그(${r.log || '-'})에서 끊긴 곳을 확인하고 새 세션으로 1회 다시 조치. 오래 걸리는 측정은 시간 제한을 두고 결과 JSON 을 먼저 냄`, meta);
    say('end', { id: inc.id, ok: false, text: !r.ok ? '조치 실패' : '결과 JSON 없음' });
    return;
  }
  let status = /^(resolved|need-user|proposal)$/.test(out.status) ? out.status : 'need-user';
  const notes = []; const dv = fixVerdict(out); if (dv) notes.push(`감지기 판정 ${dv === 'real' ? '맞음' : '오판'}(detectorVerdict ${dv})`);
  // 조치 중에 다른 작업(다른 창의 CheckList · 다른 세션)이 파일을 바꿀 수 있다 → 에이전트가 쓰기 도구(Edit·Write·Bash)를 쓴 경우에만 범위 밖 변경으로 보고 사용자 확인을 요구한다
  // 개선안 20261130153320_INC: 파일 단위 판정. 동시에 돌던 다른 화면 체인이 쓴 파일은 빼고 화면, 체인, 파일을 기록에 남김(judgeOutside)
  let outMine = 0; // 허용 범위 밖 파일 변경 수. 있으면 안전 장치라 권장안 자동 진행 안 함(2026-12-04)
  const wrote = (r.tools || []).some(nm => /^(Edit|Write|NotebookEdit|Bash|PowerShell)$/.test(nm));
  if (df.outside && df.outside.length) { if (wrote) {
    const runCh = otherChains(inc.screen, actT0, Date.now(), undefined, true); const ownU = String(inc.screen || '').toUpperCase();
    const jo = judgeOutside({ outside: df.outside, writes: r.writes, cmds: r.cmds, screen: inc.screen, root: P().root, chains: runCh.filter(c => c.screen !== ownU), runChains: runCh, talks: otherTalks(actT0, Date.now()), history: historyRan(actT0, Date.now()) });
    for (const o of jo.others) notes.push(`다른 작업(${o.screen} ${o.chain})이 바꾼 파일 ${o.files.length}개: ${o.files.slice(0, 8).join(', ')}`);
    const histMd = jo.runlog.filter(f => f.toLowerCase() === HIST_MD), chainLog = jo.runlog.filter(f => !histMd.includes(f));
    if (chainLog.length) notes.push(`조치 구간 체인(${[...new Set(runCh.map(c => c.screen))].join(', ')})의 실행 기록 파일 ${chainLog.length}개: ${chainLog.slice(0, 8).join(', ')}`);
    if (histMd.length) notes.push(`작업 이력 수집이 쓴 파일: ${histMd.join(', ')}`);
    if (jo.report.length) notes.push(`문장 검사 보고 파일 ${jo.report.length}개: ${jo.report.slice(0, 8).join(', ')}`);
    if (ro.wave && jo.mine.length) { const ap = applyingTargets(); const byApply = jo.mine.filter(f => ap.has(normT(f))); if (byApply.length) { jo.mine = jo.mine.filter(f => !ap.has(normT(f))); notes.push(`같이 도는 반영이 바꾼 파일 ${byApply.length}개: ${byApply.slice(0, 8).join(', ')}`); } }
    if (jo.mine.length) { status = 'need-user'; outMine = jo.mine.length; notes.push(`허용 범위 밖 파일 변경 ${jo.mine.length}개: ${jo.mine.slice(0, 8).join(', ')}`); }
  } else notes.push(`조치 중 다른 작업이 바꾼 파일 ${df.outside.length}개(에이전트는 쓰기 도구를 쓰지 않음)`); }
  if (df.outside === null) notes.push('범위 밖 변경 감지 미실행(git status 실패)');
  let propId = ''; let autoProp = { ok: false, why: '' };
  if (out.proposal && out.proposal.title) {
    // 개선안 등록은 orch-improve.js 가 맡는다(같은 서명 중복·반려 건 제외 · 승인 뒤 반영)
    const a = require('./orch-improve').add(Object.assign({}, out.proposal, { incident: inc.id, screen: inc.screen, sig: out.proposal.sig || out.proposal.title }), 'incident');
    propId = a.id || a.dup || '';
    // 개선안 20261128162907_SELF(R271 · 2026-11-26 사용자 지시 'VMO 개선안에 대해서 사용자 승인 없이 모든 것을 진행'): 자동 반영 기준(orch-selfcheck autoEligible)을 통과하면
    //   '자동 반영 순서 대기'로 적고 사건은 need-user 대신 조치 중(담당 autoapply, ref = 개선안)으로 둔다. 예외 대상(저장소 밖, settings, 실행 hook, 작업 모드, DB MODE 의 FE·BE, GSCM)만 승인 대기
    autoProp = autoPropOk(propId);
    const wn = autoProp.ok ? '자동 반영 순서 대기' : `승인 대기${autoProp.why ? ': ' + autoProp.why : ''}`;
    notes.push(a.id ? `개선안 등록 ${a.id}(${wn})` : `같은 개선안이 이미 있음 ${a.dup}(${a.status}${autoProp.ok ? ', 자동 반영 순서 대기' : ''})`);
  }
  // 개선안 20261212210900_SELF: 새 안 없이 dupOf 만 적은 결과는 끝나지 않은 그 안을 사건에 연결. 종전 = 연결이 비어 같은 원인을 다시 진단. 끝난 안, 없는 안은 연결하지 않음
  const dupId = String(out.dupOf || '').trim();
  if (!propId && /^\w+$/.test(dupId)) {
    try {
      const im = require('./orch-improve'); const dp = im.get(dupId);
      if (dp && /^(pending|approved|applying|apply-failed)$/.test(String(dp.status || ''))) {
        propId = dupId; autoProp = autoPropOk(propId); notes.push(`같은 개선안에 연결 ${dupId}(${dp.status})`);
        dp.history = (dp.history || []).concat([{ at: nowLocal(), by: 'VMO', what: `사건 ${inc.id} 같은 원인` }]); im.save(dp);
      }
    } catch (ex) { errlog.note('orch-agent', 'dupOf', ex); }
  }
  // 개선안 20261130142048_INC: 사건 조치 결과의 followups 도 개선안으로 등록(종전 = 사건 파일 안에만 남음). 사건 상태, proposal 연결, 담당은 바꾸지 않음
  try { const fc = { id: inc.id }; require('./orch-batch').takeFollowups(out, fc, require('./orch-improve'), { incident: inc.id }); for (const h of fc.history || []) notes.push(h.what); } catch (ex) { errlog.note('orch-agent', 'followups', ex); }
  if (exitNote) notes.push(`결과 JSON 뒤 비정상 종료(${exitNote})`);
  // need-user 계약(개선안 20261126103110_SELF): 사용자 행동 기록 없이 need-user 면 열린 일 장부가 담당 VMO 로 이어 감
  if (status === 'need-user' && !propId && !String(out.next_for_user || '').trim()) notes.push('사용자 행동 기록 없음, 열린 일 장부 담당 VMO');
  const autoGo = status === 'proposal' && !!propId && autoProp.ok;
  const what = `Claude 조치 ${status === 'resolved' ? '완료' : autoGo ? '중단, 개선안 올림(자동 반영)' : status === 'proposal' ? '중단, 개선안 올림' : '중단, 사용자 확인 필요'} · 원인 ${out.cause_class || 'unknown'}: ${String(out.cause || '').slice(0, 300)}${files.length ? ` · 수정 ${files.length}개 파일` : ''}${notes.length ? ' · ' + notes.join(' · ') : ''}`;
  const patch = { status: autoGo ? 'acting' : status === 'proposal' ? 'need-user' : status, agent: out, proposal: propId || undefined, snap: files.length ? inc.id : undefined };
  if (autoGo) { const at = nowLocal(); patch.handler = { by: 'autoapply', ref: propId, at }; patch.progressAt = at; }
  if (patch.status === 'need-user' && !propId && !outMine && !String(out.next_for_user || '').trim()) patch.rec = `원인(${String(out.cause || '미확인').slice(0, 120)})을 다시 진단해 VM 코드면 개선안으로 올리고, 아니면 새 세션으로 1회 다시 조치`; // 2026-12-04 사용자 지시 '사람 확인 경로에 권장안을 남기도록': 사용자 행동 기록 없는 사람 확인도 권장안
  act(inc.id, patch, what, Object.assign({ grade: files.length ? 'B' : 'A' }, meta));
  if (status === 'resolved') { try { sameIssueDone(inc); } catch (e) { errlog.note('orch-agent', 'sameIssueDone', e); } }
  if (patch.status === 'need-user') setTimeout(autoNeedUser, 100); // 2026-12-04 사람 확인도 권장안 자동 승인
  say('end', { id: inc.id, ok: status === 'resolved', text: what });
  if (files.length || status !== 'resolved') notify(inc, what);
}

/** 2026-12-10 사용자 지시 '한군데에서 보완하면 다른 곳에서는 보완할 필요가 없음': 사건 조치가 해결이면 대기열에 남은 같은 문제 사건(규칙, 화면, 제목 같음, 사람이 누른 실행 뺌)을
 *  따로 조치하지 않고 해결로 닫음. 다시 생기면 새 사건으로 올라옴. 끄기 = harness.json orch.incLinkSame false */
function sameIssueDone(inc) {
  // 같은 문제 = 규칙, 화면, 제목이 같음(날짜, U번호만 뺌). exit 코드, 순번처럼 숫자가 다르면 다른 문제로 봄
  const key = x => `${x.rule || ''}|${x.screen || ''}|${String(x.title || '').replace(/\bU\d+\b/g, '').replace(/\d{4}-\d{2}-\d{2}(?:[ T][\d:]+)?/g, '').replace(/\s+/g, ' ').trim()}`;
  if (cfg.incLinkSame === false) return 0; const k = key(inc); if (!k) return 0; let n = 0;
  for (const j of queue.slice()) { if (j.manual || j.id === inc.id || parInc.has(j.id) || (current && current.id === j.id)) continue; const x = watch.get(j.id); if (!x || /^(resolved|closed)$/.test(x.status) || key(x) !== k) continue;
    act(j.id, { status: 'resolved' }, `같은 문제 ${inc.id} 조치로 해결. 따로 조치하지 않음(다시 생기면 새 사건)`); queue.splice(queue.indexOf(j), 1); n++; }
  if (n) { saveQueue(); say('note', { text: `${inc.id} 해결로 같은 문제 사건 ${n}건 함께 닫음` }); } return n;
}
/** 개선안 20261203095819_INC: 같은 서명(sig) 과거 사건이 올린 개선안이 끝나지 않았으면(pending, approved, applying) 새 사건을 그 안에 묶음.
 *  실례 2026-12-03 R5|미검증 해소 확인 사건이 08:16, 09:44 두 번 Claude 조치를 불렀고 두 번 결론 = 20261203082747_INC(pending).
 *  자동 반영 기준을 통과하면 조치 중(담당 autoapply), 아니면 사람 확인(개선안 연결). 사람이 누른 실행은 묶지 않음. 끄기 = harness.json orch.bindPendingSameSig false. 묶었으면 true */
function bindPending(inc) {
  if (cfg.bindPendingSameSig === false || !inc || !inc.sig) return false;
  let hit = null;
  try {
    const im = require('./orch-improve');
    for (const x of watch.list(200)) {
      if (!x || x.id === inc.id || !x.proposal || (x.sig !== inc.sig && !sameS3Round(x, inc))) continue;
      const p = im.get(x.proposal); if (p && /^(pending|approved|applying)$/.test(String(p.status || ''))) { hit = { pid: x.proposal, from: x.id, st: p.status }; break; }
    }
  } catch (ex) { errlog.note('orch-agent', 'bindPending', ex); return false; }
  if (!hit) return false;
  const ap = autoPropOk(hit.pid); const at = nowLocal();
  const what = `대기 개선안 ${hit.pid} 에 묶음(같은 서명 사건 ${hit.from}, 개선안 ${hit.st}${ap.ok ? ', 자동 반영 순서 대기' : ap.why ? ', 승인 대기: ' + ap.why : ''}). Claude 조치 부르지 않음`;
  if (ap.ok) act(inc.id, { status: 'acting', proposal: hit.pid, handler: { by: 'autoapply', ref: hit.pid, at }, progressAt: at }, what);
  else needUser(inc.id, { proposal: hit.pid }, what, `대기 개선안 ${hit.pid} 반영 뒤에도 같은 문제가 다시 생기면 새 세션으로 1회 다시 조치`);
  say('note', { text: `${inc.id} 같은 서명 대기 개선안 ${hit.pid} 에 묶음. Claude 조치 없음` });
  return true;
}
/** 개선안 20261213002040_INC: 같은 점검 회차의 설치본 차이(S3) 사건인지. 서명이 둘 다 R12|S3| 로 시작하고, 사건 시각 차이 60초 안이고,
 *  detail 의 저장소 수정 시각(분)이 같으면 true. 실례 2026-12-12 23:52:11~14 S3 사건 4건(저장소 수정 시각 22:27 같음)이 Claude 를 2번 부름 */
function s3RepoAt(x) { const m = /저장소 \d+바이트 (\d{4}-\d{2}-\d{2} \d{2}:\d{2})/.exec(String((x && x.detail) || '')); return m ? m[1] : ''; }
function sameS3Round(a, b) {
  if (!a || !b || !/^R12\|S3\|/.test(String(a.sig || '')) || !/^R12\|S3\|/.test(String(b.sig || ''))) return false;
  const ma = Number(a.ms), mb = Number(b.ms); if (!ma || !mb || Math.abs(ma - mb) > 60000) return false;
  const ta = s3RepoAt(a); return !!ta && ta === s3RepoAt(b);
}
/** 개선안 20261128162907_SELF: 사건 개선안이 자동 반영 기준을 통과하는지. 반환 { ok, why }. 진행 상태(대기, 승인, 반영 중)가 아니거나 판정 못 하면 ok false(종전 승인 대기) */
function autoPropOk(id) {
  try {
    const p = id ? require('./orch-improve').get(id) : null; if (!p) return { ok: false, why: '' };
    if (!/^(pending|approved|applying)$/.test(String(p.status || ''))) return { ok: false, why: `개선안 상태 ${p.status}` };
    const e = require('./orch-selfcheck').autoEligible(p) || {}; return { ok: !!e.ok, why: e.ok ? '' : String(e.why || '') };
  } catch (ex) { errlog.note('orch-agent', 'autoPropOk', ex); return { ok: false, why: '' }; }
}

// 2026-12-04 사용자 지시 'VMO 의 사람 확인 필요도 미승인 대상 지정이 아니면 권장안으로 자동승인되도록'
//   사람 확인(need-user) 사건을 지금 기준으로 다시 봄. 1) 올린 개선안이 자동 반영 기준(사용자 금지 목록 밖)을 통과 = 조치 중(autoapply)으로 넘김
//   2) 개선안 없이 에이전트가 다음 행동(next_for_user)을 적음 = 그 행동을 권장안으로 1회 자동 조치(사건 열림 + 대기열)
//   제외 = 창 다시 로드, 알림 사건, 같은 서명 조치 상한 도달, 이미 권장안 자동 진행한 사건(autoRec), 금지 목록 대상, orch.needUserAuto false
const NEED_AUTO_WHY = '2026-12-04 사용자 지시: 사람 확인도 금지 대상이 아니면 권장안으로 자동 승인';
function recDenied(text) {
  let dk; try { dk = require('./orch-selfcheck').denyKeys(); } catch { dk = new Set(['asisSource', 'workMode', 'dbModeFeBe']); }
  const t = String(text || ''); let scope = 'DB_ONLY'; try { scope = String((require('./vibe-ctx').readHarnessOf(P()) || {}).repairScope || 'DB_ONLY'); } catch { /* 기본 DB MODE */ }
  // 개선안 20261217230705_SELF: AS-IS 원본 접두 = 선택한 프로젝트 paths.asisSrc(없으면 GSCM)
  let pre = 'GSCM'; try { pre = require('./orch-selfcheck').asisPrefix(P().root) || 'GSCM'; } catch { /* 기본 GSCM */ }
  const asisRe = new RegExp('(^|[^A-Za-z])' + pre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\//g, '[\\\\/]') + '[\\\\/]');
  if (dk.has('asisSource') && asisRe.test(t)) return 'AS-IS 소스';
  if (dk.has('workMode') && /repairScope|작업 모드 (값|변경)/.test(t)) return '작업 모드';
  if (dk.has('dbModeFeBe') && scope === 'DB_ONLY' && /nscm-(fe|be)[\\/]/.test(t)) return 'DB MODE 의 FE·BE';
  for (const k of dk) { if (k === 'outside' && /[A-Za-z]:[\\/]/.test(t)) return '저장소 밖 경로'; if (k === 'settings' && /\.claude[\\/]settings/.test(t)) return '.claude 설정'; if (k === 'hook' && /\.claude[\\/]hooks|Harness[\\/]hooks/.test(t)) return '실행 hook'; }
  return '';
}
function autoNeedUser() {
  if (!started || disposed) return 0; loadCfg(); if (cfg.needUserAuto === false || cfg.enabled === false) return 0; let n = 0;
  for (const inc of watch.list(200)) {
    if (inc.status !== 'need-user' || inc.reload || inc.notice || inc.autoRec || inc.cancelHold || (current && current.id === inc.id)) continue; // cancelHold = 업무 작업에서 중지한 화면 사건(orch-watch holdOnCancel, 개선안 20261210222929_SELF)
    try {
      const at = nowLocal();
      if (inc.proposal) {
        const a = autoPropOk(inc.proposal); if (!a.ok) continue;
        act(inc.id, { status: 'acting', autoRec: at, handler: { by: 'autoapply', ref: inc.proposal, at }, progressAt: at }, `사람 확인 → 자동 승인(권장안 = 개선안 ${inc.proposal} 자동 반영). ${NEED_AUTO_WHY}`); n++; continue;
      }
      const rec = String((inc.agent && inc.agent.next_for_user) || inc.rec || '').trim(); if (!rec) continue; // 2026-12-04 사용자 지시 '사람 확인 경로에 권장안을 남기도록': inc.rec = 코드 조치가 남긴 권장안
      if ((!inc.rec && attempts(inc.sig) >= cfg.agentMaxAttempts) || recDenied(rec)) continue; // 코드 조치 권장안은 조치 상한과 무관(사건마다 1회, autoRec)
      act(inc.id, { status: 'open', autoRec: at }, `사람 확인 → 자동 승인(권장안: ${rec.slice(0, 200)}). ${NEED_AUTO_WHY}`);
      const ex2 = `${REC_PFX}사람 확인 대신 VMO 자동 승인, ${NEED_AUTO_WHY}): ${rec}`; const q0 = queue.find(x => x.id === inc.id); // 이미 대기열에 있으면 지시만 붙임
      if (q0) { q0.extra = ex2; saveQueue(); setTimeout(drain, 50); } else enqueue(inc.id, false, ex2); n++;
    } catch (ex) { errlog.note('orch-agent', 'autoNeedUser', ex); }
  }
  return n;
}
let needTimer = null;

let notifier = null;
function notify(inc, what) { try { if (notifier) notifier(inc, what); } catch (ex) { errlog.note('orch-agent', 'notify', ex); } }

// 2026-12-16 사용자 지시(사건 조치가 이어지는 동안 BATCH JOB 항목, 게이트를 막는 안도 자리를 받게, 반영 차례와 사건 조치를 번갈아): 12-15 23:49~00:00 사건 대기 11건을 drain 이 자리를 놓지 않고 이어서 조치해
//   게이트를 막는 안 2건이 10번 '에이전트 자리 없음'으로 밀리고 BATCH JOB B20261212_192227 1번 항목이 차례를 받지 못함.
//   반영(prop_, repair_, BATCH JOB 범위 확정, 플랜)이 자리를 못 받으면 applyWantMs 를 적고, drain 은 다음 사건을 잡기 전에 자리를 놓고 orch.applyTurnHoldSec(기본 120초) 동안 사건을 시작하지 않음.
//   반영이 자리를 잡으면 기다림을 풂. 사람이 누른 조치가 대기열에 있으면 기다리지 않음. 0 = 종전(사건 대기열을 비울 때까지 자리를 놓지 않음)
const APPLY_LOCK = /^(?:prop_|repair_|batchintake|batchplan)/;
let applyWantMs = 0; let applyTurnUntil = 0; let turnT = null;
const turnHoldMs = () => { const n = Number(cfg.applyTurnHoldSec); return Number.isFinite(n) && n >= 0 ? n * 1000 : 120000; };
/** 반영이 자리를 못 받음(바쁨) */
function wantApply(id) { if (APPLY_LOCK.test(String(id))) applyWantMs = Date.now(); }
/** 반영이 자리를 잡음 = 기다림 풂 */
function gotApply(id) { if (APPLY_LOCK.test(String(id))) { applyWantMs = 0; applyTurnUntil = 0; } }
/** 지금 반영 차례로 자리를 비워 둘지. 10분 안에 자리를 못 받은 반영이 있고 사람이 누른 조치가 없으면 기다림 시작 */
function applyTurn() {
  if (queue.some(j => j.manual)) return false; const now = Date.now();
  if (applyTurnUntil > now) return true;
  if (turnHoldMs() > 0 && applyWantMs && now - applyWantMs < 600000) { applyTurnUntil = now + turnHoldMs(); applyWantMs = 0; say('note', { text: `사건 조치 대기 ${queue.length}건: 반영 차례로 자리를 ${Math.round(turnHoldMs() / 1000)}초 비워 둠` }); return true; }
  return false;
}
function turnLater() { if (turnT || disposed) return; turnT = setTimeout(() => { turnT = null; drain(); }, Math.max(50, applyTurnUntil - Date.now() + 50)); if (turnT.unref) turnT.unref(); }
async function drain() {
  if (busy || held || disposed) { if (!disposed && held && !parIncTry()) maybePrediag(); if (!disposed) markQueuedWait(held ? 'BATCH JOB 반영이 AI 자리 사용 중' : 'AI 자리 사용 중(앞 조치 먼저)'); return; }
  if (queue.length && applyTurn()) { markQueuedWait('반영 차례(사건 조치와 번갈아)'); turnLater(); return; } busy = true; // 개선안 20261201160652_VISION: 반영이 자리를 잡은 동안 = 읽기 전용 진단만 먼저
  try {
    while (queue.length && !disposed) {
      if (applyTurn()) { markQueuedWait('반영 차례(사건 조치와 번갈아)'); turnLater(); break; } // 반영이 기다리면 다음 사건 전에 자리를 놓음
      // 2026-12-02 사용자 지시 'BATCH JOB 사이 불필요한 대기 없이': 16:57:15 R12(VM 자가진단 결과 사건) 조치가 자리를 잡아 P1 GATE 판정 요청이 시작 못 함.
      //   R12 자동 조치는 BATCH JOB 일이 남아 있으면(orch-selfcheck batchYield) 대기열에 남겨 둠. 화면 실행 사건(R1 등)과 사람이 누른 실행은 그대로
      loadCfg(); const pk = pickJob('drain', g => g.why !== 'running'); if (!pk) break;
      const { job, g } = pk; queue.splice(queue.indexOf(job), 1); let cut = false; gateWait(job, g); // 개선안 20261204030245_SELF: 조치 시작 = 대기 사유 지움
      const inc = watch.get(job.id);
      // 개선안 20261130215843_VISION: 기다리는 사이 풀린 사건은 manual 이어도 시작하지 않음. 건너뛰는 사건은 AI 자리 기록(ai.slot)을 남기지 않음
      if (!inc || g.act === 'skip') { saveQueue(); if (inc && g.why === 'ended') say('note', { text: `${job.id} 은 기다리는 사이 ${inc.status}. 조치하지 않음` }); continue; }
      current = { id: inc.id, child: null, t0: Date.now(), manual: !!job.manual, extra: job.extra || '', ctx: { screens: [inc.screen].filter(Boolean), texts: [inc.title || '', inc.sig || '', inc.rule || ''].filter(Boolean) } }; slotEv('take', current); // 2026-11-23 ctx = 작업 중 입력 관련 판정 자료
      saveQueue(); // 개선안 20261130215843_VISION: current 를 정한 뒤 저장해야 실행 중 사건이 파일에 남음
      try {
        cut = (await incRun(job, inc, g)) === 'interrupted';
      } catch (e) { needUser(inc.id, null, `조치 중 오류: ${e.message}`, `조치 오류(${String(e.message).slice(0, 120)}) 원인이 VM 코드면 개선안으로 올리고, 아니면 새 세션으로 1회 다시 조치`); say('note', { text: `조치 오류 ${inc.id}: ${e.message}` }); }
      finally { slotEv('free', current); current = null; if (cut) queue.unshift(job); saveQueue(); } // 끝난 사건은 파일에서 빠지고 끊긴 사건은 맨 앞에 남음
    }
  } finally { busy = false; setTimeout(pumpAsk, 80); }
}
// ── 개선안 20261213033753_SELF(원래 안 20261211160727_SELF): 사건 조치 시작 판단 = incGate 한 곳 ──
//   종전 = drain, parIncTry, prediagTarget 이 판단 순서를 따로 들고 있어 한 곳을 고치면 나머지와 어긋남. 지금 = 세 호출부가 incGate 의 act 만 따름
//   act: code = AI 없이 코드 조치 · claude = Claude 조치 · outside = agentRules 밖, 담당 기록만 · skip = 조치하지 않음 · yield = 대기열에 남기고 waitReason 을 사건에 적음
//   why: none 사건 없음 · running 반영과 같이 조치 중 · status 열림 아님 · ended 풀린 사건 · off VMO 꺼짐 · agentOff 에이전트 꺼짐 · slot AI 자리 대기 · batch BATCH JOB 양보
//   mode(drain, par, prediag)는 판정을 바꾸지 않고 결과에 적기만 함. 사건 파일과 알림은 건드리지 않음(대기 사유 기록은 gateWait)
const gateManual = job => (job.manual ? true : String(job.extra || '').startsWith(REC_PFX) ? 'rec' : false); // claudeAction 셋째 인자. rec = 사람 확인 권장안 자동 진행(2026-12-04 사용자 지시)
function incGate(job, opts) {
  const o = opts || {}; const manual = !!job.manual; const R = (a, why, more) => Object.assign({ act: a, why, waitReason: '', mode: o.mode || 'drain' }, more || {});
  if (!o.codeDone && parInc.has(job.id)) return R('skip', 'running');
  if (o.slotWhy) return manual ? R('skip', 'slot') : R('yield', 'slot', { waitReason: o.slotWhy });
  const inc = watch.get(job.id); if (!inc) return R('skip', 'none');
  if (!o.codeDone) {
    // orch.incImmediate false 일 때만 BATCH JOB 에 양보(기본 true = 미루지 않음, 2026-12-10 사용자 지시). R1, 코드 조치 규칙, agentRules 밖, 지금 도는 화면, BATCH JOB 자신의 막힘 사건은 양보하지 않음
    //   첫 양보 시각(waitAt)부터 batchYieldMaxWaitMin 을 넘으면 양보하지 않음(개선안 20261204191531_INC)
    const now1 = inc.rule === 'R1' || QUICK_RULES.test(inc.rule) || !agentRuleOk(inc.rule) || (inc.rule !== 'R12' && liveScreen(inc.screen)) || OWN_BATCH_SIG.test(String(inc.sig || ''));
    if (!manual && cfg.incImmediate === false && !now1) {
      const k = `inc_${inc.rule || 'X'}`; const w0 = inc.waitAt ? Date.parse(String(inc.waitAt).replace(' ', 'T')) : 0; let y = '';
      try { y = require('./orch-selfcheck').batchYield(k, Number.isFinite(w0) && w0 > 0 ? w0 : Date.now()); } catch (e) { errlog.note('orch-agent', 'incGate', e); }
      if (y) return R('yield', 'batch', { waitReason: y, key: k });
    }
    if (!manual && inc.status !== 'open') return R('skip', 'status');
    if (/^(resolved|closed)$/.test(inc.status)) return R('skip', 'ended'); // 개선안 20261130215843_VISION: 기다리는 사이 풀린 사건은 manual 이어도 시작하지 않음
    if (manual) return /^(R6|R8|R9)$/.test(inc.rule) ? R('code', 'manual') : R('claude', 'manual');
    if (cfg.enabled === false) return R('skip', 'off'); // 사건 탭의 에이전트 버튼으로 직접 실행은 가능
    // 지시가 붙은 자동 조치(권장안 진행, 열린 일 장부 다시 넘김) = 코드 조치를 다시 돌리지 않음. 다시 돌리면 같은 사람 확인으로 되돌아감(20261204_111002_R7_ALL)
    if (!String(job.extra || '').trim() && QUICK_RULES.test(inc.rule)) return R('code', 'quick');
  }
  if (cfg.enabled === false || !cfg.agentEnabled) return R('skip', 'agentOff');
  return agentRuleOk(inc.rule) ? R('claude', 'auto') : R('outside', 'rule'); // 2026-11-23 개선안 20261123121302_SELF: agentRules 밖 = '에이전트 담당 아님' 기록 1건
}
/** incGate 결과를 사건의 대기 사유에 반영. yield = 사유 기록, 조치 시작(code, claude)과 그 밖 = 사유 지움 */
function gateWait(job, g) { if (g.act === 'yield') { if (g.key) yieldNote(g.key, g.waitReason); markWait(job.id, g.waitReason); } else if (g.why !== 'running' && g.why !== 'slot') clearWait(job.id); }
/** 대기열에서 다음에 다룰 사건. 양보하는 사건은 사유를 적고 남김 */
function pickJob(mode, ok) { for (const job of queue.slice()) { const g = incGate(job, { mode }); if (g.act === 'yield') { gateWait(job, g); continue; } if (ok(g)) return { job, g }; } return null; }
/** incGate 결과대로 사건 1건을 다룸. 반환 = claudeAction 결과('interrupted' = 끊김) */
async function incRun(job, inc, g, ro) {
  if (g.act === 'code') { if (await codeAction(inc) || job.manual) return ''; g = incGate(job, { mode: g.mode, codeDone: true }); }
  if (g.act === 'outside') { markOutside(inc); return ''; }
  if (g.act !== 'claude') return '';
  // 개선안 20261201160652_VISION: 자리가 먼저 나면 사전 진단 끝을 기다렸다가 이어감(AI 실행 겹침 없음). 기다리는 사이 풀린 사건은 조치하지 않음
  if (prediagRun) { say('note', { text: `${inc.id} 조치 전 사전 진단(${prediagRun.id}) 끝을 기다림` }); await prediagRun.promise; }
  const inc2 = watch.get(inc.id) || inc; if (/^(resolved|closed)$/.test(inc2.status)) { say('note', { text: `${inc.id} 은 사전 진단을 기다리는 사이 ${inc2.status}. 조치하지 않음` }); return ''; }
  return claudeAction(inc2, job.extra, gateManual(job), ro);
}
// ── 2026-12-10 사용자 지시 '수행 중인 작업을 감시하면서 오류나 버그가 있으면 즉시 보완' ──
//   종전 = BATCH JOB 반영이 AI 자리(held)를 잡은 동안 사건은 읽기 전용 사전 진단만, 보완은 반영이 끝난 뒤. 반영이 이어지면 사건 보완이 계속 밀림.
//   지금 = 반영이 자리를 잡은 동안에도 부하(CPU, 여유 메모리 = 반영 입장 기준 orch-selfcheck loadOk)가 허용하면 대기열 첫 사건을 wave 실행으로 바로 조치(incParMax 건까지).
//   대기열 항목은 끝날 때까지 파일에 남김(창이 다시 열리면 다시 조치). 반영 대상 파일 변경은 범위 밖 변경에서 뺌. 종전으로 = harness.json orch.incImmediate false
const parInc = new Map(); // 사건 id → 시작 ms
const normT = f => String(f || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\(.*\)$/, '').trim().toLowerCase();
function applyingTargets() { try { const im = require('./orch-improve'); return new Set((im.list() || []).filter(p => p && /^(approved|applying)$/.test(p.status)).flatMap(p => p.targets || []).map(normT)); } catch (e) { return new Set(); } }
function parIncOk() { if (cfg.incImmediate === false || cfg.enabled === false || !cfg.agentEnabled || parInc.size >= Math.max(1, Number(cfg.incParMax) || 1) || prediagRun) return false; try { const sc = require('./orch-selfcheck'); return typeof sc.loadOk === 'function' ? !!sc.loadOk() : false; } catch (e) { return false; } }
/** 반영이 자리를 잡은 동안 사건 1건을 같이 조치. 시작했으면 true */
function parIncTry() {
  if (!held || !parIncOk()) return false;
  const pk = pickJob('par', g => g.act === 'claude' || g.act === 'code'); if (!pk) return false;
  const { job, g } = pk; parInc.set(job.id, Date.now()); gateWait(job, g); say('note', { text: `${job.id} 반영과 같이 바로 조치 시작(부하 기준 안)` });
  (async () => {
    let cut = false;
    try {
      const inc = watch.get(job.id); if (!inc) return;
      cut = (await incRun(job, inc, g, { wave: `inc_${inc.id}` })) === 'interrupted';
    } catch (e) { needUser(job.id, null, `조치 중 오류: ${e.message}`, `조치 오류(${String(e.message).slice(0, 120)}) 원인이 VM 코드면 개선안으로 올리고, 아니면 새 세션으로 1회 다시 조치`); errlog.note('orch-agent', 'parInc', e); }
    finally { parInc.delete(job.id); if (!cut) { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); } saveQueue(); setTimeout(drain, 50); }
  })();
  return true;
}
// 개선안 20261123121302_SELF, 20261126183041_SELF: agentRules 밖 규칙(R12 등) = 사건마다 '에이전트 담당 아님' 기록 1건과 처리 담당(handler = 자가진단 selfdiag), 마지막 진행 시각(progressAt). 사건 상태는 열림 그대로. U3 는 이 필드를 읽음
function markOutside(inc) {
  const hd = inc.handler ? null : { handler: { by: 'selfdiag', ref: '', at: nowLocal() }, progressAt: nowLocal() };
  if (!(inc.actions || []).some(a => /^에이전트 담당 아님/.test(String(a.what || '')))) act(inc.id, hd, `에이전트 담당 아님: 규칙 ${inc.rule} 은 agentRules(${(cfg.agentRules || []).join(', ')}) 밖. 사건은 열린 채 둠`);
  else if (hd) watch.update(inc.id, hd, null);
}
// 개선안 20261204030244_SELF: AI 를 쓰지 않는 사건 처리 = AI 자리 대기 밖에서 바로.
//   종전 = R6~R9 코드 조치(프로세스, 포트, 파일 확인)와 agentRules 밖 담당 기록도 drain 의 busy 검사, BATCH JOB 양보 뒤에만 닿음(20261203_134320_R6_ALL 792분, 20261203_185814_R9_SCP0005 478분).
//   지금 = enqueue, restoreQueue 가 자동 사건(manual, 지시 없음)을 넣을 때 바로 처리. 코드 조치가 처리하면 대기열에 넣지 않음. AI 자리, 시간당 상한, BATCH JOB 순서는 그대로
const QUICK_RULES = /^(R6|R7|R8|R9)$/;
// 개선안 20261211133933_SELF: BATCH JOB 자신의 막힘 사건(R4 BATCH orphan, S13 U41)은 BATCH JOB 에 양보하지 않음. 양보하면 막힌 BATCH JOB 이 자기 사건을 기다림
const OWN_BATCH_SIG = /^(R4\|BATCH\||R12\|S13\|U41\|)/;
const quickRun = new Set(); // 코드 조치 중인 사건 id
/** 처리했거나(또는 처리 중) 대기열에 넣지 않을 때 true */
function quickPass(id) {
  if (disposed || quickRun.has(id)) return quickRun.has(id);
  loadCfg(); if (cfg.enabled === false) return false; // VMO 꺼짐 = 종전대로 대기열(drain 이 조치 없이 넘김)
  const inc = watch.get(id); if (!inc || inc.status !== 'open') return false;
  if (QUICK_RULES.test(inc.rule)) {
    quickRun.add(id);
    (async () => {
      let done = true;
      try { done = await codeAction(inc); }
      catch (e) { needUser(inc.id, null, `조치 중 오류: ${e.message}`, `조치 오류(${String(e.message).slice(0, 120)}) 원인이 VM 코드면 개선안으로 올리고, 아니면 새 세션으로 1회 다시 조치`); say('note', { text: `조치 오류 ${inc.id}: ${e.message}` }); }
      finally { quickRun.delete(id); }
      if (!done && !disposed) { queue.push({ id, manual: false, extra: '' }); saveQueue(); setTimeout(drain, 50); }
    })();
    return true;
  }
  if (cfg.agentEnabled && !agentRuleOk(inc.rule)) { markOutside(inc); return true; }
  return false;
}
/** 사건을 조치 대기열에 넣는다. manual = 사용자가 사건 탭에서 직접 실행(횟수·시간당 상한을 보지 않는다) */
// 2026-11-20: 대기열을 파일에 남긴다(.vibe/orch/agent_queue.json). 종전 메모리만 → 창 다시 로드 때 자가 복구가 넘긴 사건(R14 20261120_160650)이 사라져 진단되지 않음. init 이 되살림
function saveQueue() { try { writeJson(path.join(orchDir(), 'agent_queue.json'), queue.map(q => ({ id: q.id, manual: q.manual, extra: q.extra })).concat(current && current.id ? [Object.assign({ id: current.id, manual: !!current.manual, extra: current.extra || '', running: true }, current.attMs ? { attMs: current.attMs } : {})] : [])); } catch (ex) { errlog.note('orch-agent', 'saveQueue', ex); } }
// 개선안 20261201150350_SELF: 지금 조치 중인 사건(current)은 건너뜀. 종전 = 실행 중 사건도 열림으로 바뀌어 조치 중 올린 개선안이 담당(handler)을 붙임. 이전 창이 남긴 running 은 current 가 아니므로 되살림
function restoreQueue() { const a = readJson(path.join(orchDir(), 'agent_queue.json'), []); let n = 0; for (const q of Array.isArray(a) ? a : []) { if (current && current.id === q.id) continue; const inc = watch.get(q.id); if (!inc || /^(resolved|closed|ignored)$/.test(inc.status)) continue; if (inc.status === 'acting') { const cut = q.running && Number(q.attMs) > 0; if (cut) dropAttempt(inc.sig, Number(q.attMs)); watch.update(q.id, { status: 'open' }, { by: 'VMO', what: `창 다시 로드 뒤 에이전트 대기열 되살림(조치 중이던 사건 다시 진단${cut ? ', 끊긴 시도 1회 뺌' : ''})` }); } if (enqueue(q.id, !!q.manual, q.extra || '')) n++; } return n; }
// 2026-12-02 사용자 지시: 상단 '사람 확인' 줄에서 사건을 눌러 조치를 지시하면(사건 탭 에이전트 단추 = manual) 대기 중이어도 그 줄에서 뺌 = 사건 userAsked. 다시 need-user 가 되면 orch-watch update 가 지움
function markAsked(id) { try { const inc = watch.get(id); if (inc && inc.status === 'need-user' && !inc.userAsked) act(id, { userAsked: nowLocal() }, '사용자 조치 지시 접수. 에이전트 대기열에서 차례를 기다림', { by: '사용자' }); } catch (e) { errlog.note('orch-agent', 'markAsked', e); } }
function enqueue(id, manual, extra) { if (current && current.id === id) return false; { const q = queue.find(x => x.id === id); if (q) { if (!manual || q.manual) return false; q.manual = true; if (extra) q.extra = extra; saveQueue(); markAsked(id); setTimeout(drain, 50); return true; } } if (!manual && !String(extra || '').trim() && quickPass(id)) return true; if (manual) markAsked(id); if (manual) reopenForManual(id); queue.push({ id, manual: !!manual, extra: extra || '' }); saveQueue(); setTimeout(drain, 50); return true; }
/** 개선안 20261130215843_VISION: 풀린 사건을 사람이 사건 탭에서 실행하면 열림으로 바꾼 뒤 시작(restoreQueue 는 풀린 사건을 넣지 않음) */
function reopenForManual(id) { const inc = watch.get(id); if (inc && /^(resolved|closed)$/.test(inc.status)) act(id, { status: 'open' }, `사건 탭에서 직접 실행. ${inc.status} → open`); }
/** 2026-11-26 에이전트 탭 대화의 질문과 답을 파일로 남긴다(.vibe/orch/answers/<시각>.md · index.jsonl). 반환 = 저장소 기준 경로 또는 '' */
function saveAnswer(q, r) {
  try {
    const d = path.join(orchDir(), 'answers'); fs.mkdirSync(d, { recursive: true });
    const f = path.join(d, `${stampFile()}.md`); const rel = path.relative(P().root, f).split(path.sep).join('/');
    const md = [`# VMO 답변 ${nowLocal()}`, '', `- 결과: ${r && r.ok ? '완료' : `실패 exit ${r && r.code}`} · ${r && r.ms ? Math.round(r.ms / 1000) : 0}초`, `- 실행 기록: ${(r && r.log) || '-'}`, '', '## 질문', '', String(q || ''), '', '## 답', '', String((r && r.text) || '(답 없음)'), ''].join(String.fromCharCode(10));
    require('./fs-retry').writeFileSyncRetry(f, md, 'utf8');
    fs.appendFileSync(path.join(d, 'index.jsonl'), JSON.stringify({ at: nowLocal(), file: rel, ok: !!(r && r.ok), q: String(q || '').slice(0, 200), log: (r && r.log) || '' }) + String.fromCharCode(10), 'utf8');
    return rel;
  } catch (e) { errlog.note('orch-agent', 'saveAnswer', e); return ''; }
}
// 2026-12-10 R328(개선안 20261201113000_SELF): 중지 표시 대상 화면 = 사람이 쓴 문장(prompt-relate.humanText)에서 중지 낱말과 화면 ID 가 같은 문장에 있는 화면만.
//   붙여 넣은 로그의 '중단', stop 과 다른 문장의 화면 ID 는 표시하지 않음. 화면 ID 없는 지시는 표시하지 않음(종전 규칙 유지)
const STOP_WORD = /중지|멈춰|멈추|멈춤|정지|중단|stop|kill/i;
function stopScreensOf(text) {
  let h = ''; try { h = require('./prompt-relate').humanText(text); } catch (e) { errlog.note('orch-agent', 'humanText', e); return []; }
  const out = new Set();
  for (const s of h.split(/\r?\n|(?<=[.?!。])\s+/)) { if (STOP_WORD.test(s)) for (const id of (s.toUpperCase().match(/\b[A-Z]{2,4}\d{4}[A-Z]?\b/g) || [])) out.add(id); }
  return [...out];
}
/** 에이전트 탭 대화 — 사건 없이 질문·지시. 같은 세션을 이어 쓴다 */
async function ask(text) {
  if (busy || held) { // 2026-11-23 사용자: 기본 대기열. 현재 작업과 같은 안건(prompt-relate.judge)이면 응답 중이라도 바로 반영
    const jd = require('./prompt-relate').judge(text, relateCtx()); const t2 = /^[+>]/.test(String(text || '').trim()) && jd.text ? jd.text : text;
    if (!jd.related) return enqueueAsk(t2, `다른 안건으로 판단: ${jd.why}. 바로 넣으려면 대기열의 지금 보내기`);
    // 2026-11-26 사용자 지적('UI DESIGN 3개 제안을 요청 · 진행됐는지, 산출물이 있는지 확인할 방법 없음'): 사건 조치·개선안 반영 중인 응답에 넣으면 답이 그 실행의 결과 JSON 뒤에 묻혀 남지 않는다
    //   → 바로 넣기는 에이전트 탭 대화(current.id '대화') 응답일 때만. 그 밖에는 대기열에 넣고 끝나면 대화로 따로 보낸다(답은 answers 파일로 남음)
    if (current && current.id === '대화' && current.inject && current.inject(t2)) { if (current.ctx) current.ctx.texts.push(String(t2)); say('note', { text: `같은 안건으로 판단(${jd.why}). 진행 중인 응답에 바로 반영` }); return null; }
    if (current && current.id !== '대화') return enqueueAsk(t2, `지금은 ${current.id} 조치 중. 끝나면 대화로 따로 보냄(답은 .vibe/orch/answers 에 남음)`, true);
    return enqueueAsk(t2, `같은 안건(${jd.why}), 지금은 응답 입력이 닫혀 있음`, true);
  }
  text = String(text || '').replace(/^\s*[+>]\s*/, '');
  busy = true; current = { id: '대화', child: null, t0: Date.now(), ctx: { screens: [], texts: [String(text)] } }; slotEv('take', current); loadCfg();
  try {
    say('user', { text });
    // 2026-11-20: 중지 지시면 그 화면의 실행 끝을 사용자 중지로 본다(대화 동안 + 끝난 뒤 30초). 화면 ID 가 없는 지시는 표시하지 않는다(다른 화면 실패를 가리지 않게)
    const stopScr = stopScreensOf(text); // 2026-12-10 R328: 붙여 넣은 줄 빼고 같은 문장 안의 중지 낱말, 화면 ID 만
    if (stopScr.length) { try { watch.markUserStop(stopScr, Date.now() + (cfg.agentTimeoutMin || 30) * 60000, '에이전트 대화'); } catch (e) { errlog.note('orch-agent', 'markUserStop', e); } }
    const r = await runClaude(`.claude/agents/vm-orchestra.md 의 조치 등급과 지킬 것을 따른다. 사건 없이 온 사용자 지시이므로 결과 JSON 은 생략하고 답만 쓴다. 실행 중인 화면을 멈추거나 다시 실행할 때는 프로세스를 직접 끊지 말고 .vibe/orch/stop_requests/ 에 요청 파일을 쓴다(vm-orchestra.md '실행 중지와 다시 실행').\n\n${text}`, { resume: chatSession || undefined, label: '에이전트 대화' });
    if (stopScr.length) { try { watch.markUserStop(stopScr, Date.now() + 30000, '에이전트 대화'); } catch (e) { errlog.note('orch-agent', 'markUserStop', e); } }
    if (r.session) chatSession = r.session; if (!r.ok && /No conversation found|session.*not found/i.test(r.stderr || '')) chatSession = '';
    if (r.limited) { say('end', { ok: false, text: require('./ai-gate').blockText(r, 'VMO 대화') }); return r; } // 2026-12-07 상한 넘음 = 대화도 멈춤
    const ans = saveAnswer(text, r);
    say('end', { ok: r.ok, text: (r.ok ? `답변 완료 · ${Math.round(r.ms / 1000)}s` : `실패 exit ${r.code} ${r.stderr || ''}`) + (ans ? ` · 답변 파일 ${ans}` : '') });
    return r;
  } finally { slotEv('free', current); current = null; busy = false; setTimeout(drain, 50); setTimeout(pumpAsk, 120); }
}
// ── 프롬프트 대기열(에이전트 탭) ──
const askQ = []; let askSeq = 0;
function postQ() { const m = { type: 'agentQueue', items: askQ.map(x => ({ qid: x.qid, text: x.text })) }; for (const fn of listeners) { try { fn(m); } catch (ex) { errlog.note('orch-agent', 'listener', ex); } } }
function queueList() { return askQ.map(x => ({ qid: x.qid, text: x.text })); }
function enqueueAsk(text, why, front) { const it = { qid: ++askSeq, text: String(text) }; if (front) askQ.unshift(it); else askQ.push(it); say('note', { text: `대기열에 넣음(${front ? '맨 앞' : `${askQ.length}번째`}${why ? `, ${why}` : ''}). 진행 중인 작업이 끝나면 자동으로 보냅니다: ${String(text).replace(/\s+/g, ' ').slice(0, 80)}` }); postQ(); return null; }
/** 2026-11-23 작업 중 입력 관련 판정 자료: 대화면 그 지시문, 사건 조치면 사건 화면 ID · 규칙 · 문구 */
function relateCtx() { return current && current.ctx ? current.ctx : { screens: [], texts: [] }; }
function pumpAsk() { if (disposed || busy || held || !askQ.length) return; /* 개선안 20261201033700_SELF: 닫히는 창에서 대기열 대화를 새로 띄우지 않음 */ const it = askQ.shift(); postQ(); say('note', { text: `대기열 전송(남은 ${askQ.length}건)` }); ask(it.text); }
function removeQueued(qid) { const i = askQ.findIndex(x => x.qid === qid); if (i >= 0) { askQ.splice(i, 1); postQ(); } }
/** 지금 보내기: 진행 중인 응답에 추가 지시로 넣는다. 넣을 수 없으면 대기열 맨 앞으로 옮긴다 */
function sendQueuedNow(qid) {
  const i = askQ.findIndex(x => x.qid === qid); if (i < 0) return false; const it = askQ[i];
  if (!busy) { askQ.splice(i, 1); postQ(); ask(it.text); return true; }
  if (current && current.inject && current.inject(it.text)) { askQ.splice(i, 1); postQ(); return true; }
  askQ.splice(i, 1); askQ.unshift(it); postQ(); say('note', { text: '지금 넣을 수 없음(응답이 끝나는 중). 대기열 맨 앞으로 옮겼습니다' }); return false;
}
/** VMO 켜고 끄기 — tools/Harness/harness.json orch.enabled. 끄면 감시기가 사건을 만들지 않고 자동 조치·자동 분석도 하지 않는다(서버·로그·직접 지시는 그대로) */
function setEnabled(on) {
  const f = require('./vibe-ctx').harnessFileOf(P()); let s; try { s = fs.readFileSync(f, 'utf8'); } catch (e) { return { ok: false, why: e.message }; }
  const v = on ? 'true' : 'false'; const m = /"orch"\s*:\s*\{/.exec(s); if (!m) return { ok: false, why: 'harness.json 에 orch 절 없음' };
  const end = s.indexOf('}', m.index); const block = s.slice(m.index, end); let t;
  if (/"enabled"\s*:\s*(true|false)/.test(block)) t = s.slice(0, m.index) + block.replace(/("enabled"\s*:\s*)(true|false)/, `$1${v}`) + s.slice(end);
  else { const nl = s.includes('\r\n') ? '\r\n' : '\n'; t = s.slice(0, m.index + m[0].length) + `${nl}    "enabled": ${v},` + s.slice(m.index + m[0].length); }
  try { JSON.parse(t.replace(/^\uFEFF/, '')); fs.writeFileSync(f + '.tmp_orch', t, 'utf8'); replaceFile(f + '.tmp_orch', f); } catch (e) { try { fs.unlinkSync(f + '.tmp_orch'); } catch { } errlog.note('orch-agent', 'setEnabled', e); return { ok: false, why: e.message }; }
  loadCfg(); say('note', { text: on ? 'VMO 켬. 감시, 자동 조치, 자동 분석 다시 시작' : 'VMO 끔. 감시, 자동 조치, 자동 분석 멈춤(서버, 로그, 직접 지시는 그대로)' }); evt('orch.toggle', { on: !!on });
  return { ok: true, on: !!on };
}
/** 사건 자동 조치를 BATCH JOB 뒤로 미룰지.
 *  2026-12-03 사용자 지적 'BATCH JOB 다음 작업이 바로 시작하지 못함': 09:57:17~10:02:59 R5 사건 조치 4건(11-20, 11-25 에 끝난 옛 실행)이 자리를 잡아 BATCH JOB 이 7분 멈춤.
 *  종전 = R12 만 미룸. 지금 = R1(화면 실행 실패, 다시 실행까지 하는 자가 회복)과 지금 도는 체인, 프로세스와 같은 화면의 사건만 바로 조치, 나머지는 미룸.
 *  미룬 사건도 batchYield 의 orch.batchYieldMin(기본 30분) 동안 끝난 항목이 없으면 미루지 않음 */
function liveScreen(scr) { if (!scr) return false; try { const s = require('./orch-state').snapshot(); return [...(s.chains || []), ...(s.procs || [])].some(c => c.screen === scr); } catch (e) { return false; } }
function yieldInc(job) { if (cfg.incImmediate !== false) return false; /* 2026-12-10 사용자 지시 '오류나 버그가 있으면 즉시 보완': 미루지 않음(반영과는 applyWithAgent, parInc 로 같이 돎). 종전 = orch.incImmediate false */ try { const inc = watch.get(job.id); if (!inc || inc.rule === 'R1' || QUICK_RULES.test(inc.rule) || !agentRuleOk(inc.rule) || (inc.rule !== 'R12' && liveScreen(inc.screen))) return false; if (OWN_BATCH_SIG.test(String(inc.sig || ''))) return false; /* 개선안 20261204030244_SELF: 양보는 Claude 조치 대상(agentRules 안)만 */ const k = `inc_${inc.rule || 'X'}`; const w0 = inc.waitAt ? Date.parse(String(inc.waitAt).replace(' ', 'T')) : 0; const y = require('./orch-selfcheck').batchYield(k, Number.isFinite(w0) && w0 > 0 ? w0 : Date.now()); /* 개선안 20261204191531_INC: 첫 양보 시각(waitAt)부터 batchYieldMaxWaitMin 넘으면 양보 안 함 */ if (y) { yieldNote(k, y); markWait(job.id, y); } return !!y; } catch (e) { return false; } }
const yieldSeen = new Map(); // 양보 알림은 같은 일마다 10분에 1번
function yieldNote(id, why) { const k = String(id).replace(/_\d.*$/, ''); const t = yieldSeen.get(k) || 0; if (Date.now() - t < 600000) return; yieldSeen.set(k, Date.now()); say('note', { text: `${k} 보류: ${why}` }); }
/** 다른 모듈(orch-improve.js)이 Claude 를 쓸 때: 사건 조치와 겹치지 않게 한 번에 1건. 바쁘면 { busy: true } */
async function withLock(id, fn) {
  if (busy || held) { if (held && held.id === id && (held.side || current === held.cur)) return await fn(); wantApply(id); return { busy: true }; } // 자리를 잡아 둔 같은 일은 그대로 진행(자리는 reserve 쪽이 놓음)
  { const L = aiLimit({ id }); if (L.stop) { limitNote(L, `VMO 자동 AI 작업(${String(id).replace(/_\d.*$/, '')})`); return { busy: true, limit: true, why: L.why }; } } // 2026-11-24 AI 주간 한도 멈춤 = 보류(busy 와 같게 다음에 다시)
  { let y = ''; try { const sc = require('./orch-selfcheck'); y = sc.batchYield ? sc.batchYield(id) : ''; } catch (e) { y = ''; } if (y) { yieldNote(id, y); return { busy: true, yielded: true, why: y }; } } // 2026-12-02 사용자 지시 '자가진단이 BATCH JOB 을 막지 않게'(orch-selfcheck.js batchYield)
  busy = true; gotApply(id); current = { id, child: null, t0: Date.now() }; const slotCur = current; slotEv('take', slotCur);
  try { return await fn(); } finally { slotEv('free', slotCur); current = null; busy = false; saveQueue(); setTimeout(drain, 50); } // 2026-12-15 사용자 지시: 자리를 놓을 때 대기열 파일도 다시 씀(23:09:18 에 적힌 prop_20261215011508_SELF 실행 중 표시가 23:13:45 반영 끝 뒤에도 남았음)
}
// 2026-11-23 개선안 20261123145412_VISION(반영 차례 장부): 개선안 반영은 에이전트 자리를 먼저 잡고 게이트를 돌린다.
//   종전 = 게이트(약 100~200초) 뒤 withLock 에서 자리를 요청해, 그 사이 다른 일이 자리를 잡으면 게이트만 쓰고 보류됐다(11-23 '반영 전 게이트' 다음 '반영 보류' 9쌍)
let held = null;
// 개선안 20261216213338_SELF(원래 안 20261212131316_INC): 사건 조치나 점검이 자리를 쓰는 동안에도 자동 반영(prop_*)은 부하 기준 안이면 held 만 따로 잡음(side). 대화 중, applyWithAgent false, 부하 초과, 이미 held 면 거절 사유를 돌려줌. '' = 잡을 수 있음
function sideWhy(id) {
  if (!busy && !held) return '';
  const own = current ? String(current.id || '') : held ? String(held.id || '') : '';
  const no = `AI 자리 사용 중(${own || '-'})`;
  if (held || !/^prop_/.test(String(id)) || !current || current.id === '대화' || cfg.applyWithAgent === false) return no;
  try { const sc = require('./orch-selfcheck'); return typeof sc.loadOk === 'function' && sc.loadOk() ? '' : no; } catch (e) { return no; }
}
/** 따로 잡은 자리(side)인지. 단독 반영 실행이 앞 일의 current.child 를 덮지 않게 wave 로 돌림 */
function sideHeld(id) { return !!(held && held.side && (!id || held.id === id)); }
/** 시험용: 지금 자리 상태 { current id, childPid, heldSide } */
function _slot() { return { current: current ? String(current.id || '') : '', childPid: current && current.child ? current.child.pid || 0 : 0, heldSide: !!(held && held.side) }; }
/** 자리 잡기. 바쁘면 null. 잡으면 표(token)를 돌려주고, 같은 id 의 withLock 은 이 자리 안에서 바로 실행된다. 앞 일이 쓰는 중이면 sideWhy 가 '' 일 때만 따로 잡음 */
function reserve(id, opts) { if (busy || held) { if (sideWhy(id)) { wantApply(id); return null; } { const L = aiLimit({ id }); if (L.stop) { limitNote(L, (opts && opts.manual) ? 'VMO 반영(사람 지시)' : 'VMO 자동 반영'); return null; } } gotApply(id); const sc = { id, child: null, t0: Date.now(), reserved: true, side: true }; held = { id, cur: sc, side: true }; slotEv('take', sc); return held; } { const L = aiLimit({ id }); if (L.stop) { limitNote(L, (opts && opts.manual) ? 'VMO 반영(사람 지시)' : 'VMO 자동 반영'); return null; } } /* 2026-12-07 사용자 지시: 상한을 넘으면 사람 지시 반영도 멈춤 */ busy = true; gotApply(id); current = { id, child: null, t0: Date.now(), reserved: true }; held = { id, cur: current }; slotEv('take', current); setTimeout(maybePrediag, 50); return held; }
// ── 개선안 20261201160652_VISION: 반영이 자리를 잡은 동안 난 사건의 읽기 전용 사전 진단(prediag) ──
//   종전 = release 뒤에만 첫 조치. 12-01 사건 06:58:45 → 조치 07:16:12, 11-30 사건 13:52:14 → 조치 14:15:10(그 사이 반영 게이트 2회 각 338~385초)
//   held 가 있고 대기열에서 다음에 꺼낼 사건이 agentRules 대상이며 화면 또는 실행 번호가 있으면 Read, Glob, Grep 만 쓰는 실행 1건(wave prediag_<사건>)으로 원인, 근거, 고칠 파일을 사건 prediag 에 저장함.
//   파일 수정, 프로세스 중지, 다시 실행은 종전처럼 자리를 얻은 뒤 claudeAction 에서만 함. 자리 1개에 사전 진단 1건. 실패, 끊김은 기록만 하고 종전 조치로 진행
const PREDIAG_TOOLS = 'Read,Glob,Grep';
const PREDIAG_NOTE = '이번 실행은 개선안 반영이 자리를 잡은 동안 하는 읽기 전용 사전 진단임. 파일 수정, 프로세스 중지, 다시 실행, 중지 요청 파일 쓰기, 개선안 등록을 하지 않음. 쓸 수 있는 도구는 Read, Glob, Grep. vm-orchestra.md 의 결과 JSON 대신 마지막에 {"cause_class":"","cause":"","evidence":["파일:줄 또는 기록 근거"],"fix_files":["고칠 파일"]} 형식의 json 코드 블록 1개만 냄. 조치는 자리가 난 뒤 조치 실행이 이 결과를 받아서 함';
let prediagRun = null; // { id, wave, promise } 지금 도는 사전 진단
function prediagTarget() {
  if (!held || held.pd || disposed || prediagRun || !queue.length) return null;
  loadCfg(); if (cfg.enabled === false || !cfg.agentEnabled) return null;
  const pk = pickJob('prediag', () => true); if (!pk || pk.g.act !== 'claude') return null; // drain 이 다음에 꺼낼 사건이 Claude 조치 대상일 때만
  const job = pk.job; const inc = watch.get(job.id); if (!inc || inc.status !== 'open') return null;
  if (!(inc.screen || (inc.evidence && inc.evidence.runId))) return null;
  if (inc.prediag && inc.prediag.status === 'done') return null;
  if (LG().observing(inc.rule)) return null;                                     // 관찰 모드 = 조치하지 않는 규칙
  { const L = aiLimit(); if (L.stop) { limitNote(L, '사전 진단'); return null; } }
  if (!job.manual) {
    if (attempts(inc.sig) >= cfg.agentMaxAttempts) return null;
    if (runTimes.filter(t => Date.now() - t < 3600000).length >= cfg.agentMaxPerHour) return null;
  }
  return { job, inc };
}
let hostLag = null; try { hostLag = require('./host-lag'); } catch { hostLag = null; } // 2026-12-03 멈춤 기록(host-lag.js): 이 작업 이름을 멈춘 구간 기록에 남김
const lag = (n, fn) => (hostLag ? hostLag.wrap(n, fn) : fn());
function maybePrediag() { return lag('VMO 사전 진단 대상 찾기', maybePrediagHere); }
function maybePrediagHere() {
  let t = null; try { t = prediagTarget(); } catch (e) { errlog.note('orch-agent', 'prediagTarget', e); return null; } if (!t) return null;
  const inc = t.inc; held.pd = inc.id; runTimes.push(Date.now());               // 시간당 횟수에 1건으로 셈
  const wave = `prediag_${inc.id}`; const at = nowLocal(); const t0 = Date.now();
  act(inc.id, { prediag: { status: 'running', at } }, '반영 중이라 진단 먼저 시작(읽기 전용. 파일 수정, 중지, 다시 실행은 자리가 난 뒤 조치에서 함)');
  say('note', { text: `${inc.id} 반영 중이라 진단 먼저 시작` });
  const promise = (async () => {
    let r = null; try { r = await module.exports.runClaude(buildPrompt(inc, PREDIAG_NOTE), { wave, screen: inc.screen, label: `${inc.rule} 사전 진단 ${inc.title || ''}`.trim(), allowedTools: PREDIAG_TOOLS, permissionMode: 'default' }); } catch (e) { r = { ok: false, why: e.message, text: '' }; }
    try {
      const out = r ? lastJsonBlock(r.text) : null; const sec = Math.round((Date.now() - t0) / 1000); const log = (r && r.log) || '';
      const wrote = ((r && r.tools) || []).filter(n => !/^(Read|Glob|Grep)$/.test(String(n)));
      if (r && r.ok && out && out.cause) {
        const pd = { status: 'done', at, sec, log, cause_class: String(out.cause_class || 'unknown'), cause: String(out.cause).slice(0, 1000), evidence: (Array.isArray(out.evidence) ? out.evidence : [out.evidence]).filter(Boolean).map(String).slice(0, 12), fix_files: (Array.isArray(out.fix_files) ? out.fix_files : []).map(String).slice(0, 20) };
        act(inc.id, { prediag: pd }, `사전 진단 끝 ${sec}초. 원인 ${pd.cause_class}: ${pd.cause.slice(0, 200)}${pd.fix_files.length ? ` · 고칠 파일 ${pd.fix_files.slice(0, 5).join(', ')}` : ''}`, { log });
      } else {
        const why = r && r.stoppedBy ? `끊김(${r.stoppedBy})` : !r || !r.ok ? `실패(${r && r.timedOut ? '시간 초과' : `exit ${r ? r.code : '-'}${r && r.why ? ' ' + r.why : ''}`})` : '결과 JSON 없음';
        act(inc.id, { prediag: { status: 'fail', at, sec, log, why } }, `사전 진단 ${why}. 종전 조치로 진행${wrote.length ? ` · 읽기 밖 도구 ${wrote.join(', ')}` : ''}`, { log });
      }
    } catch (e) { errlog.note('orch-agent', 'prediagEnd', e); }
  })().finally(() => { prediagRun = null; });
  prediagRun = { id: inc.id, wave, promise };
  return prediagRun;
}
/** claudeAction 지시문에 넣는 사전 진단 결과. 없거나 실패면 '' */
function prediagNote(inc) {
  const pd = inc && inc.prediag; if (!pd || pd.status !== 'done') return '';
  return `[사전 진단 ${pd.at}, 반영 중 읽기 전용] 원인 ${pd.cause_class}: ${pd.cause}${pd.evidence && pd.evidence.length ? ` · 근거 ${pd.evidence.join(' / ')}` : ''}${pd.fix_files && pd.fix_files.length ? ` · 고칠 파일 ${pd.fix_files.join(', ')}` : ''}. 같은 조사를 되풀이하지 않고 이 근거가 지금도 맞는지만 확인한 뒤 조치`;
}
/** 자리 놓기. 잡은 표만 놓는다 */
function release(tok) { if (!tok || held !== tok) return false; slotEv('free', tok.cur); if (tok.side) { held = null; if (!busy) { saveQueue(); setTimeout(drain, 50); setTimeout(pumpAsk, 120); } return true; } /* 개선안 20261216213338_SELF: 따로 잡은 자리는 held 만 비움(앞 일의 busy, current 그대로) */ held = null; if (current === tok.cur) current = null; busy = false; saveQueue(); setTimeout(drain, 50); setTimeout(pumpAsk, 120); return true; } // saveQueue = 대기열 파일의 실행 중 표시를 지움(withLock 과 같음)
const waveRuns = new Map(); // 병렬 반영 중인 실행(안 번호 → { child, run })
// 2026-12-08 VMO 역할 담당자(orch-roles.js): 역할 작업 실행(wave role_*)은 에이전트 중지에서 빼고 stopWave 로 1건씩 끊음
function stopWave(wave, by) { const w = waveRuns.get(wave); if (!w) return false; if (w.run && !w.run.stoppedBy) w.run.stoppedBy = by || '중지 요청'; try { cp.spawn('taskkill', ['/pid', String(w.child.pid), '/T', '/F']); } catch { } return true; }
function stop(by) {
  const agentWaves = [...waveRuns.entries()].filter(([k]) => !/^role_/.test(String(k))).map(([, w]) => w);
  if (agentWaves.length) { for (const w of agentWaves) { if (w.run && !w.run.stoppedBy) w.run.stoppedBy = by || '중지 요청'; try { cp.spawn('taskkill', ['/pid', String(w.child.pid), '/T', '/F']); } catch { } } say('note', { text: `중지 요청(병렬 ${agentWaves.length}건)` }); return true; }
  if (current && current.child) { if (current.run && !current.run.stoppedBy) current.run.stoppedBy = by || '중지 요청'; try { cp.spawn('taskkill', ['/pid', String(current.child.pid), '/T', '/F']); } catch { } say('note', { text: '중지 요청' }); return true; } return false; }

function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function feedList() { return feed.slice(); }
function status() { loadCfg(); return { on: cfg.enabled !== false, mode: cfg.agentPermissionMode || 'acceptEdits', askQueued: askQ.length, busy: busy || !!held, current: current ? current.id : '', queued: queue.length, enabled: !!cfg.agentEnabled, perHour: runTimes.filter(t => Date.now() - t < 3600000).length, maxPerHour: cfg.agentMaxPerHour }; }

/** opts: paths()(root·vibeDir·claude·claudeModel) · serverSvc · loadQuick()(quick.json 항목 배열) · notify(inc, what) */
function init(opts) {
  if (started) return; started = true; disposed = false;
  getPaths = opts.paths; serverSvc = opts.serverSvc || null; loadQuick = opts.loadQuick || null; notifier = opts.notify || null;
  loadCfg(); pruneSnaps(); try { require('./orch-ledger').init({ paths: getPaths, serverSvc }); } catch (ex) { errlog.note('orch-agent', 'ledgerInit', ex); }
  watch.on((inc, isNew) => {
    // 묶음 사건(같은 죽은 잠금 반복)은 횟수만 올라가도 그 잠금 파일은 지운다(주인 PID 없음 재확인 뒤)
    try { if (inc.rule === 'R2' && inc.evidence && inc.evidence.deadLock && cfg.enabled !== false) { const w = removeDeadLock(inc.evidence.deadLock); if (w) watch.update(inc.id, {}, { by: 'VMO', what: w, grade: 'A' }); } } catch (ex) { errlog.note('orch-agent', 'onIncident', ex); }
    // 2026-11-20: 화면 진입 실패 반복(R13)은 자가 복구(orch-heal.js)가 먼저 코드로 처리하고, 풀지 못하면 그쪽에서 enqueue 한다
    // 2026-11-20: 중지 뒤 계속 실행(R14)도 자가 복구가 먼저 프로세스를 끊고 체인 중지를 다시 보낸다. 재발하면 그쪽에서 enqueue(중지 경로 결함 진단)
    if (isNew && !inc.notice && inc.rule !== 'R15' && LG().observing(inc.rule)) { try { watch.update(inc.id, {}, { by: 'VMO', what: `${inc.rule} 관찰 모드: 에이전트 조치하지 않음(오판 확정 뒤 개선안 반영 완료 때까지 · Health S14)` }); } catch (ex) { errlog.note('orch-agent', 'observe', ex); } return; }
    if (isNew && !((inc.rule === 'R13' || inc.rule === 'R14') && !inc.notice)) enqueue(inc.id, false);
  });
  if (!needTimer && opts.needAutoMs !== 0) { needTimer = setInterval(() => { autoNeedUser(); if (held && queue.length) drain(); }, opts.needAutoMs || 60000); if (needTimer.unref) needTimer.unref(); } /* 2026-12-10 1분마다 반영 중 같이 조치할 사건도 다시 봄(부하가 내려가면 시작) */ // 2026-12-04 사람 확인 사건 1분마다 다시 판정
  setTimeout(() => { try { const n = restoreQueue(); if (n) say('note', { text: `창 다시 로드 뒤 에이전트 진단 대기열 ${n}건 되살림` }); } catch (ex) { errlog.note('orch-agent', 'restoreQueue', ex); } drain(); }, opts.restoreDelayMs != null ? opts.restoreDelayMs : 5000); // 2026-11-20
}
/** 개선안 20261205150557_VISION 단계 3: VMO 엔진 프로세스용. 대기열, 타이머, 사건 구독 없이 경로만 정함(orch-improve.js 가 agent.paths() 로 개선안 폴더를 찾음). init 을 이미 불렀으면 그대로 둠 */
function setPaths(fn) { if (!getPaths && typeof fn === 'function') getPaths = fn; return !!getPaths; }
function dispose() { started = false; disposed = true; if (needTimer) { clearInterval(needTimer); needTimer = null; } stop('VS Code 종료'); }

/** 대기열 다시 보기(BATCH JOB 뒤로 미룬 R12 를 꺼냄). 바쁘거나 비었으면 아무것도 안 함 */
function kick() { if (queue.length && (!busy || (held && !disposed))) setTimeout(drain, 50); } // 2026-12-10 반영이 자리를 잡은 동안에도 같이 조치할 사건을 다시 봄(parIncTry)
module.exports = { _turn: () => ({ applyWantMs, applyTurnUntil }), applyTurn, sameIssueDone, stopScreensOf, stopWave, autoNeedUser, recDenied, kick, saveAnswer, aiLimit, limitNote, SKILL_NOTE, skillNote, restoreQueue, saveQueue, queueList, removeQueued, sendQueuedNow, setEnabled, init, setPaths, dispose, on, feedList, status, enqueue, ask, stop, revert, lastJsonBlock, jsonParseError, jsonOrRetry, bgWaitEnd, BG_CONT_NOTE, buildPrompt, snapshot, diffAfter, otherChains, otherTalks, historyRan, judgeOutside, codeAction, DEF, runClaude, withLock, reserve, release, sideWhy, sideHeld, _slot, maybePrediag, prediagNote, prediagRunning: () => (prediagRun ? prediagRun.id : ''), say, gitDirty, gitDirtyAsync, _gitDirtyNames: gitDirtyNames, GIT_STAT_CHUNK, loadCfg, ALLOWED_TOOLS, LEAN_USED, leanTools, yieldInc, incGate, pickJob, OWN_BATCH_SIG, paths: () => P() };
