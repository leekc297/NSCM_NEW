import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';
import { DataGrid, refreshLayoutOnHostResize } from '../../lib/grid';
import { formatThousands } from '../../lib/number';

// ⭐ SDM 샘플 품의 공용 조회 전용 그리드 — admin 메타 100% 주도, 편집 진입 차단.
//   [결재의뢰] 결재자/통보자 정보(SDM2050·SDM2060 'Approval User List') / SDM2060 [5. 샘플 규격 정보]('Sample Spec.').
//   FPDate* 메타 컬럼 = 'YYYY.MM.DD', FPNumber = 천단위 콤마 (커서 DATE 원형은 ISO 직렬화로 온다).

interface Props<T> {
  rows: T[];
  staticColumns?: RawFlexGridColumnConfig[];
  className?: string;
}

export const ReadonlyMetaGrid = <T extends Record<string, unknown>>({
  rows,
  staticColumns,
  className,
}: Props<T>) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  const [gridControl, setGridControl] = useState<FlexGridType<T> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<T>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;
    const cancelEdit = (_s: FlexGridType<T>, e: { cancel: boolean }) => {
      e.cancel = true;
    };
    g.beginningEdit.addHandler(cancelEdit);
    g.pastingCell.addHandler(cancelEdit as never);
    const formatHandler = (_s: FlexGridType<T>, e: FormatItemEventArgs) => {
      if (e.panel.cellType === CellType.TopLeft) {
        e.cell.style.textAlign = 'center';
        return;
      }
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      const row = g.rows[e.row]?.dataItem as T | undefined;
      if (!meta || !row) return;
      const ctrlType = toText(meta.cellCtrlObjTpCd);
      if (ctrlType.startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      } else if (ctrlType === 'FPNumber') {
        const text = formatThousands(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
    };
    g.formatItem.addHandler(formatHandler);
    g.invalidate(true);
    return () => {
      try {
        g.beginningEdit?.removeHandler(cancelEdit);
        g.pastingCell?.removeHandler(cancelEdit as never);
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
      className={className}
      initialized={handleGridInitialized}
      staticColumns={visibleColumns}
      itemsSource={rows as unknown as WijmoRowItem[]}
      autoGenerateColumns={false}
      allowSorting={false}
      isReadOnly
      excludeFromDirtyCheck
      headersVisibility={HeadersVisibility.Column}
    />
  );
};
