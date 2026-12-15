import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { DataGrid, refreshLayoutOnHostResize } from '../../../lib/grid';
import type { ShipTargetRow } from '../sample-ship-approval.types';

import styles from './ShipInfoGrid.module.scss';

// ⭐ SDM3010 [3. 샘플 요청정보] 하단 그리드 — 출하품의_20261027.xlsx [변경] 시트. admin 메타('Sample Ship.') 100% 주도.
//   행 = [2.] 에서 체크한 관리 No. (페이지가 걸러 준다 — 결재의뢰 작성 SP IN 의 행 순서와 같다).
//   편집 = 메타 INPUT_TP_CD 'O' 컬럼만 (공용 DataGrid 규칙): 수량(FPNumber) / 포장방법·운송방법·유/무상(셀 콤보) /
//     출하처 목적지·수신인·비고(직접 입력) / 출하일정 ETD·ETA(FPDate). 2단 헤더 '출하처'·'출하일정' = 메타 SMALL_CLASS_LABEL_NAME.
//   ⭐ 행 객체 = 페이지의 편집 사본(toShipRows) — wijmo 편집이 사본을 직접 고친다. itemsSource 는 체크가 바뀔 때만 새 배열
//     (같은 객체)이라 편집값이 유지되고, 결재의뢰 작성 시 페이지가 사본을 읽어 '^' 리스트로 보낸다 (SDM2060 SampleProdGrid 와 같은 구조).
//   편집 권한 없음(canEdit false) = 그리드 읽기전용.

interface Props {
  rows: ShipTargetRow[];
  staticColumns?: RawFlexGridColumnConfig[];
  /** 편집 권한 × 작성중 품의 — 없으면 읽기전용 */
  canEdit: boolean;
}

export const ShipInfoGrid = ({ rows, staticColumns, canEdit }: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  const [gridControl, setGridControl] = useState<FlexGridType<ShipTargetRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<ShipTargetRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    const formatHandler = (_s: FlexGridType<ShipTargetRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType === CellType.TopLeft) {
        e.cell.style.textAlign = 'center';
        return;
      }
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      const row = g.rows[e.row]?.dataItem as ShipTargetRow | undefined;
      if (!meta || !row) return;
      if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 <input> 보호
      // DATE 원형(ISO 직렬화) / 편집기 Date — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (toText(meta.cellCtrlObjTpCd).startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
    };
    g.formatItem.addHandler(formatHandler);
    g.invalidate(true);

    return () => {
      try {
        g.formatItem?.removeHandler(formatHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns]);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <DataGrid
      key={visibleColumns.map(c => c.colNm).join(',')}
      className={styles.grid}
      initialized={handleGridInitialized}
      staticColumns={visibleColumns}
      itemsSource={rows as unknown as WijmoRowItem[]}
      autoGenerateColumns={false}
      allowSorting={false}
      isReadOnly={!canEdit}
      headersVisibility={HeadersVisibility.Column}
    />
  );
};
