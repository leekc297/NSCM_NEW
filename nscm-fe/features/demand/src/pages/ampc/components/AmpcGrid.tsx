import { toggleClass } from '@mescius/wijmo';
import {
  AllowMerging,
  type CellRangeEventArgs,
  CellType,
  type FlexGrid,
  type FormatItemEventArgs,
} from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';

import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';

import {
  FOLD_BINDING,
  MEASURE,
  MENU_ID,
  PROJECT_ROW_ITEM_ID,
  ROW_TP,
  SHEETS,
  TITLESET_COLUMN_TYPE,
} from '../ampc.constants';
import type { AmpcRow, CellMeta } from '../ampc.types';
import type { AmpcFold } from '../utils/ampc.fold';
import { AmpcMergeManager, keepMergeManager } from '../utils/ampc.grid';
import { cellKeyOf } from '../utils/ampc.pivot';
import { cellOf, formatMeasureValue } from '../utils/ampc.util';

import styles from './AmpcGrid.module.scss';

interface Props {
  gridRef: MutableRefObject<FlexGrid<AmpcRow> | null>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef: MutableRefObject<EditTracker<AmpcRow> | undefined>;
  data: AmpcRow[];
  staticColumns: RawFlexGridColumnConfig[];
  periodColumns: FlexGridColumnConfig[];
  cellMeta: Map<string, CellMeta>;
  // Measure 별 소수 자릿수 (UI Category Setup Measure 탭 Column param2)
  measureScales: ReadonlyMap<string, number>;
  fold: AmpcFold;
  divisionId: string;
}

const isPeriodBinding = (binding: string) => binding.startsWith('M_') || binding.startsWith('Y_');

// grid-1 (설계서 [개요] 고정 칸 15 + 월 칸 · Year Sum 칸). 고정 칸 편집 범위는 컬럼 메타(전부 S)가 정하고,
//   월 칸은 응답 EDIT_YN(수령금액 · Share 금액의 월 칸)으로 이 화면이 연다. main / SAVE 권한이 없으면 공용
//   DataGrid 가 그리드를 잠근다(saveAuth).
export const AmpcGrid = ({
  gridRef,
  gridFilterRef,
  editTrackerRef,
  data,
  staticColumns,
  periodColumns,
  cellMeta,
  measureScales,
  fold,
  divisionId,
}: Props) => {
  // 이벤트 핸들러가 최신 값을 보도록 ref 로 둔다(핸들러는 칸 구성이 바뀔 때만 다시 건다).
  const cellMetaRef = useRef(cellMeta);
  cellMetaRef.current = cellMeta;
  const scalesRef = useRef(measureScales);
  scalesRef.current = measureScales;
  // 자릿수 메타가 나중에 오면 다시 그린다.
  useEffect(() => {
    gridRef.current?.invalidate();
  }, [gridRef, measureScales]);
  const mergeManager = useMemo(() => new AmpcMergeManager(), []);

  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;

    const metaOf = (row: AmpcRow | undefined, binding: string) =>
      row ? cellMetaRef.current.get(cellKeyOf(cellOf(row, 'ROW_ID'), binding)) : undefined;
    // 이 칸을 고칠 수 있는가 — 월 칸 EDIT_YN = Y, 그리드가 잠기지 않음.
    const canEdit = (row: AmpcRow | undefined, binding: string) =>
      !g.isReadOnly && !!metaOf(row, binding)?.editable;
    const isEdited = (row: AmpcRow, binding: string) => {
      const changed = editTrackerRef.current?.getOriginalValues().get(row);
      return !!changed && binding in changed;
    };

    const formatHandler = (_s: unknown, e: FormatItemEventArgs) => {
      // 접힌 블록 안에 고친 줄이 있으면 보이는 줄의 행 머리 상태 칸에 수정 표시(M)를 붙인다.
      //   공용 DataGrid 가 행 머리 2번째 칸에 그 줄의 CRUD_TYPE 을 먼저 그리므로 같은 표시를 덮어 쓴다.
      if (e.panel.cellType === CellType.RowHeader) {
        if (e.col !== 1 || g.isReadOnly) return;
        const headerItem = (e.panel.rows[e.row] as unknown as { dataItem?: AmpcRow })?.dataItem;
        const originals = editTrackerRef.current?.getOriginalValues();
        if (headerItem && originals && fold.hasHiddenDirty(headerItem, r => originals.has(r))) {
          e.cell.dataset.status = 'M';
        }
        return;
      }
      if (e.panel.cellType !== CellType.Cell) return;
      const binding = e.panel.columns[e.col]?.binding ?? '';
      const row = (e.panel.rows[e.row] as unknown as { dataItem?: AmpcRow })?.dataItem;
      if (!row) return;
      // 편집 중인 칸은 글자를 건드리지 않는다 — formatItem 은 편집기가 들어간 칸에도 온다.
      const editing = g.editRange;
      if (editing && editing.row === e.row && editing.col === e.col) return;

      if (isPeriodBinding(binding)) {
        const meta = metaOf(row, binding);
        // 펼친 Project 의 Project 블록 줄 Total 은 「-」 — 아래 Model 줄마다 Total 이 보이고, 이 줄의 Total(Model 합)은
        //   같은 줄의 Project 단가와 맞지 않는다(요청 캡처 2026-12-10, 다음 날 요청자 재확인 예정). 표시만 바꾼다.
        const hideProjectTotal =
          cellOf(row, 'ROW_TP') === ROW_TP.PROJECT &&
          cellOf(row, 'MEASURE') === MEASURE.SHARE_TOTAL &&
          fold.isProjectExpanded(row);
        e.cell.textContent = hideProjectTotal
          ? PROJECT_ROW_ITEM_ID
          : formatMeasureValue(cellOf(row, 'MEASURE'), row[binding], scalesRef.current);
        toggleClass(e.cell, 'wj-cell-editable', canEdit(row, binding));
        toggleClass(e.cell, 'wj-cell-non-editable', false);
        // Model 입력 표시(파란 글자) — Model 블록 줄은 그 Model 의 그 달 입력이 있을 때, Project 블록 줄은 아래 Model 중
        //   하나라도 그 달 입력이 있을 때(응답 MDL_INPUT_YN, 요청 2026-12-14 "Project 행도 파란 글자").
        toggleClass(e.cell, styles.modelInput, !!meta?.modelInput);
        // 고친 칸은 이제 Model 값이라 빨간 글자를 끈다.
        toggleClass(e.cell, styles.fromProject, !!meta?.fromProject && !isEdited(row, binding));
        return;
      }

      // Project 블록 줄은 Energy 가 없다 — Model 칸처럼 「-」 로 보인다(요청 캡처 2026-12-10).
      //   값은 비워 둔 채 표시만 바꾼다(숫자 칸이라 데이터에 글자를 넣지 않는다).
      if (binding === 'ENERGY_KWH' && cellOf(row, 'ROW_TP') === ROW_TP.PROJECT) {
        e.cell.textContent = PROJECT_ROW_ITEM_ID;
      }
      // 접기 단추는 Project Code 칸에만 맨 앞에 단다(요청 2026-12-14). 셀 DOM 을 다시 쓰므로 먼저 지운다.
      e.cell.querySelector(`.${styles.foldToggle}`)?.remove();
      if (binding === FOLD_BINDING) {
        const state = fold.toggleState(row, binding);
        if (state) {
          const btn = document.createElement('span');
          btn.className = styles.foldToggle;
          btn.textContent = state === 'collapsed' ? '+' : '-';
          e.cell.insertBefore(btn, e.cell.firstChild);
        }
      }
    };

    // 월 칸 편집 — 공용 DataGrid 가 동적 칸(조회 전용)을 먼저 막으므로 고칠 수 있는 칸만 여기서 다시 연다(GRID-07).
    const beginningEdit = (s: FlexGrid<AmpcRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      if (!isPeriodBinding(binding)) return;
      const row = s.rows[e.row]?.dataItem as AmpcRow | undefined;
      e.cancel = !canEdit(row, binding);
    };
    const pastingCell = (s: FlexGrid<AmpcRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const row = s.rows[e.row]?.dataItem as AmpcRow | undefined;
      if (!isPeriodBinding(binding)) {
        e.cancel = true;
        return;
      }
      e.cancel = !canEdit(row, binding);
    };

    // 접기 · 펼치기 — 줄을 다시 만들 때(조회 · 필터 · 정렬)마다 다시 묶고, 단추를 누르면 그 단계를 바꾼다.
    const applyFold = () => fold.apply(g as unknown as FlexGrid);
    const onToggleClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target?.closest(`.${styles.foldToggle}`)) return;
      const ht = g.hitTest(ev);
      if (ht.cellType !== CellType.Cell) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      if (!fold.toggle(g.rows[ht.row]?.dataItem, binding)) return;
      applyFold();
      g.invalidate(true);
    };
    // 병합은 보이는 행 안에서만 계산하므로 스크롤하면 다시 그린다(GRID-10).
    const onScroll = () => g.invalidate();

    g.formatItem.addHandler(formatHandler);
    g.beginningEdit.addHandler(beginningEdit);
    g.pastingCell.addHandler(pastingCell);
    g.loadedRows.addHandler(applyFold);
    g.scrollPositionChanged.addHandler(onScroll);
    g.hostElement.addEventListener('click', onToggleClick);
    applyFold();
    g.invalidate(true);

    return () => {
      g.formatItem.removeHandler(formatHandler);
      g.beginningEdit.removeHandler(beginningEdit);
      g.pastingCell.removeHandler(pastingCell);
      g.loadedRows.removeHandler(applyFold);
      g.scrollPositionChanged.removeHandler(onScroll);
      g.hostElement?.removeEventListener('click', onToggleClick);
    };
  }, [gridRef, editTrackerRef, fold, periodColumns, staticColumns]);

  // 병합 유지 — 미저장 변경 버리기 등 공용 경로가 병합을 기본값으로 바꾸면 다시 건다(keepMergeManager 주석).
  useEffect(() => {
    const g = gridRef.current;
    return g ? keepMergeManager(g as never, mergeManager) : undefined;
  }, [gridRef, mergeManager, periodColumns]);

  return (
    <DataGrid<AmpcRow>
      className={styles.grid}
      gridRef={gridRef as never}
      gridFilterRef={gridFilterRef}
      editTrackerRef={editTrackerRef}
      itemsSource={data}
      staticColumns={staticColumns}
      dynamicColumns={periodColumns}
      autoGenerateColumns={false}
      sheetName={SHEETS.MAIN}
      saveAuth={{ sheetName: SHEETS.MAIN }}
      // 헤더 경계 드래그 폭 자동 개인화 저장 — 키는 Column Setup 저장값과 같다.
      columnWidthAutoSave={{
        menuId: MENU_ID,
        columnType: TITLESET_COLUMN_TYPE,
        divisionId,
      }}
      allowMerging={AllowMerging.All}
      mergeManager={mergeManager}
    />
  );
};
