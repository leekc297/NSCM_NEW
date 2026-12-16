// vibe-merge.js : 계층 파일 합치기 도구 JavaScript 판 (VM 멀티 프로젝트 P3, 개선안 20261202204453_SELF, 2026-12-02)
//   형식 정본 = Doc/vm_multi_project/p3/inherit_format.md 1~8절. 아직 아무 곳에서도 부르지 않음(vibe-ctx.js, extension.js 미수정)
//   주요 함수
//     merge(manifest, values, opts)      → Buffer. 계층 파일을 합친 바이트
//     mergeAll(manifest, values, opts)   → [{ file, bytes, sha256, bytesLen, match }]. manifest.files 전체
//     splitRows(original, ranges, opts)  → { frame, layers }. 원문 바이트를 틀과 계층별 행 묶음으로 나눔
//     splitWhole(original, layer)        → { layer, content }. 원문 바이트 사본
//     renderText(tpl, values, opts)      → 자리표시 {{이름}} 을 값으로 바꾼 글자
//     escapeText(raw)                    → 원문 '{{' 를 '{{lb}}' 로 바꾼 글자
//     detectFormat(buf)                  → { bom, eol, final_newline, encoding }
//     loadSpecIndex(src, opts)           → 요구 원장 판 색인(spec_draft_index.csv) 행 배열. opts.textFile(spec_text.json)을 주면 합치기 행 키, 교체 문장을 채움. opts.kind greenfield 면 merge 가 opts.spec 으로 행을 바꿈
//   오류(MergeError, code 칸)로 멈추는 조건 = 8절 + 값 빠짐, 모르는 자리표시, 줄바꿈 섞임, 행 수와 틀 자리 수 차이
//   자체 시험: node vibe-merge.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const LAYERS = ['BASE', 'BASE-TPL', 'PACK', 'PROJECT'];
const MODES = ['whole', 'rows', 'text'];
const RESERVED = 'lb';
const NAME_RE = /^[A-Za-z][A-Za-z0-9_.]*$/;
const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);

class MergeError extends Error {
  constructor(code, message) { super(`[${code}] ${message}`); this.name = 'MergeError'; this.code = code; }
}
function fail(code, msg) { throw new MergeError(code, msg); }

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function eolStr(eol) {
  if (eol === 'CRLF') return '\r\n';
  if (eol === 'LF') return '\n';
  return fail('EOL', `eol 값은 CRLF 또는 LF 임: ${eol}`);
}

// 바이트 측정: BOM, 줄바꿈 종류(CRLF, LF, MIXED, NONE), 끝 줄바꿈, utf-8 해석 가능 여부
function detectFormat(buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf), 'utf8');
  const bom = b.length >= 3 && b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF;
  let crlf = 0, lf = 0;
  for (let i = 0; i < b.length; i++) {
    if (b[i] === 0x0A) { if (i > 0 && b[i - 1] === 0x0D) crlf++; else lf++; }
  }
  const eol = crlf && lf ? 'MIXED' : crlf ? 'CRLF' : lf ? 'LF' : 'NONE';
  const final_newline = b.length > 0 && b[b.length - 1] === 0x0A;
  let encoding = 'utf-8';
  try { new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (_) { encoding = 'other'; }
  return { bom, eol, final_newline, encoding, crlf, lf };
}

// 원문 '{{' → '{{lb}}'. 왼쪽부터 겹치지 않게 바꿈. '}}' 는 그대로
function escapeText(raw) { return String(raw).split('{{').join('{{' + RESERVED + '}}'); }

// values = { 이름: 값 } 또는 nscm_values.json 모양 { values: {...} }
function valueMap(values) {
  const v = values && typeof values === 'object' && values.values && typeof values.values === 'object' ? values.values : (values || {});
  if (Object.prototype.hasOwnProperty.call(v, RESERVED)) fail('RESERVED', `값 파일에 예약어 '${RESERVED}' 가 있음`);
  return v;
}

// 기준 글자를 왼쪽부터 1번 훑어 {{이름}} 을 값으로 바꿈. 바꿔 넣은 값은 다시 훑지 않음
//   opts.names = 변수 사전 이름 목록(있으면 사전에 없는 이름 = UNKNOWN_NAME, 사전에 있고 값 없음 = MISSING_VALUE)
//   opts.where = 오류 문구에 붙일 위치
function renderText(tpl, values, opts) {
  const o = opts || {};
  const v = valueMap(values);
  const dict = o.names ? new Set(o.names) : null;
  const where = o.where ? ` (${o.where})` : '';
  const s = String(tpl);
  let out = '', i = 0;
  for (;;) {
    const at = s.indexOf('{{', i);
    if (at < 0) { out += s.slice(i); break; }
    out += s.slice(i, at);
    const end = s.indexOf('}}', at + 2);
    const name = end < 0 ? null : s.slice(at + 2, end);
    if (name === null || !NAME_RE.test(name)) {
      fail('BAD_PLACEHOLDER', `자리표시 형식이 아님: '${s.slice(at, Math.min(s.length, at + 40))}' 위치 ${at}${where}`);
    }
    if (name === RESERVED) out += '{{';
    else {
      if (dict && !dict.has(name)) fail('UNKNOWN_NAME', `모르는 자리표시 {{${name}}} 위치 ${at}${where}`);
      if (!Object.prototype.hasOwnProperty.call(v, name)) fail('MISSING_VALUE', `값 빠짐 {{${name}}} 위치 ${at}${where}`);
      if (typeof v[name] !== 'string') fail('VALUE_TYPE', `값이 문자열이 아님 {{${name}}}${where}`);
      out += v[name];
    }
    i = end + 2;
  }
  return out;
}

// manifest 칸 읽기: manifest.files 중 1개, 또는 항목 자체
function pickEntry(manifest, opts) {
  if (!manifest || typeof manifest !== 'object') fail('MANIFEST', 'manifest 가 객체가 아님');
  if (!Array.isArray(manifest.files)) return manifest;
  const want = opts && opts.file;
  if (want) {
    const hit = manifest.files.filter(e => e && e.file === want);
    if (hit.length !== 1) fail('MANIFEST', `manifest 에 file '${want}' 항목 ${hit.length}개`);
    return hit[0];
  }
  if (manifest.files.length === 1) return manifest.files[0];
  return fail('MANIFEST', `manifest.files ${manifest.files.length}개 중 opts.file 지정 필요`);
}

// 계층 파일 읽기: 인라인 값 또는 경로(opts.read 함수, 없으면 opts.baseDir 기준 fs)
function reader(opts) {
  const o = opts || {};
  if (typeof o.read === 'function') return p => { const r = o.read(p); return Buffer.isBuffer(r) ? r : Buffer.from(String(r), 'utf8'); };
  const base = o.baseDir || process.cwd();
  return p => fs.readFileSync(path.isAbsolute(p) ? p : path.join(base, p));
}
function readJsonSrc(src, read, what) {
  if (src && typeof src === 'object') return src;
  if (typeof src !== 'string') fail('MANIFEST', `${what} 가 없음`);
  const t = read(src).toString('utf8').replace(/^﻿/, '');
  try { return JSON.parse(t); } catch (e) { return fail('LAYER_FILE', `${what} JSON 구문 오류 ${src}: ${e.message}`); }
}
function stripBomText(buf) { const t = buf.toString('utf8'); return t.charCodeAt(0) === 0xFEFF ? t.slice(1) : t; }

// 줄바꿈 섞임 검사(rows, text): 선언한 eol 이 아닌 줄바꿈이 있으면 오류
function checkEol(text, eol, where) {
  const crlf = (text.match(/\r\n/g) || []).length;
  const lf = (text.match(/\n/g) || []).length - crlf;
  const bareCr = (text.match(/\r(?!\n)/g) || []).length;
  if (eol === 'CRLF' && lf) fail('EOL_MIXED', `CRLF 파일에 LF ${lf}개 (${where})`);
  if (eol === 'LF' && crlf) fail('EOL_MIXED', `LF 파일에 CRLF ${crlf}개 (${where})`);
  if (bareCr) fail('EOL_MIXED', `CR 단독 ${bareCr}개 (${where})`);
}

// 끝 줄바꿈은 틀이 아닌 final_newline 값으로 정함
function applyFinal(text, nl, finalNewline) {
  const has = text.endsWith(nl);
  if (finalNewline && !has) return text + nl;
  if (!finalNewline && has) return text.slice(0, -nl.length);
  return text;
}

// rows: 계층별 행 묶음을 모아 키·ord 중복 검사 뒤 ord 오름차순
function collectRows(entry, read) {
  const layers = entry.layers;
  if (!layers || typeof layers !== 'object') fail('MANIFEST', `rows 항목에 layers 없음 (${entry.file || ''})`);
  const all = [], keyAt = new Map(), ordAt = new Map();
  for (const name of Object.keys(layers)) {
    if (!LAYERS.includes(name)) fail('LAYER', `모르는 계층 '${name}' (${entry.file || ''})`);
  }
  for (const name of LAYERS) {
    if (!(name in layers)) continue;
    const src = layers[name];
    const j = Array.isArray(src) ? src : readJsonSrc(src, read, `계층 ${name} 행 묶음`);
    const rows = Array.isArray(j) ? j : j && Array.isArray(j.rows) ? j.rows : fail('LAYER_FILE', `계층 ${name} 행 묶음이 배열이 아님`);
    for (const r of rows) {
      if (!r || typeof r.key !== 'string' || typeof r.text !== 'string' || !Number.isInteger(r.ord)) {
        fail('ROW', `계층 ${name} 행 칸(key 문자열, ord 정수, text 문자열) 오류: ${JSON.stringify(r).slice(0, 80)}`);
      }
      if (keyAt.has(r.key)) fail('DUP_KEY', `같은 행 키 '${r.key}' 가 ${keyAt.get(r.key)}, ${name} 두 계층에 있음`);
      if (ordAt.has(r.ord)) fail('DUP_ORD', `같은 ord ${r.ord} (${ordAt.get(r.ord)} '${r.key}')`);
      keyAt.set(r.key, name); ordAt.set(r.ord, `${name} '${r.key}'`);
      all.push({ layer: name, key: r.key, ord: r.ord, text: r.text });
    }
  }
  return all.sort((a, b) => a.ord - b.ord);
}

// 틀 = { parts: [앞, 사이1, ..., 뒤] } (행 n개면 parts n+1개) 또는 { head, sep, tail } (구분자 1가지)
function frameParts(frame, n) {
  if (Array.isArray(frame.parts)) {
    if (frame.parts.some(p => typeof p !== 'string')) fail('FRAME', '틀 parts 에 문자열 아닌 값');
    if (frame.parts.length !== n + 1) fail('FRAME_COUNT', `틀 자리 ${frame.parts.length - 1}개, 행 ${n}개`);
    return frame.parts;
  }
  if (typeof frame.head === 'string' && typeof frame.tail === 'string' && typeof frame.sep === 'string') {
    if (n === 0) return [frame.head + frame.tail];
    return [frame.head, ...Array(n - 1).fill(frame.sep), frame.tail];
  }
  return fail('FRAME', '틀은 parts 배열 또는 head, sep, tail 3칸');
}

// ---- 요구 원장 판(개선안 20261205161958_SELF, 2026-12-05) ----
//   신규 프로젝트(kind greenfield, generative. 플랜 3.8)면 AS-IS 의존 행을 요구 원장 판 문장으로 바꿔 합침
//   전환(conversion, 값 없음)은 spec 을 읽지 않음 → NSCM 합친 결과 바이트 같음(게이트 6)
//   opts.kind     = 프로젝트 종류(없으면 manifest.kind)
//   opts.spec     = [{ file, key, text?, drop?, status, specPath? }] 또는 loadSpecIndex() 결과
//                   key '*' = 파일 전체(whole, text). text 없음 + drop 없음 = 판 문장 미작성(원문 유지, 보고 TEXT_PENDING)
//                   status '확정' 이 아니면 초안. '대상 아님' 이 들어 있고 text 가 없으면 그 행을 뺌
//                   파일 전체 판(key '*')이 대상 아님이면 merge 는 null, mergeAll 결과에서 그 파일을 뺌(보고 DROP)
//   opts.specAutoConfirm = true 면 초안을 확정으로 봄(시험용)
//   opts.specReport = 배열이면 바꾼 행마다 { file, key, action, status, draft } 를 넣음
const SPEC_KINDS = ['greenfield', 'generative'];
function isSpecKind(kind) { return SPEC_KINDS.includes(kind); }

// CSV 1줄 이상 글자 → 행 배열(따옴표 안 쉼표, 줄바꿈, "" 처리)
function parseCsv(text) {
  const s = String(text).replace(/^﻿/, '');
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.length > 1 || r[0] !== '');
}

// spec_draft_index.csv(열 항목, 파일, 분류, 판 파일, 상태) → spec 배열. 판 문장(text)은 색인에 없음
//   opts.textFile(spec_text.json 경로, 객체 { rows }, 배열)을 주면 file, item(색인 항목)으로 짝지어
//   key = 합치기 행 키(빈 값이면 색인 항목 그대로), text = 교체 문장을 채움. textFile 없으면 종전 결과(개선안 20261216105716_SELF)
function loadSpecTextMap(src, read) {
  const j = Array.isArray(src) ? src : readJsonSrc(src, read, '요구 원장 판 문장(spec_text.json)');
  const list = Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : fail('SPEC', '요구 원장 판 문장에 rows 배열 없음');
  const m = new Map();
  for (const t of list) {
    if (!t || typeof t.file !== 'string' || typeof t.item !== 'string') continue;
    const k = t.file + '\u0000' + t.item;
    if (m.has(k)) fail('SPEC', `요구 원장 판 문장에 같은 항목 '${t.item}' 2개 (${t.file})`);
    m.set(k, t);
  }
  return m;
}
function loadSpecIndex(src, opts) {
  const read = reader(opts);
  const text = Buffer.isBuffer(src) ? src.toString('utf8') : /\r|\n|,/.test(String(src)) ? String(src) : read(String(src)).toString('utf8');
  const rows = parseCsv(text);
  if (!rows.length) fail('SPEC', '요구 원장 판 색인이 비어 있음');
  const head = rows[0];
  const col = n => { const i = head.indexOf(n); if (i < 0) fail('SPEC', `요구 원장 판 색인에 '${n}' 열 없음`); return i; };
  const ci = { key: col('항목'), file: col('파일'), layer: col('분류'), specPath: col('판 파일'), status: col('상태') };
  const out = rows.slice(1).map(r => ({ key: r[ci.key], file: r[ci.file], layer: r[ci.layer], specPath: r[ci.specPath], status: r[ci.status] }));
  const tf = opts && opts.textFile;
  if (tf === undefined || tf === null || tf === '') return out;
  const tm = loadSpecTextMap(tf, read);
  return out.map(s => {
    const t = tm.get(s.file + '\u0000' + s.key);
    if (!t) return s;
    const r = { ...s, item: s.key };
    if (typeof t.key === 'string' && t.key !== '') r.key = t.key;
    if (typeof t.text === 'string') r.text = t.text;
    return r;
  });
}

function specFor(e, o) {
  const kind = o.kind;
  if (!isSpecKind(kind) || !Array.isArray(o.spec)) return null;
  const list = o.spec.filter(s => s && s.file === e.file);
  return list.length ? list : null;
}
function specStatus(s, o) {
  const st = typeof s.status === 'string' && s.status ? s.status : '초안';
  const confirmed = st === '확정' || !!o.specAutoConfirm;
  return { status: confirmed ? '확정' : st, draft: !confirmed };
}
function specNote(o, e, s, action) {
  if (!Array.isArray(o.specReport)) return;
  const st = specStatus(s, o);
  o.specReport.push({ file: e.file, key: s.key, action, status: st.status, draft: st.draft });
}
function specDrop(s) { return s.drop === true || (typeof s.text !== 'string' && typeof s.status === 'string' && s.status.includes('대상 아님')); }

// whole, text 파일 전체 판: key '*' 또는 그 파일 항목 1개
//   대상 아님(specDrop)이면 { drop: true } → merge 는 null, mergeAll 결과에서 뺌(개선안 20261213115852_SELF)
function wholeSpec(e, o) {
  const list = specFor(e, o);
  if (!list) return null;
  const s = list.find(x => x.key === '*') || (list.length === 1 ? list[0] : null);
  if (!s) return null;
  if (typeof s.text !== 'string') {
    if (specDrop(s)) { specNote(o, e, s, 'DROP'); return { drop: true }; }
    specNote(o, e, s, 'TEXT_PENDING'); return null;
  }
  specNote(o, e, s, 'SWAP');
  return s;
}

// rows 행 판 적용: 바꿀 행은 text 교체, 뺄 행은 drop 표시
function applyRowSpec(e, o, rows) {
  const list = specFor(e, o);
  if (!list) return rows;
  const byKey = new Map();
  for (const s of list) {
    if (s.key === '*') continue;
    if (byKey.has(s.key)) fail('SPEC', `요구 원장 판에 같은 행 키 '${s.key}' 2개 (${e.file})`);
    byKey.set(s.key, s);
  }
  const keys = new Set(rows.map(r => r.key));
  for (const k of byKey.keys()) if (!keys.has(k)) specNote(o, e, byKey.get(k), 'NO_ROW');
  return rows.map(r => {
    const s = byKey.get(r.key);
    if (!s) return r;
    if (typeof s.text === 'string') { specNote(o, e, s, 'SWAP'); return { ...r, text: s.text, spec: true }; }
    if (specDrop(s)) { specNote(o, e, s, 'DROP'); return { ...r, drop: true }; }
    specNote(o, e, s, 'TEXT_PENDING');
    return r;
  });
}

// 뺀 행이 있을 때 틀 조각 이어 붙이기: 뺀 행과 그 뒤 구분자(마지막 행이면 앞 구분자)를 같이 뺌
function joinRows(parts, texts, dropped) {
  const tok = [{ t: parts[0] }];
  texts.forEach((t, i) => { tok.push({ t, row: true, drop: dropped[i] }); tok.push({ t: parts[i + 1] }); });
  for (let i = tok.length - 2; i >= 1; i--) {
    if (!tok[i].row || !tok[i].drop) continue;
    const later = tok.slice(i + 1).some(x => x.row);
    if (later) tok.splice(i, 2);
    else if (tok.slice(0, i).some(x => x.row)) tok.splice(i - 1, 2);
    else tok.splice(i, 1);
  }
  return tok.map(x => x.t).join('');
}

// 한 파일 합치기 → Buffer
function merge(manifest, values, opts) {
  const o0 = opts || {};
  const o = o0.kind || !manifest || typeof manifest.kind !== 'string' ? o0 : { ...o0, kind: manifest.kind };
  const e = pickEntry(manifest, o);
  const read = reader(o);
  const where = e.file || '(file 없음)';
  if (!MODES.includes(e.mode)) fail('MODE', `mode 는 whole, rows, text 임: ${e.mode} (${where})`);

  if (e.mode === 'whole') {
    if (e.layer && !LAYERS.includes(e.layer)) fail('LAYER', `모르는 계층 '${e.layer}' (${where})`);
    const ws = wholeSpec(e, o);
    if (ws && ws.drop) return null;
    if (ws) return Buffer.from(ws.text, 'utf8');
    if (Buffer.isBuffer(e.content)) return Buffer.from(e.content);
    if (typeof e.content === 'string') return Buffer.from(e.content, 'utf8');
    if (typeof e.path === 'string') return Buffer.from(read(e.path));
    return fail('MANIFEST', `whole 항목에 content 또는 path 없음 (${where})`);
  }

  if (e.encoding && e.encoding !== 'utf-8') fail('ENCODING', `rows, text 는 utf-8 만 씀: ${e.encoding} (${where})`);
  const nl = eolStr(e.eol);
  if (typeof e.bom !== 'boolean' || typeof e.final_newline !== 'boolean') fail('MANIFEST', `bom, final_newline 은 true/false (${where})`);
  const names = o.names || null;
  let text;

  if (e.mode === 'text') {
    if (e.layer && !LAYERS.includes(e.layer)) fail('LAYER', `모르는 계층 '${e.layer}' (${where})`);
    const ts = wholeSpec(e, o);
    if (ts && ts.drop) return null;
    const tpl = ts ? ts.text
      : typeof e.content === 'string' ? e.content
      : Buffer.isBuffer(e.content) ? stripBomText(e.content)
      : typeof e.path === 'string' ? stripBomText(read(e.path))
      : fail('MANIFEST', `text 항목에 content 또는 path 없음 (${where})`);
    text = renderText(tpl, values, { names, where });
  } else {
    const rows = applyRowSpec(e, o, collectRows(e, read));
    const frame = readJsonSrc(e.frame, read, '틀');
    const parts = frameParts(frame, rows.length);
    const texts = rows.map(r => (r.layer === 'BASE-TPL' && !r.drop ? renderText(r.text, values, { names, where: `${where} 행 ${r.key}` }) : r.text));
    if (rows.some(r => r.drop) && Array.isArray(frame.parts)) {
      text = joinRows(parts, texts, rows.map(r => !!r.drop));
    } else {
      const keep = texts.filter((_, j) => !rows[j].drop);
      const kp = keep.length === texts.length ? parts : frameParts(frame, keep.length);
      let s = kp[0];
      keep.forEach((t, i) => { s += t + kp[i + 1]; });
      text = s;
    }
  }

  checkEol(text, e.eol, where);
  text = applyFinal(text, nl, e.final_newline);
  const body = Buffer.from(text, 'utf8');
  return e.bom ? Buffer.concat([BOM, body]) : body;
}

// manifest.files 전체 합치기. sha256 칸이 있으면 같은지 match 로 냄(다르면 오류로 멈추지 않고 match false)
function mergeAll(manifest, values, opts) {
  if (!manifest || !Array.isArray(manifest.files)) fail('MANIFEST', 'manifest.files 배열 없음');
  const o = opts || {};
  const kind = o.kind || (typeof manifest.kind === 'string' ? manifest.kind : undefined);
  const seen = new Set();
  const out = [];
  for (const e of manifest.files) {
    if (seen.has(e.file)) fail('MANIFEST', `같은 file 두 항목: ${e.file}`);
    seen.add(e.file);
    const rep = [];
    const bytes = merge(e, values, { ...o, kind, specReport: rep });
    if (Array.isArray(o.specReport)) o.specReport.push(...rep);
    if (bytes === null) continue; // 파일 전체 판이 대상 아님 → 결과에서 뺌
    out.push(mergeOne(e, bytes, rep));
  }
  return out;
}
function mergeOne(e, bytes, rep) {
  const h = sha256(bytes);
  const out = { file: e.file, bytes, sha256: h, bytesLen: bytes.length, match: e.sha256 ? e.sha256 === h : null };
  if (rep.length) { out.spec = rep; out.specDraft = rep.filter(r => r.draft && r.action !== 'NO_ROW').length; }
  return out;
}

// 계층 분리: whole = 원문 바이트 사본
function splitWhole(original, layer) {
  if (layer && !LAYERS.includes(layer)) fail('LAYER', `모르는 계층 '${layer}'`);
  return { layer: layer || 'PROJECT', content: Buffer.from(original) };
}

// 계층 분리: rows
//   original = 원문 바이트. ranges = [{ key, layer, start, end, group? }] (BOM 뺀 글자 기준 위치, end 는 포함하지 않음)
//   group 이 같은 행끼리(없으면 전체 1묶음) 사이 구분자가 2가지 이상이면 SEP_MIXED 오류 → 그 파일은 whole 로 둠
//   BASE-TPL 행 text 는 원문 '{{' 를 이스케이프함. 자리표시로 값을 바꾸는 일은 이 함수 밖
//   돌려주는 값: { frame: { parts }, layers: { 계층: [{ key, ord, text }] }, format }
function splitRows(original, ranges, opts) {
  const o = opts || {};
  const buf = Buffer.isBuffer(original) ? original : Buffer.from(String(original), 'utf8');
  const fmt = detectFormat(buf);
  if (fmt.encoding !== 'utf-8') fail('ENCODING', '원문이 utf-8 이 아님 → whole');
  if (fmt.eol === 'MIXED') fail('EOL_MIXED', `원문 줄바꿈 섞임(CRLF ${fmt.crlf}, LF ${fmt.lf}) → whole`);
  if (buf.includes(0x0D) && fmt.crlf !== (buf.toString('latin1').match(/\r/g) || []).length) fail('EOL_MIXED', '원문에 CR 단독 → whole');
  const text = stripBomText(buf);
  const rs = (ranges || []).map((r, i) => ({ ...r, i })).sort((a, b) => a.start - b.start);
  const keys = new Set();
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i];
    if (typeof r.key !== 'string' || !LAYERS.includes(r.layer)) fail('ROW', `행 ${r.i} key 또는 layer 오류`);
    if (!(Number.isInteger(r.start) && Number.isInteger(r.end) && r.start >= 0 && r.end >= r.start && r.end <= text.length)) fail('ROW', `행 '${r.key}' 범위 오류 ${r.start}~${r.end}`);
    if (i > 0 && r.start < rs[i - 1].end) fail('ROW', `행 '${rs[i - 1].key}', '${r.key}' 범위 겹침`);
    if (keys.has(r.key)) fail('DUP_KEY', `같은 행 키 '${r.key}'`);
    keys.add(r.key);
  }
  const parts = [];
  let pos = 0;
  for (const r of rs) { parts.push(text.slice(pos, r.start)); pos = r.end; }
  parts.push(text.slice(pos));
  // 같은 group 안 이웃 행 사이 구분자
  const sepByGroup = new Map();
  for (let i = 1; i < rs.length; i++) {
    const g = rs[i].group === undefined ? '' : String(rs[i].group);
    const gp = rs[i - 1].group === undefined ? '' : String(rs[i - 1].group);
    if (g !== gp) continue;
    const sep = parts[i];
    if (!sepByGroup.has(g)) sepByGroup.set(g, new Set());
    sepByGroup.get(g).add(sep);
  }
  if (!o.allowMixedSep) {
    for (const [g, set] of sepByGroup) {
      if (set.size > 1) fail('SEP_MIXED', `배열${g ? ` '${g}'` : ''} 안 구분자 ${set.size}가지 → whole`);
    }
  }
  const layers = {};
  rs.forEach((r, i) => {
    const t = text.slice(r.start, r.end);
    (layers[r.layer] = layers[r.layer] || []).push({ key: r.key, ord: (i + 1) * 10, text: r.layer === 'BASE-TPL' ? escapeText(t) : t });
  });
  return {
    frame: { parts },
    layers,
    format: { eol: fmt.eol === 'NONE' ? (o.eol || 'LF') : fmt.eol, bom: fmt.bom, final_newline: fmt.final_newline, encoding: 'utf-8', sha256: sha256(buf), bytes: buf.length },
  };
}

module.exports = { merge, mergeAll, splitRows, splitWhole, renderText, escapeText, detectFormat, sha256, MergeError, LAYERS, MODES, RESERVED, loadSpecIndex, parseCsv, isSpecKind, SPEC_KINDS };

// ---- 자체 시험(합성 표본). 시험 파일 test/t_vibe_merge.js 는 개선안 20261202204454_SELF 몫 ----
function selftest() {
  let pass = 0, failN = 0;
  const ok = (name, cond) => { if (cond) { pass++; console.log('PASS ' + name); } else { failN++; console.log('FAIL ' + name); } };
  const throwsCode = (name, fn, code) => { try { fn(); ok(name, false); } catch (e) { ok(name + ` (${e.code})`, e instanceof MergeError && e.code === code); } };
  const vals = { values: { feRoot: 'nscm-fe', 'screen.DMF0004': 'DMF0004' } };

  // text: 값 치환, lb 이스케이프, 바꾼 값 다시 안 훑음
  ok('text 치환', renderText('a {{feRoot}} b {{screen.DMF0004}}', vals) === 'a nscm-fe b DMF0004');
  ok('lb → {{', renderText('x {{lb}}y}} z', vals) === 'x {{y}} z');
  ok('값 안 {{ 다시 안 훑음', renderText('{{a}}', { a: '{{feRoot}}' }) === '{{feRoot}}');
  ok('escape 왕복 {{{', renderText(escapeText('p {{{q}} r'), {}) === 'p {{{q}} r');
  throwsCode('값 빠짐', () => renderText('{{nope}}', vals), 'MISSING_VALUE');
  throwsCode('모르는 자리표시(사전)', () => renderText('{{nope}}', vals, { names: ['feRoot'] }), 'UNKNOWN_NAME');
  throwsCode('형식 아닌 {{', () => renderText('a {{ b', vals), 'BAD_PLACEHOLDER');
  throwsCode('예약어 lb 값', () => renderText('x', { lb: '{' }), 'RESERVED');

  // text 파일: BOM, CRLF, 끝 줄바꿈 없음
  const tEntry = { file: 't.md', mode: 'text', layer: 'BASE-TPL', eol: 'CRLF', bom: true, final_newline: false, content: 'L1 {{feRoot}}\r\nL2\r\n' };
  const tOut = merge(tEntry, vals);
  ok('text BOM CRLF 끝 줄바꿈 없음', tOut.equals(Buffer.concat([BOM, Buffer.from('L1 nscm-fe\r\nL2', 'utf8')])));
  throwsCode('text 줄바꿈 섞임', () => merge({ ...tEntry, content: 'a\r\nb\n' }, vals), 'EOL_MIXED');

  // rows 왕복: CRLF + BOM + 끝 줄바꿈, 행 순서 복원, BASE-TPL 원문 {{ 이스케이프
  const orig = Buffer.concat([BOM, Buffer.from('id,v\r\nR1,a\r\nR2,{{x}}\r\nR3,c\r\n', 'utf8')]);
  const t = stripBomText(orig);
  const rg = ['R1', 'R2', 'R3'].map(k => { const s = t.indexOf(k + ','); return { key: k, start: s, end: t.indexOf('\r\n', s) }; });
  rg[0].layer = 'PROJECT'; rg[1].layer = 'BASE-TPL'; rg[2].layer = 'BASE';
  const sp = splitRows(orig, rg);
  const rEntry = { file: 'r.csv', mode: 'rows', frame: sp.frame, layers: sp.layers, ...sp.format };
  const rOut = merge(rEntry, vals);
  ok('rows 왕복 바이트 같음', rOut.equals(orig));
  ok('rows 계층 순서와 무관하게 ord 순', sp.layers.BASE[0].ord === 30 && sp.layers.PROJECT[0].ord === 10);
  ok('rows {head,sep,tail} 틀', merge({ ...rEntry, frame: { head: sp.frame.parts[0], sep: '\r\n', tail: sp.frame.parts[3] } }, vals).equals(orig));
  throwsCode('같은 키 두 계층', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R1', ord: 40, text: 'z' }] } }, vals), 'DUP_KEY');
  throwsCode('같은 ord', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R9', ord: 20, text: 'z' }] } }, vals), 'DUP_ORD');
  throwsCode('행 수와 틀 자리 수 차이', () => merge({ ...rEntry, layers: { ...sp.layers, PACK: [{ key: 'R9', ord: 40, text: 'z' }] } }, vals), 'FRAME_COUNT');
  throwsCode('모르는 계층', () => merge({ ...rEntry, layers: { ...sp.layers, CORE: [] } }, vals), 'LAYER');
  throwsCode('구분자 2가지', () => splitRows(Buffer.from('[1,2, 3]'), [{ key: 'a', layer: 'BASE', start: 1, end: 2 }, { key: 'b', layer: 'BASE', start: 3, end: 4 }, { key: 'c', layer: 'BASE', start: 6, end: 7 }]), 'SEP_MIXED');
  throwsCode('원문 줄바꿈 섞임', () => splitRows(Buffer.from('a\r\nb\nc'), []), 'EOL_MIXED');

  // whole: 바이트 그대로(LF, 끝 줄바꿈 없음, 깨진 utf-8 포함)
  const wb = Buffer.from([0x61, 0x0A, 0xFF, 0x62]);
  ok('whole 바이트 그대로', merge({ file: 'w.bin', mode: 'whole', layer: 'PROJECT', content: wb }, vals).equals(wb));
  const all = mergeAll({ files: [{ ...rEntry, sha256: sha256(orig) }, { file: 'w.bin', mode: 'whole', content: wb, sha256: '0' }] }, vals);
  ok('mergeAll sha256 대조', all[0].match === true && all[1].match === false);
  const f = detectFormat(orig);
  ok('detectFormat', f.bom && f.eol === 'CRLF' && f.final_newline && f.encoding === 'utf-8');

  console.log(failN ? `SOME FAIL ${failN}/${pass + failN}` : `ALL PASS ${pass}/${pass}`);
  return failN === 0;
}

if (require.main === module) {
  if (process.argv.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  console.log('사용: node vibe-merge.js --selftest');
}
