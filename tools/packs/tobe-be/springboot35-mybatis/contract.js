'use strict';
// springboot35-mybatis 팩 계약(contract v1, 축 tobeBe). 개선안 20261204080745_SELF, 2026-12-04.
// 현재 NSCM 코드의 값을 읽어 그대로 돌려줌. nscm-be 에 쓰지 않음(읽기만).
//   endpoints = Doc/tobefacts/be_endpoints.csv(TobeFacts src/be.js 산출물)
//   logDir    = nscm-be/logs(orch-dict.js S10, orch-selfcheck.js 441~444줄과 같은 값)
//   port      = 8080(server-service.js HEALTH, LABEL 의 BE 포트)
// 값이 없거나 파일을 못 읽으면 null 을 돌려줌. 계약 missing_rule 에 따라 그 행은 미검증으로 표시함.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const PACK_DIR = __dirname;
const ROOT = path.resolve(PACK_DIR, '..', '..', '..', '..');
const PACK = JSON.parse(fs.readFileSync(path.join(PACK_DIR, 'pack.json'), 'utf8'));

function rel(p) { return path.join(ROOT, p); }

// 따옴표 안 쉼표, 두 겹 따옴표를 처리하는 CSV 한 줄 분해
function splitCsv(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

function readCsv(file) {
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  const lines = text.split(/\r?\n/).filter((l) => l.length);
  if (!lines.length) return [];
  const head = splitCsv(lines[0]);
  return lines.slice(1).map((l) => { const c = splitCsv(l); const o = {}; head.forEach((h, i) => { o[h] = c[i] === undefined ? '' : c[i]; }); return o; });
}

// tobeBe.endpoints: Controller 매핑 목록. 주석 속 매핑(commented=1)은 현행 아님이라 기본 제외
function endpoints(opts) {
  const o = opts || {};
  const rows = readCsv(rel(PACK.values.endpointsCsv));
  if (rows === null) return null;
  return rows
    .filter((r) => o.includeCommented || String(r.commented) !== '1')
    .map((r) => ({ http: r.http, path: r.full_path, method: r.method, cls: r.class, file: r.file, line: Number(r.line) || 0, params: r.params }));
}

function logDir() { return PACK.values.logDir || null; }
function port() { return Number.isInteger(PACK.values.port) ? PACK.values.port : null; }

// 규칙 행: asset_class.csv 중 pack 열에 spring-be 가 있는 rules_hooks 행. 01-be.md 는 항상 앞에 둠
function rules() {
  const rows = readCsv(rel('Doc/vm_multi_project/p0/asset_class.csv'));
  const list = [PACK.rules.primary];
  if (rows === null) return list;
  for (const r of rows) {
    if (r.part_file !== 'rules_hooks.csv') continue;
    if (!String(r.pack || '').split('|').includes('spring-be')) continue;
    if (!list.includes(r.file)) list.push(r.file);
  }
  return list;
}

function skills() { return PACK.skills.slice(); }

// genGate.check 가 부르는 파이썬 조각. 규칙, 허용 예외는 tools/Role/solution/forbidden_scan.py 와 forbidden_scan_allow.json 을 그대로 씀
// 표준 입력 = 대상 경로 JSON 배열, 표준 출력 = { want, nfiles, hits: [[규칙, 파일, 줄, 원문, 세부]] }. 파일을 쓰지 않음
const SCAN_DIR = rel('tools/Role/solution');
const SCAN_PY = [
  'import json, sys',
  'sys.path.insert(0, sys.argv[1])',
  'import forbidden_scan as m',
  'files = [p for p in m.iter_files(json.load(sys.stdin)) if p.lower().endswith(m.BE_SQL_EXT)]',
  'hits, n, _ = m.run(files)',
  'print(json.dumps({"want": len(files), "nfiles": n, "hits": hits}))',
].join('\n');

// genGate: BE 생성기가 없어 scaffold = null(미검증)
const genGate = {
  scaffold() { return null; },
  // BE 금지 패턴 위반 목록 [{file, line, rule, detail, text}]. files = 파일 또는 폴더(저장소 루트 기준 또는 절대 경로), 대상 확장자 java, xml, sql
  // 위반이 없으면 []. 대상 없음, 없는 경로, 읽지 못한 파일, 검사기 실행 실패는 null(미검증)
  check(files, opts) {
    const list = [].concat(files || []).filter(Boolean).map((f) => path.resolve(ROOT, f));
    if (!list.length || list.some((f) => !fs.existsSync(f))) return null;
    const r = spawnSync('python', ['-B', '-X', 'utf8', '-c', SCAN_PY, SCAN_DIR], {
      cwd: ROOT, input: JSON.stringify(list), encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: (opts && opts.timeoutMs) || 120000,
    });
    if (r.status !== 0) return null;
    let j;
    try { j = JSON.parse(r.stdout); } catch (_) { return null; }
    if (!j.want || j.nfiles !== j.want) return null;
    return j.hits.map(([rule, file, line, text, detail]) => ({ file, line, rule, detail, text: String(text).trim() }));
  },
};

module.exports = {
  name: PACK.name,
  axis: PACK.axis,
  provides: PACK.provides.slice(),
  root: ROOT,
  tobeBe: { endpoints, logDir, port },
  genGate,
  rules,
  skills,
};
