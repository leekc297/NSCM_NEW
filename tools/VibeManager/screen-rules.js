'use strict';
// 개선안 20261201185119_SELF: 화면 범위 규칙 tools/Harness/rules/vmw_screen_rules.csv 공용 읽기.
//   FLOW 대상(flow-panel.js targets)과 VMW 실행기(job-runner.js)가 같은 파일을 같은 방법으로 읽음. vscode 없이 읽음(시험, 실행기 공용)
//   열 = id, rule(exclude|alias|keep), to, reason, decided_at, by. 따옴표 안 쉼표 허용
const fs = require('fs');
const path = require('path');

const parseCsv = text => { text = text.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false; for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; } else f += ch; } if (f !== '' || row.length) { row.push(f); rows.push(row); } return rows; };
const csvObjs = file => { if (!fs.existsSync(file)) return []; const r = parseCsv(fs.readFileSync(file, 'utf8')); const h = r[0] || []; return r.slice(1).map(x => Object.fromEntries(h.map((k, i) => [k, x[i] || '']))); };
const U = s => String(s || '').trim().toUpperCase();
const ALL = ['exclude', 'alias', 'keep'];

/** 규칙 파일 경로(harness.json 옆 rules 폴더). 경로를 못 구하면 '' */
function file(p) { try { return path.join(path.dirname(require('./vibe-ctx').harnessFileOf(p)), 'rules', 'vmw_screen_rules.csv'); } catch { return ''; } }
/** 규칙 → Map(id → { rule, to, reason }). kinds = 읽을 rule 종류(기본 exclude, alias, keep). 파일 없음 = 빈 Map */
function read(p, kinds) {
  const want = new Set(kinds || ALL); const m = new Map();
  try { const f = file(p); if (f) for (const r of csvObjs(f)) { const rule = String(r.rule || '').trim(); if (U(r.id) && want.has(rule)) m.set(U(r.id), { rule, to: U(r.to), reason: r.reason || '' }); } } catch { /* 목록 없음 = 규칙 없음 */ }
  return m;
}

module.exports = { file, read, parseCsv, csvObjs };
