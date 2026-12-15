import { toggleClass } from '@mescius/wijmo';
import {
  type CellRangeEventArgs,
  CellType,
  type FlexGrid,
  type FormatItemEventArgs,
} from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type MutableRefObject, useEffect } from 'react';

import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';
import { type EditTracker, GridUtils } from '@foundation/utils';
import { DataGrid } from '@shared/components';

import {
  CALC,
  MATCH_VALUE,
  MENU_ID,
  NUMBER_INPUTS,
  SHEETS,
  TITLESET_COLUMN_TYPE,
} from '../sales-price-scheme.constants';
import type { SalesPriceSchemeRow } from '../sales-price-scheme.types';
import { cellOf, recalcRow } from '../utils/sales-price-scheme.util';

import styles from './SalesPriceSchemeGrid.module.scss';

interface Props {
  gridRef: MutableRefObject<FlexGrid<SalesPriceSchemeRow> | null>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef: MutableRefObject<EditTracker<SalesPriceSchemeRow> | undefined>;
  data: SalesPriceSchemeRow[];
  // 고정 칸(양극재 관세 칸은 뺀 컬럼 메타) / 룩업으로 만든 양극재 관세 칸(「Tariff($)」 묶음)
  staticColumns: RawFlexGridColumnConfig[];
  tariffColumns: FlexGridColumnConfig[];
  divisionId: string;
}

// 계산에 쓰는 숫자 입력 칸 — 이 칸이 바뀔 때만 같은 행의 계산 칸을 다시 계산한다.
const RECALC_TRIGGERS: ReadonlySet<string> = new Set(NUMBER_INPUTS);

// grid-1 (설계서 [개요] grid-1 컬럼 정의 + 양극재 관세 칸). 편집 범위는 컬럼 메타 INPUT_TP_CD(입력 칸 O, 나머지 S)와
//   행의 EDIT_FLAG(응답 EDIT_YN — Version Current 이고 Currency 가 있는 행)가 공용 판정으로 정한다(COL-02).
//   main / SAVE 권한이 없으면 공용 DataGrid 가 그리드를 잠근다(saveAuth). 행 추가 · 삭제 · 셀 콤보 · 팝업 셀은 없다.
export const SalesPriceSchemeGrid = ({
  gridRef,
  gridFilterRef,
  editTrackerRef,
  data,
  staticColumns,
  tariffColumns,
  divisionId,
}: Props) => {
  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;

    // Match FALSE 는 빨간 글자(설계서 [개요] C76).
    const formatHandler = (_s: unknown, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.Cell) return;
      const binding = e.panel.columns[e.col]?.binding ?? '';
      if (binding !== CALC.MATCH) return;
      const row = (e.panel.rows[e.row] as unknown as { dataItem?: SalesPriceSchemeRow })?.dataItem;
      toggleClass(e.cell, styles.mismatch, cellOf(row, CALC.MATCH) === MATCH_VALUE.FALSE);
    };

    // 입력 중 계산(설계서 [개요] C77) — 숫자 입력 칸을 고치거나 붙여 넣으면 같은 행의 B · C · Difference · Match 를
    //   다시 계산한다. 계산 칸은 행 값만 바꾸고 고친 기록(EditTracker)에 넣지 않는다 — 입력을 되돌리면 M 도 풀린다.
    const recalcAt = (s: FlexGrid<SalesPriceSchemeRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      if (!RECALC_TRIGGERS.has(binding)) return;
      const row = GridUtils.getRow(s, e.row) as SalesPriceSchemeRow | undefined;
      if (!row) return;
      recalcRow(row);
      GridUtils.refreshRow(s, e.row);
    };

    g.formatItem.addHandler(formatHandler);
    g.cellEditEnded.addHandler(recalcAt);
    g.pastedCell.addHandler(recalcAt);
    g.invalidate();

    return () => {
      g.formatItem.removeHandler(formatHandler);
      g.cellEditEnded.removeHandler(recalcAt);
      g.pastedCell.removeHandler(recalcAt);
    };
  }, [gridRef, staticColumns, tariffColumns]);

  return (
    <DataGrid<SalesPriceSchemeRow>
      className={styles.grid}
      gridRef={gridRef as never}
      gridFilterRef={gridFilterRef}
      editTrackerRef={editTrackerRef}
      itemsSource={data}
      staticColumns={staticColumns}
      dynamicColumns={tariffColumns}
      autoGenerateColumns={false}
      sheetName={SHEETS.MAIN}
      saveAuth={{ sheetName: SHEETS.MAIN }}
      // 헤더 경계 드래그 폭 자동 개인화 저장 — 키는 Column Setup 저장값과 같다.
      columnWidthAutoSave={{
        menuId: MENU_ID,
        columnType: TITLESET_COLUMN_TYPE,
        divisionId,
      }}
    />
  );
};
