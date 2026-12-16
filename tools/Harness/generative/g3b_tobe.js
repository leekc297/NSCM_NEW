// G3B TO-BE 구성 확정 승인 지점(개선안 20261208230519_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 422줄 'P12 AI 생성형: 생성 흐름에 TO-BE 구성 확정 승인 지점 추가(도메인 모델 뒤, DB 생성 전)'
//          613줄 결정 D26 'AI 생성형 승인 지점에 TO-BE 구성 확정 추가(5곳)' 중 승인 지점 3
//   순서 = G3 도메인 모델(vibe/gen/model.json 게이트 통과) 뒤, DB 생성 전
//   입력 = <루트>/vibe/project.json(G1 수집 규칙) + 도메인 팩 needs.json(vm-tobe-propose.needsFor) + 실효 프로필(profile.js effective) + 운영 형태(tenancy)
//   제안 = vm-tobe-propose.propose 안 3개(권장 1 + 대안 2, 화면 생성 틀이 있는 그리드만 = templates.js GRIDS). 결과 <루트>/vibe/gen/tobe_proposal.json(안, 필요 기능 충족표, 승인 상태)
//   확정
//     시험 모드(--test 또는 project.json generative.testMode true) = 결정 L8 고정 구성(project.json packs) 안, packs 없으면 권장안 자동 확정 표시 + commit(vibe/tobe_stack.json, vibe/rules/tobe_rule_registry.csv TO-BE RULE 초안)
//     그 밖 = 승인 대기(status pending). 사람이 고른 안을 --commit <안 id> 로 확정
//   종료 코드 0 = 제안 또는 확정 끝 · 1 = G3 게이트 미통과, model.json 없음, 안 0개 · 2 = 오류
//   사용: node g3b_tobe.js <프로젝트 루트> [--test] [--commit <안 id> [--by <확정한 사람>]] [--packs <도메인 팩 폴더>] [--json] · node g3b_tobe.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const G1 = require('./g1_interview.js');
const P = require('./profile.js');
const T = require('../../VibeManager/vm-tobe-propose.js');
const GEN_GRIDS = require('../templates.js').GRIDS;

const APPROVAL = { no: 3, name: 'TO-BE 구성 확정', decision: 'D26' };
const OUT_REL = 'vibe/gen/tobe_proposal.json';
const rank = g => P.GRADES.indexOf(String(g || '').trim().toUpperCase());

// 실효 프로필 항목 등급 → 필요 기능(3.9.4 표 결재, 이력·감사, 다국어·통화, 인터페이스, 화면 행). 결정 D16 확정 전 권장안 초안
const PROFILE_NEEDS = [
  { key: 'approval', id: 'approval', from: 'M', requiredFrom: 'L' },
  { key: 'audit', id: 'audit', from: 'L', requiredFrom: 'L' },
  { key: 'i18n', id: 'i18n', from: 'L', requiredFrom: 'L' },
  { key: 'i18n', id: 'multiCurrency', from: 'E', requiredFrom: 'E' },
  { key: 'interface', id: 'batch', from: 'L', requiredFrom: 'E' },
  // 개선안 20261209033119_SELF: 인터페이스 L '+ API 연동, 배치'. 제공 컴포넌트 없음 → vm-tobe-propose devOnly(직접 개발)
  { key: 'interface', id: 'api', from: 'L', requiredFrom: 'L', label: 'API 연동' },
  { key: 'screen', id: 'chart', from: 'L', requiredFrom: 'E' },
];

// 도메인 팩 필요 기능 + 실효 프로필 필요 기능. 같은 id 는 팩 행을 두고, 프로필이 필수면 필수로 올림
function needsOf(answers, prof, opts) {
  const o = opts || {};
  const base = T.needsFor(answers.domain, { scale: answers.scale, tenancy: answers.tenancy, modules: answers.modules, packsDir: o.packs });
  const out = base.map(n => Object.assign({}, n));
  for (const r of PROFILE_NEEDS) {
    const it = prof.items[r.key]; if (!it || rank(it.grade) < rank(r.from)) continue;
    const required = rank(it.grade) >= rank(r.requiredFrom);
    const src = `profile:${r.key}`;
    const cur = out.find(n => n.id === r.id);
    if (cur) { if (required && !cur.required) { cur.required = true; cur.source = `${cur.source || 'pack'}+${src}`; } continue; }
    out.push({ id: r.id, required, label: T.FEATURES[r.id] || r.label || r.id, minGrade: it.grade, source: src, why: it.why });
  }
  return out;
}

// 필요 기능 충족표(기능 × 안)
function coverageTable(needs, plans) {
  return needs.map(n => ({ id: n.id, label: n.label, required: n.required, source: n.source || '',
    plans: Object.fromEntries(plans.map(p => [p.id, !p.coverage.unmet.some(u => u.id === n.id)])) }));
}

function readProject(root) {
  const pj = path.join(root, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = JSON.parse(fs.readFileSync(pj, 'utf8').replace(/^﻿/, ''));
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  return { project, g };
}

function writeOut(root, obj) {
  const abs = path.join(root, OUT_REL);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function doCommit(root, prop, planId, by, at) {
  const plan = prop.plans.find(p => p.id === planId);
  if (!plan) throw new Error(`안 없음: ${planId} (있는 안 ${prop.plans.map(p => p.id).join(', ')})`);
  const c = T.commit(root, { plans: prop.plans, plan, needs: prop.needs, by, at });
  return { plan: planId, by, at, written: c.written, same: c.same, diffs: c.diffs.map(d => ({ path: d.path, what: d.what })), rules: c.rules };
}

// 2026-12-09 개선안 20261209045955_SELF: 시험 모드 = 결정 L8(Doc/verify/_TWO_SCREENS_DECISIONS.md:674) 고정 구성
//   project.json packs(tobeFe, tobeGrid, tobeBe, tobeDb) → 안 항목(fe, grid, be, db). 값이 없는 키는 고정하지 않음
const PACK_KEYS = { tobeFe: 'fe', tobeGrid: 'grid', tobeBe: 'be', tobeDb: 'db' };
function packFixed(project, g) {
  const src = Object.assign({}, (project && project.packs) || {}, (g && g.packs && g !== project) ? g.packs : {});
  const out = {};
  for (const [pk, k] of Object.entries(PACK_KEYS)) if (src[pk]) out[k] = String(src[pk]);
  return out;
}
const sameAs = (plan, fx) => Object.keys(fx).every(k => plan.items && plan.items[k] === fx[k]);

// 시험 모드 확정안 고르기. 반환 { plan, how, added } · how = recommended(팩 고정 없음) | same(제안 안에 같은 안) | repropose(팩 값 고정 재제안) | built(packs 값으로 만든 안)
function pickTestPlan(res, rec, fx, proposeAgain) {
  if (!Object.keys(fx).length) return { plan: rec, how: 'recommended', added: false };
  const same = res.plans.find(p => sameAs(p, fx));
  if (same) return { plan: same, how: 'same', added: false };
  const again = proposeAgain ? proposeAgain(fx) : null;
  const hit = again && (again.plans || []).find(p => sameAs(p, fx));
  if (hit) return { plan: Object.assign({}, hit, { recommended: false, rank: res.plans.length + 1 }), how: 'repropose', added: true };
  const items = Object.assign({}, rec.items, fx);
  const itemSrc = Object.assign({}, rec.itemSrc || {}); for (const k of Object.keys(fx)) itemSrc[k] = 'fixed';
  const components = (rec.components || []).map(c => (c === rec.items.grid && fx.grid ? fx.grid : c));
  const id = `L8:${Object.keys(fx).map(k => fx[k]).join('+')}`;
  const plan = Object.assign({}, rec, { id, name: '결정 L8 고정 구성', source: 'fixed', recommended: false, rank: res.plans.length + 1, items, itemSrc, components,
    reasons: [`결정 L8 고정 구성(project.json packs). 기반 안 ${rec.id}`].concat(rec.reasons || []), coverageFrom: rec.id });
  return { plan, how: 'built', added: true };
}

// 2026-12-13 개선안 20261209042905_SELF: 화면 생성 틀이 없는 그리드(gen.js 가 종료 코드 2 로 멈춤)는 제안하지 않음
//   제안에 틀 없는 그리드가 있으면 틀 있는 그리드마다 grid 를 고정해 다시 제안하고 합쳐 3개를 고름. 순서 = vm-tobe-propose 정렬 기준(경고 수, 충족 수, 팩, 유료, 규모)
//   사용자가 그리드를 고정(tobeFixed.grid)했으면 그 값만 봄
function proposeGen(input, opts, propose, grids) {
  const ask = propose || T.propose; const can = grids || GEN_GRIDS;
  const res = ask(input, opts);
  const has = p => can.includes(p.items && p.items.grid);
  if (res.plans.every(has)) return res;
  const fixed = input.fixed || {};
  const drop = res.plans.filter(p => !has(p));
  const use = fixed.grid ? can.filter(x => x === fixed.grid) : can;
  const got = use.map(x => ask(Object.assign({}, input, { fixed: Object.assign({}, fixed, { grid: x }) }), opts));
  const seen = new Set();
  const all = got.flatMap(x => x.plans).filter(p => has(p) && !seen.has(p.id) && seen.add(p.id));
  const n = v => (v ? 1 : 0);
  all.sort((a, b) => (a.warnings || []).length - (b.warnings || []).length || b.coverage.met - a.coverage.met || n(b.pack) - n(a.pack) || n(a.paid) - n(b.paid) || n(b.scaleFit) - n(a.scaleFit));
  const pick = all.slice(0, 3);
  // 3안의 화면, 서버 기술이 같으면 마지막 안을 다른 기술 조합으로 바꿈(vm-tobe-propose 와 같은 기준)
  const tech = p => `${p.items.fe}|${p.items.be}`;
  if (pick.length === 3 && pick.every(p => tech(p) === tech(pick[0]))) { const other = all.find(p => tech(p) !== tech(pick[0])); if (other) pick[2] = other; }
  const plans = pick.map((p, i) => Object.assign({}, p, { rank: i + 1, recommended: i === 0 }));
  for (const p of plans) {
    const rest = plans.filter(q => q !== p);
    p.diff = Object.keys(p.items).filter(k => rest.some(q => q.items[k] !== p.items[k])).map(k => ({ key: k, value: p.items[k], others: rest.map(q => q.items[k]) }));
    const oc = new Set(rest.flatMap(q => q.components || []));
    const own = (p.components || []).filter(x => !oc.has(x)); if (own.length) p.diff.push({ key: 'components', value: own, others: [] });
  }
  const out = Object.assign({}, res, { plans, excluded: res.excluded.concat(drop.map(p => ({ id: p.id, why: `화면 생성 틀 없는 그리드: ${p.items.grid}` }))) });
  delete out.short; delete out.relax;
  if (plans.length < 3) out.short = `화면 생성 틀이 있는 그리드(${can.join(', ')})로 만든 안 ${plans.length}개. 틀이 없어 뺀 그리드 ${[...new Set(drop.map(p => p.items.grid))].join(', ')}`;
  return out;
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const { project, g } = readProject(r);
  const at = o.at || new Date().toISOString();

  // 사람 확정(--commit)
  if (o.commit) {
    const abs = path.join(r, OUT_REL);
    if (!fs.existsSync(abs)) throw new Error(`tobe_proposal.json 없음: ${abs}`);
    const prop = JSON.parse(fs.readFileSync(abs, 'utf8').replace(/^﻿/, ''));
    const by = o.by || '사람 확정';
    prop.confirmed = doCommit(r, prop, o.commit, by, at);
    prop.status = 'confirmed'; prop.autoConfirmed = false; prop.statusText = `${by}: ${o.commit}`;
    writeOut(r, prop);
    return Object.assign({ resultFile: OUT_REL, ok: true }, prop);
  }

  const answers = G1.collect(project);
  const modelAbs = path.join(r, 'vibe', 'gen', 'model.json');
  const base = { step: 'G3B', id: project.id || '', at, approvalPoint: APPROVAL, domain: answers.domain, grade: String(answers.scale || '').toUpperCase(), tenancy: answers.tenancy || '' };
  if (!fs.existsSync(modelAbs)) {
    const out = Object.assign(base, { ok: false, status: 'blocked', statusText: 'G3 model.json 없음. g3_model.js 먼저 실행', plans: [] });
    writeOut(r, out); return Object.assign({ resultFile: OUT_REL }, out);
  }
  const model = JSON.parse(fs.readFileSync(modelAbs, 'utf8').replace(/^﻿/, ''));
  base.g3 = { gate: model.gate === true, orphans: model.orphans || [], file: 'vibe/gen/model.json' };
  if (model.gate !== true) {
    const out = Object.assign(base, { ok: false, status: 'blocked', statusText: `G3 게이트 미통과(고아 엔터티 ${(model.orphans || []).join(', ')})`, plans: [] });
    writeOut(r, out); return Object.assign({ resultFile: OUT_REL }, out);
  }

  const prof = P.effective(answers.scale, g.profileOverrides, { regulation: answers.regulation });
  const needs = needsOf(answers, prof, o);
  const res = proposeGen({ needs, scale: base.grade, tenancy: answers.tenancy, org: g.org, fixed: g.tobeFixed }, { packStacks: o.packStacks });
  const rec = res.plans.find(p => p.recommended) || null;
  const test = o.test === true || g.testMode === true;
  const out = Object.assign(base, {
    profile: Object.fromEntries(Object.entries(prof.items).map(([k, v]) => [k, v.grade])),
    needs: res.needs.map(n => ({ id: n.id, label: n.label, required: n.required, source: (needs.find(x => x.id === n.id) || {}).source || '' })),
    devOnly: res.devOnly, excludedCount: res.excluded.length, short: res.short || '',
    recommended: rec ? rec.id : '', plans: res.plans, coverageTable: coverageTable(needs, res.plans),
    mode: test ? 'test' : 'approval', ok: !!rec,
  });
  if (!rec) { out.status = 'blocked'; out.statusText = res.short || '안 0개'; writeOut(r, out); return Object.assign({ resultFile: OUT_REL }, out); }
  if (test) {
    const fx = packFixed(project, g);
    const proposeAgain = f => T.propose({ needs, scale: base.grade, tenancy: answers.tenancy, org: g.org, fixed: Object.assign({}, g.tobeFixed, f) }, { packStacks: o.packStacks });
    const pk = pickTestPlan(res, rec, fx, proposeAgain);
    if (pk.added) { out.plans = out.plans.concat([pk.plan]); out.coverageTable = coverageTable(needs, out.plans); }
    out.testFixed = { decision: 'L8', packs: fx, how: pk.how, plan: pk.plan.id };
    out.confirmed = doCommit(r, out, pk.plan.id, '시험 모드 자동 확정', at);
    out.status = 'confirmed'; out.autoConfirmed = true;
    out.statusText = pk.how === 'recommended' ? `시험 모드: 권장안 ${rec.id} 자동 확정` : `시험 모드: 결정 L8 고정 구성 ${pk.plan.id} 자동 확정(권장안 ${rec.id})`;
  } else {
    out.status = 'pending'; out.autoConfirmed = false; out.statusText = `승인 대기: 승인 지점 ${APPROVAL.no} ${APPROVAL.name}. 권장안 ${rec.id}`;
  }
  writeOut(r, out);
  return Object.assign({ resultFile: OUT_REL }, out);
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const pS = P.effective('S'); const pL = P.effective('L'); const pE = P.effective('E');
  const a = { domain: 'MES', scale: 'S', tenancy: 'single', modules: [] };
  const nS = needsOf(a, pS); const nL = needsOf(Object.assign({}, a, { scale: 'L' }), pL); const nE = needsOf(Object.assign({}, a, { scale: 'E' }), pE);
  ok(!nS.some(n => String(n.source).includes('profile:')), 'S1 S 등급 = 프로필 필요 기능 없음');
  ok(nL.some(n => n.id === 'audit' && n.required) && nL.some(n => n.id === 'i18n' && n.required), 'S2 L 등급 = 감사 이력, 다국어 필수');
  ok(nE.some(n => n.id === 'multiCurrency' && n.required) && nE.some(n => n.id === 'chart' && n.required), 'S3 E 등급 = 다통화, 차트 필수');
  ok(!nS.some(n => n.id === 'api') && nL.some(n => n.id === 'api' && n.required && n.label === 'API 연동') && nE.some(n => n.id === 'api' && n.required), 'S6 인터페이스 L 이상 = 필요 기능 API 연동 필수(S 없음)');
  const tb = coverageTable([{ id: 'x', label: 'x', required: true }], [{ id: 'P1', coverage: { unmet: [] } }, { id: 'P2', coverage: { unmet: [{ id: 'x' }] } }]);
  ok(tb[0].plans.P1 === true && tb[0].plans.P2 === false, 'S4 충족표 = 안별 충족 여부');
  // L8 고정 표본(개선안 20261209045955_SELF): 권장안 그리드 tanstack, packs 그리드 wijmo-flexgrid
  const recT = { id: 'NSCM+tanstack-table-v8', recommended: true, items: { fe: 'react18-nscm', grid: 'tanstack-table-v8', be: 'springboot35-mybatis', db: 'oracle19c' }, components: ['tanstack-table-v8', 'echarts'], coverage: { unmet: [] } };
  const agT = { id: 'NSCM+ag-grid-community', items: Object.assign({}, recT.items, { grid: 'ag-grid-community' }), components: [], coverage: { unmet: [] } };
  const fx8 = packFixed({ packs: { tobeFe: 'react18-nscm', tobeGrid: 'wijmo-flexgrid', tobeBe: 'springboot35-mybatis', tobeDb: 'oracle19c', devMode: 'db-first' } }, {});
  const b8 = pickTestPlan({ plans: [recT, agT] }, recT, fx8, () => ({ plans: [] }));
  const s8 = pickTestPlan({ plans: [recT, agT] }, recT, packFixed({ packs: { tobeGrid: 'ag-grid-community' } }, {}), null);
  const n8 = pickTestPlan({ plans: [recT] }, recT, packFixed({}, {}), null);
  ok(b8.how === 'built' && b8.plan.items.grid === 'wijmo-flexgrid' && b8.plan.components[0] === 'wijmo-flexgrid' && b8.plan.id.startsWith('L8:') && !('devMode' in fx8)
    && s8.how === 'same' && s8.plan.id === agT.id && n8.how === 'recommended' && n8.plan.id === recT.id, 'S5 시험 모드 = 결정 L8 packs 고정 구성 확정(같은 안 있으면 그 안, 없으면 packs 로 만듦, packs 없으면 권장안)');
  // 틀 없는 그리드를 제안하지 않음(개선안 20261209042905_SELF)
  const inL = { needs: nL, scale: 'L', tenancy: 'single' };
  const rL = proposeGen(inL); const rS = proposeGen({ needs: nS, scale: 'S', tenancy: 'single' });
  ok([rL, rS].every(r => r.plans.length === 3 && r.plans.every(p => GEN_GRIDS.includes(p.items.grid)) && r.plans.filter(p => p.recommended).length === 1 && r.plans[0].recommended),
    `S7 제안 안 3개 그리드 = 화면 생성 틀 있는 것만(S ${rS.plans.map(p => p.items.grid).join(', ')} · L ${rL.plans.map(p => p.items.grid).join(', ')})`);
  // 2026-12-16 VMO 20261213182415_SELF: tanstack-table-v8 틀 추가로 틀 없는 그리드 표본 = ag-grid-community
  const rF = proposeGen(Object.assign({}, inL, { fixed: { grid: 'ag-grid-community' } }));
  ok(rF.plans.length === 0 && /ag-grid-community/.test(rF.short || ''), 'S7 틀 없는 그리드를 고정한 입력 = 안 0개, 사유에 그리드 이름');
  const rP = proposeGen({ needs: [{ id: 'grid.virtual', label: '대량 행 그리드', required: false }], scale: 'S', tenancy: 'single', org: { paidOk: false } });
  ok(rP.plans.length >= 1 && rP.plans.every(p => GEN_GRIDS.includes(p.items.grid) && !p.paid), `S9 유료 불가(org.paidOk=false) 입력 = 무료 틀 그리드 안 1개 이상(${rP.plans.map(p => p.items.grid).join(', ')})`);
  const genSrc = fs.readFileSync(path.join(__dirname, '..', 'gen.js'), 'utf8').match(/const GEN_GRIDS = (\[[^\]]*\])|GEN_GRIDS = .*GRIDS/);
  ok(!!genSrc && (!genSrc[1] || JSON.stringify(JSON.parse(genSrc[1].replace(/'/g, '"'))) === JSON.stringify(GEN_GRIDS)), 'S8 templates.js GRIDS = gen.js GEN_GRIDS');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const val = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const valIdx = new Set(['--packs', '--commit', '--by'].map(k => args.indexOf(k)).filter(i => i >= 0).map(i => i + 1));
  const root = args.find((x, i) => !x.startsWith('--') && !valIdx.has(i));
  if (!root) { console.error('사용: node g3b_tobe.js <프로젝트 루트> [--test] [--commit <안 id> [--by <확정한 사람>]] [--packs <폴더>] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { test: args.includes('--test'), commit: val('--commit'), by: val('--by'), packs: val('--packs') });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      const rec = (res.plans || []).find(p => p.id === (res.confirmed ? res.confirmed.plan : res.recommended));
      console.log(`G3B 승인 지점 ${APPROVAL.no} ${APPROVAL.name} · ${res.statusText} · 안 ${(res.plans || []).length}개${rec ? ` · ${rec.id} 필요 기능 ${rec.coverage.text} 충족` : ''}`);
      if (res.confirmed) console.log(`확정 파일 ${res.confirmed.written.concat(res.confirmed.same).filter(f => /tobe_stack|tobe_rule/.test(f)).join(', ')}${res.confirmed.diffs.length ? ` · 덮지 않은 파일 ${res.confirmed.diffs.map(d => d.path).join(', ')}` : ''}`);
      console.log(`출력 ${res.resultFile}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { APPROVAL, PROFILE_NEEDS, needsOf, coverageTable, packFixed, pickTestPlan, proposeGen, run, selftest };
