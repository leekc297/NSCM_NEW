#!/usr/bin/env node
// 2026-12-08 컨설턴트 Role 작업 RT20261208_230133_consultant_4: VM 문서와 코드 정의 대조
//   입력: Doc/VMO_ROLES_PLAN_*.md, Doc/VM_*.md 의 Role 표 · tools/VibeManager/orch-roles.js ROLES(k, ko, en, write, skills)
//         · tools/VibeManager/BRAND.md '예전 이름' 칸과 '에서 바꿈', '그 전 이름' 문구
//   출력: Doc/VMO_ROLES/consultant/doc_drift_<YYYYMMDD>.md, .json
//   대조: ① Role 키 누락(코드에 있고 문서 표, 본문 어디에도 없음) · 문서 표에만 있는 키
//         ② 쓰기 폴더 차이(문서 표 쓰기 칸 경로가 코드 write 경로 아래에 없음. 코드에만 있는 경로는 참고로만 적음)
//         ③ 예전 이름이 남은 파일:라인(대소문자 구분, 파일 이름 orch-orbit.js 같은 소문자 표기 제외, 이름 변경 이력 줄 제외)
//   쓰는 법: node tools/Role/consultant/doc_drift.js [--root 경로] [--docs a.md,b.md] [--roles orch-roles.js] [--brand BRAND.md]
//            [--out 폴더] [--date YYYYMMDD] [--no-write] [--strict] [--selftest]
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');

const slash = s => String(s || '').replace(/\\/g, '/');
const two = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
const normDir = p => slash(p).replace(/^\.\//, '').replace(/\/*$/, '/');

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2); const v = argv[i + 1];
    if (['no-write', 'strict', 'selftest', 'quiet'].includes(k)) o[k] = true;
    else { o[k] = v; i++; }
  }
  return o;
}

/** md 표 묶음: [{ start(1부터), header[], rows:[{ line, cells[] }] }] */
function tablesOf(lines) {
  const out = []; let cur = null;
  const cellsOf = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  lines.forEach((l, i) => {
    if (/^\s*\|/.test(l)) {
      if (!cur) { cur = { start: i + 1, header: cellsOf(l), rows: [] }; out.push(cur); return; }
      if (/^\s*\|[\s:|-]+\|?\s*$/.test(l) && !cur.rows.length) return; // 구분 줄
      cur.rows.push({ line: i + 1, cells: cellsOf(l) });
    } else cur = null;
  });
  return out;
}

/** Role 표 = 머리에 '키' 칸이 있는 표. keyCol, writeCol(머리에 '쓰기') */
function roleTables(lines, keys) {
  return tablesOf(lines).map(t => {
    const keyCol = t.header.findIndex(h => /^(역할 키|Role 키|키|key)$/i.test(h));
    const writeCol = t.header.findIndex(h => /쓰기/.test(h));
    return Object.assign(t, { keyCol, writeCol });
  }).filter(t => t.keyCol >= 0 && t.rows.some(r => keys.includes(r.cells[t.keyCol]) || /^[a-z0-9]+$/.test(r.cells[t.keyCol] || '')));
}

/** 쓰기 칸에서 경로만 뽑음. 괄호 부연은 버림 */
function pathsOf(cell) {
  const s = String(cell || '').replace(/\([^)]*\)/g, ' ');
  return (s.match(/[A-Za-z0-9_.\-가-힣]+\/[A-Za-z0-9_.\-/가-힣]*/g) || []).map(normDir);
}

/** BRAND.md 에서 예전 이름 목록 */
function oldNamesOf(brandText) {
  const names = new Set();
  for (const l of brandText.split(/\r?\n/)) {
    const m = l.match(/^\|\s*예전 이름\s*\|([^|]*)\|/);
    if (m) m[1].replace(/\([^)]*\)/g, ' ').split(/[,，]/).map(s => s.trim()).filter(Boolean).forEach(s => names.add(s));
    for (const r of l.matchAll(/([A-Za-z][A-Za-z0-9_]+) 에서 (?:이름을? )?바꿈/g)) names.add(r[1]);
    for (const r of l.matchAll(/그 전 이름 ([A-Za-z][A-Za-z0-9_]+)/g)) names.add(r[1]);
  }
  return [...names].filter(n => !/^VibeManager$/i.test(n));
}

const HISTORY_RX = /(에서|로) (이름을? )?바꿈|예전 이름|그 전 이름|이름 바꿈|이름을 바꿈/;

function nameRx(n) { return new RegExp(`(?<![A-Za-z0-9_\\-./])${esc(n)}(?![A-Za-z0-9_\\-])`); }

function mentions(text, role) {
  return [role.ko, role.en].filter(Boolean).some(n => new RegExp(`(?<![A-Za-z0-9가-힣])${esc(n)}(?![A-Za-z0-9])`).test(text));
}

/** 대조 본체. docs = [{ rel, text }] */
function analyze({ roles, docs, oldNames }) {
  const keys = roles.map(r => r.k);
  const byKey = Object.fromEntries(roles.map(r => [r.k, r]));
  const res = { roleKeyMissing: [], roleKeyExtra: [], roleMentionOnly: [], writeDiff: [], writeCodeOnly: [], oldNames: [], docsNoRoleTable: [] };
  for (const d of docs) {
    const lines = d.text.split(/\r?\n/);
    const tabs = roleTables(lines, keys);
    if (!tabs.length) res.docsNoRoleTable.push(d.rel);
    else {
      const inTable = new Set();
      for (const t of tabs) {
        for (const r of t.rows) {
          const k = r.cells[t.keyCol]; if (!k) continue;
          if (!byKey[k]) { res.roleKeyExtra.push({ file: d.rel, line: r.line, key: k }); continue; }
          inTable.add(k);
          if (t.writeCol < 0) continue;
          const docP = pathsOf(r.cells[t.writeCol]);
          const codeP = (byKey[k].write || []).map(normDir);
          const docOnly = docP.filter(p => !codeP.some(c => p.startsWith(c)));
          const codeOnly = codeP.filter(c => !docP.some(p => p.startsWith(c) || c.startsWith(p)));
          if (docOnly.length) res.writeDiff.push({ file: d.rel, line: r.line, key: k, docOnly, code: codeP });
          if (codeOnly.length) res.writeCodeOnly.push({ file: d.rel, line: r.line, key: k, codeOnly });
        }
      }
      for (const r of roles) {
        if (inTable.has(r.k)) continue;
        if (mentions(d.text, r)) res.roleMentionOnly.push({ file: d.rel, key: r.k });
        else res.roleKeyMissing.push({ file: d.rel, key: r.k, ko: r.ko, tableLines: tabs.map(t => t.start) });
      }
    }
    lines.forEach((l, i) => {
      if (HISTORY_RX.test(l)) return;
      for (const n of oldNames) if (nameRx(n).test(l)) res.oldNames.push({ file: d.rel, line: i + 1, name: n, text: l.trim().slice(0, 160) });
    });
  }
  res.counts = { roleKeyMissing: res.roleKeyMissing.length, roleKeyExtra: res.roleKeyExtra.length, writeDiff: res.writeDiff.length, oldNames: res.oldNames.length };
  res.total = res.counts.roleKeyMissing + res.counts.roleKeyExtra + res.counts.writeDiff + res.counts.oldNames;
  return res;
}

function defaultDocs(root) {
  const dir = path.join(root, 'Doc');
  let names = []; try { names = fs.readdirSync(dir); } catch { names = []; }
  return names.filter(n => /^(VMO_ROLES_PLAN_.*|VM_.*)\.md$/.test(n)).sort().map(n => path.join(dir, n));
}

function loadRoles(file) {
  const abs = path.resolve(file); delete require.cache[require.resolve(abs)];
  const m = require(abs); const roles = m.ROLES || m;
  if (!Array.isArray(roles)) throw new Error(`ROLES 배열 없음: ${file}`);
  return roles.map(r => ({ k: r.k, ko: r.ko, en: r.en, write: r.write || [], skills: r.skills || [] }));
}

function run(o) {
  const root = path.resolve(o.root || path.join(__dirname, '..', '..', '..'));
  const rolesF = o.roles || path.join(root, 'tools', 'VibeManager', 'orch-roles.js');
  const brandF = o.brand || path.join(root, 'tools', 'VibeManager', 'BRAND.md');
  const docFiles = o.docs ? String(o.docs).split(',').map(s => path.resolve(root, s.trim())) : defaultDocs(root);
  const roles = loadRoles(rolesF);
  const oldNames = oldNamesOf(readText(brandF));
  const rel = f => { const r = slash(path.relative(root, f)); return r.startsWith('..') ? slash(f) : r; };
  const docs = docFiles.map(f => ({ rel: rel(f), text: readText(f) }));
  const res = analyze({ roles, docs, oldNames });
  const now = new Date();
  const date = o.date || ymd(now);
  const out = {
    at: `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())} ${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`,
    root: slash(root), roles: rel(rolesF), roleKeys: roles.map(r => r.k), brand: rel(brandF), oldNameList: oldNames,
    docs: docs.map(d => d.rel), ...res,
  };
  if (!o['no-write']) {
    const dir = path.resolve(root, o.out || path.join('Doc', 'VMO_ROLES', 'consultant'));
    fs.mkdirSync(dir, { recursive: true });
    const base = path.join(dir, `doc_drift_${date}`);
    fs.writeFileSync(base + '.json', JSON.stringify(out, null, 1), 'utf8');
    fs.writeFileSync(base + '.md', toMd(out), 'utf8');
    out.files = [rel(base + '.md'), rel(base + '.json')];
  }
  return out;
}

function toMd(r) {
  const L = [];
  L.push(`# VM 문서, 코드 Role 정의 대조 (${r.at})`, '');
  L.push(`- 코드: ${r.roles} ROLES ${r.roleKeys.length}개(${r.roleKeys.join(', ')})`);
  L.push(`- 예전 이름 기준: ${r.brand} → ${r.oldNameList.join(', ')}`);
  L.push(`- 대조 문서 ${r.docs.length}개: ${r.docs.join(', ')}`);
  L.push(`- Role 표 없는 문서 ${r.docsNoRoleTable.length}개: ${r.docsNoRoleTable.join(', ') || '없음'}`);
  L.push(`- 건수: Role 키 누락 ${r.counts.roleKeyMissing}, 표에만 있는 키 ${r.counts.roleKeyExtra}, 쓰기 폴더 차이 ${r.counts.writeDiff}, 예전 이름 ${r.counts.oldNames}`, '');
  L.push('## 1. Role 키 차이', '');
  if (!r.roleKeyMissing.length && !r.roleKeyExtra.length) L.push('- 차이 없음');
  else {
    L.push('| 문서 | 키 | 구분 | 근거 |', '|---|---|---|---|');
    r.roleKeyMissing.forEach(x => L.push(`| ${x.file} | ${x.key} | 문서 누락 | Role 표(${x.tableLines.join(', ')}줄)와 본문에 ${x.ko} 없음 |`));
    r.roleKeyExtra.forEach(x => L.push(`| ${x.file}:${x.line} | ${x.key} | 코드에 없음 | 표 키 칸 |`));
  }
  if (r.roleMentionOnly.length) L.push('', `- 표에 없고 본문 언급만 있음(건수 제외): ${r.roleMentionOnly.map(x => `${x.file} ${x.key}`).join(', ')}`);
  L.push('', '## 2. 쓰기 폴더 차이', '');
  if (!r.writeDiff.length) L.push('- 차이 없음');
  else {
    L.push('| 문서:라인 | 키 | 문서에만 있는 경로 | 코드 write |', '|---|---|---|---|');
    r.writeDiff.forEach(x => L.push(`| ${x.file}:${x.line} | ${x.key} | ${x.docOnly.join(', ')} | ${x.code.join(', ')} |`));
  }
  if (r.writeCodeOnly.length) L.push('', `- 코드에만 있는 경로(건수 제외): ${r.writeCodeOnly.map(x => `${x.file}:${x.line} ${x.key} ${x.codeOnly.join(' ')}`).join(' / ')}`);
  L.push('', '## 3. 예전 이름이 남은 줄', '');
  if (!r.oldNames.length) L.push('- 없음');
  else {
    L.push('| 파일:라인 | 이름 | 원문 |', '|---|---|---|');
    r.oldNames.forEach(x => L.push(`| ${x.file}:${x.line} | ${x.name} | ${x.text.replace(/\|/g, '\\|')} |`));
  }
  L.push('', '## 4. 기준', '');
  L.push('- 표 쓰기 칸 경로가 코드 write 경로 아래에 있으면 일치로 봄. 괄호 안 부연은 경로로 읽지 않음');
  L.push('- 예전 이름은 대소문자를 구분함. orch-orbit.js 같은 파일 이름 소문자 표기, 이름 변경 이력 줄(바꿈, 예전 이름, 그 전 이름)은 뺌');
  L.push('- Role 키 누락은 Role 표가 있는 문서만 셈. 표에 없어도 본문에 Role 이름(ko, en)이 있으면 누락으로 세지 않음');
  return L.join('\n') + '\n';
}

// ---------- 자기 시험 ----------
function selftest() {
  const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'doc_drift_'));
  const W = (f, s) => { const p = path.join(tmp, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, 'utf8'); return p; };
  const R = [
    { k: 'consultant', ko: '컨설턴트', en: 'Consultant', write: ['Doc/VMO_ROLES/', 'Doc/'] },
    { k: 'pm', ko: 'PM', en: 'PM', write: ['Doc/VMO_ROLES/pm/'] },
    { k: 'dba', ko: 'DBA', en: 'DBA', write: ['_apply_corporate/', 'Doc/_analysis/', 'Doc/VMO_ROLES/dba/'] },
    { k: 'dbeng', ko: 'DB 엔지니어', en: 'DB Engineer', write: ['_apply_corporate/', 'Doc/_batch/'] },
    { k: 'security', ko: '보안전문가', en: 'Security Specialist', write: ['Doc/VMO_ROLES/security/'] },
    { k: 'solution', ko: 'Solution 엔지니어', en: 'Solution Engineer', write: ['nscm-fe/packages/foundation/', 'nscm-fe/packages/shared/', 'nscm-be/'] },
    { k: 'fe', ko: 'FE 엔지니어', en: 'FE Engineer', write: ['nscm-fe/features/', 'nscm-fe/apps/web/'] },
    { k: '4gl', ko: '4GL 엔지니어', en: '4GL Engineer', write: ['GSCM/_asis_local/', 'Doc/VMO_ROLES/4gl/'] },
  ];
  W('tools/VibeManager/orch-roles.js', `module.exports = { ROLES: ${JSON.stringify(R)} };\n`);
  W('tools/VibeManager/BRAND.md', '# 기준\n\n| 구분 | 값 |\n|---|---|\n| 예전 이름 | VIMOBIT(2026-12-07~12-08), Vibe_Manager(Vibe Manager) |\n\n| 이름 | 뜻 | 대상 |\n|---|---|---|\n| PULSE | 맥박 | 3D 보기. ORBIT 에서 바꿈. 그 전 이름 JARVIS |\n');
  // 사례 A: 코드와 맞는 문서 → 0건
  const okRows = R.map(r => `| ${r.k} | ${r.ko} | ${r.write.join(', ')} |`).join('\n');
  W('Doc/VMO_ROLES_PLAN_20990101.md', `# 플랜\n\n| 키 | 이름 | 쓰기 폴더 |\n|---|---|---|\n${okRows}\n\n- PULSE 보기(파일 이름 orch-orbit.js 는 유지)\n- 2026-12-08 ORBIT 에서 바꿈\n`);
  W('Doc/VM_SAMPLE_20990101.md', '# VM 문서\n\n- VibeManager 기준 문서. Role 표 없음\n');
  const a = run({ root: tmp, 'no-write': true });
  ok(a.total === 0, `사례 A 0건이어야 함: ${JSON.stringify(a.counts)}`);
  ok(a.docsNoRoleTable.length === 1, `사례 A Role 표 없는 문서 1개: ${a.docsNoRoleTable}`);
  ok(['VIMOBIT', 'Vibe_Manager', 'ORBIT', 'JARVIS'].every(n => a.oldNameList.includes(n)) && a.oldNameList.length === 4, `예전 이름 4개: ${a.oldNameList}`);
  // 사례 B: 2026-12-08 HEAD 플랜과 같은 어긋남 → 4gl 누락 1, 쓰기 폴더 3(consultant, solution, fe), ORBIT 1(41줄)
  const pad = Array.from({ length: 30 }, (_, i) => `- 줄 ${i}`).join('\n');
  const drift = [
    '# 플랜', '', '| 역할 키 | 이름 | 쓰기 범위(작업 모드 따름) |', '|---|---|---|',
    '| consultant | 컨설턴트 | Doc/, .vibe/orch/roles/ |',
    '| dba | DBA | Doc/_analysis/, DB 객체(사내 상시 승인), 클라우드 .sql |',
    '| solution | Solution 엔지니어 | nscm-fe/src/foundation·shared, nscm-be 공통(UI/DB MODE 만 수정) |',
    '| fe | FE 엔지니어 | nscm-fe/src/features(UI/DB MODE 만 수정) |',
    '| dbeng | DB 엔지니어 | DB 객체, 배치 SQL |', '', pad,
    '| R9 | 역할 창 | ORBIT 모드 객체 추가 | orch-orbit.js |', '', '- Role 추가: Security Specialist, PM', '- 3D 보기는 ORBIT 에서 바꿈',
  ].join('\n');
  W('Doc/VMO_ROLES_PLAN_20990101.md', drift + '\n');
  const b = run({ root: tmp, out: 'out', date: '20990101' });
  ok(b.counts.roleKeyMissing === 1 && b.roleKeyMissing[0].key === '4gl', `사례 B 4gl 누락 1: ${JSON.stringify(b.roleKeyMissing)}`);
  ok(b.counts.roleKeyExtra === 0, `사례 B 표에만 있는 키 0: ${JSON.stringify(b.roleKeyExtra)}`);
  ok(b.counts.writeDiff === 3 && b.writeDiff.map(x => x.key).join(',') === 'consultant,solution,fe', `사례 B 쓰기 폴더 3: ${JSON.stringify(b.writeDiff)}`);
  ok(b.counts.oldNames === 1 && b.oldNames[0].name === 'ORBIT' && b.oldNames[0].line === 41, `사례 B ORBIT 41줄 1: ${JSON.stringify(b.oldNames)}`);
  ok(b.roleMentionOnly.map(x => x.key).sort().join(',') === 'pm,security', `사례 B 본문 언급만 pm, security: ${JSON.stringify(b.roleMentionOnly)}`);
  ok(fs.existsSync(path.join(tmp, 'out', 'doc_drift_20990101.md')) && fs.existsSync(path.join(tmp, 'out', 'doc_drift_20990101.json')), '사례 B 출력 md, json 생성');
  // 경로 뽑기 단위
  ok(pathsOf('nscm-be/(UI/DB MODE 만 수정, DB MODE = 가이드)').join() === 'nscm-be/', `pathsOf 괄호 제외: ${pathsOf('nscm-be/(UI/DB MODE 만 수정)')}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  return fails;
}

if (require.main === module) {
  const o = parseArgs(process.argv.slice(2));
  if (o.selftest) {
    const f = selftest();
    if (f.length) { process.stdout.write(`selftest FAIL ${f.length}건\n${f.map(x => `- ${x}`).join('\n')}\n`); process.exit(1); }
    process.stdout.write('selftest PASS (사례 A 0건, 사례 B 4gl 누락 1 · 쓰기 폴더 3 · ORBIT 41줄 1)\n'); process.exit(0);
  }
  const r = run(o);
  if (!o.quiet) {
    process.stdout.write(`Role 키 누락 ${r.counts.roleKeyMissing}(${r.roleKeyMissing.map(x => `${x.file} ${x.key}`).join(', ')}) · 표에만 있는 키 ${r.counts.roleKeyExtra}\n`);
    process.stdout.write(`쓰기 폴더 차이 ${r.counts.writeDiff}(${r.writeDiff.map(x => `${x.file}:${x.line} ${x.key}`).join(', ')})\n`);
    process.stdout.write(`예전 이름 ${r.counts.oldNames}(${r.oldNames.map(x => `${x.file}:${x.line} ${x.name}`).join(', ')})\n`);
    if (r.files) process.stdout.write(`출력: ${r.files.join(', ')}\n`);
  }
  process.exit(o.strict && r.total ? 1 : 0);
}

module.exports = { analyze, run, pathsOf, oldNamesOf, tablesOf, roleTables, selftest };
