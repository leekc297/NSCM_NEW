// t_project_create.js : 프로젝트 생성 엔진 vm-project-create.js 시험 (개선안 20261204194540_SELF, 2026-12-04)
//   사용: node test/t_project_create.js [VibeManager 폴더]
//   임시 폴더에서만 쓰고 끝에 지움
//   사례
//     C1 있는 파일 3개를 둔 폴더: plan 건너뜀 3, 새로 씀 n · apply 뒤 그 3개 sha256 같음 · 새 파일 n개 생김 · 내용 다른 파일은 diff
//     C2 apply 두 번째 = 새로 씀 0, 모든 파일 sha256 같음
//     C3 plan 뒤 생긴 파일 = 덮지 않고 raced
//     C4 Git 작업 0(.git 없음) · git 값 빈칸 · .env.example 값 빈칸 · 접속 값 없음
//     C5 종류별 키: conversion(asisSrc) · greenfield(spec, AS-IS 축 없음) · generative(domain, scale, tenancy) · maintenance(packs.maint, paths.maintSrc)
//     C6 입력 오류: 루트 없음 · id 형식 · 종류 · 루트가 파일 = EINVAL, 파일 쓰기 0
//     C7 없는 팩(vue3-vite-nopack, 12-05 react19-vite-tailwind 는 P7 팩이라 교체) = 팩 없음 + 초안 1개, 항목 수 = contract_v1.json tobeFe 함수 수 · 있는 팩 = 초안 없음 (개선안 20261204194542_SELF)
//     C8 생성 뒤 점검 check: 팩 없는 축 selftest 대상 아님 · 있는 팩 종료 코드 기록 · 시간 제한 · 전환 파서 1화면 · 신규 P11 · 유지보수 가이드만 (개선안 20261204194543_SELF)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
const throwsCode = (fn, code) => { try { fn(); return false; } catch (e) { return e && e.code === code; } };
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const walk = d => { const out = []; const go = x => { for (const n of fs.readdirSync(x)) { const p = path.join(x, n); if (fs.statSync(p).isDirectory()) go(p); else out.push(p); } }; if (fs.existsSync(d)) go(d); return out.sort(); };

let pc;
try { pc = require(path.join(VM, 'vm-project-create.js')); } catch (e) { console.log('LOAD_FAIL vm-project-create.js ' + e.message); process.exit(1); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't_project_create_'));
try {
  // C1
  const r1 = path.join(TMP, 'p1');
  const pre = { 'vibe/project.json': '{ "id": "OLD", "keep": 1 }\r\n', '.claude/CLAUDE.md': '# 사용자 CLAUDE\r\n', '.env.example': 'X=1\n' };
  for (const [rel, c] of Object.entries(pre)) { const f = path.join(r1, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); }
  const before = Object.fromEntries(Object.keys(pre).map(rel => [rel, sha(path.join(r1, rel))]));
  const input = { root: r1, id: 'SAMPLE1', name: '시험', kind: 'conversion', packs: { asisLang: 'powerbuilder', asisDb: 'mssql', tobeDb: 'oracle19c' }, paths: { asisSrc: 'src', fe: 'fe' } };
  const pl = pc.plan(input);
  const n = pl.items.length - 3;
  ok(pl.counts.skip === 3 && pl.counts.new === n && n > 0, `C1 plan 건너뜀 ${pl.counts.skip}(기대 3), 새로 씀 ${pl.counts.new}(기대 ${n})`);
  ok(pl.items.filter(x => x.action === 'skip').map(x => x.rel).sort().join(',') === Object.keys(pre).sort().join(','), 'C1 건너뜀 대상 = 있는 파일 3개');
  ok(pl.counts.diff === 3 && pl.items.filter(x => x.diff).every(x => x.diff.firstDiffLine >= 1), `C1 내용 다른 파일 diff ${pl.counts.diff}(기대 3)`);
  const res = pc.apply(pl);
  const after = Object.fromEntries(Object.keys(pre).map(rel => [rel, sha(path.join(r1, rel))]));
  ok(Object.keys(pre).every(rel => before[rel] === after[rel]), 'C1 apply 뒤 있는 파일 3개 sha256 같음');
  ok(res.written.length === n && res.skipped.length === 3 && res.raced.length === 0, `C1 apply 새로 씀 ${res.written.length}(기대 ${n}), 건너뜀 ${res.skipped.length}(기대 3)`);
  ok(res.written.every(rel => fs.existsSync(path.join(r1, rel))), 'C1 새로 쓴 파일 존재');
  ok(pl.dirs.every(d => fs.statSync(d.dir).isDirectory()) && pl.dirs.some(d => d.rel === 'Doc/asisfacts'), 'C1 산출 폴더 생성(conversion = Doc/asisfacts 포함)');
  ok(/새로 씀 \d+, 건너뜀 3\(내용 다름 3\)/.test(pc.summary(pl, res)), 'C1 요약 문장: ' + pc.summary(pl, res));

  // C2
  const all1 = Object.fromEntries(walk(r1).map(f => [f, sha(f)]));
  const pl2 = pc.plan(input); const res2 = pc.apply(pl2);
  const all2 = Object.fromEntries(walk(r1).map(f => [f, sha(f)]));
  ok(pl2.counts.new === 0 && res2.written.length === 0 && JSON.stringify(all1) === JSON.stringify(all2), 'C2 두 번째 apply 새로 씀 0, 파일 변화 0');
  ok(pl2.counts.diff === 3, `C2 새로 쓴 파일은 생성 내용과 같음(내용 다름 ${pl2.counts.diff}, 기대 3)`);

  // C3
  const r3 = path.join(TMP, 'p3');
  const pl3 = pc.plan({ root: r3, id: 'RACE', kind: 'greenfield' });
  const late = path.join(r3, 'vibe', 'harness.json'); fs.mkdirSync(path.dirname(late), { recursive: true }); fs.writeFileSync(late, '{"mine":1}');
  const h3 = sha(late); const res3 = pc.apply(pl3);
  ok(res3.raced.length === 1 && res3.raced[0] === 'vibe/harness.json' && sha(late) === h3, 'C3 계획 뒤 생긴 파일 덮지 않음(raced 1)');

  // C4
  const pj = JSON.parse(fs.readFileSync(path.join(r3, 'vibe', 'project.json'), 'utf8'));
  ok(!fs.existsSync(path.join(r1, '.git')) && !fs.existsSync(path.join(r3, '.git')), 'C4 .git 없음(Git 작업 0)');
  ok(pj.git && pj.git.remote === '' && pj.git.branch === '', 'C4 git 입력 없음 = 빈 값');
  const env = fs.readFileSync(path.join(r3, '.env.example'), 'utf8').split('\n').filter(l => l && !l.startsWith('#'));
  ok(env.length > 0 && env.every(l => /^[A-Z_]+=$/.test(l)), `C4 .env.example 키 이름만(${env.length}줄)`);
  ok(!/password"\s*:\s*"[^"]|host"\s*:\s*"[^"]/i.test(JSON.stringify(pj)), 'C4 project.json 접속 값 없음');

  // C5
  ok(pj.kind === 'greenfield' && 'spec' in pj.paths && !('asisSrc' in pj.paths) && !('asisLang' in pj.packs), 'C5 greenfield = paths.spec, AS-IS 축 없음');
  const pjc = pc.projectJson(input);
  ok(pjc.paths.asisSrc === 'src' && pjc.packs.asisLang === 'powerbuilder' && pjc.packs.asisDb === 'mssql' && !('maint' in pjc.packs), 'C5 conversion = asisSrc, asisLang, asisDb');
  const pjg = pc.projectJson({ id: 'GEN', kind: 'generative', domain: 'mes', scale: 'smb', tenancy: 'single' });
  ok(pjg.domain === 'mes' && pjg.scale === 'smb' && pjg.tenancy === 'single' && 'spec' in pjg.paths, 'C5 generative = domain, scale, tenancy, paths.spec');
  // 개선안 20261209030110_SELF: generative 칸 = 입력 8개, 목록 입력 배열. g1_interview 게이트 통과
  {
    const g8 = { id: 'GEN8', kind: 'generative', domain: 'MES', industry: '금속가공', scale: 'S', tenancy: 'single', modules: '생산, 품질', langCurrency: '한국어만', regulation: ['없음'], tobeTech: 'react18' };
    const pg = pc.projectJson(g8).generative || {};
    ok(Object.keys(pg).join() === 'domain,industry,scale,tenancy,modules,langCurrency,regulation,tobeTech' && JSON.stringify(pg.modules) === '["생산","품질"]' && JSON.stringify(pg.regulation) === '["없음"]', 'C5-1 generative 칸 8개, 목록 배열 ' + JSON.stringify(pg));
    const g1 = require(path.join(VM, '..', 'Harness', 'generative', 'g1_interview'));
    const gr = g1.check(g1.collect(pc.projectJson(g8)));
    ok(gr.gate && !gr.empty.length && !gr.bad.length, 'C5-2 G1 게이트 통과(빈 입력 0, 값 오류 0) ' + JSON.stringify({ empty: gr.empty, bad: gr.bad }));
    ok(!('generative' in pjc), 'C5-3 generative 아닌 종류 = generative 칸 없음');
  }
  const pjm = pc.projectJson({ id: 'MNT', kind: 'maintenance', packs: { maint: 'powerbuilder-2025' }, paths: { maintSrc: 'pb' } });
  ok(pjm.packs.maint === 'powerbuilder-2025' && pjm.paths.maintSrc === 'pb' && !('domain' in pjm), 'C5 maintenance = packs.maint, paths.maintSrc');
  // 개선안 20261204212625_SELF: plan 입력 tobe → project.json tobe, 계획 항목에 tobe 상태
  {
    const tb = { plan: 'P1', at: '2026-12-13T00:00:00.000Z', axes: { fe: { value: 'react18', src: 'proposal', srcText: '제안 선택' }, grid: { value: 'wijmo', src: 'manual', srcText: '직접 입력' } } };
    const rt = path.join(TMP, 'ptobe'); const it = { root: rt, id: 'TOBE1', kind: 'greenfield', tobe: tb };
    const item = p => p.items.find(x => x.rel === 'vibe/project.json');
    const p1 = pc.plan(it); pc.apply(p1);
    const f = path.join(rt, 'vibe', 'project.json'); const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    ok(JSON.stringify(j.tobe) === JSON.stringify(tb) && item(p1).tobe.state === '넣음' && item(p1).tobe.keys.join() === 'fe,grid', 'C5-4 tobe 입력 = project.json tobe 같은 값, 계획 상태 넣음');
    const p2 = item(pc.plan(it)); ok(p2.tobe.state === '같음' && !p2.diff, 'C5-5 두 번째 계획 = tobe 같음, 차이 없음');
    const h = sha(f); const p3 = pc.plan(Object.assign({}, it, { tobe: { plan: 'P2', at: tb.at, axes: { fe: tb.axes.fe, grid: Object.assign({}, tb.axes.grid, { value: 'ag-grid' }) } } })); pc.apply(p3);
    ok(item(p3).tobe.state === '다름' && item(p3).tobe.keys.join() === 'plan,grid' && sha(f) === h, 'C5-6 값 다른 계획 = 다른 항목 plan, grid, 있는 파일 그대로');
    delete j.tobe; fs.writeFileSync(f, JSON.stringify(j)); ok(item(pc.plan(it)).tobe.state === '없음', 'C5-7 있는 파일에 tobe 없음 = 상태 없음');
    fs.writeFileSync(f, '{'); ok(item(pc.plan(it)).tobe.state === '읽기 오류', 'C5-8 있는 파일 구문 오류 = 상태 읽기 오류');
    ok(!('tobe' in pjc) && pl.items.every(x => !('tobe' in x)) && !('tobe' in pc.projectJson({ id: 'E', tobe: { axes: {} } })), 'C5-9 tobe 입력 없음, 항목 0개 = tobe 칸 없음');
  }
  ok('defaultScreen' in pjc && Array.isArray(pjc.domains), 'C5 defaultScreen, domains 키(vm-projects 양식)');

  // C6
  const r6 = path.join(TMP, 'p6');
  ok(throwsCode(() => pc.plan({ id: 'A' }), 'EINVAL'), 'C6 루트 없음 = EINVAL');
  ok(throwsCode(() => pc.plan({ root: r6, id: '1bad id' }), 'EINVAL'), 'C6 id 형식 = EINVAL');
  ok(throwsCode(() => pc.plan({ root: r6, id: 'A', kind: 'web' }), 'EINVAL'), 'C6 종류 = EINVAL');
  const fileRoot = path.join(TMP, 'afile'); fs.writeFileSync(fileRoot, 'x');
  ok(throwsCode(() => pc.plan({ root: fileRoot, id: 'A' }), 'EINVAL'), 'C6 루트가 파일 = EINVAL');
  ok(!fs.existsSync(r6), 'C6 오류 때 폴더·파일 쓰기 0');

  // C7 없는 팩 = '팩 없음' + 초안 1개, 항목 수 = 계약의 tobeFe 축 함수 수. 있는 팩 = 초안 없음
  const cv = JSON.parse(fs.readFileSync(path.join(VM, '..', 'packs', 'contract_v1.json'), 'utf8').replace(/^﻿/, ''));
  const feFns = cv.contracts.filter(c => (Array.isArray(c.axis) ? c.axis : [c.axis]).includes('tobeFe')).reduce((s, c) => s + c.functions.length, 0);
  // 2026-12-05 개선안 20261204230934_SELF: P7 에 tobe-fe/react19-vite-tailwind 팩 추가. 없는 팩 사례 = P7 에 없는 이름(NOPACK_FE)
  const NOPACK_FE = 'vue3-vite-nopack';
  const r7 = path.join(TMP, 'p7');
  ok(pc.packStatus('tobeFe', NOPACK_FE).status === '팩 없음', `C7 ${NOPACK_FE} = 팩 없음`);
  ok(pc.packStatus('tobeFe', 'react19-vite-tailwind').status === '팩 있음', 'C7 react19-vite-tailwind(P7 팩) = 팩 있음');
  const d7 = pc.packRequestDraft('tobeFe', NOPACK_FE, { root: r7 });
  const drafts = walk(path.join(r7, 'vibe', 'pack_requests'));
  ok(d7.written && drafts.length === 1 && drafts[0] === path.join(r7, 'vibe', 'pack_requests', NOPACK_FE + '.md'), `C7 초안 ${drafts.length}개(기대 1)`);
  const body7 = fs.readFileSync(drafts[0], 'utf8');
  const nItems = (body7.match(/^\d+\. /mg) || []).length;
  ok(feFns > 0 && d7.items.length === feFns && nItems === feFns, `C7 계약 항목 ${d7.items.length}, 초안 줄 ${nItems}(기대 tobeFe 함수 ${feFns})`);
  ok(/팩 없음/.test(body7) && !fs.existsSync(path.join(r7, '.vibe')), 'C7 초안에 팩 없음 표시, VMO 요청 등록 0');
  const h7 = sha(drafts[0]); const d7b = pc.packRequestDraft('tobeFe', NOPACK_FE, { root: r7 });
  ok(!d7b.written && d7b.existed && sha(drafts[0]) === h7, 'C7 두 번째 = 덮지 않음');
  const d7c = pc.packRequestDraft('tobeFe', 'react18-nscm', { root: path.join(TMP, 'p7b') });
  ok(d7c.exists && !d7c.written && !fs.existsSync(path.join(TMP, 'p7b')), 'C7 있는 팩(react18-nscm) = 초안 없음');
  ok(throwsCode(() => pc.packRequestDraft('nope', 'x', { root: r7 }), 'EINVAL') && throwsCode(() => pc.packRequestDraft('tobeFe', '../x', { root: r7 }), 'EINVAL'), 'C7 축, 이름 오류 = EINVAL');

  // C8 생성 뒤 점검 check (개선안 20261204194543_SELF). 시험용 팩 폴더(임시)
  const PK = path.join(TMP, 'packs');
  const mkPack = (ax, nm, pack, files) => { const d = path.join(PK, ax, nm); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'pack.json'), JSON.stringify(Object.assign({ name: nm }, pack))); for (const [f, c] of Object.entries(files || {})) fs.writeFileSync(path.join(d, f), c); };
  mkPack('tobe-fe', 'fakefe', { axis: 'tobeFe', requires: ['node'] }, { 'selftest.js': "console.log('PASS a'); console.log('FAIL b'); process.exit(3);" });
  mkPack('tobe-db', 'fakedb', { axis: 'tobeDb', entry: { selftest: 'selftest.py' } }, { 'selftest.py': "print('PASS py')\n" });
  mkPack('asis-lang', 'fakeparse', { axis: 'asisLang', entry: 'contract.py' }, { 'selftest.js': 'process.exit(0);', 'contract.py': "def parse(srcRoot=None, screen=None, outDir=None, config=None, timeout=900):\n    return {'status': 'ok', 'code': 0, 'why': '', 'factpack': outDir}\n" });
  mkPack('tobe-be', 'slowbe', { axis: 'tobeBe' }, { 'selftest.js': 'setTimeout(() => {}, 20000);' });
  const r8 = path.join(TMP, 'p8');
  pc.apply(pc.plan({ root: r8, id: 'CHK8', kind: 'conversion', packs: { asisLang: 'fakeparse', asisDb: 'nopack', tobeFe: 'fakefe', tobeDb: 'fakedb' }, paths: { asisSrc: 'src' } }));
  const files8 = Object.fromEntries(walk(r8).map(f => [f, sha(f)]));
  const k8 = pc.check(r8, { packsDir: PK, screen: 'scp0001' });
  const by = a => k8.packs.find(x => x.axis === a) || {};
  ok(by('asisDb').selftest === '대상 아님' && by('asisDb').reason === '팩 없음' && by('tobeGrid').selftest === '대상 아님' && by('tobeBe').selftest === '대상 아님' && by('devMode').selftest === '대상 아님', 'C8 팩 없는 축(asisDb nopack, tobeGrid, tobeBe, devMode 빈 값) = selftest 대상 아님');
  ok(by('tobeFe').selftest === '실행' && by('tobeFe').code === 3 && by('tobeFe').pass === 1 && by('tobeFe').fail === 1, `C8 있는 팩 fakefe 종료 코드 ${by('tobeFe').code}(기대 3), PASS ${by('tobeFe').pass}, FAIL ${by('tobeFe').fail}`);
  ok(by('tobeDb').code === 0 && by('tobeDb').file === 'selftest.py' && by('asisLang').code === 0, `C8 있는 팩 fakedb(.py, entry.selftest) 종료 코드 ${by('tobeDb').code}, fakeparse ${by('asisLang').code}(기대 0, 0)`);
  ok(k8.parser.status === '통과' && k8.parser.screen === 'SCP0001', `C8 전환 = AS-IS 파서 1화면 ${k8.parser.status} ${k8.parser.screen || ''} ${k8.parser.reason || ''}`);
  const node8 = k8.tools.find(t => t.name === 'node');
  ok(node8 && node8.status === '있음' && /^v\d+/.test(node8.version) && k8.tools.some(t => t.name === 'python') && !k8.tools.some(t => t.name === 'java'), `C8 도구 버전 node ${node8 && node8.version}, python 있음, BE 축 없음 = java 없음`);
  ok(k8.db.status === '대상 아님' && /selftest 실행 3\(종료 코드 0 2\), 대상 아님 4, 파서 통과/.test(k8.summary), 'C8 요약: ' + k8.summary);
  ok(JSON.stringify(files8) === JSON.stringify(Object.fromEntries(walk(r8).map(f => [f, sha(f)]))), 'C8 check 는 프로젝트 파일을 쓰지 않음');
  const kg = pc.check(r8, { packsDir: PK, skipTools: true, project: pc.projectJson({ id: 'G', kind: 'greenfield' }) });
  ok(kg.parser.status === '실행 안 함' && /paths\.spec/.test(kg.parser.reason) && kg.packs.every(x => x.selftest === '대상 아님'), `C8 신규 원천 경로 없음 = 요구 원장 ${kg.parser.status}(${kg.parser.reason}), 팩 없는 축 대상 아님`);
  // 신규 = 요구 원장 생성기 spec_build 1화면(개선안 20261205162008_SELF). 원천 = spec_md 표본(spec_build --selftest 기대 7종 26행, 미해결 2)
  const rg = path.join(TMP, 'g8'); fs.mkdirSync(path.join(rg, 'spec'), { recursive: true });
  const GEN = path.join(__dirname, '..', '..', 'packs', 'spec', 'doc-spec', 'gen');
  const smp = require('child_process').spawnSync(process.env.PYTHON || 'python', ['-c', `import sys; sys.dont_write_bytecode = True; sys.path.insert(0, ${JSON.stringify(GEN)}); import spec_md; spec_md.write_sample_md(${JSON.stringify(path.join(rg, 'spec', 'sample_spec.md'))})`], { encoding: 'utf8', timeout: 30000, windowsHide: true });
  const pg = pc.projectJson({ id: 'G2', kind: 'greenfield', paths: { spec: 'spec' } }); pg.paths.spec = 'spec';
  const filesG = Object.fromEntries(walk(rg).map(f => [f, sha(f)]));
  const kg2 = pc.check(rg, { packsDir: PK, skipTools: true, project: pg });
  const kg2s = pc.check(rg, { packsDir: PK, skipTools: true, project: pg, screen: 'scr002' });
  console.log(`  신규 점검 결과: ${kg2.summary} | ${kg2.parser.reason || ''}`);
  ok(smp.status === 0 && kg2.parser.status === '통과' && kg2.parser.screen === 'SCR001' && kg2.parser.rows > 0 && kg2.parser.ledgerRows === 26 && kg2.parser.unresolvedAll === 2 && typeof kg2.parser.unresolved === 'number', `C8 신규 = 요구 원장 1화면 ${kg2.parser.status} ${kg2.parser.screen} 행 ${kg2.parser.rows}, 미해결 ${kg2.parser.unresolved}, 원장 전체 ${kg2.parser.ledgerRows}(기대 26), 미해결 ${kg2.parser.unresolvedAll}(기대 2) ${smp.stderr || ''}`);
  ok(kg2s.parser.screen === 'SCR002' && kg2s.parser.rows > 0 && /요구 원장 통과\(SCR002 행 \d+, 미해결 \d+\)/.test(kg2s.summary), `C8 신규 화면 지정 SCR002 = ${kg2s.summary}`);
  ok(JSON.stringify(filesG) === JSON.stringify(Object.fromEntries(walk(rg).map(f => [f, sha(f)]))), 'C8 신규 점검은 프로젝트 파일을 쓰지 않음(Doc/spec 없음)');
  ok(!/생성기 없음/.test(JSON.stringify([kg, kg2, kg2s])), 'C8 신규 점검 결과에 생성기 미구현 표시(P11) 0');
  const km = pc.check(r8, { packsDir: PK, skipTools: true, project: pc.projectJson({ id: 'M', kind: 'maintenance', packs: { maint: 'pb' } }) });
  ok(km.build && km.build.status === '가이드만' && km.parser.status === '대상 아님', 'C8 유지보수 빌드 도구 없음 = 가이드만');
  const pm2 = pc.projectJson({ id: 'M2', kind: 'maintenance' }); pm2.paths.buildTool = 'vibe/project.json';
  ok(pc.check(r8, { packsDir: PK, skipTools: true, project: pm2 }).build.status === '빌드 도구 있음', 'C8 유지보수 빌드 도구 있음');
  const ks = pc.check(r8, { packsDir: PK, skipTools: true, timeoutMs: 1500, project: pc.projectJson({ id: 'S', kind: 'greenfield', packs: { tobeBe: 'slowbe' } }) });
  const sb = ks.packs.find(x => x.axis === 'tobeBe');
  ok(sb.selftest === '실행' && sb.code === null && /시간 제한/.test(sb.error), `C8 시간 제한 초과 = 종료 코드 없음, ${sb.error}`);
  const kn = pc.check(r8, { packsDir: PK, project: pc.projectJson({ id: 'N', kind: 'conversion', packs: { asisLang: 'fakeparse' } }), skipTools: true });
  ok(kn.parser.status === '실행 안 함' && /화면 ID 없음/.test(kn.parser.reason), 'C8 화면 ID 없으면 파서 실행 안 함');
  ok(throwsCode(() => pc.check(path.join(TMP, 'none')), 'ENOENT'), 'C8 project.json 없음 = ENOENT');
  const tm = pc.toolCheck('no_such_mod_xyz'); const tp = pc.toolCheck('tools/VibeManager/vm-project-create.js');
  ok(tm.status === '없음' && tm.kind === 'python 모듈' && tp.status === '있음' && tp.kind === '경로', 'C8 도구 확인: 없는 python 모듈 = 없음, 저장소 경로 = 있음');
  // 2026-12-13 개선안 20261204215108_SELF: packsDir 인자 없음 = 맥락 해석기 루트의 팩 폴더
  const vc = require(path.join(VM, 'vibe-ctx.js')); const pkBase = vc.packsDirOf(vc.resolve({}));
  ok(pc.packStatus('tobeFe', 'x').file === path.join(pkBase, 'tobe-fe', 'x', 'pack.json'), 'C9 팩 폴더 기본값 = vibe-ctx packsDirOf(resolve())');
} catch (e) { fails++; console.log('FAIL 예외 ' + (e && e.stack || e)); }
finally { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { } }

console.log(fails ? `SOME FAIL ${fails} / PASS ${passes}` : `ALL PASS ${passes}`);
process.exit(fails ? 1 : 0);
