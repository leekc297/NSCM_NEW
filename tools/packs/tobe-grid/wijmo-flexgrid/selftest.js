'use strict';
// wijmo-flexgrid 팩 selftest. 대응한 함수가 tools/E2E/lib 파일에 있는지 정적 확인. 브라우저 실행 없음
// 사용: node tools/packs/tobe-grid/wijmo-flexgrid/selftest.js
// 출력 마지막 줄: '대응 함수 없음 N'. N > 0 이거나 계약 이름이 어긋나면 종료 코드 1
const fs = require('fs');
const path = require('path');
const { CONTRACT, entries, ROOT } = require('./contract.js');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fails = [];

// 1) pack.json 과 contract_v1.json 계약 이름 대조
const pack = JSON.parse(fs.readFileSync(path.join(__dirname, 'pack.json'), 'utf8').replace(/^﻿/, ''));
const v1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'), 'utf8').replace(/^﻿/, ''));
const axis = (v1.axes || []).find((a) => a.key === pack.axis);
if (!axis) fails.push(`pack.json axis '${pack.axis}' 가 contract_v1.json axes 에 없음`);
else {
  if (axis.nscm !== pack.name) fails.push(`axis nscm '${axis.nscm}' ≠ pack name '${pack.name}'`);
  for (const r of axis.required || []) if (!(pack.provides || []).includes(r)) fails.push(`필수 계약 ${r} 가 provides 에 없음`);
}
const c1 = (v1.contracts || []).find((c) => c.name === CONTRACT.name);
if (!c1) fails.push(`contract_v1.json 에 ${CONTRACT.name} 없음`);
else {
  const want = c1.functions.map((f) => f.name).sort();
  const have = Object.keys(CONTRACT.functions).sort();
  if (want.join(',') !== have.join(',')) fails.push(`계약 함수 이름 불일치 계약=${want.join(',')} 팩=${have.join(',')}`);
  // 계약 returns 괄호 안 동작 이름(rows, cell, ...)이 팩 ops 에 있는지
  for (const f of c1.functions) {
    const m = /\(([^)]*)\)/.exec(f.returns || '');
    const ops = m ? m[1].split(/[,\s·]+/).filter(Boolean) : [];
    const got = CONTRACT.functions[f.name] ? Object.keys(CONTRACT.functions[f.name].ops) : [];
    for (const op of ops) if (!got.includes(op)) fails.push(`${f.name}.${op} 대응 없음(계약 returns)`);
  }
}

// 2) 대응 함수가 lib 파일에 있는지
const cache = new Map();
const src = (abs) => { if (!cache.has(abs)) cache.set(abs, fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null); return cache.get(abs); };
let missing = 0;
let ok = 0;
for (const e of entries()) {
  const text = src(e.abs);
  let found = false;
  if (text != null) {
    const n = esc(e.name);
    if (e.kind === 'export') found = new RegExp(`^export\\s+(async\\s+)?function\\s+${n}\\b`, 'm').test(text);
    else if (e.kind === 'method') found = /^export\s+class\s+Nscm\b/m.test(text) && new RegExp(`^\\s+(async\\s+)?${n}\\s*\\(`, 'm').test(text);
    else if (e.kind === 'member') found = /^export\s+const\s+probe\s*=/m.test(text) && new RegExp(`^\\s+${n}\\s*(:|\\()`, 'm').test(text);
  }
  if (found) ok++;
  else { missing++; console.log(`없음 ${e.fn}.${e.op} → ${e.file} ${e.name} (${e.kind})${text == null ? ' 파일 없음' : ''}`); }
}

for (const f of fails) console.log(`어긋남 ${f}`);
console.log(`대응 ${ok + missing}건, 있음 ${ok}`);
console.log(`계약 어긋남 ${fails.length}`);
console.log(`대응 함수 없음 ${missing}`);
process.exit(missing > 0 || fails.length > 0 ? 1 : 0);
