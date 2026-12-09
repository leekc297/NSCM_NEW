// G3 도메인 모델 모듈(개선안 20261208230518_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G3 행 '엔터티·관계, 상태 전이 · 확정 2 · 고아 엔터티 0, 순환 관계 표시'
//   입력 = <루트>/vibe/project.json(G1 수집 규칙) + G2 범위(<루트>/vibe/gen/scope.csv, 없으면 G2 규칙으로 계산)
//          + 도메인 팩 entities.csv, rules/state_transitions.csv + 실효 프로필(profile.js effective)
//   엔터티 = 범위 화면의 modules.csv entities 칸에 든 엔터티. 속성 = 팩 속성 중 min_grade <= 등급(엔터티 등급이 더 높으면 엔터티 등급)
//          + 실효 프로필 추가 속성(조직 키, 이력·감사 칸). 팩에 같은 속성 ID 가 있으면 붙이지 않음
//   관계 = 엔터티 행 rel_target(';' 구분) → 모델 안 대상만 관계. 모델 밖 대상은 refsOutside 로 표시
//   출력 = <루트>/vibe/gen/model.json(엔터티, 관계, 상태 전이, 고아 엔터티, 순환 관계, 게이트)
//   게이트 = 고아 엔터티 0(엔터티가 2개 이상일 때 관계가 하나도 없는 엔터티). 순환 관계는 목록으로 표시하고 게이트에 넣지 않음
//   확정 2 = 사람이 model.json 의 entities, relations 를 고친 뒤 --check 로 고아·순환을 다시 계산
//   사용: node g3_model.js <프로젝트 루트> [--check] [--json] [--packs <도메인 팩 폴더>] · node g3_model.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');
const G2 = require('./g2_scope.js');
const P = require('./profile.js');

const rank = g => P.GRADES.indexOf(String(g || '').trim().toUpperCase());
const maxGrade = (a, b) => (rank(a) >= rank(b) ? a : b);

// 실효 프로필 추가 속성(항목 키 → 등급별 속성). 3.9.4 표 조직 키, 이력·감사 행의 권장안 초안(결정 D16 확정 전)
const PROFILE_ATTRS = {
  orgKey: {
    S: [],
    M: [['PLANT_CD', '사업장 코드', 'code']],
    L: [['COMPANY_CD', '회사 코드', 'code'], ['PLANT_CD', '사업장 코드', 'code']],
    E: [['TENANT_ID', '테넌트 ID', 'code'], ['GROUP_CD', '그룹 코드', 'code'], ['COMPANY_CD', '회사 코드', 'code'], ['PLANT_CD', '사업장 코드', 'code']],
  },
  audit: (() => {
    const base = [['REG_ID', '등록자', 'code'], ['REG_DT', '등록 일시', 'datetime'], ['UPD_ID', '수정자', 'code'], ['UPD_DT', '수정 일시', 'datetime']];
    return { S: base, M: base, L: base, E: base };
  })(),
};

function readCsvIf(file) { return fs.existsSync(file) ? G2.readCsv(file) : []; }

function loadPackModel(domain, packsDir) {
  const pack = G2.loadPack(domain, packsDir);
  return Object.assign(pack, {
    entities: readCsvIf(path.join(pack.dir, 'entities.csv')),
    transitions: readCsvIf(path.join(pack.dir, 'rules', 'state_transitions.csv')),
  });
}

// 범위 화면 키 → 엔터티 ID 목록(modules.csv entities 칸, ';' 구분)
function scopeEntities(packRows, scopeRows) {
  const keys = new Set((scopeRows || []).map(r => String(r['화면ID'] || '').trim()));
  const ids = [];
  for (const r of packRows) {
    if (!keys.has(r.screen_key)) continue;
    for (const e of String(r.entities || '').split(';').map(s => s.trim()).filter(Boolean)) if (!ids.includes(e)) ids.push(e);
  }
  return ids;
}

// 순환 관계 찾기(방향 그래프, 강연결 요소 크기 2 이상 또는 자기 참조)
function findCycles(names, relations) {
  const adj = new Map(names.map(n => [n, []]));
  for (const r of relations) if (adj.has(r.from) && adj.has(r.to)) adj.get(r.from).push(r.to);
  let idx = 0; const index = new Map(); const low = new Map(); const stack = []; const on = new Set(); const out = [];
  const strong = v => {
    index.set(v, idx); low.set(v, idx); idx++; stack.push(v); on.add(v);
    for (const w of adj.get(v)) {
      if (!index.has(w)) { strong(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (on.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
    }
    if (low.get(v) === index.get(v)) {
      const comp = []; let w;
      do { w = stack.pop(); on.delete(w); comp.push(w); } while (w !== v);
      if (comp.length > 1 || adj.get(v).includes(v)) out.push(comp.reverse());
    }
  };
  for (const n of names) if (!index.has(n)) strong(n);
  return out;
}

// 고아 엔터티 = 엔터티 2개 이상일 때 들어오는 관계도 나가는 관계도 없는 엔터티(자기 참조만 있는 것도 고아)
function findOrphans(names, relations) {
  if (names.length < 2) return [];
  const linked = new Set();
  for (const r of relations) if (r.from !== r.to && names.includes(r.from) && names.includes(r.to)) { linked.add(r.from); linked.add(r.to); }
  return names.filter(n => !linked.has(n));
}

function analyze(entities, relations) {
  const names = (entities || []).map(e => e.id);
  const orphans = findOrphans(names, relations || []);
  const cycles = findCycles(names, relations || []);
  return { gate: !orphans.length, orphans, cycles };
}

// 모델 만들기
function build(answers, pack, scopeRows, opts) {
  const a = answers || {}; const o = opts || {};
  const grade = String(a.scale || '').trim().toUpperCase();
  if (rank(grade) < 0) throw new Error(`규모 등급 ${a.scale}: ${P.GRADES.join(', ')} 중 하나 아님`);
  const prof = P.effective(grade, o.overrides, { regulation: a.regulation });
  const ids = scopeEntities(pack.rows, scopeRows);
  const byId = new Map();
  for (const r of pack.entities) {
    if (!byId.has(r.entity_id)) byId.set(r.entity_id, { head: null, attrs: [] });
    const slot = byId.get(r.entity_id);
    if (!r.attr_id) { if (!slot.head) slot.head = r; } else slot.attrs.push(r);
  }
  const unknown = ids.filter(id => !byId.has(id) || !byId.get(id).head);
  const entities = []; const relations = []; const refsOutside = [];
  for (const id of ids) {
    const slot = byId.get(id);
    if (!slot || !slot.head) continue;
    const h = slot.head;
    const g = maxGrade(grade, h.min_grade || 'S');
    const attrs = slot.attrs.filter(x => rank(x.min_grade || 'S') <= rank(g)).map(x => ({
      id: x.attr_id, name: x.attr_name, type: x.attr_type, required: x.attr_required === 'Y', minGrade: x.min_grade, source: 'pack',
      status: x.status_rule || undefined,
    }));
    const have = new Set(attrs.map(x => x.id));
    for (const k of Object.keys(PROFILE_ATTRS)) {
      const it = prof.items[k]; if (!it) continue;
      for (const [aid, an, at] of PROFILE_ATTRS[k][it.grade] || []) {
        if (have.has(aid)) continue;
        have.add(aid);
        attrs.push({ id: aid, name: an, type: at, required: true, minGrade: it.grade, source: `profile:${k}`, why: it.why });
      }
    }
    const ent = { id, name: h.entity_name, minGrade: h.min_grade || 'S', overGrade: rank(h.min_grade || 'S') > rank(grade), attrs };
    if (rank(prof.items.audit && prof.items.audit.grade) >= rank('M')) ent.history = true;
    entities.push(ent);
    for (const t of String(h.rel_target || '').split(';').map(s => s.trim()).filter(Boolean)) {
      if (ids.includes(t) && byId.has(t)) relations.push({ from: id, to: t, kind: h.rel_kind || '' });
      else refsOutside.push({ from: id, to: t, kind: h.rel_kind || '' });
    }
  }
  const inModel = new Set(entities.map(e => e.id));
  const transitions = pack.transitions
    .filter(t => inModel.has(t.entity_id) && rank(t.min_grade || 'S') <= rank(grade))
    .map(t => ({ rule: t.rule_key, entity: t.entity_id, field: t.status_field, from: t.from_status, to: t.to_status, action: t.action, role: t.role, minGrade: t.min_grade }));
  return { grade, profile: prof, entities, relations, refsOutside, unknownEntities: unknown, transitions };
}

function loadScope(root, answers, pack, g) {
  const f = path.join(root, 'vibe', 'gen', 'scope.csv');
  if (fs.existsSync(f)) return { rows: G2.readCsv(f), from: 'vibe/gen/scope.csv' };
  const b = G2.build(answers, pack, { screensAdd: g.screensAdd, screensExclude: g.screensExclude });
  return { rows: b.rows, from: 'G2 규칙 계산(scope.csv 없음)' };
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  const answers = G1.collect(project);
  const outRel = path.join('vibe', 'gen', 'model.json');
  const outAbs = path.join(r, outRel);
  let model; let mode = 'build';
  if (o.check) {
    if (!fs.existsSync(outAbs)) throw new Error(`model.json 없음: ${outAbs}`);
    model = JSON.parse(fs.readFileSync(outAbs, 'utf8').replace(/^﻿/, ''));
    mode = 'check';
  } else {
    const pack = loadPackModel(answers.domain, o.packs);
    const scope = loadScope(r, answers, pack, g);
    const b = build(answers, pack, scope.rows, { overrides: g.profileOverrides });
    model = {
      domain: pack.key, pack: path.relative(r, pack.dir).replace(/\\/g, '/'), scopeFrom: scope.from, grade: b.grade,
      profile: Object.fromEntries(Object.entries(b.profile.items).map(([k, v]) => [k, { grade: v.grade, source: v.source }])),
      entities: b.entities, relations: b.relations, refsOutside: b.refsOutside, unknownEntities: b.unknownEntities, transitions: b.transitions,
    };
  }
  const res = analyze(model.entities, model.relations);
  const out = Object.assign({}, model, { step: 'G3', id: project.id || '', at: o.at || new Date().toISOString(), mode,
    entityCount: (model.entities || []).length, relationCount: (model.relations || []).length, transitionCount: (model.transitions || []).length,
    gate: res.gate, orphans: res.orphans, cycles: res.cycles, confirmed: false,
  });
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, JSON.stringify(out, null, 2) + '\n', 'utf8');
  return Object.assign({ resultFile: outRel.replace(/\\/g, '/') }, out);
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const E = ids => ids.map(id => ({ id }));
  const a1 = analyze(E(['A', 'B', 'C']), [{ from: 'B', to: 'A' }]);
  ok(!a1.gate && a1.orphans.join() === 'C', 'S1 관계 없는 C = 고아, 게이트 실패');
  const a2 = analyze(E(['A', 'B', 'C']), [{ from: 'A', to: 'B' }, { from: 'B', to: 'C' }, { from: 'C', to: 'A' }]);
  ok(a2.gate && a2.cycles.length === 1 && a2.cycles[0].slice().sort().join() === 'A,B,C', 'S2 A → B → C → A = 순환 1건 표시, 게이트 통과');
  const a3 = analyze(E(['A', 'B']), [{ from: 'A', to: 'A' }, { from: 'B', to: 'A' }]);
  ok(a3.cycles.length === 1 && a3.cycles[0].join() === 'A', 'S3 자기 참조 A = 순환 표시');
  ok(analyze(E(['A']), []).gate, 'S4 엔터티 1개 = 고아 아님');
  const pack = loadPackModel('MES');
  const s = G2.build({ scale: 'S', modules: ['작업지시', '생산실적', '기준정보'] }, pack);
  const m = build({ scale: 'S', modules: [], regulation: ['없음'] }, pack, s.rows);
  ok(m.entities.length > 0 && m.entities.every(e => e.attrs.some(x => x.id === 'REG_ID')), `S5 MES S 엔터티 ${m.entities.length}개, 감사 칸 붙음`);
  const mL = build({ scale: 'L', modules: [] }, pack, s.rows);
  ok(mL.entities[0].attrs.some(x => x.id === 'COMPANY_CD') && !m.entities[0].attrs.some(x => x.id === 'COMPANY_CD'), 'S6 등급 L = 회사 코드 칸 추가, S = 없음');
  const procRel = m.relations.filter(r => r.to === 'PROCESS');
  const a7 = analyze(m.entities, m.relations);
  ok(m.entities.some(e => e.id === 'PROCESS') && procRel.length === 1 && a7.orphans.length === 0, `S7 MES S 기준정보 포함 = PROCESS 관계 ${procRel.length}건, 고아 ${a7.orphans.length}건`);
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const pi = args.indexOf('--packs');
  const packs = pi >= 0 ? args[pi + 1] : undefined;
  const root = args.find((a, i) => !a.startsWith('--') && !(pi >= 0 && i === pi + 1));
  if (!root) { console.error('사용: node g3_model.js <프로젝트 루트> [--check] [--json] [--packs <폴더>] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { check: args.includes('--check'), packs });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`G3 게이트 ${res.gate ? '통과' : '실패'} · 엔터티 ${res.entityCount}개 · 관계 ${res.relationCount}건 · 상태 전이 ${res.transitionCount}건 · 고아 엔터티 ${res.orphans.length}건${res.orphans.length ? ' (' + res.orphans.join(', ') + ')' : ''} · 순환 관계 ${res.cycles.length}건${res.cycles.length ? ' (' + res.cycles.map(c => c.join(' → ')).join('; ') + ')' : ''}`);
      console.log(`출력 ${res.resultFile}`);
    }
    process.exit(res.gate ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { PROFILE_ATTRS, loadPackModel, scopeEntities, findCycles, findOrphans, analyze, build, run, selftest };
