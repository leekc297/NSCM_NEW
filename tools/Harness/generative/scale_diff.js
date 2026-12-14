// 규모 등급 변경 차이 원장과 재생성 BATCH JOB 초안(개선안 20261208230529_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.4 267줄 '등급을 올리면 차이 원장(추가되는 테이블·칸·화면·권한)을 먼저 보여 주고 재생성 BATCH JOB 으로 반영'
//          3.11.5 385줄 '확정 뒤 바꾸면 차이 원장(영향 받는 룰, 템플릿, 이미 생성된 화면 수)을 보여 주고 승인 뒤 반영'
//   diff(현재 등급, 새 등급, overrides, opts) = 두 등급으로 G2 범위, G3 모델, G4 DB 설계, G4 권한·결재 설계를 파일 쓰기 없이 만들고 대조
//     결과 = 항목별 등급 변화, 추가·삭제 테이블, 칸, 화면, 권한(권한 표, 역할, 버튼, 데이터 범위), 영향 받는 생성 화면 수
//   opts = { answers(G1 답: domain, modules, regulation, screensAdd, screensExclude), dialect, packs, catalog, toOverrides }
//     toOverrides 가 있으면 새 등급에만 그 덮어쓰기를 씀(없으면 두 등급에 같은 overrides)
//   run(root, { to, from, db }) = project.json 에서 답, 현재 등급, profileOverrides 를 읽어 diff 뒤 파일 3개 씀
//     <루트>/Doc/gen/scale_diff_<from>_<to>.md · <루트>/vibe/gen/scale_diff_<from>_<to>.json · <루트>/vibe/gen/regen_batch_<from>_<to>.json(재생성 요청 초안)
//   초안은 BATCH JOB 요청 목록(.vibe/orch/batch_requests.json)에 넣지 않음. 사람이 차이 원장을 보고 승인 뒤 요청(3.11.5 385줄 '승인 뒤 반영')
//   종료 코드 0 = 원장 작성 · 2 = 오류
//   사용: node scale_diff.js <프로젝트 루트> --to <S|M|L|E> [--from <등급>] [--db oracle19c|mssql] [--json] · node scale_diff.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');
const G2 = require('./g2_scope.js');
const G3 = require('./g3_model.js');
const G4 = require('./g4_db.js');
const G4A = require('./g4_auth.js');
const P = require('./profile.js');

const norm = g => { const s = String(g || '').trim().toUpperCase(); return P.GRADES.includes(s) ? s : null; };
const KIND_NAME = { common: '공통', entity: '업무', hist: '변경 이력', lang: '다국어', auth: '권한', approval: '결재' };

// 한 등급의 생성 결과 요약(파일 쓰기 없음)
function snapshot(grade, overrides, ctx) {
  const g = norm(grade);
  if (!g) throw new Error(`규모 등급 값 오류: ${grade} (허용 ${P.GRADES.join(', ')})`);
  const c = ctx || {};
  const answers = Object.assign({}, c.answers || {}, { scale: g });
  const pack = c.pack || G3.loadPackModel(answers.domain, c.packs);
  const scope = G2.build(answers, pack, { screensAdd: answers.screensAdd, screensExclude: answers.screensExclude });
  const model = G3.build(answers, pack, scope.rows, { overrides });
  const prof = P.effective(g, overrides, { regulation: answers.regulation });
  const dialect = c.dialect || 'oracle19c';
  const db = G4.build(model, prof, dialect);
  const headers = db.tables.filter(t => t.kind === 'entity' && t.cols.some(x => /_STATUS$/.test(x.id))).map(t => ({ name: t.name }));
  const auth = G4A.build(prof, dialect, { headers, catalog: c.catalog });
  const menus = scope.rows.map(r => ({ id: r['화면ID'], name: r['이름'] }));
  const seeds = G4A.seedRules(auth, menus);

  const tables = new Map();
  for (const t of db.tables) tables.set(t.name, { name: t.name, label: t.label, kind: t.kind, entity: t.entity || null, cols: t.cols.map(x => x.id) });
  for (const t of auth.tables) tables.set(t.name, { name: t.name, label: t.label, kind: t.kind, entity: null, cols: t.cols.map(x => x.id) });
  // 결재 칸은 업무 헤더 표에 더해짐
  for (const h of auth.headers) { const t = tables.get(h.name); if (t) for (const x of h.cols) if (!t.cols.includes(x.id)) t.cols.push(x.id); }

  const packByKey = new Map(pack.rows.map(r => [r.screen_key, r]));
  const screens = new Map(scope.rows.map(r => {
    const pr = packByKey.get(r['화면ID']) || {};
    return [r['화면ID'], { id: r['화면ID'], name: r['이름'], module: r['모듈'], pattern: r['패턴'], entities: String(pr.entities || '').split(';').map(s => s.trim()).filter(Boolean) }];
  }));
  const buttons = [...new Set((seeds.roleButton || []).map(b => b.BTN_CD))];
  return {
    grade: g, prof, tables, screens,
    perm: { tables: auth.tables.map(t => t.name), roles: seeds.roles.map(r => r.ROLE_CD), buttons, dataScope: !!seeds.dataScope, headerCols: auth.headerCols },
    gates: { scope: G2.check(scope.rows, scope.required, scope.badModules).gate, model: G3.analyze(model.entities, model.relations).gate, db: db.gate, auth: auth.gate },
  };
}

const minus = (a, b) => a.filter(x => !b.includes(x));

function diff(fromGrade, toGrade, overrides, opts) {
  const o = opts || {};
  const ctx = Object.assign({}, o);
  ctx.pack = o.pack || G3.loadPackModel((o.answers || {}).domain, o.packs);
  const A = snapshot(fromGrade, overrides, ctx);
  const B = snapshot(toGrade, o.toOverrides !== undefined ? o.toOverrides : overrides, ctx);

  const profile = Object.keys(P.TABLE).map(k => ({ key: k, label: P.TABLE[k].label, from: A.prof.items[k].grade, to: B.prof.items[k].grade, fromValue: A.prof.items[k].value, toValue: B.prof.items[k].value }))
    .filter(x => x.from !== x.to);
  const aNames = [...A.tables.keys()]; const bNames = [...B.tables.keys()];
  const tablesAdded = minus(bNames, aNames).map(n => B.tables.get(n));
  const tablesRemoved = minus(aNames, bNames).map(n => A.tables.get(n));
  const colsAdded = []; const colsRemoved = [];
  for (const n of bNames) {
    if (!A.tables.has(n)) continue;
    const ac = A.tables.get(n).cols; const bc = B.tables.get(n).cols;
    for (const c of minus(bc, ac)) colsAdded.push({ table: n, col: c });
    for (const c of minus(ac, bc)) colsRemoved.push({ table: n, col: c });
  }
  const aS = [...A.screens.keys()]; const bS = [...B.screens.keys()];
  const screensAdded = minus(bS, aS).map(k => B.screens.get(k));
  const screensRemoved = minus(aS, bS).map(k => A.screens.get(k));
  const perm = {
    tablesAdded: minus(B.perm.tables, A.perm.tables), tablesRemoved: minus(A.perm.tables, B.perm.tables),
    rolesAdded: minus(B.perm.roles, A.perm.roles), rolesRemoved: minus(A.perm.roles, B.perm.roles),
    buttonsAdded: minus(B.perm.buttons, A.perm.buttons), buttonsRemoved: minus(A.perm.buttons, B.perm.buttons),
    dataScope: A.perm.dataScope === B.perm.dataScope ? null : (B.perm.dataScope ? '추가' : '삭제'),
    headerColsAdded: minus(B.perm.headerCols, A.perm.headerCols), headerColsRemoved: minus(A.perm.headerCols, B.perm.headerCols),
  };
  const permChanged = perm.tablesAdded.length + perm.tablesRemoved.length + perm.rolesAdded.length + perm.rolesRemoved.length + perm.buttonsAdded.length + perm.buttonsRemoved.length + (perm.dataScope ? 1 : 0);

  // 영향 받는 생성 화면 = 두 등급 모두에 있는 화면 중 엔터티 표 칸, 이력·다국어 표, 패턴, 버튼 권한이 바뀐 화면
  const colChangedTables = new Set(colsAdded.concat(colsRemoved).map(x => x.table));
  const tblChange = tablesAdded.concat(tablesRemoved).filter(t => t.entity);
  const affected = [];
  for (const k of bS) {
    const a = A.screens.get(k); if (!a) continue;
    const b = B.screens.get(k); const why = [];
    const ents = b.entities;
    const ce = ents.filter(e => colChangedTables.has(e));
    if (ce.length) why.push(`칸 변경 표 ${ce.join(', ')}`);
    const te = tblChange.filter(t => ents.includes(t.entity)).map(t => t.name);
    if (te.length) why.push(`딸린 표 ${tablesAdded.some(t => te.includes(t.name)) ? '추가' : '삭제'} ${te.join(', ')}`);
    if (a.pattern !== b.pattern) why.push(`패턴 ${a.pattern} → ${b.pattern}`);
    if (perm.buttonsAdded.length || perm.buttonsRemoved.length) why.push('버튼 권한 변경');
    if (why.length) affected.push({ id: k, name: b.name, why });
  }
  const counts = {
    profileItems: profile.length, tablesAdded: tablesAdded.length, tablesRemoved: tablesRemoved.length, colsAdded: colsAdded.length, colsRemoved: colsRemoved.length,
    screensAdded: screensAdded.length, screensRemoved: screensRemoved.length, permChanged, affectedScreens: affected.length,
  };
  const total = counts.tablesAdded + counts.tablesRemoved + counts.colsAdded + counts.colsRemoved + counts.screensAdded + counts.screensRemoved + counts.permChanged + counts.affectedScreens + counts.profileItems;
  return {
    from: A.grade, to: B.grade, direction: P.GRADES.indexOf(B.grade) > P.GRADES.indexOf(A.grade) ? 'up' : P.GRADES.indexOf(B.grade) < P.GRADES.indexOf(A.grade) ? 'down' : 'same',
    same: total === 0, total, counts, profile,
    tables: { added: tablesAdded, removed: tablesRemoved }, columns: { added: colsAdded, removed: colsRemoved },
    screens: { added: screensAdded, removed: screensRemoved, fromCount: aS.length, toCount: bS.length }, perm, affected,
    gates: { from: A.gates, to: B.gates },
  };
}

const list = a => (a && a.length ? a.join(', ') : '없음');

function renderMd(d, meta) {
  const m = meta || {};
  const L = [];
  L.push(`# 규모 등급 변경 차이 원장 ${d.from} → ${d.to}`, '');
  L.push(`- 프로젝트 ${m.id || '미지정'} · 업무 분야 ${m.domain || '미지정'} · 방언 ${m.dialect || 'oracle19c'} · 작성 ${m.at || ''}`);
  L.push(`- 생성기 tools/Harness/generative/scale_diff.js · 근거 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.4 267줄, 3.11.5 385줄`);
  L.push(`- 상태 확정 대기. 재생성 요청 초안 vibe/gen/regen_batch_${d.from}_${d.to}.json 은 승인 뒤 BATCH JOB 으로 요청함`);
  // G3 게이트가 실패한 등급은 g4_db.js 가 멈춰 표를 만들지 않음. 아래 건수는 그 등급을 계산으로만 만든 값임
  for (const [g, gt] of d.from === d.to ? [[d.from, d.gates.from]] : [[d.from, d.gates.from], [d.to, d.gates.to]]) {
    if (gt.model === false) L.push(`- 주의 ${g} 모델 게이트 실패, 실제 흐름에서 생성되지 않음. 아래 차이는 ${g} 등급 계산값 기준임`);
  }
  L.push('');
  L.push('## 건수', '', '| 구분 | 추가 | 삭제 |', '|---|---|---|');
  L.push(`| 테이블 | ${d.counts.tablesAdded} | ${d.counts.tablesRemoved} |`);
  L.push(`| 칸 | ${d.counts.colsAdded} | ${d.counts.colsRemoved} |`);
  L.push(`| 화면 | ${d.counts.screensAdded} | ${d.counts.screensRemoved} |`);
  L.push(`| 권한 변경 | ${d.counts.permChanged} | - |`, '');
  L.push(`- 화면 수 ${d.screens.fromCount} → ${d.screens.toCount} · 영향 받는 생성 화면 ${d.counts.affectedScreens}개`);
  L.push(`- 게이트(현재 → 새 등급) 범위 ${d.gates.from.scope} → ${d.gates.to.scope}, 모델 ${d.gates.from.model} → ${d.gates.to.model}, DB ${d.gates.from.db} → ${d.gates.to.db}, 권한 ${d.gates.from.auth} → ${d.gates.to.auth}`, '');
  L.push('## 등급 항목 변화', '');
  if (!d.profile.length) L.push('- 변화 없음');
  else { L.push('| 항목 | 현재 | 새 등급 |', '|---|---|---|'); for (const p of d.profile) L.push(`| ${p.label} | ${p.from} ${p.fromValue} | ${p.to} ${p.toValue} |`); }
  L.push('', '## 테이블', '');
  if (!d.tables.added.length && !d.tables.removed.length) L.push('- 변화 없음');
  else {
    L.push('| 구분 | 테이블 | 이름 | 종류 | 칸 수 |', '|---|---|---|---|---|');
    for (const t of d.tables.added) L.push(`| 추가 | ${t.name} | ${t.label} | ${KIND_NAME[t.kind] || t.kind} | ${t.cols.length} |`);
    for (const t of d.tables.removed) L.push(`| 삭제 | ${t.name} | ${t.label} | ${KIND_NAME[t.kind] || t.kind} | ${t.cols.length} |`);
  }
  L.push('', '## 칸(두 등급에 같이 있는 테이블)', '');
  if (!d.columns.added.length && !d.columns.removed.length) L.push('- 변화 없음');
  else {
    const by = new Map();
    for (const c of d.columns.added) { if (!by.has(c.table)) by.set(c.table, { a: [], r: [] }); by.get(c.table).a.push(c.col); }
    for (const c of d.columns.removed) { if (!by.has(c.table)) by.set(c.table, { a: [], r: [] }); by.get(c.table).r.push(c.col); }
    L.push('| 테이블 | 추가 칸 | 삭제 칸 |', '|---|---|---|');
    for (const [t, v] of by) L.push(`| ${t} | ${list(v.a)} | ${list(v.r)} |`);
  }
  L.push('', '## 화면', '');
  if (!d.screens.added.length && !d.screens.removed.length) L.push('- 변화 없음');
  else {
    L.push('| 구분 | 화면ID | 이름 | 모듈 | 패턴 |', '|---|---|---|---|---|');
    for (const s of d.screens.added) L.push(`| 추가 | ${s.id} | ${s.name} | ${s.module} | ${s.pattern} |`);
    for (const s of d.screens.removed) L.push(`| 삭제 | ${s.id} | ${s.name} | ${s.module} | ${s.pattern} |`);
  }
  L.push('', '## 권한', '');
  L.push(`- 권한·결재 표 추가 ${list(d.perm.tablesAdded)} · 삭제 ${list(d.perm.tablesRemoved)}`);
  L.push(`- 역할 추가 ${list(d.perm.rolesAdded)} · 삭제 ${list(d.perm.rolesRemoved)}`);
  L.push(`- 버튼 추가 ${list(d.perm.buttonsAdded)} · 삭제 ${list(d.perm.buttonsRemoved)}`);
  L.push(`- 데이터 범위 ${d.perm.dataScope || '변화 없음'} · 업무 헤더 결재 칸 추가 ${list(d.perm.headerColsAdded)} · 삭제 ${list(d.perm.headerColsRemoved)}`);
  L.push('', '## 영향 받는 생성 화면', '');
  if (!d.affected.length) L.push('- 없음');
  else { L.push('| 화면ID | 이름 | 사유 |', '|---|---|---|'); for (const a of d.affected) L.push(`| ${a.id} | ${a.name} | ${a.why.join('; ')} |`); }
  L.push('');
  return L.join('\n');
}

// 재생성 BATCH JOB 요청 초안(batch_requests.json 항목과 같은 칸 + status draft)
function batchDraft(d, meta) {
  const m = meta || {};
  const at = m.at || new Date().toISOString();
  const steps = [];
  if (d.same) steps.push('차이 0건. 재생성 할 일 없음');
  else {
    steps.push(`1) G2 범위 다시 만들기: 화면 추가 ${d.counts.screensAdded}개, 삭제 ${d.counts.screensRemoved}개(node tools/Harness/generative/g2_scope.js <루트>)`);
    steps.push('2) G3 모델 다시 만들기 뒤 확정 2(node tools/Harness/generative/g3_model.js <루트>)');
    steps.push(`3) G4 DB 설계 다시 만들기 뒤 확정 3: 테이블 추가 ${d.counts.tablesAdded}개, 삭제 ${d.counts.tablesRemoved}개, 칸 추가 ${d.counts.colsAdded}개, 삭제 ${d.counts.colsRemoved}개(g4_db.js, g4_auth.js)`);
    steps.push(`4) G7 생성: 새 화면 ${d.counts.screensAdded}개, 영향 받는 화면 ${d.counts.affectedScreens}개 재생성(${d.affected.map(a => a.id).join(', ') || '없음'})`);
    if (d.counts.screensRemoved) steps.push(`5) 삭제 화면 ${d.screens.removed.map(s => s.id).join(', ')} 의 생성물 정리 목록 작성(지우기는 사람 확인)`);
    steps.push('6) G8 시험: 재생성 화면 CheckList, 권한 시험');
  }
  return {
    id: `BQ_DRAFT_SCALE_${d.from}_${d.to}`, at, after: '', gate: '', status: 'draft',
    title: `[생성형] ${m.id || ''} 규모 등급 ${d.from} → ${d.to} 재생성`.replace(/\s+/g, ' '),
    text: [`차이 원장 Doc/gen/scale_diff_${d.from}_${d.to}.md`, `건수 테이블 +${d.counts.tablesAdded}/-${d.counts.tablesRemoved}, 칸 +${d.counts.colsAdded}/-${d.counts.colsRemoved}, 화면 +${d.counts.screensAdded}/-${d.counts.screensRemoved}, 권한 변경 ${d.counts.permChanged}, 영향 화면 ${d.counts.affectedScreens}`].concat(steps).join('\n'),
    note: '초안. 사람이 차이 원장을 보고 승인한 뒤 BATCH JOB 카드에서 요청(3.11.5 385줄 승인 뒤 반영)',
  };
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const answers = Object.assign(G1.collect(project), { screensAdd: g.screensAdd, screensExclude: g.screensExclude });
  const from = norm(o.from || answers.scale); const to = norm(o.to);
  if (!from) throw new Error(`현재 등급 값 오류: ${o.from || answers.scale}`);
  if (!to) throw new Error(`새 등급 값 오류: ${o.to} (--to S|M|L|E)`);
  const dial = G4.resolveDialect(r, project, g, o.db);
  const d = diff(from, to, g.profileOverrides, { answers, dialect: dial.dialect, packs: o.packs });
  const at = o.at || new Date().toISOString();
  const meta = { id: project.id || '', domain: answers.domain, dialect: dial.dialect, at };
  const mdRel = `Doc/gen/scale_diff_${from}_${to}.md`;
  const jsonRel = `vibe/gen/scale_diff_${from}_${to}.json`;
  const draftRel = `vibe/gen/regen_batch_${from}_${to}.json`;
  const w = (rel, txt) => { const f = path.join(r, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt, 'utf8'); };
  w(mdRel, renderMd(d, meta));
  w(jsonRel, JSON.stringify(Object.assign({ step: 'scale-diff', at, id: meta.id, dialect: dial.dialect, dialectFrom: dial.from }, d), null, 2) + '\n');
  w(draftRel, JSON.stringify(batchDraft(d, meta), null, 2) + '\n');
  return Object.assign({ files: [mdRel, jsonRel, draftRel] }, d);
}

function selftest() {
  const os = require('os');
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const answers = { domain: 'MES', modules: ['기준정보', '작업지시', '생산실적'], regulation: ['없음'] };
  const up = diff('S', 'L', null, { answers });
  ok(up.counts.tablesAdded > 0 && up.direction === 'up', `S1 S → L 테이블 추가 ${up.counts.tablesAdded}개`);
  ok(up.tables.added.some(t => t.name === 'SYS_AUDIT_LOG') && up.perm.tablesAdded.includes('TB_ROLE_BUTTON'), 'S2 S → L 감사 로그 표, 버튼 권한 표 추가');
  const same = diff('M', 'M', null, { answers });
  ok(same.same && same.total === 0, `S3 M → M 차이 ${same.total}건`);
  const down = diff('L', 'S', null, { answers });
  ok(down.counts.tablesRemoved === up.counts.tablesAdded && down.direction === 'down', 'S4 L → S 삭제 테이블 수 = S → L 추가 수');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sdst_'));
  try {
    fs.mkdirSync(path.join(tmp, 'vibe'));
    fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ id: 'ST', kind: 'generative', generative: Object.assign({ scale: 'S' }, answers) }));
    const rr = run(tmp, { to: 'L', db: 'oracle19c', at: '2026-12-09T00:00:00Z' });
    ok(rr.files.every(f => fs.existsSync(path.join(tmp, f))), 'S5 파일 3개 생성');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const withGate = (f, t) => Object.assign({}, up, { gates: { from: Object.assign({}, up.gates.from, { model: f }), to: Object.assign({}, up.gates.to, { model: t }) } });
  const head = x => renderMd(x, {}).split('## 건수')[0];
  const mark = g => `${g} 모델 게이트 실패, 실제 흐름에서 생성되지 않음`;
  const hF = head(withGate(false, true)); const hT = head(withGate(true, false)); const hOk = head(withGate(true, true));
  ok(hF.includes(mark('S')) && !hF.includes(mark('L')) && hT.includes(mark('L')) && !hT.includes(mark('S')) && !hOk.includes('모델 게이트 실패'), 'S6 모델 게이트 실패 등급만 원장 머리에 표시');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const val = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const valued = new Set(['--to', '--from', '--db', '--packs']);
  const root = args.find((x, i) => !x.startsWith('--') && !(i > 0 && valued.has(args[i - 1])));
  if (!root || !val('--to')) { console.error('사용: node scale_diff.js <프로젝트 루트> --to <S|M|L|E> [--from <등급>] [--db oracle19c|mssql] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { to: val('--to'), from: val('--from'), db: val('--db'), packs: val('--packs') });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      const c = res.counts;
      console.log(`등급 ${res.from} → ${res.to} · 테이블 +${c.tablesAdded}/-${c.tablesRemoved} · 칸 +${c.colsAdded}/-${c.colsRemoved} · 화면 +${c.screensAdded}/-${c.screensRemoved} · 권한 변경 ${c.permChanged} · 영향 화면 ${c.affectedScreens}개`);
      console.log(`출력 ${res.files.join(', ')}`);
    }
    process.exit(0);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { snapshot, diff, renderMd, batchDraft, run, selftest };
