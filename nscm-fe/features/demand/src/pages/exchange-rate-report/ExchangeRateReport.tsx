import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CRUD_MSG } from '@foundation/constants';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { queryClient } from '@foundation/query-client';
import { MainTitle, ResultArea, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';

import { ExchangeRateReportForm } from './components/ExchangeRateReportForm';
import { ExchangeRateReportModals } from './components/ExchangeRateReportModals';
import { RateGrid } from './components/RateGrid';
import { RateTypeBar } from './components/RateTypeBar';
import {
  EXRT_TYPE,
  LBL,
  LOOKUP,
  LOOKUP_COMBO,
  MENU_ID,
  MSG,
  type RATE_SHEET,
  SCREEN_DIVISION,
  SEARCH_COMBO,
  SHEETS,
} from './exchange-rate-report.constants';
import type { RateResultRow, RateRow } from './exchange-rate-report.types';
import { rateConditionOf, useExchangeRateReportStore } from './useExchangeRateReportStore';
import {
  buildPeriodColumns,
  showAlert,
  toDiffTable,
  toFixedColumns,
  toRateTable,
} from './utils/exchange-rate-report.util';

// DMF0088 Exchange Rate Report — 82 사업부 매출 보고 환율(사업계획 · 이동계획 · 실적)을 조회 기간의 월 · 분기 평균 · 연 평균으로
//   두 가지 견주어 보고 차이를 확인한다(설계서 v3, 신규 화면). 그리드 3개(① Base ② Comparison ③ ① − ②)는 모두 조회 전용이고,
//   사업계획 환율 입력은 Biz Plan Exchange Rate 팝업에서만 한다. 메인 화면에는 Excel · 저장 버튼이 없다.
export const ExchangeRateReport = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const baseGridRef = useRef<FlexGrid<RateRow> | null | undefined>(undefined);
  const baseFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const compGridRef = useRef<FlexGrid<RateRow> | null | undefined>(undefined);
  const compFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const diffGridRef = useRef<FlexGrid<RateRow> | null | undefined>(undefined);
  const diffFilterRef = useRef<FlexGridFilter | undefined>(undefined);

  const initialized = useExchangeRateReportStore(s => s.initialized);
  const searchParams = useExchangeRateReportStore(s => s.searchParams);
  const filters = useExchangeRateReportStore(s => s.filters);
  const openSearchArea = useExchangeRateReportStore(s => s.openSearchArea);
  const staticColumns = useExchangeRateReportStore(s => s.staticColumns);
  const setSearchParams = useExchangeRateReportStore(s => s.setSearchParams);
  const setRateType = useExchangeRateReportStore(s => s.setRateType);
  const setFilters = useExchangeRateReportStore(s => s.setFilters);
  const clearFilters = useExchangeRateReportStore(s => s.clearFilters);
  const setOpenSearchArea = useExchangeRateReportStore(s => s.setOpenSearchArea);
  const fetchStaticColumns = useExchangeRateReportStore(s => s.fetchStaticColumns);
  const restoreSearchConditions = useExchangeRateReportStore(s => s.restoreSearchConditions);

  const division = searchParams.divisionId;
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });

  // 진입 — 저장 조회조건 복원(1회), 사업부가 이미 있으면(탭 재진입) 메타를 다시 받는다.
  useEffect(() => {
    if (!initialized) void restoreSearchConditions();
    if (division) void fetchStaticColumns(division);
  }, [tabId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Div 기본값 = 권한 사업부에 82 가 있으면 82, 없으면 빈 값(설계서 [개요] I10).
  //   Exchange Rate Type 목록 = 룩업 DMF0088_EXRT_TYPE (grid-1 · 2 공용).
  const [myDivisions, typeRows] = useTabComboQueries({
    filters: [SEARCH_COMBO.division, { comboId: LOOKUP_COMBO, lookupType: LOOKUP.EXRT_TYPE }],
  });
  useEffect(() => {
    if (division) return;
    const codes = (myDivisions ?? []).map(r => String(r.CODE ?? ''));
    if (codes.includes(SCREEN_DIVISION)) setSearchParams({ divisionId: SCREEN_DIVISION });
  }, [myDivisions, division, setSearchParams]);

  // grid-1 · grid-2 조회 — 같은 프로시저를 그리드 위 Type · Version 으로 각각 부른다.
  const baseFilters = filters[SHEETS.BASE];
  const compFilters = filters[SHEETS.COMP];
  const { data: baseData, refetch: refetchBase } = useTabProcQuery<MENU_ID, SHEETS.BASE>({
    menuId: MENU_ID,
    sheetName: SHEETS.BASE,
    tabId,
    filters: baseFilters,
    enabled: !!baseFilters,
  });
  const { data: compData, refetch: refetchComp } = useTabProcQuery<MENU_ID, SHEETS.COMP>({
    menuId: MENU_ID,
    sheetName: SHEETS.COMP,
    tabId,
    filters: compFilters,
    enabled: !!compFilters,
  });
  const baseTable = useMemo(
    () => toRateTable(baseData?.o_rc1 as unknown as RateResultRow[] | undefined),
    [baseData]
  );
  const compTable = useMemo(
    () => toRateTable(compData?.o_rc1 as unknown as RateResultRow[] | undefined),
    [compData]
  );
  // grid-3 = grid-1 − grid-2 (서버 호출 없음, 설계서 [개요] C54)
  const diffTable = useMemo(() => toDiffTable(baseTable, compTable), [baseTable, compTable]);

  // 칸 — 통화 칸은 시트별 컬럼 메타, 기간 칸은 조회 결과 칸 순서대로 화면이 만든다(너비 · 소수 자리 = 메타 EXCHANGE_PRICE).
  const baseMeta = staticColumns[SHEETS.BASE];
  const compMeta = staticColumns[SHEETS.COMP];
  const diffMeta = staticColumns[SHEETS.DIFF];
  const baseFixed = useMemo(() => toFixedColumns(baseMeta), [baseMeta]);
  const compFixed = useMemo(() => toFixedColumns(compMeta), [compMeta]);
  const diffFixed = useMemo(() => toFixedColumns(diffMeta), [diffMeta]);
  const basePeriods = useMemo(
    () => buildPeriodColumns(baseTable.slots, baseMeta),
    [baseTable.slots, baseMeta]
  );
  const compPeriods = useMemo(
    () => buildPeriodColumns(compTable.slots, compMeta),
    [compTable.slots, compMeta]
  );
  const diffPeriods = useMemo(
    () => buildPeriodColumns(diffTable.slots, diffMeta),
    [diffTable.slots, diffMeta]
  );

  // 그리드 비우기 — 사업부 변경 뒤(SRCH-07). 다시 조회는 Search 로만.
  const clearGrid = useCallback(() => {
    clearFilters();
    queryClient.removeQueries({ queryKey: [tabId] });
  }, [clearFilters, tabId]);
  const prevDivisionRef = useRef(division);
  useEffect(() => {
    if (prevDivisionRef.current === division) return;
    prevDivisionRef.current = division;
    clearGrid();
  }, [division, clearGrid]);

  // 조회 — 검사 순서: Div → 기간(빈 값 MSG00665 · 시작 > 종료 MSG00108) → 그리드 위 Type · 이동계획 Version(MSG00429).
  const handleSearch = useCallback(() => {
    if (!division) return showAlert(t(MSG.REQUIRE_DIVISION, '_Division 을 선택하세요.'));
    const { fromYyyymmdd, toYyyymmdd } = searchParams;
    if (!fromYyyymmdd || !toYyyymmdd) {
      return showAlert(t(MSG.REQUIRE_PERIOD, '_조회 기간을 입력하세요.'));
    }
    if (fromYyyymmdd > toYyyymmdd) {
      return showAlert(t(MSG.PERIOD_INVERTED, '_조회 기간이 잘못되었습니다 (시작일 > 종료일).'));
    }
    const required = (labelCode: string, fallback: string) =>
      showAlert(
        t(CRUD_MSG.REQUIRED_FIELD.id, CRUD_MSG.REQUIRED_FIELD.fallback).replace(
          '{0}',
          `[${t(labelCode, fallback)}]`
        )
      );
    for (const sheet of [SHEETS.BASE, SHEETS.COMP] as const) {
      const { exrtType, versionNo } = rateConditionOf(searchParams, sheet);
      if (!exrtType) return required(LBL.EXRT_TYPE, '_Exchange Rate Type');
      if (exrtType === EXRT_TYPE.MOVE && !versionNo) return required(LBL.VERSION, '_Version');
    }
    setFilters();
    void fetchStaticColumns(division);
  }, [division, searchParams, setFilters, fetchStaticColumns, t]);

  // Version 선택 창 — grid-1 · 2 위 돋보기가 같은 창을 쓰고, 고른 값은 누른 쪽에 넣는다(설계서 popup-1 B3).
  const [versionTarget, setVersionTarget] = useState<RATE_SHEET | null>(null);
  const [openBizPlan, setOpenBizPlan] = useState(false);

  const rateBar = (sheet: RATE_SHEET) => (
    <RateTypeBar
      condition={rateConditionOf(searchParams, sheet)}
      typeRows={typeRows}
      onTypeChange={exrtType => setRateType(sheet, exrtType)}
      onOpenVersion={() => setVersionTarget(sheet)}
    />
  );

  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH', SHEETS.BASE) ? handleSearch : false,
    // 메인 화면은 조회 전용 — 행 추가 · 삭제 · 저장 · 업로드 · Excel 이 없다(설계서 [개요] C71 "Excel · 저장 버튼이 없음").
    insert: false,
    delete: false,
    save: false,
    upload: false,
    excel: false,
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
      {openSearchArea && <ExchangeRateReportForm onSearch={handleSearch} />}
      {/* 화면 버튼 줄 — Biz Plan Exchange Rate 버튼과 공통 버튼만 둔다(설계서 [레이아웃] B8).
          Biz Plan 버튼은 bizPlan / SEARCH 권한이 있을 때만 보인다(설계서 [개요] L18).
          2026-12-17 요청: 메인 조회조건과 그리드 조회조건이 섞여 보여, grid-1 제목 · 건수 · Exchange Rate Type ·
          Version 을 이 줄 아래 grid-1 제목 줄로 내리고 grid-2 와 같이 조회조건을 오른쪽에 둔다.
          Sort · Filter 대상은 그대로 grid-1 이고, 건수는 grid-1 제목 줄에서 보인다. */}
      <SubTitle
        menuId={MENU_ID}
        grid={baseGridRef as never}
        gridFilter={baseFilterRef}
        dataCount={baseTable.rows.length}
        hideTotalCases
        useHotkey
        hotkeyConfig={hotkeyConfig}
        searchParam={searchParams as unknown as Record<keyof object, string>}
        customButtons={
          hasButton('SEARCH', SHEETS.BIZ_PLAN)
            ? [
                {
                  label: t(LBL.BIZ_PLAN, '_Biz Plan Exchange Rate'),
                  title: t(LBL.BIZ_PLAN, '_Biz Plan Exchange Rate'),
                  action: () => setOpenBizPlan(true),
                },
              ]
            : []
        }
      />
      <ResultArea.Group>
        <ResultArea
          title={t(LBL.BASE, '_Base Exchange Rate')}
          count={baseTable.rows.length}
          gridRef={baseGridRef as never}
          gridFilterRef={baseFilterRef}
          rightButtons={rateBar(SHEETS.BASE)}
        >
          <RateGrid
            gridRef={baseGridRef}
            gridFilterRef={baseFilterRef}
            data={baseTable.rows}
            staticColumns={baseFixed}
            periodColumns={basePeriods}
            slots={baseTable.slots}
            actualKeys={baseTable.actualKeys}
          />
        </ResultArea>
        <ResultArea
          title={t(LBL.COMP, '_Comparison Exchange Rate')}
          count={compTable.rows.length}
          gridRef={compGridRef as never}
          gridFilterRef={compFilterRef}
          rightButtons={rateBar(SHEETS.COMP)}
        >
          <RateGrid
            gridRef={compGridRef}
            gridFilterRef={compFilterRef}
            data={compTable.rows}
            staticColumns={compFixed}
            periodColumns={compPeriods}
            slots={compTable.slots}
            actualKeys={compTable.actualKeys}
          />
        </ResultArea>
        <ResultArea
          title={t(LBL.DIFF, '_Exchange Rate Difference (1-2)')}
          count={diffTable.rows.length}
          gridRef={diffGridRef as never}
          gridFilterRef={diffFilterRef}
        >
          <RateGrid
            gridRef={diffGridRef}
            gridFilterRef={diffFilterRef}
            data={diffTable.rows}
            staticColumns={diffFixed}
            periodColumns={diffPeriods}
            slots={diffTable.slots}
            actualKeys={diffTable.actualKeys}
            negativeRed
          />
        </ResultArea>
      </ResultArea.Group>
      <ExchangeRateReportModals
        divisionId={division}
        version={{
          open: versionTarget !== null,
          close: () => setVersionTarget(null),
          onSelected: versionNo => {
            if (versionTarget === SHEETS.BASE) setSearchParams({ baseVersionNo: versionNo });
            if (versionTarget === SHEETS.COMP) setSearchParams({ compVersionNo: versionNo });
          },
        }}
        bizPlan={{
          open: openBizPlan,
          close: saved => {
            setOpenBizPlan(false);
            // 저장한 적이 있으면 화면을 같은 조건으로 다시 조회한다(설계서 [개요] C75 · popup-2 B3).
            if (saved && baseFilters) void refetchBase();
            if (saved && compFilters) void refetchComp();
          },
          columnMeta: staticColumns[SHEETS.BIZ_PLAN],
          canSave: hasButton('SAVE', SHEETS.BIZ_PLAN) && division === SCREEN_DIVISION,
          canExcel: hasButton('EXCEL', SHEETS.BIZ_PLAN),
        }}
      />
    </>
  );
};
