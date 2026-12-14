#!/usr/bin/env node
'use strict';
// 도메인 팩 공용 검사기. 2026-12-08 VMO 개선안 20261208230500_SELF
//   근거: 플랜 3.9.6 게이트 'G2 필수 화면 누락 0', 'G3 고아 엔터티 0' 은 팩 자료가 맞아야 계산됨
//   양식 = tools/packs/domainpack_v1.json(파일, 열, 값 목록, gates)
//   사용: node tools/packs/domain/_lib/domain_check.js <팩 폴더>... | --all | --selftest
//   출력: 팩마다 'DOMAIN <JSON>' 1줄, 끝에 'RESULT <JSON>' 1줄. 종료 코드 0 = 오류 0
//   검사
//     F 계약 형식: pack.json axis = domain, 이름 = domain-<키>, provides 또는 contracts 에 domainPack, required_files 있음,
//       CSV 필수 열과 필수 값, 값 목록(values) 밖 값
//     M modules.csv entities → entities.csv entity_id 있음
//     E entities.csv rel_target → entity_id 있음, 고아 엔터티(어느 모듈 entities 에도 없음) 0(G3)
//     P modules.csv pattern → ui_patterns/<패턴>.json 있음, ui_patterns bundle → bundles.json key 있음, bundles pattern → pattern_keys 안
//     N needs.json, bundles.json 기능 ref → tools/catalog/components.json kinds.key 또는 grid.<grid_features.key>
//     R rules/*.json, rules/*.csv entity_id → entities.csv entity_id 있음. CSV 는 계약 csv_columns, csv_files 열과 값 목록도 검사
//     A entities.csv attr_id, industry/*.json entity_add attr_id 를 '_' 로 나눈 약어 → glossary.csv abbr 에 있음
//     S seed/*.csv entity_id, attr_id → entities.csv(업종 추가 칸 포함)에 있음, group_id → glossary.csv kind 코드 그룹 term_id 에 있음
//     I industry/<업종 키>.json key = 파일 이름
//   업무 분야 키가 business_needs.json businesses 에 없으면 경고(domain-scm 처럼 짧은 이름을 쓰는 경우)
const fs = require('fs');
const path = require('path');
const os = require('os');

const LIB = __dirname;
const DOMAIN = path.resolve(LIB, '..');
const ROOT = path.resolve(LIB, '..', '..', '..', '..');
const CONTRACT = path.join(ROOT, 'tools', 'packs', 'domainpack_v1.json');
const COMPONENTS = path.join(ROOT, 'tools', 'catalog', 'components.json');
const BUSINESS = path.join(ROOT, 'tools', 'catalog', 'business_needs.json');

const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
const readJson = f => JSON.parse(readText(f));

// CSV 1개를 [{열: 값}] 로 읽음. 큰따옴표 칸, 칸 안 쉼표·줄바꿈 처리
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const body = rows.filter(r => r.some(c => c.trim() !== ''));
  if (!body.length) return { header: [], rows: [] };
  const header = body[0].map(h => h.trim());
  return { header, rows: body.slice(1).map(r => Object.fromEntries(header.map((h, k) => [h, (r[k] || '').trim()]))) };
}

const splitList = v => String(v || '').split(/[;|]/).map(s => s.trim()).filter(Boolean);

// 기능 참조 집합: kinds.key 와 grid.<grid_features.key>(business_needs feature_ref_rule)
function featureRefs(components) {
  const s = new Set();
  for (const k of (components && components.kinds) || []) s.add(k.key);
  for (const g of (components && components.grid_features) || []) s.add(`grid.${g.key}`);
  return s;
}

function loadRefs(over = {}) {
  const contract = over.contract || readJson(CONTRACT);
  const components = over.components || readJson(COMPONENTS);
  let business = over.business;
  if (!business) { try { business = readJson(BUSINESS); } catch (_) { business = { businesses: [] }; } }
  const forbid = over.forbid || loadForbid();
  return { contract, features: featureRefs(components), businessKeys: new Set((business.businesses || []).map(b => b.key)), forbid };
}

// CSV 계약 열 검사. 반환 = 행 목록(읽지 못하면 null)
function checkCsv(dir, file, spec, common, errors) {
  const f = path.join(dir, file);
  if (!fs.existsSync(f)) return null;
  let t;
  try { t = parseCsv(readText(f)); } catch (e) { errors.push(`${file} 읽기 실패 ${e.message}`); return null; }
  const cols = (spec.columns || []).concat(common || []);
  for (const c of cols) if (c.required && !t.header.includes(c.name)) errors.push(`${file} 필수 열 없음 ${c.name}`);
  t.rows.forEach((r, i) => {
    const ln = i + 2;
    for (const c of cols) {
      if (!t.header.includes(c.name)) continue;
      const v = r[c.name];
      // entities.csv 는 엔터티 정의 행(attr_id 빈 행)과 속성 행이 섞임. 필수 값 검사는 required 열만
      if (c.required && v === '') errors.push(`${file}:${ln} 필수 값 빈칸 ${c.name}`);
      if (v !== '' && Array.isArray(c.values) && !c.values.includes(v)) errors.push(`${file}:${ln} ${c.name} 값 '${v}' 목록 밖(${c.values.join(', ')})`);
    }
  });
  return t.rows;
}

function readJsonSafe(f, errors, label) {
  try { return readJson(f); } catch (e) { errors.push(`${label} 읽기 실패 ${e.message}`); return null; }
}

function checkRefList(list, where, features, errors) {
  if (!Array.isArray(list)) { errors.push(`${where} 가 목록이 아님`); return 0; }
  let n = 0;
  list.forEach((it, i) => {
    const ref = it && typeof it === 'object' ? it.ref : it;
    n++;
    if (!ref) errors.push(`${where}[${i}] ref 없음`);
    else if (!features.has(ref)) errors.push(`${where}[${i}] 기능 '${ref}' 가 components.json 에 없음`);
  });
  return n;
}

// X 회사 고유 값 금지어(2026-12-09 VMO 개선안 20261208230510_SELF)
//   근거: 플랜 3.9.5 'SCM(NSCM 업무 지식에서 회사 고유 값을 뺀 것)'. 목록 = forbid_project_values.csv
//   match: literal_i(대소문자 무시 포함) · word(대소문자 구분 단어) · regex(그대로) · regex_i(대소문자 무시)
const FORBID = path.join(LIB, 'forbid_project_values.csv');
const TEXT_EXT = new Set(['.csv', '.json', '.md', '.js', '.txt', '.py', '.sql', '.ts', '.tsx', '.yml', '.yaml']);
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function loadForbid(file = FORBID) {
  const { rows } = parseCsv(readText(file));
  return rows.filter(r => r.pattern).map(r => {
    const m = r.match || 'literal_i';
    const src = m === 'word' ? `\\b${escRe(r.pattern)}\\b` : (m === 'regex' || m === 'regex_i') ? r.pattern : escRe(r.pattern);
    const flags = (m === 'literal_i' || m === 'regex_i') ? 'gi' : 'g';
    return { kind: r.kind, pattern: r.pattern, re: new RegExp(src, flags) };
  });
}

// 팩 폴더 아래 글 파일 전체에서 금지어 등장 위치. .bak_ 백업은 뺌
function scanForbid(dir, list) {
  list = list || loadForbid();
  const hits = []; let files = 0;
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!e.name.startsWith('.')) walk(p); continue; }
      if (/\.bak_/.test(e.name) || !TEXT_EXT.has(path.extname(e.name).toLowerCase())) continue;
      files++;
      const lines = readText(p).split(/\r?\n/);
      lines.forEach((ln, i) => {
        for (const f of list) {
          f.re.lastIndex = 0;
          let m;
          while ((m = f.re.exec(ln))) { hits.push({ file: path.relative(dir, p).replace(/\\/g, '/'), line: i + 1, kind: f.kind, value: m[0] }); if (!m[0]) f.re.lastIndex++; }
        }
      });
    }
  };
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) walk(dir);
  return { files, hits };
}

// 팩 폴더 1개 검사
function checkDomainPack(dir, refs) {
  refs = refs || loadRefs();
  const C = refs.contract; const files = C.files || {};
  const errors = [], warnings = [];
  const counts = { modules: 0, screens: 0, entities: 0, relations: 0, orphans: 0, patterns: 0, bundles: 0, needsRefs: 0, bundleRefs: 0, ruleCsvFiles: 0, ruleCsvRows: 0, industry: 0, unregistered: 0, seedFiles: 0, seedRows: 0, seedBadRefs: 0 };
  const rel = path.relative(ROOT, dir).replace(/\\/g, '/');

  // F pack.json
  let pack = null; const pf = path.join(dir, 'pack.json');
  if (!fs.existsSync(pf)) errors.push('pack.json 없음');
  else pack = readJsonSafe(pf, errors, 'pack.json');
  const name = (pack && (pack.name || pack.pack)) || path.basename(dir);
  if (pack) {
    if (pack.axis !== 'domain') errors.push(`pack.json axis '${pack.axis}' (기대 domain)`);
    const m = /^domain-([a-z0-9_]+)$/.exec(name);
    if (!m) errors.push(`팩 이름 '${name}' 이 domain-<업무 분야 키> 형식 아님`);
    else if (refs.businessKeys.size && !refs.businessKeys.has(m[1])) warnings.push(`업무 분야 키 '${m[1]}' 가 business_needs.json businesses 에 없음`);
    const prov = Array.isArray(pack.provides) ? pack.provides : [];
    const decl = pack.contracts && typeof pack.contracts === 'object' ? pack.contracts : {};
    if (!prov.some(p => p === 'domainPack' || String(p).startsWith('domainPack.')) && !Object.prototype.hasOwnProperty.call(decl, 'domainPack')) errors.push('provides, contracts 에 domainPack 없음');
  }
  for (const f of C.required_files || []) {
    const p = path.join(dir, f.replace(/\/$/, ''));
    const isDir = f.endsWith('/');
    if (!fs.existsSync(p)) errors.push(`필수 파일 없음 ${f}`);
    else if (isDir !== fs.statSync(p).isDirectory()) errors.push(`${f} 가 ${isDir ? '폴더' : '파일'} 아님`);
  }

  const common = C.common_columns || [];
  const modules = files['modules.csv'] ? checkCsv(dir, 'modules.csv', files['modules.csv'], common, errors) : null;
  const entities = files['entities.csv'] ? checkCsv(dir, 'entities.csv', files['entities.csv'], common, errors) : null;
  const glossary = files['glossary.csv'] ? checkCsv(dir, 'glossary.csv', files['glossary.csv'], common, errors) : null;

  // E 엔터티 키, 관계
  const entIds = new Set((entities || []).map(r => r.entity_id).filter(Boolean));
  counts.entities = entIds.size;
  (entities || []).forEach((r, i) => {
    if (!r.rel_target) return;
    counts.relations++;
    if (r.attr_id) errors.push(`entities.csv:${i + 2} rel_target 은 엔터티 정의 행(attr_id 빈 행)에만 씀`);
    for (const t of splitList(r.rel_target)) if (!entIds.has(t)) errors.push(`entities.csv:${i + 2} rel_target '${t}' 엔터티 없음`);
  });

  // M 모듈 → 엔터티, P 모듈 → 패턴
  const patternKeys = new Set(((files['ui_patterns/'] || {}).pattern_keys) || []);
  const used = new Set();
  (modules || []).forEach((r, i) => {
    counts.screens++;
    for (const e of splitList(r.entities)) { used.add(e); if (!entIds.has(e)) errors.push(`modules.csv:${i + 2} entities '${e}' 가 entities.csv 에 없음`); }
    if (r.pattern) {
      if (patternKeys.size && !patternKeys.has(r.pattern)) errors.push(`modules.csv:${i + 2} pattern '${r.pattern}' 가 계약 pattern_keys 밖`);
      if (!fs.existsSync(path.join(dir, 'ui_patterns', `${r.pattern}.json`))) errors.push(`modules.csv:${i + 2} pattern '${r.pattern}' 파일 ui_patterns/${r.pattern}.json 없음`);
    }
  });
  counts.modules = new Set((modules || []).map(r => r.module_id).filter(Boolean)).size;
  // G3 고아 엔터티 = 어느 modules.csv entities 에도 없는 엔터티(domainpack_v1.json gates G3)
  if (modules && entities) {
    for (const e of entIds) if (!used.has(e)) { counts.orphans++; errors.push(`고아 엔터티 ${e}(modules.csv entities 에 없음)`); }
  }

  // bundles.json
  const bundleKeys = new Set();
  const bf = path.join(dir, 'bundles.json');
  if (fs.existsSync(bf)) {
    const b = readJsonSafe(bf, errors, 'bundles.json');
    const list = Array.isArray(b) ? b : (b && Array.isArray(b.bundles) ? b.bundles : null);
    if (b && !list) errors.push('bundles.json 형식 아님(목록 또는 {bundles: []})');
    (list || []).forEach((it, i) => {
      if (!it || !it.key) { errors.push(`bundles.json[${i}] key 없음`); return; }
      bundleKeys.add(it.key); counts.bundles++;
      if (!it.pattern) errors.push(`bundles.json ${it.key} pattern 없음`);
      else if (patternKeys.size && !patternKeys.has(it.pattern)) errors.push(`bundles.json ${it.key} pattern '${it.pattern}' 가 계약 pattern_keys 밖`);
      counts.bundleRefs += checkRefList(it.components, `bundles.json ${it.key} components`, refs.features, errors);
    });
  }

  // ui_patterns/
  const upDir = path.join(dir, 'ui_patterns');
  if (fs.existsSync(upDir) && fs.statSync(upDir).isDirectory()) {
    for (const f of fs.readdirSync(upDir).filter(x => x.endsWith('.json')).sort()) {
      const p = readJsonSafe(path.join(upDir, f), errors, `ui_patterns/${f}`);
      if (!p) continue;
      counts.patterns++;
      const key = f.replace(/\.json$/, '');
      if (p.key !== key) errors.push(`ui_patterns/${f} key '${p.key}' 가 파일 이름과 다름`);
      if (patternKeys.size && !patternKeys.has(key)) errors.push(`ui_patterns/${f} 패턴 키가 계약 pattern_keys 밖`);
      for (const c of (files['ui_patterns/'] || {}).columns || []) if (c.required && (p[c.name] === undefined || p[c.name] === '')) errors.push(`ui_patterns/${f} 필수 키 없음 ${c.name}`);
      if (p.bundle && !bundleKeys.has(p.bundle)) errors.push(`ui_patterns/${f} bundle '${p.bundle}' 가 bundles.json 에 없음`);
    }
  }

  // N needs.json
  const nf = path.join(dir, 'needs.json');
  if (fs.existsSync(nf)) {
    const n = readJsonSafe(nf, errors, 'needs.json');
    const list = Array.isArray(n) ? n : (n && typeof n === 'object' ? [n] : []);
    list.forEach((it, i) => {
      const at = list.length > 1 ? `needs.json[${i}]` : 'needs.json';
      if (!it.business) errors.push(`${at} business 없음`);
      else if (refs.businessKeys.size && !refs.businessKeys.has(it.business)) errors.push(`${at} business '${it.business}' 가 business_needs.json 에 없음`);
      counts.needsRefs += checkRefList(it.required, `${at} required`, refs.features, errors);
      counts.needsRefs += checkRefList(it.optional, `${at} optional`, refs.features, errors);
      if (!it.row_source) errors.push(`${at} row_source 없음`);
    });
  }

  // R rules/ 엔터티 참조(json 1개 = 규칙 1개, csv 1행 = 규칙 1행)
  const rDir = path.join(dir, 'rules');
  if (fs.existsSync(rDir) && fs.statSync(rDir).isDirectory()) {
    for (const f of fs.readdirSync(rDir).filter(x => x.endsWith('.json'))) {
      const r = readJsonSafe(path.join(rDir, f), errors, `rules/${f}`);
      if (r && r.entity_id && entities && !entIds.has(r.entity_id)) errors.push(`rules/${f} entity_id '${r.entity_id}' 엔터티 없음`);
    }
    const rs = files['rules/'] || {};
    for (const f of fs.readdirSync(rDir).filter(x => x.toLowerCase().endsWith('.csv')).sort()) {
      const own = (rs.csv_files || {})[f];
      const rows = checkCsv(dir, `rules/${f}`, { columns: (rs.csv_columns || []).concat((own && own.columns) || []) }, common, errors);
      if (!rows) continue;
      counts.ruleCsvFiles++; counts.ruleCsvRows += rows.length;
      if (entities) rows.forEach((r, i) => { if (r.entity_id && !entIds.has(r.entity_id)) errors.push(`rules/${f}:${i + 2} entity_id '${r.entity_id}' 엔터티 없음`); });
    }
  }

  // I industry/ key = 파일 이름. 업종 추가 칸(entity_add)은 아래 A, S 검사에서 entities.csv 칸과 같이 봄
  const attrs = (entities || []).map((r, i) => ({ entity: r.entity_id, attr: r.attr_id, at: `entities.csv:${i + 2}` })).filter(a => a.attr);
  const iDir = path.join(dir, 'industry');
  if (fs.existsSync(iDir) && fs.statSync(iDir).isDirectory()) {
    for (const f of fs.readdirSync(iDir).filter(x => x.endsWith('.json')).sort()) {
      const j = readJsonSafe(path.join(iDir, f), errors, `industry/${f}`);
      if (!j) continue;
      counts.industry++;
      if (j.key !== f.replace(/\.json$/, '')) errors.push(`industry/${f} key '${j.key}' 가 파일 이름과 다름`);
      if (j.entity_add === undefined) continue;
      if (!Array.isArray(j.entity_add)) { errors.push(`industry/${f} entity_add 가 목록이 아님`); continue; }
      j.entity_add.forEach((a, i) => {
        if (!a || !a.attr_id) errors.push(`industry/${f} entity_add[${i}] attr_id 없음`);
        else attrs.push({ entity: a.entity_id, attr: String(a.attr_id), at: `industry/${f} entity_add[${i}]` });
      });
    }
  }

  // A 칸 이름 약어 → glossary.csv abbr
  if (glossary) {
    const abbr = new Set(glossary.map(r => r.abbr).filter(Boolean));
    for (const a of attrs) {
      const miss = a.attr.split('_').filter(x => !abbr.has(x));
      if (miss.length) { counts.unregistered++; errors.push(`${a.at} attr_id '${a.attr}' 약어 '${miss.join(', ')}' 가 glossary.csv abbr 에 없음`); }
    }
  }

  // S seed/ 키 참조
  const sDir = path.join(dir, 'seed');
  if (fs.existsSync(sDir) && fs.statSync(sDir).isDirectory()) {
    const attrKeys = new Set(attrs.map(a => `${a.entity}.${a.attr}`));
    const groups = new Set((glossary || []).filter(r => r.kind === '코드 그룹').map(r => r.term_id));
    const bad = m => { counts.seedBadRefs++; errors.push(m); };
    for (const f of fs.readdirSync(sDir).filter(x => x.toLowerCase().endsWith('.csv')).sort()) {
      const rows = checkCsv(dir, `seed/${f}`, {}, [], errors);
      if (!rows) continue;
      counts.seedFiles++; counts.seedRows += rows.length;
      rows.forEach((r, i) => {
        const at = `seed/${f}:${i + 2}`;
        if (entities && r.entity_id && !entIds.has(r.entity_id)) bad(`${at} entity_id '${r.entity_id}' 엔터티 없음`);
        else if (entities && r.attr_id && !attrKeys.has(`${r.entity_id || ''}.${r.attr_id}`)) bad(`${at} attr_id '${r.entity_id || ''}.${r.attr_id}' 칸 없음`);
        if (glossary && r.group_id && !groups.has(r.group_id)) bad(`${at} group_id '${r.group_id}' 가 glossary.csv 코드 그룹에 없음`);
      });
    }
  }

  // X 회사 고유 값 금지어
  const fb = scanForbid(dir, refs.forbid);
  counts.forbid = fb.hits.length;
  for (const h of fb.hits) errors.push(`회사 고유 값 ${h.file}:${h.line} ${h.kind} '${h.value}'`);

  return { name, dir: rel, ok: !errors.length, errors, warnings, counts };
}

// tools/packs/domain/<팩>/pack.json 이 있는 폴더 목록(_lib 등 '_' 로 시작하는 폴더 제외)
function listDomainPacks(base = DOMAIN) {
  if (!fs.existsSync(base)) return [];
  return fs.readdirSync(base, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.') && fs.existsSync(path.join(base, d.name, 'pack.json')))
    .map(d => path.join(base, d.name)).sort();
}

// ---------- 자체 시험(통과 표본 1개, 실패 표본 유형별) ----------
function writePack(dir, over = {}) {
  const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t, 'utf8'); };
  const files = Object.assign({
    'pack.json': JSON.stringify({ name: path.basename(dir), axis: 'domain', provides: ['domainPack'], skills: [], requires: [], members: [], selftest: 'selftest.js' }),
    'selftest.js': "console.log('PASS 표본');\n",
    'modules.csv': '﻿module_id,module_name,screen_key,screen_name,pattern,entities,process_step,include_S,include_M,include_L,include_E,row_status,note\n' +
      'WO,작업지시,WO_LIST,작업지시 조회,query_grid,WORK_ORDER;ITEM,1,필수,필수,필수,필수,초안,\n' +
      'PRD,생산실적,PRD_INPUT,실적 입력,query_grid,PROD_RESULT,2,제외,선택,필수,필수,초안,\n',
    'entities.csv': '﻿entity_id,entity_name,attr_id,attr_name,attr_type,attr_required,min_grade,rel_target,rel_kind,status_rule,row_status,note\n' +
      'ITEM,품목,,,,,S,,,,초안,\n' +
      'WORK_ORDER,작업지시,,,,,S,ITEM,N:1,,초안,\n' +
      'WORK_ORDER,작업지시,WO_NO,지시 번호,code,Y,S,,,,초안,\n' +
      'PROD_RESULT,생산실적,,,,,M,WORK_ORDER,N:1,,초안,\n',
    'processes.md': '## F1 생산\n\n| 단계 번호 | 단계 이름 | module_id | min_grade |\n|---|---|---|---|\n| 1 | 지시 | WO | S |\n',
    'ui_patterns/query_grid.json': JSON.stringify({ key: 'query_grid', label: '조회 그리드', areas: [{ id: 'cond', kind: 'cond' }], actions: [{ id: 'search', label: '조회', min_grade: 'S' }], bundle: 'B_QUERY' }),
    'industry/general.json': JSON.stringify({ key: 'general', label: '일반', trace_unit: 'lot', process_type: 'discrete' }),
    'glossary.csv': '﻿term_id,label_ko,label_en,abbr,kind,row_status,note\nWO,작업지시,Work Order,WO,업무 용어,초안,\nNO,번호,Number,NO,칸 접미사,초안,\nWO_STATUS,작업지시 상태,Work Order Status,WO_STATUS,코드 그룹,초안,\n',
    'seed/WO_STATUS.csv': '﻿group_id,code,name,sort,min_grade,confirm,row_status,note\nWO_STATUS,10,지시,1,S,고정,초안,\n',
    'rules/wo_status.json': JSON.stringify({ key: 'wo_status', kind: '상태 전이', entity_id: 'WORK_ORDER', body: [], min_grade: 'S' }),
    'rules/state_transitions.csv': '﻿rule_key,entity_id,status_field,from_status,to_status,action,role,min_grade,row_status,note\n' +
      'WO_STATUS,WORK_ORDER,WO_STATUS,,대기,지시 등록,생산 관리자,S,초안,최초 상태\n' +
      'WO_STATUS,WORK_ORDER,WO_STATUS,대기,확정,지시 확정,생산 관리자,S,초안,\n',
    'needs.json': JSON.stringify({ business: 'mes', required: [{ ref: 'grid.virtualRows', label: '대량 행', min_grade: 'S' }], optional: [{ ref: 'chart', label: '차트', min_grade: 'M' }], row_source: '플랜 초안(제품 문서, 팩 프로브 미확인)' }),
    'bundles.json': JSON.stringify([{ key: 'B_QUERY', pattern: 'query_grid', components: [{ ref: 'grid', role: '목록', required: 'Y' }, { ref: 'form', role: '조건', required: 'Y' }], grades: { S: '필수', M: '필수', L: '필수', E: '필수' } }])
  }, over);
  for (const [f, t] of Object.entries(files)) if (t !== null) w(f, t);
}

function selftest() {
  const refs = loadRefs();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'domain_check_'));
  let pass = 0, fail = 0;
  const ok = (cond, label, extra) => { if (cond) { pass++; console.log(`PASS ${label}`); } else { fail++; console.log(`FAIL ${label}${extra ? ' · ' + extra : ''}`); } };
  const make = (nm, over) => { const d = path.join(tmp, nm); writePack(d, over); return d; };
  const has = (r, re) => r.errors.some(e => re.test(e));
  try {
    const good = checkDomainPack(make('domain-mes'), refs);
    ok(good.ok, '통과 표본 domain-mes 오류 0', good.errors.join(' / '));
    ok(good.counts.modules === 2 && good.counts.entities === 3 && good.counts.relations === 2, `통과 표본 건수 모듈 ${good.counts.modules}, 엔터티 ${good.counts.entities}, 관계 ${good.counts.relations}`);
    ok(good.counts.ruleCsvFiles === 1 && good.counts.ruleCsvRows === 2, `통과 표본 규칙 csv 파일 ${good.counts.ruleCsvFiles}, 행 ${good.counts.ruleCsvRows}`);
    const cases = [
      ['계약 형식 axis', { 'pack.json': JSON.stringify({ name: 'domain-mes', axis: 'tobeFe', provides: ['domainPack'] }) }, /axis/],
      ['계약 형식 domainPack 없음', { 'pack.json': JSON.stringify({ name: 'domain-mes', axis: 'domain', provides: [] }) }, /domainPack 없음/],
      ['필수 파일 없음 glossary.csv', { 'glossary.csv': null }, /필수 파일 없음 glossary\.csv/],
      ['필수 열 없음 include_E', { 'modules.csv': 'module_id,module_name,screen_key,screen_name,pattern,entities,include_S,include_M,include_L,row_status\nWO,작업지시,WO_LIST,조회,query_grid,WORK_ORDER;ITEM;PROD_RESULT,필수,필수,필수,초안\n' }, /필수 열 없음 include_E/],
      ['값 목록 밖 include_S', { 'modules.csv': 'module_id,module_name,screen_key,screen_name,pattern,entities,include_S,include_M,include_L,include_E,row_status\nWO,작업지시,WO_LIST,조회,query_grid,WORK_ORDER;ITEM;PROD_RESULT,예,필수,필수,필수,초안\n' }, /include_S 값 '예'/],
      ['modules → entities 참조 없음', { 'modules.csv': 'module_id,module_name,screen_key,screen_name,pattern,entities,include_S,include_M,include_L,include_E,row_status\nWO,작업지시,WO_LIST,조회,query_grid,WORK_ORDER;ITEM;PROD_RESULT;LOT,필수,필수,필수,필수,초안\n' }, /entities 'LOT' 가 entities\.csv 에 없음/],
      ['entities 관계 대상 없음', { 'entities.csv': 'entity_id,entity_name,attr_id,min_grade,rel_target,rel_kind,row_status\nITEM,품목,,S,,,초안\nWORK_ORDER,작업지시,,S,MACHINE,N:1,초안\nPROD_RESULT,생산실적,,M,,,초안\n' }, /rel_target 'MACHINE' 엔터티 없음/],
      ['고아 엔터티(G3)', { 'entities.csv': 'entity_id,entity_name,attr_id,min_grade,rel_target,rel_kind,row_status\nITEM,품목,,S,,,초안\nWORK_ORDER,작업지시,,S,,,초안\nPROD_RESULT,생산실적,,M,,,초안\nLOT,로트,,L,,,초안\n' }, /고아 엔터티 LOT/],
      ['ui_patterns 참조 파일 없음', { 'modules.csv': 'module_id,module_name,screen_key,screen_name,pattern,entities,include_S,include_M,include_L,include_E,row_status\nWO,작업지시,WO_LIST,조회,master_detail,WORK_ORDER;ITEM;PROD_RESULT,필수,필수,필수,필수,초안\n' }, /ui_patterns\/master_detail\.json 없음/],
      ['ui_patterns bundle 참조 없음', { 'ui_patterns/query_grid.json': JSON.stringify({ key: 'query_grid', label: '조회', areas: [], actions: [], bundle: 'B_NONE' }) }, /bundle 'B_NONE'/],
      ['needs 기능 id 없음', { 'needs.json': JSON.stringify({ business: 'mes', required: [{ ref: 'grid.hologram' }], optional: [], row_source: 'x' }) }, /'grid\.hologram' 가 components\.json 에 없음/],
      ['bundles 기능 id 없음', { 'bundles.json': JSON.stringify([{ key: 'B_QUERY', pattern: 'query_grid', components: [{ ref: 'teleport' }], grades: {} }]) }, /'teleport' 가 components\.json 에 없음/],
      ['rules csv entity_id 엔터티 없음', { 'rules/validations.csv': 'rule_key,entity_id,field,check,message,min_grade,row_status,note\nWO_QTY_POS,WORK_ORDER,WO_QTY,WO_QTY > 0,0보다 커야 합니다.,S,초안,\nMC_USE,MACHINE,MC_CD,USE_YN = Y,사용하지 않는 설비입니다.,S,초안,\n' }, /^rules\/validations\.csv:3 entity_id 'MACHINE' 엔터티 없음/],
      ['rules csv entity_id 열 없음', { 'rules/custom.csv': 'rule_key,min_grade,row_status\nX,S,초안\n' }, /^rules\/custom\.csv 필수 열 없음 entity_id/],
      ['rules csv 계산식 빈칸', { 'rules/calculations.csv': 'rule_key,entity_id,target,expr,when,min_grade,row_status,note\nCALC_A,WORK_ORDER,WO_QTY,,저장,S,초안,\n' }, /^rules\/calculations\.csv:2 필수 값 빈칸 expr/],
      ['칸 이름 약어 glossary 미등록(entities, industry entity_add)', { 'entities.csv': 'entity_id,entity_name,attr_id,min_grade,rel_target,rel_kind,row_status\nITEM,품목,,S,,,초안\nWORK_ORDER,작업지시,,S,,,초안\nWORK_ORDER,작업지시,WO_ZZZ,S,,,초안\nPROD_RESULT,생산실적,,M,,,초안\n', 'industry/general.json': JSON.stringify({ key: 'general', label: '일반', trace_unit: 'lot', process_type: 'discrete', entity_add: [{ entity_id: 'ITEM', attr_id: 'YYY_NO' }] }) }, [/^entities\.csv:4 attr_id 'WO_ZZZ' 약어 'ZZZ'/, /^industry\/general\.json entity_add\[0\] attr_id 'YYY_NO' 약어 'YYY'/]],
      ['seed 키 참조 없음(entity_id, attr_id, group_id)', { 'seed/WO_STATUS.csv': 'group_id,code,name,sort,min_grade,confirm,entity_id,attr_id,row_status\nWO_STATUS,10,지시,1,S,고정,MACHINE,WO_NO,초안\nWO_STATUS,20,확정,2,S,고정,WORK_ORDER,WO_NONE,초안\nNO_GROUP,30,완료,3,S,고정,WORK_ORDER,WO_NO,초안\n' }, [/^seed\/WO_STATUS\.csv:2 entity_id 'MACHINE' 엔터티 없음/, /^seed\/WO_STATUS\.csv:3 attr_id 'WORK_ORDER\.WO_NONE' 칸 없음/, /^seed\/WO_STATUS\.csv:4 group_id 'NO_GROUP'/]],
      ['industry key 파일 이름과 다름', { 'industry/general.json': JSON.stringify({ key: 'food', label: '일반', trace_unit: 'lot', process_type: 'discrete' }) }, /^industry\/general\.json key 'food' 가 파일 이름과 다름/],
      ['rules csv min_grade 목록 밖', { 'rules/validations.csv': 'rule_key,entity_id,field,check,message,min_grade,row_status,note\nWO_QTY_POS,WORK_ORDER,WO_QTY,WO_QTY > 0,0보다 커야 합니다.,X,초안,\n' }, /^rules\/validations\.csv:2 min_grade 값 'X'/]
    ];
    cases.forEach(([label, over, re], i) => {
      const r = checkDomainPack(make(`domain-mes${i}`, over), refs);
      ok(!r.ok && [].concat(re).every(x => has(r, x)), `실패 표본 ${label}`, r.errors.join(' / ') || '오류 0');
    });
    // X 회사 고유 값 금지어: 표본 파일 1건 넣으면 실패
    const fcases = [
      ['회사 이름 LGES', 'LGES 공장'],
      ['회사 이름 LG Energy', 'lg energy solution'],
      ['DB 계정 SCM_ADM', 'scm_adm 스키마'],
      ['DB 이름 ZIOUI1', 'ZIOUI1'],
      ['Division 코드 EE_UC', '사업부 EE_UC'],
      ['화면 ID DMF0082', '참고 DMF0082 화면'],
      ['화면 ID GSCM_MAIN', 'GSCM_MAIN'],
      ['사내 서버 주소', 'host 59.19.252.148:2521'],
      ['경로 C:\\Projects\\NSCM', 'C:\\Projects\\NSCM\\Doc']
    ];
    fcases.forEach(([label, text], i) => {
      const d = make(`domain-mesf${i}`, { 'rules/sample.md': `# 표본\n${text}\n` });
      const r = checkDomainPack(d, refs);
      const s = scanForbid(d, refs.forbid);
      ok(!r.ok && has(r, /^회사 고유 값 rules\/sample\.md:2 /) && s.hits.length >= 1, `실패 표본 금지어 ${label}`, r.errors.join(' / ') || '오류 0');
    });
    const fneg = scanForbid(make('domain-mesfn', { 'rules/sample.md': 'EEPROM, SCM 계획, DM 수요, FREE 1차, see\n' }), refs.forbid);
    ok(fneg.hits.length === 0, '금지어 아닌 낱말(SCM, DM, EEPROM, FREE) = 0건', JSON.stringify(fneg.hits));
    const fbak = scanForbid(make('domain-mesfb', { 'rules/x.md.bak_20261209': 'LGES\n' }), refs.forbid);
    ok(fbak.hits.length === 0, '.bak_ 백업 파일은 금지어 검사 밖');

    const w = checkDomainPack(make('domain-scm', { 'needs.json': JSON.stringify({ business: 'scm_plan', required: [], optional: [], row_source: 'x' }) }), refs);
    ok(w.ok && w.warnings.some(x => /'scm'/.test(x)), '업무 분야 키 scm = 경고만(오류 아님)', w.errors.concat(w.warnings).join(' / '));

    // selftest_all 연결: 축 폴더 domain 아래 팩 2개를 찾고 도메인 검사를 붙임
    const sa = require(path.join(ROOT, 'tools', 'packs', 'selftest_all.js'));
    const base = path.join(tmp, 'packs'); const dd = path.join(base, 'domain');
    writePack(path.join(dd, 'domain-mes')); writePack(path.join(dd, 'domain-scm'), { 'pack.json': JSON.stringify({ name: 'domain-scm', axis: 'domain', provides: [] }) });
    fs.mkdirSync(path.join(dd, '_lib'), { recursive: true });
    const found = sa.listPacks(base).map(p => path.basename(p.dir));
    ok(found.length === 2 && found.includes('domain-mes') && found.includes('domain-scm'), `selftest_all listPacks 도메인 팩 ${found.length}개(${found.join(', ')})`);
    ok(typeof sa.applyDomainCheck === 'function', 'selftest_all applyDomainCheck 있음');
    if (typeof sa.applyDomainCheck === 'function') {
      const r1 = { axis: 'domain', errors: [] }; sa.applyDomainCheck(r1, path.join(dd, 'domain-mes'));
      ok(r1.domain && r1.domain.ok && !r1.errors.length, 'selftest_all 도메인 검사 통과 표본 오류 0', r1.errors.join(' / '));
      const r2 = { axis: 'domain', errors: [] }; sa.applyDomainCheck(r2, path.join(dd, 'domain-scm'));
      ok(r2.errors.some(e => /^도메인 검사 .*domainPack 없음/.test(e)), 'selftest_all 도메인 검사 실패 표본 오류 반영', r2.errors.join(' / '));
      const r3 = { axis: 'tobeFe', errors: [] }; sa.applyDomainCheck(r3, path.join(dd, 'domain-mes'));
      ok(!r3.domain && !r3.errors.length, 'selftest_all 도메인 축 밖 팩 = 검사 안 함');
    }
    const real = listDomainPacks();
    console.log(`INFO 저장소 도메인 팩 ${real.length}개(${real.map(d => path.basename(d)).join(', ') || '없음'})`);
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { /* 임시 폴더 정리 실패는 무시 */ }
  }
  console.log(`${fail ? 'SOME FAIL' : 'ALL PASS'}  PASS ${pass}  FAIL ${fail}`);
  return fail ? 1 : 0;
}

function main(argv) {
  if (argv.includes('--selftest')) return selftest();
  if (argv.includes('--forbid')) {
    const list = loadForbid();
    const ds = argv.filter(a => !a.startsWith('--')).map(a => path.resolve(a));
    const res = (ds.length ? ds : listDomainPacks()).map(d => Object.assign({ dir: path.relative(ROOT, d).replace(/\\/g, '/') }, scanForbid(d, list)));
    for (const r of res) console.log('FORBID ' + JSON.stringify({ dir: r.dir, files: r.files, hits: r.hits.length, list: r.hits.slice(0, 50) }));
    const out = { packs: res.length, words: list.length, hits: res.reduce((s, r) => s + r.hits.length, 0) };
    console.log('RESULT ' + JSON.stringify(out));
    return out.hits ? 1 : 0;
  }
  const dirs = argv.includes('--all') ? listDomainPacks() : argv.filter(a => !a.startsWith('--')).map(a => path.resolve(a));
  const refs = loadRefs();
  const res = dirs.map(d => checkDomainPack(d, refs));
  for (const r of res) console.log('DOMAIN ' + JSON.stringify(r));
  const out = { packs: res.length, pass: res.filter(r => r.ok).length, fail: res.filter(r => !r.ok).length };
  console.log('RESULT ' + JSON.stringify(out));
  return out.fail ? 1 : 0;
}

module.exports = { checkDomainPack, listDomainPacks, loadRefs, parseCsv, featureRefs, loadForbid, scanForbid };
if (require.main === module) process.exit(main(process.argv.slice(2)));
