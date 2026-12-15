import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { IcGridColumnSetup } from '@foundation/assets';
import { type BUTTON_TYPE, CRUD_MSG } from '@foundation/constants';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { queryClient } from '@foundation/query-client';
import type { EditTracker } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { ProgressIndicator } from '@shared/lges';

import {
  BUCKET,
  LBL,
  MENU_ID,
  MSG,
  PROC_ACTION,
  SCREEN_DIVISION,
  SEARCH_COMBO,
  SHEETS,
} from './ampc.constants';
import type { PeriodColumnRow, VersionRow } from './ampc.types';
import { AmpcForm } from './components/AmpcForm';
import { AmpcGrid } from './components/AmpcGrid';
import { AmpcModals } from './components/AmpcModals';
import { useAmpcSave } from './hooks/useAmpcSave';
import { useAmpcStore } from './useAmpcStore';
import { AmpcFold } from './utils/ampc.fold';
import { buildPeriodColumns, pivotRows } from './utils/ampc.pivot';
import { isMonthBinding, measureScalesOf, showAlert } from './utils/ampc.util';

// DMF0086 AMPC — 82 사업부 Reporting Master 대상(Team · End Customer · Project · Model)별 AMPC 수령금액 ·
//   Share 금액을 월별로 입력하고, SP_W 마감 버전 수량으로 월별 매출용량 · Share 금액 Total 을 보여 준다(설계서 v1, 신규 화면).
//   Project 블록(Model 빈 줄) 아래 Model 블록, 블록마다 Measure 5행. 접기 · 펼치기는 utils/ampc.fold 참조.
export const Ampc = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid<WijmoRowItem> | null>(null);
  const gridFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const editTrackerRef = useRef<EditTracker<WijmoRowItem> | undefined>(undefined);
  // 접기 상태 — 다시 조회해도 펼친 상태를 키로 이어 간다. 그리드 · Expand/Collapse All 이 같은 인스턴스를 본다.
  const fold = useMemo(() => new AmpcFold(), []);

  const initialized = useAmpcStore(s => s.initialized);
  const searchParams = useAmpcStore(s => s.searchParams);
  const filters = useAmpcStore(s => s.filters);
  const openSearchArea = useAmpcStore(s => s.openSearchArea);
  const staticColumns = useAmpcStore(s => s.staticColumns);
  const originalStaticColumns = useAmpcStore(s => s.originalStaticColumns);
  const staticMeasures = useAmpcStore(s => s.staticMeasures);
  const setSearchParams = useAmpcStore(s => s.setSearchParams);
  const setFilters = useAmpcStore(s => s.setFilters);
  const clearFilters = useAmpcStore(s => s.clearFilters);
  const setOpenSearchArea = useAmpcStore(s => s.setOpenSearchArea);
  const fetchStaticColumns = useAmpcStore(s => s.fetchStaticColumns);
  const fetchStaticMeasures = useAmpcStore(s => s.fetchStaticMeasures);
  const fetchGridLayout = useAmpcStore(s => s.fetchGridLayout);
  const restoreSearchConditions = useAmpcStore(s => s.restoreSearchConditions);

  const division = searchParams.divisionId;
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });
  // 편집 · 저장은 82 사업부에서만(설계서 [사업부별 분기] G6). 저장 권한이 없으면 그리드가 스스로 잠긴다(saveAuth).
  const editable = division === SCREEN_DIVISION;

  // 진입 — 저장 조회조건 복원(1회), 사업부가 이미 있으면(탭 재진입) 메타를 다시 받는다.
  useEffect(() => {
    if (!initialized) void restoreSearchConditions();
    if (division) {
      void fetchGridLayout(division);
      void fetchStaticColumns(division);
      void fetchStaticMeasures(division);
    }
  }, [tabId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Div 기본값 = 권한 사업부에 82 가 있으면 82, 없으면 빈 값(설계서 [개요] I10).
  const [myDivisions] = useTabComboQueries({ filters: [SEARCH_COMBO.division] });
  useEffect(() => {
    if (division) return;
    const codes = (myDivisions ?? []).map(r => String(r.CODE ?? ''));
    if (codes.includes(SCREEN_DIVISION)) setSearchParams({ divisionId: SCREEN_DIVISION });
  }, [myDivisions, division, setSearchParams]);

  // Version 기본값 = 최신 SP_W (버전 조회 첫 행, 설계서 [개요] I11).
  const versionFilters = useMemo(() => ({ divisionId: division }), [division]);
  const { data: versionData } = useTabProcQuery<MENU_ID, SHEETS.VERSION>({
    menuId: MENU_ID,
    sheetName: SHEETS.VERSION,
    tabId,
    filters: versionFilters,
    enabled: !!division,
  });
  useEffect(() => {
    if (searchParams.versionNo) return;
    const latest = (versionData?.o_rc1 as unknown as VersionRow[] | undefined)?.[0]?.VERSION_NO;
    if (latest) setSearchParams({ versionNo: latest });
  }, [versionData, searchParams.versionNo, setSearchParams]);

  const applied = filters[SHEETS.MAIN];
  const { data, refetch } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: applied,
    enabled: !!applied,
  });

  // 월 칸 · Year Sum 칸 (main / SPREAD_TITLE_DATE) — 조회한 기간으로 그린다.
  const periodFilters = useMemo(
    () => (applied ? { fromYyyymm: applied.fromYyyymm, toYyyymm: applied.toYyyymm } : undefined),
    [applied]
  );
  const { data: periodData } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    procedureAction: PROC_ACTION.SPREAD_TITLE_DATE as BUTTON_TYPE,
    tabId,
    filters: periodFilters,
    enabled: !!periodFilters,
  });

  // 세로형 응답 → 그리드 행 (utils/ampc.pivot). 칸마다 편집 · 표시 정보는 cellMeta 에 따로 둔다.
  const { rows, cellMeta } = useMemo(
    () => pivotRows(data?.o_rc1 as unknown as Record<string, string | number | null>[] | undefined),
    [data]
  );
  // Bucket Yearly(요청 2026-12-14) — Year Sum 칸만 보인다. Year Sum 칸은 조회 전용(EDIT_YN N)이라 고칠 칸이 없고
  //   Save 도 그리지 않는다. Monthly 는 월 칸 + Year Sum 칸 그대로.
  const appliedBucket = useAmpcStore(s => s.appliedBucket);
  const yearly = appliedBucket === BUCKET.YEARLY;
  const periodColumns = useMemo(() => {
    const all = buildPeriodColumns(periodData?.o_rc1 as unknown as PeriodColumnRow[] | undefined);
    return yearly ? all.filter(c => !isMonthBinding(c.binding ?? '')) : all;
  }, [periodData, yearly]);
  // Measure 별 소수 자릿수 — UI Category Setup Measure 탭 Column param2 (constants MEASURE_SCALE_ATTRIBUTE).
  const measureScales = useMemo(
    () => measureScalesOf(staticMeasures[SHEETS.MAIN]),
    [staticMeasures]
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
    if (!searchParams.versionNo) {
      return showAlert(
        t(CRUD_MSG.REQUIRED_FIELD.id, CRUD_MSG.REQUIRED_FIELD.fallback).replace(
          '{0}',
          `[${t('LBL00606', '_Version')}]`
        )
      );
    }
    if (searchParams.fromYyyymm > searchParams.toYyyymm) {
      return showAlert(t(MSG.PERIOD_INVERTED, '_조회 기간이 잘못되었습니다.'));
    }
    editTrackerRef.current?.clearChanges();
    setFilters();
    void fetchStaticColumns(division);
    void fetchStaticMeasures(division);
  }, [division, searchParams, setFilters, fetchStaticColumns, fetchStaticMeasures, t]);

  const { handleSave, saving } = useAmpcSave({
    gridRef,
    editTrackerRef,
    staticColumns: staticColumns[SHEETS.MAIN],
    cellMeta,
    onSaved: () => void refetch(),
  });

  // Expand All · Collapse All (설계서 [개요] B21) — 서버 호출 없이 화면 안에서만. 접는 단계는 Project 하나라
  //   Expand All = 모든 Project 의 Model 블록 보임, Collapse All = 모두 숨김(요청 2026-12-14).
  const applyFoldAll = (mode: 'expand' | 'collapse') => {
    const g = gridRef.current;
    if (!g) return;
    if (mode === 'expand') fold.expandAll();
    else fold.collapseAll();
    fold.apply(g as unknown as FlexGrid);
    g.invalidate(true);
  };

  const [openColumnSetting, setOpenColumnSetting] = useState(false);
  const [openVersion, setOpenVersion] = useState(false);

  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? handleSearch : false,
    // 설계서 [사업부별 분기] G7 "행 추가 · 삭제 없음" — 블록은 조회로만 생기고 INSERT · DELETE 버튼도 등록되지 않았다.
    //   월 칸 값을 지우고 저장하면 그 칸 행이 삭제된다(프로시저).
    insert: false,
    delete: false,
    // Yearly 는 조회 전용 — 마지막 조회가 Yearly 면 Save 를 그리지 않는다(요청 2026-12-14).
    save: hasButton('SAVE', SHEETS.MAIN) && editable && !yearly ? handleSave : false,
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
      {openSearchArea && <AmpcForm onSearch={handleSearch} onOpenVersion={() => setOpenVersion(true)} />}
      <SubTitle
        menuId={MENU_ID}
        grid={gridRef as never}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName='AMPC'
        useHotkey
        hotkeyConfig={hotkeyConfig}
        searchParam={searchParams}
        customButtons={[
          // 텍스트 버튼을 아이콘 버튼 앞에 둔다(UI-02). Expand All · Collapse All 은 버튼 코드가 없는 화면 안 동작이라
          //   권한 행이 없다(설계서 [개요] D21 "-") — hasButton 으로 거르지 않고 항상 보인다(AUTH-01 예외, 사유 설계서).
          {
            label: t(LBL.EXPAND_ALL, '_Expand All'),
            title: t(LBL.EXPAND_ALL, '_Expand All'),
            action: () => applyFoldAll('expand'),
          },
          {
            label: t(LBL.COLLAPSE_ALL, '_Collapse All'),
            title: t(LBL.COLLAPSE_ALL, '_Collapse All'),
            action: () => applyFoldAll('collapse'),
          },
          ...(hasButton('SEARCH', SHEETS.TITLE_SET)
            ? [
                {
                  label: t('LBL00605', '_Column Setting'),
                  title: t('LBL00605', '_Column Setting'),
                  action: () => setOpenColumnSetting(true),
                  iconComponent: <IcGridColumnSetup />,
                  buttonLabel: '',
                },
              ]
            : []),
        ]}
      />
      <AmpcGrid
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        data={rows}
        staticColumns={staticColumns[SHEETS.MAIN]}
        periodColumns={periodColumns}
        cellMeta={cellMeta}
        measureScales={measureScales}
        fold={fold}
        divisionId={division}
      />
      <AmpcModals
        columnSetting={{ open: openColumnSetting, close: () => setOpenColumnSetting(false) }}
        version={{ open: openVersion, close: () => setOpenVersion(false) }}
        divisionId={division}
        staticColumns={staticColumns[SHEETS.MAIN]}
        originalStaticColumns={originalStaticColumns[SHEETS.MAIN]}
        onColumnSettingSaved={() => {
          clearGrid();
          void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
          void fetchGridLayout(division);
        }}
        onVersionSelected={versionNo => setSearchParams({ versionNo })}
      />
      {/* 조회 중 표시는 탭 틀(MDIContainer useIsBusy)이 띄운다 — 여기서 또 띄우면 두 개가 겹친다.
          저장은 call-proc 직접 호출이라 react-query 키가 없어 탭 틀이 못 잡으므로 저장 중에만 띄운다. */}
      <ProgressIndicator shape='circular' placement='parent' open={saving} />
    </>
  );
};
