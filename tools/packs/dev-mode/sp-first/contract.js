'use strict';
// sp-first 팩 계약(devMode) + SP 우선 정적 검사. 2026-12-05 VMO 20261204230932_SELF
//   const C = require('tools/packs/dev-mode/sp-first/contract')
//   C.devMode.scope(projectJson) · C.devMode.allowedTargets(scope)
//   C.spFirst.spColumns(sql) · C.spFirst.inlineSql(text, file) · C.spFirst.caseCheck(input) · C.spFirst.scan(projectRoot)
// DB 접속 없음. SP 반환 컬럼은 SP 원문 파일에서만 읽음(DB 조회 검사 미검증)
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
const readJson = f => JSON.parse(readText(f));
const pack = () => readJson(path.join(__dirname, 'pack.json'));
const getKey = (obj, dotted) => dotted.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ---- devMode 계약 ----

// 작업 모드 이름. project = project.json 경로(없으면 project_root_default/vibe/project.json). 아니면 null(미검증)
function scope(project) {
  const p = pack();
  const src = p.scope_source;
  const file = project || path.join(p.project_root_default, src.file);
  if (!fs.existsSync(file)) return null;
  let val;
  try { val = getKey(readJson(file), src.key); } catch (e) { return null; }
  if (val !== src.match) return null;
  return own(p.scopes, src.scope) ? src.scope : null;
}

// {edit:[], guideOnly:[], forbid:[]}. scopeName 이 없으면 scope() 값. 표에 없으면 null(미검증)
function allowedTargets(scopeName) {
  const name = scopeName !== undefined && scopeName !== null ? scopeName : scope();
  const scopes = pack().scopes;
  if (!name || !own(scopes, name)) return null;
  const row = scopes[name];
  return { edit: [...row.edit], guideOnly: [...row.guideOnly], forbid: [...(row.forbid || [])] };
}

// ---- SP 원문 해석 ----

// 주석 제거, 문자열은 'S<n>' 자리표로 바꿈(별칭 'NAME' 복원용). 줄 수는 유지
function maskSql(sql) {
  const strs = [];
  let out = '', i = 0;
  const n = sql.length;
  while (i < n) {
    const c = sql[i], d = sql[i + 1];
    if (c === '-' && d === '-') { while (i < n && sql[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') {
      let depth = 1; i += 2;
      while (i < n && depth) {
        if (sql[i] === '/' && sql[i + 1] === '*') { depth++; i += 2; continue; }
        if (sql[i] === '*' && sql[i + 1] === '/') { depth--; i += 2; continue; }
        if (sql[i] === '\n') out += '\n';
        i++;
      }
      out += ' ';
      continue;
    }
    if (c === "'") {
      let j = i + 1, s = '';
      while (j < n) {
        if (sql[j] === "'" && sql[j + 1] === "'") { s += "'"; j += 2; continue; }
        if (sql[j] === "'") break;
        s += sql[j]; j++;
      }
      strs.push(s);
      out += `'S${strs.length - 1}'` + '\n'.repeat((s.match(/\n/g) || []).length);
      i = j + 1;
      continue;
    }
    out += c; i++;
  }
  return { text: out, strs };
}

const CREATE_RE = /\bCREATE\s+(?:OR\s+ALTER\s+)?(PROC(?:EDURE)?|FUNCTION|TRIGGER|VIEW|TABLE|TYPE)\s+((?:\[[^\]]+\]|[\w#]+)(?:\s*\.\s*(?:\[[^\]]+\]|[\w#]+))*)/gi;
const ALTER_PROC_RE = /\bALTER\s+(PROC(?:EDURE)?)\s+((?:\[[^\]]+\]|[\w#]+)(?:\s*\.\s*(?:\[[^\]]+\]|[\w#]+))*)/gi;
const NOT_ALIAS = new Set(['END', 'NULL', 'AND', 'OR', 'NOT', 'ELSE', 'THEN', 'WHEN', 'CASE', 'IS', 'IN', 'LIKE', 'AS', 'BETWEEN', 'DESC', 'ASC', 'DISTINCT', 'ALL', 'TOP', 'FROM', 'SELECT']);
const unbracket = s => s.replace(/^\[|\]$/g, '').replace(/^"|"$/g, '');
const lastName = q => unbracket(q.split(/\s*\.\s*/).pop());

// depth 0 쉼표로 나눔
function splitTop(s) {
  const parts = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

// 선택 항목 1개의 반환 이름. {name} | {star:true} | {unresolved:true}
function itemName(item, strs) {
  const str = t => { const m = /^'S(\d+)'$/.exec(t); return m ? strs[+m[1]] : null; };
  if (/^(?:(?:\[[^\]]+\]|\w+)\s*\.\s*)*\*$/.test(item)) return { star: true };
  let m = /^(\[[^\]]+\]|"[^"]+"|'S\d+'|[A-Za-z_][\w$#]*)\s*=(?!=)\s*\S/.exec(item);
  if (m && !item.startsWith('@')) { const nm = str(m[1]); return { name: nm !== null ? nm : unbracket(m[1]) }; }
  if (item.startsWith('@')) return { assign: true };
  m = /^([\s\S]*?\S)\s+(AS\s+)?(\[[^\]]+\]|"[^"]+"|'S\d+'|[A-Za-z_][\w$#]*)$/i.exec(item);
  if (m) {
    const before = m[1], tok = m[3];
    const s = str(tok);
    if (s !== null) return { name: s };
    if (!m[2] && (/[+\-*/%=<>,(]$/.test(before) || /\b(AND|OR|NOT|THEN|ELSE|WHEN|CASE|IS|LIKE|IN|BETWEEN)$/i.test(before))) return { unresolved: true };
    if (!m[2] && NOT_ALIAS.has(tok.toUpperCase())) return { unresolved: true };
    return { name: unbracket(tok) };
  }
  m = /^((?:(?:\[[^\]]+\]|[\w#]+)\s*\.\s*)*(?:\[[^\]]+\]|[A-Za-z_][\w$#]*))$/.exec(item);
  if (m && !NOT_ALIAS.has(item.toUpperCase())) return { name: lastName(m[1]) };
  return { unresolved: true };
}

// 블록 안 결과 집합 SELECT 목록. 대입(SELECT @x =), INSERT ... SELECT, SELECT ... INTO, UNION 뒤 SELECT, 괄호 안 SELECT 는 뺌
function resultSelects(body, strs) {
  const sets = [];
  const re = /\bSELECT\b/gi;
  let m;
  while ((m = re.exec(body))) {
    const at = m.index;
    const pre = body.slice(0, at);
    let depth = 0;
    for (const ch of pre) { if (ch === '(') depth++; else if (ch === ')') depth--; }
    if (depth > 0) continue;
    const preTail = pre.slice(-400).replace(/\([^()]*\)/g, ' ');
    if (/\bUNION(?:\s+ALL)?\s*$/i.test(preTail)) continue;
    if (/\bINSERT\s+(?:INTO\s+)?[\w#@.[\]]+\s*$/i.test(preTail)) continue;
    if (/\bEXISTS\s*$/i.test(preTail)) continue;
    // 선택 목록 끝
    const rest = body.slice(at + m[0].length);
    let d = 0, end = rest.length, stopWord = '';
    const stopRe = /\b(FROM|INTO|WHERE|UNION|ORDER|GROUP|HAVING|END|GO|IF|ELSE|BEGIN|RETURN|SET|INSERT|UPDATE|DELETE|DECLARE|EXEC|EXECUTE|SELECT|OPTION)\b|;|\(|\)/gi;
    let s;
    while ((s = stopRe.exec(rest))) {
      if (s[0] === '(') { d++; continue; }
      if (s[0] === ')') { if (d === 0) { end = s.index; break; } d--; continue; }
      if (d > 0) continue;
      // CASE ... END 안의 ELSE, END 는 건너뜀
      if (/^(END|ELSE)$/i.test(s[0])) {
        const seg = rest.slice(0, s.index);
        const cases = (seg.match(/\bCASE\b/gi) || []).length, ends = (seg.match(/\bEND\b/gi) || []).length;
        if (cases > ends) continue;
      }
      end = s.index; stopWord = s[0].toUpperCase(); break;
    }
    if (stopWord === 'INTO') continue;
    let list = rest.slice(0, end).trim();
    list = list.replace(/^DISTINCT\s+/i, '').replace(/^TOP\s*(?:\(\s*[^)]*\)|\d+)(?:\s+PERCENT)?(?:\s+WITH\s+TIES)?\s*/i, '');
    if (!list) continue;
    const items = splitTop(list);
    const named = items.map(it => itemName(it, strs));
    if (named.length && named.every(x => x.assign)) continue;
    const star = named.some(x => x.star);
    const unresolved = items.filter((it, i) => named[i].unresolved);
    const names = named.filter(x => x.name).map(x => x.name);
    sets.push({ line: (pre.match(/\n/g) || []).length + 1, columns: star || unresolved.length ? null : names, partial: names, star, unresolved, hasFrom: stopWord === 'FROM' });
  }
  return sets;
}

// SP 원문 → { SP이름: {line, sets:[...], columns(첫 결과 집합, 미해석이면 null), reason} }
function spColumns(sql) {
  const { text, strs } = maskSql(String(sql || ''));
  const heads = [];
  for (const re of [CREATE_RE, ALTER_PROC_RE]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) heads.push({ at: m.index, bodyAt: m.index + m[0].length, kind: m[1].toUpperCase(), name: lastName(m[2]) });
  }
  heads.sort((a, b) => a.at - b.at);
  const out = {};
  heads.forEach((h, i) => {
    if (!h.kind.startsWith('PROC')) return;
    const body = text.slice(h.bodyAt, i + 1 < heads.length ? heads[i + 1].at : text.length);
    const lineBase = (text.slice(0, h.bodyAt).match(/\n/g) || []).length;
    const sets = resultSelects(body, strs).map(s => ({ ...s, line: s.line + lineBase }));
    const first = sets[0];
    let reason = '';
    if (!first) reason = '결과 집합 SELECT 없음';
    else if (first.star) reason = 'SELECT *';
    else if (first.unresolved.length) reason = `해석 못 한 식 ${first.unresolved.length}개`;
    out[h.name.toUpperCase()] = { name: h.name, line: (text.slice(0, h.at).match(/\n/g) || []).length + 1, sets, columns: first ? first.columns : null, reason };
  });
  return out;
}

// ---- 인라인 SQL ----
const INLINE_RE = /\b(dbQuery|dbQueryOne|dbExecute)\s*(?:<[^>()]*>)?\s*\(|\.(query)\s*\(/g;
function inlineSql(text, file) {
  const hits = [];
  String(text || '').split(/\r?\n/).forEach((ln, i) => {
    if (/^\s*(\/\/|\*|import\b)/.test(ln)) return;
    INLINE_RE.lastIndex = 0;
    let m;
    while ((m = INLINE_RE.exec(ln))) hits.push({ file: file || '', line: i + 1, call: m[1] || `.${m[2]}`, text: ln.trim().slice(0, 160) });
  });
  return hits;
}

// ---- API 라우트, 화면 연결 ----

// index.ts 의 import 이름 → 라우트 파일, app.use(prefix, 이름) → { 'pr.routes': '/api/pr' }
function routePrefixes(indexText) {
  const imp = {}, out = {};
  let m;
  const ir = /import\s+(\w+)\s+from\s+['"]\.\/routes\/([\w.-]+?)(?:\.js|\.ts)?['"]/g;
  while ((m = ir.exec(indexText))) imp[m[1]] = m[2];
  const ur = /app\.use\(\s*['"]([^'"]+)['"]\s*,\s*(\w+)\s*\)/g;
  while ((m = ur.exec(indexText))) if (imp[m[2]]) out[imp[m[2]]] = m[1];
  return out;
}

// 라우트 원문 → [{method, path, sps:[]}]
function routeSps(text, prefix) {
  const out = [];
  const re = /\brouter\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/g;
  const heads = [];
  let m;
  while ((m = re.exec(text))) heads.push({ at: m.index, method: m[1].toUpperCase(), path: (prefix || '') + (m[2] === '/' ? '' : m[2]) });
  heads.forEach((h, i) => {
    const body = text.slice(h.at, i + 1 < heads.length ? heads[i + 1].at : text.length);
    const sps = [];
    const sr = /\bdbExecSP\s*(?:<[^>()]*>)?\(\s*['"`]([\w.[\]]+)['"`]/g;
    let s;
    while ((s = sr.exec(body))) sps.push(lastName(s[1]).toUpperCase());
    out.push({ method: h.method, path: h.path, sps });
  });
  return out;
}

const pathRe = p => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\\\$\\\{[^}]*\\\}/g, '[^/]+').replace(/:\w+/g, '[^/]+') + '$');

// 화면 원문 → { gets:['/api/pr/work'], fields:[{name, line}] }
function screenFacts(text, apiBase) {
  const base = apiBase === undefined ? '/api' : apiBase;
  const gets = [], fields = [];
  let m;
  const gr = /\bapi\.get\s*(?:<[^>()]*>)?\(\s*(['"`])([^'"`]+)\1/g;
  while ((m = gr.exec(text))) gets.push(base + m[2]);
  text.split(/\r?\n/).forEach((ln, i) => {
    const ar = /\bcol\.accessor\(\s*(['"])([^'"]+)\1/g;
    let a;
    while ((a = ar.exec(ln))) fields.push({ name: a[2], line: i + 1 });
  });
  return { gets: [...new Set(gets)], fields };
}

// input = { sps: spColumns 결과, routes: [{method,path,sps}], screens: [{screen, text}] , apiBase }
// → { screens:[{screen, sps, caseMismatch, notInSp, unverified, ok}], totals }
function caseCheck(input) {
  const sps = input.sps || {};
  const routes = input.routes || [];
  const res = [];
  for (const sc of input.screens || []) {
    const f = screenFacts(sc.text, input.apiBase);
    const linked = [];
    for (const g of f.gets) {
      for (const r of routes) {
        if (r.method !== 'GET') continue;
        if (r.path === g || pathRe(r.path).test(g) || pathRe(g).test(r.path)) linked.push(...r.sps);
      }
    }
    const spNames = [...new Set(linked)];
    const row = { screen: sc.screen, gets: f.gets, sps: spNames, fields: f.fields.length, ok: 0, caseMismatch: [], notInSp: [], unverified: [] };
    if (!spNames.length) {
      row.unverified = f.fields.map(x => ({ field: x.name, line: x.line, reason: f.gets.length ? '조회 API 와 SP 연결 못 함' : '조회 API 없음' }));
      res.push(row);
      continue;
    }
    const known = [], missingSp = [], nullSp = [];
    for (const n of spNames) {
      const d = sps[n];
      if (!d) missingSp.push(n);
      else if (d.columns === null) { nullSp.push(`${n}(${d.reason})`); known.push(...(d.sets[0] ? d.sets[0].partial : [])); }
      else known.push(...d.columns);
    }
    const exact = new Set(known);
    const upper = new Map();
    for (const k of known) { const u = k.toUpperCase(); if (!upper.has(u)) upper.set(u, new Set()); upper.get(u).add(k); }
    for (const fd of f.fields) {
      if (exact.has(fd.name)) { row.ok++; continue; }
      const cands = upper.get(fd.name.toUpperCase());
      if (cands) { row.caseMismatch.push({ field: fd.name, line: fd.line, sp: [...cands].join('|') }); continue; }
      if (missingSp.length || nullSp.length) row.unverified.push({ field: fd.name, line: fd.line, reason: [missingSp.length ? `SP 원문 없음 ${missingSp.join(',')}` : '', nullSp.length ? `SP 반환 컬럼 미해석 ${nullSp.join(',')}` : ''].filter(Boolean).join(' · ') });
      else row.notInSp.push({ field: fd.name, line: fd.line });
    }
    res.push(row);
  }
  const sum = k => res.reduce((a, r) => a + (Array.isArray(r[k]) ? r[k].length : r[k]), 0);
  return { screens: res, totals: { screens: res.length, fields: sum('fields'), ok: sum('ok'), caseMismatch: sum('caseMismatch'), notInSp: sum('notInSp'), unverified: sum('unverified') } };
}

// 프로젝트 전체 정적 검사. projectRoot 없으면 pack.json project_root_default. 폴더 없으면 null(미검증)
function scan(projectRoot) {
  const p = pack();
  const root = projectRoot || p.project_root_default;
  if (!root || !fs.existsSync(root)) return null;
  const P = p.paths;
  const sps = {}, spFiles = [];
  for (const rel of P.spSql) {
    const f = path.join(root, rel);
    if (!fs.existsSync(f)) continue;
    spFiles.push(rel);
    Object.assign(sps, spColumns(readText(f)));
  }
  const idx = path.join(root, P.apiIndex);
  const prefixes = fs.existsSync(idx) ? routePrefixes(readText(idx)) : {};
  const routes = [], inline = [];
  const rdir = path.join(root, P.routes);
  if (fs.existsSync(rdir)) {
    for (const fn of fs.readdirSync(rdir).filter(x => /\.(ts|js)$/.test(x)).sort()) {
      const t = readText(path.join(rdir, fn));
      const key = fn.replace(/\.(ts|js)$/, '');
      routes.push(...routeSps(t, prefixes[key] || ''));
      inline.push(...inlineSql(t, `${P.routes}/${fn}`));
    }
  }
  const screens = [];
  const sdir = path.join(root, P.screens);
  if (fs.existsSync(sdir)) for (const fn of fs.readdirSync(sdir).filter(x => /\.tsx?$/.test(x)).sort()) screens.push({ screen: fn.replace(/\.tsx?$/, ''), text: readText(path.join(sdir, fn)) });
  const cc = caseCheck({ sps, routes, screens });
  const spVals = Object.values(sps);
  return {
    root, spFiles,
    sp: { total: spVals.length, resolved: spVals.filter(d => d.columns !== null).length, star: spVals.filter(d => d.reason === 'SELECT *').length, noSelect: spVals.filter(d => d.reason === '결과 집합 SELECT 없음').length },
    routes: { total: routes.length, withSp: routes.filter(r => r.sps.length).length },
    inlineSql: inline,
    caseCheck: cc,
    dbCheck: '미검증(DB 조회 검사 없음)',
  };
}

const devMode = { scope, allowedTargets };
const spFirst = { spColumns, inlineSql, caseCheck, scan, routePrefixes, routeSps, screenFacts, maskSql };
module.exports = { devMode, spFirst, scope, allowedTargets, ROOT };

if (require.main === module) {
  const r = scan(process.argv[2]);
  if (!r) { console.log(JSON.stringify({ scan: null, reason: '프로젝트 폴더 없음(미검증)' })); process.exit(0); }
  const brief = { ...r, caseCheck: { totals: r.caseCheck.totals, caseMismatch: r.caseCheck.screens.filter(s => s.caseMismatch.length).map(s => ({ screen: s.screen, sps: s.sps, fields: s.caseMismatch })) }, inlineSql: r.inlineSql };
  console.log(JSON.stringify(brief, null, 1));
}
