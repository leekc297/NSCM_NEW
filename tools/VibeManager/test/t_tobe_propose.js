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
  // 2026-12-13 20261204200942_SELF: 안 0개 = 선택으로 바꿀 기능 안내. 안내대로 바꾸면 적힌 수만큼 안이 나옴
  chk('SCM 유료 불가 안 0개 = 바꿀 기능이 relax 와 short 에 있음', r.plans.length === 0 && (r.relax || []).length > 0 && r.relax.every(x => x.labels.every(l => r.short.includes(l))), r.short);
  for (const x of r.relax || []) {
    const y = tp.propose({ needs: tp.needsFor('SCM').map(n => Object.assign({}, n, { required: !x.ids.includes(n.id) })), scale: 'M', org: { paidOk: false } });
    chk(`안내대로 ${x.labels.join(', ')} 를 선택으로 바꿈 = 안 ${x.plans}개, 유료 0, 안내 없음`, x.plans > 0 && y.plans.length === x.plans && y.plans.every(p => !p.paid) && !y.relax, y.plans.map(p => p.id).join(' | '));
  }
  chk('안 있으면 relax 없음', !('relax' in tp.propose({ needs: tp.needsFor('SCM'), scale: 'M' })));
}

// 4) 있는 층 값(fixed): 다른 값 후보 제외
{
  const r = tp.propose({ needs: tp.needsFor('ERP'), scale: 'M', fixed: { db: 'mssql' } });
  chk('fixed db=mssql 안 전부 mssql', r.plans.length > 0 && r.plans.every(p => p.items.db === 'mssql'), r.plans.map(p => p.id).join(' | '));
  chk('fixed 와 다른 후보 제외 이유', r.excluded.some(e => /있는 층 값/.test(e.why)));
}

// 4-1) 2026-12-13 개선안 20261204212631_SELF: 소스 분석 값(toFixed 키)과 맞지 않는 후보 제외
{
  const ta = require(path.join(dir, 'vm-tobe-analyze'));
  const ids = (r) => r.plans.map(p => p.id).join(' | ');
  const run = (d, fixed) => tp.propose({ needs: tp.needsFor(d), scale: 'M', fixed });
  const a = run('SCM', { 'fe.framework': 'react 18', 'fe.grid': 'wijmo flexgrid 5', 'be.framework': 'spring boot 3.5' });
  chk('분석 react 18, wijmo = NSCM 형 안만, 그리드 wijmo', a.plans.length > 0 && a.plans.every(p => p.items.fe === 'react18-nscm' && p.items.grid === 'wijmo-flexgrid'), ids(a));
  chk('분석 값과 다른 후보 제외 이유에 분석 값', a.excluded.some(e => e.id.startsWith('SAMWON') && /소스 분석 값과 다름: fe=react19-vite-tailwind\(fe\.framework 분석 값 react 18\)/.test(e.why)));
  chk('분석 키가 안 항목에 섞이지 않음', a.plans.every(p => Object.keys(p.items).every(k => !k.includes('.'))));
  const b = run('ERP', { 'db.kind': 'mssql' });
  chk('DB 만 있음(mssql) = 안 전부 mssql', b.plans.length > 0 && b.plans.every(p => p.items.db === 'mssql'), ids(b));
  const c = run('ERP', { 'fe.framework': 'vue 3' });
  chk('맞는 팩 없는 값(vue 3) = 거르지 않고 noPack 과 이유에 적음', c.plans.length === 3 && c.noPack.length === 1 && c.noPack[0].item === 'fe' && c.plans.every(p => p.reasons.includes('소스 분석 값 fe.framework vue 3 에 맞는 팩 없음')), JSON.stringify(c.noPack));
  const d = run('ERP', { 'fe.framework': 'react 18', 'db.kind': 'mssql' });
  chk('두 값을 같이 채우는 조합 없음 = 안 0개, short 에 뺀 수', d.plans.length === 0 && /소스 분석 값과 달라 뺀 후보 \d+개/.test(d.short), d.short);
  chk('PACK_STACKS 값 전부 대응표에 있음(feTemplate 제외)', tp.PACK_STACKS.every(s => Object.entries(s.items).every(([k, v]) => k === 'feTemplate' || (ta.PACK_VIEW[k] && ta.PACK_VIEW[k][v]))));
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

// 7-0) 2026-12-13 개선안 20261205173513_SELF: 안 순서 = 경고 적은 순, 경고 0 후보가 있으면 권장안 경고 0
{
  const asc = (r) => r.plans.every((p, i) => i === 0 || r.plans[i - 1].warnings.length <= p.warnings.length);
  for (const d of Object.keys(tp.DOMAIN_NEEDS)) for (const scale of ['S', 'L']) {
    const r = tp.propose({ needs: tp.needsFor(d), scale, tenancy: 'single' });
    chk(`${d}/${scale} 권장안 경고 0, 경고 적은 순`, r.plans[0].warnings.length === 0 && asc(r), r.plans.map(p => `${p.id} 경고 ${p.warnings.length}`).join(' | '));
  }
  // 있는 층 값 때문에 후보마다 경고가 있으면 경고가 있어도 안을 냄(막지 않음)
  const f = tp.propose({ needs: ['grid.virtual'], fixed: { feTemplate: 'meta', grid: 'ag-grid-community' } });
  chk('경고 있는 후보만 남으면 그대로 권장', f.plans.length > 0 && f.plans[0].recommended && f.plans.every(p => p.warnings.length > 0), f.plans.map(p => `${p.id} 경고 ${p.warnings.length}`).join(' | '));
}

// 7-0-1) 2026-12-13 개선안 20261204215621_SELF: 기본 조합이 다른 후보가 있으면 안 3개 중 1개 이상은 다른 기본 조합
{
  const baseN = (r) => new Set(r.plans.map(p => p.id.split('+')[0])).size;
  for (const d of Object.keys(tp.DOMAIN_NEEDS)) for (const scale of ['S', 'M', 'L']) {
    const r = tp.propose({ needs: tp.needsFor(d), scale, tenancy: 'single' });
    chk(`${d}/${scale} 기본 조합 2종 이상`, r.plans.length === 3 && baseN(r) >= 2 && reqMiss(r) === 0, r.plans.map(p => p.id).join(' | '));
  }
  const one = tp.propose({ needs: tp.needsFor('SCM'), scale: 'M', tenancy: 'single' }, { packStacks: [tp.PACK_STACKS[0]] });
  chk('다른 기본 조합 후보 없음 = 같은 조합 변형 3안 그대로', one.plans.length === 3 && baseN(one) === 1, one.plans.map(p => p.id).join(' | '));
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
    // 2026-12-13 개선안 20261204203948_SELF: 확정 기록 1줄을 결정 목록(Doc/tobe_decisions.md)에 남김
    const DEC = 'Doc/tobe_decisions.md'; const decText = () => { try { return fs.readFileSync(path.join(base, DEC), 'utf8'); } catch (e) { return ''; } };
    const decLines = () => decText().split(/\r?\n/).filter(x => /^\| \d{4}-/.test(x));
    const dl = decLines(); const decOld = decText();
    chk('commit 두 번(같은 입력) = 결정 목록 1줄(시각, 고른 안, 확정한 사람), 두 번째 +0', dl.length === 1 && dl[0] === `| ${at} | ${r.plans[0].id} | 시험 |` && a.written.includes(DEC) && b.same.includes(DEC), `${dl.length}줄 ${dl.join(' / ')}`);
    const b2 = tp.commit(base, Object.assign({}, choice, { at: '2026-12-05T09:00:00.000Z', by: '' })); const dl2 = decLines();
    chk('다른 시각 확정 = 1줄 더함, 있는 줄 그대로, 사람 없음 = 미기재', dl2.length === 2 && !!decOld && decText().startsWith(decOld) && /\| 미기재 \|$/.test(dl2[1]) && b2.added.includes(DEC), `${dl2.length}줄`);
    const dd = path.join(tmp, 'docdir'); const ddF = path.join(dd, 'Docs', 'tobe_decisions.md'); const oldDec = '# 손으로 쓴 글\r\n끝 줄';
    fs.mkdirSync(path.join(dd, 'vibe'), { recursive: true }); fs.mkdirSync(path.dirname(ddF)); fs.writeFileSync(path.join(dd, 'vibe/project.json'), '{"id":"A","paths":{"doc":"Docs"}}'); fs.writeFileSync(ddF, oldDec);
    const dryD = tp.commit(dd, choice, { dryRun: true }); const dryText = fs.readFileSync(ddF, 'utf8'); tp.commit(dd, choice);
    chk('paths.doc 폴더에 기록, 있는 글과 CRLF 그대로, dryRun = 쓰기 0', dryText === oldDec && dryD.added.includes('Docs/tobe_decisions.md') && fs.readFileSync(ddF, 'utf8') === `${oldDec}\r\n| ${at} | ${r.plans[0].id} | 시험 |\r\n` && !fs.existsSync(path.join(dd, 'Doc')));
    // 미리 둔 파일: sha256 전후 같음, 차이만 보고
    const pre = path.join(tmp, 'pre');
    const preFiles = { 'vibe/project.json': '{ "id": "X", "name": "미리 둔 프로젝트" }\n', 'vibe/tobe_stack.json': '{"old":true}\n', 'vibe/rules/tobe_rule_registry.csv': 'rule_id\nOLD-1\n', 'fe/README.md': '# 미리 둔 FE\n', 'be/src/main/java/app/controller/.gitkeep': 'keep' };
    for (const [f, t] of Object.entries(preFiles)) { fs.mkdirSync(path.dirname(path.join(pre, f)), { recursive: true }); fs.writeFileSync(path.join(pre, f), t); }
    const PJ = 'vibe/project.json'; const keep = Object.keys(preFiles).filter(f => f !== PJ);
    const before = keep.map(f => sha(path.join(pre, f)));
    const dry = tp.commit(pre, choice, { dryRun: true });
    chk('dryRun = 있는 project.json 그대로, added 로 알림', fs.readFileSync(path.join(pre, PJ), 'utf8') === preFiles[PJ] && (dry.added || []).join() === PJ);
    const d = tp.commit(pre, choice);
    const after = keep.map(f => sha(path.join(pre, f)));
    chk('미리 둔 파일 sha256 전후 같음(project.json 제외)', before.every((h, i) => h === after[i]), `${before.length}개 파일`);
    chk('미리 둔 파일 = 덮기 0, 차이만 보고', keep.every(f => !d.written.includes(f)) && keep.every(f => d.diffs.some(x => x.path === f)), d.diffs.map(x => `${x.path}:${x.what}`).join(' / '));
    chk('없는 파일만 생성', d.written.length > 0 && d.written.every(f => !(f in preFiles)));
    // 2026-12-13 개선안 20261205173512_SELF: 있는 project.json 에 tobe 키가 없을 때만 그 키를 더함
    const preJ = JSON.parse(fs.readFileSync(path.join(pre, PJ), 'utf8'));
    chk('tobe 키 없는 project.json = tobe 만 더함, 다른 키와 앞 글 그대로', preJ.id === 'X' && preJ.name === '미리 둔 프로젝트' && Object.keys(preJ).join() === 'id,name,tobe' && preJ.tobe.plan === r.plans[0].id
      && fs.readFileSync(path.join(pre, PJ), 'utf8').startsWith(preFiles[PJ].replace(/\s*\}\s*$/, '')) && (d.added || []).join() === PJ && !d.diffs.some(x => x.path === PJ));
    const d2 = tp.commit(pre, choice);
    chk('더한 뒤 재실행 = project.json 같음', d2.same.includes(PJ) && (d2.added || []).length === 0);
    // 손대지 않는 글: tobe 값 있음(다름, null), JSON 아님, 배열. 더하는 글: BOM + CRLF, 빈 객체
    const one = (name, text) => { const rt = path.join(tmp, name); const f = path.join(rt, PJ); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); const c = tp.commit(rt, choice); return { c, text: fs.readFileSync(f, 'utf8'), diff: c.diffs.find(x => x.path === PJ) }; };
    const no = [['k1', '{"id":"A","tobe":{"plan":"OLD"}}', 'tobe 항목 값 다름'], ['k2', '{"id":"A","tobe":null}', 'tobe 항목 값 다름'], ['k3', '{ "id": ', 'JSON 아님'], ['k4', '[1]', 'JSON 아님']].map(([n, t, w]) => { const x = one(n, t); return x.text === t && x.diff && x.diff.what === w; });
    chk('tobe 있음, JSON 아님, 배열 = 고치지 않고 차이 보고', no.every(Boolean), no.join());
    const crlf = one('k5', '﻿{\r\n  "id": "A"\r\n}\r\n');
    chk('BOM, CRLF 그대로 두고 tobe 더함', crlf.text.startsWith('﻿{\r\n  "id": "A",\r\n  "tobe": {') && !/[^\r]\n/.test(crlf.text) && crlf.text.endsWith('\r\n}\r\n') && JSON.parse(crlf.text.slice(1)).tobe.plan === r.plans[0].id);
    chk('빈 객체 = tobe 만 있는 객체', Object.keys(JSON.parse(one('k6', '{}').text)).join() === 'tobe');
    // 마법사 순서(생성 → 확정): 생성 입력에 tobe 가 없어도 확정 뒤 project.json tobe 가 있고 차이 0
    const pc = require(path.join(dir, 'vm-project-create.js')); const flow = path.join(tmp, 'flow');
    pc.apply(pc.plan({ root: flow, id: 'FLOW', name: '순서 시험', kind: 'greenfield', paths: { spec: 'Doc/spec_src', fe: 'fe', be: 'be' }, screenId: 'TST0000' }));
    const made = JSON.parse(fs.readFileSync(path.join(flow, PJ), 'utf8').replace(/^﻿/, ''));
    const fc = tp.commit(flow, choice); const fin = JSON.parse(fs.readFileSync(path.join(flow, PJ), 'utf8').replace(/^﻿/, '')); const finTobe = fin.tobe; delete fin.tobe;
    chk('생성 → 확정 = 차이 0, tobe.plan = 고른 안, 생성 때 값 그대로', !('tobe' in made) && fc.diffs.length === 0 && !!finTobe && finTobe.plan === r.plans[0].id && JSON.stringify(fin) === JSON.stringify(made), `차이 ${fc.diffs.length}건 ${fc.diffs.map(x => `${x.path}:${x.what}`).join(' / ')}`);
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

// 11) 2026-12-13 개선안 20261204212627_SELF: components.json 객체 → 기능표 변환
{
  const fs = require('fs');
  const sup = (s, st) => ({ support: s, status: st || '미확인' });
  const one = (label) => [Object.assign({ label }, sup('지원'))];
  const j = { kinds: [
    { key: 'grid', candidates: [
      { name: 'Wijmo FlexGrid', license: '유료(상용)', pack: 'wijmo-flexgrid', features: { virtualRows: sup('지원'), pivot: sup('지원'), mergeCells: sup('미지원'), excelIO: sup('일부'), tree: sup('모름') } },
      { name: 'AG Grid', license: 'Community MIT, Enterprise 유료', pack: null, features: { virtualRows: sup('지원'), pivot: sup('미지원') } },
      { name: 'New Grid 2', license: 'MIT', pack: 'new-grid', features: { frozen: sup('지원', '확인됨') } }] },
    { key: 'pivot', candidates: [{ name: 'AG Grid Enterprise 피벗', license: '유료', pack: null, features: one('그리드 내 피벗') }] },
    { key: 'schedule', candidates: [{ name: 'FullCalendar', license: 'MIT', pack: null, features: one('달력') }, { name: 'Bryntum Gantt', license: '유료', pack: null, features: one('간트') }] },
    { key: 'print', candidates: [{ name: 'JsBarcode', license: 'MIT', pack: null, features: one('바코드 생성(라벨 출력은 별도)') }] }] };
  const c = tp.toCatalog(j); const by = (id) => c.find(x => x.id === id) || { features: [], partial: [] };
  const w = by('wijmo-flexgrid');
  chk('변환: 지원만 기능, 일부는 partial, 미지원과 모름 뺌', w.features.includes('grid.virtual') && w.features.includes('pivot') && !['grid.merge', 'excel.io', 'grid.tree'].some(f => w.features.includes(f)) && w.partial.join() === 'excel.io', w.features.join());
  chk('변환: 판정 열 없는 초안 기능 남김, 유료와 팩 값', w.features.includes('grid.masterDetail') && w.features.includes('grid.basic') && w.paid === true && w.pack === true && w.confirmed === false);
  chk('변환: 같은 제품 후보는 id 1개로 합침', c.filter(x => x.id === 'ag-grid-enterprise').length === 1 && by('ag-grid-enterprise').features.includes('pivot') && by('ag-grid-enterprise').kind === 'grid');
  chk('변환: 초안에 없는 후보 추가, 전부 확인됨 = confirmed', by('new-grid').pack === true && by('new-grid').paid === false && by('new-grid').confirmed === true && by('new-grid').features.join() === 'grid.basic,grid.freeze');
  chk('변환: 문구가 기능과 다르면 기능 없음', !!by('fullcalendar').id && by('fullcalendar').features.length === 0 && !!by('jsbarcode').id && by('jsbarcode').features.length === 0 && by('bryntum-gantt').features.join() === 'gantt');
  chk('변환: json 에 없는 초안 컴포넌트 남김, id 중복 0', !!c.find(x => x.id === 'uppy') && new Set(c.map(x => x.id)).size === c.length);
  chk('형식 다름 = null, 제안은 초안과 같음', tp.toCatalog({}) === null && tp.toCatalog(null) === null
    && JSON.stringify(tp.propose({ needs: tp.needsFor('SCM') }, { catalog: null })) === JSON.stringify(tp.propose({ needs: tp.needsFor('SCM') })));
  chk('propose 가 객체를 변환해 씀', JSON.stringify(tp.propose({ needs: ['pivot'] }, { catalog: j })) === JSON.stringify(tp.propose({ needs: ['pivot'] }, { catalog: c })));
  const cf = path.join(dir, '..', 'catalog', 'components.json');
  if (fs.existsSync(cf)) {
    const real = JSON.parse(fs.readFileSync(cf, 'utf8').replace(/^\uFEFF/, '')); const rc = tp.toCatalog(real);
    chk('저장소 components.json 변환 = id 중복 0, 초안 id 전부 있음', new Set(rc.map(x => x.id)).size === rc.length && tp.CATALOG.every(d => rc.some(x => x.id === d.id)), `${rc.length}개`);
    for (const d of Object.keys(tp.DOMAIN_NEEDS)) {
      const r = tp.propose({ needs: tp.needsFor(d), scale: 'L', tenancy: 'single' }, { catalog: real });
      chk(`저장소 components.json ${d} 안 3개, 필수 미충족 0`, r.plans.length === 3 && reqMiss(r) === 0, r.short || r.plans.map(p => `${p.id} ${p.coverage.text}`).join(' | '));
    }
  }
}

// 12) 2026-12-13 개선안 20261204203021_SELF: aiFill(AI 제안 호출부). 대체 함수로 호출 수, 도구, 근거, 팩 표시 확인. AI 호출 0
async function aiFillTests() {
  // 빈 항목 0개(NSCM 형 고정) = 호출 0
  let n0 = 0;
  const r0 = tp.propose({ needs: tp.needsFor('SCM'), scale: 'L', tenancy: 'single', fixed: Object.assign({}, tp.PACK_STACKS[0].items) });
  const a0 = await tp.aiFill(r0.emptyItems, { run: async () => { n0++; return { ok: true, candidates: [] }; } });
  chk('aiFill 빈 항목 0개 = 호출 0', r0.plans.length > 0 && r0.emptyItems.length === 0 && n0 === 0 && a0.calls === 0 && a0.candidates.length === 0, `빈 항목 ${r0.emptyItems.length}, 호출 ${n0}`);

  // 빈 항목 2개 = 대체 함수 1회, 읽기 전용 도구. 묻지 않은 항목과 값 없는 후보는 버림
  const projects = [{ id: 'PRJX', name: '다른 프로젝트', scale: ['M'], items: { fe: 'react18', grid: 'ag-grid-enterprise', be: 'springboot35-jpa', db: 'postgres', dataAccess: 'jpa' }, components: ['ag-grid-enterprise'] }];
  const r2 = tp.propose({ needs: ['grid.virtual'], scale: 'M' }, { projects, packStacks: [] });
  const pid = r2.plans.length ? r2.plans[0].id : '';
  const empty = r2.emptyItems.filter(e => e.plan === pid);
  const calls = [];
  const reply = { candidates: [{ plan: pid, key: 'logic', value: 'app', why: 'be 가 springboot35-jpa' }, { plan: pid, key: 'feTemplate', value: 'plain' }, { plan: pid, key: 'db', value: 'oracle', why: '묻지 않은 항목' }, { plan: pid, key: 'logic', value: '', why: '미확인' }] };
  const a2 = await tp.aiFill(empty, { run: async (p, co) => { calls.push({ p, co }); return { ok: true, text: '```json\n' + JSON.stringify(reply) + '\n```' }; } });
  chk('aiFill 빈 항목 2개 = 대체 함수 1회', empty.map(e => e.key).sort().join() === 'feTemplate,logic' && calls.length === 1 && a2.calls === 1, `빈 항목 ${empty.map(e => e.key).join(',')}, 호출 ${calls.length}`);
  const tools = calls.length ? calls[0].co.allowedTools : [];
  chk('aiFill 도구 = Read, Glob, Grep', tools.slice().sort().join() === 'Glob,Grep,Read', tools.join(','));
  const by = (k) => a2.candidates.find(c => c.key === k) || {};
  chk('aiFill 후보 근거 = 응답 근거 그대로, 없으면 근거 없음 표시', by('logic').why === 'be 가 springboot35-jpa' && /^근거 없음/.test(by('feTemplate').why || ''), a2.candidates.map(c => `${c.key}: ${c.why}`).join(' / '));
  chk('aiFill 묻지 않은 항목, 값 없는 후보 버림', a2.candidates.length === 2 && a2.candidates.every(c => c.value && c.source === 'ai'), `후보 ${a2.candidates.length}`);

  // 팩 표시: 기능표에 pack=true 인 값만 '팩 있음'
  const packed = tp.CATALOG.find(c => c.pack) || {};
  const a3 = await tp.aiFill([{ plan: 'P', key: 'grid', items: {} }, { plan: 'P', key: 'logic', items: {} }], { run: async () => ({ ok: true, candidates: [{ plan: 'P', key: 'grid', value: packed.id, why: '시험' }, { plan: 'P', key: 'logic', value: 'app', why: '시험' }] }) });
  chk('aiFill 팩 표시 = 기능표 pack 값만 팩 있음', !!packed.id && a3.candidates.map(c => `${c.pack}:${c.packText}`).join() === 'true:팩 있음,false:팩 없음', a3.candidates.map(c => `${c.value} ${c.packText}`).join(' / '));
}

// 2026-12-16 개선안 20261213185334_SELF: 업무 분야 선택지 이름(괄호, 가운뎃점 붙음) = 앞 이름 키로 찾음
for (const [label, key] of [['ERP(영업·구매·재고·회계)', 'ERP'], ['HR·급여', 'HR']]) {
  for (const o of [undefined, { scale: 'L' }]) {
    const a = tp.needsFor(label, o).map(n => n.id).join(); const b = tp.needsFor(key, o).map(n => n.id).join();
    chk(`선택지 '${label}' ${o ? 'scale L' : '상수'} 필요 기능 = '${key}' 와 같고 0개 아님`, a === b && a.length > 0, a);
  }
}
// 2026-12-16 20261213150919_SELF: 프로젝트 후보 팩 유무 = tools/packs/tobe-<축>/<값> 폴더 확인
{
  const mk = (fe) => [{ id: 'PX', name: 'PX', items: { fe, grid: 'wijmo-flexgrid', be: 'springboot35-mybatis', db: 'mssql' } }];
  const px = (fe) => tp.propose({ needs: [] }, { projects: mk(fe), packStacks: [] }).plans.find(p => p.id === 'PX') || {};
  const a = px('react18-nscm');
  chk('프로젝트 후보 4축 팩 폴더 있음 = 팩 있음', a.pack === true && a.reasons.includes('팩 있음'), JSON.stringify({ pack: a.pack, miss: a.packMissing }));
  const b = px('no-such-fe');
  chk('프로젝트 후보 팩 폴더 없는 fe = 팩 없음과 그 값 이름', b.pack === false && (b.packMissing || []).join() === 'no-such-fe' && b.reasons.some(r => r.includes('팩 없음(no-such-fe)')), JSON.stringify({ pack: b.pack, miss: b.packMissing }));
  // 2026-12-18 20261216111811_SELF: 프로젝트를 바탕으로 만든 변형 후보도 4축 팩 폴더 확인
  const pv = (fe) => tp.propose({ needs: [] }, { projects: mk(fe), packStacks: [] }).plans.find(p => p.id === 'PX+tanstack-table-v8') || {};
  const va = pv('react18-nscm');
  chk('프로젝트 바탕 변형 후보 4축 팩 폴더 있음 = 팩 있음', va.pack === true, JSON.stringify({ id: va.id, pack: va.pack, miss: va.packMissing }));
  const vb = pv('no-such-fe');
  chk('프로젝트 바탕 변형 후보 팩 폴더 없는 fe = 팩 없음과 그 값 이름', vb.pack === false && (vb.packMissing || []).join() === 'no-such-fe', JSON.stringify({ id: vb.id, pack: vb.pack, miss: vb.packMissing }));
}
// 2026-12-16 20261213121159_SELF: 도메인 팩 기본 폴더 = vm-wizard-model basePaths().packsDir 아래 domain(설치 폴더 사본에서도 같은 결과)
{
  const fs = require('fs'); const os = require('os');
  const wm = require(path.join(dir, 'vm-wizard-model.js'));
  chk('도메인 팩 기본 폴더 = basePaths().packsDir/domain', path.resolve(tp.PACKS_DIR) === path.resolve(wm.basePaths().packsDir, 'domain'), tp.PACKS_DIR);
  const ext = fs.mkdtempSync(path.join(os.tmpdir(), 't_tobe_ext_'));
  try {
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) fs.copyFileSync(path.join(dir, f), path.join(ext, f));
    const cp = require(path.join(ext, 'vm-tobe-propose.js'));
    const a = JSON.stringify(tp.needsFor('MES', {})); const b = JSON.stringify(cp.needsFor('MES', {}));
    chk('저장소 밖 사본 needsFor(MES, {}) = 저장소 결과', a === b, `저장소 ${a.length}자, 사본 ${b.length}자`);
  } finally { try { fs.rmSync(ext, { recursive: true, force: true }); } catch (e) { } }
}
aiFillTests().catch(e => chk('aiFill 시험 실행', false, e.stack)).then(() => { console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); });
