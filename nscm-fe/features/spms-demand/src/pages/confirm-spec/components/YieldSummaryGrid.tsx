import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { HeadersVisibility } from '@mescius/wijmo.grid';
import { type CSSProperties, useCallback, useEffect, useMemo, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../../lib/call-proc';
import { DataGrid, refreshLayoutOnHostResize } from '../../../lib/grid';
import { YLD_BAR_BINDINGS, YLD_CAT_BINDING } from '../confirm-spec.constants';
import type { YldRow } from '../confirm-spec.types';

import styles from './YieldSummaryGrid.module.scss';

// ⭐ SDM2030 예상수율 그리드 — [3.] 생산량 그리드 아래 (2026-12-01 사용자 요청, 원천 = spec 시트 O_CURSOR_YLD).
//   admin 메타 'Expected Yield' 시트 100% 주도 (sdm2030/sql/07 — 라벨·폭·정렬·2단 헤더 '예상수율').
//   - 구분(YIELD_CAT) 셀 배경 = 컬럼 헤더색 (foundation $wj-hdr-bkg)
//   - Loss 포함/미포함 = SP 가 ×100 한 백분율 → '91.06%' + 값만큼 셀 배경 진행률 막대 (0~100 클램프)
//   조회 전용 (메타 INPUT_TP_CD 'S').

// 높이는 내용만큼 — 스크롤은 바깥 ConfirmSpec .scroll 1개 (ProdQtyGrid 와 같은 규약)
const GRID_STYLE: CSSProperties = { height: 'auto', flex: 'none', minHeight: 0 };
const BAR_BINDINGS = new Set<string>(YLD_BAR_BINDINGS);

/** 셀 값 → 백분율 숫자 (숫자로 읽히지 않으면 null) */
const toPercent = (value: unknown): number | null => {
  const text = toText(value).trim().replace(/,/g, '');
  if (text === '') return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
};

interface Props {
  rows: YldRow[];
  staticColumns?: RawFlexGridColumnConfig[];
}

export const YieldSummaryGrid = ({ rows, staticColumns }: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const [gridControl, setGridControl] = useState<FlexGridType<YldRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<YldRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;

    const formatHandler = (_s: FlexGridType<YldRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as YldRow | undefined;

      e.cell.classList.toggle(styles.catCell, binding === YLD_CAT_BINDING);

      if (!BAR_BINDINGS.has(binding) || !row) return;
      const percent = toPercent(row[binding]);
      if (percent === null) return;
      // 셀 재활용 대비 — 매번 내용을 새로 그린다 (막대 + 값 글자)
      const width = Math.min(Math.max(percent, 0), 100);
      e.cell.textContent = '';
      if (width > 0) {
        const bar = document.createElement('span');
        bar.className = styles.bar;
        bar.style.width = `calc((100% - 4px) * ${width / 100})`;
        e.cell.appendChild(bar);
      }
      const text = document.createElement('span');
      text.className = styles.barText;
      text.textContent = `${percent.toFixed(2)}%`;
      e.cell.appendChild(text);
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

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (ProdQtyGrid 와 같은 가드)
  if (visibleColumns.length === 0) return null;

  return (
    <div className={styles.wrap}>
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        style={GRID_STYLE}
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={false}
        isReadOnly
        headersVisibility={HeadersVisibility.Column}
      />
    </div>
  );
};
