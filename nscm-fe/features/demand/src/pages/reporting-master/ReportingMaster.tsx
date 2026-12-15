import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { IcGridColumnSetup } from '@foundation/assets';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { queryClient } from '@foundation/query-client';
import type { EditTracker } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { ProgressIndicator } from '@shared/lges';

import { ReportingMasterForm } from './components/ReportingMasterForm';
import { ReportingMasterGrid } from './components/ReportingMasterGrid';
import { ReportingMasterModals } from './components/ReportingMasterModals';
import { useReportingMasterSave } from './hooks/useReportingMasterSave';
import { MENU_ID, MSG, SCREEN_DIVISION, SEARCH_COMBO, SHEETS } from './reporting-master.constants';
import type { ReportingMasterRow } from './reporting-master.types';
import { useReportingMasterStore } from './useReportingMasterStore';
import { showAlert } from './utils/reporting-master.util';

// DMF0085 Reporting Master — 82 사업부 모델마다 Energy · Cell 정보 · 생산지 · 형태 · CP Rate 를 보여 주고
//   Applied Cell 을 입력한다(설계서 v1, 신규 화면 · AS-IS 없음). 행 추가 · 삭제 없이 조회한 행의 Applied Cell 만 저장한다.
export const ReportingMaster = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid<ReportingMasterRow> | null>(null);
  const gridFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const editTrackerRef = useRef<EditTracker<ReportingMasterRow> | undefined>(undefined);

  const initialized = useReportingMasterStore(s => s.initialized);
  const searchParams = useReportingMasterStore(s => s.searchParams);
  const filters = useReportingMasterStore(s => s.filters);
  const openSearchArea = useReportingMasterStore(s => s.openSearchArea);
  const staticColumns = useReportingMasterStore(s => s.staticColumns);
  const originalStaticColumns = useReportingMasterStore(s => s.originalStaticColumns);
  const setSearchParams = useReportingMasterStore(s => s.setSearchParams);
  const setFilters = useReportingMasterStore(s => s.setFilters);
  const clearFilters = useReportingMasterStore(s => s.clearFilters);
  const setOpenSearchArea = useReportingMasterStore(s => s.setOpenSearchArea);
  const fetchStaticColumns = useReportingMasterStore(s => s.fetchStaticColumns);
  const fetchGridLayout = useReportingMasterStore(s => s.fetchGridLayout);
  const restoreSearchConditions = useReportingMasterStore(s => s.restoreSearchConditions);

  const division = searchParams.divisionId;
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });
  // 편집 · 저장은 82 사업부에서만(설계서 [사업부별 분기] G4). 저장 권한이 없으면 그리드가 스스로 잠긴다(saveAuth).
  const editable = division === SCREEN_DIVISION;

  // 진입 — 저장 조회조건 복원(1회), 사업부가 이미 있으면(탭 재진입) 메타를 다시 받는다.
  useEffect(() => {
    if (!initialized) void restoreSearchConditions();
    if (division) {
      void fetchGridLayout(division);
      void fetchStaticColumns(division);
    }
  }, [tabId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Div 기본값 = 권한 사업부에 82 가 있으면 82, 없으면 빈 값(설계서 [개요] I10).
  const [myDivisions] = useTabComboQueries({ filters: [SEARCH_COMBO.division] });
  useEffect(() => {
    if (division) return;
    const codes = (myDivisions ?? []).map(r => String(r.CODE ?? ''));
    if (codes.includes(SCREEN_DIVISION)) setSearchParams({ divisionId: SCREEN_DIVISION });
  }, [myDivisions, division, setSearchParams]);

  const applied = filters[SHEETS.MAIN];
  const { data, refetch } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: applied,
    enabled: !!applied,
  });
  const rows = useMemo<ReportingMasterRow[]>(
    () => [...((data?.o_rc1 as unknown as ReportingMasterRow[] | undefined) ?? [])],
    [data]
  );

  // 그리드 비우기 — 사업부 변경 · 컬럼 설정 저장 뒤(SRCH-07, UI-08). 다시 조회는 Search 로만.
  const clearGrid = useCallback(() => {
    editTrackerRef.current?.clearChanges();
    clearFilters();
    queryClient.removeQueries({ queryKey: [tabId] });
  }, [clearFilters, tabId]);
  const prevDivisionRef = useRef(division);
  useEffect(() => {
    if (prevDivisionRef.current === division) return;
    prevDivisionRef.current = division;
    clearGrid();
  }, [division, clearGrid]);

  // 고치던 값이 있을 때의 확인창은 SearchArea · SubTitle 이 공용으로 띄운다(dirty registry).
  const handleSearch = useCallback(() => {
    if (!division) return showAlert(t(MSG.REQUIRE_DIVISION, '_Division 을 선택하세요.'));
    editTrackerRef.current?.clearChanges();
    setFilters();
    void fetchStaticColumns(division);
  }, [division, setFilters, fetchStaticColumns, t]);

  const { handleSave, saving } = useReportingMasterSave({
    gridRef,
    editTrackerRef,
    staticColumns: staticColumns[SHEETS.MAIN],
    onSaved: () => void refetch(),
  });

  const [openColumnSetting, setOpenColumnSetting] = useState(false);

  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? handleSearch : false,
    // 설계서 [사업부별 분기] G7 "행 추가 · 삭제 없음" — 행은 조회로만 생기고 INSERT · DELETE 버튼도 등록되지 않았다.
    insert: false,
    delete: false,
    save: hasButton('SAVE', SHEETS.MAIN) && editable ? handleSave : false,
    // 설계서 grid-1 속성 "엑셀업로드 X" — 업로드 기능이 없는 화면이라 버튼을 그리지 않는다(AUTH-03 근거).
    upload: false,
    // 매뉴얼은 권한이 있을 때만 SubTitle 기본 동작(F1)을 쓴다 — 없으면 숨긴다.
    ...(hasButton('MANUAL') ? {} : { manual: false as const }),
  };

  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />
      {openSearchArea && <ReportingMasterForm onSearch={handleSearch} />}
      <SubTitle
        menuId={MENU_ID}
        grid={gridRef as never}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName='ReportingMaster'
        useHotkey
        hotkeyConfig={hotkeyConfig}
        searchParam={searchParams}
        customButtons={
          hasButton('SEARCH', SHEETS.TITLE_SET)
            ? [
                {
                  label: t('LBL00605', '_Column Setting'),
                  title: t('LBL00605', '_Column Setting'),
                  action: () => setOpenColumnSetting(true),
                  iconComponent: <IcGridColumnSetup />,
                  buttonLabel: '',
                },
              ]
            : []
        }
      />
      <ReportingMasterGrid
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        data={rows}
        staticColumns={staticColumns[SHEETS.MAIN]}
        divisionId={division}
      />
      <ReportingMasterModals
        open={openColumnSetting}
        close={() => setOpenColumnSetting(false)}
        divisionId={division}
        staticColumns={staticColumns[SHEETS.MAIN]}
        originalStaticColumns={originalStaticColumns[SHEETS.MAIN]}
        onSaved={() => {
          clearGrid();
          void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
          void fetchGridLayout(division);
        }}
      />
      {/* 조회 중 표시는 탭 틀(MDIContainer useIsBusy)이 띄운다 — 여기서 또 띄우면 두 개가 겹친다.
          저장은 call-proc 직접 호출이라 react-query 키가 없어 탭 틀이 못 잡으므로 저장 중에만 띄운다. */}
      <ProgressIndicator shape='circular' placement='parent' open={saving} />
    </>
  );
};
