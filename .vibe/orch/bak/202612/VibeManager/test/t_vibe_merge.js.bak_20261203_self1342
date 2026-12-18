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

console.log(fails ? `SOME FAIL ${fails}/${passes + fails}` : `ALL PASS ${passes}/${passes}`);
process.exit(fails ? 1 : 0);
