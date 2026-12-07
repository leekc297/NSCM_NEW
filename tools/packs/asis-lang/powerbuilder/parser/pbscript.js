'use strict';
// PowerBuilder 내보낸 소스 해석기(srw, sru, srf, srm, sra, srs, srp, srj)
// 원본: SAMWON_PartnerERP scripts/pb-analysis/lib/pbscript.js 흡수(2026-12-04, 개선안 20261204230920_SELF)
// 바꾼 점(근거 Doc/vm_multi_project/p0/samwon_tool_review.md 3·4절, pb_gap.md 3·4절)
//  - 이름 문자 = [\p{L}\p{N}_$#] + u 플래그(한글 이름 잘림 수정)
//  - 이벤트 전부 출력: 스크립트 있는 이벤트와 type 블록 안 사용자 이벤트 선언을 줄마다 1행, 줄 번호, pbm_* 연결, call super
//  - 컨트롤 전부 출력: 이름, 클래스, 조상 컨트롤, 부모, 줄, 속성, 숨김(visible=false), OLE 표시
//  - 액션마다 줄 번호. 임베디드 SQL 은 ';' 기준 문장 단위(여러 줄 문장 포함)와 호스트 변수
//  - srs 구조체 필드, srp 파이프라인 구간과 열, srj 빌드 설정 줄, 변수·외부 함수 선언 블록

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const S = require('./sql');

const ID = S.ID;
const IDS = ID + '+';
const REF = '[\\p{L}\\p{N}_$#.\\[\\]]+'; // dw_1, tab_1.tabpage_1.dw_1, idw[1]

// ---------- 주석 제거 + 문자열 밖 ';' 위치 (줄바꿈 수 유지) ----------
function scanCode(src) {
  let code = '';
  const semis = [];
  const n = src.length;
  let i = 0;
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      const end = e < 0 ? n : e + 2;
      for (let k = i; k < end; k++) if (src[k] === '\n') code += '\n';
      i = end;
      continue;
    }
    if (c === '"' || c === "'") {
      const q = c;
      code += c;
      i++;
      while (i < n) {
        const d = src[i];
        if (d === '~') { code += d + (src[i + 1] || ''); i += 2; continue; }
        code += d;
        i++;
        if (d === q) break;
        if (d === '\n') break; // 닫히지 않은 따옴표는 줄 끝에서 끊음
      }
      continue;
    }
    if (c === ';') semis.push(code.length);
    code += c;
    i++;
  }
  return { code, semis };
}

// 위치 → 줄 번호(baseLine 부터)
function lineMapper(code, baseLine) {
  const nl = [];
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') nl.push(i);
  return idx => {
    let lo = 0, hi = nl.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (nl[mid] < idx) lo = mid + 1; else hi = mid; }
    return baseLine + lo;
  };
}

// ---------- 임베디드 SQL 문장 ----------
function findSqlStatements(code, semis, baseLine = 1) {
  const lineOf = lineMapper(code, baseLine);
  const out = [];
  let prev = 0;
  for (const pos of semis) {
    const start = prev;
    const chunk = code.slice(start, pos);
    prev = pos + 1;
    let off = 0;
    for (const ln of chunk.split('\n')) {
      const lead = ln.length - ln.trimStart().length;
      const restRaw = chunk.slice(off + lead);
      const rest = restRaw.trim();
      // 빈 줄로 시작하면 다음 글자 위치를 문장 시작 줄로 씀
      const at = start + off + lead + (restRaw.length - restRaw.trimStart().length);
      off += ln.length + 1;
      if (!rest) break;
      const kind = S.classifyStatement(rest);
      if (kind) {
        const st = S.parseStatement(rest, kind);
        st.line = lineOf(at);
        st.endLine = lineOf(pos);
        out.push(st);
        break;
      }
    }
  }
  return out;
}

// ---------- 스크립트 분석 ----------
function matchCallArgs(code, openIdx) {
  let d = 0, i = openIdx;
  for (; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "'") {
      i++;
      while (i < code.length && code[i] !== c) { if (code[i] === '~') i++; i++; }
      continue;
    }
    if (c === '(') d++;
    else if (c === ')') { d--; if (d === 0) break; }
  }
  return code.slice(openIdx + 1, i).replace(/\s+/g, ' ').trim();
}

function splitArgs(args) {
  const out = [];
  let d = 0, cur = '', q = '';
  for (let i = 0; i < args.length; i++) {
    const c = args[i];
    if (q) { cur += c; if (c === '~') { cur += args[++i] || ''; continue; } if (c === q) q = ''; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '(') d++;
    if (c === ')') d--;
    if (c === ',' && d === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const NB = '(?<![\\p{L}\\p{N}_$#])'; // 이름 앞 경계(한글 포함)
const RE_RETRIEVE = new RegExp('(' + REF + ')\\s*\\.\\s*retrieve\\s*\\(', 'giu');
const RE_UPDATE = new RegExp('(' + REF + ')\\s*\\.\\s*update\\s*\\(', 'giu');
const RE_DATAOBJECT = new RegExp('(' + REF + ')\\s*\\.\\s*dataobject\\s*=\\s*([\'"])(' + IDS + ')\\2', 'giu');
const RE_OPEN = new RegExp(NB + '(open|openwithparm|opensheet|opensheetwithparm|openuserobject|openuserobjectwithparm)\\s*\\(', 'giu');
const RE_WIN = new RegExp(NB + '(w_' + IDS + ')(?!\\s*[.`])', 'giu');
const RE_FUNC_CALL = new RegExp(NB + '((?:f|uf|wf|gf|of|uof)_' + IDS + ')\\s*\\(', 'giu');
const RE_EVENT_CALL = new RegExp('(?:(' + REF + ')\\s*\\.\\s*)?(trigger|post)event\\s*\\(\\s*(?:([\'"])(' + IDS + ')\\3|(' + IDS + ')!)', 'giu');
const RE_MSG = new RegExp(NB + '(messagebox|f_messagebox' + ID + '*)\\s*\\(', 'giu');

function analyzeScript(body, ctx = {}, baseLine = 1) {
  const { code, semis } = scanCode(body);
  const lineOf = lineMapper(code, baseLine);
  const a = {
    statements: [], retrieves: [], updates: [], sql: [], sps: [], execs: [], dynamicSql: [],
    commits: [], rollbacks: [], dataobjects: [], openCalls: [], opens: [], funcs: [], events: [], messages: [],
  };
  let m;

  RE_RETRIEVE.lastIndex = 0;
  while ((m = RE_RETRIEVE.exec(code))) {
    a.retrieves.push({ target: m[1].toLowerCase(), args: matchCallArgs(code, m.index + m[0].length - 1), line: lineOf(m.index) });
  }
  RE_UPDATE.lastIndex = 0;
  while ((m = RE_UPDATE.exec(code))) a.updates.push({ target: m[1].toLowerCase(), line: lineOf(m.index) });

  for (const st of findSqlStatements(code, semis, baseLine)) {
    a.statements.push(st);
    if (st.kind === 'COMMIT') a.commits.push(st.line);
    else if (st.kind === 'ROLLBACK') a.rollbacks.push(st.line);
    else if (st.kind === 'DYNAMIC') a.dynamicSql.push({ line: st.line, text: st.text });
    else if (st.kind === 'SP') a.sps.push({ name: st.sp || '', decl: st.decl, params: st.params || [], hostVars: st.hostVars, line: st.line, text: st.text });
    else if (st.kind === 'EXEC') a.execs.push({ ref: st.ref, line: st.line, text: st.text });
    else if (st.kind === 'CURSOR' || st.kind === 'SELECT' || st.kind === 'INSERT' || st.kind === 'UPDATE' || st.kind === 'DELETE') {
      a.sql.push({ kind: st.kind === 'CURSOR' ? 'SELECT' : st.kind, cursor: st.kind === 'CURSOR' ? st.decl : '', tables: st.tables, hostVars: st.hostVars, into: st.into, line: st.line, endLine: st.endLine, text: st.text });
    }
  }

  RE_DATAOBJECT.lastIndex = 0;
  while ((m = RE_DATAOBJECT.exec(code))) a.dataobjects.push({ target: m[1].toLowerCase(), dw: m[3].toLowerCase(), line: lineOf(m.index) });

  RE_OPEN.lastIndex = 0;
  while ((m = RE_OPEN.exec(code))) {
    // 앞이 '.' 이면 객체 메서드(dw.open 등)라 제외
    if (/\.\s*$/.test(code.slice(Math.max(0, m.index - 3), m.index))) continue;
    const args = matchCallArgs(code, m.index + m[0].length - 1);
    const parts = splitArgs(args);
    const lit = parts.map(p => /^["']([^"']+)["']$/.exec(p)).find(Boolean);
    a.openCalls.push({ fn: m[1].toLowerCase(), args: parts, target: lit ? lit[1].toLowerCase() : (parts[0] || '').toLowerCase(), line: lineOf(m.index) });
  }

  if (ctx.windows) {
    const seenW = new Set();
    RE_WIN.lastIndex = 0;
    while ((m = RE_WIN.exec(code))) {
      const w = m[1].toLowerCase();
      if (w !== ctx.self && ctx.windows.has(w) && !seenW.has(w)) { seenW.add(w); a.opens.push({ window: w, line: lineOf(m.index) }); }
    }
  }

  const seenF = new Set();
  RE_FUNC_CALL.lastIndex = 0;
  while ((m = RE_FUNC_CALL.exec(code))) {
    const f = m[1].toLowerCase();
    if (!seenF.has(f)) { seenF.add(f); a.funcs.push({ name: f, line: lineOf(m.index) }); }
  }

  RE_EVENT_CALL.lastIndex = 0;
  while ((m = RE_EVENT_CALL.exec(code))) {
    a.events.push({ target: (m[1] || 'this').toLowerCase(), how: m[2].toLowerCase(), name: (m[4] || m[5] + '!').toLowerCase(), line: lineOf(m.index) });
  }

  RE_MSG.lastIndex = 0;
  while ((m = RE_MSG.exec(code))) a.messages.push({ fn: m[1].toLowerCase(), line: lineOf(m.index) });
  return a;
}

// ---------- 오브젝트 구조 ----------
const RE_HEADER = /^\$PB(Export\w+)\$(.*)$/;
const RE_GLOBAL_TYPE = new RegExp('^global type (' + IDS + ') from (\\S+)', 'iu');
const RE_TYPE = new RegExp('^type (' + IDS + ') from (\\S+) within (' + IDS + ')', 'iu');
const RE_FUNC = /^(?:(public|private|protected|global)\s+)?(function|subroutine)\s+(.+?)\s*;(.*)$/iu;
const RE_FUNC_NAME = new RegExp('(' + IDS + ')\\s*\\(', 'u');
const RE_EVENT = new RegExp('^event\\s+(?:type\\s+(\\S+)\\s+)?(?:(' + IDS + ')::)?(' + IDS + ')(?:\\s+(pbm_' + IDS + '))?\\s*(\\([^;]*\\))?\\s*;(.*)$', 'iu');
const RE_EVENT_DECL = new RegExp('^\\s*event\\s+(?:type\\s+(\\S+)\\s+)?(' + IDS + ')(?:\\s+(pbm_' + IDS + '))?\\s*(\\([^)]*\\))?(.*)$', 'iu');
const RE_CALL_SUPER = new RegExp('^\\s*call\\s+(super|' + IDS + '(?:`' + IDS + ')?)::(' + IDS + ')\\s*;', 'iu');
const RE_ON = /^on\s+\S+\s*$/iu;
const RE_PROP = new RegExp('^(?:[\\p{L}\\p{N}_$#\\[\\]]+\\s+)+?(' + IDS + ')(?:\\[\\])?\\s*=\\s*(.+)$', 'u');
const RE_FIELD = new RegExp('^(' + IDS + ')\\s+(' + IDS + ')(\\[[^\\]]*\\])?\\s*$', 'u');
const RE_BLOCK_START = /^(type variables|shared variables|global variables|variables|type prototypes|forward prototypes)\s*$/i;
const RE_BLOCK_END = /^end (variables|prototypes)\s*$/i;

const OLE_CLASSES = new Set(['olecustomcontrol', 'olecontrol', 'oleobject']);

function unquote(v) {
  v = String(v).trim();
  const m = /^"((?:[^"~]|~.)*)"/.exec(v);
  if (m) return m[1].replace(/~(.)/g, '$1');
  return v;
}

function parseArgs(paren) {
  if (!paren) return [];
  const inner = paren.replace(/^\(\s*|\s*\)$/g, '').trim();
  return inner ? splitArgs(inner) : [];
}

function parseObject(name, text, opts = {}) {
  const ext = (opts.ext || '').toLowerCase();
  const src = String(text).replace(/^\uFEFF/, '');
  // 줄바꿈 = CRLF, LF 만(단독 CR 은 줄 안 문자). 구현 B 와 같은 기준
  const lines = src.split('\n');
  // 잘린 파일의 마지막 비어 있지 않은 줄 = 끊긴 줄(원천 32,770바이트 파일은 끊긴 줄 뒤에도 CRLF 가 붙어 있음)
  let cutLast = -1;
  if (opts.truncated) for (let k = lines.length - 1; k >= 0; k--) if (lines[k].trim()) { cutLast = k; break; }
  const obj = {
    name: String(name).toLowerCase(), ext, ancestor: '', header: {}, lineCount: lines.length,
    truncatedBySize: !!opts.truncated, truncated: !!opts.truncated,
    props: {}, propLines: {}, declaredEvents: [], fields: [],
    controls: [], events: [], functions: [], variables: [], prototypes: [], unclosed: [],
  };
  let state = 'top';
  let current = null;   // 속성을 받는 블록(obj 또는 컨트롤)
  let owner = obj.name; // 뒤따르는 이벤트 주인
  let script = null;
  let blockScope = '';

  const startScript = (s, first, lineNo) => {
    script = { ...s, line: lineNo, endLine: 0, body: first, truncated: true, callSuper: null };
    const mm = RE_CALL_SUPER.exec(first);
    if (mm) script.callSuper = { target: mm[1].toLowerCase(), name: mm[2].toLowerCase() };
    state = 'script';
  };
  const closeScript = lineNo => {
    script.truncated = false;
    script.endLine = lineNo;
    delete script.endRe;
    (script.type === 'event' ? obj.events : obj.functions).push(script);
    script = null;
    state = 'top';
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i];
    const line = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (state === 'script') {
      if (script.endRe.test(line)) closeScript(lineNo);
      else script.body += '\n' + line;
      continue;
    }
    if (state === 'forward') { if (/^end forward\s*$/i.test(line)) state = 'top'; continue; }
    if (state === 'block') {
      if (RE_BLOCK_END.test(line)) { state = 'top'; continue; }
      const t = line.trim();
      if (!t || t.startsWith('//')) continue;
      if (/prototypes$/.test(blockScope)) obj.prototypes.push({ scope: blockScope, line: lineNo, text: t });
      else obj.variables.push({ scope: blockScope, line: lineNo, text: t });
      continue;
    }
    if (state === 'on') { if (/^end on\s*$/i.test(line)) state = 'top'; continue; }
    if (state === 'type') {
      if (/^end type\s*$/i.test(line)) { current.endLine = lineNo; state = 'top'; current = null; continue; }
      const t = line.trim();
      let d;
      if ((d = RE_EVENT_DECL.exec(t))) {
        const decl = { owner, name: d[2].toLowerCase(), returns: d[1] ? d[1].toLowerCase() : '', pbm: d[3] ? d[3].toLowerCase() : '', args: parseArgs(d[4]), line: lineNo };
        current.declaredEvents.push(decl);
        continue;
      }
      const isStruct = current.cls === 'structure' || (current === obj && (obj.ancestor === 'structure' || ext === 'srs'));
      if (isStruct && (d = RE_FIELD.exec(t))) {
        current.fields.push({ type: d[1].toLowerCase(), name: d[2], array: d[3] || '', line: lineNo });
        continue;
      }
      const p = RE_PROP.exec(t);
      if (p) {
        const k = p[1].toLowerCase();
        current.props[k] = unquote(p[2]);
        current.propLines[k] = lineNo;
      }
      continue;
    }

    // \uC798\uB9B0 \uD30C\uC77C \uB05D\uC5D0\uC11C \uC911\uAC04\uC5D0 \uB04A\uAE34 \uC904 = \uC0AC\uC2E4\uB85C \uC77D\uC9C0 \uC54A\uACE0 \uBBF8\uD574\uACB0 \uD45C\uC2DC 1\uD589(\uAC1C\uC120\uC548 20261205000556_SELF)
    if (i === cutLast) {
      obj.truncatedTail = { line: lineNo, what: '\uB04A\uAE34 \uC904', text: line.trim().slice(0, 200), status: '\uBBF8\uD574\uACB0' };
      break;
    }
    let m;
    if ((m = RE_HEADER.exec(line.replace(/^\uFEFF/, '')))) { obj.header[m[1]] = m[2].trim(); continue; }
    if (/^forward\s*$/i.test(line)) { state = 'forward'; continue; }
    if ((m = RE_BLOCK_START.exec(line))) { state = 'block'; blockScope = m[1].toLowerCase(); continue; }
    if (RE_ON.test(line)) { state = 'on'; continue; }
    if ((m = RE_GLOBAL_TYPE.exec(line))) {
      obj.ancestor = m[2].toLowerCase();
      obj.line = obj.line || lineNo;
      current = obj;
      owner = obj.name;
      state = 'type';
      continue;
    }
    if ((m = RE_TYPE.exec(line))) {
      const spec = m[2].toLowerCase();
      const tick = spec.indexOf('`');
      const ctl = {
        name: m[1].toLowerCase(),
        cls: tick < 0 ? spec : '',
        inherited: tick >= 0,
        ancestorObject: tick >= 0 ? spec.slice(0, tick) : '',
        ancestorControl: tick >= 0 ? spec.slice(tick + 1) : '',
        within: m[3].toLowerCase(),
        line: lineNo, endLine: 0,
        props: {}, propLines: {}, declaredEvents: [], fields: [],
      };
      obj.controls.push(ctl);
      current = ctl;
      owner = ctl.name;
      state = 'type';
      continue;
    }
    if ((m = RE_EVENT.exec(line))) {
      startScript({
        type: 'event', kind: 'script', owner: (m[2] || owner).toLowerCase(), name: m[3].toLowerCase(),
        returns: m[1] ? m[1].toLowerCase() : '', pbm: m[4] ? m[4].toLowerCase() : '', args: parseArgs(m[5]),
        endRe: /^end event\s*$/i,
      }, m[6], lineNo);
      continue;
    }
    if ((m = RE_FUNC.exec(line))) {
      const sig = m[3];
      const fn = RE_FUNC_NAME.exec(sig);
      startScript({
        type: 'function', owner: obj.name, access: (m[1] || '').toLowerCase(), fnKind: m[2].toLowerCase(),
        name: fn ? fn[1].toLowerCase() : sig, signature: sig.replace(/\s+/g, ' '),
        endRe: /^end (function|subroutine)\s*$/i,
      }, m[4], lineNo);
      continue;
    }
  }
  if (script) {
    delete script.endRe;
    obj.unclosed.push({ type: script.type, owner: script.owner, name: script.name, line: script.line });
    (script.type === 'event' ? obj.events : obj.functions).push(script);
    obj.truncated = true;
  }

  // 컨트롤 마무리: 숨김, OLE, dataobject
  for (const c of obj.controls) {
    const vis = (c.props.visible || '').toLowerCase();
    c.visible = vis !== 'false';
    c.hidden = vis === 'false';
    c.isOle = OLE_CLASSES.has(c.cls);
    c.dataobject = (c.props.dataobject || '').toLowerCase();
  }
  obj.isOle = OLE_CLASSES.has(obj.ancestor);

  // 이벤트: 스크립트 행에 선언(pbm, 인자, 반환형) 연결 + 스크립트 없는 선언도 1행
  const declKey = (o, n) => o + '::' + n;
  const decls = new Map();
  for (const holder of [obj, ...obj.controls]) for (const d of holder.declaredEvents) decls.set(declKey(d.owner, d.name), d);
  const scripted = new Set();
  for (const ev of obj.events) {
    const d = decls.get(declKey(ev.owner, ev.name));
    if (d) {
      ev.declLine = d.line;
      if (!ev.pbm) ev.pbm = d.pbm;
      if (!ev.args.length) ev.args = d.args;
      if (!ev.returns) ev.returns = d.returns;
      scripted.add(declKey(ev.owner, ev.name));
      d.scriptLine = ev.line;
    }
    ev.extend = !!ev.callSuper;
    ev.analysis = analyzeScript(ev.body, { self: obj.name, windows: opts.windows }, ev.line);
  }
  for (const f of obj.functions) f.analysis = analyzeScript(f.body, { self: obj.name, windows: opts.windows }, f.line);

  // 이벤트 행 목록(소스의 event 줄마다 1행)
  obj.eventRows = [];
  for (const d of decls.values()) {
    obj.eventRows.push({ kind: 'decl', owner: d.owner, name: d.name, line: d.line, pbm: d.pbm, args: d.args, returns: d.returns, scriptLine: d.scriptLine || 0, callSuper: '', actions: 0 });
  }
  for (const ev of obj.events) {
    const an = ev.analysis;
    const actions = an.retrieves.length + an.updates.length + an.statements.length + an.dataobjects.length + an.openCalls.length + an.funcs.length + an.events.length;
    obj.eventRows.push({ kind: 'script', owner: ev.owner, name: ev.name, line: ev.line, endLine: ev.endLine, pbm: ev.pbm, args: ev.args, returns: ev.returns, declLine: ev.declLine || 0, callSuper: ev.callSuper ? ev.callSuper.target + '::' + ev.callSuper.name : '', truncated: ev.truncated, actions });
  }
  obj.eventRows.sort((x, y) => x.line - y.line);
  return obj;
}

// ---------- srp 데이터 파이프라인 ----------
function parseAttrs(s) {
  const out = {};
  const re = /([\p{L}\p{N}_]+)\s*=\s*("(?:[^"~]|~.)*"|[^,()]*)/gu;
  let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = unquote(m[2]);
  return out;
}

function parsePipeline(name, text) {
  const src = String(text).replace(/^\uFEFF/, '');
  const lineOf = lineMapper(src, 1);
  const sections = [];
  const reSec = /(^|\n)\s*(PIPELINE|SOURCE|RETRIEVE|DESTINATION|PARAMETERS)\(/g;
  const marks = [];
  let m;
  while ((m = reSec.exec(src))) marks.push({ name: m[2].toUpperCase(), at: m.index + m[1].length });
  for (let k = 0; k < marks.length; k++) {
    const seg = src.slice(marks[k].at, k + 1 < marks.length ? marks[k + 1].at : src.length);
    const headEnd = seg.indexOf('COLUMN(');
    const head = seg.slice(seg.indexOf('(') + 1, headEnd < 0 ? seg.length : headEnd);
    const sec = { name: marks[k].name, line: lineOf(marks[k].at), attrs: parseAttrs(head), columns: [] };
    for (const c of seg.matchAll(/COLUMN\(([^)]*)\)/g)) sec.columns.push({ ...parseAttrs(c[1]), line: lineOf(marks[k].at + c.index) });
    if (sec.name === 'RETRIEVE') {
      const st = /statement\s*=\s*"((?:[^"~]|~.)*)"/s.exec(seg);
      sec.sql = st ? st[1].replace(/~(.)/g, '$1') : '';
      sec.tables = S.extractTables(sec.sql);
    }
    sections.push(sec);
  }
  return { name: String(name).toLowerCase(), ext: 'srp', lineCount: src.split('\n').length, sections };
}

// ---------- srj 빌드 설정 ----------
function parseProject(name, text) {
  const src = String(text).replace(/^\uFEFF/, '');
  const entries = [];
  src.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    const m = /^([A-Z]{3}):(.*)$/.exec(line);
    if (m) entries.push({ key: m[1], value: m[2], line: i + 1 });
  });
  const exe = entries.find(e => e.key === 'EXE');
  return {
    name: String(name).toLowerCase(), ext: 'srj', lineCount: src.split('\n').length, entries,
    exe: exe ? exe.value.split(',')[0] : '',
    libraries: entries.filter(e => e.key === 'PBD' || e.key === 'PBL').map(e => ({ path: e.value.split(',')[0], line: e.line })),
  };
}

// ---------- 파일 1개 ----------
const TRUNCATED_SIZE = 32770; // 잘린 내보내기 파일 크기(samwon_tool_review.md 1절)
const PS_EXT = new Set(['srw', 'sru', 'srf', 'srm', 'sra', 'srs']);

function parseFile(file, opts = {}) {
  const buf = fs.readFileSync(file);
  const hasBom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const text = buf.toString('utf8');
  const ext = path.extname(file).slice(1).toLowerCase();
  const name = path.basename(file, path.extname(file));
  const info = {
    file, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    encoding: hasBom ? 'utf-8-bom' : 'utf-8', lines: text.split('\n').length,
    truncatedBySize: buf.length === TRUNCATED_SIZE, parseError: '',
  };
  let obj;
  try {
    if (ext === 'srp') obj = parsePipeline(name, text);
    else if (ext === 'srj') obj = parseProject(name, text);
    else if (PS_EXT.has(ext)) obj = parseObject(name, text, { ...opts, ext, truncated: info.truncatedBySize });
    else throw new Error('지원하지 않는 확장자 ' + ext);
  } catch (e) {
    info.parseError = e.message;
    obj = { name: name.toLowerCase(), ext };
  }
  obj.file = info;
  return obj;
}

module.exports = {
  scanCode, findSqlStatements, analyzeScript, parseObject, parsePipeline, parseProject, parseFile,
  splitArgs, unquote, TRUNCATED_SIZE,
};

// ---------- 명령줄 ----------
if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) {
    const assert = require('assert');
    const cases = [];
    const t = (n, fn) => cases.push([n, fn]);
    const W = [
      'forward', 'global type w_t from w_base', 'end type', 'end forward', '',
      'global type w_t from w_base', 'end type', '',
      'type variables', 'string is_a', 'end variables', '',
      'type dw_1 from w_base`dw_1 within w_t', 'event ue_set ( )', 'event ue_key pbm_dwnkey', 'string dataobject = "dw_t_1"', 'end type', '',
      'type ole_1 from olecustomcontrol within w_t', 'boolean visible = false', 'end type', '',
      'event dw_1::ue_set();if a = 1 then', '\tthis.retrieve(a, b)', 'end if', 'end event', '',
      'event dw_1::ue_key;call super::ue_key;//', 'end event', '',
      'event open;call super::open;DECLARE P1 PROCEDURE FOR SP_가공_제조5팀만 @a = :ls_a;', 'EXECUTE P1;',
      'UPDATE T_X', '   SET A = 1', ' WHERE B = :ls_b ;', 'open(w_pop)', 'end event', '',
      'event close;', 'end event', '',
      'public function integer wf_x (string as_a);return 1', 'end function',
    ].join('\r\n');
    const o = parseObject('w_t', W, { ext: 'srw' });
    // '::' 없는 이벤트는 바로 앞 type 블록(여기서는 ole_1) 소속. PowerBuilder 내보내기 순서와 같음
    t('이벤트 행 = 선언 2 + 스크립트 4', () => {
      assert.strictEqual(o.eventRows.length, 6);
      assert.deepStrictEqual(o.eventRows.map(r => r.kind + ':' + r.owner + '::' + r.name + '@' + r.line), [
        'decl:dw_1::ue_set@14', 'decl:dw_1::ue_key@15', 'script:dw_1::ue_set@23', 'script:dw_1::ue_key@28',
        'script:ole_1::open@31', 'script:ole_1::close@39']);
    });
    t('pbm 연결, call super', () => {
      const ev = o.events.find(e => e.name === 'ue_key');
      assert.strictEqual(ev.pbm, 'pbm_dwnkey');
      assert.strictEqual(ev.declLine, 15);
      assert.deepStrictEqual(ev.callSuper, { target: 'super', name: 'ue_key' });
      assert.strictEqual(o.events.find(e => e.name === 'close').callSuper, null);
    });
    t('컨트롤 OLE 숨김, 조상 컨트롤', () => {
      const ole = o.controls.find(c => c.name === 'ole_1');
      assert.ok(ole.isOle && ole.hidden && ole.line === 19);
      const dw = o.controls.find(c => c.name === 'dw_1');
      assert.ok(dw.inherited && dw.ancestorObject === 'w_base' && dw.dataobject === 'dw_t_1');
    });
    t('액션 줄 번호, 한글 SP, 여러 줄 UPDATE, 호스트 변수', () => {
      const an = o.events.find(e => e.name === 'open').analysis;
      assert.strictEqual(an.sps[0].name, 'SP_가공_제조5팀만');
      assert.strictEqual(an.sps[0].line, 31);
      assert.strictEqual(an.execs[0].line, 32);
      assert.strictEqual(an.sql[0].kind, 'UPDATE');
      assert.strictEqual(an.sql[0].line, 33);
      assert.strictEqual(an.sql[0].endLine, 35);
      assert.deepStrictEqual(an.sql[0].hostVars, ['ls_b']);
      assert.strictEqual(an.openCalls[0].target, 'w_pop');
      assert.strictEqual(an.openCalls[0].line, 36);
      assert.strictEqual(o.events.find(e => e.name === 'ue_set').analysis.retrieves[0].line, 24);
    });
    t('함수, 변수 블록', () => {
      assert.strictEqual(o.functions[0].name, 'wf_x');
      assert.strictEqual(o.functions[0].line, 42);
      assert.strictEqual(o.variables[0].line, 10);
    });
    t('구조체 필드', () => {
      const s = parseObject('st', 'global type st from structure\n\tinteger\t\tserialNum\n\tstring\t\tfileID[]\nend type\n', { ext: 'srs' });
      assert.deepStrictEqual(s.fields.map(f => f.name), ['serialNum', 'fileID']);
    });
    t('잘린 파일 = 열린 스크립트 표시', () => {
      const s = parseObject('w_c', 'global type w_c from window\nend type\nevent open;int a\na = 1', { ext: 'srw' });
      assert.ok(s.truncated && s.unclosed.length === 1 && s.events[0].truncated);
    });
    t('srj, srp', () => {
      const j = parseProject('p', 'EXE:d:\\a\\b.exe,,0\nPBD:D:\\x.pbl,,1\n');
      assert.strictEqual(j.exe, 'd:\\a\\b.exe');
      assert.strictEqual(j.libraries[0].line, 2);
      const p = parsePipeline('p', 'PIPELINE(source_connect=a,type=refresh)\nSOURCE(name="T_A",COLUMN(type=varchar,name="c1"))\nRETRIEVE(statement="SELECT c1 FROM T_A")\nDESTINATION(name="T_B",COLUMN(type=varchar,name="C1",key=yes))\n');
      assert.deepStrictEqual(p.sections.map(s => s.name), ['PIPELINE', 'SOURCE', 'RETRIEVE', 'DESTINATION']);
      assert.strictEqual(p.sections[3].columns[0].key, 'yes');
      assert.deepStrictEqual(p.sections[2].tables, ['T_A']);
    });
    let fail = 0;
    for (const [n, fn] of cases) {
      try { fn(); console.log('PASS ' + n); } catch (e) { fail++; console.log('FAIL ' + n + ': ' + e.message); }
    }
    console.log(`pbscript.js selftest ${cases.length - fail}/${cases.length}`);
    process.exitCode = fail ? 1 : 0;
  } else if (argv.length) {
    const brief = argv.includes('--summary');
    for (const f of argv.filter(a => !a.startsWith('--'))) {
      const o = parseFile(f);
      if (!brief) { console.log(JSON.stringify(o, (k, v) => (k === 'body' ? undefined : v), 1)); continue; }
      const sum = { file: path.basename(f), ext: o.ext, lines: o.file.lines, parseError: o.file.parseError };
      if (o.eventRows) {
        sum.controls = o.controls.length; sum.events = o.eventRows.length;
        sum.eventScripts = o.events.length; sum.functions = o.functions.length; sum.unclosed = o.unclosed.length;
        const all = [...o.events, ...o.functions].map(s => s.analysis);
        sum.sql = all.flatMap(a => a.sql.map(x => x.kind + '@' + x.line));
        sum.sp = all.flatMap(a => a.sps.map(x => x.name + '@' + x.line));
      }
      console.log(JSON.stringify(sum));
    }
  } else {
    console.log('사용법: node pbscript.js <파일.sr?>... [--summary] | --selftest');
  }
}
