'use strict';
// PowerBuilder 팩 판 지원 시험(개선안 20261204230925_SELF)
// 근거: Doc/VM_MULTI_PROJECT_PLAN_20261202.md:502 'srd 형식 5, 8, 10.5 와 2025 에서 저장한 형식'
//       Doc/vm_multi_project/p0/pb_gap.md:35~38 2025 형식 표본 0개, release 값 미확인
// 표본: fixtures/manifest.json
//  - real/  실표본 3판(5, 8, 10.5). SAMWON_PartnerERP asis_source 원본 사본
//  - synth/ 합성 표본(2025 판 가정값 release 25, 잘린 파일). 합성 표본은 manifest kind=synth 로만 둠
// 사용: node selftest.js        마지막 줄 ALL PASS 또는 SOME FAIL, 종료 코드 0 또는 1
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { parseSrd } = require('./parser/srd');

const FIX = path.join(__dirname, 'fixtures');
const results = [];
const check = (id, ok, detail) => { results.push({ id, ok: !!ok, detail: String(detail) }); };
const sha1 = buf => crypto.createHash('sha1').update(buf).digest('hex');

let manifest = null;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(FIX, 'manifest.json'), 'utf8'));
} catch (e) {
  check('M0 manifest.json 읽기', false, e.message);
}

const parsed = {};
if (manifest) {
  const list = manifest.fixtures || [];
  check('M0 manifest.json 읽기', list.length === 5, `표본 ${list.length}개(기대 5)`);

  // 목록에 없는 표본 파일 없음
  const onDisk = [];
  for (const sub of ['real', 'synth']) {
    const dir = path.join(FIX, sub);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (f.toLowerCase().endsWith('.srd')) onDisk.push(`${sub}/${f}`);
  }
  const listed = new Set(list.map(x => x.file));
  const unlisted = onDisk.filter(f => !listed.has(f));
  check('M1 목록 밖 표본 없음', unlisted.length === 0, unlisted.length ? unlisted.join(', ') : `폴더 표본 ${onDisk.length}개 전부 목록에 있음`);

  for (const fx of list) {
    const full = path.join(FIX, fx.file);
    if (!fs.existsSync(full)) { check(`M2 ${fx.file} 있음`, false, '파일 없음'); continue; }
    const buf = fs.readFileSync(full);
    const h = sha1(buf);
    check(`M2 ${fx.file} 크기·해시`, buf.length === fx.bytes && h === fx.sha1, `bytes=${buf.length}/${fx.bytes} sha1=${h.slice(0, 12)}/${String(fx.sha1).slice(0, 12)}`);
    // 합성 표본 표시: 폴더와 kind 가 같아야 함
    const folder = fx.file.split('/')[0];
    const kindOk = (fx.kind === 'real' && folder === 'real') || (fx.kind === 'synth' && folder === 'synth' && !!fx.note);
    check(`M3 ${fx.file} 표본 구분`, kindOk, `kind=${fx.kind} folder=${folder}${fx.kind === 'synth' ? ' note=' + (fx.note ? '있음' : '없음') : ''}`);
    // 실표본은 원본과 같은지(원본 폴더가 없는 PC 는 기록만)
    if (fx.kind === 'real' && fx.source) {
      if (fs.existsSync(fx.source)) {
        const hs = sha1(fs.readFileSync(fx.source));
        check(`M4 ${fx.file} 원본 일치`, hs === h, `원본 sha1=${hs.slice(0, 12)}`);
      } else {
        console.log(`NOTE M4 ${fx.file} 원본 폴더 없음, 원본 비교 생략: ${fx.source}`);
      }
    }
    parsed[fx.file] = parseSrd(path.basename(fx.file, '.srd').toLowerCase(), buf.toString('utf8'));
  }

  const col = (dw, n) => (dw && dw.columns.find(x => x.name === n)) || {};
  const bands = dw => dw.bands.map(b => b.band).join(',');

  // 판 5
  let d = parsed['real/d_dw2xls_object_sort.srd'];
  if (d) {
    const c = col(d, 'index');
    check('R5 판 5 실표본', d.release === '5' && d.releaseKnown && d.releaseLine === 1 && d.style === 'freeform'
      && d.columns.length === 2 && c.type === 'long' && c.line === 6 && d.source === 'external' && d.sqlKind === '없음'
      && bands(d) === 'summary,footer,detail' && d.warnings.length === 0,
      `release=${d.release} known=${d.releaseKnown} style=${d.style} columns=${d.columns.length} source=${d.source} bands=${bands(d)} warnings=${d.warnings.length}`);
  } else check('R5 판 5 실표본', false, '해석 결과 없음');

  // 판 8
  d = parsed['real/dw_hr_master_050.srd'];
  if (d) {
    const c = col(d, 'company_code');
    const cm = d.computes.find(x => x.line === 58) || {};
    check('R8 판 8 실표본', d.release === '8' && d.releaseKnown && d.releaseLine === 1
      && c.key && c.dbname === 'HR_M_MASTER_AMT.COMPANY_CODE' && c.line === 7
      && d.retrieve && d.retrieve.line === 20 && d.sqlKind === 'SQL'
      && d.updateTableRaw === 'HR_M_MASTER_AMT' && d.updatewhere === '0' && d.args.length === 3
      && cm.name === 'c_seq' && d.warnings.length === 0,
      `release=${d.release} key=${c.key} retrieve=${d.retrieve && d.retrieve.line} update=${d.updateTableRaw}/${d.updatewhere} args=${d.args.length} compute58=${cm.name} warnings=${d.warnings.length}`);
  } else check('R8 판 8 실표본', false, '해석 결과 없음');

  // 판 10.5
  d = parsed['real/dw_cm_check_list_010.srd'];
  if (d) {
    const c = col(d, 'check_seq');
    const cp = d.condProps.find(x => x.line === 136 && x.control === 'issue_note' && x.prop === 'color') || {};
    check('R10.5 판 10.5 실표본', d.release === '10.5' && d.releaseKnown && d.releaseLine === 1
      && c.type === 'long' && c.key && c.line === 7 && d.tableComplete
      && d.updateTableRaw === 'day_check_list' && d.updatewhere === '1' && d.updateLine === 63
      && cp.expression === "if(imp_check = '1', rgb(255,0,0),rgb(0,0,0))" && d.warnings.length === 0,
      `release=${d.release} check_seq=${c.type}/${c.line} table=${d.tableComplete} update=${d.updateTableRaw}/${d.updateLine} cond136=${cp.expression ? '있음' : '없음'} warnings=${d.warnings.length}`);
  } else check('R10.5 판 10.5 실표본', false, '해석 결과 없음');

  // 판 2025(합성, release 값 가정)
  d = parsed['synth/d_synth_release_2025.srd'];
  const fx25 = list.find(x => x.file === 'synth/d_synth_release_2025.srd') || {};
  if (d) {
    const names = d.columns.map(x => x.name).join(',');
    check('R2025 판 2025 합성 표본', fx25.kind === 'synth' && fx25.releaseConfirmed === false
      && d.release === fx25.releaseInFile && d.releaseKnown === false && d.warnings.some(w => w.includes(`release ${fx25.releaseInFile}`))
      && d.style === 'grid' && names === 'company_code,company_name,credit_amt,use_yn'
      && d.retrieve && d.sqlKind === 'SQL' && d.updateTable === 'CM_M_COMPANY' && d.updatewhere === '1'
      && d.args.length === 1 && d.args[0].name === 'as_company_code'
      && d.condProps.length === 2 && d.computes.length === 1 && d.computes[0].expression === 'sum(credit_amt for all)'
      && bands(d) === 'header,summary,footer,detail' && d.tableComplete,
      `releaseConfirmed=${fx25.releaseConfirmed} release=${d.release} known=${d.releaseKnown} style=${d.style} columns=${names} update=${d.updateTable} args=${d.args.length} cond=${d.condProps.length} computes=${d.computes.length} bands=${bands(d)}`);
  } else check('R2025 판 2025 합성 표본', false, '해석 결과 없음');

  // 잘린 파일(합성)
  d = parsed['synth/truncated_dw_cm_check_list_010.srd'];
  if (d) {
    check('T 잘린 파일 합성 표본', d.release === '10.5' && d.tableComplete === false && d.tableLine === 7
      && d.columns.length === 23 && d.warnings.some(w => w.includes('잘린 파일')) && d.updateTableRaw === '',
      `release=${d.release} tableComplete=${d.tableComplete} columns=${d.columns.length} warnings=${d.warnings.join(' | ')}`);
  } else check('T 잘린 파일 합성 표본', false, '해석 결과 없음');
}

for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} :: ${r.detail}`);
const fail = results.filter(r => !r.ok).length;
console.log(`selftest ${results.length - fail}/${results.length} PASS, FAIL ${fail}`);
console.log(fail ? 'SOME FAIL' : 'ALL PASS');
process.exitCode = fail ? 1 : 0;
