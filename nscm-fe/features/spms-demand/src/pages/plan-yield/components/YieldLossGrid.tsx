import type { FlexGrid as FlexGridType, FormatItemEventArgs, GridPanel } from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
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

import { GridFootnotes, SDM2020_YIELD_FOOTNOTES } from '../../../components/footnote';
import { toText } from '../../../lib/call-proc';
import {
  CHECK_STATE,
  DataGrid,
  isCheckToggleable,
  keepMergeColumnsByMeta,
  nextCheckState,
  refreshLayoutOnHostResize,
  renderCheckboxCell,
} from '../../../lib/grid';
import {
  MERGE_ATTR,
  YIELD_CHECK_BINDING,
  YIELD_CONDITION_BINDING,
  YIELD_REF_BINDING,
  YIELD_ROW_COLOR_BINDING,
  YIELD_ROW_MERGE_BINDING,
  YIELD_UOM_BINDING,
  YIELD_VAL_BINDING,
  YIELD_VER_BINDING,
} from '../plan-yield.constants';
import type { YieldRow } from '../plan-yield.types';
import {
  factorKeyOf,
  formatYieldValue,
  fromYieldEditText,
  toYieldEditText,
  isConditionRow,
  isGroupRow,
  isYieldCellEditable,
} from '../utils/plan-yield.editLock';
import {
  clipRowMergeRange,
  positionSpecOf,
  resolvePositionRange,
} from '../utils/plan-yield.position';

import styles from './YieldLossGrid.module.scss';

// ⭐ SDM2020 [2. 수율/Loss 계획 점검] 그리드 — 설계서 GRID RIGHT 시트. admin 메타 100% 주도.
//   - 세로 병합 = 메타 ATTRIBUTE1='MERGE' 컬럼(법인/버전/공정/Level 1/항목 — 계층 병합 CustomMergeManager)
//   - 가로 병합 = 행 데이터 ROW_MERGE(병합 Position '[from, to]') 구간 — YieldRowMergeManager. 세로 병합 컬럼은
//     넘지 않는다 (데이터 체계 관리 "수율 관리 방안 예" 모델링 — 해석은 utils/plan-yield.position)
//   - 구간 색 = 행 데이터 ROW_COLOR(색상 Position '[from, to, 색]') — 그 구간 셀만 칠한다. IS_GROUP 행은 글꼴·편집 잠금만
//     (배경 하드코딩 없음 — 색은 데이터가 지시)
//   - 인자 그룹 헤더행(IS_GROUP='Y') = 편집 불가·값 없음 / 조건행 = 인자 컬럼 들여쓰기(ATTRIBUTE1='FACTOR')
//   - 선택(FPCheckBox) = 서버 문자열 CHECKED/UNCHECKED/NONE 렌더 + 클릭 토글(NONE·그룹행 잠금)
//   - Delta(FPNumber 메타) = 행 UOM 기준 표기('[%]' → 95.0% / 그 외 천단위) — 편집값은 원시값
//   - 편집 = INPUT_TP_CD 메타(Delta (조정)·비고) × 행 축(그룹행 잠금) — 색과 판정은 같은 함수
//   - 버전(YIELD_VER, 2026-10-30 수율 양식) = 그리드 전체 1값 — 전 행 세로 한 칸 병합(빈 값이어도), 편집하면 전 행에 같은 값.
//     헤더 ⓘ = '수율 시뮬레이터 최신 버전 기준 입력' (components/footnote SDM2020_YIELD_FOOTNOTES)

const FACTOR_ATTR = 'FACTOR';
// 색상 Position 색 — 셀 인라인 CSS 변수 (.rangeColor 가 읽는다)
const ROW_COLOR_VAR = '--yield-row-color';

type Cell = Record<string, unknown>;

// 그리드 컬럼 binding → 인덱스 (없으면 undefined). Position 토큰 해석의 유일한 그리드 접점
const columnIndexOf = (panel: GridPanel, binding: string): number | undefined => {
  const column = panel.columns.getColumn(binding);
  return column ? column.index : undefined;
};

// 행의 병합 Position → col 이 속한 가로 병합 구간 (세로 병합 컬럼 제외). 없으면 null
const rowMergeRangeAt = (
  panel: GridPanel,
  row: number,
  col: number,
  isVerticalMergeColumn: (binding: string) => boolean
): [number, number] | null => {
  const item = panel.rows[row]?.dataItem as Cell | undefined;
  const spec = positionSpecOf(item?.[YIELD_ROW_MERGE_BINDING]);
  if (!spec) return null;
  const range = resolvePositionRange(spec, binding => columnIndexOf(panel, binding));
  if (!range) return null;
  return clipRowMergeRange(range, col, index =>
    isVerticalMergeColumn(panel.columns[index]?.binding ?? '')
  );
};

// 행의 색상 Position → 컬럼 구간 + 색. 없으면 null
const rowColorRangeOf = (
  panel: GridPanel,
  item: Cell
): { from: number; to: number; color: string } | null => {
  const spec = positionSpecOf(item[YIELD_ROW_COLOR_BINDING]);
  if (!spec?.color) return null;
  const range = resolvePositionRange(spec, binding => columnIndexOf(panel, binding));
  return range ? { from: range[0], to: range[1], color: spec.color } : null;
};

// 편집 Yellow — scss :global(.wj-cell-editable) 와 같은 값 (Excel Download 셀 배경용)
const EDITABLE_FILL = '#fff8cd';

// ⭐ 편집 Yellow 판정 — 화면 formatItem 과 Excel Download 공용. 선택(FPCheckBox) = 토글 가능 행, 그 외 = isYieldCellEditable
const isEditableCell = (meta: RawFlexGridColumnConfig, row: Cell, canEdit: boolean): boolean => {
  if (!canEdit) return false;
  const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
  if (ctrlType === 'FPCheckBox') return !isGroupRow(row) && isCheckToggleable(row[meta.colNm]);
  return isYieldCellEditable(meta.inputTpCd, ctrlType, row);
};

/**
 * Excel Download 셀 배경 — 화면에 보이는 색 그대로 (행 dataItem → binding → 색). 편집 Yellow 가 색상 Position
 * 구간색보다 우선 (scss 선언 순서와 같다). 내보내기 직전 값 치환(선택 Y/N 등) 전에 화면 그리드에서 뜬다.
 */
export const collectYieldCellFills = (
  grid: FlexGridType<YieldRow>,
  staticColumns: RawFlexGridColumnConfig[] | undefined,
  canEdit: boolean
): Map<unknown, Map<string, string>> => {
  const metaOf = new Map((staticColumns ?? []).map(c => [c.colNm, c]));
  const fills = new Map<unknown, Map<string, string>>();
  for (let r = 0; r < grid.rows.length; r++) {
    const item = grid.rows[r].dataItem as Cell | undefined;
    if (!item) continue;
    const colorRange = rowColorRangeOf(grid.cells, item);
    const rowFills = new Map<string, string>();
    for (let c = 0; c < grid.columns.length; c++) {
      const binding = grid.columns[c].binding ?? '';
      const meta = metaOf.get(binding);
      if (!meta) continue;
      const fill = isEditableCell(meta, item, canEdit)
        ? EDITABLE_FILL
        : colorRange && c >= colorRange.from && c <= colorRange.to
          ? colorRange.color
          : undefined;
      if (fill) rowFills.set(binding, fill);
    }
    if (rowFills.size > 0) fills.set(item, rowFills);
  }
  return fills;
};

// ⭐ 행 병합 Position 매니저 — ROW_MERGE '[from, to]' 구간을 그 행에서 가로 병합한다. 구간 밖·세로 병합(메타 MERGE)
//   컬럼은 공용 CustomMergeManager(좌측 누적키 세로 병합)에 그대로 위임한다. 그리드 인스턴스당 1회 생성
//   (생성자가 grid 이벤트를 구독 — RequestPlantPanel 의 PlantGroupMergeManager 동일 처방).
class YieldRowMergeManager extends CustomMergeManager {
  constructor(
    grid: FlexGridType,
    private readonly isVerticalMergeColumn: (binding: string) => boolean
  ) {
    super(grid as never);
  }

  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    // allowMerging=None(Excel Download 가 내보내기 직전에 설정)이면 가로 병합도 내지 않는다 — 병합 셀이 파일에서
    //   빈 칸이 되어 업로드 행 매칭(정보 컬럼 값 비교)이 깨지는 것을 막는다 (공용 CustomMergeManager 와 같은 규칙)
    if (panel.cellType === CellType.Cell && panel.grid.allowMerging !== AllowMerging.None) {
      // 버전 = 그리드 전체 1값 — 값 유무와 무관하게 전 행 한 칸 (공용 병합은 빈 셀을 병합하지 않는다)
      if (panel.columns[currentCol]?.binding === YIELD_VER_BINDING && panel.rows.length > 0)
        return new CellRange(0, currentCol, panel.rows.length - 1, currentCol);
      const range = rowMergeRangeAt(panel, currentRow, currentCol, this.isVerticalMergeColumn);
      if (range) return new CellRange(currentRow, range[0], currentRow, range[1]);
    }
    return super.getMergedRange(panel, currentRow, currentCol);
  }
}

interface Props {
  rows: YieldRow[];
  gridRef: Ref<FlexGridType<YieldRow>>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  staticColumns?: RawFlexGridColumnConfig[];
  /** 확정 권한(hasButton CONFIRM) — 없으면 전 셀 조회 전용 */
  canEdit: boolean;
}

export const YieldLossGrid = ({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  staticColumns,
  canEdit,
}: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;

  // ⭐ RequestPlantPanel 과 동일 처방 — gridRef.current 직접 참조 effect 는 그리드 미준비 시 조용히 bail 해
  //   핸들러가 등록되지 않는다. initialized 를 state 로 받아 등록 effect 를 그 뒤에 태운다.
  const [gridControl, setGridControl] = useState<FlexGridType<YieldRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<YieldRow>);
  }, []);

  // ⭐ 레이아웃 재계산 옵저버 — 그리드 인스턴스당 1회만 붙인다 (deps 는 gridControl 뿐).
  //   메타/콤보 변경 effect 에 얹으면 옵저버가 재생성되면서 그 순간의 크기 변화를 놓쳐,
  //   "어떤 때는 클릭이 되고 어떤 때는 안 되는" 경쟁 조건이 된다 (2026-09-04).
  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  // 편집 가능 여부(확정/취소 — 요청법인 재조회로 바뀜)가 바뀌면 편집 색·체크박스를 다시 그린다 (행 데이터는 그대로일 수 있다)
  useEffect(() => {
    gridControl?.invalidate();
  }, [gridControl, canEdit]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders || !g.columnHeaders.rows) return;

    if (g.alternatingRowStep !== 0) g.alternatingRowStep = 0; // 병합 그리드 — zebra 충돌 방지
    const isVerticalMergeColumn = (binding: string) =>
      binding === YIELD_VER_BINDING || colMetaRef.current.get(binding)?.attribute1 === MERGE_ATTR;
    const detachMerge = keepMergeColumnsByMeta(g as FlexGridType, isVerticalMergeColumn);
    // 그리드 인스턴스당 1회 — CustomMergeManager 생성자가 grid 이벤트를 구독하므로 effect 재실행마다 만들지 않는다
    if (!(g.mergeManager instanceof YieldRowMergeManager))
      g.mergeManager = new YieldRowMergeManager(g as FlexGridType, isVerticalMergeColumn);

    const formatHandler = (_s: FlexGridType<YieldRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      const rowItem = g.rows[e.row]?.dataItem as Cell | undefined;
      if (!meta || !rowItem) return;
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
      const groupRow = isGroupRow(rowItem);
      // 그룹 헤더행 글꼴 — 세로 병합(트리) 컬럼은 제외: 병합 셀은 블록 대표 행 1개로 그려져 행 속성이 블록 전체로 번진다
      e.cell.classList.toggle(styles.groupRow, groupRow && meta.attribute1 !== MERGE_ATTR);
      // ⭐ 인자 칸 = [앞 서브셀 | 조건] — 조건행(LEVEL_4 있음)만. 조건 없는 SUM 행은 왼쪽 정렬 그대로 (목업: 시작점 구분)
      const factorCell = meta.attribute1 === FACTOR_ATTR && isConditionRow(rowItem);
      e.cell.classList.toggle(styles.factorIndent, factorCell);

      // ⭐ 색상 Position — 행 데이터가 지시한 컬럼 구간만 칠한다 (구간 밖 좌측 트리 컬럼은 무색)
      const colorRange = rowColorRangeOf(g.cells, rowItem);
      const inColorRange = !!colorRange && e.col >= colorRange.from && e.col <= colorRange.to;
      e.cell.classList.toggle(styles.rangeColor, inColorRange);
      if (inColorRange) e.cell.style.setProperty(ROW_COLOR_VAR, colorRange.color);
      else e.cell.style.removeProperty(ROW_COLOR_VAR);

      const isEditing = g.editRange?.contains(e.row, e.col) ?? false;
      if (isEditing) return; // 편집기 <input> 보호 (DMF0044 계보)

      // 조건행 인자 칸 — 앞 서브셀(빈 칸 또는 LEVEL_3: 목업 DOE 'T1-1' | 'TP 검증') + 조건 텍스트
      if (factorCell) {
        const all = (g.collectionView?.sourceCollection ?? []) as unknown as Cell[];
        const keySpan = document.createElement('span');
        keySpan.className = styles.factorKey;
        keySpan.textContent = factorKeyOf(all, all.indexOf(rowItem));
        e.cell.replaceChildren(
          keySpan,
          document.createTextNode(toText(rowItem[YIELD_CONDITION_BINDING]))
        );
      }

      if (ctrlType === 'FPCheckBox') {
        if (groupRow) {
          e.cell.textContent = '';
          e.cell.classList.remove('wj-cell-editable');
          return;
        }
        const v = toText(rowItem[binding]);
        const enabled = isEditableCell(meta, rowItem, canEditRef.current);
        if (isCheckToggleable(v)) {
          renderCheckboxCell(e.cell, v, { className: styles.checkbox, enabled });
        } else {
          e.cell.textContent = ''; // NONE — 체크 없음 (목업: 선택 칸 빈 행)
        }
        e.cell.classList.toggle('wj-cell-editable', enabled);
        return;
      }

      // Delta 표기 — 행 UOM 기준 (FPNumber 메타 컬럼)
      if (ctrlType === 'FPNumber') {
        const text = formatYieldValue(rowItem[binding], rowItem[YIELD_UOM_BINDING]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }

      // ⭐ 편집 색 — 편집 게이트와 같은 함수 (isYieldCellEditable)
      const editable = isEditableCell(meta, rowItem, canEditRef.current);
      e.cell.classList.toggle('wj-cell-editable', editable);
    };
    g.formatItem.addHandler(formatHandler);

    const beginningEditHandler = (
      s: FlexGridType<YieldRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      if (!meta) return;
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
      const row = s.rows[e.row]?.dataItem as Cell | undefined;
      e.cancel = !(canEditRef.current && isYieldCellEditable(meta.inputTpCd, ctrlType, row));
    };
    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);

    // ⭐ Delta(FPNumber) % 입력 환산 — 백분율 행은 편집기에 ×100 값을 보여주고, 커밋·붙여넣기 때 ÷100 저장값으로 바꾼다
    //   (80 입력 → 0.8 저장. 표시는 formatYieldValue 가 다시 80.0%). 환산 규칙 = editLock toYieldEditText/fromYieldEditText
    const numberCellOf = (s: FlexGridType<YieldRow>, row: number, col: number) => {
      const meta = colMetaRef.current.get(s.columns[col]?.binding ?? '');
      if ((meta?.cellCtrlObjTpCd as unknown as string) !== 'FPNumber') return undefined;
      return s.rows[row]?.dataItem as Cell | undefined;
    };
    const prepareEditHandler = (s: FlexGridType<YieldRow>, e: { row: number; col: number }) => {
      const item = numberCellOf(s, e.row, e.col);
      const editor = s.activeEditor;
      if (!item || !editor) return;
      editor.value = toYieldEditText(item[s.columns[e.col].binding ?? ''], item[YIELD_UOM_BINDING]);
      editor.select();
    };
    const editEndingHandler = (
      s: FlexGridType<YieldRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const item = numberCellOf(s, e.row, e.col);
      const editor = s.activeEditor;
      if (e.cancel || !item || !editor) return;
      editor.value = fromYieldEditText(editor.value, item[YIELD_UOM_BINDING]);
    };
    const pastingHandler = (
      s: FlexGridType<YieldRow>,
      e: { cancel: boolean; row: number; col: number; data: unknown }
    ) => {
      const item = numberCellOf(s, e.row, e.col);
      if (e.cancel || !item) return;
      e.data = fromYieldEditText(e.data, item[YIELD_UOM_BINDING]);
    };
    // ⭐ 복사 = 편집기 표기 (2026-11-12) — 백분율 행 원시값(0.99)이 그대로 복사되면 붙여넣기 ÷100 으로 0.0099(1.0%)가 된다
    //   → 복사 문자열도 ×100(99)으로 내보내 붙여넣기 환산과 짝을 맞춘다 (Ctrl+C·우클릭 Copy 모두 getClipString 경유)
    const clipStringHandler = (
      s: FlexGridType<YieldRow>,
      e: { panel: GridPanel; row: number; col: number; data: unknown }
    ) => {
      if (e.panel !== s.cells) return;
      const item = numberCellOf(s, e.row, e.col);
      if (!item) return;
      e.data = toYieldEditText(item[s.columns[e.col].binding ?? ''], item[YIELD_UOM_BINDING]);
    };
    g.prepareCellForEdit.addHandler(prepareEditHandler as never);
    g.cellEditEnding.addHandler(editEndingHandler as never);
    g.pastingCell.addHandler(pastingHandler as never);
    g.gettingCellClipString.addHandler(clipStringHandler as never);

    // ⭐ 버전 = 그리드 전체 1값 — 병합 칸에서 고친 값을 전 행에 맞춘다 (변경 표시·pending 가드도 행마다 EditTracker 경유)
    const versionEditedHandler = (s: FlexGridType<YieldRow>, e: { row: number; col: number }) => {
      if (s.columns[e.col]?.binding !== YIELD_VER_BINDING) return;
      const source = s.rows[e.row]?.dataItem as Cell | undefined;
      if (!source) return;
      const value = source[YIELD_VER_BINDING];
      const all = (s.collectionView?.sourceCollection ?? []) as unknown as Cell[];
      all.forEach(row => {
        if (row === source || toText(row[YIELD_VER_BINDING]) === toText(value)) return;
        editTrackerRef?.current?.storeChange(
          row as never,
          YIELD_VER_BINDING,
          row[YIELD_VER_BINDING] as never,
          value as never
        );
        row[YIELD_VER_BINDING] = value;
      });
      s.invalidate();
    };
    g.cellEditEnded.addHandler(versionEditedHandler as never);

    // Yield (조정) 입력·붙여넣기 시 선택 자동 체크 — 값이 있고 UNCHECKED 인 행만 (NONE·체크 해제는 건드리지 않음)
    const yieldEditedHandler = (
      s: FlexGridType<YieldRow>,
      e: { row: number; col: number; cancel?: boolean }
    ) => {
      if (e.cancel || s.columns[e.col]?.binding !== YIELD_VAL_BINDING) return;
      const row = s.rows[e.row]?.dataItem as Cell | undefined;
      if (!row || toText(row[YIELD_VAL_BINDING]).trim() === '') return;
      if (toText(row[YIELD_CHECK_BINDING]) !== CHECK_STATE.UNCHECKED) return;
      editTrackerRef?.current?.storeChange(
        row as never,
        YIELD_CHECK_BINDING,
        CHECK_STATE.UNCHECKED as never,
        CHECK_STATE.CHECKED as never
      );
      row[YIELD_CHECK_BINDING] = CHECK_STATE.CHECKED;
      s.invalidate();
    };
    g.cellEditEnded.addHandler(yieldEditedHandler as never);
    g.pastedCell.addHandler(yieldEditedHandler as never);

    // 클릭 — 선택 체크 토글 (행 단건 — CHECKED/UNCHECKED 2값만, 그룹행·NONE 잠금) + 'M' 마킹
    const clickHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      if (!ht || ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      if (!meta || (meta.cellCtrlObjTpCd as unknown as string) !== 'FPCheckBox') return;
      if (!canEditRef.current) return;
      const row = g.rows[ht.row]?.dataItem as Cell | undefined;
      if (!row || isGroupRow(row)) return;
      const current = toText(row[binding]);
      if (!isCheckToggleable(current)) return;
      const next = nextCheckState(current);
      editTrackerRef?.current?.storeChange(row as never, binding, current as never, next as never);
      row[binding] = next;
      // 체크 시 Yield (Ref) → Yield (조정) 복사 — Ref 가 수치일 때만 ('-' 등 텍스트는 건너뜀). 해제는 값 유지
      const ref = toText(row[YIELD_REF_BINDING]).trim();
      if (next === CHECK_STATE.CHECKED && ref !== '' && Number.isFinite(Number(ref))) {
        editTrackerRef?.current?.storeChange(
          row as never,
          YIELD_VAL_BINDING,
          row[YIELD_VAL_BINDING] as never,
          ref as never
        );
        row[YIELD_VAL_BINDING] = ref;
      }
      g.invalidate();
    };
    g.hostElement.addEventListener('click', clickHandler);

    const cornerHandler = (_s: FlexGridType<YieldRow>, e: FormatItemEventArgs) => {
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
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.prepareCellForEdit?.removeHandler(prepareEditHandler as never);
        g.cellEditEnding?.removeHandler(editEndingHandler as never);
        g.pastingCell?.removeHandler(pastingHandler as never);
        g.gettingCellClipString?.removeHandler(clipStringHandler as never);
        g.cellEditEnded?.removeHandler(versionEditedHandler as never);
        g.cellEditEnded?.removeHandler(yieldEditedHandler as never);
        g.pastedCell?.removeHandler(yieldEditedHandler as never);
        g.hostElement?.removeEventListener('click', clickHandler);
      } catch {
        /* unmount race */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridControl, visibleColumns]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 — 0 컬럼으로 먼저 만들면 메타 도착 시 key 가 바뀌며
  //   그 그리드가 폐기되는데, 폐기 시점에 예약돼 있던 wijmo refresh 가 뒤늦게 돌아 `finishEditing`
  //   널 참조로 터진다. 이 예외가 wijmo 공용 refresh 큐를 끊어 같은 큐에 있던 다른 그리드의 레이아웃
  //   계산까지 중단시키고, 그 그리드는 hitTest 가 cellType=None/row=-1 을 돌려 셀 클릭이 죽는다
  //   (SDM2020 요청법인 그리드에서 실측 — RequestPlantPanel 같은 처방, 2026-09-04).
  if (visibleColumns.length === 0) return null;

  return (
    <>
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef as never}
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={false}
        allowMerging={AllowMerging.All}
        headersVisibility={HeadersVisibility.Column} // No./상태(I·M·D) rowHeader 숨김 (요청법인 패널 동일)
      />
      <GridFootnotes grid={gridControl} footnotes={SDM2020_YIELD_FOOTNOTES} />
    </>
  );
};
