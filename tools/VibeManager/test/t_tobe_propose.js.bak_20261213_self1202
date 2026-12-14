// 2026-12-04 개선안 20261204194536_SELF 시험: TO-BE 제안 엔진(vm-tobe-propose.js)
//   업무 유형 7종 × 규모: 안 3개, 권장안 1개, 필수 기능을 못 채우는 후보가 안에 0건
//   유료 불가 조건, 있는 층 값, AI 빈 항목만 채움, 측정값 없으면 수치 없음, 맞지 않는 조합 경고(막지 않음)
//   사용: node test/t_tobe_propose.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tp = require(path.join(dir, 'vm-tobe-propose'));

// 필수 기능을 못 채우는 후보 = 기능표에 채울 컴포넌트가 있는데 그 안이 못 채운 필수 기능이 있음
const reqMiss = (r) => r.plans.filter(p => p.coverage.unmet.some(u => u.required && u.fix.type === 'component')).length;
const provided = new Set(tp.CATALOG.flatMap(c => c.features));
const feat = (p) => { const ids = new Set([...p.components, ...Object.values(p.items)]); const f = new Set(); tp.CATALOG.filter(c => ids.has(c.id)).forEach(c => c.features.forEach(x => f.add(x))); return f; };

// 1) 업무 유형마다 안 3개, 권장 1, 필수 미충족 0
for (const d of Object.keys(tp.DOMAIN_NEEDS)) {
  for (const scale of ['S', 'L']) {
    const needs = tp.needsFor(d);
    const r = tp.propose({ needs, scale, tenancy: 'single' });
    chk(`${d}/${scale} 안 3개`, r.plans.length === 3, r.short || r.plans.map(p => p.id).join(' | '));
    chk(`${d}/${scale} 권장안 1개(1번)`, r.plans.filter(p => p.recommended).length === 1 && r.plans[0].recommended);
    chk(`${d}/${scale} 필수 못 채운 후보 안에 0건`, reqMiss(r) === 0);
    // 엔진 판정과 별개로 기능표로 다시 셈
    chk(`${d}/${scale} 기능표 재계산 필수 충족`, r.plans.every(p => needs.filter(n => provided.has(n.id)).every(n => feat(p).has(n.id))));
    const dev = needs.filter(n => !provided.has(n.id)).map(n => n.id);
    chk(`${d}/${scale} 제공 컴포넌트 없는 기능 = 모든 안 직접 개발`, r.devOnly.map(x => x.id).join() === dev.join() && r.plans.every(p => dev.every(id => p.coverage.unmet.some(u => u.id === id && u.fix.type === 'dev' && u.fix.common))), dev.join(','));
    chk(`${d}/${scale} 충족 표기 'n개 중 m개'`, r.plans.every(p => p.coverage.text === `${p.coverage.total}개 중 ${p.coverage.met}개`));
    chk(`${d}/${scale} 안마다 이유, 규모, 팩, 유료, 다른 항목`, r.plans.every(p => p.reasons.length >= 3 && Array.isArray(p.scale) && typeof p.pack === 'boolean' && typeof p.paid === 'boolean' && Array.isArray(p.diff)));
    chk(`${d}/${scale} 측정값 없으면 수치 없음`, r.plans.every(p => !('metrics' in p)));
  }
}

// 2) 필수 + 선택: 못 채운 선택 기능은 컴포넌트 후보 또는 직접 개발로 표시
{
  const r = tp.propose({ needs: [{ id: 'grid.virtual', required: true }, { id: 'gantt', required: false }, { id: 'xyz.custom', required: false }], scale: 'M' });
  chk('선택 기능 섞어도 안 3개', r.plans.length === 3);
  const u = r.plans.flatMap(p => p.coverage.unmet);
  chk('못 채운 선택 기능에 추가 컴포넌트 후보', u.some(x => x.id === 'gantt' && x.fix.type === 'component' && x.fix.candidates.length > 0) || r.plans.every(p => feat(p).has('gantt')));
  chk('기능표에 없는 기능 = 직접 개발', u.some(x => x.id === 'xyz.custom' && x.fix.type === 'dev'));
  chk('필수 미충족 0', reqMiss(r) === 0);
}

// 3) 유료 불가 조건: 안에 유료 0, 빠진 후보에 이유
{
  const r = tp.propose({ needs: tp.needsFor('SCM'), scale: 'M', org: { paidOk: false } });
  chk('유료 불가 = 유료 안 0', r.plans.every(p => !p.paid), r.plans.map(p => p.id).join(' | '));
  chk('유료 불가 = 필수 미충족 0', reqMiss(r) === 0);
  chk('빠진 후보 이유 기록', r.excluded.some(e => /유료/.test(e.why)) && r.excluded.some(e => /필수 기능/.test(e.why) || /유료/.test(e.why)));
  if (r.plans.length < 3) chk('3안 못 채우면 short 사유', !!r.short, r.short);
}

// 4) 있는 층 값(fixed): 다른 값 후보 제외
{
  const r = tp.propose({ needs: tp.needsFor('ERP'), scale: 'M', fixed: { db: 'mssql' } });
  chk('fixed db=mssql 안 전부 mssql', r.plans.length > 0 && r.plans.every(p => p.items.db === 'mssql'), r.plans.map(p => p.id).join(' | '));
  chk('fixed 와 다른 후보 제외 이유', r.excluded.some(e => /있는 층 값/.test(e.why)));
}

// 5) 원천 2 다른 프로젝트 설정, 원천 3 AI 는 빈 항목만
{
  const projects = [{ id: 'PRJX', name: '다른 프로젝트', scale: ['M'], items: { fe: 'react18', grid: 'ag-grid-enterprise', be: 'springboot35-jpa', db: 'postgres' }, components: ['ag-grid-enterprise'] }];
  let calls = 0;
  const ai = ({ empty }) => { calls++; const v = {}; for (const k of empty) v[k] = `ai-${k}`; return v; };
  const r = tp.propose({ needs: tp.needsFor('SCM'), scale: 'M' }, { projects, ai });
  const all = r.plans.concat();
  chk('AI 는 빈 항목만 호출', calls > 0);
  const prj = all.find(p => p.source === 'project');
  if (prj) chk('프로젝트 원천 값 유지, 빈 항목만 ai', prj.items.grid === 'ag-grid-enterprise' && prj.itemSrc.grid === 'project' && prj.itemSrc.logic === 'ai');
  chk('팩 조합 항목은 AI 로 바꾸지 않음', r.plans.filter(p => p.source === 'pack').every(p => Object.values(p.itemSrc).every(s => s !== 'ai')));
  chk('안 3개, 필수 미충족 0', r.plans.length === 3 && reqMiss(r) === 0);
}

// 6) 측정값 있으면 metrics
{
  const packStacks = tp.PACK_STACKS.map(s => s.id === 'NSCM' ? Object.assign({}, s, { measured: { saveMs: 1200, at: '2026-12-04' } }) : s);
  const r = tp.propose({ needs: ['grid.virtual', 'grid.multiHeader'], scale: 'L' }, { packStacks });
  const n = r.plans.find(p => p.id === 'NSCM');
  chk('팩 그대로 채우면 NSCM 권장', r.plans[0].id === 'NSCM', r.plans.map(p => p.id).join(' | '));
  chk('측정값 있는 후보만 metrics', n && n.metrics && n.metrics.saveMs === 1200 && r.plans.filter(p => p.id !== 'NSCM').every(p => !p.metrics));
}

// 7) check: 맞지 않는 조합 경고, 확정 막지 않음
{
  const a = tp.check({ feTemplate: 'meta', grid: 'ag-grid-community', logic: 'sp', dataAccess: 'jpa' });
  chk('메타 템플릿 + 다른 그리드 경고', a.warnings.some(w => w.keys.includes('grid')));
  chk('SP 중심 + JPA 단독 경고', a.warnings.some(w => w.keys.includes('dataAccess')));
  chk('경고는 확정 막지 않음', a.block === false);
  chk('NSCM 조합 경고 0', tp.check(tp.PACK_STACKS[0].items).warnings.length === 0);
  chk('빈 입력 경고 0', tp.check().warnings.length === 0);
}

// 7-1) 2026-12-05 개선안 20261205162006_SELF: 요구 원장 패턴(spec) 입력. 상세 시험은 t_tobe_propose_spec.js
{
  const r = tp.propose({ spec: [{ pattern: '조회 그리드' }, { pattern: '간트' }], scale: 'M' });
  chk('spec 입력 = 패턴 기능이 필요 기능', ['grid.virtual', 'gantt'].every(id => r.needs.some(n => n.id === id)) && r.spec && r.spec.total === 2, r.needs.map(n => n.id).join(','));
  chk('spec 입력 안 3개, 필수 미충족 0', r.plans.length === 3 && reqMiss(r) === 0, r.short || '');
}

// 8) 기본 기능표 = 미확인
chk('기본 기능표 전부 미확인(confirmed=false)', tp.CATALOG.every(c => c.confirmed === false));

// 9) 2026-12-04 개선안 20261204194538_SELF: commit 확정 결과 생성
{
  const fs = require('fs'); const os = require('os'); const crypto = require('crypto');
  const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tobe_commit_'));
  try {
    const needs = tp.needsFor('SCM');
    const r = tp.propose({ needs, scale: 'L', tenancy: 'single' });
    const at = '2026-12-04T20:00:00.000Z';
    const choice = { plan: r.plans[0], plans: r.plans, needs, items: { feTemplate: 'meta-custom' }, by: '시험', at };
    // 새 폴더: 4종 생성
    const a = tp.commit(path.join(tmp, 'new'), choice);
    const base = path.join(tmp, 'new');
    chk('commit 새 폴더 project.json, tobe_stack.json, 등록부 csv 생성', ['vibe/project.json', 'vibe/tobe_stack.json', 'vibe/rules/tobe_rule_registry.csv'].every(f => a.written.includes(f) && fs.existsSync(path.join(base, f))), a.written.join(','));
    const regFile = path.join(dir, '..', 'Harness', 'rules', 'tobe_rule_registry.csv');
    const head = (f) => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/)[0];
    const want = fs.existsSync(regFile) ? head(regFile) : tp.REG_HEADER.join(',');
    const got = head(path.join(base, 'vibe/rules/tobe_rule_registry.csv'));
    chk('생성 csv 헤더 = tobe_rule_registry.csv 헤더(14열)', got === want && got.split(',').length === 14, `${fs.existsSync(regFile) ? '저장소 등록부' : 'REG_HEADER'} 대조, ${got.split(',').length}열`);
    const rows = fs.readFileSync(path.join(base, 'vibe/rules/tobe_rule_registry.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
    chk('등록부 초안 행 = 팩 규칙 + 계층 의존 + 금지 목록', rows.length === a.rules && rows.some(x => /FE 계층 의존 방향/.test(x)) && rows.some(x => /BE 계층 의존 방향/.test(x)) && rows.some(x => /금지/.test(x)), `${rows.length}행`);
    const pj = JSON.parse(fs.readFileSync(path.join(base, 'vibe/project.json'), 'utf8'));
    chk('project.json tobe 축별 값과 출처', pj.tobe.axes.grid.srcText === '제안 선택' && pj.tobe.axes.feTemplate.srcText === '직접 입력' && pj.tobe.axes.feTemplate.value === 'meta-custom');
    const st = JSON.parse(fs.readFileSync(path.join(base, 'vibe/tobe_stack.json'), 'utf8'));
    chk('tobe_stack.json 항목, 고른 안, 다른 후보, 근거, 시각, 확정한 사람, 필요 기능, 충족표, 패턴 묶음',
      st.plan === r.plans[0].id && st.at === at && st.by === '시험' && st.items.every(i => 'others' in i && 'why' in i && i.src) && st.needs.length === needs.length && st.coverage.length === 3 && st.patterns.length > 0);
    chk('계층 미리보기대로 폴더 틀 생성', a.layout.fe && a.layout.be && a.layout.fe.dirs.concat(a.layout.be.dirs).every(d => fs.existsSync(path.join(base, d))));
    // 같은 입력 다시 = 쓰기 0, 차이 0
    const b = tp.commit(base, choice);
    chk('같은 입력 재실행 = 쓰기 0, 차이 0', b.written.length === 0 && b.diffs.length === 0, `same ${b.same.length}`);
    // 미리 둔 파일: sha256 전후 같음, 차이만 보고
    const pre = path.join(tmp, 'pre');
    const preFiles = { 'vibe/project.json': '{ "id": "X", "name": "미리 둔 프로젝트" }\n', 'vibe/tobe_stack.json': '{"old":true}\n', 'vibe/rules/tobe_rule_registry.csv': 'rule_id\nOLD-1\n', 'fe/README.md': '# 미리 둔 FE\n', 'be/src/main/java/app/controller/.gitkeep': 'keep' };
    for (const [f, t] of Object.entries(preFiles)) { fs.mkdirSync(path.dirname(path.join(pre, f)), { recursive: true }); fs.writeFileSync(path.join(pre, f), t); }
    const before = Object.keys(preFiles).map(f => sha(path.join(pre, f)));
    const d = tp.commit(pre, choice);
    const after = Object.keys(preFiles).map(f => sha(path.join(pre, f)));
    chk('미리 둔 파일 sha256 전후 같음', before.every((h, i) => h === after[i]), `${before.length}개 파일`);
    chk('미리 둔 파일 = 덮기 0, 차이만 보고', Object.keys(preFiles).every(f => !d.written.includes(f)) && Object.keys(preFiles).every(f => d.diffs.some(x => x.path === f)), d.diffs.map(x => `${x.path}:${x.what}`).join(' / '));
    chk('없는 파일만 생성', d.written.length > 0 && d.written.every(f => !(f in preFiles)));
    // dryRun = 쓰기 0
    const e = tp.commit(path.join(tmp, 'dry'), choice, { dryRun: true });
    chk('dryRun = 파일 생성 0', !fs.existsSync(path.join(tmp, 'dry')) && e.written.length > 0);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// 10) 2026-12-09 개선안 20261208230514_SELF: 필요 기능 원천 = 도메인 팩 needs.json(등급, 모듈, 운영 형태로 거름)
{
  const fs = require('fs'); const os = require('os');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const cst = (d) => tp.DOMAIN_NEEDS[d].map(id => ({ id, required: true, label: tp.FEATURES[id] || id }));
  chk('opts 없음 = 종전 상수(7종)', Object.keys(tp.DOMAIN_NEEDS).every(d => same(tp.needsFor(d), cst(d))));
  const real = fs.existsSync(path.join(tp.PACKS_DIR, 'mes', 'needs.json'));
  if (real) {
    const s = tp.needsFor('MES', { scale: 'S' }); const l = tp.needsFor('MES', { scale: 'L' });
    chk('저장소 MES 팩 = 등급 S 와 L 필요 기능 수 다름', s.length !== l.length && s.length < l.length, `S ${s.length}, L ${l.length}`);
    chk('저장소 MES 팩 = 팩 원천 표시, ref 를 기능표 id 로', l.every(n => n.source === 'pack') && l.some(n => n.ref === 'fieldDevice' && n.id === 'terminal'));
    for (const sc of ['S', 'L']) {
      const r = tp.propose({ needs: tp.needsFor('MES', { scale: sc }), scale: sc, tenancy: 'single' });
      chk(`저장소 MES 팩 ${sc} 안 3개, 필수 미충족 0`, r.plans.length === 3 && reqMiss(r) === 0, r.short || r.plans.map(p => `${p.id} ${p.coverage.text}`).join(' | '));
    }
  } else chk('저장소 MES 팩 없음 = 종전 상수', same(tp.needsFor('MES', { scale: 'S' }), cst('MES')));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tobe_pack_'));
  try {
    fs.mkdirSync(path.join(tmp, 'mes'));
    fs.writeFileSync(path.join(tmp, 'mes', 'needs.json'), '﻿' + JSON.stringify({
      required: [{ ref: 'grid', min_grade: 'S' }, { ref: 'fieldDevice', min_grade: 'M', module: 'PRD' }, { ref: 'print', min_grade: 'L' }, { ref: 'schedule', min_grade: 'S', modules: ['WO'] }],
      optional: [{ ref: 'grid.excelIO', min_grade: 'S' }, { ref: 'grid', min_grade: 'S' }, { ref: 'xyz.own', min_grade: 'E', tenancy: ['multi'] }],
      required_app: [{ label: '업무 로직', min_grade: 'S' }] }));
    const ids = (o) => tp.needsFor('MES', Object.assign({ packsDir: tmp }, o)).map(n => n.id + (n.required ? '*' : '')).join(',');
    chk('팩 등급 S = min_grade S 행만', ids({ scale: 'S' }) === 'grid.basic*,gantt*,excel.io', ids({ scale: 'S' }));
    chk('팩 등급 L = L 이하 행, 같은 id 는 필수 행만', ids({ scale: 'L' }) === 'grid.basic*,terminal*,label*,gantt*,excel.io', ids({ scale: 'L' }));
    chk('팩 등급 없음 = 전 행, 업무 로직 행 제외', ids({}) === 'grid.basic*,terminal*,label*,gantt*,excel.io,xyz.own', ids({}));
    chk('모듈 PRD = module 칸 있는 행 중 PRD 만', ids({ modules: ['PRD'] }) === 'grid.basic*,terminal*,label*,excel.io,xyz.own', ids({ modules: ['PRD'] }));
    chk('운영 형태 single = tenancy multi 행 뺌', ids({ tenancy: 'single' }) === 'grid.basic*,terminal*,label*,gantt*,excel.io', ids({ tenancy: 'single' }));
    chk('팩 폴더 없는 업무 = 종전 상수', same(tp.needsFor('ERP', { packsDir: tmp, scale: 'S' }), cst('ERP')));
    fs.mkdirSync(path.join(tmp, 'qms')); fs.writeFileSync(path.join(tmp, 'qms', 'needs.json'), '{ 깨진 JSON');
    chk('needs.json 못 읽음 = 종전 상수', same(tp.needsFor('QMS', { packsDir: tmp }), cst('QMS')));
    const r = tp.propose({ needs: tp.needsFor('MES', { packsDir: tmp, scale: 'L' }), scale: 'L' });
    chk('그리드 컴포넌트가 grid.basic 채움, 기능표 없는 ref = 직접 개발', r.plans.length === 3 && reqMiss(r) === 0 && !r.devOnly.some(x => x.id === 'grid.basic')
      && tp.propose({ needs: tp.needsFor('MES', { packsDir: tmp }) }).devOnly.some(x => x.id === 'xyz.own'), r.plans.map(p => p.id).join(' | '));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
