// G5 API 계약 생성기(개선안 20261208230523_SELF_2, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G5 행 '화면별 조회·저장 API, SP 목록 · (G6 와 같이) · 계약과 DB 칸 대조'
//   입력 = <루트>/vibe/gen/model.json(G3 게이트 통과, 팩 경로, 등급) + <루트>/vibe/gen/db/db_design.json(G4 게이트 통과, 표·칸)
//          + G2 범위(<루트>/vibe/gen/scope.csv, 없으면 G2 규칙으로 계산) + 팩 modules.csv entities 칸 + 팩 ui_patterns/<패턴>.json
//   화면 표 = modules.csv entities 칸 순서(';' 구분). 첫 표 = 머리 표, 나머지 = 하위 표
//   API 행 = 조회(search, GET) 입력 = 패턴 조회 조건 중 DB 칸으로 풀린 것, 출력 = 머리 표 칸
//          + 하위 표마다 하위 조회(GET) 입력 = 머리 표 키 중 하위 표에 있는 칸, 출력 = 하위 표 칸
//          + 저장(save, POST) 입력 = 화면 표 칸(identity, 감사 칸 뺌)
//          + 그 밖의 DB 버튼(confirm, cancel, move 등, POST) 입력 = 머리 표 키
//          화면 안에서 끝나는 버튼(엑셀, 행 추가·삭제, 출력, 확대 등)은 API 행을 만들지 않음
//   조회 조건 → DB 칸: 같은 이름 칸이 화면 표에 있으면 그 칸. 기간 조건(FROM_TO_DT, PLAN_FROM_TO)은 머리 표 첫 필수 일자 칸, 없으면 REG_DT
//          풀리지 않은 조건은 unbound 목록으로 남기고(G6 화면 설계에서 확정) 게이트에 넣지 않음
//   칸 표기 = '표.칸' 를 ';' 로 이음. 조회 조건이면 '표.칸:조건ID'
//   출력 = <루트>/vibe/gen/api.csv(화면ID, API, 방식, 입력 칸, 출력 칸, SP 또는 SQL 이름) + <루트>/vibe/gen/api_contract.json
//   게이트 = api.csv 칸 중 DDL(db_design.json tables) 에 없는 칸 0 + 표 없는 화면 0 + API 행 없는 화면 0
//   --check = 사람이 고친 api.csv 를 다시 읽어 DDL 과 대조(G6 와 같이 확정)
//   종료 코드 0 = 게이트 통과 · 1 = G3, G4 미통과·없음, 게이트 실패 · 2 = 오류
//   사용: node g5_api.js <프로젝트 루트> [--check] [--json] · node g5_api.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');
const G2 = require('./g2_scope.js');
const P = require('./profile.js');

const APPROVAL = { name: 'API 계약 확정', plan: '3.9.6 G5 (G6 와 같이 확정 4)' };
const OUT_CSV = 'vibe/gen/api.csv';
const OUT_JSON = 'vibe/gen/api_contract.json';
const COLS = ['화면ID', 'API', '방식', '입력 칸', '출력 칸', 'SP 또는 SQL 이름'];
const AUDIT_IDS = ['REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT'];
// 화면 안에서 끝나는 버튼(API 없음). 엑셀 업로드는 저장 API 를 씀
const NO_API = new Set(['add', 'delete', 'new', 'detail_add', 'detail_delete', 'excel_down', 'excel_up', 'label_print', 'print', 'preview', 'pdf', 'zoom', 'auto', 'fullscreen']);
const READ_ACTIONS = new Set(['search', 'compare']);
const RANGE_CONDS = new Set(['FROM_TO_DT', 'PLAN_FROM_TO']);
const rank = g => P.GRADES.indexOf(String(g || 'S').trim().toUpperCase());
const csvCell = s => { const t = String(s == null ? '' : s); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const kebab = s => String(s).toLowerCase().replace(/_/g, '-');

function procName(dialect, module, screen, act) {
  const a = String(act).toUpperCase();
  return dialect === 'mssql' ? `USP_${screen}_${a}` : `PKG_${String(module).toUpperCase()}.${screen}_${a}`;
}

function readPattern(packDir, key) {
  const f = path.join(packDir, 'ui_patterns', `${key}.json`);
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
}

// 조회 조건 1개 → '표.칸:조건ID' 또는 null
function bindCond(cond, tables) {
  const head = tables[0];
  for (const t of tables) if (t.cols.includes(cond.id)) return `${t.name}.${cond.id}:${cond.id}`;
  if (RANGE_CONDS.has(cond.id) && head) {
    const d = (head.dateCols || []).find(c => !AUDIT_IDS.includes(c)) || (head.cols.includes('REG_DT') ? 'REG_DT' : null);
    if (d) return `${head.name}.${d}:${cond.id}`;
  }
  return null;
}

// 화면 1개 계약 행 만들기. tables = [{ name, cols, pk, dateCols, identity }]
function screenApis(scr, tables, pattern, grade, dialect) {
  const rows = []; const unbound = [];
  const head = tables[0];
  const base = `/api/${kebab(scr.module)}/${kebab(scr.id)}`;
  const conds = ((pattern && pattern.conditions) || []).filter(c => rank(c.min_grade) <= rank(grade));
  const acts = pattern && pattern.actions ? pattern.actions.filter(a => rank(a.min_grade) <= rank(grade)).map(a => a.id) : ['search', 'save'];
  const ref = (t, c) => `${t.name}.${c}`;
  if (acts.includes('search')) {
    const inp = [];
    for (const c of conds) { const b = bindCond(c, tables); if (b) inp.push(b); else unbound.push({ screen: scr.id, cond: c.id, label: c.label || '', required: c.required === 'Y', why: '화면 표에 같은 칸 없음. G6 화면 설계에서 확정' }); }
    rows.push({ screen: scr.id, api: `${base}/search`, method: 'GET', input: inp, output: head.cols.map(c => ref(head, c)), proc: procName(dialect, scr.module, scr.id, 'SEL') });
  }
  for (const sub of tables.slice(1)) {
    const keys = head.pk.filter(c => sub.cols.includes(c)).map(c => ref(sub, c));
    rows.push({ screen: scr.id, api: `${base}/${kebab(sub.name)}`, method: 'GET', input: keys, output: sub.cols.map(c => ref(sub, c)), proc: procName(dialect, scr.module, scr.id, `SEL_${sub.name}`) });
  }
  if (acts.includes('save') || acts.includes('excel_up')) {
    const inp = [];
    for (const t of tables) for (const c of t.cols) if (!AUDIT_IDS.includes(c) && !(t.identity || []).includes(c)) inp.push(ref(t, c));
    rows.push({ screen: scr.id, api: `${base}/save`, method: 'POST', input: inp, output: [], proc: procName(dialect, scr.module, scr.id, 'SAV') });
  }
  for (const a of acts) {
    if (a === 'search' || a === 'save' || NO_API.has(a)) continue;
    rows.push({ screen: scr.id, api: `${base}/${kebab(a)}`, method: READ_ACTIONS.has(a) ? 'GET' : 'POST', input: head.pk.map(c => ref(head, c)), output: [], proc: procName(dialect, scr.module, scr.id, a) });
  }
  return { rows, unbound };
}

// 계약 칸과 DDL 대조. tables = Map(표 이름 → Set(칸))
function check(rows, tableMap, scopeIds) {
  const missing = [];
  for (const r of rows) {
    for (const [side, list] of [['입력', r.input], ['출력', r.output]]) {
      for (const tok of list) {
        const refTxt = String(tok).split(':')[0];
        const dot = refTxt.indexOf('.');
        if (dot < 1) { missing.push({ screen: r.screen, api: r.api, side, ref: tok, why: '표 이름 없음(표.칸 형식 아님)' }); continue; }
        const t = refTxt.slice(0, dot); const c = refTxt.slice(dot + 1);
        if (!tableMap.has(t)) missing.push({ screen: r.screen, api: r.api, side, ref: tok, why: `DDL 에 표 ${t} 없음` });
        else if (!tableMap.get(t).has(c)) missing.push({ screen: r.screen, api: r.api, side, ref: tok, why: `DDL 표 ${t} 에 칸 ${c} 없음` });
      }
    }
  }
  const have = new Set(rows.map(r => r.screen));
  const noApi = (scopeIds || []).filter(id => !have.has(id));
  return { missing, noApi };
}

function toCsv(rows) {
  const lines = [COLS.join(',')].concat(rows.map(r => [r.screen, r.api, r.method, r.input.join(';'), r.output.join(';'), r.proc].map(csvCell).join(',')));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

function fromCsv(file) {
  return G2.readCsv(file).map(o => ({
    screen: o['화면ID'], api: o['API'], method: o['방식'],
    input: String(o['입력 칸'] || '').split(';').map(s => s.trim()).filter(Boolean),
    output: String(o['출력 칸'] || '').split(';').map(s => s.trim()).filter(Boolean),
    proc: o['SP 또는 SQL 이름'],
  }));
}

// db_design.json tables → 표 정보. 일자 칸, identity 칸은 01_tables.sql 을 읽지 않고 칸 이름 규칙으로 정함(_DATE, _DT 끝 = 일자)
function designTables(design) {
  return (design.tables || []).map(t => ({
    name: t.name, kind: t.kind, cols: t.cols || [], pk: t.pk || [],
    dateCols: (t.cols || []).filter(c => /(_DATE|_DT)$/.test(c)),
    // G4 대리 키 = <표>_ID identity(g4_db.js entityTable)
    identity: t.kind === 'entity' && (t.pk || []).includes(`${t.name}_ID`) ? [`${t.name}_ID`] : [],
  }));
}

function build(scopeRows, packRows, packDir, design, grade) {
  const tinfo = designTables(design);
  const byName = new Map(tinfo.map(t => [t.name, t]));
  const rows = []; const unbound = []; const noTable = []; const screens = [];
  for (const s of scopeRows) {
    const id = String(s['화면ID'] || '').trim(); if (!id) continue;
    const pr = packRows.find(r => r.screen_key === id);
    const ents = pr ? String(pr.entities || '').split(';').map(x => x.trim()).filter(Boolean) : [];
    const tables = ents.map(e => byName.get(e)).filter(Boolean);
    const lost = ents.filter(e => !byName.has(e));
    const scr = { id, module: s['모듈'] || (pr && pr.module_id) || '', pattern: s['패턴'] || (pr && pr.pattern) || '' };
    screens.push({ id, module: scr.module, pattern: scr.pattern, tables: tables.map(t => t.name) });
    if (lost.length) noTable.push({ screen: id, entities: lost, why: `DDL 에 표 없음(${lost.join(', ')})` });
    if (!tables.length) continue;
    const pat = readPattern(packDir, scr.pattern);
    const r = screenApis(scr, tables, pat, grade, design.dialect);
    if (!pat) unbound.push({ screen: id, cond: '', label: '', required: false, why: `패턴 ${scr.pattern} ui_patterns 없음. 조회, 저장만 만듦` });
    rows.push(...r.rows); unbound.push(...r.unbound);
  }
  return { rows, unbound, noTable, screens };
}

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const at = o.at || new Date().toISOString();
  const base = { step: 'G5', id: project.id || '', at, approvalPoint: APPROVAL, files: [OUT_CSV, OUT_JSON] };
  const outJson = path.join(r, OUT_JSON);
  const write = obj => { fs.mkdirSync(path.dirname(outJson), { recursive: true }); fs.writeFileSync(outJson, JSON.stringify(obj, null, 2) + '\n', 'utf8'); return obj; };
  const blocked = why => write(Object.assign(base, { ok: false, gate: false, status: 'blocked', statusText: why }));
  const modelAbs = path.join(r, 'vibe', 'gen', 'model.json');
  const dbAbs = path.join(r, 'vibe', 'gen', 'db', 'db_design.json');
  if (!fs.existsSync(modelAbs)) return blocked('G3 model.json 없음. g3_model.js 먼저 실행');
  const model = readJson(modelAbs);
  if (model.gate !== true) return blocked(`G3 게이트 미통과(고아 엔터티 ${(model.orphans || []).join(', ')})`);
  if (!fs.existsSync(dbAbs)) return blocked('G4 db_design.json 없음. g4_db.js 먼저 실행');
  const design = readJson(dbAbs);
  if (design.gate !== true) return blocked(`G4 게이트 미통과(${design.statusText || design.status || ''})`);
  const tableMap = new Map((design.tables || []).map(t => [t.name, new Set(t.cols || [])]));
  const packDir = model.pack ? path.resolve(r, model.pack) : null;
  if (!packDir || !fs.existsSync(path.join(packDir, 'modules.csv'))) return blocked(`도메인 팩 modules.csv 없음(${model.pack || '경로 없음'})`);
  const packRows = G2.readCsv(path.join(packDir, 'modules.csv'));
  const scopeCsv = path.join(r, 'vibe', 'gen', 'scope.csv');
  let scopeRows; let scopeFrom;
  if (fs.existsSync(scopeCsv)) { scopeRows = G2.readCsv(scopeCsv); scopeFrom = 'vibe/gen/scope.csv'; }
  else { scopeRows = G2.build(G1.collect(project), { key: model.domain, dir: packDir, rows: packRows }, { screensAdd: g.screensAdd, screensExclude: g.screensExclude }).rows; scopeFrom = 'G2 규칙 계산(scope.csv 없음)'; }
  const scopeIds = scopeRows.map(x => String(x['화면ID'] || '').trim()).filter(Boolean);
  const grade = model.grade || design.grade || 'S';
  let rows; let unbound = []; let noTable = []; let screens = []; let mode = 'build';
  const csvAbs = path.join(r, OUT_CSV);
  if (o.check) {
    if (!fs.existsSync(csvAbs)) throw new Error(`api.csv 없음: ${csvAbs}`);
    rows = fromCsv(csvAbs); mode = 'check';
    const prev = fs.existsSync(outJson) ? readJson(outJson) : {};
    unbound = prev.unbound || []; noTable = prev.noTable || []; screens = prev.screens || [];
  } else {
    const b = build(scopeRows, packRows, packDir, design, grade);
    rows = b.rows; unbound = b.unbound; noTable = b.noTable; screens = b.screens;
    fs.mkdirSync(path.dirname(csvAbs), { recursive: true });
    fs.writeFileSync(csvAbs, toCsv(rows), 'utf8');
  }
  const c = check(rows, tableMap, scopeIds);
  const gate = !c.missing.length && !noTable.length && !c.noApi.length;
  const procs = Array.from(new Set(rows.map(x => x.proc).filter(Boolean)));
  return write(Object.assign(base, {
    ok: gate, gate, mode, dialect: design.dialect, grade, scopeFrom,
    screenCount: scopeIds.length, apiCount: rows.length, procCount: procs.length, procs,
    missing: c.missing, noApi: c.noApi, noTable, unbound, screens,
    status: gate ? 'pending' : 'blocked', confirmed: false,
    statusText: gate ? `확정 대기: ${APPROVAL.plan}` : `게이트 실패: DDL 에 없는 칸 ${c.missing.length}건, 표 없는 화면 ${noTable.length}개, API 없는 화면 ${c.noApi.length}개`,
  }));
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (cnd, n) => { if (cnd) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const design = { dialect: 'oracle19c', tables: [
    { name: 'ITEM', kind: 'entity', pk: ['COMPANY_CD', 'ITEM_CD'], cols: ['COMPANY_CD', 'ITEM_CD', 'ITEM_NM', 'USE_YN', 'REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT'] },
    { name: 'WORK_ORDER', kind: 'entity', pk: ['COMPANY_CD', 'WO_NO'], cols: ['COMPANY_CD', 'WO_NO', 'ITEM_CD', 'WO_QTY', 'WO_DATE', 'WO_STATUS', 'REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT'] },
  ] };
  const pat = { conditions: [{ id: 'FROM_TO_DT', min_grade: 'S' }, { id: 'ITEM_CD', min_grade: 'S' }, { id: 'PLANT_CD', min_grade: 'M' }, { id: 'YM', min_grade: 'S' }], actions: [{ id: 'search' }, { id: 'save' }, { id: 'confirm' }, { id: 'excel_down' }] };
  const t = designTables(design);
  const r = screenApis({ id: 'WO_EDIT', module: 'WO' }, [t[1], t[0]], pat, 'S', 'oracle19c');
  const search = r.rows.find(x => x.api.endsWith('/search'));
  ok(search && search.input.join() === 'WORK_ORDER.WO_DATE:FROM_TO_DT,WORK_ORDER.ITEM_CD:ITEM_CD', 'S1 기간 조건 = 첫 일자 칸 WO_DATE, 품목 조건 = ITEM_CD, S 등급 공장 조건 없음');
  ok(r.unbound.length === 1 && r.unbound[0].cond === 'YM', 'S2 DB 칸 없는 조건 YM = unbound');
  ok(r.rows.map(x => x.api.split('/').pop()).join() === 'search,item,save,confirm' && !r.rows.some(x => /excel/.test(x.api)), 'S3 API = 조회, 하위 조회, 저장, 확정(엑셀 버튼 API 없음)');
  ok(r.rows.find(x => x.api.endsWith('/save')).input.every(x => !/\.(REG|UPD)_/.test(x)) && search.proc === 'PKG_WO.WO_EDIT_SEL', 'S4 저장 입력에 감사 칸 없음, SP 이름 PKG_WO.WO_EDIT_SEL');
  const tm = new Map(design.tables.map(x => [x.name, new Set(x.cols)]));
  ok(check(r.rows, tm, ['WO_EDIT']).missing.length === 0, 'S5 생성 계약 = DDL 에 없는 칸 0');
  const bad = r.rows.map(x => Object.assign({}, x, { input: x.input.slice() }));
  bad[0].input.push('WORK_ORDER.NO_SUCH_COL'); bad[0].output = bad[0].output.concat(['NO_TABLE.X']);
  const c = check(bad, tm, ['WO_EDIT', 'WO_LIST']);
  ok(c.missing.length === 2 && c.missing[0].ref === 'WORK_ORDER.NO_SUCH_COL' && /NO_TABLE 없음/.test(c.missing[1].why) && c.noApi.join() === 'WO_LIST', 'S6 없는 칸, 없는 표, API 없는 화면 = 대조 실패');
  ok(procName('mssql', 'WO', 'WO_EDIT', 'SAV') === 'USP_WO_EDIT_SAV', 'S7 mssql SP 이름 USP_<화면>_<동작>');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const root = args.find(x => !x.startsWith('--'));
  if (!root) { console.error('사용: node g5_api.js <프로젝트 루트> [--check] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { check: args.includes('--check') });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else if (res.status === 'blocked' && res.apiCount == null) console.log(`G5 막힘 · ${res.statusText}`);
    else {
      console.log(`G5 게이트 ${res.gate ? '통과' : '실패'} · ${res.mode} · 화면 ${res.screenCount}개 · API ${res.apiCount}개 · SP ${res.procCount}개 · DDL 에 없는 칸 ${res.missing.length}건 · 표 없는 화면 ${res.noTable.length}개 · API 없는 화면 ${res.noApi.length}개 · DB 칸 없는 조회 조건 ${res.unbound.length}건 · ${res.statusText}`);
      for (const m of res.missing.slice(0, 20)) console.log(`  없는 칸 ${m.screen} ${m.api} ${m.side} ${m.ref} · ${m.why}`);
      console.log(`출력 ${OUT_CSV}, ${OUT_JSON}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { APPROVAL, COLS, NO_API, procName, bindCond, screenApis, designTables, check, toCsv, fromCsv, build, run, selftest };
