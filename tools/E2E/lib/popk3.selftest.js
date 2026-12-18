// popk3·condcol 판정 변이 입증(2026-11-20 T496·T499) · 결함 상태 FAIL · 측정 불가 ERROR · 정상 PASS · 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
// VMO 20261216165414_SELF: .ts 가 이 폴더에 없으면(CORE 로 옮긴 popk3.ts, condcol.ts) VIBE_CORE, VIBE_PROJECT 의 tools/E2E/lib 에서 읽음
const libTs = f => { const own = path.join(__dirname, f); if (fs.existsSync(own)) return own; for (const v of [process.env.VIBE_CORE, process.env.VIBE_PROJECT]) { if (!v) continue; let r = v; try { if (fs.statSync(r).isFile()) r = path.dirname(path.dirname(r)); } catch { continue; } const p = path.join(r, 'tools', 'E2E', 'lib', f); if (fs.existsSync(p)) return p; } return own; };
const load = f => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(libTs(f), 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports); return m.exports; };
const { judgePopK3: j, popK3Keys: keys } = load('popk3.ts');
const { pickCondCol: pc, chooseCondCol: cc } = load('condcol.ts');
const { orderCheck: oc } = load('popupprobe.ts');  // T522
const P = { name: "조건 'Model' 아이콘", title: 'Material', opened: true, cond: true, grid: true, rows: 30, hasSearch: true,
  no: { corner: ['No.'], firstHdr: 'Material', n: 1 }, count: 'Total : 30', ctrl: { ok: true, rs: '[[0,0],[2,2]]' }, shift: { ok: true, rs: '[[0,2]]' },
  f5: { pop: 1, main: 0, nav: 0, sheets: 'COM0013/SEARCH' }, sort: { on: true, s1: 'A ASC', s2: 'A DESC' }, filter: { n0: 30, n1: 3, n2: 30, count1: '3 / 30', why: '' },
  pickf5: { picked: true, main: 1, nav: 0 } };
const cases = [
  ['정상 ctrl', j([P], ['ctrl'], ['X']).res, 'PASS'], ['ctrl 비연속 안 됨', j([{ ...P, ctrl: { ok: false, rs: '[[0,2]]' } }], ['ctrl'], ['X']).res, 'FAIL'],
  ['ctrl 2행', j([{ ...P, rows: 2 }], ['ctrl'], ['X']).res, 'ERROR'], ['0행', j([{ ...P, rows: 0, fill: 'From Site 1개' }], ['ctrl', 'f5'], ['X']).res, 'ERROR'],
  ['안 열림', j([{ ...P, opened: false, why: 'x' }], ['ctrl'], ['X']).res, 'ERROR'], ['그리드 없음만', j([{ ...P, grid: false }], ['ctrl'], ['X']).res, 'NA'],
  ['그리드 없음+정상', j([{ ...P, grid: false }, P], ['ctrl'], ['X']).res, 'PASS'],
  ['F5 정상', j([P], ['f5'], ['X']).res, 'PASS'], ['F5 메인만', j([{ ...P, f5: { pop: 0, main: 1, nav: 0, sheets: '' } }], ['f5'], ['X']).res, 'FAIL'],
  ['F5 새로고침', j([{ ...P, f5: { pop: 1, main: 0, nav: 1, sheets: '' } }], ['f5'], ['X']).res, 'FAIL'], ['F5 조회 버튼 없음', j([{ ...P, hasSearch: false }], ['f5'], ['X']).res, 'NA'],
  ['F5 측정 실패', j([{ ...P, f5: null }], ['f5'], ['X']).res, 'ERROR'],
  ['No 1개', j([P], ['no'], ['X']).res, 'PASS'], ['No 없음', j([{ ...P, no: { corner: [], firstHdr: 'A', n: 0 } }], ['no'], ['X']).res, 'FAIL'],
  ['건수 없음', j([{ ...P, count: '' }], ['count'], ['X']).res, 'FAIL'], ['Sort 토글 안 됨', j([{ ...P, sort: { on: true, s1: 'A ASC', s2: 'A ASC' } }], ['sort'], ['X']).res, 'FAIL'],
  ['Filter 정상', j([P], ['filter'], ['X']).res, 'PASS'], ['Filter 건수 없음', j([{ ...P, filter: { n0: 30, n1: 3, n2: 30, count1: '', why: '' } }], ['filter'], ['X']).res, 'FAIL'],
  ['Filter 측정 실패', j([{ ...P, filter: { n0: 30, n1: -1, n2: -1, count1: '', why: 'F4 후 필터 아이콘 없음' } }], ['filter'], ['X']).res, 'ERROR'],
  ['고른 직후 F5', j([P], ['pickf5'], ['X']).res, 'PASS'], ['고른 직후 조회 없음', j([{ ...P, pickf5: { picked: true, main: 0, nav: 0 } }], ['pickf5'], ['X']).res, 'FAIL'],
  ['고르지 못함', j([{ ...P, pickf5: { picked: false, main: 0, nav: 0 } }], ['pickf5'], ['X']).res, 'ERROR'],
  ['버튼 팝업 고른 직후', j([{ ...P, cond: false, pickf5: null }], ['pickf5'], ['X']).res, 'NA'],
  ['조건 팝업 0행 고른 직후', j([{ ...P, rows: 0, pickf5: null }], ['pickf5'], ['X']).res, 'ERROR'],
  ['팝업 0개 AS-IS 0', j([], ['ctrl'], []).res, 'NA'], ['팝업 0개 AS-IS 있음', j([], ['ctrl'], ['SCM0002_ItembyDivisionPopup']).res, 'ERROR'],
  ['팝업 하나 FAIL 하나 ERROR', j([{ ...P, ctrl: { ok: false, rs: '' } }, { ...P, rows: 0 }], ['ctrl'], ['X']).res, 'FAIL'],
  ['Shift 연속 선택', j([P], ['shift'], ['X']).res, 'PASS'], ['Shift 연속 안 됨', j([{ ...P, shift: { ok: false, rs: '[[2,2]]' } }], ['shift'], ['X']).res, 'FAIL'],
  ['키: Shift/드래그', keys('모든 그리드(팝업 포함)에서 Ctrl+클릭 다중 선택, Shift/드래그로 연속 선택').join(','), 'ctrl,shift'],
  ['키: 팝업 없는 문구', keys('Ctrl+클릭 다중 선택').length, 0],
  ['키: 팝업 Ctrl', keys('그리드 Ctrl+클릭 다중 선택(팝업 그리드 포함)').join(','), 'ctrl'],
  ['키: No·건수·Sort·Filter·F5', keys('전체 팝업 No. 컬럼·건수 · 필터 적용 시 · 팝업 그리드는 공통 그리드(단축키·Sort 규칙 동일)').join(','), 'f5,no,count,sort,filter'],
  ['키: 고른 직후 F5', keys('Version 팝업에서 버전을 고른 직후에도 F5로 조회가 실행된다').join(','), 'pickf5'],
  // condcol(T499): 후보 = 코드 · 라벨 컬럼 = 설명 · 숨은 코드 컬럼에서 찾음
  ['후보 코드 ↔ 숨은 코드 컬럼', pc(['SELECT ALL', 'AU000062_81-P', 'HQ05-W', 'MI00-A'], { FROM_SITE_DESCRIPTION: ['HQ Ochang', 'HQ Ochang', 'MI Holland'], FROM_SITE: ['HQ05-W', 'HQ05-W', 'MI00-A'] }, ['FROM_SITE_DESCRIPTION']).col, 'FROM_SITE'],
  ['드문 값 후보', pc(['SELECT ALL', 'AU000062_81-P', 'HQ05-W', 'MI00-A'], { FROM_SITE: ['HQ05-W', 'HQ05-W', 'MI00-A'] }).cand, 'MI00-A'],
  ['후보 이름 ↔ 라벨 컬럼 우선', pc(['ALL', 'Pack', 'Cell'], { OPERATION_GROUP_NAME: ['Pack', 'Cell', 'Cell'], OG: ['P', 'A', 'A'] }, ['OPERATION_GROUP_NAME']).col, 'OPERATION_GROUP_NAME'],
  ['후보 첫 토큰(코드 이름)', pc(['ALL', '81 Automotive', '40 Mobility'], { DIVISION_ID: ['81', '81', '40'] }).value, '40'],
  ['겹침 없음', pc(['ALL', 'X1', 'X2'], { A: ['Y'], B: ['Z'] }).col, ''],
  // T521(V-8e065123): To Site 조건 — 같은 코드 집합의 FROM_SITE 가 겹침이 더 많아도 라벨 갈래 TO_SITE 를 고른다 · 갈래 컬럼이 안 겹치면 종전대로 최다 겹침
  ['To Site → TO_SITE(FROM_SITE 겹침 더 많음)', pc(['SELECT ALL', 'HQ07-A', 'MI03-P', 'MI00-P'], { TO_SITE_DESCRIPTION: ['Mich', 'Mich'], FROM_SITE: ['HQ07-A', 'MI03-P', 'MI00-P'], TO_SITE: ['MI03-P', 'MI03-P'] }, ['TO_SITE_DESCRIPTION'], 'To Site').col, 'TO_SITE'],
  ['라벨만으로 갈래 찾기', pc(['ALL', 'A1', 'A2'], { FROM_SITE: ['A1', 'A2'], TO_SITE: ['A2'] }, [], 'To Site').col, 'TO_SITE'],
  ['갈래 컬럼 겹침 0 → 최다 겹침', pc(['ALL', 'A1', 'A2'], { FROM_SITE: ['A1', 'A2'], TO_SITE: ['Z9'] }, [], 'To Site').col, 'FROM_SITE'],
  // T522(EG-017a5164): 공백 < 밑줄 순서는 위반 아님 · 글자 순서가 뒤집힌 행은 위반 유지 · 내림차순
  ['공백·밑줄 순서 위반 아님', oc([{ T: 'Renault AS HQ_FR_RHE' }, { T: 'Renault AS_FR_FNS' }], 'T').violAt, -1],
  ['글자 역순은 위반', oc([{ T: 'Renault B' }, { T: 'Renault A' }], 'T').violAt, 1],
  ['대소문자 무시', oc([{ T: 'abc' }, { T: 'ABD' }], 'T').violAt, -1],
  ['내림차순 역순 위반', oc([{ T: 'A' }, { T: 'B' }], 'T DESC').violAt, 1],
  ['숫자 비교', oc([{ N: '9' }, { N: '10' }], 'N').violAt, -1],
  // T527(V-8e065123 재발): 갈래 칸 겹침 0 · 다른 칸(FROM_SITE)만 겹침 → 갈래 코드 칸 TO_SITE · 갈래 칸이 없으면 종전대로
  ['갈래 코드 칸 우선(겹침 0)', cc({ col: 'FROM_SITE', cand: 'MI03-P', value: 'MI03-P', hits: 1, how: '' }, { TO_SITE_DESCRIPTION: ['Club Car_US_AGS'], TO_SITE: ['Club Car_US_AGS'], FROM_SITE: ['MI03-P'] }, 'TO_SITE_DESCRIPTION', 'To Site', 30).col, 'TO_SITE'],
  ['갈래 칸이 고른 칸이면 그대로', cc({ col: 'TO_SITE', cand: 'A', value: 'A', hits: 1, how: '' }, { TO_SITE: ['A'] }, 'TO_SITE_DESCRIPTION', 'To Site', 3).col, 'TO_SITE'],
  ['갈래 칸 없음 → 최다 겹침', cc({ col: 'FROM_SITE', cand: 'A', value: 'A', hits: 1, how: '' }, { FROM_SITE: ['A'] }, '', 'Plant', 3).col, 'FROM_SITE'],
  ['갈래 칸 값 없음 → 최다 겹침', cc({ col: 'FROM_SITE', cand: 'A', value: 'A', hits: 1, how: '' }, { FROM_SITE: ['A'], TO_SITE: ['', ''] }, '', 'To Site', 3).col, 'FROM_SITE'],
  ['결과에 없는 후보는 안 고름', pc(['ALL', 'AU000062_81-P', 'HQ05-W'], { FROM_SITE: ['HQ05-W'] }).cand, 'HQ05-W'],
];
let bad = 0; for (const [n, got, want] of cases) { const ok = got === want; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}: ${got}${ok ? '' : ` (기대 ${want})`}`); }
console.log(`${cases.length - bad}/${cases.length}`); process.exit(bad ? 1 : 0);
