// quick.json 계층 재분리(개선안 20261203123303_SELF, 2026-12-03)
// split.js 는 분류표 순서(Q001~)로 행을 고르는데 quick.json 이 순서 변경 3건, 이름 변경 1건(Workbench → VMU), 새 행 1건(VMA)으로 분류표와 어긋나 멈춤.
// 분류표(p0, 대상 밖)는 고치지 않고, 지금 계층 파일의 label → 계층 대응으로 행을 고름.
// 이름이 바뀐 '🧰 VMU' = 옛 '🧰 Workbench' 계층. 대응 없는 행 = PROJECT(split.js 규칙 '분류표에 없는 원문 행은 PROJECT').
// 쓰기 형식, manifest_entry 형식은 split.js 와 같음. 실행: node quick_resplit.js <repo> [--dry]
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.resolve(process.argv[2]);
const DRY = process.argv.includes('--dry');
const VM = require(path.join(REPO, 'tools', 'VibeManager', 'vibe-merge.js'));
const SRC = 'tools/VibeManager/quick.json';
const OUT = 'Doc/vm_multi_project/p3/layers/quick';
const FILE_NAME = { BASE: 'rows_BASE.json', 'BASE-TPL': 'rows_BASE-TPL.json', PACK: 'rows_PACK.json', PROJECT: 'rows_PROJECT.json' };
const RENAME = { '🧰 VMU': '🧰 Workbench' };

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

function writeJson(rel, obj, eol) {
  const s = JSON.stringify(obj, null, 2) + '\n';
  fs.writeFileSync(path.join(REPO, rel), Buffer.from(eol === 'CRLF' ? s.replace(/\n/g, '\r\n') : s, 'utf8'));
}

// 지금 계층 파일: label → { layer, pack }
const old = new Map();
for (const L of VM.LAYERS) {
  const j = JSON.parse(fs.readFileSync(path.join(REPO, OUT, FILE_NAME[L]), 'utf8'));
  for (const r of j.rows) {
    const lb = JSON.parse(r.text).label;
    if (old.has(lb)) throw new Error('계층 파일 같은 label ' + lb);
    old.set(lb, { layer: L, pack: r.pack || '' });
  }
}
const oldEntry = JSON.parse(fs.readFileSync(path.join(REPO, OUT, 'manifest_entry.json'), 'utf8'));

const buf = fs.readFileSync(path.join(REPO, SRC));
const text = buf.toString('utf8').replace(/^﻿/, '');
const obj = JSON.parse(text);
const els = scanJson(text).filter(e => e.path.length === 4 && e.path[0] === 'groups' && e.path[2] === 'items');
const used = new Set();
const rs = els.map(e => {
  const lb = obj.groups[e.path[1]].items[e.path[3]].label;
  const o = old.get(lb) || old.get(RENAME[lb]);
  if (o) used.add(old.has(lb) ? lb : RENAME[lb]);
  return { key: `groups[${e.path[1]}].items[${e.path[3]}]`, label: lb, layer: o ? o.layer : 'PROJECT', pack: o ? o.pack : '', start: e.start, end: e.end, group: `groups[${e.path[1]}].items`, matched: !!o };
});
const gone = [...old.keys()].filter(k => !used.has(k));
const unmatched = rs.filter(r => !r.matched).map(r => r.label);
console.log(JSON.stringify({ srcRows: rs.length, oldRows: old.size, unmatched, gone }));
if (gone.length) throw new Error('계층 파일에만 있는 행 ' + gone.join(','));
if (DRY) process.exit(0);

const sp = VM.splitRows(buf, rs.map(r => ({ key: r.key, layer: r.layer, start: r.start, end: r.end, group: r.group })));
const packOf = new Map(rs.map(r => [r.key, r.pack]));
const eol = sp.format.eol;
const e = { file: SRC, mode: 'rows', frame_layer: 'PROJECT', frame: `${OUT}/frame.json`, layers: {}, key: 'groups[i].items[j]' };
for (const L of VM.LAYERS) e.layers[L] = `${OUT}/${FILE_NAME[L]}`;
writeJson(e.frame, { file: SRC, layer: 'PROJECT', parts: sp.frame.parts }, eol);
const counts = {};
for (const L of VM.LAYERS) {
  const rows = (sp.layers[L] || []).map(r => (L === 'PACK' ? { key: r.key, ord: r.ord, pack: packOf.get(r.key), text: r.text } : r));
  counts[L] = rows.length;
  writeJson(e.layers[L], { file: SRC, layer: L, rows }, eol);
}
const full = { ...e, ...sp.format, proposal: oldEntry.proposal, counts, unclassified: unmatched.length ? rs.filter(r => !r.matched).map(r => r.key) : [],
  resplit: { proposal: '20261203123303_SELF', at: new Date().toISOString(), rule: '분류표 순서 대신 기존 계층 파일 label 대응(Workbench → VMU 이름 변경 반영). 대응 없는 행 = PROJECT' } };
writeJson(`${OUT}/manifest_entry.json`, full, eol);
const out = VM.merge(full, { values: {} }, { baseDir: REPO });
console.log(JSON.stringify({ counts, same: out.equals(buf), merged_sha256: VM.sha256(out), src_sha256: VM.sha256(buf) }));
process.exit(out.equals(buf) ? 0 : 1);
