// split.js : tobe_rule_registry.csv 계층 분리(개선안 20261202204457_SELF_2, 2026-12-02)
//   형식 = Doc/vm_multi_project/p3/inherit_format.md 2.2절(rows), 3절(ord), 4절(글자 형식)
//   분류 = Doc/vm_multi_project/p0/asset_class.csv 의 part 2 행(item_id = rule_id). part 3 HR045 는 파일 단위 행이라 행 분류에 쓰지 않음
//   분류표에 없는 원문 행은 PROJECT. 틀(머리 줄, 행 사이 CRLF) 계층 = PROJECT
//   BASE-TPL 행은 원문 그대로 둠(원문 '{{' 0개). 자리표시 판은 항목 12 초안 몫
//   실행: node Doc/vm_multi_project/p3/layers/tobe_rule_registry/split.js [--check]
//     --check = 파일을 쓰지 않고 지금 계층 파일을 합쳐 원문 sha256, 행 수만 대조
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..');
const VM = require(path.join(REPO, 'tools', 'VibeManager', 'vibe-merge.js'));
const SRC = 'tools/Harness/rules/tobe_rule_registry.csv';
const CLASS = 'Doc/vm_multi_project/p0/asset_class.csv';
const OUT = 'Doc/vm_multi_project/p3/layers/tobe_rule_registry';
const FILE_NAME = { BASE: 'rows_BASE.json', 'BASE-TPL': 'rows_BASE-TPL.json', PACK: 'rows_PACK.json', PROJECT: 'rows_PROJECT.json' };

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

function classMap() {
  const t = fs.readFileSync(path.join(REPO, CLASS), 'utf8').replace(/^﻿/, '');
  const rows = parseCsv(t); const h = rows[0];
  const ix = n => { const k = h.indexOf(n); if (k < 0) throw new Error('분류표 열 없음 ' + n); return k; };
  const m = new Map();
  for (const r of rows.slice(1)) {
    if (r[ix('part')] !== '2' || r[ix('file')] !== SRC) continue;
    const id = r[ix('item_id')];
    if (m.has(id)) throw new Error('분류표 같은 rule_id ' + id);
    m.set(id, { cls: r[ix('class')], pack: r[ix('pack')] });
  }
  return m;
}

// 원문 행 범위: 줄 단위(원문 따옴표 안 줄바꿈 0개 전제. 있으면 멈춤)
function ranges(text, cmap) {
  const lines = []; let pos = 0;
  for (;;) { const e = text.indexOf('\r\n', pos); if (e < 0) break; lines.push({ start: pos, end: e }); pos = e + 2; }
  if (pos !== text.length) throw new Error('끝 줄바꿈 없음 또는 CRLF 아닌 끝');
  const rs = [];
  lines.slice(1).forEach(l => {
    const s = text.slice(l.start, l.end);
    if (((s.match(/"/g) || []).length) % 2) throw new Error('따옴표 안 줄바꿈 행 있음 → 줄 단위 분리 불가');
    const key = s.slice(0, s.indexOf(','));
    const c = cmap.get(key);
    rs.push({ key, layer: c ? c.cls : 'PROJECT', pack: c ? c.pack : '', start: l.start, end: l.end, classified: !!c });
  });
  return rs;
}

function entry() {
  const layers = {};
  for (const L of VM.LAYERS) layers[L] = `${OUT}/${FILE_NAME[L]}`;
  return { file: SRC, mode: 'rows', frame_layer: 'PROJECT', frame: `${OUT}/frame.json`, layers, key: 'rule_id' };
}

function verify(manifestEntry) {
  const orig = fs.readFileSync(path.join(REPO, SRC));
  const out = VM.merge(manifestEntry, { values: {} }, { baseDir: REPO });
  let n = 0;
  for (const L of VM.LAYERS) n += JSON.parse(fs.readFileSync(path.join(REPO, manifestEntry.layers[L]), 'utf8')).rows.length;
  return { src_sha256: VM.sha256(orig), merged_sha256: VM.sha256(out), same: out.equals(orig), rows: n, merged_bytes: out.length, src_bytes: orig.length };
}

// CRLF 로 쓴 JSON(문자열 안 줄바꿈은 \r\n 이스케이프라 영향 없음). BOM 없음
function writeJson(rel, obj) {
  fs.writeFileSync(path.join(REPO, rel), Buffer.from(JSON.stringify(obj, null, 2).replace(/\n/g, '\r\n') + '\r\n', 'utf8'));
}

function main() {
  if (process.argv.includes('--check')) {
    const e = JSON.parse(fs.readFileSync(path.join(REPO, OUT, 'manifest_entry.json'), 'utf8'));
    const r = verify(e);
    console.log(JSON.stringify(r));
    process.exit(r.same && r.rows === 357 ? 0 : 1);
  }
  const buf = fs.readFileSync(path.join(REPO, SRC));
  const text = buf.toString('utf8').replace(/^﻿/, '');
  const cmap = classMap();
  const rs = ranges(text, cmap);
  const sp = VM.splitRows(buf, rs.map(r => ({ key: r.key, layer: r.layer, start: r.start, end: r.end })));
  const packOf = new Map(rs.map(r => [r.key, r.pack]));
  fs.mkdirSync(path.join(REPO, OUT), { recursive: true });
  const e = entry();
  writeJson(e.frame, { file: SRC, layer: 'PROJECT', parts: sp.frame.parts });
  const counts = {};
  for (const L of VM.LAYERS) {
    const rows = (sp.layers[L] || []).map(r => (L === 'PACK' ? { key: r.key, ord: r.ord, pack: packOf.get(r.key), text: r.text } : r));
    counts[L] = rows.length;
    writeJson(e.layers[L], { file: SRC, layer: L, rows });
  }
  const full = { ...e, ...sp.format, proposal: '20261202204457_SELF_2', counts, unclassified: rs.filter(r => !r.classified).map(r => r.key) };
  writeJson(`${OUT}/manifest_entry.json`, full);
  const v = verify(full);
  console.log(JSON.stringify({ counts, unclassified: full.unclassified.length, ...v }));
  process.exit(v.same && v.rows === 357 ? 0 : 1);
}

main();
