#!/usr/bin/env node
// 역할 작업 큐 모아 보기(2026-12-08, RT20261208_230201_consultant_9)
// 사용: node tools/Role/pm/role_tasks_scan.js [루트=현재 폴더] [--hours 24] [--causes]
//   --causes = fail 작업 원인 분류(fail_cause.js) → 출력에 causes, causeCount, causeItems 추가. 기존 키 그대로
//   --overlap = wait, wait-file, batch 작업 대상 files 와 done 작업 changed 겹침 → 출력에 overlap 추가(2026-12-09)
// 읽음: <루트>/.vibe/orch/roles/<역할>/tasks.json (폴더 목록 기준, BOM 제거, 배열이 아니면 0건)
// 규칙 근거: tools/VibeManager/orch-roles.js :41 STATUS_KO, :49 nowLocal, :50 readJson, :76 tasks, :165 allTasks, :173 afterWhy, :259 syncPm
'use strict';
const fs = require('fs');
const path = require('path');

const BUCKET = { wait: 'wait', 'wait-file': 'wait', classify: 'run', split: 'run', run: 'run', done: 'done', fail: 'fail', hold: 'hold', batch: 'batch', stop: 'stop' };
const two = n => String(n).padStart(2, '0');
const nowLocal = ms => { const d = new Date(ms || Date.now()); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
/** 'YYYY-MM-DD HH:mm:ss' 로컬 시각 → ms. 형식이 다르면 NaN */
function parseLocal(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime() : NaN;
}

function parseArgs(argv) {
  let root = process.cwd(); let hours = 24; let causes = false; let overlap = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--causes') causes = true; // 2026-12-09 실패 원인 분류(fail_cause.js)
    else if (a === '--overlap') overlap = true; // 2026-12-09 대기, batch 작업 대상 파일과 done 작업 changed 겹침
    else if (a === '--hours') { const v = Number(argv[++i]); if (Number.isFinite(v) && v >= 0) hours = v; }
    else if (a.startsWith('--hours=')) { const v = Number(a.slice(8)); if (Number.isFinite(v) && v >= 0) hours = v; }
    else if (!a.startsWith('--')) root = path.resolve(a);
  }
  return { root, hours, causes, overlap };
}

function loadAll(root) {
  const dir = path.join(root, '.vibe', 'orch', 'roles'); const by = {};
  let names = []; try { names = fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort(); } catch { names = []; }
  for (const k of names) { const a = readJson(path.join(dir, k, 'tasks.json'), []); by[k] = Array.isArray(a) ? a.filter(t => t && typeof t === 'object') : []; }
  return by;
}

function scan(root, hours, nowMs) {
  const by = loadAll(root); const now = nowMs || Date.now();
  const roles = {}; const all = [];
  for (const [k, a] of Object.entries(by)) {
    const c = { wait: 0, run: 0, done: 0, fail: 0, hold: 0, batch: 0, stop: 0 };
    for (const t of a) { const b = BUCKET[t.status]; if (b) c[b]++; else c.other = (c.other || 0) + 1; all.push(Object.assign({ _role: k }, t)); }
    roles[k] = c;
  }
  const row = t => ({ id: t.id, role: t.role || t._role, title: t.title || '', result: t.result || '', endAt: t.endAt || '' });
  const fail = all.filter(t => t.status === 'fail').map(row);
  const hold = all.filter(t => t.status === 'hold').map(row);
  const lim = now - hours * 3600 * 1000;
  const stale = all.filter(t => /^(wait|wait-file)$/.test(t.status)).filter(t => { const ms = parseLocal(t.updatedAt || t.at); return Number.isFinite(ms) && ms < lim; })
    .map(t => ({ id: t.id, role: t.role || t._role, title: t.title || '', status: t.status, at: t.at || '', updatedAt: t.updatedAt || '', result: t.result || '' }));
  const g = new Map();
  for (const f of fail) { const cause = String(f.result).slice(0, 80); if (!g.has(cause)) g.set(cause, { cause, roles: [], ids: [] }); const x = g.get(cause); x.ids.push(f.id); if (!x.roles.includes(f.role)) x.roles.push(f.role); }
  const sameCause = [...g.values()].filter(x => x.ids.length >= 2);
  // afterWhy(orch-roles.js:173): 앞 작업 중 fail, stop, hold → 보류 / 나머지 중 done 아닌 것 → 대기
  const st = new Map(all.map(t => [t.id, t.status])); const byId = new Map(all.map(t => [t.id, t]));
  const afterState = t => { const a = Array.isArray(t.after) ? t.after : []; if (!a.length) return ''; if (a.some(id => /^(fail|stop|hold)$/.test(st.get(id) || ''))) return '보류'; return a.some(id => st.get(id) !== 'done') ? '대기' : ''; };
  // syncPm(orch-roles.js:259): 모두 done → done / 남은 작업 없이 fail, stop, hold, lost 섞임 → fail / 나머지 진행
  const split = all.filter(t => Array.isArray(t.children) && t.children.length).map(t => {
    const children = t.children.map(id => { const c = byId.get(id); return { id, role: c ? (c.role || c._role) : '', status: c ? c.status : 'lost', after: c && Array.isArray(c.after) ? c.after : [], afterState: c ? afterState(c) : '' }; });
    const ss = children.map(c => c.status); const left = ss.filter(s => !/^(done|fail|stop|hold|lost)$/.test(s)).length;
    const verdict = left ? '진행' : (ss.every(s => s === 'done') ? 'done' : 'fail');
    return { pmId: t.id, status: t.status, children, verdict };
  });
  return { at: nowLocal(now), root, hours, roles, fail, hold, stale, sameCause, split };
}

/** 경로 비교 형식: \ → /, 앞의 ./ 제거 */
const normPath = p => String(p || '').trim().replace(/\\/g, '/').replace(/^(\.\/)+/, '');

/**
 * 대기(wait, wait-file), batch 작업의 대상 파일과 모든 역할 done 작업 changed 경로 겹침.
 * 대상 files = t.files(없으면 t.cls.files). 겹침 0건 작업은 넣지 않음.
 * batchRequest = batchId 가 .vibe/orch/batch_requests.json 에 있으면 true, 없으면 false, batchId 없으면 null.
 * batch_requests.json 이 없거나 형식이 틀리면 batchRequest 는 false(batchId 있는 작업)이고 예외는 내지 않음.
 */
function overlap(root, byRole) {
  const by = byRole || loadAll(root);
  const all = []; for (const [k, a] of Object.entries(by)) for (const t of a) all.push(Object.assign({ _role: k }, t));
  const breq = readJson(path.join(root, '.vibe', 'orch', 'batch_requests.json'), []);
  const bids = new Set((Array.isArray(breq) ? breq : []).filter(x => x && typeof x === 'object' && x.id).map(x => String(x.id)));
  const done = all.filter(t => t.status === 'done' && Array.isArray(t.changed) && t.changed.length)
    .map(t => ({ id: t.id, role: t.role || t._role, changed: [...new Set(t.changed.map(normPath).filter(Boolean))] }));
  const out = [];
  for (const t of all.filter(x => /^(wait|wait-file|batch)$/.test(x.status))) {
    const raw = Array.isArray(t.files) && t.files.length ? t.files : (t.cls && Array.isArray(t.cls.files) ? t.cls.files : []);
    const files = [...new Set(raw.map(normPath).filter(Boolean))]; if (!files.length) continue;
    const fset = new Set(files); const hit = new Set(); const coveredBy = [];
    for (const d of done) {
      if (d.id === t.id) continue;
      const changed = d.changed.filter(p => fset.has(p)); if (!changed.length) continue;
      changed.forEach(p => hit.add(p)); coveredBy.push({ id: d.id, role: d.role, changed });
    }
    if (!coveredBy.length) continue;
    out.push({ id: t.id, role: t.role || t._role, status: t.status, batchId: t.batchId || '', batchRequest: t.batchId ? bids.has(String(t.batchId)) : null,
      files, coveredBy, coverPct: Math.floor(hit.size / files.length * 100) });
  }
  return out;
}

if (require.main === module) {
  let out;
  let a = { causes: false };
  try {
    a = parseArgs(process.argv.slice(2)); out = scan(a.root, a.hours);
    if (a.causes) { const fc = require('./fail_cause').classify(loadAll(a.root), { root: a.root }); out.causes = fc.causes; out.causeCount = fc.causeCount; out.causeItems = fc.items; }
    if (a.overlap) out.overlap = overlap(a.root);
  }
  catch (e) { out = Object.assign({ error: String((e && e.message) || e), roles: {}, fail: [], hold: [], stale: [], sameCause: [], split: [] }, a.causes ? { causes: [], causeCount: {}, causeItems: [] } : {}, a.overlap ? { overlap: [] } : {}); }
  process.stdout.write(JSON.stringify(out, null, 1) + '\n');
  process.exitCode = 0;
}
module.exports = { scan, parseArgs, parseLocal, loadAll, overlap, normPath, BUCKET };
