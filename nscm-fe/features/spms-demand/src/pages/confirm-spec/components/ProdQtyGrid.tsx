import type {
  FlexGrid as FlexGridType,
  FormatItemEventArgs,
  GridPanel,
  CellRangeEventArgs,
} from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import {
  type CSSProperties,
  type MutableRefObject,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager, type EditTracker } from '@foundation/utils';
import { useMessageStore } from '@shared/stores';

import { GridFootnotes, SDM2030_QTY_FOOTNOTES } from '../../../components/footnote';
import { toText } from '../../../lib/call-proc';
import {
  DataGrid,
  isEditableInputTp,
  keepMergeColumnsByMeta,
  refreshLayoutOnHostResize,
} from '../../../lib/grid';
import { formatPercent, formatThousands } from '../../../lib/number';
import {
  QTY_GUBUN_BINDING,
  QTY_GUBUN_EMPTY,
  QTY_MERGE_BINDINGS,
  QTY_MERGE_FLAG_BINDING,
  QTY_MERGE_FLAG_ON,
  QTY_MERGE_RANGE,
  QTY_OPERATION_NAME_BINDING,
  QTY_PERCENT_BINDINGS,
  QTY_ROW_COLOR_BINDING,
  QTY_ROW_COLOR_RANGE,
  QTY_STOCK_BINDING,
  QTY_THOUSANDS_BINDINGS,
  PRD_QTY_OUT_BINDING,
  UOM_BINDING,
  MSG,
} from '../confirm-spec.constants';
import type { QtyRow } from '../confirm-spec.types';

import styles from './ProdQtyGrid.module.scss';

// ⭐ SDM2030 [4. 샘플별 생산 수량 점검] 생산량 그리드 — 설계서 [GRID RIGHT (Down)] 시트. admin 메타 100% 주도.
//   - 세로 병합 = 구분(GUBUN) 연속 구간 (공용 CustomMergeManager)
//   - 가로 병합 = MERGE_YN='Y' 행의 요청수량 구간(고객샘플~합계) — 설계서 2.2
//   - 가로 병합 = 구분 없는 행('-'/빈값)의 구분+공정 — 공정명만 보인다 (목업 Stacking~모듈/팩. 2026-09-16)
//   - 구간 색 = ROW_COLOR 값이 있으면 단위~Loss 포함 생산량 구간 배경 — 설계서 2.3 (편집 칸 재고사용은 편집색이 우선)
//   - 구분 영역 고정 하늘색 #DDEBF7 — 설계서 2.4. 목업의 '구분' 한 블록 = GUBUN + OPERATION_NAME 두 컬럼 전 행
//     (헤더는 두 컬럼 메타 라벨(컬럼/소/대)을 전부 '구분' 으로 맞춰 공용 헤더 병합이 한 칸으로 합친다 — sdm2030/sql/03)
//   - 기준수율 Loss 포함/미포함 = SP 비율 → '98.00%' 백분율 표시 (목업. 2026-09-16)
//   - 환산자·요청수량 5컬럼 = 숫자면 천단위 콤마, 텍스트는 원문 (숫자·텍스트 혼재 FPText 컬럼. 2026-09-16)
//   - 편집 = 재고사용(STOCK_QTY) 1컬럼 (설계서 2.1) × 메타 INPUT_TP_CD × 확인 권한

// 행 색 인라인 CSS 변수 (.rangeColor 가 읽는다)
const ROW_COLOR_VAR = '--qty-row-color';
const PERCENT_BINDINGS = new Set<string>(QTY_PERCENT_BINDINGS);
const THOUSANDS_BINDINGS = new Set<string>(QTY_THOUSANDS_BINDINGS);

/** 구분 값이 있는 행인가 — '-'/빈값이면 구분 없음 (구분+공정 가로 병합 대상) */
const hasGubun = (row: QtyRow | undefined): boolean => {
  const gubun = toText(row?.[QTY_GUBUN_BINDING]).trim();
  return gubun !== '' && gubun !== QTY_GUBUN_EMPTY;
};
// ⭐ 그리드 높이 = 내용만큼 (wijmo 는 host 높이가 auto 면 전 행을 펼친다). 공용 DataGrid 기본 style(height 100% / flex 1)을
//   덮어 우측 영역이 스크롤 1개(ConfirmSpec .scroll)로 [3.] Spec. 표 + [4.] 이 그리드를 함께 넘기게 한다 (2026-09-10 사용자 요청).
//   모듈 상수 = 참조 고정 (lib/grid DataGrid memo — 인라인 객체 금지)
const AUTO_HEIGHT_STYLE: CSSProperties = { height: 'auto', flex: 'none', minHeight: 0 };
const MERGE_BINDINGS = new Set<string>(QTY_MERGE_BINDINGS);

/** binding → 컬럼 인덱스 (없으면 undefined) */
const columnIndexOf = (panel: GridPanel, binding: string): number | undefined =>
  panel.columns.getColumn(binding)?.index;

/** [from, to] binding 쌍 → 현재 그리드의 컬럼 인덱스 구간 */
const rangeOf = (
  panel: GridPanel,
  bindings: readonly [string, string]
): [number, number] | null => {
  const from = columnIndexOf(panel, bindings[0]);
  const to = columnIndexOf(panel, bindings[1]);
  if (from === undefined || to === undefined) return null;
  return from <= to ? [from, to] : [to, from];
};
const setAlert = useMessageStore.getState().setAlert;

/**
 * 행 단위 가로 병합 2종 — MERGE_YN='Y' 행의 요청수량 구간(설계서 2.2) / 구분 없는 행의 구분+공정.
 * 그 외는 공용 세로 병합(구분 연속 구간)에 위임. 구분 없는 행은 여기서 먼저 답하므로 '-' 끼리 세로 병합되지 않는다.
 */
class QtyMergeManager extends CustomMergeManager {
  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    if (panel.cellType === CellType.Cell && panel.grid.allowMerging !== AllowMerging.None) {
      const item = panel.rows[currentRow]?.dataItem as QtyRow | undefined;
      if (toText(item?.[QTY_MERGE_FLAG_BINDING]).trim().toUpperCase() === QTY_MERGE_FLAG_ON) {
        const range = rangeOf(panel, QTY_MERGE_RANGE);
        if (range && currentCol >= range[0] && currentCol <= range[1]) {
          return new CellRange(currentRow, range[0], currentRow, range[1]);
        }
      }
      if (item && !hasGubun(item)) {
        const range = rangeOf(panel, [QTY_GUBUN_BINDING, QTY_OPERATION_NAME_BINDING]);
        if (range && currentCol >= range[0] && currentCol <= range[1]) {
          return new CellRange(currentRow, range[0], currentRow, range[1]);
        }
      }
    }
    return super.getMergedRange(panel, currentRow, currentCol);
  }
}

interface Props {
  rows: QtyRow[];
  gridRef: Ref<FlexGridType<QtyRow>>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  staticColumns?: RawFlexGridColumnConfig[];
  /** 확인(저장) 권한 — 없으면 전 셀 조회 전용 */
  canEdit: boolean;
}

export const ProdQtyGrid = ({ rows, gridRef, editTrackerRef, staticColumns, canEdit }: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;

  const [gridControl, setGridControl] = useState<FlexGridType<QtyRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<QtyRow>);
  }, []);
  const { t } = useTranslation();

  const alertMsg = useCallback(
    (msgId: string, fallback: string) => {
      void setAlert({ type: 'alert', content: t(msgId, fallback) });
    },
    [setAlert, t]
  );

  const [backColor, setBackColor] = useState<string>('');
  useEffect(() => {
    if (rows.length === 0) return;
    rows.some(item => {
      if (item.OPERATION_ID !== undefined && item.OPERATION_ID.indexOf('E2000') > -1) {
        if (item.ROW_COLOR !== undefined) {
          setBackColor(item.ROW_COLOR);
        } else {
          setBackColor('#DDEBF7');
        }
        return true;
      }
    });
  }, [rows]);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    if (g.alternatingRowStep !== 0) g.alternatingRowStep = 0; // 병합 그리드 — zebra 충돌 방지
    const detachMerge = keepMergeColumnsByMeta(g as FlexGridType, binding =>
      MERGE_BINDINGS.has(binding)
    );
    // 그리드 인스턴스당 1회 — 생성자가 grid 이벤트를 구독한다
    if (!(g.mergeManager instanceof QtyMergeManager)) {
      g.mergeManager = new QtyMergeManager(g as never);
    }

    // 편집 게이트 — 재고사용 컬럼 × 메타 INPUT_TP_CD × 권한 (색과 판정이 같은 함수)
    const isEditableCell = (binding: string): boolean =>
      canEditRef.current &&
      binding === QTY_STOCK_BINDING &&
      isEditableInputTp(colMetaRef.current.get(binding)?.inputTpCd as string | undefined);

    const formatHandler = (_s: FlexGridType<QtyRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as QtyRow | undefined;
      if (!row) return;
      // 구분 영역 고정 배경 (설계서 2.4) — 목업의 '구분' 한 블록 = 구분(GUBUN)+공정(OPERATION_NAME) 두 컬럼 전 행
      //   (헤더는 메타 라벨 셋을 다 '구분' 으로 맞춰 한 칸으로 병합 — sdm2030/sql/03). 구분 없는 행은 두 칸을 병합해 공정명만
      if (MERGE_BINDINGS.has(binding)) {
        e.cell.style.backgroundColor = backColor;
      }
      const isGubun = binding === QTY_GUBUN_BINDING;
      const inGubunBlock = isGubun || binding === QTY_OPERATION_NAME_BINDING;
      //e.cell.classList.toggle(styles.gubunCell, inGubunBlock);
      if (isGubun && !hasGubun(row)) e.cell.textContent = toText(row[QTY_OPERATION_NAME_BINDING]);

      // 기준수율 Loss 포함/미포함 — 비율 → 백분율 (목업 98.00%)
      if (PERCENT_BINDINGS.has(binding)) e.cell.textContent = formatPercent(row[binding]);
      // 환산자·요청수량 — 숫자면 천단위 콤마, 텍스트('광폭'·배치수 행 산식)는 원문 (메타는 FPText 혼재 컬럼)
      if (THOUSANDS_BINDINGS.has(binding)) e.cell.textContent = formatThousands(row[binding]);

      const editable = isEditableCell(binding);

      // ROW_COLOR 구간 배경 (설계서 2.3) — 편집 칸(재고사용)은 편집색이 우선 (목업: 배치수 행도 재고사용은 노란색)
      const color = toText(row[QTY_ROW_COLOR_BINDING]).trim();
      const colorRange = color ? rangeOf(g.cells, QTY_ROW_COLOR_RANGE) : null;
      const inColorRange =
        !editable && !!colorRange && e.col >= colorRange[0] && e.col <= colorRange[1];
      e.cell.classList.toggle(styles.rangeColor, inColorRange);
      if (inColorRange) {
        if (color !== 'N') {
          e.cell.style.setProperty(ROW_COLOR_VAR, color);
        } else {
          e.cell.style.setProperty(ROW_COLOR_VAR, '#ffffff');
        }
      } else {
        e.cell.style.removeProperty(ROW_COLOR_VAR);
      }
      if (!MERGE_BINDINGS.has(binding) && row[UOM_BINDING] === 'Batch') {
        e.cell.style.backgroundColor = color;
      } else {
        if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 <input> 보호
        e.cell.classList.toggle('wj-cell-editable', editable);
      }
    };
    g.formatItem.addHandler(formatHandler);
    //g.noDataOverlayContent = 'No data available';
    const beginningEditHandler = (
      s: FlexGridType<QtyRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const row = g.rows[e.row]?.dataItem as QtyRow | undefined;
      if (!row) return;
      if (row[UOM_BINDING] === 'Batch') {
        e.cancel = true;
      } else {
        e.cancel = !isEditableCell(s.columns[e.col]?.binding ?? '');
      }
    };

    const editChangeHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const rowItem = g.rows[e.row]?.dataItem as QtyRow | undefined;
      const totOut = rowItem?.[PRD_QTY_OUT_BINDING] ?? 0;
      if (QTY_STOCK_BINDING === binding) {
        const oldVal = s.getCellData(e.row, e.col, false) as WijmoPrimitive;
        const newResult = toText(s.activeEditor?.value).replace(/,/g, '');
        const newStock = Number(totOut) - Number(newResult);
        if (newStock < 0) {
          alertMsg(MSG.NOT_STOCK_QTY, '_생산량 재점검 부탁드립니다.');
          e.cancel = true; // 편집 취소 — 입력 전 값 유지
          return;
        }
      }
    };

    const endGateHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      //console.log('붙여넣기 종료:', e.range);
      const binding = s.columns[e.col]?.binding ?? '';
      let setDateValue = true;
      if (QTY_STOCK_BINDING === binding) {
        g.rows.forEach(item => {
          let rowDataValue = true;
          const dataItem = item.dataItem as QtyRow | undefined;
          const totOut = toText(dataItem?.[PRD_QTY_OUT_BINDING]).replace(/,/g, '') ?? '0';
          const newResult = toText(dataItem?.[QTY_STOCK_BINDING]).replace(/,/g, '') ?? '0';
          const newStock = Number(totOut) - Number(newResult);
          if (newStock < 0) {
            setDateValue = false;
            rowDataValue = false;
          }
          if (!rowDataValue) (dataItem as Record<string, unknown>)[QTY_STOCK_BINDING] = undefined;
        });
        if (!setDateValue) {
          alertMsg(MSG.NOT_STOCK_QTY, '_생산량 재점검 부탁드립니다.');
          return;
        }
      }
    };
    const keyDownCapture = (ev: KeyboardEvent) => {
      if (g.activeEditor || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Backspace' || ev.key === 'Delete') {
        // 그리드의 기본 백스페이스 동작(셀 내용 삭제/행 삭제)을 막고 싶을 경우
        //ev.preventDefault();
        //ev.stopPropagation();
        const sel = g.selection;
        const binding = g.columns[sel.col]?.binding ?? '';
        const dataItem = g.rows[sel.row]?.dataItem as QtyRow | undefined;
        // (dataItem as Record<string, unknown>)[binding] = undefined;
        if (binding === QTY_STOCK_BINDING) (dataItem as Record<string, unknown>)['CRUD_TYPE'] = 'M';
        // 예: 특정 컬럼만 지우기, 확인창 띄우기 등
      }
    };
    g.hostElement.addEventListener('keydown', keyDownCapture, true);

    g.cellEditEnding.addHandler(editChangeHandler);

    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);
    g.pasted.addHandler(endGateHandler as never);
    const cornerHandler = (_s: FlexGridType<QtyRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    g.invalidate(true);

    return () => {
      try {
        detachMerge();
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(beginningEditHandler);
        g.cellEditEnding?.removeHandler(editChangeHandler);
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.pasted.removeHandler(endGateHandler as never);
        g.hostElement?.removeEventListener('keydown', keyDownCapture, true);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns, backColor]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <>
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        style={AUTO_HEIGHT_STYLE}
        gridRef={gridRef as never}
        editTrackerRef={editTrackerRef as never}
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={false}
        allowMerging={AllowMerging.All}
        headersVisibility={HeadersVisibility.Column}
      />
      <GridFootnotes grid={gridControl} footnotes={SDM2030_QTY_FOOTNOTES} />
    </>
  );
};
