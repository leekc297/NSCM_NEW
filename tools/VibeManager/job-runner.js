// 2026-11-19 VMO P8: JobRunner — 업무 1개(quick.json 항목)를 화면 여러 개에 실행한다(업무 작업창의 실행기).
//   화면마다 ChainRunner(chain-runner.js) 1개를 만들어 돌린다. 창이 없어도 돌고, 상태는 .vibe/jobs/<작업번호>/job.json 에 남는다.
//   · 순차 실행(maxPar 1). 같은 화면이 다른 곳(Workbench·다른 작업)에서 실행 중이면 그 화면을 뒤로 미루고 다음 화면부터 한다
//   · 실패 처리: continue = 실패 화면을 표시하고 다음 화면 계속 / stop = 첫 실패에서 중단
//   · 일시 중지 = 실행 중 화면은 끝까지, 새 화면은 시작 안 함 · 중지 = 실행 중 화면도 중지
//   · 이어서 실행 = 끝나지 않은 화면만 · 실패분만 다시 = 실패·중지 화면만
//   · VS Code 를 닫았다 열면 실행 중이던 작업은 '중단됨'으로 읽힌다(실행 중이던 화면은 대기로 되돌린다) → 이어서 실행
//   · 끝나면 .vibe/jobs/<작업번호>/SUMMARY.md(화면별 결과·소요·실패 원인 1줄)
//   사건 기록: job.start · job.item.start · job.item.end · job.end (.vibe/orch/events.jsonl)
'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const { ChainRunner } = require('./chain-runner');
const state = require('./orch-state');
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DONE = new Set(['done', 'warn', 'hold', 'fail', 'cancel', 'skip']);     // 끝난 화면 상태
const STATUS_KO = { wait: '대기', busy: '다른 곳에서 실행 중', admit: '입장 대기', run: '실행', done: '완료', warn: '완료(경고)', hold: '사람 확인 필요', fail: '실패', cancel: '중지', skip: '건너뜀', slowhold: '시간 초과 보류', slowskip: '시간 초과 SKIP' }; // 개선안 20261213170901_SELF(R589): 시간 상한으로 멈춘 화면은 summaryOf 에서 slowhold, slowskip 으로 따로 셈
const JOB_KO = { idle: '시작 전', running: '실행 중', pausing: '일시 중지 중', paused: '일시 중지', stopped: '중지', interrupted: '중단됨', done: '끝남' };

let api = null;                                   // extension.js wbApi()
const jobs = new Map();                           // id → { job, runners: Map(screen → ChainRunner), loop: Promise|null, logs: Map(screen → [text]) }
const listeners = new Set();                      // fn(jobId, kind, data)

const two = n => String(n).padStart(2, '0');
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; };
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
// R311(개선안 20261201212257_SELF): 입장 대기(admit), 다른 곳에서 실행 중(busy) 으로 바뀐 시각을 waitAt 에 남김. 사유만 바뀌면 유지. 실행, 대기, 중지로 바뀌면 지움
function setWait(s, st, why) { const ch = s.status !== st || s.summary !== why; if (s.status !== st || !s.waitAt) s.waitAt = nowLocal(); s.status = st; s.summary = why; if (ch && s.id) wbRunChanged(s.id); } // 개선안 20261204190219_SELF: 상태, 사유가 바뀌면 Workbench 입장 대기 표시 갱신
function clearWait(s) { delete s.waitAt; if (s.id) wbRunChanged(s.id); }
const P = () => api.paths();
const jobsDir = () => path.join(P().vibeDir, 'jobs');
const jobDir = id => path.join(jobsDir(), id);
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const LG = () => { try { const l = require('./orch-ledger'); if (!l.ready()) l.init({ paths: () => P() }); return l; } catch (e) { return { note() { return ''; }, observing() { return false; }, tick() { return {}; }, stats() { return { byRule: {}, falses: [], observe: {}, total: 0, overdue: 0 }; } }; } }; // 2026-11-20 개입 장부(orch-ledger.js)
function evt(type, data) { try { if (orchEv) { orchEv.init(P().vibeDir); orchEv.emit(type, data); } } catch { } }
function emit(jobId, kind, data) { for (const fn of listeners) { try { fn(jobId, kind, data); } catch (ex) { errlog.note('job-runner', 'listener', ex); } } }
const noResume = (k, v) => (k === 'resumable' || k === 'resume' || k === 'failResume' ? undefined : v); // 개선안 20261202043220_VISION: s.failResume 도 원장에서 읽는 값 // 재개 원장: 재개 표시(s.resume, job.resumable)는 원장에서 읽는 값이라 job.json 에 저장하지 않음
function save(job) { try { fs.mkdirSync(jobDir(job.id), { recursive: true }); fs.writeFileSync(path.join(jobDir(job.id), 'job.json'), JSON.stringify(job, noResume, 2), 'utf8'); } catch (ex) { errlog.note('job-runner', 'save', ex); } emit(job.id, 'job', job); }
const normId = s => String(s || '').trim().toUpperCase();
/** 2026-11-30 사용자: VMW 화면 목록에서 쓰지 않는 메뉴를 빼고 잘못된 ID 를 바꿈. tools/Harness/rules/vmw_screen_rules.csv(id, rule exclude|alias, to, reason) → Map(id → { rule, to, reason }) */
//   개선안 20261201185119_SELF: 공용 screen-rules.js 로 읽음. exclude, alias 행만 씀(keep 행은 화면을 빼지 않음)
function screenRules() { try { return require('./screen-rules').read(P(), ['exclude', 'alias']); } catch { return new Map(); /* 실행기 초기화 전 = 규칙 없음 */ } }
/** 끝나지 않았거나 실패한 화면 중 쓰지 않는 메뉴 = 건너뜀. 반환 = 바꾼 수 */
//   2026-12-01 R307(개선안 20261130154218_SELF_2): 뺀 화면 = s.out(전체 건수에서 뺌) · h 를 주면(실행 중 loop) 실행 중 화면도 중지 요청 · 실행할 화면이 alias 면 새 ID 를 대기로 추가
function outText(r) { return r.rule === 'alias' ? `대상 아님. ${r.to} 로 바뀜: ${r.reason}` : `대상 아님: ${r.reason}`; }
function markOut(s, r) { s.out = true; s.status = 'skip'; s.step = ''; s.why = ''; s.summary = outText(r); }
function applyScreenRules(job, h) {
  if (!job || job.unit === 'module') return 0; const m = screenRules(); let n = 0; const add = [];
  for (const s of job.screens) {
    const r = m.get(s.id); if (!r || s.out) continue;
    const run = s.status === 'run' && h && h.runners.has(s.id); if (!run && !/^(wait|busy|admit|fail|cancel)$/.test(s.status)) continue;
    if (r.rule === 'alias' && r.to && !/^(fail|cancel)$/.test(s.status)) add.push(r.to);
    if (run) { s.out = true; if (!h.outReq) h.outReq = new Map(); h.outReq.set(s.id, r); stopScreen(s.id, '화면 규칙', outText(r), job.id); } else markOut(s, r);
    n++;
  }
  if (add.length) { const item = findItem(job.itemLabel); if (item && item.subIds === true) for (const id of add) if (!m.has(id) && !job.screens.some(x => x.id === id)) { job.screens.push(newScreen(id)); writeInputs(item, job, [id]); } }
  return n;
}
function newScreen(id) { return { id, status: 'wait', step: '', actor: '', sec: 0, summary: '', why: '', md: '', startedAt: '', endedAt: '', tries: 0 }; }
/** 업무 입력값을 단위(화면, 모듈)마다 item.inputsFile 에 씀 */
function writeInputs(item, job, ids) {
  const inputs = job.inputs || {}; if (!item.inputsFile || !Object.keys(inputs).length) return;
  for (const u of ids) { const f = path.join(P().root, String(item.inputsFile).replace(/\$\{id\}/g, u)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(Object.assign({ jobId: job.id, module: u, at: nowLocal() }, inputs), null, 1), 'utf8'); }
}
/** 입력 칸 perScreen: 화면 파일이 있는지. files = 경로 무늬(폴더 '*' = 이름이 _ 로 시작하지 않는 폴더 1단계, '#' = 숫자 1자리), idFrom = 다른 화면 ID 로 저장된 파일을 찾는 CSV(id 열 → column 열). ui_design.py find_captures 와 같은 규칙 */
function hasPerScreen(ps, id) {
  let cid = id;
  if (ps.idFrom) try {
    const L = fs.readFileSync(path.join(P().root, ps.idFrom.file), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map(x => (x.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g) || []).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '')));
    const k = L[0].indexOf('id'), v = L[0].indexOf(ps.idFrom.column); const r = L.slice(1).find(x => normId(x[k]) === id); if (v >= 0 && r && normId(r[v])) cid = normId(r[v]);
  } catch { /* 규칙 파일 없음 = 화면 ID 그대로 */ }
  return (ps.files || []).some(pat => {
    const seg = String(pat).replace(/\$\{id\}/g, cid).split('/'); const base = seg.pop(); let dirs = [P().root];
    for (const s of seg) dirs = s !== '*' ? dirs.map(d => path.join(d, s)) : dirs.flatMap(d => { try { return fs.readdirSync(d).filter(n => !n.startsWith('_')).map(n => path.join(d, n)); } catch { return []; } });
    const re = new RegExp('^' + base.replace(/[.+?^${}()|[\]\\*]/g, '\\$&').replace(/#/g, '\\d') + '$', 'i');
    return dirs.some(d => { try { return fs.readdirSync(d).some(n => re.test(n)); } catch { return false; } });
  });
}
/** TO-BE 메뉴(menu.csv)의 mnu_id 목록. 파일이나 mnu_id 열이 없으면 빈 Set */
function menuIds() {
  const out = new Set(); const f = path.join(P().tobeOutDir || path.join(P().root, 'Doc', 'tobefacts'), 'db', 'menu.csv');
  let L = []; try { L = fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/); } catch { return out; }
  const cells = x => (x.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g) || []).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').trim());
  const k = cells(L[0] || '').map(c => c.toLowerCase()).indexOf('mnu_id'); if (k < 0) return out;
  for (const x of L.slice(1)) { const v = normId(cells(x)[k]); if (v) out.add(v); }
  return out;
}
/** 개선안 20261201195806_SELF: ui_design_split.csv 의 화면 ID → meta_id(사내 메뉴 ID). ui_design.py asis_id_of 와 같은 규칙. 파일이나 열이 없으면 빈 Map */
function metaIds() {
  const out = new Map(); let L = [];
  // 개선안 20261217230708_SELF: 규칙 폴더 = paths().rulesDir(없으면 harness.json 위치의 rules)
  try { const p = P(); const rd = (p && p.rulesDir) || path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'rules'); L = fs.readFileSync(path.join(rd, 'ui_design_split.csv'), 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean); } catch { return out; }
  const cells = x => (x.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g) || []).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').trim());
  const h = cells(L[0] || '').map(c => c.toLowerCase()); const ki = h.indexOf('id'), km = h.indexOf('meta_id'); if (ki < 0 || km < 0) return out;
  for (const x of L.slice(1)) { const c = cells(x); const id = normId(c[ki]), m = normId(c[km]); if (id && m) out.set(id, m); }
  return out;
}
function rulesMtime() { try { return fs.statSync(require('./screen-rules').file(P())).mtimeMs; } catch { return 0; /* 목록 없음 */ } }
/** 실행 중 규칙 파일이 바뀌었을 때만 적용. 뺀 화면이 있으면 저장하고 job.scope(새 total) 사건을 남김 */
function checkRules(h) {
  const mt = rulesMtime(); if (mt === h.rulesMt) return 0; h.rulesMt = mt; const job = h.job;
  const was = new Set(job.screens.filter(s => s.out).map(s => s.id)); const had = new Set(job.screens.map(s => s.id));
  const n = applyScreenRules(job, h); if (!n) return 0; save(job);
  evt('job.scope', { job: job.id, label: job.itemLabel, total: summaryOf(job).total, removed: job.screens.filter(s => s.out && !was.has(s.id)).map(s => s.id), added: job.screens.filter(s => !had.has(s.id)).map(s => s.id) });
  return n;
}
/** 붙여 넣은 글에서 화면 ID 뽑기(중복 제거 · 순서 유지) */
function parseIds(text) { const out = []; for (const m of String(text || '').toUpperCase().matchAll(/\b[A-Z]{2,4}\d{4}[A-Z]?\b/g)) if (!out.includes(m[0])) out.push(m[0]); return out; }

function loadQuickItems() { const promptPanel = require('./prompt-panel'); const p = P(); return promptPanel.loadQuick(p.extDir, p.root).groups.flatMap(g => g.items || []); }
/** 업무 작업창에서 고를 수 있는 업무 = quick.json 항목 중 batch: true 이고 창 없이 돌릴 수 있는 종류 */
//   P10: 화면을 만들거나 고치는 업무(생성·보완 체인)는 작업 모드가 UI/DB MODE 일 때만 고를 수 있다. DB MODE 에서는 목록에 사유와 함께 비활성으로 보인다
function batchItems() {
  const wbm = require('./workbench'); let db = false; try { db = !!wbm.workMode(P()).db; } catch { }
  return loadQuickItems().filter(it => it.batch === true && ChainRunner.supports(it)).map(it => {
    const gen = isGenItem(it);
    return { label: it.label, label_en: it.label_en || '', kind: it.kind, hint: it.hint || '', gen, disabled: gen && db, why: gen && db ? 'DB MODE: 화면을 만들거나 고치는 업무는 UI/DB MODE 에서만 실행' : '', newScreen: !!it.newScreen, selfAdmit: isSelfAdmit(it), maxPar: Math.floor(Number(it.maxPar) || 0), maxClaude: Math.floor(Number(it.maxClaude) || 0),
      unit: it.unit === 'module' ? 'module' : 'screen', modules: Array.isArray(it.modules) ? it.modules : [], moduleLabels: it.moduleLabels || {}, jobInputs: Array.isArray(it.jobInputs) ? it.jobInputs : [], // 2026-11-23 사용자 매뉴얼: 모듈 단위 업무 + 입력 칸
      hasAsk: stepsOf(it).some(st => !!st.askUser), askText: (stepsOf(it).find(st => !!st.askUser) || {}).askUser || '', steps: stepsOf(it).length, stepNames: stepsOf(it).map(st => String(st.title || (st.task ? st.task : (st.claudeOf || 'AI Agent'))).slice(0, 80)), stepConds: stepsOf(it).map(st => !!(st.optional || st.ifJsonGt || st.ifPrevRan || st.ifLoopRan || st.askUser || st.loop || st.late)), claudeSteps: stepsOf(it).filter(st => !st.task).length };
  });
}
// 화면을 만들거나 고치는 업무인가 — 생성 체인(workbench.isGenChain) 또는 quick.json 항목의 "uiWork": true
function isGenItem(it) { try { return it.uiWork === true || (it.kind === 'chain' && require('./workbench').isGenChain(it)); } catch { return it.uiWork === true; } }
function stepsOf(it) { return it.kind === 'chain' ? (it.steps || []) : it.kind === 'claude' ? (it.flow || []) : []; }
function findItem(label) { return loadQuickItems().find(x => x.label === label) || null; }
// 2026-11-26 R130 개선안 20261124040954_SELF_4: VMW 실행기도 Workbench 에서 고른 모델을 씀. 활성 창 → 보이는 창 → 마지막에 연 창 순서로 getState().model. 없으면 '' (실행기가 설정값 p.claudeModel 사용)
function wbModel() {
  try {
    const ws = [...require('./workbench')._mirror.panels()].filter(w => w && w.getState); if (!ws.length) return '';
    const pick = ws.find(w => w.panel && w.panel.active) || ws.find(w => w.panel && w.panel.visible) || ws[ws.length - 1];
    return String((pick.getState() || {}).model || '').trim();
  } catch (e) { errlog.note('job-runner', 'wbModel', e); return ''; }
}

/** 작업 만들기. opts: itemLabel · screens[] · onFail('continue'|'stop') · autoAnswer(bool) · mode('seq') · maxPar */
/** 업무 itemLabel 로 실행 중인 작업의 끝나지 않은 화면(모듈 묶음은 나눔) → Map(단위 → 작업 번호). except = 뺄 작업 번호 */
function activeUnits(itemLabel, except) { const m = new Map(); for (const h of jobs.values()) { const j = h.job; if (!h.loop || j.itemLabel !== itemLabel || j.id === except) continue; for (const u of openUnits(j)) m.set(u, j.id); } return m; }
function openUnits(job) { return job.screens.filter(s => !DONE.has(s.status)).flatMap(s => (job.unit === 'module' ? s.id.split('_') : [s.id])); }
/** 2026-12-03 R319: units 중 같은 업무의 다른 작업에서 실행 중(대기 포함)인 첫 단위 → { unit, job, all: [단위] } 또는 null */
function dupOf(job, units) { const act = activeUnits(job.itemLabel, job.id); const all = units.filter(u => act.has(u)); return all.length ? { unit: all[0], job: act.get(all[0]), all: all.map(u => `${u}(작업 ${act.get(u)})`) } : null; }
function create(opts) {
  const item = findItem(opts.itemLabel); if (!item) throw new Error(`업무 항목 없음: ${opts.itemLabel}`);
  if (!ChainRunner.supports(item)) throw new Error(`창 없이 실행할 수 없는 종류: ${item.kind}`);
  { let db = false; try { db = !!require('./workbench').workMode(P()).db; } catch { } if (db && isGenItem(item)) throw new Error('DB MODE: 화면을 만들거나 고치는 업무는 UI/DB MODE 에서만 실행'); }
  const ids = []; const modUnit = item.unit === 'module'; const mods = (item.modules || []).map(normId);
  for (const s of opts.screens || []) { const id = normId(s); if ((modUnit ? mods.includes(id) : (/^[A-Z]{2,4}\d{4}[A-Z]?$/.test(id) || (item.subIds === true && /^[A-Z]{2,4}\d{4}_\d{2}$/.test(id)))) && !ids.includes(id)) ids.push(id); }
  if (!modUnit) { const m = screenRules(); for (let i = ids.length - 1; i >= 0; i--) { const r = m.get(ids[i]); if (!r) continue; if (r.rule === 'alias' && r.to && item.subIds === true && !ids.includes(r.to)) ids[i] = r.to; else ids.splice(i, 1); } }
  if (!ids.length) throw new Error(modUnit ? '모듈이 없습니다' : '화면이 없습니다');
  // 2026-12-01 사용자: 실행 여부가 보이지 않아 다시 누르면 같은 화면이 두 번 실행됨 → 같은 업무로 실행 중(대기 포함)인 화면은 뺌. 남는 화면이 없으면 만들지 않음
  const dup = []; if (opts.dedupe) { const act = activeUnits(item.label); for (let i = ids.length - 1; i >= 0; i--) if (act.has(ids[i])) dup.unshift(ids.splice(i, 1)[0]); if (!ids.length) throw Object.assign(new Error(`이미 실행 중: ${dup.join(', ')}`), { dup, job: act.get(dup[0]) }); }
  // 2026-11-23 사용자: 모듈 2개 이상 = 문서 1개(순서 DM, SCP, SSP, SYSTEM = item.modules 순서) → 단위 1개 'DM_SYSTEM'
  // 2026-11-26 개선안 20261126120156_SELF: 사용자 매뉴얼(usermanual), 운영자 매뉴얼(opsmanual) = 모듈마다 문서 1개(item.modules 순서로 단위를 나눔). lookupmig, perfbatch 묶음은 그대로
  const splitMods = modUnit && /^(usermanual|opsmanual)$/.test(String(item.chainId || ''));
  if (splitMods && ids.length > 1) { const ord = mods.filter(m => ids.includes(m)); ids.length = 0; ids.push(...ord); }
  if (modUnit && !splitMods && item.combine === true && ids.length > 1) { const one = mods.filter(m => ids.includes(m)).join('_'); ids.length = 0; ids.push(one); }
  // 2026-11-23 사용자 매뉴얼: 업무 입력값(jobInputs) 검사 → 단위(모듈)마다 item.inputsFile 에 씀(체인 단계 스크립트가 읽음)
  const inputs = {}; for (const f of item.jobInputs || []) { const raw = (opts.inputs || {})[f.name]; // 2026-11-23 multi = 파일 여러 개(경로 목록)
    const v = f.multi ? (Array.isArray(raw) ? raw : String(raw == null ? '' : raw).split(String.fromCharCode(10))).map(x => String(x).trim()).filter(Boolean) : String(raw == null ? '' : raw).trim();
    if ((f.multi ? !v.length : !v) && f.optional !== true) throw new Error(`입력 빠짐: ${f.label || f.name}`);
    if (f.type === 'file') for (const x of f.multi ? v : (v ? [v] : [])) if (!fs.existsSync(x)) throw new Error(`파일 없음: ${f.label || f.name} = ${x}`);
    if ((f.type === 'checks' || f.type === 'select') && Array.isArray(f.options)) { const ok = f.options.map(o => String(o.v)); for (const x of f.multi ? v : (v ? [v] : [])) if (!ok.includes(String(x))) throw new Error(`고를 수 없는 값: ${f.label || f.name} = ${x}`); } // 2026-11-24 선택형 입력
    inputs[f.name] = v; }
  let id = `J${stamp()}`; let n = 1; while (fs.existsSync(jobDir(id)) || jobs.has(id)) id = `J${stamp()}_${++n}`;
  const job = { id, itemLabel: item.label, kind: item.kind, status: 'idle', mode: opts.mode === 'par' ? 'par' : 'seq', maxPar: Math.max(1, Number(opts.maxPar) || 1), onFail: opts.onFail === 'stop' ? 'stop' : 'continue', autoAnswer: opts.autoAnswer === true, model: String(opts.model || '').trim() || wbModel(), // 2026-11-26 R130: 작업을 만들 때 VMU 모델 저장
    unit: modUnit ? 'module' : 'screen', inputs, createdAt: nowLocal(), startedAt: '', endedAt: '', note: '', screens: ids.map(newScreen) };
  { const pf = (item.jobInputs || []).filter(f => f.perScreen); if (pf.length) job.missingInputs = modUnit ? [] : ids.filter(u => pf.some(f => !(Array.isArray(inputs[f.name]) ? inputs[f.name].length : inputs[f.name]) && !hasPerScreen(f.perScreen, u))); } // 개선안 20261130124711_INC: 화면별 파일이 없는 화면(알림용, 실행은 막지 않음)
  if (item.subIds === true && !modUnit) { const mn = menuIds(); const mt = mn.size ? metaIds() : new Map(); job.unknownScreens = mn.size ? ids.filter(u => !mn.has(u) && !mn.has(mt.get(u))) : []; } // 개선안 20261130132125_INC: 사내 메뉴에 없는 화면(알림용, 실행은 막지 않음). 메뉴 자료가 없으면 검사하지 않음
  writeInputs(item, job, ids);
  jobs.set(id, { job, runners: new Map(), loop: null, logs: new Map() }); save(job);
  if (dup.length) Object.defineProperty(job, 'dup', { value: dup }); // 저장하지 않는 값(시작 알림용)
  return job;
}
// 2026-11-20 작업 재개: 창 다시 로드로 끊긴 화면의 체인 진행 기록(workbench.resumable) → s.resume = { from, of, at, label }. 화면 카드와 작업 재개 단추가 쓴다
// 개선안 20261125000907_VISION 재개 원장: 재개 표시는 원장(workbench.ledgerView 'vmw')에서 매번 읽는다. 화면 상태(대기 여부)와 상관없고 job.json 에는 저장하지 않는다(save 가 뺌).
//   종전 = 화면 상태가 '대기'일 때만 붙이고 아니면 지워 저장 → 입장 대기 중 화면 갱신이 표시를 지움(2026-11-20 18:35 J20261120_180409). 지금 실행 중인 화면만 표시하지 않음
function resumeMap(jobId) { const m = {}; try { for (const r of require('./workbench').ledgerView(P(), 'vmw', jobId)) if (!m[r.screen]) m[r.screen] = r; } catch (e) { errlog.note('job-runner', 'resumeMap', e); } return m; }
function decorate(job) { if (!job || !job.screens) return job; const m = resumeMap(job.id); const h = jobs.get(job.id); for (const s of job.screens) { const r = !(h && h.runners && h.runners.has(s.id)) && !DONE.has(s.status) ? m[s.id] : null; if (r) { let pl = { text: '', restart: false }; try { pl = require('./workbench').resumePlan(P(), api, r); } catch (e) { errlog.note('job-runner', 'resumePlan', e); } s.resume = { runId: r.runId, from: r.resumeFrom, of: r.steps, at: dfmt.fmtDT(r.interruptedAt || ''), label: r.label, what: pl.text, restart: pl.restart }; } /* 2026-11-20 이어갈 지점 · 재시작 여부 */ else delete s.resume; } job.resumable = job.screens.filter(s => s.resume).length; decorateFail(job, h); return job; }
/** 개선안 20261202043220_VISION: 실패로 끝난 화면의 실패 단계 기록 → s.failResume = { runId, from, pos, name, at, why, resumeN, max }. VMW 카드의 [이어서 실행] 버튼이 씀 */
function failMap(jobId) { const m = {}; try { for (const r of require('./workbench').ledgerView(P(), 'failed', jobId)) { const k = String(r.screen || '').toUpperCase(); if (!m[k]) m[k] = r; } } catch (e) { errlog.note('job-runner', 'failMap', e); } return m; }
function decorateFail(job, h) {
  const fm = failMap(job.id); let mx = 2; try { mx = LG().rerunMax ? LG().rerunMax() : 2; } catch { /* 기본 2 */ }
  for (const s of job.screens) { const r = s.status === 'fail' && !(h && h.runners && h.runners.has(s.id)) ? fm[s.id] : null; if (r) s.failResume = { runId: r.runId, from: r.resumeFrom, pos: r.failPos || r.resumeFrom, name: r.curName || '', at: dfmt.fmtDT(r.failedAt || ''), why: r.failWhy || '', resumeN: Number(r.resumeN) || 0, max: mx }; else delete s.failResume; }
}
function get(id) { const h = jobs.get(id); if (h) return decorate(h.job); const j = readJson(path.join(jobDir(id), 'job.json'), null); if (j) { adopt(j); return decorate(j); } return null; }
// 파일에서 읽은 작업을 메모리에 올린다. 실행 중으로 적혀 있으면 이 프로세스가 돌리던 것이 아니므로 '중단됨'으로 바꾼다
function adopt(job) {
  if (jobs.has(job.id)) return jobs.get(job.id).job;
  // 2026-11-27 S13|U13|nolog|J20261127_103949: 이전 확장 호스트(pid 22584)가 12:50:24 응답 없음 → 12:57:12 종료되어 dispose 가 돌지 못해 chain.end(aborted), user.stop 줄이 없음.
  //   새 호스트가 '실행 중' 작업을 중단으로 바꿀 때 job.cut 1줄(작업, 끊긴 화면, job.json 마지막 저장 시각)을 남겨 U13 이 중단 기록으로 셈
  if (/^(running|pausing)$/.test(job.status)) { let lastMs = 0; try { lastMs = fs.statSync(path.join(jobDir(job.id), 'job.json')).mtimeMs; } catch { } const cutScr = job.screens.filter(s => !DONE.has(s.status) && /^(run|admit|busy)$/.test(s.status)).map(s => s.id); evt('job.cut', { job: job.id, screens: cutScr.length ? cutScr : job.screens.filter(s => !DONE.has(s.status)).map(s => s.id), was: job.status, lastSaved: lastMs ? nowLocal(lastMs) : '', why: '이전 VS Code 창이 중단 기록 없이 끝남(다시 로드, 응답 없음, 강제 종료)' }); }
  if (/^(running|pausing)$/.test(job.status)) { job.status = 'interrupted'; job.interruptedAt = nowLocal(); job.note = 'VS Code 창을 닫거나 다시 로드해 중단됨. 이어서 실행으로 남은 화면을 실행'; for (const s of job.screens) if (!DONE.has(s.status)) { if (s.status === 'run' || s.status === 'admit' || s.status === 'busy') { if (s.flow) for (const f of s.flow.steps || []) if (f.st === 'run' || f.st === 'repair') f.st = 'cut'; s.status = 'wait'; clearWait(s); s.step = ''; s.summary = '중단됨. 다시 실행 대상'; } } }
  // 2026-11-20 S13 U9 실측: 창 다시 로드(dispose)는 작업 상태만 '중단됨'으로 바꾸고 화면 7개(J20261120_003352·054831·060728)를 '실행 중'으로 남겼다 → 불러올 때 화면 상태도 맞춘다
  let fixed = false; if (/^(interrupted|stopped|done)$/.test(job.status)) for (const s of job.screens) if (s.status === 'run' || s.status === 'admit' || s.status === 'busy') { const st = job.status === 'stopped'; s.status = st ? 'cancel' : 'wait'; clearWait(s); s.step = ''; s.prog = ''; s.actor = ''; s.summary = st ? '중지됨' : '중단됨. 다시 실행 대상'; fixed = true; }
  jobs.set(job.id, { job, runners: new Map(), loop: null, logs: new Map() });
  if (applyScreenRules(job)) fixed = true;
  if (job.status === 'interrupted' || fixed) save(job);
  return job;
}
/** 최근 작업 목록(파일 기준, 최신 먼저) */
// 2026-11-27 사용자 지적 U17 후속(조정 세션 3acd3c, 감지기 orch-usercheck jobListShown): 종전에는 최신 limit 개 폴더 중 job.json 을 읽지 못한 작업을 말없이 뺐고,
//   limit 밖 실행 중 작업은 VMW 목록에서 고를 수 없었음. → 읽지 못한 작업 = '기록 깨짐' 항목(status broken)으로 보이고 vm_errors 에 1번 기록,
//   limit 밖이라도 running, interrupted, pausing, paused 작업은 목록 끝에 포함
const LIST_ACTIVE_RE = /^(running|interrupted|pausing|paused)$/;
const brokenNoted = new Set();
// 개선안 20261214230648_VISION: 목록 고르기 기준을 list 와 listIds 가 같이 씀. 최신 lim 개 = 전부(기록 깨짐 포함), 그 밖 = running, interrupted, pausing, paused 만
function pickListNames(dir, lim) {
  let names = []; try { names = fs.readdirSync(dir).filter(n => /^J\d{8}_\d{6}/.test(n)).sort().reverse(); } catch { }
  return names.map((n, i) => ({ n, i })).filter(({ n, i }) => {
    if (i < lim) return true;
    const h = jobs.get(n); const raw = h ? h.job : readJson(path.join(dir, n, 'job.json'), null);
    return !!raw && LIST_ACTIVE_RE.test(String(raw.status || ''));
  });
}
// 읽기 전용 id 목록(엔진 프로세스처럼 init 없이 부르는 곳용). 작업을 메모리에 올리거나 상태를 바꾸거나 파일을 쓰지 않음
function listIds(vibeDir, limit) {
  const lim = limit || 30; const dir = path.join(vibeDir, 'jobs');
  return pickListNames(dir, lim).map(({ n }) => { const h = jobs.get(n); return h && h.job && h.job.id ? String(h.job.id) : n; });
}
const ready = () => !!api;
function list(limit) {
  const lim = limit || 30;
  let dir = ''; try { dir = jobsDir(); } catch { return []; }
  const out = [];
  pickListNames(dir, lim).forEach(({ n, i }) => {
    const j = get(n);
    if (j) { out.push(summaryOf(j)); return; }
    if (i >= lim) return;
    let why = 'job.json 없음'; try { const t = fs.readFileSync(path.join(jobDir(n), 'job.json'), 'utf8'); try { JSON.parse(t.replace(/^﻿/, '')); why = 'job.json 읽기 실패'; } catch { why = 'job.json JSON 깨짐'; } } catch { /* 파일 없음 */ }
    if (!brokenNoted.has(n)) { brokenNoted.add(n); errlog.note('job-runner', 'list', `${n} ${why}: VMW 목록에 '기록 깨짐'으로 표시`); }
    out.push({ id: n, itemLabel: `기록 깨짐(${why})`, status: 'broken', createdAt: '', startedAt: '', endedAt: '', total: 0, counts: {}, note: why });
  });
  return out;
}
function summaryOf(job) { const c = {}; const inS = job.screens.filter(s => !s.out); for (const s of inS) { const k = s.slow && (s.status === 'hold' || s.status === 'skip') ? 'slow' + s.status : s.status; c[k] = (c[k] || 0) + 1; } return { id: job.id, itemLabel: job.itemLabel, status: job.status, createdAt: job.createdAt, startedAt: job.startedAt, endedAt: job.endedAt, total: inS.length, out: job.screens.length - inS.length, counts: c, note: job.note || '' }; }

function busyElsewhere(job, screen) { // 같은 화면이 VMU 나 다른 작업에서 체인 실행 중인가(같은 화면은 한 번에 1개)
  try { return state.snapshot().chains.some(c => c.screen === screen && c.job !== job.id); } catch { return false; }
}
function pushLog(h, screen, text) { let a = h.logs.get(screen); if (!a) { a = []; h.logs.set(screen, a); } a.push(text); if (a.length > 1500) a.splice(0, a.length - 1500); }

// 2026-11-20 사용자 지적 '스크립트 1/7 의 시작상태에서 진도가 나가지 않는 것으로 보임': 체인 1단계 안에 run_verify 8단계, 세부 41개, 시험 80개, AI 묶음 224개가 있는데 화면 카드에는 [1] 만 보였다.
//   로그 줄에서 진행을 읽어 s.prog 에 담는다(파일 저장은 2초에 1번). 표시 = 단계 i/N · 세부 j/M 이름 · 시험 n/N · AI 묶음 k/K · 대기 사유
function parseProg(pg, text) {
  let hit = false;
  for (const line of String(text).split(/\r?\n/)) {
    let m;
    if ((m = /^\[단계 (\d+)\/(\d+)\] ([^—\n]+)/.exec(line))) { pg.stage = `${m[1]}/${m[2]} ${m[3].trim().slice(0, 40)}`; pg.sub = ''; pg.test = ''; pg.ai = ''; pg.wait = ''; hit = true; }
    else if ((m = /^\[세부 (\d+)\/(\d+)\] (\S+)/.exec(line))) { pg.sub = `${m[1]}/${m[2]} ${m[3]}`; pg.wait = ''; hit = true; }
    else if ((m = /^Running (\d+) tests? using/.exec(line))) { pg.testN = Number(m[1]); pg.testDone = 0; pg.test = `0/${m[1]}`; hit = true; }
    else if (pg.testN && (m = /^  (?:ok|x|✘|-) +(\d+) /.exec(line))) { pg.testDone = Math.max(pg.testDone || 0, Number(m[1])); pg.test = `${pg.testDone}/${pg.testN}`; pg.wait = ''; hit = true; }
    else if ((m = /AI 판정 검토 묶음 (\d+)\/(\d+)/.exec(line))) { pg.ai = `${m[1]}/${m[2]}`; hit = true; }
    else if ((m = /동시 AI Agent 세션 상한 (\d+)개 사용 중/.exec(line))) { pg.wait = `AI Agent 세션 자리(상한 ${m[1]}개 사용 중)`; hit = true; } // 2026-11-30 카드에 AI 자리 대기를 보임
    else if (/AI Agent 세션 자리 확보/.test(line)) { pg.wait = ''; hit = true; }
    else if ((m = /^\[WAIT\] (.+)/.exec(line))) { pg.wait = m[1].slice(0, 80); hit = true; }
    else if ((m = /^\[수정분 범위\] (\S+) · (.+)/.exec(line))) { pg.delta = (m[1] === 'partial' ? '수정분: ' : m[1] === 'none' ? '수정분 재측정 없음: ' : '수정분 → 전체: ') + m[2].slice(0, 120); hit = true; }  // 2026-11-20 수정분 재점검 범위(checklist_run --delta)
  }
  return hit;
}
function progText(pg) { if (!pg) return ''; return [pg.delta, pg.stage && `단계 ${pg.stage}`, pg.sub && `세부 ${pg.sub}`, pg.test && `시험 ${pg.test}`, pg.ai && `AI 묶음 ${pg.ai}`, pg.wait && `대기: ${pg.wait}`].filter(Boolean).join(' · '); }

async function runOne(h, s) {
  const job = h.job; const item = findItem(job.itemLabel);
  if (!item) { s.status = 'skip'; s.summary = 'quick.json 에 업무 항목이 없음'; s.endedAt = nowLocal(); save(job); return; }
  const t0 = Date.now(); s.status = 'run'; clearWait(s); s.startedAt = nowLocal(t0); s.endedAt = ''; s.summary = ''; s.why = ''; s.step = ''; s.actor = ''; s.prog = ''; s.unv = null; s.verdict = null; delete s.na; delete s.slow; s.tries = (s.tries || 0) + 1; s.flow = { at: nowLocal(t0), steps: [] }; save(job); const pg = {}; let pgSaved = 0; /* 2026-11-23 사용자: VMW 카드를 누르면 단계별 진행(상세 프로세스)을 봄. s.flow.steps = [{ no, name, actor, st(wait|run|repair|ok|warn|hold|fail|skip|notrun), start, end, sec, round, rounds, subs, prog }] */ const closeSub = f => { const L = f.subs || []; const x = L[L.length - 1]; if (x && !x.end) { x.end = nowLocal(); x.sec = x.ms ? Math.round((Date.now() - x.ms) / 1000) : null; } }; const flowStep = no => { const L = s.flow.steps; let f = L.find(x => x.no === no); if (!f) { f = { no, name: '', actor: '', st: 'wait' }; L.push(f); L.sort((a, b) => a.no - b.no); } return f; };
  evt('job.item.start', { job: job.id, screen: s.id, label: job.itemLabel, try: s.tries });
  const logF = path.join(jobDir(job.id), `${s.id}.log`); let ws = null; try { ws = fs.createWriteStream(logF, { flags: 'a' }); ws.write(`\n===== ${nowLocal(t0)} ${job.itemLabel} · ${s.id} (시도 ${s.tries}) =====\n`); } catch { ws = null; }
  const runner = new ChainRunner(api, { id: s.id, jobId: job.id, autoAnswer: job.autoAnswer, maxClaude: item.maxClaude, gateKey: item.label, model: job.model || wbModel(), name: `${job.id}:${s.id}`, // 2026-11-26 R130: 모델 미저장 옛 작업은 지금 VMU 모델
    onLog: (text) => { if (ws) try { ws.write(text); } catch { } pushLog(h, s.id, text); emit(job.id, 'log', { screen: s.id, text }); { const u = unvOf(text); if (u) { s.unv = u; save(job); } } if (parseProg(pg, text)) { s.prog = progText(pg); { const cur = s.flow.steps.find(x => x.st === 'run' || x.st === 'repair'); if (cur) cur.prog = s.prog; } if (Date.now() - pgSaved > 2000) { pgSaved = Date.now(); s.sec = Math.round((Date.now() - t0) / 1000); save(job); } } },
    onStep: st => { try { if (st.kind === 'start') { s.flow.steps = (st.steps || []).map(x => ({ no: x.no, name: x.name, actor: x.actor, st: 'wait' })); save(job); } else if (st.kind === 'add') { const f = flowStep(st.no); f.name = st.name || f.name; f.actor = st.actor || f.actor; save(job); } else if (st.kind === 'sub') { const f = flowStep(st.no); closeSub(f); f.subs = (f.subs || []).concat([{ name: String(st.name || '').slice(0, 160), at: nowLocal(), ms: Date.now() }]); if (f.subs.length > 40) { const cut = f.subs.splice(0, f.subs.length - 40); f.subDropped = { n: ((f.subDropped || {}).n || 0) + cut.length, sec: ((f.subDropped || {}).sec || 0) + cut.reduce((a, x) => a + (x.sec || 0), 0) }; } save(job); } /* 2026-11-26 R234(개선안 20261126083525_SELF): 하위 단계마다 끝 시각과 소요(sec). 40개를 넘으면 앞 기록 수와 소요 합을 subDropped 에 남김 */ else if (st.kind === 'step') { const f = flowStep(st.no); if (st.name) f.name = st.name; if (st.actor && !f.actor) f.actor = st.actor; const S = String(st.status || ''); if (S === 'RUN') { f.st = 'run'; f.start = nowLocal(); f.end = ''; f.sec = null; f.prog = ''; delete f.note; } else if (S === 'REPAIR') { f.st = 'repair'; f.round = st.round || ((f.round || 0) + 1); f.rounds = st.rounds || f.rounds; if (!f.start) f.start = nowLocal(); f.prog = ''; } else { f.st = ({ OK: 'ok', WARN: 'warn', HOLD: 'hold', FAIL: 'fail', SKIP: 'skip', NOT_RUN: 'notrun', CANCEL: 'fail' })[S] || S.toLowerCase(); f.end = nowLocal(); closeSub(f); if (st.sec != null) f.sec = st.sec; if (st.code != null) f.code = st.code; if (S === 'SKIP' && st.note) f.note = String(st.note).slice(0, 300); f.prog = ''; if (S !== 'RUN') save(job); } } } catch (e) { errlog.note('job-runner', 'flow', e); } if (st.kind === 'step' && (st.status === 'RUN' || st.status === 'REPAIR')) { for (const k of Object.keys(pg)) delete pg[k]; s.prog = ''; s.step = `[${st.no}] ${st.name}${st.status === 'REPAIR' ? ' (보완)' : ''}`; s.actor = st.status === 'REPAIR' ? 'claude' : st.actor; s.sec = Math.round((Date.now() - t0) / 1000); save(job); } },
    onNote: text => { pushLog(h, s.id, `ℹ ${text}\n`); if (ws) try { ws.write(`ℹ ${text}\n`); } catch { } } });
  h.runners.set(s.id, runner); wbRunChanged(s.id);
  // 2026-11-20 18:3x 결함 정정: 종전에는 화면 표시 s.resume 이 있을 때만 재개 기록을 썼다. 부하 입장 대기(admit) 동안 VMW 화면 갱신(get → decorate)이
  //   '대기' 아닌 상태라며 s.resume 을 지워 재개 기록을 못 찾고 처음부터 돌았다(J20261120_180409 · 18:35:49 시작, 기록 SCP0028_1795165449104 단계 4/8 · 시험 80/81 이 남음).
  //   → 실행할 때 그 작업·화면의 끊긴 기록을 직접 찾는다. 쓰지 않는 같은 작업·화면의 다른 끊긴 기록은 지운다(VMO 에 재개 대기와 실행 중이 함께 보이던 것)
  let rec = null; delete s.resume;
  try {
    const wb = require('./workbench'); const all = wb.resumable(P(), { job: job.id }).filter(r => String(r.screen || '').toUpperCase() === s.id);
    rec = all[0] || null; // 최신 기록(resumable 은 updatedMs 내림차순)
    for (const r of all.slice(1)) { try { wb._progDel(P(), r.runId, 'resume'); } catch { /* 이미 없음 */ } evt('job.resume.drop', { job: job.id, screen: s.id, runId: r.runId, why: '같은 작업·화면의 더 최근 기록으로 재개' }); }
  } catch (e) { errlog.note('job-runner', 'resumeLookup', e); }
  if (h.resumeFail && h.resumeFail.has(s.id)) { const rid = h.resumeFail.get(s.id); h.resumeFail.delete(s.id); try { const fr = require('./workbench').ledgerView(P(), 'failed', job.id).find(x => x.runId === rid); if (fr) rec = fr; else pushLog(h, s.id, `ℹ 실패 단계 기록 ${rid} 없음. 처음부터 실행\n`); } catch (e) { errlog.note('job-runner', 'resumeFailLookup', e); } } // 개선안 20261202043220_VISION: [이어서 실행] = 실패 단계 기록으로 재개
  if (rec) { let pl = null; try { pl = require('./workbench').resumePlan(P(), api, rec); } catch { /* 문구만 */ } const t = `↻ ${rec.failedAt ? '실패 단계부터 이어서 실행' : pl && pl.restart ? '작업 재시작' : '작업 재개'}: ${pl ? pl.text : `${rec.resumeFrom}/${rec.steps} 단계부터`}(${rec.failedAt ? `실패 시각 ${dfmt.fmtDT(rec.failedAt)}` : `끊긴 시각 ${dfmt.fmtDT(rec.interruptedAt || '')}`})\n`; pushLog(h, s.id, t); if (ws) try { ws.write(t); } catch { } }
  // 개선안 20261213170901_SELF(R589): 화면 1개 실행 시간 상한. 입장 대기는 runOne 전이라 t0 에 들지 않음. 이번 시도가 holdMin 을 넘으면 보류, 앞 시도 합(s.slowSec)과 더해 skipMin 을 넘으면 SKIP.
  //   runner.stop 은 workbench.endRun 이 user.stop 을 남겨 실패 사건이 생기지 않음. 다음 화면은 루프가 이어서 실행
  let slowT = null; let slowHit = null; { let lim = null; try { lim = loadCfg(); } catch (e) { errlog.note('job-runner', 'slowCfg', e); } const holdS = lim ? lim.holdMin * 60 : 0; const skipS = lim ? lim.skipMin * 60 : 0; const prev = Number(s.slowSec) || 0;
    if (holdS > 0 || skipS > 0) { const per = Math.max(200, Math.min(10000, Math.floor(Math.min(...[holdS, skipS].filter(x => x > 0)) * 250))); slowT = setInterval(() => { if (slowHit) return; const el = (Date.now() - t0) / 1000; const kind = skipS > 0 && prev + el >= skipS ? 'skip' : holdS > 0 && el >= holdS ? 'hold' : ''; if (!kind) return; slowHit = { kind, sec: Math.round(el), total: Math.round(prev + el), limMin: kind === 'skip' ? lim.skipMin : lim.holdMin }; evt('job.item.slow', { job: job.id, screen: s.id, kind, sec: slowHit.sec, total: slowHit.total }); try { runner.stop({ by: 'VMW 시간 상한', why: `${kind === 'skip' ? 'SKIP' : '보류'}: 실행 ${slowHit.sec}초(누계 ${slowHit.total}초, 기준 ${slowHit.limMin}분)` }); } catch (e) { errlog.note('job-runner', 'slowStop', e); } }, per); if (slowT.unref) slowT.unref(); } }
  let r; try { r = await runner.run(item, rec ? { resume: rec } : undefined); } catch (e) { r = { ok: false, status: 'FAIL', summary: `예외: ${e.message}`, sec: Math.round((Date.now() - t0) / 1000) }; }
  if (slowT) clearInterval(slowT);
  h.runners.delete(s.id); wbRunChanged(s.id); runner.dispose(); if (ws) try { ws.end(`\n===== 끝 ${nowLocal()} ${r.status} =====\n`); } catch { }
  const map = { OK: 'done', WARN: 'warn', HOLD: 'hold', FAIL: 'fail', CANCEL: 'cancel', BLOCKED: 'skip', UNSUPPORTED: 'skip' };
  s.status = map[r.status] || 'fail'; if (job.status === 'interrupted' && (r.status === 'CANCEL' || r.status === 'FAIL')) s.status = 'wait'; /* 2026-11-20 작업 재개: 창 다시 로드로 끊긴 화면은 취소가 아니라 다시 실행 대상 */ s.sec = r.sec != null ? r.sec : Math.round((Date.now() - t0) / 1000); s.endedAt = nowLocal(); s.step = ''; s.actor = ''; s.prog = '';
  s.summary = String(r.summary || '').split('\n')[0].slice(0, 300); s.actorNote = r.actorNote || ''; s.md = r.md || ''; s.why = r.fail && r.fail.why ? String(r.fail.why).split('\n')[0].slice(0, 300) : '';
  if (r.na === 'asis' && r.status === 'BLOCKED') { s.na = 'asis'; s.status = 'skip'; s.summary = String(r.summary || '해당없음, AS-IS 없음').split('\n')[0].slice(0, 300); s.why = ''; } // 개선안 20261203133837_SELF: AS-IS 없는 프로젝트의 AS-IS 항목 = 건너뜀 + 요약 '해당없음, AS-IS 없음' 그대로, 결과 표시 '해당없음'(s.na)
  s.log = path.relative(P().root, logF); s.verdict = (runner.wb && runner.wb.lastRun && runner.wb.lastRun.verdict) || null; // 개선안 20261130233510_VISION_2: CheckList 업무의 이번 판정 줄과 다음 행동
  s.outputs = outputsOf(item, s.id, t0); if (item.outputs && (s.status === 'done' || s.status === 'warn') && !s.outputs.length) { s.status = 'warn'; s.why = '완료했으나 이번 실행에서 만든 산출물 파일 없음(' + item.outputs.join(', ') + ')'; }
  if (job.status === 'interrupted' && s.status === 'wait') { s.summary = '중단됨(창 다시 로드). 작업 재개 대상'; s.why = ''; }
  // 2026-11-20 VMO 자가 보완 뒤 다시 실행(requeueScreen): 중지로 끝난 화면을 대기로 돌린다. 루프가 같은 작업 안에서 다시 시작한다
  if (slowHit && !(h.stopReq && h.stopReq.has(s.id)) && !(h.requeue && h.requeue.has(s.id)) && job.status !== 'interrupted') { s.status = slowHit.kind; s.slowSec = slowHit.total; s.slow = { kind: slowHit.kind, sec: slowHit.sec, total: slowHit.total, limMin: slowHit.limMin, at: nowLocal() }; s.summary = `${slowHit.kind === 'skip' ? '시간 초과 SKIP' : '시간 초과 보류'}: 이번 실행 ${slowHit.sec}초, 누계 ${slowHit.total}초(기준 ${slowHit.limMin}분). 전체 마무리 뒤 이어서 실행으로 보완`; s.why = s.summary; } // R589
  if (h.stopReq && h.stopReq.has(s.id)) { const q = h.stopReq.get(s.id); h.stopReq.delete(s.id); s.status = 'cancel'; s.summary = `중지(${q.by || '요청'}): ${q.why || ''}`.trim(); s.why = ''; }
  if (h.outReq && h.outReq.has(s.id)) { const or = h.outReq.get(s.id); h.outReq.delete(s.id); if (h.requeue) h.requeue.delete(s.id); markOut(s, or); } // R307: 실행 중에 대상에서 뺀 화면 = 건너뜀(다시 실행 요청도 버림)
  if (h.requeue && h.requeue.has(s.id)) { const why = h.requeue.get(s.id); h.requeue.delete(s.id); s.status = 'wait'; s.healed = (s.healed || 0) + 1; s.summary = `VMO 자가 보완 뒤 다시 실행: ${why}`; s.why = ''; s.endedAt = ''; evt('job.item.requeue', { job: job.id, screen: s.id, why, healed: s.healed }); }
  evt('job.item.end', { job: job.id, screen: s.id, label: job.itemLabel, status: s.status, out: !!s.out, ms_run: Date.now() - t0, why: s.why });
  save(job);
}

// ── P9: 동시 실행 기준 ──
//   기준값: tools/E2E/e2e.config.json 의 verifyLoadCpuMax(80) · verifyLoadMemFreeMinMB(3072) · verifyAdmitRampSec(120) — CheckList 부하 입장과 같은 값.
//   tools/Harness/harness.json orch 절로 덮어쓸 수 있다: jobMaxPar(동시 화면 상한 기본 3) · jobMaxClaude(동시 Claude 세션 기본 2) · jobLoadCpuMax · jobLoadMemFreeMinMB · jobRampSec · jobPollMs
//   2026-12-04 개선안 20261202174938_SELF(규칙 R346): 메모리 입장 기준 = max(jobLoadMemFreeMinMB, 사용자 몫 예약 orch.memReserveMB 기본 6144) + 화면 1개 몫(orch.jobWorkerMemMB → 없으면 e2eWorkerMemMB 기본 1721). e2e_shard.py 작업자 추가 기준과 같은 식
const JDEF = { jobMaxPar: 3, // 2026-11-20 11:18 사용자 지시(R159): 동시 최대 기본값 5 → 3, PC 부하 입장 조건과 함께 적용
   jobMaxClaude: 2, jobPollMs: 5000, jobBusyPollMs: 15000 };
function loadCfg() {
  const p = P(); const e2e = readJson(path.join(p.root, 'tools', 'E2E', 'e2e.config.json'), {}); const h = require('./vibe-ctx').readHarnessOf(p); const o = (h && h.orch) || {};
  return Object.assign({}, JDEF, { cpuMax: Number(o.jobLoadCpuMax != null ? o.jobLoadCpuMax : (e2e.verifyLoadCpuMax != null ? e2e.verifyLoadCpuMax : 80)), memMin: Number(o.jobLoadMemFreeMinMB != null ? o.jobLoadMemFreeMinMB : (e2e.verifyLoadMemFreeMinMB != null ? e2e.verifyLoadMemFreeMinMB : 3072)), rampSec: Number(o.jobRampSec != null ? o.jobRampSec : (e2e.verifyAdmitRampSec != null ? e2e.verifyAdmitRampSec : 120)),
      memReserve: Number(o.memReserveMB != null ? o.memReserveMB : 6144) || 0, workerMem: Number(o.jobWorkerMemMB != null ? o.jobWorkerMemMB : (h && h.e2eWorkerMemMB != null ? h.e2eWorkerMemMB : 1721)) || 0 },
    { holdMin: o.jobItemHoldMin != null ? Math.max(0, Number(o.jobItemHoldMin) || 0) : 30, skipMin: o.jobItemSkipMin != null ? Math.max(0, Number(o.jobItemSkipMin) || 0) : 120 }, // R589: 화면 1개 실행 시간 상한(분). 0 = 끔
    o.jobMaxPar != null ? { jobMaxPar: Number(o.jobMaxPar) } : {}, o.jobMaxClaude != null ? { jobMaxClaude: Number(o.jobMaxClaude) } : {}, o.jobPollMs != null ? { jobPollMs: Number(o.jobPollMs) } : {}, o.jobBusyPollMs != null ? { jobBusyPollMs: Number(o.jobBusyPollMs) } : {});
}
// CheckList 는 run_verify.py 가 스스로 부하 입장(admit_by_load)을 한다 → 이 업무는 시작 개수만 조절하고 부하 판정을 겹쳐 하지 않는다
function isSelfAdmit(item) { return !!item && stepsOf(item).some(st => /^S8\.(checklistRun|checklistRecheck|checklistDelta|verify)\b/.test(st.task || '') || (st.repair && /^S8\.verify\b/.test(st.repair.rerunTask || ''))); }
/** 동시 화면 상한: quick.json 항목의 maxPar(단순 문서 업무) → 없으면 harness.json orch.jobMaxPar */
function parCap(item, cfg) { const n = Math.floor(Number(item && item.maxPar) || 0); return n > 0 ? n : cfg.jobMaxPar; }
// 2026-12-10 개선안 20261210014704_SELF 단계 3: 입장 판단 CPU 값. orch.cpuSource 'counter' = 수집 프로세스 평균(cpu-sampler.read 의 avg, 파일 CPU_FILE),
//   기록이 30초 넘게 멈췄으면 null(부하 미측정, 입장 대기). 수집 꺼짐(ctr null)과 'oscpus' = 종전 os.cpus 2초 값. orch-selfcheck.js admitCpu, run_verify.py load_now 와 같은 파일
const CPU_FILE = '.vibe/orch/cpu/samples.jsonl';
function admitCpu(l) {
  if (!l) return { cpu: null, src: '미측정' };
  if (l.cpuSource === 'counter' && l.ctr) return l.ctr.stale || l.ctr.avg == null ? { cpu: null, src: `카운터 기록 멈춤(${CPU_FILE})` } : { cpu: l.ctr.avg, src: `카운터 평균 1초 값 ${l.ctr.n}개(${CPU_FILE})` };
  return { cpu: l.cpu == null ? null : l.cpu, src: 'os.cpus 2초 값' };
}
/** 두 번째 화면부터의 입장 판단. 들어가도 되면 '' · 아니면 사유. 판단에 쓴 CPU 값과 출처 = admitWhy.last */
function admitWhy(cfg, selfAdmit, lastStart) {
  admitWhy.last = null;
  if (selfAdmit) return '';
  const left = Math.ceil(cfg.rampSec - (Date.now() - lastStart) / 1000); if (lastStart && left > 0) return `방금 시작한 화면의 부하 반영 대기 ${left}초(입장 간격 ${cfg.rampSec}초)`;
  const l = state.load(); const c = admitCpu(l); admitWhy.last = { cpu: c.cpu, src: c.src, memFreeMB: l.memFreeMB, at: Date.now() };
  if (c.cpu == null) return `부하 미측정(${c.src}). 측정되면 판단`;
  const memNeed = Math.max(Number(cfg.memMin) || 0, Number(cfg.memReserve) || 0) + (Number(cfg.workerMem) || 0); // R346: 입장 기준과 사용자 몫 중 큰 값 + 화면 1개 몫
  if (c.cpu >= cfg.cpuMax || l.memFreeMB < memNeed) return `부하 기준 초과: CPU ${c.cpu}%(${c.src}, 기준 < ${cfg.cpuMax}) · 여유 메모리 ${l.memFreeMB}MB(기준 ≥ ${memNeed} = max(입장 ${cfg.memMin}, 사용자 몫 ${cfg.memReserve || 0}) + 화면 1개 몫 ${cfg.workerMem || 0}) → 순차로 진행`;
  return '';
}

// 개선안 20261201104233_SELF(R320): 대기 중인 loop 를 setPar 가 깨움. h.wake = 지금 잠든 sleep 을 끝내는 함수, h.passWait = 다음 바퀴의 입장 처리가 끝나면 부를 함수 목록
function nap(h, ms) { return new Promise(r => { let t = null; const done = () => { clearTimeout(t); if (h.wake === done) h.wake = null; r(); }; t = setTimeout(done, ms); h.wake = done; }); }
function passDone(h) { const L = h.passWait || []; h.passWait = []; for (const f of L) { try { f(); } catch (e) { errlog.note('job-runner', 'passDone', e); } } }
async function loop(h) {
  const job = h.job;
  const active = new Map(); let lastStart = 0; h.finalStatus = ''; h.lastStart = 0;
  let item = findItem(job.itemLabel); let selfAdmit = isSelfAdmit(item);
  for (;;) {
    { let it = null; try { it = findItem(job.itemLabel); } catch (e) { errlog.note('job-runner', 'loopItem', e); } if (it) { item = it; selfAdmit = isSelfAdmit(item); } } // R320: 바퀴마다 다시 읽음. 읽지 못하면 앞 값 유지
    const cfg = loadCfg(); const maxPar = job.mode === 'par' ? Math.max(1, Math.min(job.maxPar || 1, parCap(item, cfg))) : 1;
    let idleWait = cfg.jobPollMs;
    if (job.status === 'running' || job.status === 'pausing') checkRules(h); // R307: 실행 중 규칙 파일이 바뀌면 대기, 실행 중 화면에 바로 적용
    if (job.status === 'running' && active.size >= maxPar) { let back = false; for (const s of job.screens) if (s.status === 'admit' && !active.has(s.id)) { s.status = 'wait'; s.summary = ''; clearWait(s); back = true; } if (back) save(job); } // R320: 동시 수를 줄이면 입장 대기 화면을 대기로 돌림
    if (job.status === 'running') {
      const pending = () => job.screens.filter(s => (s.status === 'wait' || s.status === 'busy' || s.status === 'admit') && !active.has(s.id));
      let dirty = false;
      while (active.size < maxPar && job.status === 'running') {
        const pend = pending(); if (!pend.length) break;
        for (const s of pend) { const b = busyElsewhere(job, s.id); if (b && s.status !== 'busy') { setWait(s, 'busy', '같은 화면이 다른 곳에서 실행 중. 끝나면 실행'); dirty = true; } else if (!b && s.status === 'busy') { s.status = 'wait'; s.summary = ''; clearWait(s); dirty = true; } }
        const next = pend.find(s => s.status !== 'busy'); if (!next) { idleWait = cfg.jobBusyPollMs; break; }
        if (active.size > 0) { const why = admitWhy(cfg, selfAdmit, lastStart); if (why) { if (next.status !== 'admit' || next.summary !== why) { setWait(next, 'admit', why); dirty = true; } break; } if (admitWhy.last) next.admitCpu = admitWhy.last; } // 단계 3: 입장 기록에 CPU 값, 출처

        if (next.status === 'admit') { next.status = 'wait'; next.summary = ''; clearWait(next); }
        lastStart = Date.now(); h.lastStart = lastStart;
        const pr = runOne(h, next).then(() => {
          active.delete(next.id);
          if (job.status === 'running' && job.onFail === 'stop' && next.status === 'fail') { job.status = active.size ? 'pausing' : 'stopped'; h.finalStatus = 'stopped'; job.note = `첫 실패에서 중단. ${next.id}: ${next.why || next.summary}${active.size ? ' (실행 중 화면은 끝까지)' : ''}`; save(job); }
        });
        active.set(next.id, pr);
      }
      if (dirty) save(job);
    }
    passDone(h);
    if (!active.size) {
      if (job.status !== 'running') break;
      if (!job.screens.some(s => s.status === 'wait' || s.status === 'busy' || s.status === 'admit')) break;
      await nap(h, idleWait); continue;
    }
    await Promise.race([...active.values(), nap(h, cfg.jobPollMs)]);
  }
  h.wake = null; passDone(h);
  for (const s of job.screens) if (s.status === 'admit' || s.status === 'busy') { s.status = 'wait'; s.summary = ''; clearWait(s); }
  if (job.status === 'pausing') job.status = h.finalStatus || 'paused';
  if (job.status === 'running') job.status = 'done';
  if (job.status !== 'paused') job.endedAt = nowLocal();
  h.loop = null; writeSummary(job); save(job);
  evt('job.end', { job: job.id, label: job.itemLabel, status: job.status, counts: summaryOf(job).counts }); // 일시 중지도 실행이 멈춘 것이므로 끝 사건을 남긴다(이어서 실행하면 job.start 가 다시 남는다)
  emit(job.id, 'end', summaryOf(job));
}

/** 2026-11-23 사용자: 완료 뒤 산출물 위치를 알 수 있게. item.outputs 패턴(${id}, 파일 이름의 *) 중 이번 실행(t0 뒤)에 만든 파일 → 저장소 기준 경로 목록 */
function outputsOf(item, id, t0, root0) {
  const out = []; const root = root0 || P().root;
  for (const pat of (item && item.outputs) || []) {
    const rel = String(pat).replace(/\$\{id\}/g, id); const dir = path.join(root, path.dirname(rel)); const base = path.basename(rel);
    const re = new RegExp('^' + base.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 'i');
    let names = []; try { names = fs.readdirSync(dir); } catch { names = []; }
    for (const n of names) { if (!re.test(n)) continue; const f = path.join(dir, n); let st; try { st = fs.statSync(f); } catch { continue; } if (st.isFile() && st.mtimeMs >= t0 - 2000) out.push(path.relative(root, f).split(path.sep).join('/')); }
  }
  return out;
}
/** 개선안 20261130233510_VISION_2: SUMMARY.md 첫 부분의 CheckList 판정 줄(끝난 화면만). CheckList 업무가 아니면 빈 배열 */
function verdictLines(job) {
  const { mdLink } = require('./workbench'); const L = job.screens.filter(s => s.verdict && !s.out && DONE.has(s.status));
  return L.length ? ['## 판정', ...L.map(s => `- ${s.id}: ${s.verdict.text}. 다음: ${s.verdict.file ? mdLink(P().root, jobDir(job.id), s.verdict.file, s.verdict.next) : s.verdict.next}`), ''] : [];
}
function writeSummary(job) {
  try {
    const c = summaryOf(job).counts; const tot = job.screens.reduce((a, s) => a + (s.sec || 0), 0);
    const head = `# ${job.itemLabel} — 작업 ${job.id}`;
    const meta = [`- 상태: ${JOB_KO[job.status] || job.status}${job.note ? ` (${job.note})` : ''}`, `- 시작 ${job.startedAt || '-'} · 끝 ${job.endedAt || '-'} · 화면 ${summaryOf(job).total}개${summaryOf(job).out ? `(대상 제외 ${summaryOf(job).out}개)` : ''} · 화면 소요 합계 ${tot}초`,
      `- 결과: ${Object.entries(c).map(([k, v]) => `${STATUS_KO[k] || k} ${v}`).join(' · ')}`, `- 실패 처리: ${job.onFail === 'stop' ? '첫 실패에서 중단' : '실패 화면 표시 후 계속'} · 승인 단계 답: ${job.autoAnswer ? '실행' : '실행 안 함'}`];
    const esc = s => String(s || '').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
    const rows = job.screens.map((s, i) => `| ${i + 1} | ${s.id} | ${s.na === 'asis' && s.status === 'skip' ? '해당없음' : s.slow && STATUS_KO['slow' + s.status] ? STATUS_KO['slow' + s.status] : (STATUS_KO[s.status] || s.status)} | ${s.sec || 0} | ${esc(s.why || s.summary)} | ${esc(s.actorNote)} | ${s.md ? esc(s.md.replace(/\\/g, '/')) : ''} |`);
    const outs = job.screens.flatMap(s => (s.outputs || []).map(o => `- ${s.id}: [${o.split('/').pop()}](${o})`));
    if (outs.length) meta.push('', '## 산출물', ...outs);
    { const sl = job.screens.filter(s => s.slow && !s.out && (s.status === 'hold' || s.status === 'skip')); if (sl.length) meta.push('', '## 시간 초과 보류 목록', ...sl.map(s => `- ${s.id}: ${s.slow.kind === 'skip' ? 'SKIP' : '보류'}, 이번 실행 ${s.slow.sec}초, 누계 ${s.slow.total}초(기준 ${s.slow.limMin}분, ${s.slow.at}). 전체 마무리 뒤 이어서 실행`)); } // R589
    fs.writeFileSync(path.join(jobDir(job.id), 'SUMMARY.md'), [head, '', ...verdictLines(job), ...meta, '', '| # | 화면 | 결과 | 소요(초) | 요약·실패 원인 | 실행 주체 | 실행 기록 |', '|---|---|---|---|---|---|---|', ...rows, ''].join('\n'), 'utf8');
  } catch (ex) { errlog.note('job-runner', 'loop', ex); }
}

/** 작업 시작. by, why = 시작 주체와 이유. job.start 사건과 job.json startedBy 에 남김(개선안 20261209195750_SELF). 주체를 받지 못하면 빈 값으로 두어 U48 이 잡음 */
function begin(h, by, why) { const job = h.job; if (h.loop) return false; job.startedBy = { by: String(by || '').trim().slice(0, 60), why: String(why || '').slice(0, 200), at: nowLocal() }; h.rulesMt = rulesMtime(); applyScreenRules(job); const again = !!(job.startedAt && (job.endedAt || job.interruptedAt || (job.status && job.status !== 'idle'))); if (again && !job.firstStartedAt) job.firstStartedAt = job.startedAt; if (!job.startedAt || again) job.startedAt = nowLocal(); /* 2026-12-10 R389(개선안 20261204043653_SELF): 다시 시작한 작업은 시작 시각, 걸린 시간을 다시 시작한 시각부터 · 첫 시작 = firstStartedAt */ job.status = 'running'; job.note = ''; delete job.interruptedAt; job.endedAt = ''; save(job); state.init(P()); evt('job.start', { job: job.id, label: job.itemLabel, total: summaryOf(job).total, pending: job.screens.filter(s => !DONE.has(s.status)).length, by: job.startedBy.by, why: job.startedBy.why }); h.loop = loop(h); emit(job.id, 'start', summaryOf(job)); return true; } // 2026-11-20 'start' = VMW 창이 목록을 갱신하고 그 작업을 보이게(VMU 재개 단추로 다시 시작한 작업이 VMW 에 안 보이던 결함)
/** 시작 · 이어서 실행(끝나지 않은 화면만) */
function start(id, by, why) { const j = get(id); const h = jobs.get(id); if (!j || !h) return false; if (!j.screens.some(s => !DONE.has(s.status))) return false; return begin(h, by, why); }
/** 2026-11-20 사용자 지시 'VMO 가 화면이 열리지 않은 것을 캐치해서 원인을 찾고 해결한 뒤 정상 기동되게': VMO 가 원인을 고친 뒤 그 화면 실행을 다시 시작한다.
 *  실행 중이면 그 화면 실행만 멈추고(감시기에는 user.stop 으로 알려 실패 사건을 만들지 않음) 끝나면 대기로 돌려 같은 작업에서 다시 실행.
 *  실행 중이 아니고 실패로 끝났으면 대기로 돌려 작업을 다시 시작. 같은 화면은 작업마다 maxHeal(2)번까지. 반환 { job, how } 또는 { none: 사유 } */
function requeueScreen(screen, why, maxHeal, by) {
  const who = by || 'VMO 재수행'; // 개선안 20261209195750_SELF: 작업을 다시 시작할 때 job.start 에 남길 주체
  { let pend = []; try { pend = require('./workbench').planPending(P().root); } catch (e) { errlog.note('job-runner', 'planPending', e); } if (pend.length) return { none: `계획 구현 항목 ${pend.length}건 남음(${pend.slice(0, 6).join(', ')}). 구현을 끝낸 뒤 재수행` }; } // 2026-11-26 R230(개선안 20261125211759_SELF_2): 재수행 횟수(healed)를 올리지 않음
  if (screenRules().has(screen)) return { none: `대상에서 뺀 화면(${outText(screenRules().get(screen))}). 다시 실행하지 않음` }; // R307
  if (maxHeal == null) { try { maxHeal = require('./orch-ledger').rerunMax(); } catch { maxHeal = 2; } } // 2026-11-20 재수행 한도(orch.rerunMax · 기본 2): 3번째 오류면 그 작업 화면은 재수행 안 함
  for (const h of jobs.values()) {
    const s = h.job.screens.find(x => x.id === screen); if (!s || s.out) continue;
    if ((s.healed || 0) >= maxHeal) { if (!s.healStop) { s.healStop = true; s.summary = `재수행 한도 ${maxHeal}회 도달. 이 작업은 재수행하지 않음(${String(why || '').slice(0, 120)})`; save(h.job); evt('job.item.rerunLimit', { job: h.job.id, screen, healed: s.healed, max: maxHeal, why: String(why || '').slice(0, 200) }); } return { none: `재수행 한도 ${maxHeal}회 도달(같은 작업에서 이미 ${s.healed}번 다시 실행함). 이 작업은 재수행하지 않음`, job: h.job.id }; }
    const r = h.runners.get(screen);
    if (r) { if (!h.requeue) h.requeue = new Map(); h.requeue.set(screen, why); try { r.stop({ by: 'VMO', why: `다시 실행: ${String(why || '').slice(0, 160)}` }); /* 개선안 20261122000646_SELF: user.stop 은 workbench.endRun 이 1줄 */ } catch (e) { errlog.note('job-runner', 'requeueScreen', e); } return { job: h.job.id, how: 'stop-requeue' }; }
    if (s.status === 'fail' || s.status === 'cancel') { const dup = dupOf(h.job, h.job.unit === 'module' ? screen.split('_') : [screen]); if (dup) { evt('job.item.dup', { job: h.job.id, screen, unit: dup.unit, running: dup.job, how: 'requeue' }); return { none: '같은 업무로 실행 중', job: dup.job, unit: dup.unit }; } /* 2026-12-03 R319(개선안 20261201090238_SELF): 같은 업무의 다른 작업에서 실행 중, 대기 중이면 다시 실행 안 함 · healed 안 올림 */ s.status = 'wait'; s.healed = (s.healed || 0) + 1; s.summary = `VMO 자가 보완 뒤 다시 실행: ${why}`; s.why = ''; save(h.job); evt('job.item.requeue', { job: h.job.id, screen, why, healed: s.healed }); let how = 'requeue'; if (!h.loop) { begin(h, who, why); how = 'restart'; } else if (h.job.status !== 'running') { how = 'restart'; h.loop.then(() => { if (!h.loop && s.status === 'wait') begin(h, who, why); }); } /* 끝나는 중인 루프는 끝난 뒤 다시 시작 */ return { job: h.job.id, how }; }
  }
  return { none: '이 화면을 실행 중이거나 실패로 끝난 작업 없음' };
}
/** 개선안 20261202043220_VISION: 실패로 끝난 화면을 실패 단계부터 이어서 실행(앞 단계 결과 사용, 화면 전체 측정 다시 안 함).
 *  재수행 한도(orch.rerunMax)를 VMO 다시 실행(s.healed)과 함께 씀. o = { job, by, why }. 반환 { job, how, from } 또는 { none: 사유 } */
function resumeFailed(screen, o) {
  o = o || {}; const scr = String(screen || '').toUpperCase(); let mx = 2; try { mx = LG().rerunMax ? LG().rerunMax() : 2; } catch { /* 기본 2 */ }
  for (const h of jobs.values()) {
    if (o.job && h.job.id !== o.job) continue; const s = h.job.screens.find(x => x.id === scr); if (!s || s.out) continue;
    if (h.runners.has(scr)) return { none: `${scr} 실행 중`, job: h.job.id };
    if (s.slow && (s.status === 'hold' || s.status === 'skip')) { // R589: 시간 초과 보류, SKIP 화면을 이어서 실행. 끊긴 기록이 있으면 runOne 이 그 단계부터 재개, 누계 s.slowSec 은 유지
      const k = s.slow.kind; delete s.slow; s.status = 'wait'; s.summary = `시간 초과 ${k === 'skip' ? 'SKIP' : '보류'} 화면 이어서 실행(앞 시도 누계 ${s.slowSec || 0}초)`; s.why = ''; s.endedAt = ''; save(h.job);
      evt('job.item.resumeSlow', { job: h.job.id, screen: scr, kind: k, total: s.slowSec || 0, by: o.by || '사용자' });
      const who = o.by || '사용자'; const wy = o.why || `${scr} 시간 초과 화면 이어서 실행`; let how = 'resume'; if (!h.loop) { begin(h, who, wy); how = 'restart'; } else if (h.job.status !== 'running') { how = 'restart'; h.loop.then(() => { if (!h.loop && s.status === 'wait') begin(h, who, wy); }); }
      return { job: h.job.id, how, slow: k };
    }
    if (s.status !== 'fail') continue;
    let fr = null; try { fr = require('./workbench').ledgerView(P(), 'failed', h.job.id).find(x => String(x.screen || '').toUpperCase() === scr) || null; } catch (e) { errlog.note('job-runner', 'resumeFailed', e); }
    if (!fr) return { none: '실패 단계 기록 없음(스크립트 단계 실패만 남김, 설정 시간이 지나면 지움). 처음부터 다시 실행', job: h.job.id };
    const used = Math.max(s.healed || 0, Number(fr.resumeN) || 0);
    if (used >= mx) return { none: `재수행 한도 ${mx}번 도달(이미 ${used}번 다시 실행함). 이어서 실행하지 않음`, job: h.job.id };
    const dup = dupOf(h.job, h.job.unit === 'module' ? scr.split('_') : [scr]); if (dup) return { none: '같은 업무로 실행 중', job: dup.job, unit: dup.unit };
    if (!h.resumeFail) h.resumeFail = new Map(); h.resumeFail.set(scr, fr.runId);
    s.status = 'wait'; s.healed = (s.healed || 0) + 1; s.summary = `실패 단계부터 이어서 실행: ${fr.failPos || fr.resumeFrom}단계 '${String(fr.curName || '').slice(0, 60)}'`; s.why = ''; s.endedAt = ''; delete s.failResume; save(h.job);
    evt('job.item.resumeFailed', { job: h.job.id, screen: scr, runId: fr.runId, from: fr.resumeFrom, healed: s.healed, by: o.by || '사용자', why: String(o.why || '').slice(0, 200) });
    const who = o.by || '사용자'; const wy = o.why || `${scr} 실패 단계부터 이어서 실행`;
    let how = 'resume'; if (!h.loop) { begin(h, who, wy); how = 'restart'; } else if (h.job.status !== 'running') { how = 'restart'; h.loop.then(() => { if (!h.loop && s.status === 'wait') begin(h, who, wy); }); }
    return { job: h.job.id, how, from: fr.resumeFrom };
  }
  return { none: `${scr} 실패로 끝난 작업 없음` };
}
/** 개선안 20261202043220_VISION: [처음부터 다시] = 실패 단계 기록을 지우고 그 화면만 처음부터 실행. 반환 { job } 또는 { none } */
function restartFailed(jobId, screen, by, why) {
  const scr = String(screen || '').toUpperCase(); const j = get(jobId); const h = jobs.get(jobId); if (!j || !h) return { none: '작업 없음' };
  const s = h.job.screens.find(x => x.id === scr); if (!s || s.out || h.runners.has(scr) || !/^(fail|cancel)$/.test(s.status)) return { none: '실패, 중지한 화면이 아니거나 실행 중' };
  try { const wb = require('./workbench'); for (const r of wb.ledgerView(P(), 'failed', jobId)) if (String(r.screen || '').toUpperCase() === scr) wb._progDel(P(), r.runId, 'userDrop'); } catch (e) { errlog.note('job-runner', 'restartFailed', e); }
  if (h.resumeFail) h.resumeFail.delete(scr); s.status = 'wait'; s.summary = '처음부터 다시 실행'; s.why = ''; s.endedAt = ''; delete s.failResume; save(h.job);
  if (!h.loop) begin(h, by, why); else if (h.job.status !== 'running') h.loop.then(() => { if (!h.loop && s.status === 'wait') begin(h, by, why); });
  return { job: jobId };
}
/** 2026-11-20 화면 하나만 중지(사용자 지적: 에이전트가 taskkill 로 끊어 실패 사건 4건 · Claude 3번 더 호출). 감시기에 user.stop 을 남기고 그 화면 실행만 멈춘다. 작업의 다른 화면은 계속.
 *  반환 { job } 또는 { none: 사유 } */
/** 2026-11-25: 이 화면을 실행 중인 VMW 작업이 있나(Workbench 중지 단추 표시) */
function runningScreen(screen) { const k = String(screen || '').toUpperCase(); for (const h of jobs.values()) if (h.runners && h.runners.has(k)) return h.job.id; return ''; }
/** 개선안 20261204190219_SELF: 이 화면이 VMW 작업에서 입장 대기(admit, busy) 중인가. 실행기가 있는 화면은 runningScreen 몫이라 뺌. 반환 { job, why } 또는 null */
function waitingScreen(screen) { const k = String(screen || '').toUpperCase(); for (const h of jobs.values()) { if (h.runners && h.runners.has(k)) continue; const s = (h.job.screens || []).find(x => String(x.id || '').toUpperCase() === k && (x.status === 'admit' || x.status === 'busy')); if (s) return { job: h.job.id, why: s.summary || '' }; } return null; }
function wbRunChanged(screen) { try { require('./workbench')._jobRunChanged(screen); } catch (e) { errlog.note('job-runner', 'wbRunChanged', e); } }
function stopScreen(screen, by, why, jobId) { // jobId 를 주면 그 작업만
  for (const h of jobs.values()) {
    if (jobId && h.job.id !== jobId) continue; const r = h.runners.get(screen); if (!r) continue;
    if (!h.stopReq) h.stopReq = new Map(); h.stopReq.set(screen, { by, why });
    try { r.stop({ by: by || '요청', why: why || '' }); /* 개선안 20261122000646_SELF: user.stop 은 workbench.endRun 이 1줄 */ } catch (e) { errlog.note('job-runner', 'stopScreen', e); }
    return { job: h.job.id };
  }
  return { none: '이 화면을 실행 중인 VMW 작업 없음' };
}
/** 요청 파일 처리: .vibe/orch/stop_requests/<이름>.json { screen, action: 'stop'|'rerun'|'resume', by, why, job(resume 선택) } → 처리 뒤 <이름>.done.json 에 결과.
 *  에이전트(Claude)가 실행 중 화면을 멈추거나 다시 실행할 때 프로세스를 직접 끊지 않고 이 파일을 쓴다(vm-orchestra.md) */
function pollRequests() {
  let dir; try { dir = path.join(P().vibeDir, 'orch', 'stop_requests'); } catch { return 0; /* 경로 준비 전 */ }
  let names = []; try { names = fs.readdirSync(dir).filter(n => /\.json$/.test(n) && !/\.done\.json$/.test(n)); } catch { return 0; /* 폴더 없음 = 요청 없음 */ }
  let n = 0;
  for (const nm of names) {
    const f = path.join(dir, nm); let q = null; try { q = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { errlog.note('job-runner', 'pollRequests.read', e); }
    const scr = q && String(q.screen || '').toUpperCase(); let res; const stopMs = Date.now(); // 개선안 20261130212732_SELF: 요청 중지를 부르기 직전 시각
    if (!scr) res = { none: '요청 형식 오류(screen 없음)' };
    else if (q.action === 'rerun') res = LG().rerunAllowed && LG().rerunAllowed() ? requeueScreen(scr, `${q.by || '요청'}: ${q.why || '다시 실행 요청'}`, null, q.by || '요청') : { none: `${LG().RERUN_NOTE || '재수행 설정 = 수행 없음'}. 다시 실행은 사용자` }; // 2026-11-20 재수행 설정
    else if (q.action === 'resume') res = LG().rerunAllowed && LG().rerunAllowed() ? resumeFailed(scr, { job: q.job || '', by: q.by || '요청', why: q.why || '' }) : { none: `${LG().RERUN_NOTE || '재수행 설정 = 수행 없음'}. 이어서 실행은 사용자` }; // 개선안 20261202043220_VISION: 실패 단계부터 이어서 실행
    else res = stopScreen(scr, q.by || '요청', q.why || '');
    if (scr && res && !res.none && q.action !== 'resume') LG().note({ kind: q.action === 'rerun' ? 'requeue' : 'stop', rule: String(q.rule || 'agent'), inc: q.inc || '', screen: scr, job: res.job || '', by: q.by || '요청', premise: Object.assign({ key: q.action === 'rerun' ? 'screenOpensAfterFix' : 'agentRequest', why: String(q.why || '').slice(0, 200) }, q.action === 'rerun' ? {} : { stopMs }) });
    try { fs.writeFileSync(path.join(dir, nm.replace(/\.json$/, '.done.json')), JSON.stringify(Object.assign({ at: nowLocal(), request: q }, res), null, 1), 'utf8'); fs.unlinkSync(f); } catch (e) { errlog.note('job-runner', 'pollRequests.write', e); }
    evt('job.request', { screen: scr, action: (q && q.action) || 'stop', by: q && q.by, result: res.none ? `안 함: ${res.none}` : (res.how || 'stop'), job: res.job || '' }); n++;
  }
  return n;
}
/** 2026-11-20 VMO 오판 복구(orch-ledger onFalse): VMO 가 잘못 멈춘 화면을 '중단됨, 재개 가능'으로 되돌린다. 실행은 시작하지 않는다 */
function restoreInterrupted(jobId, screen, why) {
  const j = get(jobId); const h = jobs.get(jobId); if (!j || !h || h.loop) return false; const s = h.job.screens.find(x => x.id === String(screen || '').toUpperCase()); if (!s) return false;
  if (!/^(cancel|fail|wait)$/.test(s.status)) return false;
  s.status = 'wait'; s.summary = String(why || '').slice(0, 300); s.endedAt = ''; s.step = ''; s.prog = '';
  h.job.status = 'interrupted'; h.job.interruptedAt = nowLocal(); h.job.note = String(why || '').slice(0, 300); h.job.endedAt = ''; save(h.job);
  evt('job.restore', { job: jobId, screen: s.id, why: String(why || '').slice(0, 200) }); emit(jobId, 'end', summaryOf(h.job)); return true;
}
/** 2026-11-20 재수행 한도 공용: 작업·화면의 VMO 재수행 횟수와 1회 더하기 */
function healCount(jobId, screen) { const j = get(jobId); const s = j && j.screens.find(x => x.id === String(screen || '').toUpperCase()); return s ? (s.healed || 0) : 0; }
function noteHeal(jobId, screen) { const h = jobs.get(jobId); const s = h && h.job.screens.find(x => x.id === String(screen || '').toUpperCase()); if (!s) return false; s.healed = (s.healed || 0) + 1; save(h.job); return true; }
/** 실패·중지 화면만 다시 */
function retryFailed(id, by, why) { const j = get(id); const h = jobs.get(id); if (!j || !h || h.loop) return false; let n = 0; for (const s of j.screens) if (s.status === 'fail' || s.status === 'cancel') { s.status = 'wait'; s.summary = '다시 실행 대상'; s.why = ''; n++; } if (!n) return false; return begin(h, by, why); }
/** 일시 중지: 실행 중 화면은 끝까지, 새 화면은 시작 안 함 */
function pause(id) { const h = jobs.get(id); if (!h || !h.loop || h.job.status !== 'running') return false; h.job.status = 'pausing'; h.job.note = '일시 중지. 실행 중 화면이 끝나면 멈춤'; save(h.job); return true; }
/** 개선안 20261201104233_SELF(R320): 순차·동시와 최대 화면 수를 실행 중에 바꿈. opts = { mode: 'seq'|'par', maxPar }. 값은 1 ~ 업무 상한(parCap)으로 자르고 저장한 뒤 loop 를 깨워 바로 다시 계산함.
 *  늘리면 부하 기준(admitWhy) 안에서 대기 화면을 시작, 줄이면 실행 중 화면은 끝까지 두고 입장 대기 화면을 대기로 돌림. 반환 글은 job.parNote 에도 남김.
 *  반환 Promise<{ ok, text, mode, maxPar, eff, started, running, why }> */
async function setPar(id, opts) {
  const o = opts || {}; const j0 = get(id); const h = jobs.get(id); if (!j0 || !h) return { ok: false, text: `작업 없음: ${id}` };
  const job = h.job; let item = null; try { item = findItem(job.itemLabel); } catch (e) { errlog.note('job-runner', 'setParItem', e); }
  const cfg = loadCfg(); const cap = Math.max(1, parCap(item, cfg)); const parts = [];
  const mode = o.mode === 'par' || o.mode === 'seq' ? o.mode : job.mode;
  let want = o.maxPar != null && o.maxPar !== '' ? Math.floor(Number(o.maxPar)) : (job.maxPar || 1); if (!(want >= 1)) want = 1;
  if (want > cap) { parts.push(`요청 ${want}개는 이 업무 상한 ${cap}개로 줄임`); want = cap; }
  job.mode = mode; job.maxPar = want; const eff = mode === 'par' ? want : 1;
  const runN = () => job.screens.filter(s => s.status === 'run').length; const before = runN();
  const open = job.screens.filter(s => !DONE.has(s.status) && s.status !== 'run').length;
  let started = 0; let why = '';
  if (h.loop && job.status === 'running') {
    if (eff < before) { for (const s of job.screens) if (s.status === 'admit') { s.status = 'wait'; s.summary = ''; clearWait(s); } parts.push(`실행 중 ${before}개는 끝까지 둠. ${before - eff}개가 끝난 뒤부터 새 화면 시작`); }
    save(job);
    const pass = new Promise(r => { const t = setTimeout(r, 3000); (h.passWait = h.passWait || []).push(() => { clearTimeout(t); r(); }); });
    if (h.wake) h.wake(); await pass;
    started = Math.max(0, runN() - before);
    const adm = job.screens.find(s => s.status === 'admit'); if (adm) why = adm.summary;
    if (eff > before) parts.push(`대기 화면 ${started}개 바로 시작${why ? `. 나머지는 ${why}` : (open > started ? '' : '. 남은 대기 화면 없음')}`);
    else if (eff === before) parts.push('실행 중 수와 같아 새로 시작한 화면 없음');
  } else if (h.loop && job.status === 'pausing') { why = '일시 중지 중이라 새 화면을 시작하지 않음'; parts.push(`${why}. 이어서 실행할 때 적용`); }
  else if (!open) { why = '작업이 끝나 적용할 화면 없음'; parts.push(`${why}. 값만 저장`); }
  else { why = `작업이 ${JOB_KO[job.status] || job.status} 상태라 실행 중인 화면 없음`; parts.push(`${why}. 이어서 실행할 때 적용`); }
  if (isSelfAdmit(item)) parts.push('CheckList 처럼 스스로 부하 입장하는 업무라 시작 개수만 바꿈');
  const text = `${mode === 'par' ? `동시 ${want}개` : '순차'}로 바꿈. ${parts.join('. ')}`;
  job.parNote = { text, at: nowLocal() }; save(job);
  evt('job.par', { job: job.id, mode, maxPar: want, eff, running: runN(), started, why });
  return { ok: true, text, mode, maxPar: want, eff, started, running: runN(), why };
}
/** 중지: 실행 중 화면도 중지 */
function stop(id) { const h = jobs.get(id); if (!h) return false; if (!h.loop) { if (/^(idle|paused|interrupted)$/.test(h.job.status)) { h.job.status = 'stopped'; save(h.job); } return true; } h.job.status = 'stopped'; h.job.note = '사용자 중지'; for (const [, r] of h.runners) { try { r.stop({ by: '작업 목록 중지', why: 'job.stop' }); } catch (e) { errlog.note('job-runner', 'stop', e); } } if (h.job.id) { try { require('./proc-registry').killAll({ job: h.job.id, why: 'job.stop' }); /* 개선안 20261217064624_SELF: 창 stop 뒤 이 작업 ID 로 등록된 프로세스만 정리. 빈 ID 면 전체가 끝나므로 부르지 않음 */ } catch (e) { errlog.note('job-runner', 'stop.killAll', e); } } /* 2026-11-20 감시기에 사용자 중지를 알려 R1, R11 사건을 만들지 않음 · 개선안 20261122000646_SELF: user.stop(runId, by) 은 workbench.endRun 이 1줄 */ save(h.job); return true; }
/** VMO가 공통 원인(서버 이상 · TCP 연결 수)으로 작업을 잠시 멈출 때 — 실행 중 화면은 끝까지, 새 화면은 시작 안 함 */
function pauseAll(why, incId) { let n = 0; for (const h of jobs.values()) if (h.loop && h.job.status === 'running') { h.job.status = 'pausing'; h.job.pausedBy = 'orch'; h.job.pausedInc = incId || ''; h.job.note = `VMO 일시 중지: ${why}`; save(h.job); n++; } return n; }
/** VMO가 멈춘 작업을 다시 진행(원인 사건이 해결됐을 때). incId 를 주면 그 사건으로 멈춘 작업만 */
function resumeOrch(incId) {
  let n = 0;
  for (const h of jobs.values()) {
    const j = h.job; if (j.pausedBy !== 'orch' || (incId && j.pausedInc && j.pausedInc !== incId)) continue;
    if (h.loop && j.status === 'pausing') { j.status = 'running'; j.note = 'VMO 조치 완료. 이어서 진행'; j.pausedBy = ''; save(j); n++; }
    else if (!h.loop && j.status === 'paused') {
      const rr = !!(LG().rerunAllowed && LG().rerunAllowed()); const dup = rr ? dupOf(j, openUnits(j)) : null;
      if (dup) { const note = `VMO 조치 완료. 같은 업무로 실행 중이라 이어서 실행 안 함: ${dup.all.join(', ')}`; if (j.note !== note) { j.note = note; save(j); evt('job.item.dup', { job: j.id, units: dup.all, running: dup.job, how: 'resume' }); emit(j.id, 'end', summaryOf(j)); } continue; } // 2026-12-03 R319: pausedBy 유지(겹친 작업이 끝난 뒤 사건 해결 때 다시 이어서 실행) · 알림 1번
      j.pausedBy = ''; if (rr) { j.note = 'VMO 조치 완료. 이어서 진행'; if (begin(h, 'VMO 재개', `일시 중지 원인 사건 해결 ${incId || j.pausedInc || ''}`.trim())) n++; } else { j.note = `VMO 조치 완료. 이어서 실행은 사용자(${LG().RERUN_NOTE || '재수행 설정 = 수행 없음'})`; save(j); emit(j.id, 'end', summaryOf(j)); } } // 2026-11-20 재수행 설정
  }
  return n;
}
/** 감시기 연결: 서버 이상(R6) · TCP 연결 수(R8) 사건이 생기면 실행 중 작업을 일시 중지하고, 그 사건이 해결되면 다시 진행한다 */
function attachWatch(watch) {
  return watch.on((inc, isNew) => {
    try {
      if (isNew && (inc.rule === 'R6' || inc.rule === 'R8')) { if (LG().observing(inc.rule)) return; const n = pauseAll(`${inc.rule} ${inc.title}`, inc.id); if (n) { watch.update(inc.id, {}, { by: 'VMO', what: `VMW 작업 ${n}건 일시 중지(실행 중 화면은 끝까지)` }); LG().note({ kind: 'pause', rule: inc.rule, inc: inc.id, target: `${n}건`, premise: { key: 'ruleRaised' } }); } }
      else if (!isNew && (inc.rule === 'R6' || inc.rule === 'R8') && (inc.status === 'resolved' || inc.status === 'closed')) { if ([...jobs.values()].some(h => h.job.pausedBy === 'orch' && h.job.pausedInc === inc.id)) resumeOrch(inc.id); }
    } catch (ex) { errlog.note('job-runner', 'attachWatch', ex); }
  });
}
function logOf(id, screen) { const h = jobs.get(id); return h && h.logs.get(screen) ? h.logs.get(screen).slice(-400).join('') : ''; }
function running() { return [...jobs.values()].filter(h => !!h.loop).map(h => summaryOf(h.job)); }
function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
let reqTimer = null; let sweepTimer = null;
/** 2026-11-20 사용자 지시 '중단된 프로세스는 특정시간(DEFAULT:24시간)이 지나면 자동삭제': 설정 vibeManager.jobs.interruptedKeepHours(기본 24, 0 = 자동 삭제 안 함) */
function keepHours() { try { const v = require('./vm-settings').get('jobs.interruptedKeepHours'); if (v != null && v !== '' && !isNaN(Number(v))) return Math.max(0, Number(v)); } catch { /* VS Code 밖(시험) */ } return 24; }
/** 중단(interrupted)된 지 hours 시간이 지난 VMW 작업을 지운다(🗑 삭제와 같은 remove · 작업 폴더와 재개 기록). 중단 시각이 없는 옛 작업은 job.json 수정 시각을 중단 시각으로 적고 그때부터 센다.
 *  반환 [{ id, at, hours }] */
async function sweepInterrupted(hours) {
  const hh = hours == null ? keepHours() : Number(hours); if (!(hh > 0)) return [];
  let names = []; try { names = fs.readdirSync(jobsDir()).filter(n => /^J\d{8}_\d{6}/.test(n)); } catch { return []; }
  const out = [];
  for (const id of names) {
    const h = jobs.get(id); if (h && h.loop) continue; const f = path.join(jobDir(id), 'job.json');
    const j = h ? h.job : readJson(f, null); if (!j || j.status !== 'interrupted') continue;
    if (!j.interruptedAt) { let mt = Date.now(); try { mt = fs.statSync(f).mtimeMs; } catch { } j.interruptedAt = nowLocal(mt); save(j); }
    const t = Date.parse(j.interruptedAt); if (!(t > 0) || Date.now() - t < hh * 3600000) continue;
    const r = await remove(id); if (r.ok) { LG().note({ kind: 'delete', rule: 'keepHours', job: id, target: `.vibe/jobs/${id}`, premise: { key: 'interruptedOlderThan', hours: hh, interruptedAt: j.interruptedAt } }); out.push({ id, at: j.interruptedAt, hours: hh }); evt('job.autodelete', { job: id, interruptedAt: j.interruptedAt, hours: hh, progress: r.progress }); } else errlog.note('job-runner', 'sweepInterrupted', `${id} 삭제 실패: ${r.why}`);
  }
  return out;
}
// 2026-11-20 S13 U9 실측(10:43 다시 로드 뒤): 끝난 작업(중단, 중지, 끝남)의 '실행 중' 화면은 작업창을 열기 전까지 남았다 → 켜질 때 최근 30건을 정리한다.
//   실행 중(running, pausing)으로 적힌 작업은 다른 VS Code 창이 돌리는 중일 수 있어 여기서 건드리지 않는다(종전대로 작업창을 열 때 adopt)
function tidyRecent() { let names = []; try { names = fs.readdirSync(jobsDir()).filter(n => /^J\d{8}_\d{6}/.test(n)).sort().reverse().slice(0, 30); } catch { return 0; } let n = 0; for (const id of names) { if (jobs.has(id)) continue; const j = readJson(path.join(jobDir(id), 'job.json'), null); if (!j || !/^(interrupted|stopped|done)$/.test(j.status) || !(j.screens || []).some(s => /^(run|admit|busy)$/.test(s.status))) continue; adopt(j); n++; } return n; }
function init(wbApi) { api = wbApi; setTimeout(() => { try { tidyRecent(); } catch (e) { errlog.note('job-runner', 'tidyRecent', e); } }, 3000); if (!reqTimer) { reqTimer = setInterval(() => { try { pollRequests(); } catch (e) { errlog.note('job-runner', 'pollRequests', e); } }, 2000); if (reqTimer.unref) reqTimer.unref(); }
  if (!sweepTimer) { const sw = () => sweepInterrupted().catch(e => errlog.note('job-runner', 'sweepInterrupted', e)); setTimeout(sw, 5000); sweepTimer = setInterval(sw, 3600000); if (sweepTimer.unref) sweepTimer.unref(); } } // 켤 때 5초 뒤 + 1시간마다 중단 작업 자동 삭제
function dispose() { if (reqTimer) { clearInterval(reqTimer); reqTimer = null; } if (sweepTimer) { clearInterval(sweepTimer); sweepTimer = null; } for (const h of jobs.values()) if (h.loop) { h.job.status = 'interrupted'; h.job.interruptedAt = nowLocal(); h.job.note = 'VS Code 종료로 중단됨'; for (const [, r] of h.runners) { try { r.stop({ sync: true, by: 'VS Code 종료', why: 'vscode.dispose' }); } catch { } } /* 개선안 20261120005403_INC · 개선안 20261122000646_SELF: user.stop(runId, job, by, why) 은 workbench.endRun 이 1줄 */ /* 2026-11-20 19:08 실측: 비동기 taskkill 은 확장 호스트가 먼저 끝나 18:47 실행이 고아로 남음 · 2026-11-20 05:14 실측: 창 다시 로드로 끊긴 SCP0005, SSP0005 가 실패 사건 R2, R11 4건으로 올라와 에이전트가 Claude 를 불렀다 → 사용자 중지로 알림 */ try { fs.writeFileSync(path.join(jobDir(h.job.id), 'job.json'), JSON.stringify(h.job, noResume, 2), 'utf8'); } catch { } } }

/** 2026-11-20 사용자 지시 '삭제 = 중지 후 삭제 · 목록에서 완전 삭제 · 재개 불가': 실행 중이면 중지하고 루프가 끝난 뒤 작업 폴더(job.json, 화면 로그, SUMMARY)와 그 작업의 체인 진행 기록을 지운다. 반환 { ok, why } */
async function remove(id) {
  if (!/^J\d{8}_\d{6}/.test(String(id || ''))) return { ok: false, why: '작업 번호 형식 아님' };
  const h = jobs.get(id);
  if (h && h.loop) { stop(id); const t0 = Date.now(); while (h.loop && Date.now() - t0 < 120000) await new Promise(r => setTimeout(r, 300)); if (h.loop) return { ok: false, why: '중지가 120초 안에 끝나지 않아 삭제하지 않음. 잠시 뒤 다시 삭제' }; }
  let progN = 0; try { const d = path.join(P().vibeDir, 'orch', 'chain_progress'); for (const n of fs.readdirSync(d)) { if (!n.endsWith('.json')) continue; try { const r = JSON.parse(fs.readFileSync(path.join(d, n), 'utf8')); if (r && r.job === id) { fs.unlinkSync(path.join(d, n)); progN++; evt('progress.drop', { runId: r.runId || n.replace(/\.json$/, ''), screen: r.screen || '', job: id, why: 'jobRemove' }); } } catch { /* 깨진 기록 건너뜀 */ } } } catch { /* 기록 폴더 없음 */ }
  try { fs.rmSync(jobDir(id), { recursive: true, force: true }); } catch (e) { return { ok: false, why: `작업 폴더 삭제 실패: ${e.message}` }; }
  jobs.delete(id); evt('job.delete', { job: id, progress: progN }); emit(id, 'end', { id, deleted: true }); return { ok: true, progress: progN };
}
// 2026-11-20 사용자 지시 'VMW 카드에도 미검증 건수 표기': Workbench 체인 회차 판단 줄 '↻ 반복 n회차 진행|없음(반복 끝): … · 미검증 N건 · 처리 대상 M건'(이번 측정 분류 결과일 때만 건수가 붙음)
// 개선안 20261201112955_SELF_2(R325): 처리 대상 뒤 ' · 결정 N건 · 집계 N건' 이 있으면 decide, aggregate 도 읽음(없는 옛 줄은 두 값만)
function unvOf(text) { const m = /↻ 반복 (\d+)회차 (진행|없음)[^\n]*?미검증 (\d+)건 · 처리 대상 (\d+)건(?: · 결정 (\d+)건 · 집계 (\d+)건)?/.exec(String(text || ''));
  // 개선안 20261202043221_VISION_2: 해소 원장 회차 줄(workbench wlTxt) = 열린 행을 미검증, 처리 대상 자리에, 닫힘과 전체는 따로
  const w = m ? null : /↻ 반복 (\d+)회차 (진행|없음)[^\n]*?해소 원장 열린 행 (\d+)건, 닫힘 (\d+)건, 전체 (\d+)건/.exec(String(text || ''));
  if (w) return { round: Number(w[1]), go: w[2] === '진행', total: Number(w[3]), actionable: Number(w[3]), open: Number(w[3]), closed: Number(w[4]), all: Number(w[5]), wl: true, at: nowLocal() };
  if (!m) return null; const u = { round: Number(m[1]), go: m[2] === '진행', total: Number(m[3]), actionable: Number(m[4]), at: nowLocal() }; if (m[5] != null) { u.decide = Number(m[5]); u.aggregate = Number(m[6]); }
  // 개선안 20261204161208_SELF: 같은 줄 뒤쪽의 증가 사유 → added. workbench 줄은 사유 뒤에 ', 유형 …' 이 붙어 유형 앞에서 끊음
  const a = /앞 회차 (\d+)건보다 (\d+)건 늘어남\(새 행 (\d+)건, 사유 ([^)]*?)(?:, 유형 |\))/.exec(String(text).slice(m.index + m[0].length).split('\n')[0]);
  if (a) { const byReason = {}; for (const x of a[4].split(', ')) { const r = /^(.+) (\d+)$/.exec(x); if (r) byReason[r[1]] = Number(r[2]); } u.added = { prev: Number(a[1]), delta: Number(a[2]), rows: Number(a[3]), byReason }; }
  return u; }
module.exports = { setWait, clearWait, activeUnits,openUnits, screenRules, applyScreenRules, runningScreen, waitingScreen, unvOf, outputsOf, verdictLines, healCount, noteHeal, restoreInterrupted, sweepInterrupted, keepHours, remove, decorate, resumeMap, tidyRecent, stopScreen, pollRequests, requeueScreen, resumeFailed, restartFailed, parseProg, progText, init, dispose, on, create, get, list, listIds, ready, start, retryFailed, pause, setPar, stop, pauseAll, resumeOrch, attachWatch, loadCfg, isSelfAdmit, admitWhy, admitCpu, CPU_FILE, logOf, running, batchItems, findItem, parseIds, summaryOf, STATUS_KO, JOB_KO, DONE };
