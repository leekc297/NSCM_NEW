import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';
import { DataGrid, refreshLayoutOnHostResize } from '../../lib/grid';
import { colorTypeColumnOf, TagLayer, type TagLayerHandle } from '../tag-layer';

import styles from './ApprovalListGrid.module.scss';
import {
  APR_LIST_KEY_BINDING,
  APR_LIST_LINK_BINDING,
  TAG_ATTR,
  TAG_SOURCE,
} from './sampleApproval.constants';
import type { AprListRow } from './sampleApproval.types';

// ⭐ SDM 샘플 품의 공용 [1. 요청/제작품의 목록] 그리드 (SDM2050 / SDM2060) — 설계서 [품의대상 GRID] 시트 상단. admin 메타('Approval List') 100% 주도.
//   - 제목(APR_TIT_NM) = Link — 클릭하면 그 품의(APR_ID)의 [2.~4.] 를 조회한다 (설계서 1.1.1). 클릭은 hostElement click + hitTest
//     (셀 안 span 은 pointer-events:none — 첫 클릭 유실 방지, lib/grid useCellButtonPress 주석)
//   - 상태 = TAG 셀 (메타 ATTRIBUTE1='TAG', 표시 = TAG_SOURCE NAME 컬럼 / 색 = COLOR 컬럼 — SDM1010 관례, 공용 TagLayer)
//   - 요청일 등 FPDate* 메타 컬럼은 'YYYY.MM.DD' 로 표시
//   - 선택된 품의 행 강조 (.selectedRow)
//   조회 전용 — 편집 진입 차단.

interface Props {
  rows: AprListRow[];
  staticColumns?: RawFlexGridColumnConfig[];
  /** 현재 조회 중인 품의 Key ('' 신규 / null 미선택) — 행 강조 */
  selectedAprId: string | null;
  linkAprId?: string | null;
  onSelectApproval: (row: AprListRow) => void;
}

export const ApprovalListGrid = ({
  rows,
  staticColumns,
  selectedAprId,
  onSelectApproval,
}: Props) => {
  const tagLayerRef = useRef<TagLayerHandle>(null);
  // ⭐ 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  // 페이지 콜백/선택값은 ref 미러 — effect 의존에서 빼 클릭→setState 리렌더마다 핸들러 재등록·invalidate 를 막는다
  const onSelectRef = useRef(onSelectApproval);
  onSelectRef.current = onSelectApproval;
  const selectedRef = useRef(selectedAprId);
  selectedRef.current = selectedAprId;

  // ⭐ initialized 를 state 로 받아 등록 effect 를 그 뒤에 태운다 (gridRef.current 직접 참조는 조용히 bail 한다)
  const [gridControl, setGridControl] = useState<FlexGridType<AprListRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<AprListRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  // 선택 품의가 바뀌면 강조만 다시 그린다 (핸들러 재등록 없음)
  useEffect(() => {
    gridControl?.invalidate(false);
  }, [gridControl, selectedAprId]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    const formatHandler = (_s: FlexGridType<AprListRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as AprListRow | undefined;
      const meta = colMetaRef.current.get(binding);
      if (!row || !meta) return;
      const isEditing = g.editRange?.contains(e.row, e.col) ?? false;
      const isTagColumn = meta.attribute1 === TAG_ATTR;
      // 선택 품의 행 강조
      const selected =
        selectedRef.current !== null &&
        toText(row[APR_LIST_KEY_BINDING]).trim() === selectedRef.current;
      e.cell.classList.toggle(styles.selectedRow, selected);
      // ⚠ 여기서 onSelectApproval 을 부르지 않는다 — formatItem 은 다시 그릴 때마다 돌아 품의를 반복해 열고
      //   수정 pending confirm 이 엉뚱하게 뜬다 (2026-12-02). 클릭 아닌 선택(품의 ID 인계 등)은 페이지가 1회 연다
      if (!isTagColumn || isEditing)
        // Wijmo 가 셀 DOM 을 재사용하므로 TAG 가 아닌 셀 또는 편집 중인 셀에는 이전 Portal 을 제거한다.
        tagLayerRef.current?.clear(e.cell);
      if (isTagColumn && !isEditing) {
        const src = TAG_SOURCE[binding];
        const text = toText(
          (src ? row[src.name] : undefined) ?? row[`${binding}_NAME`] ?? row[binding] ?? ''
        );
        const colorType =
          (src ? row[src.color] : undefined) ?? row[colorTypeColumnOf(binding)] ?? '';
        if (text) tagLayerRef.current?.apply(e.cell, text, colorType);
        else tagLayerRef.current?.clear(e.cell);
        return;
      }
      if (isEditing) return; // 편집기 <input> 보호

      // 제목 = Link (클릭은 셀이 받는다 — span 은 pointer-events:none)
      if (binding === APR_LIST_LINK_BINDING) {
        const label = toText(row[binding]);
        const link = document.createElement('span');
        link.className = styles.linkCell;
        link.textContent = label;
        e.cell.replaceChildren(link);
        return;
      }
      // DATE 원형(ISO 직렬화) 커서 컬럼 표시 — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (toText(meta.cellCtrlObjTpCd).startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
    };
    g.formatItem.addHandler(formatHandler);

    // 조회 전용 — 편집 진입 자체를 막는다
    const cancelEdit = (_s: FlexGridType<AprListRow>, e: { cancel: boolean }) => {
      e.cancel = true;
    };
    g.beginningEdit.addHandler(cancelEdit);
    g.pastingCell.addHandler(cancelEdit as never);

    const cornerHandler = (_s: FlexGridType<AprListRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    // 제목 클릭 = 해당 품의 조회 (설계서 1.1.1)
    const clickHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      if (ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      if (g.columns[ht.col]?.binding !== APR_LIST_LINK_BINDING) return;
      const row = g.rows[ht.row]?.dataItem as AprListRow | undefined;
      if (row) onSelectRef.current(row);
    };
    g.hostElement.addEventListener('click', clickHandler);

    g.invalidate(true);

    return () => {
      try {
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(cancelEdit);
        g.pastingCell?.removeHandler(cancelEdit as never);
        g.hostElement?.removeEventListener('click', clickHandler);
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
        selectionMode='None'
        initialized={handleGridInitialized}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={false}
        isReadOnly
        headersVisibility={HeadersVisibility.Column}
      />
    </>
  );
};
