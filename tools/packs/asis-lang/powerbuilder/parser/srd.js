'use strict';
// DataWindow(.srd) 해석기: 판, 컬럼, 밴드, 조건식 속성, 계산 열, retrieve, arguments, update, updatewhere 추출
// 원본: SAMWON_PartnerERP/scripts/pb-analysis/lib/srd.js (samwon_tool_review.md 6절 '흡수')
// 흡수 때 바꾼 점
//  - 속성값 "기본값<TAB>표현식" 의 표현식을 버리지 않고 condProps 로 기록(원본 13행 baseValue 는 버렸음)
//  - 밴드 목록, release 판, 요소, 속성 줄 번호 출력
//  - 저장 방식 updatewhere, updatekeyinplace 출력
//  - 이름 정규식 [\p{L}\p{N}_] + u 플래그
//  - 참조 테이블 추출(원본 sql.js extractTables)은 이 파일 범위 밖. sql 원문만 돌려줌
// 사용: node srd.js <파일.srd>          → JSON 출력
//       node srd.js --selftest [--src <asis_source 폴더>]
const fs = require('fs');
const path = require('path');
const { parseElements, parseProps, propsToObject } = require('./dwsyntax');

const PROCESSING = { 0: 'freeform', 1: 'grid', 2: 'label', 3: 'graph', 4: 'crosstab', 5: 'composite', 7: 'richtext', 8: 'treeview' };
const CONTROL_TYPES = new Set(['text', 'column', 'compute', 'button', 'report']);
const BAND_TYPES = new Set(['header', 'summary', 'footer', 'detail']);
const NAME = '[\\p{L}\\p{N}_]';

const num = v => {
  const n = parseInt(String(v).split('\t')[0], 10);
  return Number.isNaN(n) ? 0 : n;
};
// 속성값이 "기본값<TAB>표현식" 형태일 때 기본값
const baseValue = v => (v === undefined || v === true ? '' : String(v).split('\t')[0]);
// 탭 뒤 표현식. 없으면 ''
const exprValue = v => {
  if (v === undefined || v === true) return '';
  const s = String(v);
  const t = s.indexOf('\t');
  return t < 0 ? '' : s.slice(t + 1);
};
const cleanText = v => baseValue(v).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

function editStyle(p) {
  let style = 'text';
  for (const k of Object.keys(p)) {
    if (k.startsWith('dddw.')) return 'dddw';
    if (k.startsWith('ddlb.')) style = 'dropdown';
    else if (k.startsWith('checkbox.')) style = 'checkbox';
    else if (k.startsWith('radiobuttons.')) style = 'radio';
    else if (k.startsWith('editmask.')) style = 'mask';
  }
  return style;
}

const SP_RE = new RegExp(`(?:^|\\s)(?:exec(?:ute)?|procedure\\s+for)\\s+((?:${NAME}|[.\\[\\]"])+)`, 'iu');
function spName(sql) {
  const m = SP_RE.exec(String(sql));
  return m ? m[1].replace(/[\[\]"]/g, '') : '';
}

const ARG_RE = new RegExp(`\\(\\s*"([^"]+)"\\s*,\\s*(${NAME}+(?:\\s*\\[\\s*\\])?)\\s*\\)`, 'gu');

function parseSrd(name, text, opts = {}) {
  const parsed = parseElements(text);
  const { release, releaseKnown, releaseLine, elements, lineOf, warnings } = parsed;
  const dw = {
    name, release, releaseKnown, releaseLine,
    truncated: !!opts.truncated,
    style: '', processing: '', headerLine: 0, headerProps: 0,
    tableComplete: false, tableLine: 0,
    bands: [], columns: [], computes: [], buttons: [], reports: [], dddws: [],
    condProps: [],
    retrieve: null, procedure: null,
    args: [], argsLine: 0,
    sql: '', sqlKind: '없음', sp: '', source: '',
    updateTable: '', updateTableRaw: '', updateLine: 0,
    updatewhere: '', updatekeyinplace: '',
    warnings: warnings.slice(),
  };

  const texts = [];
  const columnControls = [];

  // 탭 뒤 표현식이 있는 속성을 조건식 속성으로 기록
  const collectCond = (el, pairs, ctlName) => {
    for (const [k, v, kind, at] of pairs) {
      if (kind !== 'string' || String(v).indexOf('\t') < 0) continue;
      if (el.type === 'column' && k === 'values') continue; // 코드값 목록(표시값<TAB>코드)은 식 아님
      if (el.type === 'sparse' && k === 'names') continue;  // 반복값 숨김 열 목록(열<TAB>열)은 식 아님(srd 32개)
      dw.condProps.push({
        element: el.type, control: ctlName, prop: k,
        base: baseValue(v), expression: exprValue(v), line: lineOf(at),
      });
    }
  };

  for (const el of elements) {
    if (el.type === 'datawindow') {
      const pairs = parseProps(el.body, el.bodyOffset);
      const p = propsToObject(pairs);
      dw.processing = p.processing === undefined ? '' : String(p.processing);
      dw.style = PROCESSING[p.processing] || dw.processing;
      dw.headerLine = el.line;
      dw.headerProps = pairs.length;
      collectCond(el, pairs, 'datawindow');
      continue;
    }
    if (BAND_TYPES.has(el.type) || el.type === 'group') {
      const pairs = parseProps(el.body, el.bodyOffset);
      const p = propsToObject(pairs);
      if (el.type === 'group') {
        const lv = String(p.level || '');
        dw.bands.push({ band: `header.${lv}`, height: num(p['header.height']), line: el.line, by: String(p.by || '') });
        dw.bands.push({ band: `trailer.${lv}`, height: num(p['trailer.height']), line: el.line, by: String(p.by || '') });
      } else {
        dw.bands.push({ band: el.type, height: num(p.height), line: el.line });
      }
      collectCond(el, pairs, el.type);
      continue;
    }
    if (el.type === 'table') {
      dw.tableComplete = el.closed;
      dw.tableLine = el.line;
      for (const pr of parseProps(el.body, el.bodyOffset)) {
        const [k, v, kind, at] = pr;
        if (k === 'column' && kind === 'group') {
          const c = propsToObject(parseProps(v, pr.valueOffset));
          dw.columns.push({
            name: String(c.name || '').toLowerCase(),
            type: c.type || '',
            dbname: c.dbname || '',
            update: c.update === 'yes',
            updatewhereclause: c.updatewhereclause === 'yes',
            key: c.key === 'yes',
            initial: c.initial === undefined ? '' : String(c.initial),
            values: c.values === undefined ? '' : String(c.values),
            line: lineOf(at),
          });
        } else if (k === 'retrieve') {
          dw.retrieve = { sql: String(v), line: lineOf(at) };
          dw.sql = String(v);
        } else if (k === 'procedure') {
          dw.procedure = { sql: String(v), line: lineOf(at) };
          dw.sql = String(v);
          dw.sp = spName(v);
          dw.sqlKind = 'SP';
        } else if (k === 'update') {
          dw.updateTableRaw = String(v);
          dw.updateTable = String(v).replace(/^dbo\./i, '').toUpperCase();
          dw.updateLine = lineOf(at);
        } else if (k === 'updatewhere') {
          dw.updatewhere = String(v);
        } else if (k === 'updatekeyinplace') {
          dw.updatekeyinplace = String(v);
        } else if (k === 'arguments') {
          dw.argsLine = lineOf(at);
          ARG_RE.lastIndex = 0;
          for (const a of String(v).matchAll(ARG_RE)) dw.args.push({ name: a[1], type: a[2].replace(/\s+/g, '') });
        }
      }
      continue;
    }
    if (!CONTROL_TYPES.has(el.type)) {
      // rectangle, line, bitmap 등도 조건식 속성은 기록
      const pairs = parseProps(el.body, el.bodyOffset);
      collectCond(el, pairs, String(propsToObject(pairs).name || '').toLowerCase());
      continue;
    }
    const pairs = parseProps(el.body, el.bodyOffset);
    const p = propsToObject(pairs);
    const base = {
      name: String(p.name || '').toLowerCase(),
      band: String(p.band || ''),
      x: num(p.x), y: num(p.y), width: num(p.width),
      visible: baseValue(p.visible) !== '0',
      line: el.line,
    };
    collectCond(el, pairs, base.name);
    if (el.type === 'text') {
      texts.push({ ...base, text: cleanText(p.text) });
    } else if (el.type === 'column') {
      const style = editStyle(p);
      const ctl = {
        ...base, id: num(p.id), style,
        tabsequence: num(p.tabsequence),
        format: baseValue(p.format),
        alignment: baseValue(p.alignment),
        protect: baseValue(p.protect) === '1',
        displayonly: p['edit.displayonly'] === 'yes',
        dddw: style === 'dddw'
          ? { name: String(p['dddw.name'] || '').toLowerCase(), data: p['dddw.datacolumn'] || '', display: p['dddw.displaycolumn'] || '', line: el.line }
          : null,
        mask: p['editmask.mask'] === undefined ? '' : String(p['editmask.mask']),
      };
      if (ctl.dddw && ctl.dddw.name && !dw.dddws.includes(ctl.dddw.name)) dw.dddws.push(ctl.dddw.name);
      columnControls.push(ctl);
    } else if (el.type === 'compute') {
      // 계산 열 식은 전체 원문(탭 포함 시 앞부분이 식임)
      dw.computes.push({ ...base, expression: baseValue(p.expression), format: baseValue(p.format), alignment: baseValue(p.alignment) });
    } else if (el.type === 'button') {
      dw.buttons.push({ ...base, text: cleanText(p.text) });
    } else if (el.type === 'report') {
      const d = String(p.dataobject || '').toLowerCase();
      if (d) dw.reports.push(d);
    }
  }

  if (dw.sqlKind !== 'SP' && dw.sql) {
    const sp = /^\s*exec(?:ute)?\s/i.test(dw.sql) ? spName(dw.sql) : '';
    if (sp) { dw.sp = sp; dw.sqlKind = 'SP'; }
    else dw.sqlKind = /PBSELECT\s*\(/i.test(dw.sql) ? 'PBSELECT' : 'SQL';
  }
  // 데이터 원천: retrieve/procedure 없으면 외부 데이터
  dw.source = dw.retrieve ? 'retrieve' : dw.procedure ? 'procedure' : (dw.columns.length ? 'external' : '');

  // 라벨: 1) 컬럼명_t 텍스트  2) grid 는 헤더 밴드에서 x 가 겹치는 텍스트  3) freeform 은 같은 줄 왼쪽 텍스트
  const textByName = new Map(texts.filter(t => t.text).map(t => [t.name, t]));
  const labelOf = ctl => {
    const direct = textByName.get(ctl.name + '_t');
    if (direct) return direct.text;
    const cands = texts.filter(t => t.text && t.visible && !/^[~∼〜\-–:\/().\s]+$/.test(t.text));
    if (dw.style !== 'freeform') {
      let best = null, bestGap = Infinity;
      for (const t of cands) {
        if (!t.band.startsWith('header')) continue;
        const overlap = Math.min(t.x + t.width, ctl.x + ctl.width) - Math.max(t.x, ctl.x);
        if (overlap <= 0) continue;
        const gap = Math.abs(t.x - ctl.x);
        if (gap < bestGap) { best = t; bestGap = gap; }
      }
      return best ? best.text : '';
    }
    let best = null;
    for (const t of cands) {
      if (t.band !== ctl.band || Math.abs(t.y - ctl.y) > 24 || t.x >= ctl.x) continue;
      if (!best || t.x > best.x) best = t;
    }
    return best ? best.text : '';
  };

  dw.columns.forEach((col, idx) => {
    const ctls = columnControls.filter(c => c.id === idx + 1);
    const ctl = ctls.find(c => c.visible) || ctls[0] || null;
    col.shown = !!(ctl && ctl.visible);
    col.label = ctl ? labelOf(ctl) : '';
    col.style = ctl ? ctl.style : '';
    col.readonly = ctl ? (ctl.tabsequence === 0 || ctl.protect || ctl.displayonly) : false;
    col.format = ctl ? ctl.format : '';
    col.alignment = ctl ? ctl.alignment : '';
    col.mask = ctl ? ctl.mask : '';
    col.dddw = ctl && ctl.dddw ? ctl.dddw : null;
    col.band = ctl ? ctl.band : '';
    col.x = ctl ? ctl.x : 0;
    col.y = ctl ? ctl.y : 0;
    col.width = ctl ? ctl.width : 0;
    col.controlLine = ctl ? ctl.line : 0;
  });
  for (const c of dw.computes) c.label = labelOf(c);

  // 화면 표시 순서: grid 는 x, freeform 은 y → x
  const shown = [
    ...dw.columns.filter(c => c.shown),
    ...dw.computes.filter(c => c.visible && c.band === 'detail'),
  ];
  shown.sort(dw.style === 'freeform' ? (a, b) => a.y - b.y || a.x - b.x : (a, b) => a.x - b.x || a.y - b.y);
  shown.forEach((c, i) => { c.order = i + 1; });

  return dw;
}

function parseSrdFile(file, opts) {
  return parseSrd(path.basename(file, path.extname(file)).toLowerCase(), fs.readFileSync(file, 'utf8'), opts);
}

// ---------------- selftest ----------------
// 1) 합성 원문: 모르는 판 기록, 한글 이름, 조건식 속성, 계산 열, 잘린 요소
// 2) 표본 3개(pb_gap.md 3.1~3.3): 인용 줄 원문이 소스 줄에 있는지, 추출 값과 줄 번호가 인용과 같은지
function selftest(argv) {
  const results = [];
  const check = (id, ok, detail) => { results.push({ id, ok: !!ok, detail }); };

  const synth = 'release 12.6;\ndatawindow(processing=1 )\nheader(height=80 )\ndetail(height=60 color="0~tif(a=1,255,0)" )\n'
    + 'table(column=(type=char(10) update=yes key=yes name=거래처코드 dbname="T_고객.거래처코드" )\n'
    + ' procedure="1 execute dbo.SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만;1 @a = :as_a" update="dbo.T_고객" updatewhere=2 updatekeyinplace=yes arguments=(("as_a", string),("al_n", number[])) )\n'
    + 'compute(band=detail expression="sum(거래처코드 for all)" name=합계 visible="1~tif(x=1,0,1)" )\n'
    + 'column(band=detail id=1 name=거래처코드 visible="1" ';
  const s = parseSrd('synth', synth);
  check('S1 모르는 판 기록', s.release === '12.6' && s.releaseKnown === false && s.warnings.some(w => w.includes('12.6')), `release=${s.release} known=${s.releaseKnown}`);
  check('S2 한글 컬럼 이름', s.columns.length === 1 && s.columns[0].name === '거래처코드' && s.columns[0].dbname === 'T_고객.거래처코드', JSON.stringify(s.columns.map(c => c.name)));
  check('S3 한글 SP 이름', s.sp === 'dbo.SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만', s.sp);
  check('S4 update/updatewhere', s.updateTable === 'T_고객' && s.updatewhere === '2' && s.updatekeyinplace === 'yes', `${s.updateTable} ${s.updatewhere} ${s.updatekeyinplace}`);
  check('S5 arguments', s.args.length === 2 && s.args[1].name === 'al_n' && s.args[1].type === 'number[]', JSON.stringify(s.args));
  check('S6 조건식 속성(밴드, 계산 열)', s.condProps.length === 2 && s.condProps[0].expression === 'if(a=1,255,0)' && s.condProps[1].control === '합계', JSON.stringify(s.condProps));
  check('S7 계산 열', s.computes.length === 1 && s.computes[0].expression === 'sum(거래처코드 for all)' && s.computes[0].name === '합계', JSON.stringify(s.computes.map(c => c.expression)));
  check('S8 잘린 요소 경고', s.warnings.some(w => w.includes('잘린 파일')), s.warnings.join(' | '));
  check('S9 밴드', s.bands.map(b => b.band).join(',') === 'header,detail', s.bands.map(b => b.band).join(','));

  // 표본
  const si = argv.indexOf('--src');
  const src = si >= 0 ? argv[si + 1] : 'C:/Projects/SAMWON_PartnerERP/asis_source';
  const repo = path.resolve(__dirname, '..', '..', '..', '..', '..');
  const gapFile = path.join(repo, 'Doc', 'vm_multi_project', 'p0', 'pb_gap.md');
  let blocked = '';
  if (!fs.existsSync(src)) blocked = `표본 폴더 없음: ${src}`;
  else if (!fs.existsSync(gapFile)) blocked = `pb_gap.md 없음: ${gapFile}`;
  if (!blocked) {
    // pb_gap.md 3.1~3.3 인용 줄 읽기
    const gap = fs.readFileSync(gapFile, 'utf8').split(/\r?\n/);
    const cites = [];
    let inSec = false;
    for (const ln of gap) {
      if (/^### 3\.[123] /.test(ln)) { inSec = true; continue; }
      if (/^### /.test(ln) || /^## /.test(ln)) inSec = false;
      if (!inSec) continue;
      const m = /^\| ([\w.]+\.srd):(\d+) \| `` (.*) `` \|/.exec(ln);
      if (m) cites.push({ file: m[1], line: Number(m[2]), quote: m[3] });
    }
    check('G0 인용 줄 수', cites.length === 13, `인용 ${cites.length}건(3.1 4, 3.2 6, 3.3 3)`);
    const dws = {};
    const lines = {};
    for (const f of ['dw_cm_check_list_010.srd', 'dw_hr_master_050.srd', 'd_dw2xls_object_sort.srd']) {
      const full = path.join(src, f);
      dws[f] = parseSrdFile(full);
      lines[f] = fs.readFileSync(full, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
    }
    for (const c of cites) {
      const srcLine = (lines[c.file] || [])[c.line - 1] || '';
      check(`Q ${c.file}:${c.line} 원문 포함`, srcLine.includes(c.quote), c.quote.slice(0, 60));
    }
    const col = (dw, n) => dw.columns.find(x => x.name === n) || {};
    // 3.1 dw_cm_check_list_010 (10.5)
    let d = dws['dw_cm_check_list_010.srd'];
    check('V3.1:1 release', d.release === '10.5' && d.releaseKnown && d.releaseLine === 1, `release=${d.release} line=${d.releaseLine}`);
    let c = col(d, 'check_seq');
    check('V3.1:7 컬럼 check_seq', c.type === 'long' && c.update && c.updatewhereclause && c.key && c.dbname === 'day_check_list.check_seq' && c.line === 7, `type=${c.type} update=${c.update} uwc=${c.updatewhereclause} key=${c.key} dbname=${c.dbname} line=${c.line}`);
    check('V3.1:63 update/updatewhere', d.updateTableRaw === 'day_check_list' && d.updatewhere === '1' && d.updatekeyinplace === 'no' && d.updateLine === 63, `update=${d.updateTableRaw} updatewhere=${d.updatewhere} keyinplace=${d.updatekeyinplace} line=${d.updateLine}`);
    const cp = d.condProps.find(x => x.line === 136 && x.control === 'issue_note' && x.prop === 'color') || {};
    check('V3.1:136 조건식 속성', cp.base === '33554432' && cp.expression === "if(imp_check = '1', rgb(255,0,0),rgb(0,0,0))", `issue_note.color base=${cp.base} expr=${cp.expression}`);
    // 3.2 dw_hr_master_050 (8)
    d = dws['dw_hr_master_050.srd'];
    check('V3.2:1 release', d.release === '8' && d.releaseKnown && d.releaseLine === 1, `release=${d.release} line=${d.releaseLine}`);
    c = col(d, 'company_code');
    check('V3.2:7 컬럼 company_code', c.update && c.updatewhereclause && c.key && c.dbname === 'HR_M_MASTER_AMT.COMPANY_CODE' && c.line === 7, `update=${c.update} key=${c.key} dbname=${c.dbname} line=${c.line}`);
    check('V3.2:20 retrieve', !!d.retrieve && d.retrieve.line === 20 && d.retrieve.sql.startsWith('SELECT A.COMPANY_CODE,') && d.sqlKind === 'SQL', `line=${d.retrieve && d.retrieve.line} kind=${d.sqlKind} head=${d.retrieve && d.retrieve.sql.slice(0, 22)}`);
    check('V3.2:38 update/updatewhere/arguments', d.updateTableRaw === 'HR_M_MASTER_AMT' && d.updatewhere === '0' && d.updatekeyinplace === 'no' && d.updateLine === 38 && d.argsLine === 38
      && d.args.length === 3 && d.args[0].name === 'as_company_code' && d.args[0].type === 'string', `update=${d.updateTableRaw} updatewhere=${d.updatewhere} args=${d.args.map(a => a.name + ':' + a.type).join(',')} line=${d.updateLine}/${d.argsLine}`);
    const cm = d.computes.find(x => x.line === 58) || {};
    check('V3.2:58 계산 열', cm.name === 'c_seq' && cm.expression === 'cumulativeSum( if ( getrow() = 1 or  detail_code <>  detail_code [-1] , 1 , 0 ) for all )', `name=${cm.name} expr=${cm.expression}`);
    c = col(d, 'update_user_id');
    check('V3.2:60 DDDW', c.dddw && c.dddw.name === 'dddw_cm_user_namecode' && c.dddw.display === 'user_name' && c.dddw.data === 'company_user_id' && c.controlLine === 60, `dddw=${JSON.stringify(c.dddw)} line=${c.controlLine}`);
    // 3.3 d_dw2xls_object_sort (5)
    d = dws['d_dw2xls_object_sort.srd'];
    check('V3.3:1 release', d.release === '5' && d.releaseKnown && d.releaseLine === 1, `release=${d.release} line=${d.releaseLine}`);
    check('V3.3:2 머리 속성', d.headerLine === 2 && d.headerProps === 1 && d.processing === '0' && d.style === 'freeform', `line=${d.headerLine} props=${d.headerProps} processing=${d.processing} style=${d.style}`);
    c = col(d, 'index');
    check('V3.3:6 컬럼 index, 외부 데이터', c.type === 'long' && c.updatewhereclause && c.dbname === 'index' && c.line === 6 && d.source === 'external' && !d.retrieve && d.sqlKind === '없음' && d.columns.length === 2,
      `type=${c.type} dbname=${c.dbname} line=${c.line} source=${d.source} sqlKind=${d.sqlKind} columns=${d.columns.length}`);
    check('V3.3 밴드', d.bands.map(b => b.band).join(',') === 'summary,footer,detail', d.bands.map(b => b.band).join(','));
  }

  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.id} :: ${r.detail}`);
  const fail = results.filter(r => !r.ok).length;
  if (blocked) console.log(`BLOCKED 표본 시험: ${blocked}`);
  console.log(`selftest ${results.length - fail}/${results.length} PASS, FAIL ${fail}${blocked ? ', 표본 BLOCKED' : ''}`);
  return fail ? 1 : (blocked ? 2 : 0);
}

module.exports = { parseSrd, parseSrdFile, baseValue, exprValue, spName };

if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest(argv));
  if (!argv[0]) { console.error('사용: node srd.js <파일.srd> | --selftest [--src <폴더>]'); process.exit(64); }
  process.stdout.write(JSON.stringify(parseSrdFile(argv[0]), null, 1) + '\n');
}
