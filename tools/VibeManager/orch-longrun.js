// 개선안 20261129140131_VISION: AS-IS 재추출(tools/AsisFacts/run.ps1)을 반영 세션 밖에서 돌린다.
//   사례: 20261128235138_SELF 등 2건(claude.end timedOut ms_run 1800479, 1800443). 의미 분석 단계 1982.6초 > agentTimeoutMin 30분, Doc/asisfacts 가 새 판과 옛 판으로 섞임.
//   흐름: 반영 결과 JSON longrun 요청 → 대기열(.vibe/orch/longrun/state.json) → 측정 체인, 다른 재추출, 에이전트 일이 없을 때 임시 폴더로 1개 실행
//         → exit 0 일 때만 바뀐 파일을 Doc/asisfacts 로 교체(도중 오류면 전부 되돌림) → 요청한 안의 결과 파일 항목 확인 → 통과 = 종결, 아니면 남은 수치를 이력에 적고 다시 진단
//   실패 진단 stop 안 중 사유가 재추출인 것은 endpoint_usage.csv 시각이 stop 뒤면 안마다 1회 확인
//   Claude 호출 없음. 사건 = events.jsonl longrun.start, longrun.end. 끄기 = harness.json orch.longRunEnabled false. 시간 제한 orch.longRunMaxMin(120)분, 작업 폴더 orch.longRunDir(비면 임시 폴더)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('./proc-registry').cp('orch-longrun', { keep: true });
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { longRunEnabled: true, longRunMaxMin: 120, longRunMaxTries: 2, longRunSwapTries: 10, longRunDir: '' };
const TOOL = 'tools/AsisFacts';
const SKIP = /^(?:bin|obj|_bin.*|__pycache__|.*-log\.txt|.*\.bak_.*)$/i;
let getPaths = null; let opts = {}; let child = null; let busyTick = false; let swapping = false;
const P = () => getPaths();
const ready = () => typeof getPaths === 'function';
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const stateFile = () => path.join(P().vibeDir, 'orch', 'longrun', 'state.json');
const factsDir = () => P().outDir || path.join(P().root, 'Doc/asisfacts'); // 2026-12-18 개선안 20261217230704_SELF: AS-IS 사실 폴더 = 프로젝트 outDir, 없으면 NSCM 종전 폴더
const cfg = () => { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); };
const enabled = () => cfg().longRunEnabled !== false;
const mtime = f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
const factsMs = () => mtime(path.join(factsDir(), 'endpoint_usage.csv'));
const scanMs = () => mtime(path.join(factsDir(), 'foxquery_endpoints.csv')); // 전체 scan 이 맨 앞에 씀 = 재추출 시작 쪽 시각
/** 요청 q 를 잴 수 있는 결과인지: 요청 뒤에 시작한 재추출이 끝까지 쓴 결과만. VMO 가 교체한 결과면 시작 시각으로 본다 */
function freshFor(q, last) { const csv = factsMs(), st = scanMs(); if (!csv || st > csv) return false; if (last && last.csvMs && last.csvMs === csv) return q.ms <= last.startMs; return Math.min(csv, st || csv) > q.ms; }
const emit = (type, o) => { if (orchEv) { try { orchEv.emit(type, o); } catch (e) { errlog.note('orch-longrun', 'emit', e); } } };
const alive = pid => { if (!pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const workBase = () => cfg().longRunDir || path.join(os.tmpdir(), 'vmo_longrun');
const rel0 = t => String(t).split(String.fromCharCode(92)).join('/').replace(/\s*\([^)]*\)\s*$/, '').trim().replace(/^\.\//, '');
function load() { const s = readJson(stateFile(), null) || {}; if (!Array.isArray(s.queue)) s.queue = []; return s; }
function store(s) { const f = stateFile(); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.t', JSON.stringify(s, null, 1), 'utf8'); fs.renameSync(f + '.t', f); }
function imp() { return opts.imp || require('./orch-improve'); }
const hist = (pr, what) => (pr.history = pr.history || []).push({ at: nowLocal(), by: 'VMO', what });

// ── 반영 지시문과 요청 ──
/** 대상에 tools/AsisFacts 또는 재추출 결과(Doc/asisfacts, 바로 아래 csv, screens)가 있는 안. db, agent 는 재추출이 쓰지 않아 제외(개선안 20261202062339_SELF) */
const OUT = /^Doc\/asisfacts(?:\/?|\/[^/]+\.csv|\/screens(?:\/.*)?)$/;
const isFacts = targets => (targets || []).some(t => { const r = rel0(t); return r.startsWith(`${TOOL}/`) || OUT.test(r); });
/** 반영 지시문 줄. isFacts 대상이 아니거나 꺼져 있으면 [] */
function promptLines(targets) {
  if (!isFacts(targets) || !enabled()) return [];
  return [
    '', '[재추출] 대상에 tools/AsisFacts 또는 Doc/asisfacts 가 있다. 이번 세션은 코드 수정과 추출기 자체 시험만 한다. tools/AsisFacts/run.ps1 전체 실행과 전체 scan 을 하지 않는다(30분을 넘어 끊기면 Doc/asisfacts 결과 파일이 섞임).',
    '재추출 뒤에 잴 수 있는 검증 항목은 blocked(사유: 재추출 대기)로 내고, 결과 JSON 에 longrun 을 더한다. VMO 가 임시 폴더로 재추출한 뒤 checks 를 잰다. 코드 수정 없이 재추출만 필요하면 applied 를 false 로 내고 longrun 을 적는다.',
    '"longrun": { "why": "재추출이 필요한 이유", "checks": [{ "label": "", "file": "endpoint_usage.csv", "where": { "status": "UNRESOLVED", "via~": "DataNoSql" }, "op": "eq|max|min", "expect": 0 }, { "total": "INPUT_MIXED", "op": "eq", "expect": 0 }] }  where 는 열 이름과 값이고 열 이름 끝 ~ 는 포함, 없으면 값이 같음. file 은 Doc/asisfacts 바로 아래 csv. total 은 facts_scan.py totals 의 INPUT_MIXED, INPUT_STALE, INPUT_ORDER',
    '',
  ];
}
const TOTAL = /^INPUT_(?:MIXED|STALE|ORDER)$/;
const okCheck = c => !!(c && (c.total ? TOTAL.test(String(c.total)) : /^[\w.-]+\.csv$/.test(String(c.file || '')) && c.where && typeof c.where === 'object') && Number.isFinite(Number(c.expect)));
/** 반영 결과의 longrun 요청을 대기열에 넣는다. 반환 = 이력에 적을 글, 넣지 않으면 '' */
function request(pr, lr) {
  if (!ready() || !pr || !lr || typeof lr !== 'object' || !isFacts(pr.targets) || !enabled()) return '';
  const checks = (Array.isArray(lr.checks) ? lr.checks : []).filter(okCheck).slice(0, 20);
  const s = load(); s.queue = s.queue.filter(q => q.id !== pr.id);
  s.queue.push({ id: pr.id, at: nowLocal(), ms: Date.now(), why: String(lr.why || '').slice(0, 300), checks, tries: 0 }); store(s);
  pr.longrun = { at: nowLocal(), status: 'queued', checks };
  return `재추출 요청을 대기열에 넣음(확인 항목 ${checks.length}개). 끝나면 결과 파일 항목을 확인함`;
}

// ── 결과 파일 항목 확인 ──
function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false; const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n') { row.push(cur); cur = ''; rows.push(row); row = []; } else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
function countRows(c, cache) {
  const f = path.join(factsDir(), c.file); if (!cache[f]) { const rows = parseCsv(fs.readFileSync(f, 'utf8')); cache[f] = { head: rows[0] || [], rows: rows.slice(1) }; }
  const { head, rows } = cache[f];
  const conds = Object.entries(c.where).map(([k, v]) => { const has = k.endsWith('~'); const col = has ? k.slice(0, -1) : k; const i = head.indexOf(col); if (i < 0) throw new Error(`${c.file} 에 ${col} 열 없음`); return { i, has, v: String(v) }; });
  return rows.filter(r => conds.every(x => (x.has ? String(r[x.i] || '').includes(x.v) : String(r[x.i] || '') === x.v))).length;
}
/** 요청에 checks 가 없는 안: 안의 글과 selfKey 에서 결과 파일 항목을 뽑는다 */
function deriveChecks(pr) {
  const out = []; const t = `${pr.before_after || ''} ${pr.verify || ''}`; const seen = new Set();
  if (/0건/.test(t)) for (const m of t.matchAll(/UNRESOLVED\s+via\s+([A-Za-z_]\w*)/g)) { if (seen.has(m[1])) continue; seen.add(m[1]); out.push({ label: `UNRESOLVED via ${m[1]}`, file: 'endpoint_usage.csv', where: { status: 'UNRESOLVED', commented: '0', 'via~': m[1] }, op: 'eq', expect: 0 }); }
  for (const m of String(pr.selfKey || '').matchAll(/\b([UWBC]\|[0-9a-f]{8})\b/g)) if (!seen.has(m[1])) { seen.add(m[1]); out.push({ label: `묶음 ${m[1]}`, group: m[1], op: 'eq', expect: 0 }); }
  for (const m of t.matchAll(/\b(INPUT_(?:MIXED|STALE|ORDER))\s+0(?![\d.]|\s*→)/g)) if (!seen.has(m[1])) { seen.add(m[1]); out.push({ label: m[1], total: m[1], op: 'eq', expect: 0 }); }
  return out;
}
/** facts_scan.py 결과를 { 'U|hash8': 건수, 'T|totals 이름': 값 } 으로. totals 값이 null 이면 키 없음, clusters 가 없으면 null */
function groupMap(j) {
  if (!j || !Array.isArray(j.clusters)) return null;
  const m = {}; for (const c of j.clusters) { const k = String(c.key).slice(0, 10); m[k] = (m[k] || 0) + c.count; }
  for (const [k, v] of Object.entries(j.totals || {})) if (v !== null && Number.isFinite(Number(v))) m[`T|${k}`] = Number(v);
  return m;
}
/** facts_scan.py 묶음 전체와 totals. 못 재면 null */
function groupCounts() {
  if (opts.groups) return Promise.resolve(opts.groups());
  const dir = path.dirname(stateFile()); fs.mkdirSync(dir, { recursive: true }); const out = path.join(dir, 'facts_groups.json'); try { fs.unlinkSync(out); } catch { }
  return new Promise(res => {
    cp.execFile('python', [path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'verify', 'facts_scan.py'), '--out', out, '--top', '1000000'], { cwd: P().root, windowsHide: true, timeout: 300000, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }, err => {
      res(err ? null : groupMap(readJson(out, null)));
    });
  });
}
/** 반환 { result: 'pass'|'fail'|'unknown', text } */
async function measure(pr) {
  const given = (pr.longrun && pr.longrun.checks) || []; const list = given.length ? given : deriveChecks(pr);
  if (!list.length) return { result: 'unknown', text: '코드로 잴 결과 파일 항목 없음' };
  const cache = {}; const L = []; let bad = 0, unk = 0; let grp;
  for (const c of list) {
    let n = null, why = '';
    try {
      if (c.group || c.total) {
        if (grp === undefined) grp = await groupCounts();
        if (!grp) why = 'facts_scan.py 실행 실패'; else if (!c.total) n = grp[c.group] || 0; else if (Object.hasOwn(grp, `T|${c.total}`)) n = grp[`T|${c.total}`]; else why = `totals 에 ${c.total} 값 없음`;
      } else n = countRows(c, cache);
    } catch (e) { why = e.message; }
    const label = c.label || c.total || `${c.file} ${JSON.stringify(c.where)}`;
    if (n === null) { unk++; L.push(`${label} 미측정(${why})`); continue; }
    const e = Number(c.expect); const pass = c.op === 'max' ? n <= e : c.op === 'min' ? n >= e : n === e; if (!pass) bad++;
    L.push(`${label} ${n}건(기대 ${c.op === 'max' ? '최대 ' : c.op === 'min' ? '최소 ' : ''}${e})`);
  }
  return { result: bad ? 'fail' : unk ? 'unknown' : 'pass', text: L.join(', ').slice(0, 600) };
}
/** 안 1건 확인: 통과 = 종결, 아니면 남은 수치를 이력에 적고 다시 진단 대기로 둔다. 반환 { id, result } */
async function settle(id, why) {
  const pr = imp().get(id); if (!pr || !/^(applied|apply-failed)$/.test(pr.status) || pr.reason) return { id, result: 'skip' };
  const m = await measure(pr); const cur = imp().get(id); if (!cur || cur.status !== pr.status || cur.reason) return { id, result: 'skip' };
  const at = nowLocal(); const wasFailed = cur.status === 'apply-failed';
  cur.longrun = Object.assign({}, cur.longrun, { status: m.result, checkedAt: at, text: m.text });
  if (m.result === 'pass') {
    if (wasFailed) { cur.status = 'applied'; cur.closedBy = 'longrun'; cur.appliedMs = Date.now(); cur.needsUser = false; delete cur.snap; if (cur.repair) cur.repair.closedAt = at; }
    hist(cur, `재추출 뒤 확인(${why}): 종결. ${m.text}${wasFailed ? ' · 코드 변경 없음' : ''}`);
  } else if (wasFailed || m.result === 'fail') {
    // 다시 진단 = repairFailedNext 가 repair 없는 apply-failed 안을 고름. 반영한 코드는 그대로 두고 진단이 고친 안을 새로 올림
    cur.status = 'apply-failed'; cur.needsUser = false; if (cur.repair) { cur.repairPrev = cur.repair; } cur.repair = null; delete cur.plain;
    hist(cur, `재추출 뒤 확인(${why}): 남은 수치 ${m.text}. 다시 진단${wasFailed ? '' : ' · 반영한 코드는 그대로 둠'}`);
  } else hist(cur, `재추출 뒤 확인(${why}): 미측정. ${m.text}`);
  imp().save(cur); emit('longrun.check', { id, result: m.result, text: m.text.slice(0, 200) });
  return { id, result: m.result };
}
/** 실패 진단 stop 안 중 사유가 재추출이고 endpoint_usage.csv 가 stop 뒤인 안(안마다 1회) */
function recheckDue() {
  const csv = factsMs(); if (!csv || scanMs() > csv) return []; // 재추출 도중(앞 파일만 새것)이면 다음에
  return imp().list().filter(p => p.status === 'apply-failed' && p.repair && p.repair.decision === 'stop' && !p.longrunRecheck && !p.reason && isFacts(p.targets) && !(p.claimedBy && Number(p.autoWaitMs) > Date.now())
    && /재추출|run\.ps1/.test(`${p.repair.reason || ''} ${p.repair.cause || ''}`) && csv > Date.parse(p.repair.at || ''));
}
async function recheckStopped() {
  const out = [];
  for (const p of recheckDue()) {
    const cur = imp().get(p.id); if (!cur) continue; cur.longrunRecheck = { at: nowLocal(), csv: nowLocal(factsMs()) }; imp().save(cur);
    out.push(await settle(p.id, `endpoint_usage.csv ${nowLocal(factsMs()).slice(0, 16)}, 진단 중단 뒤`));
  }
  return out;
}

// ── 다른 재추출 감지 ──
/** 반환 true = 다른 AsisFacts 실행 중이거나 확인하지 못함 */
function otherRunning() {
  if (opts.otherRunning) return Promise.resolve(opts.otherRunning());
  const ps = "@(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'AsisFacts\\.dll|AsisFacts[\\\\/]run\\.ps1' }).Count";
  return new Promise(res => cp.execFile('powershell', ['-NoProfile', '-Command', ps], { windowsHide: true, timeout: 60000 }, (err, so) => { const n = Number(String(so || '').trim()); res(err || !Number.isFinite(n) ? true : n > 0); }));
}

// ── 임시 폴더 실행 ──
function copyTool(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) { if (SKIP.test(e.name)) continue; const a = path.join(src, e.name), b = path.join(dst, e.name); if (e.isDirectory()) copyTool(a, b); else if (e.isFile()) fs.copyFileSync(a, b); }
}
/** 작업 폴더를 지운다. db 는 Doc/asisfacts/db 를 가리키는 연결(junction)이라 먼저 끊고, 못 끊으면 지우지 않는다 */
function cleanWork(work, keepPrev) {
  if (!work || path.dirname(path.resolve(work)) !== path.resolve(workBase())) return false;
  const link = path.join(work, 'out', 'db');
  try { const st = fs.lstatSync(link); if (st.isSymbolicLink()) fs.unlinkSync(link); } catch (e) { if (e.code !== 'ENOENT') { errlog.note('orch-longrun', 'unlink', e); return false; } }
  try { for (const n of fs.readdirSync(work)) if (!(keepPrev && n === 'prev')) fs.rmSync(path.join(work, n), { recursive: true, force: true }); if (!keepPrev) fs.rmdirSync(work); return true; } catch (e) { if (e.code !== 'ENOENT') errlog.note('orch-longrun', 'cleanWork', e); return false; }
}
function prepare(work) {
  const tool = path.join(work, 'AsisFacts'), out = path.join(work, 'out');
  copyTool(path.join(P().root, TOOL), tool); fs.mkdirSync(out, { recursive: true });
  const cf = path.join(tool, 'asisfacts.json'); const j = JSON.parse(fs.readFileSync(cf, 'utf8').replace(/^﻿/, '')); j.outDir = out; fs.writeFileSync(cf, JSON.stringify(j, null, 2), 'utf8');
  const db = path.join(factsDir(), 'db'); if (fs.existsSync(db)) fs.symlinkSync(db, path.join(out, 'db'), 'junction'); // 화면별 정리(pack)가 읽기만 함
  return { tool, out };
}
function finishRun(ok, why) {
  const s = load(); const r = s.run; if (!r) return; child = null;
  const ms = Date.now() - r.ms; s.last = { at: nowLocal(), ok, why: String(why || '').slice(0, 300), ms_run: ms, startMs: r.ms, csvMs: r.backup ? factsMs() : 0, log: r.log, backup: r.backup || '' };
  if (!ok) {
    const c = cfg(); const keep = [];
    for (const q of s.queue) {
      if (!r.ids.includes(q.id)) { keep.push(q); continue; }
      q.tries = (q.tries || 0) + 1; if (q.tries < c.longRunMaxTries) { keep.push(q); continue; }
      const pr = imp().get(q.id); if (pr) { pr.needsUser = true; pr.longrun = Object.assign({}, pr.longrun, { status: 'error' }); hist(pr, `재추출 ${q.tries}번 실패(${s.last.why}). 대기열에서 뺌, 사람 확인 필요. 기록 ${r.log}`); imp().save(pr); }
      if (opts.notify) opts.notify(`재추출 ${q.tries}번 실패: ${q.id}. ${s.last.why}`);
    }
    s.queue = keep; cleanWork(r.work, false);
  }
  s.run = null; store(s); emit('longrun.end', { ok, why: s.last.why, ms_run: ms, ids: r.ids, backup: s.last.backup });
}
/** 재추출 1개를 시작한다(끝을 기다리지 않음). 반환 true = 시작 */
function start(s) {
  const d = new Date(); const p2 = n => String(n).padStart(2, '0');
  const work = path.join(workBase(), `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`);
  if (fs.existsSync(work)) return false;
  const log = path.join(P().vibeDir, 'logs', `longrun_${path.basename(work)}.log`);
  s.run = { at: nowLocal(), ms: Date.now(), phase: 'run', work, log: path.relative(P().root, log).split(path.sep).join('/'), ownerPid: process.pid, childPid: 0, ids: s.queue.map(q => q.id), swapTries: 0 }; store(s);
  emit('longrun.start', { ids: s.run.ids, work, log: s.run.log });
  let w; try { w = prepare(work); } catch (e) { errlog.note('orch-longrun', 'prepare', e); finishRun(false, `준비 실패 ${e.message}`); return false; }
  fs.mkdirSync(path.dirname(log), { recursive: true }); const fd = fs.openSync(log, 'a');
  const run = opts.command ? opts.command(w) : { cmd: 'powershell', args: ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(w.tool, 'run.ps1')] };
  let done = false; let timer = null;
  const end = (code, why) => {
    if (done) return; done = true; clearTimeout(timer); try { fs.closeSync(fd); } catch { }
    const full = code === 0 && fs.existsSync(path.join(w.out, 'endpoint_usage.csv')) && fs.existsSync(path.join(w.out, 'screens'));
    if (!full) { finishRun(false, why || (code === 0 ? '결과 파일 없음' : `run.ps1 exit ${code}`)); return; }
    const s2 = load(); if (s2.run) { s2.run.phase = 'ready'; store(s2); } child = null;
  };
  try { child = cp.spawn(run.cmd, run.args, { cwd: w.tool, windowsHide: true, stdio: ['ignore', fd, fd], env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) }); } catch (e) { end(-1, e.message); return false; }
  { const s3 = load(); if (s3.run) { s3.run.childPid = child.pid || 0; store(s3); } }
  const me = child;
  timer = setTimeout(() => { try { cp.spawn('taskkill', ['/pid', String(me.pid), '/T', '/F'], { windowsHide: true }); } catch { } end(-2, `시간 제한 ${cfg().longRunMaxMin}분 초과`); }, cfg().longRunMaxMin * 60000); if (timer.unref) timer.unref();
  child.on('error', e => end(-1, e.message)); child.on('close', code => end(code));
  return true;
}

// ── 교체 ──
async function walk(dir, rel, out) {
  for (const e of await fs.promises.readdir(path.join(dir, rel), { withFileTypes: true })) { const r = rel ? `${rel}/${e.name}` : e.name; if (e.isSymbolicLink() || r === 'db') continue; if (e.isDirectory()) await walk(dir, r, out); else if (e.isFile()) out.push(r); }
  return out;
}
async function sameFile(a, b) {
  try { const [x, y] = await Promise.all([fs.promises.stat(a), fs.promises.stat(b)]); if (x.size !== y.size) return false; const [p, q] = await Promise.all([fs.promises.readFile(a), fs.promises.readFile(b)]); return p.equals(q); } catch { return false; }
}
function move(a, b) { fs.mkdirSync(path.dirname(b), { recursive: true }); try { fs.renameSync(a, b); } catch (e) { if (e.code !== 'EXDEV') throw e; const st = fs.statSync(a); fs.copyFileSync(a, b); fs.utimesSync(b, st.atime, st.mtime); fs.unlinkSync(a); } }
/** 교체 기록(swap.json)대로 원본을 되돌린다. 여러 번 불러도 결과가 같다 */
function rollback(work) {
  const base = factsDir(); const out = path.join(work, 'out'), prev = path.join(work, 'prev'); const fail = [];
  for (const x of (readJson(path.join(work, 'swap.json'), []) || []).slice().reverse()) {
    const b = path.join(base, x.rel), o = path.join(out, x.rel), p = path.join(prev, x.rel);
    try { if (x.had) { if (fs.existsSync(p)) { if (fs.existsSync(b)) move(b, o); move(p, b); } } else if (!fs.existsSync(o) && fs.existsSync(b)) move(b, o); } catch (e) { fail.push(x.rel); errlog.note('orch-longrun', 'rollback', e); }
  }
  return fail;
}
/** 임시 폴더 결과를 Doc/asisfacts 로 교체. 하나라도 실패하면 전부 되돌린다. 반환 { ok, n, why, fail } */
async function swap(work) {
  const base = factsDir(), out = path.join(work, 'out'), prev = path.join(work, 'prev'); const list = [], same = [];
  for (const r of await walk(out, '', [])) { if (r.includes('/') && await sameFile(path.join(out, r), path.join(base, r))) same.push(r); else list.push({ rel: r, had: fs.existsSync(path.join(base, r)) }); }
  fs.mkdirSync(prev, { recursive: true }); fs.writeFileSync(path.join(work, 'swap.json'), JSON.stringify(list), 'utf8');
  { const s = load(); if (s.run) { s.run.phase = 'swap'; store(s); } }
  try {
    for (const x of list) { if (x.had) move(path.join(base, x.rel), path.join(prev, x.rel)); if (opts.onMove) opts.onMove(x.rel); move(path.join(out, x.rel), path.join(base, x.rel)); }
  } catch (e) { const fail = rollback(work); return { ok: false, why: e.message, fail }; }
  const now = new Date(); for (const r of same) { try { await fs.promises.utimes(path.join(base, r), now, now); } catch { } } // 내용이 같은 화면 파일은 시각만 새로 씀(run.ps1 이 덮어쓴 것과 같게)
  return { ok: true, n: list.length };
}
function pruneOld(keep) { let names = []; try { names = fs.readdirSync(workBase()); } catch { } for (const n of names) if (/^\d{14}$/.test(n) && path.join(workBase(), n) !== keep) cleanWork(path.join(workBase(), n), false); }
async function trySwap() {
  const s = load(); const r = s.run; if (!r || r.phase !== 'ready' || swapping) return null;
  if (factsMs() > r.ms) { // 도는 동안 다른 재추출이 원본을 바꿈 = 그 결과를 쓰고 이번 결과는 버림(요청한 안은 다음 tick 에서 새 결과로 확인)
    finishRun(true, '원본이 도중에 바뀌어 교체하지 않음'); cleanWork(r.work, false); return { skipped: true };
  }
  swapping = true;
  try {
    const w = await swap(r.work); const s2 = load();
    if (!w.ok) {
      if (w.fail.length) { s2.run.phase = 'stuck'; s2.run.why = `되돌리지 못한 파일 ${w.fail.slice(0, 3).join(', ')}`; store(s2); if (opts.notify) opts.notify(`재추출 교체 되돌리기 실패 ${w.fail.length}개. 교체 전 파일 ${path.join(r.work, 'prev')}`); emit('longrun.end', { ok: false, why: s2.run.why, ids: r.ids, backup: path.join(r.work, 'prev') }); return w; }
      s2.run.phase = 'ready'; s2.run.swapTries = (s2.run.swapTries || 0) + 1; store(s2);
      if (s2.run.swapTries >= cfg().longRunSwapTries) finishRun(false, `교체 ${s2.run.swapTries}번 실패 ${w.why}`);
      return w;
    }
    s2.run.backup = path.join(r.work, 'prev'); store(s2); finishRun(true, `교체 ${w.n}개 파일`); cleanWork(r.work, true); pruneOld(r.work);
    return w;
  } finally { swapping = false; }
}
/** 창이 닫혀 끊긴 실행 정리. 교체 도중이었으면 되돌린 뒤 다시 교체 대기, 실행 도중이었으면 임시 폴더만 버리고 대기열 유지 */
function recover() {
  const s = load(); const r = s.run; if (!r || (r.ownerPid === process.pid && (child || swapping))) return '';
  if (r.ownerPid !== process.pid && alive(r.ownerPid) && !opts.ignoreOwner && Date.now() - r.ms < cfg().longRunMaxMin * 2 * 60000) return ''; // 다른 창이 맡은 실행
  if (r.phase === 'swap' || r.phase === 'stuck') { const fail = rollback(r.work); r.phase = fail.length ? 'stuck' : 'ready'; r.ownerPid = process.pid; store(s); return r.phase; }
  if (r.phase === 'run') { if (alive(r.childPid)) return ''; s.run = null; s.last = { at: nowLocal(), ok: false, why: '창 종료로 끊김' }; store(s); cleanWork(r.work, false); emit('longrun.end', { ok: false, why: '창 종료로 끊김', ms_run: Date.now() - r.ms, ids: r.ids }); return 'interrupted'; }
  if (r.phase === 'ready' && r.ownerPid !== process.pid) { r.ownerPid = process.pid; store(s); return 'ready'; }
  return '';
}
/** 정기 호출(orch-selfcheck tick). x = { chainBusy, agentBusy }. 재추출의 끝을 기다리지 않는다. 반환 { checked, started, swapped } */
async function tick(x) {
  const out = { checked: [], started: false, swapped: false }; if (!ready() || !enabled() || busyTick) return out; busyTick = true;
  try {
    out.checked.push(...await recheckStopped());
    recover(); let s = load();
    const owned = !s.run || s.run.ownerPid === process.pid;
    if (s.run && owned && s.run.phase === 'ready' && !(x && x.chainBusy) && !await otherRunning()) { const w = await trySwap(); out.swapped = !!(w && w.ok); s = load(); }
    if (!s.run && s.queue.length) {
      const csv = factsMs(); const done = s.queue.filter(q => freshFor(q, s.last)); // 요청 뒤에 새로 쓴 결과가 있으면 재추출 없이 확인
      for (const q of done) out.checked.push(await settle(q.id, `endpoint_usage.csv ${nowLocal(csv).slice(0, 16)}`));
      if (done.length) { s = load(); s.queue = s.queue.filter(q => !done.some(d => d.id === q.id && d.ms === q.ms)); store(s); }
      if (!s.run && s.queue.length && !(x && (x.chainBusy || x.agentBusy)) && !await otherRunning()) out.started = start(load());
    }
  } catch (e) { errlog.note('orch-longrun', 'tick', e); } finally { busyTick = false; }
  return out;
}
/** o = { paths, notify?, imp?, 시험용: command, otherRunning, groups, onMove, ignoreOwner } */
function init(o) { getPaths = o.paths; opts = o; }

module.exports = { init, ready, tick, request, promptLines, isFacts, deriveChecks, groupMap, measure, settle, recheckDue, recheckStopped, recover, swap, rollback, parseCsv, load, DEF };
