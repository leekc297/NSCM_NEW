// 2026-12-04 개선안 20261204194536_SELF: TO-BE 구성 제안 엔진(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.11.3, 3.11.7, 결정 D23 D24 D27)
//   propose({ needs, scale, tenancy, org, fixed }, opts) = 안 3개(권장 1 + 대안 2)
//     후보 원천 순서(D24): 1 검증된 팩 조합 → 2 같은 PC 다른 프로젝트 설정(opts.projects) → 3 AI 제안(opts.ai, 빈 항목만 채움, 읽기 전용)
//     필수 기능을 못 채우는 후보는 뺌(D27). 순위 = 선택 기능 충족 수, 팩 유무, 유료 여부, 규모 적합
//     안마다 항목 값, 이유, 맞는 규모, 팩 유무, 유료 여부, 다른 안과 다른 항목, 필요 기능 n개 중 m개, 못 채운 기능(추가 컴포넌트 후보 또는 직접 개발)
//     기능표에 제공 컴포넌트가 없는 기능(결재, 마스킹 등)은 어느 후보도 못 채우므로 거르기에서 빼고 devOnly 와 안마다 '직접 개발'(common)로 표시
//     수치(성능, 소요)는 후보에 measured 가 있을 때만 metrics 로 내보냄
//   check(items) = 맞지 않는 조합 경고(확정은 막지 않음, block 항상 false)
//   컴포넌트 기능표 기본값은 일반 지식 초안. 팩 프로브로 확인하지 않아 confirmed=false(미확인). opts.catalog 로 CORE/catalog/components.json 내용을 넘기면 그 값을 씀
//   사용: node vm-tobe-propose.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');

// 필요 기능 id → 이름(3.11.7 표의 기능)
const FEATURES = {
  'grid.virtual': '대량 행 그리드', 'grid.multiHeader': '다단 머리글', 'grid.bulkEdit': '대량 편집·붙여넣기', 'grid.merge': '셀 병합',
  'grid.tree': '트리 그리드', 'grid.freeze': '고정 열·행', 'grid.group': '행 그룹·소계', 'grid.masterDetail': '마스터-디테일 그리드',
  'pivot': '피벗', 'excel.io': 'Excel 입출력', 'chart': '차트·대시보드', 'gantt': '간트', 'realtime': '실시간 갱신',
  'terminal': '현장 단말 입력(터치, 스캐너)', 'mobile': '모바일 화면', 'label': '라벨·바코드 출력', 'report': '보고서 출력',
  'approval': '결재', 'multiCurrency': '다통화', 'i18n': '다국어', 'form': '폼 중심 입력', 'masking': '개인정보 마스킹',
  'esign': '전자서명', 'audit': '감사 이력', 'attach': '첨부', 'periodCompare': '기간 비교', 'batch': '계산 배치',
  'grid.basic': '조회 그리드',
};

// 업무 유형별 필요 기능 초안(3.11.7-4 표). 전부 필수로 시작, 마법사에서 넣거나 빼고 필수·선택을 바꿈
const DOMAIN_NEEDS = {
  SCM: ['grid.virtual', 'grid.multiHeader', 'grid.bulkEdit', 'pivot', 'grid.group', 'excel.io'],
  MES: ['terminal', 'realtime', 'chart', 'label', 'gantt'],
  WMS: ['terminal', 'mobile', 'label', 'grid.tree'],
  ERP: ['grid.masterDetail', 'approval', 'report', 'excel.io', 'multiCurrency'],
  HR: ['form', 'approval', 'masking', 'report'],
  QMS: ['esign', 'audit', 'attach', 'chart'],
  BI: ['chart', 'pivot', 'periodCompare'],
};

// 컴포넌트 기능표 초안(CORE/catalog/components.json 이 생기기 전 기본값). confirmed=false = 제품 문서 기준, 팩 프로브 미확인
const CATALOG = [
  { id: 'wijmo-flexgrid', kind: 'grid', paid: true, pack: true, features: ['grid.virtual', 'grid.multiHeader', 'grid.bulkEdit', 'grid.merge', 'grid.tree', 'grid.freeze', 'grid.group', 'grid.masterDetail', 'excel.io'] },
  { id: 'wijmo-olap', kind: 'pivot', paid: true, pack: false, features: ['pivot'] },
  { id: 'wijmo-chart', kind: 'chart', paid: true, pack: false, features: ['chart', 'periodCompare'] },
  { id: 'tanstack-table-v8', kind: 'grid', paid: false, pack: true, features: ['grid.virtual', 'grid.freeze', 'grid.group', 'grid.tree', 'grid.masterDetail'] },
  { id: 'ag-grid-enterprise', kind: 'grid', paid: true, pack: false, features: ['grid.virtual', 'grid.multiHeader', 'grid.bulkEdit', 'grid.merge', 'grid.tree', 'grid.freeze', 'grid.group', 'grid.masterDetail', 'pivot', 'excel.io'] },
  { id: 'ag-grid-community', kind: 'grid', paid: false, pack: false, features: ['grid.virtual', 'grid.multiHeader', 'grid.freeze', 'grid.bulkEdit'] },
  { id: 'sheetjs', kind: 'file', paid: false, pack: false, features: ['excel.io'] },
  { id: 'echarts', kind: 'chart', paid: false, pack: false, features: ['chart', 'periodCompare'] },
  { id: 'recharts', kind: 'chart', paid: false, pack: false, features: ['chart'] },
  { id: 'react-pivottable', kind: 'pivot', paid: false, pack: false, features: ['pivot'] },
  { id: 'dhtmlx-gantt', kind: 'gantt', paid: true, pack: false, features: ['gantt'] },
  { id: 'frappe-gantt', kind: 'gantt', paid: false, pack: false, features: ['gantt'] },
  { id: 'bwip-js', kind: 'output', paid: false, pack: false, features: ['label'] },
  { id: 'jasperreports', kind: 'output', paid: false, pack: false, features: ['report'] },
  { id: 'spring-websocket', kind: 'realtime', paid: false, pack: false, features: ['realtime'] },
  { id: 'socket.io', kind: 'realtime', paid: false, pack: false, features: ['realtime'] },
  { id: 'react-hook-form', kind: 'form', paid: false, pack: false, features: ['form'] },
  { id: 'i18next', kind: 'i18n', paid: false, pack: true, features: ['i18n'] },
  { id: 'spring-batch', kind: 'batch', paid: false, pack: false, features: ['batch'] },
  { id: 'html5-qrcode', kind: 'terminal', paid: false, pack: false, features: ['terminal'] },
  { id: 'vite-plugin-pwa', kind: 'mobile', paid: false, pack: false, features: ['mobile'] },
  { id: 'uppy', kind: 'file', paid: false, pack: false, features: ['attach'] },
  { id: 'javers', kind: 'audit', paid: false, pack: false, features: ['audit'] },
  { id: 'dinero.js', kind: 'money', paid: false, pack: false, features: ['multiCurrency'] },
].map(c => Object.assign({ confirmed: false }, c, c.kind === 'grid' && !c.features.includes('grid.basic') ? { features: ['grid.basic'].concat(c.features) } : {}));
// 2026-12-09 20261208230514_SELF: 그리드 컴포넌트는 도메인 팩 ref 'grid'(조회 그리드 기본)를 채움 → grid.basic

// 검증된 팩 조합(3.11.3 원천 1). 게이트 통과한 팩 묶음
const PACK_STACKS = [
  { id: 'NSCM', name: 'NSCM 형', source: 'pack', scale: ['M', 'L'], tenancy: ['single'],
    items: { fe: 'react18-nscm', grid: 'wijmo-flexgrid', be: 'springboot35-mybatis', db: 'oracle19c', logic: 'sp', dataAccess: 'mybatis', feTemplate: 'meta' },
    components: ['wijmo-flexgrid', 'i18next'], why: 'SCM 계획 대량 그리드, SP 중심 로직으로 운영 중인 조합' },
  { id: 'SAMWON', name: 'SAMWON 형', source: 'pack', scale: ['S', 'M'], tenancy: ['single', 'multi'],
    items: { fe: 'react19-vite-tailwind', grid: 'tanstack-table-v8', be: 'express-mssql', db: 'mssql', logic: 'app', dataAccess: 'sql', feTemplate: 'plain' },
    components: ['tanstack-table-v8'], why: '무료 구성, 앱 중심 로직의 중소 규모 ERP 조합' },
];

const KEYS = ['fe', 'grid', 'be', 'db', 'logic', 'dataAccess', 'feTemplate'];
const SRC_ORDER = { pack: 0, project: 1, variant: 2, ai: 3 };

const normNeeds = (needs) => (needs || []).map(n => typeof n === 'string' ? { id: n, required: true } : { id: n.id, required: n.required !== false })
  .filter(n => n.id).map(n => Object.assign(n, { label: FEATURES[n.id] || n.id }));

const constNeeds = (domain) => (DOMAIN_NEEDS[String(domain || '').toUpperCase()] || []).map(id => ({ id, required: true, label: FEATURES[id] || id }));

// 2026-12-09 개선안 20261208230514_SELF: 필요 기능 원천 = 도메인 팩(결정 D27 '도메인 팩이 3.11.7 표 초안을 가짐')
//   needsFor(domain) = 종전 상수(DOMAIN_NEEDS). 종전 호출, NSCM 형, SAMWON 형 결과 그대로
//   needsFor(domain, { scale, tenancy, modules, packsDir }) = <packsDir>/<domain 소문자>/needs.json 의 required, optional 을 읽음
//     scale(S, M, L, E) 보다 min_grade 가 높은 행은 뺌. 행에 module(s), tenancy 칸이 있으면 opts 값과 겹치는 행만 남김. 칸이 없는 행은 남김
//     ref 는 기능표 id 로 바꿈(PACK_REF). 기능표에 없는 ref 는 그대로 두어 '직접 개발'로 표시됨. 같은 id 는 먼저 나온 행(필수 먼저)만
//     required_app, optional_app(업무 로직)은 컴포넌트 기능이 아니라 넣지 않음
//     팩 폴더나 needs.json 이 없거나 읽지 못하면 종전 상수
const GRADES = ['S', 'M', 'L', 'E'];
const PACK_REF = { fieldDevice: 'terminal', print: 'label', schedule: 'gantt', grid: 'grid.basic', 'grid.virtualRows': 'grid.virtual', 'grid.bulkEditPaste': 'grid.bulkEdit',
  'grid.pivot': 'pivot', 'grid.groupSubtotal': 'grid.group', 'grid.excelIO': 'excel.io', 'grid.frozen': 'grid.freeze', 'grid.mergeCells': 'grid.merge' };
const PACKS_DIR = path.join(__dirname, '..', 'packs', 'domain');
function readPackNeeds(domain, packsDir) {
  const f = path.join(packsDir || PACKS_DIR, String(domain || '').toLowerCase(), 'needs.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return null; }
}
function needsFor(domain, opts) {
  if (opts == null || typeof opts !== 'object') return constNeeds(domain);
  const j = readPackNeeds(domain, opts.packsDir);
  if (!j || (!Array.isArray(j.required) && !Array.isArray(j.optional))) return constNeeds(domain);
  const g = GRADES.indexOf(String(opts.scale || '').toUpperCase());
  const mods = Array.isArray(opts.modules) && opts.modules.length ? new Set(opts.modules.map(String)) : null;
  const list = (v) => (Array.isArray(v) ? v : (v == null || v === '' ? [] : [v])).map(String);
  const keep = (r) => {
    if (g >= 0 && r.min_grade && GRADES.indexOf(String(r.min_grade).toUpperCase()) > g) return false;
    const rm = list(r.modules != null ? r.modules : r.module);
    if (mods && rm.length && !rm.some(m => mods.has(m))) return false;
    const rt = list(r.tenancy);
    if (opts.tenancy && rt.length && !rt.includes(String(opts.tenancy))) return false;
    return true;
  };
  const out = []; const seen = new Set();
  for (const [rows, required] of [[j.required, true], [j.optional, false]]) {
    for (const r of rows || []) {
      if (!r || !r.ref || !keep(r)) continue;
      const id = PACK_REF[r.ref] || r.ref;
      if (seen.has(id)) continue; seen.add(id);
      out.push({ id, required, label: FEATURES[id] || r.label || id, ref: r.ref, minGrade: r.min_grade || '', source: 'pack' });
    }
  }
  return out;
}

// 맞지 않는 조합 경고. 확정은 막지 않음
function check(items) {
  const s = items || {}; const w = [];
  if (s.feTemplate === 'meta' && s.grid && s.grid !== 'wijmo-flexgrid') w.push({ keys: ['feTemplate', 'grid'], text: `메타 구동 FE 템플릿과 그리드 ${s.grid}`, reason: '메타 구동 템플릿은 wijmo-flexgrid 기준으로 만든 공용 그리드를 씀. 다른 그리드면 공용 그리드를 새로 만들어야 함' });
  if (s.logic === 'sp' && s.dataAccess === 'jpa') w.push({ keys: ['logic', 'dataAccess'], text: 'SP 중심 로직과 JPA 단독', reason: 'JPA 는 SP 결과 커서 호출이 번거로움. MyBatis 나 직접 SQL 을 같이 둬야 함' });
  if (s.be && /mssql/i.test(s.be) && s.db && !/mssql/i.test(s.db)) w.push({ keys: ['be', 'db'], text: `BE ${s.be} 와 DB ${s.db}`, reason: 'BE 팩이 MSSQL 드라이버 기준' });
  if (s.be && /oracle|mybatis/i.test(s.be) && s.db && /mssql/i.test(s.db) && /springboot/i.test(s.be)) w.push({ keys: ['be', 'db'], text: `BE ${s.be} 와 DB ${s.db}`, reason: 'BE 팩 매퍼가 Oracle 문법 기준' });
  return { warnings: w, block: false };
}

function features(stack, cat) {
  const ids = new Set([...(stack.components || []), ...Object.values(stack.items || {})]);
  const f = new Set(); for (const c of cat) if (ids.has(c.id)) c.features.forEach(x => f.add(x));
  return f;
}
const isPaid = (stack, cat) => cat.filter(c => c.paid && new Set([...(stack.components || []), ...Object.values(stack.items || {})]).has(c.id)).map(c => c.id);

// 기본 조합에 컴포넌트를 바꾸거나 더한 변형(원천 1, 2 로 3안을 못 채울 때)
//   그리드(기본 그리드 포함) × 더하기 방식 2가지(기능마다 무료 먼저, 팩 있는 것 먼저 → 유료 먼저)
function variants(bases, needs, cat) {
  const out = []; const ids = new Set(bases.map(b => b.id));
  const push = (v) => { if (!ids.has(v.id)) { ids.add(v.id); out.push(v); } };
  const orders = [(a, z) => a.paid - z.paid || z.pack - a.pack, (a, z) => z.pack - a.pack || z.paid - a.paid];
  for (const b of bases) {
    const grids = [b.items.grid].concat(cat.filter(c => c.kind === 'grid' && c.id !== b.items.grid).map(c => c.id)).filter(Boolean);
    for (const g of grids) {
      const items = Object.assign({}, b.items, { grid: g });
      const comps0 = (b.components || []).filter(x => x !== b.items.grid).concat(g);
      const swapped = g !== b.items.grid;
      if (swapped) push({ id: `${b.id}+${g}`, name: `${b.name} (그리드 ${g})`, source: 'variant', base: b.id, scale: b.scale, tenancy: b.tenancy, items, components: comps0, why: `${b.name} 에서 그리드만 ${g} 로 바꿈` });
      const have = features({ items, components: comps0 }, cat);
      const miss = needs.filter(n => !have.has(n.id));
      if (!miss.length) continue;
      for (const ord of orders) {
        const add = []; const got = new Set(have);
        for (const m of miss) {
          if (got.has(m.id)) continue;
          const c = cat.filter(x => x.kind !== 'grid' && x.features.includes(m.id)).sort(ord)[0];
          if (c && !add.includes(c.id)) { add.push(c.id); c.features.forEach(x => got.add(x)); }
        }
        if (!add.length) continue;
        const head = swapped ? `${b.id}+${g}` : b.id;
        push({ id: `${head}+${add.join('+')}`, name: `${b.name}${swapped ? ` (그리드 ${g})` : ''} + ${add.join(', ')}`, source: 'variant', base: b.id, scale: b.scale, tenancy: b.tenancy, items, components: comps0.concat(add), why: `${b.name}${swapped ? ` 에서 그리드를 ${g} 로 바꾸고` : ' 에'} 못 채운 기능 컴포넌트 ${add.join(', ')} 를 더함`, added: add });
      }
    }
  }
  return out;
}

function propose(input, opts) {
  const inp = input || {}; const o = opts || {};
  const cat = (o.catalog || CATALOG).map(c => Object.assign({ confirmed: false, features: [] }, c));
  // 2026-12-05 20261205162006_SELF: inp.spec(요구 원장 screens.csv) 이 있으면 패턴별 화면 수로 만든 필요 기능을 더함. 같은 id 는 inp.needs 값을 씀
  const spec = inp.spec != null ? needsFromSpec(inp.spec, o.spec) : null;
  const given = normNeeds(inp.needs); const gid = new Set(given.map(n => n.id));
  const needs = given.concat(spec ? normNeeds(spec.needs.filter(n => !gid.has(n.id)).map(n => ({ id: n.id, required: n.required }))) : []);
  // 기능표에 제공 컴포넌트가 하나도 없는 기능 = 어느 후보도 못 채움 → 거르기에 쓰지 않고 모든 안에 '직접 개발'로 표시(devOnly)
  const provided = new Set(cat.flatMap(c => c.features));
  const devOnly = needs.filter(n => !provided.has(n.id));
  const req = needs.filter(n => n.required && provided.has(n.id)); const opt = needs.filter(n => !n.required && provided.has(n.id));
  const org = inp.org || {}; const fixed = inp.fixed || {};
  const packs = o.packStacks || PACK_STACKS;
  const projects = (o.projects || []).map(p => Object.assign({ source: 'project', why: `같은 PC 프로젝트 ${p.id} 설정` }, p, { source: 'project' }));
  const base = packs.concat(projects);
  let pool = base.concat(variants(base, needs, cat));
  // 원천 3: AI 는 빈 항목만 채움(읽기 전용 호출은 호출자가 넘긴 함수가 함)
  const aiUsed = [];
  pool = pool.map(s => {
    const items = Object.assign({}, fixed, s.items); const itemSrc = {};
    for (const k of Object.keys(items)) itemSrc[k] = k in (s.items || {}) ? s.source : 'fixed';
    const empty = KEYS.filter(k => !items[k]);
    if (empty.length && typeof o.ai === 'function') {
      const got = o.ai({ empty, items: Object.assign({}, items) }) || {};
      for (const k of empty) if (got[k]) { items[k] = got[k]; itemSrc[k] = 'ai'; aiUsed.push(`${s.id}.${k}`); }
    }
    return Object.assign({}, s, { items, itemSrc, empty: KEYS.filter(k => !items[k]) });
  });

  const excluded = []; const ok = [];
  for (const s of pool) {
    const conflict = Object.keys(fixed).filter(k => s.items[k] !== fixed[k] && s.itemSrc[k] !== 'fixed');
    if (conflict.length) { excluded.push({ id: s.id, why: `있는 층 값과 다름: ${conflict.map(k => `${k}=${s.items[k]}(있는 값 ${fixed[k]})`).join(', ')}` }); continue; }
    if (inp.tenancy && s.tenancy && !s.tenancy.includes(inp.tenancy)) { excluded.push({ id: s.id, why: `운영 형태 ${inp.tenancy} 미지원` }); continue; }
    const paid = isPaid(s, cat);
    if (org.paidOk === false && paid.length) { excluded.push({ id: s.id, why: `유료 라이브러리 사용 불가 조건: ${paid.join(', ')}` }); continue; }
    const f = features(s, cat);
    const reqMiss = req.filter(n => !f.has(n.id));
    if (reqMiss.length) { excluded.push({ id: s.id, why: `필수 기능 못 채움: ${reqMiss.map(n => n.label).join(', ')}` }); continue; }
    const optMet = opt.filter(n => f.has(n.id)).length;
    const scaleFit = !inp.scale || !s.scale || s.scale.includes(inp.scale);
    const compIds = new Set([...(s.components || []), ...Object.values(s.items)]);
    const packMissing = cat.filter(c => compIds.has(c.id) && !c.pack).map(c => c.id).concat(s.source === 'ai' ? Object.keys(s.items).filter(k => s.itemSrc[k] === 'ai') : []);
    const hasPack = (s.source === 'pack' || s.source === 'variant') && !packMissing.length;
    const team = Array.isArray(org.teamTech) ? org.teamTech.filter(t => Object.values(s.items).some(v => String(v).toLowerCase().includes(String(t).toLowerCase()))).length : 0;
    ok.push({ s, f, optMet, scaleFit, paid, packMissing, hasPack, team });
  }
  ok.sort((a, b) => b.optMet - a.optMet || (b.hasPack - a.hasPack) || (a.paid.length > 0) - (b.paid.length > 0) || (b.scaleFit - a.scaleFit) || b.team - a.team
    || SRC_ORDER[a.s.source] - SRC_ORDER[b.s.source] || a.packMissing.length - b.packMissing.length || String(a.s.id).localeCompare(String(b.s.id)));

  // 안 3개: 서로 항목 값이 같은 후보는 하나만
  const pick = []; const seen = new Set();
  for (const c of ok) { const key = JSON.stringify([KEYS.map(k => c.s.items[k]), [...(c.s.components || [])].sort()]); if (seen.has(key)) continue; seen.add(key); pick.push(c); if (pick.length === 3) break; }

  const plans = pick.map((c, i) => {
    const s = c.s;
    const unmet = needs.filter(n => !c.f.has(n.id)).map(n => {
      const comps = cat.filter(x => x.features.includes(n.id)).map(x => ({ id: x.id, paid: x.paid, pack: x.pack, confirmed: x.confirmed }));
      return { id: n.id, label: n.label, required: n.required, fix: comps.length ? { type: 'component', candidates: comps } : { type: 'dev', common: true } };
    });
    const reasons = [s.why, `필요 기능 ${needs.length}개 중 ${needs.length - unmet.length}개 충족`];
    if (c.hasPack) reasons.push('팩 있음'); else reasons.push(`팩 없음(${c.packMissing.join(', ') || s.source}), 팩 만들기 BATCH JOB 필요`);
    reasons.push(c.paid.length ? `유료 ${c.paid.join(', ')}` : '유료 라이브러리 없음');
    if (inp.scale) reasons.push(c.scaleFit ? `규모 ${inp.scale} 맞음` : `규모 ${inp.scale} 기준 밖`);
    const plan = { rank: i + 1, recommended: i === 0, id: s.id, name: s.name, source: s.source, items: s.items, itemSrc: s.itemSrc, components: s.components || [], empty: s.empty,
      reasons, scale: s.scale || [], scaleFit: c.scaleFit, pack: c.hasPack, packMissing: c.packMissing, paid: c.paid.length > 0, paidItems: c.paid,
      coverage: { total: needs.length, met: needs.length - unmet.length, text: `${needs.length}개 중 ${needs.length - unmet.length}개`, unmet },
      warnings: check(s.items).warnings };
    if (s.measured && typeof s.measured === 'object') plan.metrics = s.measured;
    return plan;
  });
  for (const p of plans) {
    p.diff = KEYS.filter(k => plans.some(q => q !== p && q.items[k] !== p.items[k])).map(k => ({ key: k, value: p.items[k], others: plans.filter(q => q !== p).map(q => q.items[k]) }));
    const oc = new Set(plans.filter(q => q !== p).flatMap(q => q.components));
    const own = p.components.filter(x => !oc.has(x)); if (own.length) p.diff.push({ key: 'components', value: own, others: [] });
  }
  // 원천 1, 2 로 채우지 못한 항목(aiFill 입력)
  const emptyItems = plans.flatMap(p => p.empty.map(key => ({ plan: p.id, key, items: Object.assign({}, p.items) })));
  const res = { plans, excluded, needs, devOnly: devOnly.map(n => ({ id: n.id, label: n.label, required: n.required })), aiUsed, emptyItems };
  if (spec) res.spec = spec;
  if (plans.length < 3) res.short = `필수 기능을 채우는 후보 ${plans.length}개. 안 3개를 못 채움(필수 기능을 선택으로 바꾸거나 컴포넌트 기능표 보강 필요)`;
  return res;
}

// 2026-12-04 개선안 20261204194537_SELF: AI 제안 호출부(플랜 3.11.3-1-3). 원천 1, 2 로 채우지 못한 항목만 1번 묶어 물음
//   aiFill(emptyItems, opts) → { calls, candidates, prompt }
//   emptyItems = propose 결과 emptyItems([{ plan, key, items }]). 0개면 호출 0
//   호출은 읽기 전용(Read, Glob, Grep). 쓰기 도구를 주지 않음. 비용 상한 없음
//   opts.run(prompt, callOpts) = 시험용 대체 함수. 없으면 orch-agent.runClaude
//   후보마다 근거(why)와 팩 유무(pack, packText) 표시. AI 후보는 팩 프로브 미확인이라 기능표에 pack=true 인 값만 '팩 있음'
//   응답에 근거가 없는 후보는 why '근거 없음(응답에 근거 없음)'으로 둠. 값 추정 금지 지시 포함
const AI_TOOLS = ['Read', 'Glob', 'Grep'];
function aiPrompt(list) {
  return ['TO-BE 구성 빈 항목 후보 제안. 읽기 전용 작업임. 파일을 만들거나 고치지 않음.',
    `항목 키 뜻: fe 화면 틀, grid 그리드, be 서버, db DB, logic 로직 위치(sp 또는 app), dataAccess 데이터 접근, feTemplate 화면 템플릿.`,
    '빈 항목마다 후보 1개와 근거를 적음. 근거는 같은 안의 다른 항목 값, 컴포넌트 문서, 저장소 파일 중 확인한 것만 적음. 확인하지 못한 항목은 value 를 비우고 why 에 미확인이라고 적음. 성능, 소요 수치는 적지 않음.',
    '빈 항목 목록(JSON):', JSON.stringify(list.map(e => ({ plan: e.plan, key: e.key, items: e.items }))),
    '마지막 출력은 JSON 코드 블록 1개: {"candidates":[{"plan":"","key":"","value":"","why":""}]}'].join('\n');
}
function aiParse(text) {
  const s = String(text || ''); const m = s.match(/```json\s*([\s\S]*?)```/) || s.match(/(\{[\s\S]*\})/);
  if (!m) return [];
  try { const j = JSON.parse(m[1]); return Array.isArray(j) ? j : (Array.isArray(j.candidates) ? j.candidates : []); } catch (e) { return []; }
}
async function aiFill(emptyItems, opts) {
  const o = opts || {}; const list = (emptyItems || []).filter(e => e && e.key);
  if (!list.length) return { calls: 0, candidates: [], prompt: '' };
  const cat = o.catalog || CATALOG;
  const prompt = aiPrompt(list);
  const callOpts = { label: 'TO-BE 구성 빈 항목 AI 제안', permissionMode: 'default', allowedTools: AI_TOOLS.slice() };
  const run = typeof o.run === 'function' ? o.run : (p, co) => require('./orch-agent').runClaude(p, co);
  let r = null; try { r = await run(prompt, callOpts); } catch (e) { r = { ok: false, why: e.message, text: '' }; }
  const got = r && Array.isArray(r.candidates) ? r.candidates : aiParse(r && r.text);
  const want = new Set(list.map(e => `${e.plan}.${e.key}`));
  const candidates = got.filter(c => c && want.has(`${c.plan}.${c.key}`) && c.value).map(c => {
    const hit = cat.find(x => x.id === c.value); const pack = !!(hit && hit.pack);
    return { plan: c.plan, key: c.key, value: String(c.value), source: 'ai', why: String(c.why || '').trim() || '근거 없음(응답에 근거 없음)', pack, packText: pack ? '팩 있음' : '팩 없음', confirmed: false };
  });
  const res = { calls: 1, candidates, prompt, callOpts };
  if (r && r.ok === false) res.error = r.why || 'AI 호출 실패';
  return res;
}

// 2026-12-04 개선안 20261204194538_SELF: TO-BE 확정 결과 생성(플랜 3.11.5, 3.11.7-6)
//   commit(root, choice, opts) → { written, same, diffs, stack, rules, layout }
//   choice = { plan(propose 안 또는 id), items(항목 조정 뒤 값), src({키: 'analysis'|'proposal'|'manual'}), plans(propose 안 3개), needs, by, at, why({키: 근거}) }
//   만드는 것: vibe/project.json tobe, vibe/tobe_stack.json, vibe/rules/tobe_rule_registry.csv 초안, 계층 미리보기(layout) 폴더 틀
//   있는 파일은 덮지 않음. 내용이 같으면 same, 다르면 diffs 에 차이만 적음. opts.dryRun = 쓰지 않고 결과만
// TO-BE RULE 등록부 헤더(tools/Harness/rules/tobe_rule_registry.csv 와 같은 14열)
const REG_HEADER = ['rule_id', 'kind', 'scope', 'detect_rules', 'title', 'requirement', 'phase', 'enforcers', 'declared_harness', 'origin', 'decided_at', 'status', 'source', 'integrity'];
const SRC_LABEL = { analysis: '분석', proposal: '제안 선택', manual: '직접 입력' };
// 화면 패턴(3.11.7-5) → 쓰는 기능
const PATTERNS = { '조회 그리드': ['grid.virtual', 'grid.freeze', 'grid.multiHeader', 'excel.io'], '마스터-디테일': ['grid.masterDetail'], '계획 편집': ['grid.bulkEdit', 'grid.group', 'pivot'],
  '간트': ['gantt'], '대시보드': ['chart', 'periodCompare', 'realtime'], '단말 입력': ['terminal', 'mobile'], '출력': ['report', 'label'] };

// 2026-12-05 개선안 20261205162006_SELF: 요구 원장 screens.csv pattern 열 → 필요 기능 목록(플랜 3.11.7-1)
//   needsFromSpec(spec, opts) → { needs, patterns, total, noPattern, unknown, requiredMin }
//   spec = screens.csv 경로, CSV 글, 행 배열([{ pattern }]) 중 하나. pattern 칸에 패턴 여러 개는 ; 또는 | 로 나눔
//   패턴별 화면 수를 세고 기능마다 쓰는 화면 수를 더함. 쓰는 화면 수 >= requiredMin 이면 필수, 아니면 선택
//   requiredMin 기본 = 전체 화면 수의 20% 올림(최소 1). opts.requiredMin 으로 바꿈
//   pattern 칸이 빈 화면은 noPattern, PATTERNS 에 없는 패턴은 unknown 에 화면 수와 함께 적고 기능으로 바꾸지 않음
const PATTERN_ALIAS = { grid: '조회 그리드', list: '조회 그리드', masterdetail: '마스터-디테일', 'master-detail': '마스터-디테일', plan: '계획 편집', planedit: '계획 편집',
  gantt: '간트', dashboard: '대시보드', terminal: '단말 입력', print: '출력', report: '출력' };
function parseCsv(text) {
  const s = String(text || '').replace(/^﻿/, ''); const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else cell += ch;
  }
  row.push(cell); if (row.some(x => x !== '')) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => { const o = {}; head.forEach((h, i) => { o[h] = (r[i] || '').trim(); }); return o; });
}
function specRows(spec) {
  if (Array.isArray(spec)) return spec;
  const s = String(spec || '');
  if (!s) return [];
  if (!/[\r\n,]/.test(s) && fs.existsSync(s)) return parseCsv(fs.readFileSync(s, 'utf8'));
  return parseCsv(s);
}
function patternName(p) {
  const t = String(p || '').trim(); if (!t) return '';
  if (PATTERNS[t]) return t;
  return PATTERN_ALIAS[t.toLowerCase().replace(/[\s_]/g, '')] || t;
}
function needsFromSpec(spec, opts) {
  const o = opts || {}; const rows = specRows(spec);
  const pc = {}; const unknown = {}; let noPattern = 0;
  for (const r of rows) {
    const raw = r.pattern != null ? r.pattern : (r['화면 패턴'] != null ? r['화면 패턴'] : '');
    const names = Array.from(new Set(String(raw).split(/[;|]/).map(patternName).filter(Boolean)));
    if (!names.length) { noPattern++; continue; }
    for (const n of names) { if (PATTERNS[n]) pc[n] = (pc[n] || 0) + 1; else unknown[n] = (unknown[n] || 0) + 1; }
  }
  const total = rows.length;
  const requiredMin = Number.isFinite(o.requiredMin) && o.requiredMin > 0 ? o.requiredMin : Math.max(1, Math.ceil(total * 0.2));
  const fc = {}; const fp = {};
  for (const [n, cnt] of Object.entries(pc)) for (const f of PATTERNS[n]) { fc[f] = (fc[f] || 0) + cnt; (fp[f] = fp[f] || []).push(n); }
  const needs = Object.keys(fc).sort((a, b) => fc[b] - fc[a] || a.localeCompare(b)).map(id => ({ id, required: fc[id] >= requiredMin, label: FEATURES[id] || id,
    screens: fc[id], patterns: fp[id], why: `화면 패턴 ${fp[id].map(n => `${n} ${pc[n]}개`).join(', ')} → 쓰는 화면 ${fc[id]}개(필수 기준 ${requiredMin}개)` }));
  return { needs, patterns: Object.entries(pc).map(([pattern, screens]) => ({ pattern, screens })), total, noPattern, unknown: Object.entries(unknown).map(([pattern, screens]) => ({ pattern, screens })), requiredMin };
}

// 계층 미리보기: FE·BE 폴더와 의존 방향, 금지 목록(3.11.4-4)
function layout(items, opts) {
  const s = items || {}; const o = opts || {}; const p = Object.assign({ fe: 'fe', be: 'be' }, o.paths || {});
  const fe = /react|vue|angular|svelte/i.test(String(s.fe || '')) ? { root: p.fe, order: ['foundation', 'shared', 'features', 'web'], text: 'foundation ← shared ← features ← web' } : null;
  if (fe) fe.dirs = fe.order.map(d => `${p.fe}/src/${d}`);
  let be = null;
  if (/springboot/i.test(String(s.be || ''))) {
    const order = ['controller', 'service', 'service/impl', 'base'].concat(s.dataAccess === 'jpa' ? ['repository'] : ['mapper']);
    be = { root: p.be, order, text: `Controller → Service → ServiceImpl → BaseService → ${s.dataAccess === 'jpa' ? 'Repository' : 'MyBatis'}`, dirs: order.map(d => `${p.be}/src/main/java/app/${d}`) };
    if (s.dataAccess !== 'jpa') be.dirs.push(`${p.be}/src/main/resources/mapper`);
  } else if (/express|node/i.test(String(s.be || ''))) {
    be = { root: p.be, order: ['routes', 'services', 'db'], text: 'routes → services → db' };
    be.dirs = be.order.map(d => `${p.be}/src/${d}`);
  }
  const forbid = [];
  if (fe) forbid.push({ id: 'fe.import', text: '상대경로 import 금지(alias 사용)' }, { id: 'fe.featureCross', text: 'feature 간 직접 import 금지' }, { id: 'fe.any', text: 'any 타입 금지' }, { id: 'fe.inlineStyle', text: 'inline style 금지' });
  if (be && /springboot/i.test(String(s.be || ''))) forbid.push({ id: 'be.sqlInController', text: 'Controller 에서 SQL 직접 호출 금지' }, { id: 'be.fieldInject', text: '@Autowired 필드 주입 금지' });
  if (/oracle/i.test(String(s.db || ''))) forbid.push({ id: 'db.mssqlKeyword', text: 'MSSQL 키워드 잔존 금지(DATEADD, ISNULL, GETDATE, NOLOCK 등)' });
  if (s.logic === 'sp') forbid.push({ id: 'db.hardSql', text: '업무 로직 하드코딩 SQL 금지(SP 호출)' });
  const files = [];
  for (const l of [fe, be]) if (l) for (const d of l.dirs) files.push({ path: `${d}/.gitkeep`, content: '' });
  if (fe) files.push({ path: `${p.fe}/README.md`, content: `# FE\n\n계층: ${fe.text}\n` });
  if (be) files.push({ path: `${p.be}/README.md`, content: `# BE\n\n계층: ${be.text}\n` });
  return { fe, be, forbid, files };
}

const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

// TO-BE RULE 초안 행: 팩 규칙(항목 값) + 계층 의존 규칙 + 금지 목록
function ruleRows(items, lay, plan, at) {
  const rows = []; let n = 0;
  const add = (title, requirement, detect) => { n++; rows.push({ rule_id: `TR-${String(n).padStart(3, '0')}`, kind: 'TOBE_DEV', scope: 'ALL', detect_rules: detect, title, requirement, phase: 'LEDGER', enforcers: '', declared_harness: '', origin: `TO-BE 구성 확정(${plan || '직접 입력'})`, decided_at: at, status: '초안', source: 'vibe/tobe_stack.json', integrity: 'NO_ENFORCER' }); };
  for (const k of KEYS) if (items[k]) add(`TO-BE ${k} = ${items[k]}`, `${k} 는 ${items[k]} 기준으로 개발함`, `stack.${k}`);
  if (lay.fe) add('FE 계층 의존 방향', `FE 계층 의존 방향은 ${lay.fe.text} 임. 거꾸로 import 하지 않음`, 'layer.fe');
  if (lay.be) add('BE 계층 의존 방향', `BE 호출 방향은 ${lay.be.text} 임`, 'layer.be');
  for (const f of lay.forbid) add(f.text, f.text, `forbid.${f.id}`);
  return rows;
}

function commit(root, choice, opts) {
  const o = opts || {}; const c = choice || {};
  const plans = Array.isArray(c.plans) ? c.plans : [];
  const plan = c.plan && typeof c.plan === 'object' ? c.plan : (plans.find(p => p.id === c.plan) || null);
  const planId = plan ? plan.id : (typeof c.plan === 'string' ? c.plan : '');
  const items = Object.assign({}, plan ? plan.items : {}, c.items || {});
  const at = c.at || new Date().toISOString(); const by = c.by || '';
  const why = c.why || {};
  const srcOf = (k) => {
    if (c.src && c.src[k]) return c.src[k];
    if (plan && plan.itemSrc && plan.itemSrc[k] === 'fixed') return 'analysis';
    return plan && plan.items && plan.items[k] === items[k] ? 'proposal' : 'manual';
  };
  const axes = {}; for (const k of Object.keys(items)) if (items[k]) axes[k] = { value: items[k], src: srcOf(k), srcText: SRC_LABEL[srcOf(k)] };
  const lay = layout(items, o);
  const needs = normNeeds(c.needs);
  const cat = (o.catalog || CATALOG);
  const comps = Array.from(new Set([...(plan ? plan.components || [] : []), ...Object.values(items)]));
  const patterns = Object.keys(PATTERNS).map(name => ({ pattern: name, components: cat.filter(x => comps.includes(x.id) && x.features.some(f => PATTERNS[name].includes(f))).map(x => x.id) })).filter(x => x.components.length);
  const stack = {
    at, by, plan: planId,
    items: Object.keys(axes).map(k => ({ key: k, value: axes[k].value, src: axes[k].srcText, plan: planId,
      others: Array.from(new Set(plans.filter(p => p.id !== planId && p.items && p.items[k] && p.items[k] !== axes[k].value).map(p => p.items[k]))),
      why: why[k] || (axes[k].src === 'manual' ? '직접 입력' : (plan && plan.reasons ? plan.reasons[0] : '')) })),
    needs: needs.map(n => ({ id: n.id, label: n.label, required: n.required })),
    coverage: plans.map(p => ({ plan: p.id, text: p.coverage ? p.coverage.text : '', unmet: p.coverage ? p.coverage.unmet.map(u => u.id) : [] })),
    patterns, warnings: check(items).warnings, layout: { fe: lay.fe && lay.fe.text, be: lay.be && lay.be.text },
  };
  const rows = ruleRows(items, lay, planId, at);
  const csv = '﻿' + [REG_HEADER.join(',')].concat(rows.map(r => REG_HEADER.map(h => csvCell(r[h])).join(','))).join('\r\n') + '\r\n';
  const tobe = { plan: planId, at, axes };
  const out = [
    { path: 'vibe/project.json', content: JSON.stringify({ tobe }, null, 2) + '\n', projectJson: true },
    { path: 'vibe/tobe_stack.json', content: JSON.stringify(stack, null, 2) + '\n' },
    { path: 'vibe/rules/tobe_rule_registry.csv', content: csv },
  ].concat(lay.files);
  const res = { written: [], same: [], diffs: [], stack, rules: rows.length, layout: lay };
  for (const f of out) {
    const abs = path.join(root, f.path);
    let cur = null; try { cur = fs.readFileSync(abs, 'utf8'); } catch (e) { cur = null; }
    if (cur === null) {
      if (!o.dryRun) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, f.content, { flag: 'wx' }); }
      res.written.push(f.path); continue;
    }
    if (f.projectJson) {
      // 있는 project.json 은 고치지 않고 tobe 항목 차이만 보고
      let j = null; try { j = JSON.parse(cur.replace(/^﻿/, '')); } catch (e) { j = null; }
      const curTobe = j && j.tobe ? JSON.stringify(j.tobe) : '';
      if (curTobe === JSON.stringify(tobe)) res.same.push(f.path);
      else res.diffs.push({ path: f.path, what: !j ? 'JSON 아님' : (!j.tobe ? 'tobe 항목 없음' : 'tobe 항목 값 다름'), want: tobe, have: j && j.tobe ? j.tobe : null });
      continue;
    }
    if (cur === f.content) res.same.push(f.path);
    else res.diffs.push({ path: f.path, what: '있는 파일과 내용 다름(덮지 않음)', wantLen: f.content.length, haveLen: cur.length });
  }
  return res;
}

module.exports = { propose, check, needsFor, needsFromSpec, aiFill, commit, layout, FEATURES, DOMAIN_NEEDS, CATALOG, PACK_STACKS, KEYS, REG_HEADER, PATTERNS, PACK_REF, GRADES, PACKS_DIR };

if (require.main === module && process.argv.includes('--selftest')) {
  const r = propose({ needs: needsFor('SCM'), scale: 'L', tenancy: 'single' });
  const bad = r.plans.filter(p => p.coverage.unmet.some(u => u.required && u.fix.type === 'component')).length;
  const ok = r.plans.length === 3 && r.plans.filter(p => p.recommended).length === 1 && bad === 0;
  console.log(ok ? 'SELFTEST PASS' : 'SELFTEST FAIL', `안 ${r.plans.length}, 권장 ${r.plans.filter(p => p.recommended).length}, 필수 미충족 안 ${bad}`, r.plans.map(p => p.id).join(' | '));
  // aiFill: NSCM 형 고정 입력 = 빈 항목 0 → 호출 0, 빈 항목 2개 → 대체 함수 1회(읽기 전용 도구만, 후보마다 근거, 팩 유무)
  (async () => {
    let n1 = 0; const run1 = async () => { n1++; return { ok: true, candidates: [] }; };
    const fixedNscm = Object.assign({}, PACK_STACKS[0].items);
    const r1 = propose({ needs: needsFor('SCM'), scale: 'L', tenancy: 'single', fixed: fixedNscm });
    const a1 = await aiFill(r1.emptyItems, { run: run1 });
    const ok1 = r1.emptyItems.length === 0 && n1 === 0 && a1.calls === 0;
    console.log(ok1 ? 'AIFILL0 PASS' : 'AIFILL0 FAIL', `NSCM 형 고정: 안 ${r1.plans.length}, 빈 항목 ${r1.emptyItems.length}, 대체 함수 호출 ${n1}`);
    const projects = [{ id: 'PRJX', name: '다른 프로젝트', scale: ['M'], items: { fe: 'react18', grid: 'ag-grid-enterprise', be: 'springboot35-jpa', db: 'postgres', dataAccess: 'jpa' }, components: ['ag-grid-enterprise'] }];
    const r2 = propose({ needs: ['grid.virtual'], scale: 'M' }, { projects, packStacks: [] });
    const p2 = r2.plans.length ? r2.plans[0].id : '';
    const e2 = r2.emptyItems.filter(e => e.plan === p2);
    let n2 = 0; let seen = null;
    const run2 = async (p, co) => { n2++; seen = co; return { ok: true, text: '```json\n' + JSON.stringify({ candidates: [{ plan: p2, key: 'logic', value: 'app', why: 'be 가 springboot35-jpa' }, { plan: p2, key: 'feTemplate', value: 'plain' }] }) + '\n```' }; };
    const a2 = await aiFill(e2, { run: run2 });
    const ro = seen && seen.allowedTools.every(t => AI_TOOLS.includes(t)) && !seen.allowedTools.some(t => /Write|Edit|Bash/.test(t));
    const marks = a2.candidates.length === 2 && a2.candidates.every(c => c.why && typeof c.pack === 'boolean' && c.packText === '팩 없음');
    const ok2 = e2.length === 2 && n2 === 1 && a2.calls === 1 && ro && marks;
    console.log(ok2 ? 'AIFILL2 PASS' : 'AIFILL2 FAIL', `빈 항목 ${e2.length}(${e2.map(e => `${e.plan}.${e.key}`).join(',')}), 대체 함수 호출 ${n2}, 도구 ${seen && seen.allowedTools.join(',')}, 후보 ${a2.candidates.map(c => `${c.key}=${c.value}[${c.packText}] ${c.why}`).join(' / ')}`);
    process.exit(ok && ok1 && ok2 ? 0 : 1);
  })();
}
