import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { IcGridColumnSetup } from '@foundation/assets';
import { CRUD_MSG } from '@foundation/constants';
import type { FlexGridColumnConfig, HotkeyConfig, PageProps } from '@foundation/models';
import { queryClient } from '@foundation/query-client';
import { type EditTracker, mapRawColumnsToWijmoColumns } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { ProgressIndicator } from '@shared/lges';

import { SalesPriceSchemeForm } from './components/SalesPriceSchemeForm';
import { SalesPriceSchemeGrid } from './components/SalesPriceSchemeGrid';
import { SalesPriceSchemeModals } from './components/SalesPriceSchemeModals';
import { useCalcPrice } from './hooks/useCalcPrice';
import { useProjectInput } from './hooks/useProjectInput';
import { useSalesPriceSchemeSave } from './hooks/useSalesPriceSchemeSave';
import {
  BTN_CALC_PRICE,
  CURRENT_VERSION,
  LBL,
  MENU_ID,
  MSG,
  SCREEN_DIVISION,
  SEARCH_COMBO,
  SHEETS,
  TARIFF_BINDING_SET,
  TARIFF_COMBO,
} from './sales-price-scheme.constants';
import type { SalesPriceSchemeRow, VersionRow } from './sales-price-scheme.types';
import { useSalesPriceSchemeStore } from './useSalesPriceSchemeStore';
import {
  showAlert,
  toGridRows,
  toTariffColumns,
  toTariffRawColumns,
} from './utils/sales-price-scheme.util';

// 양극재 관세 칸 묶음(「Tariff($)」)의 정렬 · 병합을 끈다 — 동적 칸 규약(GRID-11).
const lockDynamic = (columns: FlexGridColumnConfig[]): FlexGridColumnConfig[] =>
  columns.map(c => ({
    ...c,
    allowSorting: false,
    allowMerging: false,
    ...(c.columns ? { columns: lockDynamic(c.columns) } : {}),
  }));

// DMF0087 Sales Price Scheme — 82 사업부 Team · End Customer · Project · Model 별 시스템 판가(Sales Price LOC/kWh)와
//   영업 담당이 입력한 판가 구성을 견주어 계약판가(B) · 매출판가(C)와 일치 여부를 본다(설계서 v3, 신규 화면).
//   Version Current 만 입력 · 저장, SP_W 마감 버전은 그 버전 컷오프를 조회만 한다. 행 추가 · 삭제는 없다.
//   시스템 판가는 조회 때 계산하지 않고 저장된 값을 보이며, 「Sales Price (LOC/kWh) Calculate」로 다시 계산한다(v3).
export const SalesPriceScheme = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid<SalesPriceSchemeRow> | null>(null);
  const gridFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const editTrackerRef = useRef<EditTracker<SalesPriceSchemeRow> | undefined>(undefined);

  const initialized = useSalesPriceSchemeStore(s => s.initialized);
  const searchParams = useSalesPriceSchemeStore(s => s.searchParams);
  const filters = useSalesPriceSchemeStore(s => s.filters);
  const openSearchArea = useSalesPriceSchemeStore(s => s.openSearchArea);
  const staticColumns = useSalesPriceSchemeStore(s => s.staticColumns);
  const originalStaticColumns = useSalesPriceSchemeStore(s => s.originalStaticColumns);
  const setSearchParams = useSalesPriceSchemeStore(s => s.setSearchParams);
  const setFilters = useSalesPriceSchemeStore(s => s.setFilters);
  const clearFilters = useSalesPriceSchemeStore(s => s.clearFilters);
  const setOpenSearchArea = useSalesPriceSchemeStore(s => s.setOpenSearchArea);
  const fetchStaticColumns = useSalesPriceSchemeStore(s => s.fetchStaticColumns);
  const fetchGridLayout = useSalesPriceSchemeStore(s => s.fetchGridLayout);
  const restoreSearchConditions = useSalesPriceSchemeStore(s => s.restoreSearchConditions);

  const division = searchParams.divisionId;
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // 진입 — 저장 조회조건 복원(1회), 사업부가 이미 있으면(탭 재진입) 메타를 다시 받는다.
  useEffect(() => {
    if (!initialized) void restoreSearchConditions();
    if (division) {
      void fetchGridLayout(division);
      void fetchStaticColumns(division);
    }
  }, [tabId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Div 기본값 = 권한 사업부에 82 가 있으면 82, 없으면 빈 값(설계서 [개요] I10).
  const [myDivisions, tariffLookup] = useTabComboQueries({
    filters: [SEARCH_COMBO.division, { ...TARIFF_COMBO }],
  });
  useEffect(() => {
    if (division) return;
    const codes = (myDivisions ?? []).map(r => String(r.CODE ?? ''));
    if (codes.includes(SCREEN_DIVISION)) setSearchParams({ divisionId: SCREEN_DIVISION });
  }, [myDivisions, division, setSearchParams]);

  // Version 기본값 = 버전 조회 첫 행 Current (설계서 [개요] I11).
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
    const first = (versionData?.o_rc1 as unknown as VersionRow[] | undefined)?.[0]?.VERSION_NO;
    if (first) setSearchParams({ versionNo: first });
  }, [versionData, searchParams.versionNo, setSearchParams]);

  const applied = filters[SHEETS.MAIN];
  const { data, refetch } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters: applied,
    enabled: !!applied,
  });
  const rows = useMemo(
    () => toGridRows(data?.o_rc1 as unknown as Record<string, unknown>[] | undefined),
    [data]
  );

  // 입력 · 저장은 82 사업부 · 마지막으로 조회한 Version 이 Current 일 때만(설계서 [개요] L20 · [사업부별 분기] H6).
  //   행마다의 잠금(마감 버전 · Currency 빈 행)은 응답 EDIT_YN 이 정한다(utils toGridRows).
  const appliedVersion = applied?.versionNo ?? '';
  const editable = division === SCREEN_DIVISION && appliedVersion === CURRENT_VERSION;

  // 양극재 관세 칸 (설계서 [개요] C78) — 룩업 행만큼 Sales Price (C) 오른쪽 「Tariff($)」 아래에 만든다.
  //   너비 · 소수 자리 · 입력 구분은 컬럼 메타 원본의 같은 칸 값. 사람별 칸 설정과 관계없이 늘 보이므로
  //   고정 칸(개인화 적용)에서는 빼고, 룩업이 0행이면 묶음을 만들지 않는다.
  const tariffs = useMemo(() => toTariffColumns(tariffLookup), [tariffLookup]);
  const tariffColumns = useMemo(() => {
    const raws = toTariffRawColumns(originalStaticColumns[SHEETS.MAIN], tariffs);
    return raws.length > 0 ? lockDynamic(mapRawColumnsToWijmoColumns(raws)) : [];
  }, [originalStaticColumns, tariffs]);
  const fixedColumns = useMemo(
    () => staticColumns[SHEETS.MAIN].filter(c => !TARIFF_BINDING_SET.has(c.colNm)),
    [staticColumns]
  );
  const fixedOriginalColumns = useMemo(
    () => originalStaticColumns[SHEETS.MAIN].filter(c => !TARIFF_BINDING_SET.has(c.colNm)),
    [originalStaticColumns]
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

  // 고치던 값이 있을 때의 확인창(MSG00704)은 SearchArea · SubTitle 이 공용으로 띄운다(dirty registry).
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
    editTrackerRef.current?.clearChanges();
    setFilters();
    void fetchStaticColumns(division);
  }, [division, searchParams.versionNo, setFilters, fetchStaticColumns, t]);

  const { handleSave, saving } = useSalesPriceSchemeSave({
    gridRef,
    editTrackerRef,
    staticColumns: fixedColumns,
    versionNo: appliedVersion,
    onSaved: () => void refetch(),
  });

  const { openProjectInput, projectInput } = useProjectInput({
    gridRef,
    editTrackerRef,
    columnMeta: originalStaticColumns[SHEETS.MAIN],
    tariffs,
  });

  const { handleCalcPrice, calculating } = useCalcPrice({
    editTrackerRef,
    divisionId: applied?.divisionId ?? '',
    onCalculated: () => void refetch(),
  });

  const [openColumnSetting, setOpenColumnSetting] = useState(false);
  const [openVersion, setOpenVersion] = useState(false);

  const canSave = hasButton('SAVE', SHEETS.MAIN) && editable;
  // 판가 재계산 = 버튼 권한 main / CALC_PRICE(DM ADMIN) · Div 82 · Version Current 일 때만(설계서 v3 [권한] · [레이아웃]).
  const canCalcPrice = hasButton(BTN_CALC_PRICE, SHEETS.MAIN) && editable;

  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? handleSearch : false,
    // 설계서 [사업부별 분기] G7 "행 추가 · 삭제 없음" — 행은 조회로만 생기고 INSERT · DELETE 버튼도 등록되지 않았다.
    //   입력 칸을 비우고 저장하면 빈 값으로 저장된다(행은 남는다).
    insert: false,
    delete: false,
    save: canSave ? handleSave : false,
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
      {openSearchArea && (
        <SalesPriceSchemeForm onSearch={handleSearch} onOpenVersion={() => setOpenVersion(true)} />
      )}
      <SubTitle
        menuId={MENU_ID}
        grid={gridRef as never}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName='SalesPriceScheme'
        useHotkey
        hotkeyConfig={hotkeyConfig}
        searchParam={searchParams}
        customButtons={[
          // 텍스트 버튼을 아이콘 버튼 앞에 둔다(UI-02). Project Input 은 버튼 코드가 없는 화면 안 동작이라(설계서 [개요]
          //   D19 "-") Save 와 같은 조건(main / SAVE 권한 · Div 82 · Version Current)일 때만 보인다(설계서 L19).
          ...(canSave
            ? [
                {
                  label: t(LBL.PROJECT_INPUT, '_Project Input'),
                  title: t(LBL.PROJECT_INPUT, '_Project Input'),
                  action: openProjectInput,
                },
              ]
            : []),
          ...(canCalcPrice
            ? [
                {
                  label: t(LBL.CALC_PRICE, '_Sales Price (LOC/kWh) Calculate'),
                  title: t(LBL.CALC_PRICE, '_Sales Price (LOC/kWh) Calculate'),
                  action: () => void handleCalcPrice(),
                },
              ]
            : []),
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
      <SalesPriceSchemeGrid
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        data={rows}
        staticColumns={fixedColumns}
        tariffColumns={tariffColumns}
        divisionId={division}
      />
      <SalesPriceSchemeModals
        columnSetting={{ open: openColumnSetting, close: () => setOpenColumnSetting(false) }}
        version={{ open: openVersion, close: () => setOpenVersion(false) }}
        projectInput={projectInput}
        divisionId={division}
        staticColumns={fixedColumns}
        originalStaticColumns={fixedOriginalColumns}
        onColumnSettingSaved={() => {
          clearGrid();
          void queryClient.invalidateQueries({ queryKey: [MENU_ID] });
          void fetchGridLayout(division);
        }}
        onVersionSelected={versionNo => setSearchParams({ versionNo })}
      />
      {/* 조회 중 표시는 탭 틀(MDIContainer useIsBusy)이 띄운다 — 여기서 또 띄우면 두 개가 겹친다.
          저장 · 판가 재계산은 call-proc 직접 호출이라 react-query 키가 없어 탭 틀이 못 잡으므로 그동안만 띄운다. */}
      <ProgressIndicator shape='circular' placement='parent' open={saving || calculating} />
    </>
  );
};
