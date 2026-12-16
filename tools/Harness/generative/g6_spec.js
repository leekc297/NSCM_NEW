// G6 화면 설계 → 요구 원장 생성기(개선안 20261208230524_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G6 행 '화면별 패턴, 조회조건, 그리드 컬럼, 버튼 = 요구 원장(Spec Pack, 3.8.1) · 확정 4 · 요구 원장 형식 검사'
//          296줄 'G6 이후는 3.8절 흐름과 같은 코드'. 계약 = tools/packs/specpack_v1.json(row_status 초안, 확정, 미해결)
//   입력 = <루트>/vibe/gen/model.json(G3 통과, 팩 경로, 등급) + vibe/gen/db/db_design.json(G4 통과) + vibe/gen/api_contract.json, api.csv(G5 통과)
//          + G2 범위(vibe/gen/scope.csv, 없으면 G2 규칙 계산) + 팩 ui_patterns/<패턴>.json, rules/state_transitions.csv, rules/validations.csv
//          + vibe/gen/auth/seed_auth.json(있으면 권한 그룹)
//   출력 = <루트>/<paths.specLedger, 없으면 paths.doc 또는 Doc 아래 spec>/ 요구 원장 8종(screens, controls, grid_columns, actions, validations, data, rules, sources .csv)
//          + vibe/gen/spec_pack.json(건수, 형식 검사 결과)
//   행 = 전부 row_status 초안, source_id = 생성 근거 파일의 sources.csv 행. 칸 이름이 DB 설계에서 풀리지 않은 행은 미해결 + raw 에 원문
//   형식 검사(게이트) = 8종 파일마다 계약 열 누락 0, 필수 칸 빈 값 0(source_id 빈 값은 원천 없는 행으로 따로 셈, 미해결 행은 raw 로 봄), 허용 값 밖 0,
//          source_id 가 sources.csv 에 없음 0, 키 중복 0, 미해결 행 raw 빈 값 0, 범위 화면 중 screens.csv 에 없는 화면 0
//   승인 지점 = D26 번호 5(화면 설계 확정, 3.9.6 확정 4). 확정은 생성 흐름이 함. 여기서는 status pending 까지만
//   --check = 사람이 고친 Doc/spec/*.csv 를 다시 형식 검사(설계 문서를 받는 신규 3.8 흐름도 같은 checkPack 을 씀)
//   종료 코드 0 = 게이트 통과 · 1 = G3, G4, G5 미통과·없음, 게이트 실패 · 2 = 오류
//   사용: node g6_spec.js <프로젝트 루트> [--check] [--json] · node g6_spec.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const G1 = require('./g1_interview.js');
const G2 = require('./g2_scope.js');
const G4 = require('./g4_db.js');
const P = require('./profile.js');

const APPROVAL = { no: 5, name: '화면 설계 확정', plan: '3.9.6 G6 확정 4(G5 API 계약과 같이)', decision: 'D26', by: '생성 흐름' };
const TOOLS_DIR = path.join(__dirname, '..', '..');
const CONTRACT_FILE = path.join(TOOLS_DIR, 'packs', 'specpack_v1.json');
const OUT_JSON = 'vibe/gen/spec_pack.json';
const FILES = ['screens.csv', 'controls.csv', 'grid_columns.csv', 'actions.csv', 'validations.csv', 'data.csv', 'rules.csv', 'sources.csv'];
const AUDIT_IDS = ['REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT'];
const ORG_IDS = ['TENANT_ID', 'GROUP_CD', 'COMPANY_CD', 'PLANT_CD'];
const DRAFT = '초안'; const OPEN = '미해결';
const rank = g => P.GRADES.indexOf(String(g || 'S').trim().toUpperCase());
const kebab = s => String(s).toLowerCase().replace(/_/g, '-');
const csvCell = s => { const t = String(s == null ? '' : s); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

// 조회 조건 type → 컨트롤 종류, 칸 type → 그리드 형식
const CTRL_TYPE = { code: '콤보', ref: '팝업 선택', date: '날짜', flag: '체크', text: '텍스트', number: '텍스트' };
const CELL_TYPE = { code: '문자', ref: '문자', text: '문자', lang: '문자', clob: '문자', number: '숫자', qty: '숫자', id: '숫자', date: '날짜', datetime: '날짜', flag: '체크' };
// 버튼 → 동작 종류(specpack actions.kind)
const ACT_KIND = { search: '조회', compare: '조회', save: '저장', excel_up: '업로드', delete: '삭제', detail_delete: '삭제', print: '출력', label_print: '출력', pdf: '출력', preview: '출력', excel_down: '출력' };

function loadContract(file) { return readJson(file || CONTRACT_FILE); }

// 파일 1종의 열 순서 = 계약 열 + 공통 열(sources.csv 는 no_common 뺌)
function columnsOf(contract, file) {
  const spec = contract.files[file];
  const own = spec.columns.map(c => c.name);
  const common = contract.common_columns.map(c => c.name).filter(n => !(spec.no_common || []).includes(n) && !own.includes(n));
  return own.concat(common);
}

function toCsv(cols, rows) {
  return '﻿' + [cols.join(',')].concat(rows.map(r => cols.map(c => csvCell(r[c])).join(','))).join('\r\n') + '\r\n';
}

function readPattern(packDir, key) {
  const f = path.join(packDir, 'ui_patterns', `${key}.json`);
  return fs.existsSync(f) ? { file: f, json: readJson(f) } : null;
}

// 원천 행 관리. 같은 파일은 같은 source_id
function sourceBook(root) {
  const rows = []; const byFile = new Map();
  const add = (abs, docKind, section) => {
    // 프로젝트 안 = 루트 기준, 저장소 팩(tools/packs) = tools/ 기준, 그 밖 = 절대 경로
    const inside = (b, f) => { const x = path.relative(b, f); return x && !x.startsWith('..') && !path.isAbsolute(x) ? x : null; };
    const rel = (inside(root, abs) || (inside(TOOLS_DIR, abs) ? 'tools/' + inside(TOOLS_DIR, abs) : abs)).replace(/\\/g, '/');
    const key = `${rel}|${section || ''}`;
    if (byFile.has(key)) return byFile.get(key);
    const id = `SRC${String(rows.length + 1).padStart(3, '0')}`;
    rows.push({ source_id: id, file: rel, page: '', section: section || '', doc_kind: docKind, sha256: fs.existsSync(abs) ? sha(abs) : '', row_status: DRAFT, raw: '' });
    byFile.set(key, id);
    return id;
  };
  return { rows, add };
}

// 표 칸 정의: G4.build 를 다시 돌려 칸 이름·형식·NOT NULL 을 얻고, db_design.json 칸 목록과 다른 칸은 미해결
function tableDefs(model, project, design) {
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const answers = G1.collect(project);
  const prof = P.effective(answers.scale, g.profileOverrides, { regulation: answers.regulation });
  const rebuilt = G4.build(model, prof, design.dialect);
  const full = new Map(rebuilt.tables.map(t => [t.name, t]));
  const out = new Map();
  for (const t of design.tables || []) {
    const f = full.get(t.name);
    const byId = new Map(f ? f.cols.map(c => [c.id, c]) : []);
    out.set(t.name, {
      name: t.name, label: t.label || (f && f.label) || t.name, kind: t.kind, pk: t.pk || [],
      cols: (t.cols || []).map(id => byId.get(id) || { id, name: '', type: '', notNull: false, unknown: true }),
      fks: f ? f.fks : [],
    });
  }
  return out;
}

// 화면 1개 → 원장 행
function screenRows(ctx, scr, sortNo) {
  const { grade, tables, pattern, api, src, authGroups, transitions, validations } = ctx;
  const out = { screens: [], controls: [], grid_columns: [], actions: [], validations: [], rules: [] };
  const pj = pattern ? pattern.json : null;
  const pSrc = pattern ? src.patterns.get(scr.pattern) : src.scope;
  out.screens.push({ screen_id: scr.id, name: scr.name, kind: 'greenfield', menu_path: `${scr.moduleName || scr.module} > ${scr.name}`, parent_menu: scr.module, sort_order: String(sortNo),
    auth_groups: authGroups.join(';'), pattern: pj ? pj.label : scr.pattern, row_status: DRAFT, source_id: src.scope, raw: '' });
  // 조회 조건, 버튼 = 패턴(등급 거름)
  const conds = pj ? (pj.conditions || []).filter(c => rank(c.min_grade) <= rank(grade)) : [];
  const acts = pj ? (pj.actions || []).filter(a => rank(a.min_grade) <= rank(grade)) : [{ id: 'search', label: '조회' }, { id: 'save', label: '저장' }];
  let seq = 0;
  for (const c of conds) {
    const ctl = { screen_id: scr.id, name: c.id, type: CTRL_TYPE[c.type] || '텍스트', label: c.label || c.id, parent: '조회조건', required_flag: c.required === 'Y' ? 'Y' : 'N',
      default_value: '', seq: String(++seq), combo_source: c.type === 'code' ? `공통 코드 ${c.id}` : '', row_status: DRAFT, source_id: pSrc, raw: '' };
    out.controls.push(ctl);
    if (ctl.required_flag === 'Y') out.validations.push({ screen_id: scr.id, target: c.id, seq: '1', scope: '조회', cond_kind: '필수', cond: `${c.id} 값 있음`, min: '', max: '', msg: `${ctl.label}을(를) 선택하세요.`, row_status: DRAFT, source_id: pSrc, raw: '' });
  }
  for (const a of acts) {
    out.controls.push({ screen_id: scr.id, name: a.id, type: '버튼', label: a.label || a.id, parent: '버튼 줄', required_flag: 'N', default_value: '', seq: String(++seq), combo_source: '', row_status: DRAFT, source_id: pSrc, raw: '' });
    const hit = api.find(r => r.api.split('/').pop() === kebab(a.id));
    out.actions.push({ screen_id: scr.id, target: a.id, event: '클릭', seq: '1', kind: ACT_KIND[a.id] || '기타', endpoint: hit ? `${hit.method} ${hit.api}` : '', guard: '',
      meaning: hit ? `${a.label || a.id} · ${hit.proc}` : `${a.label || a.id} · 화면 안 동작`, row_status: DRAFT, source_id: hit ? src.api : pSrc, raw: '' });
  }
  // 그리드 컬럼 = 화면 표 칸. 그리드 이름 = 패턴 grid 영역 순서, 모자라면 표 이름
  const gridAreas = pj ? (pj.areas || []).filter(x => x.kind === 'grid').map(x => x.id) : ['main'];
  const readOnly = !acts.some(a => a.id === 'save' || a.id === 'excel_up') || (pj && pj.grid && /조회 전용/.test(pj.grid.edit || ''));
  tables.forEach((t, ti) => {
    const sheet = gridAreas[ti] || t.name;
    let sort = 0;
    for (const c of t.cols) {
      const unknown = !!c.unknown;
      const key = t.pk.includes(c.id);
      out.grid_columns.push({ screen_id: scr.id, sheet, column: c.id, label: c.name || (unknown ? c.id : ''), sort: String(++sort), cell_type: CELL_TYPE[c.type] || (unknown ? '문자' : ''),
        decimals: '', max_length: '', width: '', halign: (c.type === 'qty' || c.type === 'number') ? '오른쪽' : '',
        visible: (c.identity || ORG_IDS.includes(c.id)) ? 'N' : 'Y', editable: (readOnly || key || c.identity || AUDIT_IDS.includes(c.id) || ORG_IDS.includes(c.id)) ? 'N' : 'Y',
        sum: c.type === 'qty' ? 'Y' : 'N', fixed: key && !ORG_IDS.includes(c.id) ? 'Y' : 'N', data_sort: '',
        row_status: unknown ? OPEN : DRAFT, source_id: src.db, raw: unknown ? `db_design.json ${t.name}.${c.id} 칸 정의 없음(G4 다시 생성 필요)` : '' });
      // 저장 검증 = NOT NULL 편집 칸
      if (!readOnly && c.notNull && !key && !c.identity && !AUDIT_IDS.includes(c.id) && !ORG_IDS.includes(c.id))
        out.validations.push({ screen_id: scr.id, target: `${sheet}.${c.id}`, seq: '1', scope: '저장', cond_kind: '필수', cond: `${c.id} 값 있음`, min: '', max: '', msg: `${c.name || c.id}을(를) 입력하세요.`, row_status: DRAFT, source_id: src.db, raw: '' });
    }
    // 하위 표 = 머리 표 행 선택 때 조회
    if (ti > 0) {
      const hit = api.find(r => r.api.split('/').pop() === kebab(t.name));
      out.actions.push({ screen_id: scr.id, target: gridAreas[0] || tables[0].name, event: '행 선택', seq: String(ti), kind: '조회', endpoint: hit ? `${hit.method} ${hit.api}` : '', guard: '',
        meaning: `${t.label} 조회${hit ? ` · ${hit.proc}` : ''}`, row_status: DRAFT, source_id: hit ? src.api : src.db, raw: '' });
    }
  });
  // 팩 업무 규칙: 검증(rules/validations.csv), 상태 전이(rules/state_transitions.csv) = 화면 표 엔터티, 등급 거름
  const ents = new Set(tables.map(t => t.name));
  const vSeq = {};
  for (const v of validations.filter(x => ents.has(x.entity_id) && rank(x.min_grade) <= rank(grade))) {
    const target = v.field; vSeq[target] = (vSeq[target] || 1) + 1;
    out.validations.push({ screen_id: scr.id, target, seq: String(vSeq[target]), scope: '저장', cond_kind: /[<>]/.test(v.check) ? '범위' : '선행 조건', cond: v.check, min: '', max: '', msg: v.message || '', row_status: DRAFT, source_id: src.validations, raw: '' });
  }
  let rSeq = 0;
  for (const s of transitions.filter(x => ents.has(x.entity_id) && rank(x.min_grade) <= rank(grade))) {
    out.rules.push({ screen_id: scr.id, rule_kind: '권한', target: s.entity_id, seq: String(++rSeq), columns: s.status_field, cond: s.from_status ? `${s.status_field} = ${s.from_status}` : `${s.status_field} 없음(최초)`,
      effect: `허용 동작 ${s.action}: ${s.from_status || '(없음)'} → ${s.to_status}`, auth_group: s.role || '', row_status: DRAFT, source_id: src.transitions, raw: '' });
  }
  return out;
}

// data.csv = 범위 화면이 쓰는 표의 칸
function dataRows(tables, useBy, types, srcDb) {
  const rows = [];
  for (const t of tables) {
    const fkOf = new Map();
    for (const f of t.fks || []) f.cols.forEach((c, i) => { if (!fkOf.has(c)) fkOf.set(c, `${f.refTable}.${(f.refCols || [])[i] || c}`); });
    for (const c of t.cols) {
      const unknown = !!c.unknown;
      const pkNo = t.pk.indexOf(c.id);
      rows.push({ table: t.name, column: c.id, data_type: unknown ? '' : (types[c.type] || c.type), length: '', scale: '', nullable: unknown ? '' : (c.notNull ? 'N' : 'Y'),
        pk: pkNo >= 0 ? String(pkNo + 1) : '', fk: fkOf.get(c.id) || '', constraint: [c.identity ? 'IDENTITY' : '', c.check || ''].filter(Boolean).join(';'),
        screen_id: (useBy.get(t.name) || []).join(';'),
        row_status: unknown ? OPEN : DRAFT, source_id: srcDb, raw: unknown ? `db_design.json ${t.name}.${c.id} 칸 정의 없음(G4 다시 생성 필요)` : '' });
    }
  }
  return rows;
}

// 요구 원장 형식 검사(specpack_v1). files = { 'screens.csv': rows[], ... } 또는 폴더
function checkPack(input, contract, scopeIds) {
  const C = contract || loadContract();
  const res = { missingCols: [], emptyCells: [], badValues: [], badSource: [], dupKeys: [], openNoRaw: [], noSource: [], noFile: [], noScreen: [], rowCount: {} };
  const data = {};
  for (const f of FILES) {
    if (typeof input === 'string') {
      const abs = path.join(input, f);
      if (!fs.existsSync(abs)) { res.noFile.push(f); data[f] = null; continue; }
      const head = fs.readFileSync(abs, 'utf8').replace(/^﻿/, '').split(/\r?\n/)[0] || '';
      data[f] = { head: head.split(',').map(s => s.trim()), rows: G2.readCsv(abs) };
    } else {
      data[f] = input[f] ? { head: columnsOf(C, f), rows: input[f] } : null;
      if (!data[f]) res.noFile.push(f);
    }
  }
  const srcIds = new Set(((data['sources.csv'] || {}).rows || []).map(r => r.source_id).filter(Boolean));
  const statuses = C.row_status.values;
  for (const f of FILES) {
    const d = data[f]; if (!d) continue;
    const spec = C.files[f];
    const colsAll = spec.columns.concat(C.common_columns.filter(c => !(spec.no_common || []).includes(c.name) && !spec.columns.some(x => x.name === c.name)));
    for (const c of colsAll) if (c.required && !d.head.includes(c.name)) res.missingCols.push({ file: f, col: c.name });
    res.rowCount[f] = d.rows.length;
    const seen = new Set();
    d.rows.forEach((r, i) => {
      const line = i + 2;
      for (const c of colsAll) {
        const v = String(r[c.name] == null ? '' : r[c.name]).trim();
        // 미해결 행은 열로 못 푼 행이라 필수 칸 대신 raw 원문을 봄(계약 row_status.meaning)
        if (c.required && !v && !(r.row_status === OPEN && c.name !== 'row_status' && c.name !== 'source_id')) {
          if (c.name === 'source_id' && f !== 'sources.csv') res.noSource.push({ file: f, line });
          else if (d.head.includes(c.name)) res.emptyCells.push({ file: f, line, col: c.name });
        }
        if (v && c.values && !c.values.includes(v)) res.badValues.push({ file: f, line, col: c.name, value: v });
      }
      if (r.row_status && !statuses.includes(r.row_status)) res.badValues.push({ file: f, line, col: 'row_status', value: r.row_status });
      if (r.row_status === OPEN && !String(r.raw || '').trim()) res.openNoRaw.push({ file: f, line });
      if (f !== 'sources.csv' && r.source_id && !srcIds.has(r.source_id)) res.badSource.push({ file: f, line, source_id: r.source_id });
      const k = spec.key.map(x => r[x]).join('|');
      if (seen.has(k)) res.dupKeys.push({ file: f, line, key: k }); else seen.add(k);
    });
  }
  const have = new Set(((data['screens.csv'] || {}).rows || []).map(r => r.screen_id));
  res.noScreen = (scopeIds || []).filter(id => !have.has(id));
  res.gate = !res.missingCols.length && !res.emptyCells.length && !res.badValues.length && !res.badSource.length && !res.dupKeys.length && !res.openNoRaw.length && !res.noFile.length && !res.noScreen.length;
  return res;
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const docDir = (project.paths && project.paths.doc) || 'Doc';
  // 요구 원장 폴더 = paths.specLedger, 없으면 <doc>/spec(개선안 20261213105925_SELF, 맥락 해석기 expectDir 와 같은 폴더)
  const ledger = project.paths && project.paths.specLedger;
  const specRel = (ledger ? path.normalize(ledger) : path.join(docDir, 'spec')).replace(/\\/g, '/');
  const specAbs = path.isAbsolute(specRel) ? specRel : path.join(r, specRel);
  const at = o.at || new Date().toISOString();
  const base = { step: 'G6', id: project.id || '', at, approvalPoint: APPROVAL, specDir: specRel, files: FILES.map(f => `${specRel}/${f}`).concat([OUT_JSON]) };
  const outJson = path.join(r, OUT_JSON);
  const write = obj => { fs.mkdirSync(path.dirname(outJson), { recursive: true }); fs.writeFileSync(outJson, JSON.stringify(obj, null, 2) + '\n', 'utf8'); return obj; };
  const blocked = why => write(Object.assign(base, { ok: false, gate: false, status: 'blocked', statusText: why }));
  const gen = (...p) => path.join(r, 'vibe', 'gen', ...p);
  const contract = loadContract(o.contract);
  if (!fs.existsSync(gen('model.json'))) return blocked('G3 model.json 없음. g3_model.js 먼저 실행');
  const model = readJson(gen('model.json'));
  if (model.gate !== true) return blocked(`G3 게이트 미통과(고아 엔터티 ${(model.orphans || []).join(', ')})`);
  if (!fs.existsSync(gen('db', 'db_design.json'))) return blocked('G4 db_design.json 없음. g4_db.js 먼저 실행');
  const design = readJson(gen('db', 'db_design.json'));
  if (design.gate !== true) return blocked(`G4 게이트 미통과(${design.statusText || design.status || ''})`);
  if (!fs.existsSync(gen('api_contract.json')) || !fs.existsSync(gen('api.csv'))) return blocked('G5 api_contract.json, api.csv 없음. g5_api.js 먼저 실행');
  const contractG5 = readJson(gen('api_contract.json'));
  if (contractG5.gate !== true) return blocked(`G5 게이트 미통과(${contractG5.statusText || contractG5.status || ''})`);
  const packDir = model.pack ? path.resolve(r, model.pack) : null;
  if (!packDir || !fs.existsSync(path.join(packDir, 'modules.csv'))) return blocked(`도메인 팩 modules.csv 없음(${model.pack || '경로 없음'})`);
  const packRows = G2.readCsv(path.join(packDir, 'modules.csv'));
  let scopeRows; let scopeFile = gen('scope.csv'); let scopeFrom;
  if (fs.existsSync(scopeFile)) { scopeRows = G2.readCsv(scopeFile); scopeFrom = 'vibe/gen/scope.csv'; }
  else { scopeRows = G2.build(G1.collect(project), { key: model.domain, dir: packDir, rows: packRows }, { screensAdd: g.screensAdd, screensExclude: g.screensExclude }).rows; scopeFrom = 'G2 규칙 계산(scope.csv 없음)'; scopeFile = path.join(packDir, 'modules.csv'); }
  const scopeIds = scopeRows.map(x => String(x['화면ID'] || '').trim()).filter(Boolean);
  const grade = model.grade || design.grade || 'S';

  if (o.check) {
    const c = checkPack(specAbs, contract, scopeIds);
    return write(Object.assign(base, summary(c), { ok: c.gate, gate: c.gate, mode: 'check', grade, scopeFrom, screenCount: scopeIds.length,
      status: c.gate ? 'pending' : 'blocked', confirmed: false, statusText: c.gate ? `확정 대기: ${APPROVAL.plan}` : `형식 검사 실패: ${failText(c)}` }));
  }

  // 원천 행
  const book = sourceBook(r);
  const src = { scope: book.add(scopeFile, '메뉴 설계'), db: book.add(gen('db', 'db_design.json'), 'DB 설계'), api: book.add(gen('api.csv'), 'API 설계'), patterns: new Map() };
  const tFile = path.join(packDir, 'rules', 'state_transitions.csv');
  const vFile = path.join(packDir, 'rules', 'validations.csv');
  const transitions = fs.existsSync(tFile) ? G2.readCsv(tFile) : [];
  const validations = fs.existsSync(vFile) ? G2.readCsv(vFile) : [];
  src.transitions = transitions.length ? book.add(tFile, '업무 규칙') : '';
  src.validations = validations.length ? book.add(vFile, '업무 규칙') : '';
  const seedAuth = gen('auth', 'seed_auth.json');
  let authGroups = ['ADMIN', 'USER']; let authFrom = 'G4 권한 seed_auth.json 없음. 기본 역할 ADMIN, USER(g4_auth.js seedRules 업무 메뉴 역할)';
  if (fs.existsSync(seedAuth)) {
    const sa = readJson(seedAuth);
    const roles = (sa.roles || []).map(x => x.ROLE_CD).filter(Boolean);
    if (roles.length) { authGroups = roles; authFrom = 'vibe/gen/auth/seed_auth.json roles'; book.add(seedAuth, '메뉴 설계'); }
  }
  const defs = tableDefs(model, project, design);
  const apiRows = G2.readCsv(gen('api.csv')).map(x => ({ screen: x['화면ID'], api: x['API'], method: x['방식'], proc: x['SP 또는 SQL 이름'] }));
  const all = { screens: [], controls: [], grid_columns: [], actions: [], validations: [], rules: [] };
  const useBy = new Map(); const usedTables = [];
  const noPattern = [];
  scopeRows.forEach((s, i) => {
    const id = String(s['화면ID'] || '').trim(); if (!id) return;
    const pr = packRows.find(x => x.screen_key === id) || {};
    const scr = { id, name: s['이름'] || pr.screen_name || id, module: s['모듈'] || pr.module_id || '', moduleName: pr.module_name || '', pattern: s['패턴'] || pr.pattern || '' };
    const ents = String(pr.entities || '').split(';').map(x => x.trim()).filter(Boolean);
    const tables = ents.map(e => defs.get(e)).filter(Boolean);
    for (const t of tables) { if (!useBy.has(t.name)) { useBy.set(t.name, []); usedTables.push(t); } useBy.get(t.name).push(id); }
    const pattern = readPattern(packDir, scr.pattern);
    if (pattern && !src.patterns.has(scr.pattern)) src.patterns.set(scr.pattern, book.add(pattern.file, '화면 설계서'));
    if (!pattern) noPattern.push(`${id}(${scr.pattern})`);
    const part = screenRows({ grade, tables, pattern, api: apiRows.filter(x => x.screen === id), src, authGroups, transitions, validations }, scr, i + 1);
    for (const k of Object.keys(all)) all[k].push(...part[k]);
  });
  const types = (G4.DIALECTS[design.dialect] || G4.DIALECTS.oracle19c).types;
  const files = {
    'screens.csv': all.screens, 'controls.csv': all.controls, 'grid_columns.csv': all.grid_columns, 'actions.csv': all.actions,
    'validations.csv': all.validations, 'data.csv': dataRows(usedTables, useBy, types, src.db), 'rules.csv': all.rules, 'sources.csv': book.rows,
  };
  fs.mkdirSync(specAbs, { recursive: true });
  for (const f of FILES) fs.writeFileSync(path.join(specAbs, f), toCsv(columnsOf(contract, f), files[f]), 'utf8');
  const c = checkPack(specAbs, contract, scopeIds);
  return write(Object.assign(base, summary(c), {
    ok: c.gate, gate: c.gate, mode: 'build', grade, dialect: design.dialect, scopeFrom, authFrom, screenCount: scopeIds.length, noPattern,
    // G5 에서 DB 칸으로 풀리지 않은 조회 조건 = controls.csv 초안 행으로 들어감. 확정 4 때 사람이 정함
    g5Unbound: (contractG5.unbound || []).map(u => `${u.screen}.${u.cond}`),
    status: c.gate ? 'pending' : 'blocked', confirmed: false,
    statusText: c.gate ? `확정 대기: ${APPROVAL.plan}` : `형식 검사 실패: ${failText(c)}`,
  }));
}

function summary(c) {
  return { rowCount: c.rowCount, missingCols: c.missingCols, emptyCells: c.emptyCells, badValues: c.badValues, badSource: c.badSource, dupKeys: c.dupKeys, openNoRaw: c.openNoRaw, noSource: c.noSource, noFile: c.noFile, noScreen: c.noScreen };
}
function failText(c) {
  return `열 누락 ${c.missingCols.length}건, 필수 칸 빈 값 ${c.emptyCells.length}건, 허용 값 밖 ${c.badValues.length}건, 없는 원천 ${c.badSource.length}건, 키 중복 ${c.dupKeys.length}건, 미해결 원문 없음 ${c.openNoRaw.length}건, 파일 없음 ${c.noFile.length}개, 원장에 없는 화면 ${c.noScreen.length}개`;
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (cnd, n) => { if (cnd) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const C = loadContract();
  ok(FILES.every(f => C.files[f]) && Object.keys(C.files).length === 8, 'S1 계약 specpack_v1 파일 8종 = FILES');
  ok(columnsOf(C, 'sources.csv').join() === 'source_id,file,page,section,doc_kind,sha256,row_status,raw' && columnsOf(C, 'screens.csv').slice(-3).join() === 'row_status,source_id,raw', 'S2 열 순서 = 계약 열 + 공통 열(sources.csv 는 source_id 한 번)');
  const src = { patterns: new Map([['query_grid', 'SRC002']]), scope: 'SRC001', db: 'SRC003', api: 'SRC004', transitions: 'SRC005', validations: 'SRC006' };
  const tables = [{ name: 'WORK_ORDER', label: '작업지시', pk: ['COMPANY_CD', 'WO_NO'], fks: [{ cols: ['COMPANY_CD', 'ITEM_CD'], refTable: 'ITEM', refCols: ['COMPANY_CD', 'ITEM_CD'] }], cols: [
    { id: 'COMPANY_CD', name: '회사 코드', type: 'code', notNull: true }, { id: 'WO_NO', name: '작업지시 번호', type: 'code', notNull: true }, { id: 'ITEM_CD', name: '품목 코드', type: 'ref', notNull: true },
    { id: 'WO_QTY', name: '지시 수량', type: 'qty', notNull: true }, { id: 'WO_STATUS', name: '상태', type: 'code', notNull: true }, { id: 'REG_ID', name: '등록자', type: 'code', notNull: true }, { id: 'X_NEW', unknown: true }] }];
  const pattern = { file: 'q.json', json: { label: '조회 그리드', areas: [{ id: 'cond', kind: 'cond' }, { id: 'main', kind: 'grid' }], conditions: [{ id: 'PLANT_CD', type: 'code', required: 'Y', min_grade: 'M' }, { id: 'ITEM_CD', label: '품목', type: 'ref', required: 'Y', min_grade: 'S' }], actions: [{ id: 'search', label: '조회', min_grade: 'S' }, { id: 'save', label: '저장', min_grade: 'S' }, { id: 'excel_down', label: '엑셀', min_grade: 'M' }], grid: { edit: '행 편집' } } };
  const api = [{ screen: 'WO_LIST', api: '/api/wo/wo-list/search', method: 'GET', proc: 'PKG_WO.WO_LIST_SEL' }, { screen: 'WO_LIST', api: '/api/wo/wo-list/save', method: 'POST', proc: 'PKG_WO.WO_LIST_SAV' }];
  const tr = [{ entity_id: 'WORK_ORDER', status_field: 'WO_STATUS', from_status: '', to_status: '대기', action: '지시 등록', role: '생산 관리자', min_grade: 'S' }, { entity_id: 'WORK_ORDER', status_field: 'WO_STATUS', from_status: '확정', to_status: '대기', action: '취소', role: '생산 관리자', min_grade: 'L' }];
  const va = [{ entity_id: 'WORK_ORDER', field: 'WO_QTY', check: 'WO_QTY > 0', message: '지시 수량은 0보다 커야 합니다.', min_grade: 'S' }];
  const r = screenRows({ grade: 'S', tables, pattern, api, src, authGroups: ['ADMIN', 'USER'], transitions: tr, validations: va }, { id: 'WO_LIST', name: '작업지시 조회', module: 'WO', moduleName: '작업지시', pattern: 'query_grid' }, 1);
  ok(r.controls.map(x => x.name).join() === 'ITEM_CD,search,save' && r.controls[0].type === '팝업 선택', 'S3 S 등급 = 공장 조건, 엑셀 버튼 없음. 품목 = 팝업 선택');
  ok(r.actions.find(x => x.target === 'search').endpoint === 'GET /api/wo/wo-list/search' && r.actions.find(x => x.target === 'save').kind === '저장', 'S4 조회 버튼 endpoint = api.csv 조회 API, 저장 kind 저장');
  const gc = r.grid_columns;
  ok(gc.find(x => x.column === 'COMPANY_CD').visible === 'N' && gc.find(x => x.column === 'WO_NO').editable === 'N' && gc.find(x => x.column === 'WO_QTY').editable === 'Y' && gc.find(x => x.column === 'WO_QTY').sum === 'Y', 'S5 조직 칸 숨김, 키 칸 편집 안 함, 수량 칸 편집, 합계');
  ok(gc.find(x => x.column === 'X_NEW').row_status === OPEN && /칸 정의 없음/.test(gc.find(x => x.column === 'X_NEW').raw), 'S6 DB 설계에 정의 없는 칸 = 미해결 + raw');
  ok(r.validations.some(x => x.scope === '조회' && x.target === 'ITEM_CD') && r.validations.some(x => x.scope === '저장' && x.target === 'main.WO_QTY' && x.cond_kind === '필수') && r.validations.some(x => x.cond === 'WO_QTY > 0' && x.cond_kind === '범위'), 'S7 검증 = 조회 필수 조건, 저장 NOT NULL, 팩 규칙');
  ok(r.rules.length === 1 && r.rules[0].rule_kind === '권한' && r.rules[0].auth_group === '생산 관리자', 'S8 상태 전이 S 등급 1건(L 취소 뺌) = 권한 규칙');
  const d = dataRows(tables, new Map([['WORK_ORDER', ['WO_LIST']]]), G4.DIALECTS.oracle19c.types, 'SRC003');
  ok(d.find(x => x.column === 'ITEM_CD').fk === 'ITEM.ITEM_CD' && d.find(x => x.column === 'WO_NO').pk === '2' && d.find(x => x.column === 'WO_QTY').data_type === 'NUMBER(18,4)', 'S9 data.csv FK, PK 순서, 방언 형식');
  const book = [{ source_id: 'SRC001', file: 'scope.csv', doc_kind: '메뉴 설계', row_status: DRAFT }, { source_id: 'SRC002', file: 'q.json', doc_kind: '화면 설계서', row_status: DRAFT }, { source_id: 'SRC003', file: 'db.json', doc_kind: 'DB 설계', row_status: DRAFT }, { source_id: 'SRC004', file: 'api.csv', doc_kind: 'API 설계', row_status: DRAFT }, { source_id: 'SRC005', file: 't.csv', doc_kind: '업무 규칙', row_status: DRAFT }, { source_id: 'SRC006', file: 'v.csv', doc_kind: '업무 규칙', row_status: DRAFT }];
  const pack = { 'screens.csv': r.screens, 'controls.csv': r.controls, 'grid_columns.csv': r.grid_columns, 'actions.csv': r.actions, 'validations.csv': r.validations, 'data.csv': d, 'rules.csv': r.rules, 'sources.csv': book };
  const c1 = checkPack(pack, C, ['WO_LIST']);
  ok(c1.gate, `S10 표본 원장 형식 검사 통과 ${c1.gate ? '' : failText(c1)}`);
  const bad = Object.assign({}, pack, { 'screens.csv': [Object.assign({}, r.screens[0], { kind: '신규', auth_groups: '' })], 'controls.csv': r.controls.concat([Object.assign({}, r.controls[0], { source_id: 'SRC999' })]) });
  const c2 = checkPack(bad, C, ['WO_LIST', 'WO_EDIT']);
  ok(!c2.gate && c2.badValues.some(x => x.col === 'kind') && c2.emptyCells.some(x => x.col === 'auth_groups') && c2.badSource.length === 1 && c2.dupKeys.length === 1 && c2.noScreen.join() === 'WO_EDIT', 'S11 허용 값 밖, 필수 빈 값, 없는 원천, 키 중복, 원장에 없는 화면 = 실패');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const root = args.find(x => !x.startsWith('--'));
  if (!root) { console.error('사용: node g6_spec.js <프로젝트 루트> [--check] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { check: args.includes('--check') });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else if (res.status === 'blocked' && !res.rowCount) console.log(`G6 막힘 · ${res.statusText}`);
    else {
      console.log(`G6 게이트 ${res.gate ? '통과' : '실패'} · ${res.mode} · 화면 ${res.screenCount}개 · ${FILES.map(f => `${f.replace('.csv', '')} ${res.rowCount[f] == null ? '-' : res.rowCount[f]}`).join(' · ')} · 원천 없는 행 ${res.noSource.length}건 · ${res.statusText}`);
      for (const m of res.missingCols.slice(0, 10)) console.log(`  열 누락 ${m.file} ${m.col}`);
      for (const m of res.emptyCells.slice(0, 10)) console.log(`  필수 칸 빈 값 ${m.file} ${m.line}줄 ${m.col}`);
      console.log(`출력 ${res.specDir}/, ${OUT_JSON}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { APPROVAL, FILES, CONTRACT_FILE, loadContract, columnsOf, toCsv, tableDefs, screenRows, dataRows, checkPack, run, selftest };
