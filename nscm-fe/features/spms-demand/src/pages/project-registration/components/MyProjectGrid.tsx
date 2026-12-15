import { CellType, Column, type FlexGrid, type FormatItemEventArgs } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useRef, useState, type MutableRefObject } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useTranslation } from 'react-i18next';

import { GridUtils, type EditTracker } from '@foundation/utils';
import { FunctionSearchIcon } from '@shared/lges-icons';
import { useSessionStore } from '@shared/stores';

import { TagLayer, type TagLayerHandle } from '../../../components/tag-layer';
import { toText } from '../../../lib/call-proc';
import { attachComboCascadeAutoFill } from '../../../lib/comboCascadeAutoFill';
import {
  DataGrid,
  keepDateFilterDisplay,
  keepDivisionCodeDisplay,
  keepServerComboOrder,
  renderCheckboxCell,
  requireComboParent,
} from '../../../lib/grid';
import { RESPONSE_SET, SHEET_INDEX } from '../project-registration.constants';
import { allowFreeTextCombo } from '../project-registration.free-text-combo';
import { formatSopDate, isRecentRegComplete } from '../project-registration.grid-utils';
import type { MyProjectRow } from '../project-registration.types';
import gridStyles from '../ProjectRegistration.module.scss';
import { useProjectRegistrationStore } from '../useProjectRegistrationStore';

import { MyWorkPopup } from './myWorkPopup/MyWorkPopup';

interface MyProjectGridProps {
  gridRef: MutableRefObject<FlexGrid<MyProjectRow> | undefined>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  data: MyProjectRow[];
  setActiveTab: (tab: SHEET_INDEX) => void;
}

const MY_WORK_ICON = renderToStaticMarkup(<FunctionSearchIcon appearance='lined' />);

// 화면설계서 TAB2 "나의 프로젝트 현황" 그리드.
// - 조회 전용(등록/수정 없음 — TAB2 §프로시저: 저장/삭제 모두 <해당없음>이라 isReadOnly)
// - "My Work" 열(아이콘 전용 셀, 화면설계서 "UI컬럼 및 Measure정의" M열="ICON", 컬럼명 MY_WORK)
//   클릭 시 그 row 의 My Work 팝업을 연다.
export const MyProjectGrid = ({
  gridRef,
  gridFilterRef,
  data,
  setActiveTab,
}: MyProjectGridProps) => {
  const staticColumns = useProjectRegistrationStore(
    state => state.staticColumns[RESPONSE_SET.MY_PROJECT]
  );
  const searchDivisionId = useProjectRegistrationStore(state => state.searchParams.divisionId);

  const [myWorkOpen, setMyWorkOpen] = useState(false);
  const [myWorkPjtKey, setMyWorkPjtKey] = useState('');
  const [myWorkPjtCode, setMyWorkPjtCode] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const tagLayerRef = useRef<TagLayerHandle>(null);
  const sesUserId = useSessionStore(state => state.session.userId ?? '');

  // 이 그리드에 포커스가 가면 상위에 "지금 MY_PROJECT 탭이 활성"이라고 알린다.
  const handleFocus = () => setActiveTab(SHEET_INDEX.MY_PROJECT);

  // 핸들러(initialized 시 1회 등록)가 최신 컬럼 메타를 보도록 ref 로 미러 (ProjectGrid 동일)
  const columnsRef = useRef(staticColumns);
  columnsRef.current = staticColumns;
  const editTrackerRef = useRef<EditTracker<MyProjectRow> | undefined>();
  const { t } = useTranslation();
  const tRef = useRef(t);
  tRef.current = t;

  const handleInitialized = (grid: FlexGrid<MyProjectRow>) => {
    grid.rowHeaders.columns[0].width = 40;
    // No 컬럼을 체크박스(col 0) 우측에 삽입 — rowHeader = [체크박스, No, 상태(I/M/D)] (기존 SDM1020 동일).
    //   공용 DataGrid 는 col 1 을 상태 컬럼으로 보고 dataset.status 를 박으므로, 그 뒤에 등록되는
    //   이 핸들러가 col 1 = No / col 2 = 상태로 다시 그린다 (initialized 는 공용 설정 완료 후 마지막 호출).
    if (grid.rowHeaders.columns.length === 2) {
      grid.rowHeaders.columns.insert(1, new Column({ align: 'center', width: 40 }));
      grid.rowHeaders.columns[2].width = 24;
      grid.formatItem.addHandler((_grid: FlexGrid<MyProjectRow>, event: FormatItemEventArgs) => {
        if (event.panel.cellType === CellType.RowHeader && event.col === 1) {
          delete event.cell.dataset.status;
          event.cell.textContent = String(event.row + 1);
        } else if (event.panel.cellType === CellType.RowHeader && event.col === 2) {
          delete event.cell.dataset.status;
          event.cell.textContent = '';
          const crudType = GridUtils.getRow(grid, event.row)?.CRUD_TYPE;
          if (crudType) event.cell.dataset.status = String(crudType);
        } else if (event.panel.cellType === CellType.TopLeft && event.col === 1) {
          event.cell.textContent = tRef.current('LBL00674', '_No');
          event.cell.style.textAlign = 'center';
        }
      });
    }
    // 날짜 컬럼(formatItem 이 'YYYY.MM.DD' 로 그리는 것과 동일 집합) 값 필터 목록도 같은 표시로
    keepDateFilterDisplay(
      gridFilterRef.current,
      binding => binding === 'SOP_DATE' || binding === 'REG_COMP_DATE'
    );
    // 변경요청 편집용 콤보 — 행 필터(ATTRIBUTE2) 서버 순서 복원 + 상위 셀 변경 시 종속 콤보 첫 후보
    //   자동 입력 (ProjectGrid 와 동일. 종속 선언은 admin 메타 ATTRIBUTE2 단일 원천 — FE 하드코딩 없음)
    keepServerComboOrder(
      grid,
      binding => columnsRef.current?.find(c => c.colNm === binding)?.attribute2
    );
    // 셀 유형을 골라야 Stack 공법 후보가 뜬다
    requireComboParent(grid, 'STACK_METHOD', 'CELL_TYPE');
    keepDivisionCodeDisplay(grid);
    attachComboCascadeAutoFill({
      grid,
      getColumns: () => columnsRef.current,
      getEditTracker: () => editTrackerRef.current,
    });
    // 고객(END_CUSTOMER) 콤보 — 후보에 없는 값도 타이핑 그대로 남긴다 (변경요청 편집)
    allowFreeTextCombo(grid, () => editTrackerRef.current);
  };

  const handleGridClick = (mouseEvent: MouseEvent) => {
    const grid = gridRef.current;
    if (!grid) return;
    const ht = grid.hitTest(mouseEvent);
    if (ht.cellType !== CellType.Cell) return;

    const dataItem = GridUtils.getRow(grid, ht.row);
    const binding = GridUtils.getBinding(grid, ht.col);
    if (!dataItem || binding !== 'MY_WORK') return;

    setMyWorkPjtKey(dataItem.DPJT_KEY);
    setMyWorkPjtCode(dataItem.DPJT_CODE);
    setDivisionId(dataItem.DIVISION_ID);
    setMyWorkOpen(true);
  };

  const handleFormatItem = (grid: FlexGrid<MyProjectRow>, event: FormatItemEventArgs) => {
    if (event.panel.cellType !== CellType.Cell) return;

    const binding = grid.columns[event.col]?.binding;
    const row = GridUtils.getRow(grid, event.row);
    const isMyWork = binding === 'MY_WORK';
    const isRegStatus = binding === 'DPJT_REG_STATUS_NAME';
    const rowItem = grid.rows[event.row]?.dataItem as Record<string, unknown> | undefined;
    if (!rowItem) return;
    if (binding === 'DISABLE_YN') {
      event.cancel = true;
      renderCheckboxCell(event.cell, toText(rowItem[binding]), {
        className: gridStyles.checkbox,
        enabled: false,
      });
      /*
      if (row?.DISABLE_YN === 'CHECKED') {
        event.cell.textContent = '비활성';
      } else {
        event.cell.textContent = '활성';
      }
        */
    }
    if (!isRegStatus) {
      tagLayerRef.current?.clear(event.cell);
    }
    // 편집 중 셀은 건드리지 않는다 — 삽입된 편집기 <input> 이 지워진다 (변경요청 편집 허용 후 필요)
    const isEditing = grid.editRange?.contains(event.row, event.col) ?? false;
    if (binding === 'SOP_DATE' && !isEditing) {
      event.cell.textContent = formatSopDate(row?.SOP_DATE);
    }
    if (binding === 'REG_COMP_DATE') {
      event.cell.textContent = formatSopDate(row?.REG_COMP_DATE);
    }
    if (isRegStatus && row?.DPJT_REG_STATUS_NAME) {
      tagLayerRef.current?.apply(
        event.cell,
        row.DPJT_REG_STATUS_NAME,
        row.DPJT_REG_STATUS_COLOR_TYPE
      );
    } else if (isRegStatus) {
      tagLayerRef.current?.clear(event.cell);
    }
    // 등록 완료일 1주일 이내 행 = 전체 셀 배경 (편집 Yellow 우선 — scss .recentRegRow)

    if (row?.DPJT_DEVELOP_STATUS === 'DELETE') {
      event.cell.classList.toggle(gridStyles.strikethrough, true);
    } else {
      event.cell.classList.toggle(gridStyles.recentRegRow, isRecentRegComplete(row?.REG_COMP_DATE));
      event.cell.classList.toggle(gridStyles.myWorkIcon, isMyWork);
    }
    if (!isMyWork) return;
    event.cell.innerHTML = MY_WORK_ICON;
  };

  return (
    <>
      <TagLayer ref={tagLayerRef} />
      <DataGrid<MyProjectRow>
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        itemsSource={data}
        staticColumns={staticColumns}
        comboParams={{ divisionId: `'${searchDivisionId}'` }}
        // 변경요청(SDM1020 이관) — 편집 가능 행(EDIT_FLAG≠'N', ProjectRegistration myProjectRows)만 셀 편집,
        //   체크박스로 요청 대상 선택. isReadOnly 는 해제(공용 EditTracker 가 CRUD_TYPE 'M' 마킹).
        useCheckbox
        initialized={handleInitialized}
        gotFocus={handleFocus}
        click={handleGridClick}
        formatItem={handleFormatItem}
      />
      <MyWorkPopup
        //주석
        open={myWorkOpen}
        pjtKey={myWorkPjtKey}
        pjtCode={myWorkPjtCode}
        sesUserId={sesUserId}
        divisionId={divisionId}
        onClose={() => setMyWorkOpen(false)}
      />
    </>
  );
};
