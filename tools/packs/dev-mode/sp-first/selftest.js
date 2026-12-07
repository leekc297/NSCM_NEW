#!/usr/bin/env node
'use strict';
// sp-first 팩 자기 시험. 2026-12-05 VMO 20261204230932_SELF
//   node tools/packs/dev-mode/sp-first/selftest.js
// T1 pack.json 과 contract_v1.json 대조, T2 계약 함수 제공, T3 scope()(sp-first, 다른 값, 파일 없음, 깨진 JSON),
// T4 allowedTargets 표, T5 spColumns(별칭 형식, 대입, INSERT SELECT, SELECT INTO, SELECT *, UNION, 주석, CASE, 뒤 정의 덮음),
// T6 inlineSql, T7 caseCheck(일치, 대소문자 차이, SP 에 없음, 미검증 3종, 경로 인자), T8 scan(임시 프로젝트 폴더),
// T9 룰 문서, T10 members 파일, T11 SAMWON 실데이터 scan(폴더 있을 때만)
// DB 접속, 쓰기 없음(임시 폴더만 씀)
const fs = require('fs');
const os = require('os');
const path = require('path');

const C = require('./contract');
const ROOT = C.ROOT;
const S = C.spFirst;
const results = [];
const T = (name, ok, detail) => { results.push({ name, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' | ' + detail : ''}`); };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const SQL = `
-- CREATE PROCEDURE SP_COMMENT_ONLY  (주석 안이라 SP 아님)
CREATE PROCEDURE [dbo].[SP_A]
  @as_key VARCHAR(10)
AS
BEGIN
  DECLARE @cnt INT
  SELECT @cnt = COUNT(*) FROM T_X
  INSERT INTO #tmp (A, B) SELECT A, B FROM T_Y
  SELECT X, Y INTO #t2 FROM T_Z
  /* SELECT NOPE FROM T */
  SELECT DISTINCT TOP 10
         a.ITEM_CODE,
         [ITEM_DESC],
         ISNULL(a.QTY, 0) AS PLAN_QTY,
         line_no = a.LINE,
         'FROM' AS from_txt,
         CASE WHEN a.F = 'Y' THEN 1 ELSE 0 END AS use_yn,
         (SELECT MAX(Z) FROM T_Q WHERE T_Q.K = a.K) max_z,
         a.AMT * 2 "AMT2",
         'S' + a.CD 'CODE_TXT'
    FROM T_ITEM a
   WHERE a.K = @as_key
  UNION ALL
  SELECT B1, B2, B3, B4, B5, B6, B7, B8, B9 FROM T_B
END;
GO
CREATE PROC SP_STAR AS SELECT * FROM T_X
GO
CREATE PROCEDURE SP_NOSEL @a INT AS BEGIN UPDATE T SET A = @a END
GO
CREATE FUNCTION dbo.f_x() RETURNS INT AS BEGIN RETURN (SELECT 1) END
GO
CREATE PROCEDURE SP_EXPR AS SELECT A.X + B.Y, C FROM T A
GO
CREATE PROCEDURE SP_A AS SELECT NEW_COL FROM T
GO
ALTER PROCEDURE SP_ALT AS SELECT Alt_Col FROM T
`;

const ROUTE = `import { dbExecSP, dbQuery } from '../db.js';
router.get('/work', async (req, res) => { const r = await dbExecSP('SP_WORK', {}); res.json(r); });
router.get('/item/:code', async (req, res) => { const r = await dbExecSP<any>("SP_ITEM", {}); });
router.get('/star', async (req, res) => { await dbExecSP('SP_STAR'); });
router.get('/ghost', async (req, res) => { await dbExecSP('SP_GHOST'); });
router.post('/work', async (req, res) => { await dbExecSP('SP_WORK_SAVE'); });
router.get('/raw', async (req, res) => {
  const rows = await dbQuery(\`SELECT 1\`);
  const one = await dbQueryOne<User>('SELECT 1');
  // await dbQuery('주석')
  await dbExecute('UPDATE T SET A=1');
  await request.query('SELECT 2');
});`;

const SPS = `
CREATE PROCEDURE SP_WORK AS SELECT WORK_CODE, work_desc, Prod_Qty FROM T
GO
CREATE PROCEDURE SP_ITEM AS SELECT ITEM_CODE FROM T
GO
CREATE PROCEDURE SP_STAR AS SELECT * FROM T
GO`;

const scr = (gets, fields) => gets.map(g => `const r = await api.get('${g}', { params });`).join('\n') + '\n' + fields.map(f => `  col.accessor('${f}', { header: '${f}' }),`).join('\n');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-spfirst-selftest-'));
try {
  // T1
  const pack = readJson(path.join(__dirname, 'pack.json'));
  const cv = readJson(path.join(ROOT, 'tools', 'packs', 'contract_v1.json'));
  const axis = cv.axes.find(x => x.key === 'devMode');
  T('T1 pack.json', axis && pack.name === 'sp-first' && pack.axis === 'devMode' && axis.required.every(r => pack.provides.includes(r))
    && Object.values(pack.entry).every(f => fs.existsSync(path.join(__dirname, f))) && pack.rules.every(f => fs.existsSync(path.join(__dirname, f))),
    `name ${pack.name} · provides ${pack.provides.join(',')} · 필수 ${axis ? axis.required.join(',') : '없음'} · 룰 ${pack.rules.length}개`);

  // T2
  const need = cv.contracts.filter(c => pack.provides.includes(c.name)).flatMap(c => c.functions.map(fn => `${c.name}.${fn.name}`));
  const extra = Object.keys(pack.functions).filter(k => !['scope', 'allowedTargets'].includes(k)).map(k => `spFirst.${k}`);
  const lack = [...need, ...extra].filter(k => { const [c, fn] = k.split('.'); return !C[c] || typeof C[c][fn] !== 'function'; });
  T('T2 계약 함수', need.length === 2 && extra.length === 3 && !lack.length, `계약 ${need.length}개 + 검사 ${extra.length}개 · 없음 ${lack.length}개${lack.length ? ' ' + lack.join(',') : ''}`);

  // T3
  const w = (n, v) => { const f = path.join(tmp, n); fs.writeFileSync(f, v); return f; };
  const fSp = w('p1.json', JSON.stringify({ packs: { devMode: 'sp-first' } }));
  const fDb = w('p2.json', JSON.stringify({ packs: { devMode: 'db-first' } }));
  const fBad = w('p3.json', '{ packs: ');
  const s3 = [C.devMode.scope(fSp), C.devMode.scope(fDb), C.devMode.scope(path.join(tmp, 'none.json')), C.devMode.scope(fBad)];
  T('T3 scope()', eq(s3, ['SP_FIRST', null, null, null]), `sp-first ${s3[0]} · db-first ${s3[1]} · 파일 없음 ${s3[2]} · 깨진 JSON ${s3[3]}`);

  // T4
  const a = C.devMode.allowedTargets('SP_FIRST');
  const ok4 = a && a.edit.includes('db:sp') && a.edit.includes('packages/api/src/routes') && a.edit.includes('packages/web/src')
    && a.guideOnly.length === 0 && eq(a.forbid, ['inlineSql']) && C.devMode.allowedTargets('__NONE__') === null && C.devMode.allowedTargets('DB_ONLY') === null;
  T('T4 allowedTargets', ok4, `SP_FIRST 수정 ${a ? a.edit.length : '-'}개, 금지 ${a ? a.forbid.join(',') : '-'} · 표에 없는 값 null`);

  // T5
  const sc = S.spColumns(SQL);
  const names = Object.keys(sc).sort();
  const wantA = ['ITEM_CODE', 'ITEM_DESC', 'PLAN_QTY', 'line_no', 'from_txt', 'use_yn', 'max_z', 'AMT2', 'CODE_TXT'];
  // 뒤 정의(SP_A AS SELECT NEW_COL)가 앞 정의를 덮으므로 앞 정의는 따로 확인
  const firstA = S.spColumns(SQL.split('CREATE PROC SP_STAR')[0]).SP_A;
  const c5 = [
    ['SP 목록', eq(names, ['SP_A', 'SP_ALT', 'SP_EXPR', 'SP_NOSEL', 'SP_STAR']), names.join(',')],
    ['SP_A 컬럼', firstA && eq(firstA.columns, wantA), firstA ? JSON.stringify(firstA.columns) : '없음'],
    ['SP_A 결과 집합 1개(대입, INSERT SELECT, SELECT INTO, UNION 뒤 제외)', firstA && firstA.sets.length === 1, firstA ? firstA.sets.length : '-'],
    ['뒤 정의 덮음', eq(sc.SP_A.columns, ['NEW_COL']), JSON.stringify(sc.SP_A.columns)],
    ['SELECT *', sc.SP_STAR.columns === null && sc.SP_STAR.reason === 'SELECT *', sc.SP_STAR.reason],
    ['SELECT 없음', sc.SP_NOSEL.columns === null && sc.SP_NOSEL.reason === '결과 집합 SELECT 없음', sc.SP_NOSEL.reason],
    ['해석 못 한 식', sc.SP_EXPR.columns === null && /해석 못 한 식 1개/.test(sc.SP_EXPR.reason) && eq(sc.SP_EXPR.sets[0].partial, ['C']), sc.SP_EXPR.reason],
    ['ALTER PROC', eq(sc.SP_ALT.columns, ['Alt_Col']), JSON.stringify(sc.SP_ALT.columns)],
  ];
  const bad5 = c5.filter(x => !x[1]);
  T('T5 spColumns', !bad5.length, `${c5.length}건 · 다름 ${bad5.length}건${bad5.length ? ' ' + bad5.map(x => `${x[0]}=${x[2]}`).join(' ; ') : ''}`);

  // T6
  const inl = S.inlineSql(ROUTE, 'r.ts');
  const got6 = inl.map(x => `${x.line}:${x.call}`);
  T('T6 inlineSql', eq(got6, ['8:dbQuery', '9:dbQueryOne', '11:dbExecute', '12:.query']), got6.join(','));

  // T7
  const routes = S.routeSps(ROUTE, '/api/pr');
  const cc = S.caseCheck({
    sps: S.spColumns(SPS), routes,
    screens: [
      { screen: 'SC_OK', text: scr(['/pr/work'], ['WORK_CODE', 'WORK_DESC', 'prod_qty', 'NOPE']) },
      { screen: 'SC_PARAM', text: "api.get(`/pr/item/${code}`);\n  col.accessor('item_code', {})" },
      { screen: 'SC_STAR', text: scr(['/pr/star'], ['A']) },
      { screen: 'SC_GHOST', text: scr(['/pr/ghost'], ['B']) },
      { screen: 'SC_NOAPI', text: scr([], ['C']) },
    ],
  });
  const by = Object.fromEntries(cc.screens.map(s => [s.screen, s]));
  const c7 = [
    ['라우트 연결', eq(routes.map(r => `${r.method} ${r.path} ${r.sps.join('+')}`), ['GET /api/pr/work SP_WORK', 'GET /api/pr/item/:code SP_ITEM', 'GET /api/pr/star SP_STAR', 'GET /api/pr/ghost SP_GHOST', 'POST /api/pr/work SP_WORK_SAVE', 'GET /api/pr/raw '])],
    ['일치', by.SC_OK.ok === 1],
    ['대소문자 차이', eq(by.SC_OK.caseMismatch.map(x => `${x.field}>${x.sp}`), ['WORK_DESC>work_desc', 'prod_qty>Prod_Qty'])],
    ['SP 에 없음', eq(by.SC_OK.notInSp.map(x => x.field), ['NOPE'])],
    ['경로 인자', eq(by.SC_PARAM.sps, ['SP_ITEM']) && eq(by.SC_PARAM.caseMismatch.map(x => x.field), ['item_code'])],
    ['미검증 SELECT *', by.SC_STAR.unverified.length === 1 && /SELECT \*/.test(by.SC_STAR.unverified[0].reason)],
    ['미검증 SP 원문 없음', by.SC_GHOST.unverified.length === 1 && /SP 원문 없음 SP_GHOST/.test(by.SC_GHOST.unverified[0].reason)],
    ['미검증 조회 API 없음', by.SC_NOAPI.unverified.length === 1 && by.SC_NOAPI.unverified[0].reason === '조회 API 없음'],
    ['합계', eq(cc.totals, { screens: 5, fields: 8, ok: 1, caseMismatch: 3, notInSp: 1, unverified: 3 })],
  ];
  const bad7 = c7.filter(x => !x[1]);
  T('T7 caseCheck', !bad7.length, `${c7.length}건 · 다름 ${bad7.length}건${bad7.length ? ' ' + bad7.map(x => x[0]).join(',') : ''} · 합계 ${JSON.stringify(cc.totals)}`);

  // T8
  const proj = path.join(tmp, 'proj');
  const mk = (rel, txt) => { const f = path.join(proj, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
  mk('docs/samwon_erp_sp.sql', SPS);
  mk('docs/fix_sp.sql', 'CREATE PROCEDURE SP_STAR AS SELECT S1, s2 FROM T\nGO');
  mk('packages/api/src/index.ts', "import prRoutes from './routes/pr.routes.js';\napp.use('/api/pr', prRoutes);");
  mk('packages/api/src/routes/pr.routes.ts', ROUTE);
  mk('packages/web/src/features/screen/SC_OK.tsx', scr(['/pr/work'], ['WORK_CODE', 'WORK_DESC']));
  mk('packages/web/src/features/screen/SC_STAR.tsx', scr(['/pr/star'], ['S1', 'S2']));
  const r8 = S.scan(proj);
  const ok8 = r8 && eq(r8.spFiles, ['docs/samwon_erp_sp.sql', 'docs/fix_sp.sql']) && r8.sp.total === 3 && r8.sp.resolved === 3
    && r8.routes.total === 6 && r8.routes.withSp === 5 && r8.inlineSql.length === 4
    && eq(r8.caseCheck.totals, { screens: 2, fields: 4, ok: 2, caseMismatch: 2, notInSp: 0, unverified: 0 }) && S.scan(path.join(tmp, 'none')) === null;
  T('T8 scan 임시 프로젝트', ok8, r8 ? `SP 파일 ${r8.spFiles.length}개 · SP ${r8.sp.resolved}/${r8.sp.total} · 라우트 ${r8.routes.withSp}/${r8.routes.total} · 인라인 SQL ${r8.inlineSql.length}건 · 대조 ${JSON.stringify(r8.caseCheck.totals)} · 폴더 없음 null` : 'scan null');

  // T9
  const md = fs.readFileSync(path.join(__dirname, 'rules', 'sp-first.md'), 'utf8');
  const heads = ['## 1. 작업 범위', '## 2. 인라인 SQL 금지', '## 3. SP 반환 컬럼 대소문자', '## 4. 미검증으로 두는 것', '## 5. 실행'];
  const miss9 = heads.filter(h => !md.includes(h));
  T('T9 룰 문서', !miss9.length && /DB 조회 검사/.test(md), `절 ${heads.length - miss9.length}/${heads.length}${miss9.length ? ' 없음 ' + miss9.join(',') : ''}`);

  // T10
  const miss = pack.members.filter(m => !fs.existsSync(path.join(ROOT, m.path)));
  T('T10 members', !miss.length && pack.members.length === 4, `${pack.members.length}개 · 없음 ${miss.length}개`);

  // T11
  if (fs.existsSync(pack.project_root_default)) {
    const t0 = Date.now();
    const r = S.scan();
    const ok11 = r && r.sp.total > 0 && r.routes.withSp > 0 && r.caseCheck.totals.fields > 0
      && r.caseCheck.totals.fields === r.caseCheck.totals.ok + r.caseCheck.totals.caseMismatch + r.caseCheck.totals.notInSp + r.caseCheck.totals.unverified;
    T('T11 SAMWON 실데이터 scan', ok11, r ? `SP ${r.sp.resolved}/${r.sp.total}(SELECT * ${r.sp.star}, SELECT 없음 ${r.sp.noSelect}) · 라우트 ${r.routes.withSp}/${r.routes.total} · 인라인 SQL ${r.inlineSql.length}건 · 화면 ${r.caseCheck.totals.screens} 필드 ${r.caseCheck.totals.fields} 일치 ${r.caseCheck.totals.ok} 대소문자 차이 ${r.caseCheck.totals.caseMismatch} SP 에 없음 ${r.caseCheck.totals.notInSp} 미검증 ${r.caseCheck.totals.unverified} · ${Date.now() - t0}ms` : 'scan null');
  } else {
    console.log(`INFO T11 SAMWON 폴더 없음(${pack.project_root_default}) · 실데이터 scan 미검증, 판정에서 뺌`);
  }
} catch (e) {
  T('예외', false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : String(e));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const fail = results.filter(r => !r.ok).length;
console.log(`결과 ${results.length - fail}/${results.length} 통과`);
console.log(fail ? 'SOME FAIL' : 'ALL PASS');
process.exit(fail ? 1 : 0);
