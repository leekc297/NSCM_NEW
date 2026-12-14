// condeval 평가기 변이 입증(2026-11-12 T264 — AUTH·SHEET 원자 추가 계기 · 이 평가기에는 자기 시험이 없었다). 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(__dirname, '..', '..', '..', 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'condeval.ts'), 'utf8');
const m = { exports: {} }; new Function('module', 'exports', 'require', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020', esModuleInterop: true } }).outputText)(m, m.exports, require);
const { evalRules } = m.exports;
const base = { group: ['SSP Planner'], admin: false, div: '81', self: 'QTY', col: n => ({ ERP_STATUS: 'C', SHIPMENT_STATUS: 'C' })[n] ?? null };
const show = r => ('error' in r ? 'ERR' : r.editable ? 'EDIT' : 'LOCK');
const R = (g, lock = 'Y') => [{ g, lock, ref: 't:1' }];
const T738 = [{ g: '', lock: 'Y', ref: 'a' }, { g: 'DATE(SELF)>=DATE(SRCH(plan_start_yyyymmdd))', lock: 'N', ref: 'b' }];
const T738R = [{ g: '', lock: 'Y', ref: 'a' }, { g: 'RAW(h != "SUM") && SELF~"^D_" && DATE(SELF)>=DATE(SRCH(plan_start_yyyymmdd)) && RAW(x)', lock: 'N', ref: 'b' }];
const cases = [
  ['조건 없는 잠금', show(evalRules(R(''), base)), 'LOCK'],
  ['COL 조건 참 → 잠금', show(evalRules(R('COL(ERP_STATUS)=="C"'), base)), 'LOCK'],
  ['COL 조건 거짓 → 기본 편집', show(evalRules(R('COL(ERP_STATUS)!="C"'), base)), 'EDIT'],
  ['RAW 는 평가 불가', show(evalRules(R('RAW(x > 1)'), base)), 'ERR'],
  ['AUTH 문맥 없음 = 평가 불가', show(evalRules(R('AUTH'), base)), 'ERR'],
  ['AUTH 참(권한 계정) → 규칙 적용', show(evalRules(R('AUTH', 'N'), { ...base, auth: true })), 'EDIT'],
  ['AUTH 거짓 → 규칙 미적용', show(evalRules([{ g: '', lock: 'Y', ref: 'a' }, { g: 'AUTH', lock: 'N', ref: 'b' }], { ...base, auth: false })), 'LOCK'],
  ['!(AUTH)', show(evalRules(R('!(AUTH)'), { ...base, auth: true })), 'EDIT'],
  ['SHEET 문맥 없음 = 평가 불가', show(evalRules(R('SHEET=="Shipment Plan Detail"'), base)), 'ERR'],
  ['SHEET 일치 → 잠금', show(evalRules(R('SHEET=="Shipment Plan Detail"'), { ...base, sheet: 'Shipment Plan Detail' })), 'LOCK'],
  ['SHEET 공백·대소문자 무시 일치', show(evalRules(R('SHEET=="Shipment Plan Detail"'), { ...base, sheet: 'shipment  plan detail' })), 'LOCK'],
  ['SHEET 다른 시트 → 규칙 미적용', show(evalRules(R('SHEET=="Hold stock"'), { ...base, sheet: 'Shipment Plan Detail' })), 'EDIT'],
  ['SHEET != 다른 시트 → 적용', show(evalRules(R('SHEET!="Hold stock"'), { ...base, sheet: 'Shipment Plan Detail' })), 'LOCK'],
  ['T301 그룹 하나: 그룹 잠금 규칙 적용', show(evalRules(R('GROUP=="DM Planner"'), { ...base, group: ['DM Planner'] })), 'LOCK'],
  ['T301 그룹 둘: 다른 보유 그룹으로 편집 가능(합집합)', show(evalRules(R('GROUP=="DM Planner"'), { ...base, group: ['DM Planner', 'DM ADMIN'] })), 'EDIT'],
  ['T301 admin 플래그도 보유 권한으로 센다', show(evalRules(R('GROUP=="DM Planner"'), { ...base, group: ['DM Planner'], admin: true })), 'EDIT'],
  ['T301 모든 보유 그룹이 잠금이면 잠금(변이)', show(evalRules(R('GROUP=="DM Planner" || GROUP=="DM Viewer"'), { ...base, group: ['DM Planner', 'DM Viewer'] })), 'LOCK'],
  ['T301 그룹 조건 없는 잠금은 그룹이 여럿이어도 잠금', show(evalRules(R('COL(ERP_STATUS)=="C"'), { ...base, group: ['A', 'B', 'C'] })), 'LOCK'],
  ['T301 특정 그룹만 해제하는 규칙: 그 그룹을 가지면 편집', show(evalRules([{ g: '', lock: 'Y', ref: 'a' }, { g: 'GROUP=="ADMIN"', lock: 'N', ref: 'b' }], { ...base, group: ['SSP Planner', 'ADMIN'] })), 'EDIT'],
  ['T301 편집 가능한 그룹이 없고 평가 불가가 있으면 평가 불가', show(evalRules(R('GROUP=="A" || RAW(x)'), { ...base, group: ['A', 'B'] })), 'ERR'],
  ['SHEET && COL 복합', show(evalRules(R('SHEET=="Shipment Plan Detail" && COL(ERP_STATUS)=="C"'), { ...base, sheet: 'Shipment Plan Detail' })), 'LOCK'],
  // 2026-11-29 T738 기간 칸 날짜 ↔ 조회 요청 날짜(SSP0060 EditButton:2777)
  ...[['이전', 'D_20261129', 'LOCK'], ['같은 날', 'D_20261130', 'EDIT'], ['이후', 'D_20261201', 'EDIT'], ['W_ 칸 6자리 = 평가 불가', 'W_202648', 'ERR'], ['M_ 칸 6자리 = 평가 불가', 'M_202611', 'ERR'], ['이름에 날짜 없음 = 평가 불가', 'QTY', 'ERR']]
    .map(([n, self, want]) => [`T738 DATE >= ${n}`, show(evalRules(T738, { ...base, self, search: { planStartYyyymmdd: '20261130' } })), want]),
  ...[['>', 'D_20261130', 'LOCK'], ['<=', 'D_20261130', 'EDIT'], ['<=', 'D_20261201', 'LOCK'], ['<', 'D_20261129', 'EDIT'], ['<', 'D_20261130', 'LOCK']]
    .map(([op, self, want]) => [`T738 DATE ${op} ${self}`, show(evalRules([{ g: '', lock: 'Y', ref: 'a' }, { g: `DATE(SELF)${op}DATE(SRCH(plan_start_yyyymmdd))`, lock: 'N', ref: 'b' }], { ...base, self, search: { planStartYyyymmdd: '20261130' } })), want]),
  ['T738 조회 요청 없음 = 평가 불가', show(evalRules(T738, { ...base, self: 'D_20261130' })), 'ERR'],
  ['T738 조회 키 없음 = 평가 불가', show(evalRules(T738, { ...base, self: 'D_20261130', search: { planDate: '20261130' } })), 'ERR'],
  ['T738 조회 값이 8자리 숫자가 아님 = 평가 불가', show(evalRules(T738, { ...base, self: 'D_20261130', search: { planStartYyyymmdd: '2026-11-30' } })), 'ERR'],
  ['T738 SSP0060 이전 칸 = 남은 RAW 가 있어도 잠금 확정', show(evalRules(T738R, { ...base, self: 'D_20261129', search: { planStartYyyymmdd: '20261130' } })), 'LOCK'],
  ['T738 SSP0060 이후 칸 = 남은 RAW 때문에 평가 불가', show(evalRules(T738R, { ...base, self: 'D_20261201', search: { planStartYyyymmdd: '20261130' } })), 'ERR'],
  ['T738 잠금 Y 뒤 해제 조건 거짓 = 잠금(W_ 칸은 접두 조건에서 거짓)', show(evalRules(T738R, { ...base, self: 'W_202648', search: { planStartYyyymmdd: '20261130' } })), 'LOCK'],
  // 2026-11-29 T746 기간 칸 날짜 ↔ 이번 주 월요일(DMF0003 EditButton:969·1067). 2026-11-29 = 일요일 → 기준 2026-11-30
  ...[['일요일 → 다음 날 기준, 앞 칸 참', 'D_20261129', '20261129', 'LOCK'], ['일요일 → 다음 날 기준, 같은 칸 거짓', 'D_20261130', '20261129', 'EDIT'],
    ['월요일 = 당일 기준, 앞 칸 참', 'D_20261129', '20261130', 'LOCK'], ['월요일 = 당일 기준, 같은 칸 거짓', 'D_20261130', '20261130', 'EDIT'],
    ['토요일 = 그 주 월요일 기준(달 넘김), 앞 칸 참', 'D_20261129', '20261205', 'LOCK'], ['토요일, 같은 칸 거짓', 'D_20261130', '20261205', 'EDIT'],
    ['해 넘김 2027-01-01 금요일 → 2026-12-28, 앞 칸 참', 'D_20261227', '20270101', 'LOCK'], ['해 넘김, 같은 칸 거짓', 'D_20261228', '20270101', 'EDIT'],
    ['W_ 6자리 = 평가 불가', 'W_202648', '20261129', 'ERR'], ['M_ 6자리 = 평가 불가', 'M_202611', '20261129', 'ERR'], ['이름에 날짜 없음 = 평가 불가', 'QTY', '20261129', 'ERR'],
    ['오늘 값이 8자리 아님 = 평가 불가', 'D_20261129', '2026-11-29', 'ERR'], ['오늘 생략 = 실행 PC 날짜, 옛 칸 참', 'D_20000101', undefined, 'LOCK'], ['오늘 생략, 먼 뒤 칸 거짓', 'D_29991231', undefined, 'EDIT']]
    .map(([n, self, today, want]) => [`T746 WEEKMON ${n}`, show(evalRules(R('DATE(SELF)<DATE(WEEKMON)'), { ...base, self, today })), want]),
  // 2026-12-01 T765 M_ 월 칸 ↔ 이번 주 월요일의 월(DMF0003 EditButton:1067·1173 · InsertRow:2223·2960)
  ...[['일요일 2026-11-29 → 2026-11-30 기준, 앞 달 참', 'M_202610', '20261129', 'LOCK'], ['일요일, 같은 달 거짓', 'M_202611', '20261129', 'EDIT'],
    ['일요일 2026-05-31 → 2026-06-01 기준(달 넘김), 앞 달 참', 'M_202605', '20260531', 'LOCK'], ['일요일 달 넘김, 같은 달 거짓', 'M_202606', '20260531', 'EDIT'],
    ['월요일 2026-11-30, 앞 달 참', 'M_202610', '20261130', 'LOCK'], ['월요일, 같은 달 거짓', 'M_202611', '20261130', 'EDIT'],
    ['토요일 2026-12-05 → 2026-11-30 기준, 앞 달 참', 'M_202610', '20261205', 'LOCK'], ['토요일, 월요일의 달 거짓', 'M_202611', '20261205', 'EDIT'], ['토요일, 다음 달 거짓', 'M_202612', '20261205', 'EDIT'],
    ['해 넘김 2027-01-01 → 2026-12-28, 앞 달 참', 'M_202611', '20270101', 'LOCK'], ['해 넘김, 같은 달 거짓', 'M_202612', '20270101', 'EDIT'], ['해 넘김, 다음 해 1월 거짓', 'M_202701', '20270101', 'EDIT'],
    ['월 경계 2026-12-01 화요일 → 2026-11-30, 앞 달 참', 'M_202610', '20261201', 'LOCK'], ['월 경계, 같은 달 거짓', 'M_202611', '20261201', 'EDIT'],
    ['M_ 8자리(DMF0020) = 항상 거짓(VMO 20261203051830_SELF)', 'M_20261001', '20261201', 'EDIT'], ['D_ 8자리 = 평가 불가', 'D_20261130', '20261201', 'ERR'], ['W_ 6자리 = 평가 불가', 'W_202648', '20261201', 'ERR'],
    ['이름에 날짜 없음 = 평가 불가', 'QTY', '20261201', 'ERR'], ['오늘 값이 8자리 아님 = 평가 불가', 'M_202610', '2026-12-01', 'ERR'], ['오늘 생략, 옛 칸 참', 'M_200001', undefined, 'LOCK'], ['오늘 생략, 먼 뒤 칸 거짓', 'M_299912', undefined, 'EDIT']]
    .map(([n, self, today, want]) => [`T765 MONTH ${n}`, show(evalRules(R('MONTH(SELF)<MONTH(WEEKMON)'), { ...base, self, today })), want]),
  // VMO 20261201181728_SELF_2 NUM 기간 비교(DMF0020 EditButton:978 W_ · DMF0042_BizPlan.cs:675~678 해 · SSP0060 EditButton:2778 CONFIRM_DAY)
  ...[['W_ 앞 주 칸 참', 'W_20261123', '20261202', 'LOCK'], ['W_ 같은 주 칸 거짓', 'W_20261130', '20261202', 'EDIT'],
    ['일요일 2026-11-29 → 2026-11-30 기준, 앞 칸 참', 'W_20261123', '20261129', 'LOCK'], ['일요일, 같은 주 칸 거짓', 'W_20261130', '20261129', 'EDIT'],
    ['해 넘김 2027-01-01 → 2026-12-28, 앞 칸 참', 'W_20261221', '20270101', 'LOCK'], ['해 넘김, 같은 칸 거짓', 'W_20261228', '20270101', 'EDIT'],
    ['자릿수 다름(W_ 6자리) = 평가 불가', 'W_202648', '20261202', 'ERR'], ['접두 다름(M_) = 평가 불가', 'M_20261123', '20261202', 'ERR'],
    ['값이 숫자 아님 = 평가 불가', 'W_2026112X', '20261202', 'ERR'], ['오늘 값이 8자리 아님 = 평가 불가', 'W_20261123', '2026-12-02', 'ERR']]
    .map(([n, self, today, want]) => [`NUM WEEKMON ${n}`, show(evalRules(R('NUM(SELF:W_:8)<NUM(WEEKMON:8)'), { ...base, self, today })), want]),
  ...[['앞 해 칸 참', 'M_202512', '20261202', 'LOCK'], ['같은 해 칸 거짓', 'M_202601', '20261202', 'EDIT'], ['분기 칸 Q_2025_4 참', 'Q_2025_4', '20261202', 'LOCK'], ['해 칸 Y_2026 거짓', 'Y_2026', '20261202', 'EDIT'],
    ['해 넘김 2027-01-01, 2026 칸 참', 'Y_2026', '20270101', 'LOCK'], ['값이 숫자 아님 = 평가 불가', 'M_AB12', '20261202', 'ERR'], ['자릿수 모자람 = 평가 불가', 'Y_20', '20261202', 'ERR']]
    .map(([n, self, today, want]) => [`NUM YEAR ${n}`, show(evalRules(R('NUM(SELF[2:6]::4)<NUM(YEAR:4)'), { ...base, self, today })), want]),
  ...[['확정일 이전 칸 참', 'D_20261201', '20261202', 'LOCK'], ['확정일 같은 칸 참', 'D_20261202', '20261202', 'LOCK'], ['확정일 뒤 칸 거짓', 'D_20261203', '20261202', 'EDIT'],
    ['확정일 빈 값 = 평가 불가', 'D_20261201', '', 'ERR'], ['접두 다름(W_) = 평가 불가', 'W_20261201', '20261202', 'ERR'], ['자릿수 다름(D_ 6자리) = 평가 불가', 'D_202612', '20261202', 'ERR']]
    .map(([n, self, cd, want]) => [`NUM COL ${n}`, show(evalRules(R('NUM(SELF:D_:8)<=NUM(COL(CONFIRM_DAY):8)'), { ...base, self, col: k => (k === 'CONFIRM_DAY' ? cd : null) })), want]),
  ['NUM COL 칸 없음 = 평가 불가', show(evalRules(R('NUM(SELF:D_:8)<=NUM(COL(CONFIRM_DAY):8)'), { ...base, self: 'D_20261201' })), 'ERR'],
  ...[['조회 날짜 이후 칸 참', 'D_20261201', 'LOCK'], ['조회 날짜 앞 칸 거짓', 'D_20261129', 'EDIT']]
    .map(([n, self, want]) => [`NUM SRCH ${n}`, show(evalRules(R('NUM(SELF:D_:8)>=NUM(SRCH(plan_start_yyyymmdd):8)'), { ...base, self, search: { planStartYyyymmdd: '20261130' } })), want]),
  ['NUM SRCH 조회 요청 없음 = 평가 불가', show(evalRules(R('NUM(SELF:D_:8)>=NUM(SRCH(plan_start_yyyymmdd):8)'), { ...base, self: 'D_20261201' })), 'ERR'],
];
let bad = 0; for (const [n, got, want] of cases) { const ok = got === want; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok ? '' : ` → ${got} (기대 ${want})`}`); }
console.log(`selftest ${cases.length - bad}/${cases.length}`); process.exit(bad ? 1 : 0);
