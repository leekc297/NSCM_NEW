// G4 권한·결재 객체 생성기(개선안 20261208230521_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.4 권한, 결재, 이력·감사 행(256~258줄), 완료 조건 '권한 차이가 3.9.4 표와 맞음'(506줄)
//   표 목록 원천 = tools/catalog/scale_profiles.json items[key=auth|approval].gen 블록(inherits 는 하위 등급 표 포함). 칸 정의는 TABLE_DEFS
//     권한 auth      S TB_ROLE, TB_ROLE_MENU, TB_USER_ROLE · M + TB_ROLE_BUTTON · L + TB_ROLE_DATA_SCOPE(SCOPE_TYPE, SCOPE_VALUE) · E + TB_SOD_RULE, TB_AUTH_DELEGATE, TB_APPR_LINE_ROLE
//     결재 approval  S 없음 · M 업무 헤더 승인 칸 3개(APPR_STAT, APPR_USER_ID, APPR_DTTM) · L TB_APPR_DOC, TB_APPR_LINE(단계 STEP_NO), TB_APPR_HIST + 헤더 APPR_DOC_ID · E + TB_APPR_TEMPLATE, TB_APPR_RULE, TB_APPR_IF
//     이력·감사 audit 감사 로그, 개인정보 접근 기록, 보존 정책 표는 g4_db.js(SYS_AUDIT_LOG, SYS_PRIV_ACCESS_LOG, SYS_RETENTION_POLICY)가 만듦. 여기서는 만들지 않고 auth_design.json auditFrom 에 적음
//   조직 칸 = g4_db.js ORG_COLS[조직 키 등급]에서 사업장(PLANT_CD) 뺀 칸. 역할·결재 문서는 회사 단위, 사업장은 데이터 범위(TB_ROLE_DATA_SCOPE)로 나눔
//   시드 규칙 = 역할(ADMIN, USER, M 이상 VIEWER, 결재 M 이상 APPROVER), 메뉴 권한(G2 scope.csv 화면 + 관리 메뉴), M 이상 버튼 권한, L 이상 데이터 범위, 결재선. 사용자 배정과 사업장 값은 사람 확정
//   입력 = <루트>/vibe/project.json + <루트>/vibe/gen/db/db_design.json(G4 DB 게이트 통과) + <루트>/vibe/gen/scope.csv(있으면 메뉴 목록)
//   출력 = <루트>/vibe/gen/auth/10_auth.sql, 11_approval.sql, 12_header_approval.sql, 13_constraints_indexes.sql, auth_design.json, seed_auth.json
//   게이트 = 프로필 표 목록과 생성 표 목록 같음 + 명명, NOT NULL, FK 검사 0건(g4_db.js check) + 정의 없는 표·칸 0건 + 출력 DDL 정적 검사 0건(ddl_check.js 5종, vibe/gen/db 의 00~03 .sql 과 합쳐 검사, checks.ddlStatic · 개선안 20261209020456_SELF)
//   종료 코드 0 = 게이트 통과 · 1 = G4 DB 설계 없음·미통과, 게이트 실패 · 2 = 오류
//   사용: node g4_auth.js <프로젝트 루트> [--db oracle19c|mssql] [--json] · node g4_auth.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');
const G4 = require('./g4_db.js');
const P = require('./profile.js');

const APPROVAL = { name: 'DB 설계 확정(권한·결재)', plan: '3.9.6 확정 3' };
const OUT_DIR = 'vibe/gen/auth';
const CATALOG = path.join(__dirname, '..', '..', 'catalog', 'scale_profiles.json');
const rank = g => P.GRADES.indexOf(String(g || '').trim().toUpperCase());
const atLeast = (g, min) => rank(g) >= rank(min);
const col = (id, name, type, notNull, extra) => Object.assign({ id, name, type, notNull: !!notNull }, extra || {});
const audit = () => G4.AUDIT_COLS.map(c => Object.assign({}, c));
const ORG_NAME = { TENANT_ID: '테넌트 ID', GROUP_CD: '그룹 코드', COMPANY_CD: '회사 코드', PLANT_CD: '사업장 코드' };
const authOrg = grade => G4.ORG_COLS[grade].filter(c => c !== 'PLANT_CD');

// 표 정의(o = 조직 칸 id 목록). 표 이름은 scale_profiles.json gen 블록 이름
const TABLE_DEFS = {
  TB_ROLE: o => ({ label: '역할', item: 'auth', cols: [col('ROLE_CD', '역할 코드', 'code', true), col('ROLE_NM', '역할 이름', 'text', true), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['ROLE_CD']), fks: [] }),
  TB_ROLE_MENU: o => ({ label: '역할 메뉴 권한', item: 'auth', cols: [col('ROLE_CD', '역할 코드', 'code', true), col('MENU_ID', '메뉴 ID', 'code', true), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['ROLE_CD', 'MENU_ID']), fks: [{ cols: o.concat(['ROLE_CD']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }] }),
  TB_USER_ROLE: o => ({ label: '사용자 역할', item: 'auth', cols: [col('USER_ID', '사용자 ID', 'code', true), col('ROLE_CD', '역할 코드', 'code', true)], pk: o.concat(['USER_ID', 'ROLE_CD']), fks: [{ cols: o.concat(['ROLE_CD']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }] }),
  TB_ROLE_BUTTON: o => ({ label: '역할 버튼 권한', item: 'auth', cols: [col('ROLE_CD', '역할 코드', 'code', true), col('MENU_ID', '메뉴 ID', 'code', true), col('BTN_CD', '버튼 코드', 'code', true), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['ROLE_CD', 'MENU_ID', 'BTN_CD']), fks: [{ cols: o.concat(['ROLE_CD', 'MENU_ID']), refTable: 'TB_ROLE_MENU', refCols: o.concat(['ROLE_CD', 'MENU_ID']) }] }),
  TB_ROLE_DATA_SCOPE: o => ({ label: '역할 데이터 범위', item: 'auth', cols: [col('ROLE_CD', '역할 코드', 'code', true), col('SCOPE_TYPE', '범위 구분', 'code', true), col('SCOPE_VALUE', '범위 값', 'code', true)], pk: o.concat(['ROLE_CD', 'SCOPE_TYPE', 'SCOPE_VALUE']), fks: [{ cols: o.concat(['ROLE_CD']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }] }),
  TB_SOD_RULE: o => ({ label: '직무 분리 규칙', item: 'auth', cols: [col('SOD_CD', '직무 분리 코드', 'code', true), col('ROLE_CD_A', '역할 A', 'code', true), col('ROLE_CD_B', '역할 B', 'code', true), col('RULE_DESC', '규칙 설명', 'text', false), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['SOD_CD']), fks: [{ cols: o.concat(['ROLE_CD_A']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }, { cols: o.concat(['ROLE_CD_B']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }] }),
  TB_AUTH_DELEGATE: o => ({ label: '권한 위임', item: 'auth', cols: [col('DLG_SEQ', '위임 순번', 'id', true, { identity: true }), col('FROM_USER_ID', '위임자', 'code', true), col('TO_USER_ID', '수임자', 'code', true), col('ROLE_CD', '역할 코드', 'code', true), col('START_DATE', '시작 일자', 'date', true), col('END_DATE', '종료 일자', 'date', true)], pk: o.concat(['DLG_SEQ']), fks: [{ cols: o.concat(['ROLE_CD']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }], indexes: [{ cols: ['TO_USER_ID', 'END_DATE'], why: '수임자 유효 위임 조회' }] }),
  TB_APPR_LINE_ROLE: o => ({ label: '결재선 역할', item: 'auth', cols: [col('LINE_CD', '결재선 코드', 'code', true), col('STEP_NO', '결재 단계', 'number', true), col('ROLE_CD', '역할 코드', 'code', true)], pk: o.concat(['LINE_CD', 'STEP_NO']), fks: [{ cols: o.concat(['ROLE_CD']), refTable: 'TB_ROLE', refCols: o.concat(['ROLE_CD']) }] }),
  TB_APPR_DOC: o => ({ label: '결재 문서', item: 'approval', cols: [col('APPR_DOC_ID', '결재 문서 번호', 'code', true), col('DOC_TYPE', '문서 구분', 'code', true), col('TABLE_NM', '업무 표 이름', 'code', true), col('KEY_VAL', '업무 키 값', 'text', true), col('APPR_STAT', '결재 상태', 'code', true), col('CUR_STEP', '현재 단계', 'number', true), col('REQ_USER_ID', '요청자', 'code', true), col('REQ_DTTM', '요청 일시', 'datetime', true, { now: true })], pk: o.concat(['APPR_DOC_ID']), fks: [], indexes: [{ cols: o.concat(['APPR_STAT']), why: '상태 칸' }, { cols: o.concat(['TABLE_NM', 'KEY_VAL']), why: '업무 문서 찾기' }] }),
  TB_APPR_LINE: o => ({ label: '결재선', item: 'approval', cols: [col('APPR_DOC_ID', '결재 문서 번호', 'code', true), col('STEP_NO', '결재 단계', 'number', true), col('APPR_USER_ID', '결재자', 'code', true), col('STEP_STAT', '단계 상태', 'code', true), col('APPR_DTTM', '결재 일시', 'datetime', false), col('APPR_OPINION', '결재 의견', 'text', false)], pk: o.concat(['APPR_DOC_ID', 'STEP_NO']), fks: [{ cols: o.concat(['APPR_DOC_ID']), refTable: 'TB_APPR_DOC', refCols: o.concat(['APPR_DOC_ID']) }], indexes: [{ cols: ['APPR_USER_ID', 'STEP_STAT'], why: '결재자 대기 목록' }] }),
  TB_APPR_HIST: o => ({ label: '결재 이력', item: 'approval', noAudit: true, lead: [col('HIST_SEQ', '이력 순번', 'id', true, { identity: true })], cols: [col('APPR_DOC_ID', '결재 문서 번호', 'code', true), col('STEP_NO', '결재 단계', 'number', false), col('ACTION_CD', '처리 구분', 'code', true), col('ACTION_USER_ID', '처리자', 'code', true), col('ACTION_DTTM', '처리 일시', 'datetime', true, { now: true })], pk: ['HIST_SEQ'], fks: [{ cols: o.concat(['APPR_DOC_ID']), refTable: 'TB_APPR_DOC', refCols: o.concat(['APPR_DOC_ID']) }] }),
  TB_APPR_TEMPLATE: o => ({ label: '결재 양식', item: 'approval', cols: [col('TPL_CD', '양식 코드', 'code', true), col('TPL_NM', '양식 이름', 'text', true), col('DOC_TYPE', '문서 구분', 'code', true), col('LINE_CD', '결재선 코드', 'code', false), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['TPL_CD']), fks: [] }),
  TB_APPR_RULE: o => ({ label: '결재 규칙', item: 'approval', cols: [col('RULE_CD', '규칙 코드', 'code', true), col('DOC_TYPE', '문서 구분', 'code', true), col('COND_EXPR', '적용 조건', 'text', false), col('TPL_CD', '양식 코드', 'code', true), col('SORT_SEQ', '적용 순서', 'number', true), col('USE_YN', '사용 여부', 'flag', true)], pk: o.concat(['RULE_CD']), fks: [{ cols: o.concat(['TPL_CD']), refTable: 'TB_APPR_TEMPLATE', refCols: o.concat(['TPL_CD']) }] }),
  TB_APPR_IF: o => ({ label: '외부 결재 연동', item: 'approval', noAudit: true, lead: [col('IF_SEQ', '연동 순번', 'id', true, { identity: true })], cols: [col('APPR_DOC_ID', '결재 문서 번호', 'code', true), col('IF_DIR', '송수신 구분', 'code', true), col('IF_STAT', '연동 상태', 'code', true), col('PAYLOAD', '전문', 'clob', false), col('IF_DTTM', '연동 일시', 'datetime', true, { now: true })], pk: ['IF_SEQ'], fks: [{ cols: o.concat(['APPR_DOC_ID']), refTable: 'TB_APPR_DOC', refCols: o.concat(['APPR_DOC_ID']) }], indexes: [{ cols: ['IF_STAT', 'IF_DTTM'], why: '미처리 연동 조회' }] }),
};
// 업무 헤더에 더하는 결재 칸(scale_profiles.json approval gen columns)
const HEADER_COL_DEFS = {
  APPR_STAT: col('APPR_STAT', '결재 상태', 'code', false),
  APPR_USER_ID: col('APPR_USER_ID', '승인자', 'code', false),
  APPR_DTTM: col('APPR_DTTM', '승인 일시', 'datetime', false),
  APPR_DOC_ID: col('APPR_DOC_ID', '결재 문서 번호', 'code', false),
};

function loadCatalog(file) {
  const j = JSON.parse(fs.readFileSync(file || CATALOG, 'utf8').replace(/^﻿/, ''));
  const items = Array.isArray(j.items) ? j.items : Object.entries(j.items || {}).map(([k, v]) => Object.assign({ key: k }, v));
  return Object.fromEntries(items.map(x => [x.key, x]));
}

// gen 블록 등급 규칙 펼치기(inherits 따라 아래 등급 표·칸 포함)
function genOf(catalog, key, grade) {
  const it = catalog[key];
  if (!it || !it.gen) throw new Error(`scale_profiles.json ${key}.gen 없음`);
  const tables = []; const columns = []; const seen = new Set();
  const walk = g => {
    if (!g || seen.has(g)) return; seen.add(g);
    const b = it.gen[g]; if (!b) throw new Error(`scale_profiles.json ${key}.gen.${g} 없음`);
    if (b.inherits) walk(b.inherits);
    for (const t of b.tables || []) if (!tables.includes(t)) tables.push(t);
    for (const c of b.columns || []) if (!columns.includes(c)) columns.push(c);
  };
  walk(String(grade).toUpperCase());
  const b = it.gen[String(grade).toUpperCase()];
  return { tables, columns, checks: b.checks || [], note: b.note || '' };
}

// 설계 만들기(파일 쓰기 없음). opts.headers = [{ name }] 결재 칸을 더할 업무 헤더 표
function build(prof, dialect, opts) {
  const o = opts || {};
  if (!G4.DIALECTS[dialect]) throw new Error(`지원 방언 아님: ${dialect}`);
  const catalog = o.catalog || loadCatalog(o.catalogFile);
  const grade = prof.items.orgKey ? prof.items.orgKey.grade : prof.scale;
  const gAuth = prof.items.auth.grade; const gAppr = prof.items.approval.grade;
  const org = authOrg(grade);
  const ga = genOf(catalog, 'auth', gAuth); const gp = genOf(catalog, 'approval', gAppr);
  const profileTables = ga.tables.concat(gp.tables.filter(t => !ga.tables.includes(t)));
  const undefinedObjs = [];
  const tables = [];
  for (const name of profileTables) {
    const def = TABLE_DEFS[name];
    if (!def) { undefinedObjs.push({ kind: '표', name, why: 'TABLE_DEFS 정의 없음' }); continue; }
    const d = def(org);
    const orgC = org.map(id => col(id, ORG_NAME[id], 'code', true));
    tables.push({ name, label: d.label, kind: d.item, item: d.item, cols: (d.lead || []).concat(orgC, d.cols, d.noAudit ? [] : audit()), pk: d.pk, fks: d.fks.slice(), indexes: (d.indexes || []).slice() });
  }
  // 헤더 결재 칸
  const headerCols = [];
  for (const c of gp.columns) { if (HEADER_COL_DEFS[c]) headerCols.push(Object.assign({}, HEADER_COL_DEFS[c])); else undefinedObjs.push({ kind: '칸', name: c, why: 'HEADER_COL_DEFS 정의 없음' }); }
  const headers = headerCols.length ? (o.headers || []).map(h => ({ name: h.name, cols: headerCols.map(c => Object.assign({}, c)), fks: headerCols.some(c => c.id === 'APPR_DOC_ID') && profileTables.includes('TB_APPR_DOC') ? [{ cols: org.concat(['APPR_DOC_ID']), refTable: 'TB_APPR_DOC', refCols: org.concat(['APPR_DOC_ID']) }] : [] })) : [];
  // FK 칸 인덱스, 이름 붙이기(g4_db.js 와 같은 규칙)
  for (const t of tables) {
    for (const f of t.fks) t.indexes.push({ cols: f.cols, why: 'FK 칸' });
    const seen = new Set(); const list = [];
    for (const ix of t.indexes) {
      const k = ix.cols.join(','); if (seen.has(k) || t.pk.slice(0, ix.cols.length).join(',') === k) continue;
      seen.add(k); list.push(Object.assign({}, ix, { name: `IX_${t.name}_${String(list.length + 1).padStart(2, '0')}` }));
    }
    t.indexes = list;
    t.fks = t.fks.map((f, i) => Object.assign({}, f, { name: `FK_${t.name}_${String(i + 1).padStart(2, '0')}` }));
    t.pkName = `PK_${t.name}`;
    let ck = 0; for (const c of t.cols) if (c.type === 'flag') c.check = `CK_${t.name}_${String(++ck).padStart(2, '0')}`;
  }
  for (const h of headers) h.fks = h.fks.map((f, i) => Object.assign({}, f, { name: `FK_${h.name}_APPR_${String(i + 1).padStart(2, '0')}` }));
  const design = { dialect, grade, profile: { orgKey: grade, auth: gAuth, approval: gAppr, audit: prof.items.audit.grade }, orgCols: org, profileTables, tables, headers, headerCols: headerCols.map(c => c.id), authChecks: ga.checks, approvalNote: gp.note, undefinedObjs,
    auditFrom: 'g4_db.js(이력·감사 등급 L 이상 SYS_AUDIT_LOG, SYS_PRIV_ACCESS_LOG · E SYS_RETENTION_POLICY, 서명 칸)' };
  // 검사 = g4_db.js check(명명, NOT NULL, FK) + 프로필 표 목록 대조 + 헤더 칸 명명
  const chk = G4.check({ dialect, tables }, null);
  const byName = new Map(tables.map(t => [t.name, t]));
  for (const h of headers) {
    for (const c of h.cols) if (!/^[A-Z][A-Z0-9_]*$/.test(c.id) || G4.RESERVED.has(c.id)) chk.naming.push({ kind: '칸', name: c.id, where: h.name, why: '명명 규칙' });
    for (const f of h.fks) { const rt = byName.get(f.refTable); if (!rt || rt.pk.join(',') !== f.refCols.join(',')) chk.fk.push({ table: h.name, fk: f.name, why: `참조 ${f.refTable} 기본 키 다름` }); }
  }
  const made = tables.map(t => t.name);
  chk.profile = profileTables.filter(n => !made.includes(n)).map(n => ({ table: n, why: '프로필 표 생성 안 됨' })).concat(made.filter(n => !profileTables.includes(n)).map(n => ({ table: n, why: '프로필에 없는 표' })));
  chk.undefinedObjs = undefinedObjs;
  design.checks = chk;
  design.gate = !chk.naming.length && !chk.notNull.length && !chk.fk.length && !chk.profile.length && !undefinedObjs.length;
  return design;
}

const q = s => `'${String(s).replace(/'/g, "''")}'`;
function colSql(c, D, dialect) {
  let s = `${c.id} ${D.types[c.type] || D.types.code}`;
  if (c.identity) s += ` ${D.identity}`;
  if (dialect === 'oracle19c') { if (c.now) s += ` DEFAULT ${D.now}`; s += c.notNull ? ' NOT NULL' : ''; }
  else { s += c.notNull ? ' NOT NULL' : ' NULL'; if (c.now) s += ` DEFAULT ${D.now}`; }
  return s;
}
function tableSql(t, dialect) {
  const D = G4.DIALECTS[dialect];
  const lines = t.cols.map(c => '  ' + colSql(c, D, dialect));
  for (const c of t.cols) if (c.check) lines.push(`  CONSTRAINT ${c.check} CHECK (${c.id} IN ('Y', 'N'))`);
  lines.push(`  CONSTRAINT ${t.pkName} PRIMARY KEY (${t.pk.join(', ')})`);
  let s = `CREATE TABLE ${t.name} (\n${lines.join(',\n')}\n)${D.end}`;
  if (dialect === 'oracle19c') {
    s += `\nCOMMENT ON TABLE ${t.name} IS ${q(t.label)};`;
    for (const c of t.cols) s += `\nCOMMENT ON COLUMN ${t.name}.${c.id} IS ${q(c.name)};`;
  }
  return s;
}
function header(title, design) {
  return `-- ${title}\n-- G4 권한·결재 생성기(tools/Harness/generative/g4_auth.js) · 방언 ${design.dialect} · 조직 키 ${design.grade} · 권한 ${design.profile.auth} · 결재 ${design.profile.approval}\n-- 확정 3(DB 설계 확정) 전 초안\n\n`;
}
function render(design) {
  const d = design.dialect; const D = G4.DIALECTS[d];
  const blk = list => list.map(t => tableSql(t, d)).join('\n\n');
  const auth = design.tables.filter(t => t.item === 'auth');
  const appr = design.tables.filter(t => t.item === 'approval');
  const hdr = design.headers.map(h => {
    const add = d === 'oracle19c' ? `ALTER TABLE ${h.name} ADD (${h.cols.map(c => colSql(c, D, d)).join(', ')})${D.end}` : `ALTER TABLE ${h.name} ADD ${h.cols.map(c => colSql(c, D, d)).join(', ')}${D.end}`;
    const cm = d === 'oracle19c' ? h.cols.map(c => `\nCOMMENT ON COLUMN ${h.name}.${c.id} IS ${q(c.name)};`).join('') : '';
    const fk = h.fks.map(f => `\nALTER TABLE ${h.name} ADD CONSTRAINT ${f.name} FOREIGN KEY (${f.cols.join(', ')}) REFERENCES ${f.refTable} (${f.refCols.join(', ')})${D.end}`).join('');
    return add + cm + fk;
  });
  const cons = [];
  for (const t of design.tables) for (const f of t.fks) cons.push(`ALTER TABLE ${t.name} ADD CONSTRAINT ${f.name} FOREIGN KEY (${f.cols.join(', ')}) REFERENCES ${f.refTable} (${f.refCols.join(', ')})${D.end}`);
  for (const t of design.tables) for (const ix of t.indexes) cons.push(`CREATE INDEX ${ix.name} ON ${t.name} (${ix.cols.join(', ')})${D.end}`);
  const why = design.headerCols.length && !design.headers.length ? `-- 결재 칸 ${design.headerCols.join(', ')} 을 더할 업무 헤더 표 없음(db_design.json 업무 표 중 _STATUS 칸 있는 표 0개)` : '-- 이 등급에서 업무 헤더에 더하는 결재 칸 없음';
  return {
    '10_auth.sql': header('권한 표(역할, 메뉴, 버튼, 데이터 범위, 직무 분리, 위임)', design) + (auth.length ? blk(auth) : '-- 권한 표 없음') + '\n',
    '11_approval.sql': header('결재 표(결재 문서, 결재선, 결재 이력, 양식, 규칙, 외부 연동)', design) + (appr.length ? blk(appr) : '-- 이 등급에서 만드는 결재 표 없음') + '\n',
    '12_header_approval.sql': header('업무 헤더 결재 칸', design) + (hdr.length ? hdr.join('\n\n') : why) + '\n',
    '13_constraints_indexes.sql': header('FK, 인덱스', design) + (cons.length ? cons.join('\n') : '-- FK, 인덱스 없음') + '\n',
  };
}

// 시드 규칙 = 역할, 메뉴 권한, 버튼 권한, 데이터 범위, 결재선. 사용자 배정과 사업장 값은 사람 확정
const ADMIN_MENUS = [{ id: 'SYS_ROLE', name: '역할 관리' }, { id: 'SYS_ROLE_MENU', name: '메뉴 권한 관리' }, { id: 'SYS_USER_ROLE', name: '사용자 역할 관리' }];
const BTN_BASE = ['SEARCH', 'SAVE', 'DELETE', 'EXCEL'];
const BTN_APPR = ['APPR_REQ', 'APPROVE', 'REJECT'];
function seedRules(design, menus) {
  const has = n => design.tables.some(t => t.name === n);
  const gAuth = design.profile.auth; const gAppr = design.profile.approval;
  const apprOn = atLeast(gAppr, 'M');
  const biz = (menus || []).map(m => ({ id: m.id, name: m.name, kind: 'business' }));
  const adm = ADMIN_MENUS.map(m => Object.assign({ kind: 'admin' }, m)).concat(atLeast(gAppr, 'L') ? [{ id: 'SYS_APPR_LINE', name: '결재선 관리', kind: 'admin' }] : []);
  const roles = [{ ROLE_CD: 'ADMIN', ROLE_NM: '시스템 관리자', why: '관리 메뉴 포함 전체 메뉴' }, { ROLE_CD: 'USER', ROLE_NM: '업무 사용자', why: '업무 메뉴 전체' }];
  if (atLeast(gAuth, 'M')) roles.push({ ROLE_CD: 'VIEWER', ROLE_NM: '조회 사용자', why: '권한 M 이상 버튼 권한으로 조회만' });
  if (apprOn) roles.push({ ROLE_CD: 'APPROVER', ROLE_NM: '승인자', why: `결재 ${gAppr} 승인 처리` });
  const roleMenu = [];
  for (const r of roles) for (const m of (r.ROLE_CD === 'ADMIN' ? adm.concat(biz) : biz)) roleMenu.push({ ROLE_CD: r.ROLE_CD, MENU_ID: m.id, USE_YN: 'Y' });
  const out = { table: {}, order: [], roles, menus: adm.concat(biz), roleMenu, note: '역할, 메뉴 권한은 생성 규칙 값. 사용자 배정(TB_USER_ROLE), 사업장 범위 값, 결재자는 사람 확정' };
  out.table.TB_ROLE = { rows: roles.length, rule: '역할 4종 이하 고정 값' };
  out.table.TB_ROLE_MENU = { rows: roleMenu.length, rule: 'ADMIN = 관리 메뉴 + 업무 메뉴, 그 밖 역할 = 업무 메뉴(G2 scope.csv)' };
  out.table.TB_USER_ROLE = { rows: 0, rule: '사용자 목록 사람 확정', status: 'pending' };
  if (has('TB_ROLE_BUTTON')) {
    const btns = BTN_BASE.concat(apprOn ? BTN_APPR : []);
    const byRole = { ADMIN: btns, USER: BTN_BASE.concat(apprOn ? ['APPR_REQ'] : []), VIEWER: ['SEARCH', 'EXCEL'], APPROVER: ['SEARCH', 'APPROVE', 'REJECT'] };
    out.roleButton = roleMenu.flatMap(rm => (byRole[rm.ROLE_CD] || []).map(b => ({ ROLE_CD: rm.ROLE_CD, MENU_ID: rm.MENU_ID, BTN_CD: b, USE_YN: 'Y' })));
    out.table.TB_ROLE_BUTTON = { rows: out.roleButton.length, rule: `버튼 ${btns.join(', ')} · 역할별 ${Object.entries(byRole).filter(([k]) => roles.some(r => r.ROLE_CD === k)).map(([k, v]) => `${k}=${v.join('/')}`).join(' · ')}` };
  }
  if (has('TB_ROLE_DATA_SCOPE')) {
    out.dataScope = roles.map(r => r.ROLE_CD === 'ADMIN' ? { ROLE_CD: 'ADMIN', SCOPE_TYPE: 'ALL', SCOPE_VALUE: '*', status: 'rule' } : { ROLE_CD: r.ROLE_CD, SCOPE_TYPE: 'PLANT', SCOPE_VALUE: '<소속 사업장>', status: 'pending' });
    out.table.TB_ROLE_DATA_SCOPE = { rows: out.dataScope.length, rule: 'ADMIN = 전체(ALL), 그 밖 역할 = 소속 사업장(PLANT) 값 사람 확정' };
  }
  if (has('TB_APPR_DOC')) out.approvalLine = { table: has('TB_APPR_LINE_ROLE') ? 'TB_APPR_LINE_ROLE' : 'TB_APPR_LINE', steps: [{ STEP_NO: 1, ROLE_CD: 'APPROVER', why: '1차 승인' }, { STEP_NO: 2, ROLE_CD: 'APPROVER', why: '2차 승인(다단계)' }], status: 'pending', rule: '단계 수와 단계별 결재자는 사람 확정' };
  else if (apprOn) out.approvalLine = { table: null, steps: [{ STEP_NO: 1, ROLE_CD: 'APPROVER', why: '단순 승인(헤더 APPR_STAT)' }], status: 'rule', rule: '결재 M = 업무 헤더 승인 칸, 결재선 표 없음' };
  if (has('TB_SOD_RULE')) { out.sod = [{ SOD_CD: 'REQ_APPR', ROLE_CD_A: 'USER', ROLE_CD_B: 'APPROVER', RULE_DESC: '요청자와 승인자 겸직 금지' }]; out.table.TB_SOD_RULE = { rows: 1, rule: '요청, 승인 역할 겸직 금지 1건' }; }
  // 순서 = 참조되는 표 먼저
  const names = design.tables.map(t => t.name); const done = new Set();
  const visit = n => { if (done.has(n)) return; done.add(n); const t = design.tables.find(x => x.name === n); for (const f of t.fks) if (names.includes(f.refTable) && f.refTable !== n) visit(f.refTable); out.order.push(n); };
  for (const n of names) visit(n);
  return out;
}

function readScopeMenus(root) {
  const f = path.join(root, 'vibe', 'gen', 'scope.csv');
  if (!fs.existsSync(f)) return { menus: [], from: 'scope.csv 없음(업무 메뉴 0개)' };
  const lines = fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const head = lines[0].split(',');
  const iId = head.indexOf('화면ID'); const iNm = head.indexOf('이름');
  return { menus: lines.slice(1).map(l => l.split(',')).filter(v => v[iId]).map(v => ({ id: v[iId], name: v[iNm] || v[iId] })), from: 'vibe/gen/scope.csv' };
}

// 헤더 결재 칸이 업무 표를 고치므로 G4 DB 출력 .sql 과 합쳐 검사
function readDbSql(root) {
  const dir = path.join(root, 'vibe', 'gen', 'db');
  return Object.fromEntries(fs.readdirSync(dir).filter(f => /^0\d_.*\.sql$/i.test(f)).sort().map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, '')]));
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const at = o.at || new Date().toISOString();
  const outAbs = path.join(r, OUT_DIR);
  const base = { step: 'G4-auth', id: project.id || '', at, approvalPoint: APPROVAL, outDir: OUT_DIR };
  const writeJson = (name, obj) => { fs.mkdirSync(outAbs, { recursive: true }); fs.writeFileSync(path.join(outAbs, name), JSON.stringify(obj, null, 2) + '\n', 'utf8'); };
  const dbAbs = path.join(r, 'vibe', 'gen', 'db', 'db_design.json');
  if (!fs.existsSync(dbAbs)) { const out = Object.assign(base, { ok: false, status: 'blocked', statusText: 'G4 db_design.json 없음. g4_db.js 먼저 실행' }); writeJson('auth_design.json', out); return out; }
  const db = JSON.parse(fs.readFileSync(dbAbs, 'utf8').replace(/^﻿/, ''));
  if (db.gate !== true) { const out = Object.assign(base, { ok: false, status: 'blocked', statusText: `G4 DB 설계 게이트 미통과(${db.statusText || db.status})` }); writeJson('auth_design.json', out); return out; }
  const dial = o.db ? G4.resolveDialect(r, project, g, o.db) : { dialect: G4.dialectOf(db.dialect) || G4.resolveDialect(r, project, g).dialect, from: `db_design.json dialect=${db.dialect}` };
  const answers = G1.collect(project);
  const prof = P.effective(answers.scale, g.profileOverrides, { regulation: answers.regulation });
  const headers = (db.tables || []).filter(t => t.kind === 'entity' && (t.cols || []).some(c => /_STATUS$/.test(c))).map(t => ({ name: t.name }));
  const design = build(prof, dial.dialect, { headers });
  const files = render(design);
  design.checks.ddlStatic = G4.ddlStatic(Object.assign(readDbSql(r), files), dial.dialect);
  if (design.checks.ddlStatic.total) design.gate = false;
  fs.mkdirSync(outAbs, { recursive: true });
  for (const [n, txt] of Object.entries(files)) fs.writeFileSync(path.join(outAbs, n), txt, 'utf8');
  const sm = readScopeMenus(r);
  writeJson('seed_auth.json', Object.assign({ step: 'G4-auth', at, menusFrom: sm.from }, seedRules(design, sm.menus)));
  const out = Object.assign(base, {
    ok: design.gate, dialect: dial.dialect, dialectFrom: dial.from, grade: design.grade, profile: design.profile, orgCols: design.orgCols,
    profileTables: design.profileTables, tableCount: design.tables.length, headers: design.headers.map(h => `${h.name}(${h.cols.map(c => c.id).join(',')})`),
    authChecks: design.authChecks, approvalNote: design.approvalNote, auditFrom: design.auditFrom,
    gate: design.gate, checks: design.checks,
    compile: { run: false, why: 'DB 팩 컴파일은 DB 접속이 필요해 생성기에서 실행하지 않음. 확정 3 뒤 DB 팩 러너로 실행' },
    files: Object.keys(files).map(n => `${OUT_DIR}/${n}`).concat([`${OUT_DIR}/seed_auth.json`]),
    tables: design.tables.map(t => ({ name: t.name, label: t.label, item: t.item, pk: t.pk, cols: t.cols.map(c => c.id), fks: t.fks.map(f => `${f.name} → ${f.refTable}`), indexes: t.indexes.map(i => `${i.name}(${i.cols.join(',')})`) })),
    status: design.gate ? 'pending' : 'blocked', confirmed: false,
    statusText: design.gate ? `확정 대기: ${APPROVAL.plan} ${APPROVAL.name}` : `게이트 실패: 프로필 대조 ${design.checks.profile.length}건, 정의 없음 ${design.checks.undefinedObjs.length}건, 명명 ${design.checks.naming.length}건, NOT NULL ${design.checks.notNull.length}건, FK ${design.checks.fk.length}건, DDL 정적 검사 ${design.checks.ddlStatic.total}건`,
  });
  writeJson('auth_design.json', out);
  return out;
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const cat = loadCatalog();
  const d = {}; for (const g of P.GRADES) d[g] = build(P.effective(g), 'oracle19c', { catalog: cat, headers: [{ name: 'WORK_ORDER' }] });
  ok(P.GRADES.every(g => d[g].gate), 'S1 S, M, L, E 게이트 통과');
  ok(d.S.tables.map(t => t.name).join() === 'TB_ROLE,TB_ROLE_MENU,TB_USER_ROLE' && !d.S.headers.length, 'S2 S = 역할, 메뉴 권한, 사용자 역할 표 3개, 결재 칸 없음');
  ok(d.M.tables.some(t => t.name === 'TB_ROLE_BUTTON') && d.M.headers[0].cols.map(c => c.id).join() === 'APPR_STAT,APPR_USER_ID,APPR_DTTM', 'S3 M = 버튼 권한 표, 헤더 승인 칸 3개');
  ok(d.L.tables.some(t => t.name === 'TB_ROLE_DATA_SCOPE') && d.L.tables.some(t => t.name === 'TB_APPR_LINE' && t.pk.includes('STEP_NO')) && d.L.headers[0].fks.length === 1, 'S4 L = 데이터 범위 표, 다단계 결재선, 헤더 결재 문서 FK');
  const bad = build(P.effective('S'), 'oracle19c', { catalog: Object.assign({}, cat, { auth: { gen: { S: { tables: ['TB_ROLE', 'TB_NO_DEF'] } } } }) });
  ok(!bad.gate && bad.checks.undefinedObjs.length === 1, 'S5 정의 없는 표 = 게이트 실패');
  const sql = Object.values(render(build(P.effective('L'), 'mssql', { catalog: cat, headers: [{ name: 'WORK_ORDER' }] }))).join('\n');
  ok(/NVARCHAR/.test(sql) && /\nGO/.test(sql) && !/VARCHAR2|COMMENT ON/.test(sql), 'S6 mssql 출력 = NVARCHAR, GO, Oracle 낱말 없음');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const di = args.indexOf('--db');
  const db = di >= 0 ? args[di + 1] : undefined;
  const root = args.find((x, i) => !x.startsWith('--') && !(di >= 0 && i === di + 1));
  if (!root) { console.error('사용: node g4_auth.js <프로젝트 루트> [--db oracle19c|mssql] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { db });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      if (res.status === 'blocked' && !res.checks) console.log(`G4 권한·결재 막힘 · ${res.statusText}`);
      else console.log(`G4 권한·결재 게이트 ${res.gate ? '통과' : '실패'} · 방언 ${res.dialect} · 권한 ${res.profile.auth}, 결재 ${res.profile.approval} · 표 ${res.tableCount}개(${res.profileTables.join(', ')}) · 헤더 결재 칸 ${res.headers.length}개 표 · ${res.statusText}`);
      console.log(`출력 ${OUT_DIR}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { APPROVAL, OUT_DIR, TABLE_DEFS, HEADER_COL_DEFS, loadCatalog, genOf, authOrg, build, render, seedRules, readScopeMenus, run, selftest };
