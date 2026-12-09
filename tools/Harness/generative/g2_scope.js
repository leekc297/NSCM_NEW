// G2 범위 원장 모듈(개선안 20261208230517_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G2 행 '모듈·화면 목록(등급 반영), 화면 수 · 확정 1 · 도메인 팩 필수 화면 누락 0'
//   입력 = <루트>/vibe/project.json 의 generative 칸(G1 과 같은 수집 규칙) + 도메인 팩 tools/packs/domain/<업무 분야 소문자>/modules.csv
//     generative.screensAdd    = 넣을 선택 화면 키 목록(등급 값 '선택' 화면은 이 목록에 있을 때만 범위에 들어감)
//     generative.screensExclude = 뺄 화면 키 목록. 필수 화면을 빼면 게이트 실패
//   출력 = <루트>/vibe/gen/scope.csv(모듈, 화면ID, 이름, 패턴, 필수, 등급 출처), <루트>/vibe/gen/g2_scope.json(화면 수, 누락 목록, 게이트)
//   게이트 = 모듈 값 오류 0, 필수 화면 누락 0. 하나라도 있으면 실패(CLI 종료 코드 1)
//   확정 1 = 사람이 scope.csv 를 고친 뒤 --check 로 다시 대조. 대조 결과는 같은 게이트
//   사용: node g2_scope.js <프로젝트 루트> [--check] [--json] [--packs <도메인 팩 폴더>] · node g2_scope.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');

const PACKS_DEFAULT = path.join(__dirname, '..', '..', 'packs', 'domain');
const GRADES = ['S', 'M', 'L', 'E'];
const COLS = ['모듈', '화면ID', '이름', '패턴', '필수', '등급 출처'];
const norm = s => String(s == null ? '' : s).replace(/\s+/g, '').toUpperCase();

// CSV 한 줄 나누기(큰따옴표 칸 지원)
function splitCsv(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function readCsv(file) {
  const lines = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const head = splitCsv(lines[0]).map(h => h.trim());
  return lines.slice(1).map(l => { const v = splitCsv(l); const o = {}; head.forEach((h, i) => { o[h] = (v[i] || '').trim(); }); return o; });
}
const csvCell = s => { const t = String(s == null ? '' : s); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

function loadPack(domain, packsDir) {
  const key = String(domain || '').trim().toLowerCase();
  const dir = path.join(packsDir || PACKS_DEFAULT, key);
  const file = path.join(dir, 'modules.csv');
  if (!key || !fs.existsSync(file)) throw new Error(`도메인 팩 없음: ${domain} (${file})`);
  return { key, dir, file, rows: readCsv(file) };
}

// 고른 모듈 이름·ID → 팩 module_id. 못 찾은 값은 bad
function pickModules(packRows, wanted) {
  const byKey = new Map();
  for (const r of packRows) { byKey.set(norm(r.module_id), r.module_id); byKey.set(norm(r.module_name), r.module_id); }
  const ids = []; const bad = [];
  for (const w of (Array.isArray(wanted) ? wanted : [])) {
    const id = byKey.get(norm(w));
    if (!id) bad.push(String(w)); else if (!ids.includes(id)) ids.push(id);
  }
  return { ids, bad };
}

// 범위 행 만들기. required = 고른 모듈의 include_<등급> '필수' 화면 키
function build(answers, pack, opts) {
  const a = answers || {}; const o = opts || {};
  const grade = String(a.scale || '').trim();
  if (!GRADES.includes(grade)) throw new Error(`규모 등급 ${a.scale}: ${GRADES.join(', ')} 중 하나 아님`);
  const col = `include_${grade}`;
  const { ids, bad } = pickModules(pack.rows, a.modules);
  const add = new Set((o.screensAdd || []).map(norm));
  const exclude = new Set((o.screensExclude || []).map(norm));
  const rows = []; const required = []; const optional = [];
  for (const r of pack.rows) {
    if (!ids.includes(r.module_id)) continue;
    const inc = r[col] || '';
    if (inc === '필수') required.push(r.screen_key);
    else if (inc === '선택') optional.push(r.screen_key);
    let src = '';
    if (inc === '필수') src = col;
    else if (inc === '선택' && add.has(norm(r.screen_key))) src = `${col} 선택, screensAdd`;
    if (!src || exclude.has(norm(r.screen_key))) continue;
    rows.push({ '모듈': r.module_id, '화면ID': r.screen_key, '이름': r.screen_name, '패턴': r.pattern, '필수': inc, '등급 출처': src });
  }
  return { grade, moduleIds: ids, badModules: bad, rows, required, optional };
}

// 게이트: 범위 행에 필수 화면이 다 있는지, 모듈 값 오류
function check(rows, required, badModules) {
  const have = new Set((rows || []).map(r => norm(r['화면ID'])));
  const missing = (required || []).filter(k => !have.has(norm(k)));
  const bad = badModules || [];
  return { gate: !missing.length && !bad.length, missing, badModules: bad };
}

function toCsv(rows) {
  return '﻿' + [COLS.join(',')].concat(rows.map(r => COLS.map(c => csvCell(r[c])).join(','))).join('\r\n') + '\r\n';
}

function loadProject(root) {
  const pj = path.join(root, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  return project;
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const project = loadProject(r);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const answers = G1.collect(project);
  const pack = loadPack(answers.domain, o.packs);
  const b = build(answers, pack, { screensAdd: g.screensAdd, screensExclude: g.screensExclude });
  const scopeRel = path.join('vibe', 'gen', 'scope.csv');
  const jsonRel = path.join('vibe', 'gen', 'g2_scope.json');
  const scopeAbs = path.join(r, scopeRel);
  let rows = b.rows; let mode = 'build';
  if (o.check) {
    if (!fs.existsSync(scopeAbs)) throw new Error(`scope.csv 없음: ${scopeAbs}`);
    rows = readCsv(scopeAbs); mode = 'check';
  } else {
    fs.mkdirSync(path.dirname(scopeAbs), { recursive: true });
    fs.writeFileSync(scopeAbs, toCsv(rows), 'utf8');
  }
  const res = check(rows, b.required, b.badModules);
  const byModule = {};
  for (const row of rows) byModule[row['모듈']] = (byModule[row['모듈']] || 0) + 1;
  const out = {
    step: 'G2', id: project.id || '', at: o.at || new Date().toISOString(), mode,
    domain: pack.key, pack: path.relative(r, pack.file).replace(/\\/g, '/'), grade: b.grade,
    modules: b.moduleIds, screenCount: rows.length, byModule,
    requiredCount: b.required.length, optionalNotAdded: b.optional.filter(k => !rows.some(x => norm(x['화면ID']) === norm(k))),
    gate: res.gate, missing: res.missing, badModules: res.badModules, confirmed: false,
  };
  fs.writeFileSync(path.join(r, jsonRel), JSON.stringify(out, null, 2) + '\n', 'utf8');
  return Object.assign({ scopeFile: scopeRel.replace(/\\/g, '/'), resultFile: jsonRel.replace(/\\/g, '/'), rows }, out);
}

function selftest() {
  const os = require('os');
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const pack = loadPack('MES');
  const base = { domain: 'MES', scale: 'S', modules: ['기준정보', '작업 지시'] };
  const s = build(base, pack);
  ok(check(s.rows, s.required, s.badModules).gate && s.rows.length === s.required.length, 'S1 MES S 필수 화면만 = 통과');
  const l = build(Object.assign({}, base, { scale: 'L' }), pack);
  ok(l.rows.length > s.rows.length, `S2 등급 L 화면 수 ${l.rows.length} > S ${s.rows.length}`);
  const ex = build(base, pack, { screensExclude: [s.required[0]] });
  const cx = check(ex.rows, ex.required, ex.badModules);
  ok(!cx.gate && cx.missing.join() === s.required[0], 'S3 필수 화면 1개 뺌 = 실패');
  const bm = build(Object.assign({}, base, { modules: ['없는모듈'] }), pack);
  ok(!check(bm.rows, bm.required, bm.badModules).gate, 'S4 팩에 없는 모듈 = 실패');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'g2st_'));
  try {
    fs.mkdirSync(path.join(tmp, 'vibe'));
    fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ id: 'ST', kind: 'generative', generative: base }));
    const rr = run(tmp);
    ok(rr.gate && fs.existsSync(path.join(tmp, 'vibe', 'gen', 'scope.csv')) && fs.existsSync(path.join(tmp, 'vibe', 'gen', 'g2_scope.json')), 'S5 파일 2개 생성');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const pi = args.indexOf('--packs');
  const packs = pi >= 0 ? args[pi + 1] : undefined;
  const root = args.find((a, i) => !a.startsWith('--') && !(pi >= 0 && i === pi + 1));
  if (!root) { console.error('사용: node g2_scope.js <프로젝트 루트> [--check] [--json] [--packs <폴더>] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { check: args.includes('--check'), packs });
    if (args.includes('--json')) { const o = Object.assign({}, res); delete o.rows; console.log(JSON.stringify(o, null, 2)); }
    else {
      console.log(`G2 게이트 ${res.gate ? '통과' : '실패'} · ${res.domain} 등급 ${res.grade} · 화면 ${res.screenCount}개(필수 ${res.requiredCount}) · 필수 누락 ${res.missing.length}건${res.missing.length ? ' (' + res.missing.join(', ') + ')' : ''} · 모듈 값 오류 ${res.badModules.length}건`);
      console.log(`출력 ${res.scopeFile}, ${res.resultFile}`);
    }
    process.exit(res.gate ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { COLS, PACKS_DEFAULT, readCsv, loadPack, pickModules, build, check, toCsv, run, selftest };
