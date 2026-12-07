'use strict';
// PowerBuilder 임베디드 SQL, DataWindow SQL 해석기
// 원본: SAMWON_PartnerERP scripts/pb-analysis/lib/sql.js 흡수(2026-12-04, 개선안 20261204230920_SELF)
// 바꾼 점
//  - 이름 문자 = [\p{L}\p{N}_$#] + u 플래그. JavaScript \w 는 한글을 못 받아 SP 이름이 잘림
//    (samwon_tool_review.md 4절, w_pr_master_270.srw:208 SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만)
//  - 문장 종류 판별(classifyStatement), 호스트 변수(:변수), INTO 대상, USING 트랜잭션, 커서·프로시저 선언 이름 추가

const ID = '[\\p{L}\\p{N}_$#]';            // 이름 1글자
const NAME = '[\\p{L}\\p{N}_$#.\\[\\]"]+';  // 소유자.이름, [이름], "이름"

const NOT_TABLE = new Set([
  'select', 'from', 'where', 'set', 'values', 'and', 'or', 'top', 'dbo', 'inserted', 'deleted',
  'dual', 'into', 'table', 'case', 'when', 'on', 'as', 'with', 'openquery', 'openrowset',
]);

const ALIAS_STOP = 'where|inner|left|right|full|cross|join|on|group|order|union|having|with|outer|set|into|using|for|option|values|select';
const ALIAS_RE = new RegExp(
  '^\\s*(?:as\\s+)?(?:(?!(?:' + ALIAS_STOP + ')(?!' + ID + '))' + ID + '+)?\\s*(?:with\\s*\\([^)]*\\)\\s*)?,', 'iu');

// 주석과 문자열 리터럴을 지움(길이는 바뀜, 표 이름 추출용)
function cleanSql(sql) {
  return String(sql || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''");
}

// 같은 길이로 문자열 리터럴과 주석을 공백으로 바꿈(위치 유지용)
function maskSql(sql) {
  const s = String(sql || '');
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '*') {
      const e = s.indexOf('*/', i + 2);
      const end = e < 0 ? s.length : e + 2;
      for (let k = i; k < end; k++) out += s[k] === '\n' ? '\n' : ' ';
      i = end;
      continue;
    }
    if (c === '-' && s[i + 1] === '-') {
      while (i < s.length && s[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    if (c === "'" || c === '"') {
      out += c;
      i++;
      while (i < s.length) {
        const d = s[i];
        if (d === '~') { out += i + 1 < s.length ? '  ' : ' '; i += 2; continue; }
        if (d === c && s[i + 1] === c) { out += '  '; i += 2; continue; }
        if (d === c) { out += c; i++; break; }
        out += d === '\n' ? '\n' : ' ';
        i++;
      }
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

function normalizeName(t) {
  const parts = String(t).replace(/[\[\]"]/g, '').split('.');
  return parts[parts.length - 1].toUpperCase();
}

function extractTables(sql) {
  const out = new Set();
  if (!sql) return [];
  // PowerBuilder 그래픽 SQL: PBSELECT( ... TABLE(NAME="T") ... )
  if (/PBSELECT\s*\(/i.test(sql)) {
    for (const m of sql.matchAll(/TABLE\s*\(\s*NAME\s*=\s*"([^"]+)"/gi)) out.add(normalizeName(m[1]));
    return [...out].sort();
  }
  const s = cleanSql(sql);
  // WITH 절 CTE 이름과 2자 이하 별칭은 표로 세지 않음
  const cte = new Set();
  const reCte = new RegExp('(?:\\bwith|,)\\s*(' + ID + '+)\\s*(?:\\([^)]*\\)\\s*)?as\\s*\\(', 'giu');
  for (const c of s.matchAll(reCte)) cte.add(c[1].toUpperCase());
  const add = raw => {
    const name = normalizeName(raw);
    if (!name || name.length <= 2 || /^[#@:\d]/u.test(name) || NOT_TABLE.has(name.toLowerCase()) || cte.has(name)) return;
    out.add(name);
  };
  const reFrom = new RegExp('(?<!' + ID + ')from\\s+', 'giu');
  const reHead = new RegExp('^\\s*(' + NAME + ')(\\s*\\()?', 'u');
  let m;
  while ((m = reFrom.exec(s))) {
    let i = m.index + m[0].length;
    for (;;) {
      const mm = reHead.exec(s.slice(i, i + 200));
      if (!mm) break;
      i += mm[0].length;
      if (mm[2]) {
        // 표 반환 함수 호출은 표로 세지 않음
        let d = 1;
        while (i < s.length && d > 0) { if (s[i] === '(') d++; else if (s[i] === ')') d--; i++; }
      } else add(mm[1]);
      const al = ALIAS_RE.exec(s.slice(i, i + 200));
      if (!al) break;
      i += al[0].length;
    }
  }
  const re2 = new RegExp('(?<!' + ID + ')(?:join|update|insert\\s+into|into|delete\\s+from|delete|merge\\s+into|truncate\\s+table)\\s+(' + NAME + ')(\\s*\\()?', 'giu');
  while ((m = re2.exec(s))) {
    if (m[2] && /^join/i.test(m[0])) continue;
    // SELECT ... INTO :변수 는 호스트 변수라 표가 아님(add 가 ':' 로 걸러냄)
    add(m[1]);
  }
  return [...out].sort();
}

// "execute dbo.SP_X @a = :a" , "DECLARE P1 PROCEDURE FOR SP_X @a = :b" 에서 SP 이름과 인자
const RE_SP = new RegExp('(?<!' + ID + ')(?:exec(?:ute)?|procedure\\s+for)\\s+(' + NAME + ')', 'iu');
const RE_SP_PARAM = new RegExp('@(' + ID + '+)\\s*=\\s*([^,;\\r\\n]+)', 'gu');
function parseSpCall(text) {
  const m = RE_SP.exec(text);
  if (!m) return null;
  const params = [];
  for (const p of String(text).matchAll(RE_SP_PARAM)) params.push({ name: p[1], value: p[2].trim() });
  return { name: normalizeName(m[1]), rawName: m[1], params };
}

// :변수 목록(문자열·주석 밖, '::' 제외). 나온 순서대로, 중복 제거
const RE_HOST = new RegExp('(?<![:' + ID.slice(1, -1) + ']):\\s*(' + ID + '+(?:\\.' + ID + '+)*(?:\\[[^\\]]*\\])?)', 'gu');
function hostVars(text) {
  const s = maskSql(text);
  const out = [];
  const seen = new Set();
  let m;
  RE_HOST.lastIndex = 0;
  while ((m = RE_HOST.exec(s))) {
    if (s[m.index + 1] === ':') continue;
    const v = m[1].toLowerCase();
    if (!seen.has(v)) { seen.add(v); out.push(v); }
  }
  return out;
}

// SELECT ... INTO :a, :b FROM → 받는 변수
const RE_INTO = /\binto\s+((?::[^,]+?,\s*)*:[^,\s]+?)\s+from\b/iu;
function intoVars(text) {
  const m = RE_INTO.exec(maskSql(text));
  if (!m) return [];
  return hostVars(m[1]);
}

const RE_USING = new RegExp('(?<!' + ID + ')using\\s+(' + ID + '+)\\s*$', 'iu');

// 문장 시작 판별표(임베디드 SQL). 순서 = 먼저 맞는 것
const SQL_START = [
  [new RegExp('^select(?!' + ID + ')(?!\\s*\\()', 'iu'), 'SELECT'],
  [new RegExp('^insert\\s+into(?!' + ID + ')', 'iu'), 'INSERT'],
  [new RegExp('^update\\s+' + NAME + '\\s+set(?!' + ID + ')', 'iu'), 'UPDATE'],
  [new RegExp('^delete\\s+(?:from\\s+)?' + NAME + '(?:\\s|$)', 'iu'), 'DELETE'],
  [new RegExp('^declare\\s+' + ID + '+\\s+(?:dynamic\\s+)?procedure\\s+for(?!' + ID + ')', 'iu'), 'SP'],
  [new RegExp('^declare\\s+' + ID + '+\\s+(?:dynamic\\s+)?cursor\\s+for(?!' + ID + ')', 'iu'), 'CURSOR'],
  [new RegExp('^execute\\s+immediate(?!' + ID + ')', 'iu'), 'DYNAMIC'],
  [new RegExp('^prepare\\s+' + ID + '+', 'iu'), 'DYNAMIC'],
  [new RegExp('^execute\\s+dynamic(?!' + ID + ')', 'iu'), 'EXEC'],
  [new RegExp('^execute\\s+' + ID + '+(?:\\s+using\\s+[\\s\\S]*)?\\s*$', 'iu'), 'EXEC'],
  [new RegExp('^open\\s+(?:dynamic\\s+)?' + ID + '+(?:\\s+using(?!' + ID + ')[\\s\\S]*)?$', 'iu'), 'OPEN'],
  [new RegExp('^close\\s+' + ID + '+\\s*$', 'iu'), 'CLOSE'],
  [new RegExp('^fetch\\s+' + ID + '+', 'iu'), 'FETCH'],
  [new RegExp('^commit(?!' + ID + ')(?:\\s+using\\s+' + ID + '+)?\\s*$', 'iu'), 'COMMIT'],
  [new RegExp('^rollback(?!' + ID + ')(?:\\s+using\\s+' + ID + '+)?\\s*$', 'iu'), 'ROLLBACK'],
  [new RegExp('^connect(?!' + ID + ')(?:\\s+using\\s+' + ID + '+)?\\s*$', 'iu'), 'CONNECT'],
  [new RegExp('^disconnect(?!' + ID + ')(?:\\s+using\\s+' + ID + '+)?\\s*$', 'iu'), 'DISCONNECT'],
];

function classifyStatement(text) {
  const t = String(text || '').trim();
  for (const [re, k] of SQL_START) if (re.test(t)) return k;
  return null;
}

const RE_DECL_NAME = new RegExp('^declare\\s+(' + ID + '+)', 'iu');
const RE_EXEC_NAME = new RegExp('^(?:execute|open|close|fetch)\\s+(?:dynamic\\s+)?(' + ID + '+)', 'iu');

// 문장 1개 해석. kind 를 주지 않으면 판별함
function parseStatement(text, kind) {
  const t = String(text || '').trim();
  const k = kind || classifyStatement(t);
  if (!k) return null;
  const st = { kind: k, text: t, tables: [], hostVars: hostVars(t), into: [], using: '' };
  const u = RE_USING.exec(maskSql(t));
  if (u && k !== 'OPEN' && k !== 'EXEC') st.using = u[1].toLowerCase();
  if (k === 'SELECT' || k === 'INSERT' || k === 'UPDATE' || k === 'DELETE') {
    st.tables = extractTables(t);
    if (k === 'SELECT') st.into = intoVars(t);
  } else if (k === 'CURSOR') {
    st.decl = RE_DECL_NAME.exec(t)[1].toLowerCase();
    const sel = t.replace(new RegExp('^declare\\s+' + ID + '+\\s+(?:dynamic\\s+)?cursor\\s+for\\s*', 'iu'), '');
    st.select = sel;
    st.tables = /^select\b/i.test(sel) ? extractTables(sel) : [];
  } else if (k === 'SP') {
    st.decl = RE_DECL_NAME.exec(t)[1].toLowerCase();
    const sp = parseSpCall(t);
    if (sp) { st.sp = sp.name; st.rawSp = sp.rawName; st.params = sp.params; }
  } else if (k === 'EXEC' || k === 'OPEN' || k === 'CLOSE' || k === 'FETCH') {
    const m = RE_EXEC_NAME.exec(t);
    st.ref = m ? m[1].toLowerCase() : '';
    if (k === 'FETCH') st.into = hostVars(t);
  }
  return st;
}

module.exports = {
  ID, NAME, cleanSql, maskSql, normalizeName, extractTables, parseSpCall,
  hostVars, intoVars, classifyStatement, parseStatement, SQL_START,
};

// ---------- 자기 시험: node sql.js --selftest ----------
if (require.main === module && process.argv.includes('--selftest')) {
  const assert = require('assert');
  const cases = [];
  const t = (name, fn) => cases.push([name, fn]);
  t('한글 SP 이름', () => {
    const sp = parseSpCall('DECLARE PROC1 PROCEDURE FOR SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만;');
    assert.strictEqual(sp.name, 'SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만');
  });
  t('SP 인자', () => {
    const st = parseStatement('DECLARE p1 PROCEDURE FOR dbo.SP_X @a = :ls_a, @b = :ls_b USING sqlca');
    assert.strictEqual(st.kind, 'SP');
    assert.strictEqual(st.sp, 'SP_X');
    assert.strictEqual(st.decl, 'p1');
    assert.deepStrictEqual(st.params.map(p => p.name), ['a', 'b']);
    assert.deepStrictEqual(st.hostVars, ['ls_a', 'ls_b']);
    assert.strictEqual(st.using, 'sqlca');
  });
  t('여러 줄 UPDATE', () => {
    const txt = 'UPDATE CM_M_USERS_CON_INFO\n\t\tSET DISCONNECT_DATETIME = getdate()\n  WHERE USER_ID = :gs_user_id\n AND X = ( SELECT max(A) FROM CM_M_USERS_CON_INFO WHERE U = :gs_user_id )';
    const st = parseStatement(txt);
    assert.strictEqual(st.kind, 'UPDATE');
    assert.deepStrictEqual(st.tables, ['CM_M_USERS_CON_INFO']);
    assert.deepStrictEqual(st.hostVars, ['gs_user_id']);
  });
  t('SELECT INTO 와 문자열 안 콜론', () => {
    const st = parseStatement("SELECT sale_flag INTO :ls_rtn FROM CM_T_M_CLOSE_YMD WHERE a = ':x' and b = :as_ymd");
    assert.deepStrictEqual(st.into, ['ls_rtn']);
    assert.deepStrictEqual(st.hostVars, ['ls_rtn', 'as_ymd']);
    assert.deepStrictEqual(st.tables, ['CM_T_M_CLOSE_YMD']);
  });
  t('한글 표 이름', () => {
    assert.deepStrictEqual(extractTables('select a from 거래처_마스터 t, CM_X y where 1=1'), ['CM_X', '거래처_마스터']);
  });
  t('판별 아님', () => {
    assert.strictEqual(classifyStatement('close(w_x)'), null);
    assert.strictEqual(classifyStatement('this.update()'), null);
    assert.strictEqual(classifyStatement('EXECUTE PROC1'), 'EXEC');
    assert.strictEqual(classifyStatement('commit using sqlca'), 'COMMIT');
  });
  let fail = 0;
  for (const [n, fn] of cases) {
    try { fn(); console.log('PASS ' + n); } catch (e) { fail++; console.log('FAIL ' + n + ': ' + e.message); }
  }
  console.log(`sql.js selftest ${cases.length - fail}/${cases.length}`);
  process.exitCode = fail ? 1 : 0;
}
