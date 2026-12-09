// G4 DDL 정적 검사(개선안 20261208230522_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G4 게이트 '명명 검사, NOT NULL·FK 검사'
//          tools/packs/tobe-db/oracle19c/pack.json dbConvert.check 금지어 목록(DATEADD, CHARINDEX, STRING_SPLIT, GETDATE, ISNULL, IIF, N', NOLOCK)
//   입력 = .sql 파일 또는 폴더(폴더면 *.sql 이름순) · 시드 JSON(선택) · 방언
//   방언 = --db 값 > SQL 머리 주석 '방언 <값>'(g4_db.js, g4_auth.js 출력) · oracle19c, mssql 둘
//   검사 5종(건수)
//     naming       표, 칸, 제약, 인덱스 이름 = 대문자, 숫자, 밑줄만 · 길이 ≤ 방언 상한(oracle19c 30, mssql 128) · 예약어 아님 · 같은 표 칸 이름 중복 없음
//     noPk         기본 키 없는 표(칸 정의 PRIMARY KEY, CONSTRAINT PRIMARY KEY, ALTER TABLE ADD PRIMARY KEY 모두 봄)
//     fkTarget     FK 참조 표가 DDL 에 없음, 참조 칸이 참조 표에 없음, FK 칸이 자기 표에 없음 · ALTER TABLE ADD(칸, 기본 키) 대상 표 없음
//     seedNotNull  시드 행에 NOT NULL 칸 값이 없고 그 칸에 DEFAULT, IDENTITY 가 없음 · 시드 표가 DDL 에 없음
//     dialect      oracle19c DDL 에 MSSQL 금지어(주석, 문자열 안 낱말 제외. N' 은 문자열 앞 접두어로 셈)
//   DB 접속 없음. 컴파일 검사 대신 정적 검사만 함
//   종료 코드 0 = 위반 0건 · 1 = 위반 있음 · 2 = 오류(입력 없음, 방언 못 정함)
//   사용: node ddl_check.js <파일|폴더>... [--db oracle19c|mssql] [--seed seed.json] [--json] · node ddl_check.js --selftest
//   시드 JSON = { "<표>": [ { "<칸>": 값 } ] } 또는 [ { "table": "<표>", "rows": [ ... ] } ]
'use strict';
const fs = require('fs');
const path = require('path');
const G4 = require('./g4_db.js');

const KINDS = ['naming', 'noPk', 'fkTarget', 'seedNotNull', 'dialect'];
const PACK_JSON = path.join(__dirname, '..', '..', 'packs', 'tobe-db', 'oracle19c', 'pack.json');
const DEFAULT_BANNED = ['DATEADD', 'CHARINDEX', 'STRING_SPLIT', 'GETDATE', 'ISNULL', 'IIF', "N'", 'NOLOCK'];

// 금지어 = oracle19c 팩 dbConvert.check 괄호 안 목록. 팩이 없거나 목록을 못 읽으면 같은 기본 목록
function bannedWords() {
  try {
    const pk = JSON.parse(fs.readFileSync(PACK_JSON, 'utf8').replace(/^﻿/, ''));
    const m = /\(([^)]*)\)/.exec(String((pk.dbConvert || {}).check || ''));
    const list = m ? m[1].split(',').map(s => s.trim()).filter(Boolean) : [];
    if (list.length) return { words: list, from: 'tools/packs/tobe-db/oracle19c/pack.json dbConvert.check' };
  } catch { }
  return { words: DEFAULT_BANNED.slice(), from: 'ddl_check.js 기본 목록' };
}

// 주석 빼고 문자열 내용 비움. N' 접두어 위치는 따로 셈
function lex(sql) {
  let out = ''; let nPrefix = 0; const nLines = [];
  let i = 0; let line = 1;
  const isId = ch => /[A-Za-z0-9_$#]/.test(ch || '');
  while (i < sql.length) {
    const ch = sql[i]; const nx = sql[i + 1];
    if (ch === '-' && nx === '-') { while (i < sql.length && sql[i] !== '\n') i++; continue; }
    if (ch === '/' && nx === '*') { const e = sql.indexOf('*/', i + 2); const end = e < 0 ? sql.length : e + 2; for (let k = i; k < end; k++) if (sql[k] === '\n') { line++; out += '\n'; } i = end; out += ' '; continue; }
    if (ch === "'") {
      if ((out.endsWith('N') || out.endsWith('n')) && !isId(out[out.length - 2])) { nPrefix++; nLines.push(line); }
      i++;
      while (i < sql.length) { if (sql[i] === "'" && sql[i + 1] === "'") { i += 2; continue; } if (sql[i] === "'") break; if (sql[i] === '\n') line++; i++; }
      i++; out += "''"; continue;
    }
    if (ch === '\n') line++;
    out += ch; i++;
  }
  return { code: out, nPrefix, nLines };
}

// 문장 나누기 = ; 와 GO 줄
function statements(code) {
  return code.split(/;|^\s*GO\s*$/im).map(s => s.trim()).filter(Boolean);
}

// 이름 정리 = 스키마 접두어, [] 괄호 뺌. "" 따옴표 이름은 그대로 두어 명명 검사에서 걸림
function ident(raw) {
  let s = String(raw || '').trim();
  const parts = s.split('.'); s = parts[parts.length - 1];
  if (/^\[.*\]$/.test(s)) s = s.slice(1, -1);
  return s;
}
const idList = s => String(s || '').split(',').map(ident).filter(Boolean);

// 괄호 짝 맞춤
function closeParen(s, open) {
  let d = 0;
  for (let i = open; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d) return i; } }
  return -1;
}
function splitTop(s) {
  const out = []; let d = 0; let cur = '';
  for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const NAME = '("[^"]+"|\\[[^\\]]+\\]|[A-Za-z0-9_$#.\\[\\]]+)';

function parse(code) {
  const tables = new Map(); const fks = []; const names = [];
  const getT = n => tables.get(n.toUpperCase());
  const addCol = (t, item) => {
    const cmm = new RegExp(`^${NAME}\\s*(.*)$`, 's').exec(String(item).trim());
    if (!cmm) return;
    const cid = ident(cmm[1]); const def = cmm[2] || '';
    t.cols.push({ id: cid, notNull: /\bNOT\s+NULL\b/i.test(def) || /\bPRIMARY\s+KEY\b/i.test(def), hasDefault: /\bDEFAULT\b/i.test(def), identity: /\bIDENTITY\b/i.test(def) });
    names.push({ kind: '칸', name: cid, where: t.name });
    if (/\bPRIMARY\s+KEY\b/i.test(def)) t.pk = (t.pk || []).concat([cid]);
    const rm = /\bREFERENCES\s+(\S+?)\s*\(([^)]*)\)/i.exec(def);
    if (rm) fks.push({ table: t.name, name: null, cols: [cid], refTable: ident(rm[1]), refCols: idList(rm[2]) });
  };
  for (const st of statements(code)) {
    let m;
    if ((m = new RegExp(`^CREATE\\s+(?:GLOBAL\\s+TEMPORARY\\s+)?TABLE\\s+${NAME}\\s*\\(`, 'i').exec(st))) {
      const name = ident(m[1]);
      const open = m.index + m[0].length - 1; const close = closeParen(st, open);
      const body = st.slice(open + 1, close < 0 ? st.length : close);
      const t = { name, cols: [], pk: null };
      names.push({ kind: '표', name, where: name });
      for (const item of splitTop(body)) {
        let cm = /^CONSTRAINT\s+(\S+)\s+(.*)$/is.exec(item);
        const cname = cm ? ident(cm[1]) : null; const rest = cm ? cm[2] : item;
        if (cname) names.push({ kind: '제약', name: cname, where: name });
        let pm;
        if ((pm = /^PRIMARY\s+KEY\b[^(]*\(([^)]*)\)/i.exec(rest))) { t.pk = idList(pm[1]); continue; }
        if ((pm = /^FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s+(\S+?)\s*\(([^)]*)\)/i.exec(rest))) { fks.push({ table: name, name: cname, cols: idList(pm[1]), refTable: ident(pm[2]), refCols: idList(pm[3]) }); continue; }
        if (/^(UNIQUE|CHECK)\b/i.test(rest) || cname) continue;
        addCol(t, item);
      }
      tables.set(name.toUpperCase(), t);
      continue;
    }
    if ((m = new RegExp(`^ALTER\\s+TABLE\\s+${NAME}\\s+ADD\\s+(?:CONSTRAINT\\s+(\\S+)\\s+)?(.*)$`, 'is').exec(st))) {
      const tn = ident(m[1]); const cname = m[2] ? ident(m[2]) : null; const rest = m[3];
      if (cname) names.push({ kind: '제약', name: cname, where: tn });
      let pm;
      if ((pm = /^PRIMARY\s+KEY\b[^(]*\(([^)]*)\)/i.exec(rest))) { const t = getT(tn); if (t) t.pk = idList(pm[1]); else fks.push({ table: tn, name: cname, cols: [], refTable: tn, refCols: [], pkOnly: true }); }
      else if ((pm = /^FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s+(\S+?)\s*\(([^)]*)\)/i.exec(rest))) fks.push({ table: tn, name: cname, cols: idList(pm[1]), refTable: ident(pm[2]), refCols: idList(pm[3]) });
      else if (!cname && !/^(UNIQUE|CHECK)\b/i.test(rest)) {
        // 칸 추가 = ADD (칸 정의, ...) 또는 ADD 칸 정의
        const t = getT(tn);
        const defs = rest.startsWith('(') ? splitTop(rest.slice(1, closeParen(rest, 0) < 0 ? rest.length : closeParen(rest, 0))) : [rest];
        if (!t) { fks.push({ table: tn, name: null, cols: [], refTable: tn, refCols: [], addOnly: true }); continue; }
        for (const d of defs) addCol(t, d);
      }
      continue;
    }
    if ((m = new RegExp(`^CREATE\\s+(?:UNIQUE\\s+|BITMAP\\s+|NONCLUSTERED\\s+|CLUSTERED\\s+)*INDEX\\s+${NAME}\\s+ON\\s+${NAME}`, 'i').exec(st))) {
      names.push({ kind: '인덱스', name: ident(m[1]), where: ident(m[2]) });
      continue;
    }
    if ((m = new RegExp(`^CREATE\\s+PARTITION\\s+(?:FUNCTION|SCHEME)\\s+${NAME}`, 'i').exec(st))) names.push({ kind: '파티션', name: ident(m[1]), where: ident(m[1]) });
  }
  return { tables, fks, names };
}

function normSeed(seed) {
  if (!seed) return [];
  if (Array.isArray(seed)) return seed.map(x => ({ table: x.table, rows: x.rows || [] }));
  return Object.keys(seed).map(k => ({ table: k, rows: Array.isArray(seed[k]) ? seed[k] : [] }));
}

// sql = 문자열 또는 { 파일명: 문자열 }
function check(sql, opts) {
  const o = opts || {};
  const texts = typeof sql === 'string' ? { 'input.sql': sql } : sql;
  const raw = Object.values(texts).join('\n;\n');
  let dialect = o.db || null; let dialectFrom = o.db ? '--db' : null;
  if (!dialect) { const hm = /^--.*방언\s+(oracle19c|mssql)\b/m.exec(raw); if (hm) { dialect = hm[1]; dialectFrom = 'SQL 머리 주석'; } }
  if (!G4.DIALECTS[dialect]) throw new Error(`방언 못 정함: ${dialect || '없음'}. --db oracle19c|mssql 로 지정`);
  const max = G4.DIALECTS[dialect].maxName;
  const items = Object.fromEntries(KINDS.map(k => [k, []]));
  const lexed = Object.entries(texts).map(([f, s]) => Object.assign({ file: f }, lex(s)));
  const code = lexed.map(x => x.code).join('\n;\n');
  const p = parse(code);
  // 명명
  for (const n of p.names) {
    if (!/^[A-Z][A-Z0-9_]*$/.test(n.name)) items.naming.push({ kind: n.kind, name: n.name, where: n.where, why: '대문자, 숫자, 밑줄만' });
    else if (n.name.length > max) items.naming.push({ kind: n.kind, name: n.name, where: n.where, why: `길이 ${n.name.length} > ${max}` });
    else if (G4.RESERVED.has(n.name)) items.naming.push({ kind: n.kind, name: n.name, where: n.where, why: '예약어' });
  }
  for (const t of p.tables.values()) {
    const seen = new Set();
    for (const c of t.cols) { const k = c.id.toUpperCase(); if (seen.has(k)) items.naming.push({ kind: '칸', name: c.id, where: t.name, why: '같은 이름 칸 2개' }); seen.add(k); }
  }
  // 기본 키
  for (const t of p.tables.values()) if (!t.pk || !t.pk.length) items.noPk.push({ table: t.name, why: '기본 키 없음' });
  // FK
  for (const f of p.fks) {
    const own = p.tables.get(f.table.toUpperCase());
    const where = f.name || `${f.table}(${f.cols.join(',')})`;
    if (f.pkOnly || f.addOnly) { items.fkTarget.push({ table: f.table, fk: where, why: `${f.pkOnly ? '기본 키' : '칸'} 추가 대상 표 ${f.table} 없음` }); continue; }
    if (!own) { items.fkTarget.push({ table: f.table, fk: where, why: `FK 를 단 표 ${f.table} 없음` }); continue; }
    const rt = p.tables.get(f.refTable.toUpperCase());
    if (!rt) { items.fkTarget.push({ table: f.table, fk: where, why: `참조 표 ${f.refTable} 없음` }); continue; }
    const miss = [];
    for (const k of f.cols) if (!own.cols.some(c => c.id.toUpperCase() === k.toUpperCase())) miss.push(`칸 ${k} 없음`);
    for (const k of f.refCols) if (!rt.cols.some(c => c.id.toUpperCase() === k.toUpperCase())) miss.push(`참조 칸 ${rt.name}.${k} 없음`);
    if (f.cols.length !== f.refCols.length) miss.push('칸 수 다름');
    if (miss.length) items.fkTarget.push({ table: f.table, fk: where, why: miss.join(', ') });
  }
  // 시드 NOT NULL
  for (const s of normSeed(o.seed)) {
    const t = p.tables.get(String(s.table || '').toUpperCase());
    if (!t) { items.seedNotNull.push({ table: s.table, row: null, why: '시드 표가 DDL 에 없음' }); continue; }
    const need = t.cols.filter(c => c.notNull && !c.hasDefault && !c.identity);
    s.rows.forEach((r, i) => {
      const up = Object.fromEntries(Object.entries(r || {}).map(([k, v]) => [k.toUpperCase(), v]));
      for (const c of need) { const v = up[c.id.toUpperCase()]; if (v === undefined || v === null || v === '') items.seedNotNull.push({ table: t.name, row: i + 1, col: c.id, why: 'NOT NULL 칸 값 없음, 기본값 없음' }); }
    });
  }
  // 방언 금지어
  const banned = bannedWords();
  if (dialect === 'oracle19c') {
    for (const w of banned.words) {
      if (w === "N'") { for (const x of lexed) for (let k = 0; k < x.nPrefix; k++) items.dialect.push({ word: "N'", file: x.file, line: x.nLines[k] }); continue; }
      const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      for (const x of lexed) {
        const lines = x.code.split('\n');
        lines.forEach((ln, li) => { let mm; re.lastIndex = 0; while ((mm = re.exec(ln))) items.dialect.push({ word: w, file: x.file, line: li + 1 }); });
      }
    }
  }
  const counts = Object.fromEntries(KINDS.map(k => [k, items[k].length]));
  const total = KINDS.reduce((s, k) => s + counts[k], 0);
  return { dialect, dialectFrom, bannedFrom: banned.from, files: Object.keys(texts), tableCount: p.tables.size, fkCount: p.fks.length, counts, total, ok: total === 0, items };
}

function readInputs(list) {
  const texts = {};
  for (const a of list) {
    const abs = path.resolve(a);
    if (!fs.existsSync(abs)) throw new Error(`입력 없음: ${a}`);
    if (fs.statSync(abs).isDirectory()) {
      for (const f of fs.readdirSync(abs).filter(x => /\.sql$/i.test(x)).sort()) texts[path.join(a, f)] = fs.readFileSync(path.join(abs, f), 'utf8').replace(/^﻿/, '');
    } else texts[a] = fs.readFileSync(abs, 'utf8').replace(/^﻿/, '');
  }
  if (!Object.keys(texts).length) throw new Error('.sql 파일 없음');
  return texts;
}

function summary(r) {
  return `DDL 정적 검사 ${r.ok ? '통과' : '위반'} · 방언 ${r.dialect}(${r.dialectFrom}) · 파일 ${r.files.length}개 · 표 ${r.tableCount}개 · FK ${r.fkCount}건 · 명명 ${r.counts.naming}건, 기본 키 없음 ${r.counts.noPk}건, FK 대상 ${r.counts.fkTarget}건, 시드 NOT NULL ${r.counts.seedNotNull}건, 방언 금지어 ${r.counts.dialect}건`;
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const base = `CREATE TABLE ITEM (\n  ITEM_CD VARCHAR2(30) NOT NULL,\n  ITEM_NM VARCHAR2(200 CHAR) NOT NULL,\n  USE_YN CHAR(1) DEFAULT 'Y' NOT NULL,\n  CONSTRAINT PK_ITEM PRIMARY KEY (ITEM_CD)\n);\nCREATE TABLE WORK_ORDER (\n  WO_NO VARCHAR2(30) NOT NULL,\n  ITEM_CD VARCHAR2(30) NOT NULL,\n  CONSTRAINT PK_WORK_ORDER PRIMARY KEY (WO_NO)\n);\nALTER TABLE WORK_ORDER ADD CONSTRAINT FK_WORK_ORDER_01 FOREIGN KEY (ITEM_CD) REFERENCES ITEM (ITEM_CD);\n`;
  const r0 = check(base, { db: 'oracle19c', seed: { ITEM: [{ ITEM_CD: 'I1', ITEM_NM: '품목' }] } });
  ok(r0.ok && r0.tableCount === 2 && r0.fkCount === 1, 'S1 정상 DDL, 시드 = 위반 0건');
  ok(check(base + 'CREATE TABLE TMP_X (A_CD VARCHAR2(10));', { db: 'oracle19c' }).counts.noPk === 1, 'S2 기본 키 없는 표 = 1건');
  ok(check(base.replace('REFERENCES ITEM', 'REFERENCES ITEM_MST'), { db: 'oracle19c' }).counts.fkTarget === 1, 'S3 FK 참조 표 없음 = 1건');
  ok(check(base, { db: 'oracle19c', seed: { ITEM: [{ ITEM_CD: 'I1' }] } }).counts.seedNotNull === 1, 'S4 시드 NOT NULL 칸 값 없음 = 1건');
  ok(check(base.replace("DEFAULT 'Y'", 'DEFAULT GETDATE()'), { db: 'oracle19c' }).counts.dialect === 1, 'S5 oracle19c 에 GETDATE = 1건');
  ok(check(base.replace("DEFAULT 'Y'", "DEFAULT N'Y'"), { db: 'oracle19c' }).counts.dialect === 1, "S6 oracle19c 에 N' = 1건");
  ok(check(base.replace('ITEM_NM', 'ItemNm'), { db: 'oracle19c' }).counts.naming === 1, 'S7 소문자 칸 이름 = 명명 1건');
  ok(check('-- GETDATE 주석\n' + base.replace("DEFAULT 'Y'", "DEFAULT 'ISNULL'"), { db: 'oracle19c' }).ok, 'S8 주석, 문자열 안 금지어 = 0건');
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const di = args.indexOf('--db'); const si = args.indexOf('--seed');
  const skip = new Set((di >= 0 ? [di, di + 1] : []).concat(si >= 0 ? [si, si + 1] : []));
  const inputs = args.filter((x, i) => !x.startsWith('--') && !skip.has(i));
  if (!inputs.length) { console.error('사용: node ddl_check.js <파일|폴더>... [--db oracle19c|mssql] [--seed seed.json] [--json] | --selftest'); process.exit(2); }
  try {
    const seed = si >= 0 ? JSON.parse(fs.readFileSync(path.resolve(args[si + 1]), 'utf8').replace(/^﻿/, '')) : null;
    const r = check(readInputs(inputs), { db: di >= 0 ? args[di + 1] : undefined, seed });
    if (args.includes('--json')) console.log(JSON.stringify(r, null, 2));
    else {
      console.log(summary(r));
      for (const k of KINDS) for (const it of r.items[k].slice(0, 20)) console.log(`  ${k} ${JSON.stringify(it)}`);
    }
    process.exit(r.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { KINDS, bannedWords, lex, parse, check, readInputs, summary, selftest };
