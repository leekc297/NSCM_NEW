import type { FlexGrid as FlexGridType, FormatItemEventArgs, GridPanel } from '@mescius/wijmo.grid';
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
import { CustomMergeManager } from '@foundation/utils';

import { colorTypeColumnOf, TagLayer, type TagLayerHandle } from '../../../components/tag-layer';
import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { DataGrid, keepDateFilterDisplay, keepMergeColumnsByMeta } from '../../../lib/grid';
import {
  LEFT_MERGE_BINDINGS,
  MGMT_MERGE_BINDINGS,
  MGMT_MERGE_KEY,
  MGMT_PROD_LOT,
  TAG_ATTR,
  TAG_SOURCE,
} from '../sample-approval.constants';
import type { ApprovalRow } from '../sample-approval.types';

import styles from './SampleApprovalGrid.module.scss';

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

const MERGE_SET = new Set<string>([...LEFT_MERGE_BINDINGS, ...MGMT_MERGE_BINDINGS]);
const MGMT_SET = new Set<string>(MGMT_MERGE_BINDINGS);

const mgmtKeyOf = (item: unknown): string =>
  toText((item as Record<string, unknown> | undefined)?.[MGMT_MERGE_KEY]).trim();

const prodLotOf = (item: unknown): string =>
  toText((item as Record<string, unknown> | undefined)?.[MGMT_PROD_LOT]).trim();
/** 관리번호 병합 컬럼 = 같은 DPJT_MGMT_NO 연속 행 세로 병합. 그 외는 공용 누적 키 병합에 위임 */
class ApprovalMergeManager extends CustomMergeManager {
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
      const val = panel.getCellData(currentRow, currentCol, false);
      if (key === '') return null;
      let top = currentRow;
      while (
        top > 0 &&
        (mgmtKeyOf(panel.rows[top - 1]?.dataItem) === key ||
          prodLotOf(panel.rows[top - 1]?.dataItem) === pKey) &&
        panel.getCellData(top - 1, currentCol, false) === val
      )
        top -= 1;
      let bottom = currentRow;
      while (
        bottom < panel.rows.length - 1 &&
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
  rows: ApprovalRow[];
  gridRef: Ref<FlexGridType<ApprovalRow>>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  staticColumns?: RawFlexGridColumnConfig[];
  onStatusClick?: (row: ApprovalRow) => void;
}

export const SampleApprovalGrid = memo(function SampleDemandGrid({
  rows,
  gridRef,
  gridFilterRef,
  staticColumns,
  onStatusClick,
}: Props) {
  // ⭐ 표시 컬럼만 그리드에 만든다 (visible/display 2 boolean — 상단 주석: 누적 키 병합 보호)
  const tagLayerRef = useRef<TagLayerHandle>(null);

  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const onStatusClickRef = useRef(onStatusClick);
  onStatusClickRef.current = onStatusClick;
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  // wijmo react 는 initialized 를 비동기로 부른다 — state 로 받아 등록 effect 를 그 뒤에 태운다 (SDM1020 동형)
  const [gridControl, setGridControl] = useState<FlexGridType<ApprovalRow> | null>(null);
  const handleGridInitialized = useCallback(
    (grid: FlexGridType) => {
      // DATE 원형(FPDate* 메타) 컬럼 값 필
      // 터 목록도 셀 표시와 같은 'YYYY.MM.DD'
      keepDateFilterDisplay(gridFilterRef?.current, binding =>
        toText(colMetaRef.current.get(binding)?.cellCtrlObjTpCd).startsWith('FPDate')
      );
      setGridControl(grid as FlexGridType<ApprovalRow>);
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
    if (!(g.mergeManager instanceof ApprovalMergeManager)) {
      g.mergeManager = new ApprovalMergeManager(g as never);
    }

    const formatHandler = (_s: FlexGridType<ApprovalRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as ApprovalRow | undefined;
      const meta = colMetaRef.current.get(binding);
      if (!row || !meta) return;
      // DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (toText(meta.cellCtrlObjTpCd).startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
      // Wijmo가 셀 DOM을 재사용하므로 TAG가 아닌 셀 또는 편집 중인 셀에는 이전 Portal을 제거한다.
      if (meta.attribute1 === TAG_ATTR) {
        const src = TAG_SOURCE[binding];
        const text = toText(
          (src ? row[src.name] : undefined) ?? row[`${binding}_NAME`] ?? row[binding] ?? ''
        );
        const colorType = toText(
          (src ? row[src.color] : undefined) ?? row[colorTypeColumnOf(binding)] ?? ''
        );
        if (text !== '') {
          tagLayerRef.current?.apply(e.cell, text, colorType);
        } else {
          tagLayerRef.current?.clear(e.cell);
        }
        return;
      }
      if (binding === 'APPR_TITLE') {
        const text = toText(row[binding]).trim();
        e.cell.style.cursor = '';
        if (text !== '') renderLink(e.cell, text);
        return;
      }
    };

    // Status 링크 클릭 — 셀 hitTest 로 받는다 (span 은 pointer-events:none)
    const clickHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      if (!ht || ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      const binding = g.columns[ht.col]?.binding ?? '';
      if (binding === 'APPR_TITLE') {
        const row = g.rows[ht.row]?.dataItem as ApprovalRow | undefined;
        if (!row) return;
        onStatusClickRef.current?.(row);
      }
    };

    g.hostElement.addEventListener('click', clickHandler);

    g.formatItem.addHandler(formatHandler);

    // No. 코너 헤더 가운데 정렬 (SDM1020 승계)
    const cornerHandler = (_s: FlexGridType<ApprovalRow>, e: FormatItemEventArgs) => {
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
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <>
      <TagLayer ref={tagLayerRef} />
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        // 정렬 금지 — 관리번호/생산 Lot 병합 블록이 흩어진다. 필터(F4)는 행 단위라 무방
        allowSorting={false}
        // 세로 병합 (Cells) + 3단 헤더 병합 — 공용 CustomMergeManager 계열
        allowMerging={AllowMerging.All}
      />
    </>
  );
});
