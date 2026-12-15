import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';

import { TARGET_KEY_BINDING } from '../../../components/sample-approval/sampleApproval.constants';
import { type PopupUserRow, UserSearchPopup } from '../../../components/user-search-popup';
import { toText } from '../../../lib/call-proc';
import { toDisplayDate } from '../../../lib/date';
import { DataGrid, refreshLayoutOnHostResize } from '../../../lib/grid';
import {
  PROD_PIC_DEPT_ID_BINDING,
  PROD_PIC_DEPT_NAME_BINDING,
  PROD_PIC_ID_BINDING,
  PROD_PIC_NAME_BINDING,
} from '../sample-prod-approval.constants';
import type { ProdTargetRow } from '../sample-prod-approval.types';

import styles from './SampleProdGrid.module.scss';

// ⭐ SDM2060 [4. 샘플 제작 정보] 상단 그리드 — 설계서 [품의대상 GRID] R29~R33. admin 메타('Sample Prod.') 100% 주도.
//   행 = [2.] 에서 체크한 관리 No. (페이지가 걸러 준다 — 결재의뢰 작성 SP IN 의 행 순서와 같다).
//   편집 = 메타 INPUT_TP_CD 'O' 컬럼만 (공용 DataGrid 규칙): 고객 평가 예정 항목(직접 입력) / 처리 유형(셀 콤보 SampleProcessType) /
//     처리 예정일(FPDate) / 관리자 담당자(FPModal — 셀 클릭 = 공용 UserSearchPopup, 고르면 담당자 ID·이름·부서를 함께 바꾼다).
//   ⭐ 행 객체 = 페이지의 편집 사본(toProdRows) — wijmo 편집·팝업 선택이 사본을 직접 고친다. itemsSource 는 체크가 바뀔 때만 새 배열
//     (같은 객체)이라 편집값이 유지되고, 결재의뢰 작성 시 페이지가 사본을 읽어 ',' 리스트로 보낸다.
//   편집 권한 없음(canEdit false) = 그리드 읽기전용 + 팝업 아이콘 끔 (공용 formatEditableColumns 는 아이콘을 isReadOnly 와 무관하게 켠다).
//   선택 행이 바뀌면 onFocusRow(관리 No.) — 페이지가 하단 공정표를 그 행 기준으로 그린다.

interface Props {
  rows: ProdTargetRow[];
  staticColumns?: RawFlexGridColumnConfig[];
  /** 편집 권한 × 작성중 품의 — 없으면 읽기전용 */
  canEdit: boolean;
  onFocusRow: (mgmtNo: string) => void;
}

export const SampleProdGrid = ({ rows, staticColumns, canEdit, onFocusRow }: Props) => {
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));

  // ref 미러 — 권한/콜백은 렌더마다 바뀌어도 핸들러를 재등록하지 않는다
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;
  const onFocusRowRef = useRef(onFocusRow);
  onFocusRowRef.current = onFocusRow;

  const editTrackerRef = useRef<EditTracker>();
  const [gridControl, setGridControl] = useState<FlexGridType<ProdTargetRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<ProdTargetRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  // 권한이 바뀌면 팝업 아이콘만 다시 그린다
  useEffect(() => {
    gridControl?.invalidate(false);
  }, [gridControl, canEdit]);

  // 담당자 팝업 대상 행 (null = 닫힘)
  const [picRow, setPicRow] = useState<ProdTargetRow | null>(null);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    // 공용 formatEditableColumns 뒤에 등록 — 이 핸들러가 클래스 최종 판정
    const formatHandler = (_s: FlexGridType<ProdTargetRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType === CellType.TopLeft) {
        e.cell.style.textAlign = 'center';
        return;
      }
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      const row = g.rows[e.row]?.dataItem as ProdTargetRow | undefined;
      if (!meta || !row) return;
      if (binding === PROD_PIC_NAME_BINDING) {
        e.cell.classList.toggle('wj-cell-popup', canEditRef.current);
        return;
      }
      if (g.editRange?.contains(e.row, e.col) ?? false) return; // 편집기 <input> 보호
      // DATE 원형(ISO 직렬화) / 편집기 Date — 'YYYY.MM.DD' (FPDate* 메타 — 하드코딩 목록 금지)
      if (toText(meta.cellCtrlObjTpCd).startsWith('FPDate')) {
        const text = toDisplayDate(row[binding]);
        if (e.cell.textContent !== text) e.cell.textContent = text;
      }
    };
    g.formatItem.addHandler(formatHandler);

    // 관리자 담당자 셀 클릭 = 사용자 검색 팝업 (FPModal 셀은 공용 beginningEdit 가 편집을 막는다)
    const clickHandler = (ev: MouseEvent) => {
      if (!canEditRef.current) return;
      const ht = g.hitTest(ev);
      if (ht.panel !== g.cells || ht.row < 0 || ht.col < 0) return;
      if (g.columns[ht.col]?.binding !== PROD_PIC_NAME_BINDING) return;
      const row = g.rows[ht.row]?.dataItem as ProdTargetRow | undefined;
      if (row) setPicRow(row);
    };
    g.hostElement.addEventListener('click', clickHandler);

    // 선택 행 → 하단 공정표 기준 관리 No.
    const selectionHandler = () => {
      const row = g.rows[g.selection.row]?.dataItem as ProdTargetRow | undefined;
      if (row) onFocusRowRef.current(toText(row[TARGET_KEY_BINDING]).trim());
    };
    g.selectionChanged.addHandler(selectionHandler);

    g.invalidate(true);

    return () => {
      try {
        g.formatItem?.removeHandler(formatHandler);
        g.selectionChanged?.removeHandler(selectionHandler);
        g.hostElement?.removeEventListener('click', clickHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns]);

  // 담당자 선택 — ID·이름·부서를 함께 바꾼다. programmatic 변경은 cellEditEnded 를 안 타므로 EditTracker 에 직접 기록
  //   (production-request PIC 담당자와 같은 처방). 저장값은 ID(PRD_PIC_USER_ID), 셀은 이름 컬럼을 보여준다.
  const handlePicSelect = useCallback(
    (user: PopupUserRow) => {
      const row = picRow;
      if (!row) return;
      const record = row as Record<string, unknown>;
      const originalId = toText(record[PROD_PIC_ID_BINDING]);
      const nextId = toText(user.USER_ID);
      editTrackerRef.current?.storeChange(row as never, PROD_PIC_ID_BINDING, originalId, nextId);
      record[PROD_PIC_ID_BINDING] = nextId;
      record[PROD_PIC_NAME_BINDING] = toText(user.USER_NAME);
      record[PROD_PIC_DEPT_ID_BINDING] = toText(user.DEPT_ID);
      record[PROD_PIC_DEPT_NAME_BINDING] = toText(user.DEPT_NAME);
      gridControl?.invalidate();
    },
    [picRow, gridControl]
  );
  const handlePicClose = useCallback(() => setPicRow(null), []);

  // ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 (SDM2020 실측 — 0 컬럼 선생성 시 폐기 race)
  if (visibleColumns.length === 0) return null;

  return (
    <>
      <DataGrid
        key={visibleColumns.map(c => c.colNm).join(',')}
        className={styles.grid}
        initialized={handleGridInitialized}
        editTrackerRef={editTrackerRef as never}
        staticColumns={visibleColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        allowSorting={false}
        isReadOnly={!canEdit}
        headersVisibility={HeadersVisibility.Column}
      />
      <UserSearchPopup
        open={!!picRow}
        serchDeptId={toText(picRow?.[PROD_PIC_DEPT_ID_BINDING])}
        onClose={handlePicClose}
        onSelect={handlePicSelect}
      />
    </>
  );
};
