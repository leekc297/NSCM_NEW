#!/usr/bin/env node
'use strict';
// check-pkg — PKG 이식 게이트: Doc/gen/<ID>/<ID>_PKG.sql (또는 --file) 에 T-SQL 잔재·미이식 TODO·ASIS 원문 블록이 남아 있으면 BLOCK
//   node check-pkg.js <ID> | --file x.sql   [--json]      exit 0/1(WARN)/2(BLOCK)
const fs = require('fs'); const path = require('path');
// 2026-12-03 VMO 20261202234729_SELF: harness.json 기본 경로 = vibe-ctx.harnessFile()(NSCM = 종전 tools/Harness/harness.json). 해석 실패 = 종전 경로
const HARNESS_JSON = (() => { try { return require(path.join(__dirname, '..', 'VibeManager', 'vibe-ctx')).harnessFile(); } catch (_) { return path.join(__dirname, 'harness.json'); } })();
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
// 2026-12-16 VMO 20261213154425_SELF: harness.json 경로 키 상대 값 = 프로젝트 루트 기준 절대 경로(vibe-ctx absHarnessPaths). 해석 실패 = 원문 값
const absCfg = h => { try { const vc = require(path.join(__dirname, '..', 'VibeManager', 'vibe-ctx')); return vc.absHarnessPaths(h, vc.projectRoot()); } catch (_) { return h; } };
const cfg = absCfg(JSON.parse(fs.readFileSync(opt('--config', HARNESS_JSON), 'utf8').replace(/^﻿/, '')));
const ID = (a.find(x => !x.startsWith('--') && !['--file', '--config'].includes(a[a.indexOf(x) - 1])) || '').toUpperCase();
const file = opt('--file') || path.join(cfg.genOutDir, ID, `${ID}_PKG.sql`);
if (!fs.existsSync(file)) { console.error('파일 없음: ' + file); process.exit(2); }
const raw = fs.readFileSync(file, 'utf8');
// 주석/문자열 제거본으로 판정 (ASIS 블록은 별도 카운트)
const asisBlocks = (raw.match(/\/\* ===== ASIS /g) || []).length;
const code = raw.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/--.*$/gm, '').replace(/'(?:[^']|'')*'/g, "''");
const F = []; const add = (level, c, msg, line) => F.push({ level, code: c, msg, where: line ? `${path.basename(file)}:${line}` : path.basename(file) });
// 문자열 리터럴은 남기고 주석만 공백화한 본 (센티널 리터럴 '-'/'/' 판정용 — 개행 보존, '' 이스케이프·주석 안 따옴표 인식)
const codeStr = (() => { let o = ''; let i = 0; const n = raw.length; while (i < n) { const c = raw[i], d = raw[i + 1];
  if (c === '-' && d === '-') { while (i < n && raw[i] !== '\n') { o += ' '; i++; } continue; }
  if (c === '/' && d === '*') { const e = raw.indexOf('*/', i + 2); const end = e < 0 ? n : e + 2; o += raw.slice(i, end).replace(/[^\n]/g, ' '); i = end; continue; }
  if (c === "'") { let j = i + 1; while (j < n) { if (raw[j] === "'") { if (raw[j + 1] === "'") { j += 2; continue; } break; } j++; } o += raw.slice(i, j + 1); i = j + 1; continue; }
  o += c; i++; } return o; })();
const lineOf = idx => code.slice(0, idx).split('\n').length;
const rules = [
  ['P01', 'BLOCK', /\bISNULL\s*\(/gi, 'ISNULL → NVL'], ['P02', 'BLOCK', /\bGETDATE\s*\(\)/gi, 'GETDATE() → SYSDATE'], ['P03', 'BLOCK', /\bSELECT\s+TOP\s+\d+/gi, 'TOP n → FETCH FIRST n ROWS ONLY'],
  ['P04', 'BLOCK', /(^|[^\w@])#\w+/g, '임시테이블 #T → GTT/WITH'], ['P05', 'BLOCK', /@@ROWCOUNT|@@ERROR|@@IDENTITY/gi, '@@ROWCOUNT → SQL%ROWCOUNT'], ['P06', 'BLOCK', /\bWITH\s*\(\s*NOLOCK\s*\)/gi, 'NOLOCK 힌트 제거'],
  ['P07', 'BLOCK', /\bCONVERT\s*\(\s*(N?VARCHAR|DATETIME|INT)/gi, 'CONVERT → TO_CHAR/TO_DATE/TO_NUMBER'], ['P08', 'BLOCK', /\bDATEADD\s*\(|\bDATEDIFF\s*\(/gi, 'DATEADD/DATEDIFF → 날짜 산술/MONTHS_BETWEEN'], ['P09', 'BLOCK', /\bLEN\s*\(/gi, 'LEN → LENGTH'],
  ['P10', 'BLOCK', /\bIIF\s*\(/gi, 'IIF → CASE'], ['P11', 'BLOCK', /\bSET\s+NOCOUNT\b/gi, 'SET NOCOUNT 제거'], ['P12', 'BLOCK', /\bDECLARE\s+@/gi, 'DECLARE @v → IS 절 변수'], ['P13', 'BLOCK', /\bEXEC(?:UTE)?\s+(?:dbo\.)?\[?\w+\]?\s/gi, 'EXEC dbo.SP → PKG.PROC 호출'],
  ['P14', 'BLOCK', /\bSP_EXECUTESQL\b/gi, 'sp_executesql → EXECUTE IMMEDIATE'], ['P15', 'BLOCK', /\bN'/g, "N'' 접두 제거"], ['P16', 'WARN', /\bSTRING_AGG\s*\(/gi, 'STRING_AGG → LISTAGG'], ['P17', 'WARN', /\bCHARINDEX\s*\(/gi, 'CHARINDEX → INSTR(인자 순서 반대)'],
  ['P18', 'WARN', /\bSUBSTRING\s*\(/gi, 'SUBSTRING → SUBSTR'], ['P19', 'WARN', /\bCAST\s*\([^)]*\bAS\s+(N?VARCHAR|INT|DATETIME)\b/gi, 'CAST AS VARCHAR/INT/DATETIME → TO_CHAR/TO_NUMBER/TO_DATE'],
  ['P20', 'BLOCK', /TODO 이식/g, '미이식 TODO 잔존'], ['P21', 'BLOCK', /SELECT NULL AS TODO_COLUMN FROM DUAL WHERE 1 = 0/g, '빈 결과셋 스텁 잔존'],
];
for (const [c, lv, re, msg] of rules) { let m; let n = 0; const src = /TODO/.test(msg) || /스텁/.test(msg) ? raw : code; while ((m = re.exec(src)) && n < 20) { n++; add(lv, c, msg, lineOf(src === raw ? m.index : m.index)); } }
// ── P30+: 이관 Oracle 룰 (10_RULES_KEEP.md §H)
{
  const R2 = [
    ['P30', 'BLOCK', /\bNVL\s*\([^,()]+,\s*NULL\s*\)/gi, 'NVL(x, NULL) 금지 — ISNULL(x,\'\') 오변환 계보 (#127)'],
    ['P31', 'BLOCK', /\bTRUNCATE\s+TABLE\s+\w*(GTT|TMP|TEMP)\w*/gi, 'GTT TRUNCATE(DDL) 금지 → DELETE (#107)'],
    ['P32', 'WARN', /\bTO_DATE\s*\(\s*[\w.:]+\s*\)/gi, '단일 인자 TO_DATE 금지 — 마스크 명시 (#109 NLS 암묵변환)'],
    ['P33', 'WARN', /\bTO_CHAR\s*\(\s*(SYSDATE|\w*_DT|\w*_DATE|\w*DTM)\s*\)/gi, 'DATE TO_CHAR 무마스크 금지 (#109)'],
    ['P34', 'WARN', /\bSUBSTR\s*\(\s*[^,]+,\s*0\s*,/gi, 'SUBSTR(s,0,n) — MSSQL 0 인덱스 잔재 audit (#61)'],
    ['P35', 'WARN', /\/\*\+\s*(INDEX|FULL|LEADING|USE_NL|USE_HASH)/gi, '힌트 우선 금지 — ①함수 제거 ②인덱스 구문 ③힌트 순서 (#129)'],
    ['P36', 'WARN', /\bUTL_CALL_STACK\.SUBPROGRAM\s*\(\s*1\s*\)\s*\(\s*([2-9])\s*\)/gi, 'UTL_CALL_STACK.SUBPROGRAM(1)(N) — .COUNT>=N 안전체크 동반 (#62)'],
    ['P37', 'WARN', /\bREGEXP_(SUBSTR|REPLACE|LIKE)\s*\(/gi, 'REGEXP 함수 — 성능 안티패턴 후보(문자열 분해는 GTT 사전적재) (#31/#110)'],
    ['P38', 'WARN', /WHEN\s+OTHERS\s+THEN\s+NULL\s*;/gi, 'WHEN OTHERS THEN NULL — 예외 삼킴 금지, 전파 (#137)'],
  ];
  for (const [c, lv, re, msg] of R2) { let m; let n = 0; while ((m = re.exec(code)) && n < 20) { n++; add(lv, c, msg, lineOf(m.index)); } }
}
// ── P39/P40: 널 센티널 '/' (사용자 2026-10-15 — 신규 NULL 초기값·비교 = '/', 원래 '-' 데이터 유지, 과도기 IN ('-','/')) — 10_RULES_KEEP §H2 · hook #119 §0.5
{
  const R3 = [
    ['P39', 'BLOCK', /\bNVL\s*\((?:[^()']|'(?:[^']|'')*'|\((?:[^()']|'(?:[^']|'')*')*\))*?,\s*'-'\s*\)|\bDEFAULT\s+(?:ON\s+NULL\s+)?'-'(?!')/gi, "NVL(x,'-')/DEFAULT '-' 금지 — 신규 NULL 센티널은 '/' (사용자 2026-10-15 · #119 §0.5 · 원래 '-' 데이터는 유지)"],
    ['P40', 'WARN', /(?:=|<>|!=)\s*'-'(?!')|\bIN\s*\(\s*'-'\s*\)/gi, "'-' 단독 비교 — 과도기 IN ('-','/') 또는 AS-IS 가 '-' 를 실값으로 쓰는 컬럼인지 확인, 사유를 PKG_NOTES 에 (#119 §0.5)"],
  ];
  const lineOfStr = idx => codeStr.slice(0, idx).split('\n').length;
  for (const [c, lv, re, msg] of R3) { let m; let n = 0; while ((m = re.exec(codeStr)) && n < 20) { n++; add(lv, c, msg, lineOfStr(m.index)); } }
}
// ── P41: 메시지 ID (사용자 2026-10-22) — AS-IS SP 가 돌려주던 MSG ID 를 PKG 에 그대로 두면 TO-BE 에서 다른 문구가 뜬다(MSG00001 AS-IS '모든 항목은 필수 입력입니다.' / TO-BE '저장 하시겠습니까?')
//    AS-IS SP 원문(register.json procs 의 asis_sp → Doc/asisfacts/db/modules/dbo.<SP>.sql)에 나온 ID 가 PKG 문자열에 그대로 있고 TO-BE 에서 뜻이 다르면 BLOCK — 문구로 찾은 TO-BE ID(lib/msgmap)
{
  const MM = require('./lib/msgmap'); const M = MM.load(cfg);
  if (M.ok && ID) {
    const used = new Set(); let reg = {}; try { reg = JSON.parse(fs.readFileSync(path.join(cfg.genOutDir, ID, 'register.json'), 'utf8')); } catch { /* register 없음 */ }
    for (const p of reg.procs || []) { const sp = String(p.asis_sp || '').replace(/^dbo\./i, ''); if (!sp) continue; const f = path.join(cfg.asisOutDir || '', 'db', 'modules', `dbo.${sp}.sql`); try { for (const m of fs.readFileSync(f, 'utf8').matchAll(/MSG\d{5}/g)) used.add(m[0]); } catch { /* 원문 없음 */ } }
    const seen = new Set(); const lineOfStr = idx => codeStr.slice(0, idx).split('\n').length;
    for (const m of codeStr.matchAll(/MSG\d{5}/g)) {
      const c = m[0]; if (!used.has(c) || seen.has(c) || !MM.collides(M, c)) continue; const r = MM.map(M, c); if (r.tobe === c) continue; seen.add(c);
      add('BLOCK', 'P41', `AS-IS 메시지 ID 그대로 사용: ${c} — AS-IS '${r.asisText.slice(0, 40)}' / TO-BE ${c} = '${((M.tobe.get(c) || {}).KO || '').slice(0, 40)}' → 문구로 찾은 TO-BE ID ${r.tobe}${r.tobe === 'MSG?????' ? ' (TO-BE 에 같은 문구 없음 — msg_master 신규 등록 MSG01001+)' : ''}`, lineOfStr(m.index));
    }
  }
}
// ── P42: 조회 결과 결정적 순서 (CR-075 · 사용자 판정 2026-10-28 "조회 QUERY 에 ORDER 가 없거나 그리드 정렬이 누락되면 오류")
//    그리드에 바인딩되는 GET PROC(PROC_M sheet 가 SHEET_COLUMNS 메타를 가진 시트) 본문에 ORDER BY 가 없으면 BLOCK. 룩업·집계(비그리드 시트)·SAVE 는 대상 아님.
//    AS-IS 정렬 키(sort_rules.csv)가 있는데 ORDER BY 에 NULLS FIRST/NVL 이 없으면 WARN — MSSQL 은 빈 값을 맨 앞, Oracle 은 NULL 을 맨 뒤에 둬 같은 ORDER BY 라도 실제 순서가 다르다(SCP0007 CUSTOMER 110행 실측).
{
  try {
    const { readCsv } = require('../TobeFacts/src/util');
    const pmP = path.join(cfg.tobeOutDir || '', 'db', 'proc_meta.csv'), scP = path.join(cfg.tobeOutDir || '', 'db', 'sheet_columns.csv');
    if (ID && fs.existsSync(pmP) && fs.existsSync(scP)) {
      const gridSheets = new Set(readCsv(scP).filter(r => String(r.program_id || '').toUpperCase() === ID).map(r => r.sheet_name));
      const pm = readCsv(pmP).filter(r => String(r.menu_id || '').toUpperCase() === ID && r.proc && /SEARCH|GET|FIND|LIST/i.test(String(r.btn || '') + ' ' + String(r.proc_nm || '')));
      const srP = path.join(cfg.asisOutDir || '', 'screens', ID, 'sort_rules.csv');
      const sortKeys = fs.existsSync(srP) ? readCsv(srP).filter(r => r.kind === 'SQL' && r.keys && String(r.depth || '0') === '0') : [];
      for (const r of pm) {
        const proc = String(r.proc_nm || r.proc.split('.').pop() || '').toUpperCase(); if (!gridSheets.has(r.sheet)) continue;
        const hi = codeStr.search(new RegExp(`^\\s*PROCEDURE\\s+${proc}\\b`, 'im')); if (hi < 0) continue;  // codeStr: 동적 SQL 문자열 안의 ORDER BY 도 본다(주석만 제거) · CRLF 안전(인덱스 슬라이스)
        const ei = codeStr.slice(hi).search(new RegExp(`^\\s*END\\s+${proc}\\s*;`, 'im')); const m = [null, '', codeStr.slice(hi, ei > 0 ? hi + ei : undefined)];
        const body = m[2]; const ob = [...body.matchAll(/\bORDER\s+BY\b([\s\S]*?)(?:;|'\s*;|\n\s*\n|$)/gi)];
        const line = lineOf(hi);
        if (!ob.length) add('BLOCK', 'P42', `${proc}: 그리드(sheet '${r.sheet}') 조회 PROC 에 ORDER BY 없음 — 조회 결과는 결정적 순서 필수(CR-075). AS-IS 키 ${sortKeys.filter(k => k.sp && proc.includes(k.sp.replace(/^.*?_/, '').toUpperCase())).map(k => k.keys).join(' | ') || '(AS-IS 도 없음 → 화면 키 컬럼 순)'}`, line);
        else if (sortKeys.length && !ob.some(x => /NULLS\s+FIRST/i.test(x[1]))) add('WARN', 'P42', `${proc}: ORDER BY 에 NULLS FIRST 없음 — 빈 값 행이 MSSQL(맨 앞)과 달리 맨 뒤로 정렬될 수 있음(CR-075 ④ · SCP0007 CUSTOMER 실측)`, line);
      }
    }
  } catch (e) { add('WARN', 'P42', `CR-075 검사 실행 실패: ${String(e.message || e).slice(0, 120)}`); }
}
// ── VR3: VALIDATION 취합 대조 (사용자 지시 2026-10-23) — SCP·SSP 화면 DB 검증 중 취합 기준 TO-BE 미적용 행(AS-IS SP 에 있고 TO-BE 에 없던 검사)·TAG 현황 안내.
//    2026-10-22 16:25 스냅샷 판정이라 이후 이식분을 반영하지 못한다 → WARN. 대조 지시 = prompts/port_pkg.md 3-2
{
  const VR = require('./lib/valref'); const vr = ID ? VR.find(cfg, ID) : null;
  if (vr && vr.screen) {
    const db = vr.block.filter(x => x['UI / DB'] === 'DB'); const miss = db.filter(x => x['TO-BE 적용여부'] === '미적용');
    const tg = {}; for (const x of db) for (const t of String(x['TO-BE 적용 TAG'] || '').split(/\s*\n\s*/)) if (t) tg[t] = (tg[t] || 0) + 1;
    if (miss.length || Object.keys(tg).length) add('WARN', 'VR3', `VALIDATION 취합(${vr.stamp}) DB 행 ${db.length}건 — 미적용 ${miss.length}${miss.length ? ` (${miss.slice(0, 5).map(x => String(x['(참고) AS-IS 근거 위치'] || '').split(' / ')[0]).join(', ')}${miss.length > 5 ? ' …' : ''})` : ''} · TAG ${Object.entries(tg).map(([k, v]) => `${k} ${v}`).join(' ') || '없음'} → ${vr.screen} 의 DB 행과 대조`);
  }
}
if (asisBlocks) add('BLOCK', 'P00', `ASIS 원문 블록 ${asisBlocks}개 잔존 — 이식 후 삭제`);
if (!/CREATE OR REPLACE PACKAGE BODY/i.test(raw)) add('BLOCK', 'P90', 'PACKAGE BODY 없음');
// 규약: 모든 PROCEDURE 에 O_RESULT_CURSOR, EXCEPTION WHEN OTHERS
const procs = [...raw.matchAll(/^PROCEDURE\s+(\w+)\s*\(([\s\S]*?)\)\s*IS([\s\S]*?)^END\s+\1;/gim)];
for (const p of procs) { if (!/O_RESULT_CURSOR\s+OUT/i.test(p[2])) add('BLOCK', 'P91', `${p[1]}: O_RESULT_CURSOR OUT 없음`); if (!/WHEN OTHERS/i.test(p[3])) add('BLOCK', 'P92', `${p[1]}: EXCEPTION WHEN OTHERS 없음`); if (!/RAISE_APPLICATION_ERROR\s*\(\s*-20001/i.test(p[3])) add('WARN', 'P93', `${p[1]}: RAISE_APPLICATION_ERROR(-20001 규약 아님`); }
const block = F.filter(f => f.level === 'BLOCK'), warn = F.filter(f => f.level === 'WARN');
const title = `[Harness PKG] ${ID || path.basename(file)} — BLOCK ${block.length} / WARN ${warn.length} (PROC ${procs.length})`;
if (a.includes('--json')) console.log(JSON.stringify({ id: ID, file, block: block.length, warn: warn.length, findings: F }));
else { (block.length ? console.error : console.log)([title, ...block.map(f => `  ✗ ${f.code} ${f.msg} @${f.where}`), ...warn.slice(0, 30).map(f => `  ! ${f.code} ${f.msg} @${f.where}`)].join('\n')); }
try { fs.writeFileSync(path.join(path.dirname(file), 'CHECK_PKG.md'), `# ${title}\n\n` + F.map(f => `- ${f.level} ${f.code} ${f.msg} @${f.where}`).join('\n') + '\n', 'utf8'); } catch { }
process.exit(block.length ? 2 : warn.length ? 1 : 0);
