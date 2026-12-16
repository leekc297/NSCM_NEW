// t_vibe_merge.js : 계층 파일 합치기 도구 vibe-merge.js 시험 (VM 멀티 프로젝트 P3, 개선안 20261202204454_SELF, 2026-12-02)
//   사용: node test/t_vibe_merge.js [VibeManager 폴더]
//   형식 정본 = Doc/vm_multi_project/p3/inherit_format.md. 실제 저장소 파일은 읽지 않고 합성 표본만 씀(파일 쓰기 없음)
//   사례
//     M1 CRLF 원문 rows 분리 → 합치기 바이트 같음
//     M2 LF 원문 rows 분리 → 합치기 바이트 같음
//     M3 BOM 있음, 없음 각각 왕복 + text 모드 BOM 붙임
//     M4 끝 줄바꿈 없음 원문 왕복 + final_newline 값으로 끝 줄바꿈 넣고 빼기
//     M5 원문 '{{' 가 BASE-TPL 행, text 모드에 있을 때 이스케이프 뒤 원문 복원
//     M6 계층·배열 순서를 섞어 넣어도 ord 순으로 행 순서 복원
//     M7 값 빠짐 = MISSING_VALUE 오류(rows BASE-TPL 행, text 모드)
//     M8 모르는 변수 = UNKNOWN_NAME 오류(변수 사전 지정 때), 사전 없으면 값 빠짐 오류
//     M9 같은 이름: P3 는 덮어쓰지 않고 멈춤(inherit_format.md 17줄). 같은 행 키 = DUP_KEY, 문구는 읽는 순서 BASE → PROJECT. 같은 file 두 항목 = MANIFEST
//     M11 신규 프로젝트(greenfield, generative) 요구 원장 판 적용, 전환은 바이트 같음, 초안 표시, 대상 아님 행 빼기, 색인 CSV 읽기
//     M10 vibe-merge.js --selftest 22건 표본(S1~S22, 개선안 20261202212523_SELF): lb, RESERVED, EOL_MIXED, DUP_ORD, FRAME_COUNT, LAYER, SEP_MIXED, whole, sha256 대조, detectFormat
'use strict';
const path = require('path');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let vm;
try { vm = require(path.join(VM, 'vibe-merge.js')); } catch (e) { console.log('LOAD_FAIL vibe-merge.js ' + e.message); process.exit(1); }
const { merge, mergeAll, splitRows, renderText, escapeText, detectFormat, MergeError } = vm;

const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);
const VALS = { values: { feRoot: 'nscm-fe', 'screen.ref': 'DMF0004' } };
const NAMES = ['feRoot', 'screen.ref'];

function errCode(fn) {
  try { fn(); return null; } catch (e) { return e instanceof MergeError ? e.code : 'NOT_MERGE_ERROR:' + e.message; }
}
function errMsg(fn) { try { fn(); return ''; } catch (e) { return String(e.message); } }

// 원문 글자에서 행 범위 만들기: 줄 단위, 첫 줄(머리)은 틀로 둠
function lineRanges(text, nl, layerOf) {
  const out = [];
  let pos = text.indexOf(nl) + nl.length; // 머리 줄 다음
  let n = 0;
  while (pos < text.length) {
    let end = text.indexOf(nl, pos);
    if (end < 0) end = text.length;
    if (end > pos) { n++; out.push({ key: 'R' + n, layer: layerOf(n), start: pos, end }); }
    pos = end + nl.length;
  }
  return out;
}
function roundTrip(orig, nl, layerOf, values) {
  const text = orig.toString('utf8').replace(/^﻿/, '');
  const sp = splitRows(orig, lineRanges(text, nl, layerOf));
  const entry = { file: 'x.csv', mode: 'rows', frame: sp.frame, layers: sp.layers, ...sp.format };
  return { sp, entry, out: merge(entry, values || VALS) };
}
const lay3 = n => (n % 3 === 1 ? 'BASE' : n % 3 === 2 ? 'PROJECT' : 'PACK');

// ── M1 CRLF ──
{
  const orig = Buffer.from('id,v\r\nR1,a\r\nR2,b\r\nR3,c\r\n', 'utf8');
  const { sp, out } = roundTrip(orig, '\r\n', lay3);
  ok(sp.format.eol === 'CRLF', 'M1 CRLF 원문 eol = CRLF');
  ok(out.equals(orig), 'M1 CRLF 왕복 바이트 같음');
  ok(detectFormat(out).lf === 0, 'M1 합친 결과에 LF 단독 0개');
}

// ── M2 LF ──
{
  const orig = Buffer.from('id,v\nR1,a\nR2,b\nR3,c\n', 'utf8');
  const { sp, out } = roundTrip(orig, '\n', lay3);
  ok(sp.format.eol === 'LF', 'M2 LF 원문 eol = LF');
  ok(out.equals(orig), 'M2 LF 왕복 바이트 같음');
  ok(!out.includes(0x0D), 'M2 합친 결과에 CR 없음');
}

// ── M3 BOM ──
{
  const body = Buffer.from('id,v\r\nR1,가\r\nR2,나\r\n', 'utf8');
  const withBom = Buffer.concat([BOM, body]);
  const a = roundTrip(withBom, '\r\n', lay3);
  ok(a.sp.format.bom === true && a.out.equals(withBom), 'M3 BOM 있음 왕복 바이트 같음');
  const b = roundTrip(body, '\r\n', lay3);
  ok(b.sp.format.bom === false && b.out.equals(body), 'M3 BOM 없음 왕복 바이트 같음');
  ok(!b.out.subarray(0, 3).equals(BOM), 'M3 BOM 없음 원문에 BOM 안 붙음');
  const t = merge({ file: 't.md', mode: 'text', eol: 'LF', bom: true, final_newline: true, content: Buffer.concat([BOM, Buffer.from('a {{feRoot}}\n')]) }, VALS);
  ok(t.equals(Buffer.concat([BOM, Buffer.from('a nscm-fe\n')])), 'M3 text 기준 파일 BOM 1번만 붙음');
}

// ── M4 끝 줄바꿈 없음 ──
{
  const orig = Buffer.from('id,v\nR1,a\nR2,b', 'utf8');
  const { sp, entry, out } = roundTrip(orig, '\n', lay3);
  ok(sp.format.final_newline === false && out.equals(orig), 'M4 끝 줄바꿈 없음 왕복 바이트 같음');
  ok(merge({ ...entry, final_newline: true }, VALS).equals(Buffer.from('id,v\nR1,a\nR2,b\n')), 'M4 final_newline true = 끝 줄바꿈 1개 붙음');
  const crlf = merge({ file: 'c.txt', mode: 'text', eol: 'CRLF', bom: false, final_newline: false, content: 'x\r\ny\r\n' }, VALS);
  ok(crlf.equals(Buffer.from('x\r\ny')), 'M4 text final_newline false = 끝 CRLF 뺌');
}

// ── M5 원문 '{{' ──
{
  const orig = Buffer.from('id,v\nR1,{{feRoot}}\nR2,a {{{b}} c\nR3,}}d\n', 'utf8');
  const { sp, out } = roundTrip(orig, '\n', () => 'BASE-TPL');
  ok(sp.layers['BASE-TPL'][0].text === 'R1,{{lb}}feRoot}}', 'M5 원문 {{feRoot}} 는 {{lb}} 로 이스케이프(값으로 안 바뀜)');
  ok(out.equals(orig), 'M5 BASE-TPL 행 원문 {{ 왕복 바이트 같음');
  ok(renderText(escapeText('{{{{x}}}}'), {}) === '{{{{x}}}}', 'M5 {{{{ 연속 이스케이프 왕복');
  const t = merge({ file: 'p.md', mode: 'text', eol: 'LF', bom: false, final_newline: true, content: escapeText('use {{x}} ') + '{{feRoot}}\n' }, VALS);
  ok(t.toString('utf8') === 'use {{x}} nscm-fe\n', 'M5 text 원문 {{ 보존 + 자리표시 치환');
}

// ── M6 행 순서 복원 ──
{
  const orig = Buffer.from('h\nR1,a\nR2,b\nR3,c\nR4,d\nR5,e\n', 'utf8');
  const { sp, entry } = roundTrip(orig, '\n', n => ['PROJECT', 'BASE', 'PACK', 'BASE', 'PROJECT'][n - 1]);
  // 계층 객체 순서와 배열 안 행 순서를 뒤집어 넣음
  const shuffled = {};
  for (const k of Object.keys(sp.layers).reverse()) shuffled[k] = sp.layers[k].slice().reverse();
  const out = merge({ ...entry, layers: shuffled }, VALS);
  ok(out.equals(orig), 'M6 계층·행 순서 섞어도 ord 순 복원');
  ok(sp.layers.PROJECT.map(r => r.ord).join(',') === '10,50' && sp.layers.BASE.map(r => r.ord).join(',') === '20,40', 'M6 ord = 원문 순서 × 10');
  // 경로로 읽는 계층 파일(opts.read)도 같은 결과
  const files = { 'f.json': JSON.stringify(sp.frame) };
  const lays = {};
  for (const k of Object.keys(shuffled)) { files[k + '.json'] = JSON.stringify({ rows: shuffled[k] }); lays[k] = k + '.json'; }
  const out2 = merge({ ...entry, frame: 'f.json', layers: lays }, VALS, { read: p => files[p] });
  ok(out2.equals(orig), 'M6 계층 파일 경로 읽기 결과 같음');
}

// ── M7 값 빠짐 ──
{
  const entry = { file: 'm.csv', mode: 'rows', eol: 'LF', bom: false, final_newline: true, frame: { head: 'h\n', sep: '\n', tail: '\n' },
    layers: { BASE: [{ key: 'a', ord: 10, text: 'x' }], 'BASE-TPL': [{ key: 'b', ord: 20, text: '{{nope}}' }] } };
  ok(errCode(() => merge(entry, VALS)) === 'MISSING_VALUE', 'M7 rows BASE-TPL 행 값 빠짐 = MISSING_VALUE');
  ok(/행 b/.test(errMsg(() => merge(entry, VALS))), 'M7 오류 문구에 행 키 b');
  ok(errCode(() => merge({ file: 't', mode: 'text', eol: 'LF', bom: false, final_newline: false, content: 'a {{screen.none}}' }, VALS)) === 'MISSING_VALUE', 'M7 text 값 빠짐 = MISSING_VALUE');
  // BASE 행 안 {{ 는 치환 대상 아님(값 빠짐 오류 없음)
  const okEntry = { ...entry, layers: { BASE: [{ key: 'a', ord: 10, text: '{{nope}}' }] }, frame: { head: 'h\n', sep: '\n', tail: '\n' } };
  ok(merge(okEntry, VALS).toString() === 'h\n{{nope}}\n', 'M7 BASE 행 {{ 는 그대로(치환 안 함)');
}

// ── M8 모르는 변수 ──
{
  const t = { file: 't', mode: 'text', eol: 'LF', bom: false, final_newline: false, content: '{{feRoot}} {{zzz}}' };
  ok(errCode(() => merge(t, { values: { ...VALS.values, zzz: 'v' } }, { names: NAMES })) === 'UNKNOWN_NAME', 'M8 사전에 없는 변수(값 있어도) = UNKNOWN_NAME');
  ok(errCode(() => merge(t, VALS)) === 'MISSING_VALUE', 'M8 사전 없을 때 모르는 변수 = MISSING_VALUE');
  ok(errCode(() => renderText('{{1bad}}', VALS)) === 'BAD_PLACEHOLDER', 'M8 이름 형식 아님 = BAD_PLACEHOLDER');
  ok(merge({ ...t, content: '{{feRoot}}/{{screen.ref}}' }, VALS, { names: NAMES }).toString() === 'nscm-fe/DMF0004', 'M8 사전 안 변수 치환');
}

// ── M9 같은 이름 ──
{
  const base = { file: 'd.csv', mode: 'rows', eol: 'LF', bom: false, final_newline: true, frame: { head: '', sep: '\n', tail: '' } };
  // PROJECT 를 객체 앞에 둬도 읽는 순서는 BASE → PROJECT
  const dup = { ...base, layers: { PROJECT: [{ key: 'K', ord: 20, text: 'p' }], BASE: [{ key: 'K', ord: 10, text: 'b' }] } };
  ok(errCode(() => merge(dup, VALS)) === 'DUP_KEY', 'M9 같은 행 키 두 계층 = DUP_KEY(덮어쓰지 않음)');
  ok(/BASE, PROJECT/.test(errMsg(() => merge(dup, VALS))), 'M9 오류 문구 계층 순서 BASE, PROJECT');
  const dup2 = { ...base, layers: { PACK: [{ key: 'K', ord: 30, text: 'k' }], 'BASE-TPL': [{ key: 'K', ord: 10, text: 't' }] } };
  ok(/BASE-TPL, PACK/.test(errMsg(() => merge(dup2, VALS))), 'M9 오류 문구 계층 순서 BASE-TPL, PACK');
  const same = { ...base, layers: { BASE: [{ key: 'K', ord: 10, text: 'a' }, { key: 'K', ord: 20, text: 'b' }] } };
  ok(errCode(() => merge(same, VALS)) === 'DUP_KEY', 'M9 같은 계층 안 같은 키 = DUP_KEY');
  const w = { mode: 'whole', content: 'a' };
  ok(errCode(() => mergeAll({ files: [{ ...w, file: 'a.txt' }, { ...w, file: 'a.txt' }] }, VALS)) === 'MANIFEST', 'M9 같은 file 두 항목 = MANIFEST');
  // 값 파일: values 칸이 있으면 그 칸만 씀(겉 칸 같은 이름은 안 씀)
  ok(renderText('{{feRoot}}', { feRoot: 'outer', values: { feRoot: 'inner' } }) === 'inner', 'M9 값 파일 values 칸 우선');
}

// ── M10 vibe-merge.js --selftest 22건 표본(개선안 20261202212523_SELF, 2026-12-03) ──
{
  const sha256 = vm.sha256;
  const vals = { values: { feRoot: 'nscm-fe', 'screen.DMF0004': 'DMF0004' } };
  const throwsCode = (name, fn, code) => { const c = errCode(fn); ok(c === code, name + ' = ' + code + (c === code ? '' : ' (실제 ' + c + ')')); };

  // text: 값 치환, lb 이스케이프, 바꾼 값 다시 안 훑음
  ok(renderText('a {{feRoot}} b {{screen.DMF0004}}', vals) === 'a nscm-fe b DMF0004', 'M10 S1 text 치환');
  ok(renderText('x {{lb}}y}} z', vals) === 'x {{y}} z', 'M10 S2 lb → {{');
  ok(renderText('{{a}}', { a: '{{feRoot}}' }) === '{{feRoot}}', 'M10 S3 값 안 {{ 다시 안 훑음');
  ok(renderText(escapeText('p {{{q}} r'), {}) === 'p {{{q}} r', 'M10 S4 escape 왕복 {{{');
  throwsCode('M10 S5 값 빠짐', () => renderText('{{nope}}', vals), 'MISSING_VALUE');
  throwsCode('M10 S6 모르는 자리표시(사전)', () => renderText('{{nope}}', vals, { names: ['feRoot'] }), 'UNKNOWN_NAME');
  throwsCode('M10 S7 형식 아닌 {{', () => renderText('a {{ b', vals), 'BAD_PLACEHOLDER');
  throwsCode('M10 S8 예약어 lb 값', () => renderText('x', { lb: '{' }), 'RESERVED');

  // text 파일: BOM, CRLF, 끝 줄바꿈 없음
  const tEntry = { file: 't.md', mode: 'text', layer: 'BASE-TPL', eol: 'CRLF', bom: true, final_newline: false, content: 'L1 {{feRoot}}\r\nL2\r\n' };
  ok(merge(tEntry, vals).equals(Buffer.concat([BOM, Buffer.from('L1 nscm-fe\r\nL2', 'utf8')])), 'M10 S9 text BOM CRLF 끝 줄바꿈 없음');
  throwsCode('M10 S10 text 줄바꿈 섞임', () => merge({ ...tEntry, content: 'a\r\nb\n' }, vals), 'EOL_MIXED');

  // rows 왕복: CRLF + BOM + 끝 줄바꿈, 행 순서 복원, BASE-TPL 원문 {{ 이스케이프
  const orig = Buffer.concat([BOM, Buffer.from('id,v\r\nR1,a\r\nR2,{{x}}\r\nR3,c\r\n', 'utf8')]);
  const t = orig.subarray(3).toString('utf8');
  const rg = ['R1', 'R2', 'R3'].map(k => { const s = t.indexOf(k + ','); return { key: k, start: s, end: t.indexOf('\r\n', s) }; });
  rg[0].layer = 'PROJECT'; rg[1].layer = 'BASE-TPL'; rg[2].layer = 'BASE';
  const sp = splitRows(orig, rg);
  const rEntry = { file: 'r.csv', mode: 'rows', frame: sp.frame, layers: sp.layers, ...sp.format };
  ok(merge(rEntry, vals).equals(orig), 'M10 S11 rows 왕복 바이트 같음');
  ok(sp.layers.BASE[0].ord === 30 && sp.layers.PROJECT[0].ord === 10, 'M10 S12 rows 계층 순서와 무관하게 ord 순');
  ok(merge({ ...rEntry, frame: { head: sp.frame.parts[0], sep: '\r\n', tail: sp.frame.parts[3] } }, vals).equals(orig), 'M10 S13 rows {head,sep,tail} 틀');
  throwsCode('M10 S14 같은 키 두 계층', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R1', ord: 40, text: 'z' }] } }, vals), 'DUP_KEY');
  throwsCode('M10 S15 같은 ord', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R9', ord: 20, text: 'z' }] } }, vals), 'DUP_ORD');
  throwsCode('M10 S16 행 수와 틀 자리 수 차이', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R9', ord: 40, text: 'z' }] } }, vals), 'FRAME_COUNT');
  throwsCode('M10 S17 모르는 계층', () => merge({ ...rEntry, layers: { ...sp.layers, CORE: [] } }, vals), 'LAYER');
  throwsCode('M10 S18 구분자 2가지', () => splitRows(Buffer.from('[1,2, 3]'), [{ key: 'a', layer: 'BASE', start: 1, end: 2 }, { key: 'b', layer: 'BASE', start: 3, end: 4 }, { key: 'c', layer: 'BASE', start: 6, end: 7 }]), 'SEP_MIXED');
  throwsCode('M10 S19 원문 줄바꿈 섞임', () => splitRows(Buffer.from('a\r\nb\nc'), []), 'EOL_MIXED');

  // whole: 바이트 그대로(LF, 끝 줄바꿈 없음, 깨진 utf-8 포함)
  const wb = Buffer.from([0x61, 0x0A, 0xFF, 0x62]);
  ok(merge({ file: 'w.bin', mode: 'whole', layer: 'PROJECT', content: wb }, vals).equals(wb), 'M10 S20 whole 바이트 그대로');
  const all = mergeAll({ files: [{ ...rEntry, sha256: sha256(orig) }, { file: 'w.bin', mode: 'whole', content: wb, sha256: '0' }] }, vals);
  ok(all[0].match === true && all[1].match === false, 'M10 S21 mergeAll sha256 대조');
  const f = detectFormat(orig);
  ok(f.bom && f.eol === 'CRLF' && f.final_newline && f.encoding === 'utf-8', 'M10 S22 detectFormat');
}

// ── M11 신규 프로젝트 요구 원장 판(개선안 20261205161958_SELF, 2026-12-05) ──
//   greenfield 면 AS-IS 의존 행을 판 문장으로 바꿔 합침, 전환은 바이트 같음, 확정 전 판은 초안 표시, 시험은 자동 확정
{
  const { loadSpecIndex, parseCsv } = vm;
  const orig = Buffer.from('id,v\nR1,a\nR2,asis {{x}}\nR3,c\n', 'utf8');
  const { entry } = roundTrip(orig, '\n', n => (n === 2 ? 'BASE-TPL' : 'BASE'));
  const e = { ...entry, file: 'rules.csv' };
  const spec = [{ file: 'rules.csv', key: 'R2', text: 'R2,spec {{feRoot}}', status: '초안' }];

  // 전환(kind 없음, conversion)은 spec 을 읽지 않음 → 원문 바이트 같음(게이트 6)
  ok(merge(e, VALS, { spec }).equals(orig), 'M11 kind 없음 = spec 무시, 원문 바이트 같음');
  ok(merge(e, VALS, { kind: 'conversion', spec }).equals(orig), 'M11 conversion = spec 무시, 원문 바이트 같음');

  // greenfield: R2 행이 판 문장으로 바뀜(BASE-TPL 이라 자리표시 치환)
  const rep = [];
  const g = merge(e, VALS, { kind: 'greenfield', spec, specReport: rep });
  ok(g.toString('utf8') === 'id,v\nR1,a\nR2,spec nscm-fe\nR3,c\n', 'M11 greenfield AS-IS 의존 행 → 판 문장으로 합침');
  ok(rep.length === 1 && rep[0].action === 'SWAP' && rep[0].draft === true && rep[0].status === '초안', 'M11 확정 전 판 = 초안 표시');
  const rep2 = [];
  merge(e, VALS, { kind: 'greenfield', spec, specAutoConfirm: true, specReport: rep2 });
  ok(rep2[0].draft === false && rep2[0].status === '확정', 'M11 시험용 자동 확정 = 확정');
  ok(merge({ ...e, kind: 'greenfield' }, VALS, { spec }).equals(g), 'M11 manifest.kind greenfield 도 같은 결과');

  // 대상 아님 행은 뺌(parts 틀, head/sep/tail 틀)
  const drop = [{ file: 'rules.csv', key: 'R3', status: '초안(신규 대상 아님)' }];
  ok(merge(e, VALS, { kind: 'greenfield', spec: drop }).toString('utf8') === 'id,v\nR1,a\nR2,asis {{x}}\n', 'M11 대상 아님 마지막 행 뺌(parts 틀)');
  const drop1 = [{ file: 'rules.csv', key: 'R1', status: '초안(신규 대상 아님)' }];
  ok(merge(e, VALS, { kind: 'greenfield', spec: drop1 }).toString('utf8') === 'id,v\nR2,asis {{x}}\nR3,c\n', 'M11 대상 아님 첫 행 뺌(parts 틀)');
  const hst = { file: 'h.csv', mode: 'rows', eol: 'LF', bom: false, final_newline: true, frame: { head: 'h\n', sep: '\n', tail: '\n' },
    layers: { BASE: [{ key: 'a', ord: 10, text: 'A' }, { key: 'b', ord: 20, text: 'B' }, { key: 'c', ord: 30, text: 'C' }] } };
  ok(merge(hst, VALS, { kind: 'greenfield', spec: [{ file: 'h.csv', key: 'b', drop: true }] }).toString() === 'h\nA\nC\n', 'M11 대상 아님 행 뺌(head/sep/tail 틀)');

  // 판 문장 없는 초안 = 원문 유지 + TEXT_PENDING, 원문에 없는 키 = NO_ROW
  const rep3 = [];
  const p = merge(e, VALS, { kind: 'greenfield', spec: [{ file: 'rules.csv', key: 'R1', status: '초안' }, { file: 'rules.csv', key: 'R9', text: 'x' }], specReport: rep3 });
  ok(p.equals(orig) && rep3.map(r => r.action).sort().join(',') === 'NO_ROW,TEXT_PENDING', 'M11 판 문장 없음 = 원문 유지(TEXT_PENDING), 없는 키 = NO_ROW');
  ok(errCode(() => merge(e, VALS, { kind: 'greenfield', spec: [{ file: 'rules.csv', key: 'R1', text: 'a' }, { file: 'rules.csv', key: 'R1', text: 'b' }] })) === 'SPEC', 'M11 판 같은 키 2개 = SPEC');

  // whole, text 파일 전체 판(key '*')
  ok(merge({ file: 'hook.md', mode: 'whole', content: 'asis' }, VALS, { kind: 'greenfield', spec: [{ file: 'hook.md', key: '*', text: 'spec' }] }).toString() === 'spec', 'M11 whole 파일 전체 판');
  ok(merge({ file: 'hook.md', mode: 'text', eol: 'LF', bom: false, final_newline: true, content: 'asis\n' }, VALS, { kind: 'generative', spec: [{ file: 'hook.md', key: 'H1', text: 'spec {{feRoot}}' }] }).toString() === 'spec nscm-fe\n', 'M11 text 파일 판(항목 1개, generative)');

  // mergeAll: manifest.kind 로 판 적용, 파일별 초안 수
  const all = mergeAll({ kind: 'greenfield', files: [e, { file: 'w.txt', mode: 'whole', content: 'w' }] }, VALS, { spec });
  ok(all[0].specDraft === 1 && all[0].spec[0].key === 'R2' && all[1].spec === undefined, 'M11 mergeAll 파일별 초안 수');
  const conv = mergeAll({ files: [{ ...e, sha256: vm.sha256(orig) }] }, VALS, { spec });
  ok(conv[0].match === true && conv[0].spec === undefined, 'M11 mergeAll 전환 = sha256 같음');

  // 파일 전체 판이 대상 아님(text 없음, 상태 '초안(신규 대상 아님)') → DROP 보고, mergeAll 결과에서 뺌(개선안 20261213115852_SELF)
  const naSpec = [{ file: 'na.csv', key: '*', status: '초안(신규 대상 아님)' }, { file: 'pend.md', key: '*', status: '초안' }];
  const naRep = [];
  const naAll = mergeAll({ kind: 'greenfield', files: [{ file: 'na.csv', mode: 'whole', content: 'asis' }, { file: 'pend.md', mode: 'whole', content: 'keep' }, { file: 'nat.md', mode: 'text', eol: 'LF', bom: false, final_newline: true, content: 'x\n' }] }, VALS, { spec: naSpec.concat([{ file: 'nat.md', key: '*', drop: true }]), specReport: naRep });
  ok(naAll.length === 1 && naAll[0].file === 'pend.md' && naAll[0].bytes.toString() === 'keep', 'M11 대상 아님 파일 전체 판 = mergeAll 결과에서 뺌, 판 문장 없는 초안은 원문 유지');
  ok(naRep.filter(r => r.action === 'DROP').length === 2 && naRep.filter(r => r.action === 'TEXT_PENDING').length === 1, 'M11 대상 아님 파일 DROP 2(whole, text), TEXT_PENDING 1');
  ok(merge({ file: 'na.csv', mode: 'whole', content: 'asis' }, VALS, { kind: 'greenfield', spec: naSpec }) === null, 'M11 대상 아님 파일 merge = null');
  ok(merge({ file: 'na.csv', mode: 'whole', content: 'asis' }, VALS, { kind: 'conversion', spec: naSpec }).toString() === 'asis', 'M11 전환은 대상 아님 판도 무시, 원문 유지');

  // 색인 CSV 읽기(spec_draft_index.csv 열 모양)
  const csv = '﻿순번,항목,파일,분류,종류,제목,판 파일,상태\r\n1,CR-029,tools/r.csv,BASE-TPL,"룰, 문서","a ""b""",p/r.csv.spec.md,초안\r\n2,CR-101,tools/r.csv,BASE,룰,t,p/r.csv.spec.md,초안(신규 대상 아님)\r\n';
  const idx = loadSpecIndex(csv);
  ok(idx.length === 2 && idx[0].key === 'CR-029' && idx[0].layer === 'BASE-TPL' && idx[1].status === '초안(신규 대상 아님)', 'M11 색인 CSV 읽기(따옴표 쉼표, BOM, CRLF)');
  ok(parseCsv('a,"x\ny",b')[0][1] === 'x\ny', 'M11 CSV 따옴표 안 줄바꿈');
  ok(errCode(() => loadSpecIndex('a,b\n1,2\n')) === 'SPEC', 'M11 색인 열 없음 = SPEC');

  // 판 문장 파일(spec_text.json) 짝짓기: file, item 으로 합치기 행 키와 교체 문장 채움(개선안 20261216105716_SELF)
  const tcsv = '순번,항목,파일,분류,판 파일,상태\n1,UR-R2,rules.csv,BASE-TPL,p,초안\n2,UR-R3,rules.csv,BASE,p,초안(신규 대상 아님)\n3,Q057,q.json,BASE,p,초안\n';
  const trows = { rows: [
    { file: 'rules.csv', item: 'UR-R2', key: 'R2', text: 'R2,spec {{feRoot}}' },
    { file: 'rules.csv', item: 'UR-R3', key: 'R3' },
    { file: 'q.json', item: 'Q057', key: '' },
  ] };
  ok(loadSpecIndex(tcsv).every(s => s.text === undefined) && loadSpecIndex(tcsv)[0].key === 'UR-R2', 'M11 textFile 없음 = 종전 결과(key 항목, text 없음)');
  const ti = loadSpecIndex(tcsv, { textFile: trows });
  ok(ti[0].key === 'R2' && ti[0].text === 'R2,spec {{feRoot}}' && ti[0].item === 'UR-R2', 'M11 textFile 짝짓기 = 행 키, 교체 문장 채움');
  ok(ti[1].key === 'R3' && ti[1].text === undefined && ti[1].status === '초안(신규 대상 아님)', 'M11 textFile 문장 없는 행 = 키만 바꾸고 상태 유지');
  ok(ti[2].key === 'Q057', 'M11 textFile 행 키 빈 값 = 색인 항목 유지');
  const trep = [];
  const tg = merge(e, VALS, { kind: 'greenfield', spec: ti, specReport: trep });
  ok(tg.toString('utf8') === 'id,v\nR1,a\nR2,spec nscm-fe\n' && trep.map(r => r.action).sort().join(',') === 'DROP,SWAP', 'M11 textFile 결과로 greenfield 합침 = SWAP 1, DROP 1');
  ok(errCode(() => loadSpecIndex(tcsv, { textFile: { rows: [trows.rows[0], trows.rows[0]] } })) === 'SPEC'
    && loadSpecIndex(tcsv, { textFile: 't.json', read: () => JSON.stringify(trows) })[0].key === 'R2', 'M11 textFile 같은 항목 2개 = SPEC, 경로는 read 로 읽음');
}

console.log(fails ? `SOME FAIL ${fails}/${passes + fails}` : `ALL PASS ${passes}/${passes}`);
process.exit(fails ? 1 : 0);
