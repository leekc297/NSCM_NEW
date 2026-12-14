#!/usr/bin/env node
'use strict';
// 팩 selftest 일괄 실행과 pack.json 형식 검사. 2026-12-04 VMO 개선안 20261204080749_SELF(플랜 6절 P5 완료 조건 '팩 selftest')
//   사용: node tools/packs/selftest_all.js [--only 팩이름,팩이름] [--no-run] [--strict]
//   출력: 팩마다 'PACK <JSON>' 1줄, 끝에 'RESULT <JSON>' 1줄. 종료 코드 0 = 팩 전부 PASS
//   검사
//     K 필수 키 7개(name, axis, provides, skills, requires, members, selftest)
//       팩 7개가 먼저 반영되어 키 이름이 다름. 같은 뜻의 키를 받음: name ← pack, requires ← requires_tools,
//       selftest ← entry.selftest 또는 팩 폴더 selftest.js/selftest.py
//       name, axis, provides, selftest 가 없으면 FAIL. skills, requires, members 가 없으면 keyGaps 에 적음(--strict 면 FAIL)
//     C contract_v1.json 축별 필수 계약: axes[축].required 계약마다 provides 에 계약 이름(또는 '계약.' 으로 시작하는 항목)이 있거나
//       pack.json contracts 에 그 계약을 적었으면 통과. contracts 에 적고 함수가 null 이면 provides 에 있어도 미검증 계약(missing_rule)으로 적고 FAIL 로 보지 않음
//       axes[축].optional 계약도 contracts 에 적었으면 같은 기준으로 미검증 계약에 적음. 적지 않은 선택 계약은 오류 아님(20261205015537_SELF)
//       name 이 contract_v1.json axes[축].nscm 도 아니고 axes[축].packs 목록에도 없으면 FAIL(20261204233547_SELF). members 에 적은 파일(file 또는 path)이 없으면 FAIL
//       axes 에 없는 축의 계약(spec 축 specLedger, 2026-12-05 20261205161939_SELF)도 축으로 받음. 팩 이름 비교 없음.
//       프로젝트 종류(--kind, 맥락 해석기가 고른 프로젝트 kind, 기본 conversion)가 계약 skipWhenKind 에 있으면 대상 아님, 아니면 그 축 팩이 없을 때 없는 팩으로 셈
//     S 팩 selftest 실행(.js = node, .py = python -u), 팩마다 시간 제한 180초. 종료 코드 0 이면 PASS
//     D 도메인 팩(axis domain, tools/packs/domain/<팩>)은 domain/_lib/domain_check.js 검사 오류를 팩 오류로 더함(20261208230500_SELF)
//   DB 접속, 화면 실행 없음(각 팩 selftest 범위 = 결정 목록 L5)
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const PACKS = __dirname;
const ROOT = path.resolve(PACKS, '..', '..');
const TIMEOUT = 180000;
const REQ_KEYS = ['name', 'axis', 'provides', 'skills', 'requires', 'members', 'selftest'];
const HARD_KEYS = ['name', 'axis', 'provides', 'selftest'];

const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const axesOf = c => (Array.isArray(c.axis) ? c.axis : [c.axis]);

// axes 에 없는 축의 계약(spec 축 specLedger 등, 개선안 20261205161939_SELF). 축 = {key, nscm:null, required, skipWhenKind, contractOnly}
function contractAxes(cv) {
  const known = new Set(((cv && cv.axes) || []).map(a => a.key));
  const m = new Map();
  for (const c of (cv && cv.contracts) || []) for (const k of axesOf(c)) {
    if (!k || known.has(k)) continue;
    if (!m.has(k)) m.set(k, { key: k, label: c.label, nscm: null, required: [], optional: [], skipWhenKind: [], contractOnly: true });
    const a = m.get(k);
    (c.optional ? a.optional : a.required).push(c.name);
    for (const s of c.skipWhenKind || []) if (!a.skipWhenKind.includes(s)) a.skipWhenKind.push(s);
  }
  return [...m.values()];
}

// 프로젝트 종류: --kind 값 > 맥락 해석기(vibe-ctx.js)가 고른 프로젝트의 kind > conversion(NSCM 기본). 개선안 20261205164213_SELF
//   해석기 순서 = VIBE_PROJECT → 현재 폴더에서 위로 vibe/project.json → 저장소. 해석기 파일이 없거나 오류면 저장소 vibe/project.json 을 직접 읽음
function projectKind(argv) {
  const i = argv.indexOf('--kind'); if (i >= 0 && argv[i + 1]) return argv[i + 1];
  let pj = null;
  try {
    const vc = require(path.join(ROOT, 'tools', 'VibeManager', 'vibe-ctx.js'));
    const hit = vc.loadProject(vc.projectRoot()); pj = hit && hit.data;
  } catch (_) {
    try { pj = readJson(path.join(ROOT, 'vibe', 'project.json')); } catch (_e) { /* 파일 없음 = 기본값 */ }
  }
  return (pj && pj.kind) || 'conversion';
}

// 팩 폴더 목록: tools/packs/<축 폴더>/<팩 이름>/pack.json
function listPacks(base = PACKS) {
  const out = [];
  for (const a of fs.readdirSync(base, { withFileTypes: true })) {
    if (!a.isDirectory() || a.name.startsWith('_') || a.name.startsWith('.')) continue;
    for (const b of fs.readdirSync(path.join(base, a.name), { withFileTypes: true })) {
      if (!b.isDirectory()) continue;
      const f = path.join(base, a.name, b.name, 'pack.json');
      if (fs.existsSync(f)) out.push({ dir: path.join(base, a.name, b.name), file: f });
    }
  }
  return out.sort((x, y) => (x.dir < y.dir ? -1 : 1));
}

// 같은 뜻 키를 표준 키로 모음. src = 값을 읽은 키 이름
function normalize(pack, dir) {
  const n = {}, src = {};
  const take = (key, ...cands) => { for (const c of cands) { const v = typeof c === 'function' ? c() : pack[c]; if (v !== undefined && v !== null && v !== '') { n[key] = v; src[key] = typeof c === 'function' ? c.label : c; return; } } };
  take('name', 'name', 'pack');
  take('axis', 'axis');
  take('provides', 'provides');
  take('skills', 'skills');
  take('requires', 'requires', 'requires_tools');
  take('members', 'members');
  const entrySt = Object.assign(() => (pack.entry && typeof pack.entry === 'object' ? pack.entry.selftest : undefined), { label: 'entry.selftest' });
  const fileSt = Object.assign(() => ['selftest.js', 'selftest.py'].find(f => fs.existsSync(path.join(dir, f))), { label: '팩 폴더 selftest 파일' });
  take('selftest', 'selftest', entrySt, fileSt);
  return { n, src };
}

// pack.json 형식과 계약 검사. 실행 없음
function checkPack(pack, dir, cv, opt = {}) {
  const { n, src } = normalize(pack, dir);
  const errors = [], keyGaps = [], unverified = [];
  for (const k of REQ_KEYS) if (n[k] === undefined) (HARD_KEYS.includes(k) || opt.strict ? errors : keyGaps).push(`키 없음 ${k}`);
  if (n.provides !== undefined && !Array.isArray(n.provides)) errors.push('provides 가 목록이 아님');
  if (n.skills !== undefined && !Array.isArray(n.skills) && !(typeof n.skills === 'object' && (Array.isArray(n.skills.required) || Array.isArray(n.skills.recommended)))) errors.push('skills 형식(목록 또는 {required, recommended}) 아님');
  if (n.requires !== undefined && !Array.isArray(n.requires)) errors.push('requires 가 목록이 아님');
  if (n.members !== undefined && !Array.isArray(n.members)) errors.push('members 가 목록이 아님');
  let missingMembers = [];
  if (Array.isArray(n.members)) {
    missingMembers = n.members.map(m => (typeof m === 'string' ? m : m && (m.file || m.path))).filter(Boolean).filter(f => !fs.existsSync(path.join(ROOT, f)));
    if (missingMembers.length) errors.push(`members 파일 없음 ${missingMembers.length}건(${missingMembers.slice(0, 3).join(', ')})`);
  }
  if (n.selftest !== undefined && !fs.existsSync(path.join(dir, n.selftest))) errors.push(`selftest 파일 없음 ${n.selftest}`);
  const axis = cv && Array.isArray(cv.axes) ? (cv.axes.find(x => x.key === n.axis) || contractAxes(cv).find(x => x.key === n.axis) || null) : null;
  if (n.axis !== undefined && !axis) errors.push(`contract_v1.json 에 없는 축 ${n.axis}`);
  if (axis && axis.nscm && n.name !== undefined && ![axis.nscm, ...(axis.packs || [])].includes(n.name)) errors.push(`축 ${axis.key} 팩 이름 ${axis.nscm} 과 다름(${n.name})`);
  const covered = [];
  if (axis) {
    const prov = Array.isArray(n.provides) ? n.provides : [];
    const decl = pack.contracts && typeof pack.contracts === 'object' ? pack.contracts : {};
    const inProv = c => prov.some(p => p === c || String(p).startsWith(c + '.'));
    const hasDecl = c => Object.prototype.hasOwnProperty.call(decl, c);
    const addUnverified = c => {
      const fns = decl[c] && typeof decl[c] === 'object' ? Object.entries(decl[c]).filter(([k, v]) => v === null && !['when_missing', 'reason'].includes(k)).map(([k]) => k) : [];
      if (fns.length) unverified.push(`${c}.${fns.join(',')}`);
    };
    for (const c of axis.required || []) {
      if (!inProv(c) && !hasDecl(c)) { errors.push(`필수 계약 없음 ${c}`); continue; }
      covered.push(c);
      // provides 에 있어도 contracts 에 null 로 적은 함수는 미검증 계약으로 적음(20261205043631_SELF)
      if (hasDecl(c)) addUnverified(c);
    }
    // 선택 계약: 없어도 오류 아님. contracts 에 적고 함수가 null 이면 미검증 계약으로 적음(20261205015537_SELF)
    for (const c of axis.optional || []) if (hasDecl(c)) addUnverified(c);
  }
  return { name: n.name, axis: n.axis, keys: src, keyGaps, errors, required: axis ? axis.required || [] : [], covered, unverified, missingMembers: missingMembers.length, selftest: n.selftest };
}

function runSelftest(dir, file) {
  const t0 = Date.now();
  const isPy = /\.py$/i.test(file);
  const cmd = isPy ? (process.env.PYTHON || 'python') : process.execPath;
  const args = isPy ? ['-u', path.join(dir, file)] : [path.join(dir, file)];
  const r = cp.spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', timeout: TIMEOUT, windowsHide: true, maxBuffer: 16 * 1024 * 1024, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }) });
  const lines = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/).filter(l => l.trim());
  const code = r.error ? `오류 ${r.error.code || r.error.message}` : r.status;
  return { code, pass: lines.filter(l => /^PASS\b/.test(l)).length, fail: lines.filter(l => /^FAIL\b/.test(l)).length, failLines: lines.filter(l => /^FAIL\b/.test(l)).slice(0, 3).map(l => l.slice(0, 200)), last: (lines[lines.length - 1] || '').slice(0, 160), ms: Date.now() - t0 };
}

// 도메인 팩(axis domain) 공용 검사. 2026-12-08 개선안 20261208230500_SELF
//   tools/packs/domain/_lib/domain_check.js 로 계약 형식, modules→entities, 관계 대상, ui_patterns, needs 기능 id 를 봄. 오류는 팩 FAIL
function applyDomainCheck(rec, dir) {
  if (rec.axis !== 'domain') return rec;
  try {
    const dc = require(path.join(PACKS, 'domain', '_lib', 'domain_check.js'));
    const r = dc.checkDomainPack(dir);
    rec.domain = { ok: r.ok, errors: r.errors.length, warnings: r.warnings, counts: r.counts };
    for (const e of r.errors) rec.errors.push(`도메인 검사 ${e}`);
  } catch (e) { rec.errors.push(`도메인 검사 실행 실패 ${e.message}`); }
  return rec;
}

function main(argv) {
  const only = (() => { const i = argv.indexOf('--only'); return i >= 0 && argv[i + 1] ? argv[i + 1].split(',') : null; })();
  const noRun = argv.includes('--no-run'); const strict = argv.includes('--strict');
  const t00 = Date.now();
  const cv = readJson(path.join(PACKS, 'contract_v1.json'));
  const res = [];
  for (const p of listPacks()) {
    let rec;
    try {
      const pack = readJson(p.file);
      rec = checkPack(pack, p.dir, cv, { strict });
    } catch (e) { rec = { name: path.basename(p.dir), errors: [`pack.json 읽기 실패 ${e.message}`], keyGaps: [], unverified: [] }; }
    if (only && !only.includes(rec.name)) continue;
    rec.dir = path.relative(ROOT, p.dir).replace(/\\/g, '/');
    applyDomainCheck(rec, p.dir);
    if (!noRun && rec.selftest && !rec.errors.some(x => x.startsWith('selftest 파일 없음'))) {
      rec.run = runSelftest(p.dir, rec.selftest);
      if (rec.run.code !== 0) rec.errors.push(`selftest 종료 코드 ${rec.run.code}${rec.run.failLines[0] ? ' · ' + rec.run.failLines[0] : ''}`);
    }
    rec.ok = !rec.errors.length;
    res.push(rec);
    console.log('PACK ' + JSON.stringify(rec));
  }
  const axesWant = cv.axes.map(a => a.nscm);
  const missingPacks = only ? [] : axesWant.filter(nm => !res.some(r => r.name === nm));
  // axes 밖 계약 축: 프로젝트 종류가 skipWhenKind 에 있으면 대상 아님, 아니면 그 축 팩이 1개 이상 있어야 함
  const kind = projectKind(argv);
  const contractOnly = contractAxes(cv).map(a => {
    const skipped = a.skipWhenKind.includes(kind);
    const packs = res.filter(r => r.axis === a.key).map(r => r.name);
    return { axis: a.key, contracts: a.required.concat(a.optional), skipWhenKind: a.skipWhenKind, skipped, packs };
  });
  if (!only) for (const a of contractOnly) if (!a.skipped && !a.packs.length) missingPacks.push(`${a.axis}(${a.contracts.join(',')})`);
  const out = { at: new Date().toISOString(), kind, contractOnly, packs: res.length, pass: res.filter(r => r.ok).length, fail: res.filter(r => !r.ok).length, missingPacks, keyGaps: res.filter(r => r.keyGaps && r.keyGaps.length).map(r => `${r.name}: ${r.keyGaps.join(', ')}`), unverified: res.filter(r => r.unverified && r.unverified.length).map(r => `${r.name}: ${r.unverified.join(' / ')}`), domainPacks: res.filter(r => r.axis === 'domain').map(r => r.name), run: !noRun, strict, sec: Math.round((Date.now() - t00) / 100) / 10 };
  out.ok = out.fail === 0 && !missingPacks.length && res.length > 0;
  const coText = contractOnly.map(a => `${a.axis} ${a.skipped ? `대상 아님(${kind})` : `팩 ${a.packs.length}개`}`).join(', ');
  console.log(`${out.ok ? 'ALL PASS' : 'SOME FAIL'} 팩 ${out.pass}/${out.packs}${missingPacks.length ? ` · 없는 팩 ${missingPacks.join(',')}` : ''} · 키 빈칸 ${out.keyGaps.length}팩 · 미검증 계약 ${out.unverified.length}팩 · 도메인 팩 ${out.domainPacks.length}개${coText ? ` · 계약 축 ${coText}` : ''} · ${out.sec}s`);
  console.log('RESULT ' + JSON.stringify(out));
  return out.ok ? 0 : 1;
}

module.exports = { listPacks, normalize, checkPack, runSelftest, contractAxes, projectKind, applyDomainCheck, REQ_KEYS, HARD_KEYS };
if (require.main === module) process.exit(main(process.argv.slice(2)));
