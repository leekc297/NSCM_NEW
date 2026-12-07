'use strict';
// DataWindow export(.srd) 구문 스캐너
// 원본: SAMWON_PartnerERP/scripts/pb-analysis/lib/dwsyntax.js (2026-12-02 검토, samwon_tool_review.md 6절 '그대로 흡수')
// 흡수 때 바꾼 점
//  - 이름 정규식 \w → [\p{L}\p{N}_] + u 플래그(한글 이름 잘림 결함, samwon_tool_review.md 4절)
//  - 첫 줄 BOM 제거, release 줄 판 기록. 모르는 판도 멈추지 않고 releaseKnown=false 로 기록
//  - 요소, 속성마다 원문 위치(offset)와 줄 번호(line) 기록
// 구문: release N; 요소명(속성=값 ...) 요소명(...) ...
// 문자열은 "..." 이고 ~ 가 이스케이프 문자임 (~" ~t ~r ~n ~~)

// pb_gap.md 2절 실측 판(10.5 2,235개, 8 115개, 5 2개). 이 밖의 판은 기록만 하고 계속 읽음
const KNOWN_RELEASES = new Set(['5', '8', '10.5']);

function readQuoted(s, i) {
  let out = '';
  i++;
  const n = s.length;
  while (i < n) {
    const c = s[i];
    if (c === '~') {
      const x = s[i + 1];
      if (x === undefined) break;
      if (x === 't') out += '\t';
      else if (x === 'n') out += '\n';
      else if (x === 'r') out += '\r';
      else out += x;
      i += 2;
      continue;
    }
    if (c === '"') return { value: out, end: i + 1, closed: true };
    out += c;
    i++;
  }
  return { value: out, end: i, closed: false };
}

// s[i] === '(' 에서 시작해 짝이 맞는 ')' 다음 위치를 돌려줌
function matchParen(s, i) {
  let depth = 0;
  const n = s.length;
  while (i < n) {
    const c = s[i];
    if (c === '"') {
      const q = readQuoted(s, i);
      i = q.end;
      if (!q.closed) return { end: n, closed: false };
      continue;
    }
    if (c === '(') depth++;
    else if (c === ')') {
      depth--;
      if (depth === 0) return { end: i + 1, closed: true };
    }
    i++;
  }
  return { end: n, closed: false };
}

const isWs = c => c === ' ' || c === '\t' || c === '\r' || c === '\n';
const KEY_RE = /[\p{L}_][\p{L}\p{N}_.]*/uy;

// "key=value key=value" 를 [key, value, kind, offset] 배열로 바꿈. 같은 key 가 반복되므로 배열로 둠
// base = s 가 원문에서 시작하는 위치. offset = 원문 기준 key 위치
// kind: flag(값 없음) | string("...") | group((...)) | bare(따옴표 없는 값)
function parseProps(s, base = 0) {
  const out = [];
  const n = s.length;
  let i = 0;
  while (i < n) {
    while (i < n && isWs(s[i])) i++;
    if (i >= n) break;
    KEY_RE.lastIndex = i;
    const m = KEY_RE.exec(s);
    if (!m) { i++; continue; }
    const key = m[0];
    const at = base + i;
    i += key.length;
    let j = i;
    while (j < n && (s[j] === ' ' || s[j] === '\t')) j++;
    if (s[j] !== '=') { out.push([key, true, 'flag', at]); continue; }
    j++;
    while (j < n && (s[j] === ' ' || s[j] === '\t')) j++;
    if (s[j] === '"') {
      const q = readQuoted(s, j);
      out.push([key, q.value, 'string', at]);
      i = q.end;
    } else if (s[j] === '(') {
      const p = matchParen(s, j);
      const v = s.slice(j + 1, p.closed ? p.end - 1 : p.end);
      const e = [key, v, 'group', at];
      e.valueOffset = base + j + 1;
      out.push(e);
      i = p.end;
    } else {
      let k = j, d = 0;
      while (k < n) {
        const c = s[k];
        if (c === '(') d++;
        else if (c === ')') { if (d === 0) break; d--; }
        else if (d === 0 && isWs(c)) break;
        k++;
      }
      out.push([key, s.slice(j, k), 'bare', at]);
      i = k;
    }
  }
  return out;
}

const propsToObject = pairs => {
  const o = {};
  for (const [k, v] of pairs) if (!(k in o)) o[k] = v;
  return o;
};

// 원문 위치 → 줄 번호(1부터)
function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  return offset => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= offset) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
}

const ELEMENT_RE = /([\p{L}_][\p{L}\p{N}_.]*)[ \t]*\(/uy;

// 최상위 요소 목록. closed=false 는 export 가 중간에 잘린 요소임
// 돌려주는 값: { release, releaseKnown, releaseLine, elements[{type,name,body,bodyOffset,offset,line,closed}], lineOf, text, warnings }
function parseElements(raw) {
  const text = String(raw).replace(/^﻿/, '');
  const lineOf = lineIndex(text);
  const els = [];
  const warnings = [];
  let i = 0;
  const n = text.length;
  let release = '';
  let releaseLine = 0;
  const rel = /^\s*release\s+([^;\s]+)\s*;/.exec(text);
  if (rel) {
    release = rel[1];
    releaseLine = lineOf(rel[0].indexOf('release'));
    i = rel[0].length;
  } else {
    warnings.push('release 줄 없음');
  }
  const releaseKnown = KNOWN_RELEASES.has(release);
  if (release && !releaseKnown) warnings.push(`모르는 판 release ${release}: 같은 규칙으로 계속 읽음`);
  while (i < n) {
    while (i < n && isWs(text[i])) i++;
    if (i >= n) break;
    ELEMENT_RE.lastIndex = i;
    const m = ELEMENT_RE.exec(text);
    if (!m) {
      const nl = text.indexOf('\n', i);
      if (nl < 0) break;
      i = nl + 1;
      continue;
    }
    const open = i + m[0].length - 1;
    const p = matchParen(text, open);
    els.push({
      type: m[1].toLowerCase(),
      rawType: m[1],
      body: text.slice(open + 1, p.closed ? p.end - 1 : p.end),
      bodyOffset: open + 1,
      offset: i,
      line: lineOf(i),
      closed: p.closed,
    });
    if (!p.closed) warnings.push(`${lineOf(i)}행 ${m[1]} 요소 닫는 괄호 없음(잘린 파일)`);
    i = p.end;
  }
  return { release, releaseKnown, releaseLine, elements: els, lineOf, text, warnings };
}

module.exports = { KNOWN_RELEASES, readQuoted, matchParen, parseProps, propsToObject, parseElements, lineIndex };
