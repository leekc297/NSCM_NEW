// 타입 안전 cell 값 → string (no-base-to-string 회피 — 객체는 ''). SP 컬럼은 string/number 만.
export const toCellStr = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

// [DMF0003_01] Prod. Country 의 N/A(Skip) 번호.
export const PRDN_CTRY_NA = '99';
// Prod. Country Option 의 N/A — 룩업 PRDN_CTRY_OPT 코드(AND · OR · N/A).
export const PRDN_CTRY_OPT_NA = 'N/A';
// Prod. Country · Option 을 입력 · 저장하는 Measure - MKT FCST[R+P]. 다른 Measure 줄은 편집할 수 없다(2026-11-26 요청).
export const PRDN_CTRY_MEASURE = 'MKT_FCST_RP';

// Prod. Country 셀 값 정리 — 쉼표로 나눠 공백 제거 · 중복 제거 · 번호순(2,1 → 1,2).
//   팝업 선택과 셀 직접 입력이 같은 값을 넣도록 둘 다 이 함수를 쓴다. 저장 프로시저의 값 정리와 같은 규칙.
//   목록에 없는 번호와 99 를 다른 번호와 섞은 값은 고치지 않는다 — 저장 프로시저가 막는다.
export const normalizePrdnCtry = (value: string): string =>
  [
    ...new Set(
      value
        .split(',')
        .map(v => v.trim())
        .filter(Boolean)
    ),
  ]
    .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
    .join(',');

// Prod. Country 가 바뀐 뒤 Option 에 넣을 값. 바꿀 필요가 없으면 null(2026-11-27 요청).
//   · 값이 바뀌었으면 Option 을 초기화한다 - 새 값이 99(N/A) 하나면 N/A, 아니면 빈 값.
//   · 값이 그대로여도 99 하나인데 Option 이 N/A 가 아니면 N/A 로 맞춘다(종전 규칙 유지).
//   팝업 확인 · 셀 직접 입력 · 붙여넣기가 모두 이 함수를 쓴다. 비교는 번호 정리 후 값으로 한다(2,1 = 1,2).
export const prdnCtryOptAfterChange = (
  oldPrdnCtry: unknown,
  newPrdnCtry: unknown,
  currentOpt: unknown
): string | null => {
  const next = normalizePrdnCtry(toCellStr(newPrdnCtry));
  const target = next === PRDN_CTRY_NA ? PRDN_CTRY_OPT_NA : '';
  const changed = normalizePrdnCtry(toCellStr(oldPrdnCtry)) !== next;
  if (!changed && next !== PRDN_CTRY_NA) return null;
  return toCellStr(currentOpt).trim() === target ? null : target;
};

// Prod. Country 값이 정해졌고 99(N/A)가 아니면 Option 후보에서 N/A 를 뺀다(2026-11-26 요청).
//   빈 값이면 아직 고르지 않은 상태라 후보를 그대로 둔다.
export const hidesPrdnCtryOptNa = (prdnCtry: unknown): boolean => {
  const normalized = normalizePrdnCtry(toCellStr(prdnCtry));
  return normalized !== '' && normalized !== PRDN_CTRY_NA;
};
