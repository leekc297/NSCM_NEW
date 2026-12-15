import type {
  FlexGrid as FlexGridType,
  FormatItemEventArgs,
  GridPanel,
  CellRangeEventArgs,
} from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import * as wjInput from '@mescius/wijmo.input';
import {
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

import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import {
  DataGrid,
  isEditableInputTp,
  keepMergeColumnsByMeta,
  keepServerComboOrder,
  refreshLayoutOnHostResize,
} from '../../../lib/grid';
import { formatPercent, formatThousands } from '../../../lib/number';
import {
  QTY_EDIT_BINDINGS,
  QTY_GUBUN_BINDING,
  QTY_MERGE_BINDINGS,
  QTY_MERGE_FLAG_BINDING,
  QTY_MERGE_FLAG_ON,
  QTY_MERGE_RANGE,
  QTY_ROW_COLOR_BINDING,
  QTY_ROW_COLOR_RANGE,
  OPERATION_NAME_BINDING,
  QTY_GUBUN_EMPTY,
  QTY_INT_BINDINGS,
  QTY_PERCENT_BINDINGS,
  QTY_REQ_BINDINGS,
  QTY_LINE_BINDINGS,
  QTY_DATE_BINDING,
  QTY_LINE_BINDING,
  MSG,
} from '../confirm-qty.constants';
import type { QtyRow } from '../confirm-qty.types';
import { isEolRow, isQtyRowEditable, syncEolLines } from '../utils/confirm-qty.payload';

import styles from './ProdQtyGrid.module.scss';

// ⭐ SDM2040 [2. 빌드 생산 총량 확정] 그리드 — 설계서 [GRID RIGHT] 시트. admin 메타 100% 주도 (SDM2030 ProdQtyGrid 승계).
//   - 세로 병합 = 구분(GUBUN) 연속 구간 (공용 CustomMergeManager)
//   - 가로 병합 = MERGE_YN='Y' 행(생산 배치수)의 요청수량 구간(고객샘플~합계)
//   - 구간 색 = ROW_COLOR 값이 있으면 단위~Loss 포함 생산량 구간 배경
//   - 구분 영역 고정 하늘색 #DDEBF7
//   - 편집 = 라인(LINE_ID 콤보 ProdPlantByLine — 메타 ATTRIBUTE2 'PLANT_ID:PLANT_ID' 로 법인 좁힘) / 생산일(PROD_DATE FPDate)
//     × 메타 INPUT_TP_CD × 확정 권한 × "요청 수량이 입력된 행"(설계서 1.1 — utils isQtyRowEditable)
//   - 날짜 표시 = FPDate* 메타 컬럼을 'YYYY.MM.DD' 로 (편집 중 셀은 편집기 보호)

// 행 색 인라인 CSS 변수 (.rangeColor 가 읽는다)
const ROW_COLOR_VAR = '--qty-row-color';
const PERCENT_BINDINGS = new Set<string>(QTY_PERCENT_BINDINGS);
const THOUSANDS_BINDINGS = new Set<string>(QTY_REQ_BINDINGS);
const INT_BINDINGS = new Set<string>(QTY_INT_BINDINGS);
const MERGE_BINDINGS = new Set<string>(QTY_MERGE_BINDINGS);
const EDIT_BINDINGS = new Set<string>(QTY_EDIT_BINDINGS);
const LINE_BINDINGS = new Set<string>(QTY_LINE_BINDINGS);
const DATE_SET = new Set<string>(QTY_DATE_BINDING);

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

/** MERGE_YN='Y' 행의 요청수량 가로 병합. 그 외는 공용 세로 병합에 위임 */
/** 구분 값이 있는 행인가 — '-'/빈값이면 구분 없음 (구분+공정 가로 병합 대상) */
const hasGubun = (row: QtyRow | undefined): boolean => {
  const gubun = toText(row?.[QTY_GUBUN_BINDING]).trim();
  return gubun !== '' && gubun !== QTY_GUBUN_EMPTY;
};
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
        const range = rangeOf(panel, [QTY_GUBUN_BINDING, OPERATION_NAME_BINDING]);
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
  /** 확정 권한 — 없으면 전 셀 조회 전용 */
  canEdit: boolean;
}

export const ProdQtyGrid = ({ rows, gridRef, editTrackerRef, staticColumns, canEdit }: Props) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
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
    // 라인 콤보 후보를 서버 순서(DISPLAY_SEQ)대로 — 공용 dataMap 의 사전순 재정렬을 되돌린다 (lib/grid)
    keepServerComboOrder(grid, binding =>
      toText((colMetaRef.current.get(binding) as { attribute2?: unknown } | undefined)?.attribute2)
    );
    setGridControl(grid as FlexGridType<QtyRow>);
  }, []);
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

    // 편집 게이트 — 라인/생산일 컬럼 × 메타 INPUT_TP_CD × 권한 × 요청 수량 행 (색과 판정이 같은 함수)
    const isEditableCell = (binding: string, row: QtyRow | undefined): boolean =>
      canEditRef.current &&
      EDIT_BINDINGS.has(binding) &&
      !(binding === QTY_LINE_BINDING && isEolRow(row)) && // EOL 라인 = PKG 라인 자동
      isEditableInputTp(colMetaRef.current.get(binding)?.inputTpCd as string | undefined) &&
      isQtyRowEditable(row);

    const formatHandler = (_s: FlexGridType<QtyRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as QtyRow | undefined;
      if (MERGE_BINDINGS.has(binding)) {
        e.cell.style.backgroundColor = backColor;
      }
      if (!row) return;
      // 구분 영역 고정 배경
      const isGubun = binding === QTY_GUBUN_BINDING;
      const inGubunBlock = isGubun || binding === OPERATION_NAME_BINDING;
      //e.cell.classList.toggle(styles.gubunCell, inGubunBlock);

      if (isGubun && !hasGubun(row)) e.cell.textContent = toText(row[OPERATION_NAME_BINDING]);

      // 기준수율 Loss 포함/미포함 — 비율 → 백분율 (목업 98.00%)
      if (PERCENT_BINDINGS.has(binding)) e.cell.textContent = formatPercent(row[binding]);
      // 환산자·요청수량 — 숫자면 천단위 콤마, 텍스트('광폭'·배치수 행 산식)는 원문 (메타는 FPText 혼재 컬럼)
      if (THOUSANDS_BINDINGS.has(binding)) e.cell.textContent = formatThousands(row[binding]);
      // Loss 포함 생산량 — 생산 배치수 행(MERGE_YN='Y')은 소수 유지, 그 외 행은 반올림 정수 + 천단위 콤마
      if (
        INT_BINDINGS.has(binding) &&
        toText(row[QTY_MERGE_FLAG_BINDING]).trim().toUpperCase() !== QTY_MERGE_FLAG_ON
      ) {
        const text = toText(row[binding]).trim();
        if (text !== '' && Number.isFinite(Number(text))) {
          e.cell.textContent = formatThousands(Math.round(Number(text)));
        }
      }

      // ROW_COLOR 구간 배경 (배치수 행)
      const color = toText(row[QTY_ROW_COLOR_BINDING]).trim();
      const colorRange = color ? rangeOf(g.cells, QTY_ROW_COLOR_RANGE) : null;

      const inColorRange = !!colorRange && e.col >= colorRange[0] && e.col <= colorRange[1];
      e.cell.classList.toggle(styles.rangeColor, inColorRange);
      if (inColorRange) {
        if (color !== 'N') {
          e.cell.style.setProperty(ROW_COLOR_VAR, color);
        } else {
          e.cell.style.setProperty(ROW_COLOR_VAR, '#ffffff');
        }
      } else {
        e.cell.style.removeProperty(ROW_COLOR_VAR);
        //e.cell.classList.toggle(styles.gubunCell, true);
      }

      if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 <input> 보호
      // DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      const ctrlType = toText(colMetaRef.current.get(binding)?.cellCtrlObjTpCd);
      if (ctrlType.startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
      if (
        (!isQtyRowEditable(row) && LINE_BINDINGS.has(binding)) ||
        (binding === QTY_LINE_BINDING && isEolRow(row))
      ) {
        e.cell.classList.toggle(styles.lineCell, true);
      }
      if (binding === 'PLANT_ID') {
        e.cell.classList.toggle(styles.lineCell, true);
      }
      e.cell.classList.toggle('wj-cell-editable', isEditableCell(binding, row));

      if (!MERGE_BINDINGS.has(binding) && !isEditableCell(binding, row)) {
        e.cell.style.backgroundColor = color;
      }
    };
    g.formatItem.addHandler(formatHandler);
    const editDataHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      // 이전 날짜 선택 제한
      const binding = s.columns[e.col]?.binding ?? '';
      const col = s.columns[e.col];
      const row = g.rows[e.row]?.dataItem as QtyRow | undefined;
      if (!row) return;
      if (binding === 'PROD_COMP_DATE') {
        if (col.editor instanceof wjInput.InputDate) {
          if (row?.PROD_DATE !== undefined) {
            col.editor.min = new Date(row?.PROD_DATE);
          } else {
            col.editor.min = null;
          }
        }
      }
      if (binding === 'PROD_DATE') {
        if (col.editor instanceof wjInput.InputDate) {
          if (row?.PROD_COMP_DATE !== undefined) {
            col.editor.max = new Date(row?.PROD_COMP_DATE);
          } else {
            col.editor.max = null;
          }
        }
      }
    };
    g.prepareCellForEdit.addHandler(editDataHandler);
    const beginningEditHandler = (
      s: FlexGridType<QtyRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      e.cancel = !isEditableCell(
        s.columns[e.col]?.binding ?? '',
        s.rows[e.row]?.dataItem as QtyRow | undefined
      );
    };
    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);

    const cornerHandler = (_s: FlexGridType<QtyRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    const editChangeHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const dataItem = g.rows[e.row]?.dataItem as QtyRow | undefined;
      const regex: RegExp = /-/g;
      if (!dataItem) return;
      let setDateValue = true;
      const newResult = s.activeEditor.value;
      if (DATE_SET.has(binding)) {
        if (binding === 'PROD_DATE' && dataItem.PROD_COMP_DATE !== undefined) {
          let shipDate = '';
          const textDtm = toText(dataItem.PROD_COMP_DATE);
          if (textDtm === '' || textDtm === undefined) {
            const dateObj = new Date(dataItem.PROD_COMP_DATE);
            const year = dateObj.getFullYear();
            const month = String(dateObj.getMonth() + 1).padStart(2, '0');
            const day = String(dateObj.getDate()).padStart(2, '0');
            shipDate = year + month + day;
          }
          const rowData = textDtm.split(' ');
          if (rowData[0].indexOf('-') > -1) {
            shipDate = rowData[0].replaceAll(regex, '');
          }
          if (rowData[0].indexOf('.') > -1) {
            shipDate = rowData[0].replaceAll(/\./g, '');
          }
          let prdnDate = '';
          if (newResult.indexOf('-') > -1) {
            prdnDate = newResult.replaceAll(regex, '');
          }
          if (Number(prdnDate) > Number(shipDate)) setDateValue = false;
          if (!setDateValue) {
            e.cancel = true;
            void setAlert({
              type: 'alert',
              content: t(MSG.SAVE_DATE_VALUE, '_생산시작일은 생산종료일 보다 이후 일 수 없습니다.'),
            });
            return;
          }
        }
        if (binding === 'PROD_COMP_DATE' && dataItem.PROD_DATE !== undefined) {
          let prdnDate = '';
          const textDtm = toText(dataItem.PROD_DATE);
          if (textDtm === '' || textDtm === undefined) {
            const dateObj = new Date(dataItem.PROD_DATE);
            const year = dateObj.getFullYear();
            const month = String(dateObj.getMonth() + 1).padStart(2, '0');
            const day = String(dateObj.getDate()).padStart(2, '0');
            prdnDate = year + month + day;
          }
          const rowData = textDtm.split(' ');
          if (rowData[0].indexOf('-') > -1) {
            prdnDate = rowData[0].replaceAll(regex, '');
          }
          if (rowData[0].indexOf('.') > -1) {
            prdnDate = rowData[0].replaceAll(/\./g, '');
          }
          let shipDate = '';
          if (newResult.indexOf('-') > -1) {
            shipDate = newResult.replaceAll(regex, '');
          }
          if (Number(prdnDate) > Number(shipDate)) setDateValue = false;
          if (!setDateValue) {
            e.cancel = true;
            void setAlert({
              type: 'alert',
              content: t(MSG.SAVE_DATE_VALUE, '_생산시작일은 생산종료일 보다 이후 일 수 없습니다.'),
            });
            return;
          }
        }
      }
    };
    g.cellEditEnding.addHandler(editChangeHandler);

    const endGateHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      const binding = s.columns[e.col]?.binding ?? '';
      let setDateValue = true;
      const regex: RegExp = /-/g;
      if (DATE_SET.has(binding)) {
        g.rows.forEach(item => {
          let rowDataValue = true;
          const dataItem = item.dataItem as QtyRow | undefined;
          if (dataItem?.PROD_DATE !== undefined && dataItem?.PROD_COMP_DATE !== undefined) {
            const newResult = toText(dataItem?.PROD_DATE);
            let prdnDate = '';
            if (newResult === '' || newResult === undefined) {
              const dateObj = new Date(dataItem?.PROD_DATE);
              const year = dateObj.getFullYear();
              const month = String(dateObj.getMonth() + 1).padStart(2, '0');
              const day = String(dateObj.getDate()).padStart(2, '0');
              prdnDate = year + month + day;
            }
            let shipDate = '';
            const textDtm = toText(dataItem?.PROD_COMP_DATE);
            if (textDtm === '' || textDtm === undefined) {
              const dateObj = new Date(dataItem?.PROD_COMP_DATE);
              const year = dateObj.getFullYear();
              const month = String(dateObj.getMonth() + 1).padStart(2, '0');
              const day = String(dateObj.getDate()).padStart(2, '0');
              shipDate = year + month + day;
            }
            const rowDataFrom = textDtm.split(' ');
            if (rowDataFrom[0].indexOf('-') > -1) {
              shipDate = rowDataFrom[0].replaceAll(regex, '');
            }
            if (rowDataFrom[0].indexOf('.') > -1) {
              shipDate = rowDataFrom[0].replaceAll(/\./g, '');
            }
            const rowDataTo = newResult.split(' ');
            if (rowDataTo[0].indexOf('-') > -1) {
              prdnDate = rowDataTo[0].replaceAll(regex, '');
            }
            if (rowDataTo[0].indexOf('.') > -1) {
              prdnDate = rowDataTo[0].replaceAll(/\./g, '');
            }
            if (Number(prdnDate) > Number(shipDate)) {
              setDateValue = false;
              rowDataValue = false;
            }

            if (!rowDataValue) (dataItem as Record<string, unknown>)[binding] = undefined;
          }
        });
        if (!setDateValue) {
          void setAlert({
            type: 'alert',
            content: t(MSG.SAVE_DATE_VALUE, '_생산시작일은 생산종료일 보다 이후 일 수 없습니다.'),
          });
          return;
        }
      }
    };

    g.pasted.addHandler(endGateHandler as never);

    // PKG 라인 편집 → 같은 관리 No.·공법 EOL 행 라인 동기화 (EditTracker 기록 = 확정 payload 포함)
    const eolSyncHandler = (s: FlexGridType<QtyRow>, e: CellRangeEventArgs) => {
      if (s.columns[e.col]?.binding !== QTY_LINE_BINDING) return;
      syncEolLines(s.collectionView?.sourceCollection ?? [], editTrackerRef?.current);
      s.invalidate();
    };
    g.cellEditEnded.addHandler(eolSyncHandler);
    g.pastedCell.addHandler(eolSyncHandler);

    // 라인 붙여넣기 — 그 행 콤보 후보가 아직 안 실렸으면(행 재조회형은 셀을 열어야 조회) 막는다.
    //   공용 DataGrid 게이트가 후보 미도착이면 판정을 건너뛰어, 다른 행 라인(전역 색인)이 그대로 커밋된다.
    const linePasteGateHandler = (
      s: FlexGridType<QtyRow>,
      e: CellRangeEventArgs & { cancel: boolean }
    ) => {
      if (e.cancel || s.columns[e.col]?.binding !== QTY_LINE_BINDING) return;
      const row = s.rows[e.row]?.dataItem as QtyRow | undefined;
      if ((s.columns[e.col].dataMap?.getDisplayValues(row) ?? []).length === 0) e.cancel = true;
    };
    g.pastingCell.addHandler(linePasteGateHandler as never);
    g.invalidate(true);

    return () => {
      try {
        detachMerge();
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(beginningEditHandler);
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.cellEditEnding.removeHandler(editChangeHandler as never);
        g.pasted?.removeHandler(endGateHandler as never);
        g.cellEditEnded?.removeHandler(eolSyncHandler);
        g.pastedCell?.removeHandler(eolSyncHandler);
        g.pastingCell?.removeHandler(linePasteGateHandler as never);
        g.prepareCellForEdit.removeHandler(editDataHandler as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns, backColor]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <DataGrid
      key={visibleColumns.map(c => c.colNm).join(',')}
      className={styles.grid}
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
  );
};
