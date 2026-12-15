import type { FlexGrid as FlexGridType, FormatItemEventArgs, GridPanel } from '@mescius/wijmo.grid';
import { CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager } from '@foundation/utils';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';
import { DataGrid, refreshLayoutOnHostResize } from '../../lib/grid';
import { formatThousands } from '../../lib/number';

import styles from './ApprovalTargetGrid.module.scss';
import {
  FLAG_ON,
  TARGET_APPROVAL_BINDING,
  TARGET_CHECK_BINDING,
  TARGET_KEY_BINDING,
} from './sampleApproval.constants';
import { isTargetCheckable } from './sampleApproval.payload';
import type { TargetRow } from './sampleApproval.types';

// ⭐ SDM 샘플 품의 공용 [2. 품의대상] 그리드 (SDM2050 / SDM2060) — 설계서 [품의대상 GRID] 시트 중단. admin 메타('Approval Target') 100% 주도.
//   - 편집 = 맨 첫번째 체크 컬럼(CNSN_REQ_CHO_YN)만 (설계서 2.1.1). 체크 상태는 페이지가 Set 으로 갖고(결재의뢰 작성 IN),
//     셀 클릭이 토글한다 — 편집기 경유 금지 (공용 FPCheckBox 는 boolean 컬럼이라 'Y'/'N' 문자열과 어긋난다. SDM2040 좌측 처방과 동일).
//   - 그 컬럼의 헤더도 체크박스 = 전체 선택/해제 (2026-09-22 사용자 요청. 전부 체크면 checked, 클릭 = 반대로 일괄)
//   - 품의여부(APPROVAL_YN) = 조회 전용 체크 표시
//   - 요청수량(FPNumber) 천단위 콤마 / FPDate* 'YYYY.MM.DD'
//   나머지 셀은 편집 진입 차단.

// 체크 컬럼 헤더는 메타 라벨이 비어 있어 공용 CustomMergeManager 가 세로 병합하지 않는다(빈 값 병합 금지)
//   → 2단 헤더 행마다 칸이 갈라져 전체 선택 체크박스가 두 개 그려졌다. 이 컬럼 헤더만 전 행을 한 칸으로 묶는다.
class TargetMergeManager extends CustomMergeManager {
  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    const lastRow = panel.rows.length - 1;
    if (
      panel.cellType === CellType.ColumnHeader &&
      lastRow > 0 &&
      currentRow >= 0 &&
      currentRow <= lastRow &&
      panel.columns[currentCol]?.binding === TARGET_CHECK_BINDING
    ) {
      return new CellRange(0, currentCol, lastRow, currentCol);
    }
    return super.getMergedRange(panel, currentRow, currentCol);
  }
}

interface Props {
  rows: TargetRow[];
  staticColumns?: RawFlexGridColumnConfig[];
  /** 체크된 관리 No. 집합 (페이지 상태) */
  checked: ReadonlySet<string>;
  onToggle: (mgmtNo: string) => void;
  /** 헤더 체크박스 — true 전체 선택 / false 전체 해제 */
  onToggleAll: (checkAll: boolean) => void;
  /** 편집 권한 — 없으면 체크 잠금 */
  canEdit: boolean;
}

export const ApprovalTargetGrid = ({
  rows,
  staticColumns,
  checked,
  onToggle,
  onToggleAll,
  canEdit,
}: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  // ref 미러 — 체크 Set/권한/콜백은 렌더마다 바뀌어도 핸들러를 재등록하지 않는다
  const checkedRef = useRef(checked);
  checkedRef.current = checked;
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;
  const onToggleAllRef = useRef(onToggleAll);
  onToggleAllRef.current = onToggleAll;

  const [gridControl, setGridControl] = useState<FlexGridType<TargetRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<TargetRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  // 체크 집합/권한이 바뀌면 체크박스만 다시 그린다
  useEffect(() => {
    gridControl?.invalidate(false);
  }, [gridControl, checked, canEdit]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    // 그리드 인스턴스당 1회 — 생성자가 grid 이벤트를 구독한다
    if (!(g.mergeManager instanceof TargetMergeManager)) {
      g.mergeManager = new TargetMergeManager(g as never);
    }

    const renderCheckbox = (cell: HTMLElement, isChecked: boolean, enabled: boolean) => {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = styles.checkbox;
      checkbox.checked = isChecked;
      checkbox.disabled = !enabled;
      checkbox.tabIndex = -1;
      cell.classList.add(styles.checkboxCell); // flex 중앙 — 기본 셀은 baseline 이라 체크박스가 아래로 처진다
      cell.replaceChildren(checkbox);
    };

    /** 체크 가능(CHECKED_AVAIL_YN ≠ 'N') 관리 No. */
    const checkableKeys = (): string[] =>
      g.rows
        .map(row => row.dataItem as TargetRow | undefined)
        .filter(isTargetCheckable)
        .map(item => toText(item?.[TARGET_KEY_BINDING]).trim())
        .filter(key => key !== '');

    /** 체크 가능 행 전부 체크 여부 (0건 = false) */
    const allChecked = (): boolean => {
      const keys = checkableKeys();
      return keys.length > 0 && keys.every(key => checkedRef.current.has(key));
    };

    const formatHandler = (_s: FlexGridType<TargetRow>, e: FormatItemEventArgs) => {
      // 헤더 체크박스 — 전체 선택/해제 (클릭은 hostElement click 이 받는다)
      if (e.panel === g.columnHeaders) {
        if (g.columns[e.col]?.binding !== TARGET_CHECK_BINDING) return;
        renderCheckbox(e.cell, allChecked(), canEditRef.current && checkableKeys().length > 0);
        return;
      }
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as TargetRow | undefined;
      const meta = colMetaRef.current.get(binding);
      if (!row || !meta) return;
      if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 보호

      if (binding === TARGET_CHECK_BINDING) {
        const key = toText(row[TARGET_KEY_BINDING]).trim();
        const enabled = canEditRef.current && isTargetCheckable(row);
        renderCheckbox(e.cell, checkedRef.current.has(key), enabled);
        e.cell.classList.toggle('wj-cell-editable', enabled);
        return;
      }
      if (binding === TARGET_APPROVAL_BINDING) {
        renderCheckbox(e.cell, toText(row[binding]).trim().toUpperCase() === FLAG_ON, false);
        return;
      }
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

    // 편집기 경유 금지 — 체크는 클릭 토글, 나머지는 조회 전용
    const cancelEdit = (_s: FlexGridType<TargetRow>, e: { cancel: boolean }) => {
      e.cancel = true;
    };
    g.beginningEdit.addHandler(cancelEdit);
    g.pastingCell.addHandler(cancelEdit as never);

    const cornerHandler = (_s: FlexGridType<TargetRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    // 체크 셀 클릭 = 토글 / 헤더 클릭 = 전체 선택·해제 (체크박스 자체는 pointer-events:none — 셀 하나로 이벤트를 모은다)
    const clickHandler = (ev: MouseEvent) => {
      if (!canEditRef.current) return;
      const ht = g.hitTest(ev);
      if (ht.col < 0 || g.columns[ht.col]?.binding !== TARGET_CHECK_BINDING) return;
      if (ht.panel === g.columnHeaders) {
        if (checkableKeys().length > 0) onToggleAllRef.current(!allChecked());
        return;
      }
      if (ht.panel !== g.cells || ht.row < 0) return;
      const row = g.rows[ht.row]?.dataItem as TargetRow | undefined;
      if (!isTargetCheckable(row)) return;
      const key = toText(row?.[TARGET_KEY_BINDING]).trim();
      if (key) onToggleRef.current(key);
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
      headersVisibility={HeadersVisibility.Column}
    />
  );
};
