// ⭐ SDM2020 — 편집/표시 순수함수 (테스트 대상 — beginningEdit/formatItem 공용 단일 원천).
//   색(Yellow/Gray)과 편집 판정이 같은 함수를 본다 — 갈리면 "노란칸인데 못 고침" 사고.
import { CELL_CONTROL_TYPE } from '@foundation/constants';

import { toText } from '../../../lib/call-proc';
import { CHECK_STATE, isEditableInputTp } from '../../../lib/grid';
import {
  MTRL_EDITABLE_OPERATION_GROUPS,
  PERCENT_UOM_MARK,
  PLANT_CONFIRM_BINDING,
  PLANT_GROUP_BINDING,
  PLANT_MTRL_BINDING,
  YIELD_CONDITION_BINDING,
  YIELD_DOE_KEY_PREFIX,
  YIELD_FACTOR_BINDING,
  YIELD_GROUP_FLAG,
  YIELD_IS_GROUP_BINDING,
  YIELD_MGMT_KEY_BINDING,
  YIELD_REQUIRED_BINDING,
} from '../plan-yield.constants';
import type { PlantProgress } from '../plan-yield.types';

type Cell = Record<string, unknown>;

const isCheckbox = (ctrlType: string | undefined): boolean =>
  ctrlType === (CELL_CONTROL_TYPE.CHECKBOX as string);

// 인자 그룹 헤더행 판정 (IS_GROUP='Y' — 값 없음·편집 불가·회색)
export const isGroupRow = (row: Cell | undefined): boolean =>
  !!row && toText(row[YIELD_IS_GROUP_BINDING]) === YIELD_GROUP_FLAG;

// 조건행 판정 — 그룹 헤더행이 아니고 조건(LEVEL_4)이 있는 행. 인자 칸을 [앞 서브셀 | 조건] 로 나눠 들여 쓴다.
//   조건 없는 SUM 행(기본 조건 조정 Loss / FPI 등)은 인자를 왼쪽 정렬 그대로 (목업: 시작점이 다르다)
export const isConditionRow = (row: Cell | undefined): boolean =>
  !!row && !isGroupRow(row) && toText(row[YIELD_CONDITION_BINDING]).trim() !== '';

// 조건행 앞 서브셀에 쓸 값 — 행의 LEVEL_3 이 바로 위 그룹 헤더행의 LEVEL_3 과 같으면 중복이라 빈칸(목업: 300㎛ 미만 앞 빈 셀),
//   다르면 LEVEL_3 그대로 (목업 DOE 행: 'T1-1' | 'TP 검증'). 위로 올라가며 첫 그룹 헤더행을 찾고, 없으면 LEVEL_3.
export const factorKeyOf = (rows: Cell[], index: number): string => {
  const row = rows[index];
  if (!row || !isConditionRow(row)) return '';
  const level3 = toText(row[YIELD_FACTOR_BINDING]).trim();
  for (let i = index - 1; i >= 0; i--) {
    if (!isGroupRow(rows[i])) continue;
    return toText(rows[i][YIELD_FACTOR_BINDING]).trim() === level3 ? '' : level3;
  }
  return level3;
};

// 요청법인 그리드 셀 편집 게이트 — INPUT_TP_CD 메타 단일 원천. 체크박스는 편집기 아닌 클릭 토글
export const isPlantCellEditable = (
  inputTpCd: string | undefined,
  ctrlType: string | undefined
): boolean => isEditableInputTp(inputTpCd) && !isCheckbox(ctrlType);

// 요청법인 그리드 행 축 게이트 (2026-11-03) — 소재 컬럼은 양극(EC)·음극(EA) 행만 편집 (조립 = 공법 표시, 모듈/팩 = 빈 칸)
//   2026-11-04 판정 축 MGMT_TYPE → OPERATION_GROUP (MGMT_TYPE 컬럼 = 소재 코드)
export const isPlantRowEditable = (binding: string, row: Cell | undefined): boolean =>
  binding !== PLANT_MTRL_BINDING ||
  (!!row && MTRL_EDITABLE_OPERATION_GROUPS.has(toText(row.OPERATION_GROUP)));

// 공정 DOE 행 판정 (2026-11-17) — 샘플 수요에서 만든 행. Yield = 요청수량 조회 전용 (저장 SP 미매칭)
export const isDoeRow = (row: Cell | undefined): boolean =>
  !!row && toText(row[YIELD_MGMT_KEY_BINDING]).startsWith(YIELD_DOE_KEY_PREFIX);

// 수율 그리드 셀 편집 게이트 — 컬럼 축(메타) × 행 축(그룹 헤더행·공정 DOE 행 잠금)
export const isYieldCellEditable = (
  inputTpCd: string | undefined,
  ctrlType: string | undefined,
  row: Cell | undefined
): boolean =>
  !!row &&
  !isGroupRow(row) &&
  !isDoeRow(row) &&
  isEditableInputTp(inputTpCd) &&
  !isCheckbox(ctrlType);

// 단위가 백분율인가 ('[%]' — 커서 UOM 원문에 '%' 포함). formatYieldValue 내부 판정 전용
const isPercentUom = (uom: unknown): boolean => toText(uom).includes(PERCENT_UOM_MARK);

// ⭐ Yield 필수 행 (2026-10-30 수율 양식) — 커서 REQUIRED_YN 'Y' (lookup ATTRIBUTE12 = 양품 [%]). 확정 전 빈 값이면 막는다 (PlanYield)
export const isRequiredYieldRow = (row: Cell | undefined): boolean =>
  !!row && !isGroupRow(row) && toText(row[YIELD_REQUIRED_BINDING]).trim() === 'Y';
const specialCharRegex = /[~!@#$%^&*()_+\-=[\]{};':"\\|,<>/?]/;
// Delta 표시 — 백분율 단위 = 소수 저장값(0.95) → '95.0%', 그 외 = 천단위 콤마. 비수치·빈 값은 원문
export const formatYieldValue = (value: unknown, uom: unknown): string => {
  const text = toText(value).trim();
  if (specialCharRegex.test(text)) {
    return '';
  }
  if (text === '') return '';
  const n = Number(text.replace(/,/g, ''));
  if (!Number.isFinite(n)) return text;
  if (isPercentUom(uom)) return `${(n * 100).toFixed(1)}%`;
  return n.toLocaleString('en-US');
};

// ⭐ Delta 직접 입력 (2026-10-15) — 백분율 단위 행은 사용자가 % 숫자로 입력한다(80 = 80%) → 저장값은 소수(0.8).
//   편집기에는 저장값 ×100 을 보여주고(toYieldEditText), 커밋·붙여넣기 때 ÷100 으로 되돌린다(fromYieldEditText).
//   '80%' 처럼 % 를 붙여도 같은 값. 그 외 단위는 콤마만 제거. 빈 값·비수치는 원문 그대로 (그리드 검증에 맡김)
const roundYield = (n: number): number => Math.round(n * 1e10) / 1e10;
// ⭐ 계획수율 상한 (2026-11-12) — 백분율 단위 행은 100%(저장값 1) 초과 입력·붙여넣기를 100% 로 맞춘다
const PERCENT_MAX = 1;
export const toYieldEditText = (value: unknown, uom: unknown): string => {
  const text = toText(value).trim();
  if (specialCharRegex.test(text)) {
    return '';
  }
  const n = Number(text.replace(/[^\d.]/g, ''));
  if (text === '' || !Number.isFinite(n) || !isPercentUom(uom)) return text;
  return String(roundYield(n * 100));
};

export const fromYieldEditText = (text: unknown, uom: unknown): string => {
  if (specialCharRegex.test(toText(text))) {
    return '';
  }
  const raw = toText(text)
    .replace(/[^\d.]/g, '')
    .trim();
  const body = raw.endsWith('%') ? raw.slice(0, -1).trim() : raw;
  const n = Number(body);
  if (body === '' || !Number.isFinite(n)) return raw;
  return String(isPercentUom(uom) ? Math.min(roundYield(n / 100), PERCENT_MAX) : n);
};

// 요청법인 확인 진행률 — 행 단위: 확인 CHECKED 행 수 / 전체 행 수 (2026-09-05 사용자 확정.
//   이전엔 구분 단위(구분 전 행 CHECKED 만 완료)였음). 반올림 정수 %.
export const plantProgress = (rows: Cell[]): PlantProgress => {
  const total = rows.length;
  const confirmed = rows.filter(
    row => toText(row[PLANT_CONFIRM_BINDING]) === CHECK_STATE.CHECKED
  ).length;
  return { confirmed, total, percent: total === 0 ? 0 : Math.round((confirmed / total) * 100) };
};

// ⭐ 확정 잠금 (2026-10-15) — 구분(공정 그룹 + 양음극) 확정 = 요청법인 행 CONFIRM_FLAG CHECKED
//   (확정 SP 가 MST 를 구분 단위로 CHECKED, 취소 SP 가 UNCHECKED). 확정된 구분은 좌측 행·우측 수율 그리드 편집 잠금.
//   양극·음극은 OPERATION_GROUP 이 같은 'E' 라 MGMT_TYPE 까지 키에 넣는다
const groupKey = (operationGroup: unknown, mgmtType: unknown): string =>
  `${toText(operationGroup)}|${toText(mgmtType)}`;

// ⭐ 확정 기준 (2026-11-24) — 구분 행 중 하나라도 CHECKED 가 아니면 미확정 (좌측 표시·우측 잠금/버튼 공용)
export const confirmedGroupKeys = (rows: Cell[]): Set<string> => {
  const confirmed = new Set<string>();
  const unconfirmed = new Set<string>();
  for (const row of rows) {
    const key = groupKey(row.OPERATION_GROUP, row.MGMT_TYPE);
    if (toText(row[PLANT_CONFIRM_BINDING]) === CHECK_STATE.CHECKED) confirmed.add(key);
    else unconfirmed.add(key);
  }
  for (const key of unconfirmed) confirmed.delete(key);
  return confirmed;
};

export const isRowGroupConfirmed = (confirmed: Set<string>, row: Cell | undefined): boolean =>
  !!row && confirmed.has(groupKey(row.OPERATION_GROUP, row.MGMT_TYPE));

export const isGroupConfirmed = (
  rows: Cell[],
  group: { operationGroup: string; mgmtType: string } | null | undefined
): boolean =>
  !!group && confirmedGroupKeys(rows).has(groupKey(group.operationGroup, group.mgmtType));

// 구분 첫 행 판정 — 확인 체크박스는 구분당 1개(첫 행)만 그린다 (목업: 구분 단위 체크 1개)
export const isFirstRowOfGroup = (rows: Cell[], index: number): boolean => {
  if (index < 0 || index >= rows.length) return false;
  if (index === 0) return true;
  return toText(rows[index][PLANT_GROUP_BINDING]) !== toText(rows[index - 1][PLANT_GROUP_BINDING]);
};

// index 행이 속한 구분의 연속 행 범위 [첫 행, 끝 행] — 구분/확인 컬럼 세로 병합 축 (인접 구분이 같은
//   값이어도 구분 경계를 넘지 않는다). 범위 밖 index 는 [index, index]
export const groupRowRange = (rows: Cell[], index: number): [number, number] => {
  if (index < 0 || index >= rows.length) return [index, index];
  const group = toText(rows[index][PLANT_GROUP_BINDING]);
  let start = index;
  let end = index;
  while (start > 0 && toText(rows[start - 1][PLANT_GROUP_BINDING]) === group) start--;
  while (end < rows.length - 1 && toText(rows[end + 1][PLANT_GROUP_BINDING]) === group) end++;
  return [start, end];
};
