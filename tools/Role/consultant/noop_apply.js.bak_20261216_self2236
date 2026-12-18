#!/usr/bin/env node
// 반영했지만 바뀐 파일이 없는 기록과 먼저 고친 같은 원인 안 대조 (RT20261209_070239_consultant_40)
// 입력: .vibe/orch/history/cl_records.jsonl (id, head, files, reverted)
//       .vibe/orch/events.jsonl (type selfcheck.autoapply, ok true 의 at = 반영 시각)
//       .vibe/orch/proposals/<id>.json targets
//       tools/VibeManager/CHANGELOG.md ('개선안 <id> 승인' 절의 '- 되돌리기:' 줄)
// 출력: JSON 행(한 줄에 1건). 기본은 files 0건 반영만, --all 이면 전 반영 기록
//   { id, applied_at, files, targets, prior_id, prior_at, gap_min, overlap, rollback_empty, reverted }
// 짝 기준: 이 안 targets 와 앞서 반영(되돌림 안 된 기록)한 안의 실제 바뀐 files 가 겹치고
//          반영 시각이 이 안보다 앞선 것 중 가장 늦은 것.
// 사용: node tools/Role/consultant/noop_apply.js [--root <dir>] [--date YYYYMMDD] [--all] [--out <file>]
//       node tools/Role/consultant/noop_apply.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

function readText(p) { return fs.readFileSync(p, 'utf8').replace(/^﻿/, ''); }
function readJsonl(p) {
  if (!fs.existsSync(p)) return [];
  const out = [];
  for (const l of readText(p).split(/\r?\n/)) {
    if (!l.trim()) continue;
    try { out.push(JSON.parse(l)); } catch (_) { /* 깨진 줄 건너뜀 */ }
  }
  return out;
}
function normPath(p) { return String(p || '').replace(/\\/g, '/').replace(/^\.\//, '').trim().toLowerCase(); }

// '(2026-12-09 06:01)' → ms(KST)
function headMs(head) {
  const m = /\((\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})\)\s*$/.exec(head || '');
  if (!m) return null;
  return Date.parse(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00+09:00`);
}
function kst(ms) {
  if (ms == null) return null;
  const d = new Date(ms + 9 * 3600e3);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

// events.jsonl 에서 selfcheck.autoapply ok 반영 시각(마지막 값)
function applyTimes(eventsFile) {
  const map = new Map();
  if (!fs.existsSync(eventsFile)) return map;
  for (const l of readText(eventsFile).split(/\r?\n/)) {
    if (l.indexOf('selfcheck.autoapply') < 0) continue;
    let e; try { e = JSON.parse(l); } catch (_) { continue; }
    if (e.type !== 'selfcheck.autoapply' || !e.ok || !e.id) continue;
    const ms = typeof e.ms === 'number' ? e.ms : Date.parse(e.at);
    map.set(e.id, ms);
  }
  return map;
}

// CHANGELOG 에서 id → 되돌리기 줄 빈칸 여부
function rollbackLines(changelog) {
  const map = new Map();
  if (!fs.existsSync(changelog)) return map;
  const lines = readText(changelog).split(/\r?\n/);
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^## /.test(l)) { cur = null; continue; }
    const m = /개선안 (\d{14}_[A-Z]+(?:_\d+)?) 승인/.exec(l);
    if (m && !cur) { cur = m[1]; continue; }
    if (cur && /^- 되돌리기:/.test(l)) {
      if (!map.has(cur)) map.set(cur, { line: i + 1, empty: isRollbackEmpty(l) });
      cur = null;
    }
  }
  return map;
}
function isRollbackEmpty(line) {
  let rest = line.replace(/^- 되돌리기:\s*/, '');
  const k = rest.indexOf('또는');
  if (k >= 0) rest = rest.slice(k + 2);
  else rest = rest.replace(/VMO 창 개선안 탭의 되돌리기 버튼,?/, '');
  rest = rest.replace(/\(설치 폴더는 같은 태그\)\.?/, '').replace(/[\s.,]/g, '');
  return rest.length === 0;
}

function loadTargets(propDir, id) {
  const f = path.join(propDir, id + '.json');
  if (!fs.existsSync(f)) return null;
  try {
    const p = JSON.parse(readText(f));
    return Array.isArray(p.targets) ? p.targets.map(String) : [];
  } catch (_) { return null; }
}

function run(opt) {
  const root = opt.root;
  const recs = readJsonl(path.join(root, '.vibe/orch/history/cl_records.jsonl'));
  const times = applyTimes(path.join(root, '.vibe/orch/events.jsonl'));
  const rb = rollbackLines(path.join(root, 'tools/VibeManager/CHANGELOG.md'));
  const propDir = path.join(root, '.vibe/orch/proposals');

  // id 별 반영 기록과 되돌림 여부
  const byId = new Map();
  for (const r of recs) {
    if (!r || !r.id) continue;
    const g = byId.get(r.id) || { id: r.id, apply: null, reverted: false, revertMs: null };
    if (r.reverted) { g.reverted = true; g.revertMs = headMs(r.head); }
    else g.apply = r; // 같은 id 반영 기록이 여럿이면 마지막 기록
    byId.set(r.id, g);
  }
  const applied = [];
  for (const g of byId.values()) {
    if (!g.apply) continue;
    const ms = times.has(g.id) ? times.get(g.id) : headMs(g.apply.head);
    applied.push({
      id: g.id, ms, reverted: g.reverted,
      files: (g.apply.files || []).map(String),
      fileSet: new Set((g.apply.files || []).map(normPath)),
    });
  }
  applied.sort((a, b) => (a.ms || 0) - (b.ms || 0));

  const rows = [];
  for (const a of applied) {
    if (opt.date && kst(a.ms) && kst(a.ms).slice(0, 10).replace(/-/g, '') !== opt.date) continue;
    if (!opt.all && a.files.length > 0) continue;
    const targets = loadTargets(propDir, a.id);
    let prior = null, overlap = [];
    if (targets && targets.length && a.ms != null) {
      const tset = targets.map(normPath);
      for (const b of applied) {
        if (b.id === a.id || b.reverted || b.ms == null || b.ms >= a.ms || !b.fileSet.size) continue;
        const ov = tset.filter(t => b.fileSet.has(t));
        if (ov.length && (!prior || b.ms > prior.ms)) { prior = b; overlap = ov; }
      }
    }
    const r = rb.get(a.id);
    rows.push({
      id: a.id,
      applied_at: kst(a.ms),
      files: a.files.length,
      targets: targets == null ? null : targets.length,
      prior_id: prior ? prior.id : null,
      prior_at: prior ? kst(prior.ms) : null,
      gap_min: prior ? Math.round((a.ms - prior.ms) / 600) / 100 : null,
      overlap,
      rollback_empty: r ? r.empty : null,
      changelog_line: r ? r.line : null,
      reverted: a.reverted,
    });
  }
  return rows;
}

function selftest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'noop_apply_'));
  const w = (rel, txt) => { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
  const H = (t, hm) => `(판 번호 없음) VMO 자가 보완${t}: 시험 (2026-12-09 ${hm})`;
  // P1 정상 반영(05:55, a.csv) · P2 빈 반영(06:04, targets a.csv → P1 짝)
  // P3 정상 반영(05:00, b.js) 뒤 되돌림 · P4 빈 반영(06:10, targets b.js → 되돌린 P3 짝 아님)
  w('.vibe/orch/history/cl_records.jsonl', [
    { head: H('', '05:00'), id: '20261209000003_SELF', files: ['tools/b.js'], reverted: false },
    { head: H('', '05:55'), id: '20261209000001_SELF', files: ['tools/a.csv'], reverted: false },
    { head: H('', '06:04'), id: '20261209000002_SELF', files: [], reverted: false },
    { head: H(' 되돌림', '05:30'), id: '20261209000003_SELF', files: ['tools/b.js'], reverted: true },
    { head: H('', '06:10'), id: '20261209000004_SELF', files: [], reverted: false },
  ].map(x => JSON.stringify(x)).join('\n') + '\n');
  w('.vibe/orch/events.jsonl', [
    { at: '2026-12-09T05:55:59+09:00', type: 'selfcheck.autoapply', id: '20261209000001_SELF', ok: true },
    { at: '2026-12-09T06:04:32+09:00', type: 'selfcheck.autoapply', id: '20261209000002_SELF', ok: true },
  ].map(x => JSON.stringify(x)).join('\n') + '\n');
  w('.vibe/orch/proposals/20261209000001_SELF.json', JSON.stringify({ targets: ['tools/a.csv'] }));
  w('.vibe/orch/proposals/20261209000002_SELF.json', JSON.stringify({ targets: ['tools\\a.csv', 'tools/c.csv'] }));
  w('.vibe/orch/proposals/20261209000003_SELF.json', JSON.stringify({ targets: ['tools/b.js'] }));
  w('.vibe/orch/proposals/20261209000004_SELF.json', JSON.stringify({ targets: ['tools/b.js'] }));
  w('tools/VibeManager/CHANGELOG.md', [
    '## 시험 (2026-12-09 06:04)', '- 사용자: 개선안 20261209000002_SELF 승인.', '- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 (설치 폴더는 같은 태그).', '',
    '## 시험 (2026-12-09 05:55)', '- 사용자: 개선안 20261209000001_SELF 승인.', '- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 tools/a.csv.bak_x(설치 폴더는 같은 태그).', '',
  ].join('\n'));

  let fail = 0;
  const ok = (name, cond, got) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' got=' + JSON.stringify(got))); if (!cond) fail++; };
  const rows = run({ root: dir, all: false });
  const r2 = rows.find(r => r.id === '20261209000002_SELF');
  ok('S1 빈 반영 = 앞선 정상 반영 짝, 간격 8.55분, 되돌리기 줄 빈칸',
    r2 && r2.files === 0 && r2.prior_id === '20261209000001_SELF' && r2.gap_min === 8.55 && r2.rollback_empty === true && r2.overlap.length === 1, r2);
  ok('S2 정상 반영(files 1) 은 기본 출력에 없음, --all 에서는 짝 없음과 되돌리기 줄 채움',
    !rows.some(r => r.id === '20261209000001_SELF') &&
    (() => { const a = run({ root: dir, all: true }).find(r => r.id === '20261209000001_SELF'); return a && a.files === 1 && a.prior_id === null && a.rollback_empty === false; })(), rows);
  const r4 = rows.find(r => r.id === '20261209000004_SELF');
  ok('S3 되돌린 안은 짝으로 잡지 않음, 되돌린 안 자체는 reverted true',
    r4 && r4.prior_id === null && run({ root: dir, all: true }).find(r => r.id === '20261209000003_SELF').reverted === true, r4);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fail ? `FAIL ${fail}` : 'ALL PASS 3');
  return fail ? 1 : 0;
}

function main() {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) process.exit(selftest());
  const get = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const root = path.resolve(get('--root') || path.join(__dirname, '..', '..', '..'));
  const rows = run({ root, date: get('--date'), all: a.includes('--all') });
  const txt = rows.map(r => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  const out = get('--out');
  if (out) { fs.writeFileSync(out, txt); console.log(`${rows.length}건 → ${out}`); }
  else process.stdout.write(txt);
}

if (require.main === module) main();
module.exports = { run, isRollbackEmpty, rollbackLines };
