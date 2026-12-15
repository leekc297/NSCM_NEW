import type { FlexGrid as FlexGridType, FormatItemEventArgs, GridPanel } from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager } from '@foundation/utils';
import { CustomDialog } from '@shared/components';

import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import {
  DataGrid,
  keepMergeColumnsByMeta,
  keepServerComboOrder,
  refreshLayoutOnHostResize,
} from '../../../lib/grid';
import { formatPercent, formatThousands } from '../../../lib/number';
import {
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
} from '../../confirm-qty/confirm-qty.constants';
import { isQtyRowEditable } from '../../confirm-qty/utils/confirm-qty.payload';
import { LBL } from '../sample-demand.constants';
import type { OldRow } from '../sample-demand.types';

import styles from './ConFirmQtyPopup.module.scss';

// ⭐ SDM2040 [2. 빌드 생산 총량 확정] 그리드 — 설계서 [GRID RIGHT] 시트. admin 메타 100% 주도 (SDM2030 ProdQtyGrid 승계).
//   - 세로 병합 = 구분(GUBUN) 연속 구간 (공용 CustomMergeManager)
//   - 가로 병합 = MERGE_YN='Y' 행(생산 배치수)의 요청수량 구간(고객샘플~합계)
//   - 구간 색 = ROW_COLOR 값이 있으면 단위~Loss 포함 생산량 구간 배경
//   - 구분 영역 고정 하늘색 #DDEBF7
//   - 편집 = 라인(LINE_ID 콤보 ProdPlantByLine — 메타 ATTRIBUTE2 'PLANT_ID:PLANT_ID' 로 법인 좁힘) / 생산일(PROD_DATE FPDate)
//     × 메타 INPUT_TP_CD × 확정 권한 × "요청 수량이 입력된 행"(설계서 1.1 — utils isOldRowEditable)
//   - 날짜 표시 = FPDate* 메타 컬럼을 'YYYY.MM.DD' 로 (편집 중 셀은 편집기 보호)

// 행 색 인라인 CSS 변수 (.rangeColor 가 읽는다)
const ROW_COLOR_VAR = '--qty-row-color';
const PERCENT_BINDINGS = new Set<string>(QTY_PERCENT_BINDINGS);
const THOUSANDS_BINDINGS = new Set<string>(QTY_REQ_BINDINGS);
const INT_BINDINGS = new Set<string>(QTY_INT_BINDINGS);
const MERGE_BINDINGS = new Set<string>(QTY_MERGE_BINDINGS);
const LINE_BINDINGS = new Set<string>(QTY_LINE_BINDINGS);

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
const hasGubun = (row: OldRow | undefined): boolean => {
  const gubun = toText(row?.[QTY_GUBUN_BINDING]).trim();
  return gubun !== '' && gubun !== QTY_GUBUN_EMPTY;
};
class QtyMergeManager extends CustomMergeManager {
  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    if (panel.cellType === CellType.Cell && panel.grid.allowMerging !== AllowMerging.None) {
      const item = panel.rows[currentRow]?.dataItem as OldRow | undefined;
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
  open: boolean;
  onClose: () => void;
  /** 조회 커서 — 팝업이 열릴 때 이 배열을 편집 초안으로 복사한다 */
  rows: OldRow[];
  canEdit?: boolean;
  staticColumns?: RawFlexGridColumnConfig[];
  dpjtBuildNo: string;
}

export const ConFirmQtyPopup = ({
  open,
  onClose,
  rows,
  canEdit,
  staticColumns,
  dpjtBuildNo,
}: Props) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGridType<OldRow>>(null);
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  const canEditRef = useRef(canEdit);
  canEditRef.current = false;

  const [gridControl, setGridControl] = useState<FlexGridType<OldRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    // 라인 콤보 후보를 서버 순서(DISPLAY_SEQ)대로 — 공용 dataMap 의 사전순 재정렬을 되돌린다 (lib/grid)
    keepServerComboOrder(grid, binding =>
      toText((colMetaRef.current.get(binding) as { attribute2?: unknown } | undefined)?.attribute2)
    );
    setGridControl(grid as FlexGridType<OldRow>);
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

    const formatHandler = (_s: FlexGridType<OldRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as OldRow | undefined;

      if (!row) return;
      // 구분 영역 고정 배경
      if (MERGE_BINDINGS.has(binding)) {
        e.cell.style.backgroundColor = backColor;
      }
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
      if (!isQtyRowEditable(row) && LINE_BINDINGS.has(binding)) {
        e.cell.classList.toggle(styles.lineCell, true);
      }
      if (!MERGE_BINDINGS.has(binding)) {
        e.cell.style.backgroundColor = color;
      }
    };
    g.formatItem.addHandler(formatHandler);

    const cornerHandler = (_s: FlexGridType<OldRow>, e: FormatItemEventArgs) => {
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
  }, [gridControl, visibleColumns, backColor]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <CustomDialog
      open={open}
      size={1100}
      height={620}
      disableScale
      type='modal'
      position='basic'
      handleClose={onClose}
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{`${t(LBL.QTY_TITLE, '_빌드 생산 총량')}`}</h2>
          <div className={styles.buildNo}>
            <span className={styles.buildNoLabel}>{`${t(LBL.BUILD_NO, '_빌드 No.')}`}</span>
            <span className={styles.buildNoValue}>{dpjtBuildNo}</span>
          </div>
        </div>
      }
      customContentArea={
        <div>
          <DataGrid
            key={visibleColumns.map(c => c.colNm).join(',')}
            className={styles.grid}
            gridRef={gridRef as never}
            initialized={handleGridInitialized}
            staticColumns={visibleColumns}
            itemsSource={rows as unknown as WijmoRowItem[]}
            autoGenerateColumns={false}
            allowSorting={false}
            allowMerging={AllowMerging.All}
            headersVisibility={HeadersVisibility.Column}
          />
        </div>
      }
    />
  );
};
