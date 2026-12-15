import type { FlexGrid, FormatItemEventArgs } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import {
  memo,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';
import { Button } from '@shared/lges';

import { ACTION_ATTR, FILE_BINDING, LBL } from '../sample-prod-plan.constants';
import type { MainRow } from '../sample-prod-plan.types';

import styles from './SampleProdPlanGrid.module.scss';

interface Props {
  rows: MainRow[];
  gridRef: MutableRefObject<FlexGrid<MainRow> | undefined>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef: MutableRefObject<EditTracker<MainRow> | undefined>;
  staticColumns: RawFlexGridColumnConfig[];
  /** 조회 전용 행(남이 등록한 행) 판정 — 편집·붙여넣기·파일등록 차단 */
  isLockedRow: (row: MainRow) => boolean;
  /** 첨부파일 셀 클릭 — 저장된 파일 다운로드 (판단은 페이지) */
  onFileCellClick: (row: MainRow) => void;
  /** 파일등록 버튼 — 없으면(권한 없음) 버튼을 그리지 않는다 */
  onFileRegister?: (row: MainRow) => void;
}

// portal 컨테이너 키 — 저장된 행은 BOARD_ID, 신규행은 행 객체별 임시 키
const tempKeys = new WeakMap<MainRow, string>();
let tempSeq = 0;
const rowKey = (row: MainRow): string => {
  if (row.BOARD_ID) return row.BOARD_ID;
  let key = tempKeys.get(row);
  if (!key) {
    key = `new-${++tempSeq}`;
    tempKeys.set(row, key);
  }
  return key;
};

// 화면이 그리는 셀은 둘뿐 — 파일등록 버튼(ACTION 메타 컬럼)과 첨부파일 다운로드 링크.
//   나머지 편집 판정·색은 공용 DataGrid 가 admin 메타(INPUT_TP_CD)로 처리한다.
export const SampleProdPlanGrid = memo(function SampleProdPlanGrid({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  staticColumns,
  isLockedRow,
  onFileCellClick,
  onFileRegister,
}: Props) {
  const { t } = useTranslation();

  // initialized 뒤에 핸들러를 걸어야 공용 formatItem 보다 나중에 돈다
  const [grid, setGrid] = useState<FlexGrid<MainRow> | null>(null);
  const handleInitialized = useCallback((g: FlexGrid) => setGrid(g as FlexGrid<MainRow>), []);

  const actionBindings = useMemo(
    () => new Set(staticColumns.filter(c => c.attribute1 === ACTION_ATTR).map(c => c.colNm)),
    [staticColumns]
  );

  // 파일등록 버튼 portal 컨테이너 — 행 키별 1개 (SDM1010 ProjectGrid 등록요청/요청취소와 같은 방식)
  const portalsRef = useRef(new Map<string, HTMLDivElement>());
  const [, setPortalTick] = useState(0);
  // onClick 대신 pointerup 실행 — 셀 선택 refresh 가 셀 자식을 갈아끼워 첫 클릭이 유실되는 문제
  //   (spms-demand lib/grid useCellButtonPress 와 같은 처방. 누른 버튼과 뗀 버튼이 같을 때만)
  const pressedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!grid) return;
    const rowAt = (row: number) => grid.rows[row]?.dataItem as MainRow | undefined;

    const formatHandler = (_s: FlexGrid, e: FormatItemEventArgs) => {
      if (e.panel !== grid.cells) return;
      const binding = grid.columns[e.col]?.binding ?? '';
      const item = rowAt(e.row);
      if (!item) return;
      e.cell.classList.toggle(styles.fileLink, binding === FILE_BINDING && !!item.ATCH_FILE_ID);
      // 조회 전용 행 — 공용 formatItem 이 붙인 편집색을 걷어낸다 (EDIT_FLAG='N' 은 전 행 잠김 시
      //   공용 addRow 가드가 행 추가까지 막아 쓰지 않는다)
      if (isLockedRow(item)) e.cell.classList.remove('wj-cell-editable');
      if (!actionBindings.has(binding)) return;

      const key = rowKey(item);
      const existing = portalsRef.current.get(key);
      if (existing) {
        if (e.cell.firstElementChild !== existing) e.cell.replaceChildren(existing);
        return;
      }
      const container = document.createElement('div');
      container.className = styles.actionCell;
      e.cell.replaceChildren(container);
      portalsRef.current.set(key, container);
      setPortalTick(tick => tick + 1);
    };
    const clickHandler = (ev: MouseEvent) => {
      const ht = grid.hitTest(ev);
      if (ht.panel !== grid.cells || grid.columns[ht.col]?.binding !== FILE_BINDING) return;
      const item = rowAt(ht.row);
      if (item) onFileCellClick(item);
    };
    const lockEdit = (_s: FlexGrid, e: { cancel: boolean; row: number }) => {
      const item = rowAt(e.row);
      if (item && isLockedRow(item)) e.cancel = true;
    };

    grid.formatItem.addHandler(formatHandler);
    grid.beginningEdit.addHandler(lockEdit as never);
    grid.pastingCell.addHandler(lockEdit as never);
    grid.hostElement.addEventListener('click', clickHandler);
    grid.invalidate();
    return () => {
      grid.formatItem?.removeHandler(formatHandler);
      grid.beginningEdit?.removeHandler(lockEdit as never);
      grid.pastingCell?.removeHandler(lockEdit as never);
      grid.hostElement?.removeEventListener('click', clickHandler);
    };
  }, [grid, actionBindings, isLockedRow, onFileCellClick]);

  const rowByKey = new Map(rows.map(row => [rowKey(row), row]));

  return (
    <>
      <DataGrid
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef as never}
        staticColumns={staticColumns}
        itemsSource={rows as unknown as WijmoRowItem[]}
        autoGenerateColumns={false}
        initialized={handleInitialized}
      />

      {/* 파일등록 버튼 — SDM1010 요청취소 버튼과 같은 모양 (outlined / primary / small) */}
      {onFileRegister &&
        [...portalsRef.current.entries()].flatMap(([key, container]) => {
          const row = rowByKey.get(key);
          if (!row || isLockedRow(row)) return [];
          return [
            createPortal(
              <Button
                appearance='outlined'
                priority='primary'
                size='small'
                buttonLabel={t(LBL.FILE_REG, '_파일등록')}
                onPointerDown={(ev: ReactPointerEvent) => {
                  pressedKeyRef.current = ev.button === 0 ? key : null;
                }}
                onPointerUp={(ev: ReactPointerEvent) => {
                  if (ev.button !== 0 || pressedKeyRef.current !== key) return;
                  pressedKeyRef.current = null;
                  onFileRegister(row);
                }}
              />,
              container,
              key
            ),
          ];
        })}
    </>
  );
});
