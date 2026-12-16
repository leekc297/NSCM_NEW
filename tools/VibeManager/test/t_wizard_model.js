// 2026-12-04 개선안 20261204194532_SELF 시험: 프로젝트 생성 마법사 단계 모델(vm-wizard-model.js)
//   종류 4 × 단계: 전환 9, 신규 2종 8(3번 없음), 유지보수 8, 유지보수+전환 9. 단계마다 빈 입력 = 오류, 맞는 입력 = 통과
//   유지보수 빌드 도구 없음 = 소스 관리 방식 가이드만. generative 입력 8종
//   사용: node test/t_wizard_model.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const wm = require(path.join(dir, 'vm-wizard-model'));

const kindInput = {
  conversion: { kind: 'conversion' },
  greenfield: { kind: 'greenfield', specDir: 'C:\\Proj\\spec' },
  generative: { kind: 'generative', domain: 'MES', industry: '금속가공', scale: 'M', tenancy: 'single', modules: ['생산'], langCurrency: '한국어만', regulation: ['없음'], tobeTech: 'react-spring-oracle' },
  maintenance: { kind: 'maintenance', techPack: 'powerbuilder-2025', maintSrc: 'C:\\Proj\\pb', srcMode: 'solution', buildTool: 'C:\\Appeon\\PBAutoBuild250.exe' },
};
const good = {
  1: { id: 'SAMWON', name: '삼원 ERP', root: 'C:\\Projects\\SAMWON' },
  3: { asisLang: 'powerbuilder', asisSrc: 'C:\\Proj\\asis', asisDb: 'mssql' },
  4: { fe: 'react', grid: 'wijmo-flexgrid', be: 'spring-boot', db: 'oracle', layers: 'foundation/shared/features' },
  5: { devMode: 'db-first', workMode: 'DB_ONLY', screenIdRule: '^[A-Z]{3}\\d{4}$' },
  6: {}, 7: {}, 8: {}, 9: {},
};
const NEED = { 1: true, 2: true, 3: true, 4: true, 5: true, 6: false, 7: false, 8: false, 9: false };

const cases = [
  { kind: 'conversion', o: {}, count: 9 },
  { kind: 'greenfield', o: {}, count: 8 },
  { kind: 'generative', o: {}, count: 8 },
  { kind: 'maintenance', o: {}, count: 8 },
  { kind: 'maintenance', o: { alsoConversion: true }, count: 9 },
];
let caseN = 0;
for (const cs of cases) {
  const tag = cs.kind + (cs.o.alsoConversion ? '+전환' : '');
  const list = wm.steps(cs.kind, cs.o);
  chk(`${tag} 단계 수 ${cs.count}`, list.length === cs.count, list.map(s => s.n).join(','));
  chk(`${tag} 3번 ${cs.count === 9 ? '있음' : '없음'}`, list.some(s => s.n === 3) === (cs.count === 9));
  for (const s of list) {
    const ctx = { kind: cs.kind, alsoConversion: cs.o.alsoConversion };
    const inp = s.n === 2 ? kindInput[cs.kind] : good[s.n];
    const r = wm.validate(s.n, inp, ctx);
    chk(`${tag} ${s.n}번 맞는 입력 통과`, r.ok && !r.skipped, JSON.stringify(r.errors));
    const e = wm.validate(s.n, s.n === 2 ? { kind: cs.kind } : {}, ctx);
    const wantErr = NEED[s.n] && !(s.n === 2 && cs.kind === 'conversion');
    chk(`${tag} ${s.n}번 빈 입력 ${wantErr ? '오류' : '통과'}`, wantErr ? (!e.ok && e.errors.every(x => x.code === 'empty')) : e.ok, JSON.stringify(e.errors));
    caseN++;
  }
}
chk('사례 수 = 9+8+8+8+9', caseN === 42, String(caseN));

// 신규는 3번 건너뜀
for (const k of ['greenfield', 'generative', 'maintenance']) {
  const r = wm.validate(3, {}, { kind: k });
  chk(`${k} 3번 건너뜀`, r.ok && r.skipped);
}
chk('전환 3번 빈 입력 = 오류 3건', wm.validate('asis', {}, { kind: 'conversion' }).errors.length === 3);

// 형식 오류
const f1 = wm.validate(1, { id: '1bad id', name: 'x', root: 'relative\\dir' });
chk('id, 루트 형식 오류 2건', f1.errors.filter(e => e.code === 'format').map(e => e.field).join(',') === 'id,root', JSON.stringify(f1.errors));
chk('종류 형식 오류', wm.validate(2, { kind: 'web' }).errors[0].code === 'format');
const f5 = wm.validate(5, { devMode: 'x', workMode: 'FULL', screenIdRule: '[' });
chk('개발 방식 형식 오류 3건', f5.errors.filter(e => e.code === 'format').length === 3, JSON.stringify(f5.errors));
const fg = wm.validate(2, Object.assign({}, kindInput.generative, { scale: 'XL', tenancy: 'group', modules: '생산' }));
chk('생성 입력 형식 오류 3건(규모, 운영 형태, 모듈 목록)', fg.errors.map(e => e.field).sort().join(',') === 'modules,scale,tenancy', JSON.stringify(fg.errors));

// generative 입력 8종 빈 입력
chk('generative 입력 키 8종', wm.GENERATIVE_INPUTS.length === 8);
const ge = wm.validate(2, { kind: 'generative' });
chk('generative 빈 입력 = 오류 8건', ge.errors.length === 8 && ge.errors.every(e => e.code === 'empty'), String(ge.errors.length));
const gp = wm.validate(2, Object.assign({}, kindInput.generative, { scale: 'XL' }), { scaleProfiles: { profiles: [{ id: 'XL' }] } });
chk('scale_profiles 값 목록으로 규모 등급 검사', gp.ok, JSON.stringify(gp.errors));

// 유지보수: 빌드 도구 없음 = 가이드만
const m1 = wm.validate(2, { kind: 'maintenance', techPack: 'powerbuilder-2025', maintSrc: 'C:\\pb', srcMode: 'solution' });
chk('빌드 도구 없음 = 가이드만', m1.ok && m1.derived.srcMode === 'guide' && /가이드만/.test(m1.derived.note || ''), JSON.stringify(m1.derived));
const m2 = wm.validate(2, { kind: 'maintenance', techPack: 'powerbuilder-2025', maintSrc: 'C:\\pb' });
chk('빌드 도구, 방식 둘 다 없음 = 가이드만', m2.ok && m2.derived.srcMode === 'guide');
const m3 = wm.validate(2, { kind: 'maintenance', techPack: 'powerbuilder-2025', maintSrc: 'C:\\pb', buildTool: 'C:\\a.exe' });
chk('빌드 도구 있고 방식 없음 = 오류', !m3.ok && m3.errors[0].field === 'srcMode');
const m4 = wm.validate(2, { kind: 'maintenance' });
chk('유지보수 빈 입력 = 기술 팩, 소스 폴더 오류', m4.errors.map(e => e.field).join(',') === 'techPack,maintSrc', JSON.stringify(m4.errors));

let thrown = false; try { wm.steps('web'); } catch { thrown = true; }
chk('없는 종류 = 예외', thrown);

// 2026-12-04 개선안 20261204194533_SELF: scanAsis 소스 폴더 훑기와 팩 추천(임시 폴더 합성 표본 .cs 3, .srd 2)
{
  const fs = require('fs'); const os = require('os');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_scan_'));
  try {
    const put = (rel) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, ''); };
    ['a.cs', 'sub/b.cs', 'sub/deep/c.cs', 'pb/d_x.srd', 'pb/d_y.SRD', 'obj/skip.cs', '.git/skip.cs'].forEach(put);
    const realPacks = path.join(dir, '..', 'packs');
    const r = wm.scanAsis(tmp, { packsDir: realPacks });
    const by = Object.fromEntries(r.packs.map(p => [p.name, p]));
    chk('scan 파일 수 5(obj, .git 제외)', r.files === 5 && r.ok && !r.aborted, JSON.stringify({ files: r.files, aborted: r.aborted }));
    chk('scan 확장자 .cs 3, .srd 2', JSON.stringify(r.exts) === JSON.stringify([{ ext: '.cs', count: 3 }, { ext: '.srd', count: 2 }]), JSON.stringify(r.exts));
    chk('csharp-winforms 팩 있음', by['csharp-winforms'] && by['csharp-winforms'].exists && by['csharp-winforms'].status === '팩 있음', JSON.stringify(by['csharp-winforms']));
    // 2026-12-05 개선안 20261204230934_SELF: P7 에 asis-lang/powerbuilder 팩 추가. 팩 없음 사례는 아래 miplatform(.xml 만)이 맡음
    chk('powerbuilder 팩 있음', by.powerbuilder && by.powerbuilder.exists && by.powerbuilder.status === '팩 있음', JSON.stringify(by.powerbuilder));
    chk('추천 = 파일 많은 csharp-winforms, 후보 2', r.recommend === 'csharp-winforms' && r.packs.filter(p => p.candidate).length === 2, r.recommend);
    const z = wm.scanAsis(tmp, { packsDir: realPacks, limitMs: -1 });
    chk('상한 넘음 = 중단 표시', z.aborted && !z.ok && /초 넘어 중단/.test(z.abortMsg), z.abortMsg);
    chk('없는 폴더 = 오류', !wm.scanAsis(path.join(tmp, 'none')).ok);
    // .xml 만 있으면 miplatform 약한 후보, .cs 와 같이 있으면 후보 아님
    put('x/f.xml');
    const w = wm.scanAsis(tmp, { packsDir: realPacks });
    chk('.xml 은 강한 확장자 있을 때 후보 아님', w.packs.some(p => p.name === 'miplatform' && !p.candidate));
    const only = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_scan_x_'));
    try { fs.writeFileSync(path.join(only, 'f.xml'), ''); chk('.xml 만 = miplatform 추천, 팩 없음', (r2 => r2.recommend === 'miplatform' && r2.packs[0].status === '팩 없음')(wm.scanAsis(only, { packsDir: realPacks }))); }
    finally { fs.rmSync(only, { recursive: true, force: true }); }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// 2026-12-04 개선안 20261204194539_SELF: inheritPreview 상속 미리보기(합성 표본 8행 + 실제 분류표)
{
  const fs = require('fs'); const os = require('os');
  const R = (file, id, cls, pack, dep) => ({ file, item_id: id, title: id, kind: 'k', class: cls, pack, asis_dep: dep });
  const rows = [
    R('a.md', 'B1', 'BASE', '', 'Y'), R('b.md', 'B2', 'BASE', '', 'N'), R('c.md', 'T1', 'BASE-TPL', '', 'Y'),
    R('d.md', 'P1', 'PACK', 'oracle|mssql', 'Y'), R('e.md', 'P2', 'PACK', 'react-fe', 'N'), R('f.md', 'P3', 'PACK', 'playwright', 'N'),
    R('g.md', 'J1', 'PROJECT', '', 'Y'), R('h.md', 'S1', 'BASE', '', 'Y'),
  ];
  const specRows = [{ '파일': 'a.md', '항목': 'B1', '판 파일': 'a.spec.md', '상태': '초안' }, { '파일': 'c.md', '항목': 'T1', '판 파일': 'c.spec.md', '상태': '초안(신규 대상 아님)' }];
  const p = wm.inheritPreview(['oracle19c'], 'conversion', { rows, specRows });
  chk('미리보기 건수 BASE 3, BASE-TPL 1, 팩 1, 빠짐 1+2', p.ok && p.counts.base === 3 && p.counts.baseTpl === 1 && p.counts.pack === 1 && p.counts.dropProject === 1 && p.counts.dropPack === 2, JSON.stringify(p.counts));
  // 2026-12-14 개선안 20261204202937_SELF: playwright 낱말 = 그리드 팩 2개에 대응
  const pu = wm.inheritPreview(['oracle19c'], 'conversion', { rows: rows.concat([R('u.md', 'U1', 'PACK', 'no-such-token', 'N')]), specRows });
  chk('팩 없는 낱말 no-such-token 1, playwright 0', pu.tokensNoPack['no-such-token'] === 1 && !pu.tokensNoPack.playwright && !pu.tokensNoPack.oracle, JSON.stringify(pu.tokensNoPack));
  for (const gp of ['wijmo-flexgrid', 'tanstack-table-v8']) {
    const pg = wm.inheritPreview([gp], 'conversion', { rows, specRows });
    chk(`${gp} 고르면 playwright 행 P3 상속`, pg.ok && pg.counts.pack === 1 && pg.inherited.pack[0].id === 'P3', JSON.stringify(pg.counts));
  }
  chk('전환 = 요구 원장 판 목록 없음', p.spec === null);
  const pn = wm.inheritPreview({ tobeFe: 'react18-nscm', tobeDb: 'oracle19c' }, 'greenfield', { rows, specRows, exclude: ['B2'], include: ['J1'] });
  chk('뺌 B2, 넣음 J1', pn.ok && pn.counts.base === 2 && pn.counts.excluded === 1 && pn.counts.included === 1 && pn.counts.dropProject === 0 && pn.counts.pack === 2, JSON.stringify(pn.counts));
  chk('신규 요구 원장 판 초안 1, 대상 아님 1, 없음 3(P1, J1, S1)', pn.counts.specDraft === 1 && pn.counts.specNotTarget === 1 && pn.counts.specNone === 3, JSON.stringify(pn.counts));
  chk('inherit 에 뺌, 넣음 키', JSON.stringify(pn.inherit.exclude) === '["b.md#B2"]' && JSON.stringify(pn.inherit.include) === '["g.md#J1"]', JSON.stringify(pn.inherit));
  const bad = wm.inheritPreview(['oracle19c', 'none-pack'], 'conversion', { rows: rows.concat([R('z.md', 'S1', 'BASE', '', 'N')]), exclude: ['S1', 'XX'] });
  chk('겹치는 id, 없는 id, 없는 팩 = 오류 3건', !bad.ok && bad.errors.length === 3, JSON.stringify(bad.errors));
  // 2026-12-16 개선안 20261214160027_SELF: tools/packs 팩 4개 = 팩 낱말 대응 있음, 오류 0
  const p4 = wm.inheritPreview(['react19-vite-tailwind', 'express-mssql', 'powerbuilder', 'sp-first'], 'conversion', { rows, specRows });
  chk('팩 4개(react19-vite-tailwind, express-mssql, powerbuilder, sp-first) 오류 0', p4.ok && p4.errors.length === 0, JSON.stringify(p4.errors));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_inh_'));
  try {
    const pf = path.join(tmp, 'project.json'); fs.writeFileSync(pf, JSON.stringify({ id: 'X', packs: { tobeDb: 'oracle19c' } }));
    wm.writeInherit(pf, pn);
    const back = JSON.parse(fs.readFileSync(pf, 'utf8'));
    chk('project.json inherit 기록, 다른 키 유지', back.id === 'X' && back.packs.tobeDb === 'oracle19c' && back.inherit.counts.base === 2, JSON.stringify(back.inherit.counts));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  // 실제 분류표: NSCM 팩 7개 입력 BASE 건수 = class=BASE 행 수
  const root = path.join(dir, '..', '..');
  const cf = path.join(root, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv');
  if (fs.existsSync(cf)) {
    const real = wm.parseCsv(fs.readFileSync(cf, 'utf8'));
    const baseN = real.filter(r => r.class === 'BASE').length;
    const nscm = ['csharp-winforms', 'mssql', 'react18-nscm', 'wijmo-flexgrid', 'springboot35-mybatis', 'oracle19c', 'db-first'];
    const pr = wm.inheritPreview(nscm, 'conversion', { root });
    const sum = pr.counts.base + pr.counts.baseTpl + pr.counts.pack + pr.counts.dropProject + pr.counts.dropPack;
    chk(`NSCM 팩 7개 BASE ${pr.counts.base} = 분류표 BASE ${baseN}`, pr.ok && pr.counts.base === baseN, JSON.stringify(pr.counts));
    chk(`분류 합계 ${sum} = 분류표 행 ${real.length}`, sum === real.length);
  } else chk('실제 분류표 없음(건너뜀)', true, cf);
}

// 2026-12-09 개선안 20261208230530_SELF: 업무 분야, 모듈 선택지 = 도메인 팩 modules.csv
{
  const fs = require('fs');
  const packsDir = path.join(dir, '..', 'packs');
  const mf = path.join(packsDir, 'domain', 'mes', 'modules.csv');
  if (fs.existsSync(mf)) {
    const raw = wm.parseCsv(fs.readFileSync(mf, 'utf8'));
    const ids = [...new Set(raw.map(r => r.module_id).filter(Boolean))];
    const dm = wm.domainModules('MES', { packsDir });
    const sum = dm.modules.reduce((s, m) => s + m.screens, 0);
    chk(`MES 모듈 선택지 ${dm.modules.length} = modules.csv 모듈 ${ids.length}(행 ${raw.length})`, dm.ok && dm.pack === 'mes' && dm.modules.length === ids.length && ids.length > 0 && dm.modules.map(m => m.id).join() === ids.join(), dm.modules.map(m => m.id).join());
    chk(`MES 모듈 화면 합계 ${sum} = modules.csv 행 ${raw.length}`, dm.rows === raw.length && sum === raw.length);
    const md = dm.modules[0]; const want = ['S', 'M', 'L', 'E'].filter(g => raw.some(r => r.module_id === md.id && r[`include_${g}`] === '필수'));
    chk(`${md.id} 기본 포함 등급 = 필수 화면 있는 등급 ${want.join(',')}`, md.defaultIn.join() === want.join());
  } else chk('mes 도메인 팩 없음(건너뜀)', true, mf);
  chk('도메인 팩 없는 업무 분야 = 선택지 0, 오류 문구', (r => !r.ok && r.modules.length === 0 && /도메인 팩 없음/.test(r.errors[0]))(wm.domainModules('CRM', { packsDir })));
  chk('업무 분야 빈 값 = 팩 없음', wm.domainPackName('', packsDir) === null && wm.domainPackName('ERP(영업·구매·재고·회계)', path.join(dir, 'no-such')) === null);
  const ch = wm.domainChoices({ inputs: [{ key: 'domain', values: ['MES', 'CRM'] }] }, packsDir);
  const byV = Object.fromEntries(ch.map(c => [c.value, c.pack]));
  chk('업무 분야 목록 = 팩 유무(MES 팩, CRM 없음), 목록 밖 팩 폴더 추가', byV.MES === (fs.existsSync(mf) ? 'mes' : null) && byV.CRM === null && ch.length >= 2, JSON.stringify(ch));
}

// 2026-12-13 개선안 20261204215108_SELF: 설치 폴더처럼 저장소 밖에 둔 사본도 경로 인자 없이 프로젝트 루트의 packs 를 봄
{
  const fs = require('fs'); const os = require('os'); const cp = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_t_wizbase_'));
  try {
    const inst = path.join(tmp, 'ext', 'marisoft.vibe-manager'); const prj = path.join(tmp, 'PRJ'); const pk = path.join(prj, 'tools', 'packs');
    fs.mkdirSync(inst, { recursive: true }); fs.mkdirSync(path.join(prj, 'vibe'), { recursive: true });
    fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => fs.copyFileSync(path.join(dir, f), path.join(inst, f)));
    fs.writeFileSync(path.join(prj, 'vibe', 'project.json'), JSON.stringify({ id: 'PRJ' }));
    fs.mkdirSync(path.join(pk, 'domain', 'zz'), { recursive: true }); fs.writeFileSync(path.join(pk, 'domain', 'zz', 'modules.csv'), 'module_id,module_name\nM1,모듈1\n');
    fs.mkdirSync(path.join(pk, 'tobe-fe', 'fez'), { recursive: true }); fs.writeFileSync(path.join(pk, 'tobe-fe', 'fez', 'pack.json'), '{}');
    const code = "const w=require('./vm-wizard-model'),c=require('./vm-project-create'),p=require('./vm-wizard-panel');console.log('R '+JSON.stringify({b:w.basePaths(),ch:w.domainChoices(null),dm:w.domainModules('ZZ').modules.length,st:c.packStatus('tobeFe','fez').exists,po:p.pathsOf()}))";
    const r = cp.spawnSync(process.execPath, ['-e', code], { cwd: inst, encoding: 'utf8', windowsHide: true, timeout: 60000, env: Object.assign({}, process.env, { VIBE_PROJECT: prj }) });
    const line = String(r.stdout).split(/\r?\n/).find(l => l.startsWith('R ')); const j = line ? JSON.parse(line.slice(2)) : null;
    const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
    chk('저장소 밖 사본: 루트, 팩 폴더 = 프로젝트 루트 기준', !!j && same(j.b.root, prj) && same(j.b.packsDir, pk), line || String(r.stderr).slice(0, 300));
    chk('저장소 밖 사본: 업무 분야 팩 zz, 모듈 1, 팩 상태 fez 있음', !!j && j.ch.some(x => x.pack === 'zz') && j.dm === 1 && j.st === true);
    chk('저장소 밖 사본: 마법사 패널 경로 = 프로젝트 루트 기준', !!j && same(j.po.packsDir, pk) && same(j.po.cwd, prj) && same(j.po.approvalLog, path.join(prj, '.vibe', 'skill_approvals.jsonl')));
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } }
}

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
