import { DataType } from '@mescius/wijmo';

import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import type { FlexGridColumnConfig } from '@foundation/models';
import { safeString } from '@foundation/utils';

import {
  MONTH_PREFIX,
  PROJECT_ROW_ITEM_ID,
  ROW_TP,
  SRC_TP_PROJECT,
  YEAR_PREFIX,
} from '../ampc.constants';
import type { AmpcRow, CellMeta, PeriodColumnRow } from '../ampc.types';

// 조회 결과(세로형: 블록 x Measure x 월 한 칸이 한 줄)를 그리드 행으로 펼친다.
//   행 = ROW_ID(블록 | Measure), 칸 = 월(M_YYYYMM) · Year Sum(Y_YYYY). 응답 순서(정렬)를 그대로 지킨다.
//   칸마다 따라오는 편집 · 표시 정보(EDIT_YN · MDL_INPUT_YN · SRC_TP)는 cellMeta 에 따로 둔다 —
//   행에 넣으면 그리드 칸으로 오해되고 엑셀에도 섞인다.

type RawRow = Record<string, string | number | null | undefined>;

const text = (v: unknown): string => safeString(v);

// 동적 칸 binding — 6자리 = 월, 4자리 = Year Sum (P_DMF0086_GET_PERIOD · GET_AMPC 의 YYYYMM 규약).
export const periodBindingOf = (yyyymm: string): string =>
  yyyymm.length === 6 ? `${MONTH_PREFIX}${yyyymm}` : `${YEAR_PREFIX}${yyyymm}`;

export const cellKeyOf = (rowId: string, binding: string): string => `${rowId}\u0001${binding}`;

export const pivotRows = (
  raw: readonly RawRow[] | undefined
): { rows: AmpcRow[]; cellMeta: Map<string, CellMeta> } => {
  const byId = new Map<string, AmpcRow>();
  const cellMeta = new Map<string, CellMeta>();
  for (const r of raw ?? []) {
    const rowId = text(r.ROW_ID);
    if (!rowId) continue;
    let row = byId.get(rowId);
    if (!row) {
      const rowTp = text(r.ROW_TP);
      // BE 는 NULL 칸을 응답에서 뺀다 — 빈 값은 '' 로 맞춰 둔다(병합 · 표시 판정이 같은 값을 보게).
      row = {
        ROW_ID: rowId,
        BLOCK_ID: text(r.BLOCK_ID),
        PARENT_BLOCK_ID: text(r.PARENT_BLOCK_ID),
        ROW_TP: rowTp,
        DIVISION_ID: text(r.DIVISION_ID),
        DEPT_ID: text(r.DEPT_ID),
        DEPT_NAME: text(r.DEPT_NAME),
        END_CUSTOMER: text(r.END_CUSTOMER),
        PROJECT_CODE: text(r.PROJECT_CODE),
        PROJECT_NAME: text(r.PROJECT_NAME),
        ITEM_ID: rowTp === ROW_TP.PROJECT ? PROJECT_ROW_ITEM_ID : text(r.ITEM_ID),
        APL_CEL: text(r.APL_CEL),
        ENERGY_KWH: r.ENERGY_KWH === undefined ? null : (r.ENERGY_KWH as number | null),
        MEASURE: text(r.MEASURE),
        MEASURE_NAME: text(r.MEASURE_NAME),
      };
      byId.set(rowId, row);
    }
    const yyyymm = text(r.YYYYMM);
    if (!yyyymm) continue;
    const binding = periodBindingOf(yyyymm);
    row[binding] = r.QTY === undefined ? null : (r.QTY as number | null);
    cellMeta.set(cellKeyOf(rowId, binding), {
      editable: text(r.EDIT_YN) === 'Y',
      modelInput: text(r.MDL_INPUT_YN) === 'Y',
      fromProject: text(r.SRC_TP) === SRC_TP_PROJECT,
    });
  }
  return { rows: [...byId.values()], cellMeta };
};

// 월 칸 · Year Sum 칸 (main / SPREAD_TITLE_DATE). 칸 설정(메타)에 없는 동적 칸이라 화면이 만든다.
//   편집 가능 여부는 그리드 beginningEdit 가 cellMeta 로 연다 — 여기서는 조회 전용으로 둔다.
//   값 글자는 Measure 마다 서식이 달라 formatItem 이 적는다(칸 format 없음).
export const buildPeriodColumns = (rows: readonly PeriodColumnRow[] | undefined): FlexGridColumnConfig[] =>
  (rows ?? [])
    .filter(r => !!r.YYYYMM)
    .map(r => ({
      binding: periodBindingOf(String(r.YYYYMM)),
      header: String(r.COL_LABEL ?? r.YYYYMM),
      align: 'right',
      dataType: DataType.Number,
      width: Number(r.COLUMN_WIDTH) || 80,
      allowDragging: false,
      allowMerging: false,
      allowResizing: true,
      allowSorting: false,
      visible: true,
      _inputEditType: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
      _display: true,
    }));
