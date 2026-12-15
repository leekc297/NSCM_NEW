import type {
  FlexGrid as FlexGridType,
  FormatItemEventArgs,
  GridPanel,
  CellRangeEventArgs,
} from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import {
  memo,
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

import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import {
  DataGrid,
  isEditableInputTp,
  keepDateFilterDisplay,
  keepMergeColumnsByMeta,
} from '../../../lib/grid';
import { isSampleAuthEditable } from '../../../lib/sampleAuth';
import {
  AUTH_BINDING,
  DOE_BINDING,
  DOE_ON,
  EDIT_BINDINGS,
  LEFT_MERGE_BINDINGS,
  MGMT_MERGE_BINDINGS,
  MGMT_MERGE_KEY,
  STATUS_LINK_MENU,
  MGMT_PROD_LOT,
  YN_MK,
  BUILD_KEY_BINDINGS,
} from '../sample-demand.constants';
import type { DemandRow } from '../sample-demand.types';

import styles from './SampleDemandGrid.module.scss';

// ⭐ SDM4020 'Sample Demand' 단일 그리드 — 설계서 [GRID] 시트 목업. admin 메타 100% 주도 (SDM2040 ProdQtyGrid 승계).
//   - 3단 헤더 = 메타 LARGE/SMALL_CLASS_LABEL_NAME (공용 mapRawColumnsToWijmoColumns THREE_DEPTH — 같은 라벨은 헤더 병합)
//   - 세로 병합 ① 주차/D-PJT Code/생산 Lot = 연속 같은 값 (공용 CustomMergeManager 좌측 누적 키 — 설계서 1.1.1)
//     ⚠ 그래서 숨김 컬럼을 그리드에 만들지 않는다 (visibleColumns 만 전달) — 숨김 DPJT_KEY 등이 누적 키에 끼면 병합이 깨진다.
//   - 세로 병합 ② 양극코팅~팩 / 양극~모듈팩 / 수량확정~DOE = 같은 관리번호(DPJT_MGMT_NO) 연속 행 (설계서 1.1.2 — DemandMergeManager)
//   - 편집 = Sample Version / 계획반영여부 4종 × 메타 INPUT_TP_CD × 저장 버튼 권한 × 행 권한(DPJT_AUTH_TYPE ADMIN/WRITE)
//     공용 EditTracker 가 편집 확정 시 CRUD_TYPE 'M' 마킹 → [저장] 대상.
//   - Status 링크 (생산요청~제작품의 — 설계서 1.2.1) = 값이 있으면 밑줄 링크, 클릭은 페이지 onStatusClick (화면 이동)
//   - DOE 첨부파일 'Y' = 클립 아이콘 (목업)
//   - 날짜 표시 = FPDate* 메타 컬럼을 'YYYY.MM.DD' 로 (편집 중 셀은 편집기 보호)

const EDIT_SET = new Set<string>(EDIT_BINDINGS);
const MERGE_SET = new Set<string>([...LEFT_MERGE_BINDINGS, ...MGMT_MERGE_BINDINGS]);
const MGMT_SET = new Set<string>(MGMT_MERGE_BINDINGS);
const EDIT_MK = new Set<string>(YN_MK);

const mgmtKeyOf = (item: unknown): string =>
  toText((item as Record<string, unknown> | undefined)?.[MGMT_MERGE_KEY]).trim();

const prodLotOf = (item: unknown): string =>
  toText((item as Record<string, unknown> | undefined)?.[MGMT_PROD_LOT]).trim();

const dpjtCodeOf = (item: unknown): string =>
  toText((item as Record<string, unknown> | undefined)?.[BUILD_KEY_BINDINGS.CODE]).trim();
/** 관리번호 병합 컬럼 = 같은 DPJT_MGMT_NO 연속 행 세로 병합. 그 외는 공용 누적 키 병합에 위임 */
class DemandMergeManager extends CustomMergeManager {
  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    const binding = panel.columns[currentCol]?.binding ?? '';
    if (
      panel.cellType === CellType.Cell &&
      panel.grid.allowMerging !== AllowMerging.None &&
      currentRow >= 0 &&
      currentRow < panel.rows.length &&
      MGMT_SET.has(panel.columns[currentCol]?.binding ?? '')
    ) {
      const key = mgmtKeyOf(panel.rows[currentRow]?.dataItem);
      const pKey = prodLotOf(panel.rows[currentRow]?.dataItem);
      const dKey = dpjtCodeOf(panel.rows[currentRow]?.dataItem);
      const val = panel.getCellData(currentRow, currentCol, false);
      if (key === '') return null;
      let top = currentRow;
      while (
        top > 0 &&
        dpjtCodeOf(panel.rows[top - 1]?.dataItem) === dKey &&
        (mgmtKeyOf(panel.rows[top - 1]?.dataItem) === key ||
          prodLotOf(panel.rows[top - 1]?.dataItem) === pKey) &&
        panel.getCellData(top - 1, currentCol, false) === val
      )
        top -= 1;
      let bottom = currentRow;
      while (
        bottom < panel.rows.length - 1 &&
        dpjtCodeOf(panel.rows[bottom + 1]?.dataItem) === dKey &&
        (mgmtKeyOf(panel.rows[bottom + 1]?.dataItem) === key ||
          prodLotOf(panel.rows[bottom + 1]?.dataItem) === pKey) &&
        panel.getCellData(bottom + 1, currentCol, false) === val
      )
        bottom += 1;
      return top === bottom ? null : new CellRange(top, currentCol, bottom, currentCol);
    }
    return super.getMergedRange(panel, currentRow, currentCol);
  }
}

// 클립 아이콘 (DOE 첨부파일 'Y') — 의존성 없이 inline SVG
const SVG_NS = 'http://www.w3.org/2000/svg';
const CLIP_PATH =
  'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48';
const renderClip = (cell: HTMLElement) => {
  cell.textContent = '';
  cell.style.textAlign = 'center';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('class', styles.clipIcon);
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', CLIP_PATH);
  svg.appendChild(path);
  cell.appendChild(svg);
};

const renderLink = (cell: HTMLElement, label: string) => {
  cell.textContent = '';
  cell.style.cursor = 'pointer';
  cell.style.color = '#0058fa';
  const link = document.createElement('span');
  link.className = styles.linkCell;
  link.textContent = label;
  cell.appendChild(link);
};

interface Props {
  rows: DemandRow[];
  gridRef: Ref<FlexGridType<DemandRow>>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  staticColumns?: RawFlexGridColumnConfig[];
  /** 저장 버튼 권한 — 없으면 전 셀 조회 전용 */
  canEdit: boolean;
  /** Status 링크 클릭 (binding = 링크 컬럼, row = 그 행) */
  reStart: string;
  onStatusClick?: (binding: string, row: DemandRow) => void;
}

export const SampleDemandGrid = memo(function SampleDemandGrid({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  staticColumns,
  canEdit,
  reStart,
  onStatusClick,
}: Props) {
  // ⭐ 표시 컬럼만 그리드에 만든다 (visible/display 2 boolean — 상단 주석: 누적 키 병합 보호)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const [bindingRows, setBindingRows] = useState<{
    binding: string;
    top: number;
    bottom: number;
  } | null>(null);

  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;
  const onStatusClickRef = useRef(onStatusClick);
  onStatusClickRef.current = onStatusClick;
  // wijmo react 는 initialized 를 비동기로 부른다 — state 로 받아 등록 effect 를 그 뒤에 태운다 (SDM1020 동형)
  const [gridControl, setGridControl] = useState<FlexGridType<DemandRow> | null>(null);
  const handleGridInitialized = useCallback(
    (grid: FlexGridType) => {
      // DATE 원형(FPDate* 메타) 컬럼 값 필
      // 터 목록도 셀 표시와 같은 'YYYY.MM.DD'
      keepDateFilterDisplay(gridFilterRef?.current, binding =>
        toText(colMetaRef.current.get(binding)?.cellCtrlObjTpCd).startsWith('FPDate')
      );
      setGridControl(grid as FlexGridType<DemandRow>);
    },
    [gridFilterRef]
  );
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    if (g.alternatingRowStep !== 0) g.alternatingRowStep = 0; // 병합 그리드 — zebra 충돌 방지
    const detachMerge = keepMergeColumnsByMeta(g as FlexGridType, binding =>
      MERGE_SET.has(binding)
    );
    // 그리드 인스턴스당 1회 — 생성자가 grid 이벤트를 구독한다
    if (!(g.mergeManager instanceof DemandMergeManager)) {
      g.mergeManager = new DemandMergeManager(g as never);
    }

    // 편집 게이트 — 편집 컬럼 × 메타 INPUT_TP_CD × 저장 권한 × 행 권한 (색과 판정이 같은 함수)
    const isEditableCell = (binding: string, row: DemandRow | undefined): boolean =>
      canEditRef.current &&
      EDIT_SET.has(binding) &&
      isEditableInputTp(colMetaRef.current.get(binding)?.inputTpCd as string | undefined) &&
      isSampleAuthEditable(row?.[AUTH_BINDING]) &&
      toText(row?.[binding]).trim().toUpperCase() !== '-';

    const formatHandler = (_s: FlexGridType<DemandRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as DemandRow | undefined;
      const meta = colMetaRef.current.get(binding);
      if (!row || !meta) return;
      if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 <input> 보호
      e.cell.classList.toggle('wj-cell-editable', isEditableCell(binding, row));

      // ⭐ Status 링크 — 값이 있으면 밑줄 링크 (설계서 1.2.1)
      if (binding in STATUS_LINK_MENU) {
        const text = toText(row[binding]).trim();
        e.cell.style.cursor = '';
        if (text !== '') renderLink(e.cell, text);
        return;
      }
      // ⭐ DOE 첨부파일 'Y' = 클립 아이콘
      if (binding === DOE_BINDING) {
        if (toText(row[binding]).trim().toUpperCase() === DOE_ON) {
          renderClip(e.cell);
        } else {
          e.cell.textContent = '';
        }
        return;
      }
      // DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (toText(meta.cellCtrlObjTpCd).startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
        if (text) e.cell.title = text;
        else e.cell.removeAttribute('title');
      }
    };
    g.formatItem.addHandler(formatHandler);

    const beginningEditHandler = (
      s: FlexGridType<DemandRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      e.cancel = !isEditableCell(
        s.columns[e.col]?.binding ?? '',
        s.rows[e.row]?.dataItem as DemandRow | undefined
      );
    };
    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);

    // Status 링크 클릭 — 셀 hitTest 로 받는다 (span 은 pointer-events:none)
    const clickHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      if (!ht || ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      if (binding !== DOE_BINDING && !(binding in STATUS_LINK_MENU)) return;
      const row = g.rows[ht.row]?.dataItem as DemandRow | undefined;
      if (binding === DOE_BINDING) {
        if (!row || toText(row[binding]).trim().toUpperCase() !== DOE_ON) return;
        onStatusClickRef.current?.(binding, row);
      }
      if (binding in STATUS_LINK_MENU) {
        if (!row || toText(row[binding]).trim() === '') return;
        onStatusClickRef.current?.(binding, row);
      }
    };
    g.hostElement.addEventListener('click', clickHandler);

    // No. 코너 헤더 가운데 정렬 (SDM1020 승계)
    const cornerHandler = (_s: FlexGridType<DemandRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    const cellEditEndedHandler = (s: FlexGridType<DemandRow>, e: { row: number; col: number }) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as DemandRow | undefined;
      if (MGMT_SET.has(binding)) {
        // const item = g.rows?.dataItem;
        const selecteds = (g.selectedItems ?? []) as DemandRow[];
        selecteds.forEach(item => {
          //item.CRUD_TYPE = toText('M');
        });
        //console.log('선택된 행 데이터:', selecteds);
      }

      s.invalidate(true);
    };

    g.cellEditEnded.addHandler(cellEditEndedHandler as never);

    g.invalidate(true);

    return () => {
      try {
        detachMerge();
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(beginningEditHandler);
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.hostElement?.removeEventListener('click', clickHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns, reStart]);
  const [copyTarget, setCopyTarget] = useState<string>('');
  useEffect(() => {
    const g = gridControl;
    if (!g) return;
    const handleCopying = (sender: FlexGridType<DemandRow>, event: CellRangeEventArgs) => {
      const range = event.range;
      const rawText = sender.getClipString(range);
      //복사된 데이터
      setCopyTarget(rawText);
    };

    const startGateHandler = (
      sender: FlexGridType<DemandRow>,
      event: { cancel: boolean; row: number; col: number }
    ) => {
      const mergeManager = sender.mergeManager;
      const rng = mergeManager.getMergedRange(sender.cells, event.row, event.col);
      if (rng) {
        const r1 = rng ? Math.min(rng.row, rng.row2) : event.row;
        const r2 = rng ? Math.max(rng.row, rng.row2) : event.row;
        const copiedText = sender.getClipString();
        //붙여넣기가 시작됩니다.
        if (r1 === r2) return; // 단일 셀 — 전파할 것 없음
        if (copyTarget !== '') {
          for (let r = r1; r <= r2; r += 1) {
            g.setCellData(r, event.col, toText(copyTarget).trim().toUpperCase());
          }
        }
        g.invalidate();
      }
    };
    const endGateHandler = (
      sender: FlexGridType<DemandRow>,
      event: { cancel: boolean; row: number; col: number }
    ) => {
      //붙여넣기가 완려됩니다
    };
    g.copying.addHandler(handleCopying as never);
    g.pastingCell.addHandler(startGateHandler as never);
    g.pasted.addHandler(endGateHandler as never);
    return () => {
      try {
        g.copying.removeHandler(handleCopying as never);
        g.pastingCell?.removeHandler(startGateHandler as never);
        g.pasted?.removeHandler(endGateHandler as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, copyTarget]);

  // ⭐ 헤더 총 48px (3단 = 16px 씩 — SDM1020 동형)
  useEffect(() => {
    const g = gridControl;
    if (!g) return;
    const applyHeaderHeight = () => {
      const headerRows = g.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      const per = Math.round(48 / headerRows.length);
      if (
        Math.round(headerRows.defaultSize) === per &&
        Math.round(headerRows[0]?.height ?? 0) === per
      ) {
        return;
      }
      headerRows.defaultSize = per;
      for (let i = 0; i < headerRows.length; i++) headerRows[i].height = per;
    };
    g.updatedLayout.addHandler(applyHeaderHeight);
    applyHeaderHeight();
    return () => {
      try {
        g.updatedLayout?.removeHandler(applyHeaderHeight);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, reStart]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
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
      // 정렬 금지 — 관리번호/생산 Lot 병합 블록이 흩어진다. 필터(F4)는 행 단위라 무방
      allowSorting={false}
      // 세로 병합 (Cells) + 3단 헤더 병합 — 공용 CustomMergeManager 계열
      allowMerging={AllowMerging.All}
    />
  );
});
