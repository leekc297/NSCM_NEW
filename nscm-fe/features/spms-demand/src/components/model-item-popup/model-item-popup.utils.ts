// features/master 의 ItemByDivisionModal(Model/Nickname 팝업) 이식본 전용 유틸.
//   원본(features/master/src/components/searchFields/SearchFields.utils.ts)은 Owner/Item/Project
//   팝업 3종이 공유하지만, 이 화면은 Model/Nickname 팝업 하나만 쓰므로 필요한 부분만 복사했다.
import type { ComboResponse } from '@foundation/models';

/** 팝업 가로 폭 — 원본과 동일 값(900, CustomDialog DIALOG_SCALE 1.5 적용 시 1350px). */
export const SEARCH_POPUP_WIDTH = 900;

// ====================================================================================
// Div/Team 으로 좁히는 콤보 옵션 (End Customer / Sales Site — 팝업 조회조건 disabled 표시용)
// ====================================================================================
/**
 * 콤보 행에서 먼저 값이 있는 컬럼을 고른다. 공백만 든 셀은 없는 값으로 본다.
 * 컬럼명이 바뀌는 과도기에 양쪽 이름을 다 견디기 위한 것이다.
 */
const pick = (row: ComboResponse, ...columns: string[]): string => {
  for (const column of columns) {
    const raw = row[column] as string | number | null | undefined;
    if (raw === null || raw === undefined) continue;
    const value = String(raw).trim();
    if (value !== '') return value;
  }
  return '';
};

/**
 * 콤보 한 행을 화면이 쓰는 모양으로 읽는다. 컬럼명은 풀네임을 먼저 보고 없으면 종전 이름으로
 * 떨어진다.
 */
const readRow = (row: ComboResponse, codeColumns: string[], nameColumns: string[]) => ({
  divisionCode: pick(row, 'DIVISION_CODE', 'DIVISION_ID'),
  code: pick(row, ...codeColumns),
  name: pick(row, ...nameColumns),
});

interface ComboOptionArgs {
  rows: ComboResponse[] | undefined;
  divisionId?: string;
  /** 현재 선택돼 있는 값. 목록에서 탈락하지 않도록 보존한다. */
  selected?: string;
}

/**
 * division 으로 자르고 team 으로 좁힌 뒤 코드 기준 중복을 없앤 옵션 목록.
 *
 * team 은 관대하게 통과시킨다 — 콤보 행의 팀은 owner 기준이라 NULL 이 많고 그리드 팀과
 * 기준도 달라, 엄격하게 자르면 이미 선택돼 있는 값이 옵션에서 빠진다. 팝업의 이 콤보들은
 * disabled 표시 전용이라 옵션에 없는 값은 화면에서 그냥 사라져(ALL 로 보여) 조회조건이
 * 안 넘어온 것처럼 보인다. 그래서 팀이 빈 행과 이미 선택된 값은 남긴다.
 */
const buildOptions = (
  { rows, divisionId, selected }: ComboOptionArgs,
  codeColumns: string[],
  nameColumns: string[]
) => {
  const selectedCodes = (selected ?? '').split(',').filter(Boolean);

  return [
    ...new Map(
      (rows ?? [])
        .map(row => readRow(row, codeColumns, nameColumns))
        .filter(
          row =>
            row.code !== '' && row.divisionCode === divisionId && selectedCodes.includes(row.code)
        )
        .map(row => [row.code, { label: row.name || row.code, value: row.code }] as const)
    ).values(),
  ];
};

/** 'EndCustomer' 콤보 -> End Customer 드롭다운 옵션. */
export const buildEndCustomerOptions = (args: ComboOptionArgs) =>
  buildOptions(args, ['END_CUSTOMER', 'CODE'], ['END_CUSTOMER_NAME', 'NAME']);
