// split.js : VM JSON 4개 계층 분리(개선안 20261202204458_SELF, 2026-12-02)
//   같은 파일을 layers/user_rules, user_checks, quick, steps 4개 폴더에 둠. 놓인 폴더 이름으로 대상 파일을 고름
//   형식 = Doc/vm_multi_project/p3/inherit_format.md 2.2절(rows), 3절(ord), 4절(글자 형식)
//   분류 = Doc/vm_multi_project/p0/asset_class.csv 의 대상 파일 행
//     user_rules.json  item_id 'UR-<id>' = items[].id
//     user_checks.json item_id 'UC-<id>' = items[].id
//     steps.json       item_id = steps[].id
//     quick.json       item_id Q001~ = groups[i].items[j] 를 앞에서부터 센 순서. title 과 label 이 같은지 대조하고 다르면 멈춤
//   분류표에 없는 원문 행은 PROJECT. 틀(바깥 괄호, about, 행 사이 구분자) 계층 = PROJECT
//   행 text = 원문 글자 범위 그대로(다시 직렬화하지 않음). 들여쓰기, 키 순서, 줄바꿈은 원문 그대로 남음
//   BASE-TPL 행은 원문 그대로 둠(원문 '{{' 는 '{{lb}}' 로 이스케이프). 자리표시 판은 다른 항목 몫
//   실행: node Doc/vm_multi_project/p3/layers/<폴더>/split.js [--check]
//     --check = 파일을 쓰지 않고 지금 계층 파일을 합쳐 원문 sha256, 행 수만 대조
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..');
const VM = require(path.join(REPO, 'tools', 'VibeManager', 'vibe-merge.js'));
const CLASS = 'Doc/vm_multi_project/p0/asset_class.csv';
const FILE_NAME = { BASE: 'rows_BASE.json', 'BASE-TPL': 'rows_BASE-TPL.json', PACK: 'rows_PACK.json', PROJECT: 'rows_PROJECT.json' };
const PROPOSAL = '20261202204458_SELF';

// 대상별 설정: 행 배열 경로(arr), 행 키(keyOf), 분류표 item_id → 행 키(idToKey)
const TARGETS = {
  user_rules: { src: 'tools/VibeManager/user_rules.json', key: 'items[].id', arr: p => p.length === 2 && p[0] === 'items', group: () => 'items', idToKey: id => id.replace(/^UR-/, '') },
  user_checks: { src: 'tools/VibeManager/user_checks.json', key: 'items[].id', arr: p => p.length === 2 && p[0] === 'items', group: () => 'items', idToKey: id => id.replace(/^UC-/, '') },
  steps: { src: 'tools/VibeManager/steps.json', key: 'steps[].id', arr: p => p.length === 2 && p[0] === 'steps', group: () => 'steps', idToKey: id => id },
  quick: { src: 'tools/VibeManager/quick.json', key: 'groups[i].items[j]', arr: p => p.length === 4 && p[0] === 'groups' && p[2] === 'items', group: p => `groups[${p[1]}].items`, idToKey: null },
};
const NAME = path.basename(__dirname);
const T = TARGETS[NAME];
if (!T) throw new Error('모르는 폴더 ' + NAME);
const OUT = `Doc/vm_multi_project/p3/layers/${NAME}`;

// 따옴표 안 쉼표, 줄바꿈을 지키는 CSV 읽기(분류표용)
function parseCsv(text) {
  const out = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); out.push(row); row = []; f = '';
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); out.push(row); }
  return out;
}

function classRows() {
  const t = fs.readFileSync(path.join(REPO, CLASS), 'utf8').replace(/^﻿/, '');
  const rows = parseCsv(t); const h = rows[0];
  const ix = n => { const k = h.indexOf(n); if (k < 0) throw new Error('분류표 열 없음 ' + n); return k; };
  return rows.slice(1).filter(r => r[ix('file')] === T.src)
    .map(r => ({ id: r[ix('item_id')], title: r[ix('title')], cls: r[ix('class')], pack: r[ix('pack')] }));
}

// JSON 글자 위치 훑기: 배열 원소마다 { path, start, end } (BOM 뺀 글자 기준, end 포함 안 함)
function scanJson(text) {
  const els = []; let i = 0;
  const ws = () => { while (i < text.length && ' \t\r\n'.includes(text[i])) i++; };
  function str() {
    if (text[i] !== '"') throw new Error('문자열 아님 ' + i);
    const s = i; i++;
    while (text[i] !== '"') { if (text[i] === '\\') i++; i++; if (i >= text.length) throw new Error('문자열 끝 없음'); }
    i++;
    return JSON.parse(text.slice(s, i));
  }
  function val(p) {
    ws();
    const c = text[i];
    if (c === '{') {
      i++; ws();
      if (text[i] === '}') { i++; return; }
      for (;;) {
        ws(); const k = str(); ws();
        if (text[i] !== ':') throw new Error(': 없음 ' + i);
        i++; val(p.concat([k])); ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return; }
        throw new Error('객체 구분 오류 ' + i);
      }
    }
    if (c === '[') {
      i++; ws();
      if (text[i] === ']') { i++; return; }
      for (let n = 0; ; n++) {
        ws(); const s = i; val(p.concat([n]));
        els.push({ path: p.concat([n]), start: s, end: i });
        ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return; }
        throw new Error('배열 구분 오류 ' + i);
      }
    }
    if (c === '"') { str(); return; }
    const m = /^(-?\d+(\.\d+)?([eE][+-]?\d+)?|true|false|null)/.exec(text.slice(i, i + 40));
    if (!m) throw new Error('값 오류 ' + i);
    i += m[0].length;
  }
  val([]); ws();
  if (i !== text.length) throw new Error('JSON 뒤 글자 남음 ' + i);
  return els;
}

function ranges(text) {
  const obj = JSON.parse(text);
  const cr = classRows();
  const els = scanJson(text).filter(e => T.arr(e.path));
  const cmap = new Map(); const errs = [];
  if (T.idToKey) {
    for (const c of cr) {
      const k = T.idToKey(c.id);
      if (cmap.has(k)) throw new Error('분류표 같은 키 ' + k);
      cmap.set(k, c);
    }
  } else {
    // quick: Q001~ = 앞에서부터 센 순서. 라벨 대조
    if (cr.length !== els.length) errs.push(`분류표 ${cr.length}행, 원문 ${els.length}행`);
    els.forEach((e, n) => {
      const c = cr[n]; if (!c) return;
      if (c.id !== 'Q' + String(n + 1).padStart(3, '0')) errs.push(`순서 ${n + 1} item_id ${c.id}`);
      const label = obj.groups[e.path[1]].items[e.path[3]].label;
      if (c.title !== label) errs.push(`${c.id} 제목 '${c.title}' ≠ label '${label}'`);
      cmap.set(`groups[${e.path[1]}].items[${e.path[3]}]`, c);
    });
  }
  if (errs.length) throw new Error('분류표 대조 실패: ' + errs.join(' / '));
  const rs = els.map(e => {
    const key = T.idToKey ? String(e.path.reduce((o, k) => o[k], obj).id) : `groups[${e.path[1]}].items[${e.path[3]}]`;
    const c = cmap.get(key);
    return { key, layer: c ? c.cls : 'PROJECT', pack: c ? c.pack : '', start: e.start, end: e.end, group: T.group(e.path), classified: !!c };
  });
  const inSrc = new Set(rs.map(r => r.key));
  const missing = [...cmap.keys()].filter(k => !inSrc.has(k));
  if (missing.length) throw new Error('분류표에만 있는 키 ' + missing.join(','));
  return rs;
}

function entry() {
  const layers = {};
  for (const L of VM.LAYERS) layers[L] = `${OUT}/${FILE_NAME[L]}`;
  return { file: T.src, mode: 'rows', frame_layer: 'PROJECT', frame: `${OUT}/frame.json`, layers, key: T.key };
}

function verify(manifestEntry) {
  const orig = fs.readFileSync(path.join(REPO, T.src));
  const out = VM.merge(manifestEntry, { values: {} }, { baseDir: REPO });
  let n = 0;
  for (const L of VM.LAYERS) n += JSON.parse(fs.readFileSync(path.join(REPO, manifestEntry.layers[L]), 'utf8')).rows.length;
  return { file: T.src, src_sha256: VM.sha256(orig), merged_sha256: VM.sha256(out), same: out.equals(orig), rows: n, merged_bytes: out.length, src_bytes: orig.length };
}

// 원문과 같은 줄바꿈으로 쓴 JSON(문자열 안 줄바꿈은 이스케이프라 영향 없음). BOM 없음
function writeJson(rel, obj, eol) {
  const s = JSON.stringify(obj, null, 2) + '\n';
  fs.writeFileSync(path.join(REPO, rel), Buffer.from(eol === 'CRLF' ? s.replace(/\n/g, '\r\n') : s, 'utf8'));
}

function srcRowCount() {
  const t = fs.readFileSync(path.join(REPO, T.src), 'utf8').replace(/^﻿/, '');
  return scanJson(t).filter(e => T.arr(e.path)).length;
}

function main() {
  if (process.argv.includes('--check')) {
    const e = JSON.parse(fs.readFileSync(path.join(REPO, OUT, 'manifest_entry.json'), 'utf8'));
    const r = verify(e);
    const want = srcRowCount();
    console.log(JSON.stringify({ ...r, src_rows: want }));
    process.exit(r.same && r.rows === want ? 0 : 1);
  }
  const buf = fs.readFileSync(path.join(REPO, T.src));
  const text = buf.toString('utf8').replace(/^﻿/, '');
  const rs = ranges(text);
  const sp = VM.splitRows(buf, rs.map(r => ({ key: r.key, layer: r.layer, start: r.start, end: r.end, group: r.group })));
  const packOf = new Map(rs.map(r => [r.key, r.pack]));
  fs.mkdirSync(path.join(REPO, OUT), { recursive: true });
  const e = entry();
  const eol = sp.format.eol;
  writeJson(e.frame, { file: T.src, layer: 'PROJECT', parts: sp.frame.parts }, eol);
  const counts = {};
  for (const L of VM.LAYERS) {
    const rows = (sp.layers[L] || []).map(r => (L === 'PACK' ? { key: r.key, ord: r.ord, pack: packOf.get(r.key), text: r.text } : r));
    counts[L] = rows.length;
    writeJson(e.layers[L], { file: T.src, layer: L, rows }, eol);
  }
  const full = { ...e, ...sp.format, proposal: PROPOSAL, counts, unclassified: rs.filter(r => !r.classified).map(r => r.key) };
  writeJson(`${OUT}/manifest_entry.json`, full, eol);
  const v = verify(full);
  console.log(JSON.stringify({ counts, unclassified: full.unclassified.length, ...v }));
  process.exit(v.same && v.rows === rs.length ? 0 : 1);
}

main();
