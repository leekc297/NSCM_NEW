import { toggleClass } from '@mescius/wijmo';
import { CellType, type FlexGrid, type FormatItemEventArgs } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';

import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';

import { ACT_MARK, PERIOD_TYPE } from '../exchange-rate-report.constants';
import type { PeriodSlot, RateRow } from '../exchange-rate-report.types';
import { numberOf, periodBindingOf } from '../utils/exchange-rate-report.util';

import styles from './RateGrid.module.scss';

interface Props {
  gridRef: MutableRefObject<FlexGrid<RateRow> | null | undefined>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker<RateRow> | undefined>;
  data: RateRow[];
  staticColumns: RawFlexGridColumnConfig[];
  periodColumns: FlexGridColumnConfig[];
  slots: readonly PeriodSlot[];
  // 실적 달 PERIOD_KEY — 회색 바탕 + 머리글 Act.(grid-1 · 2). grid-3 · 팝업은 빈 집합.
  actualKeys: ReadonlySet<string>;
  // grid-3 — 음수 빨간 글자(설계서 [개요] O60)
  negativeRed?: boolean;
  // 메인 그리드 3개는 조회 전용, 팝업은 컬럼 메타(EXCHANGE_PRICE O)대로 편집
  isReadOnly?: boolean;
}

// 머리글 총높이 48px (UI-04). 통화 칸(메타 1단, 48)과 기간 칸(연도 / 월 2단, 24)이 섞이면 Wijmo 가 줄마다 가장 큰
//   높이를 써서 96px 이 되므로, 레이아웃이 바뀔 때마다 줄 높이를 48 / 줄 수로 맞춘다.
const HEADER_TOTAL_HEIGHT = 48;

// 환율 그리드 (설계서 [개요] grid-1 · 2 · 3, popup-2). 행 = 통화, 칸 = 통화 칸 + 기간 칸(화면이 만든 동적 칸).
//   표시 규칙(설계서 [개요] C73): 실적 달 = 회색 바탕 + 머리글 아래 Act., 분기 · 연 평균 = 회색 바탕 굵은 글자.
export const RateGrid = ({
  gridRef,
  gridFilterRef,
  editTrackerRef,
  data,
  staticColumns,
  periodColumns,
  slots,
  actualKeys,
  negativeRed = false,
  isReadOnly = true,
}: Props) => {
  // 이벤트 핸들러가 최신 값을 보도록 ref 로 둔다(핸들러는 칸 구성이 바뀔 때만 다시 건다).
  const averageBindings = useMemo(
    () =>
      new Set(slots.filter(s => s.type !== PERIOD_TYPE.MONTH).map(s => periodBindingOf(s.key))),
    [slots]
  );
  const actualBindings = useMemo(
    () => new Set([...actualKeys].map(periodBindingOf)),
    [actualKeys]
  );
  const stateRef = useRef({ averageBindings, actualBindings, negativeRed });
  stateRef.current = { averageBindings, actualBindings, negativeRed };

  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;

    const normalizeHeader = () => {
      const headerRows = g.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      const per = Math.round(HEADER_TOTAL_HEIGHT / headerRows.length);
      if (headerRows.defaultSize !== per) headerRows.defaultSize = per;
      for (let i = 0; i < headerRows.length; i++) {
        if (headerRows[i].height !== per) headerRows[i].height = per;
      }
    };

    const formatHandler = (_s: unknown, e: FormatItemEventArgs) => {
      const { averageBindings: avg, actualBindings: act, negativeRed: red } = stateRef.current;
      const binding = e.panel.columns[e.col]?.binding ?? '';
      if (e.panel.cellType === CellType.ColumnHeader) {
        // 실적 달 머리글 — 맨 아래 머리글 줄(달 이름) 뒤에 Act. 를 붙인다. 셀 DOM 을 다시 쓰므로 먼저 지운다.
        e.cell.querySelector(`.${styles.actMark}`)?.remove();
        if (e.row === e.panel.rows.length - 1 && act.has(binding)) {
          const mark = document.createElement('span');
          mark.className = styles.actMark;
          mark.textContent = ACT_MARK;
          e.cell.appendChild(mark);
        }
        return;
      }
      if (e.panel.cellType !== CellType.Cell) return;
      const isAverage = avg.has(binding);
      // 회색 바탕은 공용 3색 중 잠금 회색(UI-03)을 쓴다.
      toggleClass(e.cell, 'wj-cell-non-editable', isAverage || act.has(binding));
      toggleClass(e.cell, styles.average, isAverage);
      if (red) {
        const row = (e.panel.rows[e.row] as unknown as { dataItem?: RateRow })?.dataItem;
        const n = numberOf(row?.[binding]);
        toggleClass(e.cell, styles.negative, n !== null && n < 0);
      }
    };

    g.formatItem.addHandler(formatHandler);
    g.updatedLayout.addHandler(normalizeHeader);
    normalizeHeader();
    g.invalidate();
    return () => {
      g.formatItem.removeHandler(formatHandler);
      g.updatedLayout.removeHandler(normalizeHeader);
    };
  }, [gridRef, staticColumns, periodColumns]);

  // 실적 달 · 평균 칸 목록이 나중에 바뀌면(다시 조회) 다시 그린다.
  useEffect(() => {
    gridRef.current?.invalidate();
  }, [gridRef, averageBindings, actualBindings]);

  return (
    <DataGrid<RateRow>
      className={styles.grid}
      gridRef={gridRef as never}
      gridFilterRef={gridFilterRef}
      editTrackerRef={editTrackerRef}
      itemsSource={data}
      staticColumns={staticColumns}
      dynamicColumns={periodColumns}
      autoGenerateColumns={false}
      isReadOnly={isReadOnly}
      allowSorting={false}
    />
  );
};
